import { configureFonts, MD3LightTheme } from 'react-native-paper';

export const COLORS = {
  primary: '#0F172A',
  primaryLight: '#1E40AF',
  secondary: '#0F766E',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  text: '#0F172A',
  textSecondary: '#64748B',
  border: '#E2E8F0',
  error: '#DC2626',
  success: '#16A34A',
  warning: '#D97706',
};

const fontConfig = {
  fontFamily: 'Poppins_400Regular',
};

export const APP_THEME = {
  ...MD3LightTheme,
  fonts: configureFonts({ config: fontConfig }),
  colors: {
    ...MD3LightTheme.colors,
    primary: COLORS.primary,
    secondary: COLORS.secondary,
    background: COLORS.background,
    surface: COLORS.surface,
    error: COLORS.error,
  },
};
