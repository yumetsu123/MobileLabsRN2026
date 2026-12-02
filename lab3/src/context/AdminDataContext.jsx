import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  formatDate,
  formatDateTime,
  generateInitialLogs,
  generateInitialNews,
  generateInitialUsers,
  LOG_EVENTS,
} from "../data/seed";

const AdminDataContext = createContext(null);

const DEFAULT_NEWS_FILTER = {
  category: "Всі",
  status: "Всі",
};

const DEFAULT_USERS_FILTER = {
  role: "Всі",
  status: "Всі",
};

export function AdminDataProvider({ children }) {
  const [news, setNews] = useState(() => generateInitialNews(60));
  const [users, setUsers] = useState(() => generateInitialUsers(60));
  const [logs, setLogs] = useState(() => generateInitialLogs(55));

  const [newsFilter, setNewsFilter] = useState(DEFAULT_NEWS_FILTER);
  const [usersFilter, setUsersFilter] = useState(DEFAULT_USERS_FILTER);

  const nextNewsIdRef = useRef(61);
  const nextLogIdRef = useRef(56);

  const snapshotRef = useRef({ news, users, logs });
  snapshotRef.current = { news, users, logs };

  const addLog = useCallback((event, details, actor = "admin@newsportal.ua") => {
    const entry = {
      id: `log-${nextLogIdRef.current++}`,
      event,
      details,
      actor,
      timestamp: formatDateTime(new Date()),
    };
    setLogs((prev) => [entry, ...prev]);
  }, []);

  const getNewsById = useCallback(
    (id) => news.find((item) => item.id === String(id)) ?? null,
    [news]
  );

  const createNews = useCallback(
    ({ title, category, status, image, content }) => {
      const id = String(nextNewsIdRef.current++);
      const newItem = {
        id,
        title: title.trim(),
        category: category.trim() || "Освіта",
        status,
        image:
          image.trim() ||
          `https://picsum.photos/seed/portal-news-${id}/600/360`,
        content: content.trim(),
        createdAt: formatDate(new Date()),
      };
      setNews((prev) => [newItem, ...prev]);
      addLog(
        LOG_EVENTS.NEWS_CREATE,
        `Створено новину #${id} «${newItem.title}»`
      );
      return newItem;
    },
    [addLog]
  );

  const updateNews = useCallback(
    (id, { title, category, status, image, content }) => {
      const cleanTitle = title.trim();
      setNews((prev) =>
        prev.map((item) =>
          item.id === String(id)
            ? {
                ...item,
                title: cleanTitle,
                category: category.trim() || item.category,
                status,
                image: image.trim() || item.image,
                content: content.trim(),
              }
            : item
        )
      );
      addLog(
        LOG_EVENTS.NEWS_EDIT,
        `Відредаговано новину #${id} «${cleanTitle}» (${status})`
      );
    },
    [addLog]
  );

  const deleteNews = useCallback(
    (id) => {
      const target = snapshotRef.current.news.find(
        (item) => item.id === String(id)
      );
      setNews((prev) => prev.filter((item) => item.id !== String(id)));
      addLog(
        LOG_EVENTS.NEWS_DELETE,
        target
          ? `Видалено новину #${id} «${target.title}»`
          : `Видалено новину #${id}`
      );
    },
    [addLog]
  );

  const toggleUserStatus = useCallback(
    (id) => {
      const target = snapshotRef.current.users.find(
        (u) => u.id === String(id)
      );
      if (!target) return;

      const nextStatus =
        target.status === "Активний" ? "Заблокований" : "Активний";

      setUsers((prev) =>
        prev.map((u) =>
          u.id === String(id) ? { ...u, status: nextStatus } : u
        )
      );
      addLog(
        LOG_EVENTS.USER_STATUS,
        `${target.name} (${target.email}): ${target.status} → ${nextStatus}`
      );
    },
    [addLog]
  );

  const resetNewsFilter = useCallback(
    () => setNewsFilter(DEFAULT_NEWS_FILTER),
    []
  );

  const resetUsersFilter = useCallback(
    () => setUsersFilter(DEFAULT_USERS_FILTER),
    []
  );

  const getStats = useCallback(() => {
    const { news: n, users: u, logs: l } = snapshotRef.current;
    return {
      totalNews: n.length,
      publishedNews: n.filter((i) => i.status === "Опубліковано").length,
      draftNews: n.filter((i) => i.status === "Чернетка").length,
      pendingNews: n.filter((i) => i.status === "На перевірці").length,
      totalUsers: u.length,
      activeUsers: u.filter((i) => i.status === "Активний").length,
      blockedUsers: u.filter((i) => i.status === "Заблокований").length,
      totalLogs: l.length,
    };
  }, []);

  const value = useMemo(
    () => ({
      news,
      users,
      logs,
      newsFilter,
      usersFilter,
      setNewsFilter,
      resetNewsFilter,
      setUsersFilter,
      resetUsersFilter,
      getNewsById,
      createNews,
      updateNews,
      deleteNews,
      toggleUserStatus,
      addLog,
      getStats,
    }),
    [
      news,
      users,
      logs,
      newsFilter,
      usersFilter,
      resetNewsFilter,
      resetUsersFilter,
      getNewsById,
      createNews,
      updateNews,
      deleteNews,
      toggleUserStatus,
      addLog,
      getStats,
    ]
  );

  return (
    <AdminDataContext.Provider value={value}>
      {children}
    </AdminDataContext.Provider>
  );
}

export function useAdminData() {
  const ctx = useContext(AdminDataContext);
  if (!ctx) {
    throw new Error(
      "useAdminData має використовуватись всередині AdminDataProvider"
    );
  }
  return ctx;
}