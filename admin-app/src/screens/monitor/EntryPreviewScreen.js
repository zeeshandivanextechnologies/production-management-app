import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Divider, Surface, Text, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';

export default function EntryPreviewScreen({ navigation, route }) {
  const theme = useTheme();
  const {
    worker = { name: 'Ramesh Kumar', shift: 'Morning', rate: 120 },
    qty = 1000,
    amount = 120,
    notes = '',
  } = route.params || {};

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <Text variant="titleLarge" style={[styles.title, { color: theme.colors.onSurface }]}>
          Confirm Production Entry
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>Please verify the details before submitting</Text>

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Worker Name</Text>
          <Text style={[styles.val, { color: theme.colors.onSurface }]}>{worker.name}</Text>
        </View>
        <Divider />

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Shift</Text>
          <Text style={[styles.val, { color: theme.colors.onSurface }]}>{worker.shift} Shift</Text>
        </View>
        <Divider />

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Quantity</Text>
          <Text style={[styles.val, { color: theme.colors.onSurface }]}>{qty} units</Text>
        </View>
        <Divider />

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Rate</Text>
          <Text style={[styles.val, { color: theme.colors.onSurface }]}>₹{worker.rate} / 1000</Text>
        </View>
        <Divider />

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Total Payable</Text>
          <Text style={[styles.val, styles.amount]}>₹{amount}</Text>
        </View>

        {notes ? (
          <>
            <Divider />
            <View style={styles.notesBox}>
              <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Notes</Text>
              <Text style={[styles.notesText, { color: theme.colors.onSurface }]}>{notes}</Text>
            </View>
          </>
        ) : null}

        <View style={styles.btnRow}>
          <Button
            mode="outlined"
            style={styles.halfBtn}
            contentStyle={styles.btnContent}
            onPress={() => navigation.goBack()}
          >
            Edit
          </Button>
          <Button
            mode="contained"
            style={styles.halfBtn}
            contentStyle={styles.btnContent}
            onPress={() =>
              navigation.replace('EntrySuccess', { worker, qty, amount })
            }
          >
            Confirm & Save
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
    marginBottom: 20,
    fontSize: 13,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  val: {
    fontWeight: '600',
    color: COLORS.text,
    fontSize: 14,
  },
  amount: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 16,
  },
  notesBox: {
    paddingVertical: 12,
  },
  notesText: {
    color: COLORS.text,
    marginTop: 4,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 22,
  },
  halfBtn: {
    flex: 1,
    borderRadius: 10,
  },
  btnContent: {
    height: 48,
  },
});
