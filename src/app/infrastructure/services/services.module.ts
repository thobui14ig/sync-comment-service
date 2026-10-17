import { Module } from '@nestjs/common';
import { FacebookPublicService } from './facebook-public.service';
import { HttpModule } from '@nestjs/axios';

const services = [FacebookPublicService];
@Module({
  imports: [ HttpModule],
  providers: [...services],
  exports: [...services],
})
export class ServicesModule {}
