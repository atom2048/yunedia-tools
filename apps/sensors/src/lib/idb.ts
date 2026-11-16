/**
 * Tiny promise-based IndexedDB wrapper for the sensors app.
 * One database ("yunedia-sensors") with one object store, "recordings",
 * keyed by the record's `id` field. Modeled on the notes app's wrapper.
 * No external dependency.
 */

const DB_NAME = "yunedia-sensors";
const DB_VERSION = 1;

export interface RecordingRecord {
  id: string;
  name: string;
  createdAt: number;
  /** Duration in milliseconds, measured while recording. */
  durationMs: number;
  mimeType: string;
  blob: Blob;
}

let dbPromise: Promise<IDBDatabase> | null = null;

export function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains("recordings")) {
          db.createObjectStore("recordings", { keyPath: "id" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  return dbPromise;
}

async function run<T>(
  mode: IDBTransactionMode,
  action: (objectStore: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const transaction = db.transaction("recordings", mode);
    const request = action(transaction.objectStore("recordings"));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    transaction.onerror = () => reject(transaction.error);
  });
}

export function getAllRecordings(): Promise<RecordingRecord[]> {
  return run<RecordingRecord[]>("readonly", (s) => s.getAll() as IDBRequest<RecordingRecord[]>);
}

export async function putRecording(record: RecordingRecord): Promise<void> {
  await run<IDBValidKey>("readwrite", (s) => s.put(record));
}

export async function removeRecording(key: string): Promise<void> {
  await run<undefined>("readwrite", (s) => s.delete(key));
}
