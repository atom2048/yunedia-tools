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
    print: "Print / Save as PDF",
  },
  ja: {
    input: "Markdown",
    preview: "プレビュー",
    copyHtml: "サニタイズ済みHTMLをコピー",
    print: "印刷 / PDFとして保存",
  },
  es: {
    input: "Markdown",
    preview: "Vista previa",
    copyHtml: "Copiar HTML saneado",
    print: "Imprimir / Guardar como PDF",
  },
  fr: {
    input: "Markdown",
    preview: "Aperçu",
    copyHtml: "Copier le HTML nettoyé",
    print: "Imprimer / Enregistrer au format PDF",
  },
  de: {
    input: "Markdown",
    preview: "Vorschau",
    copyHtml: "Bereinigtes HTML kopieren",
    print: "Drucken / Als PDF speichern",
  },
  "pt-BR": {
    input: "Markdown",
    preview: "Pré-visualização",
    copyHtml: "Copiar HTML higienizado",
    print: "Imprimir / Salvar como PDF",
  },
  ko: {
    input: "Markdown",
    preview: "미리보기",
    copyHtml: "새니타이즈된 HTML 복사",
    print: "인쇄 / PDF로 저장",
  },
  "zh-Hans": {
    input: "Markdown",
    preview: "预览",
    copyHtml: "复制已净化的 HTML",
    print: "打印 / 另存为 PDF",
  },
  "zh-Hant": {
    input: "Markdown",
    preview: "預覽",
    copyHtml: "複製已淨化的 HTML",
    print: "列印 / 另存為 PDF",
  },
  hi: {
    input: "Markdown",
    preview: "पूर्वावलोकन",
    copyHtml: "सैनिटाइज़ किया गया HTML कॉपी करें",
    print: "प्रिंट करें / PDF के रूप में सहेजें",
  },
  ar: {
    input: "Markdown",
    preview: "معاينة",
    copyHtml: "نسخ HTML المُطهَّر",
    print: "طباعة / حفظ بصيغة PDF",
  },
  id: {
    input: "Markdown",
    preview: "Pratinjau",
    copyHtml: "Salin HTML yang disanitasi",
    print: "Cetak / Simpan sebagai PDF",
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

  // Opens a clean print view: a standalone document containing only
  // the rendered (DOMPurify-sanitized — the same string injected
  // below) HTML plus print-friendly CSS, so the browser's own
  // print-to-PDF produces a document without the app chrome. This is
  // browser printing, not a server-side converter.
  const printPreview = () => {
    const win = window.open("", "_blank");
    if (!win) return;
    const doc = `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<title>Markdown</title>
<style>
  body { font-family: system-ui, sans-serif; line-height: 1.6; margin: 24px; color: #111; }
  pre { background: #f4f4f5; padding: 12px; overflow-x: auto; }
  code { font-family: ui-monospace, SFMono-Regular, monospace; }
  table { border-collapse: collapse; }
  th, td { border: 1px solid #999; padding: 4px 8px; }
  img { max-width: 100%; }
  @media print { body { margin: 0; } }
</style>
</head>
<body>${html}</body>
</html>`;
    win.document.open();
    win.document.write(doc);
    win.document.close();
    win.focus();
    // Give the new document a moment to lay out before printing.
    win.setTimeout(() => win.print(), 250);
  };

  return (
    <div className="yt-editor">
      <div className="yt-editor-toolbar">
        <CopyButton locale={locale} label={s.copyHtml} text={html} />
        <button type="button" className="yt-btn" disabled={!html} onClick={printPreview}>
          {s.print}
        </button>
      </div>
      <div className="yt-editor-panes">
        <div className="yt-editor-pane">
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
        <div className="yt-editor-pane">
          <span className="yt-label">{s.preview}</span>
          {/* HTML is sanitized with DOMPurify before insertion. */}
          <div
            className="yt-card"
            style={{ minHeight: "16rem", overflowX: "auto" }}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      </div>
    </div>
  );
}
