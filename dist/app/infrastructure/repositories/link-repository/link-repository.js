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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LinkRepository = void 0;
const links_entity_1 = require("../../../domain/entities/links.entity");
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
let LinkRepository = class LinkRepository {
    constructor(repo, conenction) {
        this.repo = repo;
        this.conenction = conenction;
    }
    getLinkOrtherId(postId) {
        return this.repo.findOne({
            where: {
                postId: (0, typeorm_2.Not)(postId),
                type: links_entity_1.LinkType.PRIVATE
            }
        });
    }
    getPostStarted() {
        return this.repo.find({
            where: {
                status: (0, typeorm_2.In)([links_entity_1.LinkStatus.Started, links_entity_1.LinkStatus.Pending]),
                type: (0, typeorm_2.Not)(links_entity_1.LinkType.DIE),
                delayTime: (0, typeorm_2.MoreThanOrEqual)(0),
                isDelete: false
            },
            select: {
                id: true,
                postId: true,
                postIdV1: true,
                delayTime: true,
                linkUrl: true,
                type: true,
            }
        });
    }
};
exports.LinkRepository = LinkRepository;
exports.LinkRepository = LinkRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(links_entity_1.LinkEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.DataSource])
], LinkRepository);
//# sourceMappingURL=link-repository.js.map