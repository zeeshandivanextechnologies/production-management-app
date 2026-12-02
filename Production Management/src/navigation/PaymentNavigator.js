import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PaymentDashboardScreen from '../screens/payments/PaymentDashboardScreen';
import WorkerPaymentDetailsScreen from '../screens/payments/WorkerPaymentDetailsScreen';
import CalculatePaymentScreen from '../screens/payments/CalculatePaymentScreen';
import AddPaymentScreen from '../screens/payments/AddPaymentScreen';
import PaymentReceiptScreen from '../screens/payments/PaymentReceiptScreen';
import AdvanceScreen from '../screens/payments/AdvanceScreen';
import DeductionScreen from '../screens/payments/DeductionScreen';
import WorkerLedgerScreen from '../screens/payments/WorkerLedgerScreen';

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
      <Stack.Screen
        name="CalculatePayment"
        component={CalculatePaymentScreen}
        options={{ title: 'Calculate Payment' }}
      />
      <Stack.Screen
        name="AddPayment"
        component={AddPaymentScreen}
        options={{ title: 'Add Payment' }}
      />
      <Stack.Screen
        name="PaymentReceipt"
        component={PaymentReceiptScreen}
        options={{ title: 'Payment Receipt' }}
      />
      <Stack.Screen
        name="Advance"
        component={AdvanceScreen}
        options={{ title: 'Advance / Udhaar' }}
      />
      <Stack.Screen
        name="Deduction"
        component={DeductionScreen}
        options={{ title: 'Deduction' }}
      />
      <Stack.Screen
        name="WorkerLedger"
        component={WorkerLedgerScreen}
        options={{ title: 'Worker Ledger (Khata)' }}
      />
    </Stack.Navigator>
  );
}
