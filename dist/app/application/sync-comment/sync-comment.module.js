"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncCommentUseCaseModule = void 0;
const get_comment_private_module_1 = require("../get-comment-private/get-comment-private.module");
const get_comment_public_module_1 = require("../get-comment-public/get-comment-public.module");
const redis_module_1 = require("../../infrastructure/common/redis/redis.module");
const common_1 = require("@nestjs/common");
const sync_comment_usecase_1 = require("./sync-comment.usecase");
const axios_1 = require("@nestjs/axios");
const customer_phone_repository_1 = require("../../infrastructure/repositories/customer-phone-repository");
let SyncCommentUseCaseModule = class SyncCommentUseCaseModule {
};
exports.SyncCommentUseCaseModule = SyncCommentUseCaseModule;
exports.SyncCommentUseCaseModule = SyncCommentUseCaseModule = __decorate([
    (0, common_1.Module)({
        imports: [redis_module_1.RedisModule, get_comment_public_module_1.GetCommentPublicUseCaseModule, get_comment_private_module_1.GetCommentPrivateUseCaseModule, axios_1.HttpModule, customer_phone_repository_1.CustomerPhoneRepositoryModule],
        providers: [sync_comment_usecase_1.SyncCommentUseCase],
        exports: [sync_comment_usecase_1.SyncCommentUseCase],
    })
], SyncCommentUseCaseModule);
//# sourceMappingURL=sync-comment.module.js.map