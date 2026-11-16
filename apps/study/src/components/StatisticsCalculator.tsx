import { useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import {
  descriptiveStats,
  linearRegression,
  type DescriptiveStats,
} from "@yunedia/core-study";

type Mode = "descriptive" | "regression";

const STR = {
  en: {
    modeDescriptive: "Descriptive statistics",
    modeRegression: "Linear regression",
    dataLabel: "Numbers (separated by commas, spaces or new lines)",
    dataPlaceholder: "12, 15, 9, 20, 15, 7",
    pairsLabel: "Data pairs, one “x, y” per line",
    pairsPlaceholder: "1, 3\n2, 5\n3, 6\n4, 9",
    count: "Count",
    sum: "Sum",
    mean: "Mean",
    median: "Median",
    mode: "Mode",
    noMode: "none",
    min: "Minimum",
    max: "Maximum",
    range: "Range",
    varPop: "Variance (population)",
    varSample: "Variance (sample)",
    stdPop: "Std. deviation (population)",
    stdSample: "Std. deviation (sample)",
    q1: "First quartile (Q1)",
    q3: "Third quartile (Q3)",
    iqr: "Interquartile range (IQR)",
    slope: "Slope",
    intercept: "Intercept",
    correlation: "Correlation r",
    rSquared: "R²",
    equation: "Regression line",
    predictX: "Predict y for x =",
    prediction: "Predicted y",
    needData: "Enter at least one number.",
    needPairs: "Enter at least two pairs with varying x values.",
    invalidTokens: "Some entries are not numbers and were ignored:",
    sampleOnly: "Sample statistics need at least two values.",
  },
  ja: {
    modeDescriptive: "記述統計",
    modeRegression: "線形回帰",
    dataLabel: "数値（カンマ、空白、改行で区切り）",
    dataPlaceholder: "12, 15, 9, 20, 15, 7",
    pairsLabel: "データ対（1行に「x, y」）",
    pairsPlaceholder: "1, 3\n2, 5\n3, 6\n4, 9",
    count: "個数",
    sum: "合計",
    mean: "平均",
    median: "中央値",
    mode: "最頻値",
    noMode: "なし",
    min: "最小値",
    max: "最大値",
    range: "範囲",
    varPop: "分散（母集団）",
    varSample: "分散（標本）",
    stdPop: "標準偏差（母集団）",
    stdSample: "標準偏差（標本）",
    q1: "第1四分位数（Q1）",
    q3: "第3四分位数（Q3）",
    iqr: "四分位範囲（IQR）",
    slope: "傾き",
    intercept: "切片",
    correlation: "相関係数 r",
    rSquared: "決定係数 R²",
    equation: "回帰直線",
    predictX: "x = のときの予測 y",
    prediction: "予測値 y",
    needData: "数値を1つ以上入力してください。",
    needPairs: "xがばらつく2組以上のデータを入力してください。",
    invalidTokens: "数値でないため無視した入力：",
    sampleOnly: "標本統計には2つ以上の値が必要です。",
  },
  es: {
    modeDescriptive: "Estadística descriptiva",
    modeRegression: "Regresión lineal",
    dataLabel: "Números (separados por comas, espacios o saltos de línea)",
    dataPlaceholder: "12, 15, 9, 20, 15, 7",
    pairsLabel: "Pares de datos, un «x, y» por línea",
    pairsPlaceholder: "1, 3\n2, 5\n3, 6\n4, 9",
    count: "Cantidad",
    sum: "Suma",
    mean: "Media",
    median: "Mediana",
    mode: "Moda",
    noMode: "ninguna",
    min: "Mínimo",
    max: "Máximo",
    range: "Rango",
    varPop: "Varianza (población)",
    varSample: "Varianza (muestra)",
    stdPop: "Desviación estándar (población)",
    stdSample: "Desviación estándar (muestra)",
    q1: "Primer cuartil (Q1)",
    q3: "Tercer cuartil (Q3)",
    iqr: "Rango intercuartílico (IQR)",
    slope: "Pendiente",
    intercept: "Intercepto",
    correlation: "Correlación r",
    rSquared: "R²",
    equation: "Recta de regresión",
    predictX: "Predecir y para x =",
    prediction: "y predicha",
    needData: "Introduce al menos un número.",
    needPairs: "Introduce al menos dos pares con valores de x variados.",
    invalidTokens: "Algunas entradas no son números y se ignoraron:",
    sampleOnly: "Las estadísticas muestrales necesitan al menos dos valores.",
  },
  fr: {
    modeDescriptive: "Statistiques descriptives",
    modeRegression: "Régression linéaire",
    dataLabel: "Nombres (séparés par des virgules, des espaces ou des retours à la ligne)",
    dataPlaceholder: "12, 15, 9, 20, 15, 7",
    pairsLabel: "Paires de données, une « x, y » par ligne",
    pairsPlaceholder: "1, 3\n2, 5\n3, 6\n4, 9",
    count: "Effectif",
    sum: "Somme",
    mean: "Moyenne",
    median: "Médiane",
    mode: "Mode",
    noMode: "aucun",
    min: "Minimum",
    max: "Maximum",
    range: "Étendue",
    varPop: "Variance (population)",
    varSample: "Variance (échantillon)",
    stdPop: "Écart type (population)",
    stdSample: "Écart type (échantillon)",
    q1: "Premier quartile (Q1)",
    q3: "Troisième quartile (Q3)",
    iqr: "Écart interquartile (IQR)",
    slope: "Pente",
    intercept: "Ordonnée à l'origine",
    correlation: "Corrélation r",
    rSquared: "R²",
    equation: "Droite de régression",
    predictX: "Prédire y pour x =",
    prediction: "y prédite",
    needData: "Saisissez au moins un nombre.",
    needPairs: "Saisissez au moins deux paires avec des valeurs de x variées.",
    invalidTokens: "Certaines entrées ne sont pas des nombres et ont été ignorées :",
    sampleOnly: "Les statistiques d'échantillon nécessitent au moins deux valeurs.",
  },
  de: {
    modeDescriptive: "Deskriptive Statistik",
    modeRegression: "Lineare Regression",
    dataLabel: "Zahlen (getrennt durch Kommas, Leerzeichen oder Zeilenumbrüche)",
    dataPlaceholder: "12, 15, 9, 20, 15, 7",
    pairsLabel: "Datenpaare, ein „x, y“ pro Zeile",
    pairsPlaceholder: "1, 3\n2, 5\n3, 6\n4, 9",
    count: "Anzahl",
    sum: "Summe",
    mean: "Mittelwert",
    median: "Median",
    mode: "Modus",
    noMode: "keiner",
    min: "Minimum",
    max: "Maximum",
    range: "Spannweite",
    varPop: "Varianz (Grundgesamtheit)",
    varSample: "Varianz (Stichprobe)",
    stdPop: "Standardabweichung (Grundgesamtheit)",
    stdSample: "Standardabweichung (Stichprobe)",
    q1: "Erstes Quartil (Q1)",
    q3: "Drittes Quartil (Q3)",
    iqr: "Interquartilsabstand (IQR)",
    slope: "Steigung",
    intercept: "Achsenabschnitt",
    correlation: "Korrelation r",
    rSquared: "R²",
    equation: "Regressionsgerade",
    predictX: "y vorhersagen für x =",
    prediction: "Vorhergesagtes y",
    needData: "Gib mindestens eine Zahl ein.",
    needPairs: "Gib mindestens zwei Paare mit unterschiedlichen x-Werten ein.",
    invalidTokens: "Einige Eingaben sind keine Zahlen und wurden ignoriert:",
    sampleOnly: "Stichprobenstatistiken benötigen mindestens zwei Werte.",
  },
  "pt-BR": {
    modeDescriptive: "Estatística descritiva",
    modeRegression: "Regressão linear",
    dataLabel: "Números (separados por vírgulas, espaços ou quebras de linha)",
    dataPlaceholder: "12, 15, 9, 20, 15, 7",
    pairsLabel: "Pares de dados, um “x, y” por linha",
    pairsPlaceholder: "1, 3\n2, 5\n3, 6\n4, 9",
    count: "Quantidade",
    sum: "Soma",
    mean: "Média",
    median: "Mediana",
    mode: "Moda",
    noMode: "nenhuma",
    min: "Mínimo",
    max: "Máximo",
    range: "Amplitude",
    varPop: "Variância (população)",
    varSample: "Variância (amostra)",
    stdPop: "Desvio padrão (população)",
    stdSample: "Desvio padrão (amostra)",
    q1: "Primeiro quartil (Q1)",
    q3: "Terceiro quartil (Q3)",
    iqr: "Intervalo interquartil (IQR)",
    slope: "Inclinação",
    intercept: "Intercepto",
    correlation: "Correlação r",
    rSquared: "R²",
    equation: "Reta de regressão",
    predictX: "Prever y para x =",
    prediction: "y previsto",
    needData: "Insira pelo menos um número.",
    needPairs: "Insira pelo menos dois pares com valores de x variados.",
    invalidTokens: "Algumas entradas não são números e foram ignoradas:",
    sampleOnly: "Estatísticas amostrais precisam de pelo menos dois valores.",
  },
  ko: {
    modeDescriptive: "기술 통계",
    modeRegression: "선형 회귀",
    dataLabel: "숫자 (쉼표, 공백 또는 줄바꿈으로 구분)",
    dataPlaceholder: "12, 15, 9, 20, 15, 7",
    pairsLabel: "데이터 쌍, 한 줄에 “x, y” 하나씩",
    pairsPlaceholder: "1, 3\n2, 5\n3, 6\n4, 9",
    count: "개수",
    sum: "합계",
    mean: "평균",
    median: "중앙값",
    mode: "최빈값",
    noMode: "없음",
    min: "최솟값",
    max: "최댓값",
    range: "범위",
    varPop: "분산 (모집단)",
    varSample: "분산 (표본)",
    stdPop: "표준편차 (모집단)",
    stdSample: "표준편차 (표본)",
    q1: "제1사분위수 (Q1)",
    q3: "제3사분위수 (Q3)",
    iqr: "사분위수 범위 (IQR)",
    slope: "기울기",
    intercept: "절편",
    correlation: "상관계수 r",
    rSquared: "결정계수 R²",
    equation: "회귀직선",
    predictX: "x = 일 때 y 예측",
    prediction: "예측값 y",
    needData: "숫자를 하나 이상 입력하세요.",
    needPairs: "x 값이 서로 다른 쌍을 두 개 이상 입력하세요.",
    invalidTokens: "숫자가 아니어서 무시한 입력:",
    sampleOnly: "표본 통계에는 값이 두 개 이상 필요합니다.",
  },
  "zh-Hans": {
    modeDescriptive: "描述统计",
    modeRegression: "线性回归",
    dataLabel: "数字（以逗号、空格或换行分隔）",
    dataPlaceholder: "12, 15, 9, 20, 15, 7",
    pairsLabel: "数据对，每行一对“x, y”",
    pairsPlaceholder: "1, 3\n2, 5\n3, 6\n4, 9",
    count: "个数",
    sum: "总和",
    mean: "平均值",
    median: "中位数",
    mode: "众数",
    noMode: "无",
    min: "最小值",
    max: "最大值",
    range: "极差",
    varPop: "方差（总体）",
    varSample: "方差（样本）",
    stdPop: "标准差（总体）",
    stdSample: "标准差（样本）",
    q1: "第一四分位数 (Q1)",
    q3: "第三四分位数 (Q3)",
    iqr: "四分位距 (IQR)",
    slope: "斜率",
    intercept: "截距",
    correlation: "相关系数 r",
    rSquared: "决定系数 R²",
    equation: "回归直线",
    predictX: "预测 x = 时的 y",
    prediction: "预测值 y",
    needData: "请至少输入一个数字。",
    needPairs: "请至少输入两对 x 值不同的数据。",
    invalidTokens: "以下输入不是数字，已忽略：",
    sampleOnly: "样本统计至少需要两个值。",
  },
  "zh-Hant": {
    modeDescriptive: "描述統計",
    modeRegression: "線性迴歸",
    dataLabel: "數字（以逗號、空格或換行分隔）",
    dataPlaceholder: "12, 15, 9, 20, 15, 7",
    pairsLabel: "資料對，每行一對「x, y」",
    pairsPlaceholder: "1, 3\n2, 5\n3, 6\n4, 9",
    count: "個數",
    sum: "總和",
    mean: "平均值",
    median: "中位數",
    mode: "眾數",
    noMode: "無",
    min: "最小值",
    max: "最大值",
    range: "全距",
    varPop: "變異數（母體）",
    varSample: "變異數（樣本）",
    stdPop: "標準差（母體）",
    stdSample: "標準差（樣本）",
    q1: "第一四分位數 (Q1)",
    q3: "第三四分位數 (Q3)",
    iqr: "四分位距 (IQR)",
    slope: "斜率",
    intercept: "截距",
    correlation: "相關係數 r",
    rSquared: "決定係數 R²",
    equation: "迴歸直線",
    predictX: "預測 x = 時的 y",
    prediction: "預測值 y",
    needData: "請至少輸入一個數字。",
    needPairs: "請至少輸入兩對 x 值不同的資料。",
    invalidTokens: "以下輸入不是數字，已忽略：",
    sampleOnly: "樣本統計至少需要兩個值。",
  },
  hi: {
    modeDescriptive: "वर्णनात्मक सांख्यिकी",
    modeRegression: "रैखिक समाश्रयण",
    dataLabel: "संख्याएँ (अल्पविराम, रिक्त स्थान या नई पंक्तियों से अलग)",
    dataPlaceholder: "12, 15, 9, 20, 15, 7",
    pairsLabel: "डेटा युग्म, प्रति पंक्ति एक “x, y”",
    pairsPlaceholder: "1, 3\n2, 5\n3, 6\n4, 9",
    count: "संख्या",
    sum: "योग",
    mean: "माध्य",
    median: "माध्यिका",
    mode: "बहुलक",
    noMode: "कोई नहीं",
    min: "न्यूनतम",
    max: "अधिकतम",
    range: "परास",
    varPop: "प्रसरण (समष्टि)",
    varSample: "प्रसरण (प्रतिदर्श)",
    stdPop: "मानक विचलन (समष्टि)",
    stdSample: "मानक विचलन (प्रतिदर्श)",
    q1: "प्रथम चतुर्थक (Q1)",
    q3: "तृतीय चतुर्थक (Q3)",
    iqr: "अंतःचतुर्थक परास (IQR)",
    slope: "ढाल",
    intercept: "अंतःखंड",
    correlation: "सहसंबंध r",
    rSquared: "R²",
    equation: "समाश्रयण रेखा",
    predictX: "x = के लिए y का अनुमान",
    prediction: "अनुमानित y",
    needData: "कम से कम एक संख्या दर्ज करें।",
    needPairs: "अलग-अलग x मानों वाले कम से कम दो युग्म दर्ज करें।",
    invalidTokens: "कुछ प्रविष्टियाँ संख्याएँ नहीं हैं और उन्हें अनदेखा किया गया:",
    sampleOnly: "प्रतिदर्श सांख्यिकी के लिए कम से कम दो मान चाहिए।",
  },
  ar: {
    modeDescriptive: "الإحصاء الوصفي",
    modeRegression: "الانحدار الخطي",
    dataLabel: "الأرقام (مفصولة بفواصل أو مسافات أو أسطر جديدة)",
    dataPlaceholder: "12, 15, 9, 20, 15, 7",
    pairsLabel: "أزواج البيانات، زوج «x, y» واحد في كل سطر",
    pairsPlaceholder: "1, 3\n2, 5\n3, 6\n4, 9",
    count: "العدد",
    sum: "المجموع",
    mean: "المتوسط",
    median: "الوسيط",
    mode: "المنوال",
    noMode: "لا يوجد",
    min: "الحد الأدنى",
    max: "الحد الأقصى",
    range: "المدى",
    varPop: "التباين (المجتمع)",
    varSample: "التباين (العينة)",
    stdPop: "الانحراف المعياري (المجتمع)",
    stdSample: "الانحراف المعياري (العينة)",
    q1: "الربيع الأول (Q1)",
    q3: "الربيع الثالث (Q3)",
    iqr: "المدى الربيعي (IQR)",
    slope: "الميل",
    intercept: "المقطع",
    correlation: "الارتباط r",
    rSquared: "R²",
    equation: "خط الانحدار",
    predictX: "توقّع y عند x =",
    prediction: "القيمة المتوقعة y",
    needData: "أدخل رقمًا واحدًا على الأقل.",
    needPairs: "أدخل زوجين على الأقل بقيم x متفاوتة.",
    invalidTokens: "بعض الإدخالات ليست أرقامًا وتم تجاهلها:",
    sampleOnly: "تحتاج إحصاءات العينة إلى قيمتين على الأقل.",
  },
  id: {
    modeDescriptive: "Statistik deskriptif",
    modeRegression: "Regresi linear",
    dataLabel: "Angka (dipisahkan koma, spasi, atau baris baru)",
    dataPlaceholder: "12, 15, 9, 20, 15, 7",
    pairsLabel: "Pasangan data, satu “x, y” per baris",
    pairsPlaceholder: "1, 3\n2, 5\n3, 6\n4, 9",
    count: "Jumlah",
    sum: "Total",
    mean: "Rata-rata",
    median: "Median",
    mode: "Modus",
    noMode: "tidak ada",
    min: "Minimum",
    max: "Maksimum",
    range: "Rentang",
    varPop: "Varians (populasi)",
    varSample: "Varians (sampel)",
    stdPop: "Simpangan baku (populasi)",
    stdSample: "Simpangan baku (sampel)",
    q1: "Kuartil pertama (Q1)",
    q3: "Kuartil ketiga (Q3)",
    iqr: "Jangkauan interkuartil (IQR)",
    slope: "Kemiringan",
    intercept: "Intersep",
    correlation: "Korelasi r",
    rSquared: "R²",
    equation: "Garis regresi",
    predictX: "Prediksi y untuk x =",
    prediction: "Prediksi y",
    needData: "Masukkan setidaknya satu angka.",
    needPairs: "Masukkan setidaknya dua pasangan dengan nilai x yang bervariasi.",
    invalidTokens: "Beberapa entri bukan angka dan diabaikan:",
    sampleOnly: "Statistik sampel memerlukan setidaknya dua nilai.",
  },
} as const;

function fmt(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return String(Math.round(value * 1e6) / 1e6);
}

function parseNumbers(text: string): { values: number[]; invalid: string[] } {
  const tokens = text.split(/[\s,;]+/).filter((t) => t !== "");
  const values: number[] = [];
  const invalid: string[] = [];
  for (const token of tokens) {
    const n = Number(token);
    if (Number.isFinite(n)) values.push(n);
    else invalid.push(token);
  }
  return { values, invalid };
}

function parsePairs(text: string): { xs: number[]; ys: number[]; badLines: number } {
  const xs: number[] = [];
  const ys: number[] = [];
  let badLines = 0;
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (trimmed === "") continue;
    const parts = trimmed.split(/[\s,;\t]+/).filter((t) => t !== "");
    const x = Number(parts[0]);
    const y = Number(parts[1]);
    if (parts.length >= 2 && Number.isFinite(x) && Number.isFinite(y)) {
      xs.push(x);
      ys.push(y);
    } else {
      badLines++;
    }
  }
  return { xs, ys, badLines };
}

