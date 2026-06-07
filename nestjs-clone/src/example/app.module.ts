import { Module } from "../core/decorators";
import { UserController } from "./user.controller";
import { UserService } from "./user.service";
import { LoggerService } from "./logger.service";

@Module({
  controllers: [UserController],
  providers: [UserService, LoggerService],
})
export class AppModule {}
