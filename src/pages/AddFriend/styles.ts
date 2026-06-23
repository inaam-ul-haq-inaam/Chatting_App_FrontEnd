import { StyleSheet } from 'react-native';
import { COLORS } from '../../constants/colors';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    padding: 5,
    minWidth: 50,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  saveButton: {
    minWidth: 50,
    alignItems: 'flex-end',
    padding: 5,
  },
  saveText: {
    color: COLORS.accent,
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    padding: 24,
    flex: 1,
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '500',
    marginTop: 40,
    marginBottom: 16,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    height: 40,
    width: '100%',
  },
  otpDigit: {
    width: 25,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.textSecondary,
    marginHorizontal: 4,
    textAlign: 'center',
    fontSize: 20,
    color: COLORS.textPrimary,
    paddingBottom: 4,
    height: 30,
  },
  otpActiveDigit: {
    borderBottomColor: COLORS.accent,
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: '100%',
    height: '100%',
  },
  nameInput: {
    width: '80%',
    borderBottomWidth: 2,
    borderBottomColor: COLORS.textSecondary,
    textAlign: 'center',
    fontSize: 18,
    color: COLORS.textPrimary,
    paddingBottom: 8,
  }
});
