# NestJS hoạt động thế nào — Decorator + Dependency Injection

Tài liệu tóm tắt dựa trên mini NestJS clone (~200 dòng) trong repo này.

> **Ý tưởng 1 câu:** NestJS = **Decorator để gắn metadata** + **DI container đọc metadata để tự inject dependency**.

---

## 1. Ba mảnh ghép cốt lõi

```
┌───────────────────┐    ┌──────────────────────┐    ┌───────────────────┐
│   DECORATORS      │───▶│  reflect-metadata    │───▶│   DI CONTAINER    │
│ (ghi metadata)    │    │  (lưu trong WeakMap) │    │ (đọc & resolve)   │
└───────────────────┘    └──────────────────────┘    └───────────────────┘
    @Injectable()              class A { }                 new A(deps)
    @Controller()              └─ [sticker: role]
    @Get() @Post()
    @Module({...})
```

| Mảnh ghép | Trách nhiệm |
|---|---|
| **Decorator** | Đánh dấu class/method/property → **ghi** metadata |
| **`reflect-metadata`** | Kho lưu metadata đính kèm class (không làm bẩn class) |
| **DI Container** | **Đọc** metadata → tạo instance + đệ quy inject dependency |

---

## 2. Luồng chạy từ định nghĩa đến chạy HTTP

### 2.1. Lúc **compile** (TypeScript)

Khi bật `emitDecoratorMetadata: true`, TS tự động emit thêm metadata về **kiểu tham số constructor**:

```ts
// Code gốc:
@Injectable()
class UserController {
  constructor(private svc: UserService, private log: LoggerService) {}
}

// Sau khi TS compile (tương đương):
Reflect.defineMetadata(
  "design:paramtypes",
  [UserService, LoggerService],   // ← danh sách kiểu, nhờ đây DI mới hoạt động
  UserController
);
```

### 2.2. Lúc **load module** (import class lên)

Decorator chạy **ngay** → dán metadata lên class:

```ts
@Module({
  controllers: [UserController],
  providers: [UserService, LoggerService],
})
class AppModule {}
// → Reflect.defineMetadata("custom:module", { controllers, providers }, AppModule)
```

### 2.3. Lúc **bootstrap** (`createApp(AppModule)`)

Framework lật các "sticker" ra đọc:

1. `getMetadata("custom:module", AppModule)` → lấy `controllers` + `providers`.
2. Resolve lần lượt từng class → tạo instance qua DI container.
3. Với mỗi controller: `getMetadata("custom:controller:routes", Ctrl)` → danh sách route.
4. Đăng ký route với HTTP server.

### 2.4. Lúc **request đến**

HTTP dispatcher tìm route match → gọi method tương ứng của **instance đã được DI resolve sẵn**.

---

## 3. Phép màu của DI — chỉ 3 dòng

Toàn bộ cơ chế DI cốt lõi:

```ts
resolve<T>(target: any): T {
  if (this.instances.has(target)) return this.instances.get(target);

  // 1. Đọc kiểu các tham số constructor (metadata do TS emit)
  const paramTypes = Reflect.getMetadata("design:paramtypes", target) || [];

  // 2. Đệ quy resolve từng dependency
  const deps = paramTypes.map(dep => this.resolve(dep));

  // 3. Khởi tạo với các dependency đã resolve
  const instance = new target(...deps);

  this.instances.set(target, instance);  // cache → singleton
  return instance;
}
```

### Ví dụ đệ quy:

```ts
class LoggerService {}                                   // không có deps
class UserService {
  constructor(private log: LoggerService) {}             // depends on Logger
}
class UserController {
  constructor(
    private user: UserService,                           // depends on UserService
    private log: LoggerService,                          // depends on Logger
  ) {}
}

container.resolve(UserController);
```

**Thứ tự tạo:**
```
resolve(UserController)
 ├─ resolve(UserService)
 │   └─ resolve(LoggerService) → new LoggerService() ✓   [tạo #1]
 │   └─ new UserService(logger) ✓                        [tạo #2]
 ├─ resolve(LoggerService) → (đã cache) ✓                [tái dùng]
 └─ new UserController(userService, logger) ✓            [tạo #3]
```

→ Ba instance được tạo đúng **theo thứ tự phụ thuộc**, và `LoggerService` là **singleton** (dùng chung trong cả `UserService` và `UserController`).

---

## 4. Bản đồ các decorator — chúng **ghi** gì?

