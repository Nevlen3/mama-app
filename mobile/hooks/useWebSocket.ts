import { useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';
import { WS_BASE_URL } from '../config/network';

let socket: Socket;

export const useWebSocket = () => {
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user) return;

    socket = io(WS_BASE_URL, {
      query: { userId: user.id },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    socket.on('connected', () => {
      console.log('Connected to server');
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from server');
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  return socket;
};

export const sendMessage = (chatId: number, senderId: number, content: string) => {
  socket?.emit('send_message', { chatId, senderId, content });
};

export const markAsRead = (messageId: number, chatId: number) => {
  socket?.emit('message_read', { messageId, chatId });
};

export const initiateCall = (
  chatId: number,
  initiatorId: number,
  recipientId: number,
  callType: 'audio' | 'video',
) => {
  socket?.emit('call_initiate', {
    chatId,
    initiatorId,
    recipientId,
    callType,
  });
};

export const onIncomingCall = (callback: (data: any) => void) => {
  socket?.on('call_incoming', callback);
};

export const acceptCall = (recipientId: number) => {
  socket?.emit('call_accept', { recipientId });
};

export const declineCall = (recipientId: number) => {
  socket?.emit('call_decline', { recipientId });
};
