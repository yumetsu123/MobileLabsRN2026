import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getFileBySegments, parseSegments } from "../utils/fsHelpers";

export default function FileEditorScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  const pathParam = typeof params.path === "string" ? params.path : "";
  const segments = useMemo(() => parseSegments(pathParam), [pathParam]);
  const fileName = typeof params.name === "string" ? params.name : "Файл";

  const [content, setContent] = useState("");
  const [savedContent, setSavedContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  const hasChanges = content !== savedContent;

  useEffect(() => {
    let active = true;

    async function readFile() {
      try {
        const file = getFileBySegments(segments);
        const text = await file.text();
        if (active) {
          setContent(text);
          setSavedContent(text);
        }
      } catch (err) {
        Alert.alert("Помилка читання файлу", String(err?.message || err));
      } finally {
        if (active) setLoading(false);
      }
    }

    if (segments.length > 0) {
      readFile();
    } else {
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [segments]);

  const handleSave = async () => {
    try {
      const file = getFileBySegments(segments);
      await file.write(content);
      setSavedContent(content);
      setIsEditing(false);
      Alert.alert("Збережено", `Зміни у файлі «${fileName}» успішно збережено.`);
    } catch (err) {
      Alert.alert("Помилка збереження", String(err?.message || err));
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Stack.Screen
        options={{
          title: fileName,
          headerRight: () => (
            <Pressable
              style={styles.headerInfoBtn}
              onPress={() =>
                router.push({
                  pathname: "/file-info",
                  params: { path: pathParam, isDirectory: "0" },
                })
              }
            >
              <Ionicons
                name="information-circle-outline"
                size={24}
                color="#1E3A8A"
              />
            </Pressable>
          ),
        }}
      />

      <View style={styles.modeBar}>
        <View style={styles.tabs}>
          <Pressable
            style={[styles.tab, !isEditing && styles.tabActive]}
            onPress={() => setIsEditing(false)}
          >
            <Ionicons
              name="eye-outline"
              size={15}
              color={!isEditing ? "#fff" : "#374151"}
            />
            <Text style={[styles.tabText, !isEditing && styles.tabTextActive]}>
              Перегляд
            </Text>
          </Pressable>

          <Pressable
            style={[styles.tab, isEditing && styles.tabActive]}
            onPress={() => setIsEditing(true)}
          >
            <Ionicons
              name="create-outline"
              size={15}
              color={isEditing ? "#fff" : "#374151"}
            />
            <Text style={[styles.tabText, isEditing && styles.tabTextActive]}>
              Редагування
            </Text>
          </Pressable>
        </View>

        {hasChanges ? <Text style={styles.unsavedBadge}>Змінено</Text> : null}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#1E3A8A" />
        </View>
      ) : isEditing ? (
        <View style={styles.editorWrap}>
          <TextInput
            style={styles.textInput}
            multiline
            textAlignVertical="top"
            value={content}
            onChangeText={setContent}
            placeholder="Вміст файлу..."
            placeholderTextColor="#9CA3AF"
          />
        </View>
      ) : (
        <ScrollView
          style={styles.viewer}
          contentContainerStyle={styles.viewerContent}
        >
          <Text style={styles.viewerText}>
            {content.length > 0 ? content : "(Файл порожній)"}
          </Text>
        </ScrollView>
      )}

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        {isEditing ? (
          <Pressable
            style={[styles.saveBtn, !hasChanges && styles.saveBtnDisabled]}
            disabled={!hasChanges}
            onPress={handleSave}
          >
            <Ionicons name="save-outline" size={18} color="#fff" />
            <Text style={styles.saveBtnText}>Зберегти зміни</Text>
          </Pressable>
        ) : (
          <Pressable style={styles.saveBtn} onPress={() => setIsEditing(true)}>
            <Ionicons name="create-outline" size={18} color="#fff" />
            <Text style={styles.saveBtnText}>Редагувати файл</Text>
          </Pressable>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  headerInfoBtn: {
    padding: 4,
  },
  modeBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  tabs: {
    flexDirection: "row",
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    padding: 3,
    gap: 4,
  },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  tabActive: {
    backgroundColor: "#1E3A8A",
  },
  tabText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  tabTextActive: {
    color: "#fff",
  },
  unsavedBadge: {
    fontSize: 12,
    fontWeight: "700",
    color: "#B45309",
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  viewer: {
    flex: 1,
  },
  viewerContent: {
    padding: 16,
  },
  viewerText: {
    fontSize: 15,
    lineHeight: 23,
    color: "#1F2937",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  editorWrap: {
    flex: 1,
    padding: 16,
  },
  textInput: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    padding: 14,
    fontSize: 15,
    lineHeight: 22,
    color: "#111827",
  },
  bottomBar: {
    paddingHorizontal: 16,
    paddingTop: 10,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 46,
    borderRadius: 10,
    backgroundColor: "#1E3A8A",
  },
  saveBtnDisabled: {
    backgroundColor: "#9CA3AF",
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
});