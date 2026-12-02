import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Surface, Text, TextInput, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';

export default function QualityCheckScreen({ navigation, route }) {
  const theme = useTheme();
  const {
    worker = { name: 'Ramesh Kumar', shift: 'Morning', rate: 120 },
    qty = 1000,
    amount = 120,
    notes = '',
  } = route.params || {};

  const [gradeA, setGradeA] = useState(String(qty));
  const [gradeB, setGradeB] = useState('0');
  const [reject, setReject] = useState('0');

  const totalChecked =
    (Number(gradeA) || 0) + (Number(gradeB) || 0) + (Number(reject) || 0);

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <Text variant="titleLarge" style={[styles.title, { color: theme.colors.onSurface }]}>
          Quality Check
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>
          Split {qty} units into A / B / Reject grades
        </Text>

        <TextInput
          label="Grade A (Good)"
          value={gradeA}
          onChangeText={setGradeA}
          mode="outlined"
          keyboardType="numeric"
          style={[styles.input, { backgroundColor: theme.colors.surface }]}
        />
        <TextInput
          label="Grade B (Medium)"
          value={gradeB}
          onChangeText={setGradeB}
          mode="outlined"
          keyboardType="numeric"
          style={[styles.input, { backgroundColor: theme.colors.surface }]}
        />
        <TextInput
          label="Reject (Deduction)"
          value={reject}
          onChangeText={setReject}
          mode="outlined"
          keyboardType="numeric"
          style={[styles.input, { backgroundColor: theme.colors.surface }]}
        />

        <View style={[styles.totalBox, { backgroundColor: theme.colors.background }]}>
          <Text style={[styles.totalLabel, { color: theme.colors.onSurfaceVariant }]}>Total Checked</Text>
          <Text
            style={[
              styles.totalVal,
              { color: totalChecked === qty ? COLORS.success : COLORS.error },
            ]}
          >
            {totalChecked} / {qty}
          </Text>
        </View>

        <View style={styles.btnRow}>
          <Button
            mode="outlined"
            style={styles.halfBtn}
            contentStyle={styles.btnContent}
            onPress={() =>
              navigation.navigate('EntryPreview', { worker, qty, amount, notes })
            }
          >
            Skip
          </Button>
          <Button
            mode="contained"
            style={styles.halfBtn}
            contentStyle={styles.btnContent}
            onPress={() =>
              navigation.navigate('EntryPreview', { worker, qty, amount, notes })
            }
          >
            Next
          </Button>
        </View>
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
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
  },
  title: {
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 16,
  },
  input: {
    marginBottom: 12,
    backgroundColor: COLORS.surface,
  },
  totalBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.background,
    padding: 14,
    borderRadius: 12,
    marginVertical: 10,
  },
  totalLabel: {
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  totalVal: {
    fontWeight: '700',
    fontSize: 16,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
  },
  halfBtn: {
    flex: 1,
    borderRadius: 10,
  },
  btnContent: {
    height: 48,
  },
});
