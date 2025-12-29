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
exports.TokenEntity = exports.TokenType = exports.TokenStatus = void 0;
const typeorm_1 = require("typeorm");
var TokenStatus;
(function (TokenStatus) {
    TokenStatus["ACTIVE"] = "active";
    TokenStatus["INACTIVE"] = "inactive";
    TokenStatus["LIMIT"] = "limit";
    TokenStatus["DIE"] = "die";
})(TokenStatus || (exports.TokenStatus = TokenStatus = {}));
var TokenType;
(function (TokenType) {
    TokenType["EAADo1"] = "EAADo1";
    TokenType["EAAAAAY"] = "EAAAAAY";
})(TokenType || (exports.TokenType = TokenType = {}));
let TokenEntity = class TokenEntity {
};
exports.TokenEntity = TokenEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], TokenEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'token_value', type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], TokenEntity.prototype, "tokenValue", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'token_value_v1', type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], TokenEntity.prototype, "tokenValueV1", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: TokenStatus, default: TokenStatus.ACTIVE }),
    __metadata("design:type", String)
], TokenEntity.prototype, "status", void 0);
exports.TokenEntity = TokenEntity = __decorate([
    (0, typeorm_1.Entity)('token')
], TokenEntity);
//# sourceMappingURL=token.entity.js.map