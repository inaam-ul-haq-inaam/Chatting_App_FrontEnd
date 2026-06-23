export const STORAGE_KEYS = {
  TOKEN: 'token',
  XID: 'xid',
  ACCOUNTS_LIST: 'accountsList',
  CUSTOM_STICKERS_PREFIX: '@custom_stickers_',
};

/**
 * Helper to get the custom stickers key for a specific user.
 */
export const getCustomStickersKey = (userXid: string) => {
  return `${STORAGE_KEYS.CUSTOM_STICKERS_PREFIX}${userXid}`;
};
