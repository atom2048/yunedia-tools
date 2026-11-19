import { useState } from "react";
import { usePersistentState } from "@yunedia/state/react";
import { checkJson, formatJson, minifyJson, sortJsonKeys } from "@yunedia/core-dev";
import { createTranslator, type Locale } from "@yunedia/i18n";
import { getTool, lt, toolUrl } from "@yunedia/tool-registry";
import { HANDOFF_LIMIT, encodeHandoff } from "@yunedia/ui/handoff";
import { useToolTracker } from "@yunedia/ui/analytics/react";
import CopyButton from "./CopyButton";
import CodeArea from "./CodeArea";
import { locateError, locateJsonError, type ErrorLocation } from "../lib/code-position";

const dict = {
  en: {
    input: "Input JSON",
    output: "Output",
    indent: "Indent",
    spaces2: "2 spaces",
    spaces4: "4 spaces",
    tab: "Tab",
    format: "Format",
    minify: "Minify",
    sort: "Sort keys",
    validate: "Validate only",
    valid: "Valid JSON.",
    invalid: "Invalid JSON:",
    placeholder: '{"name": "Yunedia", "tools": [1, 2, 3]}',
    inputChars: "input characters",
    outputChars: "output characters",
    errorLocation: "Line {line}, column {column}",
  },
  ja: {
    input: "入力JSON",
    output: "出力",
    indent: "インデント",
    spaces2: "スペース2",
    spaces4: "スペース4",
    tab: "タブ",
    format: "整形",
    minify: "圧縮",
    sort: "キーを並べ替え",
    validate: "検証のみ",
    valid: "有効なJSONです。",
    invalid: "無効なJSONです:",
    placeholder: '{"name": "Yunedia", "tools": [1, 2, 3]}',
    inputChars: "入力文字数",
    outputChars: "出力文字数",
    errorLocation: "{line}行目、{column}列目",
  },
  es: {
    input: "JSON de entrada",
    output: "Salida",
    indent: "Sangría",
    spaces2: "2 espacios",
    spaces4: "4 espacios",
    tab: "Tabulación",
    format: "Formatear",
    minify: "Minificar",
    sort: "Ordenar claves",
    validate: "Solo validar",
    valid: "JSON válido.",
    invalid: "JSON no válido:",
    placeholder: '{"name": "Yunedia", "tools": [1, 2, 3]}',
    inputChars: "caracteres de entrada",
    outputChars: "caracteres de salida",
    errorLocation: "Línea {line}, columna {column}",
  },
  fr: {
    input: "JSON d'entrée",
    output: "Sortie",
    indent: "Indentation",
    spaces2: "2 espaces",
    spaces4: "4 espaces",
    tab: "Tabulation",
    format: "Formater",
    minify: "Minifier",
    sort: "Trier les clés",
    validate: "Valider uniquement",
    valid: "JSON valide.",
    invalid: "JSON invalide :",
    placeholder: '{"name": "Yunedia", "tools": [1, 2, 3]}',
    inputChars: "caractères en entrée",
    outputChars: "caractères en sortie",
    errorLocation: "Ligne {line}, colonne {column}",
  },
  de: {
    input: "Eingabe-JSON",
    output: "Ausgabe",
    indent: "Einrückung",
    spaces2: "2 Leerzeichen",
    spaces4: "4 Leerzeichen",
    tab: "Tabulator",
    format: "Formatieren",
    minify: "Minifizieren",
    sort: "Schlüssel sortieren",
    validate: "Nur prüfen",
    valid: "Gültiges JSON.",
    invalid: "Ungültiges JSON:",
    placeholder: '{"name": "Yunedia", "tools": [1, 2, 3]}',
    inputChars: "Eingabezeichen",
    outputChars: "Ausgabezeichen",
    errorLocation: "Zeile {line}, Spalte {column}",
  },
  "pt-BR": {
    input: "JSON de entrada",
    output: "Saída",
    indent: "Recuo",
    spaces2: "2 espaços",
    spaces4: "4 espaços",
    tab: "Tabulação",
    format: "Formatar",
    minify: "Minificar",
    sort: "Ordenar chaves",
    validate: "Apenas validar",
    valid: "JSON válido.",
    invalid: "JSON inválido:",
    placeholder: '{"name": "Yunedia", "tools": [1, 2, 3]}',
    inputChars: "caracteres de entrada",
    outputChars: "caracteres de saída",
    errorLocation: "Linha {line}, coluna {column}",
  },
  ko: {
    input: "입력 JSON",
    output: "출력",
    indent: "들여쓰기",
    spaces2: "공백 2칸",
    spaces4: "공백 4칸",
    tab: "탭",
    format: "서식 지정",
    minify: "축소",
    sort: "키 정렬",
    validate: "유효성만 검사",
    valid: "유효한 JSON입니다.",
    invalid: "유효하지 않은 JSON:",
    placeholder: '{"name": "Yunedia", "tools": [1, 2, 3]}',
    inputChars: "입력 문자 수",
    outputChars: "출력 문자 수",
    errorLocation: "{line}행, {column}열",
  },
  "zh-Hans": {
    input: "输入 JSON",
    output: "输出",
    indent: "缩进",
    spaces2: "2 个空格",
    spaces4: "4 个空格",
    tab: "制表符",
    format: "格式化",
    minify: "压缩",
    sort: "键排序",
    validate: "仅验证",
    valid: "JSON 有效。",
    invalid: "JSON 无效：",
    placeholder: '{"name": "Yunedia", "tools": [1, 2, 3]}',
    inputChars: "输入字符数",
    outputChars: "输出字符数",
    errorLocation: "第 {line} 行第 {column} 列",
  },
  "zh-Hant": {
    input: "輸入 JSON",
    output: "輸出",
    indent: "縮排",
    spaces2: "2 個空格",
    spaces4: "4 個空格",
    tab: "定位字元",
    format: "格式化",
    minify: "壓縮",
    sort: "鍵排序",
    validate: "僅驗證",
    valid: "JSON 有效。",
    invalid: "JSON 無效：",
    placeholder: '{"name": "Yunedia", "tools": [1, 2, 3]}',
    inputChars: "輸入字元數",
    outputChars: "輸出字元數",
    errorLocation: "第 {line} 行第 {column} 列",
  },
  hi: {
    input: "इनपुट JSON",
    output: "आउटपुट",
    indent: "इंडेंट",
    spaces2: "2 रिक्त स्थान",
    spaces4: "4 रिक्त स्थान",
    tab: "टैब",
    format: "फ़ॉर्मैट करें",
    minify: "छोटा करें",
    sort: "कुंजियाँ क्रमबद्ध करें",
    validate: "केवल सत्यापित करें",
    valid: "मान्य JSON है।",
    invalid: "अमान्य JSON:",
    placeholder: '{"name": "Yunedia", "tools": [1, 2, 3]}',
    inputChars: "इनपुट वर्ण",
    outputChars: "आउटपुट वर्ण",
    errorLocation: "पंक्ति {line}, स्तंभ {column}",
  },
  ar: {
    input: "JSON المدخل",
    output: "المخرجات",
    indent: "المسافة البادئة",
    spaces2: "مسافتان",
    spaces4: "4 مسافات",
    tab: "علامة تبويب",
    format: "تنسيق",
    minify: "تصغير",
    sort: "فرز المفاتيح",
    validate: "التحقق فقط",
    valid: "JSON صالح.",
    invalid: "JSON غير صالح:",
    placeholder: '{"name": "Yunedia", "tools": [1, 2, 3]}',
    inputChars: "أحرف الإدخال",
    outputChars: "أحرف الإخراج",
    errorLocation: "السطر {line}، العمود {column}",
  },
  id: {
    input: "JSON masukan",
    output: "Keluaran",
    indent: "Indentasi",
    spaces2: "2 spasi",
    spaces4: "4 spasi",
    tab: "Tab",
    format: "Format",
    minify: "Perkecil",
    sort: "Urutkan kunci",
    validate: "Validasi saja",
    valid: "JSON valid.",
    invalid: "JSON tidak valid:",
    placeholder: '{"name": "Yunedia", "tools": [1, 2, 3]}',
    inputChars: "karakter masukan",
    outputChars: "karakter keluaran",
    errorLocation: "Baris {line}, kolom {column}",
  },
} as const;

