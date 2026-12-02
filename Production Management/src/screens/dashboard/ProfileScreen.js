import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { ActivityIndicator, Avatar, Button, Divider, List, Snackbar, Surface, Text, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { COLORS } from '../../constants/appTheme';
import { clearToken, userApi } from '../../services/api';

export default function ProfileScreen({ navigation }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [snack, setSnack] = useState('');

  useFocusEffect(
    useCallback(() => {
      userApi
        .getMe()
        .then((res) => setUser(res.user))
        .catch(() => {})
        .finally(() => setLoading(false));
    }, [])
  );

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
        await userApi.updateAvatar(uri);
        setUser((prev) => ({ ...prev, avatar_url: uri }));
        setSnack('Avatar updated!');
      } catch (e) {
        setSnack(e.message);
      }
    }
  };

  const handleLogout = async () => {
    await clearToken();
    navigation.getParent()?.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  if (loading) {
    return <ActivityIndicator animating size="large" color={COLORS.primary} style={{ flex: 1 }} />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
        <Surface style={[styles.profileCard, { backgroundColor: theme.colors.surface }]} elevation={2}>
          <View style={styles.avatarWrap}>
            {user?.avatar_url ? (
              <Avatar.Image size={80} source={{ uri: user.avatar_url }} />
            ) : (
              <Avatar.Text
                size={80}
                label={`${user?.first_name?.[0] || 'U'}${user?.last_name?.[0] || ''}`.toUpperCase()}
                style={styles.avatar}
              />
            )}
            <TouchableOpacity style={[styles.editAvatarBtn, { backgroundColor: COLORS.primary }]} onPress={handlePickAvatar}>
              <MaterialCommunityIcons name="camera-outline" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          <Text variant="titleLarge" style={[styles.name, { color: theme.colors.onSurface }]}>
            {user ? `${user.first_name} ${user.last_name}` : 'Worker Account'}
          </Text>
          <Text style={[styles.role, { color: theme.colors.onSurfaceVariant }]}>
            {(user?.role || 'worker').toUpperCase()} • {user?.employee_id || 'N/A'}
          </Text>
        </Surface>

        <Surface style={[styles.menuCard, { backgroundColor: theme.colors.surface }]} elevation={1}>
          <List.Accordion
            title={t('profile.personalDetails')}
            description="Phone, Email, Aadhaar & Address"
            left={(props) => <List.Icon {...props} icon="account-details-outline" />}
            style={{ backgroundColor: theme.colors.surface }}
          >
            <Divider />
            <List.Item
              title="Phone Number"
              description={user?.mobile || 'N/A'}
              left={(props) => <List.Icon {...props} icon="phone-outline" />}
            />
            <Divider />
            <List.Item
              title="Email"
              description={user?.email || 'N/A'}
              left={(props) => <List.Icon {...props} icon="email-outline" />}
            />
            <Divider />
            <List.Item
              title="Aadhaar No."
              description={user?.aadhaar || 'N/A'}
              left={(props) => <List.Icon {...props} icon="card-account-details-outline" />}
            />
            <Divider />
            <List.Item
              title="Marital Status"
              description={user?.marital_status || 'N/A'}
              left={(props) => <List.Icon {...props} icon="heart-outline" />}
            />
            <Divider />
            <List.Item
              title="Address"
              description={user?.address || 'N/A'}
              descriptionNumberOfLines={2}
              left={(props) => <List.Icon {...props} icon="map-marker-outline" />}
            />
          </List.Accordion>
          <Divider />
          <List.Item
            title={t('profile.productionReports')}
            description="Daily, Weekly, Monthly & Export"
            left={(props) => <List.Icon {...props} icon="file-chart-outline" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => navigation.getParent()?.navigate('Reports')}
          />
          <Divider />
          <List.Item
            title={t('profile.productionOverview')}
            description="Summary, shifts & top workers"
            left={(props) => <List.Icon {...props} icon="chart-box-outline" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => navigation.getParent()?.navigate('ProductionOverview')}
          />
          <Divider />
          <List.Item
            title="Raw Material & Stock"
            description="Inventory & stock levels"
            left={(props) => <List.Icon {...props} icon="package-variant-closed" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => navigation.getParent()?.navigate('Stock')}
          />
          <Divider />
          <List.Item
            title="Attendance"
            description="Daily worker attendance"
            left={(props) => <List.Icon {...props} icon="calendar-check-outline" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => navigation.getParent()?.navigate('Attendance')}
          />
          <Divider />
          <List.Item
            title="Targets"
            description="Daily & monthly production targets"
            left={(props) => <List.Icon {...props} icon="bullseye-arrow" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => navigation.getParent()?.navigate('Target')}
          />
          <Divider />
          <List.Item
            title="QR Scan"
            description="Scan worker or batch QR"
            left={(props) => <List.Icon {...props} icon="qrcode-scan" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => navigation.getParent()?.navigate('QrScan')}
          />
          <Divider />
          <List.Item
            title="Dispatch & Sales"
            description="Track dispatches & sales"
            left={(props) => <List.Icon {...props} icon="truck-delivery-outline" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => navigation.getParent()?.navigate('Dispatch')}
          />
          <Divider />
          <List.Item
            title="Analytics"
            description="Charts & performance insights"
            left={(props) => <List.Icon {...props} icon="chart-line" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => navigation.getParent()?.navigate('Analytics')}
          />
          <Divider />
          <List.Item
            title={t('profile.paymentManagement')}
            description="Pending, History, Calculator & Receipts"
            left={(props) => <List.Icon {...props} icon="cash-multiple" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => navigation.getParent()?.navigate('Payments')}
          />
          <Divider />
          <List.Item
            title="Settings & Management"
            description="Rates, Users, Sync, Backup & Support"
            left={(props) => <List.Icon {...props} icon="cog-outline" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => navigation.getParent()?.navigate('Settings')}
          />
        </Surface>

        <Button
          mode="outlined"
          icon="logout"
          textColor={COLORS.error}
          style={styles.logoutBtn}
          contentStyle={styles.logoutContent}
          onPress={handleLogout}
        >
          Logout
        </Button>
      </ScrollView>

      <Snackbar visible={!!snack} onDismiss={() => setSnack('')} duration={2000}>
        {snack}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 16,
    paddingTop: 52,
    paddingBottom: 24,
  },
  profileCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 18,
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
    width: 28,
    height: 28,
    borderRadius: 14,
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
  role: {
    color: COLORS.textSecondary,
    marginTop: 4,
    fontSize: 13,
  },
  menuCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
  },
  logoutBtn: {
    borderColor: COLORS.error,
    borderRadius: 10,
  },
  logoutContent: {
    height: 48,
  },
});
