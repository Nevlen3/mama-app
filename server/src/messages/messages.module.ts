import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MessagesService } from './messages.service';
import { MessagesController } from './messages.controller';
import { Message } from './message.entity';
import { EncryptionService } from '../services/encryption.service';

@Module({
  imports: [TypeOrmModule.forFeature([Message])],
  providers: [MessagesService, EncryptionService],
  controllers: [MessagesController],
  exports: [MessagesService],
})
export class MessagesModule {}
