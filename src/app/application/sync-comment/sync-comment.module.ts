import { GetCommentPrivateUseCaseModule } from '@application/get-comment-private/get-comment-private.module';
import { GetCommentPublicUseCaseModule } from '@application/get-comment-public/get-comment-public.module';
import { RedisModule } from '@infrastructure/common/redis/redis.module';
import { Module } from '@nestjs/common';
import { SyncCommentUseCase } from './sync-comment.usecase';
import { HttpModule } from '@nestjs/axios';
import { CustomerPhoneRepositoryModule } from '@infrastructure/repositories/customer-phone-repository';

@Module({
  imports: [RedisModule, GetCommentPublicUseCaseModule, GetCommentPrivateUseCaseModule, HttpModule, CustomerPhoneRepositoryModule],
  providers: [SyncCommentUseCase],
  exports: [SyncCommentUseCase],
})
export class SyncCommentUseCaseModule {}
