import React, { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Avatar, Card, FAB, Searchbar, Text, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS } from '../../constants/appTheme';

const INITIAL_CUSTOMERS = [
  { id: '1', name: 'Shree Ganesh Traders', phone: '9826011223', city: 'Indore', balance: '₹12,500' },
  { id: '2', name: 'Mahaveer Agencies', phone: '9826044556', city: 'Bhopal', balance: '₹8,200' },
  { id: '3', name: 'Patel Distributors', phone: '9826077889', city: 'Ujjain', balance: '₹0' },
];

export default function CustomerListScreen({ navigation }) {
  const theme = useTheme();
  const [search, setSearch] = useState('');

  const filtered = INITIAL_CUSTOMERS.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.city.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text variant="headlineSmall" style={[styles.title, { color: theme.colors.onSurface }]}>
          Customers
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>Manage buyers & distributors</Text>

        <Searchbar
          placeholder="Search customer or city..."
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
            onPress={() => navigation.navigate('CustomerDetails', { customer: item })}
          >
            <Card.Content style={styles.row}>
              <Avatar.Text
                size={44}
                label={item.name.slice(0, 2).toUpperCase()}
                style={styles.avatar}
              />
              <View style={styles.infoCol}>
                <Text variant="titleSmall" style={[styles.name, { color: theme.colors.onSurface }]}>
                  {item.name}
                </Text>
                <Text style={[styles.meta, { color: theme.colors.onSurfaceVariant }]}>
                  {item.city} • {item.phone}
                </Text>
              </View>
              <View style={styles.rightCol}>
                <Text style={styles.balance}>{item.balance}</Text>
                <MaterialCommunityIcons
                  name="chevron-right"
                  size={20}
                  color={COLORS.textSecondary}
                />
              </View>
            </Card.Content>
          </Card>
        )}
      />

      <FAB
        icon="plus"
        label="Add Customer"
        style={styles.fab}
        color="#FFFFFF"
        onPress={() => navigation.navigate('AddCustomer')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
  },
  title: {
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    color: COLORS.textSecondary,
    marginTop: 2,
    marginBottom: 12,
  },
  searchBar: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    elevation: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 90,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    backgroundColor: COLORS.secondary,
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
  rightCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  balance: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 13,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: COLORS.primary,
  },
});
