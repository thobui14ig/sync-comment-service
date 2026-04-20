import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ProxyEntity } from '@domain/entities/proxy.entity';
import { TokenEntity } from '@domain/entities/token.entity';
import { BullModule } from '@nestjs/bull';
import { LinkEntity } from '@domain/entities/links.entity';
import { VpsEntity } from '@domain/entities/vps.entity';
import { CommentEntity } from '@domain/entities/comment.entity';
import { SyncCommentUseCaseModule } from '@application/sync-comment/sync-comment.module';
import { ScheduleModule } from '@nestjs/schedule';
import { CustomerPhoneEntity } from '@domain/entities/customer-phone.entity';
import { AppControllerModule } from './app/controllers/app.controller.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    BullModule.forRootAsync({
      useFactory: async (configService: ConfigService) => ({
        redis: {
          host: configService.get('REDIS_HOST', 'localhost'),
          port: configService.get('REDIS_PORT', 6379),
        },
      }),
      inject: [ConfigService],
    }),
    SyncCommentUseCaseModule,
    ScheduleModule.forRoot(),
    AppControllerModule
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
