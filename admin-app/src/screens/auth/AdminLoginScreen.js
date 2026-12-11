import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Checkbox, HelperText, Surface, Text, TextInput } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MpinBoxes from '../../components/MpinBoxes';
import { COLORS } from '../../constants/appTheme';
import { adminApi, getToken, saveToken } from '../../services/api';

export default function AdminLoginScreen({ navigation }) {
  const [mobile, setMobile] = useState('9876543210');
  const [password, setPassword] = useState('admin123');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [mpin, setMpin] = useState('');
  const [hasLoggedInOnce, setHasLoggedInOnce] = useState(false);

  useEffect(() => {
    const checkLoginHistory = async () => {
      const otpLoggedIn = await AsyncStorage.getItem('admin_otp_logged_in');
      setHasLoggedInOnce(otpLoggedIn === 'true');
    };
    checkLoginHistory();
    const unsubscribe = navigation.addListener('focus', checkLoginHistory);
    return unsubscribe;
  }, [navigation]);

  const handleMpinLogin = async () => {
    setError('');
    if (mpin.length !== 4) {
      setError('Enter 4-digit MPIN');
      return;
    }
    const savedMpin = await AsyncStorage.getItem('admin_mpin');
    const bioToken = await AsyncStorage.getItem('admin_biometric_token');
    const activeToken = await getToken();
    const finalToken = bioToken || activeToken;
    if (!savedMpin || !finalToken) {
      setError('Set MPIN in Admin Profile first');
      return;
    }
    if (mpin !== savedMpin) {
      setError('Invalid MPIN');
      return;
    }
    await saveToken(finalToken);
    navigation.replace('FactorySelect');
  };

  const handleForgotMpin = async () => {
    await AsyncStorage.removeItem('admin_mpin');
    await AsyncStorage.removeItem('admin_otp_logged_in');
    setHasLoggedInOnce(false);
    setMpin('');
    setError('MPIN reset. Please Login to set a new MPIN.');
  };
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const data = await adminApi.login(mobile.trim(), password);
      if (data.user?.role !== 'admin') {
        setError('Only Admin accounts can login here.');
        return;
      }
      await saveToken(data.token);
      const bioOn = await AsyncStorage.getItem('admin_biometric_enabled');
      if (bioOn === 'true') {
        await AsyncStorage.setItem('admin_biometric_token', data.token);
      }
      await AsyncStorage.setItem('admin_otp_logged_in', 'true');
      const savedMpin = await AsyncStorage.getItem('admin_mpin');
      navigation.replace(savedMpin ? 'FactorySelect' : 'SetMpin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricLogin = async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!hasHardware || !isEnrolled) {
        setError('Biometric / Fingerprint not set up on this device');
        return;
      }
      const res = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Admin Biometric Login',
        fallbackLabel: 'Use Device PIN',
      });
      if (res.success) {
        const enabled = await AsyncStorage.getItem('admin_biometric_enabled');
        const bioToken = await AsyncStorage.getItem('admin_biometric_token');
        const activeToken = await getToken();
        const finalToken = (enabled === 'true' && bioToken) ? bioToken : activeToken;
        if (!finalToken) {
          setError('Enable Biometric Login in Admin Profile first');
          return;
        }
        await saveToken(finalToken);
        navigation.replace('FactorySelect');
      }
    } catch (e) {
      setError(e?.message || 'Biometric authentication failed');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={styles.badge}>
            <MaterialCommunityIcons name="shield-crown-outline" size={38} color={COLORS.primary} />
          </View>
          <Text variant="headlineSmall" style={styles.title}>
            Admin  Portal
          </Text>
          <Text style={styles.subtitle}>Sign in to manage factory & approvals</Text>
        </View>

        <Surface style={styles.card} elevation={2}>
          {!hasLoggedInOnce ? (
            <>
              <TextInput
                label="Mobile / Admin ID"
                value={mobile}
                onChangeText={setMobile}
                mode="outlined"
                keyboardType="phone-pad"
                left={<TextInput.Icon icon="phone-outline" />}
                style={styles.input}
              />
              <TextInput
                label="Password"
                value={password}
                onChangeText={setPassword}
                mode="outlined"
                secureTextEntry={!showPass}
                left={<TextInput.Icon icon="lock-outline" />}
                right={
                  <TextInput.Icon
                    icon={showPass ? 'eye-off' : 'eye'}
                    onPress={() => setShowPass((p) => !p)}
                  />
                }
                style={styles.input}
              />

              <View style={styles.rememberRow}>
                <Checkbox
                  status={remember ? 'checked' : 'unchecked'}
                  onPress={() => setRemember((r) => !r)}
                  color={COLORS.primary}
                />
                <Text style={styles.rememberText}>Remember this device</Text>
              </View>

              {error ? <HelperText type="error" visible>{error}</HelperText> : null}

              <Button
                mode="contained"
                loading={loading}
                disabled={loading}
                contentStyle={styles.btnContent}
                style={styles.btn}
                onPress={handleLogin}
              >
                Login
              </Button>

              <Button
                mode="text"
                style={{ marginTop: 8 }}
                onPress={() => navigation.navigate('AdminRegister')}
              >
                New Admin? Register Admin Account
              </Button>
            </>
          ) : (
            <>
              <View>
                <Text style={{ fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 8 }}>
                  Login with 4-Digit MPIN
                </Text>
                <MpinBoxes value={mpin} onChange={setMpin} />
                {error ? <HelperText type="error" visible>{error}</HelperText> : null}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                  <Button mode="text" compact onPress={handleForgotMpin}>
                    Forgot MPIN?
                  </Button>
                  <Button mode="contained" onPress={handleMpinLogin}>
                    MPIN Login
                  </Button>
                </View>
              </View>

              <Button
                mode="outlined"
                icon="fingerprint"
                contentStyle={styles.btnContent}
                style={[styles.bioBtn, { marginTop: 16 }]}
                onPress={handleBiometricLogin}
              >
                Biometric Login
              </Button>
            </>
          )}
        </Surface>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  container: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  header: { alignItems: 'center', marginBottom: 24 },
  badge: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: { fontWeight: '700', color: COLORS.text },
  subtitle: { color: COLORS.textSecondary, marginTop: 4 },
  card: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 20 },
  input: { marginBottom: 12, backgroundColor: COLORS.surface },
  rememberRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  rememberText: { color: COLORS.textSecondary, fontSize: 13 },
  btn: { borderRadius: 10, marginBottom: 10 },
  bioBtn: { borderRadius: 10 },
  btnContent: { height: 48 },
});
