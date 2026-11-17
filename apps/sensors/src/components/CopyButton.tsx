import type { Locale } from "@yunedia/i18n";
import { CopyButton as SharedCopyButton } from "@yunedia/ui/react";

const labels = {
  en: { copy: "Copy", copied: "Copied" },
  ja: { copy: "コピー", copied: "コピーしました" },
  es: { copy: "Copiar", copied: "Copiado" },
  fr: { copy: "Copier", copied: "Copié" },
  de: { copy: "Kopieren", copied: "Kopiert" },
  "pt-BR": { copy: "Copiar", copied: "Copiado" },
  ko: { copy: "복사", copied: "복사됨" },
  "zh-Hans": { copy: "复制", copied: "已复制" },
  "zh-Hant": { copy: "複製", copied: "已複製" },
  hi: { copy: "कॉपी करें", copied: "कॉपी हो गया" },
  ar: { copy: "نسخ", copied: "تم النسخ" },
  id: { copy: "Salin", copied: "Disalin" },
} as const;

/**
 * Label adapter over the shared CopyButton (@yunedia/ui/react).
 *
 * This file used to be one of six byte-identical copies of the
 * copy-button implementation (UX_AUDIT §4 #1). All behaviour —
 * the Clipboard API call, the execCommand fallback, the
 * copy → check icon swap and the 1.6s "Copied" label — now comes
 * from the shared component; what remains here is only this
 * app's locale label table, supplied to the shared component
 * the way its API intends (labels are caller-supplied so the
 * shared layer carries no per-app tables, UX_AUDIT F8). The
 * props are unchanged so every existing call site keeps working.
 */
export default function CopyButton({
  locale,
  text,
  getText,
  label,
}: {
  locale: Locale;
  text?: string;
  getText?: () => string;
  label?: string;
}) {
  const s = labels[locale] ?? labels.en;
  return (
    <SharedCopyButton
      text={text}
      getText={getText}
      label={label ?? s.copy}
      copiedLabel={s.copied}
    />
  );
}
