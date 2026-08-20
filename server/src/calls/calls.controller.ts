import { Controller, Post, Put, Get, Param, Body, UseGuards } from '@nestjs/common';
import { CallsService } from './calls.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('calls')
@UseGuards(JwtAuthGuard)
export class CallsController {
  constructor(private callsService: CallsService) {}

  @Post()
  async initiateCall(
    @Body() body: { chatId: number; initiatorId: number; recipientId: number; callType: 'audio' | 'video' },
  ) {
    return this.callsService.initiateCall(body.chatId, body.initiatorId, body.recipientId, body.callType);
  }

  @Put(':callId/accept')
  async acceptCall(@Param('callId') callId: number) {
    return this.callsService.acceptCall(callId);
  }

  @Put(':callId/decline')
  async declineCall(@Param('callId') callId: number) {
    return this.callsService.declineCall(callId);
  }

  @Put(':callId/end')
  async endCall(@Param('callId') callId: number) {
    return this.callsService.endCall(callId);
  }

  @Get(':chatId/history')
  async getCallHistory(@Param('chatId') chatId: number) {
    return this.callsService.getCallHistory(chatId);
  }
}
