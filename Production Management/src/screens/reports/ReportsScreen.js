import React, { useEffect, useState } from 'react';
import { ScrollView, Share, StyleSheet, TouchableOpacity, View } from 'react-native';
import { ActivityIndicator, Button, Chip, DataTable, IconButton, Modal, Portal, Snackbar, Surface, Text, TextInput, useTheme } from 'react-native-paper';
import * as Print from 'expo-print';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export default function ReportsScreen() {
  const theme = useTheme();
  const [reportType, setReportType] = useState('Daily');
  const [fromDate, setFromDate] = useState('01/11/2026');
  const [toDate, setToDate] = useState('30/11/2026');
  const [activePicker, setActivePicker] = useState(null); // 'from' | 'to' | null
  const [calDate, setCalDate] = useState(new Date());
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [snackMsg, setSnackMsg] = useState('');

  const handleSelectDay = (day) => {
    const monthNum = String(calDate.getMonth() + 1).padStart(2, '0');
    const formatted = `${String(day).padStart(2, '0')}/${monthNum}/${calDate.getFullYear()}`;
    if (activePicker === 'from') setFromDate(formatted);
    if (activePicker === 'to') setToDate(formatted);
    setActivePicker(null);
  };

  const handleExport = async (format) => {
    if (!rows.length) {
      setSnackMsg('No report data to export.');
      return;
    }
    try {
      if (format === 'PDF') {
        const htmlRows = rows
          .map(
            (r) =>
              `<tr><td style="padding:8px;border:1px solid #ddd;">${r.label}</td><td style="padding:8px;border:1px solid #ddd;text-align:right;">${r.qty}</td><td style="padding:8px;border:1px solid #ddd;text-align:right;">${r.amount}</td></tr>`
          )
          .join('');
        const html = `<html><body style="font-family:sans-serif;padding:20px;"><h2>${reportType} Production Report</h2><p>${fromDate} - ${toDate}</p><table style="width:100%;border-collapse:collapse;"><thead><tr><th style="padding:8px;border:1px solid #ddd;text-align:left;">Category</th><th style="padding:8px;border:1px solid #ddd;text-align:right;">Units</th><th style="padding:8px;border:1px solid #ddd;text-align:right;">Amount</th></tr></thead><tbody>${htmlRows}</tbody></table></body></html>`;
        const { uri } = await Print.printToFileAsync({ html });
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Save PDF Report' });
        setSnackMsg(`${reportType} PDF downloaded!`);
      } else {
        const csv = ['Category,Units,Amount', ...rows.map((r) => `"${r.label}","${r.qty}","${r.amount}"`)].join('\n');
        const fileUri = `${FileSystem.documentDirectory}${reportType}_Report.csv`;
        await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: FileSystem.EncodingType.UTF8 });
        await Sharing.shareAsync(fileUri, { mimeType: 'text/csv', dialogTitle: 'Save Excel (CSV) Report' });
        setSnackMsg(`${reportType} Excel (CSV) downloaded!`);
      }
    } catch {
      const summary = [`${reportType} Report (${fromDate} - ${toDate})`, ...rows.map((r) => `${r.label}: ${r.qty} | ${r.amount}`)].join('\n');
      await Share.share({ title: `${reportType} Report`, message: summary }).catch(() => {});
      setSnackMsg(`${reportType} Report shared!`);
    }
  };

  const daysInMonth = new Date(calDate.getFullYear(), calDate.getMonth() + 1, 0).getDate();
  const firstDayOfWeek = new Date(calDate.getFullYear(), calDate.getMonth(), 1).getDay();

  useEffect(() => {
    setLoading(true);
    userApi
      .getReports(reportType)
      .then((res) => setRows(res?.rows || []))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [reportType]);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="headlineSmall" style={[styles.title, { color: theme.colors.onSurface }]}>
          Production Reports
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>Daily, weekly, monthly & worker-wise analytics</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          {['Daily', 'Weekly', 'Monthly', 'Worker-wise'].map((type) => (
            <Chip
              key={type}
              selected={reportType === type}
              onPress={() => setReportType(type)}
              style={styles.chip}
            >
              {type}
            </Chip>
          ))}
        </ScrollView>

        <Surface style={[styles.dateCard, { backgroundColor: theme.colors.surface }]} elevation={1}>
          <Text variant="titleSmall" style={[styles.sectionLabel, { color: theme.colors.onSurface }]}>
            Date Range Filter
          </Text>
          <View style={styles.dateRow}>
            <TouchableOpacity style={styles.dateInput} onPress={() => setActivePicker('from')} activeOpacity={0.8}>
              <TextInput
                label="From Date"
                value={fromDate}
                editable={false}
                mode="outlined"
                dense
                right={<TextInput.Icon icon="calendar" onPress={() => setActivePicker('from')} />}
                style={{ backgroundColor: theme.colors.surface }}
              />
            </TouchableOpacity>
            <TouchableOpacity style={styles.dateInput} onPress={() => setActivePicker('to')} activeOpacity={0.8}>
              <TextInput
                label="To Date"
                value={toDate}
                editable={false}
                mode="outlined"
                dense
                right={<TextInput.Icon icon="calendar" onPress={() => setActivePicker('to')} />}
                style={{ backgroundColor: theme.colors.surface }}
              />
            </TouchableOpacity>
          </View>
        </Surface>

        <Portal>
          <Modal
            visible={!!activePicker}
            onDismiss={() => setActivePicker(null)}
            contentContainerStyle={{
              backgroundColor: theme.colors.surface,
              margin: 20,
              padding: 16,
              borderRadius: 16,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <IconButton
                icon="chevron-left"
                onPress={() => setCalDate(new Date(calDate.getFullYear(), calDate.getMonth() - 1, 1))}
              />
              <Text variant="titleMedium" style={{ color: theme.colors.onSurface, fontWeight: '700' }}>
                {MONTHS[calDate.getMonth()]} ({String(calDate.getMonth() + 1).padStart(2, '0')}) {calDate.getFullYear()}
              </Text>
              <IconButton
                icon="chevron-right"
                onPress={() => setCalDate(new Date(calDate.getFullYear(), calDate.getMonth() + 1, 1))}
              />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginBottom: 6 }}>
              {DAYS.map((d) => (
                <Text key={d} style={{ width: 36, textAlign: 'center', color: theme.colors.onSurfaceVariant, fontWeight: '600', fontSize: 12 }}>
                  {d}
                </Text>
              ))}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                <View key={`empty-${i}`} style={{ width: '14.28%', height: 38 }} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                return (
                  <TouchableOpacity
                    key={day}
                    onPress={() => handleSelectDay(day)}
                    style={{ width: '14.28%', height: 38, justifyContent: 'center', alignItems: 'center', borderRadius: 19 }}
                  >
                    <Text style={{ color: theme.colors.onSurface, fontWeight: '500' }}>{day}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Modal>
        </Portal>

        <Surface style={[styles.tableCard, { backgroundColor: theme.colors.surface }]} elevation={2}>
          <Text variant="titleMedium" style={[styles.tableTitle, { color: theme.colors.onSurface }]}>
            {reportType} Report
          </Text>
          <DataTable>
            <DataTable.Header>
              <DataTable.Title>Category</DataTable.Title>
              <DataTable.Title numeric>Units</DataTable.Title>
              <DataTable.Title numeric>Payable</DataTable.Title>
            </DataTable.Header>

            {rows.map((row) => (
              <DataTable.Row key={row.label}>
                <DataTable.Cell>{row.label}</DataTable.Cell>
                <DataTable.Cell numeric>{row.qty}</DataTable.Cell>
                <DataTable.Cell numeric>{row.amount}</DataTable.Cell>
              </DataTable.Row>
            ))}
          </DataTable>
        </Surface>

        <View style={styles.exportRow}>
          <Button
            mode="contained"
            icon="file-pdf-box"
            style={styles.exportBtn}
            contentStyle={styles.btnContent}
            onPress={() => handleExport('PDF')}
          >
            Export PDF
          </Button>
          <Button
            mode="outlined"
            icon="file-excel"
            style={styles.exportBtn}
            contentStyle={styles.btnContent}
            onPress={() => handleExport('Excel')}
          >
            Export Excel
          </Button>
        </View>
      </ScrollView>

      <Snackbar
        visible={!!snackMsg}
        onDismiss={() => setSnackMsg('')}
        duration={2500}
      >
        {snackMsg}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  title: {
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    color: COLORS.textSecondary,
    marginTop: 2,
    marginBottom: 14,
  },
  chipScroll: {
    marginBottom: 14,
  },
  chip: {
    marginRight: 8,
    borderRadius: 20,
  },
  dateCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },
  sectionLabel: {
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 10,
  },
  dateInput: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  tableCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 14,
    marginBottom: 20,
  },
  tableTitle: {
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
  },
  exportRow: {
    flexDirection: 'row',
    gap: 12,
  },
  exportBtn: {
    flex: 1,
    borderRadius: 10,
  },
  btnContent: {
    height: 48,
  },
});
