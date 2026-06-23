import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  FlatList,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';
import { styles } from './styles';
import { authService, SavedAccount } from '../../services/authService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../../constants/colors';
import LoadingScreen from '../../components/LoadingScreen';
import InfoRow from '../../components/InfoRow';
import CustomModal from '../../components/CustomModal';
import Button from '../../components/Button';
import Avatar from '../../components/Avatar';
import AccountSwitcherModal from '../../components/AccountSwitcherModal';
import useSavedAccounts from '../../hooks/useSavedAccounts';

interface UserData {
  xid: number;
  username: string;
  email: string | null;
}

interface ProfileProps {
  onLogout: () => void;
  onSwitch: (token: string) => void;
}

export default function Profile({ onLogout, onSwitch }: ProfileProps) {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const navigation = useNavigation<any>();

  // 🔥 Multi-Account States
  const [isAccountsModalVisible, setIsAccountsModalVisible] =
    useState<boolean>(false);
  const [isLogoutModalVisible, setIsLogoutModalVisible] =
    useState<boolean>(false);

  const {
    savedAccounts,
    loading: accountsLoading,
    loadSavedAccounts,
    switchAccount,
    handleLogout,
    forceLogout,
    addAnotherAccount,
  } = useSavedAccounts({
    currentXid: user?.xid || null,
    onSwitch,
    onLogout,
  });

  useEffect(() => {
    fetchProfileData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const myXidStr = await authService.getUserXid();
      if (myXidStr) {
        const cachedProfile = await AsyncStorage.getItem(
          `profile_data_${myXidStr}`,
        );
        if (cachedProfile) {
          setUser(JSON.parse(cachedProfile));
          setLoading(false);
        }
      }
    } catch (e) {
      console.error('Error loading cached profile:', e);
    }

    try {
      const data = await authService.getProfile();
      setUser(data.user);
      await AsyncStorage.setItem(
        `profile_data_${data.user.xid}`,
        JSON.stringify(data.user),
      );
    } catch (error: any) {
      const status = error.response?.status;
      const isNetworkError = !error.response || status === 0;
      if (
        !isNetworkError &&
        (status === 401 ||
          status === 403 ||
          error.message?.includes('expired') ||
          error.message?.includes('Token'))
      ) {
        Toast.show({
          type: 'error',
          text1: 'Session Expired',
          text2: 'Please log in again',
        });
        await forceLogout();
      } else {
        console.log(
          'Profile fetch network/offline error, using cached data:',
          error,
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSuccess = (updatedFields: { name: string }) => {
    if (user) {
      setUser({
        ...user,
        username: updatedFields.name,
      });
      loadSavedAccounts();
    }
  };

  // Edit Profile handling has been moved to EditProfileScreen

  if (loading || accountsLoading) {
    return <LoadingScreen />;
  }

  return (
    <View style={styles.container}>
      {user && (
        <TouchableOpacity
          style={styles.profileCard}
          onPress={() =>
            navigation.navigate('EditProfile', {
              user,
              onUpdateName: (name: string) => handleSaveSuccess({ name }),
              onLogout: handleLogout,
            })
          }
        >
          <Avatar name={user.username} size={60} style={{ marginRight: 15 }} />
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user.username}</Text>
            <Text style={styles.profileXid}>xID: {user.xid}</Text>
          </View>
          <Icon name="chevron-forward" size={24} color={COLORS.textSecondary} />
        </TouchableOpacity>
      )}

      <Text style={styles.sectionTitle}>Login</Text>

      <TouchableOpacity
        style={styles.actionCard}
        onPress={() => {
          loadSavedAccounts();
          setIsAccountsModalVisible(true);
        }}
      >
        <View style={styles.actionIconContainer}>
          <Icon name="swap-horizontal" size={20} color={COLORS.accent} />
        </View>
        <Text style={styles.actionText}>Switch Account</Text>
        <Icon name="chevron-forward" size={24} color={COLORS.textSecondary} />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.actionCard}
        onPress={() => setIsLogoutModalVisible(true)}
      >
        <View style={styles.actionIconContainer}>
          <Icon name="log-out-outline" size={20} color="#FF3B30" />
        </View>
        <Text style={[styles.actionText, { color: '#FF3B30' }]}>Log Out</Text>
        <Icon name="chevron-forward" size={24} color={COLORS.textSecondary} />
      </TouchableOpacity>

      {/* Delete button and EditProfileModal were removed */}

      <AccountSwitcherModal
        visible={isAccountsModalVisible}
        onClose={() => setIsAccountsModalVisible(false)}
        savedAccounts={savedAccounts}
        currentXid={user?.xid || null}
        onSwitchAccount={xid => {
          setIsAccountsModalVisible(false);
          switchAccount(xid);
        }}
        onAddAccount={() => {
          setIsAccountsModalVisible(false);
          addAnotherAccount();
        }}
      />

      <Modal
        visible={isLogoutModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setIsLogoutModalVisible(false)}
      >
        <View style={styles.logoutModalContainer}>
          <View style={styles.logoutModalCenter}>
            <Text style={styles.logoutModalXid}>xID: {user?.xid}</Text>
            <Text style={styles.logoutModalName}>{user?.username}</Text>
          </View>
          <View style={styles.logoutModalButtonContainer}>
            {/* <Button
              title="Sign Out"
              variant="danger"
              onPress={handleLogout}
              loading={loading}
            /> */}
            <TouchableOpacity
              style={[
                styles.actionCard,
                {
                  backgroundColor: '0B0F10',
                  borderColor: '#FFFFFF',
                  borderWidth: 0.2,
                },
              ]}
              onPress={handleLogout}
            >
              <View style={styles.actionIconContainer}>
                <Icon name="log-out-outline" size={20} color="#FF3B30" />
              </View>
              <Text style={[styles.actionText, { color: '#FF3B30' }]}>
                Sign Out
              </Text>
            </TouchableOpacity>
            {/* <Button
              title="Cancel"
              variant="primary"
              onPress={() => setIsLogoutModalVisible(false)}
              style={{ marginTop: 15, borderRadius: 10 }}
            /> */}

            <TouchableOpacity
              style={[
                styles.actionCard,
                {
                  backgroundColor: '0B0F10',
                  borderColor: '#FFFFFF',
                  borderWidth: 0.2,
                },
              ]}
              onPress={() => setIsLogoutModalVisible(false)}
            >
              <View style={styles.actionIconContainer}>
                <Icon name="cross" size={20} color="#FF3B30" />
              </View>
              <Text style={[styles.actionText, { color: '#FF3B30' }]}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
