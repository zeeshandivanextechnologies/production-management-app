import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Chip, Surface, Text, TextInput, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';

export default function AddPaymentScreen({ navigation, route }) {
  const theme = useTheme();
  const [worker, setWorker] = useState(route.params?.worker || 'Ramesh Kumar');
  const [amount, setAmount] = useState(route.params?.amount || '1440');
  const [mode, setMode] = useState('Cash');
  const [notes, setNotes] = useState('');

  const handleSave = () => {
    navigation.replace('PaymentReceipt', {
      receipt: {
        worker,
        amount: `₹${amount}`,
        date: '30 Nov 2026',
        mode,
        receiptNo: `REC-${Math.floor(1000 + Math.random() * 9000)}`,
      },
    });
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <Text variant="titleMedium" style={[styles.title, { color: theme.colors.onSurface }]}>
          Record Payment
        </Text>

        <TextInput
          label="Worker Name"
          value={worker}
          onChangeText={setWorker}
          mode="outlined"
          left={<TextInput.Icon icon="account-outline" />}
          style={[styles.input, { backgroundColor: theme.colors.surface }]}
        />

        <TextInput
          label="Amount (₹)"
          value={amount}
          onChangeText={setAmount}
          mode="outlined"
          keyboardType="numeric"
          left={<TextInput.Icon icon="currency-inr" />}
          style={[styles.input, { backgroundColor: theme.colors.surface }]}
        />

        <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Payment Mode</Text>
        <View style={styles.chipRow}>
          {['Cash', 'UPI', 'Bank Transfer'].map((item) => (
            <Chip
              key={item}
              selected={mode === item}
              onPress={() => setMode(item)}
            >
              {item}
            </Chip>
          ))}
        </View>

        <TextInput
          label="Notes (Optional)"
          value={notes}
          onChangeText={setNotes}
          mode="outlined"
          multiline
          style={[styles.input, { backgroundColor: theme.colors.surface }]}
        />

        <Button
          mode="contained"
          icon="check-circle-outline"
          contentStyle={styles.btnContent}
          style={styles.btn}
          onPress={handleSave}
        >
          Confirm Payment
        </Button>
      </Surface>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 16,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
  },
  title: {
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
  },
  input: {
    marginBottom: 12,
    backgroundColor: COLORS.surface,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  btn: {
    borderRadius: 10,
    marginTop: 8,
  },
  btnContent: {
    height: 48,
  },
});
