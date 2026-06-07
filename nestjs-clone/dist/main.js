"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const app_1 = require("./core/app");
const app_module_1 = require("./example/app.module");
const app = (0, app_1.createApp)(app_module_1.AppModule);
app.listen(3000);
