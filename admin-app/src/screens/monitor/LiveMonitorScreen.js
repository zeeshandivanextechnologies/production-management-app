import React, { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Modal, Platform, RefreshControl, ScrollView, StyleSheet, ToastAndroid, TouchableOpacity, View } from 'react-native';
import { ActivityIndicator, Avatar, Button, Card, Chip, Divider, IconButton, Searchbar, Snackbar, Surface, Text, TextInput } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';
import { adminApi, getSelectedBranch } from '../../services/api';

export default function LiveMonitorScreen() {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const [month, setMonth] = useState(currentMonth);
  const [search, setSearch] = useState('');
  const [todayFilter, setTodayFilter] = useState('All'); // 'All' | 'Present' | 'Not Entered'
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedWorker, setSelectedWorker] = useState(null);
  const [summary, setSummary] = useState(null);
  const [selectedDay, setSelectedDay] = useState(new Date().getDate());
  const [calendarModalVisible, setCalendarModalVisible] = useState(false);
  const [qtyInput, setQtyInput] = useState('');
  const [editingEntryId, setEditingEntryId] = useState(null);
  const [deleteConfirmEntry, setDeleteConfirmEntry] = useState(null);
  const [msg, setMsg] = useState('');

  const loadWorkers = useCallback(async () => {
    try {
      const b = await getSelectedBranch();
      const selDate = `${month}-${String(selectedDay).padStart(2, '0')}`;
      const res = await adminApi.getUsers('', 'true', b?.id || '', selDate);
      setWorkers((res.users || []).filter((u) => u.role === 'worker'));
    } catch (e) {
      console.warn('Monitor error:', e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [month, selectedDay]);

  useEffect(() => {
    loadWorkers();
  }, [loadWorkers]);

  const openWorkerCalendar = async (worker) => {
    setSelectedWorker(worker);
    setQtyInput('');
    try {
      const res = await adminApi.getWorkerSummary(worker.id, month);
      setSummary(res);
    } catch (e) {
      setSummary({ entries: [], totalQty: 0, totalEarned: 0, totalPaid: 0, pending: 0 });
    }
  };

  const handleAddWork = async () => {
    if (!selectedWorker || !Number(qtyInput)) return;
    try {
      if (editingEntryId) {
        await adminApi.updateEntry(editingEntryId, Number(qtyInput));
        setEditingEntryId(null);
        setMsg('Entry updated!');
      } else {
        await adminApi.addEntry({
          worker_id: selectedWorker.id,
          qty_total: Number(qtyInput),
          rate_per_1000: 170,
        });
        setMsg('Daily work added!');
        if (Platform.OS === 'android') {
          ToastAndroid.show(`${selectedWorker.first_name || 'Worker'} ki entry add ho gayi!`, ToastAndroid.SHORT);
        }
        Alert.alert('Entry Added', `${selectedWorker.first_name || 'Worker'} ki entry add ho gayi hai!`);
      }
      setQtyInput('');
      const res = await adminApi.getWorkerSummary(selectedWorker.id, month);
      setSummary(res);
    } catch (e) {
      setMsg(e.message);
    }
  };

  const shiftMonth = async (delta) => {
    const [y, m] = month.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    const newMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    setMonth(newMonth);
    if (selectedWorker) {
      const res = await adminApi.getWorkerSummary(selectedWorker.id, newMonth).catch(() => null);
      if (res) setSummary(res);
    }
  };

  const getCalendarCells = (ym) => {
    const [y, m] = ym.split('-').map(Number);
    const firstDay = new Date(y, m - 1, 1).getDay(); // 0 = Sun
    const daysInMonth = new Date(y, m, 0).getDate();
    const blanks = Array.from({ length: firstDay }, () => null);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    return [...blanks, ...days];
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineSmall" style={styles.title}>
          Monthly Worker Monitor
        </Text>
        <Surface
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: COLORS.surface,
            borderRadius: 12,
            paddingHorizontal: 6,
          }}
          elevation={1}
        >
          <IconButton icon="chevron-left" size={24} onPress={() => shiftMonth(-1)} />
          <TouchableOpacity onPress={() => setCalendarModalVisible(true)}>
            <Text variant="titleMedium" style={{ fontWeight: '700', color: COLORS.primary }}>
              {month}-{String(selectedDay).padStart(2, '0')} 
            </Text>
          </TouchableOpacity>
          <IconButton icon="chevron-right" size={24} onPress={() => shiftMonth(1)} />
        </Surface>

        <Searchbar
          placeholder="Search by name, ID or mobile..."
          value={search}
          onChangeText={setSearch}
          style={{ backgroundColor: COLORS.surface, borderRadius: 12, marginTop: 10, elevation: 1 }}
        />
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
          {['All', 'Present', 'Not Entered'].map((f) => (
            <Chip key={f} selected={todayFilter === f} onPress={() => setTodayFilter(f)}>
              {f}
            </Chip>
          ))}
        </View>
      </View>

      {loading ? (
        <ActivityIndicator animating size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={workers.filter((w) => {
            const matchSearch =
              `${w.first_name} ${w.last_name}`.toLowerCase().includes(search.toLowerCase()) ||
              (w.employee_id || '').toLowerCase().includes(search.toLowerCase()) ||
              (w.mobile || '').includes(search);
            const matchFilter =
              todayFilter === 'All' ||
              (todayFilter === 'Present' && w.worked_today) ||
              (todayFilter === 'Not Entered' && !w.worked_today);
            return matchSearch && matchFilter;
          })}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadWorkers(); }} />}
          ListEmptyComponent={
            <Text style={{ textAlign: 'center', color: COLORS.textSecondary, marginTop: 30 }}>
              No active workers found
            </Text>
          }
          renderItem={({ item }) => (
            <Card style={styles.card} mode="elevated" onPress={() => openWorkerCalendar(item)}>
              <Card.Content style={[styles.row, { justifyContent: 'flex-start', gap: 12 }]}>
                {item.avatar_url ? (
                  <Avatar.Image size={44} source={{ uri: item.avatar_url }} />
                ) : (
                  <Avatar.Text
                    size={44}
                    label={`${item.first_name?.[0] || 'W'}${item.last_name?.[0] || ''}`.toUpperCase()}
                    style={{ backgroundColor: COLORS.primary }}
                  />
                )}
                <View style={{ flex: 1 }}>
                  <Text variant="titleSmall" style={styles.worker}>
                    {item.first_name} {item.last_name}
                  </Text>
                  <Text style={styles.meta}>
                    {item.employee_id} • {item.mobile}
                  </Text>
                </View>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: item.worked_today ? COLORS.success : COLORS.warning,
                    backgroundColor: item.worked_today ? '#DCFCE7' : '#FEF3C7',
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 8,
                  }}
                >
                  {item.worked_today ? 'Present ✓' : 'Pending'}
                </Text>
              </Card.Content>
            </Card>
          )}
        />
      )}

      <Modal visible={!!selectedWorker} animationType="slide" onRequestClose={() => setSelectedWorker(null)}>
        <View style={{ flex: 1, backgroundColor: COLORS.background, padding: 16, paddingTop: 48 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <Text variant="titleLarge" style={styles.worker}>
              {selectedWorker?.first_name} {selectedWorker?.last_name}
            </Text>
            <Button onPress={() => setSelectedWorker(null)}>Close</Button>
          </View>

          <Surface
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: COLORS.surface,
              borderRadius: 12,
              paddingHorizontal: 6,
              marginBottom: 12,
            }}
            elevation={1}
          >
            <IconButton icon="chevron-left" size={24} onPress={() => shiftMonth(-1)} />
            <Text variant="titleMedium" style={{ fontWeight: '700', color: COLORS.primary }}>
              {month}-{String(selectedDay).padStart(2, '0')}
            </Text>
            <IconButton icon="chevron-right" size={24} onPress={() => shiftMonth(1)} />
          </Surface>

          <Surface style={styles.addCard} elevation={2}>
            <Text variant="titleSmall" style={{ fontWeight: '700', marginBottom: 8 }}>
              {editingEntryId ? 'Update Work (Bidi)' : "Add Today's Work (Bidi)"}
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <TextInput
                placeholder="Quantity (e.g. 1500)"
                value={qtyInput}
                onChangeText={setQtyInput}
                mode="outlined"
                keyboardType="numeric"
                dense
                style={{ flex: 1, backgroundColor: COLORS.surface }}
              />
              {editingEntryId ? (
                <Button mode="outlined" compact onPress={() => { setEditingEntryId(null); setQtyInput(''); }}>
                  Cancel
                </Button>
              ) : null}
              <Button mode="contained" onPress={handleAddWork}>
                {editingEntryId ? 'Update' : 'Add'}
              </Button>
            </View>
          </Surface>

          <ScrollView style={{ flex: 1, marginVertical: 12 }}>
            <Text variant="titleSmall" style={{ fontWeight: '700', marginBottom: 8 }}>
              Tap a Date ({month})
            </Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginBottom: 6 }}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <Text key={d} style={{ width: '14.28%', textAlign: 'center', fontSize: 12, fontWeight: '700', color: COLORS.textSecondary }}>
                  {d}
                </Text>
              ))}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 14 }}>
              {getCalendarCells(month).map((day, idx) => {
                if (day === null) {
                  return <View key={`wblank-${idx}`} style={{ width: '14.28%', height: 38 }} />;
                }
                const dateStr = `${month}-${String(day).padStart(2, '0')}`;
                const hasWork = (summary?.entries || []).some((e) =>
                  String(e.entry_date).startsWith(dateStr)
                );
                const isSel = selectedDay === day;
                return (
                  <TouchableOpacity
                    key={day}
                    onPress={() => setSelectedDay(day)}
                    style={{
                      width: '14.28%',
                      height: 38,
                      justifyContent: 'center',
                      alignItems: 'center',
                      borderRadius: 8,
                      backgroundColor: isSel ? COLORS.primary : hasWork ? '#DBEAFE' : 'transparent',
                    }}
                  >
                    <Text
                      style={{
                        fontWeight: '600',
                        color: isSel ? '#FFFFFF' : hasWork ? COLORS.primary : COLORS.text,
                      }}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text variant="titleSmall" style={{ fontWeight: '700', marginBottom: 8 }}>
              Work on {month}-{String(selectedDay).padStart(2, '0')}
            </Text>
            {(summary?.entries || [])
              .filter((e) =>
                String(e.entry_date).startsWith(`${month}-${String(selectedDay).padStart(2, '0')}`)
              )
              .map((e) => (
                <Surface key={e.id} style={styles.dayRow} elevation={1}>
                  <View>
                    <Text style={{ fontWeight: '600', color: COLORS.text }}>
                      {String(e.entry_date).slice(0, 10)}
                    </Text>
                    <Text style={{ color: COLORS.primary, fontWeight: '700' }}>
                      {e.qty_total} Bidi (₹{e.amount})
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 4 }}>
                    <Button
                      compact
                      onPress={() => {
                        setEditingEntryId(e.id);
                        setQtyInput(String(e.qty_total));
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      compact
                      textColor={COLORS.error}
                      onPress={() => setDeleteConfirmEntry(e)}
                    >
                      Delete
                    </Button>
                  </View>

      <Modal visible={!!deleteConfirmEntry} transparent animationType="fade" onRequestClose={() => setDeleteConfirmEntry(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 }}>
          <Surface style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20 }} elevation={4}>
            <Text variant="titleMedium" style={{ fontWeight: '700', marginBottom: 8 }}>
              Confirm Delete
            </Text>
            <Text style={{ color: COLORS.textSecondary, marginBottom: 18 }}>
              Are you sure you want to delete this entry ({deleteConfirmEntry?.qty_total || 0} units)?
            </Text>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
              <Button onPress={() => setDeleteConfirmEntry(null)}>Cancel</Button>
              <Button
                mode="contained"
                buttonColor={COLORS.error}
                onPress={async () => {
                  const target = deleteConfirmEntry;
                  setDeleteConfirmEntry(null);
                  if (!target) return;
                  await adminApi.deleteEntry(target.id);
                  setMsg('Entry deleted!');
                  if (Platform.OS === 'android') {
                    ToastAndroid.show('Entry deleted!', ToastAndroid.SHORT);
                  }
                  Alert.alert('Entry Deleted', 'Entry delete ho gayi hai!');
                  const res = await adminApi.getWorkerSummary(selectedWorker.id, month);
                  setSummary(res);
                }}
              >
                Delete
              </Button>
            </View>
          </Surface>
        </View>
      </Modal>
                </Surface>
              ))}
          </ScrollView>

          <Surface style={styles.totalCard} elevation={3}>
            <View style={styles.totalRow}>
              <Text style={styles.meta}>Total Bidi:</Text>
              <Text style={styles.worker}>{summary?.totalQty ?? 0} units</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.meta}>Total Earned:</Text>
              <Text style={styles.worker}>₹{summary?.totalEarned ?? 0}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.meta}>Paid:</Text>
              <Text style={{ color: COLORS.success, fontWeight: '700' }}>₹{summary?.totalPaid ?? 0}</Text>
            </View>
            <Divider style={{ marginVertical: 6 }} />
            <View style={styles.totalRow}>
              <Text style={{ fontWeight: '700', color: COLORS.text }}>Pending Balance:</Text>
              <Text style={{ fontWeight: '700', color: (summary?.pending ?? 0) > 0 ? COLORS.error : COLORS.success }}>
                ₹{summary?.pending ?? 0} ({(summary?.pending ?? 0) > 0 ? 'Pending' : 'Paid'})
              </Text>
            </View>
          </Surface>
        </View>
      </Modal>

      <Snackbar visible={!!msg} onDismiss={() => setMsg('')} duration={2000}>{msg}</Snackbar>

      <Modal visible={calendarModalVisible} transparent animationType="fade" onRequestClose={() => setCalendarModalVisible(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 }}>
          <Surface style={{ backgroundColor: COLORS.surface, borderRadius: 16, padding: 18 }} elevation={4}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <IconButton icon="chevron-left" onPress={() => shiftMonth(-1)} />
              <Text variant="titleMedium" style={{ fontWeight: '700', color: COLORS.primary }}>{month}</Text>
              <IconButton icon="chevron-right" onPress={() => shiftMonth(1)} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginBottom: 8 }}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <Text key={d} style={{ width: '13%', textAlign: 'center', fontSize: 12, fontWeight: '700', color: COLORS.textSecondary }}>
                  {d}
                </Text>
              ))}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 14 }}>
              {getCalendarCells(month).map((day, idx) =>
                day === null ? (
                  <View key={`blank-${idx}`} style={{ width: '14.28%', height: 38 }} />
                ) : (
                  <TouchableOpacity
                    key={day}
                    onPress={() => {
                      setSelectedDay(day);
                      setCalendarModalVisible(false);
                    }}
                    style={{
                      width: '14.28%',
                      height: 38,
                      justifyContent: 'center',
                      alignItems: 'center',
                      borderRadius: 8,
                      backgroundColor: selectedDay === day ? COLORS.primary : 'transparent',
                    }}
                  >
                    <Text style={{ fontWeight: '600', color: selectedDay === day ? '#FFFFFF' : COLORS.text }}>
                      {day}
                    </Text>
                  </TouchableOpacity>
                )
              )}
            </View>
            <Button mode="outlined" onPress={() => setCalendarModalVisible(false)}>Close</Button>
          </Surface>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 52, paddingHorizontal: 16, paddingBottom: 10 },
  title: { fontWeight: '700', color: COLORS.text, marginBottom: 10 },
  list: { padding: 16 },
  card: { backgroundColor: COLORS.surface, borderRadius: 14, marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  worker: { fontWeight: '700', color: COLORS.text },
  meta: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  addCard: { backgroundColor: COLORS.surface, borderRadius: 14, padding: 14 },
  dayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
  },
  totalCard: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 16 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
});
