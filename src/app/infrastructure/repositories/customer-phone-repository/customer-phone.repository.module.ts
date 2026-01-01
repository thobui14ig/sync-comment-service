import { Module } from '@nestjs/common';
import { CustomerPhoneRepository } from './customer-phone.repository';
import { CustomerPhoneEntity } from '@domain/entities/customer-phone.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
imports: [TypeOrmModule.forFeature([CustomerPhoneEntity])],
  providers: [CustomerPhoneRepository],
  exports: [CustomerPhoneRepository],
})
export class CustomerPhoneRepositoryModule {}
