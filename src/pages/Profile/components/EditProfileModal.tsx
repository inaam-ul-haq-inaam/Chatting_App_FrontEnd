import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { authService } from '../../../services/authService';
import CustomModal from '../../../components/CustomModal';
import Input from '../../../components/Input';
import Button from '../../../components/Button';

interface UserData {
  name: string;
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
  const [updateLoading, setUpdateLoading] = useState<boolean>(false);

  useEffect(() => {
    if (visible) {
      setEditName(currentUserData.name);
    }
  }, [visible, currentUserData]);

  const handleUpdateProfile = async () => {
    if (!editName.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Name cannot be empty',
      });
      return;
    }

    try {
      setUpdateLoading(true);

      const data = await authService.updateProfile(editName);

      if (data.success) {
        onSaveSuccess({ name: editName });
        onClose();
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Profile updated successfully',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Update Failed',
        text2: error.response?.data?.message ||
          error.message ||
          'Something went wrong',
      });
    } finally {
      setUpdateLoading(false);
    }
  };

  return (
    <CustomModal
      visible={visible}
      onClose={onClose}
      title="Update Profile"
    >
      <Input
        placeholder="Enter New Name"
        value={editName}
        onChangeText={setEditName}
        editable={!updateLoading}
      />

      <View style={styles.modalButtonGroup}>
        <Button
          title="Cancel"
          onPress={onClose}
          disabled={updateLoading}
          variant="danger"
          style={{ flex: 1, marginRight: 5 }}
        />

        <Button
          title="Save"
          onPress={handleUpdateProfile}
          loading={updateLoading}
          style={{ flex: 1, marginLeft: 5 }}
        />
      </View>
    </CustomModal>
  );
}

const styles = StyleSheet.create({
  modalButtonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
});
