import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import ChatList from '../pages/chat/ChatList';
import ChatDetail from '../pages/chat/ChatDetail';
import FriendProfile from '../pages/FriendProfile';
import { ROUTES, ChatStackParamList } from './navkeys';

const Stack = createStackNavigator<ChatStackParamList>();

export default function ChatNavigator({ onSwitch, onLogout }: any) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name={ROUTES.CHAT_LIST}>
        {props => <ChatList {...props} onSwitch={onSwitch} onLogout={onLogout} />}
      </Stack.Screen>
      <Stack.Screen name={ROUTES.CHAT_DETAIL} component={ChatDetail} />
      <Stack.Screen name={ROUTES.FRIEND_PROFILE} component={FriendProfile} />
    </Stack.Navigator>
  );
}
