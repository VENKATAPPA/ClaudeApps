import { apiClient } from './api-client';
import { User, ApiResponse } from '@types/index';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  username: string;
  fullName: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

class AuthService {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/api/auth/login', payload);
    if (response.data) {
      apiClient.setToken(response.data.token);
    }
    return response.data!;
  }

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/api/auth/register', payload);
    if (response.data) {
      apiClient.setToken(response.data.token);
    }
    return response.data!;
  }

  async logout(): Promise<void> {
    apiClient.clearToken();
    await apiClient.post('/api/auth/logout');
  }

  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get<User>('/api/auth/me');
    return response.data!;
  }

  async refreshToken(): Promise<string> {
    const response = await apiClient.post<{ token: string }>('/api/auth/refresh-token');
    if (response.data) {
      apiClient.setToken(response.data.token);
      return response.data.token;
    }
    throw new Error('Failed to refresh token');
  }

  async loginWithOAuth(provider: string, code: string): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>(`/api/auth/oauth/${provider}`, { code });
    if (response.data) {
      apiClient.setToken(response.data.token);
    }
    return response.data!;
  }

  async updateProfile(userId: string, data: Partial<User>): Promise<User> {
    const response = await apiClient.put<User>(`/api/users/${userId}`, data);
    return response.data!;
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    await apiClient.post(`/api/users/${userId}/change-password`, {
      currentPassword,
      newPassword,
    });
  }
}

export const authService = new AuthService();
