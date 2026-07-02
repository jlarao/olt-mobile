import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { agregarFibra, FibraPort, FibraSheet } from '../../../services/fibra.service';
import { registerScanCallback } from '../../../services/scanner-callback';

const SHEETS: { label: string; value: FibraSheet }[] = [
  { label: 'Fibra', value: 'cuentas fibra' },
  { label: 'Fibra MA', value: 'cuentas fibra ma' },
];

const PORTS: FibraPort[] = [
  'port 0', 'port 1', 'port 2', 'port 3',
  'port 4', 'port 5', 'port 6', 'port 7',
];

export default function AgregarOnuScreen() {
  const router = useRouter();
  const [sheet, setSheet] = useState<FibraSheet>('cuentas fibra');
  const [name, setName] = useState('');
  const [sn, setSn] = useState('');
  const [port, setPort] = useState<FibraPort>('port 0');
  const [loading, setLoading] = useState(false);

  const openScanner = () => {
    registerScanCallback((scannedSn) => setSn(scannedSn));
    router.push('/gestionar-onus/scanner');
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Campo requerido', 'Ingresa el nombre del cliente.');
      return;
    }
    if (!sn.trim()) {
      Alert.alert('Campo requerido', 'Ingresa o escanea el número de serie (SN).');
      return;
    }
    setLoading(true);
    try {
      const res = await agregarFibra({ sheet, name: name.trim(), sn: sn.trim(), port });
      const snFinal = sn.trim();
      const portNum = port.split(' ')[1]; // "port 0" → "0"
      const oltParam = sheet === 'cuentas fibra ma' ? 'MA' : 'EA';
      setName('');
      setSn('');
      setSheet('cuentas fibra');
      setPort('port 0');
      router.push({
        pathname: '/gestionar-onus/alta-olt' as any,
        params: { sn: snFinal, port: portNum, olt: oltParam },
      });
    } catch (err: any) {
      const msg = err?.response?.data?.error ?? 'Error al agregar el registro. Verifica la conexión.';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hoja de registro */}
        <View style={styles.card}>
          <Text style={styles.label}>Hoja de registro</Text>
          <View style={styles.chipRow}>
            {SHEETS.map(({ label, value }) => (
              <TouchableOpacity
                key={value}
                style={[styles.chip, sheet === value && styles.chipActive]}
                onPress={() => setSheet(value)}
                disabled={loading}
              >
                <Text style={[styles.chipText, sheet === value && styles.chipTextActive]}>
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Nombre */}
        <View style={styles.card}>
          <Text style={styles.label}>Nombre del cliente</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Ej. Juan Pérez"
            placeholderTextColor="#adb5bd"
            editable={!loading}
            returnKeyType="next"
          />
        </View>

        {/* Número de serie */}
        <View style={styles.card}>
          <Text style={styles.label}>Número de serie (SN)</Text>
          <View style={styles.snRow}>
            <TextInput
              style={[styles.input, styles.snInput]}
              value={sn}
              onChangeText={(t) => setSn(t.toUpperCase())}
              placeholder="HWTC..."
              placeholderTextColor="#adb5bd"
              autoCapitalize="characters"
              autoCorrect={false}
              editable={!loading}
              returnKeyType="done"
            />
            <TouchableOpacity
              style={styles.scanBtn}
              onPress={openScanner}
              disabled={loading}
            >
              <Text style={styles.scanBtnIcon}>📷</Text>
              <Text style={styles.scanBtnLabel}>Escanear</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Puerto */}
        <View style={styles.card}>
          <Text style={styles.label}>Puerto GPON</Text>
          <View style={styles.portGrid}>
            {PORTS.map((p) => (
              <TouchableOpacity
                key={p}
                style={[styles.portChip, port === p && styles.chipActive]}
                onPress={() => setPort(p)}
                disabled={loading}
              >
                <Text style={[styles.chipText, port === p && styles.chipTextActive]}>
                  {p.replace('port ', 'Port ')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Botón submit */}
        <TouchableOpacity
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitText}>✅ Dar de alta ONU</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f8' },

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
  label: { fontSize: 13, fontWeight: '600', color: '#495057', marginBottom: 10 },

  chipRow: { flexDirection: 'row', gap: 10 },
  chip: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#f0f4f8',
    borderWidth: 1.5,
    borderColor: '#dee2e6',
  },
  chipActive: { backgroundColor: '#e8f0fe', borderColor: '#0d6efd' },
  chipText: { fontSize: 14, fontWeight: '600', color: '#6c757d' },
  chipTextActive: { color: '#0d6efd' },

  input: {
    borderWidth: 1,
    borderColor: '#dee2e6',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#212529',
    backgroundColor: '#f8f9fa',
  },

  snRow: { flexDirection: 'row', gap: 10, alignItems: 'stretch' },
  snInput: { flex: 1, marginBottom: 0 },
  scanBtn: {
    backgroundColor: '#f0f4f8',
    borderWidth: 1.5,
    borderColor: '#dee2e6',
    borderRadius: 8,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  scanBtnIcon: { fontSize: 20 },
  scanBtnLabel: { fontSize: 10, fontWeight: '600', color: '#495057' },

  portGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  portChip: {
    width: '22%',
    borderRadius: 8,
    paddingVertical: 9,
    alignItems: 'center',
    backgroundColor: '#f0f4f8',
    borderWidth: 1.5,
    borderColor: '#dee2e6',
  },

  submitBtn: {
    backgroundColor: '#0d6efd',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginTop: 4,
  },
  submitBtnDisabled: { opacity: 0.65 },
  submitText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
