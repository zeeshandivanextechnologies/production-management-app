import React, { useCallback, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Card, Chip, Searchbar, Surface, Text, useTheme } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

export default function ProductionHistoryScreen({ navigation }) {
  const theme = useTheme();
  const [viewMode, setViewMode] = useState('All');
  const [dateFilter, setDateFilter] = useState('All Dates');
  const [search, setSearch] = useState('');
  const [allEntries, setAllEntries] = useState([]);
  const [dailySummary, setDailySummary] = useState([]);
  const [workerSummary, setWorkerSummary] = useState([]);
  const [monthlySummary, setMonthlySummary] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      userApi
        .getProductionHistory()
        .then((res) => {
          setAllEntries(res?.allEntries || []);
          setDailySummary(res?.dailySummary || []);
          setWorkerSummary(res?.workerSummary || []);
          setMonthlySummary(res?.monthlySummary || []);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }, [])
  );

  const filteredEntries = allEntries.filter((item) =>
    item.worker.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text variant="headlineSmall" style={[styles.title, { color: theme.colors.onSurface }]}>
          Production History
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>View all, daily, worker-wise & monthly logs</Text>

        <Searchbar
          placeholder="Search worker..."
          value={search}
          onChangeText={setSearch}
          style={[styles.searchBar, { backgroundColor: theme.colors.surface }]}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          {['All', 'Daily', 'Worker-wise', 'Monthly'].map((mode) => (
            <Chip
              key={mode}
              selected={viewMode === mode}
              onPress={() => setViewMode(mode)}
              style={styles.chip}
            >
              {mode}
            </Chip>
          ))}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateScroll}>
          {['All Dates', 'Today', 'Yesterday', 'Last 7 Days', 'This Month'].map((d) => (
            <Chip
              key={d}
              mode="outlined"
              selected={dateFilter === d}
              onPress={() => setDateFilter(d)}
              style={styles.dateChip}
            >
              {d}
            </Chip>
          ))}
        </ScrollView>
      </View>

      {viewMode === 'All' && (
        <FlatList
          data={filteredEntries}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <Card
              style={[styles.card, { backgroundColor: theme.colors.surface }]}
              mode="elevated"
              onPress={() => navigation.navigate('HistoryEntryDetails', { entry: item })}
            >
              <Card.Content style={styles.cardRow}>
                <View>
                  <Text variant="titleSmall" style={[styles.primaryText, { color: theme.colors.onSurface }]}>
                    {item.worker}
                  </Text>
                  <Text style={[styles.metaText, { color: theme.colors.onSurfaceVariant }]}>
                    {item.date} • {item.shift} Shift
                  </Text>
                </View>
                <View style={styles.rightCol}>
                  <Text variant="titleSmall" style={[styles.qtyText, { color: theme.colors.onSurface }]}>
                    {item.qty} units
                  </Text>
                  <Text style={styles.amountText}>{item.amount}</Text>
                </View>
              </Card.Content>
            </Card>
          )}
        />
      )}

      {viewMode === 'Daily' && (
        <FlatList
          data={dailySummary}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <Surface style={[styles.summaryCard, { backgroundColor: theme.colors.surface }]} elevation={1}>
              <View style={styles.cardRow}>
                <View>
                  <Text variant="titleSmall" style={[styles.primaryText, { color: theme.colors.onSurface }]}>
                    {item.date}
                  </Text>
                  <Text style={[styles.metaText, { color: theme.colors.onSurfaceVariant }]}>{item.entries} entries recorded</Text>
                </View>
                <View style={styles.rightCol}>
                  <Text variant="titleSmall" style={[styles.qtyText, { color: theme.colors.onSurface }]}>
                    {item.totalQty}
                  </Text>
                  <Text style={styles.amountText}>{item.totalPay}</Text>
                </View>
              </View>
            </Surface>
          )}
        />
      )}

      {viewMode === 'Worker-wise' && (
        <FlatList
          data={workerSummary}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <Surface style={[styles.summaryCard, { backgroundColor: theme.colors.surface }]} elevation={1}>
              <View style={styles.cardRow}>
                <View>
                  <Text variant="titleSmall" style={[styles.primaryText, { color: theme.colors.onSurface }]}>
                    {item.worker}
                  </Text>
                  <Text style={[styles.metaText, { color: theme.colors.onSurfaceVariant }]}>{item.entries} total entries</Text>
                </View>
                <View style={styles.rightCol}>
                  <Text variant="titleSmall" style={[styles.qtyText, { color: theme.colors.onSurface }]}>
                    {item.totalQty}
                  </Text>
                  <Text style={styles.amountText}>{item.totalPay}</Text>
                </View>
              </View>
            </Surface>
          )}
        />
      )}

      {viewMode === 'Monthly' && (
        <FlatList
          data={monthlySummary}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <Surface style={[styles.summaryCard, { backgroundColor: theme.colors.surface }]} elevation={1}>
              <View style={styles.cardRow}>
                <View>
                  <Text variant="titleSmall" style={[styles.primaryText, { color: theme.colors.onSurface }]}>
                    {item.month}
                  </Text>
                  <Text style={[styles.metaText, { color: theme.colors.onSurfaceVariant }]}>{item.entries} total entries</Text>
                </View>
                <View style={styles.rightCol}>
                  <Text variant="titleSmall" style={[styles.qtyText, { color: theme.colors.onSurface }]}>
                    {item.totalQty}
                  </Text>
                  <Text style={styles.amountText}>{item.totalPay}</Text>
                </View>
              </View>
            </Surface>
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
    paddingBottom: 6,
  },
  title: {
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    color: COLORS.textSecondary,
    marginTop: 2,
    marginBottom: 12,
  },
  searchBar: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    elevation: 1,
    marginBottom: 10,
  },
  chipScroll: {
    marginBottom: 8,
  },
  chip: {
    marginRight: 8,
    borderRadius: 20,
  },
  dateScroll: {
    marginBottom: 4,
  },
  dateChip: {
    marginRight: 8,
    borderRadius: 20,
  },
  listContent: {
    padding: 16,
    paddingBottom: 24,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    marginBottom: 12,
  },
  summaryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  primaryText: {
    fontWeight: '700',
    color: COLORS.text,
  },
  metaText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  rightCol: {
    alignItems: 'flex-end',
  },
  qtyText: {
    fontWeight: '700',
    color: COLORS.text,
  },
  amountText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 12,
    marginTop: 2,
  },
});
