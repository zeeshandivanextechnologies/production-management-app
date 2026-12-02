import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, IconButton, Surface, Text, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export default function AttendanceScreen() {
  const theme = useTheme();
  const [calDate, setCalDate] = useState(new Date());
  const [presentDates, setPresentDates] = useState([]);
  const [loading, setLoading] = useState(true);

  const year = calDate.getFullYear();
  const monthIdx = calDate.getMonth();
  const monthKey = `${year}-${String(monthIdx + 1).padStart(2, '0')}`;

  useEffect(() => {
    setLoading(true);
    userApi
      .getAttendance(monthKey)
      .then((res) => setPresentDates(res?.presentDates || []))
      .catch(() => setPresentDates([]))
      .finally(() => setLoading(false));
  }, [monthKey]);

  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, monthIdx, 1).getDay();
  const todayStr = new Date().toISOString().slice(0, 10);

  let presentCount = 0;
  let absentCount = 0;
  const dayCells = Array.from({ length: daysInMonth }).map((_, i) => {
    const day = i + 1;
    const dateStr = `${monthKey}-${String(day).padStart(2, '0')}`;
    const isPresent = presentDates.includes(dateStr);
    const isFuture = dateStr > todayStr;
    if (isPresent) presentCount++;
    else if (!isFuture) absentCount++;
    return { day, dateStr, isPresent, isFuture };
  });

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <View style={styles.summaryRow}>
        <Surface style={[styles.summaryBox, { backgroundColor: theme.colors.surface }]} elevation={1}>
          <Text variant="titleLarge" style={{ color: COLORS.success, fontWeight: '700' }}>
            {presentCount}
          </Text>
          <Text style={{ color: theme.colors.onSurfaceVariant, fontSize: 12 }}>Present Days</Text>
        </Surface>
        <Surface style={[styles.summaryBox, { backgroundColor: theme.colors.surface }]} elevation={1}>
          <Text variant="titleLarge" style={{ color: COLORS.error, fontWeight: '700' }}>
            {absentCount}
          </Text>
          <Text style={{ color: theme.colors.onSurfaceVariant, fontSize: 12 }}>Absent Days</Text>
        </Surface>
      </View>

      <Surface style={[styles.calCard, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <View style={styles.calHeader}>
          <IconButton icon="chevron-left" onPress={() => setCalDate(new Date(year, monthIdx - 1, 1))} />
          <Text variant="titleMedium" style={{ color: theme.colors.onSurface, fontWeight: '700' }}>
            {MONTHS[monthIdx]} ({String(monthIdx + 1).padStart(2, '0')}) {year}
          </Text>
          <IconButton icon="chevron-right" onPress={() => setCalDate(new Date(year, monthIdx + 1, 1))} />
        </View>

        <View style={styles.weekRow}>
          {DAYS.map((d) => (
            <Text key={d} style={[styles.weekDay, { color: theme.colors.onSurfaceVariant }]}>
              {d}
            </Text>
          ))}
        </View>

        {loading ? (
          <ActivityIndicator style={{ marginVertical: 30 }} color={theme.colors.primary} />
        ) : (
          <View style={styles.grid}>
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <View key={`empty-${i}`} style={styles.cell} />
            ))}
            {dayCells.map(({ day, isPresent, isFuture }) => {
              const bg = isPresent ? '#DCFCE7' : !isFuture ? '#FEE2E2' : 'transparent';
              const fg = isPresent ? COLORS.success : !isFuture ? COLORS.error : theme.colors.onSurfaceVariant;
              return (
                <View key={day} style={styles.cell}>
                  <View style={[styles.dayCircle, { backgroundColor: bg }]}>
                    <Text style={{ color: fg, fontWeight: '700', fontSize: 13 }}>{day}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: COLORS.success }]} />
            <Text style={{ color: theme.colors.onSurfaceVariant, fontSize: 12 }}>Present</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: COLORS.error }]} />
            <Text style={{ color: theme.colors.onSurfaceVariant, fontSize: 12 }}>Absent</Text>
          </View>
        </View>
      </Surface>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16 },
  summaryRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  summaryBox: { flex: 1, borderRadius: 14, padding: 14, alignItems: 'center' },
  calCard: { borderRadius: 16, padding: 14 },
  calHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 8 },
  weekDay: { width: '14.28%', textAlign: 'center', fontWeight: '700', fontSize: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.28%', height: 42, justifyContent: 'center', alignItems: 'center' },
  dayCircle: { width: 34, height: 34, borderRadius: 17, justifyContent: 'center', alignItems: 'center' },
  legendRow: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
