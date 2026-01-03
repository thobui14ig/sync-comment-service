"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FacebookBaseService = void 0;
const rxjs_1 = require("rxjs");
const helper_1 = require("../../common/helper");
const service_i_1 = require("../service.i");
class FacebookBaseService {
    constructor(httpService, proxyRepository, redisService) {
        this.httpService = httpService;
        this.proxyRepository = proxyRepository;
        this.redisService = redisService;
    }
    async getProxyAgent() {
        const dataRedis = await this.redisService.get(service_i_1.LoadResource.PROXY);
        let proxy = null;
        if (dataRedis) {
            const proxies = JSON.parse(dataRedis);
            const randomIndex = Math.floor(Math.random() * proxies?.length);
            proxy = proxies[randomIndex];
        }
        else {
            proxy = await this.proxyRepository.getRandomProxy();
        }
        if (!proxy)
            return null;
        const httpsAgent = (0, helper_1.getHttpAgent)(proxy);
        return { proxy, httpsAgent };
    }
    async postRequest(url, body, headers, httpsAgent) {
        return (0, rxjs_1.firstValueFrom)(this.httpService.post(url, body, { headers, httpsAgent }));
    }
    async getRequest(url, params, headers, httpsAgent) {
        return (0, rxjs_1.firstValueFrom)(this.httpService.get(url, { params, headers, httpsAgent }));
    }
}
exports.FacebookBaseService = FacebookBaseService;
//# sourceMappingURL=facebook-base.service.js.map