"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const http_1 = __importDefault(require("http"));
const metadata_keys_1 = require("./metadata-keys");
const container_1 = require("./container");
function createApp(RootModule) {
    const meta = Reflect.getMetadata(metadata_keys_1.META.MODULE, RootModule);
    if (!meta)
        throw new Error(`${RootModule.name} không phải là @Module`);
    const container = new container_1.Container();
    const { controllers = [], providers = [] } = meta;
    // 1) Khởi tạo tất cả providers (để cache trong container)
    providers.forEach((p) => container.resolve(p));
    // 2) Đăng ký route từ mỗi controller
    const routes = [];
    controllers.forEach((Ctrl) => {
        const instance = container.resolve(Ctrl);
        const prefix = Reflect.getMetadata(metadata_keys_1.META.CONTROLLER_PREFIX, Ctrl) || "";
        const defs = Reflect.getMetadata(metadata_keys_1.META.ROUTES, Ctrl) || [];
        defs.forEach((def) => {
            const fullPath = ("/" + prefix + "/" + def.path)
                .replace(/\/+/g, "/")
                .replace(/\/$/, "") || "/";
            routes.push({
                method: def.method,
                fullPath,
                handler: instance[def.handlerName].bind(instance),
            });
            console.log(`[Route] ${def.method.padEnd(4)} ${fullPath}  →  ${Ctrl.name}.${def.handlerName}`);
        });
    });
    return {
        listen(port) {
            const server = http_1.default.createServer(async (req, res) => {
                const urlPath = (req.url || "").split("?")[0].replace(/\/$/, "") || "/";
                const match = routes.find((r) => r.method === req.method && r.fullPath === urlPath);
                if (!match) {
                    res.writeHead(404, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ error: "Not Found", path: urlPath }));
                    return;
                }
                try {
                    const result = await match.handler();
                    res.writeHead(200, { "Content-Type": "application/json" });
                    res.end(JSON.stringify(result));
                }
                catch (e) {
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
