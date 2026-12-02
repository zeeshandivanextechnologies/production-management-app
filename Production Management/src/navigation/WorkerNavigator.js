import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import WorkerListScreen from '../screens/workers/WorkerListScreen';
import AddWorkerScreen from '../screens/workers/AddWorkerScreen';
import WorkerDetailsScreen from '../screens/workers/WorkerDetailsScreen';
import EditWorkerScreen from '../screens/workers/EditWorkerScreen';

const Stack = createNativeStackNavigator();

export default function WorkerNavigator() {
  return (
    <Stack.Navigator initialRouteName="WorkerList">
      <Stack.Screen
        name="WorkerList"
        component={WorkerListScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddWorker"
        component={AddWorkerScreen}
        options={{ title: 'Add Worker' }}
      />
      <Stack.Screen
        name="WorkerDetails"
        component={WorkerDetailsScreen}
        options={{ title: 'Worker Details' }}
      />
      <Stack.Screen
        name="EditWorker"
        component={EditWorkerScreen}
        options={{ title: 'Edit Worker' }}
      />
    </Stack.Navigator>
  );
}
