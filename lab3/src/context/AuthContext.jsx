import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { LOG_EVENTS } from "../data/seed";
import { useAdminData } from "./AdminDataContext";

const AuthContext = createContext(null);

const ADMIN_PROFILE = {
  name: "Олександр Коваленко",
  email: "admin@newsportal.ua",
  role: "Головний адміністратор",
  avatar: "https://picsum.photos/seed/admin-avatar-ztu/200/200",
};

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { addLog } = useAdminData();

  const login = useCallback(() => {
    setIsAuthenticated(true);
    addLog(
      LOG_EVENTS.LOGIN,
      `Адміністратор ${ADMIN_PROFILE.email} увійшов у систему`,
      ADMIN_PROFILE.email
    );
  }, [addLog]);

  const logout = useCallback(() => {
    addLog(
      LOG_EVENTS.LOGOUT,
      `Адміністратор ${ADMIN_PROFILE.email} вийшов із системи`,
      ADMIN_PROFILE.email
    );
    setIsAuthenticated(false);
  }, [addLog]);

  const value = useMemo(
    () => ({
      isAuthenticated,
      admin: ADMIN_PROFILE,
      login,
      logout,
    }),
    [isAuthenticated, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth має використовуватись всередині AuthProvider");
  }
  return ctx;
}