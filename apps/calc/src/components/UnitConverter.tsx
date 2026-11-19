import { useEffect, useRef } from "react";
import { usePersistentState } from "@yunedia/state/react";
import { convertUnit, formatNumber, unitCategories } from "@yunedia/core-math";
import { createTranslator, type Locale } from "@yunedia/i18n";
import { Button, Input, Select, ShareLinkButton } from "@yunedia/ui/react";
import { readShareState } from "@yunedia/ui/share-state";
import { useToolTracker } from "@yunedia/ui/analytics/react";
import CopyButton from "./CopyButton";

const dict = {
  en: {
    category: "Category",
    from: "From",
    to: "To",
    value: "Value",
    swap: "Swap units",
    temperatureNote:
      "Temperature is converted with formulas, not a fixed factor: °F = °C × 9/5 + 32 and K = °C + 273.15.",
    factorPrefix: "Conversion factor",
  },
  ja: {
    category: "カテゴリー",
    from: "変換元",
    to: "変換先",
    value: "値",
    swap: "単位を入れ替え",
    temperatureNote:
      "温度は固定の係数ではなく公式で変換します：°F = °C × 9/5 + 32、K = °C + 273.15。",
    factorPrefix: "換算係数",
  },
  es: {
    category: "Categoría",
    from: "Desde",
    to: "Hasta",
    value: "Valor",
    swap: "Intercambiar unidades",
    temperatureNote:
      "La temperatura se convierte con fórmulas, no con un factor fijo: °F = °C × 9/5 + 32 y K = °C + 273.15.",
    factorPrefix: "Factor de conversión",
  },
  fr: {
    category: "Catégorie",
    from: "De",
    to: "Vers",
    value: "Valeur",
    swap: "Échanger les unités",
    temperatureNote:
      "La température est convertie avec des formules, et non un facteur fixe : °F = °C × 9/5 + 32 et K = °C + 273.15.",
    factorPrefix: "Facteur de conversion",
  },
  de: {
    category: "Kategorie",
    from: "Von",
    to: "Bis",
    value: "Wert",
    swap: "Einheiten tauschen",
    temperatureNote:
      "Die Temperatur wird mit Formeln umgerechnet, nicht mit einem festen Faktor: °F = °C × 9/5 + 32 und K = °C + 273.15.",
    factorPrefix: "Umrechnungsfaktor",
  },
  "pt-BR": {
    category: "Categoria",
    from: "De",
    to: "Para",
    value: "Valor",
    swap: "Trocar unidades",
    temperatureNote:
      "A temperatura é convertida com fórmulas, não com um fator fixo: °F = °C × 9/5 + 32 e K = °C + 273.15.",
    factorPrefix: "Fator de conversão",
  },
  ko: {
    category: "카테고리",
    from: "변환 전",
    to: "변환 후",
    value: "값",
    swap: "단위 바꾸기",
    temperatureNote:
      "온도는 고정된 계수가 아니라 공식으로 변환합니다: °F = °C × 9/5 + 32, K = °C + 273.15.",
    factorPrefix: "환산 계수",
  },
  "zh-Hans": {
    category: "类别",
    from: "从",
    to: "到",
    value: "值",
    swap: "交换单位",
    temperatureNote: "温度使用公式换算，而不是固定系数：°F = °C × 9/5 + 32，K = °C + 273.15。",
    factorPrefix: "换算系数",
  },
  "zh-Hant": {
    category: "類別",
    from: "從",
    to: "到",
    value: "值",
    swap: "交換單位",
    temperatureNote: "溫度使用公式換算，而不是固定係數：°F = °C × 9/5 + 32，K = °C + 273.15。",
    factorPrefix: "換算係數",
  },
  hi: {
    category: "श्रेणी",
    from: "से",
    to: "तक",
    value: "मान",
    swap: "इकाइयाँ बदलें",
    temperatureNote:
      "तापमान एक निश्चित गुणक से नहीं, बल्कि सूत्रों से बदला जाता है: °F = °C × 9/5 + 32 और K = °C + 273.15।",
    factorPrefix: "रूपांतरण गुणक",
  },
  ar: {
    category: "الفئة",
    from: "من",
    to: "إلى",
    value: "القيمة",
    swap: "تبديل الوحدات",
    temperatureNote:
      "تُحوّل درجة الحرارة بصيغ رياضية لا بعامل ثابت: °F = °C × 9/5 + 32 وK = °C + 273.15.",
    factorPrefix: "عامل التحويل",
  },
  id: {
    category: "Kategori",
    from: "Dari",
    to: "Ke",
    value: "Nilai",
    swap: "Tukar satuan",
    temperatureNote:
      "Suhu dikonversi dengan rumus, bukan faktor tetap: °F = °C × 9/5 + 32 dan K = °C + 273.15.",
    factorPrefix: "Faktor konversi",
  },
} as const;

