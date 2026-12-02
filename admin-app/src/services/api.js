import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// PC's local network IP for physical phone / Expo Go
export const BASE_URL =
  Platform.OS === 'web'
    ? 'http://localhost:5000/api'
    : 'http://192.168.1.2:5000/api';

const TOKEN_KEY = 'admin_jwt_token';
const BRANCH_KEY = 'admin_selected_branch';

export async function saveSelectedBranch(branch) {
  await AsyncStorage.setItem(BRANCH_KEY, JSON.stringify(branch));
}

export async function getSelectedBranch() {
  const raw = await AsyncStorage.getItem(BRANCH_KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function saveToken(token) {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function getToken() {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function clearToken() {
  await AsyncStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = await getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
    signal: controller.signal,
  }).finally(() => clearTimeout(timeoutId));

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

export const adminApi = {
  registerAdmin: (payload) =>
    request('/auth/register-admin', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (mobile, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ mobile, password }),
    }),
  sendOtp: (email) =>
    request('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  verifyOtp: (email, otp) =>
    request('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    }),
  registerUser: (payload) =>
    request('/admin/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateUser: (id, payload) =>
    request(`/admin/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  bulkImportUsers: (workers) =>
    request('/admin/users/bulk-import', {
      method: 'POST',
      body: JSON.stringify({ workers }),
    }),
  getUsers: (search = '', active = '', branchId = '', date = '') => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (active !== '') params.append('active', String(active));
    if (branchId) params.append('branch_id', String(branchId));
    if (date) params.append('date', date);
    return request(`/admin/users?${params.toString()}`);
  },
  createBranch: (payload) =>
    request('/admin/branches', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getBranches: () => request('/admin/branches'),
  getDashboard: () => request('/admin/dashboard'),
  getNotifications: () => request('/admin/notifications'),
  getApprovals: () => request('/admin/approvals'),
  reviewApproval: (id, status) =>
    request(`/admin/approvals/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  getRates: () => request('/admin/rates'),
  createRate: (payload) =>
    request('/admin/rates', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateRate: (id, payload) =>
    request(`/admin/rates/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteRate: (id) =>
    request(`/admin/rates/${id}`, {
      method: 'DELETE',
    }),
  getStock: () => request('/admin/stock'),
  createStock: (payload) =>
    request('/admin/stock', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateStock: (payload) =>
    request('/admin/stock/update', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getDispatches: () => request('/admin/dispatches'),
  createDispatch: (payload) =>
    request('/admin/dispatches', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getReports: () => request('/admin/reports'),
  getAuditLogs: () => request('/admin/audit-logs'),
  getEntries: (month = '') => request(`/admin/entries${month ? `?month=${month}` : ''}`),
  toggleEntryLock: (id) =>
    request(`/admin/entries/${id}/lock`, {
      method: 'PATCH',
    }),
  getWorkerSummary: (workerId, month = '') =>
    request(`/admin/worker-summary/${workerId}${month ? `?month=${month}` : ''}`),
  addEntry: (payload) =>
    request('/production', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateEntry: (id, qty_total) =>
    request(`/admin/entries/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ qty_total }),
    }),
  deleteEntry: (id) =>
    request(`/admin/entries/${id}`, {
      method: 'DELETE',
    }),
  getPayroll: (branchId = '') =>
    request(`/admin/payroll${branchId ? `?branch_id=${branchId}` : ''}`),
  payWorker: (payload) =>
    request('/admin/payroll/pay', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMe: () => request('/auth/me'),
  updateProfile: (payload) =>
    request('/auth/me', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  updateAvatar: (avatar_url) =>
    request('/auth/avatar', {
      method: 'PATCH',
      body: JSON.stringify({ avatar_url }),
    }),
  getPendingAdmins: () => request('/admin/pending-admins'),
  approveAdmin: (id) =>
    request(`/admin/approve-admin/${id}`, {
      method: 'PATCH',
    }),
};
