/**
 * @yunedia/state — shared on-device working-state persistence for
 * Yunedia Tools.
 *
 * Design rules (platform policy):
 * - Everything stays on the visitor's device. Nothing is ever sent to a
 *   server, and keys are namespaced per tool under `yt-state:`.
 * - Secrets and session material must NOT be stored with this package:
 *   no JWTs, tokens, passwords, shared files, camera/mic/location data.
 *   Tools handling those keep state in memory only and warn on leave.
 * - Every entry is a versioned envelope. Corrupt or stale entries are
 *   dropped silently and the caller's fallback is used — a broken saved
 *   state must never break a tool.
 * - Storage failures (private mode, quota) degrade to in-memory state.
 */

export type Backend = "local" | "session";

export interface SaveOptions {
  backend?: Backend;
  /** Schema version of the payload. Default 1. */
  version?: number;
  /** Reject payloads whose serialized envelope exceeds this many bytes. */
  maxBytes?: number;
}

export interface LoadOptions<T> {
  backend?: Backend;
  version?: number;
  /**
   * Called when a stored entry has an older version than requested.
   * Return the migrated payload, or undefined to discard the entry.
   */
  migrate?: (data: unknown, fromVersion: number) => T | undefined;
}

interface Envelope {
  v: number;
  t: number;
  data: unknown;
}

const PREFIX = "yt-state:";
const DEFAULT_MAX_BYTES = 1_500_000;

const memory = new Map<string, string>();

