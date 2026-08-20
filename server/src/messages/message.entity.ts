import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { User } from '../users/user.entity';
import { Chat } from '../chats/chat.entity';

@Entity('messages')
export class Message {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  chat_id: number;

  @Column()
  sender_id: number;

  @Column({ type: 'text', nullable: true })
  content: string;

  @Column({ type: 'text', nullable: true })
  encrypted_content: string;

  @Column({ default: 'text' })
  message_type: 'text' | 'image' | 'video' | 'audio';

  @Column({ nullable: true })
  media_url: string;

  @Column({ default: true })
  is_encrypted: boolean;

  @Column({ default: false })
  is_delivered: boolean;

  @Column({ default: false })
  is_read: boolean;

  @Column({ nullable: true })
  read_at: Date;

  @CreateDateColumn()
  created_at: Date;

  @Column({ nullable: true })
  expires_at: Date;

  @ManyToOne(() => Chat, chat => chat.messages, { onDelete: 'CASCADE' })
  chat: Chat;

  @ManyToOne(() => User, user => user.messages, { onDelete: 'CASCADE' })
  sender: User;
}
