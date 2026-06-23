import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Toast from 'react-native-toast-message';
import { styles } from './styles';
import { authService } from '../../services/authService';
import { COLORS } from '../../constants/colors';
import { StackNavigationProp } from '@react-navigation/stack';
import { ROUTES, RootStackParamList } from '../../navigation/navkeys';
import Input from '../../components/Input';
import Button from '../../components/buttons/Button';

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
    if (!xid.trim() || !password.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Enter xid and password',
      });
      return;
    }

    try {
      setLoading(true);
      const data = await authService.login(xid, password);

      await authService.saveToken(data.token);
      await authService.saveUserXid(data.user.xid);
      await authService.saveAccountToList(data.user, data.token);

      onLoginSuccess(data.token);
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Login Failed',
        text2: error.message || 'Something went wrong',
      });
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login Account</Text>

      <Input
        placeholder="Enter your Login ID (xid)"
        keyboardType="numeric"
        value={xid}
        onChangeText={setXid}
        editable={!loading}
      />

      <Input
        placeholder="Enter Password"
        secureTextEntry={true}
        value={password}
        onChangeText={setPassword}
        editable={!loading}
      />

      <Button title="Login" onPress={handleLogin} loading={loading} />

      <TouchableOpacity
        onPress={() => navigation.navigate(ROUTES.SIGNUP)}
        style={{ marginTop: 20 }}
        disabled={loading}
      >
        <Text style={{ color: COLORS.accent, textAlign: 'center' }}>
          Don't have an account? Sign Up
        </Text>
      </TouchableOpacity>
    </View>
  );
}
