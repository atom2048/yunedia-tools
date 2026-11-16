// yunedia-tools-live: Phase 6 server for Yunedia Tools.
// - Schedule coordination (ScheduleEvent Durable Object)
// - Realtime rooms: WebRTC signaling + chat relay (Room Durable Object)
// - Creation caps (Guard Durable Object)
// Design and threat model: docs/PHASE6_SAFETY.md
// This worker never logs message contents, file data, SDP/ICE payloads or
// location data.

const ORIGIN_PATTERNS = [
  /^https:\/\/([a-z0-9-]+\.)?yunedia\.com$/,
  /^https:\/\/yunedia-tools-[a-z0-9-]+\.quest-live\.workers\.dev$/,
];
const ROOM_APPS = { file: 2, chat: 20, camera: 5, location: 10 };
const ROOM_CODE_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
const SCHEDULE_TTL_MS = 90 * 24 * 3600 * 1000;
const GUARD_CAPS = { schedule: 2000, room: 5000 };
// Per-IP daily caps (H1): the global caps above are only an outer bound.
// Without a per-IP bound, one scripted client (the Origin check means
// nothing outside a browser) could burn the whole day's global quota and
// deny creation to everyone. IPs are never stored or logged raw: the
// Guard keys its counters by a truncated salted SHA-256 of the IP.
const GUARD_IP_CAPS = { schedule: 50, room: 50 };
// Q3 audit: this salt is a hard-coded, non-secret constant, so the
// bucket key is pseudonymisation, not anonymisation — anyone with
// this source can brute-force the IPv4 space (2^32 hashes) and map a
// stored bucket back to an IP. The worker prefers the GUARD_IP_SALT
// secret binding when one is configured (see guardCheck/ipBucketKey):
// setting a real secret makes the buckets non-reversible and rotating
// it simply resets the daily buckets. Until then, treat stored Guard
// keys as IP-equivalent for retention purposes (they are purged
// daily — see the Guard class).
const IP_HASH_SALT = "yunedia-tools-live:guard:v1";
// Per-connection signaling rate limit (M1). Legitimate WebRTC setup is a
// handful of SDP/ICE messages; 120/min is far above real traffic.
const SIGNAL_LIMIT_PER_MINUTE = 120;
// Signal-limit trips inside one minute before the connection is closed
// with 4408 (the chat path's rate-limit close code). Earlier trips only
// drop the message and warn.
const SIGNAL_MAX_TRIPS = 3;
const MAX_BODY = 65536;
const MAX_WS_MESSAGE = 65536;
const utf8Encoder = new TextEncoder();

function originAllowed(origin) {
  return typeof origin === "string" && ORIGIN_PATTERNS.some((re) => re.test(origin));
}

function corsHeaders(request) {
  const origin = request.headers.get("Origin") || "";
  const headers = { "Vary": "Origin" };
  if (originAllowed(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

function json(request, data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "X-Content-Type-Options": "nosniff",
      ...corsHeaders(request),
      ...extraHeaders,
    },
  });
}

async function readJsonBody(request) {
  const text = await request.text();
  // Q3: measure the cap in UTF-8 bytes, not UTF-16 code units (the
  // same class of bug as M3): a 65,536-unit body of 3-byte characters
  // is ~192 KB on the wire and used to pass this check.
  if (utf8Encoder.encode(text).length > MAX_BODY) throw new Error("body too large");
  return JSON.parse(text);
}

function isStr(v, max) {
  return typeof v === "string" && v.length >= 1 && v.length <= max;
}

function randomBase32(bytes) {
  const alphabet = "abcdefghijklmnopqrstuvwxyz234567";
  let out = "";
  for (const b of bytes) out += alphabet[b % 32];
  return out;
}

function randomRoomCode() {
  const bytes = new Uint8Array(10);
  crypto.getRandomValues(bytes);
  let out = "";
  for (const b of bytes) out += ROOM_CODE_ALPHABET[b % ROOM_CODE_ALPHABET.length];
  return out;
}

