import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Call } from './call.entity';

@Injectable()
export class CallsService {
  constructor(
    @InjectRepository(Call)
    private callsRepository: Repository<Call>,
  ) {}

  async initiateCall(chatId: number, initiatorId: number, recipientId: number, callType: 'audio' | 'video') {
    const call = this.callsRepository.create({
      chat_id: chatId,
      initiator_id: initiatorId,
      recipient_id: recipientId,
      call_type: callType,
      call_status: 'pending',
    });

    return this.callsRepository.save(call);
  }

  async acceptCall(callId: number) {
    const call = await this.callsRepository.findOne({ where: { id: callId } });
    if (call) {
      call.call_status = 'accepted';
      call.started_at = new Date();
      return this.callsRepository.save(call);
    }
  }

  async declineCall(callId: number) {
    const call = await this.callsRepository.findOne({ where: { id: callId } });
    if (call) {
      call.call_status = 'declined';
      return this.callsRepository.save(call);
    }
  }

  async endCall(callId: number) {
    const call = await this.callsRepository.findOne({ where: { id: callId } });
    if (call) {
      call.call_status = 'ended';
      call.ended_at = new Date();
      if (call.started_at) {
        call.duration_seconds = Math.floor(
          (call.ended_at.getTime() - call.started_at.getTime()) / 1000,
        );
      }
      return this.callsRepository.save(call);
    }
  }

  async getCallHistory(chatId: number, limit = 20) {
    return this.callsRepository.find({
      where: { chat_id: chatId },
      order: { created_at: 'DESC' },
      take: limit,
    });
  }
}
