import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Chip, Surface, Text, TextInput, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';

export default function EditEntryScreen({ navigation, route }) {
  const theme = useTheme();
  const entry = route.params?.entry || {
    worker: 'Ramesh Kumar',
    shift: 'Morning',
    qty: 1500,
  };

  const [qty, setQty] = useState(String(entry.qty));
  const [shift, setShift] = useState(entry.shift);
  const [notes, setNotes] = useState('');

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <Text variant="titleMedium" style={[styles.title, { color: theme.colors.onSurface }]}>
          Edit Entry — {entry.worker}
        </Text>

        <TextInput
          label="Quantity (units)"
          value={qty}
          onChangeText={setQty}
          mode="outlined"
          keyboardType="numeric"
          left={<TextInput.Icon icon="numeric" />}
          style={[styles.input, { backgroundColor: theme.colors.surface }]}
        />

        <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Shift</Text>
        <View style={styles.chipRow}>
          {['Morning', 'Afternoon', 'Night'].map((item) => (
            <Chip
              key={item}
              selected={shift === item}
              onPress={() => setShift(item)}
            >
              {item}
            </Chip>
          ))}
        </View>

        <TextInput
          label="Reason / Notes"
          value={notes}
          onChangeText={setNotes}
          mode="outlined"
          multiline
          style={[styles.input, { backgroundColor: theme.colors.surface }]}
        />

        <Button
          mode="contained"
          icon="check-circle-outline"
          contentStyle={styles.btnContent}
          style={styles.btn}
          onPress={() => navigation.goBack()}
        >
          Update Entry
        </Button>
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
    marginBottom: 16,
  },
  input: {
    marginBottom: 12,
    backgroundColor: COLORS.surface,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  btn: {
    borderRadius: 10,
    marginTop: 8,
  },
  btnContent: {
    height: 48,
  },
});
