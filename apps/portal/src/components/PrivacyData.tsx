/**
 * PrivacyData — the Privacy Dashboard island for /privacy-data.
 *
 * On mount it inventories the browser storage of THIS origin
 * (tools.yunedia.com) only: localStorage (grouped), sessionStorage,
 * IndexedDB databases and Cache Storage caches, plus the browser's
 * storage estimate. Everything is computed on-device; nothing is sent
 * anywhere. Browser storage is per origin, so data that tools saved on
 * their own subdomains cannot be seen or deleted from here — the page
 * says so and links to those tools instead.
 *
 * Deletions use the site's two-step confirm pattern ("click again to
 * confirm") rather than modal dialogs. "Delete everything" also
 * expires the two shared *.yunedia.com cookies (prefs and recents):
 * they are set with Domain=.yunedia.com, so this origin can delete
 * them, and the scope note under the button says exactly what is and
 * is not covered.
 */
import { useCallback, useEffect, useState } from "react";
import type { PrivacyDataContent } from "../i18n/content";

interface StorageEntry {
  key: string;
  bytes: number;
}

interface StorageGroup {
  id: string;
  label: string;
  entries: StorageEntry[];
}

interface IdbInfo {
  name: string;
  version?: number;
}

interface CacheInfo {
  name: string;
  entries: number;
}

interface Inventory {
  localGroups: StorageGroup[];
  localTotal: number;
  session: StorageEntry[];
  idb: IdbInfo[] | null; // null: browser cannot list databases
  caches: CacheInfo[] | null; // null: Cache Storage unavailable
  estimate: { usage: number; quota: number } | null;
  cookiesPresent: boolean;
}

/**
 * The two shared first-party cookies set by the site chrome
 * (packages/ui BaseLayout): language/theme preferences and the
 * recently-used tool IDs. Both are written with Domain=.yunedia.com
 * and Path=/ on production hosts, so this origin CAN expire them —
 * "delete everything" does so, in both the domain-wide and host-only
 * forms, instead of leaving them behind silently.
 */
const SHARED_COOKIE_NAMES = ["yunedia-tools-prefs", "yunedia-tools-recents"];

function sharedCookiesPresent(): boolean {
  try {
    return document.cookie
      .split(";")
      .some((part) => SHARED_COOKIE_NAMES.includes(part.trim().split("=")[0] ?? ""));
  } catch {
    return false;
  }
}

function expireSharedCookies(): void {
  const base = "Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
  for (const name of SHARED_COOKIE_NAMES) {
    try {
      document.cookie = `${name}=; ${base}`;
    } catch {
      /* cookie access unavailable */
    }
    try {
      document.cookie = `${name}=; ${base}; Domain=.yunedia.com`;
    } catch {
      /* not a yunedia.com host: the domain form is ignored, harmless */
    }
  }
}

const encoder = new TextEncoder();

function byteSize(key: string, value: string): number {
  return encoder.encode(key).length + encoder.encode(value).length;
}

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function readStorage(storage: Storage): StorageEntry[] {
  const entries: StorageEntry[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key === null) continue;
    entries.push({ key, bytes: byteSize(key, storage.getItem(key) ?? "") });
  }
  entries.sort((a, b) => a.key.localeCompare(b.key));
  return entries;
}

function groupLocal(entries: StorageEntry[], s: PrivacyDataContent): StorageGroup[] {
  const groups: StorageGroup[] = [
    { id: "state", label: s.groupToolState, entries: [] },
    { id: "workspace", label: s.groupWorkspace, entries: [] },
    { id: "misses", label: s.groupSearchMisses, entries: [] },
    { id: "other", label: s.groupOther, entries: [] },
  ];
  for (const entry of entries) {
    if (entry.key.startsWith("yt-state:")) groups[0].entries.push(entry);
    else if (entry.key.startsWith("yt-workspace-")) groups[1].entries.push(entry);
    else if (entry.key === "yt-search-misses") groups[2].entries.push(entry);
    else groups[3].entries.push(entry);
  }
  return groups;
}

