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

const KEY_GET_COMMENT = 'share-link:execute-comment-user'

@Injectable()
export class SyncCommentUseCase {
  linksPublic: LinkEntity[] = []
  isRunning = false
  speed = 0
  private readonly publicWorkers = new Map<number, symbol>()
  private readonly queuedCommentIds = new Map<number, { postId: string | null; ids: Set<string> }>()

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
      const groupPost = groupPostsByType(linksSchedule || [])
      this.handleStartMonitoring(groupPost.public || [], LinkType.PUBLIC)
    } catch (error) {
      console.log(error)
    } finally {
      this.isRunning = false
    }
  }

  handleStartMonitoring(links: LinkEntity[], type: LinkType) {
    if (type !== LinkType.PUBLIC) return

    const currentLinksById = new Map(this.linksPublic.map(item => [item.id, item]))
    const updatedLinks = links.map(link => {
      const itemPublic = currentLinksById.get(link.id)
      if (!itemPublic) return link

      itemPublic.delayTime = link.delayTime
      itemPublic.postIdV1 = link.postIdV1
      return itemPublic
    })

    const nextIds = new Set(links.map(item => item.id))
    for (const linkId of this.publicWorkers.keys()) {
      if (!nextIds.has(linkId)) this.publicWorkers.delete(linkId)
    }

    this.linksPublic = updatedLinks
    const linksRunning = updatedLinks.filter(item => !this.publicWorkers.has(item.id))
    void this.handlePostsPublic(linksRunning).catch(error => {
      console.log('Error while monitoring public links.', error)
    })
  }

  async handlePostsPublic(linksRunning: LinkEntity[]) {
    for (const link of linksRunning) {
      if (this.publicWorkers.has(link.id)) continue
      const workerToken = Symbol()
      this.publicWorkers.set(link.id, workerToken)
      void this.processLinkPublic(link.id, workerToken)
        .catch(error => console.log('Error while monitoring public links.', error))
        .finally(() => {
          if (this.publicWorkers.get(link.id) === workerToken) {
            this.publicWorkers.delete(link.id)
          }
        })
    }
  }

  async processLinkPublic(linkId: number, workerToken: symbol) {
    while (this.publicWorkers.get(linkId) === workerToken) {
      const start = Date.now();
      const linkRuning = this.linksPublic.find(item => item.id === linkId)
      if (!linkRuning) break

      try {
        const postId = linkRuning.postIdV1 ?? linkRuning.postId
        const dataComments = await this.getCommentPulic.executeMany(linkRuning)
        const currentLink = this.linksPublic.find(item => item.id === linkId)
        if (
          this.publicWorkers.get(linkId) !== workerToken ||
          !currentLink ||
          (currentLink.postIdV1 ?? currentLink.postId) !== postId
        ) {
          continue
        }

        const previousComments = this.queuedCommentIds.get(linkId)
        const seenIds = previousComments?.postId === postId
          ? previousComments.ids
          : new Set<string>()
        const newCommentIds = new Set<string>()
        const comments = dataComments
          .filter(item => {
            if (!item.commentId) return true
            if (seenIds.has(item.commentId) || newCommentIds.has(item.commentId)) return false
            newCommentIds.add(item.commentId)
            return true
          })
          .map(item => {
            const entity: Partial<CommentEntity> = {
              message: item.commentMessage,
              userUid: item.userIdComment,
              linkId,
              username: item.userNameComment,
              cmtId: item.commentId,
              createdAt: item.commentCreatedAt as any,
              postId,
              phoneNumber: item.phoneNumber
            }
            return entity
          })
        if (comments.length > 0) {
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
          for (const commentId of newCommentIds) {
            seenIds.add(commentId)
          }
          this.queuedCommentIds.set(linkId, { postId, ids: seenIds })
        }
      } catch (error) {
        console.log(`Crawl comment with postId ${linkRuning.postId} Error.`, error)
      } finally {
        const end = Date.now();
        const duration = (end - start) / 1000;
        this.speed = duration
        // console.log(duration)
        await delay(Math.max(0, linkRuning.delayTime) * 1000)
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
