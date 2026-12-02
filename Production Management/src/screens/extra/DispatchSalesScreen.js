import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Card, Surface, Text, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

export default function DispatchSalesScreen() {
  const theme = useTheme();
  const [dispatches, setDispatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userApi
      .getDispatches()
      .then((res) => setDispatches(res?.dispatches || []))
      .catch(() => setDispatches([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Text variant="headlineSmall" style={[styles.title, { color: theme.colors.onSurface }]}>
        Dispatch & Sales
      </Text>
      <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>
        Recent dispatches managed by admin
      </Text>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={theme.colors.primary} />
      ) : dispatches.length === 0 ? (
        <Text style={{ textAlign: 'center', marginTop: 30, color: theme.colors.onSurfaceVariant }}>
          No dispatches found.
        </Text>
      ) : (
        dispatches.map((d) => (
          <Card key={String(d.id)} style={[styles.card, { backgroundColor: theme.colors.surface }]} mode="elevated">
            <Card.Content style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text variant="titleSmall" style={{ color: theme.colors.onSurface, fontWeight: '700' }}>
                  {d.customer_name || d.party_name || 'Customer'}
                </Text>
                <Text style={{ color: theme.colors.onSurfaceVariant, fontSize: 12, marginTop: 2 }}>
                  {Number(d.quantity || 0).toLocaleString('en-IN')} units • {d.payment_mode || 'Cash'}
                </Text>
              </View>
              <Surface style={[styles.badge, { backgroundColor: `${COLORS.success}15` }]} elevation={0}>
                <Text style={{ color: COLORS.success, fontWeight: '700', fontSize: 13 }}>
                  ₹{Math.round(Number(d.total_amount || 0)).toLocaleString('en-IN')}
                </Text>
              </Surface>
            </Card.Content>
          </Card>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16 },
  title: { fontWeight: '700', color: COLORS.text },
  subtitle: { color: COLORS.textSecondary, marginBottom: 16, fontSize: 13 },
  card: { backgroundColor: COLORS.surface, borderRadius: 14, marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
});
