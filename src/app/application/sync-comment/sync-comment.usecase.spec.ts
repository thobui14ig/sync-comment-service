import { GetCommentPublicUseCase } from "@application/get-comment-public/get-comment-public";
import { GetCommentPrivateUseCase } from "@application/get-comment-private/get-comment-private";
import { LinkEntity } from "@domain/entities/links.entity";
import { RedisService } from "@infrastructure/common/redis/redis.service";
import { ConfigService } from "@nestjs/config";
import { Queue } from "bull";
import { SyncCommentUseCase } from "./sync-comment.usecase";

jest.mock("node-fetch", () => ({
  __esModule: true,
  default: jest.fn(),
}));

describe("SyncCommentUseCase private links", () => {
  it("processes private comments through executeMany", async () => {
    const privateComment = {
      commentId: "comment-1",
      commentMessage: "message",
      userIdComment: "facebook-user",
      userNameComment: "name",
      commentCreatedAt: "2026-01-01 00:00:00",
      phoneNumber: null,
    };
    const getCommentPrivate = {
      executeMany: jest.fn().mockResolvedValue([privateComment]),
    } as unknown as GetCommentPrivateUseCase;
    const syncComment = new SyncCommentUseCase(
      {} as ConfigService,
      {} as RedisService,
      {} as GetCommentPublicUseCase,
      getCommentPrivate,
      {
        addBulk: jest.fn().mockImplementation(async () => {
          (syncComment as any).privateWorkers.delete(1);
        }),
      } as unknown as Queue,
    );
    const link = {
      id: 1,
      postId: "post-1",
      postIdV1: null,
      delayTime: 0,
    } as LinkEntity;
    const workerToken = Symbol();
    syncComment.linksPrivate = [link];
    (syncComment as any).privateWorkers.set(link.id, workerToken);

    await syncComment.processLinkPrivate(link.id, workerToken);

    expect(getCommentPrivate.executeMany).toHaveBeenCalledWith(link);
  });
});
