import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Avatar, Button, Divider, List, Snackbar, Surface, Text, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

export default function WorkerDetailsScreen({ navigation, route }) {
  const theme = useTheme();
  const initialWorker = route.params?.worker || {};

  const [workerData, setWorkerData] = useState(initialWorker);
  const [todayUnits, setTodayUnits] = useState(0);
  const [avatarUri, setAvatarUri] = useState(initialWorker.avatar_url || null);
  const [snackVisible, setSnackVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (initialWorker?.id) {
        userApi
          .getWorkerDetails(initialWorker.id)
          .then((res) => {
            if (res?.worker) {
              setWorkerData((prev) => ({ ...prev, ...res.worker }));
              if (res.worker.avatar_url) setAvatarUri(res.worker.avatar_url);
            }
            if (res?.stats?.todayUnits !== undefined) {
              setTodayUnits(res.stats.todayUnits);
            }
          })
          .catch(() => {});
      }
    }, [initialWorker?.id])
  );

  const firstName = workerData.firstName || (workerData.name ? workerData.name.split(' ')[0] : 'Worker');
  const lastName = workerData.lastName || (workerData.name ? workerData.name.split(' ').slice(1).join(' ') : '');
  const fullName = `${firstName} ${lastName}`.trim();
  const isActive = workerData.active !== undefined ? workerData.active : true;

  const handlePickAvatar = async () => {
    let uri = null;
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.4,
        includeBase64: true,
      });
      if (!result.didCancel && result.assets?.length) {
        const asset = result.assets[0];
        uri = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
      }
    } catch {
      const ExpoImagePicker = require('expo-image-picker');
      const perm = await ExpoImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        setSnackVisible(true);
        return;
      }
      const result = await ExpoImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.4, base64: true });
      if (!result.canceled && result.assets?.length) {
        const asset = result.assets[0];
        uri = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
      }
    }
    if (uri) {
      setAvatarUri(uri);
      if (workerData.id) {
        userApi.updateWorkerProfile(workerData.id, { avatar_url: uri }).catch(() => {});
      }
    }
  };

  const details = {
    firstName,
    lastName,
    email: workerData.email || '-',
    phone: workerData.phone || '-',
    dob: workerData.dob || '-',
    gender: workerData.gender || '-',
    address: workerData.address || '-',
    aadhaar: workerData.aadhaar || '-',
    maritalStatus: workerData.maritalStatus || '-',
    employeeId: workerData.employeeId || `EMP-${workerData.id || '1'}`,
    shift: workerData.shift || 'Morning',
    rate: workerData.rate || '0',
  };

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
        <Surface style={[styles.profileCard, { backgroundColor: theme.colors.surface }]} elevation={2}>
          <View style={styles.avatarWrap}>
            {avatarUri ? (
              <Avatar.Image size={84} source={{ uri: avatarUri }} />
            ) : (
              <Avatar.Text
                size={84}
                label={`${firstName[0] || 'R'}${lastName[0] || 'K'}`.toUpperCase()}
                style={[
                  styles.avatar,
                  { backgroundColor: isActive ? COLORS.primary : COLORS.textSecondary },
                ]}
              />
            )}
            <TouchableOpacity
              style={[styles.editAvatarBtn, { backgroundColor: COLORS.primary }]}
              onPress={handlePickAvatar}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons name="camera-outline" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <Text variant="titleLarge" style={[styles.name, { color: theme.colors.onSurface }]}>
            {fullName}
          </Text>
          <Text style={[styles.sub, { color: theme.colors.onSurfaceVariant }]}>
            {details.employeeId} • {details.shift} Shift
          </Text>

          <View style={styles.statusRow}>
            <Text
              style={[
                styles.statusBadge,
                { color: isActive ? COLORS.success : COLORS.error },
              ]}
            >
              {isActive ? '● Active' : '● Inactive'}
            </Text>
          </View>
        </Surface>

        <View style={styles.statsRow}>
          <Surface style={[styles.statBox, { backgroundColor: theme.colors.surface }]} elevation={1}>
            <Text variant="titleLarge" style={styles.statVal}>
              {todayUnits.toLocaleString('en-IN')}
            </Text>
            <Text style={[styles.statLabel, { color: theme.colors.onSurfaceVariant }]}>Today's Units</Text>
          </Surface>
          <Surface style={[styles.statBox, { backgroundColor: theme.colors.surface }]} elevation={1}>
            <Text variant="titleLarge" style={styles.statVal}>
              ₹{details.rate}
            </Text>
            <Text style={[styles.statLabel, { color: theme.colors.onSurfaceVariant }]}>Rate / 1000</Text>
          </Surface>
        </View>

        <Surface style={[styles.infoCard, { backgroundColor: theme.colors.surface }]} elevation={1}>
          <List.Item
            title="First Name"
            description={details.firstName}
            left={(props) => <List.Icon {...props} icon="account-outline" />}
          />
          <Divider />
          <List.Item
            title="Last Name"
            description={details.lastName}
            left={(props) => <List.Icon {...props} icon="account-outline" />}
          />
          <Divider />
          <List.Item
            title="Email"
            description={details.email}
            left={(props) => <List.Icon {...props} icon="email-outline" />}
          />
          <Divider />
          <List.Item
            title="Mobile No."
            description={details.phone}
            left={(props) => <List.Icon {...props} icon="phone-outline" />}
          />
          <Divider />
          <List.Item
            title="Date of Birth"
            description={details.dob}
            left={(props) => <List.Icon {...props} icon="calendar-outline" />}
          />
          <Divider />
          <List.Item
            title="Gender"
            description={details.gender}
            left={(props) => <List.Icon {...props} icon="gender-male-female" />}
          />
          <Divider />
          <List.Item
            title="Marital Status"
            description={details.maritalStatus}
            left={(props) => <List.Icon {...props} icon="heart-outline" />}
          />
          <Divider />
          <List.Item
            title="Address"
            description={details.address}
            descriptionNumberOfLines={2}
            left={(props) => <List.Icon {...props} icon="map-marker-outline" />}
          />
          <Divider />
          <List.Item
            title="Aadhaar No."
            description={details.aadhaar}
            left={(props) => <List.Icon {...props} icon="card-account-details-outline" />}
          />
          <Divider />
          <List.Item
            title="Employee ID No."
            description={details.employeeId}
            left={(props) => <List.Icon {...props} icon="badge-account-outline" />}
          />
        </Surface>

        <Button
          mode="contained"
          icon="pencil-outline"
          contentStyle={styles.btnContent}
          style={styles.editBtn}
          onPress={() =>
            navigation.navigate('EditWorker', {
              worker: { ...workerData, name: fullName, ...details, active: isActive },
            })
          }
        >
          Edit Worker
        </Button>
      </ScrollView>

      <Snackbar
        visible={snackVisible}
        onDismiss={() => setSnackVisible(false)}
        duration={2000}
      >
        Tap to pick / update worker avatar photo
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 16,
    paddingBottom: 28,
  },
  profileCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 22,
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: 12,
  },
  avatar: {
    backgroundColor: COLORS.primary,
  },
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
  name: {
    fontWeight: '700',
    color: COLORS.text,
  },
  sub: {
    color: COLORS.textSecondary,
    marginTop: 2,
    fontSize: 13,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },
  statusBadge: {
    fontWeight: '700',
    fontSize: 13,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  statVal: {
    fontWeight: '700',
    color: COLORS.primary,
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
  },
  editBtn: {
    borderRadius: 10,
  },
  btnContent: {
    height: 48,
  },
});
