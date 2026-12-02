import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AdminDataProvider } from "../context/AdminDataContext";
import { AuthProvider } from "../context/AuthContext";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AdminDataProvider>
          <AuthProvider>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(admin)" />
              <Stack.Screen name="login" />
              <Stack.Screen
                name="news-modal"
                options={{
                  presentation: "modal",
                }}
              />
              <Stack.Screen
                name="news-filter"
                options={{
                  presentation: "formSheet",
                  sheetAllowedDetents: [0.55, 0.85],
                  sheetGrabberVisible: true,
                }}
              />
              <Stack.Screen
                name="users-filter"
                options={{
                  presentation: "formSheet",
                  sheetAllowedDetents: [0.55, 0.85],
                  sheetGrabberVisible: true,
                }}
              />
            </Stack>
          </AuthProvider>
        </AdminDataProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}