import { useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import {
  ledResistor,
  ohmsLaw,
  rcTimeConstant,
  resistorsParallel,
  resistorsSeries,
  voltageDivider,
} from "@yunedia/core-study";

type Tab = "ohm" | "resistors" | "divider" | "rc" | "led";

const STR = {
  en: {
    tabOhm: "Ohm's law",
    tabResistors: "Resistors",
    tabDivider: "Voltage divider",
    tabRc: "RC time constant",
    tabLed: "LED resistor",
    voltage: "Voltage V (volts)",
    current: "Current I (amps)",
    resistance: "Resistance R (ohms)",
    power: "Power P (watts)",
    ohmHint: "Fill in exactly two values; the other two are calculated.",
    ohmErrorTwo: "Provide exactly two of V, I, R, P.",
    series: "Series total",
    parallel: "Parallel total",
    resistorValues: "Resistor values",
    addResistor: "Add resistor",
    remove: "Remove",
    unit: "Unit",
    vin: "Input voltage Vin (V)",
    r1: "R1 (upper, Ω)",
    r2: "R2 (lower, Ω)",
    vout: "Output voltage Vout",
    capUnit: "Capacitance unit",
    resistanceOhms: "Resistance R (Ω)",
    capacitance: "Capacitance C",
    timeConstant: "Time constant τ",
    time632: "Time to charge to 63.2% (1τ)",
    time99: "Time to charge to ~99% (5τ)",
    supply: "Supply voltage (V)",
    forward: "LED forward voltage (V)",
    ledCurrent: "LED current (mA)",
    neededResistance: "Required resistance",
    nearestE12: "Nearest E12 value (rounded up)",
    resistorPower: "Power dissipated in resistor",
    invalid: "Check the inputs: values must be valid positive numbers.",
  },
  ja: {
    tabOhm: "オームの法則",
    tabResistors: "抵抗の合成",
    tabDivider: "分圧",
    tabRc: "RC時定数",
    tabLed: "LED抵抗",
    voltage: "電圧 V（ボルト）",
    current: "電流 I（アンペア）",
    resistance: "抵抗 R（オーム）",
    power: "電力 P（ワット）",
    ohmHint: "2つの値を入力すると、残りの2つを計算します。",
    ohmErrorTwo: "V・I・R・P のうちちょうど2つを入力してください。",
    series: "直列の合成抵抗",
    parallel: "並列の合成抵抗",
    resistorValues: "抵抗値",
    addResistor: "抵抗を追加",
    remove: "削除",
    unit: "単位",
    vin: "入力電圧 Vin（V）",
    r1: "R1（上側、Ω）",
    r2: "R2（下側、Ω）",
    vout: "出力電圧 Vout",
    capUnit: "静電容量の単位",
    resistanceOhms: "抵抗 R（Ω）",
    capacitance: "静電容量 C",
    timeConstant: "時定数 τ",
    time632: "63.2%まで充電する時間（1τ）",
    time99: "約99%まで充電する時間（5τ）",
    supply: "電源電圧（V）",
    forward: "LEDの順方向電圧（V）",
    ledCurrent: "LED電流（mA）",
    neededResistance: "必要な抵抗値",
    nearestE12: "最も近いE12系列値（切り上げ）",
    resistorPower: "抵抗で消費される電力",
    invalid: "入力を確認してください。正の数値が必要です。",
  },
  es: {
    tabOhm: "Ley de Ohm",
    tabResistors: "Resistencias",
    tabDivider: "Divisor de tensión",
    tabRc: "Constante de tiempo RC",
    tabLed: "Resistencia para LED",
    voltage: "Tensión V (voltios)",
    current: "Corriente I (amperios)",
    resistance: "Resistencia R (ohmios)",
    power: "Potencia P (vatios)",
    ohmHint: "Completa exactamente dos valores; los otros dos se calculan.",
    ohmErrorTwo: "Indica exactamente dos de V, I, R, P.",
    series: "Total en serie",
    parallel: "Total en paralelo",
    resistorValues: "Valores de las resistencias",
    addResistor: "Añadir resistencia",
    remove: "Eliminar",
    unit: "Unidad",
    vin: "Tensión de entrada Vin (V)",
    r1: "R1 (superior, Ω)",
    r2: "R2 (inferior, Ω)",
    vout: "Tensión de salida Vout",
    capUnit: "Unidad de capacitancia",
    resistanceOhms: "Resistencia R (Ω)",
    capacitance: "Capacitancia C",
    timeConstant: "Constante de tiempo τ",
    time632: "Tiempo para cargarse al 63,2% (1τ)",
    time99: "Tiempo para cargarse a ~99% (5τ)",
    supply: "Tensión de alimentación (V)",
    forward: "Tensión directa del LED (V)",
    ledCurrent: "Corriente del LED (mA)",
    neededResistance: "Resistencia necesaria",
    nearestE12: "Valor E12 más cercano (redondeado hacia arriba)",
    resistorPower: "Potencia disipada en la resistencia",
    invalid: "Comprueba los datos: los valores deben ser números positivos válidos.",
  },
  fr: {
    tabOhm: "Loi d'Ohm",
    tabResistors: "Résistances",
    tabDivider: "Diviseur de tension",
    tabRc: "Constante de temps RC",
    tabLed: "Résistance de LED",
    voltage: "Tension V (volts)",
    current: "Courant I (ampères)",
    resistance: "Résistance R (ohms)",
    power: "Puissance P (watts)",
    ohmHint: "Renseignez exactement deux valeurs ; les deux autres sont calculées.",
    ohmErrorTwo: "Indiquez exactement deux valeurs parmi V, I, R, P.",
    series: "Total en série",
    parallel: "Total en parallèle",
    resistorValues: "Valeurs des résistances",
    addResistor: "Ajouter une résistance",
    remove: "Supprimer",
    unit: "Unité",
    vin: "Tension d'entrée Vin (V)",
    r1: "R1 (supérieure, Ω)",
    r2: "R2 (inférieure, Ω)",
    vout: "Tension de sortie Vout",
    capUnit: "Unité de capacité",
    resistanceOhms: "Résistance R (Ω)",
    capacitance: "Capacité C",
    timeConstant: "Constante de temps τ",
    time632: "Temps de charge à 63,2 % (1τ)",
    time99: "Temps de charge à ~99 % (5τ)",
    supply: "Tension d'alimentation (V)",
    forward: "Tension directe de la LED (V)",
    ledCurrent: "Courant de la LED (mA)",
    neededResistance: "Résistance requise",
    nearestE12: "Valeur E12 la plus proche (arrondie au supérieur)",
    resistorPower: "Puissance dissipée dans la résistance",
    invalid: "Vérifiez les saisies : les valeurs doivent être des nombres positifs valides.",
  },
  de: {
    tabOhm: "Ohmsches Gesetz",
    tabResistors: "Widerstände",
    tabDivider: "Spannungsteiler",
    tabRc: "RC-Zeitkonstante",
    tabLed: "LED-Vorwiderstand",
    voltage: "Spannung V (Volt)",
    current: "Strom I (Ampere)",
    resistance: "Widerstand R (Ohm)",
    power: "Leistung P (Watt)",
    ohmHint: "Gib genau zwei Werte ein; die anderen beiden werden berechnet.",
    ohmErrorTwo: "Gib genau zwei von V, I, R, P an.",
    series: "Gesamtwiderstand in Reihe",
    parallel: "Gesamtwiderstand parallel",
    resistorValues: "Widerstandswerte",
    addResistor: "Widerstand hinzufügen",
    remove: "Entfernen",
    unit: "Einheit",
    vin: "Eingangsspannung Vin (V)",
    r1: "R1 (oben, Ω)",
    r2: "R2 (unten, Ω)",
    vout: "Ausgangsspannung Vout",
    capUnit: "Kapazitätseinheit",
    resistanceOhms: "Widerstand R (Ω)",
    capacitance: "Kapazität C",
    timeConstant: "Zeitkonstante τ",
    time632: "Zeit zum Aufladen auf 63,2 % (1τ)",
    time99: "Zeit zum Aufladen auf ~99 % (5τ)",
    supply: "Versorgungsspannung (V)",
    forward: "LED-Durchlassspannung (V)",
    ledCurrent: "LED-Strom (mA)",
    neededResistance: "Erforderlicher Widerstand",
    nearestE12: "Nächster E12-Wert (aufgerundet)",
    resistorPower: "Im Widerstand umgesetzte Leistung",
    invalid: "Überprüfe die Eingaben: Die Werte müssen gültige positive Zahlen sein.",
  },
  "pt-BR": {
    tabOhm: "Lei de Ohm",
    tabResistors: "Resistores",
    tabDivider: "Divisor de tensão",
    tabRc: "Constante de tempo RC",
    tabLed: "Resistor do LED",
    voltage: "Tensão V (volts)",
    current: "Corrente I (ampères)",
    resistance: "Resistência R (ohms)",
    power: "Potência P (watts)",
    ohmHint: "Preencha exatamente dois valores; os outros dois são calculados.",
    ohmErrorTwo: "Informe exatamente dois de V, I, R, P.",
    series: "Total em série",
    parallel: "Total em paralelo",
    resistorValues: "Valores dos resistores",
    addResistor: "Adicionar resistor",
    remove: "Remover",
    unit: "Unidade",
    vin: "Tensão de entrada Vin (V)",
    r1: "R1 (superior, Ω)",
    r2: "R2 (inferior, Ω)",
    vout: "Tensão de saída Vout",
    capUnit: "Unidade de capacitância",
    resistanceOhms: "Resistência R (Ω)",
    capacitance: "Capacitância C",
    timeConstant: "Constante de tempo τ",
    time632: "Tempo para carregar até 63,2% (1τ)",
    time99: "Tempo para carregar até ~99% (5τ)",
    supply: "Tensão de alimentação (V)",
    forward: "Tensão direta do LED (V)",
    ledCurrent: "Corrente do LED (mA)",
    neededResistance: "Resistência necessária",
    nearestE12: "Valor E12 mais próximo (arredondado para cima)",
    resistorPower: "Potência dissipada no resistor",
    invalid: "Verifique os dados: os valores devem ser números positivos válidos.",
  },
  ko: {
    tabOhm: "옴의 법칙",
    tabResistors: "저항",
    tabDivider: "전압 분배",
    tabRc: "RC 시정수",
    tabLed: "LED 저항",
    voltage: "전압 V (볼트)",
    current: "전류 I (암페어)",
    resistance: "저항 R (옴)",
    power: "전력 P (와트)",
    ohmHint: "값을 정확히 두 개 입력하면 나머지 두 개가 계산됩니다.",
    ohmErrorTwo: "V, I, R, P 중 정확히 두 개를 입력하세요.",
    series: "직렬 합성 저항",
    parallel: "병렬 합성 저항",
    resistorValues: "저항값",
    addResistor: "저항 추가",
    remove: "삭제",
    unit: "단위",
    vin: "입력 전압 Vin (V)",
    r1: "R1 (위쪽, Ω)",
    r2: "R2 (아래쪽, Ω)",
    vout: "출력 전압 Vout",
    capUnit: "정전 용량 단위",
    resistanceOhms: "저항 R (Ω)",
    capacitance: "정전 용량 C",
    timeConstant: "시정수 τ",
    time632: "63.2%까지 충전되는 시간 (1τ)",
    time99: "약 99%까지 충전되는 시간 (5τ)",
    supply: "전원 전압 (V)",
    forward: "LED 순방향 전압 (V)",
    ledCurrent: "LED 전류 (mA)",
    neededResistance: "필요한 저항값",
    nearestE12: "가장 가까운 E12 값 (올림)",
    resistorPower: "저항에서 소비되는 전력",
    invalid: "입력을 확인하세요. 유효한 양수여야 합니다.",
  },
  "zh-Hans": {
    tabOhm: "欧姆定律",
    tabResistors: "电阻",
    tabDivider: "分压",
    tabRc: "RC 时间常数",
    tabLed: "LED 电阻",
    voltage: "电压 V（伏特）",
    current: "电流 I（安培）",
    resistance: "电阻 R（欧姆）",
    power: "功率 P（瓦特）",
    ohmHint: "恰好填写两个值；另外两个将被计算出来。",
    ohmErrorTwo: "请在 V、I、R、P 中恰好提供两个。",
    series: "串联总电阻",
    parallel: "并联总电阻",
    resistorValues: "电阻值",
    addResistor: "添加电阻",
    remove: "删除",
    unit: "单位",
    vin: "输入电压 Vin (V)",
    r1: "R1（上侧，Ω）",
    r2: "R2（下侧，Ω）",
    vout: "输出电压 Vout",
    capUnit: "电容单位",
    resistanceOhms: "电阻 R (Ω)",
    capacitance: "电容 C",
    timeConstant: "时间常数 τ",
    time632: "充电至 63.2% 的时间 (1τ)",
    time99: "充电至约 99% 的时间 (5τ)",
    supply: "电源电压 (V)",
    forward: "LED 正向电压 (V)",
    ledCurrent: "LED 电流 (mA)",
    neededResistance: "所需电阻",
    nearestE12: "最接近的 E12 值（向上取）",
    resistorPower: "电阻耗散的功率",
    invalid: "请检查输入：值必须是有效的正数。",
  },
  "zh-Hant": {
    tabOhm: "歐姆定律",
    tabResistors: "電阻",
    tabDivider: "分壓",
    tabRc: "RC 時間常數",
    tabLed: "LED 電阻",
    voltage: "電壓 V（伏特）",
    current: "電流 I（安培）",
    resistance: "電阻 R（歐姆）",
    power: "功率 P（瓦特）",
    ohmHint: "恰好填寫兩個值；另外兩個將被計算出來。",
    ohmErrorTwo: "請在 V、I、R、P 中恰好提供兩個。",
    series: "串聯總電阻",
    parallel: "並聯總電阻",
    resistorValues: "電阻值",
    addResistor: "新增電阻",
    remove: "刪除",
    unit: "單位",
    vin: "輸入電壓 Vin (V)",
    r1: "R1（上側，Ω）",
    r2: "R2（下側，Ω）",
    vout: "輸出電壓 Vout",
    capUnit: "電容單位",
    resistanceOhms: "電阻 R (Ω)",
    capacitance: "電容 C",
    timeConstant: "時間常數 τ",
    time632: "充電至 63.2% 的時間 (1τ)",
    time99: "充電至約 99% 的時間 (5τ)",
    supply: "電源電壓 (V)",
    forward: "LED 順向電壓 (V)",
    ledCurrent: "LED 電流 (mA)",
    neededResistance: "所需電阻",
    nearestE12: "最接近的 E12 值（向上取）",
    resistorPower: "電阻耗散的功率",
    invalid: "請檢查輸入：值必須是有效的正數。",
  },
  hi: {
    tabOhm: "ओम का नियम",
    tabResistors: "प्रतिरोधक",
    tabDivider: "वोल्टेज विभाजक",
    tabRc: "RC समय स्थिरांक",
    tabLed: "LED प्रतिरोधक",
    voltage: "वोल्टेज V (वोल्ट)",
    current: "धारा I (ऐम्पियर)",
    resistance: "प्रतिरोध R (ओम)",
    power: "शक्ति P (वाट)",
    ohmHint: "ठीक दो मान भरें; अन्य दो की गणना की जाएगी।",
    ohmErrorTwo: "V, I, R, P में से ठीक दो मान दें।",
    series: "श्रेणी कुल",
    parallel: "समांतर कुल",
    resistorValues: "प्रतिरोधक मान",
    addResistor: "प्रतिरोधक जोड़ें",
    remove: "हटाएँ",
    unit: "इकाई",
    vin: "इनपुट वोल्टेज Vin (V)",
    r1: "R1 (ऊपरी, Ω)",
    r2: "R2 (निचला, Ω)",
    vout: "आउटपुट वोल्टेज Vout",
    capUnit: "धारिता इकाई",
    resistanceOhms: "प्रतिरोध R (Ω)",
    capacitance: "धारिता C",
    timeConstant: "समय स्थिरांक τ",
    time632: "63.2% तक चार्ज होने का समय (1τ)",
    time99: "~99% तक चार्ज होने का समय (5τ)",
    supply: "आपूर्ति वोल्टेज (V)",
    forward: "LED फॉरवर्ड वोल्टेज (V)",
    ledCurrent: "LED धारा (mA)",
    neededResistance: "आवश्यक प्रतिरोध",
    nearestE12: "निकटतम E12 मान (ऊपर की ओर पूर्णांकित)",
    resistorPower: "प्रतिरोधक में व्यय शक्ति",
    invalid: "इनपुट जाँचें: मान वैध धनात्मक संख्याएँ होने चाहिए।",
  },
  ar: {
    tabOhm: "قانون أوم",
    tabResistors: "المقاومات",
    tabDivider: "مقسم الجهد",
    tabRc: "الثابت الزمني RC",
    tabLed: "مقاومة LED",
    voltage: "الجهد V (فولت)",
    current: "التيار I (أمبير)",
    resistance: "المقاومة R (أوم)",
    power: "القدرة P (واط)",
    ohmHint: "املأ قيمتين بالضبط؛ تُحسب القيمتان الأخريان.",
    ohmErrorTwo: "قدّم قيمتين بالضبط من V وI وR وP.",
    series: "المجموع على التوالي",
    parallel: "المجموع على التوازي",
    resistorValues: "قيم المقاومات",
    addResistor: "إضافة مقاومة",
    remove: "إزالة",
    unit: "الوحدة",
    vin: "جهد الدخل Vin (V)",
    r1: "R1 (العلوية، Ω)",
    r2: "R2 (السفلية، Ω)",
    vout: "جهد الخرج Vout",
    capUnit: "وحدة السعة",
    resistanceOhms: "المقاومة R (Ω)",
    capacitance: "السعة C",
    timeConstant: "الثابت الزمني τ",
    time632: "زمن الشحن إلى 63.2% (1τ)",
    time99: "زمن الشحن إلى ~99% (5τ)",
    supply: "جهد التغذية (V)",
    forward: "الجهد الأمامي لـ LED (V)",
    ledCurrent: "تيار LED (mA)",
    neededResistance: "المقاومة المطلوبة",
    nearestE12: "أقرب قيمة E12 (مقرّبة لأعلى)",
    resistorPower: "القدرة المبددة في المقاومة",
    invalid: "تحقق من المدخلات: يجب أن تكون القيم أعدادًا موجبة صالحة.",
  },
  id: {
    tabOhm: "Hukum Ohm",
    tabResistors: "Resistor",
    tabDivider: "Pembagi tegangan",
    tabRc: "Konstanta waktu RC",
    tabLed: "Resistor LED",
    voltage: "Tegangan V (volt)",
    current: "Arus I (ampere)",
    resistance: "Resistansi R (ohm)",
    power: "Daya P (watt)",
    ohmHint: "Isi tepat dua nilai; dua nilai lainnya akan dihitung.",
    ohmErrorTwo: "Isi tepat dua dari V, I, R, P.",
    series: "Total seri",
    parallel: "Total paralel",
    resistorValues: "Nilai resistor",
    addResistor: "Tambah resistor",
    remove: "Hapus",
    unit: "Satuan",
    vin: "Tegangan input Vin (V)",
    r1: "R1 (atas, Ω)",
    r2: "R2 (bawah, Ω)",
    vout: "Tegangan output Vout",
    capUnit: "Satuan kapasitansi",
    resistanceOhms: "Resistansi R (Ω)",
    capacitance: "Kapasitansi C",
    timeConstant: "Konstanta waktu τ",
    time632: "Waktu untuk mengisi hingga 63,2% (1τ)",
    time99: "Waktu untuk mengisi hingga ~99% (5τ)",
    supply: "Tegangan catu daya (V)",
    forward: "Tegangan maju LED (V)",
    ledCurrent: "Arus LED (mA)",
    neededResistance: "Resistansi yang dibutuhkan",
    nearestE12: "Nilai E12 terdekat (dibulatkan ke atas)",
    resistorPower: "Daya yang terdisipasi pada resistor",
    invalid: "Periksa input: nilai harus berupa angka positif yang valid.",
  },
} as const;

function fmt(value: number): string {
  if (!Number.isFinite(value)) return "—";
  if (value === 0) return "0";
  const abs = Math.abs(value);
  if (abs >= 1e6 || abs < 1e-3) return value.toExponential(3);
  return String(Math.round(value * 10000) / 10000);
}

const E12 = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];

