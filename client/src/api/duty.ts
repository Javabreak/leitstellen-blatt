import { apiClient } from "./client";
export interface DutyEntry {
  id: number;
  dn: string;
  start: string;
  end?: string | null;
  durationSeconds?: number | null;
  createdAt: string;
  updatedAt: string;
}

// Centralized path helpers – apiClient already includes baseURL ending with /api
const path = {
  list: "/duty",
  start: "/duty/start",
  end: "/duty/end",
  clear: "/duty",
};

function unwrap<T>(p: Promise<{ data: T }>): Promise<T> {
  return p.then(r => r.data);
}

export const listDutyEntries = async (): Promise<DutyEntry[]> => {
  try {
    return await unwrap(apiClient.get<DutyEntry[]>(path.list));
  } catch (e) {
    throw decorateAxiosError(e, "Dienstzeiten konnten nicht geladen werden");
  }
};

export const startDutyEntry = async (dn: string): Promise<DutyEntry> => {
  try {
    return await unwrap(apiClient.post<DutyEntry>(path.start, { dn }));
  } catch (e) {
    throw decorateAxiosError(e, "Einstempeln fehlgeschlagen");
  }
};

export const endDutyEntry = async (id: number): Promise<DutyEntry> => {
  try {
    return await unwrap(apiClient.post<DutyEntry>(path.end, { id }));
  } catch (e) {
    throw decorateAxiosError(e, "Ausstempeln fehlgeschlagen");
  }
};

export const clearDutyEntries = async (password: string): Promise<{ cleared: true }> => {
  try {
    return await unwrap(apiClient.delete<{ cleared: true }>(path.clear, { data: { password } }));
  } catch (e) {
    throw decorateAxiosError(e, "Löschen fehlgeschlagen");
  }
};

function decorateAxiosError(e: unknown, fallback: string): Error {
  if (e && typeof e === "object" && "message" in e) {
    const msg = (e as any).message as string;
    if (/Network Error/i.test(msg) || /ECONNREFUSED/i.test(String((e as any).code))) {
      return new Error(`${fallback}: Server nicht erreichbar`);
    }
    return new Error(`${fallback}: ${msg}`);
  }
  return new Error(fallback);
}
