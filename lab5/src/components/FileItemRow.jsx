import { Ionicons } from "@expo/vector-icons";
import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { formatBytes, isTextFile } from "../utils/fsHelpers";

function FileItemRow({ item, onPress, onInfo, onDelete }) {
  const isTxt = !item.isDirectory && isTextFile(item.name);

  const iconName = item.isDirectory
    ? "folder"
    : isTxt
    ? "document-text"
    : "document-outline";

  const iconColor = item.isDirectory
    ? "#D97706"
    : isTxt
    ? "#1E3A8A"
    : "#6B7280";

  const iconBg = item.isDirectory
    ? "#FEF3C7"
    : isTxt
    ? "#E0E7FF"
    : "#F3F4F6";

  return (
    <Pressable style={styles.row} onPress={() => onPress(item)}>
      <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
        <Ionicons name={iconName} size={22} color={iconColor} />
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {item.isDirectory
            ? "Папка"
            : `${isTxt ? "Текстовий файл" : "Файл"} · ${formatBytes(item.size)}`}
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={styles.actionBtn}
          hitSlop={6}
          onPress={() => onInfo(item)}
        >
          <Ionicons name="information-circle-outline" size={20} color="#1E3A8A" />
        </Pressable>

        <Pressable
          style={[styles.actionBtn, styles.deleteBtn]}
          hitSlop={6}
          onPress={() => onDelete(item)}
        >
          <Ionicons name="trash-outline" size={18} color="#DC2626" />
        </Pressable>

        {item.isDirectory ? (
          <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
        ) : null}
      </View>
    </Pressable>
  );
}

export default memo(FileItemRow);

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 12,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
  },
  meta: {
    fontSize: 12,
    color: "#6B7280",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  actionBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: "#EEF2FF",
  },
  deleteBtn: {
    backgroundColor: "#FEE2E2",
  },
});