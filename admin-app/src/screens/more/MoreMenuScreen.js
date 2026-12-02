import React, { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Button, Dialog, Divider, List, Portal, Surface, Text } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';
import { clearToken } from '../../services/api';

const MENU_ITEMS = [
  { title: 'My Profile', desc: 'Boss account details & logout', icon: 'account-circle-outline', route: 'AdminProfile' },
  { title: 'Admin Management', desc: 'View & manage all Admins', icon: 'shield-crown-outline', route: 'AdminManagement' },
  { title: 'User Management', desc: 'Add, permissions, devices & performance', icon: 'account-tie-outline', route: 'MunshiManagement' },
  { title: 'Worker Master Control', desc: 'KYC, bulk import, ID cards & blacklist', icon: 'account-group-outline', route: 'WorkerMaster' },
  { title: 'Rate & Wage Control', desc: 'Default, grade-wise & custom rates', icon: 'currency-inr', route: 'RateControl' },
  { title: 'Stock & Raw Material', desc: 'Tendu patta, tambaku, yield & wastage', icon: 'package-variant', route: 'StockAdmin' },
  { title: 'Dispatch & Sales', desc: 'Customers, bills & receivables', icon: 'truck-delivery-outline', route: 'DispatchAdmin' },
  { title: 'Reports & Analytics', desc: 'P&L, expenses, PDF/Excel export', icon: 'file-chart-outline', route: 'ReportsAnalytics' },
  { title: 'Audit & Security', desc: 'Audit logs, security alerts & month lock', icon: 'shield-lock-outline', route: 'AuditSecurity' },
  { title: 'Admin Settings', desc: 'Factory profile, backup, multi-branch', icon: 'cog-outline', route: 'AdminSettings' },
];

export default function MoreMenuScreen({ navigation }) {
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);

  const handleLogout = async () => {
    setLogoutModalVisible(false);
    await clearToken().catch(() => {});
    navigation.getParent()?.reset({
      index: 0,
      routes: [{ name: 'AdminLogin' }],
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text variant="headlineSmall" style={styles.title}>
        More Controls
      </Text>
      <Text style={styles.subtitle}>Owner Management Modules</Text>

      <Surface style={styles.card} elevation={1}>
        {MENU_ITEMS.map((item, idx) => (
          <React.Fragment key={item.route}>
            <List.Item
              title={item.title}
              description={item.desc}
              left={(props) => <List.Icon {...props} icon={item.icon} />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
              onPress={() => navigation.getParent()?.navigate(item.route)}
            />
            {idx < MENU_ITEMS.length - 1 && <Divider />}
          </React.Fragment>
        ))}
      </Surface>

      <Button
        mode="outlined"
        icon="logout"
        textColor={COLORS.error}
        style={styles.logoutBtn}
        contentStyle={styles.logoutContent}
        onPress={() => setLogoutModalVisible(true)}
      >
        Logout
      </Button>

      <Portal>
        <Dialog visible={logoutModalVisible} onDismiss={() => setLogoutModalVisible(false)}>
          <Dialog.Title>Confirm Logout</Dialog.Title>
          <Dialog.Content>
            <Text>Are you sure you want to logout from Admin App?</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setLogoutModalVisible(false)}>Cancel</Button>
            <Button textColor={COLORS.error} onPress={handleLogout}>
              Logout
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingTop: 52, paddingBottom: 28 },
  title: { fontWeight: '700', color: COLORS.text },
  subtitle: { color: COLORS.textSecondary, marginTop: 2, marginBottom: 16 },
  card: { backgroundColor: COLORS.surface, borderRadius: 16, overflow: 'hidden', marginBottom: 20 },
  logoutBtn: { borderColor: COLORS.error, borderRadius: 10 },
  logoutContent: { height: 48 },
});
