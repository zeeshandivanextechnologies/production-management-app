import React, { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Chip, HelperText, Surface, Text, TextInput } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { launchImageLibrary } from 'react-native-image-picker';
import { COLORS } from '../../constants/appTheme';
import { adminApi } from '../../services/api';

const STRONG_PASS_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#]).{8,}$/;

export default function AdminRegisterScreen({ navigation }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('Male');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [aadhaarFront, setAadhaarFront] = useState('');
  const [aadhaarBack, setAadhaarBack] = useState('');
  const [address, setAddress] = useState('');
  const [panCard, setPanCard] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async () => {
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address first.');
      return;
    }
    setOtpLoading(true);
    try {
      await adminApi.sendOtp(email.trim());
      setOtpSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError('');
    if (otp.trim().length < 6) {
      setError('Enter 6-digit OTP.');
      return;
    }
    setOtpLoading(true);
    try {
      await adminApi.verifyOtp(email.trim(), otp.trim());
      setEmailVerified(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setOtpLoading(false);
    }
  };

  const pickImage = async (side) => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setError('Gallery permission is required to upload Aadhaar photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (!result.canceled && result.assets?.length) {
      const uri = result.assets[0].uri;
      if (side === 'front') setAadhaarFront(uri);
      else setAadhaarBack(uri);
    }
  };

  const handleRegister = async () => {
    setError('');
    if (!firstName.trim() || !lastName.trim() || !mobile.trim() || !email.trim()) {
      setError('First name, Last name, Email, and Mobile number are required.');
      return;
    }
    if (!emailVerified) {
      setError('Please verify your Email with OTP before registering.');
      return;
    }
    if (!aadhaarFront || !aadhaarBack) {
      setError('Please upload both Aadhaar Front and Back photos.');
      return;
    }
    if (!STRONG_PASS_REGEX.test(password)) {
      setError('Password must be min 8 chars with uppercase, lowercase, number & special char (@$!%*?&#).');
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    setLoading(true);
    try {
      await adminApi.registerAdmin({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        dob: dob.trim(),
        gender,
        email: email.trim(),
        mobile: mobile.trim(),
        aadhaar: aadhaar.trim(),
        aadhaar_front_url: aadhaarFront,
        aadhaar_back_url: aadhaarBack,
        address: address.trim(),
        pan_card: panCard.trim().toUpperCase(),
        password,
      });
      navigation.replace('AdminLogin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={20}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={styles.badge}>
            <MaterialCommunityIcons name="shield-account-outline" size={38} color={COLORS.primary} />
          </View>
          <Text variant="headlineSmall" style={styles.title}>
            Register Admin (Boss)
          </Text>
          <Text style={styles.subtitle}>Requires Owner approval before login</Text>
        </View>

        <Surface style={styles.card} elevation={2}>
          <Text style={styles.label}>First Name *</Text>
          <TextInput placeholder="First name" value={firstName} onChangeText={setFirstName} mode="outlined" style={styles.input} />

          <Text style={styles.label}>Last Name *</Text>
          <TextInput placeholder="Last name" value={lastName} onChangeText={setLastName} mode="outlined" style={styles.input} />

          <Text style={styles.label}>Date of Birth</Text>
          <TextInput placeholder="DD/MM/YYYY" value={dob} onChangeText={setDob} mode="outlined" style={styles.input} />

          <Text style={styles.label}>Gender</Text>
          <View style={styles.chipRow}>
            {['Male', 'Female', 'Other'].map((g) => (
              <Chip key={g} selected={gender === g} onPress={() => setGender(g)}>
                {g}
              </Chip>
            ))}
          </View>

          <Text style={styles.label}>Email * {emailVerified ? '(Verified ✓)' : ''}</Text>
          <TextInput
            placeholder="example@email.com"
            value={email}
            onChangeText={(v) => {
              setEmail(v);
              setEmailVerified(false);
            }}
            mode="outlined"
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!emailVerified}
            style={styles.input}
          />
          {!emailVerified ? (
            <Button
              mode="outlined"
              icon="email-fast-outline"
              loading={otpLoading}
              disabled={otpLoading}
              style={{ marginBottom: 12, borderRadius: 10 }}
              onPress={handleSendOtp}
            >
              {otpSent ? 'Resend Email OTP' : 'Send OTP to Email'}
            </Button>
          ) : null}

          {otpSent && !emailVerified ? (
            <View style={{ marginBottom: 12 }}>
              <Text style={styles.label}>Enter 6-Digit Email OTP *</Text>
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                <TextInput
                  placeholder="6-digit OTP"
                  value={otp}
                  onChangeText={setOtp}
                  mode="outlined"
                  keyboardType="number-pad"
                  maxLength={6}
                  style={{ flex: 1, backgroundColor: COLORS.surface }}
                />
                <Button mode="contained" loading={otpLoading} onPress={handleVerifyOtp}>
                  Verify
                </Button>
              </View>
            </View>
          ) : null}

          <Text style={styles.label}>Mobile No. *</Text>
          <TextInput placeholder="10-digit mobile" value={mobile} onChangeText={setMobile} mode="outlined" keyboardType="phone-pad" maxLength={10} style={styles.input} />

          <Text style={styles.label}>Aadhaar No.</Text>
          <TextInput placeholder="12-digit Aadhaar" value={aadhaar} onChangeText={setAadhaar} mode="outlined" keyboardType="numeric" maxLength={12} style={styles.input} />

          <Text style={styles.label}>Aadhaar Front & Back Photo *</Text>
          <View style={styles.uploadRow}>
            <View style={styles.uploadCol}>
              <Button
                mode={aadhaarFront ? 'contained-tonal' : 'outlined'}
                icon="camera-outline"
                style={styles.uploadBtn}
                onPress={() => pickImage('front')}
              >
                {aadhaarFront ? 'Front ✓' : 'Front Photo'}
              </Button>
              {aadhaarFront ? <Image source={{ uri: aadhaarFront }} style={styles.previewImg} /> : null}
            </View>
            <View style={styles.uploadCol}>
              <Button
                mode={aadhaarBack ? 'contained-tonal' : 'outlined'}
                icon="camera-outline"
                style={styles.uploadBtn}
                onPress={() => pickImage('back')}
              >
                {aadhaarBack ? 'Back ✓' : 'Back Photo'}
              </Button>
              {aadhaarBack ? <Image source={{ uri: aadhaarBack }} style={styles.previewImg} /> : null}
            </View>
          </View>

          <Text style={styles.label}>Address</Text>
          <TextInput
            placeholder="House no., street, city, state, pincode"
            value={address}
            onChangeText={setAddress}
            mode="outlined"
            multiline
            numberOfLines={3}
            style={[styles.input, styles.addressInput]}
          />

          <Text style={styles.label}>PAN Card</Text>
          <TextInput placeholder="ABCDE1234F" value={panCard} onChangeText={setPanCard} mode="outlined" autoCapitalize="characters" maxLength={10} style={styles.input} />

          <Text style={styles.label}>Strong Password * (Min 8 chars)</Text>
          <TextInput
            placeholder="e.g. Boss@1234"
            value={password}
            onChangeText={setPassword}
            mode="outlined"
            secureTextEntry={!showPass}
            right={<TextInput.Icon icon={showPass ? 'eye-off' : 'eye'} onPress={() => setShowPass((p) => !p)} />}
            style={styles.input}
          />

          <Text style={styles.label}>Confirm Password *</Text>
          <TextInput
            placeholder="Re-enter password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            mode="outlined"
            secureTextEntry={!showConfirm}
            right={<TextInput.Icon icon={showConfirm ? 'eye-off' : 'eye'} onPress={() => setShowConfirm((p) => !p)} />}
            style={styles.input}
          />

          {error ? <HelperText type="error" visible>{error}</HelperText> : null}

          <Button
            mode="contained"
            loading={loading}
            disabled={loading}
            contentStyle={styles.btnContent}
            style={styles.btn}
            onPress={handleRegister}
          >
            Register Admin
          </Button>

          <Button mode="text" onPress={() => navigation.goBack()}>
            Already have an account? Login
          </Button>
        </Surface>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  container: { flexGrow: 1, padding: 20, paddingTop: 48, paddingBottom: 140 },
  header: { alignItems: 'center', marginBottom: 20 },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: { fontWeight: '700', color: COLORS.text },
  subtitle: { color: COLORS.textSecondary, marginTop: 4 },
  card: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 20 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 6 },
  input: { marginBottom: 12, backgroundColor: COLORS.surface },
  addressInput: { minHeight: 88, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  uploadRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  uploadCol: { flex: 1, gap: 8 },
  uploadBtn: { borderRadius: 10 },
  previewImg: { width: '100%', height: 70, borderRadius: 8, backgroundColor: '#E2E8F0' },
  btn: { borderRadius: 10, marginTop: 6, marginBottom: 8 },
  btnContent: { height: 48 },
});
