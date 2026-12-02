import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ProductionHistoryScreen from '../screens/history/ProductionHistoryScreen';
import HistoryEntryDetailsScreen from '../screens/history/HistoryEntryDetailsScreen';

const Stack = createNativeStackNavigator();

export default function HistoryNavigator() {
  return (
    <Stack.Navigator initialRouteName="ProductionHistory">
      <Stack.Screen
        name="ProductionHistory"
        component={ProductionHistoryScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="HistoryEntryDetails"
        component={HistoryEntryDetailsScreen}
        options={{ title: 'Production Entry Details' }}
      />
    </Stack.Navigator>
  );
}
