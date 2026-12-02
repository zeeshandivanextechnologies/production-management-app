import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Card, Text, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

export default function ActivityLogsScreen() {
  const theme = useTheme();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userApi
      .getActivityLogs()
      .then((res) => {
        const mapped = (res?.logs || []).map((l) => {
          const actor = `${l.first_name || ''} ${l.last_name || ''}`.trim() || 'System';
          const timeStr = l.created_at
            ? new Date(l.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : '';
          return {
            id: String(l.id),
            action: l.action || 'Activity',
            detail: `${actor}${l.details ? ` • ${typeof l.details === 'string' ? l.details : JSON.stringify(l.details)}` : ''}`,
            time: timeStr,
            icon: 'history',
            color: COLORS.primaryLight,
          };
        });
        setLogs(mapped);
      })
      .catch(() => setLogs([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={theme.colors.primary} />
      ) : (
        <FlatList
          data={logs}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={{ textAlign: 'center', marginTop: 30, color: theme.colors.onSurfaceVariant }}>
              No activity logs found.
            </Text>
          }
          renderItem={({ item }) => (
          <Card style={[styles.card, { backgroundColor: theme.colors.surface }]} mode="elevated">
            <Card.Content style={styles.row}>
              <View style={[styles.iconBox, { backgroundColor: `${item.color}15` }]}>
                <MaterialCommunityIcons name={item.icon} size={22} color={item.color} />
              </View>
              <View style={styles.infoCol}>
                <Text variant="titleSmall" style={[styles.action, { color: theme.colors.onSurface }]}>
                  {item.action}
                </Text>
                <Text style={[styles.detail, { color: theme.colors.onSurfaceVariant }]}>{item.detail}</Text>
              </View>
              <Text style={[styles.time, { color: theme.colors.onSurfaceVariant }]}>{item.time}</Text>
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
  listContent: {
    padding: 16,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoCol: {
    flex: 1,
  },
  action: {
    fontWeight: '700',
    color: COLORS.text,
  },
  detail: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  time: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
});
