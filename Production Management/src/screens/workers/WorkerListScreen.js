import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Avatar, Card, Chip, Searchbar, Switch, Text, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

export default function WorkerListScreen({ navigation }) {
  const theme = useTheme();
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    userApi
      .getWorkersList()
      .then((res) => setWorkers(res?.workers || []))
      .catch(() => setWorkers([]))
      .finally(() => setLoading(false));
  }, []);

  const filteredWorkers = workers.filter((w) => {
    const matchesSearch =
      w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.phone.includes(searchQuery);
    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Active' && w.active) ||
      (statusFilter === 'Inactive' && !w.active);
    return matchesSearch && matchesStatus;
  });

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text variant="headlineSmall" style={[styles.title, { color: theme.colors.onSurface }]}>
          Workers
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>Manage workers, status & details</Text>

        <Searchbar
          placeholder="Search by name or phone..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={[styles.searchBar, { backgroundColor: theme.colors.surface }]}
        />

        <View style={styles.filterRow}>
          {['All', 'Active', 'Inactive'].map((status) => (
            <Chip
              key={status}
              selected={statusFilter === status}
              onPress={() => setStatusFilter(status)}
              style={styles.chip}
            >
              {status}
            </Chip>
          ))}
        </View>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={theme.colors.primary} />
      ) : (
        <FlatList
          data={filteredWorkers}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Card
            style={[styles.card, { backgroundColor: theme.colors.surface }]}
            mode="elevated"
            onPress={() => navigation.navigate('WorkerDetails', { worker: item })}
          >
            <Card.Content style={styles.cardRow}>
              {item.avatar_url ? (
                <Avatar.Image size={44} source={{ uri: item.avatar_url }} />
              ) : (
                <Avatar.Text
                  size={44}
                  label={item.name.slice(0, 2).toUpperCase()}
                  style={[
                    styles.avatar,
                    { backgroundColor: item.active ? COLORS.primary : COLORS.textSecondary },
                  ]}
                />
              )}
              <View style={styles.infoCol}>
                <Text variant="titleSmall" style={[styles.workerName, { color: theme.colors.onSurface }]}>
                  {item.name}
                </Text>
                <Text style={[styles.workerMeta, { color: theme.colors.onSurfaceVariant }]}>
                  {item.phone} • {item.shift} Shift
                </Text>
              </View>
              <View style={styles.statusCol}>
                <Text
                  style={[
                    styles.statusText,
                    { color: item.active ? COLORS.success : COLORS.error },
                  ]}
                >
                  {item.active ? 'Active' : 'Inactive'}
                </Text>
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
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 52,
    paddingBottom: 8,
  },
  title: {
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    color: COLORS.textSecondary,
    marginTop: 2,
    marginBottom: 14,
  },
  searchBar: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    elevation: 1,
    marginBottom: 12,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    borderRadius: 20,
  },
  listContent: {
    padding: 16,
    paddingBottom: 90,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    marginBottom: 12,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    backgroundColor: COLORS.primary,
  },
  infoCol: {
    flex: 1,
  },
  workerName: {
    fontWeight: '700',
    color: COLORS.text,
  },
  workerMeta: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  statusCol: {
    alignItems: 'center',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: COLORS.primary,
  },
});
