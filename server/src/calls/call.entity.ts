import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { User } from '../users/user.entity';
import { Chat } from '../chats/chat.entity';

@Entity('calls')
export class Call {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  chat_id: number;

  @Column()
  initiator_id: number;

  @Column()
  recipient_id: number;

  @Column()
  call_type: 'audio' | 'video';

  @Column({ default: 'pending' })
  call_status: 'pending' | 'accepted' | 'declined' | 'ended';

  @Column({ nullable: true })
  started_at: Date;

  @Column({ nullable: true })
  ended_at: Date;

  @Column({ nullable: true })
  duration_seconds: number;

  @CreateDateColumn()
  created_at: Date;

  @ManyToOne(() => Chat, chat => chat.calls, { onDelete: 'CASCADE' })
  chat: Chat;

  @ManyToOne(() => User, user => user.initiated_calls, { onDelete: 'CASCADE' })
  initiator: User;

  @ManyToOne(() => User, user => user.received_calls, { onDelete: 'CASCADE' })
  recipient: User;
}
