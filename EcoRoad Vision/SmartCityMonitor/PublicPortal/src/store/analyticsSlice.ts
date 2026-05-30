import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

interface AnalyticsState {
  summary: any;
  trend: any[];
  heatmap: Array<{ lat: number; lon: number; weight: number }>;
  loading: boolean;
  error: string | null;
}

const initial: AnalyticsState = { summary: null, trend: [], heatmap: [], loading: false, error: null };

export const fetchDashboard = createAsyncThunk('analytics/dashboard', async (zoneId?: string) => {
  const q = zoneId ? `?zoneId=${zoneId}` : '';
  const { data } = await api.get(`/analytics/dashboard${q}`);
  return data;
});

export const fetchTrend = createAsyncThunk('analytics/trend', async (p: { metric?: string; days?: number; wardName?: string }) => {
  const q = new URLSearchParams({ metric: p.metric ?? 'detections', days: String(p.days ?? 30), ...(p.wardName ? { wardName: p.wardName } : {}) }).toString();
  const { data } = await api.get(`/analytics/trends?${q}`);
  return data;
});

export const fetchHeatmap = createAsyncThunk('analytics/heatmap', async (p: { from?: string; to?: string; type?: string }) => {
  const q = new URLSearchParams(Object.entries(p).filter(([, v]) => v).map(([k, v]) => [k, v as string])).toString();
  const { data } = await api.get(`/issues/heatmap?${q}`);
  return data;
});

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState: initial,
  reducers: {},
  extraReducers: b => {
    b
      .addCase(fetchDashboard.pending, s => { s.loading = true; })
      .addCase(fetchDashboard.fulfilled, (s, a) => { s.loading = false; s.summary = a.payload; })
      .addCase(fetchDashboard.rejected, (s, a) => { s.loading = false; s.error = a.error.message ?? 'Error'; })
      .addCase(fetchTrend.fulfilled, (s, a) => { s.trend = a.payload; })
      .addCase(fetchHeatmap.fulfilled, (s, a) => { s.heatmap = a.payload; });
  },
});

export default analyticsSlice.reducer;
