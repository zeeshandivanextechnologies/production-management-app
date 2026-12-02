import { MD3LightTheme } from 'react-native-paper';

export const COLORS = {
  primary: '#1E3A8A',       // Deep Indigo Blue
  primaryLight: '#3B82F6',  // Bright Blue
  secondary: '#0F766E',     // Teal accent
  background: '#F8FAFC',    // Soft light slate
  surface: '#FFFFFF',
  text: '#0F172A',
  textSecondary: '#64748B',
  border: '#E2E8F0',
  error: '#DC2626',
  success: '#16A34A',
};

export const APP_THEME = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: COLORS.primary,
    secondary: COLORS.secondary,
    background: COLORS.background,
    surface: COLORS.surface,
    error: COLORS.error,
  },
};
