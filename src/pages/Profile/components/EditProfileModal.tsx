import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { authService } from '../../../services/authService';

interface UserData {
  name: string;
  email: string | null;
}

interface EditProfileModalProps {
  visible: boolean;
  onClose: () => void;
  currentUserData: UserData;
  onSaveSuccess: (newData: UserData) => void;
}

export default function EditProfileModal({
  visible,
  onClose,
  currentUserData,
  onSaveSuccess,
}: EditProfileModalProps) {
  const [editName, setEditName] = useState<string>('');
  const [editEmail, setEditEmail] = useState<string>('');
  const [updateLoading, setUpdateLoading] = useState<boolean>(false);

  useEffect(() => {
    if (visible) {
      setEditName(currentUserData.name);
      setEditEmail(currentUserData.email || '');
    }
  }, [visible, currentUserData]);

  const handleUpdateProfile = async () => {
    if (!editName.trim()) {
      Alert.alert('Error', 'Name cannot be empty');
      return;
    }

    try {
      setUpdateLoading(true);

      const data = await authService.updateProfile(editName, editEmail);

      if (data.success) {
        onSaveSuccess({ name: editName, email: editEmail || null });
        onClose();
        Alert.alert('Success', 'Profile updated successfully');
      }
    } catch (error: any) {
      Alert.alert(
        'Update Failed',
        error.response?.data?.message ||
          error.message ||
          'Something went wrong',
      );
    } finally {
      setUpdateLoading(false);
    }
  };
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Update Profile</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter New Name"
            value={editName}
            onChangeText={setEditName}
            editable={!updateLoading}
          />

          <TextInput
            style={styles.input}
            placeholder="Enter New Email"
            value={editEmail}
            keyboardType="email-address"
            onChangeText={setEditEmail}
            editable={!updateLoading}
          />

          <View style={styles.modalButtonGroup}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={onClose}
              disabled={updateLoading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalButton, styles.saveButton]}
              onPress={handleUpdateProfile}
              disabled={updateLoading}
            >
              {updateLoading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.saveButtonText}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333333',
  },
  input: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderColor: '#cccccc',
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 15,
    fontSize: 16,
    color: '#333333',
  },
  modalButtonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  modalButton: {
    flex: 1,
    height: 45,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#cccccc',
  },
  saveButton: {
    backgroundColor: '#007AFF',
  },
  cancelButtonText: {
    color: '#333333',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
