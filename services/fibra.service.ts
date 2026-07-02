import { api } from './api';

export type FibraSheet = 'cuentas fibra' | 'cuentas fibra ma';
export type FibraPort = 'port 0' | 'port 1' | 'port 2' | 'port 3' | 'port 4' | 'port 5' | 'port 6' | 'port 7';

export interface AgregarFibraParams {
  sheet: FibraSheet;
  name: string;
  sn: string;
  port: FibraPort;
}

export interface AgregarFibraResponse {
  success: boolean;
  message: string;
}

export async function agregarFibra(params: AgregarFibraParams): Promise<AgregarFibraResponse> {
  const { data } = await api.post<AgregarFibraResponse>('/api/agregar-fibra', params);
  return data;
}
