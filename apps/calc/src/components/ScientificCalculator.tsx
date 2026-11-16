import { useRef, useState } from "react";
import { usePersistentState } from "@yunedia/state/react";
import { evaluateExpression, formatNumber } from "@yunedia/core-math";
import type { Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";

const dict = {
  en: {
    expression: "Expression",
    placeholder: "e.g. sin(30) + sqrt(16) * 2^3",
    evaluate: "Calculate",
    result: "Result",
    degrees: "DEG",
    radians: "RAD",
    angleUnit: "Angle unit",
    examples: "Examples",
    clear: "Clear",
  },
  ja: {
    expression: "式",
    placeholder: "例：sin(30) + sqrt(16) * 2^3",
    evaluate: "計算する",
    result: "結果",
    degrees: "DEG（度）",
    radians: "RAD（ラジアン）",
    angleUnit: "角度の単位",
    examples: "入力例",
    clear: "クリア",
  },
  es: {
    expression: "Expresión",
    placeholder: "p. ej. sin(30) + sqrt(16) * 2^3",
    evaluate: "Calcular",
    result: "Resultado",
    degrees: "DEG (grados)",
    radians: "RAD (radianes)",
    angleUnit: "Unidad de ángulo",
    examples: "Ejemplos",
    clear: "Borrar",
  },
  fr: {
    expression: "Expression",
    placeholder: "ex. sin(30) + sqrt(16) * 2^3",
    evaluate: "Calculer",
    result: "Résultat",
    degrees: "DEG (degrés)",
    radians: "RAD (radians)",
    angleUnit: "Unité d'angle",
    examples: "Exemples",
    clear: "Effacer",
  },
  de: {
    expression: "Ausdruck",
    placeholder: "z. B. sin(30) + sqrt(16) * 2^3",
    evaluate: "Berechnen",
    result: "Ergebnis",
    degrees: "DEG (Grad)",
    radians: "RAD (Radiant)",
    angleUnit: "Winkeleinheit",
    examples: "Beispiele",
    clear: "Löschen",
  },
  "pt-BR": {
    expression: "Expressão",
    placeholder: "ex.: sin(30) + sqrt(16) * 2^3",
    evaluate: "Calcular",
    result: "Resultado",
    degrees: "DEG (graus)",
    radians: "RAD (radianos)",
    angleUnit: "Unidade de ângulo",
    examples: "Exemplos",
    clear: "Limpar",
  },
  ko: {
    expression: "식",
    placeholder: "예: sin(30) + sqrt(16) * 2^3",
    evaluate: "계산하기",
    result: "결과",
    degrees: "DEG (도)",
    radians: "RAD (라디안)",
    angleUnit: "각도 단위",
    examples: "입력 예시",
    clear: "지우기",
  },
  "zh-Hans": {
    expression: "表达式",
    placeholder: "例如 sin(30) + sqrt(16) * 2^3",
    evaluate: "计算",
    result: "结果",
    degrees: "DEG (度)",
    radians: "RAD (弧度)",
    angleUnit: "角度单位",
    examples: "示例",
    clear: "清除",
  },
  "zh-Hant": {
    expression: "運算式",
    placeholder: "例如 sin(30) + sqrt(16) * 2^3",
    evaluate: "計算",
    result: "結果",
    degrees: "DEG (度)",
    radians: "RAD (弧度)",
    angleUnit: "角度單位",
    examples: "範例",
    clear: "清除",
  },
  hi: {
    expression: "व्यंजक",
    placeholder: "उदा. sin(30) + sqrt(16) * 2^3",
    evaluate: "गणना करें",
    result: "परिणाम",
    degrees: "DEG (डिग्री)",
    radians: "RAD (रेडियन)",
    angleUnit: "कोण इकाई",
    examples: "उदाहरण",
    clear: "साफ़ करें",
  },
  ar: {
    expression: "التعبير",
    placeholder: "مثال: sin(30) + sqrt(16) * 2^3",
    evaluate: "احسب",
    result: "النتيجة",
    degrees: "DEG (درجات)",
    radians: "RAD (راديان)",
    angleUnit: "وحدة الزاوية",
    examples: "أمثلة",
    clear: "مسح",
  },
  id: {
    expression: "Ekspresi",
    placeholder: "cth. sin(30) + sqrt(16) * 2^3",
    evaluate: "Hitung",
    result: "Hasil",
    degrees: "DEG (derajat)",
    radians: "RAD (radian)",
    angleUnit: "Satuan sudut",
    examples: "Contoh",
    clear: "Hapus",
  },
} as const;

const INSERTS: { label: string; text: string }[] = [
  { label: "sin", text: "sin(" },
  { label: "cos", text: "cos(" },
  { label: "tan", text: "tan(" },
  { label: "asin", text: "asin(" },
  { label: "acos", text: "acos(" },
  { label: "atan", text: "atan(" },
  { label: "ln", text: "ln(" },
  { label: "log", text: "log(" },
  { label: "√", text: "sqrt(" },
  { label: "∛", text: "cbrt(" },
  { label: "abs", text: "abs(" },
  { label: "exp", text: "exp(" },
  { label: "π", text: "pi" },
  { label: "e", text: "e" },
  { label: "τ", text: "tau" },
  { label: "^", text: "^" },
  { label: "!", text: "!" },
  { label: "(", text: "(" },
  { label: ")", text: ")" },
];

const EXAMPLES = ["sin(30)+cos(60)", "sqrt(2)^2", "log(1000)", "5!", "ln(e^2)", "2*pi*5"];

/**
 * Localized versions of the English error messages thrown by the shared
 * @yunedia packages, matched by pattern; interpolated values from the
 * original message are preserved via {0}, {1}, ... placeholders.
 * Unknown messages are returned unchanged.
 */
const PKG_ERRORS: { pattern: RegExp; text: Record<Locale, string> }[] = [
  {
    pattern: /^Division by zero$/,
    text: {
      en: "Division by zero",
      ja: "ゼロで割ることはできません",
      es: "División por cero",
      fr: "Division par zéro",
      de: "Division durch null",
      "pt-BR": "Divisão por zero",
      ko: "0으로 나눌 수 없습니다",
      "zh-Hans": "除以零",
      "zh-Hant": "除以零",
      hi: "शून्य से भाग",
      ar: "القسمة على صفر",
      id: "Pembagian dengan nol",
    },
  },
  {
    pattern: /^Factorial needs a non-negative integer$/,
    text: {
      en: "Factorial needs a non-negative integer",
      ja: "階乗には0以上の整数が必要です",
      es: "El factorial requiere un entero no negativo",
      fr: "La factorielle requiert un entier non négatif",
      de: "Die Fakultät erfordert eine nicht-negative ganze Zahl",
      "pt-BR": "O fatorial requer um inteiro não negativo",
      ko: "팩토리얼에는 음이 아닌 정수가 필요합니다",
      "zh-Hans": "阶乘需要非负整数",
      "zh-Hant": "階乘需要非負整數",
      hi: "क्रमगुणित के लिए ऋणेतर पूर्णांक आवश्यक है",
      ar: "المضروب يتطلب عددًا صحيحًا غير سالب",
      id: "Faktorial memerlukan bilangan bulat non-negatif",
    },
  },
  {
    pattern: /^Factorial is too large$/,
    text: {
      en: "Factorial is too large",
      ja: "階乗が大きすぎます",
      es: "El factorial es demasiado grande",
      fr: "La factorielle est trop grande",
      de: "Die Fakultät ist zu groß",
      "pt-BR": "O fatorial é grande demais",
      ko: "팩토리얼이 너무 큽니다",
      "zh-Hans": "阶乘太大",
      "zh-Hant": "階乘太大",
      hi: "क्रमगुणित बहुत बड़ा है",
      ar: "المضروب كبير جدًا",
      id: "Faktorial terlalu besar",
    },
  },
  {
    pattern: /^Unexpected end of expression$/,
    text: {
      en: "Unexpected end of expression",
      ja: "式が途中で終わっています",
      es: "Fin inesperado de la expresión",
      fr: "Fin inattendue de l'expression",
      de: "Unerwartetes Ende des Ausdrucks",
      "pt-BR": "Fim inesperado da expressão",
      ko: "식이 예상치 못하게 끝났습니다",
      "zh-Hans": "表达式意外结束",
      "zh-Hant": "運算式意外結束",
      hi: "व्यंजक का अप्रत्याशित अंत",
      ar: "نهاية غير متوقعة للتعبير",
      id: "Akhir ekspresi yang tidak terduga",
    },
  },
  {
    pattern: /^Missing closing parenthesis$/,
    text: {
      en: "Missing closing parenthesis",
      ja: "閉じ括弧がありません",
      es: "Falta el paréntesis de cierre",
      fr: "Parenthèse fermante manquante",
      de: "Schließende Klammer fehlt",
      "pt-BR": "Falta o parêntese de fechamento",
      ko: "닫는 괄호가 없습니다",
      "zh-Hans": "缺少右括号",
      "zh-Hant": "缺少右括號",
      hi: "बंद कोष्ठक गायब है",
      ar: "قوس الإغلاق مفقود",
      id: "Kurung tutup hilang",
    },
  },
  {
    pattern: /^Unexpected token$/,
    text: {
      en: "Unexpected token",
      ja: "予期しないトークンです",
      es: "Token inesperado",
      fr: "Jeton inattendu",
      de: "Unerwartetes Token",
      "pt-BR": "Token inesperado",
      ko: "예상치 못한 토큰입니다",
      "zh-Hans": "意外的标记",
      "zh-Hant": "意外的記號",
      hi: "अप्रत्याशित टोकन",
      ar: "رمز غير متوقع",
      id: "Token tidak terduga",
    },
  },
  {
    pattern: /^Unexpected trailing input$/,
    text: {
      en: "Unexpected trailing input",
      ja: "式の末尾に余分な入力があります",
      es: "Entrada adicional inesperada al final",
      fr: "Saisie supplémentaire inattendue à la fin",
      de: "Unerwartete zusätzliche Eingabe am Ende",
      "pt-BR": "Entrada extra inesperada no final",
      ko: "끝에 예상치 못한 입력이 있습니다",
      "zh-Hans": "末尾有多余的输入",
      "zh-Hant": "末尾有多餘的輸入",
      hi: "अंत में अप्रत्याशित अतिरिक्त इनपुट",
      ar: "إدخال زائد غير متوقع في النهاية",
      id: "Masukan tambahan tak terduga di akhir",
    },
  },
  {
    pattern: /^Result is not finite$/,
    text: {
      en: "Result is not finite",
      ja: "結果が有限値ではありません",
      es: "El resultado no es finito",
      fr: "Le résultat n'est pas fini",
      de: "Das Ergebnis ist nicht endlich",
      "pt-BR": "O resultado não é finito",
      ko: "결과가 유한하지 않습니다",
      "zh-Hans": "结果不是有限值",
      "zh-Hant": "結果不是有限值",
      hi: "परिणाम परिमित नहीं है",
      ar: "النتيجة ليست محدودة",
      id: "Hasilnya tidak terhingga",
    },
  },
  {
    pattern: /^Invalid number: (.*)$/,
    text: {
      en: "Invalid number: {0}",
      ja: "無効な数値です: {0}",
      es: "Número no válido: {0}",
      fr: "Nombre non valide : {0}",
      de: "Ungültige Zahl: {0}",
      "pt-BR": "Número inválido: {0}",
      ko: "잘못된 숫자입니다: {0}",
      "zh-Hans": "无效的数字：{0}",
      "zh-Hant": "無效的數字：{0}",
      hi: "अमान्य संख्या: {0}",
      ar: "رقم غير صالح: {0}",
      id: "Angka tidak valid: {0}",
    },
  },
  {
    pattern: /^Unknown name: (.*)$/,
    text: {
      en: "Unknown name: {0}",
      ja: "未知の名前です: {0}",
      es: "Nombre desconocido: {0}",
      fr: "Nom inconnu : {0}",
      de: "Unbekannter Name: {0}",
      "pt-BR": "Nome desconhecido: {0}",
      ko: "알 수 없는 이름입니다: {0}",
      "zh-Hans": "未知名称：{0}",
      "zh-Hant": "未知名稱：{0}",
      hi: "अज्ञात नाम: {0}",
      ar: "اسم غير معروف: {0}",
      id: "Nama tidak dikenal: {0}",
    },
  },
  {
    pattern: /^Unexpected character: (.*)$/,
    text: {
      en: "Unexpected character: {0}",
      ja: "予期しない文字です: {0}",
      es: "Carácter inesperado: {0}",
      fr: "Caractère inattendu : {0}",
      de: "Unerwartetes Zeichen: {0}",
      "pt-BR": "Caractere inesperado: {0}",
      ko: "예상치 못한 문자입니다: {0}",
      "zh-Hans": "意外的字符：{0}",
      "zh-Hant": "意外的字元：{0}",
      hi: "अप्रत्याशित वर्ण: {0}",
      ar: "حرف غير متوقع: {0}",
      id: "Karakter tidak terduga: {0}",
    },
  },
  {
    pattern: /^Function (.*) needs parentheses$/,
    text: {
      en: "Function {0} needs parentheses",
      ja: "関数 {0} には括弧が必要です",
      es: "La función {0} necesita paréntesis",
      fr: "La fonction {0} requiert des parenthèses",
      de: "Die Funktion {0} benötigt Klammern",
      "pt-BR": "A função {0} precisa de parênteses",
      ko: "함수 {0}에는 괄호가 필요합니다",
      "zh-Hans": "函数 {0} 需要括号",
      "zh-Hant": "函數 {0} 需要括號",
      hi: "फ़ंक्शन {0} के लिए कोष्ठक आवश्यक हैं",
      ar: "الدالة {0} تحتاج إلى أقواس",
      id: "Fungsi {0} memerlukan tanda kurung",
    },
  },
];

function localizePkgError(message: string, locale: Locale): string {
  for (const entry of PKG_ERRORS) {
    const match = entry.pattern.exec(message);
    if (!match) continue;
    let out = entry.text[locale] ?? entry.text.en;
    for (let i = 1; i < match.length; i += 1) {
      out = out.split(`{${i - 1}}`).join(match[i] ?? "");
    }
    return out;
  }
  return message;
}

export default function ScientificCalculator({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [expr, setExpr] = usePersistentState("scientific-calculator", "expr", "", { backend: "session" });
  const [unit, setUnit] = usePersistentState<"deg" | "rad">("scientific-calculator", "unit", "deg", { backend: "session" });
  const [result, setResult] = useState<string | null>(null);
  const [evaluatedExpr, setEvaluatedExpr] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function insert(text: string) {
    const el = inputRef.current;
    if (!el) {
      setExpr((prev) => prev + text);
      return;
    }
    const start = el.selectionStart ?? expr.length;
    const end = el.selectionEnd ?? expr.length;
    const next = expr.slice(0, start) + text + expr.slice(end);
    setExpr(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + text.length;
      el.setSelectionRange(pos, pos);
    });
  }

  function run() {
    const input = expr.trim();
    if (!input) return;
    try {
      const value = evaluateExpression(input, unit);
      setResult(formatNumber(value));
      setEvaluatedExpr(input);
      setError(null);
    } catch (e) {
      setResult(null);
      setEvaluatedExpr(null);
      setError(e instanceof Error ? localizePkgError(e.message, locale) : String(e));
    }
  }

  return (
    <div>
      <div className="yt-row" role="group" aria-label={s.angleUnit} style={{ marginBottom: "0.75rem" }}>
        <button
          type="button"
          className={unit === "deg" ? "yt-btn yt-btn-primary" : "yt-btn"}
          aria-pressed={unit === "deg"}
          onClick={() => setUnit("deg")}
        >
          {s.degrees}
        </button>
        <button
          type="button"
          className={unit === "rad" ? "yt-btn yt-btn-primary" : "yt-btn"}
          aria-pressed={unit === "rad"}
          onClick={() => setUnit("rad")}
        >
          {s.radians}
        </button>
      </div>

      <label className="yt-label" htmlFor="sci-expr">
        {s.expression}
      </label>
      <input
        id="sci-expr"
        ref={inputRef}
        className="yt-input"
        type="text"
        inputMode="text"
        autoComplete="off"
        spellCheck={false}
        placeholder={s.placeholder}
        value={expr}
        onChange={(e) => setExpr(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            run();
          }
        }}
        style={{ width: "100%", fontSize: "1.25rem" }}
      />

      <div className="yt-row" style={{ flexWrap: "wrap", marginTop: "0.75rem" }}>
        {INSERTS.map((b) => (
          <button key={b.label} type="button" className="yt-btn" onClick={() => insert(b.text)}>
            {b.label}
          </button>
        ))}
        <button
          type="button"
          className="yt-btn yt-btn-danger"
          onClick={() => {
            setExpr("");
            setResult(null);
            setEvaluatedExpr(null);
            setError(null);
            inputRef.current?.focus();
          }}
        >
          {s.clear}
        </button>
      </div>

      <div style={{ marginTop: "0.75rem" }}>
        <span className="yt-muted" style={{ marginRight: "0.5rem" }}>
          {s.examples}:
        </span>
        <span className="yt-row" style={{ flexWrap: "wrap", display: "inline-flex" }}>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              className="yt-btn"
              onClick={() => {
                setExpr(ex);
                setResult(null);
                setEvaluatedExpr(null);
                setError(null);
                inputRef.current?.focus();
              }}
            >
              {ex}
            </button>
          ))}
        </span>
      </div>

      <button
        type="button"
        className="yt-btn yt-btn-primary"
        style={{ marginTop: "1rem", width: "100%" }}
        onClick={run}
      >
        {s.evaluate}
      </button>

      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}
      {result !== null && (
        <div aria-live="polite" style={{ marginTop: "1rem" }}>
          <span className="yt-muted">{s.result}</span>
          <div className="yt-big-display" style={{ textAlign: "right", overflowWrap: "anywhere" }}>
            {result}
          </div>
          <div style={{ marginTop: "0.75rem", textAlign: "right" }}>
            <CopyButton locale={locale} text={`${evaluatedExpr ?? expr} = ${result}`} />
          </div>
        </div>
      )}
    </div>
  );
}
