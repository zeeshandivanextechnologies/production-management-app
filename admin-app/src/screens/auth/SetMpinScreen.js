import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Checkbox, HelperText, Surface, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MpinBoxes from '../../components/MpinBoxes';
import { COLORS } from '../../constants/appTheme';
import { getToken } from '../../services/api';

/**
 * Screen shown after first OTP verification to set a 4-digit MPIN
 * and optionally enable biometric (Fingerprint / Face) login.
 */
export default function SetMpinScreen({ navigation }) {
  const [mpin, setMpin] = useState('');
  const [confirmMpin, setConfirmMpin] = useState('');
  const [enableBio, setEnableBio] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setError('');
    if (mpin.length !== 4) {
      setError('Please enter a 4-digit MPIN');
      return;
    }
    if (mpin !== confirmMpin) {
      setError('MPIN and Confirm MPIN do not match');
      return;
    }

    setLoading(true);
    try {
      await AsyncStorage.setItem('admin_mpin', mpin);

      if (enableBio) {
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        const isEnrolled = await LocalAuthentication.isEnrolledAsync();
        if (hasHardware && isEnrolled) {
          const res = await LocalAuthentication.authenticateAsync({
            promptMessage: 'Verify Biometric to Enable Quick Login',
            fallbackLabel: 'Use Device PIN',
          });
          if (res.success) {
            const token = await getToken();
            await AsyncStorage.setItem('admin_biometric_enabled', 'true');
            if (token) {
              await AsyncStorage.setItem('admin_biometric_token', token);
            }
          }
        }
      }

      navigation.replace('FactorySelect');
    } catch (err) {
      setError(err.message || 'Failed to save MPIN');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.badge}>
            <MaterialCommunityIcons name="lock-plus-outline" size={38} color={COLORS.primary} />
          </View>
          <Text variant="headlineSmall" style={styles.title}>
            Set Your 4-Digit MPIN
          </Text>
          <Text style={styles.subtitle}>
            Use MPIN or Biometric for fast login next time
          </Text>
        </View>

        <Surface style={styles.card} elevation={2}>
          <Text style={styles.label}>Enter 4-Digit MPIN</Text>
          <MpinBoxes value={mpin} onChange={setMpin} />

          <Text style={[styles.label, { marginTop: 18 }]}>Confirm 4-Digit MPIN</Text>
          <MpinBoxes value={confirmMpin} onChange={setConfirmMpin} />

          <View style={styles.bioRow}>
            <Checkbox
              status={enableBio ? 'checked' : 'unchecked'}
              onPress={() => setEnableBio(!enableBio)}
            />
            <Text style={styles.bioText}>
              Also enable Biometric (Fingerprint / Face) Login
            </Text>
          </View>

          {error ? <HelperText type="error" visible>{error}</HelperText> : null}

          <Button
            mode="contained"
            loading={loading}
            disabled={loading}
            contentStyle={styles.btnContent}
            style={styles.btn}
            onPress={handleSave}
          >
            Save MPIN & Continue
          </Button>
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
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: { fontWeight: '700', color: COLORS.text },
  subtitle: { color: COLORS.textSecondary, marginTop: 4, textAlign: 'center' },
  card: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 20 },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  bioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  bioText: { flex: 1, color: COLORS.text, fontSize: 13 },
  btn: { borderRadius: 10, marginTop: 12 },
  btnContent: { height: 48 },
});
