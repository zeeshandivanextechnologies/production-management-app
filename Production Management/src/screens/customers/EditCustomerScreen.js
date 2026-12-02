import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Button, Surface, Text, TextInput, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';

export default function EditCustomerScreen({ navigation, route }) {
  const theme = useTheme();
  const customer = route.params?.customer || {
    name: 'Shree Ganesh Traders',
    phone: '9826011223',
    city: 'Indore',
  };

  const [name, setName] = useState(customer.name);
  const [phone, setPhone] = useState(customer.phone);
  const [city, setCity] = useState(customer.city);

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
          <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Edit Customer Details
          </Text>

          <TextInput
            label="Business / Customer Name"
            value={name}
            onChangeText={setName}
            mode="outlined"
            left={<TextInput.Icon icon="store-outline" />}
            style={[styles.input, { backgroundColor: theme.colors.surface }]}
          />

          <TextInput
            label="Phone Number"
            value={phone}
            onChangeText={setPhone}
            mode="outlined"
            keyboardType="phone-pad"
            maxLength={10}
            left={<TextInput.Icon icon="phone-outline" />}
            style={[styles.input, { backgroundColor: theme.colors.surface }]}
          />

          <TextInput
            label="City"
            value={city}
            onChangeText={setCity}
            mode="outlined"
            left={<TextInput.Icon icon="map-marker-outline" />}
            style={[styles.input, { backgroundColor: theme.colors.surface }]}
          />

          <Button
            mode="contained"
            icon="check-circle-outline"
            contentStyle={styles.btnContent}
            style={styles.btn}
            onPress={() => navigation.goBack()}
          >
            Update Customer
          </Button>
        </Surface>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    padding: 16,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
  },
  sectionTitle: {
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
  },
  input: {
    marginBottom: 12,
    backgroundColor: COLORS.surface,
  },
  btn: {
    borderRadius: 10,
    marginTop: 6,
  },
  btnContent: {
    height: 48,
  },
});
