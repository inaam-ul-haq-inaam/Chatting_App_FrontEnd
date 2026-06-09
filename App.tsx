// // App.tsx
// import React from 'react';
// import { SafeAreaView, StatusBar, Text, View } from 'react-native';
// // import ChainScreen from './src/screens/chainScreen/views'; // Aapka component

// const App = () => {
//   return (
//     <View style={{ backgroundColor: 'red', flex: 1 }}>
//       <Text>Hello</Text>
//     </View>
//   );
// };

// export default App;

// App.tsx
import 'react-native-gesture-handler';
import React, { useState, useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import Login from './src/pages/Login';
import Signup from './src/pages/Signup';
import Profile from './src/pages/Profile';
import { authService } from './src/services/authService';

export type RootStackParamList = {
  Login: undefined;
  Signup: undefined;
  Profile: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [userToken, setUserToken] = useState<string | null>(null);

  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const token = await authService.getToken();
        if (token) setUserToken(token);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    checkLoginStatus();
  }, []);

  const handleLoginSuccess = (token: string) => {
    setUserToken(token);
  };

  const handleLogoutSuccess = () => {
    setUserToken(null);
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {userToken ? (
          <Stack.Screen name="Profile">
            {props => <Profile {...props} onLogout={handleLogoutSuccess} />}
          </Stack.Screen>
        ) : (
          <>
            <Stack.Screen name="Login">
              {props => (
                <Login {...props} onLoginSuccess={handleLoginSuccess} />
              )}
            </Stack.Screen>
            <Stack.Screen name="Signup" component={Signup} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
