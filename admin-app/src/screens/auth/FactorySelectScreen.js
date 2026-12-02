import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Card, Surface, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants/appTheme';
import { adminApi, saveSelectedBranch } from '../../services/api';

export default function FactorySelectScreen({ navigation }) {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getBranches()
      .then((res) => setBranches(res.branches || []))
      .catch(() => setBranches([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <View style={styles.container}>
      <Text variant="headlineSmall" style={styles.title}>
        Select Factory / Branch
      </Text>
      <Text style={styles.subtitle}>Choose a branch or create a new one</Text>

      {loading ? (
        <ActivityIndicator animating size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : branches.length === 0 ? (
        <Surface style={styles.emptyCard} elevation={1}>
          <MaterialCommunityIcons name="factory" size={48} color={COLORS.textSecondary} />
          <Text variant="titleMedium" style={styles.emptyTitle}>
            No Branches Found
          </Text>
          <Text style={styles.emptySub}>
            Create your first branch from the Dashboard
          </Text>
          <Button
            mode="contained"
            icon="plus"
            style={styles.btn}
            onPress={() => navigation.navigate('CreateBranch')}
          >
            Create First Branch
          </Button>
        </Surface>
      ) : (
        <FlatList
          data={branches}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <Card
              style={styles.card}
              mode="elevated"
              onPress={async () => {
                await saveSelectedBranch(item);
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'AdminTabs' }],
                });
              }}
            >
              <Card.Content style={styles.row}>
                <MaterialCommunityIcons name="factory" size={32} color={COLORS.primary} />
                <View style={styles.info}>
                  <Text variant="titleMedium" style={styles.name}>
                    {item.name}
                  </Text>
                  <Text style={styles.meta}>
                    {item.city} • {item.worker_count ?? 0} Workers
                  </Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={24} color={COLORS.textSecondary} />
              </Card.Content>
            </Card>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 16, paddingTop: 56 },
  title: { fontWeight: '700', color: COLORS.text },
  subtitle: { color: COLORS.textSecondary, marginTop: 2, marginBottom: 20 },
  card: { backgroundColor: COLORS.surface, borderRadius: 14, marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  info: { flex: 1 },
  name: { fontWeight: '700', color: COLORS.text },
  meta: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginTop: 20,
  },
  emptyTitle: { fontWeight: '700', color: COLORS.text, marginTop: 12 },
  emptySub: { color: COLORS.textSecondary, fontSize: 13, marginTop: 4, marginBottom: 18, textAlign: 'center' },
  btn: { borderRadius: 10 },
});
