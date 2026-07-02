import { api } from './api';

export interface SugerenciasOnt {
  ontid: number;
  sp: number;
}

export interface InfoSn {
  name: string;
  sn: string;
  user: string;
  port: string;
  ont: string;
  service_port: string;
  /** "fibra" | "fibra_ma" */
  sheet: string;
}

export interface AltaOntParams {
  port: string;
  ontid: string;
  sn: string;
  desc: string;
  sp: string;
  pppoe: string;
  profile: string;
  /** "EA" | "MA" */
  olt: string;
}

export interface AltaOntResponse {
  success: boolean;
  resultado?: string;
  error?: string;
}

export async function getSugerenciasOnt(port: string): Promise<SugerenciasOnt> {
  const { data } = await api.get<SugerenciasOnt>(`/api/sugerencias-ont/${port}`);
  return data;
}

export async function getInfoSn(sn: string): Promise<InfoSn> {
  const { data } = await api.get<InfoSn>(`/api/info-sn/${encodeURIComponent(sn)}`);
  return data;
}

export async function altaOnt(params: AltaOntParams): Promise<AltaOntResponse> {
  const { data } = await api.post<AltaOntResponse>('/api/alta-ont', params);
  return data;
}

export interface EliminarOntResponse {
  success: boolean;
  resultado?: string;
  error?: string;
}

export async function eliminarOnu(sn: string, olt: string): Promise<EliminarOntResponse> {
  const { data } = await api.post<EliminarOntResponse>('/api/eliminar-onu', { sn, olt });
  return data;
}