/**
 * Localized versions of the English error messages thrown by the shared
 * @yunedia packages, matched by pattern; interpolated values from the
 * original message are preserved via {0}, {1}, ... placeholders.
 * Unknown messages are returned unchanged.
 */
const PKG_ERRORS: { pattern: RegExp; text: Record<Locale, string> }[] = [
  {
    pattern: /^At least one value is required$/,
    text: {
      en: "At least one value is required",
      ja: "少なくとも1つの値が必要です",
      es: "Se requiere al menos un valor",
      fr: "Au moins une valeur est requise",
      de: "Mindestens ein Wert ist erforderlich",
      "pt-BR": "É necessário pelo menos um valor",
      ko: "최소 하나의 값이 필요합니다",
      "zh-Hans": "至少需要一个值",
      "zh-Hant": "至少需要一個值",
      hi: "कम से कम एक मान आवश्यक है",
      ar: "يلزم إدخال قيمة واحدة على الأقل",
      id: "Diperlukan setidaknya satu nilai",
    },
  },
  {
    pattern: /^Two equally sized series of at least 2 points are required$/,
    text: {
      en: "Two equally sized series of at least 2 points are required",
      ja: "同じ長さで2点以上の2つの系列が必要です",
      es: "Se requieren dos series del mismo tamaño con al menos 2 puntos",
      fr: "Deux séries de même taille d'au moins 2 points sont requises",
      de: "Zwei gleich lange Reihen mit mindestens 2 Punkten sind erforderlich",
      "pt-BR": "São necessárias duas séries do mesmo tamanho com pelo menos 2 pontos",
      ko: "크기가 같고 최소 2개 점으로 이루어진 두 개의 계열이 필요합니다",
      "zh-Hans": "需要两个大小相同且至少包含 2 个点的数据系列",
      "zh-Hant": "需要兩個大小相同且至少包含 2 個點的數據系列",
      hi: "कम से कम 2 बिंदुओं वाली दो समान आकार की श्रृंखलाएँ आवश्यक हैं",
      ar: "يلزم سلسلتان متساويتا الحجم من نقطتين على الأقل",
      id: "Diperlukan dua deret berukuran sama dengan setidaknya 2 titik",
    },
  },
  {
    pattern: /^All x values are identical; regression is undefined$/,
    text: {
      en: "All x values are identical; regression is undefined",
      ja: "すべてのx値が同一のため、回帰は定義できません",
      es: "Todos los valores de x son idénticos; la regresión no está definida",
      fr: "Toutes les valeurs de x sont identiques ; la régression est indéfinie",
      de: "Alle x-Werte sind identisch; die Regression ist nicht definiert",
      "pt-BR": "Todos os valores de x são idênticos; a regressão é indefinida",
      ko: "모든 x 값이 동일하여 회귀를 정의할 수 없습니다",
      "zh-Hans": "所有 x 值都相同，回归未定义",
      "zh-Hant": "所有 x 值都相同，迴歸未定義",
      hi: "सभी x मान समान हैं; समाश्रयण अपरिभाषित है",
      ar: "جميع قيم x متطابقة؛ الانحدار غير معرّف",
      id: "Semua nilai x identik; regresi tidak terdefinisi",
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

export default function StatisticsCalculator({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [mode, setMode] = useState<Mode>("descriptive");
  const [dataText, setDataText] = useState("");
  const [pairsText, setPairsText] = useState("");
  const [predictX, setPredictX] = useState("");

  const descriptive = useMemo(() => {
    const { values, invalid } = parseNumbers(dataText);
    let stats: DescriptiveStats | null = null;
    let error: string | null = null;
    if (values.length > 0) {
      try {
        stats = descriptiveStats(values);
      } catch (e) {
        error = e instanceof Error ? localizePkgError(e.message, locale) : String(e);
      }
    }
    return { values, invalid, stats, error };
  }, [dataText, locale]);

  const regression = useMemo(() => {
    const { xs, ys, badLines } = parsePairs(pairsText);
    if (xs.length < 2) return { result: null, error: null as string | null, badLines };
    try {
      return { result: linearRegression(xs, ys), error: null, badLines };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? localizePkgError(e.message, locale) : String(e),
        badLines,
      };
    }
  }, [pairsText, locale]);

  const prediction = useMemo(() => {
    if (!regression.result) return null;
    const x = Number(predictX);
    if (predictX.trim() === "" || !Number.isFinite(x)) return null;
    return regression.result.predict(x);
  }, [regression.result, predictX]);

  const statRow = (label: string, value: string) => (
    <tr>
      <th>{label}</th>
      <td>{value}</td>
    </tr>
  );

  return (
    <div>
      <div className="yt-row" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "descriptive"}
          className={`yt-btn${mode === "descriptive" ? " yt-btn-primary" : ""}`}
          onClick={() => setMode("descriptive")}
        >
          {s.modeDescriptive}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "regression"}
          className={`yt-btn${mode === "regression" ? " yt-btn-primary" : ""}`}
          onClick={() => setMode("regression")}
        >
          {s.modeRegression}
        </button>
      </div>

      {mode === "descriptive" && (
        <div style={{ marginTop: "16px" }}>
          <label className="yt-label" htmlFor="st-data">
            {s.dataLabel}
          </label>
          <textarea
            id="st-data"
            className="yt-textarea"
            rows={4}
            value={dataText}
            placeholder={s.dataPlaceholder}
            onChange={(e) => setDataText(e.target.value)}
            style={{ width: "100%", fontFamily: "var(--yt-font-mono)" }}
          />
          {descriptive.invalid.length > 0 && (
            <p className="yt-error" role="alert">
              {s.invalidTokens} {descriptive.invalid.join(", ")}
            </p>
          )}
          {descriptive.values.length === 0 ? (
            <p className="yt-muted">{s.needData}</p>
          ) : descriptive.stats ? (
            <table className="yt-table" style={{ marginTop: "12px" }}>
              <tbody>
                {statRow(s.count, String(descriptive.stats.count))}
                {statRow(s.sum, fmt(descriptive.stats.sum))}
                {statRow(s.mean, fmt(descriptive.stats.mean))}
                {statRow(s.median, fmt(descriptive.stats.median))}
                {statRow(
                  s.mode,
                  descriptive.stats.modes.length > 0
                    ? descriptive.stats.modes.map(fmt).join(", ")
                    : s.noMode,
                )}
                {statRow(s.min, fmt(descriptive.stats.min))}
                {statRow(s.max, fmt(descriptive.stats.max))}
                {statRow(s.range, fmt(descriptive.stats.range))}
                {statRow(s.varPop, fmt(descriptive.stats.variancePopulation))}
                {statRow(
                  s.varSample,
                  descriptive.stats.varianceSample === null
                    ? s.sampleOnly
                    : fmt(descriptive.stats.varianceSample),
                )}
                {statRow(s.stdPop, fmt(descriptive.stats.stdPopulation))}
                {statRow(
                  s.stdSample,
                  descriptive.stats.stdSample === null
                    ? s.sampleOnly
                    : fmt(descriptive.stats.stdSample),
                )}
                {statRow(s.q1, fmt(descriptive.stats.q1))}
                {statRow(s.q3, fmt(descriptive.stats.q3))}
                {statRow(s.iqr, fmt(descriptive.stats.iqr))}
              </tbody>
            </table>
          ) : null}
        </div>
      )}

      {mode === "regression" && (
        <div style={{ marginTop: "16px" }}>
          <label className="yt-label" htmlFor="st-pairs">
            {s.pairsLabel}
          </label>
          <textarea
            id="st-pairs"
            className="yt-textarea"
            rows={6}
            value={pairsText}
            placeholder={s.pairsPlaceholder}
            onChange={(e) => setPairsText(e.target.value)}
            style={{ width: "100%", fontFamily: "var(--yt-font-mono)" }}
          />
          {regression.badLines > 0 && (
            <p className="yt-error" role="alert">
              {s.invalidTokens} {regression.badLines}
            </p>
          )}
          {regression.error ? (
            <p className="yt-error" role="alert">
              {regression.error}
            </p>
          ) : regression.result ? (
            <>
              <table className="yt-table" style={{ marginTop: "12px" }}>
                <tbody>
                  {statRow(
                    s.equation,
                    `y = ${fmt(regression.result.slope)}x ${
                      regression.result.intercept >= 0 ? "+" : "−"
                    } ${fmt(Math.abs(regression.result.intercept))}`,
                  )}
                  {statRow(s.slope, fmt(regression.result.slope))}
                  {statRow(s.intercept, fmt(regression.result.intercept))}
                  {statRow(s.correlation, fmt(regression.result.r))}
                  {statRow(s.rSquared, fmt(regression.result.rSquared))}
                </tbody>
              </table>
              <div className="yt-row" style={{ alignItems: "flex-end", marginTop: "12px" }}>
                <div>
                  <label className="yt-label" htmlFor="st-predict">
                    {s.predictX}
                  </label>
                  <input
                    id="st-predict"
                    className="yt-input"
                    type="number"
                    value={predictX}
                    onChange={(e) => setPredictX(e.target.value)}
                  />
                </div>
                {prediction !== null && (
                  <p style={{ margin: 0 }}>
                    {s.prediction}: <strong>{fmt(prediction)}</strong>
                  </p>
                )}
              </div>
            </>
          ) : (
            <p className="yt-muted">{s.needPairs}</p>
          )}
        </div>
      )}
    </div>
  );
}
