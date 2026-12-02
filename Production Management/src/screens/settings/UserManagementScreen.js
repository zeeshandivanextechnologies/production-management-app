import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { ActivityIndicator, Avatar, Divider, List, Surface, Switch, Text, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

export default function UserManagementScreen() {
  const theme = useTheme();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [canAddEntry, setCanAddEntry] = useState(true);
  const [canEditEntry, setCanEditEntry] = useState(true);
  const [canViewReports, setCanViewReports] = useState(true);
  const [canManagePayments, setCanManagePayments] = useState(false);

  useEffect(() => {
    userApi
      .getTeamUsers()
      .then((res) => {
        const list = (res?.users || []).map((u) => ({
          id: String(u.id),
          name: `${u.first_name || ''} ${u.last_name || ''}`.trim() || 'User',
          role: u.role ? u.role.charAt(0).toUpperCase() + u.role.slice(1) : 'Worker',
        }));
        setUsers(list);
      })
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Text style={[styles.sectionLabel, { color: theme.colors.onSurfaceVariant }]}>Users</Text>
      <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={1}>
        {loading ? (
          <ActivityIndicator style={{ padding: 20 }} color={theme.colors.primary} />
        ) : users.length === 0 ? (
          <List.Item title="No active users found" />
        ) : (
          users.map((u, idx) => (
            <React.Fragment key={u.id}>
              <List.Item
                title={u.name}
                description={u.role}
                left={() => (
                  <Avatar.Text
                    size={38}
                    label={u.name.slice(0, 2).toUpperCase()}
                    style={styles.avatar}
                  />
                )}
              />
              {idx < users.length - 1 && <Divider />}
            </React.Fragment>
          ))
        )}
      </Surface>

      <Text style={[styles.sectionLabel, { color: theme.colors.onSurfaceVariant }]}>Supervisor Permissions</Text>
      <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={1}>
        <List.Item
          title="Add Production Entry"
          right={() => (
            <Switch value={canAddEntry} onValueChange={setCanAddEntry} color={COLORS.primary} />
          )}
        />
        <Divider />
        <List.Item
          title="Edit / Cancel Entry"
          right={() => (
            <Switch value={canEditEntry} onValueChange={setCanEditEntry} color={COLORS.primary} />
          )}
        />
        <Divider />
        <List.Item
          title="View & Export Reports"
          right={() => (
            <Switch value={canViewReports} onValueChange={setCanViewReports} color={COLORS.primary} />
          )}
        />
        <Divider />
        <List.Item
          title="Manage Payments"
          right={() => (
            <Switch value={canManagePayments} onValueChange={setCanManagePayments} color={COLORS.primary} />
          )}
        />
      </Surface>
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
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    marginBottom: 8,
    marginTop: 6,
    marginLeft: 4,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 16,
  },
  avatar: {
    backgroundColor: COLORS.primary,
    alignSelf: 'center',
    marginLeft: 8,
  },
});
