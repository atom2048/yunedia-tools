/** Pure developer-tool helpers: JSON, CSV, Base64, HTML entities, Unicode,
 * UUID, JWT decoding and conservative CSS/HTML minification. */

export * from "./cron.js";

/* ---------------------------------- JSON --------------------------------- */

export interface JsonCheck {
  valid: boolean;
  error?: string;
}

export function checkJson(text: string): JsonCheck {
  try {
    JSON.parse(text);
    return { valid: true };
  } catch (e) {
    return { valid: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export function formatJson(text: string, indent = 2): string {
  return JSON.stringify(JSON.parse(text), null, indent);
}

/**
 * Locate the first JSON syntax failure in `text`, as a 0-based
 * character index: the offending character, or `text.length` when
 * the input ends prematurely. Returns null when the text is valid
 * JSON.
 *
 * This exists because current Chrome/V8 `JSON.parse` messages
 * ("Unexpected token '}', ... is not valid JSON") carry no position
 * at all, so the error-location UI that relied on parsing the
 * message silently stopped working there. The scanner implements
 * the JSON grammar directly (objects, arrays, strings with
 * escapes, numbers, literals) and reports where it first fails;
 * it never throws.
 */
export function findJsonErrorIndex(text: string): number | null {
  let i = 0;
  const n = text.length;
  const isWs = (c: string) => c === " " || c === "\t" || c === "\n" || c === "\r";
  const skipWs = () => {
    while (i < n && isWs(text[i]!)) i++;
  };
  /** Sentinel thrown with the failure index. */
  class Fail {
    constructor(readonly at: number) {}
  }
  const fail = (at: number): never => {
    throw new Fail(at);
  };

  function parseString(): void {
    // text[i] === '"'
    i++;
    while (i < n) {
      const c = text[i]!;
      if (c === '"') {
        i++;
        return;
      }
      if (c === "\\") {
        i++;
        if (i >= n) fail(n);
        const e = text[i]!;
        if ('"\\/bfnrt'.includes(e)) {
          i++;
        } else if (e === "u") {
          for (let k = 1; k <= 4; k++) {
            if (i + k >= n) fail(n);
            if (!/[0-9a-fA-F]/.test(text[i + k]!)) fail(i + k);
          }
          i += 5;
        } else {
          fail(i);
        }
        continue;
      }
      if (c < " ") fail(i); // unescaped control character
      i++;
    }
    fail(n); // unterminated string
  }

  function parseNumber(): void {
    if (text[i] === "-") i++;
    if (i >= n) fail(n);
    if (text[i] === "0") {
      i++;
    } else if (/[1-9]/.test(text[i]!)) {
      while (i < n && /[0-9]/.test(text[i]!)) i++;
    } else {
      fail(i);
    }
    if (i < n && text[i] === ".") {
      i++;
      if (i >= n || !/[0-9]/.test(text[i]!)) fail(i);
      while (i < n && /[0-9]/.test(text[i]!)) i++;
    }
    if (i < n && (text[i] === "e" || text[i] === "E")) {
      i++;
      if (i < n && (text[i] === "+" || text[i] === "-")) i++;
      if (i >= n || !/[0-9]/.test(text[i]!)) fail(i);
      while (i < n && /[0-9]/.test(text[i]!)) i++;
    }
  }

  function parseLiteral(word: string): void {
    for (let k = 0; k < word.length; k++) {
      if (i + k >= n) fail(n);
      if (text[i + k] !== word[k]) fail(i + k);
    }
    i += word.length;
  }

  function parseValue(): void {
    skipWs();
    if (i >= n) fail(n);
    const c = text[i]!;
    if (c === "{") {
      i++;
      skipWs();
      if (i < n && text[i] === "}") {
        i++;
        return;
      }
      for (;;) {
        skipWs();
        if (i >= n) fail(n);
        if (text[i] !== '"') fail(i);
        parseString();
        skipWs();
        if (i >= n) fail(n);
        if (text[i] !== ":") fail(i);
        i++;
        parseValue();
        skipWs();
        if (i >= n) fail(n);
        if (text[i] === ",") {
          i++;
          continue;
        }
        if (text[i] === "}") {
          i++;
          return;
        }
        fail(i);
      }
    }
    if (c === "[") {
      i++;
      skipWs();
      if (i < n && text[i] === "]") {
        i++;
        return;
      }
      for (;;) {
        parseValue();
        skipWs();
        if (i >= n) fail(n);
        if (text[i] === ",") {
          i++;
          continue;
        }
        if (text[i] === "]") {
          i++;
          return;
        }
        fail(i);
      }
    }
    if (c === '"') return parseString();
    if (c === "t") return parseLiteral("true");
    if (c === "f") return parseLiteral("false");
    if (c === "n") return parseLiteral("null");
    if (c === "-" || /[0-9]/.test(c)) return parseNumber();
    fail(i);
  }

  try {
    parseValue();
    skipWs();
    return i < n ? i : null;
  } catch (e) {
    if (e instanceof Fail) return e.at;
    throw e;
  }
}

export function minifyJson(text: string): string {
  return JSON.stringify(JSON.parse(text));
}

/** Sorts object keys recursively (arrays keep their order). */
export function sortJsonKeys(text: string, indent = 2): string {
  const sort = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(sort);
    if (value !== null && typeof value === "object") {
      const out: Record<string, unknown> = {};
      for (const key of Object.keys(value as Record<string, unknown>).sort()) {
        out[key] = sort((value as Record<string, unknown>)[key]);
      }
      return out;
    }
    return value;
  };
  return JSON.stringify(sort(JSON.parse(text)), null, indent);
}

/* ---------------------------------- CSV ---------------------------------- */

export function jsonToCsv(value: unknown): string {
  const rows = Array.isArray(value) ? value : [value];
  if (rows.length === 0) return "";
  const headers: string[] = [];
  for (const row of rows) {
    if (row !== null && typeof row === "object" && !Array.isArray(row)) {
      for (const key of Object.keys(row)) if (!headers.includes(key)) headers.push(key);
    }
  }
  if (headers.length === 0) {
    return rows.map((r) => csvCell(r)).join("\r\n");
  }
  const lines = [headers.map(csvCell).join(",")];
  for (const row of rows) {
    const obj = (row ?? {}) as Record<string, unknown>;
    lines.push(headers.map((h) => csvCell(obj[h])).join(","));
  }
  return lines.join("\r\n");
}

/**
 * CSV formula-injection guard (OWASP "CSV Injection"): spreadsheet
 * applications evaluate a cell whose text starts with =, +, - or @ —
 * optionally after leading spaces/tabs, which they strip — as a
 * formula, which turns exported user text into a code-execution
 * vector on the machine that opens the file. Prefix such a cell with
 * a single quote so it imports as literal text. Applied to string
 * values only: real numbers must stay numeric (a JSON number -5 is
 * data, a JSON string "-5" is text and is guarded).
 */
export function guardCsvFormula(text: string): string {
  if (/^[=+\-@\t\r]/.test(text) || /^[ \t]+[=+\-@]/.test(text)) return `'${text}`;
  return text;
}

function csvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const raw = typeof value === "object" ? JSON.stringify(value) : String(value);
  const text = typeof value === "string" ? guardCsvFormula(raw) : raw;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Parses CSV with a header row into an array of string-valued objects. */
export function csvToJson(text: string): Record<string, string>[] {
  const rows = parseCsvRows(text);
  if (rows.length < 2) return [];
  const headers = rows[0] as string[];
  return rows.slice(1).map((row) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h] = row[i] ?? "";
    });
    return obj;
  });
}

