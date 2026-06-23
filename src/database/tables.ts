import { getDB } from './sqlCipherConfig';

export const createTables = async () => {
  const db = getDB();

  // ─────────────────────────────────────────────────────────────────
  // 1. Create base tables (only if they don't exist yet)
  // ─────────────────────────────────────────────────────────────────
  await db.transaction((tx: any) => {

    // Schema version tracker — tells us which migrations have run
    tx.executeSql(`
      CREATE TABLE IF NOT EXISTS meta (
        key   TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    // Friends list per account
    tx.executeSql(`
      CREATE TABLE IF NOT EXISTS friends (
        id                INTEGER PRIMARY KEY AUTOINCREMENT,
        account_owner_xid INTEGER NOT NULL,
        xid               INTEGER NOT NULL,
        username          TEXT    NOT NULL,
        email             TEXT,
        custom_name       TEXT
      );
    `);

    // CONFIRMED messages (real backend id, never NULL id here)
    // Composite PK allows Account A and Account B to store same message independently
    tx.executeSql(`
      CREATE TABLE IF NOT EXISTS messages (
        id                INTEGER NOT NULL,
        account_owner_xid INTEGER NOT NULL,
        conversation_id   TEXT    NOT NULL,
        sender_id         INTEGER NOT NULL,
        receiver_id       INTEGER NOT NULL,
        message_text      TEXT    NOT NULL,
        message_type      TEXT    DEFAULT 'text',
        local_id          TEXT,
        status            TEXT    DEFAULT 'sent',
        created_at        TEXT    NOT NULL,
        PRIMARY KEY (id, account_owner_xid)
      );
    `);

    // PENDING messages (offline queue — waiting to be sent to backend)
    // local_id is the primary key — no real id exists yet
    tx.executeSql(`
      CREATE TABLE IF NOT EXISTS pending_messages (
        local_id          TEXT    NOT NULL,
        account_owner_xid INTEGER NOT NULL,
        conversation_id   TEXT    NOT NULL,
        sender_id         INTEGER NOT NULL,
        receiver_id       INTEGER NOT NULL,
        message_text      TEXT    NOT NULL,
        message_type      TEXT    DEFAULT 'text',
        status            TEXT    DEFAULT 'sending',
        created_at        TEXT    NOT NULL,
        PRIMARY KEY (local_id, account_owner_xid)
      );
    `);
  });

  // ─────────────────────────────────────────────────────────────────
  // 2. Column migrations (safe to run every time — will fail silently if column already exists)
  // ─────────────────────────────────────────────────────────────────
  try {
    await db.transaction((tx: any) => {
      tx.executeSql('ALTER TABLE friends ADD COLUMN custom_name TEXT;');
    });
  } catch (_) {}

  try {
    await db.transaction((tx: any) => {
      tx.executeSql("ALTER TABLE messages ADD COLUMN message_type TEXT DEFAULT 'text';");
      tx.executeSql("ALTER TABLE pending_messages ADD COLUMN message_type TEXT DEFAULT 'text';");
    });
  } catch (_) {}

  // ─────────────────────────────────────────────────────────────────
  // 3. Schema Migration v2 — restructure old messages table
  //    - Old schema: id INTEGER (nullable) PRIMARY KEY — caused NULL duplicate rows
  //    - New schema: id INTEGER NOT NULL, PRIMARY KEY (id, account_owner_xid)
  //    - Move "sending" rows to pending_messages table
  //    Only runs ONCE (tracked by meta table)
  // ─────────────────────────────────────────────────────────────────
  try {
    const [metaResult] = await db.executeSql(
      "SELECT value FROM meta WHERE key = 'schema_version'"
    );

    const currentVersion = metaResult.rows.length > 0
      ? parseInt(metaResult.rows.item(0).value, 10)
      : 0;

    if (currentVersion < 2) {
      await db.transaction((tx: any) => {
        // Step A: Backup the old messages table
        tx.executeSql('ALTER TABLE messages RENAME TO messages_old_v1;');

        // Step B: Create the new correct messages table
        tx.executeSql(`
          CREATE TABLE messages (
            id                INTEGER NOT NULL,
            account_owner_xid INTEGER NOT NULL,
            conversation_id   TEXT    NOT NULL,
            sender_id         INTEGER NOT NULL,
            receiver_id       INTEGER NOT NULL,
            message_text      TEXT    NOT NULL,
            message_type      TEXT    DEFAULT 'text',
            local_id          TEXT,
            status            TEXT    DEFAULT 'sent',
            created_at        TEXT    NOT NULL,
            PRIMARY KEY (id, account_owner_xid)
          );
        `);

        // Step C: Copy only CONFIRMED messages (real positive id)
        tx.executeSql(`
          INSERT OR IGNORE INTO messages
            (id, account_owner_xid, conversation_id, sender_id, receiver_id, message_text, message_type, local_id, status, created_at)
          SELECT
            id, account_owner_xid, conversation_id, sender_id, receiver_id, message_text, 'text', local_id, status, created_at
          FROM messages_old_v1
          WHERE id IS NOT NULL AND id > 0;
        `);

        // Step D: Move "sending" messages to pending_messages (rescue offline queue)
        tx.executeSql(`
          INSERT OR IGNORE INTO pending_messages
            (local_id, account_owner_xid, conversation_id, sender_id, receiver_id, message_text, message_type, status, created_at)
          SELECT
            local_id, account_owner_xid, conversation_id, sender_id, receiver_id, message_text, 'text', status, created_at
          FROM messages_old_v1
          WHERE status = 'sending' AND local_id IS NOT NULL;
        `);

        // Step E: Drop the backup
        tx.executeSql('DROP TABLE messages_old_v1;');

        // Step F: Record that migration v2 is done
        tx.executeSql(
          "INSERT OR REPLACE INTO meta (key, value) VALUES ('schema_version', '2');"
        );
      });

      console.log('DB Migration v2: completed successfully.');
    } else {
      console.log('DB Migration v2: already applied, skipping.');
    }
  } catch (err) {
    console.log('DB Migration v2: skipped (fresh install or already up to date).', err);
    // On fresh install: messages table was just created with correct schema,
    // so just set schema_version to 2 immediately.
    try {
      await db.transaction((tx: any) => {
        tx.executeSql(
          "INSERT OR IGNORE INTO meta (key, value) VALUES ('schema_version', '2');"
        );
      });
    } catch (_) {}
  }

  console.log('Database setup complete.');
};
