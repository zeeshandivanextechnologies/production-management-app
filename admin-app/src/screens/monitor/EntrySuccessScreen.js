import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Surface, Text, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS } from '../../constants/appTheme';

export default function EntrySuccessScreen({ navigation, route }) {
  const theme = useTheme();
  const {
    worker = { name: 'Ramesh Kumar' },
    qty = 1000,
    amount = 120,
  } = route.params || {};

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <View style={styles.iconCircle}>
          <MaterialCommunityIcons name="check-bold" size={44} color="#FFFFFF" />
        </View>
        <Text variant="headlineSmall" style={[styles.title, { color: theme.colors.onSurface }]}>
          Entry Saved!
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>
          {qty} units recorded for {worker.name} (₹{amount})
        </Text>

        <Button
          mode="contained"
          style={styles.btn}
          contentStyle={styles.btnContent}
          onPress={() => navigation.popToTop()}
        >
          Back to Daily Entries
        </Button>

        <Button
          mode="outlined"
          style={styles.btn}
          contentStyle={styles.btnContent}
          onPress={() => navigation.replace('SelectWorker')}
        >
          Add Another Entry
        </Button>
      </Surface>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 26,
    alignItems: 'center',
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.success,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  title: {
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  btn: {
    width: '100%',
    borderRadius: 10,
    marginBottom: 12,
  },
  btnContent: {
    height: 48,
  },
});
