import { useState } from "react";
import { usePersistentState } from "@yunedia/state/react";
import type { Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";

const dict = {
  en: {
    input: "Text or URL",
    output: "Result",
    mode: "Mode",
    component: "Component (encodeURIComponent)",
    full: "Full URL (encodeURI)",
    encode: "Encode",
    decode: "Decode",
    swap: "Use output as input",
    decodeError: "Could not decode: the input contains an invalid percent-escape sequence.",
  },
  ja: {
    input: "テキストまたはURL",
    output: "結果",
    mode: "モード",
    component: "コンポーネント（encodeURIComponent）",
    full: "URL全体（encodeURI）",
    encode: "エンコード",
    decode: "デコード",
    swap: "出力を入力にする",
    decodeError: "デコードできませんでした。入力に不正なパーセントエスケープが含まれています。",
  },
  es: {
    input: "Texto o URL",
    output: "Resultado",
    mode: "Modo",
    component: "Componente (encodeURIComponent)",
    full: "URL completa (encodeURI)",
    encode: "Codificar",
    decode: "Decodificar",
    swap: "Usar la salida como entrada",
    decodeError: "No se pudo decodificar: la entrada contiene una secuencia de escape porcentual no válida.",
  },
  fr: {
    input: "Texte ou URL",
    output: "Résultat",
    mode: "Mode",
    component: "Composant (encodeURIComponent)",
    full: "URL complète (encodeURI)",
    encode: "Encoder",
    decode: "Décoder",
    swap: "Utiliser la sortie comme entrée",
    decodeError: "Impossible de décoder : l'entrée contient une séquence d'échappement en pourcentage invalide.",
  },
  de: {
    input: "Text oder URL",
    output: "Ergebnis",
    mode: "Modus",
    component: "Komponente (encodeURIComponent)",
    full: "Vollständige URL (encodeURI)",
    encode: "Codieren",
    decode: "Decodieren",
    swap: "Ausgabe als Eingabe verwenden",
    decodeError: "Decodierung fehlgeschlagen: Die Eingabe enthält eine ungültige Prozent-Escape-Sequenz.",
  },
  "pt-BR": {
    input: "Texto ou URL",
    output: "Resultado",
    mode: "Modo",
    component: "Componente (encodeURIComponent)",
    full: "URL completa (encodeURI)",
    encode: "Codificar",
    decode: "Decodificar",
    swap: "Usar a saída como entrada",
    decodeError: "Não foi possível decodificar: a entrada contém uma sequência de escape percentual inválida.",
  },
  ko: {
    input: "텍스트 또는 URL",
    output: "결과",
    mode: "모드",
    component: "컴포넌트 (encodeURIComponent)",
    full: "전체 URL (encodeURI)",
    encode: "인코딩",
    decode: "디코딩",
    swap: "출력을 입력으로 사용",
    decodeError: "디코딩할 수 없습니다. 입력에 잘못된 퍼센트 이스케이프 시퀀스가 포함되어 있습니다.",
  },
  "zh-Hans": {
    input: "文本或 URL",
    output: "结果",
    mode: "模式",
    component: "组件（encodeURIComponent）",
    full: "完整 URL（encodeURI）",
    encode: "编码",
    decode: "解码",
    swap: "将输出用作输入",
    decodeError: "无法解码：输入包含无效的百分号转义序列。",
  },
  "zh-Hant": {
    input: "文字或 URL",
    output: "結果",
    mode: "模式",
    component: "元件（encodeURIComponent）",
    full: "完整 URL（encodeURI）",
    encode: "編碼",
    decode: "解碼",
    swap: "將輸出用作輸入",
    decodeError: "無法解碼：輸入包含無效的百分比逸出序列。",
  },
  hi: {
    input: "टेक्स्ट या URL",
    output: "परिणाम",
    mode: "मोड",
    component: "कंपोनेंट (encodeURIComponent)",
    full: "पूर्ण URL (encodeURI)",
    encode: "एन्कोड करें",
    decode: "डीकोड करें",
    swap: "आउटपुट को इनपुट के रूप में उपयोग करें",
    decodeError: "डीकोड नहीं हो सका: इनपुट में अमान्य प्रतिशत-एस्केप अनुक्रम है।",
  },
  ar: {
    input: "نص أو رابط",
    output: "النتيجة",
    mode: "الوضع",
    component: "المكوّن (encodeURIComponent)",
    full: "الرابط الكامل (encodeURI)",
    encode: "ترميز",
    decode: "فك الترميز",
    swap: "استخدام المخرجات كمدخلات",
    decodeError: "تعذر فك الترميز: تحتوي المدخلات على تسلسل هروب نسبي غير صالح.",
  },
  id: {
    input: "Teks atau URL",
    output: "Hasil",
    mode: "Mode",
    component: "Komponen (encodeURIComponent)",
    full: "URL lengkap (encodeURI)",
    encode: "Enkode",
    decode: "Dekode",
    swap: "Gunakan keluaran sebagai masukan",
    decodeError: "Tidak dapat mendekode: masukan mengandung urutan escape persen yang tidak valid.",
  },
} as const;

type Mode = "component" | "full";

export default function UrlEncode({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [input, setInput] = usePersistentState("url-encode", "input", "", { backend: "session" });
  const [output, setOutput] = useState("");
  const [mode, setMode] = useState<Mode>("component");
  const [error, setError] = useState<string | null>(null);

  const onEncode = () => {
    setOutput(mode === "component" ? encodeURIComponent(input) : encodeURI(input));
    setError(null);
  };

  const onDecode = () => {
    try {
      setOutput(mode === "component" ? decodeURIComponent(input) : decodeURI(input));
      setError(null);
    } catch {
      setError(s.decodeError);
    }
  };

  return (
    <div className="yt-editor">
      <div className="yt-editor-toolbar">
        <div>
          <label className="yt-label" htmlFor="url-mode">
            {s.mode}
          </label>
          <select
            id="url-mode"
            className="yt-select"
            value={mode}
            onChange={(e) => setMode(e.target.value as Mode)}
          >
            <option value="component">{s.component}</option>
            <option value="full">{s.full}</option>
          </select>
        </div>
        <button type="button" className="yt-btn yt-btn-primary" onClick={onEncode}>
          {s.encode}
        </button>
        <button type="button" className="yt-btn" onClick={onDecode}>
          {s.decode}
        </button>
        <button
          type="button"
          className="yt-btn"
          onClick={() => {
            setInput(output);
            setOutput("");
            setError(null);
          }}
        >
          {s.swap}
        </button>
      </div>
      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}
      <div className="yt-editor-panes">
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="url-input">
            {s.input}
          </label>
          <textarea
            id="url-input"
            className="yt-textarea yt-code"
            rows={5}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
          />
        </div>
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="url-output">
            {s.output}
          </label>
          <textarea
            id="url-output"
            className="yt-textarea yt-code"
            rows={5}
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
