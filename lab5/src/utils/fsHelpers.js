import { Directory, File, Paths } from "expo-file-system";

export const ROOT_DIR = Paths.document;

export function safeDecode(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

export function parseSegments(raw) {
  if (!raw || typeof raw !== "string") return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((s) => typeof s === "string" && s.length > 0)
      : [];
  } catch {
    return [];
  }
}

export function getDirectoryBySegments(segments = []) {
  return segments.length > 0 ? new Directory(ROOT_DIR, ...segments) : ROOT_DIR;
}

export function getFileBySegments(segments = []) {
  return new File(ROOT_DIR, ...segments);
}

export function getStorageStats() {
  const total = Number(Paths.totalDiskSpace) || 0;
  const free = Number(Paths.availableDiskSpace) || 0;
  const used = Math.max(0, total - free);
  const usedPercent = total > 0 ? Math.min(100, (used / total) * 100) : 0;

  return { total, free, used, usedPercent };
}

export function formatBytes(bytes) {
  const value = Number(bytes);
  if (!Number.isFinite(value) || value <= 0) return "0 Б";

  const units = ["Б", "КБ", "МБ", "ГБ", "ТБ"];
  const power = Math.min(
    Math.floor(Math.log(value) / Math.log(1024)),
    units.length - 1
  );
  const formatted = value / Math.pow(1024, power);
  const digits = power === 0 ? 0 : formatted >= 100 ? 0 : formatted >= 10 ? 1 : 2;

  return `${formatted.toFixed(digits)} ${units[power]}`;
}

export function formatTimestamp(ts) {
  if (!ts) return "Невідомо";
  const ms = ts < 1e12 ? ts * 1000 : ts;
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) return "Невідомо";

  const p = (n) => String(n).padStart(2, "0");
  return `${p(date.getDate())}.${p(date.getMonth() + 1)}.${date.getFullYear()} ${p(
    date.getHours()
  )}:${p(date.getMinutes())}:${p(date.getSeconds())}`;
}

export function getExtension(filename) {
  const clean = safeDecode(filename || "");
  const dotIndex = clean.lastIndexOf(".");
  if (dotIndex <= 0 || dotIndex === clean.length - 1) return "";
  return clean.slice(dotIndex).toLowerCase();
}

export function getFileTypeLabel(filename, isDirectory) {
  if (isDirectory) return "Папка (директорія)";

  const ext = getExtension(filename);
  const map = {
    ".txt": "Текстовий документ (.txt)",
    ".md": "Markdown документ (.md)",
    ".json": "JSON файл (.json)",
    ".csv": "Таблиця CSV (.csv)",
    ".xml": "XML документ (.xml)",
    ".pdf": "PDF документ (.pdf)",
    ".jpg": "Зображення JPEG (.jpg)",
    ".jpeg": "Зображення JPEG (.jpeg)",
    ".png": "Зображення PNG (.png)",
    ".webp": "Зображення WebP (.webp)",
    ".mp3": "Аудіофайл (.mp3)",
    ".mp4": "Відеофайл (.mp4)",
    ".zip": "Архів ZIP (.zip)",
  };

  if (map[ext]) return map[ext];
  return ext ? `Файл (${ext})` : "Файл без розширення";
}

export function isTextFile(filename) {
  return getExtension(filename) === ".txt";
}

export function sanitizeName(raw) {
  return raw.trim().replace(/[\\/]/g, "");
}

export function getBreadcrumbs(segments = []) {
  const crumbs = [{ label: "Документи", segments: [] }];
  segments.forEach((seg, idx) => {
    crumbs.push({
      label: seg,
      segments: segments.slice(0, idx + 1),
    });
  });
  return crumbs;
}

export function listDirectoryEntries(segments = []) {
  const dir = getDirectoryBySegments(segments);
  if (!dir.exists) return [];

  const items = dir.list();
  const mapped = items.map((entry) => {
    const isDirectory = entry instanceof Directory;
    const name = safeDecode(entry.name);
    let size = 0;
    let modificationTime = null;

    try {
      const info = entry.info();
      size = info.size ?? entry.size ?? 0;
      modificationTime = info.modificationTime ?? null;
    } catch {
      size = 0;
    }

    return {
      uri: entry.uri,
      name,
      segments: [...segments, name],
      isDirectory,
      size,
      modificationTime,
    };
  });

  return mapped.sort((a, b) => {
    if (a.isDirectory !== b.isDirectory) {
      return a.isDirectory ? -1 : 1;
    }
    return a.name.localeCompare(b.name, "uk");
  });
}

export function getDirectorySummary(dir, depth = 0) {
  if (depth > 8) return { size: 0, count: 0 };
  let size = 0;
  let count = 0;

  try {
    const children = dir.list();
    count = children.length;
    for (const child of children) {
      if (child instanceof Directory) {
        const sub = getDirectorySummary(child, depth + 1);
        size += sub.size;
      } else {
        const info = child.info();
        size += info.size ?? child.size ?? 0;
      }
    }
  } catch {
    return { size: 0, count: 0 };
  }

  return { size, count };
}

export function getDetailedInfo(segments = [], isDirectory = false) {
  const target = isDirectory
    ? getDirectoryBySegments(segments)
    : getFileBySegments(segments);
  const info = target.info();
  const name = safeDecode(target.name);

  let size = info.size ?? target.size ?? 0;
  let childrenCount = null;

  if (isDirectory) {
    const summary = getDirectorySummary(target);
    size = summary.size;
    childrenCount = summary.count;
  }

  return {
    exists: info.exists,
    uri: target.uri,
    name,
    isDirectory,
    type: getFileTypeLabel(name, isDirectory),
    extension: isDirectory ? "—" : getExtension(name) || "немає",
    size,
    formattedSize: formatBytes(size),
    modificationTime: formatTimestamp(info.modificationTime),
    childrenCount,
  };
}