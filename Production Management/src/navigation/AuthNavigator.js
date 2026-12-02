import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from '../screens/auth/SplashScreen';
import LanguageSelectionScreen from '../screens/auth/LanguageSelectionScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import OtpVerificationScreen from '../screens/auth/OtpVerificationScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import ResetPasswordScreen from '../screens/auth/ResetPasswordScreen';
import MainTabNavigator from './MainTabNavigator';
import CustomerNavigator from './CustomerNavigator';
import ReportsScreen from '../screens/reports/ReportsScreen';
import PaymentNavigator from './PaymentNavigator';
import SettingsNavigator from './SettingsNavigator';
import StockDashboardScreen from '../screens/extra/StockDashboardScreen';
import AttendanceScreen from '../screens/extra/AttendanceScreen';
import TargetScreen from '../screens/extra/TargetScreen';
import QrScanScreen from '../screens/extra/QrScanScreen';
import DispatchSalesScreen from '../screens/extra/DispatchSalesScreen';
import AnalyticsDashboardScreen from '../screens/extra/AnalyticsDashboardScreen';
import ProductionOverviewScreen from '../screens/dashboard/ProductionOverviewScreen';

const Stack = createNativeStackNavigator();

export default function AuthNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="LanguageSelection" component={LanguageSelectionScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="OtpVerification" component={OtpVerificationScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen name="Customers" component={CustomerNavigator} />
      <Stack.Screen
        name="Reports"
        component={ReportsScreen}
        options={{ headerShown: true, title: 'Reports' }}
      />
      <Stack.Screen name="Payments" component={PaymentNavigator} />
      <Stack.Screen name="Settings" component={SettingsNavigator} />
      <Stack.Screen name="Stock" component={StockDashboardScreen} options={{ headerShown: true, title: 'Raw Material / Stock' }} />
      <Stack.Screen name="Attendance" component={AttendanceScreen} options={{ headerShown: true, title: 'Attendance' }} />
      <Stack.Screen name="Target" component={TargetScreen} options={{ headerShown: true, title: 'Targets' }} />
      <Stack.Screen name="QrScan" component={QrScanScreen} options={{ headerShown: true, title: 'QR Scan' }} />
      <Stack.Screen name="Dispatch" component={DispatchSalesScreen} options={{ headerShown: true, title: 'Dispatch / Sales' }} />
      <Stack.Screen name="Analytics" component={AnalyticsDashboardScreen} options={{ headerShown: true, title: 'Analytics' }} />
      <Stack.Screen name="ProductionOverview" component={ProductionOverviewScreen} options={{ headerShown: true, title: 'Production Overview' }} />
    </Stack.Navigator>
  );
}
