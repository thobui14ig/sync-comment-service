import { CustomerPhoneEntity } from '@domain/entities/customer-phone.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';

@Injectable()
export class CustomerPhoneRepository {
  constructor(
    @InjectRepository(CustomerPhoneEntity)
    private repo: Repository<CustomerPhoneEntity>,
  ) { }

  save(entities: DeepPartial<CustomerPhoneEntity[]>) {
    return this.repo
      .createQueryBuilder()
      .insert()
      .into(CustomerPhoneEntity)
      .values(entities)
      .onConflict(`("phone_number") DO NOTHING`)
      .execute()
  }
}
