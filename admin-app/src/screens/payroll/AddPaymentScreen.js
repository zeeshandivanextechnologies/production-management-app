import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, Chip, Divider, List, Menu, Surface, Text, TextInput, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';
import { adminApi } from '../../services/api';

export default function AddPaymentScreen({ navigation, route }) {
  const theme = useTheme();
  const [workers, setWorkers] = useState([]);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [amount, setAmount] = useState(route.params?.amount || '');
  const [mode, setMode] = useState('Cash');
  const [notes, setNotes] = useState('');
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
      const res = await adminApi.payWorker({
        worker_id: selectedWorker.id,
        amount: Number(amount),
        mode,
        notes,
      });
      navigation.replace('PaymentReceipt', {
        receipt: {
          worker: `${selectedWorker.first_name} ${selectedWorker.last_name}`,
          amount: `₹${Number(amount).toLocaleString('en-IN')}`,
          date: new Date().toLocaleDateString('en-IN'),
          mode,
          receiptNo: res?.payment?.receipt_no || `REC-${Math.floor(1000 + Math.random() * 9000)}`,
        },
      });
    } catch (e) {
      Alert.alert('Error', e?.message || 'Failed to record payment');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <Text variant="titleMedium" style={[styles.title, { color: theme.colors.onSurface }]}>
          Record Payment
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
          label="Amount (₹)"
          value={amount}
          onChangeText={setAmount}
          mode="outlined"
          keyboardType="numeric"
          left={<TextInput.Icon icon="currency-inr" />}
          style={[styles.input, { backgroundColor: theme.colors.surface }]}
        />

        <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Payment Mode</Text>
        <View style={styles.chipRow}>
          {['Cash', 'UPI', 'Bank Transfer'].map((item) => (
            <Chip
              key={item}
              selected={mode === item}
              onPress={() => setMode(item)}
            >
              {item}
            </Chip>
          ))}
        </View>

        <TextInput
          label="Notes (Optional)"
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
          onPress={handleSave}
        >
          Confirm Payment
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
    flexWrap: 'wrap',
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
