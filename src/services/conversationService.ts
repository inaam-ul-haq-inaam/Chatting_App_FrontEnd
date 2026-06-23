import api from './api';

export const conversationService = {
  getConversations: async () => {
    try {
      const response = await api.get('/conversations');
      return response.data;
    } catch (error: any) {
      const errorMsg =
        error.response?.data?.message || 'Get conversations error';
      throw new Error(errorMsg);
    }
  },

  deleteConversation: async (conversationId: string) => {
    try {
      const response = await api.delete(`/conversations/${conversationId}`);
      return response.data;
    } catch (error: any) {
      const errorMsg =
        error.response?.data?.message || 'Delete conversation error';
      throw new Error(errorMsg);
    }
  },

  getMessages: async (conversationId: string) => {
    try {
      const response = await api.get(`/messages/${conversationId}`);
      return response.data;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Get messages error';
      throw new Error(errorMsg);
    }
  },

  sendMessage: async (
    conversationId: string,
    receiverId: number,
    messageText: string,
    localId?: string,
    messageType: string = 'text',
  ) => {
    try {
      const response = await api.post('/sendMessages', {
        conversationId,
        receiverId,
        messageText,
        localId,
        messageType,
      });
      return response.data;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Send message error';
      throw new Error(errorMsg);
    }
  },

  createConversation: async (friendXid: number) => {
    try {
      const response = await api.post('/createConversations', { friendXid });
      return response.data;
    } catch (error: any) {
      const errorMsg =
        error.response?.data?.message || 'Create conversation error';
      throw new Error(errorMsg);
    }
  },
};
