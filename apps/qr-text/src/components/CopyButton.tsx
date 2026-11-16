import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";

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

/** Button that copies the given text (or the value returned by `getText`). */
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
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const onClick = async () => {
    const value = getText ? getText() : (text ?? "");
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button type="button" className="yt-btn" onClick={onClick}>
      {copied ? s.copied : (label ?? s.copy)}
    </button>
  );
}
