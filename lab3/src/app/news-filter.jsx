import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAdminData } from "../context/AdminDataContext";
import { NEWS_CATEGORIES, NEWS_STATUSES } from "../data/seed";

const CATEGORY_OPTIONS = ["Всі", ...NEWS_CATEGORIES];
const STATUS_OPTIONS = ["Всі", ...NEWS_STATUSES];

export default function NewsFilterSheet() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { newsFilter, setNewsFilter, resetNewsFilter } = useAdminData();

  const [category, setCategory] = useState(newsFilter.category);
  const [status, setStatus] = useState(newsFilter.status);

  const handleApply = () => {
    setNewsFilter({ category, status });
    router.back();
  };

  const handleReset = () => {
    resetNewsFilter();
    router.back();
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + 24 },
      ]}
    >
      <Text style={styles.title}>Фільтрація новин</Text>

      <Text style={styles.sectionTitle}>Категорія</Text>
      <View style={styles.chips}>
        {CATEGORY_OPTIONS.map((opt) => {
          const active = category === opt;
          return (
            <Pressable
              key={opt}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setCategory(opt)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {opt}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.sectionTitle}>Статус</Text>
      <View style={styles.chips}>
        {STATUS_OPTIONS.map((opt) => {
          const active = status === opt;
          return (
            <Pressable
              key={opt}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setStatus(opt)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {opt}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.resetBtn} onPress={handleReset}>
          <Text style={styles.resetText}>Скинути</Text>
        </Pressable>
        <Pressable style={styles.applyBtn} onPress={handleApply}>
          <Text style={styles.applyText}>Застосувати</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 19,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#4B5563",
    marginTop: 12,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#F3F4F6",
  },
  chipActive: {
    backgroundColor: "#1E3A8A",
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  chipTextActive: {
    color: "#fff",
  },
  actions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 28,
  },
  resetBtn: {
    flex: 1,
    height: 46,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  resetText: {
    fontWeight: "700",
    color: "#374151",
  },
  applyBtn: {
    flex: 1,
    height: 46,
    borderRadius: 10,
    backgroundColor: "#1E3A8A",
    alignItems: "center",
    justifyContent: "center",
  },
  applyText: {
    fontWeight: "700",
    color: "#fff",
  },
});