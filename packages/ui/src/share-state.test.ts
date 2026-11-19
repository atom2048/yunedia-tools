import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SHARE_STATE_LIMIT,
  buildShareUrl,
  decodeShareStatePayload,
  encodeShareState,
  plainPageUrl,
  readShareState,
} from "./share-state";

function payloadOf(fragment: string): string {
  expect(fragment.startsWith("#s=")).toBe(true);
  return fragment.slice("#s=".length);
}

describe("encodeShareState / decodeShareStatePayload", () => {
  it("round-trips a configuration object", () => {
    const state = { c: "length", f: "centimeter", t: "meter", v: "100" };
    expect(decodeShareStatePayload(payloadOf(encodeShareState(state)!))).toEqual(
      state,
    );
  });

  it("round-trips nested arrays and non-ASCII keys/values", () => {
    const state = { d: [300, 600, 1500], note: "単位" };
    expect(decodeShareStatePayload(payloadOf(encodeShareState(state)!))).toEqual(
      state,
    );
  });

  it("produces URL-safe output without padding", () => {
    const fragment = encodeShareState({ x: "~?+/= データ" })!;
    expect(payloadOf(fragment)).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("accepts a payload exactly at the limit", () => {
    const state = { v: "a".repeat(SHARE_STATE_LIMIT - 8) };
    expect(JSON.stringify(state).length).toBe(SHARE_STATE_LIMIT);
    expect(encodeShareState(state)).not.toBeNull();
  });

  it("returns null over the limit instead of truncating", () => {
    const state = { v: "a".repeat(SHARE_STATE_LIMIT) };
    expect(encodeShareState(state)).toBeNull();
  });

  it("rejects payloads that decode past the limit", () => {
    const oversized = Buffer.from(
      JSON.stringify({ v: "a".repeat(SHARE_STATE_LIMIT) }),
      "utf8",
    ).toString("base64url");
    expect(decodeShareStatePayload(oversized)).toBeNull();
  });

  it("rejects non-object JSON (array, string, number, null)", () => {
    const enc = (json: string) => Buffer.from(json, "utf8").toString("base64url");
    expect(decodeShareStatePayload(enc("[1,2,3]"))).toBeNull();
    expect(decodeShareStatePayload(enc('"text"'))).toBeNull();
    expect(decodeShareStatePayload(enc("42"))).toBeNull();
    expect(decodeShareStatePayload(enc("null"))).toBeNull();
    expect(decodeShareStatePayload(enc("{not json"))).toBeNull();
  });

  it("rejects malformed payloads", () => {
    expect(decodeShareStatePayload("not base64!!")).toBeNull();
    expect(decodeShareStatePayload("")).toBeNull();
    // Valid base64url alphabet but invalid UTF-8 bytes (0xFF 0xFE).
    expect(decodeShareStatePayload("__4")).toBeNull();
  });
});

describe("readShareState / buildShareUrl / plainPageUrl", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function stubLocation(hash: string) {
    const replaceState = vi.fn();
    vi.stubGlobal("window", {
      location: {
        origin: "https://calc.yunedia.com",
        pathname: "/unit-converter/",
        search: "",
        hash,
      },
      history: { state: null, replaceState },
    });
    return replaceState;
  }

  it("reads and strips a valid fragment", () => {
    const fragment = encodeShareState({ v: "42" })!;
    const replaceState = stubLocation(fragment);
    expect(readShareState()).toEqual({ v: "42" });
    expect(replaceState).toHaveBeenCalledWith(null, "", "/unit-converter/");
  });

  it("strips even a malformed fragment and returns null", () => {
    const replaceState = stubLocation("#s=%%%bad");
    expect(readShareState()).toBeNull();
    expect(replaceState).toHaveBeenCalledTimes(1);
  });

  it("ignores other fragments (a #h= handoff is not share state)", () => {
    const replaceState = stubLocation("#h=abc");
    expect(readShareState()).toBeNull();
    expect(replaceState).not.toHaveBeenCalled();
  });

  it("returns null when there is no fragment", () => {
    stubLocation("");
    expect(readShareState()).toBeNull();
  });

  it("builds a full URL on the current page", () => {
    stubLocation("");
    const url = buildShareUrl({ v: "42" })!;
    expect(url.startsWith("https://calc.yunedia.com/unit-converter/#s=")).toBe(
      true,
    );
    expect(decodeShareStatePayload(url.split("#s=")[1]!)).toEqual({ v: "42" });
  });

  it("plainPageUrl drops query and fragment", () => {
    stubLocation("#s=abc");
    expect(plainPageUrl()).toBe("https://calc.yunedia.com/unit-converter/");
  });
});
