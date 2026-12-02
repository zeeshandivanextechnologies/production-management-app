import React, { useEffect, useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AdminDashboardScreen from '../screens/dashboard/AdminDashboardScreen';
import ApprovalsScreen from '../screens/approvals/ApprovalsScreen';
import LiveMonitorScreen from '../screens/monitor/LiveMonitorScreen';
import PayrollScreen from '../screens/payroll/PayrollScreen';
import MoreMenuScreen from '../screens/more/MoreMenuScreen';
import { COLORS } from '../constants/appTheme';
import { adminApi } from '../services/api';

const Tab = createBottomTabNavigator();

export default function AdminTabNavigator() {
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    adminApi
      .getDashboard()
      .then((res) => setPendingCount(res.pendingApprovals || 0))
      .catch(() => {});
  }, []);
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
        },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={AdminDashboardScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="view-dashboard-outline" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Approvals"
        component={ApprovalsScreen}
        options={{
          tabBarBadge: pendingCount > 0 ? pendingCount : undefined,
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="check-decagram-outline" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Monitor"
        component={LiveMonitorScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="radar" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Payroll"
        component={PayrollScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="cash-multiple" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="More"
        component={MoreMenuScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="dots-grid" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
