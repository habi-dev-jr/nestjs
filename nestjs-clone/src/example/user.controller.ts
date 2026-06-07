import { Controller, Get } from "../core/decorators";
import { UserService } from "./user.service";
import { LoggerService } from "./logger.service";

@Controller("users")
export class UserController {
  // 👇 DI xảy ra ở đây — container nhìn vào kiểu tham số rồi tự inject
  constructor(
    private userService: UserService,
    private logger: LoggerService,
  ) {}

  @Get()
  findAll() {
    this.logger.log("GET /users");
    return this.userService.findAll();
  }

  @Get("count")
  count() {
    this.logger.log("GET /users/count");
    return { total: this.userService.count() };
  }
}
