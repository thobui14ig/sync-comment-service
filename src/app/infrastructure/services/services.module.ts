import { ProxyRepositoryModule } from '@infrastructure/repositories/proxy-repository';
import { Module } from '@nestjs/common';
import { FacebookPublicService } from './facebook-public.service';
import { HttpModule } from '@nestjs/axios';
import { FacebookPrivateService } from './facebook-private.service';
import { TokenRepositoryModule } from '@infrastructure/repositories/token-repository';

const services = [FacebookPublicService, FacebookPrivateService];
@Module({
  imports: [ProxyRepositoryModule, TokenRepositoryModule, HttpModule],
  providers: [...services],
  exports: [...services],
})
export class ServicesModule {}
