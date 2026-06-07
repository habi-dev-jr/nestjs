import "reflect-metadata";
import { META } from "./metadata-keys";

// ===== CLASS DECORATORS =====

// Đánh dấu class có thể được DI container tạo instance
export function Injectable(): ClassDecorator {
  return (target) => {
    Reflect.defineMetadata(META.INJECTABLE, true, target);
  };
}

// Đánh dấu class là controller + gán route prefix
export function Controller(prefix = ""): ClassDecorator {
  return (target) => {
    Reflect.defineMetadata(META.CONTROLLER_PREFIX, prefix, target);
    Reflect.defineMetadata(META.INJECTABLE, true, target); // controller cũng injectable
  };
}

// Khai báo module — wire controllers & providers lại
type ModuleMeta = { controllers?: any[]; providers?: any[] };
export function Module(meta: ModuleMeta): ClassDecorator {
  return (target) => {
    Reflect.defineMetadata(META.MODULE, meta, target);
  };
}

// ===== METHOD DECORATORS (HTTP routes) =====

export type RouteDef = { method: string; path: string; handlerName: string };

function createRouteDecorator(httpMethod: string) {
  return (path = ""): MethodDecorator => {
    return (target, propertyKey) => {
      const routes: RouteDef[] =
        Reflect.getMetadata(META.ROUTES, target.constructor) || [];
      routes.push({
        method: httpMethod,
        path,
        handlerName: propertyKey as string,
      });
      Reflect.defineMetadata(META.ROUTES, routes, target.constructor);
    };
  };
}

export const Get = createRouteDecorator("GET");
export const Post = createRouteDecorator("POST");
