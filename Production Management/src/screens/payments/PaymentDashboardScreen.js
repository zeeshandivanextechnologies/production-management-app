import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Card, Chip, FAB, Surface, Text, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

export default function PaymentDashboardScreen({ navigation }) {
  const theme = useTheme();
  const [tab, setTab] = useState('Pending');
  const [pendingTotal, setPendingTotal] = useState('₹0');
  const [paidTotal, setPaidTotal] = useState('₹0');
  const [pendingList, setPendingList] = useState([]);
  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userApi
      .getPayments()
      .then((res) => {
        setPendingTotal(res?.pendingTotal || '₹0');
        setPaidTotal(res?.paidTotal || '₹0');
        setPendingList(res?.pendingList || []);
        setHistoryList(res?.historyList || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <View style={styles.summaryRow}>
          <Surface style={[styles.summaryBox, { backgroundColor: theme.colors.surface }]} elevation={1}>
            <Text variant="titleLarge" style={styles.pendingVal}>
              {pendingTotal}
            </Text>
            <Text style={[styles.summaryLabel, { color: theme.colors.onSurfaceVariant }]}>Pending Payments</Text>
          </Surface>
          <Surface style={[styles.summaryBox, { backgroundColor: theme.colors.surface }]} elevation={1}>
            <Text variant="titleLarge" style={styles.paidVal}>
              {paidTotal}
            </Text>
            <Text style={[styles.summaryLabel, { color: theme.colors.onSurfaceVariant }]}>Paid Total</Text>
          </Surface>
        </View>

        {/* <Button
          mode="outlined"
          icon="calculator-variant-outline"
          style={styles.calcBtn}
          onPress={() => navigation.navigate('CalculatePayment')}
        >
          Calculate Payment
        </Button> */}

        <View style={styles.chipRow}>
          {['Pending', 'History'].map((item) => (
            <Chip
              key={item}
              selected={tab === item}
              onPress={() => setTab(item)}
              style={styles.chip}
            >
              {item === 'Pending' ? 'Pending Payments' : 'Payment History'}
            </Chip>
          ))}
        </View>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={theme.colors.primary} />
      ) : tab === 'Pending' ? (
        <FlatList
          data={pendingList}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <Card
              style={[styles.card, { backgroundColor: theme.colors.surface }]}
              mode="elevated"
              onPress={() => navigation.navigate('WorkerPaymentDetails', { payment: item })}
            >
              <Card.Content style={styles.cardRow}>
                <View>
                  <Text variant="titleSmall" style={[styles.workerName, { color: theme.colors.onSurface }]}>
                    {item.worker}
                  </Text>
                  <Text style={[styles.meta, { color: theme.colors.onSurfaceVariant }]}>
                    {item.units} units • Due: {item.due}
                  </Text>
                </View>
                <Text variant="titleMedium" style={styles.pendingAmount}>
                  {item.pending}
                </Text>
              </Card.Content>
            </Card>
          )}
        />
      ) : (
        <FlatList
          data={historyList}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <Card
              style={[styles.card, { backgroundColor: theme.colors.surface }]}
              mode="elevated"
              onPress={() => navigation.navigate('PaymentReceipt', { receipt: item })}
            >
              <Card.Content style={styles.cardRow}>
                <View>
                  <Text variant="titleSmall" style={[styles.workerName, { color: theme.colors.onSurface }]}>
                    {item.worker}
                  </Text>
                  <Text style={[styles.meta, { color: theme.colors.onSurfaceVariant }]}>
                    {item.date} • {item.mode} • {item.receiptNo}
                  </Text>
                </View>
                <Text variant="titleMedium" style={styles.paidAmount}>
                  {item.amount}
                </Text>
              </Card.Content>
            </Card>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    padding: 16,
    paddingBottom: 6,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  summaryBox: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
  },
  pendingVal: {
    fontWeight: '700',
    color: '#D97706',
  },
  paidVal: {
    fontWeight: '700',
    color: COLORS.success,
  },
  summaryLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  calcBtn: {
    borderRadius: 10,
    marginBottom: 12,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    borderRadius: 20,
  },
  listContent: {
    padding: 16,
    paddingBottom: 90,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    marginBottom: 12,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  workerName: {
    fontWeight: '700',
    color: COLORS.text,
  },
  meta: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  pendingAmount: {
    fontWeight: '700',
    color: '#D97706',
  },
  paidAmount: {
    fontWeight: '700',
    color: COLORS.success,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: COLORS.primary,
  },
});
