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
exports.SyncCommentUseCase = void 0;
const get_comment_private_1 = require("../get-comment-private/get-comment-private");
const get_comment_public_1 = require("../get-comment-public/get-comment-public");
const helper_1 = require("../../common/helper");
const links_entity_1 = require("../../domain/entities/links.entity");
const redis_service_1 = require("../../infrastructure/common/redis/redis.service");
const customer_phone_repository_1 = require("../../infrastructure/repositories/customer-phone-repository");
const axios_1 = require("@nestjs/axios");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const schedule_1 = require("@nestjs/schedule");
const rxjs_1 = require("rxjs");
const KEY_GET_COMMENT = 'share-link:execute-comment';
let SyncCommentUseCase = class SyncCommentUseCase {
    constructor(configService, redisService, getCommentPulic, getCommentPrivate, customerPhoneRepository, httpService) {
        this.configService = configService;
        this.redisService = redisService;
        this.getCommentPulic = getCommentPulic;
        this.getCommentPrivate = getCommentPrivate;
        this.customerPhoneRepository = customerPhoneRepository;
        this.httpService = httpService;
        this.linksPublic = [];
        this.linksPrivate = [];
        this.isRunning = false;
    }
    async startMonitoring() {
        if (this.isRunning)
            return;
        this.isRunning = true;
        try {
            const linksSchedule = await this.getLinkSchedule();
            const groupPost = (0, helper_1.groupPostsByType)(linksSchedule || []);
            for (const element of linksSchedule) {
                const itemPublic = this.linksPublic.find(item => item.id === element.id);
                if (itemPublic) {
                    itemPublic.delayTime = element.delayTime;
                }
                const itemPrivate = this.linksPrivate.find(item => item.id === element.id);
                if (itemPrivate) {
                    itemPrivate.delayTime = element.delayTime;
                }
            }
            return Promise.all([this.handleStartMonitoring((groupPost.public || []), links_entity_1.LinkType.PUBLIC), this.handleStartMonitoring((groupPost.private || []), links_entity_1.LinkType.PRIVATE)]);
        }
        catch (error) {
            console.log(error);
        }
        finally {
            this.isRunning = false;
        }
    }
    handleStartMonitoring(links, type) {
        let oldLinksRunning = [];
        if (type === links_entity_1.LinkType.PUBLIC) {
            oldLinksRunning = this.linksPublic;
        }
        else {
            oldLinksRunning = this.linksPrivate;
        }
        const oldIdsSet = new Set(oldLinksRunning.map(item => item.id));
        const linksRunning = links.filter(item => !oldIdsSet.has(item.id));
        if (type === links_entity_1.LinkType.PUBLIC) {
            this.linksPublic = links;
            return this.handlePostsPublic(linksRunning);
        }
        else {
            this.linksPrivate = links;
            return this.handlePostsPrivate(linksRunning);
        }
    }
    async handlePostsPublic(linksRunning) {
        const postHandle = linksRunning.map((link) => {
            return this.processLinkPublic(link);
        });
        return Promise.all([...postHandle]);
    }
    async handlePostsPrivate(linksRunning) {
        const postHandle = linksRunning.map((link) => {
            return this.processLinkPrivate(link);
        });
        return Promise.all(postHandle);
    }
    async processLinkPublic(link) {
        while (true) {
            const start = Date.now();
            const linkRuning = this.linksPublic.find(item => item.id === link.id);
            if (!linkRuning) {
                break;
            }
            ;
            let res = null;
            try {
                if (!link.isLinkGroup) {
                    res = await this.getCommentPulic.executeOne(link) || {};
                    if (res && !(0, helper_1.isEmptyObject)(res)) {
                        await this.processComment(link.id, res, link.postId);
                    }
                }
                else {
                    let dataComments = await this.getCommentPulic.executeMany(link) || {};
                    await this.processCommentAddZalo(dataComments);
                }
            }
            catch (error) {
                console.log(`Crawl comment with postId ${link.postId} Error.`, error);
            }
            finally {
                const end = Date.now();
                const duration = (end - start) / 1000;
                console.log(res, link.postId, duration);
                await (0, helper_1.delay)((linkRuning.delayTime) * 1000);
            }
        }
    }
    async processLinkPrivate(link) {
        while (true) {
            const linkRuning = this.linksPrivate.find(item => item.id === link.id);
            if (!linkRuning) {
                break;
            }
            ;
            try {
                const dataComment = await this.getCommentPrivate.executeOne(link.postId);
                if (dataComment && !(0, helper_1.isEmptyObject)(dataComment)) {
                    await this.processComment(link.id, dataComment, link.postId);
                }
            }
            catch (error) {
                console.log(`Crawl comment with postId ${link.postId} Error.`, error);
            }
            finally {
                await (0, helper_1.delay)((linkRuning.delayTime) * 1000);
            }
        }
    }
    async getLinkSchedule() {
        const port = 7000;
        try {
            return [{
                    id: 2006,
                    postId: "720526357051522",
                    postIdV1: "122109193610888846",
                    userId: 2,
                    status: links_entity_1.LinkStatus.Started,
                    type: links_entity_1.LinkType.PUBLIC,
                    delayTime: 5,
                    linkName: '',
                    content: '',
                    linkUrl: '',
                    lastCommentTime: undefined,
                    process: true,
                    isDelete: false,
                    createdAt: undefined,
                    isLinkGroup: true
                }];
        }
        catch (error) {
            return [];
        }
    }
    async processComment(linkId, dataComment, postId) {
        const key = `${linkId}_${dataComment.commentCreatedAt.replaceAll("-", "").replaceAll(" ", "").replaceAll(":", "")}`;
        const isExistKey = await this.redisService.checkAndUpdateKey(key);
        if (!isExistKey) {
        }
    }
    sendComment(dataComment) {
        const commentService = this.configService.get('COMMENT_SERVICE');
        return (0, rxjs_1.firstValueFrom)(this.httpService.post(`http://${commentService}/facebook/sync-comments`, {
            ...dataComment
        }));
    }
    async processCommentAddZalo(dataComments) {
        try {
            const phones = dataComments.map((item) => {
                const phoneNumber = (0, helper_1.extractPhoneNumber)(item.commentMessage);
                return phoneNumber;
            }).filter(Boolean).map(item => {
                return { phoneNumber: item };
            });
            return await this.customerPhoneRepository.save(phones);
        }
        catch (_) { }
    }
};
exports.SyncCommentUseCase = SyncCommentUseCase;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_5_SECONDS),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SyncCommentUseCase.prototype, "startMonitoring", null);
exports.SyncCommentUseCase = SyncCommentUseCase = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        redis_service_1.RedisService,
        get_comment_public_1.GetCommentPublicUseCase,
        get_comment_private_1.GetCommentPrivateUseCase,
        customer_phone_repository_1.CustomerPhoneRepository,
        axios_1.HttpService])
], SyncCommentUseCase);
//# sourceMappingURL=sync-comment.usecase.js.map