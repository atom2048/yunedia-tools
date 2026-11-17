import { useState } from "react";
import { usePersistentState } from "@yunedia/state/react";
import { decodeHtmlEntities, encodeHtmlEntities } from "@yunedia/core-dev";
import type { Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";

const dict = {
  en: {
    input: "Input",
    output: "Result",
    mode: "Encode mode",
    minimal: "Minimal (& < > \" ' only)",
    named: "Named entities (&copy; style)",
    numeric: "Numeric references (&#169; style)",
    encode: "Encode",
    decode: "Decode",
    swap: "Use output as input",
  },
  ja: {
    input: "入力",
    output: "結果",
    mode: "エンコード方式",
    minimal: "最小限（& < > \" ' のみ）",
    named: "名前付きエンティティ（&copy; 形式）",
    numeric: "数値文字参照（&#169; 形式）",
    encode: "エンコード",
    decode: "デコード",
    swap: "出力を入力にする",
  },
  es: {
    input: "Entrada",
    output: "Resultado",
    mode: "Modo de codificación",
    minimal: "Mínimo (solo & < > \" ')",
    named: "Entidades con nombre (estilo &copy;)",
    numeric: "Referencias numéricas (estilo &#169;)",
    encode: "Codificar",
    decode: "Decodificar",
    swap: "Usar la salida como entrada",
  },
  fr: {
    input: "Entrée",
    output: "Résultat",
    mode: "Mode d'encodage",
    minimal: "Minimal (& < > \" ' uniquement)",
    named: "Entités nommées (style &copy;)",
    numeric: "Références numériques (style &#169;)",
    encode: "Encoder",
    decode: "Décoder",
    swap: "Utiliser la sortie comme entrée",
  },
  de: {
    input: "Eingabe",
    output: "Ergebnis",
    mode: "Codierungsmodus",
    minimal: "Minimal (nur & < > \" ')",
    named: "Benannte Entitäten (Stil &copy;)",
    numeric: "Numerische Referenzen (Stil &#169;)",
    encode: "Codieren",
    decode: "Decodieren",
    swap: "Ausgabe als Eingabe verwenden",
  },
  "pt-BR": {
    input: "Entrada",
    output: "Resultado",
    mode: "Modo de codificação",
    minimal: "Mínimo (apenas & < > \" ')",
    named: "Entidades nomeadas (estilo &copy;)",
    numeric: "Referências numéricas (estilo &#169;)",
    encode: "Codificar",
    decode: "Decodificar",
    swap: "Usar a saída como entrada",
  },
  ko: {
    input: "입력",
    output: "결과",
    mode: "인코딩 방식",
    minimal: "최소 (& < > \" ' 만)",
    named: "이름 있는 엔터티 (&copy; 형식)",
    numeric: "숫자 문자 참조 (&#169; 형식)",
    encode: "인코딩",
    decode: "디코딩",
    swap: "출력을 입력으로 사용",
  },
  "zh-Hans": {
    input: "输入",
    output: "结果",
    mode: "编码模式",
    minimal: "最小（仅 & < > \" '）",
    named: "命名实体（&copy; 样式）",
    numeric: "数值引用（&#169; 样式）",
    encode: "编码",
    decode: "解码",
    swap: "将输出用作输入",
  },
  "zh-Hant": {
    input: "輸入",
    output: "結果",
    mode: "編碼模式",
    minimal: "最小（僅 & < > \" '）",
    named: "命名實體（&copy; 樣式）",
    numeric: "數值參照（&#169; 樣式）",
    encode: "編碼",
    decode: "解碼",
    swap: "將輸出用作輸入",
  },
  hi: {
    input: "इनपुट",
    output: "परिणाम",
    mode: "एन्कोड मोड",
    minimal: "न्यूनतम (केवल & < > \" ')",
    named: "नामित एंटिटी (&copy; शैली)",
    numeric: "संख्यात्मक संदर्भ (&#169; शैली)",
    encode: "एन्कोड करें",
    decode: "डिकोड करें",
    swap: "आउटपुट को इनपुट के रूप में उपयोग करें",
  },
  ar: {
    input: "الإدخال",
    output: "النتيجة",
    mode: "وضع الترميز",
    minimal: "الحد الأدنى (& < > \" ' فقط)",
    named: "كيانات مسماة (نمط &copy;)",
    numeric: "مراجع رقمية (نمط &#169;)",
    encode: "ترميز",
    decode: "فك الترميز",
    swap: "استخدام الإخراج كإدخال",
  },
  id: {
    input: "Input",
    output: "Hasil",
    mode: "Mode encode",
    minimal: "Minimal (hanya & < > \" ')",
    named: "Entitas bernama (gaya &copy;)",
    numeric: "Referensi numerik (gaya &#169;)",
    encode: "Encode",
    decode: "Decode",
    swap: "Gunakan output sebagai input",
  },
} as const;

type Mode = "minimal" | "named" | "numeric";

export default function HtmlEntities({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [input, setInput] = usePersistentState("html-entities", "input", "", { backend: "session" });
  const [output, setOutput] = useState("");
  const [mode, setMode] = useState<Mode>("minimal");

  return (
    <div className="yt-editor">
      <div className="yt-editor-toolbar">
        <div>
          <label className="yt-label" htmlFor="he-mode">
            {s.mode}
          </label>
          <select
            id="he-mode"
            className="yt-select"
            value={mode}
            onChange={(e) => setMode(e.target.value as Mode)}
          >
            <option value="minimal">{s.minimal}</option>
            <option value="named">{s.named}</option>
            <option value="numeric">{s.numeric}</option>
          </select>
        </div>
        <button
          type="button"
          className="yt-btn yt-btn-primary"
          onClick={() => setOutput(encodeHtmlEntities(input, mode))}
        >
          {s.encode}
        </button>
        <button
          type="button"
          className="yt-btn"
          onClick={() => setOutput(decodeHtmlEntities(input))}
        >
          {s.decode}
        </button>
        <button
          type="button"
          className="yt-btn"
          onClick={() => {
            setInput(output);
            setOutput("");
          }}
        >
          {s.swap}
        </button>
      </div>
      <div className="yt-editor-panes">
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="he-input">
            {s.input}
          </label>
          <textarea
            id="he-input"
            className="yt-textarea yt-code"
            rows={6}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
          />
        </div>
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="he-output">
            {s.output}
          </label>
          <textarea
            id="he-output"
            className="yt-textarea yt-code"
            rows={6}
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
