import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../services/api';

export interface Issue {
  id: string;
  title: string;
  description?: string;
  type: string;
  severity: string;
  status: string;
  latitude: number;
  longitude: number;
  address?: string;
  wardName?: string;
  aiConfidenceScore: number;
  isAiDetected: boolean;
  upvoteCount: number;
  imageUrl?: string;
  thumbnailUrl?: string;
  createdAt: string;
}

interface IssuesState {
  items: Issue[];
  total: number;
  page: number;
  loading: boolean;
  error: string | null;
}

const initialState: IssuesState = { items: [], total: 0, page: 1, loading: false, error: null };

export const fetchIssues = createAsyncThunk(
  'issues/fetch',
  async (params: Record<string, any> = {}) => {
    const query = new URLSearchParams({ page: '1', pageSize: '100', ...params }).toString();
    const { data } = await api.get(`/issues?${query}`);
    return data;
  }
);

export const submitReport = createAsyncThunk(
  'issues/submit',
  async (formData: FormData) => {
    const { data } = await api.post('/issues', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  }
);

const issuesSlice = createSlice({
  name: 'issues',
  initialState,
  reducers: {
    addIssue(state, action: PayloadAction<Issue>) {
      state.items.unshift(action.payload);
      state.total += 1;
    },
    updateIssue(state, action: PayloadAction<Issue>) {
      const idx = state.items.findIndex(i => i.id === action.payload.id);
      if (idx !== -1) state.items[idx] = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchIssues.pending, s => { s.loading = true; s.error = null; })
      .addCase(fetchIssues.fulfilled, (s, a) => {
        s.loading = false;
        s.items = a.payload.items ?? a.payload;
        s.total = a.payload.total ?? a.payload.length;
      })
      .addCase(fetchIssues.rejected, (s, a) => { s.loading = false; s.error = a.error.message ?? 'Error'; })
      .addCase(submitReport.fulfilled, (s, a) => { s.items.unshift(a.payload); s.total += 1; });
  },
});

export const { addIssue, updateIssue } = issuesSlice.actions;
export default issuesSlice.reducer;