export function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const pushCell = () => {
    row.push(cell);
    cell = "";
  };
  const pushRow = () => {
    pushCell();
    rows.push(row);
    row = [];
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i] as string;
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") pushCell();
    else if (ch === "\n") pushRow();
    else if (ch !== "\r") cell += ch;
  }
  if (cell !== "" || row.length > 0) pushRow();
  return rows.filter((r) => !(r.length === 1 && r[0] === ""));
}

/* --------------------------------- Base64 -------------------------------- */

const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

export function bytesToBase64(bytes: Uint8Array, urlSafe = false): string {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i] as number;
    const b = bytes[i + 1];
    const c = bytes[i + 2];
    out += B64[a >> 2];
    out += B64[((a & 3) << 4) | ((b ?? 0) >> 4)];
    out += b === undefined ? "=" : B64[((b & 15) << 2) | ((c ?? 0) >> 6)];
    out += c === undefined ? "=" : B64[c & 63];
  }
  if (urlSafe) out = out.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return out;
}

export function base64ToBytes(text: string): Uint8Array {
  const normalized = text.replace(/-/g, "+").replace(/_/g, "/").replace(/\s/g, "");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(normalized)) {
    throw new Error("Invalid Base64 input");
  }
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const out: number[] = [];
  for (let i = 0; i < padded.length; i += 4) {
    const chunk = padded.slice(i, i + 4);
    const values = [...chunk].map((ch) => (ch === "=" ? 0 : B64.indexOf(ch)));
    const [v0, v1, v2, v3] = values as [number, number, number, number];
    out.push((v0 << 2) | (v1 >> 4));
    if (chunk[2] !== "=") out.push(((v1 & 15) << 4) | (v2 >> 2));
    if (chunk[3] !== "=") out.push(((v2 & 3) << 6) | v3);
  }
  return new Uint8Array(out);
}

