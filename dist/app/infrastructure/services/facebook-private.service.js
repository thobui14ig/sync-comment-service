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
exports.FacebookPrivateService = void 0;
const helper_1 = require("../../common/helper");
const token_entity_1 = require("../../domain/entities/token.entity");
const redis_service_1 = require("../common/redis/redis.service");
const proxy_repository_1 = require("../repositories/proxy-repository");
const token_repository_1 = require("../repositories/token-repository");
const service_i_1 = require("../service.i");
const axios_1 = require("@nestjs/axios");
const common_1 = require("@nestjs/common");
const dayjs = require("dayjs");
const utc = require("dayjs/plugin/utc");
const rxjs_1 = require("rxjs");
dayjs.extend(utc);
let FacebookPrivateService = class FacebookPrivateService {
    constructor(httpService, tokenRepository, proxyRepository, redisService) {
        this.httpService = httpService;
        this.tokenRepository = tokenRepository;
        this.proxyRepository = proxyRepository;
        this.redisService = redisService;
    }
    async fetchComments(postId, token, proxy) {
        const httpsAgent = (0, helper_1.getHttpAgent)(proxy);
        const headers = {
            'authority': 'graph.facebook.com',
            'sec-ch-ua': '" Not A;Brand";v="99", "Chromium";v="99", "Opera";v="85"',
            'sec-ch-ua-mobile': '?0',
            'sec-ch-ua-platform': '"Windows"',
            'upgrade-insecure-requests': '1',
            'user-agent': "Mozilla/5.0 (Windows NT 6.1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/90.0.4430.212 Safari/537.36",
            'accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
            'sec-fetch-site': 'none',
            'sec-fetch-mode': 'navigate',
            'sec-fetch-user': '?1',
            'sec-fetch-dest': 'document',
            'accept-language': "en-US,en;q=0.9,vi;q=0.8",
        };
        const params = {
            order: "reverse_chronological",
            limit: "10",
            access_token: token,
            created_time: "created_time"
        };
        const res = await (0, rxjs_1.firstValueFrom)(this.httpService.get(`https://graph.facebook.com/${postId}/comments`, {
            headers,
            httpsAgent,
            params,
        }));
        return res.data?.data || [];
    }
    mapCommentData(comment) {
        return {
            commentId: btoa(encodeURIComponent(`comment:${comment?.id}`)),
            userNameComment: comment?.from?.name,
            commentMessage: comment?.message,
            phoneNumber: (0, helper_1.extractPhoneNumber)(comment?.message),
            userIdComment: comment?.from?.id,
            commentCreatedAt: dayjs(comment?.created_time).utc().format('YYYY-MM-DD HH:mm:ss')
        };
    }
    async handleError(error, token, proxy, postId) {
        if (error?.message?.includes('Client network socket disconnected before secure TLS connection was established') ||
            error?.message?.includes('connect ECONNREFUSED') ||
            error?.status === 407 ||
            error?.message?.includes('connect EHOSTUNREACH') ||
            error?.message?.includes('Proxy connection ended before receiving CONNECT')) {
            await this.proxyRepository.updateProxyDie(proxy);
        }
        const code = error?.response?.data?.error?.code;
        const msg = error?.response?.data?.error?.message;
        if (code === 100 && msg?.includes('Unsupported get request. Object with ID')) {
            await this.proxyRepository.updateProxyDie(proxy);
        }
        if (code === 190) {
            await this.tokenRepository.updateStatusToken(token, token_entity_1.TokenStatus.DIE);
        }
        if (error?.response?.status === 400) {
            if (code === 368)
                await this.tokenRepository.updateStatusToken(token, token_entity_1.TokenStatus.LIMIT);
            if (code === 190 || code === 10)
                await this.tokenRepository.updateStatusToken(token, token_entity_1.TokenStatus.DIE);
        }
    }
    async getManyComments(postId) {
        const token = await this.tokenRepository.getTokenCrawCmtActiveFromDb();
        if (!token)
            return null;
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
        try {
            const comments = await this.fetchComments(postId, token.tokenValue, proxy);
            return comments.map(c => this.mapCommentData(c));
        }
        catch (error) {
            await this.handleError(error, token, proxy, postId);
            return null;
        }
    }
    async getOneComment(postId) {
        const all = await this.getManyComments(postId);
        if (!all || all.length === 0)
            return null;
        return all[0];
    }
};
exports.FacebookPrivateService = FacebookPrivateService;
exports.FacebookPrivateService = FacebookPrivateService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService,
        token_repository_1.TokenRepository,
        proxy_repository_1.ProxyRepository,
        redis_service_1.RedisService])
], FacebookPrivateService);
//# sourceMappingURL=facebook-private.service.js.map