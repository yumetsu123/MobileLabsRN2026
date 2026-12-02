import { Ionicons } from "@expo/vector-icons";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../context/AuthContext";

const ACTIVE = "#1E3A8A";

export default function AdminDrawerContent({ state, descriptors, navigation }) {
  const { admin, logout } = useAuth();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <View style={styles.profile}>
        <Image source={{ uri: admin.avatar }} style={styles.avatar} />
        <View style={styles.profileInfo}>
          <Text style={styles.name} numberOfLines={1}>
            {admin.name}
          </Text>
          <Text style={styles.email} numberOfLines={1}>
            {admin.email}
          </Text>
          <Text style={styles.role}>{admin.role}</Text>
        </View>
      </View>

      <ScrollView style={styles.menu} showsVerticalScrollIndicator={false}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const focused = state.index === index;
          const color = focused ? ACTIVE : "#444";
          const label = options.drawerLabel ?? options.title ?? route.name;

          return (
            <Pressable
              key={route.key}
              style={[styles.item, focused && styles.itemActive]}
              onPress={() => navigation.navigate(route.name)}
            >
              {options.drawerIcon
                ? options.drawerIcon({ color, size: 22, focused })
                : null}
              <Text style={[styles.itemText, { color }]}>{label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Pressable
        style={[styles.logout, { marginBottom: insets.bottom + 14 }]}
        onPress={logout}
      >
        <Ionicons name="log-out-outline" size={20} color="#fff" />
        <Text style={styles.logoutText}>Вийти</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  profile: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginHorizontal: 12,
    marginBottom: 12,
    backgroundColor: "#F3F4F6",
    borderRadius: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#E5E7EB",
  },
  profileInfo: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
  },
  email: {
    fontSize: 12,
    color: "#4B5563",
    marginTop: 2,
  },
  role: {
    fontSize: 11,
    fontWeight: "600",
    color: ACTIVE,
    marginTop: 2,
  },
  menu: {
    flex: 1,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginHorizontal: 12,
    marginBottom: 4,
    paddingHorizontal: 12,
    height: 48,
    borderRadius: 10,
  },
  itemActive: {
    backgroundColor: "#E0E7FF",
  },
  itemText: {
    fontSize: 15,
    fontWeight: "600",
  },
  logout: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#DC2626",
    marginHorizontal: 16,
    height: 44,
    borderRadius: 10,
  },
  logoutText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
});