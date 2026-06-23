import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Message } from '../../hooks/chat/useMessages';
import { COLORS } from '../../constants/colors';

interface MessageBubbleProps {
  item: Message;
  friendXid: string;
  selectedMessageIds: number[];
  onPress: () => void;
  onLongPress: () => void;
}

export default function MessageBubble({
  item,
  friendXid,
  selectedMessageIds,
  onPress,
  onLongPress,
}: MessageBubbleProps) {
  const isReceived = item.sender_id === friendXid;
  const isSelected = item.id !== null && selectedMessageIds.includes(item.id as number);
  const isSticker = item.message_type === 'sticker' || item.message_text.startsWith('http');

  let stickerUri = item.message_text;
  let caption = '';

  if (isSticker) {
    try {
      const data = JSON.parse(item.message_text);
      if (data.uri) {
        stickerUri = data.uri;
        caption = data.caption || '';
      }
    } catch {
      // It's just a raw URL string, keep as is
    }
  }

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={onPress}
      onLongPress={onLongPress}
      style={[
        styles.wrapper,
        isSelected && styles.selectedWrapper,
      ]}
    >
      <View
        style={[
          styles.messageBubble,
          isReceived ? styles.receivedMessage : styles.sentMessage,
          isSticker && styles.stickerBubble,
        ]}
      >
        {isSticker ? (
          <View style={{ width: 120 }}>
            <Image
              source={{ uri: stickerUri }}
              style={styles.stickerImage}
              resizeMode="contain"
              onError={(e) => console.log('Chat Sticker Error:', e.nativeEvent.error, 'URL:', stickerUri)}
            />
            {caption ? (
              <View style={styles.stickerCaptionContainer}>
                <Text style={styles.messageText}>{caption}</Text>
              </View>
            ) : null}
          </View>
        ) : (
          <Text style={styles.messageText}>
            {item.message_text}
          </Text>
        )}
        <View style={styles.timeContainer}>
          <Text style={styles.messageTime}>
            {new Date(item.created_at).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
          {!isReceived && (
            <View style={styles.statusIconContainer}>
              {item.status === 'sent' && (
                <Icon name="ellipse" size={10} color="#FFFFFF" />
              )}
              {item.status === 'received' && (
                <View style={styles.doubleCheck}>
                  <Icon name="ellipse" size={10} color="#FFFFFF" />
                  <Icon
                    name="ellipse"
                    size={10}
                    color="#FFFFFF"
                    style={{ marginLeft: 2 }}
                  />
                </View>
              )}
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    paddingVertical: 4,
    paddingHorizontal: 16,
  },
  selectedWrapper: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
  },
  messageBubble: {
    maxWidth: '80%',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    marginBottom: 0,
  },
  receivedMessage: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.surface,
    borderBottomLeftRadius: 4,
  },
  sentMessage: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 4,
  },
  stickerBubble: {
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
    paddingVertical: 0,
    borderWidth: 0,
    marginTop: 6,
    elevation: 0,
    shadowOpacity: 0,
  },
  stickerImage: {
    width: 120,
    height: 120,
  },
  stickerCaptionContainer: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginTop: -8,
    marginLeft: 0,
    width: '100%',
    alignSelf: 'center',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
    color: COLORS.textPrimary,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 4,
  },
  messageTime: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginRight: 4,
  },
  statusIconContainer: {
    marginLeft: 2,
  },
  doubleCheck: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
