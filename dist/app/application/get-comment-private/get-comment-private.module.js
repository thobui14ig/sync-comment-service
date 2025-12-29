"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetCommentPrivateUseCaseModule = void 0;
const common_1 = require("@nestjs/common");
const get_comment_private_1 = require("./get-comment-private");
const services_module_1 = require("../../infrastructure/services/services.module");
let GetCommentPrivateUseCaseModule = class GetCommentPrivateUseCaseModule {
};
exports.GetCommentPrivateUseCaseModule = GetCommentPrivateUseCaseModule;
exports.GetCommentPrivateUseCaseModule = GetCommentPrivateUseCaseModule = __decorate([
    (0, common_1.Module)({
        imports: [services_module_1.ServicesModule],
        controllers: [],
        providers: [get_comment_private_1.GetCommentPrivateUseCase],
        exports: [get_comment_private_1.GetCommentPrivateUseCase],
    })
], GetCommentPrivateUseCaseModule);
//# sourceMappingURL=get-comment-private.module.js.map