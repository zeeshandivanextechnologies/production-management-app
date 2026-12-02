import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Card, Surface, Text, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

export default function AnalyticsDashboardScreen() {
  const theme = useTheme();
  const [stats, setStats] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      Promise.all([
        userApi.getHomeDashboard().catch(() => null),
        userApi.getProductionHistory().catch(() => null),
      ])
        .then(([dash, hist]) => {
          if (dash?.stats) setStats(dash.stats);
          if (hist?.monthlySummary) setMonthly(hist.monthlySummary);
        })
        .finally(() => setLoading(false));
    }, [])
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={theme.colors.primary} />
      ) : (
        <>
          <Surface style={styles.alertCard} elevation={1}>
            <MaterialCommunityIcons name="chart-line" size={24} color="#D97706" />
            <View style={styles.alertText}>
              <Text variant="titleSmall" style={styles.alertTitle}>
                Performance Summary
              </Text>
              <Text style={styles.alertSub}>
                Today: {stats?.todayUnits || '0'} units • Total Entries: {stats?.totalEntries || '0'}
              </Text>
            </View>
          </Surface>

          <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Monthly Breakdown
          </Text>
          {monthly.length === 0 ? (
            <Text style={{ color: theme.colors.onSurfaceVariant, marginBottom: 16 }}>No monthly data yet.</Text>
          ) : (
            monthly.map((m) => (
              <Card key={m.id} style={[styles.card, { backgroundColor: theme.colors.surface }]} mode="elevated">
                <Card.Content style={styles.row}>
                  <Text style={[styles.name, { color: theme.colors.onSurface }]}>{m.month}</Text>
                  <Text style={styles.qty}>{m.totalQty}</Text>
                </Card.Content>
              </Card>
            ))
          )}

          <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Total Earnings
          </Text>
          <Surface style={[styles.compCard, { backgroundColor: theme.colors.surface }]} elevation={1}>
            <Text style={[styles.compLabel, { color: theme.colors.onSurfaceVariant }]}>Cumulative Earnings</Text>
            <Text variant="headlineSmall" style={styles.compVal}>
              {stats?.totalEarnings || '₹0'}
            </Text>
          </Surface>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16 },
  alertCard: {
    backgroundColor: '#FEF3C7',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 18,
  },
  alertText: { flex: 1 },
  alertTitle: { fontWeight: '700', color: '#92400E' },
  alertSub: { color: '#92400E', fontSize: 12, marginTop: 2 },
  sectionTitle: { fontWeight: '700', color: COLORS.text, marginBottom: 10, marginTop: 6 },
  card: { backgroundColor: COLORS.surface, borderRadius: 12, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontWeight: '600', color: COLORS.text },
  qty: { fontWeight: '700', color: COLORS.primary },
  compCard: { backgroundColor: COLORS.surface, borderRadius: 14, padding: 18, alignItems: 'center' },
  compLabel: { color: COLORS.textSecondary, fontSize: 13 },
  compVal: { color: COLORS.success, fontWeight: '700', marginTop: 4 },
});
