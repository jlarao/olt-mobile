import { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { getInfoSn, InfoSn } from '../../../services/olt.service';
import { registerScanCallback } from '../../../services/scanner-callback';

export default function BuscarOnuScreen() {
  const router = useRouter();
  const [sn, setSn] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<InfoSn | null>(null);
  const [error, setError] = useState<string | null>(null);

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

      {/* Búsqueda */}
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

      {/* Error */}
      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Resultado */}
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

          <DataRow label="SN"           value={result.sn} />
          <DataRow label="Nombre"       value={result.name} />
          <DataRow label="Usuario PPPoE" value={result.user} />
          <DataRow label="Puerto GPON"  value={result.port} />
          <DataRow label="ONT ID"       value={result.ont} />
          <DataRow label="Service Port" value={result.service_port} />
        </View>
      )}
    </ScrollView>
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
  chipFibra: { backgroundColor: '#d1e7dd' },
  chipMa:    { backgroundColor: '#fff3cd' },
  sheetChipText: { fontSize: 12, fontWeight: '700' },

  dataRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: '#f0f4f8' },
  dataLabel: { fontSize: 13, color: '#6c757d', fontWeight: '600' },
  dataValue: { fontSize: 13, color: '#212529', fontWeight: '500', flexShrink: 1, textAlign: 'right' },
});
