import React, { useState } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, TextInput, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';
import { styles } from './styles';
import { COLORS } from '../../constants/colors';
import { friendService } from '../../services/friendService';
import useUserXid from '../../hooks/useUserXid';
import { updateFriendCustomName } from '../../database/chatQueries';

export default function AddFriendScreen() {
  const navigation = useNavigation();
  const [friendXid, setFriendXid] = useState('');
  const [friendCustomName, setFriendCustomName] = useState('');
  const [addingFriend, setAddingFriend] = useState(false);
  const { userXid } = useUserXid();

  const handleAddFriend = async () => {
    if (!friendXid.trim() || friendXid.length !== 9) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Please enter a 9-digit xID' });
      return;
    }
    const xidNumber = parseInt(friendXid, 10);
    if (isNaN(xidNumber)) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Please enter a valid numeric xID' });
      return;
    }
    
    setAddingFriend(true);
    try {
      const response = await friendService.addFriend(xidNumber, friendCustomName.trim());
      if (response.success) {
        if (userXid && friendCustomName.trim()) {
          await updateFriendCustomName(userXid, xidNumber, friendCustomName.trim());
        }
        Toast.show({ type: 'success', text1: 'Success', text2: response.message || 'Friend added successfully' });
        navigation.goBack();
      } else {
        Toast.show({ type: 'error', text1: 'Error', text2: response.message || 'Failed to add friend' });
      }
    } catch (error: any) {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Please Enter valid Id' });
    } finally {
      setAddingFriend(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Friend</Text>
        <TouchableOpacity style={styles.saveButton} onPress={handleAddFriend} disabled={addingFriend}>
          {addingFriend ? (
             <ActivityIndicator size="small" color={COLORS.accent} />
          ) : (
             <Text style={styles.saveText}>Save</Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.label}>xID</Text>
        <View style={styles.otpContainer}>
          {[...Array(9)].map((_, i) => (
            <Text key={i} style={[styles.otpDigit, friendXid.length === i && styles.otpActiveDigit]}>
              {friendXid[i] || ''}
            </Text>
          ))}
          <TextInput
            style={styles.hiddenInput}
            value={friendXid}
            onChangeText={(text) => {
               const numeric = text.replace(/[^0-9]/g, '');
               setFriendXid(numeric.substring(0, 9));
            }}
            keyboardType="numeric"
            autoFocus={true}
          />
        </View>

        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.nameInput}
          value={friendCustomName}
          onChangeText={setFriendCustomName}
          placeholderTextColor={COLORS.textSecondary}
        />
      </View>
    </SafeAreaView>
  );
}
