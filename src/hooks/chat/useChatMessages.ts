// useChatMessages — DATA LAYER HOOK
// Zimmedari: Local DB se messages load karna aur API se sync karna

import { useState, useCallback } from 'react';
import { InteractionManager } from 'react-native';
import { conversationService } from '../../services/conversationService';
import {
  getLocalMessages,
  saveConfirmedMessage,
  syncDeletedMessages,
  LocalMessage,
} from '../../database/chatQueries';
import { getSocket } from '../../services/socket';

// ─── Message Type ──────────────────────────────────────────────────────────────

export interface Message {
  id: number | null;      // null = abhi send ho raha hai (pending)
  conversation_id: string;
  sender_id: number;
  receiver_id: number;
  message_text: string;
  message_type?: string;  // 'text' | 'image' | 'audio' | 'sticker'
  local_id?: string | null;
  status?: string;        // 'sending' | 'sent' | 'received'
  created_at: string;
}

// ─── Hook ──────────────────────────────────────────────────────────────────────

export default function useChatMessages(
  conversationId: string,
  currentUserXid: number,
) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  const loadMessages = useCallback(async () => {
    InteractionManager.runAfterInteractions(async () => {

      // Step 1: Local DB se phoran show karo (offline support)
      try {
        const localMsgs = await getLocalMessages(currentUserXid, conversationId);
        setMessages(localMsgs as Message[]);
      } catch (err) {
        console.error('[useChatMessages] Local load error:', err);
      } finally {
        setLoading(false);
      }

      // Step 2: API se sync karo (background mein)
      try {
        const response = await conversationService.getMessages(conversationId);

        if (response.success && response.messages) {
          const apiMessages: Message[] = response.messages.map((m: any) => ({
            ...m,
            status: m.status || 'sent',
          }));

          // Har confirmed message local DB mein save karo
          const apiMessageIds: number[] = [];
          for (const msg of apiMessages) {
            if (msg.id) apiMessageIds.push(msg.id as number);
            await saveConfirmedMessage(currentUserXid, msg);
          }

          // Local DB se wo messages delete karo jo API response mein nahi hain
          // (e.g. kisi ne "delete for everyone" kiya tha jab ye offline tha)
          await syncDeletedMessages(currentUserXid, conversationId, apiMessageIds);

          // Jo messages humne receive kiye wo "delivered" mark karo
          const unreadIds = apiMessages
            .filter(
              m =>
                m.id !== null &&
                Number(m.receiver_id) === Number(currentUserXid) &&
                m.status !== 'received',
            )
            .map(m => m.id as number);

          if (unreadIds.length > 0) {
            const socket = getSocket();
            socket?.emit('mark_as_delivered', { messageIds: unreadIds });
          }

          // Refreshed local data UI ko do
          const refreshed = await getLocalMessages(currentUserXid, conversationId);
          setMessages(refreshed as Message[]);
        }
      } catch (err) {
        console.log('[useChatMessages] API sync failed, showing local data:', err);
      }
    });
  }, [conversationId, currentUserXid]);

  return {
    messages,
    setMessages,
    loading,
    setLoading,
    loadMessages,
  };
}
