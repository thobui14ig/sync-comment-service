"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServicesModule = void 0;
const proxy_repository_1 = require("../repositories/proxy-repository");
const common_1 = require("@nestjs/common");
const facebook_public_service_1 = require("./facebook-public.service");
const axios_1 = require("@nestjs/axios");
const facebook_private_service_1 = require("./facebook-private.service");
const token_repository_1 = require("../repositories/token-repository");
const services = [facebook_public_service_1.FacebookPublicService, facebook_private_service_1.FacebookPrivateService];
let ServicesModule = class ServicesModule {
};
exports.ServicesModule = ServicesModule;
exports.ServicesModule = ServicesModule = __decorate([
    (0, common_1.Module)({
        imports: [proxy_repository_1.ProxyRepositoryModule, token_repository_1.TokenRepositoryModule, axios_1.HttpModule],
        providers: [...services],
        exports: [...services],
    })
], ServicesModule);
//# sourceMappingURL=services.module.js.map