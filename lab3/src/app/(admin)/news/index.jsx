import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useMemo } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
  VirtualizedList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import NewsAdminCard, { ITEM_LENGTH } from "../../../components/NewsAdminCard";
import { useAdminData } from "../../../context/AdminDataContext";

const getItem = (data, index) => data[index];
const getItemCount = (data) => data.length;
const keyExtractor = (item) => item.id;
const getItemLayout = (_, index) => ({
  length: ITEM_LENGTH,
  offset: ITEM_LENGTH * index,
  index,
});

export default function NewsListScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { news, newsFilter, deleteNews } = useAdminData();

  const filteredNews = useMemo(() => {
    return news.filter((item) => {
      const matchCategory =
        newsFilter.category === "Всі" || item.category === newsFilter.category;
      const matchStatus =
        newsFilter.status === "Всі" || item.status === newsFilter.status;
      return matchCategory && matchStatus;
    });
  }, [news, newsFilter]);

  const activeFiltersCount =
    (newsFilter.category !== "Всі" ? 1 : 0) +
    (newsFilter.status !== "Всі" ? 1 : 0);

  const handleOpen = useCallback(
    (id) => router.push(`/news/${id}`),
    [router]
  );

  const handleEdit = useCallback(
    (id) => router.push({ pathname: "/news-modal", params: { id } }),
    [router]
  );

  const handleDelete = useCallback(
    (item) => {
      Alert.alert(
        "Видалити новину?",
        `Ви впевнені, що хочете видалити «${item.title}»?`,
        [
          { text: "Скасувати", style: "cancel" },
          {
            text: "Видалити",
            style: "destructive",
            onPress: () => deleteNews(item.id),
          },
        ]
      );
    },
    [deleteNews]
  );

  const renderItem = useCallback(
    ({ item }) => (
      <NewsAdminCard
        item={item}
        onPress={handleOpen}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    ),
    [handleOpen, handleEdit, handleDelete]
  );

  return (
    <View style={styles.container}>
      <View style={styles.toolbar}>
        <Text style={styles.counter}>
          Показано {filteredNews.length} з {news.length}
        </Text>

        <View style={styles.toolbarBtns}>
          <Pressable
            style={[
              styles.filterBtn,
              activeFiltersCount > 0 && styles.filterBtnActive,
            ]}
            onPress={() => router.push("/news-filter")}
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

          <Pressable
            style={styles.addBtn}
            onPress={() => router.push("/news-modal")}
          >
            <Ionicons name="add" size={18} color="#fff" />
            <Text style={styles.addText}>Додати</Text>
          </Pressable>
        </View>
      </View>

      <VirtualizedList
        data={filteredNews}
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
          <Text style={styles.empty}>За заданими фільтрами новин не знайдено</Text>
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
  toolbarBtns: {
    flexDirection: "row",
    gap: 8,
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
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 8,
    backgroundColor: "#1E3A8A",
  },
  addText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#fff",
  },
  empty: {
    textAlign: "center",
    color: "#6B7280",
    marginTop: 40,
  },
});