import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Modal,
  TextInput,
} from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import BackButton from '../../components/buttons/BackButton';
import { COLORS } from '../../constants/colors';
import Avatar from '../../components/Avatar';
import InfoRow from '../../components/InfoRow';

// For Editing
import CustomModal from '../../components/CustomModal';
import Input from '../../components/Input';
import Button from '../../components/buttons/Button';
import Toast from 'react-native-toast-message';
import useUserXid from '../../hooks/useUserXid';
import { ROUTES, ChatStackParamList } from '../../navigation/navkeys';
import { conversationService } from '../../services/conversationService';
import { friendService } from '../../services/friendService';
import { updateFriendCustomName } from '../../database/chatQueries';

type FriendProfileRouteProp = RouteProp<ChatStackParamList, 'FriendProfile'>;

export default function FriendProfile() {
  const route = useRoute<FriendProfileRouteProp>();
  const navigation = useNavigation();
  const { friendName: initialName, friendXid } = route.params;

  const [friendName, setFriendName] = useState(initialName);
  const [modalVisible, setModalVisible] = useState(false);
  const [friendCustomName, setFriendCustomName] = useState(initialName);
  const [saving, setSaving] = useState(false);

  const { userXid } = useUserXid();

  const handleSaveEditFriend = async () => {
    if (!userXid) return;
    const newName = friendCustomName.trim();
    if (!newName) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Name cannot be empty',
      });
      return;
    }

    setSaving(true);
    try {
      try {
        await friendService.updateFriendName(friendXid, newName);
      } catch (apiError) {
        console.warn(
          `Failed to update friend custom name on server:`,
          apiError,
        );
      }

      await updateFriendCustomName(userXid, friendXid, newName);

      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Friend name updated successfully',
      });

      setFriendName(newName);
      setModalVisible(false);

      // Update params
      navigation.setParams({ friendName: newName } as any);
    } catch (error: any) {
      console.error('Error updating friend name:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to update friend name',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <BackButton />
        <Text style={styles.headerTitle}>Friend Info</Text>
        <TouchableOpacity
          style={{ width: 60, alignItems: 'flex-end' }}
          onPress={() => {
            setFriendCustomName(friendName);
            setModalVisible(true);
          }}
        >
          <Text style={styles.editText}>Edit</Text>
        </TouchableOpacity>
      </View>

      {/* Profile Card */}
      <View style={styles.profileCard}>
        <Avatar name={friendName} size={100} style={{ marginBottom: 20 }} />

        <InfoRow label="Name" value={friendName} />
        <InfoRow label="User ID (xid)" value={friendXid} />
      </View>

      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              disabled={saving}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>

            <Text style={styles.modalTitle}>User Info</Text>

            <TouchableOpacity onPress={handleSaveEditFriend} disabled={saving}>
              <Text style={[styles.modalSaveText, saving && { opacity: 0.5 }]}>
                {saving ? 'Saving...' : 'Save'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.modalBody}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>USER ID</Text>
              <TextInput
                value={friendXid.toString()}
                editable={false}
                style={[styles.lineInput, { opacity: 0.6 }]}
                textAlign="center"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>NAME</Text>
              <TextInput
                placeholder="Enter Name"
                placeholderTextColor={COLORS.textSecondary}
                value={friendCustomName}
                onChangeText={setFriendCustomName}
                style={styles.lineInput}
                autoFocus={true}
                textAlign="center"
              />
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: COLORS.surface,
    elevation: 2,
    shadowColor: COLORS.border,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  editText: {
    fontSize: 16,
    color: COLORS.accent,
    fontWeight: '600',
  },
  profileCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 24,
    margin: 16,
    alignItems: 'center',
    shadowColor: COLORS.border,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  modalSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalCancelText: {
    fontSize: 16,
    color: '#F87171',
    fontWeight: '500',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  modalSaveText: {
    fontSize: 16,
    color: COLORS.accent,
    fontWeight: '600',
  },
  modalBody: {
    padding: 24,
    paddingTop: 40,
    alignItems: 'center',
  },
  inputContainer: {
    marginBottom: 30,
    width: '100%',
    alignItems: 'center',
  },
  inputLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 8,
    letterSpacing: 1,
  },
  lineInput: {
    width: '80%',
    fontSize: 20,
    color: COLORS.textPrimary,
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.border,
    paddingVertical: 10,
    fontWeight: '500',
  },
});
