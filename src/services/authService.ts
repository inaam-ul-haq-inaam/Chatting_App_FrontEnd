// services/authService.ts
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = 'http://192.168.0.105:8080/api';
const TOKEN_KEY = 'user_token';

interface User {
  xid: number;
  username: string;
  email: string;
}

interface LoginResponse {
  message: string;
  token: string;
  user: User;
}

interface ProfileResponse {
  message: string;
  user: User;
}

export const authService = {
  //login
  login: async (xid: string, password: string): Promise<LoginResponse> => {
    try {
      const response = await axios.post<LoginResponse>(`${BASE_URL}/login`, {
        xid: parseInt(xid, 10),
        password: password,
      });
      return response.data;
    } catch (error: any) {
      const errorMsg =
        error.response?.data?.message || 'Server connecting error';
      throw new Error(errorMsg);
    }
  },

  // save token
  saveToken: async (token: string): Promise<void> => {
    try {
      await AsyncStorage.setItem(TOKEN_KEY, token);
    } catch (error) {
      console.error('Error in saving', error);
      throw new Error('Storage error ');
    }
  },

  // get token
  getToken: async (): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem(TOKEN_KEY);
    } catch (error) {
      console.error('error:', error);
      return null;
    }
  },

  // logout

  removeToken: async (): Promise<void> => {
    try {
      await AsyncStorage.removeItem(TOKEN_KEY);
    } catch (error) {
      console.error('Token removing error', error);
    }
  },

  getProfile: async (): Promise<ProfileResponse> => {
    try {
      const token = await AsyncStorage.getItem(TOKEN_KEY);

      if (!token) {
        throw new Error('Token not found');
      }

      const response = await axios.get<ProfileResponse>(`${BASE_URL}/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      return response.data;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Profile fetch error';
      throw new Error(errorMsg);
    }
  },

  // signup
  signup: async (
    username: string,
    email: string,
    password: string,
  ): Promise<any> => {
    try {
      const response = await axios.post(`${BASE_URL}/signup`, {
        username,
        email,
        password,
      });
      return response.data;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Signup error';
      throw new Error(errorMsg);
    }
  },

  async updateProfile(name: string, email: string): Promise<any> {
    const token = await authService.getToken();

    const response = await axios.put(
      `${BASE_URL}/updateProfile`,
      { name, email },
      { headers: { Authorization: `Bearer ${token}` } },
    );

    return response.data;
  },

  async deleteAccount(): Promise<any> {
    const token = await authService.getToken();

    const response = await axios.delete(`${BASE_URL}/delete-account`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return response.data;
  },
};