function deleteDatabase(name: string): Promise<void> {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.deleteDatabase(name);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
      req.onblocked = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function collectInventory(s: PrivacyDataContent): Promise<Inventory> {
  const local = readStorage(window.localStorage);
  const session = readStorage(window.sessionStorage);

  let idb: IdbInfo[] | null = null;
  try {
    if (typeof indexedDB.databases === "function") {
      const dbs = await indexedDB.databases();
      idb = dbs
        .filter((d): d is IDBDatabaseInfo & { name: string } => !!d.name)
        .map((d) => ({ name: d.name, version: d.version }))
        .sort((a, b) => a.name.localeCompare(b.name));
    }
  } catch {
    idb = null;
  }

  let cachesList: CacheInfo[] | null = null;
  try {
    if (typeof window.caches !== "undefined") {
      const names = await window.caches.keys();
      cachesList = [];
      for (const name of names.sort()) {
        const cache = await window.caches.open(name);
        const keys = await cache.keys();
        cachesList.push({ name, entries: keys.length });
      }
    }
  } catch {
    cachesList = null;
  }

  let estimate: Inventory["estimate"] = null;
  try {
    if (typeof navigator.storage?.estimate === "function") {
      const est = await navigator.storage.estimate();
      if (typeof est.usage === "number" && typeof est.quota === "number") {
        estimate = { usage: est.usage, quota: est.quota };
      }
    }
  } catch {
    estimate = null;
  }

  return {
    localGroups: groupLocal(local, s),
    localTotal: local.reduce((sum, e) => sum + e.bytes, 0),
    session,
    idb,
    caches: cachesList,
    estimate,
    cookiesPresent: sharedCookiesPresent(),
  };
}

export default function PrivacyData({ strings: s }: { strings: PrivacyDataContent }) {
  const [inv, setInv] = useState<Inventory | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setInv(await collectInventory(s));
  }, [s]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // A pending "click again to confirm" disarms itself after a few seconds.
  useEffect(() => {
    if (!confirmId) return;
    const timer = setTimeout(() => setConfirmId(null), 5000);
    return () => clearTimeout(timer);
  }, [confirmId]);

  const runConfirmed = (id: string, action: () => Promise<void> | void) => {
    if (confirmId !== id) {
      setConfirmId(id);
      return;
    }
    setConfirmId(null);
    void (async () => {
      await action();
      setNotice(s.clearedLabel);
      await refresh();
    })();
  };

  const deleteButton = (id: string, action: () => Promise<void> | void, danger = false) => (
    <button
      type="button"
      className={danger || confirmId === id ? "yt-btn yt-btn-danger" : "yt-btn"}
      onClick={() => runConfirmed(id, action)}
    >
      {confirmId === id ? s.confirmDeleteLabel : s.deleteLabel}
    </button>
  );

  const exportJson = () => {
    const data: Record<string, string> = {};
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key !== null) data[key] = window.localStorage.getItem(key) ?? "";
    }
    const payload = JSON.stringify(
      { exportedAt: new Date().toISOString(), origin: window.location.origin, localStorage: data },
      null,
      2,
    );
    const url = URL.createObjectURL(new Blob([payload], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "yunedia-tools-local-storage.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearAll = async () => {
    try {
      window.localStorage.clear();
    } catch {
      /* storage unavailable */
    }
    try {
      window.sessionStorage.clear();
    } catch {
      /* storage unavailable */
    }
    if (inv?.idb) {
      for (const db of inv.idb) await deleteDatabase(db.name);
    }
    if (inv?.caches) {
      for (const cache of inv.caches) {
        try {
          await window.caches.delete(cache.name);
        } catch {
          /* ignore */
        }
      }
    }
    expireSharedCookies();
  };

  if (!inv) {
    return (
      <section className="yt-section">
        <h2>{s.thisDeviceHeading}</h2>
        <p className="yt-muted">{s.loadingLabel}</p>
      </section>
    );
  }

  const allEmpty =
    inv.localTotal === 0 &&
    inv.session.length === 0 &&
    (inv.idb === null || inv.idb.length === 0) &&
    (inv.caches === null || inv.caches.length === 0) &&
    !inv.cookiesPresent;

  const entryRows = (entries: StorageEntry[], kind: "local" | "session") =>
    entries.map((entry) => (
      <tr key={`${kind}:${entry.key}`}>
        <td>
          <code>{entry.key}</code>
        </td>
        <td>{formatBytes(entry.bytes)}</td>
        <td>
          {deleteButton(`${kind}:${entry.key}`, () => {
            if (kind === "local") window.localStorage.removeItem(entry.key);
            else window.sessionStorage.removeItem(entry.key);
          })}
        </td>
      </tr>
    ));

  return (
    <section className="yt-section">
      <h2>{s.thisDeviceHeading}</h2>
      {inv.estimate ? (
        <p>
          {s.estimateLabel
            .replace("{usage}", formatBytes(inv.estimate.usage))
            .replace("{quota}", formatBytes(inv.estimate.quota))}
        </p>
      ) : (
        <p className="yt-muted">{s.estimateUnavailable}</p>
      )}
      {notice ? <p role="status">{notice}</p> : null}
      {allEmpty ? <p>{s.emptyAllLabel}</p> : null}

      <h3>{s.localHeading}</h3>
      {inv.localGroups.map((group) => (
        <div key={group.id}>
          <h4>{group.label}</h4>
          {group.entries.length === 0 ? (
            <p className="yt-muted">{s.emptyLabel}</p>
          ) : (
            <table className="yt-table">
              <tbody>{entryRows(group.entries, "local")}</tbody>
            </table>
          )}
        </div>
      ))}
      <p>
        <button
          type="button"
          className="yt-btn"
          onClick={exportJson}
          disabled={inv.localTotal === 0}
        >
          {s.exportLabel}
        </button>{" "}
        <button
          type="button"
          className="yt-btn yt-btn-danger"
          disabled={allEmpty}
          onClick={() => runConfirmed("all", clearAll)}
        >
          {confirmId === "all" ? s.confirmClearAllLabel : s.clearAllLabel}
        </button>
      </p>
      <p className="yt-muted">{s.clearScopeNote}</p>

      <h3>{s.sessionHeading}</h3>
      <p className="yt-muted">{s.sessionNote}</p>
      {inv.session.length === 0 ? (
        <p className="yt-muted">{s.emptyLabel}</p>
      ) : (
        <table className="yt-table">
          <tbody>{entryRows(inv.session, "session")}</tbody>
        </table>
      )}

      <h3>{s.indexedDbHeading}</h3>
      <p className="yt-muted">{s.indexedDbNote}</p>
      {inv.idb === null ? (
        <p className="yt-muted">{s.indexedDbUnsupported}</p>
      ) : inv.idb.length === 0 ? (
        <p className="yt-muted">{s.emptyLabel}</p>
      ) : (
        <table className="yt-table">
          <tbody>
            {inv.idb.map((db) => (
              <tr key={db.name}>
                <td>
                  <code>{db.name}</code>
                  {db.version ? <span className="yt-badge">v{db.version}</span> : null}
                </td>
                <td>
                  {deleteButton(`idb:${db.name}`, () => deleteDatabase(db.name), true)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h3>{s.cacheHeading}</h3>
      <p className="yt-muted">{s.cacheNote}</p>
      {inv.caches === null || inv.caches.length === 0 ? (
        <p className="yt-muted">{s.emptyLabel}</p>
      ) : (
        <table className="yt-table">
          <tbody>
            {inv.caches.map((cache) => (
              <tr key={cache.name}>
                <td>
                  <code>{cache.name}</code>
                </td>
                <td>{s.cacheEntriesLabel.replace("{count}", String(cache.entries))}</td>
                <td>
                  {deleteButton(
                    `cache:${cache.name}`,
                    async () => {
                      await window.caches.delete(cache.name);
                    },
                    true,
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
