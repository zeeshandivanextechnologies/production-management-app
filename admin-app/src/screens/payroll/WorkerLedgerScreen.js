import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native';
import { ActivityIndicator, Card, Divider, List, Menu, Surface, Text, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';
import { adminApi } from '../../services/api';

export default function WorkerLedgerScreen() {
  const theme = useTheme();
  const [workers, setWorkers] = useState([]);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [ledger, setLedger] = useState([]);
  const [netBalance, setNetBalance] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getUsers('', 'true')
      .then((res) => {
        const list = (res?.users || []).filter((u) => u.role === 'worker');
        setWorkers(list);
        if (list.length > 0) setSelectedWorker(list[0]);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedWorker?.id) return;
    setLoading(true);
    const month = new Date().toISOString().slice(0, 7);
    adminApi
      .getWorkerSummary(selectedWorker.id, month)
      .then((res) => {
        setNetBalance(Math.round(Number(res?.pending || 0)));
        const entries = (res?.entries || []).map((e) => ({
          id: String(e.id),
          date: e.entry_date ? new Date(e.entry_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '',
          title: `Production (${e.qty_total || 0} units)`,
          type: 'credit',
          amount: `+₹${Math.round(Number(e.amount || 0))}`,
          balance: `₹${Math.round(Number(res?.pending || 0))}`,
        }));
        setLedger(entries);
      })
      .catch(() => setLedger([]))
      .finally(() => setLoading(false));
  }, [selectedWorker?.id]);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <Menu
          visible={menuVisible}
          onDismiss={() => setMenuVisible(false)}
          style={{ left: 16, right: 16 }}
          contentStyle={{ width: '100%' }}
          anchor={
            <TouchableOpacity onPress={() => setMenuVisible(true)} activeOpacity={0.8}>
              <Surface style={{ backgroundColor: theme.colors.surface, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }} elevation={1}>
                <Text style={{ color: theme.colors.onSurface, fontWeight: '600' }}>
                  {selectedWorker ? `${selectedWorker.first_name} ${selectedWorker.last_name}` : 'Select Worker'}
                </Text>
                <List.Icon icon="chevron-down" />
              </Surface>
            </TouchableOpacity>
          }
        >
          {workers.map((w, idx) => (
            <React.Fragment key={w.id}>
              <Menu.Item
                title={`${w.first_name} ${w.last_name}`}
                onPress={() => {
                  setSelectedWorker(w);
                  setMenuVisible(false);
                }}
              />
              {idx < workers.length - 1 && <Divider />}
            </React.Fragment>
          ))}
        </Menu>
      </View>

      <Surface style={[styles.topCard, { backgroundColor: theme.colors.surface }]} elevation={1}>
        <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>
          {selectedWorker ? `${selectedWorker.first_name} ${selectedWorker.last_name}` : 'Worker'} • Net Balance
        </Text>
        <Text variant="headlineMedium" style={styles.balance}>
          ₹{netBalance.toLocaleString('en-IN')}
        </Text>
      </Surface>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 30 }} color={COLORS.primary} />
      ) : (
        <FlatList
          data={ledger}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={{ textAlign: 'center', marginTop: 24, color: theme.colors.onSurfaceVariant }}>
              No ledger entries for this month.
            </Text>
          }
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
      )}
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
