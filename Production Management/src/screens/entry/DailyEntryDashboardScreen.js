import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Card, FAB, Surface, Text, useTheme } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

export default function DailyEntryDashboardScreen({ navigation }) {
  const theme = useTheme();
  const [totalUnits, setTotalUnits] = useState('0');
  const [totalPayable, setTotalPayable] = useState('₹0');
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      userApi
        .getDailyEntries()
        .then((res) => {
          setTotalUnits(res?.totalUnits || '0');
          setTotalPayable(res?.totalPayable || '₹0');
          setEntries(res?.entries || []);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }, [])
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text variant="headlineSmall" style={[styles.title, { color: theme.colors.onSurface }]}>
          Daily Production Entry
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>Record & manage today's worker entries</Text>

        <View style={styles.summaryRow}>
          <Surface style={[styles.summaryBox, { backgroundColor: theme.colors.surface }]} elevation={1}>
            <Text variant="titleLarge" style={styles.summaryVal}>
              {totalUnits}
            </Text>
            <Text style={[styles.summaryLabel, { color: theme.colors.onSurfaceVariant }]}>Total Units Today</Text>
          </Surface>
          <Surface style={[styles.summaryBox, { backgroundColor: theme.colors.surface }]} elevation={1}>
            <Text variant="titleLarge" style={styles.summaryVal}>
              {totalPayable}
            </Text>
            <Text style={[styles.summaryLabel, { color: theme.colors.onSurfaceVariant }]}>Total Payable</Text>
          </Surface>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={theme.colors.primary} />
      ) : (
        <FlatList
          data={entries}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Card
            style={[styles.card, { backgroundColor: theme.colors.surface }]}
            mode="elevated"
            onPress={() => navigation.navigate('EntryDetails', { entry: item })}
          >
            <Card.Content style={styles.cardRow}>
              <View style={styles.infoCol}>
                <Text variant="titleSmall" style={[styles.workerName, { color: theme.colors.onSurface }]}>
                  {item.worker}
                </Text>
                <Text style={[styles.meta, { color: theme.colors.onSurfaceVariant }]}>
                  {item.shift} Shift • {item.time}
                </Text>
              </View>
              <View style={styles.rightCol}>
                <Text variant="titleSmall" style={[styles.qtyText, { color: theme.colors.onSurface }]}>
                  {item.qty} units
                </Text>
                <Text
                  style={[
                    styles.statusText,
                    { color: item.status === 'Cancelled' ? COLORS.error : COLORS.success },
                  ]}
                >
                  {item.status}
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
    paddingTop: 16,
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
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 6,
  },
  summaryBox: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
  },
  summaryVal: {
    fontWeight: '700',
    color: COLORS.primary,
  },
  summaryLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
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
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoCol: {
    gap: 2,
  },
  workerName: {
    fontWeight: '700',
    color: COLORS.text,
  },
  meta: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  rightCol: {
    alignItems: 'flex-end',
    gap: 2,
  },
  qtyText: {
    fontWeight: '700',
    color: COLORS.text,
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
