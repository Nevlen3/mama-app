import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatsService } from '../chats/chats.service';
import { MessagesService } from '../messages/messages.service';

interface UserSocket {
  userId: number;
  socketId: string;
}

@WebSocketGateway({
  cors: { origin: '*', credentials: true },
  transports: ['websocket'],
})
export class WebsocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private userSockets: Map<number, UserSocket> = new Map();

  constructor(
    private chatsService: ChatsService,
    private messagesService: MessagesService,
  ) {}

  handleConnection(client: Socket) {
    const userId = parseInt(client.handshake.query.userId as string);
    if (userId) {
      this.userSockets.set(userId, { userId, socketId: client.id });
      client.emit('connected', { message: 'Connected to server' });
    }
  }

  handleDisconnect(client: Socket) {
    let disconnectedUserId: number | null = null;
    this.userSockets.forEach((value, key) => {
      if (value.socketId === client.id) {
        disconnectedUserId = key;
      }
    });
    if (disconnectedUserId) {
      this.userSockets.delete(disconnectedUserId);
      this.broadcastUserStatus(disconnectedUserId, false);
    }
  }

  @SubscribeMessage('send_message')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { chatId: number; senderId: number; content: string },
  ) {
    const message = await this.messagesService.createMessage(
      payload.chatId,
      payload.senderId,
      payload.content,
    );

    // Send to both users in the chat
    this.server.emit(`chat:${payload.chatId}:message`, message);
    return { success: true, message };
  }

  @SubscribeMessage('typing')
  handleTyping(@ConnectedSocket() client: Socket, @MessageBody() payload: { chatId: number; userId: number }) {
    this.server.emit(`chat:${payload.chatId}:typing`, { userId: payload.userId });
  }

  @SubscribeMessage('stop_typing')
  handleStopTyping(@ConnectedSocket() client: Socket, @MessageBody() payload: { chatId: number; userId: number }) {
    this.server.emit(`chat:${payload.chatId}:stop_typing`, { userId: payload.userId });
  }

  @SubscribeMessage('call_initiate')
  handleCallInitiate(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    payload: {
      chatId: number;
      initiatorId: number;
      recipientId: number;
      callType: 'audio' | 'video';
      sdpOffer?: string;
    },
  ) {
    const recipientSocket = this.userSockets.get(payload.recipientId);
    if (recipientSocket) {
      this.server.to(recipientSocket.socketId).emit('call_incoming', {
        initiatorId: payload.initiatorId,
        callType: payload.callType,
        chatId: payload.chatId,
        sdpOffer: payload.sdpOffer,
      });
    }
  }

  @SubscribeMessage('call_accept')
  handleCallAccept(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { callId: number; recipientId: number; sdpAnswer?: string },
  ) {
    const initiatorSocket = this.userSockets.get(payload.recipientId);
    if (initiatorSocket) {
      this.server.to(initiatorSocket.socketId).emit('call_accepted', {
        sdpAnswer: payload.sdpAnswer,
      });
    }
  }

  @SubscribeMessage('call_decline')
  handleCallDecline(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { callId: number; recipientId: number },
  ) {
    const initiatorSocket = this.userSockets.get(payload.recipientId);
    if (initiatorSocket) {
      this.server.to(initiatorSocket.socketId).emit('call_declined', {});
    }
  }

  @SubscribeMessage('ice_candidate')
  handleICECandidate(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { chatId: number; candidate: any; recipientId: number },
  ) {
    const recipientSocket = this.userSockets.get(payload.recipientId);
    if (recipientSocket) {
      this.server.to(recipientSocket.socketId).emit('ice_candidate', {
        candidate: payload.candidate,
      });
    }
  }

  @SubscribeMessage('user_status')
  broadcastUserStatus(userId: number, isOnline: boolean) {
    this.server.emit('user_status_changed', { userId, isOnline });
  }

  @SubscribeMessage('message_read')
  handleMessageRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { messageId: number; chatId: number },
  ) {
    this.messagesService.markAsRead(payload.messageId);
    this.server.emit(`chat:${payload.chatId}:message_read`, { messageId: payload.messageId });
  }
}
