import { Platform } from 'react-native';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  TOKEN: 'gym_mobile_token',
  USER: 'gym_mobile_user',
  API_URL: 'gym_mobile_api_url'
};

// Tự động phát hiện địa chỉ IP máy chủ chạy Backend cho cả điện thoại thật (Expo Go), iOS Simulator & Android Emulator
export const getDefaultApiBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL.replace(/\/+$/, '');
  }

  const debuggerHost =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost ||
    '';

  if (debuggerHost) {
    const hostIp = debuggerHost.split(':')[0];
    if (hostIp && hostIp !== 'localhost' && hostIp !== '127.0.0.1') {
      return `http://${hostIp}:5000/api`;
    }
  }

  // Android Emulator dùng 10.0.2.2 để gọi về localhost máy thật; iOS Simulator dùng localhost
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000/api';
  }
  return 'http://localhost:5000/api';
};

let customApiUrlCache = null;
let onUnauthorizedCallback = null;

export const setOnUnauthorized = (cb) => {
  onUnauthorizedCallback = cb;
};

export const getApiBaseUrl = async () => {
  if (customApiUrlCache) return customApiUrlCache;
  const saved = await AsyncStorage.getItem(STORAGE_KEYS.API_URL);
  if (saved && saved.trim()) {
    customApiUrlCache = saved.trim().replace(/\/+$/, '');
    return customApiUrlCache;
  }
  return getDefaultApiBaseUrl();
};

export const saveCustomApiBaseUrl = async (url) => {
  const clean = (url || '').trim().replace(/\/+$/, '');
  if (!clean) {
    customApiUrlCache = null;
    await AsyncStorage.removeItem(STORAGE_KEYS.API_URL);
    return getDefaultApiBaseUrl();
  }
  customApiUrlCache = clean;
  await AsyncStorage.setItem(STORAGE_KEYS.API_URL, clean);
  return clean;
};

export const saveSession = async (token, user) => {
  await AsyncStorage.multiSet([
    [STORAGE_KEYS.TOKEN, token],
    [STORAGE_KEYS.USER, JSON.stringify(user)]
  ]);
};

export const clearSession = async () => {
  await AsyncStorage.multiRemove([STORAGE_KEYS.TOKEN, STORAGE_KEYS.USER]);
};

export const loadStoredUser = async () => {
  try {
    const [[, token], [, userStr]] = await AsyncStorage.multiGet([
      STORAGE_KEYS.TOKEN,
      STORAGE_KEYS.USER
    ]);
    if (!token || !userStr) return null;
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

export const request = async (endpoint, options = {}) => {
  const baseUrl = await getApiBaseUrl();
  const token = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const isAuthCall = endpoint === '/auth/login' || endpoint === '/auth/register';
    if (response.status === 401 && !isAuthCall) {
      await clearSession();
      if (onUnauthorizedCallback) onUnauthorizedCallback();
    }
    throw new Error(data.message || `Lỗi kết nối máy chủ (${response.status})`);
  }

  return data;
};

export const gymApi = {
  // Auth
  login: async (taiKhoan, matKhau) => {
    const res = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ taiKhoan, matKhau })
    });
    if (res.success && res.data) {
      await saveSession(res.data.token, res.data.user);
    }
    return res;
  },
  register: async (payload) => {
    const res = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    if (res.success && res.data) {
      await saveSession(res.data.token, res.data.user);
    }
    return res;
  },
  getMe: () => request('/auth/me'),
  changePassword: (matKhauCu, matKhauMoi, xacNhanMatKhau) =>
    request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ matKhauCu, matKhauMoi, xacNhanMatKhau })
    }),

  // Hội viên (Member Portal)
  getMyProfile: () => request('/hoi-vien/my-profile'),
  updateMyProfile: (body) =>
    request('/hoi-vien/my-profile', { method: 'PUT', body: JSON.stringify(body) }),
  getActivePackages: () => request('/goi-tap?activeOnly=true'),
  getMySubscriptions: () => request('/dang-ky/my-dang-ky'),
  memberRegisterPackage: (body) =>
    request('/dang-ky/member-register', { method: 'POST', body: JSON.stringify(body) }),
  cancelSubscription: (id) =>
    request(`/dang-ky/${id}/cancel`, { method: 'PUT' }),
  getMyPayments: () => request('/thanh-toan/my-thanh-toan'),
  getMyCheckIns: () => request('/check-in/my-checkin'),
  getMyPTSchedules: () => request('/lich-pt/my-lich-pt'),
  getActivePTs: () => request('/pt?activeOnly=true'),
  memberBookPT: (body) =>
    request('/lich-pt/member-book', { method: 'POST', body: JSON.stringify(body) }),
  memberCancelPT: (id) =>
    request(`/lich-pt/my-lich-pt/${id}/cancel`, { method: 'PUT' }),

  // Quản trị / Nhân viên (Admin & Staff)
  getDashboardSummary: () => request('/bao-cao/tong-quan'),
  getRevenue12Months: (nam) => request(`/bao-cao/doanh-thu-12-thang?nam=${nam}`),
  getAllMembers: (search = '') =>
    request(`/hoi-vien${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  getMemberDetail: (id) => request(`/hoi-vien/${id}`),
  createMember: (body) =>
    request('/hoi-vien', { method: 'POST', body: JSON.stringify(body) }),
  getAllCheckIns: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
    ).toString();
    return request(`/check-in${qs ? `?${qs}` : ''}`);
  },
  quickCheckIn: (maHV) =>
    request('/check-in', { method: 'POST', body: JSON.stringify({ maHV }) }),
  quickCheckOut: (id) =>
    request(`/check-in/${id}/checkout`, { method: 'PUT' }),
  getAllSubscriptions: (search = '') =>
    request(`/dang-ky${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  adminCreateSubscription: (body) =>
    request('/dang-ky', { method: 'POST', body: JSON.stringify(body) }),
  getAllPTSchedules: () => request('/lich-pt'),
  updatePTSchedule: (id, body) =>
    request(`/lich-pt/${id}`, { method: 'PUT', body: JSON.stringify(body) })
};

export default gymApi;
