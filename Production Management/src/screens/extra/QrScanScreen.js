import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Snackbar, Surface, Text, TextInput, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

export default function QrScanScreen({ navigation }) {
  const theme = useTheme();
  const [workerId, setWorkerId] = useState('');
  const [foundWorker, setFoundWorker] = useState(null);
  const [loading, setLoading] = useState(false);
  const [snackMsg, setSnackMsg] = useState('');

  const handleOpenCamera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      setSnackMsg('Camera permission is required to scan QR.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({ quality: 0.5 });
    if (!res.canceled) {
      setSnackMsg('Camera captured. Enter Worker ID below to fetch details.');
    }
  };

  const handleFindWorker = async () => {
    const raw = workerId.trim();
    if (!raw) {
      setSnackMsg('Please enter a Worker ID (e.g. 1 or EMP-1001)');
      return;
    }
    const cleanId = raw.toUpperCase().startsWith('EMP-')
      ? String(Number(raw.slice(4)) - 1000)
      : raw;

    setLoading(true);
    setFoundWorker(null);
    try {
      const res = await userApi.getWorkerDetails(cleanId);
      if (res?.worker) {
        setFoundWorker({ ...res.worker, todayUnits: res.stats?.todayUnits || 0 });
      } else {
        setSnackMsg('Worker not found');
      }
    } catch {
      setSnackMsg('Worker not found for ID: ' + raw);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Surface style={[styles.scannerBox, { backgroundColor: theme.colors.surface }]} elevation={2}>
        <MaterialCommunityIcons name="qrcode-scan" size={88} color={COLORS.primary} />
        <Text variant="titleMedium" style={[styles.title, { color: theme.colors.onSurface }]}>
          Scan Worker QR Code
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>
          Point camera at worker ID card to start entry
        </Text>
        <Button mode="outlined" icon="camera" style={{ marginTop: 14, borderRadius: 10 }} onPress={handleOpenCamera}>
          Open Camera
        </Button>
      </Surface>

      <Surface style={[styles.manualCard, { backgroundColor: theme.colors.surface }]} elevation={1}>
        <TextInput
          label="Or Enter Worker ID (e.g. 1 or EMP-1001)"
          value={workerId}
          onChangeText={setWorkerId}
          mode="outlined"
          style={[styles.input, { backgroundColor: theme.colors.surface }]}
        />
        <Button
          mode="contained"
          loading={loading}
          disabled={loading}
          contentStyle={styles.btnContent}
          style={styles.btn}
          onPress={handleFindWorker}
        >
          Find Worker
        </Button>
      </Surface>

      {foundWorker && (
        <Surface style={[styles.manualCard, { backgroundColor: theme.colors.surface, marginTop: 14 }]} elevation={2}>
          <Text variant="titleMedium" style={{ color: theme.colors.onSurface, fontWeight: '700' }}>
            {foundWorker.firstName} {foundWorker.lastName}
          </Text>
          <Text style={{ color: theme.colors.onSurfaceVariant, marginTop: 4 }}>
            {foundWorker.employeeId} • {foundWorker.phone || 'No phone'}
          </Text>
          <Text style={{ color: COLORS.success, fontWeight: '700', marginTop: 6 }}>
            Today's Units: {foundWorker.todayUnits} • {foundWorker.active ? 'Active' : 'Inactive'}
          </Text>
        </Surface>
      )}

      <Snackbar visible={!!snackMsg} onDismiss={() => setSnackMsg('')} duration={2500}>
        {snackMsg}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 16, justifyContent: 'center' },
  scannerBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    marginBottom: 20,
  },
  title: { fontWeight: '700', color: COLORS.text, marginTop: 14 },
  subtitle: { color: COLORS.textSecondary, textAlign: 'center', marginTop: 4, fontSize: 13 },
  manualCard: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 16 },
  input: { marginBottom: 12, backgroundColor: COLORS.surface },
  btn: { borderRadius: 10 },
  btnContent: { height: 48 },
});
