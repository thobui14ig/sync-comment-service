import { FacebookBaseService } from './facebook-base.service';
import { HttpService } from '@nestjs/axios';
import { ProxyRepository } from '@infrastructure/repositories/proxy-repository';
import { RedisService } from '@infrastructure/common/redis/redis.service';
export declare class FacebookPublicService extends FacebookBaseService {
    private readonly fbUrl;
    private readonly fbGraphql;
    constructor(httpService: HttpService, proxyRepository: ProxyRepository, redisService: RedisService);
    private encodePostId;
    private handleFbBlock;
    private parseEdges;
    private fetchRawEdges;
    getOneComment(postId: string): Promise<{
        commentId: any;
        userNameComment: any;
        commentMessage: any;
        phoneNumber: string;
        userIdComment: any;
        commentCreatedAt: string;
    }>;
    getManyComments(postId: string): Promise<{
        commentId: any;
        userNameComment: any;
        commentMessage: any;
        phoneNumber: string;
        userIdComment: any;
        commentCreatedAt: string;
    }[]>;
}
