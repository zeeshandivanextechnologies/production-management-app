import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DailyEntryDashboardScreen from '../screens/entry/DailyEntryDashboardScreen';
import SelectWorkerScreen from '../screens/entry/SelectWorkerScreen';
import QuantityEntryScreen from '../screens/entry/QuantityEntryScreen';
import QualityCheckScreen from '../screens/entry/QualityCheckScreen';
import EntryPreviewScreen from '../screens/entry/EntryPreviewScreen';
import EntrySuccessScreen from '../screens/entry/EntrySuccessScreen';
import EntryDetailsScreen from '../screens/entry/EntryDetailsScreen';
import EditEntryScreen from '../screens/entry/EditEntryScreen';

const Stack = createNativeStackNavigator();

export default function EntryNavigator() {
  return (
    <Stack.Navigator initialRouteName="DailyEntryDashboard">
      <Stack.Screen
        name="DailyEntryDashboard"
        component={DailyEntryDashboardScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="SelectWorker"
        component={SelectWorkerScreen}
        options={{ title: 'Select Worker' }}
      />
      <Stack.Screen
        name="QuantityEntry"
        component={QuantityEntryScreen}
        options={{ title: 'Quantity Entry' }}
      />
      <Stack.Screen
        name="QualityCheck"
        component={QualityCheckScreen}
        options={{ title: 'Quality Check' }}
      />
      <Stack.Screen
        name="EntryPreview"
        component={EntryPreviewScreen}
        options={{ title: 'Confirm Entry' }}
      />
      <Stack.Screen
        name="EntrySuccess"
        component={EntrySuccessScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="EntryDetails"
        component={EntryDetailsScreen}
        options={{ title: 'Entry Details' }}
      />
      <Stack.Screen
        name="EditEntry"
        component={EditEntryScreen}
        options={{ title: 'Edit Entry' }}
      />
    </Stack.Navigator>
  );
}