// Privacy-preserving bucket key for the per-IP Guard caps: truncated
// SHA-256 of salt + CF-Connecting-IP. The client IP comes from
// CF-Connecting-IP only — the header Cloudflare's edge sets (and
// overwrites) on every request; X-Forwarded-For is never trusted
// because a direct client could spoof it. The raw IP is used only to
// compute this hash inside the worker and is never passed on, stored
// or logged. A missing IP falls into one shared "unknown" bucket
// (fail safe: the per-IP cap still applies to that bucket, it does
// not fail open). The salt is the GUARD_IP_SALT secret binding when
// configured, else the non-secret default constant (see the note at
// IP_HASH_SALT for what that means for reversibility).
async function ipBucketKey(request, env) {
  const ip = request.headers.get("CF-Connecting-IP");
  if (!ip) return "unknown";
  const salt = (env && env.GUARD_IP_SALT) || IP_HASH_SALT;
  const digest = await crypto.subtle.digest(
    "SHA-256",
    utf8Encoder.encode(`${salt}:${ip}`),
  );
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 16);
}

// ---------------------------------------------------------------- Guard DO
// Two counters per kind per UTC day: a global outer bound and a per-IP
// bucket (keyed by the salted hash from ipBucketKey, never a raw IP).
// The response reports which limit was hit ("global" or "ip").
// Retention (Q3): day keys are only ever read for the current day, so
// the first check of a new UTC day purges every older count: key —
// before this, the single global Guard object accumulated one key per
// distinct IP bucket per day, forever. The purge is best-effort: a
// failure never blocks or fails the cap check itself.
export class Guard {
  constructor(state) {
    this.state = state;
  }
  async purgeStaleDays(day) {
    try {
      const marker = await this.state.storage.get("meta:lastPurgeDay");
      if (marker === day) return;
      // Paginate with startAfter (the DO storage list contract); the
      // marker key sorts under "meta:", outside the "count:" prefix.
      let startAfter;
      do {
        const page = await this.state.storage.list({ prefix: "count:", startAfter, limit: 1000 });
        const keys = [...page.keys()];
        const stale = keys.filter((key) => key.split(":")[1] !== day);
        for (let i = 0; i < stale.length; i += 128) {
          await this.state.storage.delete(stale.slice(i, i + 128));
        }
        startAfter = page.size === 1000 ? keys[keys.length - 1] : undefined;
      } while (startAfter !== undefined);
      await this.state.storage.put("meta:lastPurgeDay", day);
    } catch {
      // Retention hygiene only — never fail a cap check over it.
    }
  }
  async fetch(request) {
    const { kind, ip } = await request.json();
    const day = new Date().toISOString().slice(0, 10);
    await this.purgeStaleDays(day);
    const globalKey = `count:${day}:${kind}`;
    const ipKey = `count:${day}:${kind}:ip:${ip || "unknown"}`;
    const [globalCount, ipCount] = await Promise.all([
      this.state.storage.get(globalKey),
      this.state.storage.get(ipKey),
    ]);
    if ((globalCount || 0) >= (GUARD_CAPS[kind] || 1000)) {
      return Response.json({ allowed: false, limit: "global" });
    }
    if ((ipCount || 0) >= (GUARD_IP_CAPS[kind] || 50)) {
      return Response.json({ allowed: false, limit: "ip" });
    }
    await this.state.storage.put({
      [globalKey]: (globalCount || 0) + 1,
      [ipKey]: (ipCount || 0) + 1,
    });
    return Response.json({ allowed: true });
  }
}

// Returns { allowed, limit? } where limit is "global" or "ip" when denied.
async function guardCheck(env, kind, request) {
  const stub = env.GUARD.get(env.GUARD.idFromName("global"));
  const res = await stub.fetch("https://do/check", {
    method: "POST",
    body: JSON.stringify({ kind, ip: await ipBucketKey(request, env) }),
  });
  return res.json();
}

