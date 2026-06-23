import React, { useState, useLayoutEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  RefreshControl,
  InteractionManager,
} from 'react-native';
import { SwipeListView } from 'react-native-swipe-list-view';
import Toast from 'react-native-toast-message';
import { useFocusEffect } from '@react-navigation/native';
import { friendService } from '../../services/friendService';
import { conversationService } from '../../services/conversationService';
import useUserXid from '../../hooks/useUserXid';
import {
  saveFriendsToLocal,
  getLocalFriends,
  updateFriendCustomName,
  deleteFriendFromLocal,
} from '../../database/chatQueries';
import { styles } from './style';
import Icon from 'react-native-vector-icons/Ionicons';
import { ROUTES } from '../../navigation/navkeys';
import { COLORS } from '../../constants/colors';
import Avatar from '../../components/Avatar';
import LoadingScreen from '../../components/LoadingScreen';
import AddFriendModal from '../../components/AddFriendModal';
import Input from '../../components/Input';
import Button from '../../components/Button';

interface Friend {
  xid: number;
  username: string;
  email?: string | null;
  custom_name?: string | null;
}

const FriendsScreen = ({ navigation }: any) => {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentUserXid, setCurrentUserXid] = useState<number | null>(null);
  const currentUserXidRef = useRef<number | null>(null);
  const setModalVisibleRef = useRef(setModalVisible);
  const { userXid, loading: userLoading } = useUserXid();

  // Keep ref in sync so useLayoutEffect callback is never stale
  setModalVisibleRef.current = setModalVisible;

  const loadFriends = useCallback(async (myId: number) => {
    InteractionManager.runAfterInteractions(async () => {
      try {
        const localData = await getLocalFriends(myId);
        const uniqueLocal = localData.filter(
          (v, i, a) => a.findIndex(t => t.xid === v.xid) === i,
        );
        setFriends(uniqueLocal);
      } catch (error) {
        console.error('Error fetching local friends:', error);
      } finally {
        setLoading(false);
      }

      try {
        const response = await friendService.getFriends();
        if (response.success && response.friends) {
          const mappedRemote = response.friends.map((f: any) => ({
            ...f,
            custom_name: f.fname || f.custom_name || null,
          }));
          const uniqueRemote = mappedRemote.filter(
            (v: any, i: number, a: any) =>
              a.findIndex((t: any) => t.xid === v.xid) === i,
          );
          setFriends(uniqueRemote);
          await saveFriendsToLocal(myId, uniqueRemote);
        }
      } catch (error) {
        console.log(
          'Failed to fetch online friends, using local/cached data:',
          error,
        );
      } finally {
        setRefreshing(false);
      }
    });
  }, []);

  const handleDeleteFriendDirect = async (friend: Friend, rowMap: any) => {
    // SwipeListView keys are strings when using toString() in keyExtractor
    const key = friend.xid.toString();
    if (rowMap[key]) {
      rowMap[key].closeRow();
    } else if (rowMap[friend.xid]) {
      rowMap[friend.xid].closeRow();
    }

    const activeXid = currentUserXidRef.current;
    if (!activeXid) return;

    Alert.alert(
      'Delete Friend',
      `Are you sure you want to delete ${friend.custom_name || friend.username}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              try {
                await friendService.deleteFriend(friend.xid);
              } catch (apiError) {
                console.warn(`Failed to delete friend ${friend.xid} from server:`, apiError);
              }
              await deleteFriendFromLocal(activeXid, friend.xid);

              Toast.show({
                type: 'success',
                text1: 'Success',
                text2: 'Friend deleted successfully',
              });

              await loadFriends(activeXid);
            } catch (error: any) {
              console.error('Error during deletion:', error);
              Toast.show({
                type: 'error',
                text1: 'Error',
                text2: error.message || 'Failed to delete friend',
              });
            }
          },
        },
      ],
      { cancelable: true },
    );
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: 'Friends',
      headerTitleAlign: 'center',
      headerLeft: undefined,
      headerRight: () => (
        <TouchableOpacity
          onPress={() => setModalVisibleRef.current(true)}
          style={{ marginRight: 16 }}
        >
          <Icon name="person-add" size={24} color={COLORS.accent} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  useFocusEffect(
    React.useCallback(() => {
      if (!userLoading) {
        if (userXid !== null) {
          setCurrentUserXid(userXid);
          currentUserXidRef.current = userXid;
          loadFriends(userXid);
        } else {
          setLoading(false);
        }
      }
    }, [userXid, userLoading, loadFriends]),
  );

  const onRefresh = () => {
    setRefreshing(true);
    if (currentUserXid) {
      loadFriends(currentUserXid);
    } else {
      setRefreshing(false);
    }
  };

  const handleStartChat = async (friend: Friend) => {
    try {
      const response = await conversationService.createConversation(friend.xid);
      if (response.success) {
        (navigation as any).navigate(ROUTES.TAB_CHAT, {
          screen: ROUTES.CHAT_DETAIL,
          params: {
            conversationId: response.conversation_id,
            friendName: friend.custom_name || friend.username,
            friendXid: friend.xid,
          },
        });
      }
    } catch (error: any) {
      console.error('Error creating conversation:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Cannot initiate new chats while offline',
      });
    }
  };

  const handleFriendProfile = (friend: Friend) => {
    (navigation as any).navigate(ROUTES.FRIEND_PROFILE, {
      friendName: friend.custom_name || friend.username,
      friendXid: friend.xid,
    });
  };

  const renderFriend = ({ item }: { item: Friend }) => {
    return (
      <View style={styles.friendCard}>
        <TouchableOpacity
          style={styles.friendInfo}
          onPress={() => handleFriendProfile(item)}
          activeOpacity={0.7}
        >
          <Avatar
            name={item.custom_name || item.username}
            size={50}
            style={{ marginRight: 12 }}
          />
          <View style={styles.friendDetails}>
            <Text style={styles.friendName}>
              {item.custom_name || item.username}
            </Text>
            <Text style={styles.friendXid}>xID: {item.xid}</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.chatIconContainer}
          onPress={() => handleStartChat(item)}
          activeOpacity={0.7}
        >
          <Text style={styles.chatIcon}>💬</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderHiddenItem = ({ item }: { item: Friend }, rowMap: any) => (
    <View style={styles.hiddenRowContainer}>
      <TouchableOpacity
        style={[styles.hiddenActionButton, { backgroundColor: '#F87171' }]}
        onPress={() => handleDeleteFriendDirect(item, rowMap)}
      >
        <Icon name="trash" size={20} color={COLORS.background} />
      </TouchableOpacity>
    </View>
  );

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyEmoji}>👥</Text>
      <Text style={styles.emptyTitle}>No friends yet</Text>
      <Text style={styles.emptyText}>
        Tap the + button to add friends by their xID
      </Text>
    </View>
  );

  if (loading || userLoading) {
    return <LoadingScreen />;
  }

  return (
    <View style={styles.container}>
      <SwipeListView
        data={friends}
        keyExtractor={item => item.xid.toString()}
        renderItem={renderFriend}
        renderHiddenItem={renderHiddenItem}
        rightOpenValue={-64}
        disableRightSwipe
        contentContainerStyle={
          friends.length === 0 ? styles.listEmpty : styles.list
        }
        ListEmptyComponent={renderEmptyList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        initialNumToRender={15}
        maxToRenderPerBatch={10}
        windowSize={5}
        useFlatList={true}
      />

      <AddFriendModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onNavigateToAddFriend={() => {
          setModalVisible(false);
          // AddFriend is in the root stack — navigate via parent
          (navigation.getParent() as any)?.navigate('AddFriend');
        }}
      />
    </View>
  );
};

export default FriendsScreen;