type NameMap = { en: string } & Partial<Record<Locale, string>>;

const categoryNames: Record<string, NameMap> = {
  length: {
    en: "Length",
    ja: "長さ",
    es: "Longitud",
    fr: "Longueur",
    de: "Länge",
    "pt-BR": "Comprimento",
    ko: "길이",
    "zh-Hans": "长度",
    "zh-Hant": "長度",
    hi: "लंबाई",
    ar: "الطول",
    id: "Panjang",
  },
  weight: {
    en: "Weight",
    ja: "重さ",
    es: "Peso",
    fr: "Poids",
    de: "Gewicht",
    "pt-BR": "Peso",
    ko: "무게",
    "zh-Hans": "重量",
    "zh-Hant": "重量",
    hi: "वज़न",
    ar: "الوزن",
    id: "Berat",
  },
  temperature: {
    en: "Temperature",
    ja: "温度",
    es: "Temperatura",
    fr: "Température",
    de: "Temperatur",
    "pt-BR": "Temperatura",
    ko: "온도",
    "zh-Hans": "温度",
    "zh-Hant": "溫度",
    hi: "तापमान",
    ar: "درجة الحرارة",
    id: "Suhu",
  },
  area: {
    en: "Area",
    ja: "面積",
    es: "Área",
    fr: "Superficie",
    de: "Fläche",
    "pt-BR": "Área",
    ko: "넓이",
    "zh-Hans": "面积",
    "zh-Hant": "面積",
    hi: "क्षेत्रफल",
    ar: "المساحة",
    id: "Luas",
  },
  volume: {
    en: "Volume",
    ja: "体積・容量",
    es: "Volumen",
    fr: "Volume",
    de: "Volumen",
    "pt-BR": "Volume",
    ko: "부피·용량",
    "zh-Hans": "体积·容量",
    "zh-Hant": "體積·容量",
    hi: "आयतन",
    ar: "الحجم",
    id: "Volume",
  },
  speed: {
    en: "Speed",
    ja: "速さ",
    es: "Velocidad",
    fr: "Vitesse",
    de: "Geschwindigkeit",
    "pt-BR": "Velocidade",
    ko: "속도",
    "zh-Hans": "速度",
    "zh-Hant": "速度",
    hi: "गति",
    ar: "السرعة",
    id: "Kecepatan",
  },
  time: {
    en: "Time",
    ja: "時間",
    es: "Tiempo",
    fr: "Temps",
    de: "Zeit",
    "pt-BR": "Tempo",
    ko: "시간",
    "zh-Hans": "时间",
    "zh-Hant": "時間",
    hi: "समय",
    ar: "الوقت",
    id: "Waktu",
  },
  data: {
    en: "Data",
    ja: "データ量",
    es: "Datos",
    fr: "Données",
    de: "Daten",
    "pt-BR": "Dados",
    ko: "데이터양",
    "zh-Hans": "数据量",
    "zh-Hant": "資料量",
    hi: "डेटा",
    ar: "البيانات",
    id: "Data",
  },
};

