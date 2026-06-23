import React from 'react';
import { BaseToast, ErrorToast, InfoToast } from 'react-native-toast-message';
import { COLORS } from './colors';

export const toastConfig = {
  success: (props: any) => (
    <BaseToast
      {...props}
      style={{ borderLeftColor: COLORS.accent, backgroundColor: COLORS.surface, marginTop: 20 }}
      contentContainerStyle={{ paddingHorizontal: 15 }}
      text1Style={{
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.textPrimary,
      }}
      text2Style={{
        fontSize: 14,
        color: COLORS.textSecondary,
      }}
    />
  ),
  error: (props: any) => (
    <ErrorToast
      {...props}
      style={{ borderLeftColor: '#F87171', backgroundColor: COLORS.surface, marginTop: 20 }}
      contentContainerStyle={{ paddingHorizontal: 15 }}
      text1Style={{
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.textPrimary,
      }}
      text2Style={{
        fontSize: 14,
        color: COLORS.textSecondary,
      }}
    />
  ),
  info: (props: any) => (
    <InfoToast
      {...props}
      style={{ borderLeftColor: COLORS.senderBubble, backgroundColor: COLORS.surface, marginTop: 20 }}
      contentContainerStyle={{ paddingHorizontal: 15 }}
      text1Style={{
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.textPrimary,
      }}
      text2Style={{
        fontSize: 14,
        color: COLORS.textSecondary,
      }}
    />
  ),
};
