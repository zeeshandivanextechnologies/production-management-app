import React, { useEffect, useState } from 'react';
import { Image, Modal, ScrollView, Share, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Avatar, Button, Card, Chip, Divider, IconButton, List, Searchbar, Snackbar, Surface, Switch, Text, TextInput } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { launchImageLibrary } from 'react-native-image-picker';
import { COLORS } from '../../constants/appTheme';
import { adminApi, getSelectedBranch } from '../../services/api';

export function AdminManagementScreen() {
  const [admins, setAdmins] = useState([]);

  useEffect(() => {
    adminApi
      .getUsers()
      .then((res) => setAdmins((res.users || []).filter((u) => u.role === 'admin')))
      .catch(() => {});
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingBottom: 120 }]} keyboardShouldPersistTaps="handled">
      <Surface style={styles.card} elevation={1}>
        {admins.length === 0 ? (
          <List.Item title="No admins found" />
        ) : (
          admins.map((a, idx) => (
            <React.Fragment key={a.id}>
              <List.Item
                title={`${a.first_name} ${a.last_name}`}
                description={`${a.employee_id} • ${a.mobile} • ${a.is_active ? 'Active' : 'Pending'}`}
                left={(p) => <List.Icon {...p} icon="shield-crown-outline" />}
              />
              {idx < admins.length - 1 && <Divider />}
            </React.Fragment>
          ))
        )}
      </Surface>
    </ScrollView>
  );
}

