import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  InteractionManager,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { SwipeListView } from 'react-native-swipe-list-view';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { conversationService } from '../../services/conversationService';
import useUserXid from '../../hooks/useUserXid';
import { getDB } from '../../database/sqlCipherConfig';
import {
  getLocalConversations,
  Conversation,
  deleteConversationFromLocal,
} from '../../database/chatQueries';
import { getCustomNamesMap } from '../../database/friendQueries';
import { styles } from './style';
import { ROUTES, ChatStackParamList } from '../../navigation/navkeys';
import Avatar from '../../components/Avatar';
import LoadingScreen from '../../components/LoadingScreen';
import CustomModal from '../../components/CustomModal';
import AccountSwitcherModal from '../../components/AccountSwitcherModal';
import AddFriendModal from '../../components/AddFriendModal';
import Button from '../../components/buttons/Button';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../../constants/colors';
import Toast from 'react-native-toast-message';
import { authService } from '../../services/authService';
import useSavedAccounts from '../../hooks/useSavedAccounts';
import { SafeAreaView } from 'react-native-safe-area-context';

type ChatListNavigationProp = StackNavigationProp<
  ChatStackParamList,
  'ChatList'
>;

export default function ChatList({ onSwitch, onLogout }: any) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation<ChatListNavigationProp>();
  const { userXid, loading: userLoading } = useUserXid();

  const [isAccountsModalVisible, setIsAccountsModalVisible] = useState(false);
  const [isPlusMenuVisible, setIsPlusMenuVisible] = useState(false);
  const [isAddFriendModalVisible, setIsAddFriendModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const {
    savedAccounts,
    currentUser,
    loading: switchLoading,
    loadSavedAccounts,
    switchAccount,
    addAnotherAccount,
  } = useSavedAccounts({
    currentXid: userXid,
    onSwitch,
    onLogout,
  });
  const loadConversations = useCallback(async (myId: number | null) => {
    if (!myId) {
      setConversations([]);
      setLoading(false);
      return;
    }

    InteractionManager.runAfterInteractions(async () => {
      try {
        const localData = await getLocalConversations(myId);
        setConversations(localData);
      } catch (error) {
        console.error('Error fetching local conversations:', error);
      } finally {
        setLoading(false);
      }

      // Run sync offline messages before fetching new ones
      import('../../services/syncService')
        .then(({ syncService }) => {
          syncService.syncOfflineMessages(myId);
        })
        .catch(err => console.error('Failed to load syncService:', err));

      try {
        const response = await conversationService.getConversations();
        if (response.success && response.conversations) {
          const db = getDB();

          // Cache the usernames locally in SQLCipher friends table so they are available offline
          await db.transaction((tx: any) => {
            for (const con of response.conversations) {
              if (con.other_user_xid && con.other_user_name) {
                tx.executeSql(
                  `INSERT INTO friends (account_owner_xid, xid, username)
                     SELECT ?, ?, ?
                     WHERE NOT EXISTS (
                       SELECT 1 FROM friends WHERE account_owner_xid = ? AND xid = ?
                     )`,
                  [
                    myId,
                    con.other_user_xid,
                    con.other_user_name,
                    myId,
                    con.other_user_xid,
                  ],
                );
                tx.executeSql(
                  'UPDATE friends SET username = ? WHERE account_owner_xid = ? AND xid = ?',
                  [con.other_user_name, myId, con.other_user_xid],
                );
              }
            }
          });

          // Fetch all custom names from database to map them
          const customNamesMap = await getCustomNamesMap(myId);

          // Map custom names to the conversations array
          const mappedConversations = response.conversations.map(
            (con: any) => ({
              ...con,
              other_user_name:
                customNamesMap[con.other_user_xid] ||
                con.other_user_name ||
                `User (${con.other_user_xid})`,
            }),
          );

          setConversations(mappedConversations);
        }
      } catch (error) {
        console.log(
          'Failed to fetch online inbox, using local/cached data:',
          error,
        );
      }
    });
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      if (!userLoading && userXid !== null) {
        loadConversations(userXid);
        loadSavedAccounts();
      }
    }, [userXid, userLoading, loadConversations, loadSavedAccounts]),
  );

  // useSavedAccounts handles the rest

  const renderConversation = ({ item }: { item: Conversation }) => (
    <View style={{ backgroundColor: COLORS.background }}>
      <TouchableOpacity
        style={styles.conversationItem}
        onPress={() => {
          navigation.navigate(ROUTES.CHAT_DETAIL, {
            conversationId: item.conversation_id,
            friendName: item.other_user_name || 'Unknown',
            friendXid: item.other_user_xid,
          });
        }}
        activeOpacity={0.7}
      >
        <Avatar
          name={item.other_user_name || 'Unknown'}
          size={50}
          style={{ marginRight: 15 }}
        />
        <View style={styles.conversationDetails}>
          <View style={styles.conversationHeader}>
            <Text style={styles.conversationName}>
              {item.other_user_name || 'Unknown'}
            </Text>
            {item.last_message_time && (
              <Text style={styles.timeText}>
                {new Date(item.last_message_time).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            )}
          </View>
          <Text style={styles.lastMessage} numberOfLines={1}>
            {item.last_message || 'No messages yet'}
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );

  if (loading || userLoading) {
    return <LoadingScreen />;
  }

  const handleAddContact = () => {
    setIsPlusMenuVisible(false);

    (navigation.getParent() as any)?.navigate('AddFriend');
  };

  const handleNewMessage = () => {
    setIsPlusMenuVisible(false);
    (navigation as any).navigate(ROUTES.CHAT_LIST);
  };

  const handleDeleteChat = async (chat: Conversation, rowMap: any) => {
    if (rowMap[chat.conversation_id]) {
      rowMap[chat.conversation_id].closeRow();
    }

    if (!userXid) return;

    Alert.alert(
      'Delete Chat',
      `Are you sure you want to delete your chat with ${chat.other_user_name || 'this user'}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              try {
                await conversationService.deleteConversation(chat.conversation_id);
              } catch (apiError) {
                console.warn(`Failed to delete chat ${chat.conversation_id} from server:`, apiError);
              }
              await deleteConversationFromLocal(userXid, chat.conversation_id);

              Toast.show({
                type: 'success',
                text1: 'Success',
                text2: 'Chat deleted successfully',
              });

              loadConversations(userXid);
            } catch (error: any) {
              console.error('Error during deletion:', error);
              Toast.show({
                type: 'error',
                text1: 'Error',
                text2: error.message || 'Failed to delete chat',
              });
            }
          },
        },
      ],
      { cancelable: true },
    );
  };

  const renderHiddenItem = ({ item }: { item: Conversation }, rowMap: any) => (
    <View style={styles.hiddenRowContainer}>
      <TouchableOpacity
        style={[styles.hiddenActionButton, { backgroundColor: '#F87171' }]}
        onPress={() => handleDeleteChat(item, rowMap)}
      >
        <Icon name="trash" size={20} color={COLORS.background} />
      </TouchableOpacity>
    </View>
  );

  const filteredConversations = conversations.filter(conv => {
    const name = conv.other_user_name || '';
    const query = searchQuery || '';
    return name.toLowerCase().includes(query.toLowerCase());
  });

  return (
    <View style={styles.container}>
      <SafeAreaView
        edges={['top']}
        style={{ backgroundColor: COLORS.surface, zIndex: 10 }}
      >
        {currentUser && (
          <View style={styles.customHeader}>
            <TouchableOpacity
              style={styles.headerProfileArea}
              onPress={() => setIsAccountsModalVisible(true)}
            >
              <Avatar
                name={currentUser.username}
                size={40}
                style={{ marginRight: 10 }}
              />
              <View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={styles.headerUserName}>
                    {currentUser.username}
                  </Text>
                  <Icon
                    name="chevron-down"
                    size={16}
                    color={COLORS.textSecondary}
                    style={{ marginLeft: 5 }}
                  />
                </View>
                <Text style={styles.headerUserId}>xID: {currentUser.xid}</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setIsPlusMenuVisible(true)}
              style={{ padding: 5 }}
            >
              <Icon name="add" size={28} color={COLORS.accent} />
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Icon name="search" size={20} color={COLORS.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search chats..."
            placeholderTextColor={COLORS.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Icon
                name="close-circle"
                size={20}
                color={COLORS.textSecondary}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {conversations.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No conversations yet</Text>
          <Text style={styles.emptySubText}>
            Add friends to start chatting!
          </Text>
        </View>
      ) : filteredConversations.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No chats found</Text>
          <Text style={styles.emptySubText}>Try a different search term</Text>
        </View>
      ) : (
        <SwipeListView
          data={filteredConversations}
          keyExtractor={item => item.conversation_id}
          renderItem={renderConversation}
          renderHiddenItem={renderHiddenItem}
          rightOpenValue={-64}
          disableRightSwipe
          contentContainerStyle={styles.listContainer}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
          useFlatList={true}
        />
      )}

      <AccountSwitcherModal
        visible={isAccountsModalVisible}
        onClose={() => setIsAccountsModalVisible(false)}
        savedAccounts={savedAccounts}
        currentXid={userXid}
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
        visible={isPlusMenuVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsPlusMenuVisible(false)}
      >
        <TouchableOpacity
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }}
          activeOpacity={1}
          onPress={() => setIsPlusMenuVisible(false)}
        >
          <View
            style={{
              position: 'absolute',
              top: 65,
              right: 16,
              width: 200,
              backgroundColor: COLORS.surface,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: COLORS.border,
              elevation: 5,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.25,
              shadowRadius: 3.84,
              padding: 5,
            }}
          >
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                padding: 12,
                borderBottomWidth: 1,
                borderBottomColor: COLORS.border,
              }}
              onPress={handleAddContact}
            >
              <Icon
                name="person-add-outline"
                size={20}
                color={COLORS.textPrimary}
                style={{ marginRight: 10 }}
              />
              <Text style={{ fontSize: 14, color: COLORS.textPrimary }}>
                Add Contact
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                padding: 12,
              }}
              onPress={handleNewMessage}
            >
              <Icon
                name="chatbubble-ellipses-outline"
                size={20}
                color={COLORS.textPrimary}
                style={{ marginRight: 10 }}
              />
              <Text style={{ fontSize: 14, color: COLORS.textPrimary }}>
                New Message
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      <AddFriendModal
        visible={isAddFriendModalVisible}
        onClose={() => setIsAddFriendModalVisible(false)}
        onNavigateToAddFriend={() => {
          setIsAddFriendModalVisible(false);
          (navigation as any).navigate('AddFriend');
        }}
      />
    </View>
  );
}
