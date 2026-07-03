import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { getInfoSn, getInfoName, getAcsInfo, InfoSn, AcsInfo } from '../../../services/olt.service';
import { registerScanCallback } from '../../../services/scanner-callback';

export default function BuscarOnuScreen() {
  const router = useRouter();

  // --- búsqueda por SN ---
  const [sn, setSn] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<InfoSn | null>(null);
  const [error, setError] = useState<string | null>(null);

  // --- potencia ACS ---
  const [acsInfo, setAcsInfo] = useState<AcsInfo | null>(null);
  const [acsLoading, setAcsLoading] = useState(false);
  const [acsError, setAcsError] = useState<string | null>(null);

  const consultarPotencia = async () => {
    if (!result) return;
    setAcsLoading(true);
    setAcsInfo(null);
    setAcsError(null);
    try {
      const data = await getAcsInfo(result.sn);
      setAcsInfo(data);
    } catch (err: any) {
      setAcsError(err?.response?.data?.error ?? 'No se pudo obtener la potencia del equipo.');
    } finally {
      setAcsLoading(false);
    }
  };

  // --- búsqueda por nombre ---
  const [nameQuery, setNameQuery] = useState('');
  const [nameLoading, setNameLoading] = useState(false);
  const [nameResults, setNameResults] = useState<InfoSn[] | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);

  const buscarPorNombre = async () => {
    const query = nameQuery.trim();
    if (query.length < 3) {
      setNameError('Ingresa al menos 3 caracteres.');
      return;
    }
    setNameLoading(true);
    setNameResults(null);
    setNameError(null);
    try {
      const data = await getInfoName(query);
      setNameResults(data);
    } catch (err: any) {
      setNameError(err?.response?.data?.error ?? 'No se encontraron resultados.');
    } finally {
      setNameLoading(false);
    }
  };

  const openScanner = () => {
    registerScanCallback((scanned) => {
      setSn(scanned);
      buscar(scanned);
    });
    router.push('/gestionar-onus/scanner');
  };

  const buscar = async (snOverride?: string) => {
    const query = (snOverride ?? sn).trim().toUpperCase();
    if (!query) return;
    setLoading(true);
    setResult(null);
    setError(null);
    setAcsInfo(null);
    setAcsError(null);
    try {
      const data = await getInfoSn(query);
      setResult(data);
    } catch (err: any) {
      setError(err?.response?.data?.error ?? 'No se encontró la ONU en el sistema.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

      {/* Búsqueda por SN */}
      <View style={styles.card}>
        <Text style={styles.label}>Número de serie (SN)</Text>
        <View style={styles.row}>
          <TextInput
            style={[styles.input, styles.inputFlex]}
            value={sn}
            onChangeText={(t) => setSn(t.toUpperCase())}
            placeholder="HWTC..."
            placeholderTextColor="#adb5bd"
            autoCapitalize="characters"
            autoCorrect={false}
            returnKeyType="search"
            onSubmitEditing={() => buscar()}
          />
          <TouchableOpacity style={styles.scanBtn} onPress={openScanner}>
            <Text style={styles.scanIcon}>📷</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={[styles.searchBtn, loading && styles.searchBtnDisabled]}
          onPress={() => buscar()}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.searchBtnText}>🔍 Buscar</Text>
          }
        </TouchableOpacity>
      </View>

      {/* Error SN */}
      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Resultado SN */}
      {result && (
        <View style={styles.card}>
          <View style={styles.resultHeader}>
            <Text style={styles.section}>Información de la ONU</Text>
            <View style={[
              styles.sheetChip,
              result.sheet === 'fibra_ma' ? styles.chipMa : styles.chipFibra,
            ]}>
              <Text style={styles.sheetChipText}>
                {result.sheet === 'fibra_ma' ? 'Fibra MA' : 'Fibra'}
              </Text>
            </View>
          </View>

          <DataRow label="SN"            value={result.sn} />
          <DataRow label="Nombre"        value={result.name} />
          <DataRow label="Usuario PPPoE" value={result.user} />
          <DataRow label="Puerto GPON"   value={result.port} />
          <DataRow label="ONT ID"        value={result.ont} />
          <DataRow label="Service Port"  value={result.service_port} />

          <TouchableOpacity
            style={[styles.powerBtn, acsLoading && styles.searchBtnDisabled]}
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
      )}

      {/* Error ACS */}
      {acsError && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{acsError}</Text>
        </View>
      )}

      {/* Card de potencia */}
      {acsInfo && (
        <View style={styles.card}>
          <View style={styles.resultHeader}>
            <Text style={styles.section}>Potencia del equipo</Text>
            <View style={[styles.sheetChip, acsInfo.gpon_fresh ? styles.chipOnline : styles.chipOffline]}>
              <Text style={styles.sheetChipText}>{acsInfo.gpon_fresh ? 'En línea' : 'Sin señal'}</Text>
            </View>
          </View>

          {/* Potencias con color */}
          <View style={styles.powerRow}>
            <PowerBadge label="RX" value={acsInfo.rx_power} />
            <PowerBadge label="TX" value={acsInfo.tx_power} />
          </View>

          <DataRow label="Usuario PPPoE"  value={acsInfo.pppoe_user} />
          <DataRow label="Último contacto" value={formatDate(acsInfo.last_inform)} />
          <DataRow label="Registrado"      value={formatDate(acsInfo.registered)} />
          {acsInfo.vlan != null         ? <DataRow label="VLAN"       value={String(acsInfo.vlan)} /> : null}
          {acsInfo.conn_status          ? <DataRow label="Conexión"   value={acsInfo.conn_status} /> : null}
          {acsInfo.external_ip          ? <DataRow label="IP externa" value={acsInfo.external_ip} /> : null}
          {acsInfo.manufacturer         ? <DataRow label="Fabricante" value={acsInfo.manufacturer} /> : null}
          {acsInfo.model                ? <DataRow label="Modelo"     value={acsInfo.model} /> : null}
        </View>
      )}

      {/* Búsqueda por nombre */}
      <View style={styles.card}>
        <Text style={styles.label}>Buscar por nombre</Text>
        <TextInput
          style={[styles.input, { marginBottom: 12 }]}
          value={nameQuery}
          onChangeText={setNameQuery}
          placeholder="Nombre del cliente…"
          placeholderTextColor="#adb5bd"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          onSubmitEditing={buscarPorNombre}
        />
        <TouchableOpacity
          style={[styles.searchBtn, nameLoading && styles.searchBtnDisabled]}
          onPress={buscarPorNombre}
          disabled={nameLoading}
        >
          {nameLoading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.searchBtnText}>🔍 Buscar por nombre</Text>
          }
        </TouchableOpacity>
      </View>

      {/* Error nombre */}
      {nameError && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{nameError}</Text>
        </View>
      )}

      {/* Sin resultados */}
      {nameResults !== null && nameResults.length === 0 && (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>Sin resultados para "{nameQuery}"</Text>
        </View>
      )}

      {/* Resultados por nombre */}
      {nameResults && nameResults.length > 0 && (
        <FlatList
          data={nameResults}
          keyExtractor={(item) => item.sn}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.resultCard}
              onPress={() =>
                router.push({
                  pathname: '/gestionar-onus/detalle-nombre',
                  params: { data: JSON.stringify(item) },
                })
              }
            >
              <View style={styles.resultCardRow}>
                <View style={styles.resultCardInfo}>
                  <Text style={styles.resultName}>{item.name}</Text>
                  <Text style={styles.resultMeta}>{item.user}</Text>
                  <Text style={styles.resultMeta}>SN: {item.sn}</Text>
                </View>
                <View style={[styles.sheetChip, item.sheet === 'fibra_ma' ? styles.chipMa : styles.chipFibra]}>
                  <Text style={styles.sheetChipText}>
                    {item.sheet === 'fibra_ma' ? 'Fibra MA' : 'Fibra'}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </ScrollView>
  );
}

