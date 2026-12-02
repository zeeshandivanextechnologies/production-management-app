import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, Chip, Divider, List, Menu, Surface, Text, TextInput, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';
import { adminApi } from '../../services/api';

export default function AdvanceScreen({ navigation }) {
  const theme = useTheme();
  const [workers, setWorkers] = useState([]);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [amount, setAmount] = useState('500');
  const [reason, setReason] = useState('');
  const [recovery, setRecovery] = useState('Installments');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi
      .getUsers('', 'true')
      .then((res) => {
        const list = (res?.users || []).filter((u) => u.role === 'worker');
        setWorkers(list);
        if (list.length > 0) setSelectedWorker(list[0]);
      })
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    if (!selectedWorker?.id || !Number(amount)) {
      Alert.alert('Error', 'Select worker and enter valid amount');
      return;
    }
    setSaving(true);
    try {
      await adminApi.payWorker({
        worker_id: selectedWorker.id,
        amount: Number(amount),
        mode: 'Cash',
        notes: `Advance (${recovery})${reason ? `: ${reason}` : ''}`,
      });
      Alert.alert('Saved', 'Advance recorded successfully!');
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', e?.message || 'Failed to save advance');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <Text variant="titleMedium" style={[styles.title, { color: theme.colors.onSurface }]}>
          Give Advance / Udhaar
        </Text>

        <Menu
          visible={menuVisible}
          onDismiss={() => setMenuVisible(false)}
          style={{ left: 32, right: 32 }}
          contentStyle={{ width: '100%' }}
          anchor={
            <TouchableOpacity onPress={() => setMenuVisible(true)} activeOpacity={0.8} style={{ marginBottom: 14 }}>
              <Surface style={{ backgroundColor: theme.colors.background, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }} elevation={0}>
                <Text style={{ color: theme.colors.onSurface, fontWeight: '600' }}>
                  {selectedWorker ? `${selectedWorker.first_name} ${selectedWorker.last_name}` : 'Select Worker'}
                </Text>
                <List.Icon icon="chevron-down" />
              </Surface>
            </TouchableOpacity>
          }
        >
          {workers.map((w, idx) => (
            <React.Fragment key={w.id}>
              <Menu.Item
                title={`${w.first_name} ${w.last_name}`}
                onPress={() => {
                  setSelectedWorker(w);
                  setMenuVisible(false);
                }}
              />
              {idx < workers.length - 1 && <Divider />}
            </React.Fragment>
          ))}
        </Menu>

        <TextInput
          label="Advance Amount (₹)"
          value={amount}
          onChangeText={setAmount}
          mode="outlined"
          keyboardType="numeric"
          left={<TextInput.Icon icon="currency-inr" />}
          style={[styles.input, { backgroundColor: theme.colors.surface }]}
        />

        <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Recovery Plan</Text>
        <View style={styles.chipRow}>
          {['One-time', 'Installments'].map((item) => (
            <Chip
              key={item}
              selected={recovery === item}
              onPress={() => setRecovery(item)}
            >
              {item}
            </Chip>
          ))}
        </View>

        <TextInput
          label="Reason (Optional)"
          value={reason}
          onChangeText={setReason}
          mode="outlined"
          multiline
          style={[styles.input, { backgroundColor: theme.colors.surface }]}
        />

        <Button
          mode="contained"
          icon="check-circle-outline"
          loading={saving}
          disabled={saving}
          contentStyle={styles.btnContent}
          style={styles.btn}
          onPress={handleSave}
        >
          Save Advance
        </Button>
      </Surface>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16 },
  card: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 20 },
  title: { fontWeight: '700', color: COLORS.text, marginBottom: 16 },
  input: { marginBottom: 12, backgroundColor: COLORS.surface },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 8 },
  chipRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  btn: { borderRadius: 10, marginTop: 6 },
  btnContent: { height: 48 },
});
