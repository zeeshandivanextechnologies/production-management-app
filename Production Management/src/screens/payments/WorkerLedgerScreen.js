import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Card, Surface, Text, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';

const LEDGER = [
  { id: '1', date: '30 Nov', title: 'Production (1500 units)', type: 'credit', amount: '+₹180', balance: '₹1,440' },
  { id: '2', date: '29 Nov', title: 'Advance Given', type: 'debit', amount: '-₹500', balance: '₹1,260' },
  { id: '3', date: '28 Nov', title: 'Production (2000 units)', type: 'credit', amount: '+₹240', balance: '₹1,760' },
];

export default function WorkerLedgerScreen() {
  const theme = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Surface style={[styles.topCard, { backgroundColor: theme.colors.surface }]} elevation={1}>
        <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Ramesh Kumar • Net Balance</Text>
        <Text variant="headlineMedium" style={styles.balance}>
          ₹1,440
        </Text>
      </Surface>

      <FlatList
        data={LEDGER}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Card style={[styles.card, { backgroundColor: theme.colors.surface }]} mode="elevated">
            <Card.Content style={styles.row}>
              <View>
                <Text variant="titleSmall" style={[styles.title, { color: theme.colors.onSurface }]}>
                  {item.title}
                </Text>
                <Text style={[styles.date, { color: theme.colors.onSurfaceVariant }]}>{item.date}</Text>
              </View>
              <View style={styles.right}>
                <Text
                  style={[
                    styles.amount,
                    { color: item.type === 'credit' ? COLORS.success : COLORS.error },
                  ]}
                >
                  {item.amount}
                </Text>
                <Text style={[styles.bal, { color: theme.colors.onSurfaceVariant }]}>Bal: {item.balance}</Text>
              </View>
            </Card.Content>
          </Card>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  topCard: {
    backgroundColor: COLORS.surface,
    margin: 16,
    padding: 18,
    borderRadius: 14,
    alignItems: 'center',
  },
  label: { color: COLORS.textSecondary, fontSize: 13 },
  balance: { fontWeight: '700', color: COLORS.primary, marginTop: 4 },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  card: { backgroundColor: COLORS.surface, borderRadius: 12, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontWeight: '600', color: COLORS.text },
  date: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  right: { alignItems: 'flex-end' },
  amount: { fontWeight: '700', fontSize: 15 },
  bal: { color: COLORS.textSecondary, fontSize: 11, marginTop: 2 },
});
