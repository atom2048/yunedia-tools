import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { usePersistentState } from "@yunedia/state/react";
import { evaluateExpression, formatNumber } from "@yunedia/core-math";
import type { Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";

interface HistoryEntry {
  expr: string;
  result: string;
}

const STORAGE_KEY = "yt-calc-history";
const MAX_HISTORY = 50;

const dict = {
  en: {
    display: "Calculator display",
    history: "History",
    clearHistory: "Clear history",
    noHistory: "No calculations yet.",
    loadEntry: "Load this expression",
    keysHint: "Tip: you can type with your keyboard. Enter = equals, Esc = clear.",
  },
  ja: {
    display: "電卓の表示",
    history: "計算履歴",
    clearHistory: "履歴を消去",
    noHistory: "まだ計算履歴がありません。",
    loadEntry: "この式を読み込む",
    keysHint: "ヒント：キーボードでも入力できます。Enter = 計算、Esc = クリア。",
  },
  es: {
    display: "Pantalla de la calculadora",
    history: "Historial",
    clearHistory: "Borrar historial",
    noHistory: "Aún no hay cálculos.",
    loadEntry: "Cargar esta expresión",
    keysHint: "Consejo: puedes escribir con el teclado. Intro = igual, Esc = borrar.",
  },
  fr: {
    display: "Affichage de la calculatrice",
    history: "Historique",
    clearHistory: "Effacer l'historique",
    noHistory: "Aucun calcul pour le moment.",
    loadEntry: "Charger cette expression",
    keysHint: "Astuce : vous pouvez taper au clavier. Entrée = égal, Échap = effacer.",
  },
  de: {
    display: "Rechneranzeige",
    history: "Verlauf",
    clearHistory: "Verlauf löschen",
    noHistory: "Noch keine Berechnungen.",
    loadEntry: "Diesen Ausdruck laden",
    keysHint: "Tipp: Sie können mit der Tastatur tippen. Eingabe = Gleich, Esc = Löschen.",
  },
  "pt-BR": {
    display: "Visor da calculadora",
    history: "Histórico",
    clearHistory: "Limpar histórico",
    noHistory: "Nenhum cálculo ainda.",
    loadEntry: "Carregar esta expressão",
    keysHint: "Dica: você pode digitar com o teclado. Enter = igual, Esc = limpar.",
  },
  ko: {
    display: "계산기 화면",
    history: "기록",
    clearHistory: "기록 지우기",
    noHistory: "아직 계산 기록이 없습니다.",
    loadEntry: "이 식 불러오기",
    keysHint: "팁: 키보드로 입력할 수 있습니다. Enter = 계산, Esc = 지우기.",
  },
  "zh-Hans": {
    display: "计算器显示",
    history: "历史记录",
    clearHistory: "清除历史记录",
    noHistory: "尚无计算记录。",
    loadEntry: "载入此表达式",
    keysHint: "提示：可以使用键盘输入。Enter = 等于，Esc = 清除。",
  },
  "zh-Hant": {
    display: "計算機顯示",
    history: "歷史記錄",
    clearHistory: "清除歷史記錄",
    noHistory: "尚無計算記錄。",
    loadEntry: "載入此運算式",
    keysHint: "提示：可以使用鍵盤輸入。Enter = 等於，Esc = 清除。",
  },
  hi: {
    display: "कैलकुलेटर डिस्प्ले",
    history: "इतिहास",
    clearHistory: "इतिहास साफ़ करें",
    noHistory: "अभी तक कोई गणना नहीं है।",
    loadEntry: "यह व्यंजक लोड करें",
    keysHint: "टिप: आप कीबोर्ड से टाइप कर सकते हैं। Enter = बराबर, Esc = साफ़ करें।",
  },
  ar: {
    display: "شاشة الآلة الحاسبة",
    history: "السجل",
    clearHistory: "مسح السجل",
    noHistory: "لا توجد حسابات بعد.",
    loadEntry: "تحميل هذا التعبير",
    keysHint: "تلميح: يمكنك الكتابة بلوحة المفاتيح. Enter = يساوي، Esc = مسح.",
  },
  id: {
    display: "Layar kalkulator",
    history: "Riwayat",
    clearHistory: "Hapus riwayat",
    noHistory: "Belum ada perhitungan.",
    loadEntry: "Muat ekspresi ini",
    keysHint: "Tips: Anda dapat mengetik dengan keyboard. Enter = sama dengan, Esc = hapus.",
  },
} as const;

/** Convert the pretty display string into an evaluator string. */
function toEvalString(display: string): string {
  return display
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/([0-9.)])%/g, "$1/100");
}

