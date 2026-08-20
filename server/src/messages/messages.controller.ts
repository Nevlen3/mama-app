import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, Request } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private messagesService: MessagesService) {}

  @Post()
  async createMessage(@Body() body: { chatId: number; content: string; messageType?: string; mediaUrl?: string }) {
    return this.messagesService.createMessage(
      body.chatId,
      body.chatId,
      body.content,
      body.messageType as any,
      body.mediaUrl,
    );
  }

  @Put(':messageId/read')
  async markAsRead(@Param('messageId') messageId: number) {
    return this.messagesService.markAsRead(messageId);
  }

  @Put(':messageId')
  async editMessage(@Param('messageId') messageId: number, @Body() body: { content: string }) {
    return this.messagesService.editMessage(messageId, body.content);
  }

  @Delete(':messageId')
  async deleteMessage(@Param('messageId') messageId: number) {
    return this.messagesService.deleteMessage(messageId);
  }
}