// ---------------------------------------------------------- ScheduleEvent DO
export class ScheduleEvent {
  constructor(state) {
    this.state = state;
  }
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/create" && request.method === "POST") {
      const body = await request.json();
      const meta = {
        title: body.title,
        organizerName: body.organizerName || "",
        slots: body.slots,
        createdAt: Date.now(),
        expiresAt: Date.now() + SCHEDULE_TTL_MS,
      };
      await this.state.storage.put("meta", meta);
      await this.state.storage.setAlarm(meta.expiresAt);
      return Response.json({ ok: true, expiresAt: meta.expiresAt });
    }
    if (url.pathname === "/get" && request.method === "GET") {
      const meta = await this.state.storage.get("meta");
      if (!meta) return Response.json({ error: "not found" }, { status: 404 });
      const entries = await this.state.storage.list({ prefix: "resp:" });
      const responses = [...entries.values()].sort((a, b) => a.updatedAt - b.updatedAt);
      return Response.json({ ...meta, responses });
    }
    if (url.pathname === "/respond" && request.method === "POST") {
      const meta = await this.state.storage.get("meta");
      if (!meta) return Response.json({ error: "not found" }, { status: 404 });
      const body = await request.json();
      const name = body.name;
      const marks = body.marks;
      if (!isStr(name, 30) || typeof marks !== "object" || marks === null) {
        return Response.json({ error: "invalid" }, { status: 400 });
      }
      const clean = {};
      for (const [k, v] of Object.entries(marks)) {
        const idx = Number(k);
        if (!Number.isInteger(idx) || idx < 0 || idx >= meta.slots.length) {
          return Response.json({ error: "invalid slot" }, { status: 400 });
        }
        if (v !== 0 && v !== 1 && v !== 2) {
          return Response.json({ error: "invalid mark" }, { status: 400 });
        }
        clean[idx] = v;
      }
      const count = (await this.state.storage.list({ prefix: "resp:" })).size;
      const key = `resp:${name}`;
      const existing = await this.state.storage.get(key);
      if (!existing && count >= 200) {
        return Response.json({ error: "too many responses" }, { status: 429 });
      }
      await this.state.storage.put(key, { name, marks: clean, updatedAt: Date.now() });
      return Response.json({ ok: true });
    }
    return new Response("not found", { status: 404 });
  }
  async alarm() {
    await this.state.storage.deleteAll();
  }
}

