import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Card, Chip, ProgressBar, Surface, Text, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

export default function ProductionOverviewScreen() {
  const theme = useTheme();
  const [period, setPeriod] = useState('Today');
  const [overview, setOverview] = useState({
    totalUnits: '0 Units',
    target: '3,700',
    progress: 0,
    percent: 0,
    shifts: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    userApi
      .getProductionOverview(period)
      .then((res) => {
        if (res) setOverview(res);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [period]);

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text variant="headlineSmall" style={[styles.title, { color: theme.colors.onSurface }]}>
          Production Overview
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>Track shift targets & daily output</Text>
      </View>

      <View style={styles.filterRow}>
        {['Today', 'This Week', 'This Month'].map((item) => (
          <Chip
            key={item}
            selected={period === item}
            onPress={() => setPeriod(item)}
            style={styles.chip}
          >
            {item}
          </Chip>
        ))}
      </View>

      <Surface style={[styles.summaryCard, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <View style={styles.summaryTop}>
          <View>
            <Text style={[styles.summaryLabel, { color: theme.colors.onSurfaceVariant }]}>Total Output ({period})</Text>
            <Text variant="headlineMedium" style={[styles.summaryValue, { color: theme.colors.onSurface }]}>
              {overview.totalUnits}
            </Text>
          </View>
          <View style={styles.trendBadge}>
            <MaterialCommunityIcons name="trending-up" size={20} color={COLORS.success} />
            <Text style={styles.trendText}>{overview.percent}%</Text>
          </View>
        </View>
        <ProgressBar progress={overview.progress} color={COLORS.primary} style={styles.progress} />
        <Text style={[styles.targetText, { color: theme.colors.onSurfaceVariant }]}>
          {overview.percent}% of {overview.target} target achieved
        </Text>
      </Surface>

      <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
        Shift Breakdown
      </Text>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 20 }} color={theme.colors.primary} />
      ) : (
        (overview.shifts || []).map((shift) => {
        const ratio = shift.achieved / shift.target;
        return (
          <Card key={shift.id} style={[styles.shiftCard, { backgroundColor: theme.colors.surface }]} mode="elevated">
            <Card.Content>
              <View style={styles.shiftHeader}>
                <Text variant="titleSmall" style={[styles.shiftName, { color: theme.colors.onSurface }]}>
                  {shift.name}
                </Text>
                <Text style={styles.shiftStatus}>{shift.status}</Text>
              </View>
              <ProgressBar
                progress={ratio}
                color={ratio >= 1 ? COLORS.success : COLORS.primaryLight}
                style={styles.shiftProgress}
              />
              <Text style={[styles.shiftMeta, { color: theme.colors.onSurfaceVariant }]}>
                {shift.achieved} / {shift.target} units ({Math.round(ratio * 100)}%)
              </Text>
            </Card.Content>
          </Card>
        );
        })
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
    paddingTop: 16,
    paddingBottom: 24,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    borderRadius: 20,
  },
  summaryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 22,
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  summaryLabel: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  summaryValue: {
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 2,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  trendText: {
    color: COLORS.success,
    fontWeight: '700',
    fontSize: 12,
  },
  progress: {
    height: 8,
    borderRadius: 4,
  },
  targetText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 8,
  },
  sectionTitle: {
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
  },
  shiftCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginBottom: 12,
  },
  shiftHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  shiftName: {
    fontWeight: '600',
    color: COLORS.text,
  },
  shiftStatus: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 12,
  },
  shiftProgress: {
    height: 6,
    borderRadius: 3,
    marginBottom: 8,
  },
  shiftMeta: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
});
