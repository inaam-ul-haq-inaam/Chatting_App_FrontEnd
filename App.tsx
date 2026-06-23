//app.tsx
import 'react-native-gesture-handler';
import React, { useState, useEffect } from 'react';
import { ActivityIndicator, View, StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';

import RootNavigator from './src/navigation/RootNavigator';
import { authService } from './src/services/authService';
import { initializeSocket, disconnectSocket } from './src/services/socket';
import { initDatabase } from './src/database/sqlCipherConfig';
import { createTables } from './src/database/tables';
import Toast from 'react-native-toast-message';
import { COLORS } from './src/constants/colors';
import { toastConfig } from './src/constants/toastConfig';

import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function App() {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [userToken, setUserToken] = useState<string | null>(null);

  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        await initDatabase();
        await createTables();

        const token = await authService.getToken();
        if (token) {
          setUserToken(token);
          initializeSocket(token);
        }
      } catch (e) {
        console.error('Database or Auth Initialization Error:', e);
      } finally {
        setIsLoading(false);
      }
    };
    checkLoginStatus();
  }, []);

  const handleLoginSuccess = (token: string) => {
    setUserToken(token);
    initializeSocket(token);
  };

  const handleLogoutSuccess = () => {
    setUserToken(null);
    disconnectSocket();
  };

  const handleSwitchAccountSuccess = (newToken: string) => {
    disconnectSocket();
    setUserToken(newToken);
    initializeSocket(newToken);
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
        <StatusBar backgroundColor={COLORS.surface} barStyle="light-content" />
        <NavigationContainer>
          <RootNavigator
            userToken={userToken}
            onLoginSuccess={handleLoginSuccess}
            onLogoutSuccess={handleLogoutSuccess}
            onSwitchAccountSuccess={handleSwitchAccountSuccess}
          />
          <Toast config={toastConfig} />
        </NavigationContainer>
    </GestureHandlerRootView>
  );
}