// ------------------------------------------------------------------- Room DO
export class Room {
  constructor(state) {
    this.state = state;
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/init" && request.method === "POST") {
      // M2: never silently overwrite a live room on a code collision.
      // The worker retries with a fresh code when it sees this 409.
      // An expired meta (alarm not yet fired) may be replaced.
      const existing = await this.state.storage.get("meta");
      if (existing && Date.now() < existing.expiresAt) {
        return Response.json({ error: "room code already in use" }, { status: 409 });
      }
      const body = await request.json();
      const meta = {
        app: body.app,
        createdAt: Date.now(),
        expiresAt: Date.now() + body.ttlMinutes * 60000,
        hostGoneAt: 0,
      };
      await this.state.storage.put("meta", meta);
      await this.state.storage.setAlarm(meta.expiresAt);
      return Response.json({ ok: true, expiresAt: meta.expiresAt });
    }
    if (request.headers.get("Upgrade") === "websocket") {
      const meta = await this.state.storage.get("meta");
      if (!meta || Date.now() > meta.expiresAt) {
        return new Response("room not found or expired", { status: 404 });
      }
      const role = url.searchParams.get("role") === "host" ? "host" : "guest";
      const name = (url.searchParams.get("name") || "").slice(0, 30);
      const sockets = this.state.getWebSockets();
      const maxPeers = ROOM_APPS[meta.app] || 2;
      if (sockets.length >= maxPeers) {
        return new Response("room is full", { status: 429 });
      }
      const hasHost = sockets.some((ws) => {
        const a = ws.deserializeAttachment();
        return a && a.role === "host";
      });
      if (role === "host" && hasHost) {
        return new Response("room already has a host", { status: 409 });
      }
      if (role === "guest" && !hasHost && meta.app !== "chat") {
        return new Response("host is not connected yet", { status: 403 });
      }
      const pair = new WebSocketPair();
      const id = crypto.randomUUID().slice(0, 8);
      this.state.acceptWebSocket(pair[1]);
      pair[1].serializeAttachment({ id, role, name, msgs: [], sig: [] });
      const peers = this.state.getWebSockets()
        .filter((ws) => ws !== pair[1])
        .map((ws) => {
          const a = ws.deserializeAttachment();
          return a ? a.id : "";
        })
        .filter(Boolean);
      pair[1].send(JSON.stringify({
        type: "joined", id, peers, hostPresent: role === "host" || hasHost,
      }));
      if (meta.app === "chat") {
        const history = (await this.state.storage.get("chatlog")) || [];
        pair[1].send(JSON.stringify({ type: "history", messages: history }));
      }
      for (const ws of this.state.getWebSockets()) {
        if (ws !== pair[1]) {
          try { ws.send(JSON.stringify({ type: "peer-joined", id })); } catch {}
        }
      }
      return new Response(null, { status: 101, webSocket: pair[0] });
    }
    return new Response("not found", { status: 404 });
  }

  async webSocketMessage(ws, message) {
    // M3: enforce the 64 KB cap in UTF-8 bytes, not UTF-16 code units —
    // a 65,536-unit string of 3-byte characters is ~196 KB on the wire.
    let byteLength;
    if (typeof message === "string") {
      byteLength = utf8Encoder.encode(message).length;
    } else if (message instanceof ArrayBuffer) {
      byteLength = message.byteLength;
    } else if (ArrayBuffer.isView(message)) {
      byteLength = message.byteLength;
    } else {
      ws.close(4409, "unsupported message");
      return;
    }
    if (byteLength > MAX_WS_MESSAGE) {
      ws.close(4409, "message too large");
      return;
    }
    // The protocol is JSON text only; binary frames carry no meaning and
    // are dropped (after the size check above, so oversize binary frames
    // are still rejected with 4409).
    if (typeof message !== "string") return;
    let msg;
    try { msg = JSON.parse(message); } catch { return; }
    const me = ws.deserializeAttachment();
    if (!me) return;
    const meta = await this.state.storage.get("meta");
    if (!meta) { ws.close(4404, "room gone"); return; }

    if (msg.type === "ping") {
      ws.send(JSON.stringify({ type: "pong" }));
      return;
    }
    if (msg.type === "signal") {
      // M1: per-connection rate limit, same rolling-window pattern as the
      // chat path below. Policy on exceeding: drop the message and send
      // an error frame; only sustained abuse closes the connection — a
      // third trip inside the same minute closes with 4408, mirroring
      // the chat path's rate-limit close code.
      const now = Date.now();
      me.sig = (me.sig || []).filter((t) => now - t < 60000);
      if (me.sig.length >= SIGNAL_LIMIT_PER_MINUTE) {
        if (me.sigTripAt && now - me.sigTripAt < 60000) {
          me.sigTrips = (me.sigTrips || 0) + 1;
        } else {
          me.sigTrips = 1;
        }
        me.sigTripAt = now;
        ws.serializeAttachment(me);
        ws.send(JSON.stringify({ type: "error", message: "signal rate limit" }));
        if (me.sigTrips >= SIGNAL_MAX_TRIPS) ws.close(4408, "rate limit");
        return;
      }
      me.sig.push(now);
      ws.serializeAttachment(me);
      const out = JSON.stringify({ type: "signal", from: me.id, data: msg.data });
      for (const other of this.state.getWebSockets()) {
        if (other === ws) continue;
        const a = other.deserializeAttachment();
        if (msg.to && (!a || a.id !== msg.to)) continue;
        try { other.send(out); } catch {}
      }
      return;
    }
    if (msg.type === "chat" && meta.app === "chat") {
      const text = typeof msg.text === "string" ? msg.text.slice(0, 2000) : "";
      if (!text) return;
      const now = Date.now();
      me.msgs = (me.msgs || []).filter((t) => now - t < 60000);
      if (me.msgs.length >= 30) {
        ws.send(JSON.stringify({ type: "error", message: "rate limit" }));
        ws.close(4408, "rate limit");
        return;
      }
      me.msgs.push(now);
      ws.serializeAttachment(me);
      const entry = { from: me.name || "guest", text, ts: now };
      const history = (await this.state.storage.get("chatlog")) || [];
      history.push(entry);
      while (history.length > 100) history.shift();
      await this.state.storage.put("chatlog", history);
      const out = JSON.stringify({ type: "chat", ...entry });
      for (const other of this.state.getWebSockets()) {
        try { other.send(out); } catch {}
      }
      return;
    }
  }

  async webSocketClose(ws) {
    const me = ws.deserializeAttachment();
    if (!me) return;
    for (const other of this.state.getWebSockets()) {
      if (other === ws) continue;
      try { other.send(JSON.stringify({ type: "peer-left", id: me.id })); } catch {}
    }
    if (me.role === "host") {
      const meta = await this.state.storage.get("meta");
      if (meta && meta.app !== "chat") {
        meta.hostGoneAt = Date.now();
        await this.state.storage.put("meta", meta);
        const when = Math.min(meta.expiresAt, meta.hostGoneAt + 60000);
        await this.state.storage.setAlarm(when);
      }
    }
  }

  async webSocketError(ws) {
    try { ws.close(1011, "error"); } catch {}
  }

  async alarm() {
    const meta = await this.state.storage.get("meta");
    if (!meta) { await this.state.storage.deleteAll(); return; }
    const now = Date.now();
    const hostGoneExpired = meta.app !== "chat" && meta.hostGoneAt &&
      now >= meta.hostGoneAt + 60000;
    if (now >= meta.expiresAt || hostGoneExpired) {
      for (const ws of this.state.getWebSockets()) {
        try { ws.close(4400, "room expired"); } catch {}
      }
      await this.state.storage.deleteAll();
      return;
    }
    const next = meta.hostGoneAt && meta.app !== "chat"
      ? Math.min(meta.expiresAt, meta.hostGoneAt + 60000)
      : meta.expiresAt;
    await this.state.storage.setAlarm(next);
  }
}

