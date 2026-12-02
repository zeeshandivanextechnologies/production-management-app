import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, ActivityIndicator } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants/appTheme';
import { getToken } from '../../services/api';

export default function SplashScreen({ navigation }) {
  useEffect(() => {
    const timer = setTimeout(async () => {
      const token = await getToken();
      navigation.replace(token ? 'MainTabs' : 'Login');
    }, 1500);

    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <LinearGradient
      colors={[COLORS.primary, '#1E40AF', COLORS.primaryLight]}
      style={styles.container}
    >
      <View style={styles.logoContainer}>
        <View style={styles.iconCircle}>
          <MaterialCommunityIcons name="factory" size={52} color={COLORS.primary} />
        </View>
        <Text variant="headlineMedium" style={styles.title}>
          Production Management
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Daily Entry & Tracking System
        </Text>
      </View>

      <View style={styles.footer}>
        <ActivityIndicator animating color="#FFFFFF" size="small" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 64,
    paddingHorizontal: 24,
  },
  logoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    elevation: 6,
  },
  title: {
    color: '#FFFFFF',
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    color: '#DBEAFE',
    marginTop: 6,
    textAlign: 'center',
  },
  footer: {
    alignItems: 'center',
    gap: 8,
  },
  loadingText: {
    color: '#E0E7FF',
    fontSize: 13,
  },
});
