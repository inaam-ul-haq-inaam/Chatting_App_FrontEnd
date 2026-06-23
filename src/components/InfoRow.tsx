import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { COLORS } from '../constants/colors';

interface InfoRowProps {
  label: string;
  value: string | number;
  style?: ViewStyle;
  labelStyle?: TextStyle;
  valueStyle?: TextStyle;
}

export default function InfoRow({
  label,
  value,
  style,
  labelStyle,
  valueStyle,
}: InfoRowProps) {
  return (
    <View style={[styles.row, style]}>
      <Text style={[styles.label, labelStyle]}>{label}</Text>
      <Text style={[styles.value, valueStyle]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    width: '100%',
  },
  label: {
    fontSize: 16,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  value: {
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
});
