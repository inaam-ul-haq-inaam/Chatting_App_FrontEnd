// useChatSocket — REAL-TIME LAYER HOOK
// Zimmedari: Socket events sun'na — naye messages, delete, status update

import { useEffect, useRef } from 'react';
import {
  getSocket,
  joinConversation,
  onNewMessage,
  offNewMessage,
} from '../../services/socket';
import {
  saveConfirmedMessage,
  deleteMessagesFromLocal,
  updateMessageStatus,
} from '../../database/chatQueries';
import { Message } from './useChatMessages';

// ─── Props ────────────────────────────────────────────────────────────────────

interface UseChatSocketProps {
  conversationId: string;
  currentUserXid: number;
  sentLocalIdsRef: React.MutableRefObject<Set<string>>;
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export default function useChatSocket({
  conversationId,
  currentUserXid,
  sentLocalIdsRef,
  setMessages,
  setLoading,
}: UseChatSocketProps) {
  // Ref use karte hain taake stale closure na bane
  const conversationIdRef = useRef(conversationId);
  useEffect(() => {
    conversationIdRef.current = conversationId;
  }, [conversationId]);

  useEffect(() => {
    // ── New Message ───────────────────────────────────────────────────────────
    offNewMessage();

    onNewMessage(async (raw: any) => {
      const msgConvId = raw.conversation_id ?? raw.conversationId;

      // Doosri conversation ka message ignore karo
      if (conversationIdRef.current !== msgConvId) return;

      const incomingLocalId = raw.local_id ?? raw.localId;

      // Agar ye message humne khud bheja tha (echo) — sirf status update karo
      if (incomingLocalId && sentLocalIdsRef.current.has(incomingLocalId)) {
        sentLocalIdsRef.current.delete(incomingLocalId);
        setMessages(prev =>
          prev.map(m =>
            m.local_id === incomingLocalId
              ? { ...m, id: raw.id, status: raw.status || 'sent' }
              : m,
          ),
        );
        return;
      }

      // Doosre user ka incoming message
      const incoming: Message = {
        id: raw.id,
        conversation_id: msgConvId,
        sender_id: raw.sender_id ?? raw.senderId,
        receiver_id: raw.receiver_id ?? raw.receiverId,
        message_text: raw.message_text ?? raw.messageText,
        message_type: raw.message_type ?? raw.messageType ?? 'text',
        created_at: raw.created_at ?? raw.createdAt ?? new Date().toISOString(),
        local_id: incomingLocalId ?? null,
        status: raw.status || 'sent',
      };

      // Duplicate check — id ya local_id se
      setMessages(prev => {
        const alreadyById = prev.some(m => m.id !== null && m.id === incoming.id);
        const alreadyByLocalId = incomingLocalId
          ? prev.some(m => m.local_id === incomingLocalId)
          : false;

        if (alreadyById || alreadyByLocalId) return prev;
        return [...prev, incoming];
      });

      // Local DB mein save karo
      await saveConfirmedMessage(currentUserXid, incoming);

      // Agar hum receiver hain to delivered mark karo
      if (Number(incoming.receiver_id) === Number(currentUserXid)) {
        const socket = getSocket();
        socket?.emit('mark_as_delivered', { messageIds: [incoming.id] });
      }
    });

    const socket = getSocket();
    if (!socket) return;

    // Conversation room join karo
    joinConversation(conversationId);

    // ── Offline Handler ───────────────────────────────────────────────────────
    const handleConnectError = (err: Error) => {
      console.log('[useChatSocket] Offline mode active:', err.message);
      setLoading(false);
    };

    // ── Delete for Everyone Handler ───────────────────────────────────────────
    const handleMessagesDeleted = async (data: { messageIds: number[] }) => {
      if (!data?.messageIds?.length) return;
      try {
        await deleteMessagesFromLocal(currentUserXid, data.messageIds);
        setMessages(prev =>
          prev.filter(
            m => m.id === null || !data.messageIds.includes(m.id as number),
          ),
        );
      } catch (err) {
        console.error('[useChatSocket] messages_deleted error:', err);
      }
    };

    // ── Message Status Update Handler ─────────────────────────────────────────
    const handleStatusUpdated = async (data: {
      messageIds: number[];
      status: string;
    }) => {
      if (!data?.messageIds?.length) return;
      try {
        await updateMessageStatus(currentUserXid, data.messageIds, data.status);
        setMessages(prev =>
          prev.map(m =>
            m.id !== null && data.messageIds.includes(m.id as number)
              ? { ...m, status: data.status }
              : m,
          ),
        );
      } catch (err) {
        console.error('[useChatSocket] message_status_updated error:', err);
      }
    };

    socket.on('connect_error', handleConnectError);
    socket.on('messages_deleted', handleMessagesDeleted);
    socket.on('message_status_updated', handleStatusUpdated);

    // Cleanup on unmount / conversation change
    return () => {
      offNewMessage();
      socket.off('connect_error', handleConnectError);
      socket.off('messages_deleted', handleMessagesDeleted);
      socket.off('message_status_updated', handleStatusUpdated);
    };
  }, [conversationId, currentUserXid, sentLocalIdsRef, setMessages, setLoading]);
}
