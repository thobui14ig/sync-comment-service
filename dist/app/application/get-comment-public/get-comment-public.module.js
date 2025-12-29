"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetCommentPublicUseCaseModule = void 0;
const services_module_1 = require("../../infrastructure/services/services.module");
const common_1 = require("@nestjs/common");
const get_comment_public_1 = require("./get-comment-public");
let GetCommentPublicUseCaseModule = class GetCommentPublicUseCaseModule {
};
exports.GetCommentPublicUseCaseModule = GetCommentPublicUseCaseModule;
exports.GetCommentPublicUseCaseModule = GetCommentPublicUseCaseModule = __decorate([
    (0, common_1.Module)({
        imports: [
            services_module_1.ServicesModule
        ],
        controllers: [],
        providers: [get_comment_public_1.GetCommentPublicUseCase],
        exports: [get_comment_public_1.GetCommentPublicUseCase],
    })
], GetCommentPublicUseCaseModule);
//# sourceMappingURL=get-comment-public.module.js.map