import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { formatBytes } from "../utils/fsHelpers";

export default function StorageCard({ stats, onRefresh }) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name="hardware-chip-outline" size={18} color="#1E3A8A" />
          <Text style={styles.title}>Пам'ять пристрою</Text>
        </View>
        <Pressable style={styles.refreshBtn} hitSlop={8} onPress={onRefresh}>
          <Ionicons name="refresh-outline" size={18} color="#1E3A8A" />
        </Pressable>
      </View>

      <View style={styles.barTrack}>
        <View
          style={[styles.barFill, { width: `${Math.round(stats.usedPercent)}%` }]}
        />
      </View>

      <View style={styles.metrics}>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Загалом</Text>
          <Text style={styles.metricValue}>{formatBytes(stats.total)}</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Зайнято</Text>
          <Text style={[styles.metricValue, styles.usedValue]}>
            {formatBytes(stats.used)}
          </Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Вільно</Text>
          <Text style={[styles.metricValue, styles.freeValue]}>
            {formatBytes(stats.free)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginHorizontal: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  title: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
  },
  refreshBtn: {
    padding: 4,
    borderRadius: 8,
    backgroundColor: "#EEF2FF",
  },
  barTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: "#E5E7EB",
    overflow: "hidden",
    marginBottom: 12,
  },
  barFill: {
    height: "100%",
    backgroundColor: "#1E3A8A",
    borderRadius: 4,
  },
  metrics: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  metric: {
    flex: 1,
  },
  metricLabel: {
    fontSize: 11,
    color: "#6B7280",
    marginBottom: 2,
  },
  metricValue: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111827",
  },
  usedValue: {
    color: "#B45309",
  },
  freeValue: {
    color: "#15803D",
  },
});