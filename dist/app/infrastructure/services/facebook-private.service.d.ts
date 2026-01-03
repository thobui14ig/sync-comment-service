import { RedisService } from '@infrastructure/common/redis/redis.service';
import { ProxyRepository } from '@infrastructure/repositories/proxy-repository';
import { TokenRepository } from '@infrastructure/repositories/token-repository';
import { HttpService } from '@nestjs/axios';
export declare class FacebookPrivateService {
    private readonly httpService;
    private readonly tokenRepository;
    private readonly proxyRepository;
    redisService: RedisService;
    constructor(httpService: HttpService, tokenRepository: TokenRepository, proxyRepository: ProxyRepository, redisService: RedisService);
    private fetchComments;
    private mapCommentData;
    private handleError;
    getManyComments(postId: string): Promise<any>;
    getOneComment(postId: string): Promise<any>;
}
