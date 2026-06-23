import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

import Login from '../pages/Login';
import Signup from '../pages/Signup';
import TabNavigator from './TabNavigator';
import FriendProfile from '../pages/FriendProfile';
import EditProfileScreen from '../pages/EditProfile';
import AddFriendScreen from '../pages/AddFriend';
import { ROUTES, RootStackParamList } from './navkeys';

const Stack = createStackNavigator<RootStackParamList>();

type RootNavigatorProps = {
  userToken: string | null;
  onLoginSuccess: (token: string) => void;
  onLogoutSuccess: () => void;
  onSwitchAccountSuccess: (newToken: string) => void;
};

export default function RootNavigator({
  userToken,
  onLoginSuccess,
  onLogoutSuccess,
  onSwitchAccountSuccess,
}: RootNavigatorProps) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {userToken ? (
        <>
          <Stack.Screen name={ROUTES.DASHBOARD}>
            {props => (
              <TabNavigator
                key={userToken}
                {...props}
                onLogout={onLogoutSuccess}
                onSwitch={onSwitchAccountSuccess}
              />
            )}
          </Stack.Screen>
          <Stack.Screen name={ROUTES.FRIEND_PROFILE} component={FriendProfile} />
          <Stack.Screen name={ROUTES.EDIT_PROFILE} component={EditProfileScreen} />
          <Stack.Screen name={ROUTES.ADD_FRIEND} component={AddFriendScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name={ROUTES.LOGIN}>
            {props => <Login {...props} onLoginSuccess={onLoginSuccess} />}
          </Stack.Screen>
          <Stack.Screen name={ROUTES.SIGNUP} component={Signup} />
        </>
      )}
    </Stack.Navigator>
  );
}
