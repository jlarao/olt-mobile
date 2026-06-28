import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';

const SERVER_URL_KEY = 'olt_server_url';

export default function SettingsScreen() {
  const [serverUrl, setServerUrl] = useState('');

  const loadUrl = async () => {
    const saved = await SecureStore.getItemAsync(SERVER_URL_KEY);
    if (saved) setServerUrl(saved);
  };

  // Cargar al montar
  useState(() => { loadUrl(); });

  const saveUrl = async () => {
    if (!serverUrl.trim()) return;
    await SecureStore.setItemAsync(SERVER_URL_KEY, serverUrl.trim());
    Alert.alert('Guardado', 'URL del servidor actualizada. Reinicia la app para aplicar.');
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Servidor Flask</Text>
          <Text style={styles.label}>URL base del servidor</Text>
          <TextInput
            style={styles.input}
            value={serverUrl}
            onChangeText={setServerUrl}
            placeholder="https://192.168.1.100:8080"
            placeholderTextColor="#aaa"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
          <Pressable style={styles.button} onPress={saveUrl}>
            <Text style={styles.buttonText}>Guardar URL</Text>
          </Pressable>
        </View>

        <View style={[styles.card, { marginTop: 12 }]}>
          <Text style={styles.cardTitle}>Acerca de</Text>
          <Text style={styles.info}>OLT Mobile v1.0.0</Text>
          <Text style={styles.info}>React Native + Expo</Text>
          <Text style={styles.info}>Token: expira en 24 h o al cerrar sesión</Text>
        </View>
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#212529', marginBottom: 12 },
  label: { fontSize: 13, fontWeight: '600', color: '#495057', marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#dee2e6',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#212529',
    backgroundColor: '#f8f9fa',
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#0d6efd',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  info: { color: '#6c757d', fontSize: 13, marginBottom: 4 },
});
