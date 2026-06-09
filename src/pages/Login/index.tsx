// pages/Login/index.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { styles } from './styles';
import { authService } from '../../services/authService';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../App';

type LoginScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'Login'
>;

interface Props {
  navigation: LoginScreenNavigationProp;
  onLoginSuccess: (token: string) => void;
}

export default function Login({ navigation, onLoginSuccess }: Props) {
  const [xid, setXid] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const handleLogin = async (): Promise<void> => {
    if (!xid || !password) {
      Alert.alert('Error', 'Enter xid and password');
      return;
    }

    try {
      setLoading(true);
      const data = await authService.login(xid, password);
      await authService.saveToken(data.token);
      onLoginSuccess(data.token);
    } catch (error: any) {
      Alert.alert(
        'Login Failed',
        error.message || 'Something went wrong',
        [
          {
            text: 'OK',
            onPress: () => setLoading(false),
          },
        ],
        { cancelable: false },
      );
    }
  };
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login Account</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter your Login ID (xid)"
        keyboardType="numeric"
        value={xid}
        onChangeText={setXid}
        editable={!loading}
      />

      <TextInput
        style={styles.input}
        placeholder="Enter Password"
        secureTextEntry={true}
        value={password}
        onChangeText={setPassword}
        editable={!loading}
      />

      {loading ? (
        <ActivityIndicator size="large" color="#007AFF" />
      ) : (
        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Login</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        onPress={() => navigation.navigate('Signup')}
        style={{ marginTop: 20 }}
        disabled={loading}
      >
        <Text style={{ color: '#007AFF', textAlign: 'center' }}>
          Don't have an account? Sign Up
        </Text>
      </TouchableOpacity>
    </View>
  );
}
