import { describe, expect, it, vi } from "vitest";
import {
  checkJson,
  codePointInfo,
  csvToJson,
  decodeBase64Text,
  decodeHtmlEntities,
  decodeJwt,
  encodeBase64Text,
  encodeHtmlEntities,
  entropyBits,
  escapeUnicode,
  findJsonErrorIndex,
  formatJson,
  generatePassword,
  generateUuidV4,
  generateUuidV7,
  guardCsvFormula,
  isValidUuid,
  jsonToCsv,
  minifyCss,
  minifyHtml,
  minifyJson,
  nextRuns,
  parseCron,
  parseUuid,
  passwordPool,
  passwordStrength,
  randomIndex,
  sortJsonKeys,
  unescapeUnicode,
  type PasswordOptions,
} from "./index.js";

describe("json", () => {
  it("formats, minifies, sorts and validates", () => {
    expect(formatJson('{"b":1,"a":2}', 2)).toBe('{\n  "b": 1,\n  "a": 2\n}');
    expect(minifyJson('{ "a": 1 }')).toBe('{"a":1}');
    expect(sortJsonKeys('{"b":{"d":1,"c":2},"a":1}')).toContain('"a": 1');
    expect(checkJson('{"a":1}').valid).toBe(true);
    expect(checkJson("{oops}").valid).toBe(false);
  });

  it("finds the first syntax failure index", () => {
    expect(findJsonErrorIndex('{"a":1}')).toBeNull();
    expect(findJsonErrorIndex(' [1, "x", true, null, -2.5e3] ')).toBeNull();
    expect(findJsonErrorIndex("")).toBe(0);
    expect(findJsonErrorIndex('{"a": }')).toBe(6); // the '}'
    expect(findJsonErrorIndex('{"a":1,}')).toBe(7); // trailing comma -> '}'
    expect(findJsonErrorIndex("[1,2")).toBe(4); // premature end -> length
    expect(findJsonErrorIndex('{"a" 1}')).toBe(5); // missing ':' -> the '1'
    expect(findJsonErrorIndex('{"a": tru}')).toBe(9); // literal cut -> the '}'
    expect(findJsonErrorIndex("nul")).toBe(3); // premature end -> length
    expect(findJsonErrorIndex("truex")).toBe(4); // trailing content
    expect(findJsonErrorIndex("01")).toBe(1); // leading zero -> trailing '1'
    expect(findJsonErrorIndex('"abc')).toBe(4); // unterminated string
    expect(findJsonErrorIndex('"a\\q"')).toBe(3); // bad escape -> the 'q'
    expect(findJsonErrorIndex("[1 2]")).toBe(3); // missing comma -> the '2'
    expect(findJsonErrorIndex('{"a":1} extra')).toBe(8); // trailing content
  });
});

describe("csv", () => {
  it("round-trips objects with quoting", () => {
    const csv = jsonToCsv([
      { name: "a, b", n: 1 },
      { name: "c", n: 2 },
    ]);
    expect(csv).toContain('"a, b"');
    const back = csvToJson(csv);
    expect(back[0]).toEqual({ name: "a, b", n: "1" });
    expect(back[1]?.name).toBe("c");
  });

  it("guards formula-leading string cells but leaves numbers numeric", () => {
    const csv = jsonToCsv([
      { f: "=2+5+cmd|' /C calc'!A0", n: -5, s: "-5" },
      { f: "  @SUM(1+1)", n: 42, s: "plain" },
      { f: "+2+2", n: 0, s: "\t=1+1" },
    ]);
    const lines = csv.split("\r\n");
    // Formula-leading strings are prefixed with a single quote...
    expect(lines[1]).toBe("'=2+5+cmd|' /C calc'!A0,-5,'-5");
    expect(lines[2]).toBe("'  @SUM(1+1),42,plain");
    expect(lines[3]).toBe("'+2+2,0,'\t=1+1");
    // ...while a real number keeps its bare numeric form (checked in
    // the n column above: -5 and 42 carry no quote prefix).
  });

  it("guardCsvFormula leaves ordinary text untouched", () => {
    expect(guardCsvFormula("hello")).toBe("hello");
    expect(guardCsvFormula("a=b")).toBe("a=b");
    expect(guardCsvFormula("")).toBe("");
    expect(guardCsvFormula("=x")).toBe("'=x");
  });
});

