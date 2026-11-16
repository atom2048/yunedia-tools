import { useEffect, useMemo, useRef, useState } from "react";
import katex from "katex";
import type { Locale } from "@yunedia/i18n";

const STORAGE_KEY = "yt-latex-editor";
const DEFAULT_TEX = "\\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}";

const STR = {
  en: {
    input: "LaTeX input",
    displayMode: "Display mode",
    preview: "Preview",
    palette: "Insert",
    examples: "Examples",
    clear: "Clear",
    empty: "Type some LaTeX to see the preview.",
    renderError: "KaTeX could not parse this input:",
  },
  ja: {
    input: "LaTeX入力",
    displayMode: "ディスプレイ表示",
    preview: "プレビュー",
    palette: "挿入",
    examples: "例",
    clear: "消去",
    empty: "LaTeXを入力するとプレビューが表示されます。",
    renderError: "KaTeXがこの入力を解釈できませんでした：",
  },
  es: {
    input: "Entrada LaTeX",
    displayMode: "Modo de visualización",
    preview: "Vista previa",
    palette: "Insertar",
    examples: "Ejemplos",
    clear: "Borrar",
    empty: "Escribe algo de LaTeX para ver la vista previa.",
    renderError: "KaTeX no pudo interpretar esta entrada:",
  },
  fr: {
    input: "Saisie LaTeX",
    displayMode: "Mode d'affichage",
    preview: "Aperçu",
    palette: "Insérer",
    examples: "Exemples",
    clear: "Effacer",
    empty: "Saisissez du LaTeX pour voir l'aperçu.",
    renderError: "KaTeX n'a pas pu interpréter cette saisie :",
  },
  de: {
    input: "LaTeX-Eingabe",
    displayMode: "Anzeigemodus",
    preview: "Vorschau",
    palette: "Einfügen",
    examples: "Beispiele",
    clear: "Leeren",
    empty: "Gib etwas LaTeX ein, um die Vorschau zu sehen.",
    renderError: "KaTeX konnte diese Eingabe nicht verarbeiten:",
  },
  "pt-BR": {
    input: "Entrada LaTeX",
    displayMode: "Modo de exibição",
    preview: "Pré-visualização",
    palette: "Inserir",
    examples: "Exemplos",
    clear: "Limpar",
    empty: "Digite algum LaTeX para ver a pré-visualização.",
    renderError: "O KaTeX não conseguiu interpretar esta entrada:",
  },
  ko: {
    input: "LaTeX 입력",
    displayMode: "디스플레이 모드",
    preview: "미리보기",
    palette: "삽입",
    examples: "예제",
    clear: "지우기",
    empty: "LaTeX를 입력하면 미리보기가 표시됩니다.",
    renderError: "KaTeX가 이 입력을 해석할 수 없습니다:",
  },
  "zh-Hans": {
    input: "LaTeX 输入",
    displayMode: "显示模式",
    preview: "预览",
    palette: "插入",
    examples: "示例",
    clear: "清空",
    empty: "输入一些 LaTeX 即可查看预览。",
    renderError: "KaTeX 无法解析此输入：",
  },
  "zh-Hant": {
    input: "LaTeX 輸入",
    displayMode: "顯示模式",
    preview: "預覽",
    palette: "插入",
    examples: "範例",
    clear: "清除",
    empty: "輸入一些 LaTeX 即可查看預覽。",
    renderError: "KaTeX 無法解析此輸入：",
  },
  hi: {
    input: "LaTeX इनपुट",
    displayMode: "डिस्प्ले मोड",
    preview: "पूर्वावलोकन",
    palette: "सम्मिलित करें",
    examples: "उदाहरण",
    clear: "साफ़ करें",
    empty: "पूर्वावलोकन देखने के लिए कुछ LaTeX लिखें।",
    renderError: "KaTeX इस इनपुट को पार्स नहीं कर सका:",
  },
  ar: {
    input: "إدخال LaTeX",
    displayMode: "وضع العرض",
    preview: "معاينة",
    palette: "إدراج",
    examples: "أمثلة",
    clear: "مسح",
    empty: "اكتب بعض LaTeX لعرض المعاينة.",
    renderError: "تعذر على KaTeX تحليل هذا الإدخال:",
  },
  id: {
    input: "Masukan LaTeX",
    displayMode: "Mode tampilan",
    preview: "Pratinjau",
    palette: "Sisipkan",
    examples: "Contoh",
    clear: "Hapus",
    empty: "Ketik beberapa LaTeX untuk melihat pratinjau.",
    renderError: "KaTeX tidak dapat mengurai masukan ini:",
  },
} as const;