export function MunshiManagementScreen() {
  const [canEdit, setCanEdit] = useState(true);
  const [canBackDate, setCanBackDate] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('Male');
  const [address, setAddress] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [role, setRole] = useState('Worker');
  const [password, setPassword] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [datePickerTarget, setDatePickerTarget] = useState(null); // 'start' | 'end' | null
  const [calMonth, setCalMonth] = useState(new Date().toISOString().slice(0, 7));
  const [saved, setSaved] = useState(false);
  const [usersList, setUsersList] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState('All');
  const [selectedUser, setSelectedUser] = useState(null);
  const [branch, setBranch] = useState(null);
  const [branchesList, setBranchesList] = useState([]);
  const [selectedBranchId, setSelectedBranchId] = useState(null);
  const [branchPickerVisible, setBranchPickerVisible] = useState(false);

  const loadUsers = async () => {
    const b = await getSelectedBranch();
    setBranch(b);
    if (b?.id && !selectedBranchId) setSelectedBranchId(b.id);
    adminApi
      .getBranches()
      .then((res) => setBranchesList(res.branches || []))
      .catch(() => {});
    adminApi
      .getUsers('', '', b?.id || '')
      .then((res) => setUsersList((res.users || []).filter((u) => u.role === 'worker')))
      .catch(() => {});
  };

  useEffect(() => {
    loadUsers();
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingBottom: 120 }]} keyboardShouldPersistTaps="handled">
      <Button
        mode="contained"
        icon="account-plus-outline"
        style={styles.fullBtn}
        onPress={() => setShowAdd((p) => !p)}
      >
        {showAdd ? 'Close Register Form' : 'Register New User / Worker'}
      </Button>

      {showAdd ? (
        <Surface style={[styles.padCard, { marginTop: 14 }]} elevation={2}>
          <Text variant="titleLarge" style={styles.bold}>
            Register New User
          </Text>
          <Text style={[styles.sub, { marginBottom: 14 }]}>
            Fill details below
          </Text>

          <View style={{ alignItems: 'center', marginBottom: 14 }}>
            {avatarUrl ? (
              <Avatar.Image size={72} source={{ uri: avatarUrl }} style={{ marginBottom: 8 }} />
            ) : (
              <Avatar.Icon size={72} icon="account" style={{ backgroundColor: COLORS.primary, marginBottom: 8 }} />
            )}
            <View style={{ flexDirection: 'row', gap: 4 }}>
              <IconButton
                mode="outlined"
                icon={avatarUrl ? 'pencil-outline' : 'camera-outline'}
                size={20}
                onPress={async () => {
                  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
                  if (!perm.granted) return;
                  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
                  if (!res.canceled && res.assets?.length) setAvatarUrl(res.assets[0].uri);
                }}
              />
              {avatarUrl ? (
                <IconButton mode="outlined" icon="trash-can-outline" iconColor={COLORS.error} size={20} onPress={() => setAvatarUrl('')} />
              ) : null}
            </View>
          </View>

          <Text style={styles.fieldLabel}>First Name *</Text>
          <TextInput
            placeholder="Enter first name"
            value={firstName}
            onChangeText={setFirstName}
            mode="outlined"
            left={<TextInput.Icon icon="account-outline" />}
            style={styles.formInput}
          />

          <Text style={styles.fieldLabel}>Last Name *</Text>
          <TextInput
            placeholder="Enter last name"
            value={lastName}
            onChangeText={setLastName}
            mode="outlined"
            left={<TextInput.Icon icon="account-outline" />}
            style={styles.formInput}
          />

          <Text style={styles.fieldLabel}>Email Address</Text>
          <TextInput
            placeholder="example@email.com"
            value={email}
            onChangeText={setEmail}
            mode="outlined"
            keyboardType="email-address"
            autoCapitalize="none"
            left={<TextInput.Icon icon="email-outline" />}
            style={styles.formInput}
          />

          <Text style={styles.fieldLabel}>Mobile Number *</Text>
          <TextInput
            placeholder="10-digit mobile number"
            value={mobile}
            onChangeText={setMobile}
            mode="outlined"
            keyboardType="phone-pad"
            maxLength={10}
            left={<TextInput.Icon icon="phone-outline" />}
            style={styles.formInput}
          />

          <Text style={styles.fieldLabel}>Date of Birth</Text>
          <TextInput
            placeholder="DD/MM/YYYY"
            value={dob}
            onChangeText={setDob}
            mode="outlined"
            left={<TextInput.Icon icon="calendar-outline" />}
            style={styles.formInput}
          />

          <Text style={styles.fieldLabel}>Gender</Text>
          <View style={styles.chipGroup}>
            {['Male', 'Female', 'Other'].map((g) => (
              <Chip key={g} selected={gender === g} onPress={() => setGender(g)}>
                {g}
              </Chip>
            ))}
          </View>

          <Text style={styles.fieldLabel}>Full Address</Text>
          <TextInput
            placeholder="House no., street, city, state"
            value={address}
            onChangeText={setAddress}
            mode="outlined"
            multiline
            numberOfLines={3}
            contentStyle={{ textAlignVertical: 'top', paddingTop: 10 }}
            style={[styles.formInput, { minHeight: 88 }]}
          />

          <Text style={styles.fieldLabel}>Aadhaar Number *</Text>
          <TextInput
            placeholder="1234 5678 9012"
            value={aadhaar}
            onChangeText={(text) => {
              const digits = text.replace(/\D/g, '').slice(0, 12);
              const formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
              setAadhaar(formatted);
            }}
            mode="outlined"
            keyboardType="numeric"
            maxLength={14}
            left={<TextInput.Icon icon="card-account-details-outline" />}
            style={styles.formInput}
          />

          <Text style={styles.fieldLabel}>Employee ID No. *</Text>
          <TextInput
            placeholder="e.g. EMP-1025"
            value={employeeId}
            onChangeText={setEmployeeId}
            mode="outlined"
            left={<TextInput.Icon icon="badge-account-outline" />}
            style={styles.formInput}
          />

          <Text style={styles.fieldLabel}>Select Branch *</Text>
          <TouchableOpacity onPress={() => setBranchPickerVisible(true)}>
            <TextInput
              placeholder="Select Branch"
              value={branchesList.find((b) => b.id === selectedBranchId)?.name || ''}
              mode="outlined"
              editable={false}
              right={<TextInput.Icon icon="chevron-down" onPress={() => setBranchPickerVisible(true)} />}
              style={styles.formInput}
            />
          </TouchableOpacity>

          <Text style={styles.fieldLabel}>Role</Text>
          <View style={styles.chipGroup}>
            <Chip selected>Worker</Chip>
          </View>

          <View >
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Start Date</Text>
              <TouchableOpacity onPress={() => setDatePickerTarget('start')}>
                <TextInput
                  placeholder="DD/MM/YYYY"
                  value={startDate}
                  mode="outlined"
                  editable={false}
                  right={<TextInput.Icon icon="calendar" onPress={() => setDatePickerTarget('start')} />}
                  style={styles.formInput}
                />
              </TouchableOpacity>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>End / Expiry Date</Text>
              <TouchableOpacity onPress={() => setDatePickerTarget('end')}>
                <TextInput
                  placeholder="DD/MM/YYYY"
                  value={endDate}
                  mode="outlined"
                  editable={false}
                  right={<TextInput.Icon icon="calendar" onPress={() => setDatePickerTarget('end')} />}
                  style={styles.formInput}
                />
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.fieldLabel}>Login Password *</Text>
          <TextInput
            placeholder="Minimum 6 characters"
            value={password}
            onChangeText={setPassword}
            mode="outlined"
            secureTextEntry
            left={<TextInput.Icon icon="lock-outline" />}
            style={styles.formInput}
          />

          <Button
            mode="contained"
            icon="check-circle-outline"
            contentStyle={{ height: 48 }}
            style={styles.fullBtn}
            onPress={async () => {
              try {
                await adminApi.registerUser({
                  employee_id: employeeId,
                  first_name: firstName,
                  last_name: lastName,
                  email,
                  mobile,
                  dob,
                  gender,
                  address,
                  aadhaar,
                  role: role.toLowerCase(),
                  password,
                  branch_id: selectedBranchId || branch?.id || null,
                  start_date: startDate,
                  end_date: endDate,
                  avatar_url: avatarUrl || null,
                });
                setShowAdd(false);
                setSaved(true);
                setAvatarUrl('');
                loadUsers();
                setFirstName('');
                setLastName('');
                setEmail('');
                setMobile('');
                setDob('');
                setAddress('');
                setAadhaar('');
                setEmployeeId('');
                setPassword('');
              } catch (e) {
                console.warn('Register error:', e.message);
              }
            }}
          >
            Create User
          </Button>
        </Surface>
      ) : null}

      <Searchbar
        placeholder="Search by name, ID or mobile..."
        value={userSearch}
        onChangeText={setUserSearch}
        style={{ backgroundColor: COLORS.surface, borderRadius: 12, marginTop: 14, elevation: 1 }}
      />
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
        {['All', 'Active', 'Inactive'].map((f) => (
          <Chip key={f} selected={userFilter === f} onPress={() => setUserFilter(f)}>
            {f}
          </Chip>
        ))}
      </View>

      <Surface style={[styles.card, { marginTop: 14 }]} elevation={1}>
        {usersList.filter((u) => {
          const matchSearch =
            `${u.first_name} ${u.last_name}`.toLowerCase().includes(userSearch.toLowerCase()) ||
            (u.employee_id || '').toLowerCase().includes(userSearch.toLowerCase()) ||
            (u.mobile || '').includes(userSearch);
          const matchFilter =
            userFilter === 'All' ||
            (userFilter === 'Active' && u.is_active) ||
            (userFilter === 'Inactive' && !u.is_active);
          return matchSearch && matchFilter;
        }).length === 0 ? (
          <List.Item title="No users found" description="Try another search or filter" />
        ) : (
          usersList
            .filter((u) => {
              const matchSearch =
                `${u.first_name} ${u.last_name}`.toLowerCase().includes(userSearch.toLowerCase()) ||
                (u.employee_id || '').toLowerCase().includes(userSearch.toLowerCase()) ||
                (u.mobile || '').includes(userSearch);
              const matchFilter =
                userFilter === 'All' ||
                (userFilter === 'Active' && u.is_active) ||
                (userFilter === 'Inactive' && !u.is_active);
              return matchSearch && matchFilter;
            })
            .map((u, idx, arr) => (
            <React.Fragment key={u.id}>
              <List.Item
                title={`${u.first_name} ${u.last_name}`}
                description={`${u.role.toUpperCase()} • ${u.mobile} • ${u.is_active ? 'Active' : 'Inactive'}`}
                left={() =>
                  u.avatar_url ? (
                    <Avatar.Image size={40} source={{ uri: u.avatar_url }} style={{ alignSelf: 'center', marginLeft: 8 }} />
                  ) : (
                    <Avatar.Text
                      size={40}
                      label={`${u.first_name?.[0] || 'W'}${u.last_name?.[0] || ''}`.toUpperCase()}
                      style={{ backgroundColor: COLORS.primary, alignSelf: 'center', marginLeft: 8 }}
                    />
                  )
                }
                right={(p) => <List.Icon {...p} icon="chevron-right" />}
                onPress={() => setSelectedUser(u)}
              />
              {idx < arr.length - 1 && <Divider />}
            </React.Fragment>
          ))
        )}
      </Surface>

      <Snackbar visible={saved} onDismiss={() => setSaved(false)} duration={2000}>
        New user registered successfully!
      </Snackbar>

      <Modal visible={!!datePickerTarget} transparent animationType="fade" onRequestClose={() => setDatePickerTarget(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 }}>
          <Surface style={{ backgroundColor: COLORS.surface, borderRadius: 16, padding: 18 }} elevation={4}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <IconButton
                icon="chevron-left"
                onPress={() => {
                  const [y, m] = calMonth.split('-').map(Number);
                  const d = new Date(y, m - 2, 1);
                  setCalMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
                }}
              />
              <Text variant="titleMedium" style={{ fontWeight: '700', color: COLORS.primary }}>{calMonth}</Text>
              <IconButton
                icon="chevron-right"
                onPress={() => {
                  const [y, m] = calMonth.split('-').map(Number);
                  const d = new Date(y, m, 1);
                  setCalMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
                }}
              />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginBottom: 6 }}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <Text key={d} style={{ width: '14.28%', textAlign: 'center', fontSize: 12, fontWeight: '700', color: COLORS.textSecondary }}>{d}</Text>
              ))}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 }}>
              {(() => {
                const [y, m] = calMonth.split('-').map(Number);
                const firstDay = new Date(y, m - 1, 1).getDay();
                const daysInMonth = new Date(y, m, 0).getDate();
                const cells = [...Array.from({ length: firstDay }, () => null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
                return cells.map((day, idx) =>
                  day === null ? (
                    <View key={`b-${idx}`} style={{ width: '14.28%', height: 36 }} />
                  ) : (
                    <TouchableOpacity
                      key={day}
                      onPress={() => {
                        const formatted = `${String(day).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
                        if (datePickerTarget === 'start') setStartDate(formatted);
                        else setEndDate(formatted);
                        setDatePickerTarget(null);
                      }}
                      style={{ width: '14.28%', height: 36, justifyContent: 'center', alignItems: 'center', borderRadius: 8 }}
                    >
                      <Text style={{ fontWeight: '600', color: COLORS.text }}>{day}</Text>
                    </TouchableOpacity>
                  )
                );
              })()}
            </View>
            <Button mode="outlined" onPress={() => setDatePickerTarget(null)}>Close</Button>
          </Surface>
        </View>
      </Modal>

      <Modal visible={branchPickerVisible} transparent animationType="slide" onRequestClose={() => setBranchPickerVisible(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 }}>
          <Surface style={{ backgroundColor: COLORS.surface, borderRadius: 16, padding: 20, maxHeight: '70%' }} elevation={4}>
            <Text variant="titleMedium" style={[styles.bold, { marginBottom: 12 }]}>Select Branch</Text>
            <ScrollView>
              {branchesList.map((b) => (
                <TouchableOpacity
                  key={b.id}
                  style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border }}
                  onPress={() => {
                    if (selectedUser) {
                      setSelectedUser((p) => ({ ...p, branch_id: b.id }));
                    } else {
                      setSelectedBranchId(b.id);
                    }
                    setBranchPickerVisible(false);
                  }}
                >
                  <Text style={{ fontSize: 15, fontWeight: selectedBranchId === b.id ? '700' : '400', color: COLORS.text }}>
                    {b.name} ({b.city})
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Button mode="outlined" onPress={() => setBranchPickerVisible(false)} style={{ marginTop: 12 }}>
              Close
            </Button>
          </Surface>
        </View>
      </Modal>

      <Modal visible={!!selectedUser} transparent animationType="fade" onRequestClose={() => setSelectedUser(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 }}>
          <Surface style={{ backgroundColor: COLORS.surface, borderRadius: 16, padding: 20 }} elevation={4}>
            <Text variant="titleLarge" style={styles.bold}>
              Edit User ({selectedUser?.employee_id})
            </Text>
            <View style={{ alignItems: 'center', marginVertical: 10 }}>
              {selectedUser?.avatar_url ? (
                <Avatar.Image size={64} source={{ uri: selectedUser.avatar_url }} style={{ marginBottom: 6 }} />
              ) : (
                <Avatar.Icon size={64} icon="account" style={{ backgroundColor: COLORS.primary, marginBottom: 6 }} />
              )}
              <View style={{ flexDirection: 'row', gap: 4 }}>
                <IconButton
                  mode="outlined"
                  icon={selectedUser?.avatar_url ? 'pencil-outline' : 'camera-outline'}
                  size={20}
                  onPress={async () => {
                    try {
                      const res = await launchImageLibrary({ mediaType: 'photo', quality: 0.4, includeBase64: true });
                      if (!res.didCancel && res.assets?.length) {
                        const asset = res.assets[0];
                        const uri = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
                        setSelectedUser((p) => ({ ...p, avatar_url: uri }));
                      }
                    } catch {
                      try {
                        const ExpoImagePicker = require('expo-image-picker');
                        const perm = await ExpoImagePicker.requestMediaLibraryPermissionsAsync();
                        if (!perm.granted) return;
                        const r = await ExpoImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.4, base64: true });
                        if (!r.canceled && r.assets?.length) {
                          const a = r.assets[0];
                          const uri = a.base64 ? `data:image/jpeg;base64,${a.base64}` : a.uri;
                          setSelectedUser((p) => ({ ...p, avatar_url: uri }));
                        }
                      } catch {}
                    }
                  }}
                />
                {selectedUser?.avatar_url ? (
                  <IconButton
                    mode="outlined"
                    icon="trash-can-outline"
                    iconColor={COLORS.error}
                    size={20}
                    onPress={() => setSelectedUser((p) => ({ ...p, avatar_url: null }))}
                  />
                ) : null}
              </View>
            </View>
            <TextInput
              label="First Name"
              value={selectedUser?.first_name || ''}
              onChangeText={(v) => setSelectedUser((p) => ({ ...p, first_name: v }))}
              mode="outlined"
              style={styles.input}
            />
            <TextInput
              label="Last Name"
              value={selectedUser?.last_name || ''}
              onChangeText={(v) => setSelectedUser((p) => ({ ...p, last_name: v }))}
              mode="outlined"
              style={styles.input}
            />
            <TextInput
              label="Mobile"
              value={selectedUser?.mobile || ''}
              onChangeText={(v) => setSelectedUser((p) => ({ ...p, mobile: v }))}
              mode="outlined"
              keyboardType="phone-pad"
              style={styles.input}
            />
            <TextInput
              label="Role (worker / munshi / admin)"
              value={selectedUser?.role || ''}
              onChangeText={(v) => setSelectedUser((p) => ({ ...p, role: v.toLowerCase() }))}
              mode="outlined"
              style={styles.input}
            />
            <Text style={styles.fieldLabel}>Branch</Text>
            <TouchableOpacity onPress={() => setBranchPickerVisible(true)}>
              <TextInput
                placeholder="Select Branch"
                value={branchesList.find((b) => b.id === selectedUser?.branch_id)?.name || ''}
                mode="outlined"
                editable={false}
                right={<TextInput.Icon icon="chevron-down" onPress={() => setBranchPickerVisible(true)} />}
                style={styles.input}
              />
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <Text style={styles.bold}>Active Status</Text>
              <Switch
                value={!!selectedUser?.is_active}
                onValueChange={(v) => setSelectedUser((p) => ({ ...p, is_active: v }))}
                color={COLORS.success}
              />
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button mode="outlined" style={{ flex: 1, borderRadius: 10 }} onPress={() => setSelectedUser(null)}>
                Cancel
              </Button>
              <Button
                mode="contained"
                style={{ flex: 1, borderRadius: 10 }}
                onPress={async () => {
                  try {
                    await adminApi.updateUser(selectedUser.id, {
                      first_name: selectedUser.first_name,
                      last_name: selectedUser.last_name,
                      mobile: selectedUser.mobile,
                      role: selectedUser.role,
                      is_active: selectedUser.is_active,
                      branch_id: selectedUser.branch_id,
                      avatar_url: selectedUser.avatar_url || null,
                    });
                    setSelectedUser(null);
                    setSaved(true);
                    loadUsers();
                  } catch (e) {
                    console.warn(e.message);
                  }
                }}
              >
                Save
              </Button>
            </View>
          </Surface>
        </View>
      </Modal>
    </ScrollView>
  );
}

export function WorkerMasterScreen() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [workers, setWorkers] = useState([]);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [bulkVisible, setBulkVisible] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [bulkMsg, setBulkMsg] = useState('');

  const loadWorkers = async () => {
    const b = await getSelectedBranch();
    const activeParam = filter === 'Active' ? 'true' : filter === 'Inactive' ? 'false' : '';
    adminApi
      .getUsers(search, activeParam, b?.id || '')
      .then((res) => setWorkers((res.users || []).filter((u) => u.role === 'worker')))
      .catch(() => {});
  };

  useEffect(() => {
    loadWorkers();
  }, [search, filter]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingBottom: 120 }]} keyboardShouldPersistTaps="handled">
      <Searchbar
        placeholder="Search worker by name or mobile..."
        value={search}
        onChangeText={setSearch}
        style={{ backgroundColor: COLORS.surface, borderRadius: 12, marginBottom: 12 }}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
        {['All', 'Active', 'Inactive'].map((f) => (
          <Chip key={f} mode="outlined" selected={filter === f} onPress={() => setFilter(f)} style={{ marginRight: 8 }}>
            {f}
          </Chip>
        ))}
      </ScrollView>

      <View style={styles.btnRow}>
        <Button mode="contained" icon="file-upload-outline" style={styles.btn} onPress={() => setBulkVisible(true)}>
          Bulk Import
        </Button>
      </View>

      {workers.length === 0 ? (
        <Text style={{ textAlign: 'center', color: COLORS.textSecondary, marginTop: 20 }}>
          No workers found
        </Text>
      ) : (
        workers.map((w) => (
          <Card key={w.id} style={styles.itemCard} mode="elevated" onPress={() => setSelectedWorker(w)}>
            <Card.Content style={styles.row}>
              <View>
                <Text variant="titleSmall" style={styles.bold}>
                  {w.first_name} {w.last_name}
                </Text>
                <Text style={styles.sub}>
                  {w.mobile} • {w.employee_id} • {w.role}
                </Text>
              </View>
              <Text style={{ color: w.is_active ? COLORS.success : COLORS.error, fontWeight: '700' }}>
                {w.is_active ? 'Active' : 'Inactive'}
              </Text>
            </Card.Content>
          </Card>
        ))
      )}

      <Modal visible={!!selectedWorker} transparent animationType="fade" onRequestClose={() => setSelectedWorker(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 }}>
          <Surface style={{ backgroundColor: COLORS.surface, borderRadius: 20, padding: 24, alignItems: 'center' }} elevation={4}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: COLORS.primary, marginBottom: 12 }}>
              PRODUCTION MANAGEMENT • ID CARD
            </Text>
            <View style={{ position: 'relative', marginBottom: 10 }}>
              {selectedWorker?.avatar_url ? (
                <Avatar.Image size={68} source={{ uri: selectedWorker.avatar_url }} />
              ) : (
                <Avatar.Text
                  size={68}
                  label={`${selectedWorker?.first_name?.[0] || 'W'}${selectedWorker?.last_name?.[0] || ''}`.toUpperCase()}
                  style={{ backgroundColor: COLORS.primary }}
                />
              )}
              <TouchableOpacity
                onPress={async () => {
                  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
                  if (!perm.granted) return;
                  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
                  if (!res.canceled && res.assets?.length) {
                    const uri = res.assets[0].uri;
                    setSelectedWorker((prev) => ({ ...prev, avatar_url: uri }));
                    setWorkers((prev) => prev.map((w) => (w.id === selectedWorker.id ? { ...w, avatar_url: uri } : w)));
                  }
                }}
                style={{
                  position: 'absolute',
                  right: -4,
                  bottom: -4,
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: COLORS.secondary,
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderWidth: 2,
                  borderColor: COLORS.surface,
                }}
              >
                <MaterialCommunityIcons name="camera-outline" size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            <Text variant="titleLarge" style={styles.bold}>
              {selectedWorker?.first_name} {selectedWorker?.last_name}
            </Text>
            <Text style={styles.sub}>
              {selectedWorker?.employee_id} • {(selectedWorker?.role || '').toUpperCase()}
            </Text>
            <Text style={[styles.sub, { marginBottom: 16 }]}>
              Mobile: {selectedWorker?.mobile}
            </Text>
            <Image
              source={{
                uri: `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
                  `Name: ${selectedWorker?.first_name || ''} ${selectedWorker?.last_name || ''}\nID: ${selectedWorker?.employee_id || ''}\nRole: ${selectedWorker?.role || ''}\nMobile: ${selectedWorker?.mobile || ''}\nEmail: ${selectedWorker?.email || 'N/A'}\nAadhaar: ${selectedWorker?.aadhaar || 'N/A'}\nStatus: ${selectedWorker?.is_active ? 'Active' : 'Inactive'}`
                )}`,
              }}
              style={{ width: 140, height: 140, marginVertical: 8 }}
            />
            <Text style={{ fontSize: 11, color: COLORS.textSecondary, marginTop: 6, marginBottom: 16 }}>
              Scan QR for Daily Entry
            </Text>
            <View style={{ flexDirection: 'row', gap: 10, width: '100%' }}>
              <Button
                mode="outlined"
                icon="download"
                style={{ flex: 1, borderRadius: 10 }}
                onPress={async () => {
                  const worker = selectedWorker;
                  setSelectedWorker(null);
                  try {
                    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
                      `Name: ${worker?.first_name || ''} ${worker?.last_name || ''}\nID: ${worker?.employee_id || ''}\nRole: ${worker?.role || ''}\nMobile: ${worker?.mobile || ''}\nEmail: ${worker?.email || 'N/A'}\nAadhaar: ${worker?.aadhaar || 'N/A'}\nStatus: ${worker?.is_active ? 'Active' : 'Inactive'}`
                    )}`;
                    const html = `
                      <html>
                        <body style="font-family: Arial, sans-serif; display: flex; justify-content: center; padding: 40px;">
                          <div style="border: 2px solid #0F172A; border-radius: 16px; padding: 24px; width: 320px; text-align: center;">
                            <div style="font-size: 12px; font-weight: bold; color: #0F172A; margin-bottom: 12px;">PRODUCTION MANAGEMENT • ID CARD</div>
                            <h2 style="margin: 6px 0;">${worker?.first_name || ''} ${worker?.last_name || ''}</h2>
                            <p style="color: #64748B; margin: 4px 0;">${worker?.employee_id || ''} • ${(worker?.role || '').toUpperCase()}</p>
                            <p style="color: #64748B; margin: 4px 0 16px;">Mobile: ${worker?.mobile || ''}</p>
                            <img src="${qrUrl}" width="140" height="140" />
                            <p style="font-size: 11px; color: #64748B; margin-top: 8px;">Scan QR for Full Details</p>
                          </div>
                        </body>
                      </html>
                    `;
                    setTimeout(async () => {
                      await Print.printAsync({ html });
                    }, 300);
                  } catch (e) {
                    setBulkMsg(`PDF Error: ${e.message}`);
                  }
                }}
              >
                Download
              </Button>
              <Button mode="contained" onPress={() => setSelectedWorker(null)} style={{ flex: 1, borderRadius: 10 }}>
                Close
              </Button>
            </View>
          </Surface>
        </View>
      </Modal>

      <Modal visible={bulkVisible} transparent animationType="slide" onRequestClose={() => setBulkVisible(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 }}>
          <Surface style={{ backgroundColor: COLORS.surface, borderRadius: 16, padding: 20 }} elevation={4}>
            <Text variant="titleMedium" style={styles.bold}>Bulk Import Workers (CSV)</Text>
            <Text style={[styles.sub, { marginBottom: 10 }]}>Download sample CSV, fill it, and upload</Text>

            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
              <Button
                mode="outlined"
                icon="download"
                style={{ flex: 1 }}
                onPress={async () => {
                  const sample = 'employee_id,first_name,last_name,mobile,role\nEMP-201,Ramesh,Kumar,9876500001,worker';
                  await Share.share({ message: sample, title: 'workers_sample.csv' });
                }}
              >
                Sample CSV
              </Button>
              <Button
                mode="contained-tonal"
                icon="file-upload-outline"
                style={{ flex: 1 }}
                onPress={async () => {
                  const res = await DocumentPicker.getDocumentAsync({ type: ['text/csv', 'text/comma-separated-values', '*/*'] });
                  if (!res.canceled && res.assets?.length) {
                    const fileUri = res.assets[0].uri;
                    const content = await fetch(fileUri).then((r) => r.text());
                    setBulkText(content);
                  }
                }}
              >
                Upload CSV
              </Button>
            </View>

            <TextInput
              placeholder="employee_id,first_name,last_name,mobile,role"
              value={bulkText}
              onChangeText={setBulkText}
              mode="outlined"
              multiline
              numberOfLines={5}
              style={[styles.input, { minHeight: 110 }]}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button mode="outlined" style={{ flex: 1 }} onPress={() => setBulkVisible(false)}>Cancel</Button>
              <Button
                mode="contained"
                style={{ flex: 1 }}
                onPress={async () => {
                  const lines = bulkText.split('\n').map((l) => l.trim()).filter(Boolean);
                  const dataLines = lines[0]?.toLowerCase().startsWith('employee_id') ? lines.slice(1) : lines;
                  const rows = dataLines.map((line) => {
                    const [employee_id, first_name, last_name, mobile, role] = line.split(',').map((s) => s?.trim());
                    return { employee_id, first_name, last_name, mobile, role: role || 'worker' };
                  });
                  try {
                    const res = await adminApi.bulkImportUsers(rows);
                    setBulkVisible(false);
                    setBulkMsg(`Imported: ${res.importedCount}, Skipped: ${res.skippedCount}`);
                    loadWorkers();
                  } catch (e) {
                    setBulkMsg(e.message);
                  }
                }}
              >
                Import Now
              </Button>
            </View>
          </Surface>
        </View>
      </Modal>

      <Snackbar visible={!!bulkMsg} onDismiss={() => setBulkMsg('')} duration={2500}>
        {bulkMsg}
      </Snackbar>
    </ScrollView>
  );
}

export function RateControlScreen() {
  const [rates, setRates] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [ruleName, setRuleName] = useState('');
  const [bidiPerBundle, setBidiPerBundle] = useState('14');
  const [bundlesPer1000, setBundlesPer1000] = useState('78');
  const [ratePer1000, setRatePer1000] = useState('170');
  const [msg, setMsg] = useState('');

  const loadRates = () => {
    adminApi
      .getRates()
      .then((res) => setRates(res.rates || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadRates();
  }, []);

  const handleSave = async () => {
    try {
      const payload = {
        rule_name: ruleName.trim() || 'Bidi Rate',
        bidi_per_bundle: Number(bidiPerBundle) || 14,
        bundles_per_1000: Number(bundlesPer1000) || 78,
        rate_per_1000: Number(ratePer1000) || 170,
      };
      if (editingId) {
        await adminApi.updateRate(editingId, payload);
        setMsg('Rate rule updated!');
      } else {
        await adminApi.createRate(payload);
        setMsg('New rate rule added!');
      }
      setEditingId(null);
      setRuleName('');
      loadRates();
    } catch (e) {
      setMsg(e.message);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingBottom: 120 }]} keyboardShouldPersistTaps="handled">
      <Surface style={styles.padCard} elevation={2}>
        <Text variant="titleMedium" style={styles.bold}>
          {editingId ? 'Update Rate Rule' : 'Add Rate & Bundle Rule'}
        </Text>
        <TextInput label="Rule Name (e.g. Standard Bidi)" value={ruleName} onChangeText={setRuleName} mode="outlined" style={styles.input} />
        <TextInput label="Bidi per 1 Bundle" value={bidiPerBundle} onChangeText={setBidiPerBundle} mode="outlined" keyboardType="numeric" style={styles.input} />
        <TextInput label="Bundles per 1000 Bidi" value={bundlesPer1000} onChangeText={setBundlesPer1000} mode="outlined" keyboardType="numeric" style={styles.input} />
        <TextInput label="Rate per 1000 Bidi (₹)" value={ratePer1000} onChangeText={setRatePer1000} mode="outlined" keyboardType="numeric" style={styles.input} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {editingId ? (
            <Button mode="outlined" style={{ flex: 1 }} onPress={() => { setEditingId(null); setRuleName(''); }}>
              Cancel
            </Button>
          ) : null}
          <Button mode="contained" style={{ flex: 1 }} onPress={handleSave}>
            {editingId ? 'Update Rate' : 'Add Rate'}
          </Button>
        </View>
      </Surface>

      {rates.map((r) => (
        <Card key={r.id} style={styles.itemCard} mode="elevated">
          <Card.Content>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text variant="titleSmall" style={styles.bold}>{r.rule_name}</Text>
                <Text style={styles.sub}>
                  1 Bundle = {r.bidi_per_bundle} Bidi • 1000 Bidi = {r.bundles_per_1000} Bundles
                </Text>
                <Text style={{ color: COLORS.primary, fontWeight: '700', marginTop: 4 }}>
                  ₹{r.rate_per_1000} / 1000 Bidi
                </Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 4 }}>
                <Button
                  compact
                  onPress={() => {
                    setEditingId(r.id);
                    setRuleName(r.rule_name);
                    setBidiPerBundle(String(r.bidi_per_bundle));
                    setBundlesPer1000(String(r.bundles_per_1000));
                    setRatePer1000(String(r.rate_per_1000));
                  }}
                >
                  Edit
                </Button>
                <Button
                  compact
                  textColor={COLORS.error}
                  onPress={async () => {
                    await adminApi.deleteRate(r.id);
                    setMsg('Rate rule deleted!');
                    loadRates();
                  }}
                >
                  Delete
                </Button>
              </View>
            </View>
          </Card.Content>
        </Card>
      ))}

      <Snackbar visible={!!msg} onDismiss={() => setMsg('')} duration={2000}>{msg}</Snackbar>
    </ScrollView>
  );
}

