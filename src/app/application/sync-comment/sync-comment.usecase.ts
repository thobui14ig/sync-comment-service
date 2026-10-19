import { GetCommentPublicUseCase } from '@application/get-comment-public/get-comment-public';
import { delay, groupPostsByType } from '@common/helper';
import { CommentEntity } from '@domain/entities/comment.entity';
import { LinkEntity, LinkType } from '@domain/entities/links.entity';
import { RedisService } from '@infrastructure/common/redis/redis.service';
import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Queue } from 'bull';
import { KEY_HANDLE_QUEUE, KEY_QUEUE } from './sync-comment-usecase.i';

const KEY_GET_COMMENT = 'share-link:execute-comment-livestream'
@Injectable()
export class SyncCommentUseCase {
  linksPublic: LinkEntity[] = []
  isRunning = false
  speed = 0

  constructor(
    private configService: ConfigService,
    private redisService: RedisService,
    private getCommentPulic: GetCommentPublicUseCase,
    @InjectQueue(KEY_QUEUE.COMMENT) private queue: Queue
  ) {}

  @Cron(CronExpression.EVERY_5_SECONDS)
  async startMonitoring() {
    if (this.isRunning) return
    this.isRunning = true 

    try {
      const linksSchedule = await this.getLinkSchedule()
      console.log(linksSchedule.length)
      const groupPost = groupPostsByType(linksSchedule as any || []);

      for (const element of linksSchedule) {
        const itemPublic = this.linksPublic.find(item => item.id === element.id)
        if (itemPublic) {
          itemPublic.delayTime = element.delayTime
          itemPublic.postIdV1 = element.postIdV1
        }
      }

      return Promise.all([this.handleStartMonitoring((groupPost.public || []), LinkType.PUBLIC)])      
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
    }


    const oldIdsSet = new Set(oldLinksRunning.map(item => item.id));
    const linksRunning = links.filter(item => !oldIdsSet.has(item.id));

    if (type === LinkType.PUBLIC) {
      this.linksPublic = links
      return this.handlePostsPublic(linksRunning)
    }
  }

  async handlePostsPublic(linksRunning: LinkEntity[]) {
    const postHandle = linksRunning.map((link) => {
      return this.processLinkPublic(link)
    })

    return Promise.all([...postHandle])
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

          this.queue.addBulk(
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
      } catch (error) {
        console.log(`Crawl comment with postId ${link.postId} Error.`, error)
      } finally {
        const end = Date.now();
        const duration = (end - start) / 1000;
        this.speed = duration
        console.log(duration)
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
}
