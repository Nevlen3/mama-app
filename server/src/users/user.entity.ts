import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Message } from '../messages/message.entity';
import { Call } from '../calls/call.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  phone_number: string;

  @Column()
  password_hash: string;

  @Column()
  display_name: string;

  @Column({ nullable: true })
  avatar_url: string;

  @Column({ default: false })
  is_online: boolean;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  last_seen: Date;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @OneToMany(() => Message, message => message.sender)
  messages: Message[];

  @OneToMany(() => Call, call => call.initiator)
  initiated_calls: Call[];

  @OneToMany(() => Call, call => call.recipient)
  received_calls: Call[];
}
