// useMessageActions — ACTION LAYER HOOK
// Zimmedari: User actions handle karna — send, delete, select messages

import { useState } from 'react';
import { Alert } from 'react-native';
import { conversationService } from '../../services/conversationService';
import {
  savePendingMessage,
  confirmPendingMessage,
  deleteMessagesFromLocal,
} from '../../database/chatQueries';
import { getSocket } from '../../services/socket';
import { Message } from './useChatMessages';

// ─── Props ────────────────────────────────────────────────────────────────────

interface UseMessageActionsProps {
  conversationId: string;
  currentUserXid: number;
  friendXid: number;
  sentLocalIdsRef: React.MutableRefObject<Set<string>>;
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export default function useMessageActions({
  conversationId,
  currentUserXid,
  friendXid,
  sentLocalIdsRef,
  setMessages,
}: UseMessageActionsProps) {
  const [sending, setSending] = useState(false);
  const [selectedMessageIds, setSelectedMessageIds] = useState<number[]>([]);

  const generateLocalId = () =>
    `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  // ── Send Message ─────────────────────────────────────────────────────────────

  const sendMessage = async (text: string, messageType: string = 'text') => {
    if (!text.trim()) return;

    const localId = generateLocalId();
    const createdAt = new Date().toISOString();

    // Optimistic UI — foran message dikhao (sending state)
    const tempMsg: Message = {
      id: null,
      conversation_id: conversationId,
      sender_id: currentUserXid,
      receiver_id: friendXid,
      message_text: text,
      message_type: messageType,
      local_id: localId,
      status: 'sending',
      created_at: createdAt,
    };

    sentLocalIdsRef.current.add(localId);
    setMessages(prev => [...prev, tempMsg]);
    setSending(true);

    // Offline queue mein save karo (agar net cut gaya to bhi safe)
    await savePendingMessage(currentUserXid, {
      local_id: localId,
      conversation_id: conversationId,
      sender_id: currentUserXid,
      receiver_id: friendXid,
      message_text: text,
      message_type: messageType,
      created_at: createdAt,
    });

    try {
      // API ko bhejo
      const response = await conversationService.sendMessage(
        conversationId,
        friendXid,
        text,
        localId,
        messageType,
      );

      if (response.success && response.data) {
        // Pending se confirm karo — local DB update
        await confirmPendingMessage(currentUserXid, localId, response.data);

        // UI mein status update karo
        setMessages(prev =>
          prev.map(m =>
            m.local_id === localId
              ? {
                  ...m,
                  id: response.data.id,
                  status: response.data.status || 'sent',
                }
              : m,
          ),
        );
        sentLocalIdsRef.current.delete(localId);
      }
    } catch (err: any) {
      // Offline — message pending_messages mein rahega, sync service bhejega
      console.log('[useMessageActions] Message queued (offline):', err.message);
      sentLocalIdsRef.current.delete(localId);
    } finally {
      setSending(false);
    }
  };

  // ── Delete Messages ──────────────────────────────────────────────────────────

  const handleDeleteSelected = (messages: Message[]) => {
    if (selectedMessageIds.length === 0) return;

    const selected = messages.filter(
      m => m.id !== null && selectedMessageIds.includes(m.id as number),
    );

    // Agar saare selected messages humne bheje hain to "Delete for Everyone" option milega
    const canDeleteForEveryone = selected.every(
      m => m.sender_id === currentUserXid,
    );

    const doLocalDelete = async () => {
      await deleteMessagesFromLocal(currentUserXid, selectedMessageIds);
      setMessages(prev =>
        prev.filter(
          m => m.id === null || !selectedMessageIds.includes(m.id as number),
        ),
      );
      setSelectedMessageIds([]);
    };

    const emitAndDelete = async (event: string, extraPayload: object) => {
      const socket = getSocket();
      socket?.emit(event, { messageIds: selectedMessageIds, ...extraPayload });
      await doLocalDelete();
    };

    if (canDeleteForEveryone) {
      Alert.alert(
        'Delete Messages',
        'Choose a deletion option:',
        [
          {
            text: 'Delete for Me',
            style: 'destructive',
            onPress: () =>
              emitAndDelete('delete_for_me', { userXid: currentUserXid }),
          },
          {
            text: 'Delete for Everyone',
            style: 'destructive',
            onPress: () =>
              emitAndDelete('delete_for_everyone', { conversationId }),
          },
          { text: 'Cancel', style: 'cancel' },
        ],
        { cancelable: true },
      );
    } else {
      Alert.alert(
        'Delete Messages',
        'Delete selected messages for me?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete for Me',
            style: 'destructive',
            onPress: () =>
              emitAndDelete('delete_for_me', { userXid: currentUserXid }),
          },
        ],
        { cancelable: true },
      );
    }
  };

  // ── Select Messages ──────────────────────────────────────────────────────────

  const toggleMessageSelection = (messageId: number) => {
    setSelectedMessageIds(prev =>
      prev.includes(messageId)
        ? prev.filter(id => id !== messageId)
        : [...prev, messageId],
    );
  };

  const clearSelection = () => setSelectedMessageIds([]);

  return {
    sending,
    selectedMessageIds,
    sendMessage,
    handleDeleteSelected,
    toggleMessageSelection,
    clearSelection,
  };
}
