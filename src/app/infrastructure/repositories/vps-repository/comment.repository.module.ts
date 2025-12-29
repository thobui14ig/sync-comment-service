import { VpsEntity } from '@domain/entities/vps.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommentRepository } from './comment.repository';
import { CommentEntity } from '@domain/entities/comment.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CommentEntity])],
  providers: [CommentRepository],
  exports: [CommentRepository],
})
export class CommentRepositoryModule {}
