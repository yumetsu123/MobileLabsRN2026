import { Ionicons } from "@expo/vector-icons";
import { memo } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

export const CARD_HEIGHT = 124;
export const CARD_MARGIN = 10;
export const ITEM_LENGTH = CARD_HEIGHT + CARD_MARGIN;

const STATUS_STYLES = {
  Опубліковано: { bg: "#DCFCE7", text: "#166534" },
  Чернетка: { bg: "#F3F4F6", text: "#374151" },
  "На перевірці": { bg: "#FEF3C7", text: "#92400E" },
};

function NewsAdminCard({ item, onPress, onEdit, onDelete }) {
  const badge = STATUS_STYLES[item.status] ?? STATUS_STYLES.Чернетка;

  return (
    <Pressable style={styles.card} onPress={() => onPress(item.id)}>
      <Image source={{ uri: item.image }} style={styles.image} />

      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text style={styles.category} numberOfLines={1}>
            {item.category}
          </Text>
          <View style={[styles.badge, { backgroundColor: badge.bg }]}>
            <Text style={[styles.badgeText, { color: badge.text }]}>
              {item.status}
            </Text>
          </View>
        </View>

        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.date}>{item.createdAt}</Text>
          <View style={styles.actions}>
            <Pressable
              style={styles.iconBtn}
              hitSlop={6}
              onPress={() => onEdit(item.id)}
            >
              <Ionicons name="create-outline" size={18} color="#1E3A8A" />
            </Pressable>
            <Pressable
              style={styles.iconBtn}
              hitSlop={6}
              onPress={() => onDelete(item)}
            >
              <Ionicons name="trash-outline" size={18} color="#DC2626" />
            </Pressable>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

export default memo(NewsAdminCard);

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    height: CARD_HEIGHT,
    marginBottom: CARD_MARGIN,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    overflow: "hidden",
  },
  image: {
    width: 96,
    height: "100%",
    backgroundColor: "#E5E7EB",
  },
  body: {
    flex: 1,
    padding: 10,
    justifyContent: "space-between",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  category: {
    fontSize: 11,
    fontWeight: "700",
    color: "#1E3A8A",
    textTransform: "uppercase",
    flexShrink: 1,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  title: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  date: {
    fontSize: 11,
    color: "#6B7280",
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  iconBtn: {
    padding: 4,
    borderRadius: 6,
    backgroundColor: "#F3F4F6",
  },
});