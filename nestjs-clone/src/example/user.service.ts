import { Injectable } from "../core/decorators";
import { LoggerService } from "./logger.service";

@Injectable()
export class UserService {
  // UserService cũng có dependency → DI chain nhiều tầng
  constructor(private logger: LoggerService) {}

  private users = [
    { id: 1, name: "Alice" },
    { id: 2, name: "Bob" },
  ];

  findAll() {
    this.logger.log("UserService.findAll");
    return this.users;
  }

  count() {
    return this.users.length;
  }
}
