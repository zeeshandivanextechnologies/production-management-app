import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Checkbox, HelperText, Surface, Text, TextInput } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants/appTheme';
import { adminApi, saveToken } from '../../services/api';

export default function AdminLoginScreen({ navigation }) {
  const [mobile, setMobile] = useState('9876543210');
  const [password, setPassword] = useState('admin123');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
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
      navigation.navigate('AdminOtp', { email: data.user?.email || 'admin@example.com' });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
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
            Login with OTP
          </Button>

          <Button
            mode="outlined"
            icon="fingerprint"
            contentStyle={styles.btnContent}
            style={styles.bioBtn}
            onPress={() => navigation.navigate('FactorySelect')}
          >
            Biometric Login
          </Button>

          <Button
            mode="text"
            style={{ marginTop: 8 }}
            onPress={() => navigation.navigate('AdminRegister')}
          >
            New Admin? Register Admin Account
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
