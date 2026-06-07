# Decorator trong TypeScript — Tóm tắt & Ví dụ

## 1. Decorator là gì?

Decorator là **một function** được gắn vào class, method, property, hoặc parameter bằng cú pháp `@tenDecorator`. Nó cho phép **quan sát**, **sửa đổi**, hoặc **thay thế** target mà không phải viết lại code của target đó.

> Bản chất: `@Log class A {}` chỉ là cú pháp đường (syntactic sugar) cho `A = Log(A)`.

## 2. Bật decorator trong TypeScript

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",
    "experimentalDecorators": true
  }
}
```

## 3. Thời điểm decorator chạy

Decorator chạy **một lần duy nhất** ngay khi class được **định nghĩa** (lúc JS engine evaluate file), **KHÔNG phải** khi `new ClassName()`.

```ts
@Log("DEBUG")
class A {}
// → Log chạy ngay đây, trước cả dòng bên dưới

const a = new A(); // ← không trigger decorator nữa
```

## 4. Cấu trúc: Decorator Factory (2 tầng function)

Khi cần truyền **tham số cấu hình** cho decorator, ta dùng pattern "factory":

```ts
function Log(prefix: string) {          // ← tầng ngoài: factory
  return function (target: any) {       // ← tầng trong: decorator thật
    console.log(prefix, target.name);
  };
}

@Log("DEBUG")
class A {}
```

- **Tầng ngoài** `Log(prefix)` — nhận config, trả về decorator.
- **Tầng trong** `function(target)` — decorator thật, nhận class/method/... làm đối số.

Nếu không cần tham số, chỉ cần 1 tầng:

```ts
function Log(target: any) {
  console.log(target.name);
}

@Log
class A {}
```

## 5. Bốn loại decorator & signature

| Loại | Signature | Cú pháp |
|---|---|---|
| **Class** | `(target)` | `@X class A {}` |
| **Method** | `(target, key, descriptor)` | `@X method() {}` |
| **Property** | `(target, key)` | `@X field` |
| **Parameter** | `(target, key, index)` | `method(@X param)` |

---

## 6. Ví dụ chi tiết từng loại

### 6.1. Class Decorator

Decorator nhận **constructor** làm đối số. Có thể trả về một class mới để thay thế.

```ts
function Log(prefix: string) {
  return function <T extends { new (...args: any[]): {} }>(target: T) {
    console.log(prefix, "class name:", target.name);

    // Trả về class mở rộng — thay thế class gốc
    return class extends target {
      createdAt = new Date();
      constructor(...args: any[]) {
        super(...args);
        console.log(prefix, "instance created of", target.name);
      }
    };
  };
}

@Log("DEBUG")
class A {
  test() {
    console.log("A.test called");
  }
}

const a = new A();
a.test();
console.log(a);
```

**Output:**
```
DEBUG class name: A
DEBUG instance created of A
A.test called
A { createdAt: 2026-04-23T09:26:26.976Z }
```

### 6.2. Method Decorator

Decorator nhận 3 tham số: `prototype`, `methodName`, `descriptor`. Có thể ghi đè `descriptor.value` để "wrap" method.

```ts
function LogCall(target: any, key: string, descriptor: PropertyDescriptor) {
  const original = descriptor.value;
  descriptor.value = function (...args: any[]) {
    console.log(`→ calling ${key} with`, args);
    const result = original.apply(this, args);
    console.log(`← ${key} returned`, result);
    return result;
  };
}

class Calculator {
  @LogCall
  add(a: number, b: number) {
    return a + b;
  }
}

new Calculator().add(2, 3);
```

**Output:**
```
→ calling add with [ 2, 3 ]
← add returned 5
```

### 6.3. Property Decorator

Nhận `prototype` và `propertyKey`. Thường dùng với `Object.defineProperty` để tạo getter/setter tùy biến.

```ts
function Uppercase(target: any, key: string) {
  let value: string;
  Object.defineProperty(target, key, {
    get: () => value,
    set: (newVal: string) => { value = newVal.toUpperCase(); },
    enumerable: true,
    configurable: true,
  });
}

class User {
  @Uppercase
  name!: string;
}

const u = new User();
u.name = "hello";
console.log(u.name); // HELLO
```

### 6.4. Parameter Decorator

Nhận `prototype`, `methodName`, `parameterIndex`. Thường dùng để **đánh dấu** (mark) tham số — giá trị thật được xử lý bởi method decorator đi kèm.

```ts
function Required(target: any, key: string, index: number) {
  console.log(`Param ${index} of ${key} is required`);
}

class Api {
  getUser(@Required id: string) {}
}
```

---

## 7. Kết hợp nhiều decorator

```ts
@A @B class C {}
// Thứ tự chạy: B trước, A sau  (tương đương: A(B(C)))
```

Giống toán học: `(f ∘ g)(x) = f(g(x))` — áp dụng từ **trong ra ngoài**.

```ts
function A(target: any) { console.log("A"); }
function B(target: any) { console.log("B"); }

@A @B class C {}
// Output:
// B
// A
```

---

## 8. TypeScript compile `@Decorator` ra gì?

Xem file `.js` sau khi compile:

```js
// TypeScript source:
// @Log("DEBUG") class A { test() {} }

let A = class A {
  test() {}
};
A = __decorate([ Log("DEBUG") ], A);  // ← gán lại A bằng kết quả decorator
```

Helper `__decorate` về bản chất chỉ làm:
```js
A = Log("DEBUG")(A);
```

Đó là lý do decorator **có thể thay thế** class gốc: nó chỉ là phép gán.

---

## 9. Use cases thường gặp

| Use case | Loại decorator | Ví dụ thư viện |
|---|---|---|
| Đăng ký route HTTP | Class + Method | NestJS `@Controller`, `@Get` |
| Dependency Injection | Class | Angular `@Injectable`, NestJS `@Injectable` |
| Validation input | Property + Parameter | `class-validator` `@IsEmail` |
| Logging / Profiling | Method | Custom `@LogCall`, `@Memoize` |
| ORM mapping | Class + Property | TypeORM `@Entity`, `@Column` |
| Serialization | Property | `class-transformer` `@Expose` |

---

## 10. Lưu ý quan trọng

1. **Decorator chạy tại thời điểm định nghĩa class**, không phải runtime → không dùng được biến runtime bên trong factory.
2. **Class decorator** nhận constructor; nếu cần biết instance, phải `return class extends target`.
3. **Experimental Decorators (legacy)** khác **Stage 3 Decorators (ES standard, TS 5.0+)** — signature khác nhau. Bài này dùng legacy (`experimentalDecorators: true`).
4. **Thứ tự chạy khi nhiều decorator**: từ dưới lên (hoặc từ phải sang trái nếu viết cùng dòng).
5. Muốn dùng `Reflect.metadata` (reflection) cần thêm `reflect-metadata` package + `emitDecoratorMetadata: true`.

---

## 11. Tóm tắt một câu

> **Decorator = một function được gọi tại lúc class được định nghĩa, nhận target làm input, và có thể quan sát/sửa đổi/thay thế target đó — tất cả đều chỉ là gọi hàm JavaScript bình thường.**
