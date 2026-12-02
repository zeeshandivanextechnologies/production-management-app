import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext({ isDark: false, toggleDarkMode: () => {} });

export function AppThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('app_dark_mode').then((v) => {
      if (v === 'true') setIsDark(true);
    });
  }, []);

  const toggleDarkMode = async () => {
    const next = !isDark;
    setIsDark(next);
    await AsyncStorage.setItem('app_dark_mode', String(next));
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggleDarkMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  return useContext(ThemeContext);
}
