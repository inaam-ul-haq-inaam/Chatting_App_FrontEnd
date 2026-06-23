import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../config';

const TOKEN_KEY = 'user_token';
const XID_KEY = 'user_xid';
const ACCOUNTS_LIST_KEY = 'saved_accounts';

interface User {
  xid: number;
  username: string;
  email: string | null;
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

export interface SavedAccount {
  xid: number;
  username: string;
  token: string;
}

export const authService = {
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

  saveToken: async (token: string): Promise<void> => {
    try {
      await AsyncStorage.setItem(TOKEN_KEY, token);
    } catch (error) {
      console.error('Error in saving token', error);
      throw new Error('Storage error');
    }
  },

  getToken: async (): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem(TOKEN_KEY);
    } catch (error) {
      console.error('error:', error);
      return null;
    }
  },

  saveUserXid: async (xid: number): Promise<void> => {
    try {
      await AsyncStorage.setItem(XID_KEY, xid.toString());
    } catch (error) {
      console.error('Error in saving xID', error);
      throw new Error('Storage error');
    }
  },

  getUserXid: async (): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem(XID_KEY);
    } catch (error) {
      console.error('Error getting xID:', error);
      return null;
    }
  },

  saveAccountToList: async (user: User, token: string): Promise<void> => {
    try {
      const existingAccountsStr = await AsyncStorage.getItem(ACCOUNTS_LIST_KEY);
      let accounts: SavedAccount[] = existingAccountsStr
        ? JSON.parse(existingAccountsStr)
        : [];

      accounts = accounts.filter(acc => acc.xid !== user.xid);

      accounts.push({
        xid: user.xid,
        username: user.username,
        token: token,
      });

      await AsyncStorage.setItem(ACCOUNTS_LIST_KEY, JSON.stringify(accounts));
    } catch (error) {
      console.error('Error saving account to list:', error);
    }
  },

  getSavedAccounts: async (): Promise<SavedAccount[]> => {
    try {
      const accountsStr = await AsyncStorage.getItem(ACCOUNTS_LIST_KEY);
      return accountsStr ? JSON.parse(accountsStr) : [];
    } catch (error) {
      console.error('Error getting saved accounts:', error);
      return [];
    }
  },

  switchAccount: async (targetXid: number): Promise<SavedAccount | null> => {
    try {
      const accountsStr = await AsyncStorage.getItem(ACCOUNTS_LIST_KEY);
      if (!accountsStr) return null;

      const accounts: SavedAccount[] = JSON.parse(accountsStr);
      const targetAccount = accounts.find(acc => acc.xid === targetXid);

      if (targetAccount) {
        await AsyncStorage.setItem(TOKEN_KEY, targetAccount.token);
        await AsyncStorage.setItem(XID_KEY, targetAccount.xid.toString());
        return targetAccount;
      }
      return null;
    } catch (error) {
      console.error('Error switching account:', error);
      return null;
    }
  },

  removeCurrentAccount: async (): Promise<SavedAccount[] | null> => {
    try {
      const currentXid = await AsyncStorage.getItem(XID_KEY);
      const accountsStr = await AsyncStorage.getItem(ACCOUNTS_LIST_KEY);

      await AsyncStorage.removeItem(TOKEN_KEY);
      await AsyncStorage.removeItem(XID_KEY);

      if (currentXid && accountsStr) {
        let accounts: SavedAccount[] = JSON.parse(accountsStr);
        accounts = accounts.filter(acc => acc.xid !== parseInt(currentXid, 10));
        await AsyncStorage.setItem(ACCOUNTS_LIST_KEY, JSON.stringify(accounts));

        return accounts;
      }
      return [];
    } catch (error) {
      console.error('Error removing account:', error);
      return null;
    }
  },

  clearAllAccounts: async (): Promise<void> => {
    try {
      await AsyncStorage.removeItem(TOKEN_KEY);
      await AsyncStorage.removeItem(XID_KEY);
      await AsyncStorage.removeItem(ACCOUNTS_LIST_KEY);
    } catch (error) {
      console.error('Error clearing all accounts:', error);
    }
  },

  getProfile: async (): Promise<ProfileResponse> => {
    try {
      const token = await AsyncStorage.getItem(TOKEN_KEY);
      if (!token) throw new Error('Token not found');

      const response = await axios.get<ProfileResponse>(`${BASE_URL}/profile`, {
        headers: { Authorization: `Bearer ${token}` },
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
    password: string,
  ): Promise<any> => {
    try {
      const response = await axios.post(`${BASE_URL}/signup`, {
        username,
        email: null,
        password,
      });
      return response.data;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Signup error';
      throw new Error(errorMsg);
    }
  },

  async updateProfile(name: string): Promise<any> {
    const token = await authService.getToken();
    const response = await axios.put(
      `${BASE_URL}/updateProfile`,
      { name, email: null },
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
