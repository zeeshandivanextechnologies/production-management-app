import React, { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Button, Dialog, Divider, List, Portal, Surface, Text } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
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

const PAYMENT_ITEMS = [
  { title: 'Add Payment', desc: 'Record a new worker payment', icon: 'cash-plus', route: 'AddPayment' },
  { title: 'Worker Advance', desc: 'Manage worker advances', icon: 'cash-fast', route: 'Advance' },
  { title: 'Calculate Payment', desc: 'Calculate units & payable amount', icon: 'calculator-variant-outline', route: 'CalculatePayment' },
  { title: 'Deductions', desc: 'Manage worker deductions', icon: 'cash-minus', route: 'Deduction' },
  { title: 'Payment Receipt', desc: 'View & share payment receipts', icon: 'receipt-text-outline', route: 'PaymentReceipt' },
  { title: 'Worker Ledger', desc: 'Detailed worker payment ledger', icon: 'book-open-outline', route: 'WorkerLedger' },
];

export default function MoreMenuScreen({ navigation }) {
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);

  const handleLogout = async () => {
    setLogoutModalVisible(false);
    await clearToken().catch(() => {});
    await AsyncStorage.removeItem('admin_otp_logged_in').catch(() => {});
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
        <Divider />
        <List.Accordion
          title="Payment Tools"
          description="Add, Advance, Calculate, Deductions, Receipt & Ledger"
          left={(props) => <List.Icon {...props} icon="cash-multiple" />}
          style={{ backgroundColor: '#FFFFFF' }}
        >
          {PAYMENT_ITEMS.map((item) => (
            <React.Fragment key={item.route}>
              <Divider />
              <List.Item
                title={item.title}
                description={item.desc}
                left={(props) => <List.Icon {...props} icon={item.icon} />}
                right={(props) => <List.Icon {...props} icon="chevron-right" />}
                onPress={() => navigation.getParent()?.navigate(item.route)}
              />
            </React.Fragment>
          ))}
        </List.Accordion>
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
