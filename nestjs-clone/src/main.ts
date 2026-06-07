import "reflect-metadata";
import { createApp } from "./core/app";
import { AppModule } from "./example/app.module";

const app = createApp(AppModule);
app.listen(3000);
