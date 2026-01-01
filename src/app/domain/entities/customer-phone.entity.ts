import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('customer_phones')
export class CustomerPhoneEntity {
  @PrimaryGeneratedColumn()
  id?: number;

  @Column({ name: 'phone_number' })
  phoneNumber: string;
}
