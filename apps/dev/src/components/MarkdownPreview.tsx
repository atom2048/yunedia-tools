import { useEffect, useState } from "react";
import { usePersistentState } from "@yunedia/state/react";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { readHandoff } from "@yunedia/ui/handoff";
import type { Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";

const dict = {
  en: {
    input: "Markdown",
    preview: "Preview",
    copyHtml: "Copy sanitized HTML",
  },
  ja: {
    input: "Markdown",
    preview: "プレビュー",
    copyHtml: "サニタイズ済みHTMLをコピー",
  },
  es: {
    input: "Markdown",
    preview: "Vista previa",
    copyHtml: "Copiar HTML saneado",
  },
  fr: {
    input: "Markdown",
    preview: "Aperçu",
    copyHtml: "Copier le HTML nettoyé",
  },
  de: {
    input: "Markdown",
    preview: "Vorschau",
    copyHtml: "Bereinigtes HTML kopieren",
  },
  "pt-BR": {
    input: "Markdown",
    preview: "Pré-visualização",
    copyHtml: "Copiar HTML higienizado",
  },
  ko: {
    input: "Markdown",
    preview: "미리보기",
    copyHtml: "새니타이즈된 HTML 복사",
  },
  "zh-Hans": {
    input: "Markdown",
    preview: "预览",
    copyHtml: "复制已净化的 HTML",
  },
  "zh-Hant": {
    input: "Markdown",
    preview: "預覽",
    copyHtml: "複製已淨化的 HTML",
  },
  hi: {
    input: "Markdown",
    preview: "पूर्वावलोकन",
    copyHtml: "सैनिटाइज़ किया गया HTML कॉपी करें",
  },
  ar: {
    input: "Markdown",
    preview: "معاينة",
    copyHtml: "نسخ HTML المُطهَّر",
  },
  id: {
    input: "Markdown",
    preview: "Pratinjau",
    copyHtml: "Salin HTML yang disanitasi",
  },
} as const;

const SAMPLE = `# Hello, Markdown

Write **Markdown** on the left and see the *rendered* result here.

- Lists work
- So do \`inline code\` and links like [Yunedia Tools](https://tools.yunedia.com)

> Blockquotes are rendered too.

\`\`\`js
console.log("code blocks keep their formatting");
\`\`\`
`;

export default function MarkdownPreview({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [input, setInput] = usePersistentState("markdown-preview", "input", SAMPLE, { backend: "local" });
  const [html, setHtml] = useState("");

  // A text handed off from another tool (URL fragment) wins over the
  // locally saved draft; after taking it in, normal saving applies.
  useEffect(() => {
    const handed = readHandoff();
    if (handed !== null) setInput(handed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let cancelled = false;
    const render = async () => {
      const raw = await marked.parse(input);
      if (!cancelled) setHtml(DOMPurify.sanitize(raw));
    };
    void render();
    return () => {
      cancelled = true;
    };
  }, [input]);

  return (
    <div>
      <div className="yt-grid">
        <div>
          <label className="yt-label" htmlFor="md-input">
            {s.input}
          </label>
          <textarea
            id="md-input"
            className="yt-textarea yt-code"
            rows={16}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
          />
        </div>
        <div>
          <span className="yt-label">{s.preview}</span>
          {/* HTML is sanitized with DOMPurify before insertion. */}
          <div
            className="yt-card"
            style={{ minHeight: "16rem", overflowX: "auto" }}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      </div>
      <div className="yt-toolbar">
        <CopyButton locale={locale} label={s.copyHtml} text={html} />
      </div>
    </div>
  );
}
