import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Modal,
  SafeAreaView,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../../constants/colors';
import { styles } from './styles';
import { authService } from '../../services/authService';
import Toast from 'react-native-toast-message';
import Avatar from '../../components/Avatar';
import Button from '../../components/buttons/Button';

export default function EditProfileScreen() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { user, onUpdateName, onLogout } = route.params;

  const [name, setName] = useState(user.username);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim() || name.trim() === user.username) {
      setIsEditing(false);
      setName(user.username);
      return;
    }
    try {
      setLoading(true);
      const updatedUser = await authService.updateProfile(name.trim());
      if (onUpdateName) {
        onUpdateName(name.trim());
      }
      setIsEditing(false);
      Toast.show({ type: 'success', text1: 'Profile Updated' });
    } catch (e: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: e.message || 'Could not update profile',
      });
      setName(user.username);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleteLoading(true);
      const data = await authService.deleteAccount();
      if (data && data.success) {
        Toast.show({
          type: 'success',
          text1: 'Deleted',
          text2: 'Your account has been permanently deleted.',
        });
        setIsDeleteModalVisible(false);
        if (onLogout) {
          onLogout();
        }
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Could not delete account',
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <View style={{ width: 24 }} />
      </View>

      <Avatar name={name} size={80} style={styles.avatarContainer} />
      <Text style={styles.xidText}>xID: {user.xid}</Text>

      <View style={styles.inputSection}>
        <Text style={styles.inputLabel}>Screen Name</Text>
        <View style={styles.inputRow}>
          {isEditing ? (
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              autoFocus
              onBlur={handleSave}
              onSubmitEditing={handleSave}
              editable={!loading}
            />
          ) : (
            <Text style={styles.nameText}>{name}</Text>
          )}
          {!isEditing && (
            <TouchableOpacity onPress={() => setIsEditing(true)}>
              <Icon name="pencil" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          )}
          {loading && <ActivityIndicator size="small" color={COLORS.accent} />}
        </View>
      </View>

      <View style={{ flex: 1 }} />

      <TouchableOpacity
        style={styles.deleteCard}
        onPress={() => setIsDeleteModalVisible(true)}
      >
        <Text style={styles.deleteCardText}>Delete Account</Text>
      </TouchableOpacity>

      <Modal
        visible={isDeleteModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setIsDeleteModalVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              style={styles.modalBackButton}
              onPress={() => setIsDeleteModalVisible(false)}
            >
              <Icon name="arrow-back" size={24} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>

          <View style={styles.modalCenter}>
            <TouchableOpacity
              style={styles.changeMindButton}
              onPress={() => setIsDeleteModalVisible(false)}
            >
              <Text style={styles.changeMindText}>Change my mind</Text>
            </TouchableOpacity>

            <Button
              title="Delete Account"
              variant="danger"
              onPress={handleDelete}
              loading={deleteLoading}
            />
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}
