import api from './api';

export const friendService = {
  // Get all friends
  getFriends: async () => {
    try {
      const response = await api.get('/friends');
      return response.data;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Get friends error';
      throw new Error(errorMsg);
    }
  },

  // Add a new friend
  addFriend: async (friendXid: number, fname?: string) => {
    try {
      const response = await api.post('/add-friend', { friendXid, fname });
      return response.data;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Add friend error';
      throw new Error(errorMsg);
    }
  },

  // Delete a friend
  deleteFriend: async (friendXid: number) => {
    try {
      const response = await api.post('/delete-friend', { friendXid });
      return response.data;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Delete friend error';
      throw new Error(errorMsg);
    }
  },

  // Update a friend's custom name
  updateFriendName: async (friendXid: number, fname: string) => {
    try {
      const response = await api.post('/update-friend-name', { friendXid, fname });
      return response.data;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Update friend name error';
      throw new Error(errorMsg);
    }
  },
};
