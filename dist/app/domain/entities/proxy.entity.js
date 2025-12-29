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
exports.ProxyEntity = exports.ProxyStatus = void 0;
const typeorm_1 = require("typeorm");
var ProxyStatus;
(function (ProxyStatus) {
    ProxyStatus["ACTIVE"] = "active";
    ProxyStatus["IN_ACTIVE"] = "inactive";
})(ProxyStatus || (exports.ProxyStatus = ProxyStatus = {}));
let ProxyEntity = class ProxyEntity {
};
exports.ProxyEntity = ProxyEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], ProxyEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'proxy_address', type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], ProxyEntity.prototype, "proxyAddress", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 'active' }),
    __metadata("design:type", String)
], ProxyEntity.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: false, name: 'is_fb_block' }),
    __metadata("design:type", Boolean)
], ProxyEntity.prototype, "isFbBlock", void 0);
exports.ProxyEntity = ProxyEntity = __decorate([
    (0, typeorm_1.Entity)('proxy')
], ProxyEntity);
//# sourceMappingURL=proxy.entity.js.map