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
exports.LinkEntity = exports.LinkType = exports.LinkStatus = void 0;
const typeorm_1 = require("typeorm");
var LinkStatus;
(function (LinkStatus) {
    LinkStatus["Pending"] = "pending";
    LinkStatus["Started"] = "started";
})(LinkStatus || (exports.LinkStatus = LinkStatus = {}));
var LinkType;
(function (LinkType) {
    LinkType["DIE"] = "die";
    LinkType["UNDEFINED"] = "undefined";
    LinkType["PUBLIC"] = "public";
    LinkType["PRIVATE"] = "private";
})(LinkType || (exports.LinkType = LinkType = {}));
let LinkEntity = class LinkEntity {
};
exports.LinkEntity = LinkEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], LinkEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id' }),
    __metadata("design:type", Number)
], LinkEntity.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 255, name: 'link_name', nullable: true }),
    __metadata("design:type", String)
], LinkEntity.prototype, "linkName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'content', nullable: true }),
    __metadata("design:type", String)
], LinkEntity.prototype, "content", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 255, name: 'link_url' }),
    __metadata("design:type", String)
], LinkEntity.prototype, "linkUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 255, nullable: true, name: 'post_id' }),
    __metadata("design:type", String)
], LinkEntity.prototype, "postId", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 255, nullable: true, name: 'post_id_v1' }),
    __metadata("design:type", String)
], LinkEntity.prototype, "postIdV1", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_comment_time' }),
    __metadata("design:type", Date)
], LinkEntity.prototype, "lastCommentTime", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0, name: 'delay_time' }),
    __metadata("design:type", Number)
], LinkEntity.prototype, "delayTime", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 'pending' }),
    __metadata("design:type", String)
], LinkEntity.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], LinkEntity.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: false }),
    __metadata("design:type", Boolean)
], LinkEntity.prototype, "process", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: false, name: 'is_deleted' }),
    __metadata("design:type", Boolean)
], LinkEntity.prototype, "isDelete", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: false, name: 'is_link_group' }),
    __metadata("design:type", Boolean)
], LinkEntity.prototype, "isLinkGroup", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({
        name: 'created_at',
    }),
    __metadata("design:type", Date)
], LinkEntity.prototype, "createdAt", void 0);
exports.LinkEntity = LinkEntity = __decorate([
    (0, typeorm_1.Entity)('links')
], LinkEntity);
//# sourceMappingURL=links.entity.js.map