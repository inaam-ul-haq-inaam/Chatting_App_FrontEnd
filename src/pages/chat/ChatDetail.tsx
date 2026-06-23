import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Ionicons';
import useUserXid from '../../hooks/useUserXid';
import useMessages, { Message } from '../../hooks/chat/useMessages';
import BackButton from '../../components/buttons/BackButton';
import LoadingScreen from '../../components/LoadingScreen';
import ChatInputBar from '../../components/stickers/ChatInputBar';
import CustomStickerDrawer from '../../components/stickers/CustomStickerDrawer';
import MessageBubble from '../../components/chat/MessageBubble';
import CustomModal from '../../components/CustomModal';
import { useCustomStickers } from '../../hooks/stickers/useCustomStickers';
import { getFriendName } from '../../database/friendQueries';
import { COLORS } from '../../constants/colors';
import { styles } from './style';
import { ROUTES, ChatStackParamList } from '../../navigation/navkeys';

type ChatDetailRouteProp = RouteProp<ChatStackParamList, 'ChatDetail'>;
type ChatDetailNavigationProp = StackNavigationProp<
  ChatStackParamList,
  'ChatDetail'
>;

export default function ChatDetail() {
  const route = useRoute<ChatDetailRouteProp>();
  const navigation = useNavigation<ChatDetailNavigationProp>();

  const { conversationId, friendName, friendXid } = route.params;
  const { userXid, loading: userLoading } = useUserXid();

  const [resolvedFriendName, setResolvedFriendName] = useState(friendName);
  const [isStickerDrawerOpen, setIsStickerDrawerOpen] = useState(false);
  const [selectedStickerModal, setSelectedStickerModal] = useState<string | null>(null);
  const flatListRef = useRef<FlatList>(null);
  
  const { toggleFavorite, isFavorite } = useCustomStickers(userXid || '');

  const openStickerModal = (stickerUrl: string) => {
    setSelectedStickerModal(stickerUrl);
  };

  const handleToggleFavoriteSticker = async () => {
    if (selectedStickerModal) {
      await toggleFavorite(selectedStickerModal);
    }
  };

  const {
    messages,
    loading,
    sending,
    selectedMessageIds,
    sendMessage,
    handleDeleteSelected,
    toggleMessageSelection,
    clearSelection,
  } = useMessages(conversationId, friendXid, userXid);

  useEffect(() => {
    const fetchCustomName = async () => {
      if (!userLoading && userXid) {
        const name = await getFriendName(userXid, friendXid);
        if (name) {
          setResolvedFriendName(name);
        }
      }
    };
    fetchCustomName();
  }, [userXid, userLoading, friendXid]);

  const renderMessage = useCallback(
    ({ item }: { item: Message }) => {
      const handlePress = () => {
        if (selectedMessageIds.length > 0 && item.id !== null) {
          toggleMessageSelection(item.id as number);
        } else if (selectedMessageIds.length === 0 && (item.message_type === 'sticker' || item.message_text.startsWith('http'))) {
          let stickerUri = item.message_text;
          try {
            const data = JSON.parse(item.message_text);
            if (data.uri) {
              stickerUri = data.uri;
            }
          } catch {}
          openStickerModal(stickerUri);
        }
      };

      const handleLongPress = () => {
        if (selectedMessageIds.length === 0 && item.id !== null) {
          toggleMessageSelection(item.id as number);
        }
      };

      return (
        <MessageBubble
          item={item}
          friendXid={friendXid}
          selectedMessageIds={selectedMessageIds}
          onPress={handlePress}
          onLongPress={handleLongPress}
        />
      );
    },
    [friendXid, selectedMessageIds, toggleMessageSelection],
  );

  if (loading || userLoading) {
    return <LoadingScreen />;
  }

  return (
    <View style={styles.container}>
      {selectedMessageIds.length > 0 ? (
        <View style={styles.header}>
          <TouchableOpacity onPress={clearSelection}>
            <Icon name="close" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {selectedMessageIds.length} Selected
          </Text>
          <TouchableOpacity onPress={handleDeleteSelected}>
            <Icon name="trash" size={24} color="red" />
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.header}>
          <BackButton />
          <TouchableOpacity
            onPress={() =>
              navigation.navigate(ROUTES.FRIEND_PROFILE, {
                friendName: resolvedFriendName,
                friendXid,
              })
            }
          >
            <Text style={styles.headerTitle}>{resolvedFriendName}</Text>
          </TouchableOpacity>
          <View style={{ width: 50 }} />
        </View>
      )}

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={item =>
            `${item.local_id || 'msg'}-${item.id ?? item.created_at}`
          }
          renderItem={renderMessage}
          contentContainerStyle={[
            styles.messagesList,
            { paddingHorizontal: 0 },
          ]}
          initialNumToRender={15}
          maxToRenderPerBatch={10}
          windowSize={5}
          removeClippedSubviews={Platform.OS === 'android'}
          onContentSizeChange={() => setTimeout(() => flatListRef.current?.scrollToEnd({animated: true}), 150)}
          onLayout={() => setTimeout(() => flatListRef.current?.scrollToEnd({animated: false}), 150)}
        />

        <ChatInputBar
          sending={sending}
          onSend={text => sendMessage(text, 'text')}
          onToggleStickerDrawer={() => setIsStickerDrawerOpen(prev => !prev)}
          onCloseStickerDrawer={() => setIsStickerDrawerOpen(false)}
        />

        {isStickerDrawerOpen && userXid && (
          <CustomStickerDrawer
            userXid={userXid}
            onStickerSelect={(stickerName, caption) => {
              let payload = stickerName;
              if (caption) {
                payload = JSON.stringify({ uri: stickerName, caption });
              }
              sendMessage(payload, 'sticker');
              setIsStickerDrawerOpen(false);
            }}
          />
        )}
      </KeyboardAvoidingView>

      {/* Sticker Action Modal */}
      <CustomModal
        visible={!!selectedStickerModal}
        onClose={() => setSelectedStickerModal(null)}
        title=""
        position="bottom"
        containerStyle={{ padding: 24, alignItems: 'center' }}
      >
        {selectedStickerModal && (
          <Image 
            source={{ uri: selectedStickerModal }} 
            style={{ width: 150, height: 150, marginBottom: 24 }} 
            resizeMode="contain" 
          />
        )}
        
        <TouchableOpacity 
          style={{
            width: '100%',
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 16,
            borderTopWidth: 1,
            borderTopColor: COLORS.border,
          }}
          onPress={handleToggleFavoriteSticker}
        >
          <Icon 
            name={isFavorite(selectedStickerModal || '') ? "star" : "star-outline"} 
            size={24} 
            color={isFavorite(selectedStickerModal || '') ? "#FBBF24" : COLORS.textPrimary} 
            style={{ marginRight: 16 }} 
          />
          <Text style={{ color: COLORS.textPrimary, fontSize: 16, fontWeight: '500' }}>
            {isFavorite(selectedStickerModal || '') ? 'Remove from Favourites' : 'Add to Favourites'}
          </Text>
        </TouchableOpacity>
      </CustomModal>
    </View>
  );
}
