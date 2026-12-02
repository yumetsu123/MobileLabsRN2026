import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAdminData } from "../../../context/AdminDataContext";

export default function NewsDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { getNewsById, deleteNews } = useAdminData();

  const item = getNewsById(id);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/news");
    }
  };

  const handleDelete = () => {
    if (!item) return;
    Alert.alert(
      "Видалити новину?",
      `Ви дійсно бажаєте видалити «${item.title}»?`,
      [
        { text: "Скасувати", style: "cancel" },
        {
          text: "Видалити",
          style: "destructive",
          onPress: () => {
            deleteNews(item.id);
            goBack();
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
    >
      <Pressable style={styles.back} onPress={goBack}>
        <Text style={styles.backText}>← До списку новин</Text>
      </Pressable>

      {item ? (
        <View>
          <Image source={{ uri: item.image }} style={styles.image} />
          <View style={styles.body}>
            <View style={styles.metaRow}>
              <Text style={styles.category}>{item.category}</Text>
              <Text style={styles.status}>{item.status}</Text>
            </View>

            <Text style={styles.idText}>Новина #{item.id}</Text>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.date}>Створено: {item.createdAt}</Text>
            <Text style={styles.content}>{item.content}</Text>

            <View style={styles.actions}>
              <Pressable
                style={styles.editBtn}
                onPress={() =>
                  router.push({
                    pathname: "/news-modal",
                    params: { id: item.id },
                  })
                }
              >
                <Ionicons name="create-outline" size={18} color="#fff" />
                <Text style={styles.btnText}>Редагувати</Text>
              </Pressable>

              <Pressable style={styles.deleteBtn} onPress={handleDelete}>
                <Ionicons name="trash-outline" size={18} color="#fff" />
                <Text style={styles.btnText}>Видалити</Text>
              </Pressable>
            </View>
          </View>
        </View>
      ) : (
        <Text style={styles.notFound}>Новину з id «{id}» не знайдено</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  back: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backText: {
    color: "#1E3A8A",
    fontSize: 15,
    fontWeight: "600",
  },
  image: {
    width: "100%",
    height: 220,
    backgroundColor: "#E5E7EB",
  },
  body: {
    padding: 16,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  category: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1E3A8A",
    textTransform: "uppercase",
  },
  status: {
    fontSize: 12,
    fontWeight: "700",
    color: "#374151",
    backgroundColor: "#E5E7EB",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  idText: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  date: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 6,
    marginBottom: 14,
  },
  content: {
    fontSize: 15,
    lineHeight: 22,
    color: "#374151",
    marginBottom: 24,
  },
  actions: {
    flexDirection: "row",
    gap: 12,
  },
  editBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 44,
    borderRadius: 10,
    backgroundColor: "#1E3A8A",
  },
  deleteBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 44,
    borderRadius: 10,
    backgroundColor: "#DC2626",
  },
  btnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  notFound: {
    textAlign: "center",
    marginTop: 40,
    color: "#6B7280",
  },
});