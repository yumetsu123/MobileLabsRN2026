import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stats, useGame } from '../../context/GameContext';

type Task = { id: string; title: string; current: number; target: number };

function buildTasks(score: number, s: Stats): Task[] {
  return [
    { id: '1', title: 'Зробити 10 кліків', current: s.tap, target: 10 },
    { id: '2', title: 'Зробити подвійний клік 5 разів', current: s.double, target: 5 },
    { id: '3', title: 'Утримувати об\'єкт 3 секунди', current: s.long, target: 1 },
    { id: '4', title: 'Перетягнути об\'єкт', current: s.pan, target: 1 },
    {
      id: '5',
      title: 'Зробити свайп вправо та свайп вліво',
      current: (s.flingLeft > 0 ? 1 : 0) + (s.flingRight > 0 ? 1 : 0),
      target: 2,
    },
    { id: '6', title: 'Змінити розмір об\'єкта (pinch)', current: s.pinch, target: 1 },
    { id: '7', title: 'Отримати 100 очок', current: score, target: 100 },
    {
      id: '8',
      title: 'Комбо: перетягни об\'єкт, а одразу після цього зроби подвійний клік',
      current: s.combo,
      target: 1,
    },
  ];
}

export default function TasksScreen() {
  const { score, stats } = useGame();
  const tasks = buildTasks(score, stats);
  const doneCount = tasks.filter((t) => t.current >= t.target).length;

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Завдання</Text>
      <Text style={styles.subtitle}>
        Виконано {doneCount} з {tasks.length}
      </Text>

      <FlatList
        data={tasks}
        keyExtractor={(t) => t.id}
        contentContainerStyle={{ padding: 16, gap: 10 }}
        renderItem={({ item }) => {
          const done = item.current >= item.target;
          const cur = Math.min(item.current, item.target);
          return (
            <View style={[styles.card, done && styles.cardDone]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.taskTitle}>{item.title}</Text>
                <Text style={styles.progress}>
                  {cur} / {item.target}
                </Text>
              </View>
              <Text style={[styles.status, done ? styles.done : styles.inProgress]}>
                {done ? '✅ Виконано' : '⏳ В процесі'}
              </Text>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F3FF' },
  title: { fontSize: 28, fontWeight: '800', color: '#4C1D95', paddingHorizontal: 16, paddingTop: 12 },
  subtitle: { fontSize: 15, color: '#6B7280', paddingHorizontal: 16, marginTop: 2 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    borderLeftWidth: 5,
    borderLeftColor: '#F59E0B',
  },
  cardDone: { borderLeftColor: '#10B981' },
  taskTitle: { fontSize: 15, fontWeight: '600', color: '#1F2937' },
  progress: { marginTop: 4, color: '#6B7280' },
  status: { fontWeight: '600', marginLeft: 8 },
  done: { color: '#10B981' },
  inProgress: { color: '#F59E0B' },
});