import { useState, useCallback, useEffect } from 'react';
import { authService, SavedAccount } from '../services/authService';
import Toast from 'react-native-toast-message';

interface UseSavedAccountsProps {
  currentXid: number | null;
  onSwitch?: (token: string) => void;
  onLogout?: () => void;
}

export default function useSavedAccounts({
  currentXid,
  onSwitch,
  onLogout,
}: UseSavedAccountsProps) {
  const [savedAccounts, setSavedAccounts] = useState<SavedAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<SavedAccount | null>(null);

  const loadSavedAccounts = useCallback(async () => {
    try {
      const list = await authService.getSavedAccounts();
      setSavedAccounts(list);

      if (currentXid) {
        const current = list.find(acc => acc.xid === currentXid);
        if (current) setCurrentUser(current);
      }
    } catch (error) {
      console.error('Error loading saved accounts:', error);
    }
  }, [currentXid]);

  useEffect(() => {
    loadSavedAccounts();
  }, [loadSavedAccounts]);

  const switchAccount = async (targetXid: number) => {
    if (currentXid === targetXid) {
      return;
    }

    try {
      setLoading(true);
      const switched = await authService.switchAccount(targetXid);
      if (switched) {
        Toast.show({
          type: 'success',
          text1: 'Switched Account',
          text2: `Welcome back, ${switched.username}!`,
        });
        if (onSwitch) onSwitch(switched.token);
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to switch account',
      });
      console.error('Switch account error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      setLoading(true);
      const remainingAccounts = await authService.removeCurrentAccount();

      if (remainingAccounts && remainingAccounts.length > 0) {
        await authService.switchAccount(remainingAccounts[0].xid);
        Toast.show({
          type: 'success',
          text1: 'Logged Out',
          text2: `Switched to ${remainingAccounts[0].username}`,
        });
        if (onSwitch) onSwitch(remainingAccounts[0].token);
      } else {
        if (onLogout) onLogout();
      }
    } catch (error) {
      console.error('Error during smart logout:', error);
      if (onLogout) onLogout();
    } finally {
      setLoading(false);
    }
  };

  const forceLogout = async () => {
    try {
      setLoading(true);
      await authService.clearAllAccounts();
      if (onLogout) onLogout();
    } catch (error) {
      console.error('Error during force logout:', error);
      if (onLogout) onLogout();
    } finally {
      setLoading(false);
    }
  };

  const addAnotherAccount = () => {
    if (onLogout) onLogout();
  };

  return {
    savedAccounts,
    currentUser,
    loading,
    loadSavedAccounts,
    switchAccount,
    handleLogout,
    forceLogout,
    addAnotherAccount,
  };
}
