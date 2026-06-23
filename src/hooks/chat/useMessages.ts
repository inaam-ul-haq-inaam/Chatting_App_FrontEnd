// useMessages — COORDINATOR HOOK
//
// Ye hook khud koi logic nahi rakhta.
// Sirf 3 focused hooks ko jodta hai aur ChatDetail ko ek saaf API deta hai.
//
// Architecture:
//   useChatMessages   → Data layer  (messages load — DB + API sync)
//   useChatSocket     → Socket layer (real-time: new msg, delete, status)
//   useMessageActions → Action layer (send, delete, select)
//
// ChatDetail.tsx mein koi change nahi — same return values.

import { useEffect, useRef } from 'react';
import useChatMessages, { Message } from './useChatMessages';
import useChatSocket from './useChatSocket';
import useMessageActions from './useMessageActions';

// Re-export so ChatDetail can import Message type from here
export type { Message };

// ─── Hook ─────────────────────────────────────────────────────────────────────

export default function useMessages(
  conversationId: string,
  friendXid: number,
  currentUserXid: number | null,
) {
  // Shared ref — socket echo se duplicate messages rokta hai
  const sentLocalIdsRef = useRef<Set<string>>(new Set());

  // ── 1. Data Layer ────────────────────────────────────────────────────────────
  const { messages, setMessages, loading, setLoading, loadMessages } =
    useChatMessages(conversationId, currentUserXid ?? 0);

  // ── 2. Real-time Layer ───────────────────────────────────────────────────────
  useChatSocket({
    conversationId,
    currentUserXid: currentUserXid ?? 0,
    sentLocalIdsRef,
    setMessages,
    setLoading,
  });

  // ── 3. Action Layer ──────────────────────────────────────────────────────────
  const {
    sending,
    selectedMessageIds,
    sendMessage,
    handleDeleteSelected: handleDeleteSelectedBase,
    toggleMessageSelection,
    clearSelection,
  } = useMessageActions({
    conversationId,
    currentUserXid: currentUserXid ?? 0,
    friendXid,
    sentLocalIdsRef,
    setMessages,
  });

  // ── Load on mount / conversation change ─────────────────────────────────────
  useEffect(() => {
    if (currentUserXid !== null) {
      loadMessages();
    }
  }, [currentUserXid, conversationId, loadMessages]);

  // messages pass karo taake delete handler senders check kar sake
  const handleDeleteSelected = () => handleDeleteSelectedBase(messages);

  // ── Return: ChatDetail.tsx ko same API milti hai — koi change nahi ───────────
  return {
    messages,
    loading,
    sending,
    selectedMessageIds,
    sendMessage,
    handleDeleteSelected,
    toggleMessageSelection,
    clearSelection,
  };
}
