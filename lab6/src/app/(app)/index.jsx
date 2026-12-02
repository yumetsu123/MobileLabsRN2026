import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../context/AuthContext";
import { getUserProfile, saveUserProfile } from "../../services/userService";
import { getFirebaseErrorMessage } from "../../utils/firebaseErrors";

export default function ProfileScreen() {
  const { user, logout, deleteAccount } = useAuth();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [city, setCity] = useState("");

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [reauthPassword, setReauthPassword] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      if (!user?.uid) return;
      setLoadingProfile(true);
      try {
        const data = await getUserProfile(user.uid);
        if (active && data) {
          setName(data.name ?? "");
          setAge(data.age != null ? String(data.age) : "");
          setCity(data.city ?? "");
        }
      } catch (err) {
        if (active) {
          setErrorMessage(getFirebaseErrorMessage(err));
        }
      } finally {
        if (active) setLoadingProfile(false);
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, [user?.uid]);

  const handleSaveProfile = async () => {
    const parsedAge = Number(age);
    if (!name.trim() || !city.trim() || !age.trim()) {
      setErrorMessage("Заповніть усі поля профілю (ім'я, вік, місто).");
      setStatusMessage("");
      return;
    }
    if (!Number.isInteger(parsedAge) || parsedAge < 1 || parsedAge > 120) {
      setErrorMessage("Вкажіть коректний вік (ціле число від 1 до 120).");
      setStatusMessage("");
      return;
    }

    setErrorMessage("");
    setStatusMessage("");
    setSaving(true);
    try {
      await saveUserProfile(user.uid, {
        name,
        age: parsedAge,
        city,
        email: user.email,
      });
      setStatusMessage("Дані профілю успішно збережено у Cloud Firestore.");
    } catch (err) {
      setErrorMessage(getFirebaseErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      Alert.alert("Помилка виходу", getFirebaseErrorMessage(err));
    }
  };

  const confirmDeleteStart = () => {
    Alert.alert(
      "Видалити акаунт?",
      "Усі дані вашого профілю у Cloud Firestore та обліковий запис буде видалено безповоротно.",
      [
        { text: "Скасувати", style: "cancel" },
        {
          text: "Видалити",
          style: "destructive",
          onPress: () => {
            setReauthPassword("");
            setDeleteError("");
            setDeleteModalVisible(true);
          },
        },
      ]
    );
  };

  const handleConfirmDelete = async () => {
    if (!reauthPassword) {
      setDeleteError("Введіть поточний пароль для підтвердження.");
      return;
    }

    setDeleteError("");
    setDeleting(true);
    try {
      await deleteAccount(reauthPassword);
      setDeleteModalVisible(false);
    } catch (err) {
      setDeleteError(getFirebaseErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.accountCard}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={28} color="#fff" />
          </View>
          <View style={styles.accountInfo}>
            <Text style={styles.email} numberOfLines={1}>
              {user?.email}
            </Text>
            <Text style={styles.uid} numberOfLines={1}>
              UID: {user?.uid}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Персональні дані (users/{user?.uid?.slice(0, 6)}...)</Text>

          {loadingProfile ? (
            <ActivityIndicator
              size="large"
              color="#1E3A8A"
              style={{ marginVertical: 24 }}
            />
          ) : (
            <>
              <Text style={styles.label}>Ім&apos;я</Text>
              <TextInput
                style={styles.input}
                placeholder="Введіть ваше ім'я"
                placeholderTextColor="#9CA3AF"
                value={name}
                onChangeText={setName}
              />

              <Text style={styles.label}>Вік</Text>
              <TextInput
                style={styles.input}
                placeholder="Наприклад: 20"
                placeholderTextColor="#9CA3AF"
                keyboardType="number-pad"
                value={age}
                onChangeText={setAge}
              />

              <Text style={styles.label}>Місто</Text>
              <TextInput
                style={styles.input}
                placeholder="Наприклад: Житомир"
                placeholderTextColor="#9CA3AF"
                value={city}
                onChangeText={setCity}
              />

              {errorMessage ? (
                <Text style={styles.errorText}>{errorMessage}</Text>
              ) : null}
              {statusMessage ? (
                <Text style={styles.successText}>{statusMessage}</Text>
              ) : null}

              <Pressable
                style={[styles.primaryBtn, saving && styles.disabled]}
                disabled={saving}
                onPress={handleSaveProfile}
              >
                {saving ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name="save-outline" size={18} color="#fff" />
                    <Text style={styles.primaryBtnText}>Зберегти профіль</Text>
                  </>
                )}
              </Pressable>
            </>
          )}
        </View>

        <View style={styles.actionsCard}>
          <Pressable style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={18} color="#1E3A8A" />
            <Text style={styles.logoutBtnText}>Вийти із системи</Text>
          </Pressable>

          <Pressable style={styles.deleteBtn} onPress={confirmDeleteStart}>
            <Ionicons name="trash-outline" size={18} color="#fff" />
            <Text style={styles.deleteBtnText}>Видалити акаунт</Text>
          </Pressable>
        </View>
      </ScrollView>

      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => !deleting && setDeleteModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Підтвердження пароля</Text>
            <Text style={styles.modalDesc}>
              Для видалення акаунта пройдіть повторну автентифікацію — введіть
              ваш поточний пароль.
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Поточний пароль"
              placeholderTextColor="#9CA3AF"
              secureTextEntry
              autoFocus
              value={reauthPassword}
              onChangeText={setReauthPassword}
            />

            {deleteError ? (
              <Text style={styles.errorText}>{deleteError}</Text>
            ) : null}

            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelBtn}
                disabled={deleting}
                onPress={() => setDeleteModalVisible(false)}
              >
                <Text style={styles.cancelText}>Скасувати</Text>
              </Pressable>

              <Pressable
                style={[styles.confirmDeleteBtn, deleting && styles.disabled]}
                disabled={deleting}
                onPress={handleConfirmDelete}
              >
                {deleting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.deleteBtnText}>Підтвердити</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },
  content: { padding: 16, gap: 14 },
  accountCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#1E3A8A",
    alignItems: "center",
    justifyContent: "center",
  },
  accountInfo: { flex: 1 },
  email: { fontSize: 15, fontWeight: "700", color: "#111827" },
  uid: { fontSize: 11, color: "#6B7280", marginTop: 2 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginTop: 8,
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#F9FAFB",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 14,
    height: 46,
    fontSize: 15,
    color: "#111827",
  },
  errorText: {
    color: "#DC2626",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 10,
  },
  successText: {
    color: "#15803D",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 10,
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 46,
    borderRadius: 10,
    backgroundColor: "#1E3A8A",
    marginTop: 16,
  },
  primaryBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  actionsCard: { gap: 10 },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 46,
    borderRadius: 10,
    backgroundColor: "#E0E7FF",
  },
  logoutBtnText: { color: "#1E3A8A", fontWeight: "700", fontSize: 15 },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 46,
    borderRadius: 10,
    backgroundColor: "#DC2626",
  },
  deleteBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  disabled: { opacity: 0.7 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 6,
  },
  modalDesc: {
    fontSize: 13,
    lineHeight: 19,
    color: "#4B5563",
    marginBottom: 14,
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  cancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    backgroundColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: { color: "#374151", fontWeight: "700", fontSize: 14 },
  confirmDeleteBtn: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    backgroundColor: "#DC2626",
    alignItems: "center",
    justifyContent: "center",
  },
});