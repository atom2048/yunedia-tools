import { useEffect, useState } from "react";
import { usePersistentState } from "@yunedia/state/react";
import { csvToJson, jsonToCsv } from "@yunedia/core-dev";
import { parse as parseYaml, stringify as stringifyYaml } from "yaml";
import { readHandoff } from "@yunedia/ui/handoff";
import { useToolTracker } from "@yunedia/ui/analytics/react";
import type { Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";
import CodeArea from "./CodeArea";
import { locateError, locateJsonError, type ErrorLocation } from "../lib/code-position";

/**
 * Best-effort format guess for a text that arrived via handoff, so
 * the receiving page opens ready to convert instead of assuming
 * JSON: JSON when it parses as JSON, CSV when the first line has a
 * comma and the whole text parses as CSV rows, otherwise null
 * (keep the current selection).
 */
function detectHandoffFormat(text: string): Format | null {
  try {
    JSON.parse(text);
    return "json";
  } catch {
    /* not JSON */
  }
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  if (firstLine.includes(",")) {
    try {
      csvToJson(text);
      return "csv";
    } catch {
      /* not CSV either */
    }
  }
  return null;
}

const dict = {
  en: {
    input: "Input",
    output: "Output",
    inputFormat: "Input format",
    outputFormat: "Output format",
    convert: "Convert",
    swap: "Swap formats",
    sample: "Load sample",
    errorPrefix: "Conversion failed:",
    errorLocation: "Line {line}, column {column}",
    csvNeedsObjects:
      "CSV output needs an array of objects (or a single object). Nested values are JSON-encoded into cells.",
  },
  ja: {
    input: "入力",
    output: "出力",
    inputFormat: "入力形式",
    outputFormat: "出力形式",
    convert: "変換",
    swap: "形式を入れ替え",
    sample: "サンプルを読み込む",
    errorPrefix: "変換に失敗しました:",
    errorLocation: "{line}行目、{column}列目",
    csvNeedsObjects:
      "CSV出力にはオブジェクトの配列（または単一のオブジェクト）が必要です。ネストした値はJSON文字列としてセルに入ります。",
  },
  es: {
    input: "Entrada",
    output: "Salida",
    inputFormat: "Formato de entrada",
    outputFormat: "Formato de salida",
    convert: "Convertir",
    swap: "Intercambiar formatos",
    sample: "Cargar ejemplo",
    errorPrefix: "Error de conversión:",
    errorLocation: "Línea {line}, columna {column}",
    csvNeedsObjects: "La salida CSV necesita una matriz de objetos (o un solo objeto). Los valores anidados se codifican en JSON dentro de las celdas.",
  },
  fr: {
    input: "Entrée",
    output: "Sortie",
    inputFormat: "Format d'entrée",
    outputFormat: "Format de sortie",
    convert: "Convertir",
    swap: "Inverser les formats",
    sample: "Charger un exemple",
    errorPrefix: "Échec de la conversion :",
    errorLocation: "Ligne {line}, colonne {column}",
    csvNeedsObjects: "La sortie CSV nécessite un tableau d'objets (ou un seul objet). Les valeurs imbriquées sont encodées en JSON dans les cellules.",
  },
  de: {
    input: "Eingabe",
    output: "Ausgabe",
    inputFormat: "Eingabeformat",
    outputFormat: "Ausgabeformat",
    convert: "Konvertieren",
    swap: "Formate tauschen",
    sample: "Beispiel laden",
    errorPrefix: "Konvertierung fehlgeschlagen:",
    errorLocation: "Zeile {line}, Spalte {column}",
    csvNeedsObjects: "Die CSV-Ausgabe benötigt ein Array von Objekten (oder ein einzelnes Objekt). Verschachtelte Werte werden als JSON in die Zellen kodiert.",
  },
  "pt-BR": {
    input: "Entrada",
    output: "Saída",
    inputFormat: "Formato de entrada",
    outputFormat: "Formato de saída",
    convert: "Converter",
    swap: "Trocar formatos",
    sample: "Carregar exemplo",
    errorPrefix: "Falha na conversão:",
    errorLocation: "Linha {line}, coluna {column}",
    csvNeedsObjects: "A saída CSV precisa de uma matriz de objetos (ou de um único objeto). Valores aninhados são codificados em JSON nas células.",
  },
  ko: {
    input: "입력",
    output: "출력",
    inputFormat: "입력 형식",
    outputFormat: "출력 형식",
    convert: "변환",
    swap: "형식 바꾸기",
    sample: "샘플 불러오기",
    errorPrefix: "변환 실패:",
    errorLocation: "{line}행, {column}열",
    csvNeedsObjects: "CSV 출력에는 객체 배열(또는 단일 객체)이 필요합니다. 중첩된 값은 JSON으로 인코딩되어 셀에 들어갑니다.",
  },
  "zh-Hans": {
    input: "输入",
    output: "输出",
    inputFormat: "输入格式",
    outputFormat: "输出格式",
    convert: "转换",
    swap: "交换格式",
    sample: "加载示例",
    errorPrefix: "转换失败：",
    errorLocation: "第 {line} 行第 {column} 列",
    csvNeedsObjects: "CSV 输出需要对象数组（或单个对象）。嵌套值会以 JSON 编码写入单元格。",
  },
  "zh-Hant": {
    input: "輸入",
    output: "輸出",
    inputFormat: "輸入格式",
    outputFormat: "輸出格式",
    convert: "轉換",
    swap: "交換格式",
    sample: "載入範例",
    errorPrefix: "轉換失敗：",
    errorLocation: "第 {line} 行第 {column} 列",
    csvNeedsObjects: "CSV 輸出需要物件陣列（或單一物件）。巢狀值會以 JSON 編碼寫入儲存格。",
  },
  hi: {
    input: "इनपुट",
    output: "आउटपुट",
    inputFormat: "इनपुट प्रारूप",
    outputFormat: "आउटपुट प्रारूप",
    convert: "रूपांतरित करें",
    swap: "प्रारूप बदलें",
    sample: "नमूना लोड करें",
    errorPrefix: "रूपांतरण विफल:",
    errorLocation: "पंक्ति {line}, स्तंभ {column}",
    csvNeedsObjects: "CSV आउटपुट के लिए ऑब्जेक्ट्स की सरणी (या एकल ऑब्जेक्ट) आवश्यक है। नेस्टेड मान JSON के रूप में सेल में एन्कोड किए जाते हैं।",
  },
  ar: {
    input: "الإدخال",
    output: "الإخراج",
    inputFormat: "تنسيق الإدخال",
    outputFormat: "تنسيق الإخراج",
    convert: "تحويل",
    swap: "تبديل التنسيقات",
    sample: "تحميل مثال",
    errorPrefix: "فشل التحويل:",
    errorLocation: "السطر {line}، العمود {column}",
    csvNeedsObjects: "يتطلب إخراج CSV مصفوفة من الكائنات (أو كائنًا واحدًا). تُرمَّز القيم المتداخلة بصيغة JSON داخل الخلايا.",
  },
  id: {
    input: "Masukan",
    output: "Keluaran",
    inputFormat: "Format masukan",
    outputFormat: "Format keluaran",
    convert: "Konversi",
    swap: "Tukar format",
    sample: "Muat contoh",
    errorPrefix: "Konversi gagal:",
    errorLocation: "Baris {line}, kolom {column}",
    csvNeedsObjects: "Keluaran CSV memerlukan larik objek (atau satu objek). Nilai bersarang dikodekan sebagai JSON ke dalam sel.",
  },
} as const;

type Format = "json" | "csv" | "yaml";

const SAMPLE = [
  { name: "Yunedia Tools", language: "TypeScript", year: 2026 },
  { name: "Example API", language: "JSON", year: 2025 },
];

function parseInput(text: string, format: Format): unknown {
  if (format === "json") return JSON.parse(text);
  if (format === "csv") return csvToJson(text);
  return parseYaml(text);
}

function serializeOutput(value: unknown, format: Format): string {
  if (format === "json") return JSON.stringify(value, null, 2);
  if (format === "yaml") return stringifyYaml(value);
  return jsonToCsv(value);
}

export default function DataConvert({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [input, setInput] = usePersistentState("data-convert", "input", "", { backend: "session" });
  const [output, setOutput] = useState("");
  const [inFormat, setInFormat] = useState<Format>("json");
  const [outFormat, setOutFormat] = useState<Format>("csv");
  const [error, setError] = useState<string | null>(null);
  const [errorLoc, setErrorLoc] = useState<ErrorLocation | null>(null);
  // G3 instrumentation (G1 pattern): a conversion run on non-empty
  // input is started; a produced output is completed; a shown
  // conversion error is failed.
  const tracker = useToolTracker("data-convert");
  // A text handed off from another tool (URL fragment) wins over the
  // session-saved draft; after taking it in, normal session saving applies.
  useEffect(() => {
    const handed = readHandoff();
    if (handed !== null) {
      setInput(handed);
      // The sender knows what it sent but the fragment carries no
      // format metadata; detect it so a handed-off CSV does not land
      // in a JSON-configured form (G3/G4 chain fix).
      const detected = detectHandoffFormat(handed);
      if (detected !== null) setInFormat(detected);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onConvert = () => {
    const counted = input.trim() !== "";
    if (counted) tracker.started();
    try {
      const value = parseInput(input, inFormat);
      setOutput(serializeOutput(value, outFormat));
      setError(null);
      setErrorLoc(null);
      if (counted) tracker.completed();
    } catch (e) {
      setError(`${s.errorPrefix} ${e instanceof Error ? e.message : String(e)}`);
      // JSON.parse messages carry a position on some engines and the
      // yaml parser attaches linePos; either way the input editor can
      // highlight the offending line when a location is known. When
      // the message carries nothing (current Chrome), fall back to
      // the grammar scan for JSON input.
      setErrorLoc(locateError(input, e) ?? (inFormat === "json" ? locateJsonError(input) : null));
      if (counted) tracker.failed();
    }
  };

  const onSwap = () => {
    setInFormat(outFormat);
    setOutFormat(inFormat);
    setInput(output);
    setOutput("");
    setError(null);
    setErrorLoc(null);
  };

  const onSample = () => {
    setInput(JSON.stringify(SAMPLE, null, 2));
    setInFormat("json");
    setError(null);
    setErrorLoc(null);
  };

  return (
    <div className="yt-editor">
      <div className="yt-editor-toolbar">
        <div>
          <label className="yt-label" htmlFor="dc-in-format">
            {s.inputFormat}
          </label>
          <select
            id="dc-in-format"
            className="yt-select"
            value={inFormat}
            onChange={(e) => setInFormat(e.target.value as Format)}
          >
            <option value="json">JSON</option>
            <option value="csv">CSV</option>
            <option value="yaml">YAML</option>
          </select>
        </div>
        <div>
          <label className="yt-label" htmlFor="dc-out-format">
            {s.outputFormat}
          </label>
          <select
            id="dc-out-format"
            className="yt-select"
            value={outFormat}
            onChange={(e) => setOutFormat(e.target.value as Format)}
          >
            <option value="json">JSON</option>
            <option value="csv">CSV</option>
            <option value="yaml">YAML</option>
          </select>
        </div>
        <button type="button" className="yt-btn yt-btn-primary" onClick={onConvert}>
          {s.convert}
        </button>
        <button type="button" className="yt-btn" onClick={onSwap}>
          {s.swap}
        </button>
        <button type="button" className="yt-btn" onClick={onSample}>
          {s.sample}
        </button>
      </div>
      {error && (
        <p className="yt-error" role="alert">
          {error}
          {errorLoc && (
            <>
              {" "}
              (
              {s.errorLocation
                .replace("{line}", String(errorLoc.line))
                .replace("{column}", String(errorLoc.column))}
              )
            </>
          )}
        </p>
      )}
      <div className="yt-editor-panes">
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="dc-input">
            {s.input}
          </label>
          <CodeArea
            id="dc-input"
            rows={10}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            errorLine={errorLoc?.line ?? null}
            ariaInvalid={error !== null}
          />
        </div>
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="dc-output">
            {s.output}
          </label>
          <CodeArea id="dc-output" rows={10} value={output} readOnly />
        </div>
      </div>
      <div className="yt-toolbar">
        <CopyButton locale={locale} text={output} />
      </div>
      <p className="yt-muted">{s.csvNeedsObjects}</p>
    </div>
  );
}
