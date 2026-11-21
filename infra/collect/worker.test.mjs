import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";

import worker, { resetRateLimitState } from "./worker.js";

// The rate-limit budgets are module-level isolate state; reset them
// before every test so cases stay independent.
beforeEach(() => {
  resetRateLimitState();
});

// ---------------------------------------------------------------------------
// In-memory fake D1.
// Supports exactly the statement shapes the worker issues:
//   1. INSERT INTO daily_events ... ON CONFLICT ... count = count + 1
//   2. INSERT INTO episode_days ... ON CONFLICT ... MAX(successful, ...)
//   3. DELETE FROM episode_days WHERE day < date('now')
//   4. SELECT ... FROM daily_events WHERE (day = ? AND tool = ? AND ...)
//      OR ... — the dimension-ceiling count lookup
// Any other SQL throws, so tests cannot silently pass against
// unimplemented behaviour.
// ---------------------------------------------------------------------------

const DAILY_RE = /^INSERT INTO daily_events \(day, tool, app, event, locale, device, count\) VALUES \(\?, \?, \?, \?, \?, \?, 1\) ON CONFLICT \(day, tool, app, event, locale, device\) DO UPDATE SET count = count \+ 1$/;
const EPISODE_RE = /^INSERT INTO episode_days \(day, ep_hash, successful\) VALUES \(\?, \?, \?\) ON CONFLICT \(day, ep_hash\) DO UPDATE SET successful = MAX\(successful, excluded\.successful\)$/;
const PURGE_SQL = "DELETE FROM episode_days WHERE day < date('now')";
const DIMENSION_SELECT_RE = /^SELECT tool, app, event, locale, device, count FROM daily_events WHERE \(day = \? AND tool = \? AND app = \? AND event = \? AND locale = \? AND device = \?\)( OR \(day = \? AND tool = \? AND app = \? AND event = \? AND locale = \? AND device = \?\))*$/;

class FakeStatement {
  constructor(db, sql, values = []) {
    this.db = db;
    this.sql = sql;
    this.values = values;
  }

  bind(...values) {
    return new FakeStatement(this.db, this.sql, values);
  }

  async run() {
    this.db._apply(this.sql, this.values);
    return { success: true, meta: {} };
  }

  async all() {
    if (DIMENSION_SELECT_RE.test(this.sql)) {
      return {
        results: this.db._selectDimensions(this.sql, this.values),
        success: true,
        meta: {},
      };
    }
    this.db._apply(this.sql, this.values);
    return { results: [], success: true, meta: {} };
  }
}

class FakeD1 {
  constructor() {
    // key -> row object
    this.daily_events = new Map();
    this.episode_days = new Map();
    this.tables = { daily_events: this.daily_events, episode_days: this.episode_days };
    this.batchCalls = 0;
  }

  prepare(sql) {
    return new FakeStatement(this, sql);
  }

  async batch(statements) {
    this.batchCalls += 1;
    const results = [];
    for (const stmt of statements) {
      this._apply(stmt.sql, stmt.values);
      results.push({ success: true, meta: {} });
    }
    return results;
  }