| Decorator | Chạy trên | Metadata ghi vào |
|---|---|---|
| `@Injectable()` | class | `injectable: true` |
| `@Controller(prefix)` | class | `controller:prefix: "/users"` + `injectable: true` |
| `@Module({ ... })` | class | `module: { controllers, providers }` |
| `@Get(path)` / `@Post(path)` | method | `controller:routes: [{ method, path, handlerName }]` |
| (TypeScript tự động) | class có decorator | `design:paramtypes: [...]` |

Mỗi decorator chỉ **dán sticker**. Framework đến đọc và quyết định phải làm gì.

---

## 5. Mapping mini-clone ↔ NestJS thật

| Mini clone | NestJS thật | Giống/Khác |
|---|---|---|
| `Container.resolve()` | `NestContainer` + `Injector` | Cùng ý tưởng, NestJS có thêm scope, circular deps |
| `@Injectable()` | `@Injectable()` | Giống hệt về mặt metadata |
| `@Controller('users')` | `@Controller('users')` | Giống |
| `@Get(path)` | `@Get(path)` | Giống |
| `@Module({ ... })` | `@Module({ ... })` | NestJS có thêm `imports`, `exports` |
| `createApp(AppModule)` | `NestFactory.create(AppModule)` | Cùng vai trò |
| HTTP dispatcher tự viết | Express/Fastify adapter | NestJS pluggable hơn |
| — | `@Body()`, `@Param()`, `@Query()` | Param decorator + metadata |
| — | Pipes, Guards, Interceptors, Filters | Wrap quanh handler (method decorator pattern) |
| — | Request/Transient scope | Mặc định singleton như clone |

---

## 6. Bốn câu hỏi hay gặp

### 6.1. Tại sao phải dùng `reflect-metadata` mà không gán vào class?

- Không làm bẩn class (không hiện khi `Object.keys`).
- Tránh xung đột tên property.
- Tự động hỗ trợ inheritance.
- Lưu trong `WeakMap` → class bị GC thì metadata cũng bị GC theo.

### 6.2. Tại sao `emitDecoratorMetadata` lại quan trọng?

Vì JavaScript **mất hết kiểu** sau khi compile từ TS. Nếu không có flag này, `paramTypes` rỗng → DI container không biết inject gì vào constructor.

### 6.3. Decorator chạy lúc nào?

**Một lần duy nhất** khi class được **định nghĩa** (import file). Không chạy khi `new Class()`. Đó là lý do decorator có thể dán metadata "trước khi" app bootstrap.

### 6.4. Tại sao cần `@Injectable()` trên service?

Hai lý do:
1. Làm **marker** để DI biết "class này ý định được inject". Clone của ta kiểm tra metadata `injectable` trước khi `resolve` — tránh tự động tạo instance bất kỳ class nào.
2. Làm **trigger** để TS emit `design:paramtypes`. Class không có decorator nào → TS **không** emit metadata param types.

---

## 7. Flow diagram tổng thể

```
┌─────────────────────────────────────────────────────────────────┐
│  LÚC COMPILE (TypeScript)                                       │
│  @Injectable class UserService { constructor(log: Logger) {} }  │
│         ↓                                                       │
│  Reflect.defineMetadata("design:paramtypes", [Logger], ...)     │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│  LÚC LOAD (import file)                                         │
│  Decorator code chạy → dán các sticker metadata lên class       │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│  LÚC BOOTSTRAP (createApp)                                      │
│  1. Đọc "module" metadata → lấy providers + controllers         │
│  2. Container.resolve() đệ quy → tạo instance (singleton)       │
│  3. Đọc "routes" metadata → đăng ký vào HTTP dispatcher         │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│  LÚC RUNTIME (request đến)                                      │
│  Dispatcher tìm route → gọi handler trên instance đã có sẵn     │
└─────────────────────────────────────────────────────────────────┘
```

---

## 8. Tóm tắt cuối

| Khái niệm | Vai trò |
|---|---|
| **Decorator** | Cơ chế **ghi metadata** vào class/method/property, chạy một lần lúc định nghĩa |
| **`reflect-metadata`** | Kho metadata tách biệt — dán/đọc mà không đụng vào class gốc |
| **`emitDecoratorMetadata`** | Cho phép TypeScript **tự sinh** metadata về kiểu tham số → cơ sở để DI hoạt động |
| **DI Container** | Đọc `design:paramtypes` → **đệ quy** khởi tạo dependency → cache singleton |
| **Module** | Khai báo tập hợp provider + controller để framework biết cần load gì |
| **Controller + route decorator** | Biến class thành **bảng ánh xạ URL → method** thông qua metadata routes |

## Câu thần chú

> **Decorator ghi metadata. Framework đọc metadata. DI container dùng metadata để tự chắp các mảnh lại thành app chạy được.**

NestJS không có phép màu — chỉ có metadata + reflection + pattern tổ chức code tốt.
