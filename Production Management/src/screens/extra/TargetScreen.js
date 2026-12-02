import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Button, ProgressBar, Surface, Text, TextInput, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

export default function TargetScreen() {
  const theme = useTheme();
  const [dailyTarget, setDailyTarget] = useState('3700');
  const [achieved, setAchieved] = useState(0);

  useEffect(() => {
    userApi
      .getProductionOverview('Today')
      .then((res) => {
        if (res?.shifts?.[0]?.achieved !== undefined) {
          setAchieved(Number(res.shifts[0].achieved));
        }
        if (res?.shifts?.[0]?.target) {
          setDailyTarget(String(res.shifts[0].target));
        }
      })
      .catch(() => {});
  }, []);

  const targetNum = Number(dailyTarget) || 1;
  const progress = Math.min(1, achieved / targetNum);

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <Text variant="titleMedium" style={[styles.title, { color: theme.colors.onSurface }]}>
          Today's Target Progress
        </Text>
        <Text variant="headlineSmall" style={styles.val}>
          {achieved} / {dailyTarget} units
        </Text>
        <ProgressBar progress={progress} color={COLORS.primary} style={styles.progress} />
        <Text style={[styles.meta, { color: theme.colors.onSurfaceVariant }]}>{Math.round(progress * 100)}% achieved</Text>
      </Surface>

      <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <Text variant="titleMedium" style={[styles.title, { color: theme.colors.onSurface }]}>
          Set Daily Target
        </Text>
        <TextInput
          label="Daily Target (units)"
          value={dailyTarget}
          onChangeText={setDailyTarget}
          mode="outlined"
          keyboardType="numeric"
          style={[styles.input, { backgroundColor: theme.colors.surface }]}
        />
        <Button mode="contained" style={styles.btn} contentStyle={styles.btnContent}>
          Update Target
        </Button>
      </Surface>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16 },
  card: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 18, marginBottom: 16 },
  title: { fontWeight: '700', color: COLORS.text, marginBottom: 10 },
  val: { fontWeight: '700', color: COLORS.primary, marginBottom: 10 },
  progress: { height: 8, borderRadius: 4 },
  meta: { color: COLORS.textSecondary, fontSize: 12, marginTop: 8 },
  input: { marginBottom: 14, backgroundColor: COLORS.surface },
  btn: { borderRadius: 10 },
  btnContent: { height: 48 },
});
