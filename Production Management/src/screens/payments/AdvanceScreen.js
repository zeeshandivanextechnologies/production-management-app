import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Chip, Surface, Text, TextInput, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';

export default function AdvanceScreen({ navigation }) {
  const theme = useTheme();
  const [worker, setWorker] = useState('Ramesh Kumar');
  const [amount, setAmount] = useState('500');
  const [reason, setReason] = useState('');
  const [recovery, setRecovery] = useState('Installments');

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <Text variant="titleMedium" style={[styles.title, { color: theme.colors.onSurface }]}>
          Give Advance / Udhaar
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
          label="Advance Amount (₹)"
          value={amount}
          onChangeText={setAmount}
          mode="outlined"
          keyboardType="numeric"
          left={<TextInput.Icon icon="currency-inr" />}
          style={[styles.input, { backgroundColor: theme.colors.surface }]}
        />

        <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Recovery Plan</Text>
        <View style={styles.chipRow}>
          {['One-time', 'Installments'].map((item) => (
            <Chip
              key={item}
              selected={recovery === item}
              onPress={() => setRecovery(item)}
            >
              {item}
            </Chip>
          ))}
        </View>

        <TextInput
          label="Reason (Optional)"
          value={reason}
          onChangeText={setReason}
          mode="outlined"
          multiline
          style={[styles.input, { backgroundColor: theme.colors.surface }]}
        />

        <Button
          mode="contained"
          icon="check-circle-outline"
          contentStyle={styles.btnContent}
          style={styles.btn}
          onPress={() => navigation.goBack()}
        >
          Save Advance
        </Button>
      </Surface>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16 },
  card: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 20 },
  title: { fontWeight: '700', color: COLORS.text, marginBottom: 16 },
  input: { marginBottom: 12, backgroundColor: COLORS.surface },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 8 },
  chipRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  btn: { borderRadius: 10, marginTop: 6 },
  btnContent: { height: 48 },
});
