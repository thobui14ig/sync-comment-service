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
exports.CookieEntity = exports.CookieStatus = void 0;
const typeorm_1 = require("typeorm");
var CookieStatus;
(function (CookieStatus) {
    CookieStatus["ACTIVE"] = "active";
    CookieStatus["INACTIVE"] = "inactive";
    CookieStatus["LIMIT"] = "limit";
    CookieStatus["DIE"] = "die";
})(CookieStatus || (exports.CookieStatus = CookieStatus = {}));
let CookieEntity = class CookieEntity {
};
exports.CookieEntity = CookieEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], CookieEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], CookieEntity.prototype, "cookie", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by' }),
    __metadata("design:type", Number)
], CookieEntity.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'token', type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], CookieEntity.prototype, "token", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: CookieStatus, default: CookieStatus.ACTIVE }),
    __metadata("design:type", String)
], CookieEntity.prototype, "status", void 0);
exports.CookieEntity = CookieEntity = __decorate([
    (0, typeorm_1.Entity)('cookie')
], CookieEntity);
//# sourceMappingURL=cookie.entity.js.map