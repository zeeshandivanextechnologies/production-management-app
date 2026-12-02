import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Modal, RefreshControl, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Avatar, Button, Card, Chip, Snackbar, Surface, Text } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';
import { adminApi, getSelectedBranch } from '../../services/api';

export default function PayrollScreen() {
  const [workers, setWorkers] = useState([]);
  const [totalPayable, setTotalPayable] = useState(0);
  const [totalPaid, setTotalPaid] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [payTarget, setPayTarget] = useState(null);
  const [payMode, setPayMode] = useState('Cash');
  const [snack, setSnack] = useState('');

  const loadPayroll = useCallback(async () => {
    try {
      const b = await getSelectedBranch();
      const res = await adminApi.getPayroll(b?.id || '');
      setWorkers(res.workers || []);
      setTotalPayable(res.totalPayable || 0);
      setTotalPaid(res.totalPaid || 0);
    } catch (e) {
      console.warn('Payroll error:', e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadPayroll();
  }, [loadPayroll]);

  const handlePayWorker = async () => {
    if (!payTarget || payTarget.net <= 0) return;
    try {
      await adminApi.payWorker({ worker_id: payTarget.id, amount: payTarget.net, mode: payMode });
      setSnack(`Paid ₹${payTarget.net} to ${payTarget.first_name} via ${payMode}!`);
      setPayTarget(null);
      loadPayroll();
    } catch (e) {
      setSnack(e.message);
    }
  };

  const handleBulkPay = async () => {
    const pendingWorkers = workers.filter((w) => w.net > 0);
    if (pendingWorkers.length === 0) {
      setSnack('No pending payments!');
      return;
    }
    try {
      for (const w of pendingWorkers) {
        await adminApi.payWorker({ worker_id: w.id, amount: w.net, mode: 'Cash' });
      }
      setSnack(`Bulk Payroll Processed for ${pendingWorkers.length} workers!`);
      loadPayroll();
    } catch (e) {
      setSnack(e.message);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineSmall" style={styles.title}>
          Payroll & Payment
        </Text>
        <View style={styles.summaryRow}>
          <Surface style={styles.box} elevation={1}>
            <Text variant="titleLarge" style={styles.val}>₹{totalPayable}</Text>
            <Text style={styles.label}>Total Payable</Text>
          </Surface>
          <Surface style={styles.box} elevation={1}>
            <Text variant="titleLarge" style={styles.paidVal}>₹{totalPaid}</Text>
            <Text style={styles.label}>Total Paid</Text>
          </Surface>
        </View>
        <Button
          mode="contained"
          icon="cash-check"
          style={styles.bulkBtn}
          onPress={handleBulkPay}
        >
          Run Weekly Payroll (Bulk Pay)
        </Button>
      </View>

      {loading ? (
        <ActivityIndicator animating size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={workers}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadPayroll(); }} />}
          ListEmptyComponent={
            <Text style={{ textAlign: 'center', color: COLORS.textSecondary, marginTop: 30 }}>
              No workers found
            </Text>
          }
          renderItem={({ item }) => (
            <Card style={styles.card} mode="elevated">
              <Card.Content style={[styles.row, { gap: 12 }]}>
                {item.avatar_url ? (
                  <Avatar.Image size={44} source={{ uri: item.avatar_url }} />
                ) : (
                  <Avatar.Text
                    size={44}
                    label={`${item.first_name?.[0] || 'W'}${item.last_name?.[0] || ''}`.toUpperCase()}
                    style={{ backgroundColor: COLORS.primary }}
                  />
                )}
                <View style={{ flex: 1 }}>
                  <Text variant="titleSmall" style={styles.worker}>
                    {item.first_name} {item.last_name}
                  </Text>
                  <Text style={styles.meta}>
                    Earned: ₹{item.gross} • Paid: ₹{item.paid}
                  </Text>
                  {item.last_paid_date ? (
                    <Text style={{ fontSize: 11, color: COLORS.secondary, marginTop: 2 }}>
                      Last Paid: {item.last_paid_date} • {item.last_paid_mode}
                    </Text>
                  ) : null}
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  <Text variant="titleMedium" style={styles.net}>₹{item.net}</Text>
                  {item.net > 0 ? (
                    <Button mode="contained-tonal" compact onPress={() => setPayTarget(item)}>
                      Pay
                    </Button>
                  ) : (
                    <Text style={{ fontSize: 11, color: COLORS.success, fontWeight: '700' }}>Paid ✓</Text>
                  )}
                </View>
              </Card.Content>
            </Card>
          )}
        />
      )}

      <Snackbar visible={!!snack} onDismiss={() => setSnack('')} duration={2000}>
        {snack}
      </Snackbar>

      <Modal visible={!!payTarget} transparent animationType="fade" onRequestClose={() => setPayTarget(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 }}>
          <Surface style={{ backgroundColor: COLORS.surface, borderRadius: 16, padding: 20 }} elevation={4}>
            <Text variant="titleMedium" style={{ fontWeight: '700', marginBottom: 4 }}>
              Pay {payTarget?.first_name} {payTarget?.last_name}
            </Text>
            <Text style={{ color: COLORS.primary, fontWeight: '700', fontSize: 18, marginBottom: 14 }}>
              Amount: ₹{payTarget?.net}
            </Text>
            <Text style={{ fontSize: 13, fontWeight: '600', marginBottom: 8 }}>Select Payment Mode</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 18 }}>
              {['Cash', 'UPI', 'NEFT'].map((m) => (
                <Chip key={m} selected={payMode === m} onPress={() => setPayMode(m)}>
                  {m}
                </Chip>
              ))}
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button mode="outlined" style={{ flex: 1 }} onPress={() => setPayTarget(null)}>Cancel</Button>
              <Button mode="contained" style={{ flex: 1 }} onPress={handlePayWorker}>Confirm Pay</Button>
            </View>
          </Surface>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 52, paddingHorizontal: 16, paddingBottom: 8 },
  title: { fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  summaryRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  box: { flex: 1, backgroundColor: COLORS.surface, borderRadius: 14, padding: 14, alignItems: 'center' },
  val: { fontWeight: '700', color: COLORS.warning },
  paidVal: { fontWeight: '700', color: COLORS.success },
  label: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  bulkBtn: { borderRadius: 10 },
  list: { padding: 16 },
  card: { backgroundColor: COLORS.surface, borderRadius: 14, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  worker: { fontWeight: '700', color: COLORS.text },
  meta: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  net: { fontWeight: '700', color: COLORS.primary },
});
