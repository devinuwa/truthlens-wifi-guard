import type { ProbeResult } from "./probes/types";
import type { VerdictLevel } from "./verdict/engine";

/**
 * On-device storage. Everything the app remembers lives in the student's
 * own browser storage — no accounts, no server database. Nothing here
 * leaves the device.
 */

export interface SavedCheck {
  id: string;
  /** ISO timestamp of when the check ran. */
  at: string;
  verdict: VerdictLevel;
  verdictTitle: string;
  /** The name the student gave the network, if they saved one. */
  networkName?: string;
  results: ProbeResult[];
}

export interface RememberedNetwork {
  name: string;
  verdict: VerdictLevel;
  verdictTitle: string;
  /** ISO timestamp of the most recent check saved under this name. */
  at: string;
}

const HISTORY_KEY = "twg:history";
const NETWORKS_KEY = "twg:networks";
const MAX_HISTORY = 50;

function read<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function write(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be full or blocked; the app keeps working without it.
  }
  emitStorageChange();
}

/* ------------- React binding (useSyncExternalStore) ------------- */

const subscribers = new Set<() => void>();

function emitStorageChange(): void {
  subscribers.forEach((cb) => cb());
}

export function subscribeStorage(onChange: () => void): () => void {
  subscribers.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    subscribers.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

const EMPTY_LIST: never[] = [];

function makeSnapshot<T>(key: string): {
  getSnapshot: () => T[];
  getServerSnapshot: () => T[];
} {
  let raw: string | null = null;
  let value: T[] = [];
  return {
    getSnapshot() {
      const current =
        typeof window === "undefined"
          ? null
          : window.localStorage.getItem(key);
      if (current !== raw) {
        raw = current;
        if (!current) {
          value = [];
        } else {
          try {
            const parsed = JSON.parse(current) as unknown;
            value = Array.isArray(parsed) ? (parsed as T[]) : [];
          } catch {
            value = [];
          }
        }
      }
      return value;
    },
    getServerSnapshot() {
      return EMPTY_LIST as T[];
    },
  };
}

const historySnapshot = makeSnapshot<SavedCheck>(HISTORY_KEY);
const networksSnapshot = makeSnapshot<RememberedNetwork>(NETWORKS_KEY);

export const getHistorySnapshot = historySnapshot.getSnapshot;
export const getHistoryServerSnapshot = historySnapshot.getServerSnapshot;
export const getNetworksSnapshot = networksSnapshot.getSnapshot;
export const getNetworksServerSnapshot = networksSnapshot.getServerSnapshot;

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

/* ---------------- History ---------------- */

export function loadHistory(): SavedCheck[] {
  return read<SavedCheck>(HISTORY_KEY);
}

export function saveCheck(
  check: Omit<SavedCheck, "id">,
): SavedCheck {
  const entry: SavedCheck = { ...check, id: newId() };
  const history = [entry, ...loadHistory()].slice(0, MAX_HISTORY);
  write(HISTORY_KEY, history);
  return entry;
}

export function clearHistory(): void {
  write(HISTORY_KEY, []);
}

/* ---------------- Remembered networks ---------------- */

export function loadNetworks(): RememberedNetwork[] {
  return read<RememberedNetwork>(NETWORKS_KEY);
}

export function findNetwork(name: string): RememberedNetwork | undefined {
  const wanted = name.trim().toLowerCase();
  if (!wanted) return undefined;
  return loadNetworks().find((n) => n.name.toLowerCase() === wanted);
}

export function rememberNetwork(entry: RememberedNetwork): RememberedNetwork[] {
  const rest = loadNetworks().filter(
    (n) => n.name.toLowerCase() !== entry.name.toLowerCase(),
  );
  const next = [entry, ...rest];
  write(NETWORKS_KEY, next);
  return next;
}

export function deleteNetwork(name: string): RememberedNetwork[] {
  const next = loadNetworks().filter(
    (n) => n.name.toLowerCase() !== name.toLowerCase(),
  );
  write(NETWORKS_KEY, next);
  return next;
}
