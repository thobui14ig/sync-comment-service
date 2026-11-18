import { GetCommentPublicUseCase } from '@application/get-comment-public/get-comment-public';
import { GetCommentPrivateUseCase } from '@application/get-comment-private/get-comment-private';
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

const KEY_GET_COMMENT = 'share-link:execute-comment'
const KEY_GET_COMMENT_PRIVATE = 'share-link:execute-comment-user-private'

@Injectable()
export class SyncCommentUseCase {
  linksPublic: LinkEntity[] = []
  linksPrivate: LinkEntity[] = []
  isRunning = false
  speed = 0
  private readonly publicWorkers = new Map<number, symbol>()
  private readonly privateWorkers = new Map<number, symbol>()
  private readonly queuedCommentIds = new Map<number, { postId: string | null; ids: Set<string> }>()
  private readonly queuedPrivateCommentIds = new Map<number, { postId: string | null; ids: Set<string> }>()

  constructor(
    private configService: ConfigService,
    private redisService: RedisService,
    private getCommentPulic: GetCommentPublicUseCase,
    private getCommentPrivate: GetCommentPrivateUseCase,
    @InjectQueue(KEY_QUEUE.COMMENT) private queue: Queue
  ) {}

  @Cron(CronExpression.EVERY_5_SECONDS)
  async startMonitoring() {
    if (this.isRunning) return
    this.isRunning = true

    try {
      const [linksSchedule, privateLinksSchedule] = await Promise.all([
        this.getLinkSchedule(KEY_GET_COMMENT),
        this.getLinkSchedule(KEY_GET_COMMENT_PRIVATE),
      ])
      const groupPost = groupPostsByType(linksSchedule || [])
      this.handleStartMonitoring(groupPost.public || [], LinkType.PUBLIC)
      this.handleStartMonitoringPrivate(privateLinksSchedule)
    } catch (error) {
      console.log(error)
    } finally {
      this.isRunning = false
    }
  }

  handleStartMonitoringPrivate(links: LinkEntity[]) {
    const currentLinksById = new Map(this.linksPrivate.map(item => [item.id, item]))
    const updatedLinks = links.map(link => {
      const currentLink = currentLinksById.get(link.id)
      if (!currentLink) return link

      currentLink.delayTime = link.delayTime
      currentLink.postId = link.postId
      currentLink.postIdV1 = link.postIdV1
      currentLink.userId = link.userId
      currentLink.linkUrl = link.linkUrl
      return currentLink
    })

    const nextIds = new Set(links.map(item => item.id))
    for (const linkId of this.privateWorkers.keys()) {
      if (!nextIds.has(linkId)) this.privateWorkers.delete(linkId)
    }

    this.linksPrivate = updatedLinks
    for (const link of updatedLinks) {
      if (this.privateWorkers.has(link.id)) continue
      const workerToken = Symbol()
      this.privateWorkers.set(link.id, workerToken)
      void this.processLinkPrivate(link.id, workerToken)
        .catch(error => console.log('Error while monitoring private links.', error))
        .finally(() => {
          if (this.privateWorkers.get(link.id) === workerToken) {
            this.privateWorkers.delete(link.id)
          }
        })
    }
  }

  async processLinkPrivate(linkId: number, workerToken: symbol) {
    while (this.privateWorkers.get(linkId) === workerToken) {
      const linkRunning = this.linksPrivate.find(item => item.id === linkId)
      if (!linkRunning) break

      try {
        const postId = linkRunning.postIdV1 ?? linkRunning.postId
        const dataComments = await this.getCommentPrivate.executeMany(linkRunning)
        const currentLink = this.linksPrivate.find(item => item.id === linkId)
        if (
          this.privateWorkers.get(linkId) !== workerToken ||
          !currentLink ||
          (currentLink.postIdV1 ?? currentLink.postId) !== postId
        ) {
          continue
        }

        const previousComments = this.queuedPrivateCommentIds.get(linkId)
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
            const comment: Partial<CommentEntity> = {
              message: item.commentMessage,
              userUid: item.userIdComment,
              linkId,
              username: item.userNameComment,
              cmtId: item.commentId,
              createdAt: item.commentCreatedAt as any,
              postId,
              phoneNumber: item.phoneNumber,
            }
            return comment
          })

        if (comments.length > 0) {
          await this.queue.addBulk(
            comments.map(comment => ({
              name: KEY_HANDLE_QUEUE.ADD_COMMENT,
              data: comment,
              opts: {
                removeOnComplete: true,
                removeOnFail: true,
                attempts: 3,
              },
            })),
          )
          for (const commentId of newCommentIds) {
            seenIds.add(commentId)
          }
          this.queuedPrivateCommentIds.set(linkId, { postId, ids: seenIds })
        }
      } catch (error) {
        console.log(`Crawl private comment with postId ${linkRunning.postId} Error.`, error)
      } finally {
        await delay(Math.max(0, linkRunning.delayTime) * 1000)
      }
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

  async getLinkSchedule(key = KEY_GET_COMMENT) {
    const port = this.configService.get<string>('PORT')
    try {

      const dataRedis = await this.redisService.get(key)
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
