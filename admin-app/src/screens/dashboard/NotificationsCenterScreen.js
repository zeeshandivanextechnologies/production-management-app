import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Card, Chip, Text } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';
import { adminApi } from '../../services/api';

export default function NotificationsCenterScreen() {
  const [tab, setTab] = useState('All');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await adminApi.getNotifications();
      setItems(res.notifications || []);
    } catch (e) {
      console.warn('Notifications error:', e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const filtered = items.filter((i) => tab === 'All' || i.cat === tab);

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
        {['All', 'Approvals', 'Alerts', 'Payments'].map((c) => (
          <Chip key={c} selected={tab === c} onPress={() => setTab(c)} style={styles.chip}>
            {c}
          </Chip>
        ))}
      </ScrollView>

      {loading ? (
        <ActivityIndicator animating size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadNotifications(); }} />}
        >
          {filtered.length === 0 ? (
            <Text style={styles.empty}>No notifications found</Text>
          ) : (
            filtered.map((item) => (
              <Card key={item.id} style={styles.card} mode="elevated">
                <Card.Content>
                  <View style={styles.top}>
                    <Text variant="titleSmall" style={styles.title}>{item.title}</Text>
                    <Text style={styles.time}>{item.time}</Text>
                  </View>
                  <Text style={styles.msg}>{item.msg}</Text>
                </Card.Content>
              </Card>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  chips: { paddingHorizontal: 16, paddingVertical: 12, maxHeight: 60 },
  chip: { marginRight: 8, borderRadius: 20 },
  list: { padding: 16 },
  card: { backgroundColor: COLORS.surface, borderRadius: 12, marginBottom: 10 },
  top: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4, gap: 8 },
  title: { fontWeight: '700', color: COLORS.text, flex: 1 },
  time: { color: COLORS.textSecondary, fontSize: 11 },
  msg: { color: COLORS.textSecondary, fontSize: 13 },
  empty: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 30 },
});
