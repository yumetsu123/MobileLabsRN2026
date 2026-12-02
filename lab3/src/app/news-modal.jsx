import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAdminData } from "../context/AdminDataContext";
import { NEWS_CATEGORIES, NEWS_STATUSES } from "../data/seed";

export default function NewsModalScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { getNewsById, createNews, updateNews } = useAdminData();

  const existing = id ? getNewsById(id) : null;
  const isEdit = Boolean(existing);

  const [title, setTitle] = useState(existing?.title ?? "");
  const [category, setCategory] = useState(
    existing?.category ?? NEWS_CATEGORIES[0]
  );
  const [status, setStatus] = useState(existing?.status ?? NEWS_STATUSES[0]);
  const [image, setImage] = useState(existing?.image ?? "");
  const [content, setContent] = useState(existing?.content ?? "");
  const [error, setError] = useState("");

  const handleSave = () => {
    if (!title.trim() || !content.trim()) {
      setError("Заповніть заголовок та текст новини");
      return;
    }

    const payload = { title, category, status, image, content };
    if (isEdit) {
      updateNews(existing.id, payload);
    } else {
      createNews(payload);
    }
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {isEdit ? `Редагування новини #${existing.id}` : "Нова новина"}
        </Text>
        <Pressable style={styles.closeBtn} onPress={() => router.back()}>
          <Ionicons name="close" size={24} color="#374151" />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.form}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.label}>Заголовок *</Text>
          <TextInput
            style={styles.input}
            placeholder="Введіть заголовок новини"
            placeholderTextColor="#9CA3AF"
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Категорія</Text>
          <View style={styles.chips}>
            {NEWS_CATEGORIES.map((cat) => {
              const selected = category === cat;
              return (
                <Pressable
                  key={cat}
                  style={[styles.chip, selected && styles.chipActive]}
                  onPress={() => setCategory(cat)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      selected && styles.chipTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.label}>Статус</Text>
          <View style={styles.chips}>
            {NEWS_STATUSES.map((st) => {
              const selected = status === st;
              return (
                <Pressable
                  key={st}
                  style={[styles.chip, selected && styles.chipActive]}
                  onPress={() => setStatus(st)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      selected && styles.chipTextActive,
                    ]}
                  >
                    {st}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.label}>Посилання на зображення (URL)</Text>
          <TextInput
            style={styles.input}
            placeholder="https://picsum.photos/seed/custom/600/360"
            placeholderTextColor="#9CA3AF"
            autoCapitalize="none"
            keyboardType="url"
            value={image}
            onChangeText={setImage}
          />

          <Text style={styles.label}>Текст новини *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Введіть повний текст новини..."
            placeholderTextColor="#9CA3AF"
            multiline
            textAlignVertical="top"
            value={content}
            onChangeText={setContent}
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.footer}>
            <Pressable
              style={styles.cancelBtn}
              onPress={() => router.back()}
            >
              <Text style={styles.cancelText}>Скасувати</Text>
            </Pressable>
            <Pressable style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveText}>
                {isEdit ? "Зберегти зміни" : "Створити"}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  closeBtn: {
    padding: 4,
  },
  form: {
    padding: 16,
    paddingBottom: 32,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#374151",
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 14,
    height: 46,
    fontSize: 15,
    color: "#111827",
  },
  textArea: {
    height: 130,
    paddingTop: 12,
    paddingBottom: 12,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  chipActive: {
    backgroundColor: "#1E3A8A",
    borderColor: "#1E3A8A",
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  chipTextActive: {
    color: "#fff",
  },
  error: {
    color: "#DC2626",
    marginTop: 12,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    gap: 12,
    marginTop: 24,
  },
  cancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: 10,
    backgroundColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    color: "#374151",
    fontWeight: "700",
    fontSize: 15,
  },
  saveBtn: {
    flex: 1,
    height: 46,
    borderRadius: 10,
    backgroundColor: "#1E3A8A",
    alignItems: "center",
    justifyContent: "center",
  },
  saveText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
});