// ------------------------------------------------------------------- Worker
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS" && url.pathname.startsWith("/api/")) {
      return new Response(null, {
        status: 204,
        headers: {
          ...corsHeaders(request),
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
        },
      });
    }

    if (url.pathname === "/" && request.method === "GET") {
      return new Response("yunedia-tools-live", { status: 200 });
    }

    // ---- region gate for advertising
    // Ads are never loaded in the EEA, the UK or Switzerland (consent-required
    // regions; this site shows no consent banner by design). The country comes
    // from Cloudflare's edge data; no visitor data is stored or logged.
    if (url.pathname === "/api/region" && request.method === "GET") {
      const NO_ADS = new Set([
        "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
        "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK",
        "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
      ]);
      const country = (request.cf && request.cf.country) || "";
      return json(request, { country, adsAllowed: !NO_ADS.has(country) }, 200, {
        "Cache-Control": "private, no-store",
      });
    }

    // ---- schedule
    if (url.pathname === "/api/schedule" && request.method === "POST") {
      if (!originAllowed(request.headers.get("Origin"))) {
        return json(request, { error: "origin not allowed" }, 403);
      }
      let body;
      try { body = await readJsonBody(request); } catch {
        return json(request, { error: "invalid body" }, 400);
      }
      const title = body.title;
      const slots = body.slots;
      const organizerName = body.organizerName || "";
      if (!isStr(title, 100) || !Array.isArray(slots) ||
          slots.length < 1 || slots.length > 50 ||
          !slots.every((s) => isStr(s, 40) && !Number.isNaN(Date.parse(s))) ||
          !(organizerName === "" || isStr(organizerName, 30))) {
        return json(request, { error: "invalid event" }, 400);
      }
      const guard = await guardCheck(env, "schedule", request);
      if (!guard.allowed) {
        return json(request, {
          error: "daily creation limit",
          limit: guard.limit || "global",
        }, 429);
      }
      const bytes = new Uint8Array(26);
      crypto.getRandomValues(bytes);
      const id = randomBase32(bytes);
      const stub = env.SCHEDULE.get(env.SCHEDULE.idFromName(id));
      const res = await stub.fetch("https://do/create", {
        method: "POST",
        body: JSON.stringify({ title, slots, organizerName }),
      });
      const data = await res.json();
      return json(request, { id, expiresAt: data.expiresAt }, 201);
    }

    const scheduleMatch = url.pathname.match(/^\/api\/schedule\/([a-z2-7]{26})$/);
    if (scheduleMatch && request.method === "GET") {
      const stub = env.SCHEDULE.get(env.SCHEDULE.idFromName(scheduleMatch[1]));
      const res = await stub.fetch("https://do/get");
      const data = await res.json();
      if (res.status === 404) return json(request, { error: "not found" }, 404);
      return json(request, data);
    }
    const respondMatch = url.pathname.match(/^\/api\/schedule\/([a-z2-7]{26})\/respond$/);
    if (respondMatch && request.method === "POST") {
      if (!originAllowed(request.headers.get("Origin"))) {
        return json(request, { error: "origin not allowed" }, 403);
      }
      let body;
      try { body = await readJsonBody(request); } catch {
        return json(request, { error: "invalid body" }, 400);
      }
      const stub = env.SCHEDULE.get(env.SCHEDULE.idFromName(respondMatch[1]));
      const res = await stub.fetch("https://do/respond", {
        method: "POST",
        body: JSON.stringify(body),
      });
      const data = await res.json();
      return json(request, data, res.status);
    }

    // ---- rooms
    if (url.pathname === "/api/rooms" && request.method === "POST") {
      if (!originAllowed(request.headers.get("Origin"))) {
        return json(request, { error: "origin not allowed" }, 403);
      }
      let body;
      try { body = await readJsonBody(request); } catch {
        return json(request, { error: "invalid body" }, 400);
      }
      const app = body.app;
      const ttlMinutes = body.ttlMinutes;
      if (!Object.hasOwn(ROOM_APPS, app) ||
          ![15, 30, 60, 120, 1440].includes(ttlMinutes) ||
          (app === "file" && ttlMinutes !== 30) ||
          (app !== "chat" && ttlMinutes > 60)) {
        return json(request, { error: "invalid room" }, 400);
      }
      const guard = await guardCheck(env, "room", request);
      if (!guard.allowed) {
        return json(request, {
          error: "daily creation limit",
          limit: guard.limit || "global",
        }, 429);
      }
      // M2: on a code collision the Room DO answers 409; re-roll with a
      // fresh code, up to 3 attempts. The Guard quota is consumed once,
      // before this loop, not per attempt.
      let created = null;
      for (let attempt = 0; attempt < 3 && !created; attempt++) {
        const code = randomRoomCode();
        const stub = env.ROOM.get(env.ROOM.idFromName(code));
        const res = await stub.fetch("https://do/init", {
          method: "POST",
          body: JSON.stringify({ app, ttlMinutes }),
        });
        if (res.status === 409) continue;
        const data = await res.json();
        created = { code, expiresAt: data.expiresAt };
      }
      if (!created) {
        return json(request, { error: "could not allocate a room code" }, 503);
      }
      return json(request, created, 201);
    }

    const wsMatch = url.pathname.match(/^\/ws\/room\/([a-z2-9]{10})$/);
    if (wsMatch && request.headers.get("Upgrade") === "websocket") {
      if (!originAllowed(request.headers.get("Origin"))) {
        return new Response("origin not allowed", { status: 403 });
      }
      const stub = env.ROOM.get(env.ROOM.idFromName(wsMatch[1]));
      return stub.fetch(request);
    }

    return new Response("not found", { status: 404 });
  },
};
