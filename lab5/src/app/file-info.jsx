import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getDetailedInfo, parseSegments } from "../utils/fsHelpers";

function InfoRow({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value} selectable>
        {value}
      </Text>
    </View>
  );
}

export default function FileInfoSheet() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  const pathParam = typeof params.path === "string" ? params.path : "";
  const segments = useMemo(() => parseSegments(pathParam), [pathParam]);
  const isDirectory = params.isDirectory === "1";

  const details = useMemo(() => {
    if (segments.length === 0) return null;
    try {
      return getDetailedInfo(segments, isDirectory);
    } catch {
      return null;
    }
  }, [segments, isDirectory]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + 24 },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons
            name={isDirectory ? "folder" : "document-text"}
            size={22}
            color={isDirectory ? "#D97706" : "#1E3A8A"}
          />
          <Text style={styles.title}>Інформація про об'єкт</Text>
        </View>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="close" size={24} color="#4B5563" />
        </Pressable>
      </View>

      {details && details.exists ? (
        <View style={styles.card}>
          <InfoRow label="Назва" value={details.name} />
          <InfoRow label="Тип" value={details.type} />
          {!details.isDirectory ? (
            <InfoRow label="Розширення" value={details.extension} />
          ) : (
            <InfoRow
              label="Вкладених елементів"
              value={String(details.childrenCount ?? 0)}
            />
          )}
          <InfoRow
            label="Розмір"
            value={`${details.formattedSize} (${details.size} Б)`}
          />
          <InfoRow
            label="Остання модифікація"
            value={details.modificationTime}
          />
          <InfoRow label="Шлях (URI)" value={details.uri} />
        </View>
      ) : (
        <Text style={styles.notFound}>
          Не вдалося отримати метадані цього об'єкта.
        </Text>
      )}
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  card: {
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 14,
  },
  row: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6B7280",
    marginBottom: 3,
  },
  value: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  notFound: {
    textAlign: "center",
    color: "#6B7280",
    marginTop: 24,
  },
});