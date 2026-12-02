import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Card, Text, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

export default function NotificationsScreen() {
  const theme = useTheme();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userApi
      .getNotifications()
      .then((res) => setNotifications(res?.notifications || []))
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text variant="headlineSmall" style={[styles.title, { color: theme.colors.onSurface }]}>
          Notifications
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>Stay updated on production activity</Text>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={theme.colors.primary} />
      ) : notifications.length === 0 ? (
        <Text style={{ textAlign: 'center', marginTop: 30, color: theme.colors.onSurfaceVariant }}>
          No notifications yet.
        </Text>
      ) : (
        notifications.map((item) => (
          <Card
            key={item.id}
            style={[styles.card, { backgroundColor: theme.colors.surface }, item.unread && styles.unreadCard]}
            mode="elevated"
          >
          <Card.Content style={styles.row}>
            <View style={[styles.iconBox, { backgroundColor: `${item.color}15` }]}>
              <MaterialCommunityIcons name={item.icon} size={22} color={item.color} />
            </View>
            <View style={styles.textCol}>
              <View style={styles.topRow}>
                <Text variant="titleSmall" style={[styles.itemTitle, { color: theme.colors.onSurface }]}>
                  {item.title}
                </Text>
                <Text style={[styles.time, { color: theme.colors.onSurfaceVariant }]}>{item.time}</Text>
              </View>
              <Text style={[styles.message, { color: theme.colors.onSurfaceVariant }]}>{item.message}</Text>
            </View>
          </Card.Content>
        </Card>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 16,
    paddingTop: 52,
    paddingBottom: 24,
  },
  header: {
    marginBottom: 18,
  },
  title: {
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    marginBottom: 12,
  },
  unreadCard: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textCol: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  itemTitle: {
    fontWeight: '700',
    color: COLORS.text,
  },
  time: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  message: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
});
