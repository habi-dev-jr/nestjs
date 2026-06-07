import "reflect-metadata";
import { META } from "./metadata-keys";

// DI Container — tạo singleton instance và tự động inject dependencies
export class Container {
  private instances = new Map<any, any>();

  resolve<T>(target: any): T {
    // Đã tồn tại → trả về instance cũ (singleton)
    if (this.instances.has(target)) return this.instances.get(target);

    const isInjectable = Reflect.getMetadata(META.INJECTABLE, target);
    if (!isInjectable) {
      throw new Error(
        `${target.name} chưa có @Injectable() / @Controller() — không thể inject`,
      );
    }

    // 👇 Phép màu của DI: đọc kiểu tham số constructor từ metadata
    // (TypeScript emit ra nhờ option "emitDecoratorMetadata": true)
    const paramTypes: any[] =
      Reflect.getMetadata("design:paramtypes", target) || [];

    // Đệ quy resolve dependency
    const deps = paramTypes.map((dep) => this.resolve(dep));

    const instance = new target(...deps);
    this.instances.set(target, instance);
    console.log(`[DI] Created ${target.name}`);
    return instance;
  }
}