  _apply(sql, values) {
    if (DAILY_RE.test(sql)) {
      const [day, tool, app, event, locale, device] = values;
      const key = [day, tool, app, event, locale, device].join("\0");
      const existing = this.daily_events.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        this.daily_events.set(key, { day, tool, app, event, locale, device, count: 1 });
      }
      return;
    }
    if (EPISODE_RE.test(sql)) {
      const [day, ep_hash, successful] = values;
      const key = [day, ep_hash].join("\0");
      const existing = this.episode_days.get(key);
      if (existing) {
        existing.successful = Math.max(existing.successful, successful);
      } else {
        this.episode_days.set(key, { day, ep_hash, successful });
      }
      return;
    }
    if (sql === PURGE_SQL) {
      const today = new Date().toISOString().slice(0, 10);
      for (const [key, row] of [...this.episode_days.entries()]) {
        if (row.day < today) this.episode_days.delete(key);
      }
      return;
    }
    throw new Error(`FakeD1: unsupported SQL: ${sql}`);
  }

  _selectDimensions(sql, values) {
    const clauseCount = (sql.match(/\(day = \?/g) || []).length;
    if (values.length !== clauseCount * 6) {
      throw new Error("FakeD1: dimension select parameter count mismatch");
    }
    const rows = [];
    for (let i = 0; i < clauseCount; i += 1) {
      const [day, tool, app, event, locale, device] = values.slice(
        i * 6,
        i * 6 + 6,
      );
      const row = this.daily_events.get(
        [day, tool, app, event, locale, device].join("\0"),
      );
      if (row) {
        rows.push({
          tool: row.tool,
          app: row.app,
          event: row.event,
          locale: row.locale,
          device: row.device,
          count: row.count,
        });
      }
    }
    return rows;
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const EP = "0123456789abcdef0123456789abcdef";
const EP2 = "fedcba9876543210fedcba9876543210";

function today() {
  return new Date().toISOString().slice(0, 10);
}

function expectedEpHash(ep) {
  return createHash("sha256").update(today() + ep, "utf8").digest("hex");
}

function envelope(overrides = {}) {
  return {
    v: 1,
    ep: EP,
    device: "desktop",
    locale: "en",
    events: [{ tool: "calculator", event: "tool_started" }],
    ...overrides,
  };
}

function makeCtx() {
  return {
    promises: [],
    waitUntil(promise) {
      this.promises.push(promise);
    },
  };
}

function makeEnv() {
  return { DB: new FakeD1() };
}

function post(env, body, { path = "/e", headers = {}, ctx = makeCtx() } = {}) {
  const text = typeof body === "string" ? body : JSON.stringify(body);
  const request = new Request(`https://collect.yunedia.com${path}`, {
    method: "POST",
    headers: { "content-type": "text/plain", ...headers },
    body: text,
  });
  return worker.fetch(request, env, ctx);
}

function dailyRows(db) {
  return [...db.daily_events.values()];
}

function episodeRows(db) {
  return [...db.episode_days.values()];
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

test("valid envelope with started+completed stores 2 rows and a successful episode", async () => {
  const env = makeEnv();
  const res = await post(
    env,
    envelope({
      events: [
        { tool: "calculator", event: "tool_started" },
        { tool: "calculator", event: "tool_completed" },
      ],
    }),
  );
  assert.equal(res.status, 204);
  assert.equal(await res.text(), "");

  const rows = dailyRows(env.DB).sort((a, b) => a.event.localeCompare(b.event));
  assert.equal(rows.length, 2);
  assert.deepEqual(rows, [
    {
      day: today(),
      tool: "calculator",
      app: "calc",
      event: "tool_completed",
      locale: "en",
      device: "desktop",
      count: 1,
    },
    {
      day: today(),
      tool: "calculator",
      app: "calc",
      event: "tool_started",
      locale: "en",
      device: "desktop",
      count: 1,
    },
  ]);

  const episodes = episodeRows(env.DB);
  assert.equal(episodes.length, 1);
  assert.deepEqual(episodes[0], {
    day: today(),
    ep_hash: expectedEpHash(EP),
    successful: 1,
  });
});

test("same envelope sent twice increments counts but keeps one episode row", async () => {
  const env = makeEnv();
  const body = envelope({
    events: [
      { tool: "calculator", event: "tool_started" },
      { tool: "calculator", event: "tool_completed" },
    ],
  });
  assert.equal((await post(env, body)).status, 204);
  assert.equal((await post(env, body)).status, 204);

  const rows = dailyRows(env.DB);
  assert.equal(rows.length, 2);
  for (const row of rows) assert.equal(row.count, 2);
  assert.equal(episodeRows(env.DB).length, 1);
  assert.equal(episodeRows(env.DB)[0].successful, 1);
});

test("started-only episode is successful=0 and a later completion upgrades it to 1", async () => {
  const env = makeEnv();
  assert.equal(
    (await post(env, envelope({ events: [{ tool: "calculator", event: "tool_started" }] }))).status,
    204,
  );
  assert.equal(episodeRows(env.DB).length, 1);
  assert.equal(episodeRows(env.DB)[0].successful, 0);

  assert.equal(
    (await post(env, envelope({ events: [{ tool: "calculator", event: "tool_completed" }] }))).status,
    204,
  );
  assert.equal(episodeRows(env.DB).length, 1);
  assert.equal(episodeRows(env.DB)[0].successful, 1);
});

test("invalid tool, malformed tool and unknown event are dropped; valid events are stored", async () => {
  const env = makeEnv();
  const res = await post(
    env,
    envelope({
      events: [
        { tool: "nope", event: "tool_started" },
        { tool: "Bad Tool!", event: "tool_started" },
        { tool: "calculator", event: "tool_exploded" },
        { tool: "calculator", event: "tool_started" },
      ],
    }),
  );
  assert.equal(res.status, 204);
  const rows = dailyRows(env.DB);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].tool, "calculator");
  assert.equal(rows[0].event, "tool_started");
  assert.equal(rows[0].count, 1);
  assert.equal(episodeRows(env.DB).length, 1);
  assert.equal(episodeRows(env.DB)[0].successful, 0);
});

test("bad ep, v=2, bad device and bad locale each store nothing", async () => {
  const cases = [
    ["bad ep", envelope({ ep: "not-32-hex" })],
    ["short ep", envelope({ ep: "abcd1234" })],
    ["uppercase ep", envelope({ ep: "0123456789ABCDEF0123456789ABCDEF" })],
    ["v=2", envelope({ v: 2 })],
    ["bad device", envelope({ device: "watch" })],
    ["bad locale xx-YY", envelope({ locale: "xx-YY" })],
    ["bad locale pt-PT", envelope({ locale: "pt-PT" })],
  ];
  for (const [name, body] of cases) {
    const env = makeEnv();
    const res = await post(env, body);
    assert.equal(res.status, 204, name);
    assert.equal(env.DB.daily_events.size, 0, name);
    assert.equal(env.DB.episode_days.size, 0, name);
  }
});

test("locale canonicalisation: en-US -> en, pt-BR, zh-Hans, JA -> ja", async () => {
  const cases = [
    ["en-US", "en"],
    ["pt-BR", "pt-BR"],
    ["zh-Hans", "zh-Hans"],
    ["JA", "ja"],
  ];
  for (const [input, stored] of cases) {
    const env = makeEnv();
    const res = await post(env, envelope({ locale: input }));
    assert.equal(res.status, 204, input);
    const rows = dailyRows(env.DB);
    assert.equal(rows.length, 1, input);
    assert.equal(rows[0].locale, stored, input);
  }
});

test("only the first 20 events of an envelope are stored", async () => {
  const env = makeEnv();
  // Distinct tools, so the per-(episode, tool) rate cap (8) cannot be
  // what limits this envelope — only the 20-event envelope cap can.
  const tools = [
    "clock", "timezone-converter", "timer", "pomodoro", "interval-timer",
    "stopwatch", "calendar", "date-difference", "business-days",
    "age-calculator", "schedule", "memo", "list", "counter", "qr-generator",
    "qr-wifi", "qr-scanner", "text-counter", "text-transform",
    "text-compare", "translate",
  ];
  const events = tools.map((tool) => ({ tool, event: "tool_started" }));
  assert.equal(events.length, 21);
  const res = await post(env, envelope({ events }));
  assert.equal(res.status, 204);
  const rows = dailyRows(env.DB);
  assert.equal(rows.length, 20);
  assert.equal(rows.reduce((sum, row) => sum + row.count, 0), 20);
});

test("oversized body, wrong content type, GET and POST /other store nothing but return 204", async () => {
  // Oversized body (> 4096 bytes)
  {
    const env = makeEnv();
    const body = JSON.stringify(envelope({ pad: "x".repeat(5000) }));
    assert.ok(body.length > 4096);
    const res = await post(env, body);
    assert.equal(res.status, 204);
    assert.equal(env.DB.daily_events.size, 0);
    assert.equal(env.DB.episode_days.size, 0);
  }
  // Oversized via a lying content-length header
  {
    const env = makeEnv();
    const res = await post(env, envelope(), {
      headers: { "content-length": "99999" },
    });
    assert.equal(res.status, 204);
    assert.equal(env.DB.daily_events.size, 0);
    assert.equal(env.DB.episode_days.size, 0);
  }
  // Wrong content type
  {
    const env = makeEnv();
    const res = await post(env, envelope(), {
      headers: { "content-type": "application/json" },
    });
    assert.equal(res.status, 204);
    assert.equal(env.DB.daily_events.size, 0);
    assert.equal(env.DB.episode_days.size, 0);
  }
  // GET request
  {
    const env = makeEnv();
    const request = new Request("https://collect.yunedia.com/e", { method: "GET" });
    const res = await worker.fetch(request, env, makeCtx());
    assert.equal(res.status, 204);
    assert.equal(env.DB.daily_events.size, 0);
    assert.equal(env.DB.episode_days.size, 0);
  }
  // POST to /other
  {
    const env = makeEnv();
    const res = await post(env, envelope(), { path: "/other" });
    assert.equal(res.status, 204);
    assert.equal(env.DB.daily_events.size, 0);
    assert.equal(env.DB.episode_days.size, 0);
  }
});

test("automation user agents store nothing", async () => {
  for (const ua of ["yunedia-tools-audit", "Mozilla/5.0 Playwright/1.0", "yunedia-tools-link-check"]) {
    const env = makeEnv();
    const res = await post(env, envelope(), { headers: { "user-agent": ua } });
    assert.equal(res.status, 204, ua);
    assert.equal(env.DB.daily_events.size, 0, ua);
    assert.equal(env.DB.episode_days.size, 0, ua);
  }
});

test("malformed JSON and non-object envelopes store nothing but return 204", async () => {
  for (const body of ["not json{", "[1,2,3]", '"just a string"', ""]) {
    const env = makeEnv();
    const res = await post(env, body);
    assert.equal(res.status, 204, JSON.stringify(body));
    assert.equal(env.DB.daily_events.size, 0);
    assert.equal(env.DB.episode_days.size, 0);
  }
});

test("scheduled purge deletes rows before today and keeps today's rows", async () => {
  const env = makeEnv();
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
  env.DB.episode_days.set(`${yesterday}\0oldhash`, {
    day: yesterday,
    ep_hash: "oldhash",
    successful: 1,
  });
  env.DB.episode_days.set(`${today()}\0newhash`, {
    day: today(),
    ep_hash: "newhash",
    successful: 0,
  });

  const ctx = makeCtx();
  await worker.scheduled({}, env, ctx);
  await Promise.all(ctx.promises);

  const rows = episodeRows(env.DB);
  assert.equal(rows.length, 1);
  assert.deepEqual(rows[0], { day: today(), ep_hash: "newhash", successful: 0 });
});

test("fake D1 rejects unsupported SQL", async () => {
  const db = new FakeD1();
  assert.throws(() => db._apply("SELECT * FROM daily_events", []), /unsupported SQL/);
  await assert.rejects(
    () => db.prepare("DROP TABLE daily_events").run(),
    /unsupported SQL/,
  );
});

test("a second episode key creates a second episode row", async () => {
  const env = makeEnv();
  assert.equal((await post(env, envelope())).status, 204);
  assert.equal((await post(env, envelope({ ep: EP2 }))).status, 204);
  assert.equal(episodeRows(env.DB).length, 2);
  assert.equal(dailyRows(env.DB)[0].count, 2);
});

// ---------------------------------------------------------------------------
// Soft rate limits (ANALYTICS_PRIVACY.md §14)
// ---------------------------------------------------------------------------

test("episode cap: resending one envelope stops storing at 8 events per tool", async () => {
  const env = makeEnv();
  const body = envelope({
    events: [
      { tool: "calculator", event: "tool_started" },
      { tool: "calculator", event: "tool_completed" },
    ],
  });
  // 5 sends x 2 events = 10 candidate events; the cap admits the
  // first 8 (4 full sends) and silently drops the fifth send.
  for (let i = 0; i < 5; i += 1) {
    assert.equal((await post(env, body)).status, 204);
  }
  const rows = dailyRows(env.DB);
  assert.equal(rows.length, 2);
  for (const row of rows) assert.equal(row.count, 4);
  // The episode row is unaffected: still one row, still successful.
  assert.equal(episodeRows(env.DB).length, 1);
  assert.equal(episodeRows(env.DB)[0].successful, 1);
  // The fifth send wrote nothing at all (no extra batch).
  assert.equal(env.DB.batchCalls, 4);
});

test("episode cap is per tool and per episode, not global", async () => {
  const env = makeEnv();
  const pair = [
    { tool: "calculator", event: "tool_started" },
    { tool: "calculator", event: "tool_completed" },
  ];
  for (let i = 0; i < 4; i += 1) {
    assert.equal((await post(env, envelope({ events: pair }))).status, 204);
  }
  // calculator is now capped for EP, but another tool in the same
  // episode still stores...
  assert.equal(
    (await post(env, envelope({ events: [{ tool: "timer", event: "tool_started" }] }))).status,
    204,
  );
  // ...and the same tool still stores under a different episode key.
  assert.equal(
    (await post(env, envelope({ ep: EP2, events: pair }))).status,
    204,
  );
  const byKey = new Map(
    dailyRows(env.DB).map((row) => [`${row.tool}/${row.event}`, row.count]),
  );
  assert.equal(byKey.get("calculator/tool_started"), 5); // 4 (EP) + 1 (EP2)
  assert.equal(byKey.get("calculator/tool_completed"), 5);
  assert.equal(byKey.get("timer/tool_started"), 1);
  assert.equal(episodeRows(env.DB).length, 2);
});

test("surge cap: one tool stores at most 600 events per minute across episodes", async () => {
  const env = makeEnv();
  // 80 distinct episodes x 8 same-tool events (the per-episode cap)
  // = 640 candidate events; the surge cap admits exactly 600.
  const eightStarts = Array.from({ length: 8 }, () => ({
    tool: "calculator",
    event: "tool_started",
  }));
  for (let i = 0; i < 80; i += 1) {
    const ep = i.toString(16).padStart(32, "0");
    assert.equal((await post(env, envelope({ ep, events: eightStarts }))).status, 204);
  }
  const rows = dailyRows(env.DB);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].count, 600);
  // 75 episodes contributed (75 x 8 = 600); the remaining 5 envelopes
  // were dropped whole, so they left no episode row behind.
  assert.equal(episodeRows(env.DB).length, 75);
});

