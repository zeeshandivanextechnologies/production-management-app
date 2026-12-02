import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Card, Chip, Text, useTheme } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

export default function AttendanceScreen() {
  const theme = useTheme();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userApi
      .getAttendance()
      .then((res) => setList(res?.list || []))
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={theme.colors.primary} />
      ) : (
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.content}
          ListEmptyComponent={
            <Text style={{ textAlign: 'center', marginTop: 30, color: theme.colors.onSurfaceVariant }}>
              No attendance records found.
            </Text>
          }
          renderItem={({ item }) => (
            <Card style={[styles.card, { backgroundColor: theme.colors.surface }]} mode="elevated">
              <Card.Content>
                <Text variant="titleSmall" style={[styles.name, { color: theme.colors.onSurface }]}>
                  {item.name}
                </Text>
                <View style={styles.chipRow}>
                  {['Present', 'Half Day', 'Absent'].map((st) => (
                    <Chip
                      key={st}
                      selected={item.status === st}
                      compact
                    >
                      {st}
                    </Chip>
                  ))}
                </View>
              </Card.Content>
            </Card>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16 },
  card: { backgroundColor: COLORS.surface, borderRadius: 14, marginBottom: 12 },
  name: { fontWeight: '700', color: COLORS.text, marginBottom: 10 },
  chipRow: { flexDirection: 'row', gap: 8 },
});