const unitNames: Record<string, NameMap> = {
  millimeter: {
    en: "Millimeter",
    ja: "ミリメートル",
    es: "Milímetro",
    fr: "Millimètre",
    de: "Millimeter",
    "pt-BR": "Milímetro",
    ko: "밀리미터",
    "zh-Hans": "毫米",
    "zh-Hant": "毫米",
    hi: "मिलीमीटर",
    ar: "مليمتر",
    id: "Milimeter",
  },
  centimeter: {
    en: "Centimeter",
    ja: "センチメートル",
    es: "Centímetro",
    fr: "Centimètre",
    de: "Zentimeter",
    "pt-BR": "Centímetro",
    ko: "센티미터",
    "zh-Hans": "厘米",
    "zh-Hant": "厘米",
    hi: "सेंटीमीटर",
    ar: "سنتيمتر",
    id: "Sentimeter",
  },
  meter: {
    en: "Meter",
    ja: "メートル",
    es: "Metro",
    fr: "Mètre",
    de: "Meter",
    "pt-BR": "Metro",
    ko: "미터",
    "zh-Hans": "米",
    "zh-Hant": "米",
    hi: "मीटर",
    ar: "متر",
    id: "Meter",
  },
  kilometer: {
    en: "Kilometer",
    ja: "キロメートル",
    es: "Kilómetro",
    fr: "Kilomètre",
    de: "Kilometer",
    "pt-BR": "Quilômetro",
    ko: "킬로미터",
    "zh-Hans": "千米",
    "zh-Hant": "千米",
    hi: "किलोमीटर",
    ar: "كيلومتر",
    id: "Kilometer",
  },
  inch: {
    en: "Inch",
    ja: "インチ",
    es: "Pulgada",
    fr: "Pouce",
    de: "Zoll",
    "pt-BR": "Polegada",
    ko: "인치",
    "zh-Hans": "英寸",
    "zh-Hant": "英寸",
    hi: "इंच",
    ar: "بوصة",
    id: "Inci",
  },
  foot: {
    en: "Foot",
    ja: "フィート",
    es: "Pie",
    fr: "Pied",
    de: "Fuß",
    "pt-BR": "Pé",
    ko: "피트",
    "zh-Hans": "英尺",
    "zh-Hant": "英尺",
    hi: "फ़ुट",
    ar: "قدم",
    id: "Kaki",
  },
  yard: {
    en: "Yard",
    ja: "ヤード",
    es: "Yarda",
    fr: "Yard",
    de: "Yard",
    "pt-BR": "Jarda",
    ko: "야드",
    "zh-Hans": "码",
    "zh-Hant": "碼",
    hi: "गज़",
    ar: "ياردة",
    id: "Yard",
  },
  mile: {
    en: "Mile",
    ja: "マイル",
    es: "Milla",
    fr: "Mile",
    de: "Meile",
    "pt-BR": "Milha",
    ko: "마일",
    "zh-Hans": "英里",
    "zh-Hant": "英里",
    hi: "मील",
    ar: "ميل",
    id: "Mil",
  },
  "nautical-mile": {
    en: "Nautical mile",
    ja: "海里",
    es: "Milla náutica",
    fr: "Mille marin",
    de: "Seemeile",
    "pt-BR": "Milha náutica",
    ko: "해리",
    "zh-Hans": "海里",
    "zh-Hant": "海里",
    hi: "समुद्री मील",
    ar: "ميل بحري",
    id: "Mil laut",
  },
  milligram: {
    en: "Milligram",
    ja: "ミリグラム",
    es: "Miligramo",
    fr: "Milligramme",
    de: "Milligramm",
    "pt-BR": "Miligrama",
    ko: "밀리그램",
    "zh-Hans": "毫克",
    "zh-Hant": "毫克",
    hi: "मिलीग्राम",
    ar: "مليغرام",
    id: "Miligram",
  },
  gram: {
    en: "Gram",
    ja: "グラム",
    es: "Gramo",
    fr: "Gramme",
    de: "Gramm",
    "pt-BR": "Grama",
    ko: "그램",
    "zh-Hans": "克",
    "zh-Hant": "克",
    hi: "ग्राम",
    ar: "غرام",
    id: "Gram",
  },
  kilogram: {
    en: "Kilogram",
    ja: "キログラム",
    es: "Kilogramo",
    fr: "Kilogramme",
    de: "Kilogramm",
    "pt-BR": "Quilograma",
    ko: "킬로그램",
    "zh-Hans": "千克",
    "zh-Hant": "千克",
    hi: "किलोग्राम",
    ar: "كيلوغرام",
    id: "Kilogram",
  },
  tonne: {
    en: "Tonne",
    ja: "トン",
    es: "Tonelada",
    fr: "Tonne",
    de: "Tonne",
    "pt-BR": "Tonelada",
    ko: "톤",
    "zh-Hans": "吨",
    "zh-Hant": "噸",
    hi: "टन",
    ar: "طن",
    id: "Ton",
  },
  ounce: {
    en: "Ounce",
    ja: "オンス",
    es: "Onza",
    fr: "Once",
    de: "Unze",
    "pt-BR": "Onça",
    ko: "온스",
    "zh-Hans": "盎司",
    "zh-Hant": "盎司",
    hi: "औंस",
    ar: "أونصة",
    id: "Ons",
  },
  pound: {
    en: "Pound",
    ja: "ポンド",
    es: "Libra",
    fr: "Livre",
    de: "Pfund",
    "pt-BR": "Libra",
    ko: "파운드",
    "zh-Hans": "磅",
    "zh-Hant": "磅",
    hi: "पाउंड",
    ar: "رطل",
    id: "Pon",
  },
  celsius: {
    en: "Celsius (°C)",
    ja: "摂氏（°C）",
    es: "Celsius (°C)",
    fr: "Celsius (°C)",
    de: "Celsius (°C)",
    "pt-BR": "Celsius (°C)",
    ko: "섭씨 (°C)",
    "zh-Hans": "摄氏度 (°C)",
    "zh-Hant": "攝氏度 (°C)",
    hi: "सेल्सियस (°C)",
    ar: "مئوي (°C)",
    id: "Celsius (°C)",
  },
  fahrenheit: {
    en: "Fahrenheit (°F)",
    ja: "華氏（°F）",
    es: "Fahrenheit (°F)",
    fr: "Fahrenheit (°F)",
    de: "Fahrenheit (°F)",
    "pt-BR": "Fahrenheit (°F)",
    ko: "화씨 (°F)",
    "zh-Hans": "华氏度 (°F)",
    "zh-Hant": "華氏度 (°F)",
    hi: "फ़ारेनहाइट (°F)",
    ar: "فهرنهايت (°F)",
    id: "Fahrenheit (°F)",
  },
  kelvin: {
    en: "Kelvin (K)",
    ja: "ケルビン（K）",
    es: "Kelvin (K)",
    fr: "Kelvin (K)",
    de: "Kelvin (K)",
    "pt-BR": "Kelvin (K)",
    ko: "켈빈 (K)",
    "zh-Hans": "开尔文 (K)",
    "zh-Hant": "克耳文 (K)",
    hi: "केल्विन (K)",
    ar: "كلفن (K)",
    id: "Kelvin (K)",
  },
  "square-meter": {
    en: "Square meter",
    ja: "平方メートル",
    es: "Metro cuadrado",
    fr: "Mètre carré",
    de: "Quadratmeter",
    "pt-BR": "Metro quadrado",
    ko: "제곱미터",
    "zh-Hans": "平方米",
    "zh-Hant": "平方米",
    hi: "वर्ग मीटर",
    ar: "متر مربع",
    id: "Meter persegi",
  },
  "square-kilometer": {
    en: "Square kilometer",
    ja: "平方キロメートル",
    es: "Kilómetro cuadrado",
    fr: "Kilomètre carré",
    de: "Quadratkilometer",
    "pt-BR": "Quilômetro quadrado",
    ko: "제곱킬로미터",
    "zh-Hans": "平方千米",
    "zh-Hant": "平方千米",
    hi: "वर्ग किलोमीटर",
    ar: "كيلومتر مربع",
    id: "Kilometer persegi",
  },
  hectare: {
    en: "Hectare",
    ja: "ヘクタール",
    es: "Hectárea",
    fr: "Hectare",
    de: "Hektar",
    "pt-BR": "Hectare",
    ko: "헥타르",
    "zh-Hans": "公顷",
    "zh-Hant": "公頃",
    hi: "हेक्टेयर",
    ar: "هكتار",
    id: "Hektare",
  },
  acre: {
    en: "Acre",
    ja: "エーカー",
    es: "Acre",
    fr: "Acre",
    de: "Acre",
    "pt-BR": "Acre",
    ko: "에이커",
    "zh-Hans": "英亩",
    "zh-Hant": "英畝",
    hi: "एकड़",
    ar: "أكر",
    id: "Acre",
  },
  tsubo: {
    en: "tsubo (坪)",
    ja: "坪",
    es: "Tsubo (坪)",
    fr: "Tsubo (坪)",
    de: "Tsubo (坪)",
    "pt-BR": "Tsubo (坪)",
    ko: "쓰보 (坪)",
    "zh-Hans": "坪",
    "zh-Hant": "坪",
    hi: "त्सुबो (坪)",
    ar: "تسوبو (坪)",
    id: "Tsubo (坪)",
  },
  tatami: {
    en: "tatami (畳)",
    ja: "畳",
    es: "Tatami (畳)",
    fr: "Tatami (畳)",
    de: "Tatami (畳)",
    "pt-BR": "Tatami (畳)",
    ko: "다다미 (畳)",
    "zh-Hans": "榻榻米 (畳)",
    "zh-Hant": "榻榻米 (畳)",
    hi: "तातामी (畳)",
    ar: "تاتامي (畳)",
    id: "Tatami (畳)",
  },
  milliliter: {
    en: "Milliliter",
    ja: "ミリリットル",
    es: "Mililitro",
    fr: "Millilitre",
    de: "Milliliter",
    "pt-BR": "Mililitro",
    ko: "밀리리터",
    "zh-Hans": "毫升",
    "zh-Hant": "毫升",
    hi: "मिलीलीटर",
    ar: "مليلتر",
    id: "Mililiter",
  },
  liter: {
    en: "Liter",
    ja: "リットル",
    es: "Litro",
    fr: "Litre",
    de: "Liter",
    "pt-BR": "Litro",
    ko: "리터",
    "zh-Hans": "升",
    "zh-Hant": "升",
    hi: "लीटर",
    ar: "لتر",
    id: "Liter",
  },
  "cubic-meter": {
    en: "Cubic meter",
    ja: "立方メートル",
    es: "Metro cúbico",
    fr: "Mètre cube",
    de: "Kubikmeter",
    "pt-BR": "Metro cúbico",
    ko: "세제곱미터",
    "zh-Hans": "立方米",
    "zh-Hant": "立方米",
    hi: "घन मीटर",
    ar: "متر مكعب",
    id: "Meter kubik",
  },
  "us-gallon": {
    en: "US gallon",
    ja: "米ガロン",
    es: "Galón estadounidense",
    fr: "Gallon américain",
    de: "US-Gallone",
    "pt-BR": "Galão americano",
    ko: "미국 갤런",
    "zh-Hans": "美制加仑",
    "zh-Hant": "美制加侖",
    hi: "अमेरिकी गैलन",
    ar: "غالون أمريكي",
    id: "Galon AS",
  },
  "us-cup": {
    en: "US cup",
    ja: "米カップ",
    es: "Taza estadounidense",
    fr: "Tasse américaine",
    de: "US-Tasse",
    "pt-BR": "Xícara americana",
    ko: "미국 컵",
    "zh-Hans": "美制杯",
    "zh-Hant": "美制杯",
    hi: "अमेरिकी कप",
    ar: "كوب أمريكي",
    id: "Cangkir AS",
  },
  "meter-per-second": {
    en: "Meters per second",
    ja: "メートル毎秒",
    es: "Metros por segundo",
    fr: "Mètres par seconde",
    de: "Meter pro Sekunde",
    "pt-BR": "Metros por segundo",
    ko: "미터 매초",
    "zh-Hans": "米每秒",
    "zh-Hant": "米每秒",
    hi: "मीटर प्रति सेकंड",
    ar: "متر في الثانية",
    id: "Meter per detik",
  },
  "kilometer-per-hour": {
    en: "Kilometers per hour",
    ja: "キロメートル毎時",
    es: "Kilómetros por hora",
    fr: "Kilomètres par heure",
    de: "Kilometer pro Stunde",
    "pt-BR": "Quilômetros por hora",
    ko: "킬로미터 매시",
    "zh-Hans": "千米每小时",
    "zh-Hant": "千米每小時",
    hi: "किलोमीटर प्रति घंटा",
    ar: "كيلومتر في الساعة",
    id: "Kilometer per jam",
  },
  "mile-per-hour": {
    en: "Miles per hour",
    ja: "マイル毎時",
    es: "Millas por hora",
    fr: "Miles par heure",
    de: "Meilen pro Stunde",
    "pt-BR": "Milhas por hora",
    ko: "마일 매시",
    "zh-Hans": "英里每小时",
    "zh-Hant": "英里每小時",
    hi: "मील प्रति घंटा",
    ar: "ميل في الساعة",
    id: "Mil per jam",
  },
  knot: {
    en: "Knot",
    ja: "ノット",
    es: "Nudo",
    fr: "Nœud",
    de: "Knoten",
    "pt-BR": "Nó",
    ko: "노트",
    "zh-Hans": "节",
    "zh-Hant": "節",
    hi: "नॉट",
    ar: "عقدة",
    id: "Knot",
  },
  millisecond: {
    en: "Millisecond",
    ja: "ミリ秒",
    es: "Milisegundo",
    fr: "Milliseconde",
    de: "Millisekunde",
    "pt-BR": "Milissegundo",
    ko: "밀리초",
    "zh-Hans": "毫秒",
    "zh-Hant": "毫秒",
    hi: "मिलीसेकंड",
    ar: "ميلي ثانية",
    id: "Milidetik",
  },
  second: {
    en: "Second",
    ja: "秒",
    es: "Segundo",
    fr: "Seconde",
    de: "Sekunde",
    "pt-BR": "Segundo",
    ko: "초",
    "zh-Hans": "秒",
    "zh-Hant": "秒",
    hi: "सेकंड",
    ar: "ثانية",
    id: "Detik",
  },
  minute: {
    en: "Minute",
    ja: "分",
    es: "Minuto",
    fr: "Minute",
    de: "Minute",
    "pt-BR": "Minuto",
    ko: "분",
    "zh-Hans": "分钟",
    "zh-Hant": "分鐘",
    hi: "मिनट",
    ar: "دقيقة",
    id: "Menit",
  },
  hour: {
    en: "Hour",
    ja: "時間",
    es: "Hora",
    fr: "Heure",
    de: "Stunde",
    "pt-BR": "Hora",
    ko: "시간",
    "zh-Hans": "小时",
    "zh-Hant": "小時",
    hi: "घंटा",
    ar: "ساعة",
    id: "Jam",
  },
  day: {
    en: "Day",
    ja: "日",
    es: "Día",
    fr: "Jour",
    de: "Tag",
    "pt-BR": "Dia",
    ko: "일",
    "zh-Hans": "天",
    "zh-Hant": "天",
    hi: "दिन",
    ar: "يوم",
    id: "Hari",
  },
  week: {
    en: "Week",
    ja: "週",
    es: "Semana",
    fr: "Semaine",
    de: "Woche",
    "pt-BR": "Semana",
    ko: "주",
    "zh-Hans": "周",
    "zh-Hant": "週",
    hi: "सप्ताह",
    ar: "أسبوع",
    id: "Minggu",
  },
  bit: {
    en: "Bit",
    ja: "ビット",
    es: "Bit",
    fr: "Bit",
    de: "Bit",
    "pt-BR": "Bit",
    ko: "비트",
    "zh-Hans": "比特",
    "zh-Hant": "位元",
    hi: "बिट",
    ar: "بت",
    id: "Bit",
  },
  byte: {
    en: "Byte",
    ja: "バイト",
    es: "Byte",
    fr: "Octet",
    de: "Byte",
    "pt-BR": "Byte",
    ko: "바이트",
    "zh-Hans": "字节",
    "zh-Hant": "位元組",
    hi: "बाइट",
    ar: "بايت",
    id: "Byte",
  },
  kilobyte: {
    en: "Kilobyte (KB)",
    ja: "キロバイト",
    es: "Kilobyte (KB)",
    fr: "Kilooctet (KB)",
    de: "Kilobyte (KB)",
    "pt-BR": "Kilobyte (KB)",
    ko: "킬로바이트 (KB)",
    "zh-Hans": "千字节 (KB)",
    "zh-Hant": "千位元組 (KB)",
    hi: "किलोबाइट (KB)",
    ar: "كيلوبايت (KB)",
    id: "Kilobyte (KB)",
  },
  kibibyte: {
    en: "Kibibyte (KiB)",
    ja: "キビバイト",
    es: "Kibibyte (KiB)",
    fr: "Kibioctet (KiB)",
    de: "Kibibyte (KiB)",
    "pt-BR": "Kibibyte (KiB)",
    ko: "키비바이트 (KiB)",
    "zh-Hans": "Kibibyte (KiB)",
    "zh-Hant": "Kibibyte (KiB)",
    hi: "किबिबाइट (KiB)",
    ar: "كيبيبايت (KiB)",
    id: "Kibibyte (KiB)",
  },
  megabyte: {
    en: "Megabyte (MB)",
    ja: "メガバイト",
    es: "Megabyte (MB)",
    fr: "Mégaoctet (MB)",
    de: "Megabyte (MB)",
    "pt-BR": "Megabyte (MB)",
    ko: "메가바이트 (MB)",
    "zh-Hans": "兆字节 (MB)",
    "zh-Hant": "百萬位元組 (MB)",
    hi: "मेगाबाइट (MB)",
    ar: "ميغابايت (MB)",
    id: "Megabyte (MB)",
  },
  mebibyte: {
    en: "Mebibyte (MiB)",
    ja: "メビバイト",
    es: "Mebibyte (MiB)",
    fr: "Mébioctet (MiB)",
    de: "Mebibyte (MiB)",
    "pt-BR": "Mebibyte (MiB)",
    ko: "메비바이트 (MiB)",
    "zh-Hans": "Mebibyte (MiB)",
    "zh-Hant": "Mebibyte (MiB)",
    hi: "मेबिबाइट (MiB)",
    ar: "ميبيبايت (MiB)",
    id: "Mebibyte (MiB)",
  },
  gigabyte: {
    en: "Gigabyte (GB)",
    ja: "ギガバイト",
    es: "Gigabyte (GB)",
    fr: "Gigaoctet (GB)",
    de: "Gigabyte (GB)",
    "pt-BR": "Gigabyte (GB)",
    ko: "기가바이트 (GB)",
    "zh-Hans": "吉字节 (GB)",
    "zh-Hant": "吉位元組 (GB)",
    hi: "गीगाबाइट (GB)",
    ar: "غيغابايت (GB)",
    id: "Gigabyte (GB)",
  },
  gibibyte: {
    en: "Gibibyte (GiB)",
    ja: "ギビバイト",
    es: "Gibibyte (GiB)",
    fr: "Gibioctet (GiB)",
    de: "Gibibyte (GiB)",
    "pt-BR": "Gibibyte (GiB)",
    ko: "기비바이트 (GiB)",
    "zh-Hans": "Gibibyte (GiB)",
    "zh-Hant": "Gibibyte (GiB)",
    hi: "गिबिबाइट (GiB)",
    ar: "غيبيبايت (GiB)",
    id: "Gibibyte (GiB)",
  },
  terabyte: {
    en: "Terabyte (TB)",
    ja: "テラバイト",
    es: "Terabyte (TB)",
    fr: "Téraoctet (TB)",
    de: "Terabyte (TB)",
    "pt-BR": "Terabyte (TB)",
    ko: "테라바이트 (TB)",
    "zh-Hans": "太字节 (TB)",
    "zh-Hant": "太位元組 (TB)",
    hi: "टेराबाइट (TB)",
    ar: "تيرابايت (TB)",
    id: "Terabyte (TB)",
  },
};

