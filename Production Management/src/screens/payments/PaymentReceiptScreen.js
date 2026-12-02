import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Divider, Surface, Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants/appTheme';

export default function PaymentReceiptScreen({ navigation, route }) {
  const theme = useTheme();
  const receipt = route.params?.receipt || {
    worker: 'Ramesh Kumar',
    amount: '₹1,440',
    date: '30 Nov 2026',
    mode: 'Cash',
    receiptNo: 'REC-1045',
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <View style={styles.iconCircle}>
          <MaterialCommunityIcons name="check-decagram" size={44} color={COLORS.success} />
        </View>
        <Text variant="titleLarge" style={[styles.title, { color: theme.colors.onSurface }]}>
          Payment Receipt
        </Text>
        <Text style={[styles.receiptNo, { color: theme.colors.onSurfaceVariant }]}>{receipt.receiptNo}</Text>

        <Divider style={styles.divider} />

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Paid To</Text>
          <Text style={[styles.val, { color: theme.colors.onSurface }]}>{receipt.worker}</Text>
        </View>
        <Divider />

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Date</Text>
          <Text style={[styles.val, { color: theme.colors.onSurface }]}>{receipt.date}</Text>
        </View>
        <Divider />

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Payment Mode</Text>
          <Text style={[styles.val, { color: theme.colors.onSurface }]}>{receipt.mode}</Text>
        </View>
        <Divider />

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>Amount Paid</Text>
          <Text style={[styles.val, styles.amount]}>{receipt.amount}</Text>
        </View>

        <Button
          mode="contained"
          style={styles.btn}
          contentStyle={styles.btnContent}
          onPress={() => navigation.popToTop()}
        >
          Back to Payments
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
    padding: 22,
  },
  iconCircle: {
    alignSelf: 'center',
    marginBottom: 10,
  },
  title: {
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  receiptNo: {
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontSize: 13,
    marginTop: 2,
  },
  divider: {
    marginVertical: 16,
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
    color: COLORS.success,
    fontWeight: '700',
    fontSize: 17,
  },
  btn: {
    borderRadius: 10,
    marginTop: 20,
  },
  btnContent: {
    height: 48,
  },
});
