import { Ionicons } from "@expo/vector-icons";
import { Directory, File } from "expo-file-system";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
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
import {
  getDirectoryBySegments,
  parseSegments,
  sanitizeName,
} from "../utils/fsHelpers";

export default function CreateModalScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const pathParam = typeof params.path === "string" ? params.path : "";
  const segments = useMemo(() => parseSegments(pathParam), [pathParam]);
  const initialMode = params.mode === "folder" ? "folder" : "file";

  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  const handleCreate = async () => {
    const clean = sanitizeName(name);
    if (!clean || clean === "." || clean === "..") {
      setError("Введіть коректну назву");
      return;
    }

    try {
      const parentDir = getDirectoryBySegments(segments);

      if (mode === "folder") {
        const newDir = new Directory(parentDir, clean);
        if (newDir.exists) {
          setError("Папка з такою назвою вже існує");
          return;
        }
        newDir.create();
      } else {
        const fileName = clean.toLowerCase().endsWith(".txt")
          ? clean
          : `${clean}.txt`;
        const newFile = new File(parentDir, fileName);
        if (newFile.exists) {
          setError("Файл із такою назвою вже існує");
          return;
        }
        newFile.create();
        await newFile.write(content);
      }

      router.back();
    } catch (err) {
      setError(String(err?.message || "Не вдалося створити об'єкт"));
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {mode === "folder" ? "Нова папка" : "Новий текстовий файл"}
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
          <View style={styles.switcher}>
            <Pressable
              style={[styles.switchBtn, mode === "folder" && styles.switchActive]}
              onPress={() => {
                setMode("folder");
                setError("");
              }}
            >
              <Ionicons
                name="folder-outline"
                size={16}
                color={mode === "folder" ? "#fff" : "#374151"}
              />
              <Text
                style={[
                  styles.switchText,
                  mode === "folder" && styles.switchTextActive,
                ]}
              >
                Папка
              </Text>
            </Pressable>

            <Pressable
              style={[styles.switchBtn, mode === "file" && styles.switchActive]}
              onPress={() => {
                setMode("file");
                setError("");
              }}
            >
              <Ionicons
                name="document-text-outline"
                size={16}
                color={mode === "file" ? "#fff" : "#374151"}
              />
              <Text
                style={[
                  styles.switchText,
                  mode === "file" && styles.switchTextActive,
                ]}
              >
                Файл .txt
              </Text>
            </Pressable>
          </View>

          <Text style={styles.label}>
            {mode === "folder"
              ? "Назва папки *"
              : "Ім'я файлу (.txt додається автоматично) *"}
          </Text>
          <TextInput
            style={styles.input}
            placeholder={
              mode === "folder" ? "Наприклад: Нотатки" : "Наприклад: todo.txt"
            }
            placeholderTextColor="#9CA3AF"
            autoFocus
            value={name}
            onChangeText={(t) => {
              setName(t);
              if (error) setError("");
            }}
          />

          {mode === "file" ? (
            <>
              <Text style={styles.label}>Початковий вміст</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Введіть текст файлу..."
                placeholderTextColor="#9CA3AF"
                multiline
                textAlignVertical="top"
                value={content}
                onChangeText={setContent}
              />
            </>
          ) : null}

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.footer}>
            <Pressable style={styles.cancelBtn} onPress={() => router.back()}>
              <Text style={styles.cancelText}>Скасувати</Text>
            </Pressable>
            <Pressable style={styles.saveBtn} onPress={handleCreate}>
              <Text style={styles.saveText}>Створити</Text>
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
  switcher: {
    flexDirection: "row",
    backgroundColor: "#E5E7EB",
    borderRadius: 10,
    padding: 4,
    marginBottom: 16,
    gap: 4,
  },
  switchBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 38,
    borderRadius: 8,
  },
  switchActive: {
    backgroundColor: "#1E3A8A",
  },
  switchText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  switchTextActive: {
    color: "#fff",
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#374151",
    marginBottom: 6,
    marginTop: 8,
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
    height: 160,
    paddingTop: 12,
    paddingBottom: 12,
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