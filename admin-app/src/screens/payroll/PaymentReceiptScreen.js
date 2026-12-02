import React, { useEffect, useState } from 'react';
import { ScrollView, Share, StyleSheet, TouchableOpacity, View } from 'react-native';
import { ActivityIndicator, Button, DataTable, Divider, List, Menu, Surface, Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants/appTheme';
import { adminApi } from '../../services/api';

export default function PaymentReceiptScreen({ navigation, route }) {
  const theme = useTheme();
  const [workers, setWorkers] = useState([]);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [summary, setSummary] = useState({ entries: [], totalQty: 0, totalEarned: 0, totalPaid: 0, pending: 0 });
  const [loading, setLoading] = useState(true);

  const receipt = route.params?.receipt;

  useEffect(() => {
    adminApi
      .getUsers('', 'true')
      .then((res) => {
        const list = (res?.users || []).filter((u) => u.role === 'worker');
        setWorkers(list);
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
        if (res) setSummary(res);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedWorker?.id]);

  const workerName = receipt?.worker || (selectedWorker ? `${selectedWorker.first_name} ${selectedWorker.last_name}` : 'Worker');

  const handleDownloadSlip = async () => {
    const rowsHtml = (summary.entries || [])
      .map(
        (e) =>
          `<tr><td style="padding:8px;border:1px solid #ddd;">${e.entry_date ? new Date(e.entry_date).toLocaleDateString('en-IN') : '-'}</td><td style="padding:8px;border:1px solid #ddd;text-align:right;">${Number(e.qty_total || 0).toLocaleString('en-IN')}</td><td style="padding:8px;border:1px solid #ddd;text-align:right;">₹${Math.round(Number(e.amount || 0)).toLocaleString('en-IN')}</td></tr>`
      )
      .join('');
    const html = `<html><body style="font-family:sans-serif;padding:24px;"><h2>Worker Payment Slip</h2><p><strong>Worker:</strong> ${workerName}</p><table style="width:100%;border-collapse:collapse;margin-top:12px;"><thead><tr><th style="padding:8px;border:1px solid #ddd;text-align:left;">Date</th><th style="padding:8px;border:1px solid #ddd;text-align:right;">Units</th><th style="padding:8px;border:1px solid #ddd;text-align:right;">Pay</th></tr></thead><tbody>${rowsHtml}</tbody></table><hr style="margin:16px 0;"/><p><strong>Total Units:</strong> ${Number(summary.totalQty || 0).toLocaleString('en-IN')}</p><p><strong>Total Pay:</strong> ₹${Math.round(Number(summary.totalEarned || 0)).toLocaleString('en-IN')}</p><p><strong>Total Paid:</strong> ₹${Math.round(Number(summary.totalPaid || 0)).toLocaleString('en-IN')}</p><p><strong>Pending Balance:</strong> ₹${Math.round(Number(summary.pending || 0)).toLocaleString('en-IN')}</p></body></html>`;

    try {
      const Print = require('expo-print');
      const Sharing = require('expo-sharing');
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: `Payment Slip - ${workerName}` });
      return;
    } catch {}

    try {
      const RNPrint = require('react-native-print').default;
      await RNPrint.print({ html });
      return;
    } catch {}

    const lines = [
      `PAYMENT SLIP - ${workerName}`,
      `Total Units: ${Number(summary.totalQty || 0).toLocaleString('en-IN')}`,
      `Total Pay: ₹${Math.round(Number(summary.totalEarned || 0)).toLocaleString('en-IN')}`,
      `Total Paid: ₹${Math.round(Number(summary.totalPaid || 0)).toLocaleString('en-IN')}`,
      `Pending: ₹${Math.round(Number(summary.pending || 0)).toLocaleString('en-IN')}`,
    ];
    await Share.share({ title: `Payment Slip - ${workerName}`, message: lines.join('\n') }).catch(() => {});
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Menu
        visible={menuVisible}
        onDismiss={() => setMenuVisible(false)}
        style={{ left: 16, right: 16 }}
        contentStyle={{ width: '100%' }}
        anchor={
          <TouchableOpacity onPress={() => setMenuVisible(true)} activeOpacity={0.8} style={{ marginBottom: 14 }}>
            <Surface style={{ backgroundColor: theme.colors.surface, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }} elevation={1}>
              <Text style={{ color: theme.colors.onSurface, fontWeight: '600' }}>
                {selectedWorker ? `${selectedWorker.first_name} ${selectedWorker.last_name}` : 'Select Worker / Receipt'}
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

      <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <View style={styles.iconCircle}>
          <MaterialCommunityIcons name="receipt-text-outline" size={40} color={COLORS.primary} />
        </View>
        <Text variant="titleLarge" style={[styles.title, { color: theme.colors.onSurface }]}>
          Worker Payment Slip
        </Text>
        <Text style={[styles.receiptNo, { color: theme.colors.onSurfaceVariant }]}>
          {workerName} • {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
        </Text>

        <Divider style={styles.divider} />

        {loading ? (
          <ActivityIndicator style={{ marginVertical: 24 }} color={COLORS.primary} />
        ) : (
          <>
            <DataTable>
              <DataTable.Header>
                <DataTable.Title>Date</DataTable.Title>
                <DataTable.Title numeric>Units</DataTable.Title>
                <DataTable.Title numeric>Pay</DataTable.Title>
              </DataTable.Header>
              {(summary.entries || []).length === 0 ? (
                <Text style={{ textAlign: 'center', paddingVertical: 16, color: theme.colors.onSurfaceVariant }}>
                  No entries for this month.
                </Text>
              ) : (
                (summary.entries || []).map((e) => (
                  <DataTable.Row key={String(e.id)}>
                    <DataTable.Cell>
                      {e.entry_date ? new Date(e.entry_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '-'}
                    </DataTable.Cell>
                    <DataTable.Cell numeric>{Number(e.qty_total || 0).toLocaleString('en-IN')}</DataTable.Cell>
                    <DataTable.Cell numeric>₹{Math.round(Number(e.amount || 0)).toLocaleString('en-IN')}</DataTable.Cell>
                  </DataTable.Row>
                ))
              )}
            </DataTable>

            <Divider style={styles.divider} />

            <View style={styles.row}>
              <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Total Units</Text>
              <Text style={[styles.val, { color: theme.colors.onSurface }]}>
                {Number(summary.totalQty || 0).toLocaleString('en-IN')} units
              </Text>
            </View>
            <Divider />

            <View style={styles.row}>
              <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Total Pay</Text>
              <Text style={[styles.val, styles.amount]}>
                ₹{Math.round(Number(summary.totalEarned || 0)).toLocaleString('en-IN')}
              </Text>
            </View>
            <Divider />

            <View style={styles.row}>
              <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Total Paid</Text>
              <Text style={[styles.val, { color: COLORS.primary }]}>
                ₹{Math.round(Number(summary.totalPaid || 0)).toLocaleString('en-IN')}
              </Text>
            </View>
            <Divider />

            <View style={styles.row}>
              <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Pending Balance</Text>
              <Text style={[styles.val, { color: COLORS.error }]}>
                ₹{Math.round(Number(summary.pending || 0)).toLocaleString('en-IN')}
              </Text>
            </View>
          </>
        )}

        <Button
          mode="contained"
          icon="download"
          contentStyle={styles.btnContent}
          style={styles.btn}
          onPress={handleDownloadSlip}
        >
          Download / Share Slip
        </Button>
      </Surface>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16 },
  card: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 18 },
  iconCircle: { alignSelf: 'center', marginBottom: 8 },
  title: { fontWeight: '700', textAlign: 'center' },
  receiptNo: { textAlign: 'center', fontSize: 13, marginTop: 2 },
  divider: { marginVertical: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 },
  label: { fontSize: 14 },
  val: { fontSize: 15, fontWeight: '700' },
  amount: { color: COLORS.success, fontSize: 17 },
  btn: { marginTop: 18, borderRadius: 10 },
  btnContent: { height: 48 },
});
