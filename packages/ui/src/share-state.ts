/**
 * Shareable tool state via the URL fragment (`#s=`), the companion
 * to the cross-tool handoff in handoff.ts.
 *
 * A share link carries a tool's *configuration* — unit selections,
 * numeric inputs, timer durations — so the recipient opens the same
 * tool in the same setup. It is created only when the user clicks
 * the share-link button and copies it themselves; nothing is sent
 * anywhere by the site, and fragments never appear in HTTP requests
 * or server logs.
 *
 * Rules (docs/growth/SHARING_DESIGN.md):
 * - Only non-sensitive configuration state. Never user content
 *   (texts, files), never secrets (passwords, tokens, Wi-Fi
 *   credentials), never health or location data. Each consuming
 *   tool validates the decoded fields against its own allowlist
 *   before applying anything.
 * - The JSON payload is capped at SHARE_STATE_LIMIT characters.
 *   Over the limit, encodeShareState returns null and no link is
 *   produced (never truncate silently).
 * - The receiver calls readShareState() once on mount. It returns
 *   the state and immediately removes the fragment with
 *   history.replaceState, so the payload does not linger in the
 *   address bar or get re-shared by accident.
 */

export const SHARE_STATE_LIMIT = 1000;

const FRAGMENT_PREFIX = "#s=";

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function base64UrlToBytes(payload: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(payload)) return null;
  const b64 = payload.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  let binary: string;
  try {
    binary = atob(padded);
  } catch {
    return null;
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Encode a state object as a `#s=...` fragment ready to append to a
 * tool URL. Returns null when the state is not a plain object or its
 * JSON exceeds SHARE_STATE_LIMIT characters.
 */
export function encodeShareState(state: Record<string, unknown>): string | null {
  if (!isPlainObject(state)) return null;
  let json: string;
  try {
    json = JSON.stringify(state);
  } catch {
    return null;
  }
  if (typeof json !== "string" || json.length > SHARE_STATE_LIMIT) return null;
  return FRAGMENT_PREFIX + bytesToBase64Url(new TextEncoder().encode(json));
}

/** Decode a base64url payload (without the `#s=` prefix). Null if invalid. */
export function decodeShareStatePayload(
  payload: string,
): Record<string, unknown> | null {
  const bytes = base64UrlToBytes(payload);
  if (!bytes) return null;
  let json: string;
  try {
    json = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
  if (json.length > SHARE_STATE_LIMIT) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return null;
  }
  return isPlainObject(parsed) ? parsed : null;
}

/**
 * Read shared state from the current URL fragment. When a `#s=`
 * fragment is present it is removed from the address bar right
 * away — even if the payload turns out to be malformed — and the
 * decoded state is returned. Returns null when there is no usable
 * share state. Consuming tools must validate every field before
 * applying it; this function only guarantees a plain JSON object.
 */
export function readShareState(): Record<string, unknown> | null {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash;
  if (!hash.startsWith(FRAGMENT_PREFIX)) return null;
  const payload = hash.slice(FRAGMENT_PREFIX.length);
  const cleanUrl = `${window.location.pathname}${window.location.search}`;
  window.history.replaceState(window.history.state, "", cleanUrl);
  if (payload === "") return null;
  return decodeShareStatePayload(payload);
}

/**
 * Build the full share URL for the current page with `state` in its
 * fragment. Any existing query string is dropped: the tools that
 * share state do not use query parameters, and a copied link must
 * not smuggle unrelated parameters along. Returns null when the
 * state cannot be encoded.
 */
export function buildShareUrl(state: Record<string, unknown>): string | null {
  if (typeof window === "undefined") return null;
  const fragment = encodeShareState(state);
  if (!fragment) return null;
  return `${window.location.origin}${window.location.pathname}${fragment}`;
}

/** The current page's URL with no query string and no fragment. */
export function plainPageUrl(): string | null {
  if (typeof window === "undefined") return null;
  return `${window.location.origin}${window.location.pathname}`;
}
