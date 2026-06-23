import { getDB } from './sqlCipherConfig';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Conversation {
  conversation_id: string;
  other_user_name: string;
  other_user_xid: number;
  last_message: string | null;
  last_message_time: string | null;
}

export interface LocalFriend {
  xid: number;
  username: string;
  email: string | null;
  custom_name?: string | null;
  fname?: string | null;
}

export interface LocalMessage {
  id: number | null;
  conversation_id: string;
  sender_id: number;
  receiver_id: number;
  message_text: string;
  local_id?: string | null;
  status?: string;
  created_at: string;
}

// ─── Friends ─────────────────────────────────────────────────────────────────

export const saveFriendsToLocal = async (
  accountOwnerXid: number,
  friends: LocalFriend[],
) => {
  const db = getDB();
  try {
    // Keep custom names before clearing
    const existingResults = await db.executeSql(
      'SELECT xid, custom_name FROM friends WHERE account_owner_xid = ? AND custom_name IS NOT NULL',
      [accountOwnerXid],
    );
    const rows = existingResults[0].rows;
    const customNamesMap: { [xid: number]: string } = {};
    for (let i = 0; i < rows.length; i++) {
      const row = rows.item(i);
      customNamesMap[row.xid] = row.custom_name;
    }

    await db.transaction((tx: any) => {
      tx.executeSql('DELETE FROM friends WHERE account_owner_xid = ?', [accountOwnerXid]);
      for (const friend of friends) {
        const customName = friend.fname || friend.custom_name || customNamesMap[friend.xid] || null;
        tx.executeSql(
          'INSERT INTO friends (account_owner_xid, xid, username, email, custom_name) VALUES (?, ?, ?, ?, ?)',
          [accountOwnerXid, friend.xid, friend.username, friend.email, customName],
        );
      }
    });
  } catch (error) {
    console.error('Error saving friends locally:', error);
  }
};

export const getLocalFriends = async (accountOwnerXid: number): Promise<LocalFriend[]> => {
  const db = getDB();
  try {
    const results = await db.executeSql(
      'SELECT * FROM friends WHERE account_owner_xid = ?',
      [accountOwnerXid],
    );
    const rows = results[0].rows;
    const list: LocalFriend[] = [];
    for (let i = 0; i < rows.length; i++) {
      list.push(rows.item(i));
    }
    return list;
  } catch (error) {
    console.error('Error fetching local friends:', error);
    return [];
  }
};

export const updateFriendCustomName = async (
  accountOwnerXid: number,
  friendXid: number,
  customName: string | null,
) => {
  const db = getDB();
  try {
    await db.transaction((tx: any) => {
      tx.executeSql(
        'UPDATE friends SET custom_name = ? WHERE account_owner_xid = ? AND xid = ?',
        [customName, accountOwnerXid, friendXid],
      );
    });
  } catch (error) {
    console.error('Error updating friend custom name:', error);
  }
};

export const deleteFriendFromLocal = async (
  accountOwnerXid: number,
  friendXid: number,
) => {
  const db = getDB();
  try {
    await db.transaction((tx: any) => {
      tx.executeSql(
        'DELETE FROM friends WHERE account_owner_xid = ? AND xid = ?',
        [accountOwnerXid, friendXid],
      );
    });
  } catch (error) {
    console.error('Error deleting friend locally:', error);
  }
};

// ─── Messages — Pending (Offline Queue) ───────────────────────────────────────

/**
 * Save a NEW offline/sending message to the pending queue.
 * Uses local_id as the unique key — safe to call multiple times with same local_id.
 */
