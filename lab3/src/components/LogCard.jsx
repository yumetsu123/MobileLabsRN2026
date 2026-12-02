import { Ionicons } from "@expo/vector-icons";
import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { LOG_EVENTS } from "../data/seed";

export const CARD_HEIGHT = 96;
export const CARD_MARGIN = 10;
export const ITEM_LENGTH = CARD_HEIGHT + CARD_MARGIN;

const EVENT_META = {
  [LOG_EVENTS.LOGIN]: { icon: "log-in-outline", color: "#15803D", bg: "#DCFCE7" },
  [LOG_EVENTS.LOGOUT]: { icon: "log-out-outline", color: "#4B5563", bg: "#F3F4F6" },
  [LOG_EVENTS.NEWS_CREATE]: { icon: "add-circle-outline", color: "#1D4ED8", bg: "#DBEAFE" },
  [LOG_EVENTS.NEWS_EDIT]: { icon: "create-outline", color: "#B45309", bg: "#FEF3C7" },
  [LOG_EVENTS.NEWS_DELETE]: { icon: "trash-outline", color: "#B91C1C", bg: "#FEE2E2" },
  [LOG_EVENTS.USER_STATUS]: { icon: "shield-checkmark-outline", color: "#6D28D9", bg: "#EDE9FE" },
};

function LogCard({ item }) {
  const meta = EVENT_META[item.event] ?? {
    icon: "information-circle-outline",
    color: "#1E3A8A",
    bg: "#E0E7FF",
  };

  return (
    <View style={styles.card}>
      <View style={[styles.iconWrap, { backgroundColor: meta.bg }]}>
        <Ionicons name={meta.icon} size={20} color={meta.color} />
      </View>

      <View style={styles.body}>
        <View style={styles.headerRow}>
          <Text style={[styles.event, { color: meta.color }]} numberOfLines={1}>
            {item.event}
          </Text>
          <Text style={styles.time}>{item.timestamp}</Text>
        </View>

        <Text style={styles.details} numberOfLines={2}>
          {item.details}
        </Text>
      </View>
    </View>
  );
}

export default memo(LogCard);

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    height: CARD_HEIGHT,
    marginBottom: CARD_MARGIN,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 12,
    gap: 12,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    flex: 1,
    gap: 4,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  event: {
    fontSize: 13,
    fontWeight: "700",
    flexShrink: 1,
  },
  time: {
    fontSize: 11,
    color: "#6B7280",
  },
  details: {
    fontSize: 13,
    lineHeight: 18,
    color: "#374151",
  },
});