describe("base64", () => {
  it("handles unicode text and url-safe output", () => {
    const enc = encodeBase64Text("こんにちは");
    expect(decodeBase64Text(enc)).toBe("こんにちは");
    expect(encodeBase64Text("???", true)).not.toMatch(/[+/=]/);
    expect(() => decodeBase64Text("not!!base64")).toThrow();
  });
});

describe("html entities", () => {
  it("encodes minimally and decodes named/numeric", () => {
    expect(encodeHtmlEntities('<a href="x">&')).toBe("&lt;a href=&quot;x&quot;&gt;&amp;");
    expect(decodeHtmlEntities("&lt;tag&gt; &copy; &#169; &#xA9;")).toBe("<tag> © © ©");
    expect(encodeHtmlEntities("©", "named")).toBe("&copy;");
    expect(encodeHtmlEntities("©", "numeric")).toBe("&#169;");
  });
});

describe("unicode", () => {
  it("escapes and unescapes", () => {
    expect(escapeUnicode("あ")).toBe("\\u3042");
    expect(escapeUnicode("😀")).toBe("\\u{1f600}");
    expect(unescapeUnicode("\\u3042\\u{1f600}")).toBe("あ😀");
  });
  it("reports code points", () => {
    const info = codePointInfo("A😀");
    expect(info[0]?.hex).toBe("U+0041");
    expect(info[1]?.isSurrogatePair).toBe(true);
    expect(info[1]?.utf8).toBe("F0 9F 98 80");
  });
});

describe("uuid", () => {
  const fixedRandom = (seed: number) => (n: number) =>
    new Uint8Array(Array.from({ length: n }, (_, i) => (seed + i * 7) % 256));
  it("generates valid v4 and v7", () => {
    const v4 = generateUuidV4(fixedRandom(3));
    expect(isValidUuid(v4)).toBe(true);
    expect(parseUuid(v4)?.version).toBe(4);
    const v7 = generateUuidV7(fixedRandom(9), 1735689600000);
    expect(parseUuid(v7)?.version).toBe(7);
    expect(parseUuid("not-a-uuid")).toBeNull();
  });
});

