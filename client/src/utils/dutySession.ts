// Utility functions for managing duty stamp sessions
// Active session + history persisted in localStorage

export interface DutySessionActive {
  dn: string;
  start: string; // ISO timestamp
}

export interface DutySessionEntry {
  dn: string;
  start: string; // ISO start
  end: string;   // ISO end
  durationMs: number;
}

const STORAGE_ACTIVE_KEY = "dutySessionActive";
const STORAGE_HISTORY_KEY = "dutySessionHistory";

export const formatElapsed = (ms: number): string => {
  if (ms < 0 || !isFinite(ms)) return "00:00:00";
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
};

export const readActive = (): DutySessionActive | null => {
  try {
    const raw = localStorage.getItem(STORAGE_ACTIVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DutySessionActive;
    if (!parsed.dn || !parsed.start) return null;
    return parsed;
  } catch {
    return null;
  }
};

export const writeActive = (session: DutySessionActive | null) => {
  if (!session) {
    localStorage.removeItem(STORAGE_ACTIVE_KEY);
    return;
  }
  localStorage.setItem(STORAGE_ACTIVE_KEY, JSON.stringify(session));
};

export const readHistory = (): DutySessionEntry[] => {
  try {
    const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as DutySessionEntry[];
    if (!Array.isArray(arr)) return [];
    return arr.filter((e) => e.dn && e.start && e.end && typeof e.durationMs === "number");
  } catch {
    return [];
  }
};

export const writeHistory = (entries: DutySessionEntry[]) => {
  localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(entries));
};

export const startSession = (dn: string): DutySessionActive => {
  const s: DutySessionActive = { dn, start: new Date().toISOString() };
  writeActive(s);
  return s;
};

export const endSession = (active: DutySessionActive | null): DutySessionEntry | null => {
  if (!active) return null;
  const endIso = new Date().toISOString();
  const durationMs = Date.parse(endIso) - Date.parse(active.start);
  const entry: DutySessionEntry = { dn: active.dn, start: active.start, end: endIso, durationMs };
  const history = readHistory();
  const next = [entry, ...history].slice(0, 200); // keep up to 200
  writeHistory(next);
  writeActive(null);
  return entry;
};

export const computeTodayTotal = (history: DutySessionEntry[], active: DutySessionActive | null): number => {
  const todayStr = new Date().toDateString();
  const base = history.filter(h => new Date(h.start).toDateString() === todayStr).reduce((sum, h) => sum + h.durationMs, 0);
  return base + (active ? Date.now() - Date.parse(active.start) : 0);
};