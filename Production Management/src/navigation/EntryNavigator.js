import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DailyEntryDashboardScreen from '../screens/entry/DailyEntryDashboardScreen';
import EntryDetailsScreen from '../screens/entry/EntryDetailsScreen';

const Stack = createNativeStackNavigator();

export default function EntryNavigator() {
  return (
    <Stack.Navigator initialRouteName="DailyEntryDashboard">
      <Stack.Screen
        name="DailyEntryDashboard"
        component={DailyEntryDashboardScreen}
        options={{ title: 'Daily Entry' }}
      />
      <Stack.Screen
        name="EntryDetails"
        component={EntryDetailsScreen}
        options={{ title: 'Entry Details' }}
      />
    </Stack.Navigator>
  );
}
