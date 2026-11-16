import { useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import {
  CONTEXT_NOTES,
  MODEL_PRICES,
  PRICES_AS_OF,
  PRICE_SOURCES,
  computeCost,
  formatUsd,
  getModelPrice,
} from "../lib/pricing";

const STR = {
  en: {
    model: "Model",
    modeTokens: "Enter token counts",
    modeText: "Estimate from text",
    inputTokens: "Input tokens",
    outputTokens: "Output tokens",
    cachedTokens: "Cached input tokens (optional)",
    cachedHint: "Cached tokens are part of the input tokens and are billed at the cached rate when the model has one.",
    noCached: "This model has no separate cached-input price in the data; cached tokens are billed at the normal input rate.",
    requestsPerDay: "Requests per day",
    perRequest: "Per request",
    perDay: "Per day",
    perMonth: "Per month (×30)",
    textLabel: "Text to estimate",
    textPlaceholder: "Paste a sample prompt…",
    estimatedTokens: "Estimated input tokens (characters ÷ 4)",
    estimateWarning:
      "Text mode uses the rough characters ÷ 4 heuristic. It is an estimate, not an exact token count — use the Token Counter for exact GPT counts.",
    pricesAsOf: (date: string) => `Prices as of ${date}. Sources:`,
    note: "Note",
  },
  ja: {
    model: "モデル",
    modeTokens: "トークン数を入力",
    modeText: "テキストから推定",
    inputTokens: "入力トークン",
    outputTokens: "出力トークン",
    cachedTokens: "キャッシュ済み入力トークン（任意）",
    cachedHint: "キャッシュ済みトークンは入力トークンの一部で、モデルにキャッシュ価格がある場合はその価格で課金される。",
    noCached: "このモデルにはキャッシュ価格のデータがないため、キャッシュ済みトークンも通常の入力価格で計算する。",
    requestsPerDay: "1日のリクエスト数",
    perRequest: "1リクエスト",
    perDay: "1日あたり",
    perMonth: "月あたり（×30）",
    textLabel: "推定するテキスト",
    textPlaceholder: "サンプルのプロンプトを貼り付け…",
    estimatedTokens: "推定入力トークン（文字数 ÷ 4）",
    estimateWarning:
      "テキストモードは「文字数 ÷ 4」の粗い推定を使う。正確なトークン数ではなく、GPT系の正確な数にはトークンカウンターを使うこと。",
    pricesAsOf: (date: string) => `料金データは ${date} 時点。出典：`,
    note: "注記",
  },
  es: {
    model: "Modelo",
    modeTokens: "Introducir números de tokens",
    modeText: "Estimar desde texto",
    inputTokens: "Tokens de entrada",
    outputTokens: "Tokens de salida",
    cachedTokens: "Tokens de entrada en caché (opcional)",
    cachedHint: "Los tokens en caché forman parte de los tokens de entrada y se facturan a la tarifa de caché cuando el modelo tiene una.",
    noCached: "Este modelo no tiene un precio de entrada en caché separado en los datos; los tokens en caché se facturan a la tarifa de entrada normal.",
    requestsPerDay: "Solicitudes por día",
    perRequest: "Por solicitud",
    perDay: "Por día",
    perMonth: "Por mes (×30)",
    textLabel: "Texto a estimar",
    textPlaceholder: "Pega un prompt de ejemplo…",
    estimatedTokens: "Tokens de entrada estimados (caracteres ÷ 4)",
    estimateWarning:
      "El modo texto usa la heurística aproximada de caracteres ÷ 4. Es una estimación, no un recuento exacto de tokens: usa el contador de tokens para obtener recuentos exactos de GPT.",
    pricesAsOf: (date: string) => `Precios a fecha de ${date}. Fuentes:`,
    note: "Nota",
  },
  fr: {
    model: "Modèle",
    modeTokens: "Saisir le nombre de tokens",
    modeText: "Estimer à partir d’un texte",
    inputTokens: "Tokens d’entrée",
    outputTokens: "Tokens de sortie",
    cachedTokens: "Tokens d’entrée en cache (facultatif)",
    cachedHint: "Les tokens en cache font partie des tokens d’entrée et sont facturés au tarif du cache lorsque le modèle en propose un.",
    noCached: "Ce modèle n’a pas de tarif d’entrée en cache distinct dans les données ; les tokens en cache sont facturés au tarif d’entrée normal.",
    requestsPerDay: "Requêtes par jour",
    perRequest: "Par requête",
    perDay: "Par jour",
    perMonth: "Par mois (×30)",
    textLabel: "Texte à estimer",
    textPlaceholder: "Collez un exemple de prompt…",
    estimatedTokens: "Tokens d’entrée estimés (caractères ÷ 4)",
    estimateWarning:
      "Le mode texte utilise l’heuristique approximative caractères ÷ 4. C’est une estimation, pas un nombre exact de tokens — utilisez le compteur de tokens pour des comptages GPT exacts.",
    pricesAsOf: (date: string) => `Tarifs au ${date}. Sources :`,
    note: "Remarque",
  },
  de: {
    model: "Modell",
    modeTokens: "Token-Anzahlen eingeben",
    modeText: "Aus Text schätzen",
    inputTokens: "Eingabe-Tokens",
    outputTokens: "Ausgabe-Tokens",
    cachedTokens: "Zwischengespeicherte Eingabe-Tokens (optional)",
    cachedHint: "Zwischengespeicherte Tokens sind Teil der Eingabe-Tokens und werden zum Cache-Tarif abgerechnet, wenn das Modell einen hat.",
    noCached: "Für dieses Modell gibt es in den Daten keinen separaten Preis für zwischengespeicherte Eingaben; zwischengespeicherte Tokens werden zum normalen Eingabetarif abgerechnet.",
    requestsPerDay: "Anfragen pro Tag",
    perRequest: "Pro Anfrage",
    perDay: "Pro Tag",
    perMonth: "Pro Monat (×30)",
    textLabel: "Zu schätzender Text",
    textPlaceholder: "Beispiel-Prompt einfügen…",
    estimatedTokens: "Geschätzte Eingabe-Tokens (Zeichen ÷ 4)",
    estimateWarning:
      "Der Textmodus verwendet die grobe Heuristik Zeichen ÷ 4. Das ist eine Schätzung, keine exakte Token-Anzahl — für exakte GPT-Zählungen den Token-Zähler verwenden.",
    pricesAsOf: (date: string) => `Preise Stand ${date}. Quellen:`,
    note: "Hinweis",
  },
  "pt-BR": {
    model: "Modelo",
    modeTokens: "Inserir contagens de tokens",
    modeText: "Estimar a partir de texto",
    inputTokens: "Tokens de entrada",
    outputTokens: "Tokens de saída",
    cachedTokens: "Tokens de entrada em cache (opcional)",
    cachedHint: "Os tokens em cache fazem parte dos tokens de entrada e são cobrados pela tarifa de cache quando o modelo possui uma.",
    noCached: "Este modelo não tem um preço separado para entrada em cache nos dados; os tokens em cache são cobrados pela tarifa normal de entrada.",
    requestsPerDay: "Solicitações por dia",
    perRequest: "Por solicitação",
    perDay: "Por dia",
    perMonth: "Por mês (×30)",
    textLabel: "Texto para estimar",
    textPlaceholder: "Cole um prompt de exemplo…",
    estimatedTokens: "Tokens de entrada estimados (caracteres ÷ 4)",
    estimateWarning:
      "O modo texto usa a heurística aproximada de caracteres ÷ 4. É uma estimativa, não uma contagem exata de tokens — use o Contador de Tokens para contagens exatas de GPT.",
    pricesAsOf: (date: string) => `Preços em ${date}. Fontes:`,
    note: "Observação",
  },
  ko: {
    model: "모델",
    modeTokens: "토큰 수 입력",
    modeText: "텍스트로 추정",
    inputTokens: "입력 토큰",
    outputTokens: "출력 토큰",
    cachedTokens: "캐시된 입력 토큰 (선택)",
    cachedHint: "캐시된 토큰은 입력 토큰의 일부이며, 모델에 캐시 가격이 있으면 그 가격으로 청구됩니다.",
    noCached: "이 모델은 데이터에 별도의 캐시 입력 가격이 없어, 캐시된 토큰도 일반 입력 가격으로 계산됩니다.",
    requestsPerDay: "하루 요청 수",
    perRequest: "요청당",
    perDay: "하루",
    perMonth: "한 달 (×30)",
    textLabel: "추정할 텍스트",
    textPlaceholder: "샘플 프롬프트를 붙여넣으세요…",
    estimatedTokens: "추정 입력 토큰 (문자 수 ÷ 4)",
    estimateWarning:
      "텍스트 모드는 문자 수 ÷ 4라는 대략적인 추정 방식을 사용합니다. 정확한 토큰 수가 아니므로, GPT의 정확한 개수는 토큰 카운터를 사용하세요.",
    pricesAsOf: (date: string) => `가격 기준일: ${date}. 출처:`,
    note: "참고",
  },
  "zh-Hans": {
    model: "模型",
    modeTokens: "输入 token 数量",
    modeText: "从文本估算",
    inputTokens: "输入 token",
    outputTokens: "输出 token",
    cachedTokens: "缓存的输入 token（可选）",
    cachedHint: "缓存的 token 是输入 token 的一部分，当模型设有缓存价格时按缓存价格计费。",
    noCached: "该模型在数据中没有单独的缓存输入价格；缓存的 token 按正常输入价格计费。",
    requestsPerDay: "每天请求数",
    perRequest: "每次请求",
    perDay: "每天",
    perMonth: "每月 (×30)",
    textLabel: "要估算的文本",
    textPlaceholder: "粘贴示例提示词…",
    estimatedTokens: "估算的输入 token（字符数 ÷ 4）",
    estimateWarning:
      "文本模式使用粗略的字符数 ÷ 4 估算方法。这是估算值，不是精确的 token 计数——如需 GPT 的精确计数，请使用 Token 计数器。",
    pricesAsOf: (date: string) => `价格截至 ${date}。来源：`,
    note: "注",
  },
  "zh-Hant": {
    model: "模型",
    modeTokens: "輸入 token 數量",
    modeText: "從文字估算",
    inputTokens: "輸入 token",
    outputTokens: "輸出 token",
    cachedTokens: "快取的輸入 token（選填）",
    cachedHint: "快取的 token 是輸入 token 的一部分，當模型設有快取價格時按快取價格計費。",
    noCached: "此模型在資料中沒有單獨的快取輸入價格；快取的 token 按正常輸入價格計費。",
    requestsPerDay: "每天請求數",
    perRequest: "每次請求",
    perDay: "每天",
    perMonth: "每月 (×30)",
    textLabel: "要估算的文字",
    textPlaceholder: "貼上範例提示詞…",
    estimatedTokens: "估算的輸入 token（字元數 ÷ 4）",
    estimateWarning:
      "文字模式使用粗略的字元數 ÷ 4 估算方法。這是估算值，不是精確的 token 計數——如需 GPT 的精確計數，請使用 Token 計數器。",
    pricesAsOf: (date: string) => `價格截至 ${date}。來源：`,
    note: "註",
  },
  hi: {
    model: "मॉडल",
    modeTokens: "टोकन संख्या दर्ज करें",
    modeText: "टेक्स्ट से अनुमान लगाएँ",
    inputTokens: "इनपुट टोकन",
    outputTokens: "आउटपुट टोकन",
    cachedTokens: "कैश किए गए इनपुट टोकन (वैकल्पिक)",
    cachedHint: "कैश किए गए टोकन इनपुट टोकन का हिस्सा हैं और जब मॉडल के पास कैश दर होती है तो उसी दर पर शुल्क लिया जाता है।",
    noCached: "इस मॉडल के लिए डेटा में अलग कैश-इनपुट मूल्य नहीं है; कैश किए गए टोकन सामान्य इनपुट दर पर गिने जाते हैं।",
    requestsPerDay: "प्रति दिन अनुरोध",
    perRequest: "प्रति अनुरोध",
    perDay: "प्रति दिन",
    perMonth: "प्रति माह (×30)",
    textLabel: "अनुमान के लिए टेक्स्ट",
    textPlaceholder: "एक नमूना प्रॉम्प्ट पेस्ट करें…",
    estimatedTokens: "अनुमानित इनपुट टोकन (वर्ण ÷ 4)",
    estimateWarning:
      "टेक्स्ट मोड वर्ण ÷ 4 का मोटा अनुमान उपयोग करता है। यह एक अनुमान है, सटीक टोकन गिनती नहीं — सटीक GPT गिनती के लिए टोकन काउंटर का उपयोग करें।",
    pricesAsOf: (date: string) => `${date} तक की कीमतें। स्रोत:`,
    note: "नोट",
  },
  ar: {
    model: "النموذج",
    modeTokens: "إدخال أعداد الرموز",
    modeText: "التقدير من نص",
    inputTokens: "رموز الإدخال",
    outputTokens: "رموز الإخراج",
    cachedTokens: "رموز الإدخال المخزّنة مؤقتًا (اختياري)",
    cachedHint: "الرموز المخزّنة مؤقتًا هي جزء من رموز الإدخال وتُحاسَب بسعر التخزين المؤقت عندما يتوفر للنموذج مثل هذا السعر.",
    noCached: "لا يوجد لهذا النموذج سعر منفصل للإدخال المخزّن مؤقتًا في البيانات؛ تُحاسَب الرموز المخزّنة مؤقتًا بسعر الإدخال العادي.",
    requestsPerDay: "الطلبات في اليوم",
    perRequest: "لكل طلب",
    perDay: "في اليوم",
    perMonth: "في الشهر (×30)",
    textLabel: "النص المراد تقديره",
    textPlaceholder: "الصق مثالًا على موجّه (prompt)…",
    estimatedTokens: "رموز الإدخال المقدّرة (الأحرف ÷ 4)",
    estimateWarning:
      "يستخدم وضع النص قاعدة تقريبية: الأحرف ÷ 4. هذه قيمة تقديرية وليست عدد رموز دقيقًا — استخدم عدّاد الرموز للحصول على أعداد GPT الدقيقة.",
    pricesAsOf: (date: string) => `الأسعار حتى تاريخ ${date}. المصادر:`,
    note: "ملاحظة",
  },
  id: {
    model: "Model",
    modeTokens: "Masukkan jumlah token",
    modeText: "Perkirakan dari teks",
    inputTokens: "Token input",
    outputTokens: "Token output",
    cachedTokens: "Token input dalam cache (opsional)",
    cachedHint: "Token dalam cache adalah bagian dari token input dan ditagih dengan tarif cache bila model memilikinya.",
    noCached: "Model ini tidak memiliki harga input cache terpisah dalam data; token dalam cache ditagih dengan tarif input normal.",
    requestsPerDay: "Permintaan per hari",
    perRequest: "Per permintaan",
    perDay: "Per hari",
    perMonth: "Per bulan (×30)",
    textLabel: "Teks untuk diperkirakan",
    textPlaceholder: "Tempel contoh prompt…",
    estimatedTokens: "Perkiraan token input (karakter ÷ 4)",
    estimateWarning:
      "Mode teks menggunakan heuristik kasar karakter ÷ 4. Ini adalah perkiraan, bukan jumlah token yang tepat — gunakan Penghitung Token untuk jumlah GPT yang tepat.",
    pricesAsOf: (date: string) => `Harga per ${date}. Sumber:`,
    note: "Catatan",
  },
} as const;

// Localized overrides for ModelPrice.note (from src/lib/pricing.ts), keyed
// by model id. Falls back to the pricing.ts English string when a locale
// has no override. Amounts and dates must stay exact.
const NOTE_OVERRIDES: Record<string, Partial<Record<Locale, string>>> = {
  "claude-haiku-5.5": {
    en: "Tiered: prompts over 100k tokens cost $0.50 input / $2.50 output per MTok",
    ja: "段階制：100k トークンを超えるプロンプトは 100万トークンあたり入力 $0.50 / 出力 $2.50",
    es: "Por niveles: los prompts de más de 100k tokens cuestan $0.50 de entrada / $2.50 de salida por MTok",
    fr: "Tarif par paliers : les prompts de plus de 100k tokens coûtent $0.50 en entrée / $2.50 en sortie par MTok",
    de: "Gestaffelt: Prompts über 100k Tokens kosten $0.50 Eingabe / $2.50 Ausgabe pro MTok",
    "pt-BR": "Em faixas: prompts com mais de 100k tokens custam $0.50 de entrada / $2.50 de saída por MTok",
    ko: "단계별 요금: 100k 토큰을 초과하는 프롬프트는 MTok당 입력 $0.50 / 출력 $2.50",
    "zh-Hans": "分级计价：超过 100k token 的提示词按每 MTok 输入 $0.50 / 输出 $2.50 计费",
    "zh-Hant": "分級計價：超過 100k token 的提示詞按每 MTok 輸入 $0.50 / 輸出 $2.50 計費",
    hi: "स्तरीय: 100k टोकन से अधिक के प्रॉम्प्ट की लागत प्रति MTok $0.50 इनपुट / $2.50 आउटपुट है",
    ar: "متدرّج: الموجّهات التي تتجاوز 100k رمز تكلّف $0.50 للإدخال / $2.50 للإخراج لكل MTok",
    id: "Bertingkat: prompt di atas 100k token dikenai $0.50 input / $2.50 output per MTok",
  },
  "gemini-4-carbon": {
    en: "Scheduled change: $4.00 input / $20.00 output from December 1, 2026",
    ja: "変更予定：2026年12月1日から入力 $4.00 / 出力 $20.00",
    es: "Cambio programado: $4.00 de entrada / $20.00 de salida desde el 1 de diciembre de 2026",
    fr: "Changement prévu : $4.00 en entrée / $20.00 en sortie à partir du 1er décembre 2026",
    de: "Geplante Änderung: $4.00 Eingabe / $20.00 Ausgabe ab 1. Dezember 2026",
    "pt-BR": "Alteração programada: $4.00 de entrada / $20.00 de saída a partir de 1º de dezembro de 2026",
    ko: "변경 예정: 2026년 12월 1일부터 입력 $4.00 / 출력 $20.00",
    "zh-Hans": "计划变更：自 2026 年 12 月 1 日起，输入 $4.00 / 输出 $20.00",
    "zh-Hant": "預定變更：自 2026 年 12 月 1 日起，輸入 $4.00 / 輸出 $20.00",
    hi: "निर्धारित परिवर्तन: 1 दिसंबर 2026 से $4.00 इनपुट / $20.00 आउटपुट",
    ar: "تغيير مجدول: $4.00 للإدخال / $20.00 للإخراج اعتبارًا من 1 ديسمبر 2026",
    id: "Perubahan terjadwal: $4.00 input / $20.00 output mulai 1 Desember 2026",
  },
  "gemini-4-argon": {
    en: "Scheduled change: $4.00 input / $20.00 output from December 1, 2026",
    ja: "変更予定：2026年12月1日から入力 $4.00 / 出力 $20.00",
    es: "Cambio programado: $4.00 de entrada / $20.00 de salida desde el 1 de diciembre de 2026",
    fr: "Changement prévu : $4.00 en entrée / $20.00 en sortie à partir du 1er décembre 2026",
    de: "Geplante Änderung: $4.00 Eingabe / $20.00 Ausgabe ab 1. Dezember 2026",
    "pt-BR": "Alteração programada: $4.00 de entrada / $20.00 de saída a partir de 1º de dezembro de 2026",
    ko: "변경 예정: 2026년 12월 1일부터 입력 $4.00 / 출력 $20.00",
    "zh-Hans": "计划变更：自 2026 年 12 月 1 日起，输入 $4.00 / 输出 $20.00",
    "zh-Hant": "預定變更：自 2026 年 12 月 1 日起，輸入 $4.00 / 輸出 $20.00",
    hi: "निर्धारित परिवर्तन: 1 दिसंबर 2026 से $4.00 इनपुट / $20.00 आउटपुट",
    ar: "تغيير مجدول: $4.00 للإدخال / $20.00 للإخراج اعتبارًا من 1 ديسمبر 2026",
    id: "Perubahan terjadwal: $4.00 input / $20.00 output mulai 1 Desember 2026",
  },
};

// Localized overrides for CONTEXT_NOTES (from src/lib/pricing.ts), keyed
// by model id. Falls back to the pricing.ts English string.
const CONTEXT_NOTE_OVERRIDES: Record<string, Partial<Record<Locale, string>>> = {
  "claude-fable-5.2": {
    en: "1M token context window (per Anthropic docs, 2026-11-16)",
    ja: "100万トークンのコンテキストウィンドウ（Anthropic 公式ドキュメント、2026-11-16 時点）",
    es: "Ventana de contexto de 1M de tokens (según la documentación de Anthropic, 2026-11-16)",
    fr: "Fenêtre de contexte de 1M de tokens (selon la documentation d’Anthropic, 2026-11-16)",
    de: "Kontextfenster von 1M Tokens (laut Anthropic-Dokumentation, 2026-11-16)",
    "pt-BR": "Janela de contexto de 1M de tokens (conforme a documentação da Anthropic, 2026-11-16)",
    ko: "1M 토큰 컨텍스트 윈도우 (Anthropic 문서 기준, 2026-11-16)",
    "zh-Hans": "1M token 上下文窗口（据 Anthropic 文档，2026-11-16）",
    "zh-Hant": "1M token 上下文視窗（據 Anthropic 文件，2026-11-16）",
    hi: "1M टोकन संदर्भ विंडो (Anthropic दस्तावेज़ के अनुसार, 2026-11-16)",
    ar: "نافذة سياق بحجم 1M رمز (وفقًا لوثائق Anthropic، 2026-11-16)",
    id: "Jendela konteks 1M token (menurut dokumentasi Anthropic, 2026-11-16)",
  },
  "claude-opus-5.5": {
    en: "1M token context window (per Anthropic docs, 2026-11-16)",
    ja: "100万トークンのコンテキストウィンドウ（Anthropic 公式ドキュメント、2026-11-16 時点）",
    es: "Ventana de contexto de 1M de tokens (según la documentación de Anthropic, 2026-11-16)",
    fr: "Fenêtre de contexte de 1M de tokens (selon la documentation d’Anthropic, 2026-11-16)",
    de: "Kontextfenster von 1M Tokens (laut Anthropic-Dokumentation, 2026-11-16)",
    "pt-BR": "Janela de contexto de 1M de tokens (conforme a documentação da Anthropic, 2026-11-16)",
    ko: "1M 토큰 컨텍스트 윈도우 (Anthropic 문서 기준, 2026-11-16)",
    "zh-Hans": "1M token 上下文窗口（据 Anthropic 文档，2026-11-16）",
    "zh-Hant": "1M token 上下文視窗（據 Anthropic 文件，2026-11-16）",
    hi: "1M टोकन संदर्भ विंडो (Anthropic दस्तावेज़ के अनुसार, 2026-11-16)",
    ar: "نافذة سياق بحجم 1M رمز (وفقًا لوثائق Anthropic، 2026-11-16)",
    id: "Jendela konteks 1M token (menurut dokumentasi Anthropic, 2026-11-16)",
  },
  "claude-sonnet-5.5": {
    en: "1M token context window (per Anthropic docs, 2026-11-16)",
    ja: "100万トークンのコンテキストウィンドウ（Anthropic 公式ドキュメント、2026-11-16 時点）",
    es: "Ventana de contexto de 1M de tokens (según la documentación de Anthropic, 2026-11-16)",
    fr: "Fenêtre de contexte de 1M de tokens (selon la documentation d’Anthropic, 2026-11-16)",
    de: "Kontextfenster von 1M Tokens (laut Anthropic-Dokumentation, 2026-11-16)",
    "pt-BR": "Janela de contexto de 1M de tokens (conforme a documentação da Anthropic, 2026-11-16)",
    ko: "1M 토큰 컨텍스트 윈도우 (Anthropic 문서 기준, 2026-11-16)",
    "zh-Hans": "1M token 上下文窗口（据 Anthropic 文档，2026-11-16）",
    "zh-Hant": "1M token 上下文視窗（據 Anthropic 文件，2026-11-16）",
    hi: "1M टोकन संदर्भ विंडो (Anthropic दस्तावेज़ के अनुसार, 2026-11-16)",
    ar: "نافذة سياق بحجم 1M رمز (وفقًا لوثائق Anthropic، 2026-11-16)",
    id: "Jendela konteks 1M token (menurut dokumentasi Anthropic, 2026-11-16)",
  },
  "claude-sonnet-4.6": {
    en: "1M token context window (per Anthropic docs, 2026-11-16)",
    ja: "100万トークンのコンテキストウィンドウ（Anthropic 公式ドキュメント、2026-11-16 時点）",
    es: "Ventana de contexto de 1M de tokens (según la documentación de Anthropic, 2026-11-16)",
    fr: "Fenêtre de contexte de 1M de tokens (selon la documentation d’Anthropic, 2026-11-16)",
    de: "Kontextfenster von 1M Tokens (laut Anthropic-Dokumentation, 2026-11-16)",
    "pt-BR": "Janela de contexto de 1M de tokens (conforme a documentação da Anthropic, 2026-11-16)",
    ko: "1M 토큰 컨텍스트 윈도우 (Anthropic 문서 기준, 2026-11-16)",
    "zh-Hans": "1M token 上下文窗口（据 Anthropic 文档，2026-11-16）",
    "zh-Hant": "1M token 上下文視窗（據 Anthropic 文件，2026-11-16）",
    hi: "1M टोकन संदर्भ विंडो (Anthropic दस्तावेज़ के अनुसार, 2026-11-16)",
    ar: "نافذة سياق بحجم 1M رمز (وفقًا لوثائق Anthropic، 2026-11-16)",
    id: "Jendela konteks 1M token (menurut dokumentasi Anthropic, 2026-11-16)",
  },
};

function parseNonNegative(value: string): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export default function ApiCost({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [modelId, setModelId] = useState<string>(MODEL_PRICES[0]?.id ?? "");
  const [mode, setMode] = useState<"tokens" | "text">("tokens");
  const [inputStr, setInputStr] = useState("10000");
  const [outputStr, setOutputStr] = useState("2000");
  const [cachedStr, setCachedStr] = useState("0");
  const [requestsStr, setRequestsStr] = useState("100");
  const [text, setText] = useState("");

  const price = getModelPrice(modelId);
  const noteText = price.note
    ? (NOTE_OVERRIDES[price.id]?.[locale] ?? price.note)
    : null;
  const contextNoteEn = CONTEXT_NOTES[price.id];
  const contextText = contextNoteEn
    ? (CONTEXT_NOTE_OVERRIDES[price.id]?.[locale] ?? contextNoteEn)
    : null;
  const estimatedInput = Math.round(Array.from(text).length / 4);
  const inputTokens = mode === "text" ? estimatedInput : parseNonNegative(inputStr);
  const outputTokens = parseNonNegative(outputStr);
  const cachedTokens = Math.min(parseNonNegative(cachedStr), inputTokens);
  const requests = parseNonNegative(requestsStr);

  const perRequest = useMemo(
    () => computeCost(price, inputTokens, outputTokens, cachedTokens),
    [price, inputTokens, outputTokens, cachedTokens],
  );

  return (
    <div>
      <label className="yt-label" htmlFor="yt-ac-model">
        {s.model}
      </label>
      <select
        id="yt-ac-model"
        className="yt-select"
        value={modelId}
        onChange={(e) => setModelId(e.target.value)}
      >
        {MODEL_PRICES.map((m) => (
          <option key={m.id} value={m.id}>
            {m.provider} — {m.name}
          </option>
        ))}
      </select>
      {noteText && (
        <p className="yt-muted">
          {s.note}: {noteText}
        </p>
      )}
      {contextText && <p className="yt-muted">{contextText}</p>}

      <div className="yt-row" role="tablist" style={{ marginTop: "16px" }}>
        <button
          type="button"
          className={mode === "tokens" ? "yt-btn yt-btn-primary" : "yt-btn"}
          onClick={() => setMode("tokens")}
        >
          {s.modeTokens}
        </button>
        <button
          type="button"
          className={mode === "text" ? "yt-btn yt-btn-primary" : "yt-btn"}
          onClick={() => setMode("text")}
        >
          {s.modeText}
        </button>
      </div>

      {mode === "tokens" ? (
        <div className="yt-grid" style={{ marginTop: "12px" }}>
          <div>
            <label className="yt-label" htmlFor="yt-ac-in">
              {s.inputTokens}
            </label>
            <input
              id="yt-ac-in"
              className="yt-input"
              type="number"
              min={0}
              value={inputStr}
              onChange={(e) => setInputStr(e.target.value)}
            />
          </div>
          <div>
            <label className="yt-label" htmlFor="yt-ac-out">
              {s.outputTokens}
            </label>
            <input
              id="yt-ac-out"
              className="yt-input"
              type="number"
              min={0}
              value={outputStr}
              onChange={(e) => setOutputStr(e.target.value)}
            />
          </div>
          <div>
            <label className="yt-label" htmlFor="yt-ac-cached">
              {s.cachedTokens}
            </label>
            <input
              id="yt-ac-cached"
              className="yt-input"
              type="number"
              min={0}
              value={cachedStr}
              onChange={(e) => setCachedStr(e.target.value)}
            />
          </div>
        </div>
      ) : (
        <div style={{ marginTop: "12px" }}>
          <label className="yt-label" htmlFor="yt-ac-text">
            {s.textLabel}
          </label>
          <textarea
            id="yt-ac-text"
            className="yt-textarea"
            rows={6}
            value={text}
            placeholder={s.textPlaceholder}
            onChange={(e) => setText(e.target.value)}
          />
          <p>
            {s.estimatedTokens}: <strong>{estimatedInput.toLocaleString()}</strong>
          </p>
          <p className="yt-muted">{s.estimateWarning}</p>
          <label className="yt-label" htmlFor="yt-ac-out2">
            {s.outputTokens}
          </label>
          <input
            id="yt-ac-out2"
            className="yt-input"
            type="number"
            min={0}
            value={outputStr}
            onChange={(e) => setOutputStr(e.target.value)}
          />
        </div>
      )}

      <p className="yt-muted" style={{ marginTop: "8px" }}>
        {price.cachedInputPerMTok === null ? s.noCached : s.cachedHint}
      </p>

      <div style={{ marginTop: "12px" }}>
        <label className="yt-label" htmlFor="yt-ac-req">
          {s.requestsPerDay}
        </label>
        <input
          id="yt-ac-req"
          className="yt-input"
          type="number"
          min={0}
          value={requestsStr}
          onChange={(e) => setRequestsStr(e.target.value)}
        />
      </div>

      <div className="yt-grid" style={{ marginTop: "16px" }}>
        <div className="yt-card">
          <div className="yt-muted">{s.perRequest}</div>
          <div className="yt-big-display">{formatUsd(perRequest)}</div>
        </div>
        <div className="yt-card">
          <div className="yt-muted">{s.perDay}</div>
          <div className="yt-big-display">{formatUsd(perRequest * requests)}</div>
        </div>
        <div className="yt-card">
          <div className="yt-muted">{s.perMonth}</div>
          <div className="yt-big-display">{formatUsd(perRequest * requests * 30)}</div>
        </div>
      </div>

      <p className="yt-muted" style={{ marginTop: "16px" }}>
        {s.pricesAsOf(PRICES_AS_OF)}{" "}
        {PRICE_SOURCES.map((src, i) => (
          <span key={src.provider}>
            {i > 0 ? " · " : ""}
            <a href={src.url} target="_blank" rel="noreferrer">
              {src.provider}
            </a>
          </span>
        ))}
      </p>
    </div>
  );
}
