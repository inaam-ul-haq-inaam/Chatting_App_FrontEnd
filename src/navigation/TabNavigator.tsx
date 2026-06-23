import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';

import ChatNavigator from './ChatNavigator';
import FriendsScreen from '../pages/friends/index';
import ProfileScreen from '../pages/Profile/index';
import { COLORS } from '../constants/colors';
import { ROUTES, TabParamList } from './navkeys';

const Tab = createBottomTabNavigator<TabParamList>();

const TabNavigator = ({ onLogout, onSwitch }: { onLogout: () => void, onSwitch: (token: string) => void }) => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: {
          backgroundColor: COLORS.surface,
          borderBottomColor: COLORS.border,
          borderBottomWidth: 1,
        },
        headerTintColor: COLORS.textPrimary,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        headerTitleAlign: 'center',
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
          borderTopColor: COLORS.border,
        },
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarHideOnKeyboard: true,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = '';

          if (route.name === ROUTES.TAB_CHAT) {
            iconName = focused ? 'chatbubble-ellipses' : 'chatbubble-ellipses-outline';
          } else if (route.name === ROUTES.TAB_FRIENDS) {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === ROUTES.TAB_SETTINGS) {
            iconName = focused ? 'settings' : 'settings-outline';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name={ROUTES.TAB_CHAT} options={{ headerShown: false, title: 'Chat' }}>
        {props => <ChatNavigator {...props} onSwitch={onSwitch} onLogout={onLogout} />}
      </Tab.Screen>
      <Tab.Screen name={ROUTES.TAB_FRIENDS} component={FriendsScreen} options={{ title: 'Friends' }} />
      <Tab.Screen name={ROUTES.TAB_SETTINGS} options={{ title: 'Settings' }}>
        {props => <ProfileScreen {...props} onLogout={onLogout} onSwitch={onSwitch} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

export default TabNavigator;
