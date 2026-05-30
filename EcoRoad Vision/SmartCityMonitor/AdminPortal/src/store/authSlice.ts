import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

interface AuthState {
  user: any;
  token: string | null;
  loading: boolean;
  error: string | null;
}

const initial: AuthState = {
  user: null,
  token: localStorage.getItem('sc_token'),
  loading: false,
  error: null,
};

export const login = createAsyncThunk('auth/login', async (creds: { email: string; password: string }) => {
  const { data } = await api.post('/auth/login', creds);
  localStorage.setItem('sc_token', data.accessToken);
  localStorage.setItem('sc_refresh', data.refreshToken);
  return data;
});

export const register = createAsyncThunk('auth/register', async (payload: any) => {
  const { data } = await api.post('/auth/register', payload);
  localStorage.setItem('sc_token', data.accessToken);
  return data;
});

export const logout = createAsyncThunk('auth/logout', async () => {
  await api.post('/auth/logout').catch(() => {});
  localStorage.removeItem('sc_token');
  localStorage.removeItem('sc_refresh');
});

const authSlice = createSlice({
  name: 'auth',
  initialState: initial,
  reducers: {},
  extraReducers: b => {
    b
      .addCase(login.pending, s => { s.loading = true; s.error = null; })
      .addCase(login.fulfilled, (s, a) => { s.loading = false; s.token = a.payload.accessToken; s.user = a.payload.user; })
      .addCase(login.rejected, (s, a) => { s.loading = false; s.error = a.error.message ?? 'Login failed'; })
      .addCase(register.fulfilled, (s, a) => { s.token = a.payload.accessToken; s.user = a.payload.user; })
      .addCase(logout.fulfilled, s => { s.token = null; s.user = null; });
  },
});

export default authSlice.reducer;
