import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

export const CARD_HEIGHT = 98;
export const CARD_MARGIN = 10;
export const ITEM_LENGTH = CARD_HEIGHT + CARD_MARGIN;

function UserCard({ item, onToggleStatus }) {
  const isActive = item.status === "Активний";
  const initials = item.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2);

  return (
    <View style={styles.card}>
      <View style={[styles.avatar, !isActive && styles.avatarBlocked]}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.email} numberOfLines={1}>
          {item.email}
        </Text>
        <View style={styles.tags}>
          <View style={styles.roleTag}>
            <Text style={styles.roleText}>{item.role}</Text>
          </View>
          <View
            style={[
              styles.statusTag,
              isActive ? styles.statusActiveBg : styles.statusBlockedBg,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                isActive ? styles.statusActiveText : styles.statusBlockedText,
              ]}
            >
              {item.status}
            </Text>
          </View>
        </View>
      </View>

      <Pressable
        style={[
          styles.toggleBtn,
          isActive ? styles.blockBtn : styles.activateBtn,
        ]}
        onPress={() => onToggleStatus(item.id)}
      >
        <Text
          style={[
            styles.toggleText,
            isActive ? styles.blockText : styles.activateText,
          ]}
        >
          {isActive ? "Блок." : "Актив."}
        </Text>
      </Pressable>
    </View>
  );
}

export default memo(UserCard);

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
    gap: 10,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#1E3A8A",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarBlocked: {
    backgroundColor: "#9CA3AF",
  },
  avatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  name: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
  },
  email: {
    fontSize: 12,
    color: "#6B7280",
  },
  tags: {
    flexDirection: "row",
    gap: 6,
    marginTop: 2,
  },
  roleTag: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  roleText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#1E3A8A",
  },
  statusTag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusActiveBg: {
    backgroundColor: "#DCFCE7",
  },
  statusBlockedBg: {
    backgroundColor: "#FEE2E2",
  },
  statusText: {
    fontSize: 11,
    fontWeight: "600",
  },
  statusActiveText: {
    color: "#166534",
  },
  statusBlockedText: {
    color: "#991B1B",
  },
  toggleBtn: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
  },
  blockBtn: {
    backgroundColor: "#FEE2E2",
  },
  activateBtn: {
    backgroundColor: "#DCFCE7",
  },
  toggleText: {
    fontSize: 12,
    fontWeight: "700",
  },
  blockText: {
    color: "#B91C1C",
  },
  activateText: {
    color: "#166534",
  },
});