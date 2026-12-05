import { apiClient } from '../lib/apiClient.js';
import {
  AuthSession,
  ChangePasswordPayload,
  LoginCredentials,
  UpdateProfilePayload,
  User,
} from '../types/auth.types.js';

export const authService = {
  login: (credentials: LoginCredentials) => apiClient.post<AuthSession>('/auth/login', credentials),
  me: () => apiClient.get<User>('/auth/me'),
  updateProfile: (payload: UpdateProfilePayload) => apiClient.patch<User>('/auth/me', payload),
  changePassword: (payload: ChangePasswordPayload) =>
    apiClient.patch<{ updated: boolean }>('/auth/password', payload),
  logout: () => apiClient.post<{ loggedOut: boolean }>('/auth/logout'),
};
