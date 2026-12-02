import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Divider, Surface, Text, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

export default function WorkerPaymentDetailsScreen({ route }) {
  const theme = useTheme();
  const initialPayment = route.params?.payment || {
    worker: 'Worker',
    units: 0,
    rate: 0,
    pending: '₹0',
    due: 'Current',
  };
  const [payment, setPayment] = useState(initialPayment);

  useEffect(() => {
    if (initialPayment?.id) {
      userApi
        .getWorkerDetails(initialPayment.id)
        .then((res) => {
          if (res?.stats) {
            setPayment((prev) => ({
              ...prev,
              units: res.stats.totalUnits ?? prev.units,
              rate: res.stats.rate ?? prev.rate,
            }));
          }
        })
        .catch(() => {});
    }
  }, [initialPayment?.id]);

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <Text variant="titleLarge" style={[styles.worker, { color: theme.colors.onSurface }]}>
          {payment.worker}
        </Text>
        <Text style={[styles.sub, { color: theme.colors.onSurfaceVariant }]}>Pending Payment Breakdown</Text>

        <Divider style={styles.divider} />

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Total Units</Text>
          <Text style={[styles.val, { color: theme.colors.onSurface }]}>{payment.units} units</Text>
        </View>
        <Divider />

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Rate per 1000</Text>
          <Text style={[styles.val, { color: theme.colors.onSurface }]}>₹{payment.rate}</Text>
        </View>
        <Divider />

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Due Date</Text>
          <Text style={[styles.val, { color: theme.colors.onSurface }]}>{payment.due}</Text>
        </View>
        <Divider />

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Pending Amount</Text>
          <Text style={[styles.val, styles.amount]}>{payment.pending}</Text>
        </View>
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
  worker: {
    fontWeight: '700',
    color: COLORS.text,
  },
  sub: {
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  divider: {
    marginVertical: 14,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  label: {
    color: COLORS.textSecondary,
  },
  val: {
    fontWeight: '600',
    color: COLORS.text,
  },
  amount: {
    color: '#D97706',
    fontWeight: '700',
    fontSize: 16,
  },
  btn: {
    borderRadius: 10,
    marginTop: 18,
  },
  btnContent: {
    height: 48,
  },
});
