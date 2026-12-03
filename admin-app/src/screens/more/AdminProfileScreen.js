import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { ActivityIndicator, Avatar, Button, Divider, List, Snackbar, Surface, Switch, Text, TextInput } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ExpoImagePicker from 'expo-image-picker';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from '../../constants/appTheme';
import { adminApi, clearToken, getToken } from '../../services/api';

export default function AdminProfileScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [snack, setSnack] = useState('');
  const [bioEnabled, setBioEnabled] = useState(false);
  const [mpinInput, setMpinInput] = useState('');
  const [hasMpin, setHasMpin] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('admin_biometric_enabled')
      .then((v) => setBioEnabled(v === 'true'))
      .catch(() => {});
    AsyncStorage.getItem('admin_mpin')
      .then((v) => setHasMpin(!!v))
      .catch(() => {});
  }, []);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [address, setAddress] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [panCard, setPanCard] = useState('');

  const loadProfile = () => {
    setError('');
    setLoading(true);
    adminApi
      .getMe()
      .then((res) => {
        const u = res.user;
        setUser(u);
        if (u) {
          setFirstName(u.first_name || '');
          setLastName(u.last_name || '');
          setEmail(u.email || '');
          setDob(u.dob || '');
          setGender(u.gender || '');
          setAddress(u.address || '');
          setAadhaar(u.aadhaar || '');
          setPanCard(u.pan_card || '');
        }
      })
      .catch((e) => setError(e.message || 'Failed to load profile'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handlePickAvatar = async () => {
    let uri = null;
    try {
      const result = await launchImageLibrary({ mediaType: 'photo', quality: 0.4, includeBase64: true });
      if (!result.didCancel && result.assets?.length) {
        const a = result.assets[0];
        uri = a.base64 ? `data:image/jpeg;base64,${a.base64}` : a.uri;
      }
    } catch {
      const ExpoImagePicker = require('expo-image-picker');
      const perm = await ExpoImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        setSnack('Gallery permission required');
        return;
      }
      const result = await ExpoImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.4, base64: true });
      if (!result.canceled && result.assets?.length) {
        const a = result.assets[0];
        uri = a.base64 ? `data:image/jpeg;base64,${a.base64}` : a.uri;
      }
    }
    if (uri) {
      try {
        await adminApi.updateAvatar(uri);
        setUser((prev) => ({ ...prev, avatar_url: uri }));
        setSnack('Avatar updated!');
      } catch (e) {
        setSnack(e.message);
      }
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const res = await adminApi.updateProfile({
        first_name: firstName,
        last_name: lastName,
        email,
        dob,
        gender,
        address,
        aadhaar,
        pan_card: panCard.toUpperCase(),
      });
      setUser(res.user);
      setEditing(false);
      setSnack('Profile updated successfully!');
    } catch (e) {
      setSnack(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await clearToken();
    await AsyncStorage.removeItem('admin_otp_logged_in');
    navigation.getParent()?.reset({
      index: 0,
      routes: [{ name: 'AdminLogin' }],
    });
  };

  if (loading) {
    return <ActivityIndicator animating size="large" color={COLORS.primary} style={{ flex: 1 }} />;
  }

  if (error || !user) {
    const handleToggleBiometric = async (val) => {
    if (val) {
      try {
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        const isEnrolled = await LocalAuthentication.isEnrolledAsync();
        if (!hasHardware || !isEnrolled) {
          setSnack('Fingerprint / Face Lock not set up on this device');
          return;
        }
        const authRes = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Verify Fingerprint / Face Lock to Enable',
          fallbackLabel: 'Use Device PIN',
        });
        if (!authRes.success) {
          setSnack('Biometric verification cancelled');
          return;
        }
        const tok = await getToken();
        if (tok) await AsyncStorage.setItem('admin_biometric_token', tok);
        await AsyncStorage.setItem('admin_biometric_enabled', 'true');
        setBioEnabled(true);
        setSnack('Biometric Login enabled!');
      } catch {
        setSnack('Biometric verification failed');
      }
    } else {
      setBioEnabled(false);
      await AsyncStorage.setItem('admin_biometric_enabled', 'false');
      await AsyncStorage.removeItem('admin_biometric_token');
      setSnack('Biometric Login disabled');
    }
  };

  return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: COLORS.background }}>
        <Text style={{ color: COLORS.error, marginBottom: 12, textAlign: 'center' }}>
          {error || 'Profile not loaded'}
        </Text>
        <Button mode="contained" onPress={loadProfile}>
          Retry
        </Button>
      </View>
    );
  }

  const handleToggleBiometric = async (val) => {
    if (val) {
      try {
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        const isEnrolled = await LocalAuthentication.isEnrolledAsync();
        if (!hasHardware || !isEnrolled) {
          setSnack('Fingerprint / Face Lock not set up on this device');
          return;
        }
        const authRes = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Verify Fingerprint / Face Lock to Enable',
          fallbackLabel: 'Use Device PIN',
        });
        if (!authRes.success) {
          setSnack('Biometric verification cancelled');
          return;
        }
        const tok = await getToken();
        if (tok) await AsyncStorage.setItem('admin_biometric_token', tok);
        await AsyncStorage.setItem('admin_biometric_enabled', 'true');
        setBioEnabled(true);
        setSnack('Biometric Login enabled!');
      } catch {
        setSnack('Biometric verification failed');
      }
    } else {
      setBioEnabled(false);
      await AsyncStorage.setItem('admin_biometric_enabled', 'false');
      await AsyncStorage.removeItem('admin_biometric_token');
      setSnack('Biometric Login disabled');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Surface style={styles.profileCard} elevation={2}>
          <View style={styles.avatarWrap}>
            {user?.avatar_url ? (
              <Avatar.Image size={84} source={{ uri: user.avatar_url }} />
            ) : (
              <Avatar.Icon size={84} icon="shield-crown" style={styles.avatar} />
            )}
            <TouchableOpacity style={styles.editAvatarBtn} onPress={handlePickAvatar}>
              <MaterialCommunityIcons name="camera-outline" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          <Text variant="titleLarge" style={styles.name}>
            {user ? `${user.first_name} ${user.last_name}` : 'Boss / Owner'}
          </Text>
          <Text style={styles.role}>
            {(user?.role || 'admin').toUpperCase()} • {user?.employee_id || 'ADMIN-001'}
          </Text>
          <Button
            mode="outlined"
            icon={editing ? 'close' : 'pencil-outline'}
            compact
            style={{ marginTop: 12, borderRadius: 8 }}
            onPress={() => setEditing((e) => !e)}
          >
            {editing ? 'Cancel Edit' : 'Edit Profile'}
          </Button>
        </Surface>

        {editing ? (
          <Surface style={styles.editCard} elevation={2}>
            <TextInput label="First Name" value={firstName} onChangeText={setFirstName} mode="outlined" style={styles.input} />
            <TextInput label="Last Name" value={lastName} onChangeText={setLastName} mode="outlined" style={styles.input} />
            <TextInput label="Email" value={email} onChangeText={setEmail} mode="outlined" keyboardType="email-address" autoCapitalize="none" style={styles.input} />
            <TextInput label="Date of Birth" value={dob} onChangeText={setDob} mode="outlined" style={styles.input} />
            <TextInput label="Gender" value={gender} onChangeText={setGender} mode="outlined" style={styles.input} />
            <TextInput label="Address" value={address} onChangeText={setAddress} mode="outlined" multiline style={styles.input} />
            <TextInput label="Aadhaar No." value={aadhaar} onChangeText={setAadhaar} mode="outlined" keyboardType="numeric" maxLength={12} style={styles.input} />
            <TextInput label="PAN Card" value={panCard} onChangeText={setPanCard} mode="outlined" autoCapitalize="characters" maxLength={10} style={styles.input} />
            <Button mode="contained" loading={saving} disabled={saving} onPress={handleSaveProfile} style={{ borderRadius: 10 }}>
              Save Changes
            </Button>
          </Surface>
        ) : (
          <Surface style={styles.infoCard} elevation={1}>
            <List.Item title="First Name" description={user?.first_name || 'N/A'} left={(p) => <List.Icon {...p} icon="account-outline" />} />
            <Divider />
            <List.Item title="Last Name" description={user?.last_name || 'N/A'} left={(p) => <List.Icon {...p} icon="account-outline" />} />
            <Divider />
            <List.Item title="Employee ID" description={user?.employee_id || 'N/A'} left={(p) => <List.Icon {...p} icon="badge-account-outline" />} />
            <Divider />
            <List.Item title="Mobile Number" description={user?.mobile || 'N/A'} left={(p) => <List.Icon {...p} icon="phone-outline" />} />
            <Divider />
            <List.Item title="Email" description={user?.email || 'N/A'} left={(p) => <List.Icon {...p} icon="email-outline" />} />
            <Divider />
            <List.Item title="Date of Birth" description={user?.dob || 'N/A'} left={(p) => <List.Icon {...p} icon="calendar-outline" />} />
            <Divider />
            <List.Item title="Gender" description={user?.gender || 'N/A'} left={(p) => <List.Icon {...p} icon="gender-male-female" />} />
            <Divider />
            <List.Item title="Address" description={user?.address || 'N/A'} descriptionNumberOfLines={3} left={(p) => <List.Icon {...p} icon="map-marker-outline" />} />
            <Divider />
            <List.Item title="Aadhaar No." description={user?.aadhaar || 'N/A'} left={(p) => <List.Icon {...p} icon="card-account-details-outline" />} />
            <Divider />
            <List.Item title="PAN Card" description={user?.pan_card || 'N/A'} left={(p) => <List.Icon {...p} icon="card-text-outline" />} />
            <Divider />
            <List.Item title="Role & Status" description={`${(user?.role || 'admin').toUpperCase()} • ${user?.is_active ? 'Active' : 'Inactive'}`} left={(p) => <List.Icon {...p} icon="shield-account-outline" />} />
          </Surface>
        )}

        <Surface style={styles.infoCard} elevation={1}>
          <List.Item
            title="Biometric Login"
            description="Enable Fingerprint / Face Lock"
            left={(props) => <List.Icon {...props} icon="fingerprint" />}
            right={() => <Switch value={bioEnabled} onValueChange={handleToggleBiometric} color={COLORS.primary} />}
          />
          <Divider />
          <View style={{ padding: 14 }}>
            <Text variant="titleSmall" style={{ fontWeight: '700', marginBottom: 8 }}>
              {hasMpin ? 'Change 4-Digit MPIN' : 'Set 4-Digit MPIN'}
            </Text>
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <TextInput
                label="4-Digit MPIN"
                value={mpinInput}
                onChangeText={setMpinInput}
                keyboardType="number-pad"
                maxLength={4}
                secureTextEntry
                mode="outlined"
                dense
                style={{ flex: 1, backgroundColor: COLORS.surface }}
              />
              <Button
                mode="contained"
                onPress={async () => {
                  if (mpinInput.length !== 4) {
                    setSnack('Enter 4-digit MPIN');
                    return;
                  }
                  const tok = await getToken();
                  if (tok) await AsyncStorage.setItem('admin_biometric_token', tok);
                  await AsyncStorage.setItem('admin_mpin', mpinInput);
                  setHasMpin(true);
                  setMpinInput('');
                  setSnack('MPIN saved successfully!');
                }}
              >
                Save
              </Button>
            </View>
          </View>
        </Surface>

        {/* <Button
          mode="outlined"
          icon="logout"
          textColor={COLORS.error}
          style={styles.logoutBtn}
          contentStyle={styles.logoutContent}
          onPress={handleLogout}
        >
          Logout
        </Button> */}
      </ScrollView>

      <Snackbar visible={!!snack} onDismiss={() => setSnack('')} duration={2000}>
        {snack}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 28 },
  profileCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 18,
  },
  avatarWrap: { position: 'relative', marginBottom: 12 },
  avatar: { backgroundColor: COLORS.primary },
  editAvatarBtn: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.surface,
  },
  name: { fontWeight: '700', color: COLORS.text },
  role: { color: COLORS.textSecondary, marginTop: 4, fontSize: 13 },
  editCard: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 18, marginBottom: 20 },
  input: { marginBottom: 12, backgroundColor: COLORS.surface },
  infoCard: { backgroundColor: COLORS.surface, borderRadius: 16, overflow: 'hidden', marginBottom: 24 },
  logoutBtn: { borderColor: COLORS.error, borderRadius: 10 },
  logoutContent: { height: 48 },
});
