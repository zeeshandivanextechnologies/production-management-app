import React, { useEffect, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, HelperText, Surface, Text, TextInput } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from '../../constants/appTheme';
import { adminApi } from '../../services/api';

export default function AdminOtpScreen({ navigation, route }) {
  const email = route.params?.email || '';
  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(30);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (timer <= 0) return;
    const t = setInterval(() => setTimer((p) => p - 1), 1000);
    return () => clearInterval(t);
  }, [timer]);

  const handleVerify = async () => {
    setError('');
    if (otp.trim().length < 6) {
      setError('Please enter 6-digit OTP');
      return;
    }
    setLoading(true);
    try {
      await adminApi.verifyOtp(email, otp.trim());
      await AsyncStorage.setItem('admin_otp_logged_in', 'true');
      const savedMpin = await AsyncStorage.getItem('admin_mpin');
      navigation.replace(savedMpin ? 'FactorySelect' : 'SetMpin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setTimer(30);
    if (email) {
      await adminApi.sendOtp(email).catch(() => {});
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.badge}>
          <MaterialCommunityIcons name="shield-check" size={36} color={COLORS.primary} />
        </View>
        <Text variant="headlineSmall" style={styles.title}>
          Admin OTP Verification
        </Text>
        <Text style={styles.subtitle}>
          Enter 6-digit OTP sent to {email || 'your email'}
        </Text>
      </View>

      <Surface style={styles.card} elevation={2}>
        <TextInput
          label="6-Digit OTP"
          value={otp}
          onChangeText={setOtp}
          mode="outlined"
          keyboardType="number-pad"
          maxLength={6}
          style={styles.input}
        />

        {error ? <HelperText type="error" visible>{error}</HelperText> : null}

        <Button
          mode="contained"
          loading={loading}
          disabled={loading}
          contentStyle={styles.btnContent}
          style={styles.btn}
          onPress={handleVerify}
        >
          Verify & Continue
        </Button>

        <TouchableOpacity
          disabled={timer > 0}
          onPress={handleResend}
          style={styles.resendWrap}
        >
          <Text style={styles.resendText}>
            {timer > 0 ? `Resend OTP in ${timer}s` : 'Resend OTP'}
          </Text>
        </TouchableOpacity>
      </Surface>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', padding: 20 },
  header: { alignItems: 'center', marginBottom: 24 },
  badge: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: { fontWeight: '700', color: COLORS.text },
  subtitle: { color: COLORS.textSecondary, textAlign: 'center', marginTop: 4 },
  card: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 20 },
  input: { marginBottom: 12, backgroundColor: COLORS.surface },
  btn: { borderRadius: 10, marginTop: 4 },
  btnContent: { height: 48 },
  resendWrap: { alignItems: 'center', marginTop: 16 },
  resendText: { color: COLORS.primary, fontWeight: '600' },
});
