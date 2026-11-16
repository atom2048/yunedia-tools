/**
 * Tiny promise-based IndexedDB wrapper for the study app.
 * One database ("yunedia-study") with four object stores:
 * "creditCategories", "creditCourses", "flashcardDecks" and
 * "flashcardCards", all keyed by the record's `id` field.
 * No external dependency. Same pattern as apps/notes/src/lib/idb.ts.
 */

const DB_NAME = "yunedia-study";
const DB_VERSION = 1;

export type StoreName =
  | "creditCategories"
  | "creditCourses"
  | "flashcardDecks"
  | "flashcardCards";

const STORE_NAMES: StoreName[] = [
  "creditCategories",
  "creditCourses",
  "flashcardDecks",
  "flashcardCards",
];

let dbPromise: Promise<IDBDatabase> | null = null;

export function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        for (const name of STORE_NAMES) {
          if (!db.objectStoreNames.contains(name)) {
            db.createObjectStore(name, { keyPath: "id" });
          }
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  return dbPromise;
}

async function run<T>(
  store: StoreName,
  mode: IDBTransactionMode,
  action: (objectStore: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const transaction = db.transaction(store, mode);
    const request = action(transaction.objectStore(store));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    transaction.onerror = () => reject(transaction.error);
  });
}

export function getAll<T>(store: StoreName): Promise<T[]> {
  return run<T[]>(store, "readonly", (s) => s.getAll() as IDBRequest<T[]>);
}

export async function put<T>(store: StoreName, value: T): Promise<void> {
  await run<IDBValidKey>(store, "readwrite", (s) => s.put(value));
}

export async function remove(store: StoreName, key: string): Promise<void> {
  await run<undefined>(store, "readwrite", (s) => s.delete(key));
}

export async function clear(store: StoreName): Promise<void> {
  await run<undefined>(store, "readwrite", (s) => s.clear());
}

/** Generate a unique record id. */
export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