function storageFor(backend: Backend): Storage | null {
  try {
    const s = backend === "local" ? window.localStorage : window.sessionStorage;
    // Touch it: some environments throw on access, not on use.
    const probe = PREFIX + "__probe__";
    s.setItem(probe, "1");
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

export function stateKey(tool: string, name: string): string {
  return `${PREFIX}${tool}:${name}`;
}

function readRaw(key: string, backend: Backend): string | null {
  const s = storageFor(backend);
  if (s) {
    try {
      return s.getItem(key);
    } catch {
      return memory.get(key) ?? null;
    }
  }
  return memory.get(key) ?? null;
}

function writeRaw(key: string, value: string, backend: Backend): boolean {
  const s = storageFor(backend);
  if (!s) {
    memory.set(key, value);
    return false;
  }
  try {
    s.setItem(key, value);
    return true;
  } catch {
    // Quota or denial: prune this tool's oldest entries once, then retry.
    pruneOldest(key, s);
    try {
      s.setItem(key, value);
      return true;
    } catch {
      memory.set(key, value);
      return false;
    }
  }
}

function pruneOldest(exceptKey: string, s: Storage): void {
  const entries: { key: string; t: number }[] = [];
  for (let i = 0; i < s.length; i++) {
    const k = s.key(i);
    if (!k || !k.startsWith(PREFIX) || k === exceptKey) continue;
    try {
      const env = JSON.parse(s.getItem(k) ?? "") as Envelope;
      entries.push({ key: k, t: typeof env.t === "number" ? env.t : 0 });
    } catch {
      entries.push({ key: k, t: 0 });
    }
  }
  entries.sort((a, b) => a.t - b.t);
  for (const e of entries.slice(0, 3)) {
    try {
      s.removeItem(e.key);
    } catch {
      /* ignore */
    }
  }
}

/** Save a tool's working state. Returns false when it only fit in memory. */
export function saveState<T>(tool: string, name: string, data: T, opts: SaveOptions = {}): boolean {
  const backend = opts.backend ?? "local";
  const env: Envelope = { v: opts.version ?? 1, t: Date.now(), data };
  let raw: string;
  try {
    raw = JSON.stringify(env);
  } catch {
    return false;
  }
  if (raw.length > (opts.maxBytes ?? DEFAULT_MAX_BYTES)) return false;
  return writeRaw(stateKey(tool, name), raw, backend);
}

/** Load a tool's working state, or the fallback when absent/corrupt/stale. */
export function loadState<T>(tool: string, name: string, fallback: T, opts: LoadOptions<T> = {}): T {
  const backend = opts.backend ?? "local";
  const key = stateKey(tool, name);
  const raw = readRaw(key, backend);
  if (!raw) return fallback;
  let env: Envelope;
  try {
    env = JSON.parse(raw) as Envelope;
    if (typeof env !== "object" || env === null || typeof env.v !== "number" || !("data" in env)) {
      throw new Error("bad envelope");
    }
  } catch {
    removeState(tool, name, backend);
    return fallback;
  }
  const want = opts.version ?? 1;
  if (env.v === want) return env.data as T;
  if (env.v < want && opts.migrate) {
    const migrated = opts.migrate(env.data, env.v);
    if (migrated !== undefined) {
      saveState(tool, name, migrated, { backend, version: want });
      return migrated;
    }
  }
  // Newer-than-known or unmigratable data: do not guess, discard.
  removeState(tool, name, backend);
  return fallback;
}

export function removeState(tool: string, name: string, backend: Backend = "local"): void {
  const key = stateKey(tool, name);
  memory.delete(key);
  const s = storageFor(backend);
  try {
    s?.removeItem(key);
  } catch {
    /* ignore */
  }
}

/** Remove every saved state entry for one tool (both backends). */
export function clearToolState(tool: string): void {
  for (const backend of ["local", "session"] as Backend[]) {
    const s = storageFor(backend);
    if (!s) continue;
    const doomed: string[] = [];
    for (let i = 0; i < s.length; i++) {
      const k = s.key(i);
      if (k && k.startsWith(`${PREFIX}${tool}:`)) doomed.push(k);
    }
    for (const k of doomed) {
      try {
        s.removeItem(k);
      } catch {
        /* ignore */
      }
    }
  }
  for (const k of [...memory.keys()]) {
    if (k.startsWith(`${PREFIX}${tool}:`)) memory.delete(k);
  }
}

/** Remove ALL Yunedia Tools saved state on this origin (privacy control). */
export function clearAllState(): number {
  let removed = 0;
  for (const backend of ["local", "session"] as Backend[]) {
    const s = storageFor(backend);
    if (!s) continue;
    const doomed: string[] = [];
    for (let i = 0; i < s.length; i++) {
      const k = s.key(i);
      if (k && k.startsWith(PREFIX)) doomed.push(k);
    }
    for (const k of doomed) {
      try {
        s.removeItem(k);
        removed++;
      } catch {
        /* ignore */
      }
    }
  }
  memory.clear();
  return removed;
}

/** List the tools that currently hold saved state on this origin. */
export function listStateTools(): string[] {
  const tools = new Set<string>();
  for (const backend of ["local", "session"] as Backend[]) {
    const s = storageFor(backend);
    if (!s) continue;
    for (let i = 0; i < s.length; i++) {
      const k = s.key(i);
      if (k && k.startsWith(PREFIX)) {
        const tool = k.slice(PREFIX.length).split(":")[0];
        if (tool) tools.add(tool);
      }
    }
  }
  return [...tools].sort();
}

/**
 * Warn before leaving while a condition holds (for state that must not be
 * persisted: live file/camera/location sessions, unsaved secrets, …).
 * Returns a disposer that removes the guard.
 */
export function guardUnsaved(condition: () => boolean): () => void {
  const handler = (e: BeforeUnloadEvent) => {
    if (condition()) {
      e.preventDefault();
      e.returnValue = "";
    }
  };
  window.addEventListener("beforeunload", handler);
  return () => window.removeEventListener("beforeunload", handler);
}

/* ------------------------------------------------------------------ */
/* IndexedDB blob store — for larger binary working state (paint       */
/* snapshots, media work files). Same rules: on-device only, versioned */
/* database, failures degrade to "no saved state".                     */
/* ------------------------------------------------------------------ */

const IDB_NAME = "yunedia-tools-state";
const IDB_STORE = "blobs";

function openIdb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(IDB_STORE)) {
          req.result.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function idbPut(tool: string, name: string, value: Blob | ArrayBuffer | string): Promise<boolean> {
  // WebKit cannot structured-clone a Blob nested inside an object into
  // IndexedDB — the transaction errors and nothing is stored (verified
  // in Playwright WebKit; Chromium/Firefox accept it). Blobs are
  // therefore stored as an ArrayBuffer with the MIME type kept in a
  // sibling `blobType` field, and idbGet reconstructs the Blob.
  // Records written by older builds (Blob stored directly) still read
  // back unchanged via the legacy path in idbGet.
  let stored: ArrayBuffer | string = value as ArrayBuffer | string;
  let blobType: string | undefined;
  if (value instanceof Blob) {
    try {
      stored = await value.arrayBuffer();
      blobType = value.type;
    } catch {
      return false;
    }
  }
  const db = await openIdb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readwrite");
      const record =
        blobType !== undefined
          ? { t: Date.now(), value: stored, blobType }
          : { t: Date.now(), value: stored };
      tx.objectStore(IDB_STORE).put(record, stateKey(tool, name));
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function idbGet<T = Blob | ArrayBuffer | string>(tool: string, name: string): Promise<T | null> {
  const db = await openIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const req = db.transaction(IDB_STORE, "readonly").objectStore(IDB_STORE).get(stateKey(tool, name));
      req.onsuccess = () => {
        const rec = req.result as { value?: unknown; blobType?: unknown } | undefined;
        if (!rec) return resolve(null);
        // ArrayBuffer-backed Blob record (see idbPut): rebuild the Blob.
        if (typeof rec.blobType === "string" && rec.value instanceof ArrayBuffer) {
          return resolve(new Blob([rec.value], { type: rec.blobType }) as T);
        }
        resolve((rec.value as T) ?? null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function idbDelete(tool: string, name: string): Promise<void> {
  const db = await openIdb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).delete(stateKey(tool, name));
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
