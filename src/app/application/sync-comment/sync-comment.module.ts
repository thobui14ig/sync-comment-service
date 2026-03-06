import { GetCommentPrivateUseCaseModule } from '@application/get-comment-private/get-comment-private.module';
import { GetCommentPublicUseCaseModule } from '@application/get-comment-public/get-comment-public.module';
import { CommentEntity } from '@domain/entities/comment.entity';
import { RedisModule } from '@infrastructure/common/redis/redis.module';
import { CustomerPhoneRepositoryModule } from '@infrastructure/repositories/customer-phone-repository';
import { HttpModule } from '@nestjs/axios';
import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KEY_QUEUE } from './sync-comment-usecase.i';
import { SyncCommentUseCase } from './sync-comment.usecase';

@Module({
  imports: [
    TypeOrmModule.forFeature([CommentEntity]), 
    RedisModule, 
    GetCommentPublicUseCaseModule, 
    GetCommentPrivateUseCaseModule, 
    HttpModule, 
    CustomerPhoneRepositoryModule,
    BullModule.registerQueue({
      name: KEY_QUEUE.COMMENT,
    }),
  ],
  providers: [SyncCommentUseCase],
  exports: [SyncCommentUseCase],
})
export class SyncCommentUseCaseModule {}
