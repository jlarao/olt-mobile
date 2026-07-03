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

export async function getInfoName(query: string): Promise<InfoSn[]> {
  const { data } = await api.get<InfoSn[]>(`/api/info-name/${encodeURIComponent(query)}`);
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

export interface AcsInfo {
  conn_status: string | null;
  external_ip: string | null;
  gpon_fresh: boolean;
  id: string;
  last_inform: string;
  manufacturer: string;
  model: string;
  oui: string;
  pppoe_user: string;
  registered: string;
  rx_power: number | null;
  serial: string;
  tags: string[];
  tx_power: number | null;
  vlan: number | null;
  vp_txpower: string;
}

export async function getAcsInfo(sn: string): Promise<AcsInfo> {
  const { data } = await api.get<AcsInfo>(`/buscar-acs/${encodeURIComponent(sn)}`, {
    timeout: 25000,
  });
  return data;
}
