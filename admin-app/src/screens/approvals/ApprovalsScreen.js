import React, { useEffect, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Chip, Snackbar, Text } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';
import { adminApi } from '../../services/api';

export default function ApprovalsScreen() {
  const [tab, setTab] = useState('Pending Admins');
  const [items, setItems] = useState([]);
  const [pendingAdmins, setPendingAdmins] = useState([]);
  const [snack, setSnack] = useState('');

  useEffect(() => {
    adminApi
      .getPendingAdmins()
      .then((res) => setPendingAdmins(res.pendingAdmins || []))
      .catch(() => {});
    adminApi
      .getApprovals()
      .then((res) => setItems(res.approvals || []))
      .catch(() => {});
  }, []);

  const handleApproveAdmin = async (id) => {
    try {
      await adminApi.approveAdmin(id);
      setPendingAdmins((prev) => prev.filter((a) => a.id !== id));
      setSnack('Admin approved successfully!');
    } catch (e) {
      setSnack(e.message);
    }
  };

  const handleAction = async (id, status) => {
    try {
      await adminApi.reviewApproval(id, status);
      setItems((prev) => prev.filter((i) => i.id !== id));
      setSnack(`Request ${status}!`);
    } catch (e) {
      setSnack(e.message);
    }
  };

  const filtered = items.filter((i) => tab === 'All' || i.request_type === tab);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineSmall" style={styles.title}>
          Approvals ({items.length + pendingAdmins.length})
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
          {['Pending Admins', 'All', 'Entry Edit', 'Entry Cancel', 'Advance'].map((t) => (
            <Chip key={t} selected={tab === t} onPress={() => setTab(t)} style={styles.chip}>
              {t}
            </Chip>
          ))}
        </ScrollView>
      </View>

      {tab === 'Pending Admins' ? (
        <FlatList
          data={pendingAdmins}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.empty}>No pending admin approvals</Text>
          }
          renderItem={({ item }) => (
            <Card style={styles.card} mode="elevated">
              <Card.Content>
                <Text style={styles.typeTag}>New Admin Request • {item.employee_id}</Text>
                <Text variant="titleMedium" style={styles.worker}>
                  {item.first_name} {item.last_name}
                </Text>
                <Text style={styles.reason}>
                  Mobile: {item.mobile} • Email: {item.email || 'N/A'}
                </Text>
                <Text style={styles.reason}>
                  DOB: {item.dob || 'N/A'} • Gender: {item.gender || 'N/A'}
                </Text>
                <Text style={styles.reason}>
                  Aadhaar: {item.aadhaar || 'N/A'} • PAN: {item.pan_card || 'N/A'}
                </Text>
                <Text style={styles.reason}>
                  Address: {item.address || 'N/A'}
                </Text>
                <Text style={[styles.reason, { color: COLORS.primary, fontWeight: '600' }]}>
                  Aadhaar Photos: {item.aadhaar_front_url ? 'Front ✓' : 'Front ✗'} | {item.aadhaar_back_url ? 'Back ✓' : 'Back ✗'}
                </Text>
                <Button
                  mode="contained"
                  icon="check-circle-outline"
                  style={styles.btn}
                  onPress={() => handleApproveAdmin(item.id)}
                >
                  Approve Admin
                </Button>
              </Card.Content>
            </Card>
          )}
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.empty}>No pending requests</Text>
          }
          renderItem={({ item }) => (
            <Card style={styles.card} mode="elevated">
              <Card.Content>
                <Text style={styles.typeTag}>
                  {item.request_type} • By {item.first_name || 'Munshi'} {item.last_name || ''}
                </Text>
                <Text style={styles.diff}>
                  Old: {item.old_value || '-'} → New: {item.new_value || '-'}
                </Text>
                <Text style={styles.reason}>Reason: {item.reason || 'N/A'}</Text>

                <View style={styles.btnRow}>
                  <Button
                    mode="outlined"
                    textColor={COLORS.error}
                    style={styles.btn}
                    onPress={() => handleAction(item.id, 'rejected')}
                  >
                    Reject
                  </Button>
                  <Button
                    mode="contained"
                    style={styles.btn}
                    onPress={() => handleAction(item.id, 'approved')}
                  >
                    Approve
                  </Button>
                </View>
              </Card.Content>
            </Card>
          )}
        />
      )}

      <Snackbar visible={!!snack} onDismiss={() => setSnack('')} duration={2000}>
        {snack}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 52, paddingHorizontal: 16, paddingBottom: 8 },
  title: { fontWeight: '700', color: COLORS.text, marginBottom: 10 },
  chipRow: { marginBottom: 4 },
  chip: { marginRight: 8, borderRadius: 20 },
  list: { padding: 16 },
  card: { backgroundColor: COLORS.surface, borderRadius: 14, marginBottom: 12 },
  typeTag: { color: COLORS.primary, fontWeight: '700', fontSize: 12, marginBottom: 4 },
  worker: { fontWeight: '700', color: COLORS.text },
  diff: { color: COLORS.text, fontWeight: '600', marginTop: 4 },
  reason: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2, marginBottom: 6 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
  btn: { flex: 1, borderRadius: 8 },
  empty: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 30 },
});
