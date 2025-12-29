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
exports.ProxyRepository = void 0;
const helper_1 = require("../../../common/helper");
const proxy_entity_1 = require("../../../domain/entities/proxy.entity");
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
let ProxyRepository = class ProxyRepository {
    constructor(repo) {
        this.repo = repo;
        this.proxies = [];
    }
    findOne(id) {
        return this.repo.findOne({
            where: {
                id,
            },
        });
    }
    async getRandomProxy() {
        const proxies = await this.repo.find({
            where: {
                status: proxy_entity_1.ProxyStatus.ACTIVE,
                isFbBlock: false
            }
        });
        if (proxies.length === 0) {
            await (0, helper_1.delay)(5000);
            return this.getRandomProxy();
        }
        const randomIndex = Math.floor(Math.random() * this.proxies?.length);
        const randomProxy = proxies[randomIndex];
        return randomProxy;
    }
    updateProxyFbBlock(proxy) {
        return this.repo.update(proxy.id, { isFbBlock: true });
    }
    updateProxyDie(proxy, errorCode) {
        return this.repo.update(proxy.id, { status: proxy_entity_1.ProxyStatus.IN_ACTIVE });
    }
    updateProxyByProxyValue(proxy) {
        return this.repo
            .createQueryBuilder()
            .update('proxy')
            .set({
            status: proxy.status
        })
            .where('proxyAddress = :proxy', { proxy: proxy.proxyAddress })
            .execute();
    }
};
exports.ProxyRepository = ProxyRepository;
exports.ProxyRepository = ProxyRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(proxy_entity_1.ProxyEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], ProxyRepository);
//# sourceMappingURL=proxy-repository.js.map