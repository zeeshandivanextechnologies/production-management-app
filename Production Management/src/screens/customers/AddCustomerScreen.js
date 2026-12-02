import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Button, Surface, Text, TextInput, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';

export default function AddCustomerScreen({ navigation }) {
  const theme = useTheme();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
          <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Customer Information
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

          <TextInput
            label="Address (Optional)"
            value={address}
            onChangeText={setAddress}
            mode="outlined"
            multiline
            style={[styles.input, { backgroundColor: theme.colors.surface }]}
          />

          <Button
            mode="contained"
            icon="content-save-outline"
            contentStyle={styles.btnContent}
            style={styles.btn}
            onPress={() => navigation.goBack()}
          >
            Save Customer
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
