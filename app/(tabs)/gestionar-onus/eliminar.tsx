import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { eliminarOnu, getInfoSn, getInfoName, InfoSn } from '../../../services/olt.service';
import { registerScanCallback } from '../../../services/scanner-callback';

export default function EliminarOnuScreen() {
  const router = useRouter();

  // --- búsqueda por SN ---
  const [sn, setSn] = useState('');
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState<InfoSn | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<{ success: boolean; texto: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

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

  const seleccionarDesdeNombre = (item: InfoSn) => {
    setInfo(item);
    setSn(item.sn);
    setNameQuery('');
    setNameResults(null);
    setError(null);
    setResultado(null);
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
    setInfo(null);
    setError(null);
    setResultado(null);
    try {
      const data = await getInfoSn(query);
      setInfo(data);
    } catch (err: any) {
      setError(err?.response?.data?.error ?? 'No se encontró la ONU en el sistema.');
    } finally {
      setLoading(false);
    }
  };

  const confirmarEliminar = () => {
    if (!info) return;
    Alert.alert(
      'Confirmar eliminación',
      `¿Eliminar la ONU de ${info.name || info.sn}?\n\nSN: ${info.sn}\nPuerto: ${info.port} — ONT ${info.ont}\nOLT: ${info.sheet === 'fibra_ma' ? 'MA' : 'EA'}\n\nEsta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: eliminar },
      ]
    );
  };

  const eliminar = async () => {
    if (!info) return;
    const olt = info.sheet === 'fibra_ma' ? 'MA' : 'EA';
    setDeleting(true);
    try {
      const res = await eliminarOnu(info.sn, olt);
      setResultado({ success: res.success, texto: res.resultado ?? res.error ?? 'Sin respuesta.' });
      if (res.success) {
        setInfo(null);
        setSn('');
      }
    } catch (err: any) {
      const msg = err?.response?.data?.error ?? 'Error de conexión con el servidor.';
      setResultado({ success: false, texto: msg });
    } finally {
      setDeleting(false);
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
            editable={!deleting}
          />
          <TouchableOpacity style={styles.scanBtn} onPress={openScanner} disabled={deleting}>
            <Text style={styles.scanIcon}>📷</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={[styles.searchBtn, (loading || deleting) && styles.btnDisabled]}
          onPress={() => buscar()}
          disabled={loading || deleting}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.searchBtnText}>🔍 Buscar</Text>
          }
        </TouchableOpacity>
      </View>

      {/* Error de búsqueda por SN */}
      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Resultado de eliminación */}
      {resultado && (
        <View style={[styles.resultadoBox, resultado.success ? styles.resultadoOk : styles.resultadoErr]}>
          <Text style={styles.resultadoTitle}>
            {resultado.success ? '✅ ONU eliminada correctamente' : '❌ Error al eliminar'}
          </Text>
          <Text style={styles.resultadoText}>{resultado.texto}</Text>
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
          editable={!deleting}
          onSubmitEditing={buscarPorNombre}
        />
        <TouchableOpacity
          style={[styles.searchBtn, (nameLoading || deleting) && styles.btnDisabled]}
          onPress={buscarPorNombre}
          disabled={nameLoading || deleting}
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

      {/* Resultados por nombre — tap carga la ONU para eliminar */}
      {nameResults && nameResults.length > 0 && (
        <FlatList
          data={nameResults}
          keyExtractor={(item) => item.sn}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.resultCard}
              onPress={() => seleccionarDesdeNombre(item)}
              disabled={deleting}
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

      {/* Datos de la ONU encontrada + botón eliminar */}
      {info && (
        <View style={styles.card}>
          <View style={styles.infoHeader}>
            <Text style={styles.section}>ONU encontrada</Text>
            <View style={[
              styles.sheetChip,
              info.sheet === 'fibra_ma' ? styles.chipMa : styles.chipFibra,
            ]}>
              <Text style={styles.sheetChipText}>
                {info.sheet === 'fibra_ma' ? 'Fibra MA' : 'Fibra'}
              </Text>
            </View>
          </View>

          <DataRow label="SN"            value={info.sn} />
          <DataRow label="Nombre"        value={info.name} />
          <DataRow label="Usuario PPPoE" value={info.user} />
          <DataRow label="Puerto GPON"   value={info.port} />
          <DataRow label="ONT ID"        value={info.ont} />
          <DataRow label="Service Port"  value={info.service_port} />

          <TouchableOpacity
            style={[styles.deleteBtn, deleting && styles.btnDisabled]}
            onPress={confirmarEliminar}
            disabled={deleting}
          >
            {deleting
              ? <View style={styles.deleteRow}>
                  <ActivityIndicator color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.deleteBtnText}>Eliminando...</Text>
                </View>
              : <Text style={styles.deleteBtnText}>🗑️ Eliminar ONU del OLT</Text>
            }
          </TouchableOpacity>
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
    marginTop: 4,
  },
  btnDisabled: { opacity: 0.65 },
  searchBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  spinner: { marginTop: 10 },

  errorBox: { backgroundColor: '#f8d7da', borderRadius: 10, padding: 14, marginBottom: 12 },
  errorText: { color: '#842029', fontSize: 13 },

  emptyBox: { backgroundColor: '#fff3cd', borderRadius: 10, padding: 14, marginBottom: 12 },
  emptyText: { color: '#856404', fontSize: 13 },

  resultadoBox: { borderRadius: 10, padding: 14, marginBottom: 12 },
  resultadoOk:  { backgroundColor: '#d1e7dd' },
  resultadoErr: { backgroundColor: '#f8d7da' },
  resultadoTitle: { fontSize: 14, fontWeight: '700', marginBottom: 4 },
  resultadoText:  { fontSize: 13 },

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

  infoHeader: {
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
  chipMa:    { backgroundColor: '#d1e7dd' },
  sheetChipText: { fontSize: 12, fontWeight: '700' },

  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f4f8',
  },
  dataLabel: { fontSize: 13, color: '#6c757d', fontWeight: '600' },
  dataValue: { fontSize: 13, color: '#212529', fontWeight: '500', flexShrink: 1, textAlign: 'right' },

  deleteBtn: {
    backgroundColor: '#dc3545',
    borderRadius: 8,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 16,
  },
  deleteRow: { flexDirection: 'row', alignItems: 'center' },
  deleteBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
