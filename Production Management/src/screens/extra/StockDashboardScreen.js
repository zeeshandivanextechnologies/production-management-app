import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Card, Surface, Text, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

export default function StockDashboardScreen() {
  const theme = useTheme();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userApi
      .getStock()
      .then((res) => {
        const list = (res?.stock || res?.items || []).map((s) => {
          const qtyNum = Number(s.quantity ?? s.qty ?? 0);
          const minNum = Number(s.min_threshold ?? s.min_qty ?? 50);
          const isLow = qtyNum <= minNum;
          return {
            id: String(s.id),
            name: s.item_name || s.name || 'Material',
            qty: `${qtyNum.toLocaleString('en-IN')} ${s.unit || ''}`.trim(),
            status: isLow ? 'Low Stock' : 'In Stock',
            color: isLow ? COLORS.error : COLORS.success,
          };
        });
        setItems(list);
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={theme.colors.primary} />
      ) : items.length === 0 ? (
        <Text style={{ textAlign: 'center', marginTop: 30, color: theme.colors.onSurfaceVariant }}>
          No stock items found.
        </Text>
      ) : (
        items.map((item) => (
        <Card key={item.id} style={[styles.card, { backgroundColor: theme.colors.surface }]} mode="elevated">
          <Card.Content style={styles.row}>
            <View>
              <Text variant="titleSmall" style={[styles.name, { color: theme.colors.onSurface }]}>
                {item.name}
              </Text>
              <Text style={[styles.qty, { color: theme.colors.onSurfaceVariant }]}>Current: {item.qty}</Text>
            </View>
            <Surface style={[styles.badge, { backgroundColor: `${item.color}15` }]} elevation={0}>
              <Text style={[styles.badgeText, { color: item.color }]}>{item.status}</Text>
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
  btnRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  btn: { flex: 1, borderRadius: 10 },
  card: { backgroundColor: COLORS.surface, borderRadius: 14, marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontWeight: '700', color: COLORS.text },
  qty: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  badgeText: { fontWeight: '700', fontSize: 12 },
});
