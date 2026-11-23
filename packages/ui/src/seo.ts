/**
 * Shared structured-data builders (SEO / AEO / GEO pass, 2026-11-23).
 *
 * Every builder here is a pure function of data the page already
 * renders, so the JSON-LD can never drift from the visible page:
 * the FAQPage block is generated from the same `{q, a}` array the
 * page passes to its FAQ slot, and the Organization block is a
 * single constant shared by every app.
 *
 * Factual basis for the Organization block: Yunedia Tools is a
 * Yunedia project (stated on the portal About page in all 12
 * locales); https://yunedia.com/ is the project's root site.
 * No `sameAs` is emitted: the project has no public profile URLs
 * linked from the shipped site (the GitHub repository is private),
 * and inventing profile links would be worse than omitting them.
 */

export const ORGANIZATION_ID = "https://yunedia.com/#organization";

export interface JsonLdObject {
  "@context": "https://schema.org";
  "@type": string;
  [key: string]: unknown;
}

/** The Yunedia organization that publishes Yunedia Tools. */
export function organizationJsonLd(): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: "Yunedia",
    url: "https://yunedia.com/",
  };
}

/** A `{ "@id": ... }` reference to the Organization block above. */
export function publisherRef(): { "@id": string } {
  return { "@id": ORGANIZATION_ID };
}

export interface FaqItem {
  q: string;
  a: string;
}

/**
 * FAQPage JSON-LD generated from the page's own FAQ items — the
 * exact array rendered into the FAQ section, never a second copy.
 * Answers are the plain-text strings the pages render; they carry
 * no markup by construction (the page content contract).
 */
export function faqPageJsonLd(faq: readonly FaqItem[]): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}
