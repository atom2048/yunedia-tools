import { describe, expect, it } from "vitest";
import {
  ORGANIZATION_ID,
  faqPageJsonLd,
  organizationJsonLd,
  publisherRef,
} from "./seo";

describe("organizationJsonLd", () => {
  it("identifies Yunedia at its root site", () => {
    const org = organizationJsonLd();
    expect(org["@type"]).toBe("Organization");
    expect(org["@id"]).toBe(ORGANIZATION_ID);
    expect(org.name).toBe("Yunedia");
    expect(org.url).toBe("https://yunedia.com/");
  });

  it("emits no sameAs while no public profile is linked from the site", () => {
    expect(organizationJsonLd()).not.toHaveProperty("sameAs");
  });
});

describe("publisherRef", () => {
  it("points at the organization id", () => {
    expect(publisherRef()).toEqual({ "@id": ORGANIZATION_ID });
  });
});

describe("faqPageJsonLd", () => {
  it("mirrors the input items one-to-one, in order", () => {
    const faq = [
      { q: "Where is the history stored?", a: "Only in this browser." },
      { q: "キーボードだけで使えますか？", a: "はい。" },
    ];
    const ld = faqPageJsonLd(faq);
    expect(ld["@type"]).toBe("FAQPage");
    expect(ld.mainEntity).toEqual([
      {
        "@type": "Question",
        name: "Where is the history stored?",
        acceptedAnswer: { "@type": "Answer", text: "Only in this browser." },
      },
      {
        "@type": "Question",
        name: "キーボードだけで使えますか？",
        acceptedAnswer: { "@type": "Answer", text: "はい。" },
      },
    ]);
  });

  it("handles an empty FAQ list", () => {
    expect(faqPageJsonLd([]).mainEntity).toEqual([]);
  });
});
