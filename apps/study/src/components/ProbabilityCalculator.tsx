import { useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import {
  binomialCdf,
  binomialPmf,
  combinations,
  diceDistribution,
  factorial,
  normalCdf,
  permutations,
} from "@yunedia/core-study";

type Tab = "counting" | "binomial" | "normal" | "dice";

const STR = {
  en: {
    tabCounting: "Permutations & combinations",
    tabBinomial: "Binomial",
    tabNormal: "Normal distribution",
    tabDice: "Dice sums",
    n: "n",
    r: "r",
    k: "k",
    p: "p (probability of success)",
    factorial: "n! (factorial)",
    permutations: "P(n, r) permutations",
    combinations: "C(n, r) combinations",
    exactly: "P(X = k)",
    atMost: "P(X ≤ k)",
    atLeast: "P(X ≥ k)",
    mean: "Mean",
    zModeSingle: "Single z",
    zModeRange: "Range a < Z < b",
    z: "z",
    a: "a",
    b: "b",
    phi: "Φ(z) = P(Z ≤ z)",
    rangeProb: "P(a < Z < b)",
    diceCount: "Number of dice",
    diceSides: "Sides per die",
    sum: "Sum",
    probability: "Probability",
    mostLikely: "Most likely sum",
    invalid: "Check the inputs.",
  },
  ja: {
    tabCounting: "順列・組み合わせ",
    tabBinomial: "二項分布",
    tabNormal: "正規分布",
    tabDice: "サイコロの合計",
    n: "n",
    r: "r",
    k: "k",
    p: "p（成功確率）",
    factorial: "n!（階乗）",
    permutations: "P(n, r) 順列",
    combinations: "C(n, r) 組み合わせ",
    exactly: "P(X = k)",
    atMost: "P(X ≤ k)",
    atLeast: "P(X ≥ k)",
    mean: "平均",
    zModeSingle: "単一の z",
    zModeRange: "範囲 a < Z < b",
    z: "z",
    a: "a",
    b: "b",
    phi: "Φ(z) = P(Z ≤ z)",
    rangeProb: "P(a < Z < b)",
    diceCount: "サイコロの個数",
    diceSides: "1個の面数",
    sum: "合計",
    probability: "確率",
    mostLikely: "最も出やすい合計",
    invalid: "入力を確認してください。",
  },
  es: {
    tabCounting: "Permutaciones y combinaciones",
    tabBinomial: "Binomial",
    tabNormal: "Distribución normal",
    tabDice: "Sumas de dados",
    n: "n",
    r: "r",
    k: "k",
    p: "p (probabilidad de éxito)",
    factorial: "n! (factorial)",
    permutations: "P(n, r) permutaciones",
    combinations: "C(n, r) combinaciones",
    exactly: "P(X = k)",
    atMost: "P(X ≤ k)",
    atLeast: "P(X ≥ k)",
    mean: "Media",
    zModeSingle: "z único",
    zModeRange: "Intervalo a < Z < b",
    z: "z",
    a: "a",
    b: "b",
    phi: "Φ(z) = P(Z ≤ z)",
    rangeProb: "P(a < Z < b)",
    diceCount: "Número de dados",
    diceSides: "Caras por dado",
    sum: "Suma",
    probability: "Probabilidad",
    mostLikely: "Suma más probable",
    invalid: "Comprueba los datos introducidos.",
  },
  fr: {
    tabCounting: "Permutations et combinaisons",
    tabBinomial: "Binomiale",
    tabNormal: "Loi normale",
    tabDice: "Sommes de dés",
    n: "n",
    r: "r",
    k: "k",
    p: "p (probabilité de succès)",
    factorial: "n! (factorielle)",
    permutations: "P(n, r) permutations",
    combinations: "C(n, r) combinaisons",
    exactly: "P(X = k)",
    atMost: "P(X ≤ k)",
    atLeast: "P(X ≥ k)",
    mean: "Moyenne",
    zModeSingle: "z unique",
    zModeRange: "Intervalle a < Z < b",
    z: "z",
    a: "a",
    b: "b",
    phi: "Φ(z) = P(Z ≤ z)",
    rangeProb: "P(a < Z < b)",
    diceCount: "Nombre de dés",
    diceSides: "Faces par dé",
    sum: "Somme",
    probability: "Probabilité",
    mostLikely: "Somme la plus probable",
    invalid: "Vérifiez les saisies.",
  },
  de: {
    tabCounting: "Permutationen & Kombinationen",
    tabBinomial: "Binomialverteilung",
    tabNormal: "Normalverteilung",
    tabDice: "Würfelsummen",
    n: "n",
    r: "r",
    k: "k",
    p: "p (Erfolgswahrscheinlichkeit)",
    factorial: "n! (Fakultät)",
    permutations: "P(n, r) Permutationen",
    combinations: "C(n, r) Kombinationen",
    exactly: "P(X = k)",
    atMost: "P(X ≤ k)",
    atLeast: "P(X ≥ k)",
    mean: "Mittelwert",
    zModeSingle: "Einzelnes z",
    zModeRange: "Bereich a < Z < b",
    z: "z",
    a: "a",
    b: "b",
    phi: "Φ(z) = P(Z ≤ z)",
    rangeProb: "P(a < Z < b)",
    diceCount: "Anzahl der Würfel",
    diceSides: "Seiten pro Würfel",
    sum: "Summe",
    probability: "Wahrscheinlichkeit",
    mostLikely: "Wahrscheinlichste Summe",
    invalid: "Überprüfe die Eingaben.",
  },
  "pt-BR": {
    tabCounting: "Permutações e combinações",
    tabBinomial: "Binomial",
    tabNormal: "Distribuição normal",
    tabDice: "Somas de dados",
    n: "n",
    r: "r",
    k: "k",
    p: "p (probabilidade de sucesso)",
    factorial: "n! (fatorial)",
    permutations: "P(n, r) permutações",
    combinations: "C(n, r) combinações",
    exactly: "P(X = k)",
    atMost: "P(X ≤ k)",
    atLeast: "P(X ≥ k)",
    mean: "Média",
    zModeSingle: "z único",
    zModeRange: "Intervalo a < Z < b",
    z: "z",
    a: "a",
    b: "b",
    phi: "Φ(z) = P(Z ≤ z)",
    rangeProb: "P(a < Z < b)",
    diceCount: "Número de dados",
    diceSides: "Lados por dado",
    sum: "Soma",
    probability: "Probabilidade",
    mostLikely: "Soma mais provável",
    invalid: "Verifique os dados inseridos.",
  },
  ko: {
    tabCounting: "순열·조합",
    tabBinomial: "이항분포",
    tabNormal: "정규분포",
    tabDice: "주사위 합",
    n: "n",
    r: "r",
    k: "k",
    p: "p (성공 확률)",
    factorial: "n! (계승)",
    permutations: "P(n, r) 순열",
    combinations: "C(n, r) 조합",
    exactly: "P(X = k)",
    atMost: "P(X ≤ k)",
    atLeast: "P(X ≥ k)",
    mean: "평균",
    zModeSingle: "단일 z",
    zModeRange: "구간 a < Z < b",
    z: "z",
    a: "a",
    b: "b",
    phi: "Φ(z) = P(Z ≤ z)",
    rangeProb: "P(a < Z < b)",
    diceCount: "주사위 개수",
    diceSides: "주사위 면 수",
    sum: "합계",
    probability: "확률",
    mostLikely: "가장 나올 가능성이 높은 합",
    invalid: "입력을 확인하세요.",
  },
  "zh-Hans": {
    tabCounting: "排列与组合",
    tabBinomial: "二项分布",
    tabNormal: "正态分布",
    tabDice: "骰子点数和",
    n: "n",
    r: "r",
    k: "k",
    p: "p（成功概率）",
    factorial: "n!（阶乘）",
    permutations: "P(n, r) 排列",
    combinations: "C(n, r) 组合",
    exactly: "P(X = k)",
    atMost: "P(X ≤ k)",
    atLeast: "P(X ≥ k)",
    mean: "平均值",
    zModeSingle: "单个 z",
    zModeRange: "区间 a < Z < b",
    z: "z",
    a: "a",
    b: "b",
    phi: "Φ(z) = P(Z ≤ z)",
    rangeProb: "P(a < Z < b)",
    diceCount: "骰子个数",
    diceSides: "每颗骰子的面数",
    sum: "总和",
    probability: "概率",
    mostLikely: "最可能的点数和",
    invalid: "请检查输入。",
  },
  "zh-Hant": {
    tabCounting: "排列與組合",
    tabBinomial: "二項分布",
    tabNormal: "常態分布",
    tabDice: "骰子點數和",
    n: "n",
    r: "r",
    k: "k",
    p: "p（成功機率）",
    factorial: "n!（階乘）",
    permutations: "P(n, r) 排列",
    combinations: "C(n, r) 組合",
    exactly: "P(X = k)",
    atMost: "P(X ≤ k)",
    atLeast: "P(X ≥ k)",
    mean: "平均值",
    zModeSingle: "單一 z",
    zModeRange: "區間 a < Z < b",
    z: "z",
    a: "a",
    b: "b",
    phi: "Φ(z) = P(Z ≤ z)",
    rangeProb: "P(a < Z < b)",
    diceCount: "骰子個數",
    diceSides: "每顆骰子的面數",
    sum: "總和",
    probability: "機率",
    mostLikely: "最可能的點數和",
    invalid: "請檢查輸入。",
  },
  hi: {
    tabCounting: "क्रमचय और संचय",
    tabBinomial: "द्विपद वितरण",
    tabNormal: "प्रसामान्य वितरण",
    tabDice: "पासों के योग",
    n: "n",
    r: "r",
    k: "k",
    p: "p (सफलता की प्रायिकता)",
    factorial: "n! (क्रमगुणित)",
    permutations: "P(n, r) क्रमचय",
    combinations: "C(n, r) संचय",
    exactly: "P(X = k)",
    atMost: "P(X ≤ k)",
    atLeast: "P(X ≥ k)",
    mean: "माध्य",
    zModeSingle: "एकल z",
    zModeRange: "परास a < Z < b",
    z: "z",
    a: "a",
    b: "b",
    phi: "Φ(z) = P(Z ≤ z)",
    rangeProb: "P(a < Z < b)",
    diceCount: "पासों की संख्या",
    diceSides: "प्रति पासा फलक",
    sum: "योग",
    probability: "प्रायिकता",
    mostLikely: "सबसे संभावित योग",
    invalid: "इनपुट जाँचें।",
  },
  ar: {
    tabCounting: "التباديل والتوافيق",
    tabBinomial: "ذو الحدين",
    tabNormal: "التوزيع الطبيعي",
    tabDice: "مجاميع النرد",
    n: "n",
    r: "r",
    k: "k",
    p: "p (احتمال النجاح)",
    factorial: "n! (المضروب)",
    permutations: "P(n, r) التباديل",
    combinations: "C(n, r) التوافيق",
    exactly: "P(X = k)",
    atMost: "P(X ≤ k)",
    atLeast: "P(X ≥ k)",
    mean: "المتوسط",
    zModeSingle: "قيمة z واحدة",
    zModeRange: "النطاق a < Z < b",
    z: "z",
    a: "a",
    b: "b",
    phi: "Φ(z) = P(Z ≤ z)",
    rangeProb: "P(a < Z < b)",
    diceCount: "عدد أحجار النرد",
    diceSides: "الأوجه لكل حجر",
    sum: "المجموع",
    probability: "الاحتمال",
    mostLikely: "المجموع الأكثر احتمالًا",
    invalid: "تحقق من المدخلات.",
  },
  id: {
    tabCounting: "Permutasi & kombinasi",
    tabBinomial: "Binomial",
    tabNormal: "Distribusi normal",
    tabDice: "Jumlah dadu",
    n: "n",
    r: "r",
    k: "k",
    p: "p (peluang sukses)",
    factorial: "n! (faktorial)",
    permutations: "P(n, r) permutasi",
    combinations: "C(n, r) kombinasi",
    exactly: "P(X = k)",
    atMost: "P(X ≤ k)",
    atLeast: "P(X ≥ k)",
    mean: "Rata-rata",
    zModeSingle: "z tunggal",
    zModeRange: "Rentang a < Z < b",
    z: "z",
    a: "a",
    b: "b",
    phi: "Φ(z) = P(Z ≤ z)",
    rangeProb: "P(a < Z < b)",
    diceCount: "Jumlah dadu",
    diceSides: "Sisi per dadu",
    sum: "Jumlah",
    probability: "Peluang",
    mostLikely: "Jumlah paling mungkin",
    invalid: "Periksa masukan.",
  },
} as const;

function fmtProb(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return `${String(Math.round(value * 1e6) / 1e6)} (${(value * 100).toFixed(2)}%)`;
}

function fmtNum(value: number): string {
  if (!Number.isFinite(value)) return "—";
  if (Math.abs(value) >= 1e15) return value.toExponential(4);
  return String(Math.round(value * 1e6) / 1e6);
}

/**
 * Localized versions of the English error messages thrown by the shared
 * @yunedia packages, matched by pattern; interpolated values from the
 * original message are preserved via {0}, {1}, ... placeholders.
 * Unknown messages are returned unchanged.
 */
const PKG_ERRORS: { pattern: RegExp; text: Record<Locale, string> }[] = [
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
    pattern: /^Require 0 <= r <= n$/,
    text: {
      en: "Require 0 <= r <= n",
      ja: "0 <= r <= n を満たす必要があります",
      es: "Se requiere 0 <= r <= n",
      fr: "0 <= r <= n est requis",
      de: "0 <= r <= n ist erforderlich",
      "pt-BR": "É necessário 0 <= r <= n",
      ko: "0 <= r <= n 조건이 필요합니다",
      "zh-Hans": "需要满足 0 <= r <= n",
      "zh-Hant": "需要滿足 0 <= r <= n",
      hi: "0 <= r <= n आवश्यक है",
      ar: "يلزم أن يكون 0 <= r <= n",
      id: "Diperlukan 0 <= r <= n",
    },
  },
  {
    pattern: /^p must be between 0 and 1$/,
    text: {
      en: "p must be between 0 and 1",
      ja: "pは0から1の間でなければなりません",
      es: "p debe estar entre 0 y 1",
      fr: "p doit être compris entre 0 et 1",
      de: "p muss zwischen 0 und 1 liegen",
      "pt-BR": "p deve estar entre 0 e 1",
      ko: "p는 0과 1 사이여야 합니다",
      "zh-Hans": "p 必须在 0 和 1 之间",
      "zh-Hant": "p 必須在 0 和 1 之間",
      hi: "p का मान 0 और 1 के बीच होना चाहिए",
      ar: "يجب أن تكون p بين 0 و 1",
      id: "p harus berada di antara 0 dan 1",
    },
  },
  {
    pattern: /^Use 1-20 dice with at least 2 sides$/,
    text: {
      en: "Use 1-20 dice with at least 2 sides",
      ja: "サイコロは1〜20個、各面は2面以上で指定してください",
      es: "Usa de 1 a 20 dados con al menos 2 caras",
      fr: "Utilisez de 1 à 20 dés avec au moins 2 faces",
      de: "Verwenden Sie 1–20 Würfel mit mindestens 2 Seiten",
      "pt-BR": "Use de 1 a 20 dados com pelo menos 2 lados",
      ko: "면이 최소 2개인 주사위를 1~20개 사용하세요",
      "zh-Hans": "请使用 1-20 个骰子，每个骰子至少 2 面",
      "zh-Hant": "請使用 1-20 個骰子，每個骰子至少 2 面",
      hi: "कम से कम 2 फलकों वाले 1-20 पासे उपयोग करें",
      ar: "استخدم من 1 إلى 20 نردًا بحد أدنى وجهين",
      id: "Gunakan 1-20 dadu dengan setidaknya 2 sisi",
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

export default function ProbabilityCalculator({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [tab, setTab] = useState<Tab>("counting");

  const [n, setN] = useState("10");
  const [r, setR] = useState("3");
  const counting = useMemo(() => {
    const nn = Number(n);
    const rr = Number(r);
    try {
      return {
        factorial: factorial(nn),
        perm: permutations(nn, rr),
        comb: combinations(nn, rr),
        error: null as string | null,
      };
    } catch (e) {
      return {
        factorial: null,
        perm: null,
        comb: null,
        error: e instanceof Error ? localizePkgError(e.message, locale) : s.invalid,
      };
    }
  }, [n, r, s.invalid, locale]);

  const [bn, setBn] = useState("10");
  const [bk, setBk] = useState("3");
  const [bp, setBp] = useState("0.5");
  const binomial = useMemo(() => {
    const nn = Number(bn);
    const kk = Number(bk);
    const pp = Number(bp);
    try {
      const exact = binomialPmf(nn, kk, pp);
      const atMost = binomialCdf(nn, kk, pp);
      const atLeast = 1 - binomialCdf(nn, kk - 1, pp);
      return { exact, atMost, atLeast, mean: nn * pp, error: null as string | null };
    } catch (e) {
      return {
        exact: null,
        atMost: null,
        atLeast: null,
        mean: null,
        error: e instanceof Error ? localizePkgError(e.message, locale) : s.invalid,
      };
    }
  }, [bn, bk, bp, s.invalid, locale]);

  const [zMode, setZMode] = useState<"single" | "range">("single");
  const [z, setZ] = useState("1.96");
  const [za, setZa] = useState("-1");
  const [zb, setZb] = useState("1");
  const normal = useMemo(() => {
    if (zMode === "single") {
      const zz = Number(z);
      return Number.isFinite(zz) ? { single: normalCdf(zz), range: null } : null;
    }
    const a = Number(za);
    const b = Number(zb);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
    return { single: null, range: normalCdf(b) - normalCdf(a) };
  }, [zMode, z, za, zb]);

  const [diceCount, setDiceCount] = useState("2");
  const [diceSides, setDiceSides] = useState("6");
  const dice = useMemo(() => {
    const count = Number(diceCount);
    const sides = Number(diceSides);
    try {
      const dist = diceDistribution(count, sides);
      const entries = [...dist.entries()].sort((a, b) => a[0] - b[0]);
      const best = entries.reduce((acc, cur) => (cur[1] > acc[1] ? cur : acc), entries[0] as [number, number]);
      return { entries, best, error: null as string | null };
    } catch (e) {
      return {
        entries: [] as [number, number][],
        best: null as [number, number] | null,
        error: e instanceof Error ? localizePkgError(e.message, locale) : s.invalid,
      };
    }
  }, [diceCount, diceSides, s.invalid, locale]);

  const numField = (
    id: string,
    label: string,
    value: string,
    setter: (v: string) => void,
    extra?: { step?: string; min?: string; max?: string },
  ) => (
    <div>
      <label className="yt-label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className="yt-input"
        type="number"
        value={value}
        step={extra?.step}
        min={extra?.min}
        max={extra?.max}
        onChange={(e) => setter(e.target.value)}
        style={{ width: "130px" }}
      />
    </div>
  );

  const tabs: { id: Tab; label: string }[] = [
    { id: "counting", label: s.tabCounting },
    { id: "binomial", label: s.tabBinomial },
    { id: "normal", label: s.tabNormal },
    { id: "dice", label: s.tabDice },
  ];

  return (
    <div>
      <div className="yt-row" role="tablist" style={{ flexWrap: "wrap" }}>
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`yt-btn${tab === t.id ? " yt-btn-primary" : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "counting" && (
        <div style={{ marginTop: "16px" }}>
          <div className="yt-row" style={{ alignItems: "flex-end" }}>
            {numField("pb-n", s.n, n, setN, { min: "0" })}
            {numField("pb-r", s.r, r, setR, { min: "0" })}
          </div>
          {counting.error ? (
            <p className="yt-error" role="alert">
              {counting.error}
            </p>
          ) : (
            <table className="yt-table" style={{ marginTop: "12px", width: "auto" }}>
              <tbody>
                <tr>
                  <th>{s.factorial}</th>
                  <td>{fmtNum(counting.factorial ?? NaN)}</td>
                </tr>
                <tr>
                  <th>{s.permutations}</th>
                  <td>{fmtNum(counting.perm ?? NaN)}</td>
                </tr>
                <tr>
                  <th>{s.combinations}</th>
                  <td>{fmtNum(counting.comb ?? NaN)}</td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === "binomial" && (
        <div style={{ marginTop: "16px" }}>
          <div className="yt-row" style={{ alignItems: "flex-end", flexWrap: "wrap" }}>
            {numField("pb-bn", s.n, bn, setBn, { min: "0" })}
            {numField("pb-bk", s.k, bk, setBk, { min: "0" })}
            {numField("pb-bp", s.p, bp, setBp, { step: "0.01", min: "0", max: "1" })}
          </div>
          {binomial.error ? (
            <p className="yt-error" role="alert">
              {binomial.error}
            </p>
          ) : (
            <table className="yt-table" style={{ marginTop: "12px", width: "auto" }}>
              <tbody>
                <tr>
                  <th>{s.exactly}</th>
                  <td>{fmtProb(binomial.exact ?? NaN)}</td>
                </tr>
                <tr>
                  <th>{s.atMost}</th>
                  <td>{fmtProb(binomial.atMost ?? NaN)}</td>
                </tr>
                <tr>
                  <th>{s.atLeast}</th>
                  <td>{fmtProb(binomial.atLeast ?? NaN)}</td>
                </tr>
                <tr>
                  <th>{s.mean}</th>
                  <td>{fmtNum(binomial.mean ?? NaN)}</td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === "normal" && (
        <div style={{ marginTop: "16px" }}>
          <div className="yt-row">
            <button
              type="button"
              className={`yt-btn${zMode === "single" ? " yt-btn-primary" : ""}`}
              onClick={() => setZMode("single")}
            >
              {s.zModeSingle}
            </button>
            <button
              type="button"
              className={`yt-btn${zMode === "range" ? " yt-btn-primary" : ""}`}
              onClick={() => setZMode("range")}
            >
              {s.zModeRange}
            </button>
          </div>
          <div className="yt-row" style={{ alignItems: "flex-end", marginTop: "10px" }}>
            {zMode === "single" ? (
              numField("pb-z", s.z, z, setZ, { step: "0.01" })
            ) : (
              <>
                {numField("pb-za", s.a, za, setZa, { step: "0.01" })}
                {numField("pb-zb", s.b, zb, setZb, { step: "0.01" })}
              </>
            )}
          </div>
          {normal ? (
            <p style={{ marginTop: "12px", fontSize: "1.1rem" }}>
              {zMode === "single" ? (
                <>
                  {s.phi}: <strong>{fmtProb(normal.single ?? NaN)}</strong>
                </>
              ) : (
                <>
                  {s.rangeProb}: <strong>{fmtProb(normal.range ?? NaN)}</strong>
                </>
              )}
            </p>
          ) : (
            <p className="yt-error" role="alert">
              {s.invalid}
            </p>
          )}
        </div>
      )}

      {tab === "dice" && (
        <div style={{ marginTop: "16px" }}>
          <div className="yt-row" style={{ alignItems: "flex-end" }}>
            {numField("pb-dc", s.diceCount, diceCount, setDiceCount, { min: "1", max: "20" })}
            {numField("pb-ds", s.diceSides, diceSides, setDiceSides, { min: "2", max: "100" })}
          </div>
          {dice.error ? (
            <p className="yt-error" role="alert">
              {dice.error}
            </p>
          ) : (
            <>
              {dice.best && (
                <p style={{ marginTop: "12px" }}>
                  {s.mostLikely}: <strong>{dice.best[0]}</strong> ({fmtProb(dice.best[1])})
                </p>
              )}
              <div style={{ display: "grid", gap: "3px", marginTop: "8px", maxWidth: "560px" }}>
                {dice.entries.map(([sum, prob]) => {
                  const maxProb = dice.best ? dice.best[1] : 1;
                  return (
                    <div key={sum} className="yt-row" style={{ gap: "8px", flexWrap: "nowrap" }}>
                      <span style={{ width: "36px", textAlign: "right", fontFamily: "var(--yt-font-mono)" }}>
                        {sum}
                      </span>
                      <div
                        style={{
                          height: "14px",
                          width: `${Math.max(1, (prob / maxProb) * 100)}%`,
                          maxWidth: "320px",
                          background: "var(--yt-accent)",
                          borderRadius: "3px",
                        }}
                      />
                      <span className="yt-muted" style={{ fontSize: "0.85rem" }}>
                        {(prob * 100).toFixed(2)}%
                      </span>
                    </div>
                  );
                })}
              </div>
              <table className="yt-table" style={{ marginTop: "14px", width: "auto" }}>
                <thead>
                  <tr>
                    <th>{s.sum}</th>
                    <th>{s.probability}</th>
                  </tr>
                </thead>
                <tbody>
                  {dice.entries.map(([sum, prob]) => (
                    <tr key={sum}>
                      <td>{sum}</td>
                      <td>{fmtProb(prob)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      )}
    </div>
  );
}
