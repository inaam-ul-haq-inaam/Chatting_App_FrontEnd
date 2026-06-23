import SQLite from 'react-native-sqlite-storage';

SQLite.enablePromise(true);

let db: any = null;

export const initDatabase = async () => {
  if (db) return db;

  try {
    db = await SQLite.openDatabase({
      name: 'xpal_secure_chat.db',
      location: 'default',
      key: 'Inam_Secure_Key',
    });

    return db;
  } catch (error) {
    console.error('Failed to initialize encrypted database:', error);
    throw error;
  }
};

export const getDB = () => {
  if (!db) {
    throw new Error(
      'Database not initialized. Please call initDatabase() first.',
    );
  }
  return db;
};