export function encodeBase64Text(text: string, urlSafe = false): string {
  return bytesToBase64(new TextEncoder().encode(text), urlSafe);
}

export function decodeBase64Text(text: string): string {
  return new TextDecoder("utf-8", { fatal: true }).decode(base64ToBytes(text));
}

/* ------------------------------ HTML entities ----------------------------- */

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  copy: "©", reg: "®", trade: "™", hellip: "…", mdash: "—", ndash: "–",
  lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", laquo: "«", raquo: "»",
  deg: "°", plusmn: "±", times: "×", divide: "÷", yen: "¥", cent: "¢",
  pound: "£", euro: "€", sect: "§", para: "¶", middot: "·", bull: "•",
  dagger: "†", Dagger: "‡", permil: "‰", prime: "′", Prime: "″",
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", pi: "π", omega: "ω",
  infin: "∞", ne: "≠", le: "≤", ge: "≥", asymp: "≈", sum: "∑", prod: "∏",
  radic: "√", int: "∫", part: "∂", nabla: "∇", isin: "∈", notin: "∉",
  forall: "∀", exist: "∃", empty: "∅", cap: "∩", cup: "∪", sub: "⊂",
  sup: "⊃", sube: "⊆", supe: "⊇", oplus: "⊕", otimes: "⊗", perp: "⊥",
  larr: "←", uarr: "↑", rarr: "→", darr: "↓", harr: "↔", spades: "♠",
  clubs: "♣", hearts: "♥", diams: "♦", check: "✓", cross: "✗", star: "★",
};

const CHAR_TO_ENTITY: Record<string, string> = Object.fromEntries(
  Object.entries(NAMED_ENTITIES).map(([name, ch]) => [ch, `&${name};`]),
);

export function encodeHtmlEntities(text: string, mode: "minimal" | "named" | "numeric" = "minimal"): string {
  return [...text]
    .map((ch) => {
      if (ch === "&") return "&amp;";
      if (ch === "<") return "&lt;";
      if (ch === ">") return "&gt;";
      if (ch === '"') return "&quot;";
      if (ch === "'") return "&#39;";
      if (mode === "named" && CHAR_TO_ENTITY[ch]) return CHAR_TO_ENTITY[ch] as string;
      if (mode !== "minimal" && (ch.codePointAt(0) as number) > 126) {
        return `&#${ch.codePointAt(0)};`;
      }
      return ch;
    })
    .join("");
}

export function decodeHtmlEntities(text: string): string {
  return text.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/g, (whole, body: string) => {
    if (body.startsWith("#x") || body.startsWith("#X")) {
      const cp = parseInt(body.slice(2), 16);
      return Number.isNaN(cp) ? whole : String.fromCodePoint(cp);
    }
    if (body.startsWith("#")) {
      const cp = parseInt(body.slice(1), 10);
      return Number.isNaN(cp) ? whole : String.fromCodePoint(cp);
    }
    return NAMED_ENTITIES[body] ?? whole;
  });
}

/* --------------------------------- Unicode -------------------------------- */

export function escapeUnicode(text: string, style: "u" | "u-brace" | "hex" = "u"): string {
  return [...text]
    .map((ch) => {
      const cp = ch.codePointAt(0) as number;
      if (cp <= 0x7e && ch !== "\\") return ch;
      if (style === "hex") return `0x${cp.toString(16).toUpperCase()}`;
      if (style === "u-brace" || cp > 0xffff) return `\\u{${cp.toString(16)}}`;
      return `\\u${cp.toString(16).padStart(4, "0")}`;
    })
    .join("");
}

export function unescapeUnicode(text: string): string {
  return text
    .replace(/\\u\{([0-9a-fA-F]+)\}/g, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\\x([0-9a-fA-F]{2})/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)));
}

export interface CodePointInfo {
  char: string;
  codePoint: number;
  hex: string;
  utf8: string;
  utf16: string;
  isSurrogatePair: boolean;
}