const KEYS: { label: string; value: string; kind?: "primary" | "danger" }[] = [
  { label: "C", value: "C", kind: "danger" },
  { label: "⌫", value: "back" },
  { label: "%", value: "%" },
  { label: "÷", value: "÷" },
  { label: "7", value: "7" },
  { label: "8", value: "8" },
  { label: "9", value: "9" },
  { label: "×", value: "×" },
  { label: "4", value: "4" },
  { label: "5", value: "5" },
  { label: "6", value: "6" },
  { label: "−", value: "−" },
  { label: "1", value: "1" },
  { label: "2", value: "2" },
  { label: "3", value: "3" },
  { label: "+", value: "+" },
  { label: "(", value: "(" },
  { label: "0", value: "0" },
  { label: ")", value: ")" },
  { label: ".", value: "." },
];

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

export default function Calculator({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [expr, setExpr] = usePersistentState("calculator", "expr", "", { backend: "session" });
  const [error, setError] = useState<string | null>(null);
  const [fresh, setFresh] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as HistoryEntry[];
        if (Array.isArray(parsed)) setHistory(parsed.slice(0, MAX_HISTORY));
      }
    } catch {
      // Storage unavailable: history simply stays empty.
    }
    panelRef.current?.focus();
  }, []);

  function saveHistory(entries: HistoryEntry[]) {
    setHistory(entries);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage failures (private mode etc.).
    }
  }

  function input(token: string) {
    setError(null);
    if (fresh) {
      if (/[0-9.(]/.test(token)) {
        setExpr(token);
      } else {
        setExpr((prev) => prev + token);
      }
      setFresh(false);
      return;
    }
    setExpr((prev) => prev + token);
  }

  function runEquals() {
    const display = expr.trim();
    if (!display) return;
    try {
      const value = evaluateExpression(toEvalString(display), "rad");
      const result = formatNumber(value);
      saveHistory([{ expr: display, result }, ...history].slice(0, MAX_HISTORY));
      setExpr(result);
      setFresh(true);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? localizePkgError(e.message, locale) : String(e));
    }
  }

  function press(value: string) {
    if (value === "C") {
      setExpr("");
      setError(null);
      setFresh(false);
      return;
    }
    if (value === "back") {
      setExpr((prev) => prev.slice(0, -1));
      setError(null);
      setFresh(false);
      return;
    }
    input(value);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const k = e.key;
    if (/^[0-9.]$/.test(k) || k === "(" || k === ")" || k === "%" || k === "+") {
      e.preventDefault();
      input(k);
    } else if (k === "*") {
      e.preventDefault();
      input("×");
    } else if (k === "/") {
      e.preventDefault();
      input("÷");
    } else if (k === "-") {
      e.preventDefault();
      input("−");
    } else if (k === "Enter" || k === "=") {
      e.preventDefault();
      runEquals();
    } else if (k === "Backspace") {
      e.preventDefault();
      press("back");
    } else if (k === "Escape") {
      e.preventDefault();
      press("C");
    }
  }

  return (
    <div>
      <div
        ref={panelRef}
        tabIndex={0}
        onKeyDown={onKeyDown}
        role="group"
        aria-label={s.display}
        style={{ outlineOffset: "4px" }}
      >
        <div className="yt-big-display" aria-live="polite" style={{ textAlign: "right", overflowWrap: "anywhere" }}>
          {expr || "0"}
        </div>
        {error && (
          <p className="yt-error" role="alert">
            {error}
          </p>
        )}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "0.5rem",
            marginTop: "0.75rem",
          }}
        >
          {KEYS.map((key) => (
            <button
              key={key.label}
              type="button"
              className={
                key.kind === "danger" ? "yt-btn yt-btn-danger" : "yt-btn"
              }
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => press(key.value)}
            >
              {key.label}
            </button>
          ))}
          <button
            type="button"
            className="yt-btn yt-btn-primary"
            style={{ gridColumn: "1 / -1" }}
            onMouseDown={(e) => e.preventDefault()}
            onClick={runEquals}
          >
            =
          </button>
        </div>
      </div>
      {history.length > 0 && (
        <div style={{ marginTop: "0.75rem", textAlign: "right" }}>
          <CopyButton
            locale={locale}
            getText={() => `${history[0]!.expr} = ${history[0]!.result}`}
          />
        </div>
      )}
      <p className="yt-muted">{s.keysHint}</p>
      <section aria-label={s.history} style={{ marginTop: "1rem" }}>
        <div className="yt-row" style={{ justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ margin: 0 }}>{s.history}</h3>
          {history.length > 0 && (
            <button
              type="button"
              className="yt-btn"
              onClick={() => saveHistory([])}
            >
              {s.clearHistory}
            </button>
          )}
        </div>
        {history.length === 0 ? (
          <p className="yt-muted">{s.noHistory}</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0, margin: "0.5rem 0 0" }}>
            {history.map((entry, i) => (
              <li key={`${entry.expr}-${i}`}>
                <button
                  type="button"
                  className="yt-btn"
                  style={{ width: "100%", textAlign: "right", marginBottom: "0.25rem" }}
                  aria-label={s.loadEntry}
                  onClick={() => {
                    setExpr(entry.expr);
                    setFresh(false);
                    setError(null);
                    panelRef.current?.focus();
                  }}
                >
                  {entry.expr} = {entry.result}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