type IndentChoice = "2" | "4" | "tab";

/** Pretty-print with tabs by converting structural 2-space indents. */
function tabify(text: string): string {
  return text.replace(/^((?:  )+)/gm, (m) => "\t".repeat(m.length / 2));
}

export default function JsonFormatter({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [input, setInput] = usePersistentState("json-formatter", "input", "", { backend: "session" });
  const [output, setOutput] = useState("");
  const [indent, setIndent] = useState<IndentChoice>("2");
  const [error, setError] = useState<string | null>(null);
  const [errorLoc, setErrorLoc] = useState<ErrorLocation | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  // G3 instrumentation (G1 pattern): an operation on non-empty input
  // is started; a produced output is completed; a shown parse error
  // is failed. Empty input counts nothing (METRICS_DEFINITIONS §1.2).
  const tracker = useToolTracker("json-formatter");

  const run = (fn: () => string) => {
    setMessage(null);
    const counted = input.trim() !== "";
    if (counted) tracker.started();
    try {
      setOutput(fn());
      setError(null);
      setErrorLoc(null);
      if (counted) tracker.completed();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setErrorLoc(locateError(input, e) ?? locateJsonError(input));
      if (counted) tracker.failed();
    }
  };

  const onFormat = () =>
    run(() =>
      indent === "tab" ? tabify(formatJson(input, 2)) : formatJson(input, Number(indent)),
    );
  const onMinify = () => run(() => minifyJson(input));
  const onSort = () =>
    run(() =>
      indent === "tab"
        ? tabify(sortJsonKeys(input, 2))
        : sortJsonKeys(input, Number(indent)),
    );
  // "Next action" handoff links: the formatted output (or the raw input
  // when nothing has been formatted yet) rides in the URL fragment
  // (#h=), which never reaches a server. Over the limit the links are
  // disabled with an explanation instead of truncating.
  const t = createTranslator(locale);
  const passText = output !== "" ? output : input;
  const passFrag = passText === "" ? null : encodeHandoff(passText);
  const tooLargeNote = t("handoff.tooLarge").replace(
    "{limit}",
    HANDOFF_LIMIT.toLocaleString("en-US"),
  );
  const nextTools = [getTool("data-convert")!, getTool("json-schema")!];

  const onValidate = () => {
    const result = checkJson(input);
    setError(null);
    setErrorLoc(null);
    setMessage(null);
    const counted = input.trim() !== "";
    if (counted) tracker.started();
    if (result.valid) {
      setMessage(s.valid);
      if (counted) tracker.completed();
    } else {
      setError(`${s.invalid} ${result.error ?? ""}`);
      setErrorLoc(locateError(input, result.error ?? "") ?? locateJsonError(input));
      if (counted) tracker.failed();
    }
  };

  return (
    <div className="yt-editor">
      <div className="yt-editor-toolbar">
        <div>
          <label className="yt-label" htmlFor="json-indent">
            {s.indent}
          </label>
          <select
            id="json-indent"
            className="yt-select"
            value={indent}
            onChange={(e) => setIndent(e.target.value as IndentChoice)}
          >
            <option value="2">{s.spaces2}</option>
            <option value="4">{s.spaces4}</option>
            <option value="tab">{s.tab}</option>
          </select>
        </div>
        <button type="button" className="yt-btn yt-btn-primary" onClick={onFormat}>
          {s.format}
        </button>
        <button type="button" className="yt-btn" onClick={onMinify}>
          {s.minify}
        </button>
        <button type="button" className="yt-btn" onClick={onSort}>
          {s.sort}
        </button>
        <button type="button" className="yt-btn" onClick={onValidate}>
          {s.validate}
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
      {message && <p role="status">{message}</p>}
      <div className="yt-editor-panes">
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="json-input">
            {s.input}
          </label>
          <CodeArea
            id="json-input"
            rows={10}
            value={input}
            placeholder={s.placeholder}
            onChange={(e) => setInput(e.target.value)}
            errorLine={errorLoc?.line ?? null}
            ariaInvalid={error !== null}
          />
        </div>
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="json-output">
            {s.output}
          </label>
          <CodeArea id="json-output" rows={10} value={output} readOnly />
        </div>
      </div>
      <div className="yt-toolbar">
        <CopyButton locale={locale} text={output} />
        <span className="yt-muted">
          {s.inputChars}: {input.length} / {s.outputChars}: {output.length}
        </span>
      </div>
      <div className="yt-row">
        <span className="yt-muted">{t("handoff.next")}</span>
        {nextTools.map((tool) =>
          passFrag ? (
            <a key={tool.id} className="yt-btn" href={`${toolUrl(tool, locale)}${passFrag}`}>
              {lt(tool.name, locale)}
            </a>
          ) : (
            <button
              key={tool.id}
              type="button"
              className="yt-btn"
              disabled
              title={passText.length > HANDOFF_LIMIT ? tooLargeNote : undefined}
            >
              {lt(tool.name, locale)}
            </button>
          ),
        )}
      </div>
    </div>
  );
}