export function codePointInfo(text: string): CodePointInfo[] {
  const encoder = new TextEncoder();
  return [...text].map((ch) => {
    const cp = ch.codePointAt(0) as number;
    const utf8 = [...encoder.encode(ch)].map((b) => b.toString(16).padStart(2, "0").toUpperCase()).join(" ");
    const units: string[] = [];
    for (let i = 0; i < ch.length; i++) {
      units.push((ch.charCodeAt(i) as number).toString(16).padStart(4, "0").toUpperCase());
    }
    return {
      char: ch,
      codePoint: cp,
      hex: `U+${cp.toString(16).toUpperCase().padStart(4, "0")}`,
      utf8,
      utf16: units.join(" "),
      isSurrogatePair: ch.length === 2,
    };
  });
}

/* ---------------------------------- UUID ---------------------------------- */

const UUID_RE = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

export function isValidUuid(text: string): boolean {
  return UUID_RE.test(text.trim());
}

export function parseUuid(text: string): { version: number; variant: string } | null {
  const t = text.trim().toLowerCase();
  if (!UUID_RE.test(t)) return null;
  const version = parseInt((t.split("-")[2] as string)[0] as string, 16);
  const variantNibble = parseInt((t.split("-")[3] as string)[0] as string, 16);
  const variant =
    variantNibble < 8 ? "NCS" : variantNibble < 12 ? "RFC 4122" : variantNibble < 14 ? "Microsoft" : "reserved";
  return { version, variant };
}

function uuidFromBytes(bytes: Uint8Array): string {
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

export function generateUuidV4(random: (n: number) => Uint8Array): string {
  const bytes = random(16);
  bytes[6] = ((bytes[6] as number) & 0x0f) | 0x40;
  bytes[8] = ((bytes[8] as number) & 0x3f) | 0x80;
  return uuidFromBytes(bytes);
}

export function generateUuidV7(random: (n: number) => Uint8Array, nowMs: number): string {
  const bytes = random(16);
  const ts = BigInt(nowMs);
  bytes[0] = Number((ts >> 40n) & 0xffn);
  bytes[1] = Number((ts >> 32n) & 0xffn);
  bytes[2] = Number((ts >> 24n) & 0xffn);
  bytes[3] = Number((ts >> 16n) & 0xffn);
  bytes[4] = Number((ts >> 8n) & 0xffn);
  bytes[5] = Number(ts & 0xffn);
  bytes[6] = ((bytes[6] as number) & 0x0f) | 0x70;
  bytes[8] = ((bytes[8] as number) & 0x3f) | 0x80;
  return uuidFromBytes(bytes);
}

/* -------------------------------- Passwords ------------------------------- */

export type PasswordSetName = "lowercase" | "uppercase" | "digits" | "symbols";

/** Character sets offered by the password generator. */
export const PASSWORD_SETS: Record<PasswordSetName, string> = {
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{}<>?",
};

/** Visually ambiguous characters removed when `excludeAmbiguous` is on. */
export const AMBIGUOUS_CHARS = "0O1lI";

export interface PasswordOptions {
  /** Desired length. Must be a positive integer (the UI enforces 4–128). */
  length: number;
  lowercase: boolean;
  uppercase: boolean;
  digits: boolean;
  symbols: boolean;
  /** Remove 0/O, 1/l/I from every enabled set. */
  excludeAmbiguous: boolean;
  /** Guarantee at least one character from each enabled set. */
  requireEachSet: boolean;
}

export const DEFAULT_PASSWORD_OPTIONS: PasswordOptions = {
  length: 20,
  lowercase: true,
  uppercase: true,
  digits: true,
  symbols: true,
  excludeAmbiguous: false,
  requireEachSet: true,
};

type RandomSource = (n: number) => Uint8Array;

function defaultRandom(n: number): Uint8Array {
  return globalThis.crypto.getRandomValues(new Uint8Array(n));
}

function setChars(name: PasswordSetName, excludeAmbiguous: boolean): string {
  const chars = PASSWORD_SETS[name];
  if (!excludeAmbiguous) return chars;
  return [...chars].filter((ch) => !AMBIGUOUS_CHARS.includes(ch)).join("");
}

/** The enabled character sets after ambiguous-character filtering. */
export function passwordSets(options: PasswordOptions): string[] {
  const names: PasswordSetName[] = ["lowercase", "uppercase", "digits", "symbols"];
  return names
    .filter((name) => options[name])
    .map((name) => setChars(name, options.excludeAmbiguous))
    .filter((chars) => chars.length > 0);
}

/** The combined character pool passwords are drawn from. */
export function passwordPool(options: PasswordOptions): string {
  return passwordSets(options).join("");
}

/**
 * Uniformly random index in [0, max) via rejection sampling on single
 * bytes: bytes at or above the largest multiple of `max` that fits in a
 * byte are discarded, so no residue class is favoured (no modulo bias).
 */
export function randomIndex(max: number, random: RandomSource): number {
  if (!Number.isInteger(max) || max < 1 || max > 256) {
    throw new RangeError("max must be an integer between 1 and 256");
  }
  const limit = 256 - (256 % max);
  for (;;) {
    const byte = (random(1) as Uint8Array)[0] as number;
    if (byte < limit) return byte % max;
  }
}

/**
 * Generates one password. Randomness defaults to crypto.getRandomValues;
 * tests inject a scripted source. Throws when no character set is
 * enabled, the length is not a positive integer, or `requireEachSet`
 * cannot be honoured because the length is below the number of sets.
 */
export function generatePassword(
  options: PasswordOptions,
  random: RandomSource = defaultRandom,
): string {
  const sets = passwordSets(options);
  if (sets.length === 0) {
    throw new Error("At least one character set must be enabled");
  }
  if (!Number.isInteger(options.length) || options.length < 1) {
    throw new RangeError("length must be a positive integer");
  }
  if (options.requireEachSet && options.length < sets.length) {
    throw new Error("length is too short to include every enabled character set");
  }
  const pool = sets.join("");
  const chars: string[] = [];
  if (options.requireEachSet) {
    for (const set of sets) {
      chars.push(set[randomIndex(set.length, random)] as string);
    }
  }
  while (chars.length < options.length) {
    chars.push(pool[randomIndex(pool.length, random)] as string);
  }
  // Fisher–Yates shuffle so the guaranteed characters are not at fixed
  // positions.
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1, random);
    const tmp = chars[i] as string;
    chars[i] = chars[j] as string;
    chars[j] = tmp;
  }
  return chars.join("");
}

