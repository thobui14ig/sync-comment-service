import { GetCommentPrivateUseCase } from '@application/get-comment-private/get-comment-private';
import { GetCommentPublicUseCase } from '@application/get-comment-public/get-comment-public';
import { ICommentResponse } from '@application/get-comment-public/get-comment-public.i';
import { delay, extractPhoneNumber, groupPostsByType, isEmptyObject } from '@common/helper';
import { CommentEntity } from '@domain/entities/comment.entity';
import { LinkEntity, LinkType } from '@domain/entities/links.entity';
import { RedisService } from '@infrastructure/common/redis/redis.service';
import { CustomerPhoneRepository } from '@infrastructure/repositories/customer-phone-repository';
import { HttpService } from '@nestjs/axios';
import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Queue } from 'bull';
import { firstValueFrom } from 'rxjs';
import { Repository } from 'typeorm';
import { KEY_HANDLE_QUEUE, KEY_QUEUE } from './sync-comment-usecase.i';

const KEY_GET_COMMENT = 'share-link:execute-comment'

@Injectable()
export class SyncCommentUseCase {
  linksPublic: LinkEntity[] = []
  linksPrivate: LinkEntity[] = []
  isRunning = false

  constructor(
    private configService: ConfigService,
    private redisService: RedisService,
    private getCommentPulic: GetCommentPublicUseCase,
    private getCommentPrivate: GetCommentPrivateUseCase,
    private customerPhoneRepository: CustomerPhoneRepository,
    private httpService: HttpService,
     @InjectRepository(CommentEntity)
    private commentRepository: Repository<CommentEntity>,
    @InjectQueue(KEY_QUEUE.COMMENT) private queue: Queue
  ) {}

  @Cron(CronExpression.EVERY_5_SECONDS)
  async startMonitoring() {
    if (this.isRunning) return
    this.isRunning = true 

    try {
      const linksSchedule = await this.getLinkSchedule()
      const groupPost = groupPostsByType(linksSchedule as any || []);

      for (const element of linksSchedule) {
        const itemPublic = this.linksPublic.find(item => item.id === element.id)
        if (itemPublic) {
          itemPublic.delayTime = element.delayTime
          itemPublic.postIdV1 = element.postIdV1
        }

        const itemPrivate = this.linksPrivate.find(item => item.id === element.id)
        if (itemPrivate) {
          itemPrivate.delayTime = element.delayTime
          itemPrivate.postIdV1 = itemPrivate.postIdV1
        }
      }

      return Promise.all([this.handleStartMonitoring((groupPost.public || []), LinkType.PUBLIC), this.handleStartMonitoring((groupPost.private || []), LinkType.PRIVATE)])      
    } catch (error) {
      console.log(error)
    } finally {
      this.isRunning = false
    }
  }

  handleStartMonitoring(links: LinkEntity[], type: LinkType) {
    let oldLinksRunning = []
    if (type === LinkType.PUBLIC) {
      oldLinksRunning = this.linksPublic
    } else {
      oldLinksRunning = this.linksPrivate
    }


    const oldIdsSet = new Set(oldLinksRunning.map(item => item.id));
    const linksRunning = links.filter(item => !oldIdsSet.has(item.id));

    if (type === LinkType.PUBLIC) {
      this.linksPublic = links
      return this.handlePostsPublic(linksRunning)
    }
    else {
      this.linksPrivate = links
      return this.handlePostsPrivate(linksRunning)
    }
  }

  async handlePostsPublic(linksRunning: LinkEntity[]) {
    const postHandle = linksRunning.map((link) => {
      return this.processLinkPublic(link)
    })

    return Promise.all([...postHandle])
  }

  async handlePostsPrivate(linksRunning: LinkEntity[]) {
    const postHandle = linksRunning.map((link) => {
      return this.processLinkPrivate(link)
    })

    return Promise.all(postHandle)
  }

