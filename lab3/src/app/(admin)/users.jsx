import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useMemo } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  VirtualizedList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import UserCard, { ITEM_LENGTH } from "../../components/UserCard";
import { useAdminData } from "../../context/AdminDataContext";

const getItem = (data, index) => data[index];
const getItemCount = (data) => data.length;
const keyExtractor = (item) => item.id;
const getItemLayout = (_, index) => ({
  length: ITEM_LENGTH,
  offset: ITEM_LENGTH * index,
  index,
});

export default function UsersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { users, usersFilter, toggleUserStatus } = useAdminData();

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchRole =
        usersFilter.role === "Всі" || u.role === usersFilter.role;
      const matchStatus =
        usersFilter.status === "Всі" || u.status === usersFilter.status;
      return matchRole && matchStatus;
    });
  }, [users, usersFilter]);

  const activeFiltersCount =
    (usersFilter.role !== "Всі" ? 1 : 0) +
    (usersFilter.status !== "Всі" ? 1 : 0);

  const renderItem = useCallback(
    ({ item }) => (
      <UserCard item={item} onToggleStatus={toggleUserStatus} />
    ),
    [toggleUserStatus]
  );

  return (
    <View style={styles.container}>
      <View style={styles.toolbar}>
        <Text style={styles.counter}>
          Показано {filteredUsers.length} з {users.length}
        </Text>

        <Pressable
          style={[
            styles.filterBtn,
            activeFiltersCount > 0 && styles.filterBtnActive,
          ]}
          onPress={() => router.push("/users-filter")}
        >
          <Ionicons
            name="options-outline"
            size={16}
            color={activeFiltersCount > 0 ? "#fff" : "#1E3A8A"}
          />
          <Text
            style={[
              styles.filterText,
              activeFiltersCount > 0 && styles.filterTextActive,
            ]}
          >
            Фільтр{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ""}
          </Text>
        </Pressable>
      </View>

      <VirtualizedList
        data={filteredUsers}
        getItem={getItem}
        getItemCount={getItemCount}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={7}
        removeClippedSubviews
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 16,
        }}
        ListEmptyComponent={
          <Text style={styles.empty}>
            За заданими фільтрами користувачів не знайдено
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  counter: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "600",
  },
  filterBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 8,
    backgroundColor: "#E0E7FF",
  },
  filterBtnActive: {
    backgroundColor: "#1E3A8A",
  },
  filterText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1E3A8A",
  },
  filterTextActive: {
    color: "#fff",
  },
  empty: {
    textAlign: "center",
    color: "#6B7280",
    marginTop: 40,
  },
});