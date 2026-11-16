import { usePersistentState } from "@yunedia/state/react";
import { percentChange, percentOf, whatPercent } from "@yunedia/core-math";
import { localeTag, type Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";

const dict = {
  en: {
    aTitle: "What is P% of a number?",
    aPercent: "Percent (P)",
    aBase: "Number",
    aFormula: "Result = Number × P ÷ 100",
    bTitle: "A is what percent of B?",
    bPart: "Part (A)",
    bWhole: "Whole (B)",
    bFormula: "Result = A ÷ B × 100",
    cTitle: "Percent change",
    cFrom: "From",
    cTo: "To",
    cFormula: "Change = (To − From) ÷ From × 100",
    increase: "increase",
    decrease: "decrease",
    noChange: "no change",
    zeroError: "The divisor must not be zero.",
  },
  ja: {
    aTitle: "ある数のP%はいくつ？",
    aPercent: "割合（P %）",
    aBase: "元の数",
    aFormula: "結果 = 元の数 × P ÷ 100",
    bTitle: "AはBの何%？",
    bPart: "部分（A）",
    bWhole: "全体（B）",
    bFormula: "結果 = A ÷ B × 100",
    cTitle: "増減率（変化率）",
    cFrom: "元の値",
    cTo: "新しい値",
    cFormula: "変化率 = (新しい値 − 元の値) ÷ 元の値 × 100",
    increase: "増加",
    decrease: "減少",
    noChange: "変化なし",
    zeroError: "割る数は0にできません。",
  },
  es: {
    aTitle: "¿Cuánto es el P% de un número?",
    aPercent: "Porcentaje (P)",
    aBase: "Número",
    aFormula: "Resultado = Número × P ÷ 100",
    bTitle: "¿Qué porcentaje de B es A?",
    bPart: "Parte (A)",
    bWhole: "Total (B)",
    bFormula: "Resultado = A ÷ B × 100",
    cTitle: "Cambio porcentual",
    cFrom: "Desde",
    cTo: "Hasta",
    cFormula: "Cambio = (Hasta − Desde) ÷ Desde × 100",
    increase: "aumento",
    decrease: "disminución",
    noChange: "sin cambio",
    zeroError: "El divisor no debe ser cero.",
  },
  fr: {
    aTitle: "Combien font P % d'un nombre ?",
    aPercent: "Pourcentage (P)",
    aBase: "Nombre",
    aFormula: "Résultat = Nombre × P ÷ 100",
    bTitle: "A représente quel pourcentage de B ?",
    bPart: "Partie (A)",
    bWhole: "Total (B)",
    bFormula: "Résultat = A ÷ B × 100",
    cTitle: "Variation en pourcentage",
    cFrom: "De",
    cTo: "À",
    cFormula: "Variation = (À − De) ÷ De × 100",
    increase: "augmentation",
    decrease: "diminution",
    noChange: "aucun changement",
    zeroError: "Le diviseur ne doit pas être zéro.",
  },
  de: {
    aTitle: "Wie viel sind P % einer Zahl?",
    aPercent: "Prozent (P)",
    aBase: "Zahl",
    aFormula: "Ergebnis = Zahl × P ÷ 100",
    bTitle: "Wie viel Prozent von B ist A?",
    bPart: "Teil (A)",
    bWhole: "Ganzes (B)",
    bFormula: "Ergebnis = A ÷ B × 100",
    cTitle: "Prozentuale Veränderung",
    cFrom: "Von",
    cTo: "Bis",
    cFormula: "Veränderung = (Bis − Von) ÷ Von × 100",
    increase: "Zunahme",
    decrease: "Abnahme",
    noChange: "keine Veränderung",
    zeroError: "Der Divisor darf nicht null sein.",
  },
  "pt-BR": {
    aTitle: "Quanto é P% de um número?",
    aPercent: "Porcentagem (P)",
    aBase: "Número",
    aFormula: "Resultado = Número × P ÷ 100",
    bTitle: "A é qual porcentagem de B?",
    bPart: "Parte (A)",
    bWhole: "Total (B)",
    bFormula: "Resultado = A ÷ B × 100",
    cTitle: "Variação percentual",
    cFrom: "De",
    cTo: "Para",
    cFormula: "Variação = (Para − De) ÷ De × 100",
    increase: "aumento",
    decrease: "diminuição",
    noChange: "sem alteração",
    zeroError: "O divisor não deve ser zero.",
  },
  ko: {
    aTitle: "어떤 수의 P%는 얼마인가요?",
    aPercent: "비율 (P)",
    aBase: "원래 수",
    aFormula: "결과 = 원래 수 × P ÷ 100",
    bTitle: "A는 B의 몇 %인가요?",
    bPart: "부분 (A)",
    bWhole: "전체 (B)",
    bFormula: "결과 = A ÷ B × 100",
    cTitle: "증감률 (변화율)",
    cFrom: "원래 값",
    cTo: "새로운 값",
    cFormula: "변화율 = (새로운 값 − 원래 값) ÷ 원래 값 × 100",
    increase: "증가",
    decrease: "감소",
    noChange: "변화 없음",
    zeroError: "나누는 수는 0이 될 수 없습니다.",
  },
  "zh-Hans": {
    aTitle: "一个数的 P% 是多少？",
    aPercent: "百分比 (P)",
    aBase: "原数",
    aFormula: "结果 = 原数 × P ÷ 100",
    bTitle: "A 是 B 的百分之几？",
    bPart: "部分 (A)",
    bWhole: "整体 (B)",
    bFormula: "结果 = A ÷ B × 100",
    cTitle: "百分比变化",
    cFrom: "从",
    cTo: "到",
    cFormula: "变化 = (到 − 从) ÷ 从 × 100",
    increase: "增加",
    decrease: "减少",
    noChange: "无变化",
    zeroError: "除数不能为零。",
  },
  "zh-Hant": {
    aTitle: "一個數的 P% 是多少？",
    aPercent: "百分比 (P)",
    aBase: "原數",
    aFormula: "結果 = 原數 × P ÷ 100",
    bTitle: "A 是 B 的百分之幾？",
    bPart: "部分 (A)",
    bWhole: "整體 (B)",
    bFormula: "結果 = A ÷ B × 100",
    cTitle: "百分比變化",
    cFrom: "從",
    cTo: "到",
    cFormula: "變化 = (到 − 從) ÷ 從 × 100",
    increase: "增加",
    decrease: "減少",
    noChange: "無變化",
    zeroError: "除數不能為零。",
  },
  hi: {
    aTitle: "किसी संख्या का P% कितना है?",
    aPercent: "प्रतिशत (P)",
    aBase: "संख्या",
    aFormula: "परिणाम = संख्या × P ÷ 100",
    bTitle: "A, B का कितना प्रतिशत है?",
    bPart: "भाग (A)",
    bWhole: "पूर्ण (B)",
    bFormula: "परिणाम = A ÷ B × 100",
    cTitle: "प्रतिशत परिवर्तन",
    cFrom: "से",
    cTo: "तक",
    cFormula: "परिवर्तन = (तक − से) ÷ से × 100",
    increase: "वृद्धि",
    decrease: "कमी",
    noChange: "कोई परिवर्तन नहीं",
    zeroError: "भाजक शून्य नहीं होना चाहिए।",
  },
  ar: {
    aTitle: "كم يساوي P% من عدد؟",
    aPercent: "النسبة المئوية (P)",
    aBase: "العدد",
    aFormula: "النتيجة = العدد × P ÷ 100",
    bTitle: "ما النسبة المئوية التي يمثلها A من B؟",
    bPart: "الجزء (A)",
    bWhole: "الكل (B)",
    bFormula: "النتيجة = A ÷ B × 100",
    cTitle: "التغير بالنسبة المئوية",
    cFrom: "من",
    cTo: "إلى",
    cFormula: "التغير = (إلى − من) ÷ من × 100",
    increase: "زيادة",
    decrease: "نقصان",
    noChange: "لا تغير",
    zeroError: "يجب ألا يكون المقسوم عليه صفرًا.",
  },
  id: {
    aTitle: "Berapa P% dari sebuah angka?",
    aPercent: "Persen (P)",
    aBase: "Angka",
    aFormula: "Hasil = Angka × P ÷ 100",
    bTitle: "A adalah berapa persen dari B?",
    bPart: "Bagian (A)",
    bWhole: "Keseluruhan (B)",
    bFormula: "Hasil = A ÷ B × 100",
    cTitle: "Perubahan persen",
    cFrom: "Dari",
    cTo: "Ke",
    cFormula: "Perubahan = (Ke − Dari) ÷ Dari × 100",
    increase: "naik",
    decrease: "turun",
    noChange: "tidak berubah",
    zeroError: "Pembagi tidak boleh nol.",
  },
} as const;

function parse(value: string): number | null {
  if (value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export default function Percentage({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const fmt = new Intl.NumberFormat(localeTag(locale), { maximumFractionDigits: 6 });
  const fmtPct = new Intl.NumberFormat(localeTag(locale), { maximumFractionDigits: 4 });

  const [aP, setAP] = usePersistentState("percentage", "aP", "10", { backend: "session" });
  const [aB, setAB] = usePersistentState("percentage", "aB", "250", { backend: "session" });
  const [bA, setBA] = usePersistentState("percentage", "bA", "30", { backend: "session" });
  const [bB, setBB] = usePersistentState("percentage", "bB", "120", { backend: "session" });
  const [cFrom, setCFrom] = usePersistentState("percentage", "cFrom", "80", { backend: "session" });
  const [cTo, setCTo] = usePersistentState("percentage", "cTo", "100", { backend: "session" });

  const aPNum = parse(aP);
  const aBNum = parse(aB);
  const aResult =
    aPNum !== null && aBNum !== null ? percentOf(aPNum, aBNum).toNumber() : null;

  const bANum = parse(bA);
  const bBNum = parse(bB);
  let bResult: number | null = null;
  let bError: string | null = null;
  if (bANum !== null && bBNum !== null) {
    try {
      bResult = whatPercent(bANum, bBNum).toNumber();
    } catch {
      bError = s.zeroError;
    }
  }

  const cFromNum = parse(cFrom);
  const cToNum = parse(cTo);
  let cResult: number | null = null;
  let cError: string | null = null;
  if (cFromNum !== null && cToNum !== null) {
    try {
      cResult = percentChange(cFromNum, cToNum).toNumber();
    } catch {
      cError = s.zeroError;
    }
  }
  const cWord =
    cResult === null || cResult === 0
      ? s.noChange
      : cResult > 0
        ? s.increase
        : s.decrease;

  const inputStyle = { width: "100%" } as const;

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <section aria-label={s.aTitle}>
        <h3 style={{ marginTop: 0 }}>{s.aTitle}</h3>
        <div className="yt-row" style={{ flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 10rem" }}>
            <label className="yt-label" htmlFor="pct-a-p">
              {s.aPercent}
            </label>
            <input
              id="pct-a-p"
              className="yt-input"
              type="number"
              inputMode="decimal"
              value={aP}
              onChange={(e) => setAP(e.target.value)}
              style={inputStyle}
            />
          </div>
          <div style={{ flex: "1 1 10rem" }}>
            <label className="yt-label" htmlFor="pct-a-b">
              {s.aBase}
            </label>
            <input
              id="pct-a-b"
              className="yt-input"
              type="number"
              inputMode="decimal"
              value={aB}
              onChange={(e) => setAB(e.target.value)}
              style={inputStyle}
            />
          </div>
        </div>
        <p className="yt-muted">{s.aFormula}</p>
        <div className="yt-big-display" aria-live="polite">
          {aResult === null ? "—" : fmt.format(aResult)}
        </div>
        {aResult !== null && (
          <div style={{ marginTop: "0.5rem" }}>
            <CopyButton
              locale={locale}
              getText={() => `${s.aPercent}: ${aP}%, ${s.aBase}: ${aB} -> ${fmt.format(aResult)}`}
            />
          </div>
        )}
      </section>

      <section aria-label={s.bTitle}>
        <h3 style={{ marginTop: 0 }}>{s.bTitle}</h3>
        <div className="yt-row" style={{ flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 10rem" }}>
            <label className="yt-label" htmlFor="pct-b-a">
              {s.bPart}
            </label>
            <input
              id="pct-b-a"
              className="yt-input"
              type="number"
              inputMode="decimal"
              value={bA}
              onChange={(e) => setBA(e.target.value)}
              style={inputStyle}
            />
          </div>
          <div style={{ flex: "1 1 10rem" }}>
            <label className="yt-label" htmlFor="pct-b-b">
              {s.bWhole}
            </label>
            <input
              id="pct-b-b"
              className="yt-input"
              type="number"
              inputMode="decimal"
              value={bB}
              onChange={(e) => setBB(e.target.value)}
              style={inputStyle}
            />
          </div>
        </div>
        <p className="yt-muted">{s.bFormula}</p>
        {bError ? (
          <p className="yt-error" role="alert">
            {bError}
          </p>
        ) : (
          <div className="yt-big-display" aria-live="polite">
            {bResult === null ? "—" : `${fmtPct.format(bResult)}%`}
          </div>
        )}
        {!bError && bResult !== null && (
          <div style={{ marginTop: "0.5rem" }}>
            <CopyButton
              locale={locale}
              getText={() => `${s.bPart}: ${bA}, ${s.bWhole}: ${bB} -> ${fmtPct.format(bResult)}%`}
            />
          </div>
        )}
      </section>

      <section aria-label={s.cTitle}>
        <h3 style={{ marginTop: 0 }}>{s.cTitle}</h3>
        <div className="yt-row" style={{ flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 10rem" }}>
            <label className="yt-label" htmlFor="pct-c-from">
              {s.cFrom}
            </label>
            <input
              id="pct-c-from"
              className="yt-input"
              type="number"
              inputMode="decimal"
              value={cFrom}
              onChange={(e) => setCFrom(e.target.value)}
              style={inputStyle}
            />
          </div>
          <div style={{ flex: "1 1 10rem" }}>
            <label className="yt-label" htmlFor="pct-c-to">
              {s.cTo}
            </label>
            <input
              id="pct-c-to"
              className="yt-input"
              type="number"
              inputMode="decimal"
              value={cTo}
              onChange={(e) => setCTo(e.target.value)}
              style={inputStyle}
            />
          </div>
        </div>
        <p className="yt-muted">{s.cFormula}</p>
        {cError ? (
          <p className="yt-error" role="alert">
            {cError}
          </p>
        ) : (
          <div className="yt-big-display" aria-live="polite">
            {cResult === null
              ? "—"
              : `${cResult > 0 ? "+" : ""}${fmtPct.format(cResult)}% (${cWord})`}
          </div>
        )}
        {!cError && cResult !== null && (
          <div style={{ marginTop: "0.5rem" }}>
            <CopyButton
              locale={locale}
              getText={() =>
                `${s.cFrom}: ${cFrom}, ${s.cTo}: ${cTo} -> ${cResult > 0 ? "+" : ""}${fmtPct.format(cResult)}% (${cWord})`
              }
            />
          </div>
        )}
      </section>
    </div>
  );
}