function nearestE12Up(value: number): number {
  if (value <= 0) return 0;
  const decade = Math.floor(Math.log10(value));
  for (let d = decade - 1; d <= decade + 1; d++) {
    for (const base of E12) {
      const candidate = base * 10 ** d;
      if (candidate >= value) return Math.round(candidate * 1000) / 1000;
    }
  }
  return value;
}

/**
 * Localized versions of the English error messages thrown by the shared
 * @yunedia packages, matched by pattern; interpolated values from the
 * original message are preserved via {0}, {1}, ... placeholders.
 * Unknown messages are returned unchanged.
 */
const PKG_ERRORS: { pattern: RegExp; text: Record<Locale, string> }[] = [
  {
    pattern: /^Resistance values must be positive$/,
    text: {
      en: "Resistance values must be positive",
      ja: "抵抗値は正の数でなければなりません",
      es: "Los valores de resistencia deben ser positivos",
      fr: "Les valeurs de résistance doivent être positives",
      de: "Widerstandswerte müssen positiv sein",
      "pt-BR": "Os valores de resistência devem ser positivos",
      ko: "저항값은 양수여야 합니다",
      "zh-Hans": "电阻值必须为正数",
      "zh-Hant": "電阻值必須為正數",
      hi: "प्रतिरोध मान धनात्मक होने चाहिए",
      ar: "يجب أن تكون قيم المقاومة موجبة",
      id: "Nilai resistansi harus positif",
    },
  },
  {
    pattern: /^Current must be positive$/,
    text: {
      en: "Current must be positive",
      ja: "電流は正の数でなければなりません",
      es: "La corriente debe ser positiva",
      fr: "Le courant doit être positif",
      de: "Der Strom muss positiv sein",
      "pt-BR": "A corrente deve ser positiva",
      ko: "전류는 양수여야 합니다",
      "zh-Hans": "电流必须为正数",
      "zh-Hant": "電流必須為正數",
      hi: "धारा धनात्मक होनी चाहिए",
      ar: "يجب أن يكون التيار موجبًا",
      id: "Arus harus positif",
    },
  },
  {
    pattern: /^Supply voltage must exceed the LED forward voltage$/,
    text: {
      en: "Supply voltage must exceed the LED forward voltage",
      ja: "電源電圧はLEDの順方向電圧より高くなければなりません",
      es: "La tensión de alimentación debe superar la tensión directa del LED",
      fr: "La tension d'alimentation doit dépasser la tension directe de la LED",
      de: "Die Versorgungsspannung muss die Durchlassspannung der LED überschreiten",
      "pt-BR": "A tensão de alimentação deve exceder a tensão direta do LED",
      ko: "공급 전압이 LED 순방향 전압보다 높아야 합니다",
      "zh-Hans": "电源电压必须超过 LED 的正向电压",
      "zh-Hant": "電源電壓必須超過 LED 的正向電壓",
      hi: "आपूर्ति वोल्टेज LED के फॉरवर्ड वोल्टेज से अधिक होना चाहिए",
      ar: "يجب أن يتجاوز جهد الإمداد الجهد الأمامي للصمام الثنائي الباعث للضوء (LED)",
      id: "Tegangan suplai harus melebihi tegangan maju LED",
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

export default function CircuitCalculator({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const localizeError = (e: unknown): string => {
    if (!(e instanceof Error)) return s.invalid;
    if (e.message === "Provide exactly two of V, I, R, P") return s.ohmErrorTwo;
    return localizePkgError(e.message, locale);
  };
  const [tab, setTab] = useState<Tab>("ohm");

  // Ohm's law state (strings; empty = not provided)
  const [v, setV] = useState("");
  const [i, setI] = useState("");
  const [r, setR] = useState("");
  const [p, setP] = useState("");

  const ohmResult = useMemo(() => {
    const parse = (text: string) => {
      if (text.trim() === "") return undefined;
      const n = Number(text);
      return Number.isFinite(n) ? n : undefined;
    };
    const input = { v: parse(v), i: parse(i), r: parse(r), p: parse(p) };
    const given = Object.values(input).filter((x) => x !== undefined).length;
    if (given === 0) return null;
    try {
      return { value: ohmsLaw(input), error: null as string | null };
    } catch (e) {
      return {
        value: null,
        error: localizeError(e),
      };
    }
  }, [v, i, r, p, s.invalid, s.ohmErrorTwo, locale]);

  // Resistors state
  const [resistorText, setResistorText] = useState<string[]>(["100", "220", "470"]);
  const [resistorUnit, setResistorUnit] = useState(1); // multiplier to ohms
  const resistorValues = resistorText
    .map((t) => Number(t) * resistorUnit)
    .filter((n) => Number.isFinite(n) && n > 0);
  const seriesTotal =
    resistorValues.length > 0 ? resistorsSeries(resistorValues) : null;
  const parallelTotal =
    resistorValues.length > 0 ? resistorsParallel(resistorValues) : null;

  // Divider state
  const [vin, setVin] = useState("5");
  const [dr1, setDr1] = useState("1000");
  const [dr2, setDr2] = useState("1000");
  const vout = useMemo(() => {
    const a = Number(vin);
    const b = Number(dr1);
    const c = Number(dr2);
    if ([a, b, c].some((n) => !Number.isFinite(n)) || b + c === 0) return null;
    return voltageDivider(a, b, c);
  }, [vin, dr1, dr2]);

  // RC state
  const [rcR, setRcR] = useState("10000");
  const [rcC, setRcC] = useState("100");
  const [rcCUnit, setRcCUnit] = useState(1e-6); // µF default
  const tau = useMemo(() => {
    const resistance = Number(rcR);
    const capacitance = Number(rcC) * rcCUnit;
    if (
      !Number.isFinite(resistance) ||
      !Number.isFinite(capacitance) ||
      resistance <= 0 ||
      capacitance <= 0
    )
      return null;
    return rcTimeConstant(resistance, capacitance);
  }, [rcR, rcC, rcCUnit]);

  // LED state
  const [ledSupply, setLedSupply] = useState("5");
  const [ledForward, setLedForward] = useState("2");
  const [ledMa, setLedMa] = useState("20");
  const ledResult = useMemo(() => {
    const supply = Number(ledSupply);
    const forward = Number(ledForward);
    const amps = Number(ledMa) / 1000;
    try {
      const resistance = ledResistor(supply, forward, amps);
      return {
        resistance,
        e12: nearestE12Up(resistance),
        power: (supply - forward) * amps,
        error: null as string | null,
      };
    } catch (e) {
      return {
        resistance: null,
        e12: null,
        power: null,
        error: localizeError(e),
      };
    }
  }, [ledSupply, ledForward, ledMa, s.invalid, s.ohmErrorTwo, locale]);

  const numField = (
    id: string,
    label: string,
    value: string,
    setter: (v: string) => void,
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
        onChange={(e) => setter(e.target.value)}
        style={{ width: "100%" }}
      />
    </div>
  );

  const tabs: { id: Tab; label: string }[] = [
    { id: "ohm", label: s.tabOhm },
    { id: "resistors", label: s.tabResistors },
    { id: "divider", label: s.tabDivider },
    { id: "rc", label: s.tabRc },
    { id: "led", label: s.tabLed },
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

      {tab === "ohm" && (
        <div style={{ marginTop: "16px" }}>
          <p className="yt-muted">{s.ohmHint}</p>
          <div className="yt-grid" style={{ gap: "10px" }}>
            {numField("cc-v", s.voltage, v, setV)}
            {numField("cc-i", s.current, i, setI)}
            {numField("cc-r", s.resistance, r, setR)}
            {numField("cc-p", s.power, p, setP)}
          </div>
          {ohmResult?.error && (
            <p className="yt-error" role="alert">
              {ohmResult.error}
            </p>
          )}
          {ohmResult?.value && (
            <table className="yt-table" style={{ marginTop: "12px" }}>
              <tbody>
                <tr>
                  <th>V</th>
                  <td>{fmt(ohmResult.value.v)} V</td>
                </tr>
                <tr>
                  <th>I</th>
                  <td>{fmt(ohmResult.value.i)} A</td>
                </tr>
                <tr>
                  <th>R</th>
                  <td>{fmt(ohmResult.value.r)} Ω</td>
                </tr>
                <tr>
                  <th>P</th>
                  <td>{fmt(ohmResult.value.p)} W</td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === "resistors" && (
        <div style={{ marginTop: "16px" }}>
          <div className="yt-row" style={{ alignItems: "flex-end" }}>
            <div>
              <label className="yt-label" htmlFor="cc-unit">
                {s.unit}
              </label>
              <select
                id="cc-unit"
                className="yt-select"
                value={resistorUnit}
                onChange={(e) => setResistorUnit(Number(e.target.value))}
              >
                <option value={1}>Ω</option>
                <option value={1000}>kΩ</option>
                <option value={1000000}>MΩ</option>
              </select>
            </div>
            <button
              type="button"
              className="yt-btn"
              onClick={() => setResistorText((prev) => [...prev, ""])}
            >
              {s.addResistor}
            </button>
          </div>
          <div style={{ display: "grid", gap: "8px", marginTop: "10px", maxWidth: "420px" }}>
            {resistorText.map((text, idx) => (
              <div key={idx} className="yt-row">
                <label className="yt-label" htmlFor={`cc-res-${idx}`} style={{ margin: 0 }}>
                  R{idx + 1}
                </label>
                <input
                  id={`cc-res-${idx}`}
                  className="yt-input"
                  type="number"
                  min="0"
                  value={text}
                  onChange={(e) =>
                    setResistorText((prev) =>
                      prev.map((t, i2) => (i2 === idx ? e.target.value : t)),
                    )
                  }
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="yt-btn yt-btn-danger"
                  onClick={() =>
                    setResistorText((prev) => prev.filter((_, i2) => i2 !== idx))
                  }
                >
                  {s.remove}
                </button>
              </div>
            ))}
          </div>
          {resistorValues.length > 0 ? (
            <table className="yt-table" style={{ marginTop: "12px" }}>
              <tbody>
                <tr>
                  <th>{s.series}</th>
                  <td>{fmt(seriesTotal ?? NaN)} Ω</td>
                </tr>
                <tr>
                  <th>{s.parallel}</th>
                  <td>{fmt(parallelTotal ?? NaN)} Ω</td>
                </tr>
              </tbody>
            </table>
          ) : (
            <p className="yt-error" role="alert">
              {s.invalid}
            </p>
          )}
        </div>
      )}

      {tab === "divider" && (
        <div style={{ marginTop: "16px" }}>
          <div className="yt-grid" style={{ gap: "10px" }}>
            {numField("cc-vin", s.vin, vin, setVin)}
            {numField("cc-dr1", s.r1, dr1, setDr1)}
            {numField("cc-dr2", s.r2, dr2, setDr2)}
          </div>
          {vout !== null ? (
            <p style={{ marginTop: "12px", fontSize: "1.15rem" }}>
              {s.vout}: <strong>{fmt(vout)} V</strong>
            </p>
          ) : (
            <p className="yt-error" role="alert">
              {s.invalid}
            </p>
          )}
        </div>
      )}

      {tab === "rc" && (
        <div style={{ marginTop: "16px" }}>
          <div className="yt-grid" style={{ gap: "10px" }}>
            {numField("cc-rcr", s.resistanceOhms, rcR, setRcR)}
            <div>
              <label className="yt-label" htmlFor="cc-rcc">
                {s.capacitance}
              </label>
              <input
                id="cc-rcc"
                className="yt-input"
                type="number"
                min="0"
                value={rcC}
                onChange={(e) => setRcC(e.target.value)}
                style={{ width: "100%" }}
              />
            </div>
            <div>
              <label className="yt-label" htmlFor="cc-rcc-unit">
                {s.capUnit}
              </label>
              <select
                id="cc-rcc-unit"
                className="yt-select"
                value={rcCUnit}
                onChange={(e) => setRcCUnit(Number(e.target.value))}
              >
                <option value={1}>F</option>
                <option value={1e-3}>mF</option>
                <option value={1e-6}>µF</option>
                <option value={1e-9}>nF</option>
                <option value={1e-12}>pF</option>
              </select>
            </div>
          </div>
          {tau !== null ? (
            <table className="yt-table" style={{ marginTop: "12px" }}>
              <tbody>
                <tr>
                  <th>{s.timeConstant}</th>
                  <td>{fmt(tau)} s</td>
                </tr>
                <tr>
                  <th>{s.time632}</th>
                  <td>{fmt(tau)} s</td>
                </tr>
                <tr>
                  <th>{s.time99}</th>
                  <td>{fmt(tau * 5)} s</td>
                </tr>
              </tbody>
            </table>
          ) : (
            <p className="yt-error" role="alert">
              {s.invalid}
            </p>
          )}
        </div>
      )}

      {tab === "led" && (
        <div style={{ marginTop: "16px" }}>
          <div className="yt-grid" style={{ gap: "10px" }}>
            {numField("cc-led-supply", s.supply, ledSupply, setLedSupply)}
            {numField("cc-led-forward", s.forward, ledForward, setLedForward)}
            {numField("cc-led-ma", s.ledCurrent, ledMa, setLedMa)}
          </div>
          {ledResult.error ? (
            <p className="yt-error" role="alert">
              {ledResult.error}
            </p>
          ) : (
            <table className="yt-table" style={{ marginTop: "12px" }}>
              <tbody>
                <tr>
                  <th>{s.neededResistance}</th>
                  <td>{fmt(ledResult.resistance ?? NaN)} Ω</td>
                </tr>
                <tr>
                  <th>{s.nearestE12}</th>
                  <td>{fmt(ledResult.e12 ?? NaN)} Ω</td>
                </tr>
                <tr>
                  <th>{s.resistorPower}</th>
                  <td>{fmt(ledResult.power ?? NaN)} W</td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
