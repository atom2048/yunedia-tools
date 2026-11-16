/**
 * Tiny promise-based IndexedDB wrapper for the closet manager, following
 * the same shape as the notes app's helper. One database
 * ("yunedia-closet") with two object stores, "items" and "outfits",
 * both keyed by the record's `id` field. No external dependency.
 * Everything stays in the browser; nothing is uploaded anywhere.
 */

const DB_NAME = "yunedia-closet";
const DB_VERSION = 1;

export type ClosetStoreName = "items" | "outfits";

const STORE_NAMES: ClosetStoreName[] = ["items", "outfits"];

export type ClosetCategory =
  | "tops"
  | "bottoms"
  | "outerwear"
  | "dresses"
  | "shoes"
  | "bags"
  | "accessories"
  | "other";

export type ClosetSeason = "spring" | "summer" | "autumn" | "winter";

export interface ClosetItem {
  id: string;
  name: string;
  category: ClosetCategory;
  /** Free-text colour description, e.g. "navy" or "white with stripes". */
  color: string;
  seasons: ClosetSeason[];
  brand: string;
  note: string;
  /** Downscaled JPEG (longest side at most 800 px), or null. */
  photoBlob: Blob | null;
  createdAt: number;
}

export interface ClosetOutfit {
  id: string;
  name: string;
  itemIds: string[];
  createdAt: number;
}

let dbPromise: Promise<IDBDatabase> | null = null;

export function openClosetDb(): Promise<IDBDatabase> {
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
  store: ClosetStoreName,
  mode: IDBTransactionMode,
  action: (objectStore: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openClosetDb();
  return new Promise<T>((resolve, reject) => {
    const transaction = db.transaction(store, mode);
    const request = action(transaction.objectStore(store));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    transaction.onerror = () => reject(transaction.error);
  });
}

export function getAllCloset<T>(store: ClosetStoreName): Promise<T[]> {
  return run<T[]>(store, "readonly", (s) => s.getAll() as IDBRequest<T[]>);
}

export async function putCloset<T>(store: ClosetStoreName, value: T): Promise<void> {
  await run<IDBValidKey>(store, "readwrite", (s) => s.put(value));
}

export async function removeCloset(store: ClosetStoreName, key: string): Promise<void> {
  await run<undefined>(store, "readwrite", (s) => s.delete(key));
}

/** Longest-side cap applied to stored photos before they are saved. */
export const PHOTO_MAX_SIDE = 800;

/**
 * Downscales an image file so its longest side is at most PHOTO_MAX_SIDE
 * pixels and re-encodes it as JPEG (quality 0.85). Smaller images keep
 * their dimensions but are still re-encoded as JPEG. Rejects when the
 * file cannot be decoded as an image.
 */
export async function downscalePhoto(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("image decode failed"));
      el.src = url;
    });
    const longest = Math.max(img.naturalWidth, img.naturalHeight);
    const scale = longest > PHOTO_MAX_SIDE ? PHOTO_MAX_SIDE / longest : 1;
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas unavailable");
    ctx.drawImage(img, 0, 0, width, height);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("image encode failed"))),
        "image/jpeg",
        0.85,
      );
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
