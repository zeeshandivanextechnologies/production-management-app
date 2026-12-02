import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Button, Chip, Surface, Switch, Text, TextInput, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';

export default function AddWorkerScreen({ navigation }) {
  const theme = useTheme();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [rate, setRate] = useState('');
  const [shift, setShift] = useState('Morning');
  const [active, setActive] = useState(true);

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
          <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Worker Information
          </Text>

          <TextInput
            label="Full Name"
            value={name}
            onChangeText={setName}
            mode="outlined"
            left={<TextInput.Icon icon="account-outline" />}
            style={[styles.input, { backgroundColor: theme.colors.surface }]}
          />

          <TextInput
            label="Phone Number"
            value={phone}
            onChangeText={setPhone}
            mode="outlined"
            keyboardType="phone-pad"
            maxLength={10}
            left={<TextInput.Icon icon="phone-outline" />}
            style={[styles.input, { backgroundColor: theme.colors.surface }]}
          />

          <TextInput
            label="Rate per 1000 Units (₹)"
            value={rate}
            onChangeText={setRate}
            mode="outlined"
            keyboardType="numeric"
            left={<TextInput.Icon icon="currency-inr" />}
            style={[styles.input, { backgroundColor: theme.colors.surface }]}
          />

          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Select Shift</Text>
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

          <View style={[styles.switchRow, { borderColor: theme.colors.outline }]}>
            <View>
              <Text variant="titleSmall" style={[styles.switchLabel, { color: theme.colors.onSurface }]}>
                Active Status
              </Text>
              <Text style={[styles.switchSub, { color: theme.colors.onSurfaceVariant }]}>
                {active ? 'Worker is currently active' : 'Worker is inactive'}
              </Text>
            </View>
            <Switch value={active} onValueChange={setActive} color={COLORS.success} />
          </View>

          <Button
            mode="contained"
            icon="content-save-outline"
            contentStyle={styles.btnContent}
            style={styles.btn}
            onPress={() => navigation.goBack()}
          >
            Save Worker
          </Button>
        </Surface>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    padding: 16,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
  },
  sectionTitle: {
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
    marginBottom: 18,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginBottom: 18,
  },
  switchLabel: {
    fontWeight: '600',
    color: COLORS.text,
  },
  switchSub: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  btn: {
    borderRadius: 10,
  },
  btnContent: {
    height: 48,
  },
});