export const savePendingMessage = async (
  accountOwnerXid: number,
  msg: {
    local_id: string;
    conversation_id: string;
    sender_id: number;
    receiver_id: number;
    message_text: string;
    message_type?: string;
    status?: string;
    created_at: string;
  },
) => {
  const db = getDB();
  try {
    await db.transaction((tx: any) => {
      tx.executeSql(
        `INSERT INTO pending_messages
          (local_id, account_owner_xid, conversation_id, sender_id, receiver_id, message_text, message_type, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [msg.local_id, accountOwnerXid, msg.conversation_id, msg.sender_id, msg.receiver_id, msg.message_text, msg.message_type || 'text', msg.status || 'sending', msg.created_at],
      );
    });
  } catch (error) {
    console.error('Error saving pending message:', error);
  }
};

/**
 * Called when backend confirms a message.
 * Removes from pending queue and inserts into confirmed messages table.
 */
export const confirmPendingMessage = async (
  accountOwnerXid: number,
  localId: string,
  serverMsg: {
    id: number;
    conversation_id?: string;
    conversationId?: string;
    sender_id?: number;
    senderId?: number;
    receiver_id?: number;
    receiverId?: number;
    message_text?: string;
    messageText?: string;
    local_id?: string;
    status?: string;
    created_at?: string;
    createdAt?: string;
  },
) => {
  const db = getDB();
  try {
    const conversation_id = serverMsg.conversation_id ?? serverMsg.conversationId ?? '';
    const sender_id = serverMsg.sender_id ?? serverMsg.senderId ?? 0;
    const receiver_id = serverMsg.receiver_id ?? serverMsg.receiverId ?? 0;
    const message_text = serverMsg.message_text ?? serverMsg.messageText ?? '';
    const status = serverMsg.status ?? 'sent';
    const rawCreatedAt = serverMsg.created_at ?? serverMsg.createdAt ?? new Date();
    const created_at = rawCreatedAt instanceof Date ? rawCreatedAt.toISOString() : rawCreatedAt;

    const message_type = serverMsg.message_type ?? serverMsg.messageType ?? 'text';

    await db.transaction((tx: any) => {
      // Remove from offline queue
      tx.executeSql(
        'DELETE FROM pending_messages WHERE account_owner_xid = ? AND local_id = ?',
        [accountOwnerXid, localId],
      );
      // Insert into confirmed messages
      tx.executeSql(
        `INSERT OR REPLACE INTO messages
          (id, account_owner_xid, conversation_id, sender_id, receiver_id, message_text, message_type, local_id, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [serverMsg.id, accountOwnerXid, conversation_id, sender_id, receiver_id, message_text, message_type, localId, status, created_at],
      );
    });
  } catch (error) {
    console.error('Error confirming pending message:', error);
  }
};

/**
 * Fetch all pending (sending) messages for the sync service.
 */
export const getPendingMessages = async (accountOwnerXid: number): Promise<any[]> => {
  const db = getDB();
  try {
    const results = await db.executeSql(
      "SELECT * FROM pending_messages WHERE account_owner_xid = ? ORDER BY created_at ASC",
      [accountOwnerXid],
    );
    const rows = results[0].rows;
    const list: any[] = [];
    for (let i = 0; i < rows.length; i++) {
      list.push(rows.item(i));
    }
    return list;
  } catch (error) {
    console.error('Error fetching pending messages:', error);
    return [];
  }
};

// ─── Messages — Confirmed ─────────────────────────────────────────────────────

/**
 * Save a CONFIRMED message from the backend (must have a real positive id).
 * Also used when loading messages from API to update local cache.
 */
export const saveConfirmedMessage = async (
  accountOwnerXid: number,
  msg: any,
) => {
  const db = getDB();
  try {
    const id = msg.id;
    if (!id || id <= 0) {
      // Safety: never save a non-confirmed message here
      console.warn('saveConfirmedMessage called with invalid id, skipping:', id);
      return;
    }

    const conversation_id = msg.conversation_id ?? msg.conversationId ?? '';
    const sender_id = msg.sender_id ?? msg.senderId ?? 0;
    const receiver_id = msg.receiver_id ?? msg.receiverId ?? 0;
    const message_text = msg.message_text ?? msg.messageText ?? '';
    const local_id = msg.local_id ?? msg.localId ?? null;
    const status = msg.status ?? 'sent';
    const rawCreatedAt = msg.created_at ?? msg.createdAt ?? new Date();
    const created_at = rawCreatedAt instanceof Date ? rawCreatedAt.toISOString() : rawCreatedAt;

    await db.transaction((tx: any) => {
      // If there's a local_id, clean up any orphan pending row with that local_id
      // (in case confirmPendingMessage wasn't called, e.g. after app restart)
      if (local_id) {
        tx.executeSql(
          'DELETE FROM pending_messages WHERE account_owner_xid = ? AND local_id = ?',
          [accountOwnerXid, local_id],
        );
      }
      tx.executeSql(
        `INSERT OR REPLACE INTO messages
          (id, account_owner_xid, conversation_id, sender_id, receiver_id, message_text, message_type, local_id, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, accountOwnerXid, conversation_id, sender_id, receiver_id, message_text, msg.message_type || 'text', local_id, status, created_at],
      );
    });
  } catch (error) {
    console.error('Error saving confirmed message:', error);
  }
};

/**
 * Removes local messages that are no longer present on the server (e.g. deleted for everyone).
 */
export const syncDeletedMessages = async (
  accountOwnerXid: number,
  conversationId: string,
  apiMessageIds: number[],
) => {
  const db = getDB();
  try {
    await db.transaction((tx: any) => {
      if (apiMessageIds.length === 0) {
        // All confirmed messages were deleted from this conversation
        tx.executeSql(
          'DELETE FROM messages WHERE account_owner_xid = ? AND conversation_id = ?',
          [accountOwnerXid, conversationId]
        );
      } else {
        // Delete messages that are NOT in the API response
        const placeholders = apiMessageIds.map(() => '?').join(',');
        tx.executeSql(
          `DELETE FROM messages WHERE account_owner_xid = ? AND conversation_id = ? AND id NOT IN (${placeholders})`,
          [accountOwnerXid, conversationId, ...apiMessageIds]
        );
      }
    });
  } catch (error) {
    console.error('Error syncing deleted messages:', error);
  }
};

/**
 * Update the status of a confirmed message (e.g. sent → received).
 */
export const updateMessageStatus = async (
  accountOwnerXid: number,
  messageIds: number[],
  status: string,
) => {
  const db = getDB();
  try {
    await db.transaction((tx: any) => {
      for (const id of messageIds) {
        tx.executeSql(
          'UPDATE messages SET status = ? WHERE account_owner_xid = ? AND id = ?',
          [status, accountOwnerXid, id],
        );
      }
    });
  } catch (error) {
    console.error('Error updating message status:', error);
  }
};

/**
 * Delete a conversation from the local database.
 */
export const deleteConversationFromLocal = async (
  accountOwnerXid: number,
  conversationId: string,
) => {
  const db = getDB();
  try {
    await db.transaction((tx: any) => {
      tx.executeSql(
        'DELETE FROM messages WHERE account_owner_xid = ? AND conversation_id = ?',
        [accountOwnerXid, conversationId]
      );
      tx.executeSql(
        'DELETE FROM pending_messages WHERE account_owner_xid = ? AND conversation_id = ?',
        [accountOwnerXid, conversationId]
      );
    });
  } catch (error) {
    console.error('Error deleting conversation from local DB:', error);
    throw error;
  }
};

/**
 * Get all messages for a conversation.
 * Merges CONFIRMED messages + PENDING messages, sorted by created_at.
 * This is the single source of truth for the chat UI.
 */
export const getLocalMessages = async (
  accountOwnerXid: number,
  conversationId: string,
): Promise<LocalMessage[]> => {
  const db = getDB();
  try {
    // Confirmed messages
    const confirmedResults = await db.executeSql(
      'SELECT * FROM messages WHERE account_owner_xid = ? AND conversation_id = ? ORDER BY created_at ASC',
      [accountOwnerXid, conversationId],
    );

    // Pending / sending messages
    const pendingResults = await db.executeSql(
      'SELECT *, NULL as id FROM pending_messages WHERE account_owner_xid = ? AND conversation_id = ? ORDER BY created_at ASC',
      [accountOwnerXid, conversationId],
    );

    const confirmedRows = confirmedResults[0].rows;
    const pendingRows = pendingResults[0].rows;

    const list: LocalMessage[] = [];

    for (let i = 0; i < confirmedRows.length; i++) {
      list.push(confirmedRows.item(i));
    }
    for (let i = 0; i < pendingRows.length; i++) {
      const row = pendingRows.item(i);
      list.push({ ...row, id: null, status: 'sending' });
    }

    // Sort all by created_at ascending
    list.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

    return list;
  } catch (error) {
    console.error('Error fetching local messages:', error);
    return [];
  }
};

/**
 * Delete confirmed messages by their backend ids.
 */
export const deleteMessagesFromLocal = async (
  accountOwnerXid: number,
  messageIds: number[],
) => {
  const db = getDB();
  try {
    await db.transaction((tx: any) => {
      for (const id of messageIds) {
        tx.executeSql(
          'DELETE FROM messages WHERE account_owner_xid = ? AND id = ?',
          [accountOwnerXid, id],
        );
        // Also delete from pending if the message had a matching id somehow
        tx.executeSql(
          'DELETE FROM pending_messages WHERE account_owner_xid = ? AND local_id = (SELECT local_id FROM messages WHERE account_owner_xid = ? AND id = ?)',
          [accountOwnerXid, accountOwnerXid, id],
        );
      }
    });
  } catch (error) {
    console.error('Error deleting messages locally:', error);
  }
};

// ─── Conversations ────────────────────────────────────────────────────────────

export const getLocalConversations = async (
  accountOwnerXid: number,
): Promise<Conversation[]> => {
  const db = getDB();
  try {
    const results = await db.executeSql(
      `
      SELECT
        m1.conversation_id,
        m1.message_text   AS last_message,
        m1.created_at     AS last_message_time,
        m1.sender_id,
        m1.receiver_id,
        f.username        AS other_user_name,
        f.custom_name     AS other_user_custom_name,
        CASE WHEN m1.sender_id = ? THEN m1.receiver_id ELSE m1.sender_id END AS other_user_xid
      FROM messages m1
      LEFT JOIN friends f ON (
        f.account_owner_xid = ?
        AND f.xid = CASE WHEN m1.sender_id = ? THEN m1.receiver_id ELSE m1.sender_id END
      )
      WHERE m1.account_owner_xid = ?
        AND m1.id = (
          SELECT MAX(m2.id)
          FROM messages m2
          WHERE m2.account_owner_xid = ? AND m2.conversation_id = m1.conversation_id
        )
      GROUP BY m1.conversation_id
      ORDER BY m1.created_at DESC
      `,
      [accountOwnerXid, accountOwnerXid, accountOwnerXid, accountOwnerXid, accountOwnerXid],
    );

    const rows = results[0].rows;
    const list: Conversation[] = [];
    for (let i = 0; i < rows.length; i++) {
      const item = rows.item(i);
      list.push({
        conversation_id: item.conversation_id,
        other_user_name:
          item.other_user_custom_name ||
          item.other_user_name ||
          `User (${item.other_user_xid || 'Unknown'})`,
        other_user_xid: item.other_user_xid,
        last_message: item.last_message,
        last_message_time: item.last_message_time,
      });
    }
    return list;
  } catch (error) {
    console.error('Error fetching local conversations:', error);
    return [];
  }
};

// ─── Legacy alias (kept for any existing call sites) ────────────────────────
/** @deprecated Use saveConfirmedMessage or savePendingMessage instead */
export const saveMessageToLocal = saveConfirmedMessage;
