import { Module } from '@nestjs/common';
import { WebsocketGateway } from '../gateways/websocket.gateway';
import { ChatsModule } from '../chats/chats.module';
import { MessagesModule } from '../messages/messages.module';

@Module({
  imports: [ChatsModule, MessagesModule],
  providers: [WebsocketGateway],
  exports: [WebsocketGateway],
})
export class WebsocketModule {}
