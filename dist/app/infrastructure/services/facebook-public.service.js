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
exports.FacebookPublicService = void 0;
const common_1 = require("@nestjs/common");
const facebook_base_service_1 = require("./facebook-base.service");
const axios_1 = require("@nestjs/axios");
const proxy_repository_1 = require("../repositories/proxy-repository");
const helper_1 = require("../../common/helper");
const redis_service_1 = require("../common/redis/redis.service");
let FacebookPublicService = class FacebookPublicService extends facebook_base_service_1.FacebookBaseService {
    constructor(httpService, proxyRepository, redisService) {
        super(httpService, proxyRepository, redisService);
        this.fbUrl = 'https://www.facebook.com';
        this.fbGraphql = 'https://www.facebook.com/api/graphql';
    }
    encodePostId(postId) {
        return Buffer.from(`feedback:${postId}`, 'utf8').toString('base64');
    }
    async handleFbBlock(response, proxy) {
        const code = response?.data?.errors?.[0]?.code;
        if (code === 1675004) {
            await this.proxyRepository.updateProxyFbBlock(proxy);
        }
    }
    parseEdges(raw) {
        if (!raw)
            return null;
        const getEdges = (data) => data?.node
            ?.comment_rendering_instance_for_feed_location
            ?.comments?.edges;
        let edges = getEdges(raw.data);
        if (Array.isArray(edges))
            return edges;
        if (typeof raw === 'string') {
            try {
                const parsed = JSON.parse(raw.trim().split('\n')[0]);
                edges = getEdges(parsed);
                return Array.isArray(edges) ? edges : null;
            }
            catch {
                return null;
            }
        }
        return null;
    }
    async fetchRawEdges(postId) {
        const encodedPostId = this.encodePostId(postId);
        const proxyAgent = await this.getProxyAgent();
        if (!proxyAgent)
            return null;
        const { proxy, httpsAgent } = proxyAgent;
        const headers = (0, helper_1.getHeaderComment)(this.fbUrl);
        const body = (0, helper_1.getBodyComment)(encodedPostId);
        try {
            const res = await this.postRequest(this.fbGraphql, body, headers, httpsAgent);
            await this.handleFbBlock(res, proxy);
            return this.parseEdges(res.data);
        }
        catch (err) {
            console.error('[FacebookPublicService] fetch error:', err?.message, proxy);
            return null;
        }
    }
    async getOneComment(postId) {
        const edges = await this.fetchRawEdges(postId);
        if (!edges || edges.length === 0)
            return null;
        if (postId == "122103214401092454") {
            console.log((0, helper_1.handleDataComment)(edges[0]));
        }
        return (0, helper_1.handleDataComment)(edges[0]) ?? null;
    }
    async getManyComments(postId) {
        const edges = await this.fetchRawEdges(postId);
        if (!edges || edges.length === 0)
            return [];
        return edges.map(e => (0, helper_1.handleDataComment)(e)).filter(Boolean);
    }
};
exports.FacebookPublicService = FacebookPublicService;
exports.FacebookPublicService = FacebookPublicService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService,
        proxy_repository_1.ProxyRepository,
        redis_service_1.RedisService])
], FacebookPublicService);
//# sourceMappingURL=facebook-public.service.js.map