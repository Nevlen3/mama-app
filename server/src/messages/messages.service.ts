import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Message } from './message.entity';
import { EncryptionService } from '../services/encryption.service';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Message)
    private messagesRepository: Repository<Message>,
    private encryptionService: EncryptionService,
  ) {}

  async createMessage(
    chatId: number,
    senderId: number,
    content: string,
    messageType: 'text' | 'image' | 'video' | 'audio' = 'text',
    mediaUrl?: string,
  ) {
    const encrypted_content = this.encryptionService.encrypt(content);

    const message = this.messagesRepository.create({
      chat_id: chatId,
      sender_id: senderId,
      content,
      encrypted_content,
      message_type: messageType,
      media_url: mediaUrl,
      is_encrypted: true,
      is_delivered: true,
    });

    return this.messagesRepository.save(message);
  }

  async markAsRead(messageId: number) {
    const message = await this.messagesRepository.findOne({ where: { id: messageId } });
    if (message) {
      message.is_read = true;
      message.read_at = new Date();
      return this.messagesRepository.save(message);
    }
  }

  async getChatMessages(chatId: number, limit = 50, offset = 0) {
    return this.messagesRepository.find({
      where: { chat_id: chatId },
      relations: ['sender'],
      order: { created_at: 'DESC' },
      skip: offset,
      take: limit,
    });
  }

  async deleteMessage(messageId: number) {
    return this.messagesRepository.delete(messageId);
  }

  async editMessage(messageId: number, newContent: string) {
    const message = await this.messagesRepository.findOne({ where: { id: messageId } });
    if (message) {
      message.content = newContent;
      message.encrypted_content = this.encryptionService.encrypt(newContent);
      return this.messagesRepository.save(message);
    }
  }
}
