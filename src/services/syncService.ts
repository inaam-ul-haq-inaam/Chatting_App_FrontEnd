import {
  getPendingMessages,
  confirmPendingMessage,
} from '../database/chatQueries';
import { conversationService } from './conversationService';

class SyncService {
  private isSyncing = false;

  async syncOfflineMessages(accountOwnerXid: number) {
    if (this.isSyncing) return;
    this.isSyncing = true;

    try {
      const pending = await getPendingMessages(accountOwnerXid);

      if (pending.length === 0) {
        return;
      }

      console.log(
        `SyncService: found ${pending.length} pending message(s) to retry.`,
      );

      for (const msg of pending) {
        try {
          const response = await conversationService.sendMessage(
            msg.conversation_id,
            msg.receiver_id,
            msg.message_text,
            msg.local_id,
          );

          if (response.success && response.data) {
            await confirmPendingMessage(
              accountOwnerXid,
              msg.local_id,
              response.data,
            );
            console.log(`SyncService: synced message ${msg.local_id}`);
          }
        } catch (err: any) {
          // Still offline — leave it in pending queue, will retry next time
          console.log(
            `SyncService: still offline, will retry ${msg.local_id} later.`,
          );
        }
      }
    } catch (err) {
      console.error('SyncService error:', err);
    } finally {
      this.isSyncing = false;
    }
  }
}

export const syncService = new SyncService();
