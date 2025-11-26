import { create } from "zustand";
import { startDutyEntry, endDutyEntry, listDutyEntries, type DutyEntry } from "../api/duty";

interface DutyState {
  activeEntry: DutyEntry | null;
  loading: boolean;
  error?: string | null;
  hydrate: () => Promise<void>;
  clockIn: (dn: string) => Promise<void>;
  clockOut: () => Promise<void>;
}

// Persist active id to localStorage to survive reloads
const ACTIVE_KEY = "duty.active.id";

export const useDutyStore = create<DutyState>((set, get) => ({
  activeEntry: null,
  loading: false,
  error: null,
  hydrate: async () => {
    if (get().loading) return;
    set({ loading: true, error: null });
    try {
      const entries = await listDutyEntries();
      const active = entries.find(e => !e.end) || null;
      if (active) {
        localStorage.setItem(ACTIVE_KEY, String(active.id));
      } else {
        localStorage.removeItem(ACTIVE_KEY);
      }
      set({ activeEntry: active });
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ loading: false });
    }
  },
  clockIn: async (dn: string) => {
    if (!dn.trim()) return;
    set({ loading: true, error: null });
    try {
      const entry = await startDutyEntry(dn.trim());
      localStorage.setItem(ACTIVE_KEY, String(entry.id));
      set({ activeEntry: entry });
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ loading: false });
    }
  },
  clockOut: async () => {
    const active = get().activeEntry;
    if (!active) return;
    set({ loading: true, error: null });
    try {
  await endDutyEntry(active.id);
  localStorage.removeItem(ACTIVE_KEY);
  set({ activeEntry: null });
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ loading: false });
    }
  }
}));
