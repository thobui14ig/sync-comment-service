import { GetCommentPrivateUseCase } from '@application/get-comment-private/get-comment-private';
import { GetCommentPublicUseCase } from '@application/get-comment-public/get-comment-public';
import { ICommentResponse } from '@application/get-comment-public/get-comment-public.i';
import { LinkEntity, LinkType } from '@domain/entities/links.entity';
import { RedisService } from '@infrastructure/common/redis/redis.service';
import { CustomerPhoneRepository } from '@infrastructure/repositories/customer-phone-repository';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
export declare class SyncCommentUseCase {
    private configService;
    private redisService;
    private getCommentPulic;
    private getCommentPrivate;
    private customerPhoneRepository;
    private httpService;
    linksPublic: LinkEntity[];
    linksPrivate: LinkEntity[];
    isRunning: boolean;
    constructor(configService: ConfigService, redisService: RedisService, getCommentPulic: GetCommentPublicUseCase, getCommentPrivate: GetCommentPrivateUseCase, customerPhoneRepository: CustomerPhoneRepository, httpService: HttpService);
    startMonitoring(): Promise<[void[], void[]]>;
    handleStartMonitoring(links: LinkEntity[], type: LinkType): Promise<void[]>;
    handlePostsPublic(linksRunning: LinkEntity[]): Promise<void[]>;
    handlePostsPrivate(linksRunning: LinkEntity[]): Promise<void[]>;
    processLinkPublic(link: LinkEntity): Promise<void>;
    processLinkPrivate(link: LinkEntity): Promise<void>;
    getLinkSchedule(): Promise<any>;
    processComment(linkId: number, dataComment: ICommentResponse, postId: string): Promise<import("axios").AxiosResponse<any, {
        commentId: string;
        userNameComment: string;
        commentMessage: string;
        phoneNumber: string;
        userIdComment: string;
        commentCreatedAt: string;
        linkId?: number;
        postId?: string;
    }, {}>>;
    sendComment(dataComment: ICommentResponse): Promise<import("axios").AxiosResponse<any, {
        commentId: string;
        userNameComment: string;
        commentMessage: string;
        phoneNumber: string;
        userIdComment: string;
        commentCreatedAt: string;
        linkId?: number;
        postId?: string;
    }, {}>>;
    processCommentAddZalo(dataComments: ICommentResponse[]): Promise<import("typeorm").InsertResult>;
}
