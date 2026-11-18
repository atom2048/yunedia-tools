import { useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { Button } from "@yunedia/ui/react";
import {
  CONTEXT_NOTES,
  MODEL_PRICES,
  PRICES_AS_OF,
  PRICE_SOURCES,
  computeCost,
  formatUsd,
  type ModelPrice,
} from "../lib/pricing";

const STR = {
  en: {
    compare: "Compare",
    provider: "Provider",
    model: "Model",
    input: "Input $/MTok",
    output: "Output $/MTok",
    cached: "Cached input $/MTok",
    notes: "Notes",
    sortHint: "Click the Input or Output header to sort by that price.",
    compareTitle: "Side-by-side comparison",
    compareHint: "Tick Compare on up to 3 models to see them side by side.",
    sampleWorkload: "Sample workload: 10,000 input + 2,000 output tokens",
    sampleCost: "Sample cost",
    context: "Context",
    pricesAsOf: (date: string) => `Prices as of ${date}. Sources:`,
    maxCompare: "You can compare at most 3 models. Untick one first.",
  },
  ja: {
    compare: "比較",
    provider: "プロバイダー",
    model: "モデル",
    input: "入力 $/100万トークン",
    output: "出力 $/100万トークン",
    cached: "キャッシュ入力 $/100万トークン",
    notes: "注記",
    sortHint: "「入力」「出力」の見出しをクリックするとその価格で並べ替える。",
    compareTitle: "横並び比較",
    compareHint: "最大3モデルまで「比較」にチェックを入れると横並びで表示する。",
    sampleWorkload: "サンプル負荷：入力10,000 + 出力2,000トークン",
    sampleCost: "サンプル料金",
    context: "コンテキスト",
    pricesAsOf: (date: string) => `料金データは ${date} 時点。出典：`,
    maxCompare: "比較は最大3モデルまで。先に1つのチェックを外すこと。",
  },
  es: {
    compare: "Comparar",
    provider: "Proveedor",
    model: "Modelo",
    input: "Entrada $/MTok",
    output: "Salida $/MTok",
    cached: "Entrada en caché $/MTok",
    notes: "Notas",
    sortHint: "Haz clic en el encabezado Entrada o Salida para ordenar por ese precio.",
    compareTitle: "Comparación en paralelo",
    compareHint: "Marca Comparar en hasta 3 modelos para verlos en paralelo.",
    sampleWorkload: "Carga de ejemplo: 10,000 tokens de entrada + 2,000 tokens de salida",
    sampleCost: "Costo de ejemplo",
    context: "Contexto",
    pricesAsOf: (date: string) => `Precios a fecha de ${date}. Fuentes:`,
    maxCompare: "Puedes comparar como máximo 3 modelos. Desmarca uno primero.",
  },
  fr: {
    compare: "Comparer",
    provider: "Fournisseur",
    model: "Modèle",
    input: "Entrée $/MTok",
    output: "Sortie $/MTok",
    cached: "Entrée en cache $/MTok",
    notes: "Remarques",
    sortHint: "Cliquez sur l'en-tête Entrée ou Sortie pour trier par ce prix.",
    compareTitle: "Comparaison côte à côte",
    compareHint: "Cochez Comparer sur jusqu'à 3 modèles pour les voir côte à côte.",
    sampleWorkload: "Charge d'exemple : 10,000 tokens d'entrée + 2,000 tokens de sortie",
    sampleCost: "Coût de l'exemple",
    context: "Contexte",
    pricesAsOf: (date: string) => `Prix au ${date}. Sources :`,
    maxCompare: "Vous pouvez comparer au maximum 3 modèles. Décochez-en un d'abord.",
  },
  de: {
    compare: "Vergleichen",
    provider: "Anbieter",
    model: "Modell",
    input: "Eingabe $/MTok",
    output: "Ausgabe $/MTok",
    cached: "Zwischengespeicherte Eingabe $/MTok",
    notes: "Hinweise",
    sortHint: "Klicke auf die Überschrift Eingabe oder Ausgabe, um nach diesem Preis zu sortieren.",
    compareTitle: "Direktvergleich",
    compareHint: "Aktiviere „Vergleichen“ bei bis zu 3 Modellen, um sie nebeneinander zu sehen.",
    sampleWorkload: "Beispiel-Workload: 10,000 Eingabe- + 2,000 Ausgabe-Tokens",
    sampleCost: "Beispielkosten",
    context: "Kontext",
    pricesAsOf: (date: string) => `Preise Stand ${date}. Quellen:`,
    maxCompare: "Du kannst höchstens 3 Modelle vergleichen. Entferne zuerst ein Häkchen.",
  },
  "pt-BR": {
    compare: "Comparar",
    provider: "Provedor",
    model: "Modelo",
    input: "Entrada $/MTok",
    output: "Saída $/MTok",
    cached: "Entrada em cache $/MTok",
    notes: "Observações",
    sortHint: "Clique no cabeçalho Entrada ou Saída para ordenar por esse preço.",
    compareTitle: "Comparação lado a lado",
    compareHint: "Marque Comparar em até 3 modelos para vê-los lado a lado.",
    sampleWorkload: "Carga de exemplo: 10,000 tokens de entrada + 2,000 tokens de saída",
    sampleCost: "Custo de exemplo",
    context: "Contexto",
    pricesAsOf: (date: string) => `Preços em ${date}. Fontes:`,
    maxCompare: "Você pode comparar no máximo 3 modelos. Desmarque um primeiro.",
  },
  ko: {
    compare: "비교",
    provider: "제공업체",
    model: "모델",
    input: "입력 $/MTok",
    output: "출력 $/MTok",
    cached: "캐시 입력 $/MTok",
    notes: "참고",
    sortHint: "입력 또는 출력 헤더를 클릭하면 해당 가격으로 정렬됩니다.",
    compareTitle: "나란히 비교",
    compareHint: "최대 3개 모델까지 비교를 선택하면 나란히 볼 수 있습니다.",
    sampleWorkload: "예시 워크로드: 입력 10,000 + 출력 2,000 토큰",
    sampleCost: "예시 비용",
    context: "컨텍스트",
    pricesAsOf: (date: string) => `${date} 기준 가격. 출처:`,
    maxCompare: "최대 3개 모델까지 비교할 수 있습니다. 먼저 하나를 해제하세요.",
  },
  "zh-Hans": {
    compare: "比较",
    provider: "提供商",
    model: "模型",
    input: "输入 $/MTok",
    output: "输出 $/MTok",
    cached: "缓存输入 $/MTok",
    notes: "备注",
    sortHint: "点击“输入”或“输出”表头即可按该价格排序。",
    compareTitle: "并排比较",
    compareHint: "在最多 3 个模型上勾选“比较”，即可并排查看。",
    sampleWorkload: "示例负载：10,000 输入 + 2,000 输出 token",
    sampleCost: "示例费用",
    context: "上下文",
    pricesAsOf: (date: string) => `价格截至 ${date}。来源：`,
    maxCompare: "最多可比较 3 个模型。请先取消勾选一个。",
  },
  "zh-Hant": {
    compare: "比較",
    provider: "供應商",
    model: "模型",
    input: "輸入 $/MTok",
    output: "輸出 $/MTok",
    cached: "快取輸入 $/MTok",
    notes: "備註",
    sortHint: "點擊「輸入」或「輸出」標頭即可按該價格排序。",
    compareTitle: "並排比較",
    compareHint: "在最多 3 個模型上勾選「比較」，即可並排查看。",
    sampleWorkload: "範例負載：10,000 輸入 + 2,000 輸出 token",
    sampleCost: "範例費用",
    context: "上下文",
    pricesAsOf: (date: string) => `價格截至 ${date}。來源：`,
    maxCompare: "最多可比較 3 個模型。請先取消勾選一個。",
  },
  hi: {
    compare: "तुलना करें",
    provider: "प्रदाता",
    model: "मॉडल",
    input: "इनपुट $/MTok",
    output: "आउटपुट $/MTok",
    cached: "कैश किया इनपुट $/MTok",
    notes: "टिप्पणियाँ",
    sortHint: "उस कीमत के अनुसार क्रमबद्ध करने के लिए इनपुट या आउटपुट हेडर पर क्लिक करें।",
    compareTitle: "आमने-सामने तुलना",
    compareHint: "अधिकतम 3 मॉडल पर तुलना चुनें ताकि वे आमने-सामने दिखें।",
    sampleWorkload: "नमूना वर्कलोड: 10,000 इनपुट + 2,000 आउटपुट टोकन",
    sampleCost: "नमूना लागत",
    context: "संदर्भ",
    pricesAsOf: (date: string) => `${date} तक की कीमतें। स्रोत:`,
    maxCompare: "आप अधिकतम 3 मॉडल की तुलना कर सकते हैं। पहले एक को अनचेक करें।",
  },
  ar: {
    compare: "مقارنة",
    provider: "المزوّد",
    model: "النموذج",
    input: "الإدخال $/MTok",
    output: "الإخراج $/MTok",
    cached: "الإدخال المخزّن مؤقتًا $/MTok",
    notes: "ملاحظات",
    sortHint: "انقر على عنوان الإدخال أو الإخراج للفرز حسب ذلك السعر.",
    compareTitle: "مقارنة جنبًا إلى جنب",
    compareHint: "حدّد «مقارنة» على ما يصل إلى 3 نماذج لعرضها جنبًا إلى جنب.",
    sampleWorkload: "حمل عمل نموذجي: 10,000 رمز إدخال + 2,000 رمز إخراج",
    sampleCost: "التكلفة النموذجية",
    context: "السياق",
    pricesAsOf: (date: string) => `الأسعار اعتبارًا من ${date}. المصادر:`,
    maxCompare: "يمكنك مقارنة 3 نماذج كحد أقصى. ألغِ تحديد نموذج أولًا.",
  },
  id: {
    compare: "Bandingkan",
    provider: "Penyedia",
    model: "Model",
    input: "Masukan $/MTok",
    output: "Keluaran $/MTok",
    cached: "Masukan dalam cache $/MTok",
    notes: "Catatan",
    sortHint: "Klik header Masukan atau Keluaran untuk mengurutkan berdasarkan harga tersebut.",
    compareTitle: "Perbandingan berdampingan",
    compareHint: "Centang Bandingkan pada hingga 3 model untuk melihatnya berdampingan.",
    sampleWorkload: "Beban contoh: 10,000 token input + 2,000 token output",
    sampleCost: "Biaya contoh",
    context: "Konteks",
    pricesAsOf: (date: string) => `Harga per ${date}. Sumber:`,
    maxCompare: "Anda dapat membandingkan maksimal 3 model. Hapus centang satu terlebih dahulu.",
  },
} as const;

/** Localized overrides for the free-text notes in pricing.ts, keyed by model id. Falls back to the pricing.ts string. */
const NOTE_OVERRIDES: Record<string, Record<Locale, string>> = {
  "claude-haiku-5.5": {
    en: "Tiered: prompts over 100k tokens cost $0.50 input / $2.50 output per MTok",
    ja: "段階制：100kトークンを超えるプロンプトは 100万トークンあたり入力 $0.50 / 出力 $2.50",
    es: "Por niveles: los prompts de más de 100k tokens cuestan $0.50 de entrada / $2.50 de salida por MTok",
    fr: "Par paliers : les prompts de plus de 100k tokens coûtent $0.50 en entrée / $2.50 en sortie par MTok",
    de: "Gestaffelt: Prompts über 100k Tokens kosten $0.50 Eingabe / $2.50 Ausgabe pro MTok",
    "pt-BR": "Em níveis: prompts com mais de 100k tokens custam $0.50 de entrada / $2.50 de saída por MTok",
    ko: "단계별 요금: 100k 토큰을 초과하는 프롬프트는 MTok당 입력 $0.50 / 출력 $2.50",
    "zh-Hans": "分级计价：超过 100k token 的提示按每 MTok 输入 $0.50 / 输出 $2.50 计费",
    "zh-Hant": "分級計價：超過 100k token 的提示按每 MTok 輸入 $0.50 / 輸出 $2.50 計費",
    hi: "स्तरीय: 100k टोकन से अधिक के प्रॉम्प्ट की लागत प्रति MTok इनपुट $0.50 / आउटपुट $2.50 है",
    ar: "متدرّج: المطالبات التي تتجاوز 100k رمز تكلّف $0.50 للإدخال / $2.50 للإخراج لكل MTok",
    id: "Bertingkat: prompt di atas 100k token dikenakan biaya input $0.50 / output $2.50 per MTok",
  },
  "gemini-4-carbon": {
    en: "Scheduled change: $4.00 input / $20.00 output from December 1, 2026",
    ja: "変更予定：2026年12月1日から入力 $4.00 / 出力 $20.00",
    es: "Cambio programado: $4.00 de entrada / $20.00 de salida desde el 1 de diciembre de 2026",
    fr: "Changement programmé : $4.00 en entrée / $20.00 en sortie à partir du 1er décembre 2026",
    de: "Geplante Änderung: $4.00 Eingabe / $20.00 Ausgabe ab 1. Dezember 2026",
    "pt-BR": "Alteração programada: $4.00 de entrada / $20.00 de saída a partir de 1º de dezembro de 2026",
    ko: "변경 예정: 2026년 12월 1일부터 입력 $4.00 / 출력 $20.00",
    "zh-Hans": "计划变更：自 2026 年 12 月 1 日起，输入 $4.00 / 输出 $20.00",
    "zh-Hant": "預定變更：自 2026 年 12 月 1 日起，輸入 $4.00 / 輸出 $20.00",
    hi: "निर्धारित परिवर्तन: 1 दिसंबर 2026 से इनपुट $4.00 / आउटपुट $20.00",
    ar: "تغيير مجدول: $4.00 للإدخال / $20.00 للإخراج اعتبارًا من 1 ديسمبر 2026",
    id: "Perubahan terjadwal: input $4.00 / output $20.00 mulai 1 Desember 2026",
  },
  "gemini-4-argon": {
    en: "Scheduled change: $4.00 input / $20.00 output from December 1, 2026",
    ja: "変更予定：2026年12月1日から入力 $4.00 / 出力 $20.00",
    es: "Cambio programado: $4.00 de entrada / $20.00 de salida desde el 1 de diciembre de 2026",
    fr: "Changement programmé : $4.00 en entrée / $20.00 en sortie à partir du 1er décembre 2026",
    de: "Geplante Änderung: $4.00 Eingabe / $20.00 Ausgabe ab 1. Dezember 2026",
    "pt-BR": "Alteração programada: $4.00 de entrada / $20.00 de saída a partir de 1º de dezembro de 2026",
    ko: "변경 예정: 2026년 12월 1일부터 입력 $4.00 / 출력 $20.00",
    "zh-Hans": "计划变更：自 2026 年 12 月 1 日起，输入 $4.00 / 输出 $20.00",
    "zh-Hant": "預定變更：自 2026 年 12 月 1 日起，輸入 $4.00 / 輸出 $20.00",
    hi: "निर्धारित परिवर्तन: 1 दिसंबर 2026 से इनपुट $4.00 / आउटपुट $20.00",
    ar: "تغيير مجدول: $4.00 للإدخال / $20.00 للإخراج اعتبارًا من 1 ديسمبر 2026",
    id: "Perubahan terjadwal: input $4.00 / output $20.00 mulai 1 Desember 2026",
  },
};

/** Localized overrides for CONTEXT_NOTES in pricing.ts, keyed by model id. Falls back to the pricing.ts string. */
const CONTEXT_OVERRIDES: Record<string, Record<Locale, string>> = {
  "claude-fable-5.2": {
    en: "1M token context window (per Anthropic docs, 2026-11-16)",
    ja: "100万トークンのコンテキストウィンドウ（Anthropic ドキュメントによる、2026-11-16）",
    es: "Ventana de contexto de 1M de tokens (según la documentación de Anthropic, 2026-11-16)",
    fr: "Fenêtre de contexte de 1M de tokens (selon la documentation d'Anthropic, 2026-11-16)",
    de: "1M-Token-Kontextfenster (laut Anthropic-Dokumentation, 2026-11-16)",
    "pt-BR": "Janela de contexto de 1M de tokens (conforme a documentação da Anthropic, 2026-11-16)",
    ko: "1M 토큰 컨텍스트 윈도우 (Anthropic 문서 기준, 2026-11-16)",
    "zh-Hans": "1M token 上下文窗口（依据 Anthropic 文档，2026-11-16）",
    "zh-Hant": "1M token 上下文視窗（依據 Anthropic 文件，2026-11-16）",
    hi: "1M टोकन संदर्भ विंडो (Anthropic दस्तावेज़ों के अनुसार, 2026-11-16)",
    ar: "نافذة سياق بسعة 1M رمز (وفق وثائق Anthropic، 2026-11-16)",
    id: "Jendela konteks 1M token (menurut dokumentasi Anthropic, 2026-11-16)",
  },
  "claude-opus-5.5": {
    en: "1M token context window (per Anthropic docs, 2026-11-16)",
    ja: "100万トークンのコンテキストウィンドウ（Anthropic ドキュメントによる、2026-11-16）",
    es: "Ventana de contexto de 1M de tokens (según la documentación de Anthropic, 2026-11-16)",
    fr: "Fenêtre de contexte de 1M de tokens (selon la documentation d'Anthropic, 2026-11-16)",
    de: "1M-Token-Kontextfenster (laut Anthropic-Dokumentation, 2026-11-16)",
    "pt-BR": "Janela de contexto de 1M de tokens (conforme a documentação da Anthropic, 2026-11-16)",
    ko: "1M 토큰 컨텍스트 윈도우 (Anthropic 문서 기준, 2026-11-16)",
    "zh-Hans": "1M token 上下文窗口（依据 Anthropic 文档，2026-11-16）",
    "zh-Hant": "1M token 上下文視窗（依據 Anthropic 文件，2026-11-16）",
    hi: "1M टोकन संदर्भ विंडो (Anthropic दस्तावेज़ों के अनुसार, 2026-11-16)",
    ar: "نافذة سياق بسعة 1M رمز (وفق وثائق Anthropic، 2026-11-16)",
    id: "Jendela konteks 1M token (menurut dokumentasi Anthropic, 2026-11-16)",
  },
  "claude-sonnet-5.5": {
    en: "1M token context window (per Anthropic docs, 2026-11-16)",
    ja: "100万トークンのコンテキストウィンドウ（Anthropic ドキュメントによる、2026-11-16）",
    es: "Ventana de contexto de 1M de tokens (según la documentación de Anthropic, 2026-11-16)",
    fr: "Fenêtre de contexte de 1M de tokens (selon la documentation d'Anthropic, 2026-11-16)",
    de: "1M-Token-Kontextfenster (laut Anthropic-Dokumentation, 2026-11-16)",
    "pt-BR": "Janela de contexto de 1M de tokens (conforme a documentação da Anthropic, 2026-11-16)",
    ko: "1M 토큰 컨텍스트 윈도우 (Anthropic 문서 기준, 2026-11-16)",
    "zh-Hans": "1M token 上下文窗口（依据 Anthropic 文档，2026-11-16）",
    "zh-Hant": "1M token 上下文視窗（依據 Anthropic 文件，2026-11-16）",
    hi: "1M टोकन संदर्भ विंडो (Anthropic दस्तावेज़ों के अनुसार, 2026-11-16)",
    ar: "نافذة سياق بسعة 1M رمز (وفق وثائق Anthropic، 2026-11-16)",
    id: "Jendela konteks 1M token (menurut dokumentasi Anthropic, 2026-11-16)",
  },
  "claude-sonnet-4.6": {
    en: "1M token context window (per Anthropic docs, 2026-11-16)",
    ja: "100万トークンのコンテキストウィンドウ（Anthropic ドキュメントによる、2026-11-16）",
    es: "Ventana de contexto de 1M de tokens (según la documentación de Anthropic, 2026-11-16)",
    fr: "Fenêtre de contexte de 1M de tokens (selon la documentation d'Anthropic, 2026-11-16)",
    de: "1M-Token-Kontextfenster (laut Anthropic-Dokumentation, 2026-11-16)",
    "pt-BR": "Janela de contexto de 1M de tokens (conforme a documentação da Anthropic, 2026-11-16)",
    ko: "1M 토큰 컨텍스트 윈도우 (Anthropic 문서 기준, 2026-11-16)",
    "zh-Hans": "1M token 上下文窗口（依据 Anthropic 文档，2026-11-16）",
    "zh-Hant": "1M token 上下文視窗（依據 Anthropic 文件，2026-11-16）",
    hi: "1M टोकन संदर्भ विंडो (Anthropic दस्तावेज़ों के अनुसार, 2026-11-16)",
    ar: "نافذة سياق بسعة 1M رمز (وفق وثائق Anthropic، 2026-11-16)",
    id: "Jendela konteks 1M token (menurut dokumentasi Anthropic, 2026-11-16)",
  },
};

type SortKey = "input" | "output";

export default function ModelCompare({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [sortKey, setSortKey] = useState<SortKey>("input");
  const [ascending, setAscending] = useState(true);
  const [selected, setSelected] = useState<string[]>([]);
  const [warned, setWarned] = useState(false);

  const localizedNote = (m: ModelPrice): string | undefined =>
    m.note ? (NOTE_OVERRIDES[m.id]?.[locale] ?? m.note) : undefined;
  const localizedContext = (id: string): string | undefined =>
    CONTEXT_NOTES[id] ? (CONTEXT_OVERRIDES[id]?.[locale] ?? CONTEXT_NOTES[id]) : undefined;

  const rows = useMemo(() => {
    const list = [...MODEL_PRICES];
    const key = sortKey === "input" ? "inputPerMTok" : "outputPerMTok";
    list.sort((a, b) => (ascending ? a[key] - b[key] : b[key] - a[key]));
    return list;
  }, [sortKey, ascending]);

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) {
      setAscending((v) => !v);
    } else {
      setSortKey(key);
      setAscending(true);
    }
  };

  const toggleSelect = (id: string, checked: boolean) => {
    setWarned(false);
    if (checked) {
      if (selected.length >= 3) {
        setWarned(true);
        return;
      }
      setSelected([...selected, id]);
    } else {
      setSelected(selected.filter((x) => x !== id));
    }
  };

  const compared: ModelPrice[] = selected
    .map((id) => MODEL_PRICES.find((m) => m.id === id))
    .filter((m): m is ModelPrice => m !== undefined);

  return (
    <div>
      <p className="yt-muted">{s.sortHint}</p>
      <div style={{ overflowX: "auto" }}>
        <table className="yt-table">
          <thead>
            <tr>
              <th>{s.compare}</th>
              <th>{s.provider}</th>
              <th>{s.model}</th>
              <th>
                <Button onClick={() => toggleSort("input")}>
                  {s.input}
                  {sortKey === "input" ? (ascending ? " ↑" : " ↓") : ""}
                </Button>
              </th>
              <th>
                <Button onClick={() => toggleSort("output")}>
                  {s.output}
                  {sortKey === "output" ? (ascending ? " ↑" : " ↓") : ""}
                </Button>
              </th>
              <th>{s.cached}</th>
              <th>{s.notes}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((m) => {
              const noteText = localizedNote(m);
              const contextText = localizedContext(m.id);
              return (
                <tr key={m.id}>
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`${s.compare}: ${m.name}`}
                      checked={selected.includes(m.id)}
                      onChange={(e) => toggleSelect(m.id, e.target.checked)}
                    />
                  </td>
                  <td>{m.provider}</td>
                  <td>{m.name}</td>
                  <td>{m.inputPerMTok.toFixed(2)}</td>
                  <td>{m.outputPerMTok.toFixed(2)}</td>
                  <td>{m.cachedInputPerMTok === null ? "—" : m.cachedInputPerMTok.toFixed(2)}</td>
                  <td>
                    {noteText ?? ""}
                    {contextText ? (
                      <span>
                        {noteText ? " " : ""}
                        {contextText}
                      </span>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {warned && (
        <p className="yt-error" role="alert">
          {s.maxCompare}
        </p>
      )}

      <h3>{s.compareTitle}</h3>
      {compared.length === 0 ? (
        <p className="yt-muted">{s.compareHint}</p>
      ) : (
        <>
          <p className="yt-muted">{s.sampleWorkload}</p>
          <div className="yt-grid">
            {compared.map((m) => {
              const noteText = localizedNote(m);
              const contextText = localizedContext(m.id);
              return (
                <div className="yt-card" key={m.id}>
                  <strong>
                    {m.provider} — {m.name}
                  </strong>
                  <dl>
                    <dt className="yt-muted">{s.input}</dt>
                    <dd>{m.inputPerMTok.toFixed(2)}</dd>
                    <dt className="yt-muted">{s.output}</dt>
                    <dd>{m.outputPerMTok.toFixed(2)}</dd>
                    <dt className="yt-muted">{s.cached}</dt>
                    <dd>{m.cachedInputPerMTok === null ? "—" : m.cachedInputPerMTok.toFixed(2)}</dd>
                    <dt className="yt-muted">{s.sampleCost}</dt>
                    <dd>
                      <strong>{formatUsd(computeCost(m, 10_000, 2_000))}</strong>
                    </dd>
                    {contextText && (
                      <>
                        <dt className="yt-muted">{s.context}</dt>
                        <dd>{contextText}</dd>
                      </>
                    )}
                    {noteText && (
                      <>
                        <dt className="yt-muted">{s.notes}</dt>
                        <dd>{noteText}</dd>
                      </>
                    )}
                  </dl>
                </div>
              );
            })}
          </div>
        </>
      )}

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
