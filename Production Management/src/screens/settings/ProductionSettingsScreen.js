import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { ActivityIndicator, Divider, List, Surface, Text, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

export default function ProductionSettingsScreen() {
  const theme = useTheme();
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userApi
      .getRates()
      .then((res) => setRates(res.rates || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <ActivityIndicator animating size="large" color={COLORS.primary} style={{ flex: 1 }} />;
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <Text variant="titleMedium" style={[styles.title, { color: theme.colors.onSurface }]}>
          Active Rate & Bundle Rules (Set by Admin)
        </Text>
        {rates.length === 0 ? (
          <Text style={[styles.empty, { color: theme.colors.onSurfaceVariant }]}>No rate rules configured by Admin yet.</Text>
        ) : (
          rates.map((r, idx) => (
            <React.Fragment key={r.id}>
              <List.Item
                title={r.rule_name}
                description={`1 Bundle = ${r.bidi_per_bundle} Bidi • 1000 Bidi = ${r.bundles_per_1000} Bundles\nRate: ₹${r.rate_per_1000} / 1000 Bidi`}
                descriptionNumberOfLines={3}
                left={(p) => <List.Icon {...p} icon="currency-inr" />}
              />
              {idx < rates.length - 1 && <Divider />}
            </React.Fragment>
          ))
        )}
      </Surface>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16 },
  card: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 18, marginBottom: 16 },
  title: { fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  empty: { color: COLORS.textSecondary, fontSize: 13 },
});