describe("password generator", () => {
  const base: PasswordOptions = {
    length: 20,
    lowercase: true,
    uppercase: true,
    digits: true,
    symbols: true,
    excludeAmbiguous: false,
    requireEachSet: true,
  };
  /** Deterministic byte source cycling through 0..255. */
  const cyclingRandom = () => {
    let next = 0;
    return (n: number) =>
      new Uint8Array(
        Array.from({ length: n }, () => {
          const value = next;
          next = (next + 1) % 256;
          return value;
        }),
      );
  };

  it("honours length bounds", () => {
    expect(generatePassword({ ...base, length: 4 }, cyclingRandom())).toHaveLength(4);
    expect(generatePassword({ ...base, length: 128 }, cyclingRandom())).toHaveLength(128);
    expect(() => generatePassword({ ...base, length: 0 }, cyclingRandom())).toThrow();
    expect(() => generatePassword({ ...base, length: 2.5 }, cyclingRandom())).toThrow();
  });

  it("guarantees one character from each enabled set", () => {
    const pw = generatePassword(base, cyclingRandom());
    expect(pw).toMatch(/[a-z]/);
    expect(pw).toMatch(/[A-Z]/);
    expect(pw).toMatch(/[0-9]/);
    expect(pw).toMatch(/[^a-zA-Z0-9]/);
    const digitsOnly = generatePassword(
      { ...base, lowercase: false, uppercase: false, symbols: false },
      cyclingRandom(),
    );
    expect(digitsOnly).toMatch(/^[0-9]{20}$/);
  });

  it("throws when requireEachSet cannot be honoured or no set is enabled", () => {
    expect(() => generatePassword({ ...base, length: 3 }, cyclingRandom())).toThrow();
    expect(
      generatePassword({ ...base, length: 3, requireEachSet: false }, cyclingRandom()),
    ).toHaveLength(3);
    expect(() =>
      generatePassword(
        { ...base, lowercase: false, uppercase: false, digits: false, symbols: false },
        cyclingRandom(),
      ),
    ).toThrow();
  });

  it("excludes ambiguous characters", () => {
    const options = { ...base, excludeAmbiguous: true };
    expect(passwordPool(options)).not.toMatch(/[0O1lI]/);
    for (let i = 0; i < 25; i++) {
      expect(generatePassword(options)).not.toMatch(/[0O1lI]/);
    }
    expect(passwordPool(base)).toContain("0");
    expect(passwordPool(base)).toContain("l");
  });

  it("rejects out-of-range bytes instead of taking them modulo (no bias)", () => {
    // Pool of 10 digits: limit is 250, so byte 255 must be discarded and
    // the next byte (7) used, giving index 7 after exactly 2 draws.
    const script = [255, 7];
    let draws = 0;
    const scripted = (n: number) => {
      expect(n).toBe(1);
      const value = script[draws] as number;
      draws++;
      return new Uint8Array([value]);
    };
    expect(randomIndex(10, scripted)).toBe(7);
    expect(draws).toBe(2);
    // A byte below the limit is accepted as-is: 249 % 10 = 9 in one draw.
    let draws2 = 0;
    const scripted2 = () => {
      draws2++;
      return new Uint8Array([249]);
    };
    expect(randomIndex(10, scripted2)).toBe(9);
    expect(draws2).toBe(1);
  });

  it("computes entropy as length * log2(pool size) and labels it", () => {
    expect(entropyBits(26, 10)).toBeCloseTo(47.004, 2);
    expect(entropyBits(84, 20)).toBeCloseTo(127.85, 1);
    expect(entropyBits(1, 20)).toBe(0);
    expect(entropyBits(26, 0)).toBe(0);
    expect(passwordStrength(49.9)).toBe("weak");
    expect(passwordStrength(50)).toBe("fair");
    expect(passwordStrength(74.9)).toBe("fair");
    expect(passwordStrength(75)).toBe("strong");
    expect(passwordStrength(99.9)).toBe("strong");
    expect(passwordStrength(100)).toBe("excellent");
  });

  it("draws its default randomness from crypto.getRandomValues, never Math.random", () => {
    // Phase U-final: the generator must stay on the CSPRNG. Spy on
    // both candidate sources and generate without an injected one.
    const cryptoSpy = vi.spyOn(globalThis.crypto, "getRandomValues");
    const mathSpy = vi.spyOn(Math, "random");
    try {
      const pw = generatePassword(base);
      expect(pw).toHaveLength(20);
      expect(cryptoSpy).toHaveBeenCalled();
      expect(mathSpy).not.toHaveBeenCalled();
    } finally {
      cryptoSpy.mockRestore();
      mathSpy.mockRestore();
    }
  });

  it("distribution sanity over a large sample (default crypto source)", () => {
    // 2,000 passwords × 20 chars = 40,000 draws from the 83-char
    // pool (26 lower + 26 upper + 10 digits + 21 symbols). Bounds
    // are aggregate class coverage with margins dozens of standard
    // deviations wide (per-class σ ≈ 100), so the test cannot flake
    // on a healthy CSPRNG — it exists to catch a broken or biased
    // source, a wrong pool, or an off-by-one in sampling.
    const pool = passwordPool(base);
    expect(pool).toHaveLength(83);
    const counts = { lowercase: 0, uppercase: 0, digits: 0, symbols: 0 };
    let aCount = 0;
    let zCount = 0;
    for (let i = 0; i < 2000; i++) {
      const pw = generatePassword(base);
      expect(pw).toHaveLength(20);
      // requireEachSet: every password carries every enabled class.
      expect(pw).toMatch(/[a-z]/);
      expect(pw).toMatch(/[A-Z]/);
      expect(pw).toMatch(/[0-9]/);
      expect(pw).toMatch(/[!@#$%^&*()\-_=+[\]{}<>?]/);
      for (const ch of pw) {
        // No character outside the enabled pool, ever.
        expect(pool).toContain(ch);
        if (ch >= "a" && ch <= "z") counts.lowercase++;
        else if (ch >= "A" && ch <= "Z") counts.uppercase++;
        else if (ch >= "0" && ch <= "9") counts.digits++;
        else counts.symbols++;
        if (ch === "a") aCount++;
        if (ch === "z") zCount++;
      }
    }
    // Expected shares: letters 26/83 each, digits 10/83, symbols
    // 21/83 of 40,000 → ≈12,500 / ≈12,500 / ≈4,800 / ≈10,100.
    expect(counts.lowercase).toBeGreaterThan(9_000);
    expect(counts.lowercase).toBeLessThan(17_000);
    expect(counts.uppercase).toBeGreaterThan(9_000);
    expect(counts.uppercase).toBeLessThan(17_000);
    expect(counts.digits).toBeGreaterThan(3_000);
    expect(counts.digits).toBeLessThan(8_000);
    expect(counts.symbols).toBeGreaterThan(6_500);
    expect(counts.symbols).toBeLessThan(14_000);
    // Per-character spot check: 'a' and 'z' each expect ≈482 hits.
    expect(aCount).toBeGreaterThan(250);
    expect(aCount).toBeLessThan(750);
    expect(zCount).toBeGreaterThan(250);
    expect(zCount).toBeLessThan(750);
  });

  it("generates with the default crypto source", () => {
    const pw = generatePassword(base);
    expect(pw).toHaveLength(20);
    expect(pw).toMatch(/[a-z]/);
    expect(pw).toMatch(/[A-Z]/);
    expect(pw).toMatch(/[0-9]/);
  });
});

describe("jwt", () => {
  it("decodes header, payload and times without verification", () => {
    const header = encodeBase64Text(JSON.stringify({ alg: "HS256", typ: "JWT" }), true);
    const payload = encodeBase64Text(
      JSON.stringify({ sub: "123", exp: 2000000000, iat: 1700000000 }),
      true,
    );
    const decoded = decodeJwt(`${header}.${payload}.signature`);
    expect(decoded.header["alg"]).toBe("HS256");
    expect(decoded.payload["sub"]).toBe("123");
    expect(decoded.times.exp).toBe(new Date(2000000000 * 1000).toISOString());
    expect(() => decodeJwt("only.two")).toThrow();
  });
});

describe("cron", () => {
  it("computes weekday 9:00 runs", () => {
    const from = new Date(2026, 0, 5, 8, 0); // Monday 2026-01-05 08:00 local
    const runs = nextRuns("0 9 * * 1-5", from, 3);
    expect(runs.map((d) => `${d.getDay()} ${d.getHours()}:${d.getMinutes()}`)).toEqual([
      "1 9:0",
      "2 9:0",
      "3 9:0",
    ]);
  });
  it("supports steps and names", () => {
    const runs = nextRuns("*/15 * * * *", new Date(2026, 0, 5, 0, 7), 3);
    expect(runs.map((d) => d.getMinutes())).toEqual([15, 30, 45]);
    expect(parseCron("0 0 1 jan *").months.has(1)).toBe(true);
    expect(() => parseCron("61 * * * *")).toThrow();
    expect(() => parseCron("* * * *")).toThrow();
  });
});

describe("minify", () => {
  it("minifies css conservatively", () => {
    expect(minifyCss("a /* c */ { color : red ; }")).toBe("a{color:red}");
  });
  it("minifies html but protects pre content", () => {
    const html = "<div>  <p>hi</p>  </div><pre>  keep   spaces  </pre>";
    const out = minifyHtml(html);
    expect(out).toContain("<div><p>hi</p></div>");
    expect(out).toContain("  keep   spaces  ");
  });
});
