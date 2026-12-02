import { Ionicons } from "@expo/vector-icons";
import { Redirect } from "expo-router";
import { Drawer } from "expo-router/drawer";
import AdminDrawerContent from "../../components/AdminDrawerContent";
import { useAuth } from "../../context/AuthContext";

const ACTIVE = "#1E3A8A";

export default function AdminLayout() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Redirect href="/login" />;
  }

  return (
    <Drawer
      drawerContent={(props) => <AdminDrawerContent {...props} />}
      screenOptions={{
        drawerActiveTintColor: ACTIVE,
        headerTintColor: ACTIVE,
      }}
    >
      <Drawer.Screen
        name="index"
        options={{
          title: "Дашборд",
          drawerLabel: "Дашборд",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="stats-chart-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="news"
        options={{
          title: "Новини",
          drawerLabel: "Новини",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="newspaper-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="users"
        options={{
          title: "Користувачі",
          drawerLabel: "Користувачі",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="people-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="logs"
        options={{
          title: "Системні логи",
          drawerLabel: "Системні логи",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="list-outline" size={size} color={color} />
          ),
        }}
      />
    </Drawer>
  );
}