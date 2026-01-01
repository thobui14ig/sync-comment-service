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
exports.GetCommentPublicUseCase = void 0;
const facebook_public_service_1 = require("../../infrastructure/services/facebook-public.service");
const common_1 = require("@nestjs/common");
let GetCommentPublicUseCase = class GetCommentPublicUseCase {
    constructor(facebookService) {
        this.facebookService = facebookService;
    }
    async executeOne(link) {
        const postId = link.postIdV1 ?? link.postId;
        let data = await this.facebookService.getOneComment(postId);
        return data;
    }
    async executeMany(link) {
        const postId = link.postIdV1 ?? link.postId;
        return await this.facebookService.getManyComments(postId);
    }
};
exports.GetCommentPublicUseCase = GetCommentPublicUseCase;
exports.GetCommentPublicUseCase = GetCommentPublicUseCase = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [facebook_public_service_1.FacebookPublicService])
], GetCommentPublicUseCase);
//# sourceMappingURL=get-comment-public.js.map