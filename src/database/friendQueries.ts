import { getDB } from './sqlCipherConfig';

/**
 * Fetch the display name of a friend (custom_name if available, otherwise username)
 */
export const getFriendName = async (userXid: string, friendXid: string): Promise<string | null> => {
  try {
    const db = getDB();
    const results = await db.executeSql(
      'SELECT custom_name, username FROM friends WHERE account_owner_xid = ? AND xid = ?',
      [userXid, friendXid],
    );
    const rows = results[0].rows;
    if (rows.length > 0) {
      const friendRow = rows.item(0);
      return friendRow.custom_name || friendRow.username;
    }
    return null;
  } catch (error) {
    console.error('Error fetching friend name:', error);
    return null;
  }
};

/**
 * Fetch all local friends for a user
 */
export const getLocalFriends = async (userXid: string) => {
  try {
    const db = getDB();
    const results = await db.executeSql(
      'SELECT xid, username, email, custom_name FROM friends WHERE account_owner_xid = ?',
      [userXid],
    );
    const rows = results[0].rows;
    const friends = [];
    for (let i = 0; i < rows.length; i++) {
      friends.push(rows.item(i));
    }
    return friends;
  } catch (error) {
    console.error('Error fetching local friends:', error);
    return [];
  }
};

/**
 * Fetch all custom names for an account owner to map them.
 */
export const getCustomNamesMap = async (userXid: number): Promise<{ [xid: number]: string }> => {
  try {
    const db = getDB();
    const localFriendsResults = await db.executeSql(
      'SELECT xid, custom_name FROM friends WHERE account_owner_xid = ? AND custom_name IS NOT NULL',
      [userXid],
    );
    const localFriendsRows = localFriendsResults[0].rows;
    const customNamesMap: { [xid: number]: string } = {};
    for (let i = 0; i < localFriendsRows.length; i++) {
      const row = localFriendsRows.item(i);
      customNamesMap[row.xid] = row.custom_name;
    }
    return customNamesMap;
  } catch (error) {
    console.error('Error fetching custom names map:', error);
    return {};
  }
};