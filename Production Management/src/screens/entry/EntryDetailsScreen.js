import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Dialog, Divider, Portal, Surface, Text, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';

export default function EntryDetailsScreen({ navigation, route }) {
  const theme = useTheme();
  const entry = route.params?.entry || {
    id: '1',
    worker: 'Ramesh Kumar',
    shift: 'Morning',
    qty: 1500,
    amount: '₹180',
    time: '10:30 AM',
    status: 'Confirmed',
  };

  const [status, setStatus] = useState(entry.status);
  const [dialogVisible, setDialogVisible] = useState(false);

  const handleCancelEntry = () => {
    setStatus('Cancelled');
    setDialogVisible(false);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <View style={styles.topRow}>
          <Text variant="titleLarge" style={[styles.worker, { color: theme.colors.onSurface }]}>
            {entry.worker}
          </Text>
          <View
            style={[
              styles.badge,
              { backgroundColor: status === 'Cancelled' ? '#FEE2E2' : '#DCFCE7' },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                { color: status === 'Cancelled' ? COLORS.error : COLORS.success },
              ]}
            >
              {status}
            </Text>
          </View>
        </View>

        <Divider style={styles.divider} />

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Shift</Text>
          <Text style={[styles.val, { color: theme.colors.onSurface }]}>{entry.shift} Shift</Text>
        </View>
        <Divider />

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Quantity</Text>
          <Text style={[styles.val, { color: theme.colors.onSurface }]}>{entry.qty} units</Text>
        </View>
        <Divider />

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Payable Amount</Text>
          <Text style={[styles.val, styles.amount]}>{entry.amount}</Text>
        </View>
        <Divider />

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Recorded Time</Text>
          <Text style={[styles.val, { color: theme.colors.onSurface }]}>{entry.time}</Text>
        </View>
      </Surface>

      {status !== 'Cancelled' ? (
        <View style={styles.actions}>
          <Button
            mode="contained"
            icon="pencil-outline"
            style={styles.btn}
            contentStyle={styles.btnContent}
            onPress={() => navigation.navigate('EditEntry', { entry })}
          >
            Edit Entry
          </Button>
          <Button
            mode="outlined"
            icon="close-circle-outline"
            textColor={COLORS.error}
            style={[styles.btn, styles.cancelBtn]}
            contentStyle={styles.btnContent}
            onPress={() => setDialogVisible(true)}
          >
            Cancel Entry
          </Button>
        </View>
      ) : null}

      <Portal>
        <Dialog visible={dialogVisible} onDismiss={() => setDialogVisible(false)}>
          <Dialog.Title>Cancel Production Entry?</Dialog.Title>
          <Dialog.Content>
            <Text>
              Are you sure you want to cancel this entry for {entry.worker} ({entry.qty} units)?
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(false)}>No</Button>
            <Button textColor={COLORS.error} onPress={handleCancelEntry}>
              Yes, Cancel
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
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
    marginBottom: 20,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  worker: {
    fontWeight: '700',
    color: COLORS.text,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeText: {
    fontWeight: '700',
    fontSize: 12,
  },
  divider: {
    marginVertical: 14,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  label: {
    color: COLORS.textSecondary,
  },
  val: {
    fontWeight: '600',
    color: COLORS.text,
  },
  amount: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  actions: {
    gap: 12,
  },
  btn: {
    borderRadius: 10,
  },
  cancelBtn: {
    borderColor: COLORS.error,
  },
  btnContent: {
    height: 48,
  },
});
