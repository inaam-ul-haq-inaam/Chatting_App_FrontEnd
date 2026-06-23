// pages/Signup/index.tsx
import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Toast from 'react-native-toast-message';
import { styles } from '../Login/styles';
import { StackNavigationProp } from '@react-navigation/stack';
import { authService } from '../../services/authService';
import { COLORS } from '../../constants/colors';
import { ROUTES, RootStackParamList } from '../../navigation/navkeys';
import Input from '../../components/Input';
import Button from '../../components/buttons/Button';

type SignupScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'Signup'
>;

interface Props {
  navigation: SignupScreenNavigationProp;
}

export default function Signup({ navigation }: Props) {
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const handleSignup = async (): Promise<void> => {
    if (!username.trim() || !password.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Please fill all fields',
      });
      return;
    }

    try {
      setLoading(true);

      const data = await authService.signup(username, password);

      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: `Account created successfully! Your Login ID (xid) is: ${data.user.xid}`,
      });

      navigation.navigate('Login');
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Signup Failed',
        text2: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Account</Text>

      <Input
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
        editable={!loading}
      />

      <Input
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        editable={!loading}
      />

      <Button title="Sign Up" onPress={handleSignup} loading={loading} />

      <TouchableOpacity
        onPress={() => navigation.navigate(ROUTES.LOGIN)}
        style={{ marginTop: 20 }}
        disabled={loading}
      >
        <Text style={{ color: COLORS.accent, textAlign: 'center' }}>
          Already have an account? Login
        </Text>
      </TouchableOpacity>
    </View>
  );
}