function unitLabel(id: string, locale: Locale): string {
  const entry = unitNames[id];
  if (!entry) return id;
  return entry[locale] ?? entry.en;
}

function categoryLabel(id: string, locale: Locale): string {
  const entry = categoryNames[id];
  if (!entry) return id;
  return entry[locale] ?? entry.en;
}

/**
 * Localized versions of the English error messages thrown by the shared
 * @yunedia packages, matched by pattern; interpolated values from the
 * original message are preserved via {0}, {1}, ... placeholders.
 * Unknown messages are returned unchanged.
 */
const PKG_ERRORS: { pattern: RegExp; text: Record<Locale, string> }[] = [
  {
    pattern: /^Unknown category: (.*)$/,
    text: {
      en: "Unknown category: {0}",
      ja: "未知のカテゴリです: {0}",
      es: "Categoría desconocida: {0}",
      fr: "Catégorie inconnue : {0}",
      de: "Unbekannte Kategorie: {0}",
      "pt-BR": "Categoria desconhecida: {0}",
      ko: "알 수 없는 카테고리입니다: {0}",
      "zh-Hans": "未知类别：{0}",
      "zh-Hant": "未知類別：{0}",
      hi: "अज्ञात श्रेणी: {0}",
      ar: "فئة غير معروفة: {0}",
      id: "Kategori tidak dikenal: {0}",
    },
  },
  {
    pattern: /^Unknown unit in (.*)$/,
    text: {
      en: "Unknown unit in {0}",
      ja: "{0} に未知の単位があります",
      es: "Unidad desconocida en {0}",
      fr: "Unité inconnue dans {0}",
      de: "Unbekannte Einheit in {0}",
      "pt-BR": "Unidade desconhecida em {0}",
      ko: "{0}에 알 수 없는 단위가 있습니다",
      "zh-Hans": "{0} 中存在未知单位",
      "zh-Hant": "{0} 中存在未知單位",
      hi: "{0} में अज्ञात इकाई",
      ar: "وحدة غير معروفة في {0}",
      id: "Satuan tidak dikenal di {0}",
    },
  },
  {
    pattern: /^Unknown temperature unit: (.*)$/,
    text: {
      en: "Unknown temperature unit: {0}",
      ja: "未知の温度単位です: {0}",
      es: "Unidad de temperatura desconocida: {0}",
      fr: "Unité de température inconnue : {0}",
      de: "Unbekannte Temperatureinheit: {0}",
      "pt-BR": "Unidade de temperatura desconhecida: {0}",
      ko: "알 수 없는 온도 단위입니다: {0}",
      "zh-Hans": "未知温度单位：{0}",
      "zh-Hant": "未知溫度單位：{0}",
      hi: "अज्ञात तापमान इकाई: {0}",
      ar: "وحدة حرارة غير معروفة: {0}",
      id: "Satuan suhu tidak dikenal: {0}",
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

export default function UnitConverter({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const firstCategory = unitCategories[0]!;
  const [categoryId, setCategoryId] = usePersistentState("unit-converter", "categoryId", firstCategory.id, { backend: "session" });
  const [fromId, setFromId] = usePersistentState("unit-converter", "fromId", firstCategory.units[2]?.id ?? firstCategory.units[0]!.id, { backend: "session" });
  const [toId, setToId] = usePersistentState("unit-converter", "toId", firstCategory.units[3]?.id ?? firstCategory.units[1]!.id, { backend: "session" });
  const [value, setValue] = usePersistentState("unit-converter", "value", "1", { backend: "session" });
  // G3 instrumentation (definitions amendment, METRICS_DEFINITIONS
  // §1.1/§7): a reactive converter completes the first time in the
  // session that a valid result follows the user's own change to a
  // control. The result shown for the default/restored value on
  // load is passive and counts nothing (§3.4).
  const tracker = useToolTracker("unit-converter");
  const interactedRef = useRef(false);
  const countedRef = useRef(false);
  const mark = () => {
    interactedRef.current = true;
  };
  const t = createTranslator(locale);

  // G5 share state (docs/growth/SHARING_DESIGN.md): a `#s=` fragment
  // may carry {c, f, t, v} — category id, from/to unit ids and the
  // value. Applied once on mount; like a session restore it is
  // passive and counts nothing (§3.4), so `mark` is deliberately not
  // called. Every field is validated against the unit tables and
  // anything unknown is ignored.
  const shareAppliedRef = useRef(false);
  useEffect(() => {
    if (shareAppliedRef.current) return;
    shareAppliedRef.current = true;
    const st = readShareState();
    if (!st) return;
    const cat = unitCategories.find((c) => c.id === st.c);
    if (!cat) return;
    const from = cat.units.find((u) => u.id === st.f);
    const to = cat.units.find((u) => u.id === st.t);
    if (!from || !to) return;
    setCategoryId(cat.id);
    setFromId(from.id);
    setToId(to.id);
    if (
      typeof st.v === "string" &&
      st.v.trim() !== "" &&
      st.v.length <= 24 &&
      Number.isFinite(Number(st.v))
    ) {
      setValue(st.v);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const category = unitCategories.find((c) => c.id === categoryId) ?? firstCategory;

  function changeCategory(id: string) {
    const cat = unitCategories.find((c) => c.id === id);
    if (!cat) return;
    setCategoryId(id);
    setFromId(cat.units[0]!.id);
    setToId(cat.units[1]?.id ?? cat.units[0]!.id);
  }

  const valueNum = value.trim() === "" ? null : Number(value);
  let result: number | null = null;
  let error: string | null = null;
  if (valueNum !== null && Number.isFinite(valueNum)) {
    try {
      result = convertUnit(categoryId, fromId, toId, valueNum);
    } catch (e) {
      error = e instanceof Error ? localizePkgError(e.message, locale) : String(e);
    }
  }

  useEffect(() => {
    if (!countedRef.current && interactedRef.current && result !== null) {
      countedRef.current = true;
      tracker.started();
      tracker.completed();
    }
  }, [result, tracker]);

  const isTemperature = categoryId === "temperature";
  let factorNote: string | null = null;
  if (!isTemperature) {
    try {
      const factor = convertUnit(categoryId, fromId, toId, 1);
      factorNote = `${s.factorPrefix}: 1 ${unitLabel(fromId, locale)} = ${formatNumber(factor)} ${unitLabel(toId, locale)}`;
    } catch {
      factorNote = null;
    }
  }

  return (
    <div>
      <div className="yt-row" style={{ flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 10rem", maxWidth: "14rem" }}>
          <Select
            id="unit-category"
            label={s.category}
            value={categoryId}
            onChange={(e) => { mark(); changeCategory(e.target.value); }}
          >
            {unitCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {categoryLabel(c.id, locale)}
              </option>
            ))}
          </Select>
        </div>
        <div style={{ flex: "1 1 10rem", maxWidth: "14rem" }}>
          <Input
            id="unit-value"
            label={s.value}
            type="number"
            inputMode="decimal"
            value={value}
            onChange={(e) => { mark(); setValue(e.target.value); }}
          />
        </div>
      </div>

      <div
        className="yt-row"
        style={{ flexWrap: "wrap", marginTop: "1rem", alignItems: "flex-end" }}
      >
        <div style={{ flex: "1 1 10rem", maxWidth: "14rem" }}>
          <Select
            id="unit-from"
            label={s.from}
            value={fromId}
            onChange={(e) => { mark(); setFromId(e.target.value); }}
          >
            {category.units.map((u) => (
              <option key={u.id} value={u.id}>
                {unitLabel(u.id, locale)}
              </option>
            ))}
          </Select>
        </div>
        <Button
          aria-label={s.swap}
          onClick={() => {
            mark();
            setFromId(toId);
            setToId(fromId);
          }}
        >
          ⇄ {s.swap}
        </Button>
        <div style={{ flex: "1 1 10rem", maxWidth: "14rem" }}>
          <Select
            id="unit-to"
            label={s.to}
            value={toId}
            onChange={(e) => { mark(); setToId(e.target.value); }}
          >
            {category.units.map((u) => (
              <option key={u.id} value={u.id}>
                {unitLabel(u.id, locale)}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}

      {result !== null && valueNum !== null && (
        <div aria-live="polite" className="yt-result-panel">
          <div className="yt-big-display" style={{ overflowWrap: "anywhere" }}>
            {formatNumber(valueNum)} {unitLabel(fromId, locale)} = {formatNumber(result)}{" "}
            {unitLabel(toId, locale)}
          </div>
          <p className="yt-muted">{isTemperature ? s.temperatureNote : factorNote}</p>
          <div className="yt-row" style={{ marginTop: "0.75rem", flexWrap: "wrap" }}>
            <CopyButton
              locale={locale}
              text={`${formatNumber(valueNum)} ${unitLabel(fromId, locale)} = ${formatNumber(result)} ${unitLabel(toId, locale)}`}
            />
            <ShareLinkButton
              label={t("share.link")}
              copiedLabel={t("share.copied")}
              getState={() => ({ c: categoryId, f: fromId, t: toId, v: value })}
            />
          </div>
        </div>
      )}
    </div>
  );
}
