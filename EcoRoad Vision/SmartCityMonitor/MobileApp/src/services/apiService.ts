import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Detection } from '../types';

const BASE_URL = process.env.API_URL ?? 'http://10.0.2.2:5000/api/v1'; // 10.0.2.2 = Android emulator localhost

const http = axios.create({ baseURL: BASE_URL, timeout: 30000 });

http.interceptors.request.use(async cfg => {
  const token = await AsyncStorage.getItem('@sc_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

http.interceptors.response.use(
  r => r,
  async err => {
    if (err.response?.status === 401) {
      const refresh = await AsyncStorage.getItem('@sc_refresh');
      if (refresh) {
        try {
          const { data } = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken: refresh });
          await AsyncStorage.setItem('@sc_token', data.accessToken);
          err.config.headers.Authorization = `Bearer ${data.accessToken}`;
          return http(err.config);
        } catch {
          await AsyncStorage.multiRemove(['@sc_token', '@sc_refresh']);
        }
      }
    }
    return Promise.reject(err);
  }
);

export const apiService = {
  async login(email: string, password: string) {
    const { data } = await http.post('/auth/login', { email, password });
    await AsyncStorage.setItem('@sc_token', data.accessToken);
    await AsyncStorage.setItem('@sc_refresh', data.refreshToken);
    return data;
  },

  async detectImage(imagePath: string, lat: number, lon: number) {
    const formData = new FormData();
    formData.append('file', { uri: `file://${imagePath}`, type: 'image/jpeg', name: 'frame.jpg' } as any);
    formData.append('latitude', String(lat));
    formData.append('longitude', String(lon));
    const { data } = await axios.post(
      `${process.env.AI_URL ?? 'http://10.0.2.2:8000'}/api/detect`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 10000 }
    );
    return data;
  },

  async submitDetection(detection: Detection) {
    const formData = new FormData();
    formData.append('type', detection.type);
    formData.append('severity', detection.severity);
    formData.append('latitude', String(detection.lat));
    formData.append('longitude', String(detection.lon));
    formData.append('aiConfidence', String(detection.confidence));
    formData.append('aiModelVersion', 'yolov8-mobile-v1');
    if (detection.imageUri) {
      formData.append('image', { uri: `file://${detection.imageUri}`, type: 'image/jpeg', name: 'detection.jpg' } as any);
    }
    const { data } = await http.post('/issues/ai-submit', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async syncOfflineQueue(detections: Detection[]) {
    const results = await Promise.allSettled(detections.map(d => this.submitDetection(d)));
    return results.map((r, i) => ({ ...detections[i], synced: r.status === 'fulfilled' }));
  },

  async getMyContributions() {
    const { data } = await http.get('/users/me/contributions');
    return data;
  },

  async getDashboard() {
    const { data } = await http.get('/analytics/dashboard');
    return data;
  },

  async registerDeviceToken(token: string) {
    await http.post('/auth/device-token', { deviceToken: token });
  },

  async getProfile() {
    const { data } = await http.get('/auth/me');
    return data;
  },

  async getIssues(params: { page?: number; pageSize?: number; wardId?: string; type?: string } = {}) {
    const { data } = await http.get('/issues', { params });
    return data;
  },

  async getHeatmap() {
    const { data } = await http.get('/issues/heatmap');
    return data;
  },

  async getMyHistory(params: { page?: number; pageSize?: number } = {}) {
    const { data } = await http.get('/issues', {
      params: { ...params, myReportsOnly: true },
    });
    return data;
  },

  async submitManualReport(report: {
    type: string;
    severity: string;
    latitude: number;
    longitude: number;
    description?: string;
    photoUri?: string;
  }) {
    const formData = new FormData();
    formData.append('type', report.type);
    formData.append('severity', report.severity);
    formData.append('latitude', String(report.latitude));
    formData.append('longitude', String(report.longitude));
    if (report.description) formData.append('description', report.description);
    if (report.photoUri) {
      formData.append('photo', {
        uri: report.photoUri,
        type: 'image/jpeg',
        name: 'report.jpg',
      } as any);
    }
    const { data } = await http.post('/issues', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};
