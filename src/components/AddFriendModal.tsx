import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import CustomModal from './CustomModal';
import { COLORS } from '../constants/colors';

interface AddFriendModalProps {
  visible: boolean;
  onClose: () => void;
  onNavigateToAddFriend: () => void;
}

const AddFriendModal: React.FC<AddFriendModalProps> = ({
  visible,
  onClose,
  onNavigateToAddFriend,
}) => {
  return (
    <CustomModal
      visible={visible}
      onClose={onClose}
      title="Add new friend"
      position="bottom"
    >
      <View style={styles.centerContainer}>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => {
            onClose();
            onNavigateToAddFriend();
          }}
          activeOpacity={0.7}
        >
          <Icon name="add" size={48} color={COLORS.accent} />
          <Text style={styles.addText}>enter xID</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={styles.closeBtn}
        onPress={onClose}
      >
        <Text style={styles.closeBtnText}>close</Text>
      </TouchableOpacity>
    </CustomModal>
  );
};

const styles = StyleSheet.create({
  centerContainer: {
    alignItems: 'center',
    marginVertical: 30,
  },
  addButton: {
    width: 120, 
    height: 120, 
    backgroundColor: COLORS.surface, 
    borderWidth: 1, 
    borderColor: COLORS.border, 
    borderRadius: 16, 
    justifyContent: 'center', 
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  addText: {
    color: COLORS.textSecondary,
    marginTop: 8,
    fontSize: 14,
  },
  closeBtn: {
    alignSelf: 'center',
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#FF3B30',
    marginBottom: 20,
  },
  closeBtnText: {
    color: '#FF3B30',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AddFriendModal;
