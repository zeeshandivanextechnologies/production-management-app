import { configureFonts, MD3DarkTheme, MD3LightTheme } from 'react-native-paper';

export const COLORS = {
  primary: '#1E3A8A',
  primaryLight: '#3B82F6',
  secondary: '#0F766E',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  text: '#0F172A',
  textSecondary: '#64748B',
  border: '#E2E8F0',
  error: '#DC2626',
  success: '#16A34A',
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

export const APP_DARK_THEME = {
  ...MD3DarkTheme,
  fonts: configureFonts({ config: fontConfig }),
  colors: {
    ...MD3DarkTheme.colors,
    primary: COLORS.primaryLight,
    secondary: COLORS.secondary,
    background: '#0F172A',
    surface: '#1E293B',
    surfaceVariant: '#334155',
    onBackground: '#F8FAFC',
    onSurface: '#F8FAFC',
    onSurfaceVariant: '#94A3B8',
    outline: '#334155',
    error: '#F87171',
  },
};
