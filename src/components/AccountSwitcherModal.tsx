import React from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import CustomModal from './CustomModal';
import { COLORS } from '../constants/colors';
import { SavedAccount } from '../services/authService';

interface AccountSwitcherModalProps {
  visible: boolean;
  onClose: () => void;
  savedAccounts: SavedAccount[];
  currentXid: number | null;
  onSwitchAccount: (xid: number) => void;
  onAddAccount: () => void;
}

const AccountSwitcherModal: React.FC<AccountSwitcherModalProps> = ({
  visible,
  onClose,
  savedAccounts,
  currentXid,
  onSwitchAccount,
  onAddAccount,
}) => {
  return (
    <CustomModal
      visible={visible}
      onClose={onClose}
      title="Switch Account"
      position="bottom"
    >
      <FlatList
        data={savedAccounts}
        keyExtractor={item => item.xid.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.accountItem,
              { backgroundColor: currentXid === item.xid ? COLORS.border : COLORS.surface },
            ]}
            onPress={() => onSwitchAccount(item.xid)}
          >
            <View>
              <Text style={styles.username}>{item.username}</Text>
              <Text style={styles.xidText}>xID: {item.xid}</Text>
            </View>
            {currentXid === item.xid && (
              <Text style={styles.activeText}>Active ✓</Text>
            )}
          </TouchableOpacity>
        )}
      />
      <TouchableOpacity style={styles.addAccountBtn} onPress={onAddAccount}>
        <Icon name="add-circle-outline" size={24} color={COLORS.textPrimary} style={styles.addIcon} />
        <Text style={styles.addAccountText}>Add another account</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
        <Text style={styles.closeBtnText}>Close</Text>
      </TouchableOpacity>
    </CustomModal>
  );
};

const styles = StyleSheet.create({
  accountItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 8,
    marginBottom: 5,
  },
  username: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  xidText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  activeText: {
    color: COLORS.accent,
    fontWeight: 'bold',
  },
  addAccountBtn: {
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    marginBottom: 15,
  },
  addIcon: {
    marginRight: 10,
  },
  addAccountText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  closeBtn: {
    alignSelf: 'center',
    padding: 10,
  },
  closeBtnText: {
    color: '#FF3B30',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default AccountSwitcherModal;
