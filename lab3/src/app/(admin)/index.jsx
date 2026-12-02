import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAdminData } from "../../context/AdminDataContext";

function formatTime(date) {
  const p = (n) => String(n).padStart(2, "0");
  return `${p(date.getHours())}:${p(date.getMinutes())}:${p(date.getSeconds())}`;
}

export default function DashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { getStats } = useAdminData();

  const [stats, setStats] = useState(() => getStats());
  const [syncedAt, setSyncedAt] = useState(() => new Date());

  useFocusEffect(
    useCallback(() => {
      setStats(getStats());
      setSyncedAt(new Date());
    }, [getStats])
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + 24 },
      ]}
    >
      <Text style={styles.syncText}>
        Актуалізовано при фокусі: {formatTime(syncedAt)}
      </Text>

      <View style={styles.grid}>
        <Pressable
          style={[styles.card, { borderLeftColor: "#1E3A8A" }]}
          onPress={() => router.push("/news")}
        >
          <View style={styles.cardHeader}>
            <Text style={styles.cardLabel}>Усього новин</Text>
            <Ionicons name="newspaper-outline" size={22} color="#1E3A8A" />
          </View>
          <Text style={styles.cardValue}>{stats.totalNews}</Text>
          <Text style={styles.cardSub}>
            Опубліковано: {stats.publishedNews} · Чернеток: {stats.draftNews} ·
            На перевірці: {stats.pendingNews}
          </Text>
        </Pressable>

        <Pressable
          style={[styles.card, { borderLeftColor: "#047857" }]}
          onPress={() => router.push("/users")}
        >
          <View style={styles.cardHeader}>
            <Text style={styles.cardLabel}>Усього користувачів</Text>
            <Ionicons name="people-outline" size={22} color="#047857" />
          </View>
          <Text style={styles.cardValue}>{stats.totalUsers}</Text>
          <Text style={styles.cardSub}>
            Активних: {stats.activeUsers} · Заблокованих: {stats.blockedUsers}
          </Text>
        </Pressable>

        <Pressable
          style={[styles.card, { borderLeftColor: "#7C3AED" }]}
          onPress={() => router.push("/logs")}
        >
          <View style={styles.cardHeader}>
            <Text style={styles.cardLabel}>Системних логів</Text>
            <Ionicons name="list-outline" size={22} color="#7C3AED" />
          </View>
          <Text style={styles.cardValue}>{stats.totalLogs}</Text>
          <Text style={styles.cardSub}>
            Журнал аудиту ключових системних подій
          </Text>
        </Pressable>
      </View>

      <Pressable
        style={styles.quickAdd}
        onPress={() => router.push("/news-modal")}
      >
        <Ionicons name="add-circle-outline" size={20} color="#fff" />
        <Text style={styles.quickAddText}>Створити нову новину</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  content: {
    padding: 16,
  },
  syncText: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 12,
  },
  grid: {
    gap: 12,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderLeftWidth: 4,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#4B5563",
  },
  cardValue: {
    fontSize: 32,
    fontWeight: "800",
    color: "#111827",
    marginVertical: 6,
  },
  cardSub: {
    fontSize: 12,
    color: "#6B7280",
  },
  quickAdd: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#1E3A8A",
    height: 48,
    borderRadius: 12,
    marginTop: 20,
  },
  quickAddText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
});