import { useState } from "react";
import { usePersistentState } from "@yunedia/state/react";
import { minifyCss, minifyHtml, minifyJson } from "@yunedia/core-dev";
import type { Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";

const dict = {
  en: {
    input: "Source code",
    output: "Minified",
    language: "Language",
    minify: "Minify",
    working: "Minifying…",
    errorPrefix: "Minification failed:",
    original: "Original",
    minified: "Minified",
    saved: "saved",
    bytes: "bytes",
  },
  ja: {
    input: "ソースコード",
    output: "圧縮結果",
    language: "言語",
    minify: "圧縮",
    working: "圧縮中…",
    errorPrefix: "圧縮に失敗しました:",
    original: "元のサイズ",
    minified: "圧縮後",
    saved: "削減",
    bytes: "バイト",
  },
  es: {
    input: "Código fuente",
    output: "Minificado",
    language: "Idioma",
    minify: "Minificar",
    working: "Minificando…",
    errorPrefix: "Error al minificar:",
    original: "Original",
    minified: "Minificado",
    saved: "ahorrado",
    bytes: "bytes",
  },
  fr: {
    input: "Code source",
    output: "Minifié",
    language: "Langue",
    minify: "Minifier",
    working: "Minification…",
    errorPrefix: "Échec de la minification :",
    original: "Original",
    minified: "Minifié",
    saved: "économisé",
    bytes: "octets",
  },
  de: {
    input: "Quellcode",
    output: "Minifiziert",
    language: "Sprache",
    minify: "Minifizieren",
    working: "Wird minifiziert…",
    errorPrefix: "Minifizierung fehlgeschlagen:",
    original: "Original",
    minified: "Minifiziert",
    saved: "gespart",
    bytes: "Bytes",
  },
  "pt-BR": {
    input: "Código-fonte",
    output: "Minificado",
    language: "Idioma",
    minify: "Minificar",
    working: "Minificando…",
    errorPrefix: "Falha na minificação:",
    original: "Original",
    minified: "Minificado",
    saved: "economizado",
    bytes: "bytes",
  },
  ko: {
    input: "소스 코드",
    output: "압축 결과",
    language: "언어",
    minify: "압축",
    working: "압축 중…",
    errorPrefix: "압축 실패:",
    original: "원본",
    minified: "압축 후",
    saved: "절약",
    bytes: "바이트",
  },
  "zh-Hans": {
    input: "源代码",
    output: "压缩结果",
    language: "语言",
    minify: "压缩",
    working: "正在压缩…",
    errorPrefix: "压缩失败：",
    original: "原始大小",
    minified: "压缩后",
    saved: "已节省",
    bytes: "字节",
  },
  "zh-Hant": {
    input: "原始碼",
    output: "壓縮結果",
    language: "語言",
    minify: "壓縮",
    working: "正在壓縮…",
    errorPrefix: "壓縮失敗：",
    original: "原始大小",
    minified: "壓縮後",
    saved: "已節省",
    bytes: "位元組",
  },
  hi: {
    input: "स्रोत कोड",
    output: "संकुचित",
    language: "भाषा",
    minify: "संकुचित करें",
    working: "संकुचित किया जा रहा है…",
    errorPrefix: "संकुचन विफल:",
    original: "मूल",
    minified: "संकुचित",
    saved: "बचाया गया",
    bytes: "बाइट्स",
  },
  ar: {
    input: "الشفرة المصدرية",
    output: "مضغوط",
    language: "اللغة",
    minify: "ضغط",
    working: "جارٍ الضغط…",
    errorPrefix: "فشل الضغط:",
    original: "الأصلي",
    minified: "بعد الضغط",
    saved: "تم توفير",
    bytes: "بايت",
  },
  id: {
    input: "Kode sumber",
    output: "Diminifikasi",
    language: "Bahasa",
    minify: "Minifikasi",
    working: "Meminifikasi…",
    errorPrefix: "Minifikasi gagal:",
    original: "Asli",
    minified: "Diminifikasi",
    saved: "dihemat",
    bytes: "byte",
  },
} as const;

type Lang = "js" | "css" | "html" | "json";

const byteLength = (text: string) => new TextEncoder().encode(text).length;

export default function MinifyTool({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [input, setInput] = usePersistentState("minify", "input", "", { backend: "session" });
  const [output, setOutput] = useState("");
  const [lang, setLang] = useState<Lang>("js");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onMinify = async () => {
    setBusy(true);
    setError(null);
    try {
      let result: string;
      if (lang === "js") {
        const { minify } = await import("terser");
        const out = await minify(input);
        result = out.code ?? "";
      } else if (lang === "css") {
        result = minifyCss(input);
      } else if (lang === "html") {
        result = minifyHtml(input);
      } else {
        result = minifyJson(input);
      }
      setOutput(result);
    } catch (e) {
      setError(`${s.errorPrefix} ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  };

  const inBytes = byteLength(input);
  const outBytes = byteLength(output);
  const saving = inBytes > 0 && output !== "" ? ((1 - outBytes / inBytes) * 100).toFixed(1) : null;

  return (
    <div className="yt-editor">
      <div className="yt-editor-toolbar">
        <div>
          <label className="yt-label" htmlFor="min-lang">
            {s.language}
          </label>
          <select
            id="min-lang"
            className="yt-select"
            value={lang}
            onChange={(e) => setLang(e.target.value as Lang)}
          >
            <option value="js">JavaScript</option>
            <option value="css">CSS</option>
            <option value="html">HTML</option>
            <option value="json">JSON</option>
          </select>
        </div>
        <button
          type="button"
          className="yt-btn yt-btn-primary"
          onClick={onMinify}
          disabled={busy}
          aria-busy={busy}
        >
          {busy ? s.working : s.minify}
        </button>
        {output !== "" && (
          <span className="yt-muted" role="status">
            {s.original}: {inBytes} {s.bytes} → {s.minified}: {outBytes} {s.bytes}
            {saving !== null && ` (${saving}% ${s.saved})`}
          </span>
        )}
      </div>
      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}
      <div className="yt-editor-panes">
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="min-input">
            {s.input}
          </label>
          <textarea
            id="min-input"
            className="yt-textarea yt-code"
            rows={10}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
          />
        </div>
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="min-output">
            {s.output}
          </label>
          <textarea
            id="min-output"
            className="yt-textarea yt-code"
            rows={10}
            value={output}
            readOnly
            spellCheck={false}
          />
          <div className="yt-toolbar">
            <CopyButton locale={locale} text={output} />
          </div>
        </div>
      </div>
    </div>
  );
}
