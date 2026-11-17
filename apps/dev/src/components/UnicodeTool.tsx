import { useMemo, useState } from "react";
import { usePersistentState } from "@yunedia/state/react";
import { codePointInfo, escapeUnicode, unescapeUnicode } from "@yunedia/core-dev";
import type { Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";

const dict = {
  en: {
    input: "Text",
    output: "Result",
    style: "Escape style",
    styleU: "\\uXXXX",
    styleUBrace: "\\u{...} (with braces)",
    styleHex: "0xXXXX",
    escape: "Escape",
    unescape: "Unescape",
    swap: "Use output as input",
    tableTitle: "Code points of the current input",
    char: "Character",
    codePoint: "Code point",
    decimal: "Decimal",
    utf8: "UTF-8 bytes",
    utf16: "UTF-16 units",
    surrogate: "Surrogate pair",
    yes: "Yes",
    no: "No",
    truncated: "The table shows the first 200 characters only.",
    invisible: "(control or space)",
  },
  ja: {
    input: "テキスト",
    output: "結果",
    style: "エスケープ形式",
    styleU: "\\uXXXX",
    styleUBrace: "\\u{...}（波括弧）",
    styleHex: "0xXXXX",
    escape: "エスケープ",
    unescape: "アンエスケープ",
    swap: "出力を入力にする",
    tableTitle: "現在の入力のコードポイント",
    char: "文字",
    codePoint: "コードポイント",
    decimal: "10進数",
    utf8: "UTF-8バイト",
    utf16: "UTF-16ユニット",
    surrogate: "サロゲートペア",
    yes: "はい",
    no: "いいえ",
    truncated: "表は最初の200文字のみ表示しています。",
    invisible: "（制御文字または空白）",
  },
  es: {
    input: "Texto",
    output: "Resultado",
    style: "Estilo de escape",
    styleU: "\\uXXXX",
    styleUBrace: "\\u{...} (con llaves)",
    styleHex: "0xXXXX",
    escape: "Escapar",
    unescape: "Desescapar",
    swap: "Usar la salida como entrada",
    tableTitle: "Puntos de código de la entrada actual",
    char: "Carácter",
    codePoint: "Punto de código",
    decimal: "Decimal",
    utf8: "Bytes UTF-8",
    utf16: "Unidades UTF-16",
    surrogate: "Par sustituto",
    yes: "Sí",
    no: "No",
    truncated: "La tabla muestra solo los primeros 200 caracteres.",
    invisible: "(control o espacio)",
  },
  fr: {
    input: "Texte",
    output: "Résultat",
    style: "Style d'échappement",
    styleU: "\\uXXXX",
    styleUBrace: "\\u{...} (avec accolades)",
    styleHex: "0xXXXX",
    escape: "Échapper",
    unescape: "Déséchapper",
    swap: "Utiliser la sortie comme entrée",
    tableTitle: "Points de code de l'entrée actuelle",
    char: "Caractère",
    codePoint: "Point de code",
    decimal: "Décimal",
    utf8: "Octets UTF-8",
    utf16: "Unités UTF-16",
    surrogate: "Paire de substitution",
    yes: "Oui",
    no: "Non",
    truncated: "Le tableau affiche uniquement les 200 premiers caractères.",
    invisible: "(contrôle ou espace)",
  },
  de: {
    input: "Text",
    output: "Ergebnis",
    style: "Escape-Stil",
    styleU: "\\uXXXX",
    styleUBrace: "\\u{...} (mit geschweiften Klammern)",
    styleHex: "0xXXXX",
    escape: "Escapen",
    unescape: "Unescapen",
    swap: "Ausgabe als Eingabe verwenden",
    tableTitle: "Codepoints der aktuellen Eingabe",
    char: "Zeichen",
    codePoint: "Codepoint",
    decimal: "Dezimal",
    utf8: "UTF-8-Bytes",
    utf16: "UTF-16-Einheiten",
    surrogate: "Surrogatpaar",
    yes: "Ja",
    no: "Nein",
    truncated: "Die Tabelle zeigt nur die ersten 200 Zeichen.",
    invisible: "(Steuerzeichen oder Leerzeichen)",
  },
  "pt-BR": {
    input: "Texto",
    output: "Resultado",
    style: "Estilo de escape",
    styleU: "\\uXXXX",
    styleUBrace: "\\u{...} (com chaves)",
    styleHex: "0xXXXX",
    escape: "Escapar",
    unescape: "Desescapar",
    swap: "Usar a saída como entrada",
    tableTitle: "Pontos de código da entrada atual",
    char: "Caractere",
    codePoint: "Ponto de código",
    decimal: "Decimal",
    utf8: "Bytes UTF-8",
    utf16: "Unidades UTF-16",
    surrogate: "Par substituto",
    yes: "Sim",
    no: "Não",
    truncated: "A tabela mostra apenas os primeiros 200 caracteres.",
    invisible: "(controle ou espaço)",
  },
  ko: {
    input: "텍스트",
    output: "결과",
    style: "이스케이프 형식",
    styleU: "\\uXXXX",
    styleUBrace: "\\u{...} (중괄호 포함)",
    styleHex: "0xXXXX",
    escape: "이스케이프",
    unescape: "이스케이프 해제",
    swap: "출력을 입력으로 사용",
    tableTitle: "현재 입력의 코드 포인트",
    char: "문자",
    codePoint: "코드 포인트",
    decimal: "10진수",
    utf8: "UTF-8 바이트",
    utf16: "UTF-16 단위",
    surrogate: "서로게이트 쌍",
    yes: "예",
    no: "아니오",
    truncated: "표는 처음 200자만 표시합니다.",
    invisible: "(제어 문자 또는 공백)",
  },
  "zh-Hans": {
    input: "文本",
    output: "结果",
    style: "转义样式",
    styleU: "\\uXXXX",
    styleUBrace: "\\u{...}（带大括号）",
    styleHex: "0xXXXX",
    escape: "转义",
    unescape: "取消转义",
    swap: "将输出用作输入",
    tableTitle: "当前输入的码点",
    char: "字符",
    codePoint: "码点",
    decimal: "十进制",
    utf8: "UTF-8 字节",
    utf16: "UTF-16 单元",
    surrogate: "代理对",
    yes: "是",
    no: "否",
    truncated: "表格仅显示前 200 个字符。",
    invisible: "（控制字符或空格）",
  },
  "zh-Hant": {
    input: "文字",
    output: "結果",
    style: "逸出樣式",
    styleU: "\\uXXXX",
    styleUBrace: "\\u{...}（含大括號）",
    styleHex: "0xXXXX",
    escape: "逸出",
    unescape: "取消逸出",
    swap: "將輸出用作輸入",
    tableTitle: "目前輸入的碼點",
    char: "字元",
    codePoint: "碼點",
    decimal: "十進位",
    utf8: "UTF-8 位元組",
    utf16: "UTF-16 單元",
    surrogate: "代理對",
    yes: "是",
    no: "否",
    truncated: "表格僅顯示前 200 個字元。",
    invisible: "（控制字元或空白）",
  },
  hi: {
    input: "टेक्स्ट",
    output: "परिणाम",
    style: "एस्केप शैली",
    styleU: "\\uXXXX",
    styleUBrace: "\\u{...} (ब्रेसिज़ के साथ)",
    styleHex: "0xXXXX",
    escape: "एस्केप करें",
    unescape: "अनएस्केप करें",
    swap: "आउटपुट को इनपुट के रूप में उपयोग करें",
    tableTitle: "वर्तमान इनपुट के कोड पॉइंट",
    char: "वर्ण",
    codePoint: "कोड पॉइंट",
    decimal: "दशमलव",
    utf8: "UTF-8 बाइट्स",
    utf16: "UTF-16 इकाइयाँ",
    surrogate: "सरोगेट युग्म",
    yes: "हाँ",
    no: "नहीं",
    truncated: "तालिका केवल पहले 200 वर्ण दिखाती है।",
    invisible: "(नियंत्रण या रिक्त स्थान)",
  },
  ar: {
    input: "النص",
    output: "النتيجة",
    style: "نمط الإفلات",
    styleU: "\\uXXXX",
    styleUBrace: "\\u{...} (مع أقواس معقوفة)",
    styleHex: "0xXXXX",
    escape: "إفلات",
    unescape: "إلغاء الإفلات",
    swap: "استخدام الإخراج كإدخال",
    tableTitle: "نقاط الترميز للإدخال الحالي",
    char: "الحرف",
    codePoint: "نقطة الترميز",
    decimal: "عشري",
    utf8: "بايتات UTF-8",
    utf16: "وحدات UTF-16",
    surrogate: "زوج بديل",
    yes: "نعم",
    no: "لا",
    truncated: "يعرض الجدول أول 200 حرف فقط.",
    invisible: "(تحكم أو مسافة)",
  },
  id: {
    input: "Teks",
    output: "Hasil",
    style: "Gaya escape",
    styleU: "\\uXXXX",
    styleUBrace: "\\u{...} (dengan kurung kurawal)",
    styleHex: "0xXXXX",
    escape: "Escape",
    unescape: "Unescape",
    swap: "Gunakan output sebagai input",
    tableTitle: "Code point dari input saat ini",
    char: "Karakter",
    codePoint: "Code point",
    decimal: "Desimal",
    utf8: "Byte UTF-8",
    utf16: "Unit UTF-16",
    surrogate: "Pasangan surrogate",
    yes: "Ya",
    no: "Tidak",
    truncated: "Tabel hanya menampilkan 200 karakter pertama.",
    invisible: "(kontrol atau spasi)",
  },
} as const;

type Style = "u" | "u-brace" | "hex";
const MAX_TABLE_CHARS = 200;

export default function UnicodeTool({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [input, setInput] = usePersistentState("unicode", "input", "", { backend: "session" });
  const [output, setOutput] = useState("");
  const [style, setStyle] = useState<Style>("u");

  const info = useMemo(() => codePointInfo(input), [input]);
  const shownInfo = info.slice(0, MAX_TABLE_CHARS);

  return (
    <div className="yt-editor">
      <div className="yt-editor-toolbar">
        <div>
          <label className="yt-label" htmlFor="uni-style">
            {s.style}
          </label>
          <select
            id="uni-style"
            className="yt-select"
            value={style}
            onChange={(e) => setStyle(e.target.value as Style)}
          >
            <option value="u">{s.styleU}</option>
            <option value="u-brace">{s.styleUBrace}</option>
            <option value="hex">{s.styleHex}</option>
          </select>
        </div>
        <button
          type="button"
          className="yt-btn yt-btn-primary"
          onClick={() => setOutput(escapeUnicode(input, style))}
        >
          {s.escape}
        </button>
        <button
          type="button"
          className="yt-btn"
          onClick={() => setOutput(unescapeUnicode(input))}
        >
          {s.unescape}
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
          <label className="yt-label" htmlFor="uni-input">
            {s.input}
          </label>
          <textarea
            id="uni-input"
            className="yt-textarea yt-code"
            rows={5}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
          />
        </div>
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="uni-output">
            {s.output}
          </label>
          <textarea
            id="uni-output"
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
      {info.length > 0 && (
        <div>
          <h3>{s.tableTitle}</h3>
          <div style={{ overflowX: "auto" }}>
            <table className="yt-table">
              <thead>
                <tr>
                  <th>{s.char}</th>
                  <th>{s.codePoint}</th>
                  <th>{s.decimal}</th>
                  <th>{s.utf8}</th>
                  <th>{s.utf16}</th>
                  <th>{s.surrogate}</th>
                </tr>
              </thead>
              <tbody>
                {shownInfo.map((row, i) => (
                  <tr key={i}>
                    <td>{row.char.trim() === "" ? <span className="yt-muted">{s.invisible}</span> : row.char}</td>
                    <td>
                      <code>{row.hex}</code>
                    </td>
                    <td>{row.codePoint}</td>
                    <td>
                      <code>{row.utf8}</code>
                    </td>
                    <td>
                      <code>{row.utf16}</code>
                    </td>
                    <td>{row.isSurrogatePair ? s.yes : s.no}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {info.length > MAX_TABLE_CHARS && <p className="yt-muted">{s.truncated}</p>}
        </div>
      )}
    </div>
  );
}
