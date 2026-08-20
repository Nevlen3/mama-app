import { Controller, Get, Post, Param, Body, UseGuards, Request } from '@nestjs/common';
import { ChatsService } from './chats.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('chats')
@UseGuards(JwtAuthGuard)
export class ChatsController {
  constructor(private chatsService: ChatsService) {}

  @Get()
  async getUserChats(@Request() req) {
    return this.chatsService.getUserChats(req.user.sub);
  }

  @Get(':chatId/messages')
  async getChatMessages(@Param('chatId') chatId: number, @Body() body?: { limit?: number; offset?: number }) {
    return this.chatsService.getChatMessages(chatId, body?.limit || 50, body?.offset || 0);
  }

  @Post(':userId')
  async getOrCreateChat(@Param('userId') userId: number, @Request() req) {
    return this.chatsService.getOrCreateChat(req.user.sub, userId);
  }
}
