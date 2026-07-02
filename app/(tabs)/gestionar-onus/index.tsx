import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

const ACTIONS = [
  {
    icon: '➕',
    title: 'Agregar ONU',
    desc: 'Registrar nueva ONU en el sistema',
    route: '/gestionar-onus/agregar',
    enabled: true,
  },
  {
    icon: '🔍',
    title: 'Buscar ONU',
    desc: 'Consultar información por SN',
    route: '/gestionar-onus/buscar',
    enabled: true,
  },
  {
    icon: '🗑️',
    title: 'Eliminar ONU',
    desc: 'Dar de baja una ONU del OLT',
    route: '/gestionar-onus/eliminar',
    enabled: true,
  },
];

export default function GestionarOnusScreen() {
  const router = useRouter();

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.sectionTitle}>¿Qué deseas hacer?</Text>
      {ACTIONS.map((action) => (
        <Pressable
          key={action.title}
          style={({ pressed }) => [
            styles.card,
            !action.enabled && styles.cardDisabled,
            pressed && action.enabled && styles.cardPressed,
          ]}
          onPress={() => action.enabled && router.push(action.route as any)}
          disabled={!action.enabled}
        >
          <Text style={styles.icon}>{action.icon}</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, !action.enabled && styles.titleDisabled]}>
              {action.title}
            </Text>
            <Text style={styles.desc}>{action.desc}</Text>
          </View>
          {action.enabled ? (
            <Text style={styles.arrow}>›</Text>
          ) : (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Pronto</Text>
            </View>
          )}
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f8' },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6c757d',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
    marginTop: 4,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardDisabled: {
    opacity: 0.5,
  },
  cardPressed: {
    opacity: 0.85,
  },
  icon: { fontSize: 26, marginRight: 14 },
  title: { fontSize: 16, fontWeight: '700', color: '#212529', marginBottom: 2 },
  titleDisabled: { color: '#6c757d' },
  desc: { fontSize: 13, color: '#6c757d' },
  arrow: { fontSize: 22, color: '#0d6efd', fontWeight: '300' },
  badge: {
    backgroundColor: '#e9ecef',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: { fontSize: 11, color: '#6c757d', fontWeight: '600' },
});
