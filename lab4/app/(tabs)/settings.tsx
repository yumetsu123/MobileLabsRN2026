import React from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGame } from '../../context/GameContext';

export default function SettingsScreen() {
  const { score, stats, reset } = useGame();

  const confirmReset = () => {
    Alert.alert('Скинути прогрес?', 'Всі очки та виконані завдання буде видалено.', [
      { text: 'Скасувати', style: 'cancel' },
      { text: 'Скинути', style: 'destructive', onPress: reset },
    ]);
  };

  const Row = ({ label, value }: { label: string; value: string | number }) => (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Налаштування</Text>

      <View style={styles.card}>
        <Text style={styles.section}>Про додаток</Text>
        <Row label="Назва" value="Clicker" />
        <Row label="Версія" value="1.0.0" />
        <Row label="Платформа" value={Platform.OS} />
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>Статистика</Text>
        <Row label="Очки" value={score} />
        <Row label="Кліки" value={stats.tap} />
        <Row label="Подвійні кліки" value={stats.double} />
        <Row label="Утримання" value={stats.long} />
        <Row label="Перетягування" value={stats.pan} />
        <Row label="Свайпи" value={stats.flingLeft + stats.flingRight} />
        <Row label="Pinch" value={stats.pinch} />
      </View>

      <Pressable style={styles.resetButton} onPress={confirmReset}>
        <Text style={styles.resetText}>Скинути прогрес</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F3FF', paddingHorizontal: 16 },
  title: { fontSize: 28, fontWeight: '800', color: '#4C1D95', paddingTop: 12, marginBottom: 12 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 12 },
  section: { fontSize: 16, fontWeight: '700', color: '#4C1D95', marginBottom: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  rowLabel: { color: '#6B7280' },
  rowValue: { fontWeight: '600', color: '#1F2937' },
  resetButton: {
    backgroundColor: '#DC2626',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  resetText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});