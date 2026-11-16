import { afterEach, describe, expect, it, vi } from "vitest";
import {
  HANDOFF_LIMIT,
  decodeHandoffPayload,
  encodeHandoff,
  readHandoff,
} from "./handoff";

function payloadOf(fragment: string): string {
  expect(fragment.startsWith("#h=")).toBe(true);
  return fragment.slice("#h=".length);
}

describe("encodeHandoff / decodeHandoffPayload", () => {
  it("round-trips ASCII text", () => {
    const text = "Hello, Yunedia Tools!";
    expect(decodeHandoffPayload(payloadOf(encodeHandoff(text)!))).toBe(text);
  });

  it("round-trips Japanese, emoji and newlines", () => {
    const text = "行1\n行2 🎉 \"引用\" と '単一引用符'\n";
    expect(decodeHandoffPayload(payloadOf(encodeHandoff(text)!))).toBe(text);
  });

  it("produces URL-safe output without padding", () => {
    const fragment = encodeHandoff("~?+/= データ")!;
    expect(payloadOf(fragment)).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("accepts text exactly at the limit", () => {
    const text = "a".repeat(HANDOFF_LIMIT);
    expect(encodeHandoff(text)).not.toBeNull();
    expect(decodeHandoffPayload(payloadOf(encodeHandoff(text)!))).toBe(text);
  });

  it("returns null over the limit instead of truncating", () => {
    expect(encodeHandoff("a".repeat(HANDOFF_LIMIT + 1))).toBeNull();
  });

  it("rejects payloads that decode past the limit", () => {
    // Hand-craft an oversized payload directly; encodeHandoff refuses to
    // create one, but a pasted link could still carry it.
    const oversized = Buffer.from("a".repeat(HANDOFF_LIMIT + 1), "utf8").toString(
      "base64url",
    );
    expect(decodeHandoffPayload(oversized)).toBeNull();
  });

  it("rejects malformed payloads", () => {
    expect(decodeHandoffPayload("not base64!!")).toBeNull();
    expect(decodeHandoffPayload("")).toBeNull();
    // Valid base64url alphabet but invalid UTF-8 bytes (0xFF 0xFE).
    expect(decodeHandoffPayload("__4")).toBeNull();
  });
});

describe("readHandoff", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function stubWindow(hash: string) {
    const replaceState = vi.fn();
    vi.stubGlobal("window", {
      location: { hash, pathname: "/compare", search: "?x=1" },
      history: { state: { from: "test" }, replaceState },
    });
    return replaceState;
  }

  it("returns the text and strips the fragment, keeping path and query", () => {
    const replaceState = stubWindow(encodeHandoff("引き継ぎテキスト")!);
    expect(readHandoff()).toBe("引き継ぎテキスト");
    expect(replaceState).toHaveBeenCalledTimes(1);
    expect(replaceState).toHaveBeenCalledWith({ from: "test" }, "", "/compare?x=1");
  });

  it("strips the fragment even when the payload is malformed", () => {
    const replaceState = stubWindow("#h=%%%bad%%%");
    expect(readHandoff()).toBeNull();
    expect(replaceState).toHaveBeenCalledTimes(1);
  });

  it("returns null for an empty payload but still strips it", () => {
    const replaceState = stubWindow("#h=");
    expect(readHandoff()).toBeNull();
    expect(replaceState).toHaveBeenCalledTimes(1);
  });

  it("ignores fragments that are not handoffs", () => {
    const replaceState = stubWindow("#section-2");
    expect(readHandoff()).toBeNull();
    expect(replaceState).not.toHaveBeenCalled();
  });

  it("ignores an absent fragment", () => {
    const replaceState = stubWindow("");
    expect(readHandoff()).toBeNull();
    expect(replaceState).not.toHaveBeenCalled();
  });
});