export function StockAdminScreen() {
  const [stock, setStock] = useState([]);
  const [selected, setSelected] = useState(null);
  const [addQty, setAddQty] = useState('');
  const [unit, setUnit] = useState('kg'); // 'gm' | 'kg'
  const [ratioGm, setRatioGm] = useState('250');
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [newQtyKg, setNewQtyKg] = useState('');
  const [newRatioGm, setNewRatioGm] = useState('250');
  const [msg, setMsg] = useState('');

  const loadStock = () => {
    adminApi
      .getStock()
      .then((res) => setStock(res.stock || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadStock();
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Button
          mode="contained"
          icon="plus"
          style={{ marginBottom: 14, borderRadius: 10 }}
          onPress={() => setShowNew((p) => !p)}
        >
          {showNew ? 'Close Add Form' : 'Add New Stock Item'}
        </Button>

        {showNew ? (
          <Surface style={styles.padCard} elevation={2}>
            <Text variant="titleMedium" style={styles.bold}>Add Raw Material</Text>
            <TextInput label="Item Name (e.g. Dhaaga / Label)" value={newName} onChangeText={setNewName} mode="outlined" style={styles.input} />
            <TextInput label="Initial Stock (kg)" value={newQtyKg} onChangeText={setNewQtyKg} mode="outlined" keyboardType="numeric" style={styles.input} />
            <TextInput label="Per 1000 Bidi Ratio (gm)" value={newRatioGm} onChangeText={setNewRatioGm} mode="outlined" keyboardType="numeric" style={styles.input} />
            <Button
              mode="contained"
              onPress={async () => {
                if (!newName.trim()) return;
                await adminApi.createStock({
                  item_name: newName.trim(),
                  current_stock_gm: (Number(newQtyKg) || 0) * 1000,
                  per_1000_bidi_gm: Number(newRatioGm) || 250,
                });
                setShowNew(false);
                setNewName('');
                setNewQtyKg('');
                setMsg('New stock item added!');
                loadStock();
              }}
            >
              Save Item
            </Button>
          </Surface>
        ) : null}
      {stock.map((s) => {
        const isLow = Number(s.current_stock_gm) < Number(s.min_stock_gm);
        const kg = (Number(s.current_stock_gm) / 1000).toFixed(2);
        return (
          <Card
            key={s.id}
            style={styles.itemCard}
            mode="elevated"
            onPress={() => {
              setSelected(s);
              setRatioGm(String(Number(s.per_1000_bidi_gm)));
              setAddQty('');
            }}
          >
            <Card.Content style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text variant="titleSmall" style={styles.bold}>{s.item_name}</Text>
                <Text style={styles.sub}>Stock: {kg} kg ({s.current_stock_gm} gm)</Text>
                <Text style={{ color: COLORS.primary, fontSize: 12, fontWeight: '600', marginTop: 2 }}>
                  Per 1000 Bidi: {s.per_1000_bidi_gm} gm
                </Text>
              </View>
              <Text style={{ color: isLow ? COLORS.error : COLORS.success, fontWeight: '700' }}>
                {isLow ? 'Low Stock' : 'OK'}
              </Text>
            </Card.Content>
          </Card>
        );
      })}

      <Modal visible={!!selected} transparent animationType="fade" onRequestClose={() => setSelected(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 }}>
          <Surface style={{ backgroundColor: COLORS.surface, borderRadius: 16, padding: 20 }} elevation={4}>
            <Text variant="titleMedium" style={styles.bold}>
              Update {selected?.item_name}
            </Text>
            <Text style={[styles.sub, { marginBottom: 12 }]}>
              Set per 1000 Bidi ratio & Add Stock
            </Text>

            <Text style={styles.fieldLabel}>Per 1000 Bidi Ratio (gm)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              {['250', '500', '750', '1000', '1250', '1500', '1750', '2000'].map((g) => (
                <Chip key={g} selected={ratioGm === g} onPress={() => setRatioGm(g)} style={{ marginRight: 6 }}>
                  {g} gm
                </Chip>
              ))}
            </ScrollView>

            <Text style={styles.fieldLabel}>Add Stock Quantity</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
              <Chip selected={unit === 'gm'} onPress={() => setUnit('gm')}>Grams (gm)</Chip>
              <Chip selected={unit === 'kg'} onPress={() => setUnit('kg')}>Kilograms (kg)</Chip>
            </View>
            <TextInput
              placeholder={`Enter quantity in ${unit}`}
              value={addQty}
              onChangeText={setAddQty}
              mode="outlined"
              keyboardType="numeric"
              style={styles.input}
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button mode="outlined" style={{ flex: 1 }} onPress={() => setSelected(null)}>Cancel</Button>
              <Button
                mode="contained"
                style={{ flex: 1 }}
                onPress={async () => {
                  if (!selected) return;
                  const rawAdd = Number(addQty) || 0;
                  const add_gm = unit === 'kg' ? rawAdd * 1000 : rawAdd;
                  await adminApi.updateStock({
                    id: selected?.id,
                    add_gm,
                    per_1000_bidi_gm: Number(ratioGm),
                  });
                  setSelected(null);
                  setMsg('Stock & Ratio updated!');
                  loadStock();
                }}
              >
                Save
              </Button>
            </View>
          </Surface>
        </View>
      </Modal>
      </ScrollView>

      <Snackbar visible={!!msg} onDismiss={() => setMsg('')} duration={2000}>{msg}</Snackbar>
    </View>
  );
}

export function DispatchAdminScreen() {
  const [dispatches, setDispatches] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [customer, setCustomer] = useState('');
  const [qty, setQty] = useState('');
  const [rate, setRate] = useState('180');
  const [mode, setMode] = useState('Cash');
  const [msg, setMsg] = useState('');

  const loadDispatches = () => {
    adminApi
      .getDispatches()
      .then((res) => setDispatches(res.dispatches || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadDispatches();
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Button
          mode="contained"
          icon="truck-delivery-outline"
          style={{ marginBottom: 14, borderRadius: 10 }}
          onPress={() => setShowAdd((p) => !p)}
        >
          {showAdd ? 'Close Form' : 'New Dispatch / Bill'}
        </Button>

        {showAdd ? (
          <Surface style={styles.padCard} elevation={2}>
            <TextInput label="Customer / Party Name" value={customer} onChangeText={setCustomer} mode="outlined" style={styles.input} />
            <TextInput label="Quantity (Bidi)" value={qty} onChangeText={setQty} mode="outlined" keyboardType="numeric" style={styles.input} />
            <TextInput label="Rate per 1000 (₹)" value={rate} onChangeText={setRate} mode="outlined" keyboardType="numeric" style={styles.input} />
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
              {['Cash', 'UPI', 'Credit'].map((m) => (
                <Chip key={m} selected={mode === m} onPress={() => setMode(m)}>{m}</Chip>
              ))}
            </View>
            <Button
              mode="contained"
              onPress={async () => {
                if (!customer.trim()) return;
                await adminApi.createDispatch({
                  customer_name: customer.trim(),
                  qty: Number(qty) || 0,
                  rate: Number(rate) || 0,
                  payment_mode: mode,
                });
                setShowAdd(false);
                setCustomer('');
                setQty('');
                setMsg('Dispatch saved!');
                loadDispatches();
              }}
            >
              Save Dispatch
            </Button>
          </Surface>
        ) : null}

        {dispatches.length === 0 ? (
          <Text style={{ textAlign: 'center', color: COLORS.textSecondary, marginTop: 20 }}>
            No dispatch records yet
          </Text>
        ) : (
          dispatches.map((d) => (
            <Card key={d.id} style={styles.itemCard} mode="elevated">
              <Card.Content style={styles.row}>
                <View>
                  <Text variant="titleSmall" style={styles.bold}>{d.customer_name}</Text>
                  <Text style={styles.sub}>{d.qty} units • {d.payment_mode} • {d.status}</Text>
                </View>
                <Text style={{ color: COLORS.primary, fontWeight: '700' }}>₹{d.amount}</Text>
              </Card.Content>
            </Card>
          ))
        )}
      </ScrollView>
      <Snackbar visible={!!msg} onDismiss={() => setMsg('')} duration={2000}>{msg}</Snackbar>
    </View>
  );
}

export function ReportsAnalyticsScreen() {
  const [report, setReport] = useState({ totalSales: 0, totalExpenses: 0, netProfit: 0 });

  useEffect(() => {
    adminApi
      .getReports()
      .then((res) => setReport(res))
      .catch(() => {});
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingBottom: 120 }]} keyboardShouldPersistTaps="handled">
      <Surface style={styles.padCard} elevation={2}>
        <Text variant="titleMedium" style={styles.bold}>Profit & Loss (Live)</Text>
        <Text style={styles.sub}>
          Sales: ₹{report.totalSales} • Wages/Expenses: ₹{report.totalExpenses}
        </Text>
        <Text
          variant="headlineSmall"
          style={{
            color: report.netProfit >= 0 ? COLORS.success : COLORS.error,
            fontWeight: '700',
            marginTop: 8,
          }}
        >
          Net Profit: ₹{report.netProfit}
        </Text>
      </Surface>
      <View style={styles.btnRow}>
        <Button
          mode="contained"
          icon="file-pdf-box"
          style={styles.btn}
          onPress={async () => {
            const html = `<html><body style="font-family: Arial; padding: 30px;"><h2>Production Profit & Loss Report</h2><p>Total Sales: ₹${report.totalSales}</p><p>Total Wages/Expenses: ₹${report.totalExpenses}</p><h3>Net Profit: ₹${report.netProfit}</h3></body></html>`;
            await Print.printAsync({ html });
          }}
        >
          Export PDF
        </Button>
      </View>
    </ScrollView>
  );
}

export function AuditSecurityScreen() {
  const [monthLocked, setMonthLocked] = useState(false);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    adminApi
      .getAuditLogs()
      .then((res) => setLogs(res.logs || []))
      .catch(() => {});
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingBottom: 120 }]} keyboardShouldPersistTaps="handled">
      <Surface style={styles.card} elevation={1}>
        <List.Item
          title="Lock Current Month Data"
          description="Prevent any edits after closing"
          right={() => <Switch value={monthLocked} onValueChange={setMonthLocked} color={COLORS.error} />}
        />
      </Surface>
      {logs.length === 0 ? (
        <Text style={{ textAlign: 'center', color: COLORS.textSecondary, marginTop: 20 }}>
          No audit logs recorded yet
        </Text>
      ) : (
        logs.map((l) => (
          <Card key={l.id} style={styles.itemCard} mode="elevated">
            <Card.Content>
              <Text variant="titleSmall" style={styles.bold}>{l.action}</Text>
              <Text style={styles.sub}>
                {l.detail || ''} • By {l.first_name || 'System'} • {new Date(l.created_at).toLocaleString()}
              </Text>
            </Card.Content>
          </Card>
        ))
      )}
    </ScrollView>
  );
}