/** Entropy of a uniformly drawn password: length × log2(pool size). */
export function entropyBits(poolSize: number, length: number): number {
  if (poolSize <= 1 || length <= 0) return 0;
  return length * Math.log2(poolSize);
}

export type PasswordStrength = "weak" | "fair" | "strong" | "excellent";

/**
 * Labels for entropyBits() values. Thresholds: under 50 bits is weak,
 * 50–74 fair, 75–99 strong, 100 or more excellent.
 */
export function passwordStrength(bits: number): PasswordStrength {
  if (bits < 50) return "weak";
  if (bits < 75) return "fair";
  if (bits < 100) return "strong";
  return "excellent";
}

/* ----------------------------------- JWT ---------------------------------- */

export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  /** Standard claims converted to ISO strings when present. */
  times: { exp?: string; iat?: string; nbf?: string };
}

/** Decodes a JWT without verifying the signature (decoding is not verification). */
export function decodeJwt(token: string): DecodedJwt {
  const parts = token.trim().split(".");
  if (parts.length !== 3) throw new Error("A JWT has exactly 3 dot-separated parts");
  const parse = (part: string, label: string): Record<string, unknown> => {
    try {
      return JSON.parse(decodeBase64Text(part)) as Record<string, unknown>;
    } catch {
      throw new Error(`The ${label} is not valid Base64URL-encoded JSON`);
    }
  };
  const header = parse(parts[0] as string, "header");
  const payload = parse(parts[1] as string, "payload");
  const iso = (v: unknown) =>
    typeof v === "number" ? new Date(v * 1000).toISOString() : undefined;
  const times: DecodedJwt["times"] = {};
  const exp = iso(payload["exp"]);
  const iat = iso(payload["iat"]);
  const nbf = iso(payload["nbf"]);
  if (exp) times.exp = exp;
  if (iat) times.iat = iat;
  if (nbf) times.nbf = nbf;
  return { header, payload, signature: parts[2] as string, times };
}

/* ---------------------------------- Minify -------------------------------- */

/** Conservative CSS minifier: strips comments and collapses whitespace.
 * Does not rewrite values, so it cannot change rendering semantics. */
export function minifyCss(css: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>~+])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
}

/** Conservative HTML minifier: strips comments and collapses whitespace
 * between tags. pre/textarea/script/style contents are left untouched. */
export function minifyHtml(html: string): string {
  const protectedBlocks: string[] = [];
  const stash = (match: string) => {
    protectedBlocks.push(match);
    return `\u0000${protectedBlocks.length - 1}\u0000`;
  };
  let out = html.replace(/<(pre|textarea|script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, stash);
  out = out.replace(/<!--[\s\S]*?-->/g, "").replace(/>\s+</g, "><").replace(/\s{2,}/g, " ").trim();
  return out.replace(/\u0000(\d+)\u0000/g, (_, i: string) => protectedBlocks[Number(i)] as string);
}
