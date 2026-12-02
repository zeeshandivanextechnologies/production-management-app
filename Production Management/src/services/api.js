import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export const BASE_URL =
  Platform.OS === 'web'
    ? 'http://localhost:5000/api'
    : 'http://192.168.1.2:5000/api';

const TOKEN_KEY = 'user_jwt_token';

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

export const userApi = {
  login: (mobileOrEmail, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ mobile: mobileOrEmail, password }),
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
  resetPassword: (identifier, newPassword) =>
    request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ identifier, newPassword }),
    }),
  getMe: () => request('/auth/me'),
  updateAvatar: (avatar_url) =>
    request('/auth/avatar', {
      method: 'PATCH',
      body: JSON.stringify({ avatar_url }),
    }),
  getRates: () => request('/admin/rates'),
  getTeamUsers: () => request('/admin/team-users'),
  getActivityLogs: () => request('/admin/activity-logs'),
  triggerBackup: () => request('/admin/backup', { method: 'POST' }),
  triggerRestore: () => request('/admin/restore', { method: 'POST' }),
  getReports: (type = 'Daily') => request(`/admin/production-reports?type=${encodeURIComponent(type)}`),
  getPayments: () => request('/admin/user-payments'),
  getProductionHistory: () => request('/admin/production-history'),
  getDailyEntries: () => request('/admin/daily-entries'),
  getWorkersList: () => request('/admin/workers-list'),
  getWorkerDetails: (id) => request(`/admin/worker-details/${id}`),
  updateWorkerProfile: (id, data) =>
    request(`/admin/worker-profile/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  getHomeDashboard: () => request('/admin/home-dashboard'),
  getNotifications: () => request('/admin/user-notifications'),
  getProductionOverview: (period = 'Today') =>
    request(`/admin/production-overview?period=${encodeURIComponent(period)}`),
  getStock: () => request('/admin/stock'),
  getAttendance: (month) => request(`/admin/user-attendance${month ? `?month=${encodeURIComponent(month)}` : ''}`),
  getDispatches: () => request('/admin/dispatches'),
  getEntryDetails: (id) => request(`/admin/entry-details/${id}`),
  checkHealth: () => request('/health'),
};
