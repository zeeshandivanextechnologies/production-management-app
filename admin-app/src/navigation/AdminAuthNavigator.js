import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdminLoginScreen from '../screens/auth/AdminLoginScreen';
import AdminRegisterScreen from '../screens/auth/AdminRegisterScreen';
import AdminOtpScreen from '../screens/auth/AdminOtpScreen';
import SetMpinScreen from '../screens/auth/SetMpinScreen';
import FactorySelectScreen from '../screens/auth/FactorySelectScreen';
import AdminTabNavigator from './AdminTabNavigator';
import NotificationsCenterScreen from '../screens/dashboard/NotificationsCenterScreen';
import {
  AdminManagementScreen,
  MunshiManagementScreen,
  WorkerMasterScreen,
  RateControlScreen,
  StockAdminScreen,
  DispatchAdminScreen,
  ReportsAnalyticsScreen,
  AuditSecurityScreen,
  AdminSettingsScreen,
} from '../screens/more/AdminModuleScreens';
import CreateBranchScreen from '../screens/more/CreateBranchScreen';
import AdminProfileScreen from '../screens/more/AdminProfileScreen';
import AddPaymentScreen from '../screens/payroll/AddPaymentScreen';
import AdvanceScreen from '../screens/payroll/AdvanceScreen';
import CalculatePaymentScreen from '../screens/payroll/CalculatePaymentScreen';
import DeductionScreen from '../screens/payroll/DeductionScreen';
import PaymentReceiptScreen from '../screens/payroll/PaymentReceiptScreen';
import WorkerLedgerScreen from '../screens/payroll/WorkerLedgerScreen';
import SelectWorkerScreen from '../screens/monitor/SelectWorkerScreen';
import QuantityEntryScreen from '../screens/monitor/QuantityEntryScreen';
import QualityCheckScreen from '../screens/monitor/QualityCheckScreen';
import EntryPreviewScreen from '../screens/monitor/EntryPreviewScreen';
import EntrySuccessScreen from '../screens/monitor/EntrySuccessScreen';
import EditEntryScreen from '../screens/monitor/EditEntryScreen';

const Stack = createNativeStackNavigator();

export default function AdminAuthNavigator() {
  return (
    <Stack.Navigator initialRouteName="AdminLogin" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminLogin" component={AdminLoginScreen} />
      <Stack.Screen name="AdminRegister" component={AdminRegisterScreen} />
      <Stack.Screen name="AdminOtp" component={AdminOtpScreen} />
      <Stack.Screen name="SetMpin" component={SetMpinScreen} />
      <Stack.Screen name="FactorySelect" component={FactorySelectScreen} />
      <Stack.Screen name="AdminTabs" component={AdminTabNavigator} />
      <Stack.Screen name="NotificationsCenter" component={NotificationsCenterScreen} options={{ headerShown: true, title: 'Notifications Center' }} />
      <Stack.Screen name="AdminManagement" component={AdminManagementScreen} options={{ headerShown: true, title: 'Admin Management' }} />
      <Stack.Screen name="MunshiManagement" component={MunshiManagementScreen} options={{ headerShown: true, title: ' User Management' }} />
      <Stack.Screen name="WorkerMaster" component={WorkerMasterScreen} options={{ headerShown: true, title: 'Worker Master Control' }} />
      <Stack.Screen name="RateControl" component={RateControlScreen} options={{ headerShown: true, title: 'Rate & Wage Control' }} />
      <Stack.Screen name="StockAdmin" component={StockAdminScreen} options={{ headerShown: true, title: 'Stock & Raw Material' }} />
      <Stack.Screen name="DispatchAdmin" component={DispatchAdminScreen} options={{ headerShown: true, title: 'Dispatch & Sales' }} />
      <Stack.Screen name="ReportsAnalytics" component={ReportsAnalyticsScreen} options={{ headerShown: true, title: 'Reports & Analytics' }} />
      <Stack.Screen name="AuditSecurity" component={AuditSecurityScreen} options={{ headerShown: true, title: 'Audit & Security' }} />
      <Stack.Screen name="AdminSettings" component={AdminSettingsScreen} options={{ headerShown: true, title: 'Admin Settings' }} />
      <Stack.Screen name="CreateBranch" component={CreateBranchScreen} options={{ headerShown: true, title: 'Create Branch' }} />
      <Stack.Screen name="AdminProfile" component={AdminProfileScreen} options={{ headerShown: true, title: 'Admin Profile' }} />
      <Stack.Screen name="AddPayment" component={AddPaymentScreen} options={{ headerShown: true, title: 'Add Payment' }} />
      <Stack.Screen name="Advance" component={AdvanceScreen} options={{ headerShown: true, title: 'Worker Advance' }} />
      <Stack.Screen name="CalculatePayment" component={CalculatePaymentScreen} options={{ headerShown: true, title: 'Calculate Payment' }} />
      <Stack.Screen name="Deduction" component={DeductionScreen} options={{ headerShown: true, title: 'Deduction' }} />
      <Stack.Screen name="PaymentReceipt" component={PaymentReceiptScreen} options={{ headerShown: true, title: 'Payment Receipt' }} />
      <Stack.Screen name="WorkerLedger" component={WorkerLedgerScreen} options={{ headerShown: true, title: 'Worker Ledger' }} />
      <Stack.Screen name="SelectWorker" component={SelectWorkerScreen} options={{ headerShown: true, title: 'Select Worker' }} />
      <Stack.Screen name="QuantityEntry" component={QuantityEntryScreen} options={{ headerShown: true, title: 'Quantity Entry' }} />
      <Stack.Screen name="QualityCheck" component={QualityCheckScreen} options={{ headerShown: true, title: 'Quality Check' }} />
      <Stack.Screen name="EntryPreview" component={EntryPreviewScreen} options={{ headerShown: true, title: 'Entry Preview' }} />
      <Stack.Screen name="EntrySuccess" component={EntrySuccessScreen} options={{ headerShown: false }} />
      <Stack.Screen name="EditEntry" component={EditEntryScreen} options={{ headerShown: true, title: 'Edit Entry' }} />
    </Stack.Navigator>
  );
}
