import { useCallback, useEffect, useRef, useState } from 'react';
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
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { altaOnt, getInfoSn, InfoSn } from '../../../services/olt.service';

const PROFILES_EA = ['25M', '40M'];
const PROFILES_MA = ['25M2', '40M2'];

export default function AltaOltScreen() {
  const router = useRouter();
  const { sn, port, olt: oltParam } = useLocalSearchParams<{ sn: string; port: string; olt: string }>();

  const [info, setInfo] = useState<InfoSn | null>(null);
  const [loadingInfo, setLoadingInfo] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorInfo, setErrorInfo] = useState<string | null>(null);

  const [ontid, setOntid] = useState('');
  const [sp, setSp] = useState('');
  const [pppoe, setPppoe] = useState('');
  const profiles = oltParam === 'MA' ? PROFILES_MA : PROFILES_EA;
  const [profile, setProfile] = useState(() => oltParam === 'MA' ? '25M2' : '25M');
  const [loading, setLoading] = useState(false);

  const [resultado, setResultado] = useState<string | null>(null);
  const [exito, setExito] = useState(false);

  // Marca si el usuario ya editó pppoe manualmente para no sobreescribir en refresh
  const pppoeEdited = useRef(false);

  const fetchInfo = useCallback(async (isRefresh = false) => {
    if (!sn) return;
    isRefresh ? setRefreshing(true) : setLoadingInfo(true);
    setErrorInfo(null);
    try {
      const data = await getInfoSn(sn);
      setInfo(data);
      if (data.ont)          setOntid(String(data.ont));
      if (data.service_port) setSp(String(data.service_port));
      // Pre-llenar pppoe solo si el usuario no lo ha editado manualmente
      if (!pppoeEdited.current && data.user) {
        setPppoe(data.user);
      }
    } catch (err: any) {
      const msg = err?.response?.data?.error ?? 'No se encontró el SN en el sheet.';
      setErrorInfo(msg);
    } finally {
      isRefresh ? setRefreshing(false) : setLoadingInfo(false);
    }
  }, [sn]);

  useEffect(() => {
    fetchInfo();
  }, [fetchInfo]);


  const handleSubmit = async () => {
    if (!ontid.trim() || !sp.trim() || !pppoe.trim()) {
      Alert.alert('Campos requeridos', 'Completa todos los campos antes de continuar.');
      return;
    }
    const olt = oltParam === 'MA' ? 'MA' : 'EA';
    setLoading(true);
    try {
      const res = await altaOnt({
        port: port ?? '0',
        ontid: ontid.trim(),
        sn: sn ?? '',
        desc: info?.name ?? '',
        sp: sp.trim(),
        pppoe: pppoe.trim(),
        profile,
        olt,
      });
      setExito(res.success);
      setResultado(res.resultado ?? res.error ?? 'Sin respuesta del servidor.');
    } catch (err: any) {
      const msg = err?.response?.data?.error ?? 'Error de conexión con el servidor.';
      setResultado(msg);
      setExito(false);
    } finally {
      setLoading(false);
    }
  };

  if (resultado !== null) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: exito ? 'Alta exitosa' : 'Error en Alta' }} />
        <ScrollView contentContainerStyle={styles.resultWrap}>
          <View style={[styles.badge, exito ? styles.badgeOk : styles.badgeErr]}>
            <Text style={styles.badgeText}>
              {exito ? '✅ ONU registrada en el OLT' : '❌ Error al registrar en el OLT'}
            </Text>
          </View>
          <Text style={styles.resultLabel}>Respuesta del OLT:</Text>
          <ScrollView style={styles.console}>
            <Text style={styles.consoleText}>{resultado}</Text>
          </ScrollView>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.replace('/gestionar-onus' as any)}
          >
            <Text style={styles.backBtnText}>Volver al inicio</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title: 'Alta en OLT' }} />
      <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>

        {/* Datos del sheet */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.section}>Datos del registro</Text>
            <TouchableOpacity
              style={[styles.refreshBtn, refreshing && styles.refreshBtnDisabled]}
              onPress={() => fetchInfo(true)}
              disabled={refreshing}
            >
              {refreshing
                ? <ActivityIndicator size="small" color="#0d6efd" />
                : <Text style={styles.refreshText}>↻ Actualizar</Text>
              }
            </TouchableOpacity>
          </View>

          {loadingInfo ? (
            <ActivityIndicator style={{ marginVertical: 16 }} />
          ) : errorInfo ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorInfo}</Text>
            </View>
          ) : info ? (
            <>
              <DataRow label="SN" value={info.sn || sn || ''} />
              <DataRow label="Nombre" value={info.name} />
              <DataRow label="Puerto GPON" value={info.port || `port ${port}`} />
              <DataRow label="Usuario PPPoE" value={info.user} />
              <View style={styles.sheetRow}>
                <View style={[
                  styles.sheetChip,
                  info.sheet === 'fibra_ma' ? styles.sheetChipMa : styles.sheetChipFibra,
                ]}>
                  <Text style={styles.sheetChipText}>
                    {info.sheet === 'fibra_ma' ? 'Fibra MA' : 'Fibra'}
                  </Text>
                </View>
              </View>
            </>
          ) : null}
        </View>

        {/* Parámetros OLT */}
        <View style={styles.card}>
          <Text style={styles.section}>Parámetros OLT</Text>

          {loadingInfo ? (
            <ActivityIndicator style={{ marginVertical: 16 }} />
          ) : (
            <>
              <Text style={styles.label}>ONT ID (0–63)</Text>
              <TextInput
                style={styles.input}
                value={ontid}
                onChangeText={setOntid}
                keyboardType="number-pad"
                editable={!loading}
              />

              <Text style={styles.label}>Service Port</Text>
              <TextInput
                style={styles.input}
                value={sp}
                onChangeText={setSp}
                keyboardType="number-pad"
                editable={!loading}
              />
            </>
          )}

          <Text style={styles.label}>Usuario PPPoE</Text>
          <TextInput
            style={styles.input}
            value={pppoe}
            onChangeText={(t) => { pppoeEdited.current = true; setPppoe(t); }}
            placeholder="Ej: ps0001"
            placeholderTextColor="#adb5bd"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!loading}
          />

          <Text style={styles.label}>Perfil</Text>
          <View style={styles.chipRow}>
            {profiles.map((p) => (
              <TouchableOpacity
                key={p}
                style={[styles.chip, profile === p && styles.chipActive]}
                onPress={() => setProfile(p)}
                disabled={loading}
              >
                <Text style={[styles.chipText, profile === p && styles.chipTextActive]}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.submitBtn, (loading || loadingInfo) && styles.submitDisabled]}
          onPress={handleSubmit}
          disabled={loading || loadingInfo}
        >
          {loading ? (
            <View style={styles.submitRow}>
              <ActivityIndicator color="#fff" style={{ marginRight: 8 }} />
              <Text style={styles.submitText}>Registrando en OLT...</Text>
            </View>
          ) : (
            <Text style={styles.submitText}>
              📡 Dar de alta en OLT {oltParam === 'MA' ? '(MA)' : '(EA)'}
            </Text>
          )}
        </TouchableOpacity>

        <Text style={styles.hint}>
          Este paso registra la ONU en el OLT vía Telnet y crea el usuario PPPoE en MikroTik.
          El proceso puede tardar ~15 segundos.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  section: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6c757d',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8f0fe',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    minWidth: 36,
    justifyContent: 'center',
  },
  refreshBtnDisabled: { opacity: 0.5 },
  refreshText: { fontSize: 13, fontWeight: '600', color: '#0d6efd' },

  errorBox: {
    backgroundColor: '#f8d7da',
    borderRadius: 8,
    padding: 12,
    marginTop: 4,
  },
  errorText: { fontSize: 13, color: '#842029' },

  label: { fontSize: 13, fontWeight: '600', color: '#495057', marginBottom: 6, marginTop: 10 },
  input: {
    borderWidth: 1,
    borderColor: '#dee2e6',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#212529',
    backgroundColor: '#f8f9fa',
  },
  dataRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  dataLabel: { fontSize: 13, color: '#6c757d', fontWeight: '600' },
  dataValue: { fontSize: 13, color: '#212529', fontWeight: '500', flexShrink: 1, textAlign: 'right' },

  sheetRow: { marginTop: 8 },
  sheetChip: {
    alignSelf: 'flex-start',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  sheetChipFibra: { backgroundColor: '#d1e7dd' },
  sheetChipMa:    { backgroundColor: '#fff3cd' },
  sheetChipText:  { fontSize: 12, fontWeight: '700' },

  chipRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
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

  submitBtn: {
    backgroundColor: '#198754',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginTop: 4,
  },
  submitDisabled: { opacity: 0.6 },
  submitRow: { flexDirection: 'row', alignItems: 'center' },
  submitText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  hint: { fontSize: 12, color: '#6c757d', textAlign: 'center', marginTop: 12, lineHeight: 18 },

  // Resultado
  resultWrap: { padding: 16, paddingBottom: 40, flexGrow: 1 },
  badge: { borderRadius: 10, padding: 16, marginBottom: 16, alignItems: 'center' },
  badgeOk:   { backgroundColor: '#d1e7dd' },
  badgeErr:  { backgroundColor: '#f8d7da' },
  badgeText: { fontSize: 15, fontWeight: '700' },
  resultLabel: { fontSize: 13, fontWeight: '600', color: '#495057', marginBottom: 8 },
  console: {
    backgroundColor: '#1e1e1e',
    borderRadius: 8,
    padding: 12,
    maxHeight: 300,
  },
  consoleText: {
    color: '#a8ff78',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 11,
    lineHeight: 18,
  },
  backBtn: {
    backgroundColor: '#0d6efd',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  backBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
