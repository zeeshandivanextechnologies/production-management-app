import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Divider, List, Snackbar, Surface, Switch, Text, useTheme } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { COLORS } from '../../constants/appTheme';
import { useAppTheme } from '../../context/ThemeContext';
import { clearToken, userApi } from '../../services/api';

export default function SettingsMenuScreen({ navigation }) {
  const { isDark, toggleDarkMode } = useAppTheme();
  const theme = useTheme();
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState(true);
  const [autoSync, setAutoSync] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const [snackMsg, setSnackMsg] = useState('');

  useEffect(() => {
    userApi
      .checkHealth()
      .then(() => setIsOnline(true))
      .catch(() => setIsOnline(false));
  }, []);

  const handleLogout = async () => {
    await clearToken();
    navigation.getParent()?.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.sectionLabel, { color: isDark ? '#94A3B8' : COLORS.textSecondary }]}>{t('settings.appSettings')}</Text>
        <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={1}>
          <List.Item
            title={t('settings.notifications')}
            description={t('settings.notificationsDesc')}
            left={(props) => <List.Icon {...props} icon="bell-outline" />}
            right={() => (
              <Switch value={notifications} onValueChange={setNotifications} color={COLORS.primary} />
            )}
          />
          <Divider />
          <List.Item
            title={t('settings.darkMode')}
            description={t('settings.darkModeDesc')}
            left={(props) => <List.Icon {...props} icon="theme-light-dark" />}
            right={() => (
              <Switch value={isDark} onValueChange={toggleDarkMode} color={COLORS.primary} />
            )}
          />
          <Divider />
          <List.Item
            title={t('settings.appLanguage')}
            description="English, हिंदी, ગુજરાતી"
            left={(props) => <List.Icon {...props} icon="translate" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => navigation.getParent()?.navigate('LanguageSelection')}
          />
        </Surface>

        <Text style={[styles.sectionLabel, { color: isDark ? '#94A3B8' : COLORS.textSecondary }]}>Production & Users</Text>
        <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={1}>
          <List.Item
            title="Quantity & Rate Settings"
            description="Presets, min/max & rate per 1000"
            left={(props) => <List.Icon {...props} icon="tune" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => navigation.navigate('ProductionSettings')}
          />
          <Divider />
          <List.Item
            title="User Management & Permissions"
            description="Manage supervisors & access"
            left={(props) => <List.Icon {...props} icon="account-cog-outline" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => navigation.navigate('UserManagement')}
          />
          <Divider />
          <List.Item
            title="Activity Logs"
            description="Audit trail of actions"
            left={(props) => <List.Icon {...props} icon="history" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => navigation.navigate('ActivityLogs')}
          />
        </Surface>

        <Text style={[styles.sectionLabel, { color: isDark ? '#94A3B8' : COLORS.textSecondary }]}>Sync & Backup</Text>
        <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={1}>
          <List.Item
            title="Offline / Sync Status"
            description={isOnline ? 'Online • Backend Connected' : 'Offline • Check Server'}
            left={(props) => (
              <List.Icon
                {...props}
                icon={isOnline ? 'cloud-check-outline' : 'cloud-off-outline'}
                color={isOnline ? COLORS.success : COLORS.error}
              />
            )}
            right={() => (
              <Switch value={autoSync} onValueChange={setAutoSync} color={COLORS.success} />
            )}
          />
          <Divider />
          <List.Item
            title="Backup Data"
            description="Save backup to server now"
            left={(props) => <List.Icon {...props} icon="cloud-upload-outline" />}
            onPress={() => {
              userApi
                .triggerBackup()
                .then((res) => setSnackMsg(res?.message || 'Backup completed successfully!'))
                .catch(() => setSnackMsg('Backup failed — check server connection'));
            }}
          />
          <Divider />
          <List.Item
            title="Restore Data"
            description="Restore from latest server backup"
            left={(props) => <List.Icon {...props} icon="cloud-download-outline" />}
            onPress={() => {
              userApi
                .triggerRestore()
                .then((res) => setSnackMsg(res?.message || 'Data restored from latest backup!'))
                .catch(() => setSnackMsg('Restore failed — check server connection'));
            }}
          />
        </Surface>

        <Text style={[styles.sectionLabel, { color: theme.colors.onSurfaceVariant }]}>Support & Info</Text>
        <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={1}>
          <List.Item
            title="Help & Support"
            description="Contact support or view FAQs"
            left={(props) => <List.Icon {...props} icon="help-circle-outline" />}
            onPress={() => setSnackMsg('Support: +91 98765 43210')}
          />
          <Divider />
          <List.Item
            title="About App"
            description="Production Management v1.0.0"
            left={(props) => <List.Icon {...props} icon="information-outline" />}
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

      <Snackbar visible={!!snackMsg} onDismiss={() => setSnackMsg('')} duration={2500}>
        {snackMsg}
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
    paddingBottom: 70,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    marginBottom: 8,
    marginTop: 8,
    marginLeft: 4,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 14,
  },
  logoutBtn: {
    borderColor: COLORS.error,
    borderRadius: 10,
    marginTop: 8,
  },
  logoutContent: {
    height: 48,
  },
});