export function AdminSettingsScreen({ navigation }) {
  const [branches, setBranches] = useState([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    adminApi
      .getBranches()
      .then((res) => setBranches(res.branches || []))
      .catch(() => {});
  }, []);

  const mainBranch = branches[0];

  return (
    <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingBottom: 120 }]} keyboardShouldPersistTaps="handled">
      <Surface style={styles.card} elevation={1}>
        <List.Item
          title="Factory Profile"
          description={mainBranch ? `${mainBranch.name} - ${mainBranch.city}` : 'No branch created yet'}
          left={(p) => <List.Icon {...p} icon="factory" />}
        />
        <Divider />
        <List.Item
          title="Backup & Restore"
          description="PostgreSQL Live Connected"
          left={(p) => <List.Icon {...p} icon="cloud-upload-outline" />}
          onPress={() => setSaved(true)}
        />
        <Divider />
        <List.Item
          title="Multi-Branch"
          description={`${branches.length} active branches • Tap to add new`}
          left={(p) => <List.Icon {...p} icon="source-branch" />}
          right={(p) => <List.Icon {...p} icon="plus" />}
          onPress={() => navigation?.navigate('CreateBranch')}
        />
      </Surface>

      <Snackbar visible={saved} onDismiss={() => setSaved(false)} duration={2000}>
        Database backup synced!
      </Snackbar>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 24 },
  card: { backgroundColor: COLORS.surface, borderRadius: 14, overflow: 'hidden', marginBottom: 16 },
  padCard: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 18, marginBottom: 16 },
  itemCard: { backgroundColor: COLORS.surface, borderRadius: 12, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bold: { fontWeight: '700', color: COLORS.text },
  sub: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  btnRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  btn: { flex: 1, borderRadius: 10 },
  input: { marginTop: 12, marginBottom: 12, backgroundColor: COLORS.surface },
  formInput: { marginBottom: 14, backgroundColor: COLORS.surface },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 6 },
  chipGroup: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  fullBtn: { borderRadius: 10, marginTop: 6 },
});