function formatDate(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' });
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
      <Text style={styles.powerBadgeValue}>
        {value !== null ? `${value} dBm` : '—'}
      </Text>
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
  label: { fontSize: 13, fontWeight: '600', color: '#495057', marginBottom: 8 },
  row: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderColor: '#dee2e6',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#212529',
    backgroundColor: '#f8f9fa',
  },
  inputFlex: { flex: 1 },
  scanBtn: {
    backgroundColor: '#f0f4f8',
    borderWidth: 1.5,
    borderColor: '#dee2e6',
    borderRadius: 8,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanIcon: { fontSize: 20 },

  searchBtn: {
    backgroundColor: '#0d6efd',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  searchBtnDisabled: { opacity: 0.65 },
  searchBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  errorBox: {
    backgroundColor: '#f8d7da',
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
  },
  errorText: { color: '#842029', fontSize: 13 },

  emptyBox: {
    backgroundColor: '#fff3cd',
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
  },
  emptyText: { color: '#856404', fontSize: 13 },

  resultCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  resultCardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  resultCardInfo: { flex: 1, marginRight: 12 },
  resultName: { fontSize: 14, fontWeight: '700', color: '#212529', marginBottom: 2 },
  resultMeta: { fontSize: 12, color: '#6c757d' },

  resultHeader: {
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
  sheetChip: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 },
  chipFibra: { backgroundColor: '#cfe2ff' },
  chipMa: { backgroundColor: '#d1e7dd' },
  sheetChipText: { fontSize: 12, fontWeight: '700' },

  dataRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: '#f0f4f8' },
  dataLabel: { fontSize: 13, color: '#6c757d', fontWeight: '600' },
  dataValue: { fontSize: 13, color: '#212529', fontWeight: '500', flexShrink: 1, textAlign: 'right' },

  powerBtn: {
    backgroundColor: '#6f42c1',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  powerBtnRow: { flexDirection: 'row', alignItems: 'center' },
  powerBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  chipOnline:  { backgroundColor: '#d1e7dd' },
  chipOffline: { backgroundColor: '#f8d7da' },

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
