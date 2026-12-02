import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider } from 'react-native-paper';
import { DarkTheme as NavDarkTheme, DefaultTheme as NavDefaultTheme, NavigationContainer, NavigationIndependentTree } from '@react-navigation/native';
import {
  useFonts,
  Poppins_400Regular,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';
import { APP_DARK_THEME, APP_THEME } from '../constants/appTheme';
import { AppThemeProvider, useAppTheme } from '../context/ThemeContext';
import AuthNavigator from '../navigation/AuthNavigator';

function AppRoot() {
  const { isDark } = useAppTheme();
  return (
    <PaperProvider theme={isDark ? APP_DARK_THEME : APP_THEME}>
      <NavigationIndependentTree>
        <NavigationContainer theme={isDark ? NavDarkTheme : NavDefaultTheme}>
          <AuthNavigator />
        </NavigationContainer>
      </NavigationIndependentTree>
    </PaperProvider>
  );
}

export default function Index() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppThemeProvider>
          <AppRoot />
        </AppThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
