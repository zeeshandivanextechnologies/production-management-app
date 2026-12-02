import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Chip, Surface, Text, TextInput, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';

const PRESET_QTYS = [500, 1000, 1500, 2000, 2500, 3000];

export default function QuantityEntryScreen({ navigation, route }) {
  const theme = useTheme();
  const worker = route.params?.worker || {
    name: 'Ramesh Kumar',
    shift: 'Morning',
    rate: 120,
  };

  const [selectedQty, setSelectedQty] = useState(1000);
  const [customQty, setCustomQty] = useState('');
  const [notes, setNotes] = useState('');

  const finalQty = customQty.trim() ? Number(customQty) || 0 : selectedQty;
  const estimatedPay = Math.round((finalQty / 1000) * worker.rate);

  const handleContinue = () => {
    navigation.navigate('QualityCheck', {
      worker,
      qty: finalQty,
      amount: estimatedPay,
      notes,
    });
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Surface style={styles.workerCard} elevation={1}>
        <Text style={styles.workerLabel}>Selected Worker</Text>
        <Text variant="titleMedium" style={[styles.workerName, { color: theme.colors.onSurface }]}>
          {worker.name}
        </Text>
        <Text style={[styles.workerMeta, { color: theme.colors.onSurfaceVariant }]}>
          {worker.shift} Shift • Rate: ₹{worker.rate} / 1000 units
        </Text>
      </Surface>

      <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
          Quick Quantity Select
        </Text>
        <View style={styles.presetGrid}>
          {PRESET_QTYS.map((qty) => (
            <Chip
              key={qty}
              selected={!customQty && selectedQty === qty}
              onPress={() => {
                setCustomQty('');
                setSelectedQty(qty);
              }}
              style={styles.presetChip}
            >
              {qty} units
            </Chip>
          ))}
        </View>

        <Text variant="titleSmall" style={[styles.customTitle, { color: theme.colors.onSurface }]}>
          Or Enter Custom Quantity
        </Text>
        <TextInput
          label="Custom Quantity (units)"
          value={customQty}
          onChangeText={setCustomQty}
          mode="outlined"
          keyboardType="numeric"
          left={<TextInput.Icon icon="numeric" />}
          style={[styles.input, { backgroundColor: theme.colors.surface }]}
        />

        <TextInput
          label="Notes (Optional)"
          value={notes}
          onChangeText={setNotes}
          mode="outlined"
          multiline
          style={[styles.input, { backgroundColor: theme.colors.surface }]}
        />

        <View style={[styles.totalBox, { backgroundColor: theme.colors.background }]}>
          <Text style={[styles.totalLabel, { color: theme.colors.onSurfaceVariant }]}>Estimated Payable</Text>
          <Text variant="headlineSmall" style={styles.totalVal}>
            ₹{estimatedPay}
          </Text>
        </View>

        <Button
          mode="contained"
          icon="arrow-right"
          contentStyle={styles.btnContent}
          style={styles.btn}
          disabled={finalQty <= 0}
          onPress={handleContinue}
        >
          Preview Entry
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
    paddingBottom: 24,
  },
  workerCard: {
    backgroundColor: '#EFF6FF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },
  workerLabel: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  workerName: {
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 2,
  },
  workerMeta: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
  },
  sectionTitle: {
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18,
  },
  presetChip: {
    borderRadius: 10,
  },
  customTitle: {
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  input: {
    marginBottom: 12,
    backgroundColor: COLORS.surface,
  },
  totalBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: 14,
    borderRadius: 12,
    marginBottom: 18,
  },
  totalLabel: {
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  totalVal: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  btn: {
    borderRadius: 10,
  },
  btnContent: {
    height: 48,
  },
});
