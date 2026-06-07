"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Post = exports.Get = void 0;
exports.Injectable = Injectable;
exports.Controller = Controller;
exports.Module = Module;
require("reflect-metadata");
const metadata_keys_1 = require("./metadata-keys");
// ===== CLASS DECORATORS =====
// Đánh dấu class có thể được DI container tạo instance
function Injectable() {
    return (target) => {
        Reflect.defineMetadata(metadata_keys_1.META.INJECTABLE, true, target);
    };
}
// Đánh dấu class là controller + gán route prefix
function Controller(prefix = "") {
    return (target) => {
        Reflect.defineMetadata(metadata_keys_1.META.CONTROLLER_PREFIX, prefix, target);
        Reflect.defineMetadata(metadata_keys_1.META.INJECTABLE, true, target); // controller cũng injectable
    };
}
function Module(meta) {
    return (target) => {
        Reflect.defineMetadata(metadata_keys_1.META.MODULE, meta, target);
    };
}
function createRouteDecorator(httpMethod) {
    return (path = "") => {
        return (target, propertyKey) => {
            const routes = Reflect.getMetadata(metadata_keys_1.META.ROUTES, target.constructor) || [];
            routes.push({
                method: httpMethod,
                path,
                handlerName: propertyKey,
            });
            Reflect.defineMetadata(metadata_keys_1.META.ROUTES, routes, target.constructor);
        };
    };
}
exports.Get = createRouteDecorator("GET");
exports.Post = createRouteDecorator("POST");
