import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Divider, Surface, Text, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

export default function HistoryEntryDetailsScreen({ route }) {
  const theme = useTheme();
  const initialEntry = route.params?.entry || {
    worker: 'Worker',
    date: '-',
    shift: 'Morning',
    qty: 0,
    amount: '₹0',
    status: 'Confirmed',
  };
  const [entry, setEntry] = useState(initialEntry);

  useEffect(() => {
    if (initialEntry?.id) {
      userApi
        .getEntryDetails(initialEntry.id)
        .then((res) => {
          if (res?.entry) setEntry(res.entry);
        })
        .catch(() => {});
    }
  }, [initialEntry?.id]);

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <View style={styles.topRow}>
          <Text variant="titleLarge" style={[styles.worker, { color: theme.colors.onSurface }]}>
            {entry.worker}
          </Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{entry.status}</Text>
          </View>
        </View>

        <Divider style={styles.divider} />

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Date</Text>
          <Text style={[styles.val, { color: theme.colors.onSurface }]}>{entry.date}</Text>
        </View>
        <Divider />

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Shift</Text>
          <Text style={[styles.val, { color: theme.colors.onSurface }]}>{entry.shift} Shift</Text>
        </View>
        <Divider />

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Quantity</Text>
          <Text style={[styles.val, { color: theme.colors.onSurface }]}>{entry.qty} units</Text>
        </View>
        <Divider />

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Payable Amount</Text>
          <Text style={[styles.val, styles.amount]}>{entry.amount}</Text>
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
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  worker: {
    fontWeight: '700',
    color: COLORS.text,
  },
  badge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeText: {
    color: COLORS.success,
    fontWeight: '700',
    fontSize: 12,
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
    color: COLORS.primary,
    fontWeight: '700',
  },
});
