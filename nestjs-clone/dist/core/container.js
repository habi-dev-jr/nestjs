"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Container = void 0;
require("reflect-metadata");
const metadata_keys_1 = require("./metadata-keys");
// DI Container — tạo singleton instance và tự động inject dependencies
class Container {
    constructor() {
        this.instances = new Map();
    }
    resolve(target) {
        // Đã tồn tại → trả về instance cũ (singleton)
        if (this.instances.has(target))
            return this.instances.get(target);
        const isInjectable = Reflect.getMetadata(metadata_keys_1.META.INJECTABLE, target);
        if (!isInjectable) {
            throw new Error(`${target.name} chưa có @Injectable() / @Controller() — không thể inject`);
        }
        // 👇 Phép màu của DI: đọc kiểu tham số constructor từ metadata
        // (TypeScript emit ra nhờ option "emitDecoratorMetadata": true)
        const paramTypes = Reflect.getMetadata("design:paramtypes", target) || [];
        // Đệ quy resolve dependency
        const deps = paramTypes.map((dep) => this.resolve(dep));
        const instance = new target(...deps);
        this.instances.set(target, instance);
        console.log(`[DI] Created ${target.name}`);
        return instance;
    }
}
exports.Container = Container;
