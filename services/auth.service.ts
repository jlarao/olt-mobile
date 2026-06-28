import { api, TOKEN_KEY } from './api';
import * as storage from './storage';

export interface AuthUser {
  id: number;
  username: string;
  full_name: string;
  role: 'admin' | 'user';
}

export interface LoginResponse {
  token: string;
  expires_at: string;
  user: AuthUser;
}

export async function login(username: string, password: string): Promise<LoginResponse> {
  const response = await api.post<LoginResponse>('/api/auth/login', { username, password });
  const data = response.data;
  // Guardar token en almacenamiento seguro (Keychain iOS / Keystore Android)
  await storage.setItem(TOKEN_KEY, data.token);
  return data;
}

export async function logout(): Promise<void> {
  try {
    await api.post('/api/auth/logout');
  } catch (_) {
    // Revocar localmente aunque falle la red
  } finally {
    await storage.deleteItem(TOKEN_KEY);
  }
}

export async function getStoredToken(): Promise<string | null> {
  return storage.getItem(TOKEN_KEY);
}

export async function getMe(): Promise<AuthUser | null> {
  try {
    const res = await api.get<AuthUser>('/api/auth/me');
    return res.data;
  } catch (_) {
    return null;
  }
}
