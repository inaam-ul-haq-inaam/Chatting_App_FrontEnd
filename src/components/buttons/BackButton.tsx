import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../../constants/colors';

interface BackButtonProps {
  text?: string;
  onPress?: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
  iconColor?: string;
  iconSize?: number;
}

export default function BackButton({
  text,
  onPress,
  style,
  textStyle,
  iconColor = COLORS.accent,
  iconSize = 24,
}: BackButtonProps) {
  const navigation = useNavigation();

  const handlePress = onPress || (() => navigation.goBack());

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={[styles.button, style]}
      activeOpacity={0.7}
    >
      <Icon name="arrow-back" size={iconSize} color={iconColor} />
      {text && <Text style={[styles.text, textStyle]}>{text}</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  text: {
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '600',
    marginLeft: 6,
  },
});
