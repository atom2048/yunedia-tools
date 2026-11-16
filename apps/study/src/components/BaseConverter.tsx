import { useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { convertBase } from "@yunedia/core-study";
import { copyText } from "../lib/clipboard";

const STR = {
  en: {
    value: "Value",
    fromBase: "From base",
    toBase: "To base",
    result: "Result",
    quickTable: "The same value in common bases",
    base: "Base",
    copy: "Copy result",
    copied: "Copied",
    copyFailed: "Copy failed",
    empty: "Enter a value to convert.",
    digitsHint: "Bases above 10 use letters: a = 10, b = 11, … z = 35. A leading minus sign is allowed.",
  },
  ja: {
    value: "値",
    fromBase: "変換元の基数",
    toBase: "変換先の基数",
    result: "結果",
    quickTable: "よく使う基数での値",
    base: "基数",
    copy: "結果をコピー",
    copied: "コピーしました",
    copyFailed: "コピーに失敗しました",
    empty: "変換する値を入力してください。",
    digitsHint: "11以上の基数では文字を使います：a = 10、b = 11、… z = 35。先頭のマイナス符号も使えます。",
  },
  es: {
    value: "Valor",
    fromBase: "Base de origen",
    toBase: "Base de destino",
    result: "Resultado",
    quickTable: "El mismo valor en bases comunes",
    base: "Base",
    copy: "Copiar resultado",
    copied: "Copiado",
    copyFailed: "Error al copiar",
    empty: "Introduce un valor para convertir.",
    digitsHint: "Las bases superiores a 10 usan letras: a = 10, b = 11, … z = 35. Se permite un signo menos al principio.",
  },
  fr: {
    value: "Valeur",
    fromBase: "Base de départ",
    toBase: "Base d'arrivée",
    result: "Résultat",
    quickTable: "La même valeur dans les bases courantes",
    base: "Base",
    copy: "Copier le résultat",
    copied: "Copié",
    copyFailed: "Échec de la copie",
    empty: "Saisissez une valeur à convertir.",
    digitsHint: "Les bases supérieures à 10 utilisent des lettres : a = 10, b = 11, … z = 35. Un signe moins en tête est autorisé.",
  },
  de: {
    value: "Wert",
    fromBase: "Von Basis",
    toBase: "Zu Basis",
    result: "Ergebnis",
    quickTable: "Derselbe Wert in gängigen Basen",
    base: "Basis",
    copy: "Ergebnis kopieren",
    copied: "Kopiert",
    copyFailed: "Kopieren fehlgeschlagen",
    empty: "Gib einen Wert zum Umrechnen ein.",
    digitsHint: "Basen über 10 verwenden Buchstaben: a = 10, b = 11, … z = 35. Ein führendes Minuszeichen ist erlaubt.",
  },
  "pt-BR": {
    value: "Valor",
    fromBase: "Base de origem",
    toBase: "Base de destino",
    result: "Resultado",
    quickTable: "O mesmo valor em bases comuns",
    base: "Base",
    copy: "Copiar resultado",
    copied: "Copiado",
    copyFailed: "Falha ao copiar",
    empty: "Digite um valor para converter.",
    digitsHint: "Bases acima de 10 usam letras: a = 10, b = 11, … z = 35. Um sinal de menos no início é permitido.",
  },
  ko: {
    value: "값",
    fromBase: "변환 전 진법",
    toBase: "변환 후 진법",
    result: "결과",
    quickTable: "자주 쓰는 진법에서의 값",
    base: "진법",
    copy: "결과 복사",
    copied: "복사됨",
    copyFailed: "복사에 실패했습니다",
    empty: "변환할 값을 입력하세요.",
    digitsHint: "10보다 큰 진법은 문자를 사용합니다: a = 10, b = 11, … z = 35. 앞에 마이너스 기호를 붙일 수 있습니다.",
  },
  "zh-Hans": {
    value: "值",
    fromBase: "源进制",
    toBase: "目标进制",
    result: "结果",
    quickTable: "常用进制下的相同值",
    base: "进制",
    copy: "复制结果",
    copied: "已复制",
    copyFailed: "复制失败",
    empty: "输入要转换的值。",
    digitsHint: "10 以上的进制使用字母：a = 10，b = 11，… z = 35。允许在开头使用负号。",
  },
  "zh-Hant": {
    value: "值",
    fromBase: "來源進制",
    toBase: "目標進制",
    result: "結果",
    quickTable: "常用進制下的相同值",
    base: "進制",
    copy: "複製結果",
    copied: "已複製",
    copyFailed: "複製失敗",
    empty: "輸入要轉換的值。",
    digitsHint: "10 以上的進制使用字母：a = 10，b = 11，… z = 35。允許在開頭使用負號。",
  },
  hi: {
    value: "मान",
    fromBase: "स्रोत आधार",
    toBase: "लक्ष्य आधार",
    result: "परिणाम",
    quickTable: "सामान्य आधारों में वही मान",
    base: "आधार",
    copy: "परिणाम कॉपी करें",
    copied: "कॉपी हो गया",
    copyFailed: "कॉपी विफल",
    empty: "बदलने के लिए मान दर्ज करें।",
    digitsHint: "10 से ऊपर के आधार अक्षरों का उपयोग करते हैं: a = 10, b = 11, … z = 35. शुरुआत में ऋण चिह्न की अनुमति है।",
  },
  ar: {
    value: "القيمة",
    fromBase: "من الأساس",
    toBase: "إلى الأساس",
    result: "النتيجة",
    quickTable: "القيمة نفسها في الأسس الشائعة",
    base: "الأساس",
    copy: "نسخ النتيجة",
    copied: "تم النسخ",
    copyFailed: "فشل النسخ",
    empty: "أدخل قيمة للتحويل.",
    digitsHint: "الأسس الأعلى من 10 تستخدم حروفًا: a = 10، b = 11، … z = 35. يُسمح بعلامة ناقص في البداية.",
  },
  id: {
    value: "Nilai",
    fromBase: "Basis asal",
    toBase: "Basis tujuan",
    result: "Hasil",
    quickTable: "Nilai yang sama dalam basis umum",
    base: "Basis",
    copy: "Salin hasil",
    copied: "Disalin",
    copyFailed: "Gagal menyalin",
    empty: "Masukkan nilai untuk dikonversi.",
    digitsHint: "Basis di atas 10 menggunakan huruf: a = 10, b = 11, … z = 35. Tanda minus di awal diperbolehkan.",
  },
} as const;

const BASES = Array.from({ length: 35 }, (_, i) => i + 2);

/**
 * Localized versions of the English error messages thrown by the shared
 * @yunedia packages, matched by pattern; interpolated values from the
 * original message are preserved via {0}, {1}, ... placeholders.
 * Unknown messages are returned unchanged.
 */
const PKG_ERRORS: { pattern: RegExp; text: Record<Locale, string> }[] = [
  {
    pattern: /^Bases must be between 2 and 36$/,
    text: {
      en: "Bases must be between 2 and 36",
      ja: "基数は2から36の間でなければなりません",
      es: "Las bases deben estar entre 2 y 36",
      fr: "Les bases doivent être comprises entre 2 et 36",
      de: "Die Basen müssen zwischen 2 und 36 liegen",
      "pt-BR": "As bases devem estar entre 2 e 36",
      ko: "진법은 2에서 36 사이여야 합니다",
      "zh-Hans": "进制必须在 2 到 36 之间",
      "zh-Hant": "進制必須在 2 到 36 之間",
      hi: "आधार 2 और 36 के बीच होने चाहिए",
      ar: "يجب أن تكون القواعد بين 2 و 36",
      id: "Basis harus berada di antara 2 dan 36",
    },
  },
  {
    pattern: /^Enter a value$/,
    text: {
      en: "Enter a value",
      ja: "値を入力してください",
      es: "Introduce un valor",
      fr: "Saisissez une valeur",
      de: "Geben Sie einen Wert ein",
      "pt-BR": "Insira um valor",
      ko: "값을 입력하세요",
      "zh-Hans": "请输入一个值",
      "zh-Hant": "請輸入一個值",
      hi: "एक मान दर्ज करें",
      ar: "أدخل قيمة",
      id: "Masukkan nilai",
    },
  },
  {
    pattern: /^Digit "(.*)" is not valid in base (\d+)$/,
    text: {
      en: "Digit \"{0}\" is not valid in base {1}",
      ja: "数字「{0}」は{1}進数では無効です",
      es: "El dígito \"{0}\" no es válido en base {1}",
      fr: "Le chiffre « {0} » n'est pas valide en base {1}",
      de: "Die Ziffer „{0}“ ist in Basis {1} ungültig",
      "pt-BR": "O dígito \"{0}\" não é válido na base {1}",
      ko: "숫자 \"{0}\"은(는) {1}진법에서 유효하지 않습니다",
      "zh-Hans": "数字“{0}”在 {1} 进制中无效",
      "zh-Hant": "數字「{0}」在 {1} 進制中無效",
      hi: "अंक \"{0}\" आधार {1} में मान्य नहीं है",
      ar: "الرقم \"{0}\" غير صالح في الأساس {1}",
      id: "Digit \"{0}\" tidak valid dalam basis {1}",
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

export default function BaseConverter({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [value, setValue] = useState("255");
  const [fromBase, setFromBase] = useState(10);
  const [toBase, setToBase] = useState(16);
  const [feedback, setFeedback] = useState<string | null>(null);

  const outcome = useMemo(() => {
    if (value.trim() === "") return { result: null, error: null as string | null };
    try {
      return { result: convertBase(value, fromBase, toBase), error: null };
    } catch (e) {
      return { result: null, error: e instanceof Error ? localizePkgError(e.message, locale) : String(e) };
    }
  }, [value, fromBase, toBase, locale]);

  const quick = useMemo(() => {
    if (value.trim() === "") return null;
    try {
      return [2, 8, 10, 16].map((b) => ({
        base: b,
        text: convertBase(value, fromBase, b),
      }));
    } catch {
      return null;
    }
  }, [value, fromBase]);

  const doCopy = async () => {
    if (!outcome.result) return;
    const ok = await copyText(outcome.result);
    setFeedback(ok ? s.copied : s.copyFailed);
    setTimeout(() => setFeedback(null), 1600);
  };

  const baseSelect = (
    id: string,
    label: string,
    current: number,
    setter: (n: number) => void,
  ) => (
    <div>
      <label className="yt-label" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        className="yt-select"
        value={current}
        onChange={(e) => setter(Number(e.target.value))}
      >
        {BASES.map((b) => (
          <option key={b} value={b}>
            {b}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div>
      <div className="yt-row" style={{ alignItems: "flex-end", flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 220px" }}>
          <label className="yt-label" htmlFor="bc-value">
            {s.value}
          </label>
          <input
            id="bc-value"
            className="yt-input"
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            spellCheck={false}
            style={{ width: "100%", fontFamily: "var(--yt-font-mono)" }}
          />
        </div>
        {baseSelect("bc-from", s.fromBase, fromBase, setFromBase)}
        {baseSelect("bc-to", s.toBase, toBase, setToBase)}
      </div>
      <p className="yt-muted" style={{ fontSize: "0.85rem" }}>
        {s.digitsHint}
      </p>

      <div className="yt-card" style={{ marginTop: "12px" }}>
        <div className="yt-label">{s.result}</div>
        {value.trim() === "" ? (
          <p className="yt-muted" style={{ margin: 0 }}>
            {s.empty}
          </p>
        ) : outcome.error ? (
          <p className="yt-error" role="alert" style={{ margin: 0 }}>
            {outcome.error}
          </p>
        ) : (
          <>
            <div
              className="yt-big-display"
              style={{ fontFamily: "var(--yt-font-mono)", wordBreak: "break-all" }}
            >
              {outcome.result}
            </div>
            <button type="button" className="yt-btn" onClick={() => void doCopy()}>
              {s.copy}
            </button>
            {feedback && (
              <span className="yt-muted" style={{ marginLeft: "10px" }} role="status">
                {feedback}
              </span>
            )}
          </>
        )}
      </div>

      {quick && (
        <div style={{ marginTop: "20px" }}>
          <h3>{s.quickTable}</h3>
          <table className="yt-table" style={{ width: "auto" }}>
            <thead>
              <tr>
                <th>{s.base}</th>
                <th>{s.value}</th>
              </tr>
            </thead>
            <tbody>
              {quick.map((row) => (
                <tr key={row.base}>
                  <td>{row.base}</td>
                  <td style={{ fontFamily: "var(--yt-font-mono)", wordBreak: "break-all" }}>
                    {row.text}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
