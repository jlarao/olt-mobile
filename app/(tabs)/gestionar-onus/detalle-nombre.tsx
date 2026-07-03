import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { getAcsInfo, AcsInfo, InfoSn } from '../../../services/olt.service';

export default function DetalleNombreScreen() {
  const params = useLocalSearchParams<{ data: string }>();
  const item: InfoSn = JSON.parse(params.data);

  const [acsInfo, setAcsInfo] = useState<AcsInfo | null>(null);
  const [acsLoading, setAcsLoading] = useState(false);
  const [acsError, setAcsError] = useState<string | null>(null);

  const consultarPotencia = async () => {
    setAcsLoading(true);
    setAcsInfo(null);
    setAcsError(null);
    try {
      const data = await getAcsInfo(item.sn);
      setAcsInfo(data);
    } catch (err: any) {
      setAcsError(err?.response?.data?.error ?? 'No se pudo obtener la potencia del equipo.');
    } finally {
      setAcsLoading(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: item.name }} />
      <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>

        {/* Info de la ONU */}
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.section}>Información de la ONU</Text>
            <View style={[styles.chip, item.sheet === 'fibra_ma' ? styles.chipMa : styles.chipFibra]}>
              <Text style={styles.chipText}>{item.sheet === 'fibra_ma' ? 'Fibra MA' : 'Fibra'}</Text>
            </View>
          </View>
          <DataRow label="Nombre"        value={item.name} />
          <DataRow label="SN"            value={item.sn} />
          <DataRow label="Usuario PPPoE" value={item.user} />
          <DataRow label="Puerto GPON"   value={String(item.port)} />
          <DataRow label="ONT ID"        value={String(item.ont)} />
          <DataRow label="Service Port"  value={String(item.service_port)} />

          <TouchableOpacity
            style={[styles.powerBtn, acsLoading && styles.powerBtnDisabled]}
            onPress={consultarPotencia}
            disabled={acsLoading}
          >
            {acsLoading
              ? <View style={styles.powerBtnRow}>
                  <ActivityIndicator color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.powerBtnText}>Consultando… (puede tardar ~10 s)</Text>
                </View>
              : <Text style={styles.powerBtnText}>📡 Consultar potencia</Text>
            }
          </TouchableOpacity>
        </View>

        {/* Error ACS */}
        {acsError && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{acsError}</Text>
          </View>
        )}

        {/* Card de potencia */}
        {acsInfo && (
          <View style={styles.card}>
            <View style={styles.header}>
              <Text style={styles.section}>Potencia del equipo</Text>
              <View style={[styles.chip, acsInfo.gpon_fresh ? styles.chipOnline : styles.chipOffline]}>
                <Text style={styles.chipText}>{acsInfo.gpon_fresh ? 'En línea' : 'Sin señal'}</Text>
              </View>
            </View>

            <View style={styles.powerRow}>
              <PowerBadge label="RX" value={acsInfo.rx_power} />
              <PowerBadge label="TX" value={acsInfo.tx_power} />
            </View>

            <DataRow label="Usuario PPPoE"   value={acsInfo.pppoe_user} />
            <DataRow label="Último contacto" value={formatDate(acsInfo.last_inform)} />
            <DataRow label="Registrado"      value={formatDate(acsInfo.registered)} />
            {acsInfo.vlan != null    ? <DataRow label="VLAN"       value={String(acsInfo.vlan)} /> : null}
            {acsInfo.conn_status     ? <DataRow label="Conexión"   value={acsInfo.conn_status} /> : null}
            {acsInfo.external_ip     ? <DataRow label="IP externa" value={acsInfo.external_ip} /> : null}
            {acsInfo.manufacturer    ? <DataRow label="Fabricante" value={acsInfo.manufacturer} /> : null}
            {acsInfo.model           ? <DataRow label="Modelo"     value={acsInfo.model} /> : null}
          </View>
        )}
      </ScrollView>
    </>
  );
}

function formatDate(iso: string): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' });
}

function rxPowerColor(rx: number | null): string {
  if (rx === null) return '#6c757d';
  if (rx >= -23) return '#198754';
  if (rx >= -26) return '#fd7e14';
  return '#dc3545';
}

function PowerBadge({ label, value }: { label: string; value: number | null }) {
  const color = label === 'RX' ? rxPowerColor(value) : '#0d6efd';
  return (
    <View style={[styles.powerBadge, { backgroundColor: color }]}>
      <Text style={styles.powerBadgeLabel}>{label}</Text>
      <Text style={styles.powerBadgeValue}>{value !== null ? `${value} dBm` : '—'}</Text>
    </View>
  );
}

function DataRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.dataRow}>
      <Text style={styles.dataLabel}>{label}</Text>
      <Text style={styles.dataValue}>{value || '—'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f8' },
  scroll: { padding: 16, paddingBottom: 40 },

  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  section: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6c757d',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  chip: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 },
  chipFibra:   { backgroundColor: '#cfe2ff' },
  chipMa:      { backgroundColor: '#d1e7dd' },
  chipOnline:  { backgroundColor: '#d1e7dd' },
  chipOffline: { backgroundColor: '#f8d7da' },
  chipText: { fontSize: 12, fontWeight: '700' },

  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f4f8',
  },
  dataLabel: { fontSize: 13, color: '#6c757d', fontWeight: '600' },
  dataValue: { fontSize: 13, color: '#212529', fontWeight: '500', flexShrink: 1, textAlign: 'right' },

  powerBtn: {
    backgroundColor: '#6f42c1',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  powerBtnDisabled: { opacity: 0.65 },
  powerBtnRow: { flexDirection: 'row', alignItems: 'center' },
  powerBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  errorBox: { backgroundColor: '#f8d7da', borderRadius: 10, padding: 14, marginBottom: 12 },
  errorText: { color: '#842029', fontSize: 13 },

  powerRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  powerBadge: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  powerBadgeLabel: { fontSize: 11, fontWeight: '700', color: '#fff', opacity: 0.85, marginBottom: 2 },
  powerBadgeValue: { fontSize: 22, fontWeight: '800', color: '#fff' },
});
