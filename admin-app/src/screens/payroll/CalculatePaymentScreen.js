import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Surface, Text, TextInput, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';
import { adminApi } from '../../services/api';

export default function CalculatePaymentScreen({ navigation }) {
  const theme = useTheme();
  const [units, setUnits] = useState('10000');
  const [rate, setRate] = useState('120');
  const [deduction, setDeduction] = useState('0');

  useEffect(() => {
    adminApi
      .getRates()
      .then((res) => {
        const defaultRate = res?.rates?.[0]?.rate_per_1000;
        if (defaultRate) setRate(String(Math.round(Number(defaultRate))));
      })
      .catch(() => {});
  }, []);

  const totalEarned = Math.round(((Number(units) || 0) / 1000) * (Number(rate) || 0));
  const netPayable = Math.max(0, totalEarned - (Number(deduction) || 0));

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <Text variant="titleMedium" style={[styles.title, { color: theme.colors.onSurface }]}>
          Payment Calculator
        </Text>

        <TextInput
          label="Total Units Produced"
          value={units}
          onChangeText={setUnits}
          mode="outlined"
          keyboardType="numeric"
          left={<TextInput.Icon icon="numeric" />}
          style={[styles.input, { backgroundColor: theme.colors.surface }]}
        />

        <TextInput
          label="Rate per 1000 Units (₹)"
          value={rate}
          onChangeText={setRate}
          mode="outlined"
          keyboardType="numeric"
          left={<TextInput.Icon icon="currency-inr" />}
          style={[styles.input, { backgroundColor: theme.colors.surface }]}
        />

        <TextInput
          label="Advance / Deduction (₹)"
          value={deduction}
          onChangeText={setDeduction}
          mode="outlined"
          keyboardType="numeric"
          left={<TextInput.Icon icon="minus-circle-outline" />}
          style={[styles.input, { backgroundColor: theme.colors.surface }]}
        />

        <View style={[styles.resultBox, { backgroundColor: theme.colors.background }]}>
          <View style={styles.resultRow}>
            <Text style={[styles.resultLabel, { color: theme.colors.onSurfaceVariant }]}>Gross Amount</Text>
            <Text style={[styles.resultVal, { color: theme.colors.onSurface }]}>₹{totalEarned}</Text>
          </View>
          <View style={styles.resultRow}>
            <Text style={[styles.netLabel, { color: theme.colors.onSurface }]}>Net Payable</Text>
            <Text variant="headlineSmall" style={styles.netVal}>
              ₹{netPayable}
            </Text>
          </View>
        </View>

        <Button
          mode="contained"
          icon="cash-plus"
          contentStyle={styles.btnContent}
          style={styles.btn}
          onPress={() =>
            navigation.navigate('AddPayment', { amount: String(netPayable) })
          }
        >
          Proceed to Pay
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
  resultBox: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 14,
    marginVertical: 12,
    gap: 8,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resultLabel: {
    color: COLORS.textSecondary,
  },
  resultVal: {
    fontWeight: '600',
    color: COLORS.text,
  },
  netLabel: {
    fontWeight: '700',
    color: COLORS.text,
  },
  netVal: {
    fontWeight: '700',
    color: COLORS.primary,
  },
  btn: {
    borderRadius: 10,
    marginTop: 6,
  },
  btnContent: {
    height: 48,
  },
});
