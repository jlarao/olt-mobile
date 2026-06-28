import { StyleSheet, Text, View } from 'react-native';

export default function OntsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.placeholder}>📡 Lista de ONTs</Text>
      <Text style={styles.sub}>Próximamente — endpoint /api/onts</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f0f4f8' },
  placeholder: { fontSize: 24, marginBottom: 8 },
  sub: { color: '#6c757d', fontSize: 14 },
});
