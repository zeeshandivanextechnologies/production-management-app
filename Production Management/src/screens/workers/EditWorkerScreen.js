import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Avatar, Button, Chip, Snackbar, Surface, Text, TextInput, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

export default function EditWorkerScreen({ navigation, route }) {
  const theme = useTheme();
  const worker = route.params?.worker || {};

  const [firstName, setFirstName] = useState(worker.firstName || (worker.name ? worker.name.split(' ')[0] : ''));
  const [lastName, setLastName] = useState(worker.lastName || (worker.name ? worker.name.split(' ').slice(1).join(' ') : ''));
  const [gender, setGender] = useState(worker.gender && worker.gender !== '-' ? worker.gender : 'Male');
  const [maritalStatus, setMaritalStatus] = useState(worker.maritalStatus && worker.maritalStatus !== '-' ? worker.maritalStatus : 'Single');
  const [dob, setDob] = useState(worker.dob && worker.dob !== '-' ? worker.dob : '');
  const [address, setAddress] = useState(worker.address && worker.address !== '-' ? worker.address : '');
  const [avatarUri, setAvatarUri] = useState(worker.avatar_url || null);
  const [saving, setSaving] = useState(false);
  const [snackMsg, setSnackMsg] = useState('');

  const handlePickAvatar = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setSnackMsg('Gallery permission is required to change avatar.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (!result.canceled && result.assets?.length) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!firstName.trim()) {
      setSnackMsg('First name is required');
      return;
    }
    setSaving(true);
    try {
      if (worker.id) {
        await userApi.updateWorkerProfile(worker.id, {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          avatar_url: avatarUri,
          maritalStatus,
        });
      }
      navigation.goBack();
    } catch (err) {
      setSnackMsg(err?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
          <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Edit Profile Details
          </Text>

          <View style={{ alignItems: 'center', marginBottom: 18 }}>
            <TouchableOpacity onPress={handlePickAvatar} activeOpacity={0.8}>
              {avatarUri ? (
                <Avatar.Image size={80} source={{ uri: avatarUri }} />
              ) : (
                <Avatar.Text
                  size={80}
                  label={`${(firstName[0] || 'W')}${(lastName[0] || '')}`.toUpperCase()}
                  style={{ backgroundColor: COLORS.primary }}
                />
              )}
              <View style={{ position: 'absolute', right: 0, bottom: 0, backgroundColor: COLORS.primary, borderRadius: 14, padding: 5 }}>
                <MaterialCommunityIcons name="camera-outline" size={16} color="#FFFFFF" />
              </View>
            </TouchableOpacity>
          </View>

          <TextInput
            label="First Name"
            value={firstName}
            onChangeText={setFirstName}
            mode="outlined"
            left={<TextInput.Icon icon="account-outline" />}
            style={[styles.input, { backgroundColor: theme.colors.surface }]}
          />

          <TextInput
            label="Last Name"
            value={lastName}
            onChangeText={setLastName}
            mode="outlined"
            left={<TextInput.Icon icon="account-outline" />}
            style={[styles.input, { backgroundColor: theme.colors.surface }]}
          />

          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Gender</Text>
          <View style={styles.chipRow}>
            {['Male', 'Female', 'Other'].map((item) => (
              <Chip
                key={item}
                selected={gender === item}
                onPress={() => setGender(item)}
              >
                {item}
              </Chip>
            ))}
          </View>

          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Marital Status</Text>
          <View style={[styles.chipRow, { flexWrap: 'wrap' }]}>
            {['Single', 'Married', 'Divorced', 'Widowed'].map((item) => (
              <Chip
                key={item}
                selected={maritalStatus === item}
                onPress={() => setMaritalStatus(item)}
              >
                {item}
              </Chip>
            ))}
          </View>

          <TextInput
            label="Date of Birth (DD/MM/YYYY)"
            value={dob}
            onChangeText={setDob}
            mode="outlined"
            left={<TextInput.Icon icon="calendar-outline" />}
            style={[styles.input, { backgroundColor: theme.colors.surface }]}
          />

          <TextInput
            label="Address"
            value={address}
            onChangeText={setAddress}
            mode="outlined"
            multiline
            numberOfLines={2}
            left={<TextInput.Icon icon="map-marker-outline" />}
            style={[styles.input, { backgroundColor: theme.colors.surface }]}
          />

          <Button
            mode="contained"
            loading={saving}
            disabled={saving}
            onPress={handleSave}
            icon="check-circle-outline"
            contentStyle={styles.btnContent}
            style={styles.btn}
          >
            Update Worker
          </Button>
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
    padding: 16,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
  },
  sectionTitle: {
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
  },
  input: {
    marginBottom: 12,
    backgroundColor: COLORS.surface,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 18,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginBottom: 18,
  },
  switchLabel: {
    fontWeight: '600',
    color: COLORS.text,
  },
  switchSub: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  btn: {
    borderRadius: 10,
  },
  btnContent: {
    height: 48,
  },
});
