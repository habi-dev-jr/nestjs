import http from "http";
import { META } from "./metadata-keys";
import { Container } from "./container";
import type { RouteDef } from "./decorators";

type RouteEntry = { method: string; fullPath: string; handler: Function };

export function createApp(RootModule: any) {
  const meta = Reflect.getMetadata(META.MODULE, RootModule);
  if (!meta) throw new Error(`${RootModule.name} không phải là @Module`);

  const container = new Container();
  const { controllers = [], providers = [] } = meta;

  // 1) Khởi tạo tất cả providers (để cache trong container)
  providers.forEach((p: any) => container.resolve(p));

  // 2) Đăng ký route từ mỗi controller
  const routes: RouteEntry[] = [];
  controllers.forEach((Ctrl: any) => {
    const instance: any = container.resolve(Ctrl);
    const prefix: string =
      Reflect.getMetadata(META.CONTROLLER_PREFIX, Ctrl) || "";
    const defs: RouteDef[] = Reflect.getMetadata(META.ROUTES, Ctrl) || [];

    defs.forEach((def) => {
      const fullPath =
        ("/" + prefix + "/" + def.path)
          .replace(/\/+/g, "/")
          .replace(/\/$/, "") || "/";
      routes.push({
        method: def.method,
        fullPath,
        handler: instance[def.handlerName].bind(instance),
      });
      console.log(
        `[Route] ${def.method.padEnd(4)} ${fullPath}  →  ${Ctrl.name}.${def.handlerName}`,
      );
    });
  });

  return {
    listen(port: number) {
      const server = http.createServer(async (req, res) => {
        const urlPath =
          (req.url || "").split("?")[0].replace(/\/$/, "") || "/";
        const match = routes.find(
          (r) => r.method === req.method && r.fullPath === urlPath,
        );
        if (!match) {
          res.writeHead(404, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Not Found", path: urlPath }));
          return;
        }
        try {
          const result = await match.handler();
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify(result));
        } catch (e: any) {
          res.writeHead(500, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: e.message }));
        }
      });
      server.listen(port, () => {
        console.log(`\n🚀 Server listening on http://localhost:${port}\n`);
      });
    },
  };
}
