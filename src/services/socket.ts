import io, { Socket } from 'socket.io-client';
import { SOCKET_URL } from '../config';

let socket: Socket | null = null;

export const initializeSocket = (token: string) => {
  socket = io(SOCKET_URL, {
    auth: {
      token,
    },
    transports: ['websocket'],
  });

  socket.on('connect', () => {
    console.log('Socket connected:', socket?.id);
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected');
  });

  socket.on('connect_error', error => {
    console.log('Socket connection error (expected when server is offline):', error.message);
  });

  socket.on('new_message_global', (newMessage: any) => {
    // When the app is open and connected, we receive global notifications
    // Auto mark as delivered since it reached the phone
    if (newMessage && newMessage.id) {
      socket?.emit('mark_as_delivered', { messageIds: [newMessage.id] });
    }
  });

  return socket;
};

export const getSocket = () => {
  if (!socket) {
    console.warn('Socket not initialized. Call initializeSocket first.');
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const joinConversation = (conversationId: string) => {
  if (socket) {
    socket.emit('join_conversation', conversationId);
  }
};

export const leaveConversation = (conversationId: string) => {
  if (socket) {
    socket.emit('leave_conversation', conversationId);
  }
};

export const onNewMessage = (callback: (message: any) => void) => {
  if (socket) {
    socket.on('new_message', callback);
  }
};

export const offNewMessage = (callback?: (message: any) => void) => {
  if (socket) {
    socket.off('new_message', callback);
  }
};