  async processLinkPublic(link: LinkEntity) {
    while (true) {
      const start = Date.now();
      const linkRuning = this.linksPublic.find(item => item.id === link.id)
      if (!linkRuning) { break };

      try {
          let dataComments = await this.getCommentPulic.executeMany(linkRuning) || [] as any
          const comments = dataComments.map(item => {
              const {
                userIdComment, 
                userNameComment,
                commentCreatedAt,
                commentId,
                commentMessage,
                phoneNumber
              } = item
            const entity: Partial<CommentEntity> = {
              message: commentMessage,
              userUid: userIdComment,
              linkId: link.id,
              username: userNameComment,
              cmtId: commentId,
              createdAt: commentCreatedAt as any,
              postId: link.postId,
              phoneNumber
            }
            return entity
          })
          // for (const item of dataComments) {
          //   const {
          //       userIdComment, 
          //       userNameComment,
          //       commentCreatedAt,
          //       commentId,
          //       commentMessage,
          //       phoneNumber
          //     } = item
          //   const entity: Partial<CommentEntity> = {
          //     message: commentMessage,
          //     userUid: userIdComment,
          //     linkId: link.id,
          //     username: userNameComment,
          //     cmtId: commentId,
          //     createdAt: commentCreatedAt as any,
          //     postId: link.postId,
          //     phoneNumber
          //   }

          //   this.queue.add(KEY_HANDLE_QUEUE.ADD_COMMENT, {
          //     ...entity
          //   },
          //   {
          //     removeOnComplete: true,
          //     removeOnFail: true,
          //     attempts: 3
          //   });
          // }

          await this.queue.addBulk(
            comments.map(c => ({
              name: KEY_HANDLE_QUEUE.ADD_COMMENT,
              data: c,
              opts: {
                removeOnComplete: true,
                removeOnFail: true,
                attempts: 3
              }
            }))
          )

          // await this.commentRepository
          //   .createQueryBuilder()
          //   .insert()
          //   .into('comments')
          //   .values(comments)
          //   .onConflict(`("link_id", "cmt_id") DO NOTHING`)
          //   .execute(); 

      } catch (error) {
        console.log(`Crawl comment with postId ${link.postId} Error.`, error)
      } finally {
        const end = Date.now();
        const duration = (end - start) / 1000;
        // console.log(duration)
        // this.speed = duration
        await delay((linkRuning.delayTime) * 1000)
      }

    }
  }

  async processLinkPrivate(link: LinkEntity) {
    while (true) {
      const linkRuning = this.linksPrivate.find(item => item.id === link.id)
      if (!linkRuning) { break };

      try {
        const dataComment = await this.getCommentPrivate.executeOne(link)
        if (dataComment && !isEmptyObject(dataComment)) {
          await this.processComment(link.id, dataComment, link.postId)
        }
      } catch (error) {
        console.log(`Crawl comment with postId ${link.postId} Error.`, error)
      } finally {
        await delay((linkRuning.delayTime) * 1000)
      }
    }
  }

  async getLinkSchedule() {
    const port = this.configService.get<string>('PORT')
    try {

      const dataRedis = await this.redisService.get(KEY_GET_COMMENT)
      if (dataRedis) {
        const links = JSON.parse(dataRedis)
        return links[port]??[]
      }

      return []   
    } catch (error) {
      return []  
    }
  }

  async processComment(linkId: number, dataComment: ICommentResponse, postId: string) {
    // const key = `${linkId}_${dataComment.commentCreatedAt.replaceAll("-", "").replaceAll(" ", "").replaceAll(":", "")}`
    // const isExistKey = await this.redisService.checkAndUpdateKey(key)
    // if (!isExistKey) {
    //     return this.sendComment({ ...dataComment, linkId, postId })
    // }
  }

  sendComment(dataComment: ICommentResponse) {
    const commentService = this.configService.get<string>('COMMENT_SERVICE')
    return firstValueFrom(this.httpService.post(`http://${commentService}/facebook/sync-comments`, {
        ...dataComment
      }),
    ).then(() => {
      console.log("thanh cong")
    }).catch((e) => {
      console.log(e.message)
    })
  }

  async processCommentAddZalo(dataComments: ICommentResponse[]) {
    try {
      const phones = dataComments.map((item) => {
        const phoneNumber = extractPhoneNumber(item.commentMessage);
        return phoneNumber
      }).filter(Boolean).map(item => {
        return { phoneNumber: item }
      })

      return await this.customerPhoneRepository.save(phones)      
    } catch (_) {}
  }
}
