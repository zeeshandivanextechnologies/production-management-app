import React, { useEffect, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, Chip, HelperText, List, Searchbar, Snackbar, Surface, Switch, Text, TextInput } from 'react-native-paper';
import { COLORS } from '../../constants/appTheme';
import { adminApi } from '../../services/api';

export default function CreateBranchScreen({ navigation }) {
  // A. Basic Branch Details
  const [branchCode, setBranchCode] = useState('');
  const [branchName, setBranchName] = useState('');
  const [branchType, setBranchType] = useState('Factory');
  const [branchManager, setBranchManager] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [isActive, setIsActive] = useState(true);

  // B. Address Details
  const [country, setCountry] = useState('India');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [countriesList, setCountriesList] = useState([]);
  const [statesList, setStatesList] = useState([]);
  const [citiesList, setCitiesList] = useState([]);
  const [pickerType, setPickerType] = useState(null); // 'country' | 'state' | 'city' | null
  const [pickerSearch, setPickerSearch] = useState('');
  const [area, setArea] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [pinCode, setPinCode] = useState('');

  useEffect(() => {
    fetch('https://countriesnow.space/api/v0.1/countries/positions')
      .then((r) => r.json())
      .then((res) => {
        if (Array.isArray(res.data)) {
          setCountriesList(res.data.map((c) => c.name).sort());
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!country.trim()) return;
    fetch(`https://countriesnow.space/api/v0.1/countries/states/q?country=${encodeURIComponent(country.trim())}`)
      .then((r) => r.json())
      .then((res) => {
        if (res.data?.states) {
          setStatesList(res.data.states.map((s) => s.name));
        } else {
          setStatesList([]);
        }
      })
      .catch(() => setStatesList([]));
  }, [country]);

  useEffect(() => {
    if (!country.trim() || !state.trim()) return;
    fetch(
      `https://countriesnow.space/api/v0.1/countries/state/cities/q?country=${encodeURIComponent(
        country.trim()
      )}&state=${encodeURIComponent(state.trim())}`
    )
      .then((r) => r.json())
      .then((res) => {
        if (Array.isArray(res.data)) {
          setCitiesList(
            res.data.map((c) => c.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))
          );
        } else {
          setCitiesList([]);
        }
      })
      .catch(() => setCitiesList([]));
  }, [country, state]);

  // C. Production Details
  const [prodUnitCode, setProdUnitCode] = useState('');
  const [prodCapacity, setProdCapacity] = useState('');
  const [prodType, setProdType] = useState('');
  const [workingShift, setWorkingShift] = useState('General');
  const [workingDays, setWorkingDays] = useState('Mon - Sat');
  const [machineCount, setMachineCount] = useState('');
  const [supervisor, setSupervisor] = useState('');

  // D. Inventory & Warehouse Details
  const [warehouseName, setWarehouseName] = useState('');
  const [rawMaterialStore, setRawMaterialStore] = useState(true);
  const [finishedGoodsStore, setFinishedGoodsStore] = useState(true);
  const [minStockLevel, setMinStockLevel] = useState('');
  const [stockTransferPerm, setStockTransferPerm] = useState(true);

  // E. System Configuration
  const [branchAdmin, setBranchAdmin] = useState('');
  const [userAccess, setUserAccess] = useState('Role-based');
  const [parentBranch, setParentBranch] = useState('Head Office');
  const [financialYear, setFinancialYear] = useState('2026-2027');
  const [costCenterCode, setCostCenterCode] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setError('');
    if (!branchName.trim() || !city.trim()) {
      setError('Branch Name and City are required.');
      return;
    }

    setLoading(true);
    try {
      await adminApi.createBranch({
        name: branchName.trim(),
        city: city.trim(),
        branchCode,
        branchType,
        branchManager,
        contactNumber,
        email,
        isActive,
        country,
        state,
        area,
        fullAddress,
        pinCode,
        prodUnitCode,
        prodCapacity,
        prodType,
        workingShift,
        workingDays,
        machineCount,
        supervisor,
        warehouseName,
        rawMaterialStore,
        finishedGoodsStore,
        minStockLevel,
        stockTransferPerm,
      });
      setSaved(true);
      setTimeout(() => navigation.goBack(), 1000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={20}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* A. Basic Branch Details */}
        <Surface style={styles.card} elevation={2}>
          <Text variant="titleMedium" style={styles.sectionTitle}>A. Basic Branch Details</Text>
          <Text style={styles.label}>Branch Code</Text>
          <TextInput placeholder="Unique branch code" value={branchCode} onChangeText={setBranchCode} mode="outlined" style={styles.input} />
          <Text style={styles.label}>Branch Name *</Text>
          <TextInput placeholder="Branch ka naam" value={branchName} onChangeText={setBranchName} mode="outlined" style={styles.input} />
          <Text style={styles.label}>Branch Type</Text>
          <View style={styles.chipRow}>
            {['Factory', 'Warehouse', 'Production Unit'].map((t) => (
              <Chip key={t} selected={branchType === t} onPress={() => setBranchType(t)}>{t}</Chip>
            ))}
          </View>
          <Text style={styles.label}>Branch Manager</Text>
          <TextInput placeholder="Branch in-charge" value={branchManager} onChangeText={setBranchManager} mode="outlined" style={styles.input} />
          <Text style={styles.label}>Contact Number</Text>
          <TextInput placeholder="Branch mobile number" value={contactNumber} onChangeText={setContactNumber} mode="outlined" keyboardType="phone-pad" maxLength={10} style={styles.input} />
          <Text style={styles.label}>Email Address</Text>
          <TextInput placeholder="Official email" value={email} onChangeText={setEmail} mode="outlined" keyboardType="email-address" autoCapitalize="none" style={styles.input} />
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Branch Status ({isActive ? 'Active' : 'Inactive'})</Text>
            <Switch value={isActive} onValueChange={setIsActive} color={COLORS.success} />
          </View>
        </Surface>

        {/* B. Address Details */}
        <Surface style={styles.card} elevation={2}>
          <Text variant="titleMedium" style={styles.sectionTitle}>B. Address Details</Text>
          <Text style={styles.label}>Country *</Text>
          <TouchableOpacity onPress={() => { setPickerSearch(''); setPickerType('country'); }}>
            <TextInput
              placeholder="Select Country"
              value={country}
              mode="outlined"
              editable={false}
              right={<TextInput.Icon icon="chevron-down" onPress={() => { setPickerSearch(''); setPickerType('country'); }} />}
              style={styles.input}
            />
          </TouchableOpacity>

          <Text style={styles.label}>State *</Text>
          <TouchableOpacity onPress={() => { setPickerSearch(''); setPickerType('state'); }}>
            <TextInput
              placeholder="Select State"
              value={state}
              mode="outlined"
              editable={false}
              right={<TextInput.Icon icon="chevron-down" onPress={() => { setPickerSearch(''); setPickerType('state'); }} />}
              style={styles.input}
            />
          </TouchableOpacity>

          <Text style={styles.label}>City / District *</Text>
          <TouchableOpacity onPress={() => { setPickerSearch(''); setPickerType('city'); }}>
            <TextInput
              placeholder="Select City / District"
              value={city}
              mode="outlined"
              editable={false}
              right={<TextInput.Icon icon="chevron-down" onPress={() => { setPickerSearch(''); setPickerType('city'); }} />}
              style={styles.input}
            />
          </TouchableOpacity>
          <Text style={styles.label}>Area / Location</Text>
          <TextInput placeholder="Locality" value={area} onChangeText={setArea} mode="outlined" style={styles.input} />
          <Text style={styles.label}>Full Address</Text>
          <TextInput placeholder="Complete address" value={fullAddress} onChangeText={setFullAddress} mode="outlined" multiline numberOfLines={3} style={[styles.input, { minHeight: 80 }]} />
          <Text style={styles.label}>PIN Code</Text>
          <TextInput placeholder="Postal code" value={pinCode} onChangeText={setPinCode} mode="outlined" keyboardType="numeric" maxLength={6} style={styles.input} />
        </Surface>

        {/* C. Production Details */}
        <Surface style={styles.card} elevation={2}>
          <Text variant="titleMedium" style={styles.sectionTitle}>C. Production Details</Text>
          <Text style={styles.label}>Production Unit Code</Text>
          <TextInput placeholder="Unique production unit code" value={prodUnitCode} onChangeText={setProdUnitCode} mode="outlined" style={styles.input} />
          <Text style={styles.label}>Production Capacity</Text>
          <TextInput placeholder="Daily / Monthly capacity" value={prodCapacity} onChangeText={setProdCapacity} mode="outlined" style={styles.input} />
          <Text style={styles.label}>Production Type</Text>
          <TextInput placeholder="Manufacturing category" value={prodType} onChangeText={setProdType} mode="outlined" style={styles.input} />
          <Text style={styles.label}>Working Shift</Text>
          <View style={styles.chipRow}>
            {['General', 'Day', 'Night'].map((s) => (
              <Chip key={s} selected={workingShift === s} onPress={() => setWorkingShift(s)}>{s}</Chip>
            ))}
          </View>
          <Text style={styles.label}>Working Days</Text>
          <TextInput placeholder="Monday to Sunday" value={workingDays} onChangeText={setWorkingDays} mode="outlined" style={styles.input} />
          <Text style={styles.label}>Machine Count</Text>
          <TextInput placeholder="Total machines" value={machineCount} onChangeText={setMachineCount} mode="outlined" keyboardType="numeric" style={styles.input} />
          <Text style={styles.label}>Production Supervisor</Text>
          <TextInput placeholder="Supervisor name" value={supervisor} onChangeText={setSupervisor} mode="outlined" style={styles.input} />
        </Surface>

        {/* D. Inventory & Warehouse Details */}
        <Surface style={styles.card} elevation={2}>
          <Text variant="titleMedium" style={styles.sectionTitle}>D. Inventory & Warehouse Details</Text>
          <Text style={styles.label}>Warehouse Name</Text>
          <TextInput placeholder="Warehouse name" value={warehouseName} onChangeText={setWarehouseName} mode="outlined" style={styles.input} />
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Raw Material Store</Text>
            <Switch value={rawMaterialStore} onValueChange={setRawMaterialStore} color={COLORS.primary} />
          </View>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Finished Goods Store</Text>
            <Switch value={finishedGoodsStore} onValueChange={setFinishedGoodsStore} color={COLORS.primary} />
          </View>
          <Text style={styles.label}>Minimum Stock Level</Text>
          <TextInput placeholder="Minimum stock limit" value={minStockLevel} onChangeText={setMinStockLevel} mode="outlined" keyboardType="numeric" style={styles.input} />
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Stock Transfer Permission</Text>
            <Switch value={stockTransferPerm} onValueChange={setStockTransferPerm} color={COLORS.primary} />
          </View>
        </Surface>

        {error ? <HelperText type="error" visible>{error}</HelperText> : null}

        <Button
          mode="contained"
          icon="check-circle-outline"
          loading={loading}
          disabled={loading}
          contentStyle={styles.btnContent}
          style={styles.btn}
          onPress={handleSave}
        >
          Create Branch
        </Button>
      </ScrollView>

      <Snackbar visible={saved} onDismiss={() => setSaved(false)} duration={2000}>
        Branch created successfully!
      </Snackbar>

      <Modal visible={!!pickerType} animationType="slide" onRequestClose={() => setPickerType(null)}>
        <View style={{ flex: 1, backgroundColor: COLORS.background, padding: 16, paddingTop: 48 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Text variant="titleLarge" style={{ fontWeight: '700' }}>
              Select {pickerType === 'country' ? 'Country' : pickerType === 'state' ? 'State' : 'City / District'}
            </Text>
            <Button onPress={() => setPickerType(null)}>Close</Button>
          </View>
          <Searchbar
            placeholder="Search..."
            value={pickerSearch}
            onChangeText={setPickerSearch}
            style={{ marginBottom: 12, backgroundColor: COLORS.surface }}
          />
          <FlatList
            data={(pickerType === 'country' ? countriesList : pickerType === 'state' ? statesList : citiesList).filter((item) =>
              item.toLowerCase().includes(pickerSearch.toLowerCase())
            )}
            keyExtractor={(item, idx) => `${item}-${idx}`}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={{
                  paddingVertical: 14,
                  paddingHorizontal: 12,
                  borderBottomWidth: 1,
                  borderBottomColor: COLORS.border,
                  backgroundColor: COLORS.surface,
                }}
                onPress={() => {
                  if (pickerType === 'country') {
                    setCountry(item);
                    setState('');
                    setCity('');
                    setCitiesList([]);
                  } else if (pickerType === 'state') {
                    setState(item);
                    setCity('');
                  } else {
                    setCity(item);
                  }
                  setPickerType(null);
                }}
              >
                <Text style={{ fontSize: 15, color: COLORS.text }}>{item}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  container: { padding: 16, paddingBottom: 140 },
  card: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 18, marginBottom: 16 },
  sectionTitle: { fontWeight: '700', color: COLORS.primary, marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 6 },
  input: { marginBottom: 12, backgroundColor: COLORS.surface },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  switchLabel: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  btn: { borderRadius: 10, marginTop: 4 },
  btnContent: { height: 50 },
  
});