const PALETTE: { label: string; snippet: string }[] = [
  { label: "\\frac{a}{b}", snippet: "\\frac{a}{b}" },
  { label: "\\sqrt{x}", snippet: "\\sqrt{x}" },
  { label: "x^{n}", snippet: "x^{n}" },
  { label: "x_{i}", snippet: "x_{i}" },
  { label: "\\sum", snippet: "\\sum_{i=1}^{n}" },
  { label: "\\prod", snippet: "\\prod_{i=1}^{n}" },
  { label: "\\int", snippet: "\\int_{a}^{b}" },
  { label: "\\lim", snippet: "\\lim_{x \\to \\infty}" },
  { label: "\\partial", snippet: "\\frac{\\partial f}{\\partial x}" },
  { label: "\\infty", snippet: "\\infty" },
  { label: "\\alpha", snippet: "\\alpha" },
  { label: "\\beta", snippet: "\\beta" },
  { label: "\\gamma", snippet: "\\gamma" },
  { label: "\\theta", snippet: "\\theta" },
  { label: "\\lambda", snippet: "\\lambda" },
  { label: "\\mu", snippet: "\\mu" },
  { label: "\\pi", snippet: "\\pi" },
  { label: "\\sigma", snippet: "\\sigma" },
  { label: "\\phi", snippet: "\\phi" },
  { label: "\\omega", snippet: "\\omega" },
  { label: "\\times", snippet: "\\times" },
  { label: "\\cdot", snippet: "\\cdot" },
  { label: "\\pm", snippet: "\\pm" },
  { label: "\\leq", snippet: "\\leq" },
  { label: "\\geq", snippet: "\\geq" },
  { label: "\\neq", snippet: "\\neq" },
  { label: "\\approx", snippet: "\\approx" },
  { label: "\\rightarrow", snippet: "\\rightarrow" },
  { label: "\\left( \\right)", snippet: "\\left( x \\right)" },
  { label: "\\begin{pmatrix}", snippet: "\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}" },
];

const EXAMPLES: { label: string; tex: string }[] = [
  {
    label: "Quadratic formula",
    tex: "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}",
  },
  {
    label: "Euler's identity",
    tex: "e^{i\\pi} + 1 = 0",
  },
  {
    label: "Gaussian integral",
    tex: "\\int_{-\\infty}^{\\infty} e^{-x^2} \\, dx = \\sqrt{\\pi}",
  },
  {
    label: "Normal distribution",
    tex: "f(x) = \\frac{1}{\\sigma \\sqrt{2\\pi}} e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}",
  },
];

const EXAMPLE_LABELS: Record<string, string[]> = {
  en: ["Quadratic formula", "Euler's identity", "Gaussian integral", "Normal distribution"],
  ja: ["二次方程式の解の公式", "オイラーの等式", "ガウス積分", "正規分布"],
  es: ["Fórmula cuadrática", "Identidad de Euler", "Integral gaussiana", "Distribución normal"],
  fr: ["Formule quadratique", "Identité d'Euler", "Intégrale gaussienne", "Loi normale"],
  de: ["Quadratische Formel", "Eulersche Identität", "Gauß-Integral", "Normalverteilung"],
  "pt-BR": ["Fórmula quadrática", "Identidade de Euler", "Integral gaussiana", "Distribuição normal"],
  ko: ["이차방정식 근의 공식", "오일러 항등식", "가우스 적분", "정규분포"],
  "zh-Hans": ["二次公式", "欧拉恒等式", "高斯积分", "正态分布"],
  "zh-Hant": ["二次公式", "歐拉恆等式", "高斯積分", "常態分布"],
  hi: ["द्विघात सूत्र", "ऑयलर सर्वसमिका", "गाउसी समाकल", "प्रसामान्य बंटन"],
  ar: ["الصيغة التربيعية", "متطابقة أويلر", "التكامل الغاوسي", "التوزيع الطبيعي"],
  id: ["Rumus kuadrat", "Identitas Euler", "Integral Gauss", "Distribusi normal"],
};

