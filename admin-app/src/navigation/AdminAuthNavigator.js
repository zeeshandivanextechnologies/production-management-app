import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdminLoginScreen from '../screens/auth/AdminLoginScreen';
import AdminRegisterScreen from '../screens/auth/AdminRegisterScreen';
import AdminOtpScreen from '../screens/auth/AdminOtpScreen';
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

const Stack = createNativeStackNavigator();

export default function AdminAuthNavigator() {
  return (
    <Stack.Navigator initialRouteName="AdminLogin" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminLogin" component={AdminLoginScreen} />
      <Stack.Screen name="AdminRegister" component={AdminRegisterScreen} />
      <Stack.Screen name="AdminOtp" component={AdminOtpScreen} />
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
    </Stack.Navigator>
  );
}
