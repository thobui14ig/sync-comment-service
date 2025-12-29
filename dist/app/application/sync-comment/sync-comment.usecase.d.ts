import { GetCommentPrivateUseCase } from '@application/get-comment-private/get-comment-private';
import { GetCommentPublicUseCase } from '@application/get-comment-public/get-comment-public';
import { LinkEntity, LinkType } from '@domain/entities/links.entity';
import { RedisService } from '@infrastructure/common/redis/redis.service';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
export declare class SyncCommentUseCase {
    private configService;
    private redisService;
    private getCommentPulic;
    private getCommentPrivate;
    private httpService;
    linksPublic: LinkEntity[];
    linksPrivate: LinkEntity[];
    isRunning: boolean;
    constructor(configService: ConfigService, redisService: RedisService, getCommentPulic: GetCommentPublicUseCase, getCommentPrivate: GetCommentPrivateUseCase, httpService: HttpService);
    startMonitoring(): Promise<[void[], void[]]>;
    handleStartMonitoring(links: LinkEntity[], type: LinkType): Promise<void[]>;
    handlePostsPublic(linksRunning: LinkEntity[]): Promise<void[]>;
    handlePostsPrivate(linksRunning: LinkEntity[]): Promise<void[]>;
    processLinkPublic(link: LinkEntity): Promise<void>;
    processLinkPrivate(link: LinkEntity): Promise<void>;
    getLinkSchedule(): Promise<any>;
    processComment(linkId: number, dataComment: any, postId: string): Promise<import("axios").AxiosResponse<any, any, {}>>;
    sendComment(dataComment: any): Promise<import("axios").AxiosResponse<any, any, {}>>;
}
