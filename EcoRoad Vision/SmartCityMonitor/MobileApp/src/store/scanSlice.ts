import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { offlineQueue } from '../services/offlineQueue';
import { apiService } from '../services/apiService';
import type { Detection } from '../types';

interface ScanState {
  isScanning: boolean;
  pendingQueue: Detection[];
  pendingCount: number;
  sessionCount: number;
  totalContributions: number;
}

const initial: ScanState = {
  isScanning: false,
  pendingQueue: [],
  pendingCount: 0,
  sessionCount: 0,
  totalContributions: 0,
};

export const syncPending = createAsyncThunk('scan/syncPending', async () => {
  const pending = await offlineQueue.getAll();
  if (pending.length === 0) return [];
  const results = await apiService.syncOfflineQueue(pending);
  const synced = results.filter(r => r.synced);
  await Promise.all(synced.map(d => offlineQueue.remove(d.id)));
  return synced;
});

export const loadPendingCount = createAsyncThunk('scan/loadCount', async () => {
  return offlineQueue.count();
});

const scanSlice = createSlice({
  name: 'scan',
  initialState: initial,
  reducers: {
    setScanning(state, action: PayloadAction<boolean>) {
      state.isScanning = action.payload;
    },
    addScan(state, action: PayloadAction<Detection>) {
      state.pendingQueue.push(action.payload);
      state.pendingCount += 1;
      state.sessionCount += 1;
    },
  },
  extraReducers: b => {
    b
      .addCase(syncPending.fulfilled, (state, action) => {
        state.pendingCount = Math.max(0, state.pendingCount - action.payload.length);
        state.totalContributions += action.payload.length;
      })
      .addCase(loadPendingCount.fulfilled, (state, action) => {
        state.pendingCount = action.payload;
      });
  },
});

export const { setScanning, addScan } = scanSlice.actions;
export default scanSlice.reducer;
