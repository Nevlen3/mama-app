import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Chat } from './chat.entity';
import { User } from '../users/user.entity';

@Injectable()
export class ChatsService {
  constructor(
    @InjectRepository(Chat)
    private chatsRepository: Repository<Chat>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async getOrCreateChat(userId1: number, userId2: number) {
    // Normalize user IDs so smaller ID comes first
    const [user1Id, user2Id] = [Math.min(userId1, userId2), Math.max(userId1, userId2)];

    let chat = await this.chatsRepository.findOne({
      where: { user1_id: user1Id, user2_id: user2Id },
      relations: ['messages', 'user1', 'user2'],
    });

    if (!chat) {
      chat = this.chatsRepository.create({
        user1_id: user1Id,
        user2_id: user2Id,
      });
      await this.chatsRepository.save(chat);
    }

    return chat;
  }

  async getUserChats(userId: number) {
    const chats = await this.chatsRepository
      .createQueryBuilder('chat')
      .leftJoinAndSelect('chat.user1', 'user1')
      .leftJoinAndSelect('chat.user2', 'user2')
      .leftJoinAndSelect(
        'chat.messages',
        'messages',
        'messages.id = (SELECT id FROM messages WHERE chat_id = chat.id ORDER BY created_at DESC LIMIT 1)',
      )
      .where('chat.user1_id = :userId OR chat.user2_id = :userId', { userId })
      .orderBy('chat.updated_at', 'DESC')
      .getMany();

    return chats;
  }

  async getChatMessages(chatId: number, limit = 50, offset = 0) {
    return this.chatsRepository
      .createQueryBuilder('chat')
      .leftJoinAndSelect('chat.messages', 'messages')
      .where('chat.id = :chatId', { chatId })
      .orderBy('messages.created_at', 'DESC')
      .skip(offset)
      .take(limit)
      .getOne();
  }
}
