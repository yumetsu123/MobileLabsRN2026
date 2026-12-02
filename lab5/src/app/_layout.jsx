import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Stack
        screenOptions={{
          headerTintColor: "#1E3A8A",
          headerStyle: { backgroundColor: "#fff" },
          headerTitleStyle: { fontWeight: "700", color: "#111827" },
        }}
      >
        <Stack.Screen
          name="index"
          options={{ title: "Файловий менеджер" }}
        />
        <Stack.Screen
          name="file-editor"
          options={{ title: "Перегляд файлу" }}
        />
        <Stack.Screen
          name="create-modal"
          options={{
            presentation: "modal",
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="file-info"
          options={{
            presentation: "formSheet",
            sheetAllowedDetents: [0.55, 0.8],
            sheetGrabberVisible: true,
            headerShown: false,
          }}
        />
      </Stack>
    </SafeAreaProvider>
  );
}