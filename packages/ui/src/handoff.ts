/**
 * Cross-tool text handoff via the URL fragment.
 *
 * Tools live on separate subdomains, so browser storage cannot be shared
 * between them. The one channel that crosses origins without involving a
 * server is the URL fragment: `#h=<base64url(UTF-8 text)>`. Fragments are
 * never sent in HTTP requests and never appear in server logs.
 *
 * Rules:
 * - Source text is capped at HANDOFF_LIMIT characters. Over the limit,
 *   encodeHandoff returns null and the caller must say so (never truncate
 *   silently).
 * - The receiver calls readHandoff() once on mount. It returns the text
 *   and immediately removes the fragment with history.replaceState, so
 *   the payload does not linger in the address bar or get re-shared.
 * - Never hand off secrets (JWTs, passwords, credential hashes): anyone
 *   who has the link can read the payload.
 */

export const HANDOFF_LIMIT = 8000;

const FRAGMENT_PREFIX = "#h=";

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

/**
 * Encode text as a `#h=...` fragment ready to append to a tool URL.
 * Returns null when the text exceeds HANDOFF_LIMIT characters.
 */
export function encodeHandoff(text: string): string | null {
  if (text.length > HANDOFF_LIMIT) return null;
  return FRAGMENT_PREFIX + bytesToBase64Url(new TextEncoder().encode(text));
}

/** Decode a base64url payload (without the `#h=` prefix). Null if invalid. */
export function decodeHandoffPayload(payload: string): string | null {
  const bytes = base64UrlToBytes(payload);
  if (!bytes) return null;
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return text.length <= HANDOFF_LIMIT ? text : null;
  } catch {
    return null;
  }
}

/**
 * Read a handed-off text from the current URL fragment. When a `#h=`
 * fragment is present it is removed from the address bar right away —
 * even if the payload turns out to be malformed — and the decoded text
 * is returned. Returns null when there is no usable handoff.
 */
export function readHandoff(): string | null {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash;
  if (!hash.startsWith(FRAGMENT_PREFIX)) return null;
  const payload = hash.slice(FRAGMENT_PREFIX.length);
  const cleanUrl = `${window.location.pathname}${window.location.search}`;
  window.history.replaceState(window.history.state, "", cleanUrl);
  if (payload === "") return null;
  return decodeHandoffPayload(payload);
}
