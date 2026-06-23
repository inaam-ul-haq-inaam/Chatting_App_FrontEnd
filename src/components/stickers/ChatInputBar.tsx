import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  Keyboard,
  StyleSheet,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../../constants/colors';

interface ChatInputBarProps {
  sending: boolean;
  onSend: (text: string) => void;
  onToggleStickerDrawer: () => void;
  onCloseStickerDrawer: () => void;
}

export default function ChatInputBar({
  sending,
  onSend,
  onToggleStickerDrawer,
  onCloseStickerDrawer,
}: ChatInputBarProps) {
  const [messageText, setMessageText] = useState('');

  const handleSend = () => {
    if (messageText.trim() && !sending) {
      onSend(messageText);
      setMessageText('');
    }
  };

  const handleFocus = () => {
    onCloseStickerDrawer();
  };

  const handleToggleSticker = () => {
    Keyboard.dismiss();
    setTimeout(() => {
      onToggleStickerDrawer();
    }, 100);
  };

  return (
    <View style={styles.inputContainer}>
      <TouchableOpacity onPress={handleToggleSticker} style={styles.iconButton}>
        <Icon name="happy-outline" size={26} color={COLORS.textSecondary} />
      </TouchableOpacity>

      <TextInput
        style={styles.input}
        value={messageText}
        onChangeText={setMessageText}
        onFocus={handleFocus}
        placeholder="Type a message..."
        placeholderTextColor={COLORS.textSecondary}
        multiline
      />

      <TouchableOpacity
        style={[styles.sendButton, sending && styles.sendButtonDisabled]}
        onPress={handleSend}
        disabled={sending || !messageText.trim()}
      >
        <Text style={styles.sendButtonText}>{sending ? '...' : 'Send'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  inputContainer: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    alignItems: 'flex-end',
  },
  iconButton: {
    padding: 8,
    marginRight: 4,
    marginBottom: 2,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    paddingTop: 10,
    fontSize: 15,
    backgroundColor: COLORS.background,
    maxHeight: 100,
    color: COLORS.textPrimary,
  },
  sendButton: {
    backgroundColor: COLORS.senderBubble,
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 10,
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
    height: 44,
  },
  sendButtonDisabled: {
    backgroundColor: COLORS.border,
  },
  sendButtonText: {
    color: COLORS.textPrimary,
    fontWeight: 'bold',
    fontSize: 15,
  },
});
