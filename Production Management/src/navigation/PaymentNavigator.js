import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PaymentDashboardScreen from '../screens/payments/PaymentDashboardScreen';
import WorkerPaymentDetailsScreen from '../screens/payments/WorkerPaymentDetailsScreen';

const Stack = createNativeStackNavigator();

export default function PaymentNavigator() {
  return (
    <Stack.Navigator initialRouteName="PaymentDashboard">
      <Stack.Screen
        name="PaymentDashboard"
        component={PaymentDashboardScreen}
        options={{ title: 'Payments' }}
      />
      <Stack.Screen
        name="WorkerPaymentDetails"
        component={WorkerPaymentDetailsScreen}
        options={{ title: 'Worker Payment Details' }}
      />
    </Stack.Navigator>
  );
}