export default function LatexEditor({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const exampleLabels = EXAMPLE_LABELS[locale] ?? EXAMPLE_LABELS.en;
  const [tex, setTex] = useState(DEFAULT_TEX);
  const [display, setDisplay] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved !== null) setTex(saved);
    } catch {
      // Storage unavailable: keep the default.
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, tex);
    } catch {
      // Ignore storage failures.
    }
  }, [tex]);

  const rendered = useMemo(() => {
    if (tex.trim() === "") return { html: "", error: null as string | null };
    try {
      const html = katex.renderToString(tex, {
        displayMode: display,
        throwOnError: true,
        strict: false,
      });
      return { html, error: null };
    } catch (e) {
      return { html: "", error: e instanceof Error ? e.message : String(e) };
    }
  }, [tex, display]);

  const insertSnippet = (snippet: string) => {
    const ta = textareaRef.current;
    if (!ta) {
      setTex((prev) => prev + snippet);
      return;
    }
    const start = ta.selectionStart ?? tex.length;
    const end = ta.selectionEnd ?? tex.length;
    const next = tex.slice(0, start) + snippet + tex.slice(end);
    setTex(next);
    requestAnimationFrame(() => {
      ta.focus();
      const pos = start + snippet.length;
      ta.setSelectionRange(pos, pos);
    });
  };

  return (
    <div>
      <div className="yt-row" style={{ alignItems: "flex-end", flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 320px" }}>
          <label className="yt-label" htmlFor="latex-input">
            {s.input}
          </label>
          <textarea
            id="latex-input"
            ref={textareaRef}
            className="yt-textarea"
            rows={5}
            value={tex}
            onChange={(e) => setTex(e.target.value)}
            spellCheck={false}
            style={{ fontFamily: "var(--yt-font-mono)", width: "100%" }}
          />
        </div>
      </div>

      <div className="yt-row" style={{ marginTop: "8px", flexWrap: "wrap" }}>
        <label style={{ display: "inline-flex", gap: "6px", alignItems: "center" }}>
          <input
            type="checkbox"
            checked={display}
            onChange={(e) => setDisplay(e.target.checked)}
          />
          {s.displayMode}
        </label>
        <button type="button" className="yt-btn" onClick={() => setTex("")}>
          {s.clear}
        </button>
      </div>

      <div style={{ marginTop: "16px" }}>
        <div className="yt-label">{s.palette}</div>
        <div className="yt-row" style={{ flexWrap: "wrap", gap: "6px" }}>
          {PALETTE.map((item) => (
            <button
              key={item.label}
              type="button"
              className="yt-btn"
              style={{ fontFamily: "var(--yt-font-mono)", fontSize: "0.85rem" }}
              onClick={() => insertSnippet(item.snippet)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginTop: "12px" }}>
        <div className="yt-label">{s.examples}</div>
        <div className="yt-row" style={{ flexWrap: "wrap", gap: "6px" }}>
          {EXAMPLES.map((ex, i) => (
            <button
              key={ex.label}
              type="button"
              className="yt-btn"
              onClick={() => setTex(ex.tex)}
            >
              {exampleLabels[i] ?? ex.label}
            </button>
          ))}
        </div>
      </div>

      <div className="yt-card" style={{ marginTop: "20px", overflowX: "auto" }}>
        <div className="yt-label">{s.preview}</div>
        {tex.trim() === "" ? (
          <p className="yt-muted" style={{ margin: 0 }}>
            {s.empty}
          </p>
        ) : rendered.error ? (
          <p style={{ color: "var(--yt-danger)", margin: 0 }} role="alert">
            {s.renderError} {rendered.error}
          </p>
        ) : (
          <div
            style={{ fontSize: "1.15rem", padding: "8px 0" }}
            // KaTeX output is generated locally from the user's own input.
            dangerouslySetInnerHTML={{ __html: rendered.html }}
          />
        )}
      </div>
    </div>
  );
}
