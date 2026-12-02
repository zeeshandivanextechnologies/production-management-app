import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Button, HelperText, Surface, Text, TextInput, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

export default function OtpVerificationScreen({ navigation, route }) {
  const theme = useTheme();
  const { identifier = 'your account', email = '', flow = 'login' } = route.params || {};
  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(30);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (timer <= 0) return;
    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const handleVerify = async () => {
    setError('');
    if (otp.trim().length < 6) {
      setError('Please enter a valid 6-digit OTP.');
      return;
    }

    setLoading(true);
    try {
      if (email) {
        await userApi.verifyOtp(email, otp.trim());
      }
      if (flow === 'reset') {
        navigation.navigate('ResetPassword', { identifier });
      } else {
        navigation.reset({
          index: 0,
          routes: [{ name: 'MainTabs' }],
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = () => {
    if (timer > 0) return;
    setTimer(30);
    setError('');
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <MaterialCommunityIcons name="arrow-left" size={22} color={COLORS.text} />
          <Text style={[styles.backText, { color: theme.colors.onSurface }]}>Back</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <View style={styles.iconBadge}>
            <MaterialCommunityIcons name="shield-check" size={34} color={COLORS.primary} />
          </View>
          <Text variant="headlineSmall" style={[styles.title, { color: theme.colors.onSurface }]}>
            OTP Verification
          </Text>
          <Text variant="bodyMedium" style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>
            Enter the verification code sent to {identifier}
          </Text>
        </View>

        <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
          <TextInput
            label="Enter OTP"
            value={otp}
            onChangeText={setOtp}
            mode="outlined"
            keyboardType="number-pad"
            maxLength={6}
            style={[styles.input, { backgroundColor: theme.colors.surface }]}
          />

          {error ? (
            <HelperText type="error" visible>
              {error}
            </HelperText>
          ) : null}

          <Button
            mode="contained"
            onPress={handleVerify}
            loading={loading}
            disabled={loading}
            contentStyle={styles.buttonContent}
            style={styles.button}
          >
            Verify OTP
          </Button>

          <View style={styles.resendRow}>
            <Text style={[styles.resendLabel, { color: theme.colors.onSurfaceVariant }]}>Didn't receive the code? </Text>
            <TouchableOpacity onPress={handleResend} disabled={timer > 0}>
              <Text
                style={[
                  styles.resendText,
                  timer > 0 && styles.resendDisabled,
                ]}
              >
                {timer > 0 ? `Resend in ${timer}s` : 'Resend OTP'}
              </Text>
            </TouchableOpacity>
          </View>
        </Surface>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 20,
  },
  backText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconBadge: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    color: COLORS.textSecondary,
    marginTop: 6,
    textAlign: 'center',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
  },
  input: {
    marginBottom: 12,
    backgroundColor: COLORS.surface,
  },
  button: {
    borderRadius: 10,
    marginTop: 6,
  },
  buttonContent: {
    height: 48,
  },
  resendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 18,
  },
  resendLabel: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  resendText: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 13,
  },
  resendDisabled: {
    color: COLORS.textSecondary,
  },
});
