import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

type ServerStatus = 'checking' | 'online' | 'offline';

const MENU_ITEMS = [
  { icon: '📡', title: 'ONTs',     desc: 'Gestión de terminales',    bg: '#e8f4fd' },
  { icon: '📊', title: 'Potencia', desc: 'Niveles ópticos RX/TX',    bg: '#eafaf1' },
  { icon: '🔍', title: 'Red',      desc: 'Escaneo de vecinos',       bg: '#fef9e7' },
  { icon: '🔌', title: 'Puertos',  desc: 'Service ports GPON',       bg: '#fdf2f8' },
];

export default function DashboardScreen() {
  const { user, logout } = useAuth();
  const [status, setStatus] = useState<ServerStatus>('checking');

  const checkServer = async () => {
    setStatus('checking');
    try {
      const res = await api.get('/api/health', { timeout: 20000 });
      setStatus(res.data?.status === 'online' ? 'online' : 'offline');
    } catch {
      setStatus('offline');
    }
  };

  useEffect(() => {
    checkServer();
  }, []);

  const dotColor  = status === 'online' ? '#198754' : status === 'offline' ? '#dc3545' : '#adb5bd';
  const statusMsg = status === 'online' ? 'Servidor disponible' : status === 'offline' ? 'Servidor no disponible' : 'Verificando...';

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      {/* Bienvenida */}
      <View style={styles.welcomeCard}>
        <Text style={styles.welcomeLabel}>Bienvenido</Text>
        <Text style={styles.userName}>{user?.full_name || user?.username}</Text>
        <Text style={styles.userRole}>
          {user?.role === 'admin' ? '👑 Administrador' : '👤 Usuario'}
        </Text>
      </View>

      {/* Status del servidor — siempre visible */}
      <Pressable style={styles.statusRow} onPress={checkServer}>
        {status === 'checking' ? (
          <ActivityIndicator size="small" color="#6c757d" style={{ marginRight: 6 }} />
        ) : (
          <View style={[styles.statusDot, { backgroundColor: dotColor }]} />
        )}
        <Text style={[styles.statusText, { color: dotColor }]}>{statusMsg}</Text>
        {status !== 'checking' && (
          <Text style={styles.statusRetry}> · Reintentar</Text>
        )}
      </Pressable>

      {/* Opciones — solo cuando el servidor está disponible */}
      {status === 'online' && (
        <View style={styles.grid}>
          {MENU_ITEMS.map((item) => (
            <View key={item.title} style={[styles.card, { backgroundColor: item.bg }]}>
              <Text style={styles.cardIcon}>{item.icon}</Text>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardDesc}>{item.desc}</Text>
            </View>
          ))}
        </View>
      )}

      {status === 'offline' && (
        <View style={styles.offlineBox}>
          <Text style={styles.offlineText}>
            No se puede conectar al servidor.{'\n'}Verifica la URL en Configuración y reintenta.
          </Text>
        </View>
      )}

      {/* Cerrar sesión */}
      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Text style={styles.logoutText}>🔒 Cerrar sesión</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4f8',
  },
  welcomeCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    alignItems: 'center',
  },
  welcomeLabel: {
    color: '#adb5bd',
    fontSize: 13,
  },
  userName: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
    marginTop: 4,
  },
  userRole: {
    color: '#adb5bd',
    fontSize: 13,
    marginTop: 4,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    marginRight: 7,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  statusRetry: {
    fontSize: 13,
    color: '#6c757d',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  card: {
    width: '47%',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
  },
  cardIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  cardTitle: {
    fontWeight: '700',
    fontSize: 15,
    color: '#212529',
  },
  cardDesc: {
    fontSize: 12,
    color: '#6c757d',
    textAlign: 'center',
    marginTop: 2,
  },
  offlineBox: {
    backgroundColor: '#fff3f3',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#dc3545',
  },
  offlineText: {
    color: '#842029',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  logoutBtn: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#dee2e6',
    marginBottom: 8,
  },
  logoutText: {
    color: '#dc3545',
    fontWeight: '600',
    fontSize: 15,
  },
});
