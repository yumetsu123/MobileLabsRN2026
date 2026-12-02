import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  BackHandler,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import FileItemRow from "../components/FileItemRow";
import StorageCard from "../components/StorageCard";
import {
  getBreadcrumbs,
  getDirectoryBySegments,
  getFileBySegments,
  getStorageStats,
  isTextFile,
  listDirectoryEntries,
} from "../utils/fsHelpers";

export default function FileManagerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [currentSegments, setCurrentSegments] = useState([]);
  const [entries, setEntries] = useState([]);
  const [storage, setStorage] = useState(() => getStorageStats());
  const [refreshing, setRefreshing] = useState(false);

  const isAtRoot = currentSegments.length === 0;
  const breadcrumbs = useMemo(
    () => getBreadcrumbs(currentSegments),
    [currentSegments]
  );

  const loadDirectory = useCallback((segments) => {
    try {
      const items = listDirectoryEntries(segments);
      setEntries(items);
      setStorage(getStorageStats());
    } catch (err) {
      Alert.alert("Помилка читання", String(err?.message || err));
      setEntries([]);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadDirectory(currentSegments);
    }, [currentSegments, loadDirectory])
  );

  const handleGoUp = useCallback(() => {
    setCurrentSegments((prev) => prev.slice(0, -1));
  }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!isAtRoot) {
        handleGoUp();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [isAtRoot, handleGoUp]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    loadDirectory(currentSegments);
    setRefreshing(false);
  }, [currentSegments, loadDirectory]);

  const handleItemPress = useCallback(
    (item) => {
      if (item.isDirectory) {
        setCurrentSegments(item.segments);
        return;
      }

      if (isTextFile(item.name)) {
        router.push({
          pathname: "/file-editor",
          params: { path: JSON.stringify(item.segments), name: item.name },
        });
      } else {
        router.push({
          pathname: "/file-info",
          params: { path: JSON.stringify(item.segments), isDirectory: "0" },
        });
      }
    },
    [router]
  );

  const handleItemInfo = useCallback(
    (item) => {
      router.push({
        pathname: "/file-info",
        params: {
          path: JSON.stringify(item.segments),
          isDirectory: item.isDirectory ? "1" : "0",
        },
      });
    },
    [router]
  );

  const handleDelete = useCallback(
    (item) => {
      const kind = item.isDirectory ? "папку" : "файл";
      Alert.alert(
        `Видалити ${kind}?`,
        `Ви впевнені, що хочете видалити «${item.name}»${
          item.isDirectory ? " разом з усім вмістом" : ""
        }?`,
        [
          { text: "Скасувати", style: "cancel" },
          {
            text: "Видалити",
            style: "destructive",
            onPress: () => {
              try {
                const target = item.isDirectory
                  ? getDirectoryBySegments(item.segments)
                  : getFileBySegments(item.segments);
                target.delete();
                loadDirectory(currentSegments);
              } catch (err) {
                Alert.alert("Помилка видалення", String(err?.message || err));
              }
            },
          },
        ]
      );
    },
    [currentSegments, loadDirectory]
  );

  const openCreateModal = useCallback(
    (mode) => {
      router.push({
        pathname: "/create-modal",
        params: { path: JSON.stringify(currentSegments), mode },
      });
    },
    [router, currentSegments]
  );

  const renderItem = useCallback(
    ({ item }) => (
      <FileItemRow
        item={item}
        onPress={handleItemPress}
        onInfo={handleItemInfo}
        onDelete={handleDelete}
      />
    ),
    [handleItemPress, handleItemInfo, handleDelete]
  );

  return (
    <View style={styles.container}>
      <StorageCard stats={storage} onRefresh={handleRefresh} />

      <View style={styles.pathBar}>
        <Pressable
          style={[styles.upBtn, isAtRoot && styles.upBtnDisabled]}
          disabled={isAtRoot}
          onPress={handleGoUp}
        >
          <Ionicons
            name="arrow-up"
            size={16}
            color={isAtRoot ? "#9CA3AF" : "#1E3A8A"}
          />
          <Text style={[styles.upText, isAtRoot && styles.upTextDisabled]}>
            Вгору
          </Text>
        </Pressable>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.breadcrumbs}
        >
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <View key={`${crumb.label}-${idx}`} style={styles.crumbItem}>
                {idx > 0 ? (
                  <Ionicons name="chevron-forward" size={14} color="#9CA3AF" />
                ) : null}
                <Pressable
                  disabled={isLast}
                  onPress={() => setCurrentSegments(crumb.segments)}
                >
                  <Text
                    style={[styles.crumbText, isLast && styles.crumbTextActive]}
                  >
                    {crumb.label}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.toolbar}>
        <Text style={styles.countText}>Елементів: {entries.length}</Text>

        <View style={styles.toolbarActions}>
          <Pressable
            style={styles.secondaryBtn}
            onPress={() => openCreateModal("folder")}
          >
            <Ionicons name="folder-open-outline" size={16} color="#1E3A8A" />
            <Text style={styles.secondaryBtnText}>+ Папка</Text>
          </Pressable>

          <Pressable
            style={styles.primaryBtn}
            onPress={() => openCreateModal("file")}
          >
            <Ionicons name="document-text-outline" size={16} color="#fff" />
            <Text style={styles.primaryBtnText}>+ Файл .txt</Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        data={entries}
        keyExtractor={(item) => item.uri}
        renderItem={renderItem}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 20 },
        ]}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="folder-open-outline" size={44} color="#9CA3AF" />
            <Text style={styles.emptyTitle}>Директорія порожня</Text>
            <Text style={styles.emptySub}>
              Створіть нову папку або текстовий файл .txt за допомогою кнопок вище
            </Text>
          </View>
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
  pathBar: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 8,
  },
  upBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#EEF2FF",
  },
  upBtnDisabled: {
    backgroundColor: "#F3F4F6",
  },
  upText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1E3A8A",
  },
  upTextDisabled: {
    color: "#9CA3AF",
  },
  breadcrumbs: {
    alignItems: "center",
    gap: 4,
    paddingRight: 8,
  },
  crumbItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  crumbText: {
    fontSize: 13,
    color: "#4B5563",
    fontWeight: "500",
  },
  crumbTextActive: {
    color: "#1E3A8A",
    fontWeight: "700",
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  countText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6B7280",
  },
  toolbarActions: {
    flexDirection: "row",
    gap: 8,
  },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 8,
    backgroundColor: "#E0E7FF",
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1E3A8A",
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 8,
    backgroundColor: "#1E3A8A",
  },
  primaryBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#fff",
  },
  listContent: {
    paddingHorizontal: 16,
    flexGrow: 1,
  },
  emptyBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 56,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#374151",
    marginTop: 10,
  },
  emptySub: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 4,
  },
});