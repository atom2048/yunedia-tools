import { useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { pick, randInt } from "../lib/random";

/* ------------------------- Exact fraction arithmetic ------------------------ */

interface Fraction {
  n: number;
  d: number; // always > 0
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x || 1;
}

function frac(n: number, d = 1): Fraction {
  if (d === 0) throw new Error("Division by zero");
  let num = n;
  let den = d;
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const g = gcd(num, den);
  return { n: num / g, d: den / g };
}

const fAdd = (a: Fraction, b: Fraction) => frac(a.n * b.d + b.n * a.d, a.d * b.d);
const fSub = (a: Fraction, b: Fraction) => frac(a.n * b.d - b.n * a.d, a.d * b.d);
const fMul = (a: Fraction, b: Fraction) => frac(a.n * b.n, a.d * b.d);
const fDiv = (a: Fraction, b: Fraction) => frac(a.n * b.d, a.d * b.n);

function fmtFrac(f: Fraction): string {
  if (f.d === 1) return String(f.n);
  return `${f.n}/${f.d}`;
}

/* ------------------------------- Generation -------------------------------- */

type ProblemType = "fractions" | "linear" | "quadratic" | "percentages" | "exponents";
type Difficulty = "easy" | "normal" | "hard";

interface Problem {
  question: string;
  answer: string;
  steps: string;
}

function genFraction(diff: Difficulty, g: GenStrings): Problem {
  const maxDen = diff === "easy" ? 6 : diff === "normal" ? 10 : 15;
  const maxNum = diff === "easy" ? 5 : diff === "normal" ? 9 : 14;
  const a = frac(randInt(1, maxNum), randInt(2, maxDen));
  const b = frac(randInt(1, maxNum), randInt(2, maxDen));
  const op = pick(["+", "-", "×", "÷"] as const);
  let result: Fraction;
  if (op === "+") result = fAdd(a, b);
  else if (op === "-") result = fSub(a, b);
  else if (op === "×") result = fMul(a, b);
  else result = fDiv(a, b);
  const lcm = (a.d * b.d) / gcd(a.d, b.d);
  const steps =
    op === "+" || op === "-"
      ? `${g.commonDenominator} ${lcm}: ${fmtFrac(a)} ${op} ${fmtFrac(b)} = ${fmtFrac(result)}`
      : `${fmtFrac(a)} ${op} ${fmtFrac(b)} = ${fmtFrac(result)} ${g.simplified}`;
  return {
    question: `${fmtFrac(a)} ${op} ${fmtFrac(b)} = ?`,
    answer: fmtFrac(result),
    steps,
  };
}

function genLinear(diff: Difficulty, g: GenStrings): Problem {
  const aMax = diff === "easy" ? 5 : diff === "normal" ? 9 : 12;
  const xMax = diff === "easy" ? 8 : diff === "normal" ? 12 : 15;
  const a = pick([-1, 1]) * randInt(2, aMax);
  const x = randInt(-xMax, xMax);
  const b = randInt(-12, 12);
  const c = a * x + b;
  const steps = `${a}x ${b >= 0 ? "+" : "−"} ${Math.abs(b)} = ${c} → ${a}x = ${c - b} → x = ${fmtFrac(frac(c - b, a))}`;
  return {
    question: `${g.solveForX} ${a}x ${b >= 0 ? "+" : "−"} ${Math.abs(b)} = ${c}`,
    answer: `x = ${fmtFrac(frac(x))}`,
    steps,
  };
}

function genQuadratic(diff: Difficulty, g: GenStrings): Problem {
  const rMax = diff === "easy" ? 6 : diff === "normal" ? 10 : 14;
  const r1 = randInt(-rMax, rMax);
  let r2 = randInt(-rMax, rMax);
  if (diff === "easy" && r2 === r1) r2 = r1 + 1;
  const p = -(r1 + r2);
  const q = r1 * r2;
  const term = (v: number, suffix: string) =>
    v === 0 ? "" : ` ${v > 0 ? "+" : "−"} ${Math.abs(v)}${suffix}`;
  return {
    question: `${g.solve} x²${term(p, "x")}${term(q, "")} = 0`,
    answer: r1 === r2 ? `x = ${r1} ${g.doubleRoot}` : `x = ${r1}, ${r2}`,
    steps: `${g.factor} (x ${r1 <= 0 ? "+" : "−"} ${Math.abs(r1)})(x ${r2 <= 0 ? "+" : "−"} ${Math.abs(r2)}) = 0`,
  };
}

function genPercentage(diff: Difficulty, g: GenStrings): Problem {
  const kind = pick(["of", "what", "change"] as const);
  if (kind === "of") {
    const p = pick([5, 10, 12.5, 20, 25, 30, 40, 50, 60, 75, 80, 90]);
    const n = diff === "easy" ? randInt(2, 20) * 10 : randInt(15, 480);
    const value = (p / 100) * n;
    return {
      question: g.whatIs(p, n),
      answer: String(Math.round(value * 100) / 100),
      steps: `${n} × ${p}/100 = ${Math.round(value * 100) / 100}`,
    };
  }
  if (kind === "what") {
    const whole = randInt(20, 400);
    const part = randInt(1, whole);
    const pct = Math.round((part / whole) * 10000) / 100;
    return {
      question: g.isWhat(part, whole),
      answer: `${pct}%`,
      steps: `${part} ÷ ${whole} × 100 = ${pct}%`,
    };
  }
  const from = randInt(20, 500);
  const to = Math.max(1, from + randInt(-Math.floor(from / 2), from));
  const change = Math.round(((to - from) / from) * 10000) / 100;
  return {
    question: g.changeQ(from, to),
    answer: `${change}%`,
    steps: `(${to} − ${from}) ÷ ${from} × 100 = ${change}%`,
  };
}

function genExponent(diff: Difficulty, g: GenStrings): Problem {
  const kind = pick(["power", "root", "product"] as const);
  if (kind === "power") {
    const base = randInt(2, diff === "hard" ? 9 : 6);
    const exp = randInt(2, diff === "easy" ? 3 : 5);
    const value = base ** exp;
    return {
      question: `${g.compute} ${base}^${exp}`,
      answer: String(value),
      steps: `${Array.from({ length: exp }, () => base).join(" × ")} = ${value}`,
    };
  }
  if (kind === "root") {
    const root = randInt(2, diff === "hard" ? 20 : 12);
    return {
      question: `${g.compute} √${root * root}`,
      answer: String(root),
      steps: `${root} × ${root} = ${root * root}`,
    };
  }
  const base = randInt(2, 6);
  const e1 = randInt(1, 4);
  const e2 = randInt(1, 4);
  return {
    question: `${g.simplify} ${base}^${e1} × ${base}^${e2}`,
    answer: `${base}^${e1 + e2} = ${base ** (e1 + e2)}`,
    steps: `${g.addExponents} ${e1} + ${e2} = ${e1 + e2}`,
  };
}

interface GenStrings {
  commonDenominator: string;
  simplified: string;
  solveForX: string;
  solve: string;
  doubleRoot: string;
  factor: string;
  compute: string;
  simplify: string;
  addExponents: string;
  whatIs: (p: number, n: number) => string;
  isWhat: (part: number, whole: number) => string;
  changeQ: (from: number, to: number) => string;
}

const GEN: Record<string, GenStrings> = {
  en: {
    commonDenominator: "Common denominator",
    simplified: "(simplified)",
    solveForX: "Solve for x:",
    solve: "Solve:",
    doubleRoot: "(double root)",
    factor: "Factor:",
    compute: "Compute:",
    simplify: "Simplify:",
    addExponents: "Add the exponents:",
    whatIs: (p: number, n: number) => `What is ${p}% of ${n}?`,
    isWhat: (part: number, whole: number) => `${part} is what percent of ${whole}?`,
    changeQ: (from: number, to: number) => `A value changes from ${from} to ${to}. What is the percent change?`,
  },
  ja: {
    commonDenominator: "共通分母",
    simplified: "（約分済み）",
    solveForX: "x を求めよ:",
    solve: "方程式を解け:",
    doubleRoot: "(重解)",
    factor: "因数分解:",
    compute: "計算せよ:",
    simplify: "簡単にせよ:",
    addExponents: "指数を足す:",
    whatIs: (p: number, n: number) => `${n} の ${p}% はいくつ？`,
    isWhat: (part: number, whole: number) => `${part} は ${whole} の何パーセント？`,
    changeQ: (from: number, to: number) => `値が ${from} から ${to} へ変化したときの変化率（%）は？`,
  },
  es: {
    commonDenominator: "Denominador común",
    simplified: "(simplificado)",
    solveForX: "Resuelve para x:",
    solve: "Resuelve:",
    doubleRoot: "(raíz doble)",
    factor: "Factoriza:",
    compute: "Calcula:",
    simplify: "Simplifica:",
    addExponents: "Suma los exponentes:",
    whatIs: (p: number, n: number) => `¿Cuánto es el ${p}% de ${n}?`,
    isWhat: (part: number, whole: number) => `¿Qué porcentaje de ${whole} es ${part}?`,
    changeQ: (from: number, to: number) => `Un valor cambia de ${from} a ${to}. ¿Cuál es el cambio porcentual?`,
  },
  fr: {
    commonDenominator: "Dénominateur commun",
    simplified: "(simplifié)",
    solveForX: "Résous pour x :",
    solve: "Résous :",
    doubleRoot: "(racine double)",
    factor: "Factorise :",
    compute: "Calcule :",
    simplify: "Simplifie :",
    addExponents: "Additionne les exposants :",
    whatIs: (p: number, n: number) => `Combien font ${p} % de ${n} ?`,
    isWhat: (part: number, whole: number) => `${part} représente quel pourcentage de ${whole} ?`,
    changeQ: (from: number, to: number) => `Une valeur passe de ${from} à ${to}. Quel est le pourcentage de variation ?`,
  },
  de: {
    commonDenominator: "Gemeinsamer Nenner",
    simplified: "(gekürzt)",
    solveForX: "Löse nach x auf:",
    solve: "Löse:",
    doubleRoot: "(doppelte Nullstelle)",
    factor: "Faktorisiere:",
    compute: "Berechne:",
    simplify: "Vereinfache:",
    addExponents: "Addiere die Exponenten:",
    whatIs: (p: number, n: number) => `Wie viel sind ${p} % von ${n}?`,
    isWhat: (part: number, whole: number) => `Wie viel Prozent von ${whole} sind ${part}?`,
    changeQ: (from: number, to: number) => `Ein Wert ändert sich von ${from} auf ${to}. Wie groß ist die prozentuale Änderung?`,
  },
  "pt-BR": {
    commonDenominator: "Denominador comum",
    simplified: "(simplificado)",
    solveForX: "Resolva para x:",
    solve: "Resolva:",
    doubleRoot: "(raiz dupla)",
    factor: "Fatore:",
    compute: "Calcule:",
    simplify: "Simplifique:",
    addExponents: "Some os expoentes:",
    whatIs: (p: number, n: number) => `Quanto é ${p}% de ${n}?`,
    isWhat: (part: number, whole: number) => `${part} é qual porcentagem de ${whole}?`,
    changeQ: (from: number, to: number) => `Um valor muda de ${from} para ${to}. Qual é a variação percentual?`,
  },
  ko: {
    commonDenominator: "공통분모",
    simplified: "(약분됨)",
    solveForX: "x를 구하세요:",
    solve: "방정식을 푸세요:",
    doubleRoot: "(중근)",
    factor: "인수분해:",
    compute: "계산하세요:",
    simplify: "간단히 하세요:",
    addExponents: "지수를 더하세요:",
    whatIs: (p: number, n: number) => `${n}의 ${p}%는 얼마인가요?`,
    isWhat: (part: number, whole: number) => `${part}은(는) ${whole}의 몇 퍼센트인가요?`,
    changeQ: (from: number, to: number) => `값이 ${from}에서 ${to}로 변했습니다. 변화율은 몇 퍼센트인가요?`,
  },
  "zh-Hans": {
    commonDenominator: "公分母",
    simplified: "(已约分)",
    solveForX: "求 x：",
    solve: "求解：",
    doubleRoot: "(重根)",
    factor: "因式分解：",
    compute: "计算：",
    simplify: "化简：",
    addExponents: "指数相加：",
    whatIs: (p: number, n: number) => `${n} 的 ${p}% 是多少？`,
    isWhat: (part: number, whole: number) => `${part} 是 ${whole} 的百分之几？`,
    changeQ: (from: number, to: number) => `一个数值从 ${from} 变为 ${to}。变化率是多少？`,
  },
  "zh-Hant": {
    commonDenominator: "公分母",
    simplified: "(已約分)",
    solveForX: "求 x：",
    solve: "求解：",
    doubleRoot: "(重根)",
    factor: "因式分解：",
    compute: "計算：",
    simplify: "化簡：",
    addExponents: "指數相加：",
    whatIs: (p: number, n: number) => `${n} 的 ${p}% 是多少？`,
    isWhat: (part: number, whole: number) => `${part} 是 ${whole} 的百分之幾？`,
    changeQ: (from: number, to: number) => `一個數值從 ${from} 變為 ${to}。變化率是多少？`,
  },
  hi: {
    commonDenominator: "सामान्य हर",
    simplified: "(सरलीकृत)",
    solveForX: "x के लिए हल करें:",
    solve: "हल करें:",
    doubleRoot: "(द्वि-मूल)",
    factor: "गुणनखंड करें:",
    compute: "गणना करें:",
    simplify: "सरल करें:",
    addExponents: "घातांकों को जोड़ें:",
    whatIs: (p: number, n: number) => `${n} का ${p}% कितना है?`,
    isWhat: (part: number, whole: number) => `${part}, ${whole} का कितना प्रतिशत है?`,
    changeQ: (from: number, to: number) => `एक मान ${from} से बदलकर ${to} हो जाता है। प्रतिशत परिवर्तन कितना है?`,
  },
  ar: {
    commonDenominator: "المقام المشترك",
    simplified: "(مبسّط)",
    solveForX: "أوجد قيمة x:",
    solve: "حلّ:",
    doubleRoot: "(جذر مزدوج)",
    factor: "حلّل إلى عوامل:",
    compute: "احسب:",
    simplify: "بسّط:",
    addExponents: "اجمع الأسس:",
    whatIs: (p: number, n: number) => `ما قيمة ${p}% من ${n}؟`,
    isWhat: (part: number, whole: number) => `ما النسبة المئوية التي يمثلها ${part} من ${whole}؟`,
    changeQ: (from: number, to: number) => `تتغير قيمة من ${from} إلى ${to}. ما نسبة التغير المئوية؟`,
  },
  id: {
    commonDenominator: "Penyebut persekutuan",
    simplified: "(disederhanakan)",
    solveForX: "Selesaikan untuk x:",
    solve: "Selesaikan:",
    doubleRoot: "(akar ganda)",
    factor: "Faktorkan:",
    compute: "Hitung:",
    simplify: "Sederhanakan:",
    addExponents: "Jumlahkan eksponennya:",
    whatIs: (p: number, n: number) => `Berapa ${p}% dari ${n}?`,
    isWhat: (part: number, whole: number) => `${part} adalah berapa persen dari ${whole}?`,
    changeQ: (from: number, to: number) => `Suatu nilai berubah dari ${from} menjadi ${to}. Berapa perubahan persennya?`,
  },
};
const GENERATORS: Record<ProblemType, (d: Difficulty, g: GenStrings) => Problem> = {
  fractions: genFraction,
  linear: genLinear,
  quadratic: genQuadratic,
  percentages: genPercentage,
  exponents: genExponent,
};

/* ---------------------------------- UI ------------------------------------ */

const STR = {
  en: {
    type: "Problem type",
    fractions: "Fraction arithmetic",
    linear: "Linear equations",
    quadratic: "Quadratic equations",
    percentages: "Percentages",
    exponents: "Exponents & roots",
    difficulty: "Difficulty",
    easy: "Easy",
    normal: "Normal",
    hard: "Hard",
    count: "Number of problems",
    generate: "Generate problems",
    showAnswers: "Show answers",
    answer: "Answer",
    notGenerated: "Choose settings and press “Generate problems”.",
  },
  ja: {
    type: "問題の種類",
    fractions: "分数の計算",
    linear: "一次方程式",
    quadratic: "二次方程式",
    percentages: "割合・パーセント",
    exponents: "指数と根号",
    difficulty: "難易度",
    easy: "簡単",
    normal: "普通",
    hard: "難しい",
    count: "問題数",
    generate: "問題を生成",
    showAnswers: "答えを表示",
    answer: "答え",
    notGenerated: "設定を選んで「問題を生成」を押してください。",
  },
  es: {
    type: "Tipo de problema",
    fractions: "Aritmética con fracciones",
    linear: "Ecuaciones lineales",
    quadratic: "Ecuaciones cuadráticas",
    percentages: "Porcentajes",
    exponents: "Exponentes y raíces",
    difficulty: "Dificultad",
    easy: "Fácil",
    normal: "Normal",
    hard: "Difícil",
    count: "Número de problemas",
    generate: "Generar problemas",
    showAnswers: "Mostrar respuestas",
    answer: "Respuesta",
    notGenerated: "Elige los ajustes y pulsa «Generar problemas».",
  },
  fr: {
    type: "Type de problème",
    fractions: "Calcul avec les fractions",
    linear: "Équations linéaires",
    quadratic: "Équations quadratiques",
    percentages: "Pourcentages",
    exponents: "Exposants et racines",
    difficulty: "Difficulté",
    easy: "Facile",
    normal: "Normal",
    hard: "Difficile",
    count: "Nombre de problèmes",
    generate: "Générer les problèmes",
    showAnswers: "Afficher les réponses",
    answer: "Réponse",
    notGenerated: "Choisissez les réglages, puis appuyez sur « Générer les problèmes ».",
  },
  de: {
    type: "Aufgabentyp",
    fractions: "Bruchrechnung",
    linear: "Lineare Gleichungen",
    quadratic: "Quadratische Gleichungen",
    percentages: "Prozentrechnung",
    exponents: "Potenzen und Wurzeln",
    difficulty: "Schwierigkeitsgrad",
    easy: "Leicht",
    normal: "Normal",
    hard: "Schwer",
    count: "Anzahl der Aufgaben",
    generate: "Aufgaben generieren",
    showAnswers: "Antworten anzeigen",
    answer: "Antwort",
    notGenerated: "Wähle die Einstellungen und klicke auf „Aufgaben generieren“.",
  },
  "pt-BR": {
    type: "Tipo de problema",
    fractions: "Aritmética com frações",
    linear: "Equações lineares",
    quadratic: "Equações quadráticas",
    percentages: "Porcentagens",
    exponents: "Expoentes e raízes",
    difficulty: "Dificuldade",
    easy: "Fácil",
    normal: "Normal",
    hard: "Difícil",
    count: "Número de problemas",
    generate: "Gerar problemas",
    showAnswers: "Mostrar respostas",
    answer: "Resposta",
    notGenerated: "Escolha as configurações e pressione “Gerar problemas”.",
  },
  ko: {
    type: "문제 유형",
    fractions: "분수 계산",
    linear: "일차방정식",
    quadratic: "이차방정식",
    percentages: "백분율",
    exponents: "지수와 근호",
    difficulty: "난이도",
    easy: "쉬움",
    normal: "보통",
    hard: "어려움",
    count: "문제 수",
    generate: "문제 생성",
    showAnswers: "답 표시",
    answer: "답",
    notGenerated: "설정을 선택하고 “문제 생성”을 누르세요.",
  },
  "zh-Hans": {
    type: "题目类型",
    fractions: "分数运算",
    linear: "一元一次方程",
    quadratic: "一元二次方程",
    percentages: "百分比",
    exponents: "指数与根式",
    difficulty: "难度",
    easy: "简单",
    normal: "普通",
    hard: "困难",
    count: "题目数量",
    generate: "生成题目",
    showAnswers: "显示答案",
    answer: "答案",
    notGenerated: "请选择设置并点击“生成题目”。",
  },
  "zh-Hant": {
    type: "題目類型",
    fractions: "分數運算",
    linear: "一元一次方程式",
    quadratic: "一元二次方程式",
    percentages: "百分比",
    exponents: "指數與根式",
    difficulty: "難度",
    easy: "簡單",
    normal: "普通",
    hard: "困難",
    count: "題目數量",
    generate: "產生題目",
    showAnswers: "顯示答案",
    answer: "答案",
    notGenerated: "請選擇設定並按下「產生題目」。",
  },
  hi: {
    type: "प्रश्न का प्रकार",
    fractions: "भिन्नों की गणना",
    linear: "रैखिक समीकरण",
    quadratic: "द्विघात समीकरण",
    percentages: "प्रतिशत",
    exponents: "घातांक और मूल",
    difficulty: "कठिनाई",
    easy: "आसान",
    normal: "सामान्य",
    hard: "कठिन",
    count: "प्रश्नों की संख्या",
    generate: "प्रश्न बनाएँ",
    showAnswers: "उत्तर दिखाएँ",
    answer: "उत्तर",
    notGenerated: "सेटिंग चुनें और “प्रश्न बनाएँ” दबाएँ।",
  },
  ar: {
    type: "نوع المسألة",
    fractions: "حساب الكسور",
    linear: "المعادلات الخطية",
    quadratic: "المعادلات التربيعية",
    percentages: "النسب المئوية",
    exponents: "الأسس والجذور",
    difficulty: "الصعوبة",
    easy: "سهل",
    normal: "عادي",
    hard: "صعب",
    count: "عدد المسائل",
    generate: "إنشاء المسائل",
    showAnswers: "إظهار الإجابات",
    answer: "الإجابة",
    notGenerated: "اختر الإعدادات واضغط على «إنشاء المسائل».",
  },
  id: {
    type: "Jenis soal",
    fractions: "Aritmetika pecahan",
    linear: "Persamaan linear",
    quadratic: "Persamaan kuadrat",
    percentages: "Persentase",
    exponents: "Eksponen & akar",
    difficulty: "Tingkat kesulitan",
    easy: "Mudah",
    normal: "Normal",
    hard: "Sulit",
    count: "Jumlah soal",
    generate: "Buat soal",
    showAnswers: "Tampilkan jawaban",
    answer: "Jawaban",
    notGenerated: "Pilih pengaturan dan tekan “Buat soal”.",
  },
} as const;

export default function MathProblems({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [type, setType] = useState<ProblemType>("fractions");
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
  const [count, setCount] = useState(10);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [showAnswers, setShowAnswers] = useState(false);

  const generate = () => {
    const gen = GENERATORS[type];
    setProblems(Array.from({ length: count }, () => gen(difficulty, GEN[locale] ?? GEN.en)));
    setShowAnswers(false);
  };

  return (
    <div>
      <div className="yt-row" style={{ alignItems: "flex-end", flexWrap: "wrap" }}>
        <div>
          <label className="yt-label" htmlFor="mp-type">
            {s.type}
          </label>
          <select
            id="mp-type"
            className="yt-select"
            value={type}
            onChange={(e) => setType(e.target.value as ProblemType)}
          >
            <option value="fractions">{s.fractions}</option>
            <option value="linear">{s.linear}</option>
            <option value="quadratic">{s.quadratic}</option>
            <option value="percentages">{s.percentages}</option>
            <option value="exponents">{s.exponents}</option>
          </select>
        </div>
        <div>
          <label className="yt-label" htmlFor="mp-diff">
            {s.difficulty}
          </label>
          <select
            id="mp-diff"
            className="yt-select"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty)}
          >
            <option value="easy">{s.easy}</option>
            <option value="normal">{s.normal}</option>
            <option value="hard">{s.hard}</option>
          </select>
        </div>
        <div>
          <label className="yt-label" htmlFor="mp-count">
            {s.count}
          </label>
          <select
            id="mp-count"
            className="yt-select"
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </div>
        <button type="button" className="yt-btn yt-btn-primary" onClick={generate}>
          {s.generate}
        </button>
        <label style={{ display: "inline-flex", gap: "6px", alignItems: "center" }}>
          <input
            type="checkbox"
            checked={showAnswers}
            onChange={(e) => setShowAnswers(e.target.checked)}
          />
          {s.showAnswers}
        </label>
      </div>

      {problems.length === 0 ? (
        <p className="yt-muted" style={{ marginTop: "16px" }}>
          {s.notGenerated}
        </p>
      ) : (
        <ol style={{ marginTop: "16px", display: "grid", gap: "10px", paddingLeft: "22px" }}>
          {problems.map((p, i) => (
            <li key={i}>
              <span style={{ fontFamily: "var(--yt-font-mono)" }}>{p.question}</span>
              {showAnswers && (
                <div className="yt-muted" style={{ marginTop: "2px" }}>
                  {s.answer}: <strong style={{ color: "var(--yt-text)" }}>{p.answer}</strong>
                  <br />
                  <span style={{ fontFamily: "var(--yt-font-mono)", fontSize: "0.9rem" }}>
                    {p.steps}
                  </span>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
