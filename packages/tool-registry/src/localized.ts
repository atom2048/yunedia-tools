/**
 * Localized-text primitives for the Tool Registry.
 *
 * This module is deliberately dependency-free: it must never import
 * the catalog data (index.ts / i18n-extra.ts). Client islands that
 * only need to resolve a localized string import `lt` from here
 * (`@yunedia/tool-registry/localized`) so the bundler does not pull
 * the entire tool catalog into the page's initial JS. The barrel
 * (index.ts) re-exports both symbols, so existing imports from
 * `@yunedia/tool-registry` keep working unchanged.
 */

export interface LocalizedText {
  en: string;
  ja?: string;
  es?: string;
  fr?: string;
  de?: string;
  "pt-BR"?: string;
  ko?: string;
  "zh-Hans"?: string;
  "zh-Hant"?: string;
  hi?: string;
  ar?: string;
  id?: string;
}

/** Resolve a localized string for a locale, falling back to English. */
export function lt(text: LocalizedText, locale: string): string {
  return (text as unknown as Record<string, string | undefined>)[locale] ?? text.en;
}
