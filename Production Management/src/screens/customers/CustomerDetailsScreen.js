import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Avatar, Button, Divider, List, Surface, Text, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';

export default function CustomerDetailsScreen({ navigation, route }) {
  const theme = useTheme();
  const customer = route.params?.customer || {
    id: '1',
    name: 'Shree Ganesh Traders',
    phone: '9826011223',
    city: 'Indore',
    balance: '₹12,500',
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Surface style={[styles.profileCard, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <Avatar.Text
          size={72}
          label={customer.name.slice(0, 2).toUpperCase()}
          style={styles.avatar}
        />
        <Text variant="titleLarge" style={[styles.name, { color: theme.colors.onSurface }]}>
          {customer.name}
        </Text>
        <Text style={[styles.city, { color: theme.colors.onSurfaceVariant }]}>{customer.city}</Text>
      </Surface>

      <Surface style={[styles.infoCard, { backgroundColor: theme.colors.surface }]} elevation={1}>
        <List.Item
          title="Phone Number"
          description={customer.phone}
          left={(props) => <List.Icon {...props} icon="phone-outline" />}
        />
        <Divider />
        <List.Item
          title="City"
          description={customer.city}
          left={(props) => <List.Icon {...props} icon="map-marker-outline" />}
        />
        <Divider />
        <List.Item
          title="Pending Balance"
          description={customer.balance}
          left={(props) => <List.Icon {...props} icon="currency-inr" />}
        />
      </Surface>

      <Button
        mode="contained"
        icon="pencil-outline"
        contentStyle={styles.btnContent}
        style={styles.editBtn}
        onPress={() => navigation.navigate('EditCustomer', { customer })}
      >
        Edit Customer
      </Button>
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
  profileCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 22,
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    backgroundColor: COLORS.secondary,
    marginBottom: 12,
  },
  name: {
    fontWeight: '700',
    color: COLORS.text,
  },
  city: {
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
  },
  editBtn: {
    borderRadius: 10,
  },
  btnContent: {
    height: 48,
  },
});
