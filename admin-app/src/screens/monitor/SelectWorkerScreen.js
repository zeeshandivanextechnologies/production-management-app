import React, { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Avatar, Card, Searchbar, Text, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS } from '../../constants/appTheme';

const WORKERS = [
  { id: '1', name: 'Ramesh Kumar', shift: 'Morning', rate: 120 },
  { id: '2', name: 'Suresh Patel', shift: 'Morning', rate: 115 },
  { id: '3', name: 'Dinesh Yadav', shift: 'Night', rate: 125 },
  { id: '4', name: 'Mahesh Verma', shift: 'Afternoon', rate: 110 },
];

export default function SelectWorkerScreen({ navigation }) {
  const theme = useTheme();
  const [search, setSearch] = useState('');

  const filtered = WORKERS.filter((w) =>
    w.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.searchWrap}>
        <Searchbar
          placeholder="Search worker..."
          value={search}
          onChangeText={setSearch}
          style={[styles.searchBar, { backgroundColor: theme.colors.surface }]}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Card
            style={[styles.card, { backgroundColor: theme.colors.surface }]}
            mode="elevated"
            onPress={() => navigation.navigate('QuantityEntry', { worker: item })}
          >
            <Card.Content style={styles.row}>
              <Avatar.Text
                size={42}
                label={item.name.slice(0, 2).toUpperCase()}
                style={styles.avatar}
              />
              <View style={styles.infoCol}>
                <Text variant="titleSmall" style={[styles.name, { color: theme.colors.onSurface }]}>
                  {item.name}
                </Text>
                <Text style={[styles.meta, { color: theme.colors.onSurfaceVariant }]}>
                  {item.shift} Shift • ₹{item.rate}/1000
                </Text>
              </View>
              <MaterialCommunityIcons
                name="chevron-right"
                size={24}
                color={COLORS.textSecondary}
              />
            </Card.Content>
          </Card>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  searchWrap: {
    padding: 16,
    paddingBottom: 8,
  },
  searchBar: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    elevation: 1,
  },
  listContent: {
    padding: 16,
    paddingTop: 8,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    backgroundColor: COLORS.primary,
  },
  infoCol: {
    flex: 1,
  },
  name: {
    fontWeight: '700',
    color: COLORS.text,
  },
  meta: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
});
