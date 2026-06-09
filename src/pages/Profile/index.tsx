import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { styles } from './styles';
import { authService } from '../../services/authService';
import EditProfileModal from './components/EditProfileModal';

interface UserData {
  xid: number;
  username: string;
  email: string | null;
}

interface ProfileProps {
  onLogout: () => void;
}

export default function Profile({ onLogout }: ProfileProps) {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [deleteLoading, setDeleteLoading] = useState<boolean>(false); // Delete ki loading state

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const data = await authService.getProfile();
        setUser(data.user);
      } catch (error: any) {
        Alert.alert('Session Expired');
        handleLogout();
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, []);

  const handleLogout = async () => {
    await authService.removeToken();
    onLogout();
  };

  const handleSaveSuccess = (updatedFields: {
    name: string;
    email: string | null;
  }) => {
    if (user) {
      setUser({
        ...user,
        username: updatedFields.name,
        email: updatedFields.email,
      });
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you want to permanently delete your account? ',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Permanently',
          style: 'destructive',
          onPress: async () => {
            try {
              setDeleteLoading(true);
              const data = await authService.deleteAccount();

              if (data.success) {
                Alert.alert('Deleted', 'Your account has been deleted.');
                await authService.removeToken();
                onLogout();
              }
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Could not delete account');
            } finally {
              setDeleteLoading(false);
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <ActivityIndicator size="large" color="#007AFF" style={{ flex: 1 }} />
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome</Text>

      {user && (
        <View style={{ width: '100%', marginBottom: 20 }}>
          <Text style={styles.info}>ID: {user.xid}</Text>
          <Text style={styles.info}>Username: {user.username}</Text>
          <Text style={styles.info}>
            Email: {user.email || 'Not Added Yet'}
          </Text>
        </View>
      )}

      {user && (
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => setIsModalVisible(true)}
          disabled={deleteLoading}
        >
          <Text style={styles.editButtonText}>Edit Profile</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        style={[styles.deleteButton, { opacity: deleteLoading ? 0.6 : 1 }]}
        onPress={handleDeleteAccount}
        disabled={deleteLoading}
      >
        {deleteLoading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.deleteButtonText}>Delete Account</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
        disabled={deleteLoading}
      >
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      {user && (
        <EditProfileModal
          visible={isModalVisible}
          onClose={() => setIsModalVisible(false)}
          currentUserData={{
            name: user.username,
            email: user.email,
          }}
          onSaveSuccess={handleSaveSuccess}
        />
      )}
    </View>
  );
}
