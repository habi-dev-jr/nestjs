"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const decorators_1 = require("../core/decorators");
const user_service_1 = require("./user.service");
const logger_service_1 = require("./logger.service");
let UserController = class UserController {
    // 👇 DI xảy ra ở đây — container nhìn vào kiểu tham số rồi tự inject
    constructor(userService, logger) {
        this.userService = userService;
        this.logger = logger;
    }
    findAll() {
        this.logger.log("GET /users");
        return this.userService.findAll();
    }
    count() {
        this.logger.log("GET /users/count");
        return { total: this.userService.count() };
    }
};
exports.UserController = UserController;
__decorate([
    (0, decorators_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], UserController.prototype, "findAll", null);
__decorate([
    (0, decorators_1.Get)("count"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], UserController.prototype, "count", null);
exports.UserController = UserController = __decorate([
    (0, decorators_1.Controller)("users"),
    __metadata("design:paramtypes", [user_service_1.UserService,
        logger_service_1.LoggerService])
], UserController);
