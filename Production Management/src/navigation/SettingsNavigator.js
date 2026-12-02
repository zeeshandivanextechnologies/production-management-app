import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SettingsMenuScreen from '../screens/settings/SettingsMenuScreen';
import ProductionSettingsScreen from '../screens/settings/ProductionSettingsScreen';
import UserManagementScreen from '../screens/settings/UserManagementScreen';
import ActivityLogsScreen from '../screens/settings/ActivityLogsScreen';

const Stack = createNativeStackNavigator();

export default function SettingsNavigator() {
  return (
    <Stack.Navigator initialRouteName="SettingsMenu">
      <Stack.Screen
        name="SettingsMenu"
        component={SettingsMenuScreen}
        options={{ title: 'Settings & Management' }}
      />
      <Stack.Screen
        name="ProductionSettings"
        component={ProductionSettingsScreen}
        options={{ title: 'Quantity & Rate Settings' }}
      />
      <Stack.Screen
        name="UserManagement"
        component={UserManagementScreen}
        options={{ title: 'Users & Permissions' }}
      />
      <Stack.Screen
        name="ActivityLogs"
        component={ActivityLogsScreen}
        options={{ title: 'Activity Logs' }}
      />
    </Stack.Navigator>
  );
}