// ---------------------------------------------------------------------------
// Dimension ceiling (ANALYTICS_PRIVACY.md §14)
// ---------------------------------------------------------------------------

function seedDailyRow(env, { tool, app, event, locale = "en", device = "desktop", count }) {
  const day = today();
  env.DB.daily_events.set([day, tool, app, event, locale, device].join("\0"), {
    day,
    tool,
    app,
    event,
    locale,
    device,
    count,
  });
}

test("dimension ceiling: a dimension at 1000 stores no more events that day", async () => {
  const env = makeEnv();
  seedDailyRow(env, {
    tool: "calculator",
    app: "calc",
    event: "tool_started",
    count: 1000,
  });
  const res = await post(
    env,
    envelope({
      events: [
        { tool: "calculator", event: "tool_started" },
        { tool: "calculator", event: "tool_completed" },
      ],
    }),
  );
  assert.equal(res.status, 204);
  const rows = dailyRows(env.DB);
  // tool_started stayed at the ceiling; tool_completed is a different
  // dimension and was stored (partial acceptance within one envelope).
  assert.equal(rows.length, 2);
  assert.equal(rows.find((r) => r.event === "tool_started").count, 1000);
  assert.equal(rows.find((r) => r.event === "tool_completed").count, 1);
  assert.equal(episodeRows(env.DB).length, 1);
  assert.equal(episodeRows(env.DB)[0].successful, 1);
});

test("dimension ceiling: the event that reaches 1000 is stored, the next is not", async () => {
  const env = makeEnv();
  seedDailyRow(env, {
    tool: "calculator",
    app: "calc",
    event: "tool_started",
    count: 999,
  });
  const startedOnly = envelope({
    events: [{ tool: "calculator", event: "tool_started" }],
  });
  assert.equal((await post(env, startedOnly)).status, 204);
  assert.equal((await post(env, startedOnly)).status, 204);
  const rows = dailyRows(env.DB);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].count, 1000);
  // Only the first envelope wrote anything.
  assert.equal(env.DB.batchCalls, 1);
  assert.equal(episodeRows(env.DB).length, 1);
});
