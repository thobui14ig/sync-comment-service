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
exports.VpsEntity = exports.VpsStatus = void 0;
const typeorm_1 = require("typeorm");
var VpsStatus;
(function (VpsStatus) {
    VpsStatus["Live"] = "live";
    VpsStatus["Die"] = "die";
})(VpsStatus || (exports.VpsStatus = VpsStatus = {}));
let VpsEntity = class VpsEntity {
};
exports.VpsEntity = VpsEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], VpsEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], VpsEntity.prototype, "ip", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], VpsEntity.prototype, "port", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], VpsEntity.prototype, "speed", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: VpsStatus.Live }),
    __metadata("design:type", String)
], VpsEntity.prototype, "status", void 0);
exports.VpsEntity = VpsEntity = __decorate([
    (0, typeorm_1.Entity)('vps')
], VpsEntity);
//# sourceMappingURL=vps.entity.js.map