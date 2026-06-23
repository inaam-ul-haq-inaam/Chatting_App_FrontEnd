export const ROUTES = {
  // Auth
  LOGIN: 'Login' as const,
  SIGNUP: 'Signup' as const,

  // Root Stack
  DASHBOARD: 'Dashboard' as const,
  FRIEND_PROFILE: 'FriendProfile' as const,
  EDIT_PROFILE: 'EditProfile' as const,
  ADD_FRIEND: 'AddFriend' as const,

  // Tab Navigator
  TAB_CHAT: 'TabChat' as const,
  TAB_FRIENDS: 'TabFriends' as const,
  TAB_SETTINGS: 'TabSettings' as const,

  // Chat Stack
  CHAT_LIST: 'ChatList' as const,
  CHAT_DETAIL: 'ChatDetail' as const,
};

export type RootStackParamList = {
  [ROUTES.LOGIN]: undefined;
  [ROUTES.SIGNUP]: undefined;
  [ROUTES.DASHBOARD]: { screen?: string; params?: any } | undefined;
  [ROUTES.FRIEND_PROFILE]: { friendName: string; friendXid: number };
  [ROUTES.EDIT_PROFILE]: {
    user: any;
    onUpdateName: (name: string) => void;
    onLogout: () => void;
  };
  [ROUTES.ADD_FRIEND]: undefined;
};

export type TabParamList = {
  [ROUTES.TAB_CHAT]: undefined;
  [ROUTES.TAB_FRIENDS]: undefined;
  [ROUTES.TAB_SETTINGS]: undefined;
};

export type ChatStackParamList = {
  [ROUTES.CHAT_LIST]: undefined;
  [ROUTES.CHAT_DETAIL]: {
    conversationId: string;
    friendName: string;
    friendXid: number;
  };
  [ROUTES.FRIEND_PROFILE]: {
    friendName: string;
    friendXid: number;
  };
};
