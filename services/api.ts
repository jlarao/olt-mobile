import axios from 'axios';
import * as storage from './storage';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8080';

export const TOKEN_KEY = 'olt_api_token';

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  // Acepta certificados autofirmados en desarrollo
  // En producción usar certificado válido
});

// Interceptor: adjunta Bearer token en cada request
api.interceptors.request.use(async (config) => {
  const token = await storage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  console.log(`[API →] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`, config.data ?? '');
  return config;
});

// Interceptor: log de respuesta y manejo de errores
api.interceptors.response.use(
  (response) => {
    console.log(`[API ←] ${response.status} ${response.config.url}`, response.data);
    return response;
  },
  async (error) => {
    console.log(`[API ✗] ${error.response?.status ?? 'sin respuesta'} ${error.config?.url}`, error.response?.data ?? error.message);
    if (error.response?.status === 401) {
      await storage.deleteItem(TOKEN_KEY);
    }
    return Promise.reject(error);
  }
);
