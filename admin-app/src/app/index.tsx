import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider } from 'react-native-paper';
import { NavigationContainer, NavigationIndependentTree } from '@react-navigation/native';
import {
  useFonts,
  Poppins_400Regular,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';
import { APP_THEME } from '../constants/appTheme';
import AdminAuthNavigator from '../navigation/AdminAuthNavigator';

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
        <PaperProvider theme={APP_THEME}>
          <NavigationIndependentTree>
            <NavigationContainer>
              <AdminAuthNavigator />
            </NavigationContainer>
          </NavigationIndependentTree>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
