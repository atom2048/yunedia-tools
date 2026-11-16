import { useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";

interface Preset {
  id: string;
  name: string;
  paramsB: number;
  layers: number;
  kvHeads: number;
  headDim: number;
}

const PRESETS: Preset[] = [
  { id: "llama-8b", name: "Llama 3.1 8B", paramsB: 8.0, layers: 32, kvHeads: 8, headDim: 128 },
  { id: "llama-70b", name: "Llama 3.1 70B", paramsB: 70.6, layers: 80, kvHeads: 8, headDim: 128 },
  { id: "llama-405b", name: "Llama 3.1 405B", paramsB: 405, layers: 126, kvHeads: 8, headDim: 128 },
  { id: "qwen-7b", name: "Qwen2.5 7B", paramsB: 7.6, layers: 28, kvHeads: 4, headDim: 128 },
  { id: "qwen-32b", name: "Qwen2.5 32B", paramsB: 32.5, layers: 64, kvHeads: 8, headDim: 128 },
  { id: "mistral-7b", name: "Mistral 7B", paramsB: 7.3, layers: 32, kvHeads: 8, headDim: 128 },
];

const QUANTS = [
  { id: "fp32", bytes: 4 },
  { id: "fp16", bytes: 2 },
  { id: "int8", bytes: 1 },
  { id: "int4", bytes: 0.5 },
] as const;

const GPU_TIERS = [8, 12, 16, 24, 32, 48, 80];

const STR = {
  en: {
    preset: "Preset (public config values, approximate — all fields stay editable)",
    custom: "Custom",
    params: "Total parameters (billions)",
    quant: "Quantization",
    quantFp32: "FP32 (4 bytes)",
    quantFp16: "FP16 / BF16 (2 bytes)",
    quantInt8: "INT8 (1 byte)",
    quantInt4: "INT4 (0.5 bytes)",
    context: "Context length (tokens)",
    batch: "Batch size (sequences)",
    layers: "Layers",
    kvHeads: "KV heads",
    headDim: "Head dimension",
    overhead: "Overhead allowance (%)",
    overheadHint: "Covers activations, CUDA context and fragmentation. A rough allowance, not a measurement.",
    weights: "Weights",
    kv: "KV cache",
    total: "Total (with overhead)",
    fits: (gb: number) => `Fits within ${gb} GB of VRAM`,
    tooBig: "Larger than 80 GB: needs multiple GPUs or a smaller configuration.",
    kvNote: "KV cache elements use FP16 (2 bytes) unless FP32 is selected, matching common inference defaults.",
    formula:
      "KV cache bytes = 2 (K and V) × layers × KV heads × head dim × context × batch × bytes per element. Weights = parameters × bytes per parameter.",
  },
  ja: {
    preset: "プリセット（公開されている構成値、近似 — 全項目は編集可能）",
    custom: "カスタム",
    params: "総パラメータ数（10億単位）",
    quant: "量子化",
    quantFp32: "FP32（4バイト）",
    quantFp16: "FP16 / BF16（2バイト）",
    quantInt8: "INT8（1バイト）",
    quantInt4: "INT4（0.5バイト）",
    context: "コンテキスト長（トークン）",
    batch: "バッチサイズ（シーケンス数）",
    layers: "層数",
    kvHeads: "KVヘッド数",
    headDim: "ヘッド次元",
    overhead: "オーバーヘッド余裕（%）",
    overheadHint: "活性化、CUDAコンテキスト、断片化のための余裕。実測値ではなく粗い見積もり。",
    weights: "重み",
    kv: "KVキャッシュ",
    total: "合計（オーバーヘッド込み）",
    fits: (gb: number) => `${gb} GB の VRAM に収まる`,
    tooBig: "80 GB を超える：複数GPUか、より小さい構成が必要。",
    kvNote: "KVキャッシュの要素は、FP32を選ばない限り一般的な推論の既定に合わせて FP16（2バイト）で計算する。",
    formula:
      "KVキャッシュのバイト数 = 2（KとV）× 層数 × KVヘッド数 × ヘッド次元 × コンテキスト × バッチ × 要素バイト数。重み = パラメータ数 × パラメータあたりバイト数。",
  },
  es: {
    preset: "Preajuste (valores de configuración públicos, aproximados: todos los campos se pueden editar)",
    custom: "Personalizado",
    params: "Parámetros totales (miles de millones)",
    quant: "Cuantización",
    quantFp32: "FP32 (4 bytes)",
    quantFp16: "FP16 / BF16 (2 bytes)",
    quantInt8: "INT8 (1 byte)",
    quantInt4: "INT4 (0.5 bytes)",
    context: "Longitud de contexto (tokens)",
    batch: "Tamaño de lote (secuencias)",
    layers: "Capas",
    kvHeads: "Cabezales KV",
    headDim: "Dimensión de cabezal",
    overhead: "Margen adicional (%)",
    overheadHint: "Cubre activaciones, contexto CUDA y fragmentación. Es un margen aproximado, no una medición.",
    weights: "Pesos",
    kv: "Caché KV",
    total: "Total (con margen)",
    fits: (gb: number) => `Cabe en ${gb} GB de VRAM`,
    tooBig: "Más de 80 GB: requiere varias GPU o una configuración más pequeña.",
    kvNote: "Los elementos de la caché KV usan FP16 (2 bytes) salvo que se seleccione FP32, como en los valores predeterminados habituales de inferencia.",
    formula:
      "Bytes de caché KV = 2 (K y V) × capas × cabezales KV × dimensión de cabezal × contexto × lote × bytes por elemento. Pesos = parámetros × bytes por parámetro.",
  },
  fr: {
    preset: "Préréglage (valeurs de configuration publiques, approximatives — tous les champs restent modifiables)",
    custom: "Personnalisé",
    params: "Nombre total de paramètres (en milliards)",
    quant: "Quantification",
    quantFp32: "FP32 (4 octets)",
    quantFp16: "FP16 / BF16 (2 octets)",
    quantInt8: "INT8 (1 octet)",
    quantInt4: "INT4 (0.5 octet)",
    context: "Longueur de contexte (tokens)",
    batch: "Taille de lot (séquences)",
    layers: "Couches",
    kvHeads: "Têtes KV",
    headDim: "Dimension de tête",
    overhead: "Marge supplémentaire (%)",
    overheadHint: "Couvre les activations, le contexte CUDA et la fragmentation. C'est une marge approximative, pas une mesure.",
    weights: "Poids",
    kv: "Cache KV",
    total: "Total (marge incluse)",
    fits: (gb: number) => `Tient dans ${gb} GB de VRAM`,
    tooBig: "Plus de 80 GB : plusieurs GPU ou une configuration plus petite sont nécessaires.",
    kvNote: "Les éléments du cache KV utilisent FP16 (2 octets) sauf si FP32 est sélectionné, conformément aux valeurs par défaut courantes d'inférence.",
    formula:
      "Octets du cache KV = 2 (K et V) × couches × têtes KV × dimension de tête × contexte × lot × octets par élément. Poids = paramètres × octets par paramètre.",
  },
  de: {
    preset: "Voreinstellung (öffentliche Konfigurationswerte, ungefähr — alle Felder bleiben bearbeitbar)",
    custom: "Benutzerdefiniert",
    params: "Gesamtparameter (Milliarden)",
    quant: "Quantisierung",
    quantFp32: "FP32 (4 Byte)",
    quantFp16: "FP16 / BF16 (2 Byte)",
    quantInt8: "INT8 (1 Byte)",
    quantInt4: "INT4 (0.5 Byte)",
    context: "Kontextlänge (Tokens)",
    batch: "Batch-Größe (Sequenzen)",
    layers: "Schichten",
    kvHeads: "KV-Heads",
    headDim: "Head-Dimension",
    overhead: "Overhead-Spielraum (%)",
    overheadHint: "Deckt Aktivierungen, CUDA-Kontext und Fragmentierung ab. Ein grober Spielraum, keine Messung.",
    weights: "Gewichte",
    kv: "KV-Cache",
    total: "Gesamt (mit Overhead)",
    fits: (gb: number) => `Passt in ${gb} GB VRAM`,
    tooBig: "Größer als 80 GB: Mehrere GPUs oder eine kleinere Konfiguration erforderlich.",
    kvNote: "KV-Cache-Elemente verwenden FP16 (2 Byte), sofern nicht FP32 ausgewählt ist, entsprechend den üblichen Inferenz-Standards.",
    formula:
      "KV-Cache-Bytes = 2 (K und V) × Schichten × KV-Heads × Head-Dimension × Kontext × Batch × Bytes pro Element. Gewichte = Parameter × Bytes pro Parameter.",
  },
  "pt-BR": {
    preset: "Predefinição (valores de configuração públicos, aproximados — todos os campos continuam editáveis)",
    custom: "Personalizado",
    params: "Total de parâmetros (bilhões)",
    quant: "Quantização",
    quantFp32: "FP32 (4 bytes)",
    quantFp16: "FP16 / BF16 (2 bytes)",
    quantInt8: "INT8 (1 byte)",
    quantInt4: "INT4 (0.5 bytes)",
    context: "Comprimento de contexto (tokens)",
    batch: "Tamanho do lote (sequências)",
    layers: "Camadas",
    kvHeads: "Cabeças KV",
    headDim: "Dimensão da cabeça",
    overhead: "Margem adicional (%)",
    overheadHint: "Cobre ativações, contexto CUDA e fragmentação. É uma margem aproximada, não uma medição.",
    weights: "Pesos",
    kv: "Cache KV",
    total: "Total (com margem)",
    fits: (gb: number) => `Cabe em ${gb} GB de VRAM`,
    tooBig: "Maior que 80 GB: requer várias GPUs ou uma configuração menor.",
    kvNote: "Os elementos do cache KV usam FP16 (2 bytes), a menos que FP32 seja selecionado, seguindo os padrões comuns de inferência.",
    formula:
      "Bytes do cache KV = 2 (K e V) × camadas × cabeças KV × dimensão da cabeça × contexto × lote × bytes por elemento. Pesos = parâmetros × bytes por parâmetro.",
  },
  ko: {
    preset: "프리셋 (공개 구성 값, 근사치 — 모든 필드는 편집 가능)",
    custom: "사용자 지정",
    params: "총 파라미터 수 (10억 단위)",
    quant: "양자화",
    quantFp32: "FP32 (4바이트)",
    quantFp16: "FP16 / BF16 (2바이트)",
    quantInt8: "INT8 (1바이트)",
    quantInt4: "INT4 (0.5바이트)",
    context: "컨텍스트 길이 (토큰)",
    batch: "배치 크기 (시퀀스 수)",
    layers: "레이어 수",
    kvHeads: "KV 헤드 수",
    headDim: "헤드 차원",
    overhead: "오버헤드 여유 (%)",
    overheadHint: "활성화, CUDA 컨텍스트, 단편화를 위한 여유입니다. 측정값이 아닌 대략적인 여유입니다.",
    weights: "가중치",
    kv: "KV 캐시",
    total: "합계 (오버헤드 포함)",
    fits: (gb: number) => `${gb} GB VRAM 안에 들어갑니다`,
    tooBig: "80 GB 초과: 여러 GPU 또는 더 작은 구성이 필요합니다.",
    kvNote: "KV 캐시 요소는 FP32를 선택하지 않는 한 일반적인 추론 기본값에 맞춰 FP16(2바이트)으로 계산합니다.",
    formula:
      "KV 캐시 바이트 = 2 (K와 V) × 레이어 × KV 헤드 × 헤드 차원 × 컨텍스트 × 배치 × 요소당 바이트. 가중치 = 파라미터 × 파라미터당 바이트.",
  },
  "zh-Hans": {
    preset: "预设（公开配置值，近似值 — 所有字段均可编辑）",
    custom: "自定义",
    params: "总参数量（十亿）",
    quant: "量化",
    quantFp32: "FP32（4 字节）",
    quantFp16: "FP16 / BF16（2 字节）",
    quantInt8: "INT8（1 字节）",
    quantInt4: "INT4（0.5 字节）",
    context: "上下文长度（token）",
    batch: "批大小（序列数）",
    layers: "层数",
    kvHeads: "KV 头数",
    headDim: "头维度",
    overhead: "额外开销余量（%）",
    overheadHint: "用于激活、CUDA 上下文和碎片的余量。这是粗略余量，不是实测值。",
    weights: "权重",
    kv: "KV 缓存",
    total: "总计（含余量）",
    fits: (gb: number) => `可放入 ${gb} GB VRAM`,
    tooBig: "超过 80 GB：需要多块 GPU 或更小的配置。",
    kvNote: "除非选择 FP32，KV 缓存元素按 FP16（2 字节）计算，与常见的推理默认值一致。",
    formula:
      "KV 缓存字节数 = 2（K 和 V）× 层数 × KV 头数 × 头维度 × 上下文 × 批大小 × 每元素字节数。权重 = 参数量 × 每参数字节数。",
  },
  "zh-Hant": {
    preset: "預設（公開設定值，近似值 — 所有欄位均可編輯）",
    custom: "自訂",
    params: "總參數量（十億）",
    quant: "量化",
    quantFp32: "FP32（4 位元組）",
    quantFp16: "FP16 / BF16（2 位元組）",
    quantInt8: "INT8（1 位元組）",
    quantInt4: "INT4（0.5 位元組）",
    context: "上下文長度（token）",
    batch: "批次大小（序列數）",
    layers: "層數",
    kvHeads: "KV 頭數",
    headDim: "頭維度",
    overhead: "額外開銷餘量（%）",
    overheadHint: "用於啟用、CUDA 上下文和碎片的餘量。這是粗略餘量，不是實測值。",
    weights: "權重",
    kv: "KV 快取",
    total: "總計（含餘量）",
    fits: (gb: number) => `可放入 ${gb} GB VRAM`,
    tooBig: "超過 80 GB：需要多塊 GPU 或更小的設定。",
    kvNote: "除非選擇 FP32，KV 快取元素按 FP16（2 位元組）計算，與常見的推論預設值一致。",
    formula:
      "KV 快取位元組數 = 2（K 和 V）× 層數 × KV 頭數 × 頭維度 × 上下文 × 批次 × 每元素位元組數。權重 = 參數量 × 每參數位元組數。",
  },
  hi: {
    preset: "प्रीसेट (सार्वजनिक कॉन्फ़िग मान, अनुमानित — सभी फ़ील्ड संपादन योग्य रहते हैं)",
    custom: "कस्टम",
    params: "कुल पैरामीटर (अरब में)",
    quant: "क्वांटाइज़ेशन",
    quantFp32: "FP32 (4 बाइट)",
    quantFp16: "FP16 / BF16 (2 बाइट)",
    quantInt8: "INT8 (1 बाइट)",
    quantInt4: "INT4 (0.5 बाइट)",
    context: "संदर्भ लंबाई (टोकन)",
    batch: "बैच आकार (सीक्वेंस)",
    layers: "परतें",
    kvHeads: "KV हेड",
    headDim: "हेड आयाम",
    overhead: "ओवरहेड छूट (%)",
    overheadHint: "एक्टिवेशन, CUDA संदर्भ और फ़्रैगमेंटेशन को कवर करता है। यह एक मोटा अनुमान है, माप नहीं।",
    weights: "वज़न",
    kv: "KV कैश",
    total: "कुल (ओवरहेड सहित)",
    fits: (gb: number) => `${gb} GB VRAM में फिट होता है`,
    tooBig: "80 GB से बड़ा: कई GPU या छोटा कॉन्फ़िगरेशन चाहिए।",
    kvNote: "KV कैश तत्व FP32 चुने जाने तक FP16 (2 बाइट) का उपयोग करते हैं, जो सामान्य अनुमान डिफ़ॉल्ट से मेल खाता है।",
    formula:
      "KV कैश बाइट = 2 (K और V) × परतें × KV हेड × हेड आयाम × संदर्भ × बैच × प्रति तत्व बाइट। वज़न = पैरामीटर × प्रति पैरामीटर बाइट।",
  },
  ar: {
    preset: "إعداد مسبق (قيم تكوين عامة، تقريبية — تبقى جميع الحقول قابلة للتحرير)",
    custom: "مخصص",
    params: "إجمالي المعلمات (بالمليارات)",
    quant: "التكميم",
    quantFp32: "FP32 (4 بايت)",
    quantFp16: "FP16 / BF16 (2 بايت)",
    quantInt8: "INT8 (1 بايت)",
    quantInt4: "INT4 (0.5 بايت)",
    context: "طول السياق (الرموز)",
    batch: "حجم الدفعة (التسلسلات)",
    layers: "الطبقات",
    kvHeads: "رؤوس KV",
    headDim: "بُعد الرأس",
    overhead: "هامش إضافي (%)",
    overheadHint: "يغطي التنشيطات وسياق CUDA والتجزئة. هذا هامش تقريبي، وليس قياسًا.",
    weights: "الأوزان",
    kv: "ذاكرة KV المؤقتة",
    total: "المجموع (مع الهامش)",
    fits: (gb: number) => `يناسب ${gb} GB من VRAM`,
    tooBig: "أكبر من 80 GB: يتطلب عدة وحدات GPU أو تكوينًا أصغر.",
    kvNote: "تستخدم عناصر ذاكرة KV المؤقتة FP16 (2 بايت) ما لم يتم اختيار FP32، بما يتوافق مع إعدادات الاستدلال الشائعة.",
    formula:
      "بايت ذاكرة KV المؤقتة = 2 (K وV) × الطبقات × رؤوس KV × بُعد الرأس × السياق × الدفعة × البايت لكل عنصر. الأوزان = المعلمات × البايت لكل معلمة.",
  },
  id: {
    preset: "Preset (nilai konfigurasi publik, perkiraan — semua kolom tetap dapat diedit)",
    custom: "Kustom",
    params: "Total parameter (miliar)",
    quant: "Kuantisasi",
    quantFp32: "FP32 (4 byte)",
    quantFp16: "FP16 / BF16 (2 byte)",
    quantInt8: "INT8 (1 byte)",
    quantInt4: "INT4 (0.5 byte)",
    context: "Panjang konteks (token)",
    batch: "Ukuran batch (urutan)",
    layers: "Lapisan",
    kvHeads: "Head KV",
    headDim: "Dimensi head",
    overhead: "Cadangan overhead (%)",
    overheadHint: "Mencakup aktivasi, konteks CUDA, dan fragmentasi. Ini cadangan kasar, bukan pengukuran.",
    weights: "Bobot",
    kv: "Cache KV",
    total: "Total (dengan overhead)",
    fits: (gb: number) => `Muat dalam VRAM ${gb} GB`,
    tooBig: "Lebih besar dari 80 GB: memerlukan beberapa GPU atau konfigurasi yang lebih kecil.",
    kvNote: "Elemen cache KV menggunakan FP16 (2 byte) kecuali FP32 dipilih, sesuai default inferensi yang umum.",
    formula:
      "Byte cache KV = 2 (K dan V) × lapisan × head KV × dimensi head × konteks × batch × byte per elemen. Bobot = parameter × byte per parameter.",
  },
} as const;

function num(value: string, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export default function VramCalculator({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [presetId, setPresetId] = useState("llama-8b");
  const [paramsB, setParamsB] = useState("8");
  const [quantId, setQuantId] = useState<string>("fp16");
  const [context, setContext] = useState("8192");
  const [batch, setBatch] = useState("1");
  const [layers, setLayers] = useState("32");
  const [kvHeads, setKvHeads] = useState("8");
  const [headDim, setHeadDim] = useState("128");
  const [overhead, setOverhead] = useState("15");

  const quantLabel = (id: string): string => {
    if (id === "fp32") return s.quantFp32;
    if (id === "int8") return s.quantInt8;
    if (id === "int4") return s.quantInt4;
    return s.quantFp16;
  };

  const applyPreset = (id: string) => {
    setPresetId(id);
    const p = PRESETS.find((x) => x.id === id);
    if (!p) return;
    setParamsB(String(p.paramsB));
    setLayers(String(p.layers));
    setKvHeads(String(p.kvHeads));
    setHeadDim(String(p.headDim));
  };

  const result = useMemo(() => {
    const quant = QUANTS.find((q) => q.id === quantId) ?? QUANTS[1];
    const weightsBytes = num(paramsB, 0) * 1e9 * quant.bytes;
    const kvBytesPerElement = quant.id === "fp32" ? 4 : 2;
    const kvBytes =
      2 *
      num(layers, 0) *
      num(kvHeads, 0) *
      num(headDim, 0) *
      num(context, 0) *
      num(batch, 0) *
      kvBytesPerElement;
    const overheadFactor = 1 + num(overhead, 0) / 100;
    const totalBytes = (weightsBytes + kvBytes) * overheadFactor;
    const toGb = (b: number) => b / 1e9;
    const totalGb = toGb(totalBytes);
    const fitsTier = GPU_TIERS.find((t) => totalGb <= t) ?? null;
    return {
      weightsGb: toGb(weightsBytes),
      kvGb: toGb(kvBytes),
      totalGb,
      fitsTier,
    };
  }, [paramsB, quantId, layers, kvHeads, headDim, context, batch, overhead]);

  const field = (
    id: string,
    label: string,
    value: string,
    set: (v: string) => void,
    step?: string,
  ) => (
    <div>
      <label className="yt-label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className="yt-input"
        type="number"
        min={0}
        step={step}
        value={value}
        onChange={(e) => set(e.target.value)}
      />
    </div>
  );

  return (
    <div>
      <label className="yt-label" htmlFor="yt-vram-preset">
        {s.preset}
      </label>
      <select
        id="yt-vram-preset"
        className="yt-select"
        value={presetId}
        onChange={(e) => applyPreset(e.target.value)}
      >
        <option value="custom">{s.custom}</option>
        {PRESETS.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>

      <div className="yt-grid" style={{ marginTop: "12px" }}>
        {field("yt-vram-params", s.params, paramsB, (v) => { setParamsB(v); setPresetId("custom"); }, "0.1")}
        <div>
          <label className="yt-label" htmlFor="yt-vram-quant">
            {s.quant}
          </label>
          <select
            id="yt-vram-quant"
            className="yt-select"
            value={quantId}
            onChange={(e) => setQuantId(e.target.value)}
          >
            {QUANTS.map((q) => (
              <option key={q.id} value={q.id}>
                {quantLabel(q.id)}
              </option>
            ))}
          </select>
        </div>
        {field("yt-vram-context", s.context, context, setContext)}
        {field("yt-vram-batch", s.batch, batch, setBatch)}
        {field("yt-vram-layers", s.layers, layers, (v) => { setLayers(v); setPresetId("custom"); })}
        {field("yt-vram-kvheads", s.kvHeads, kvHeads, (v) => { setKvHeads(v); setPresetId("custom"); })}
        {field("yt-vram-headdim", s.headDim, headDim, (v) => { setHeadDim(v); setPresetId("custom"); })}
        {field("yt-vram-overhead", s.overhead, overhead, setOverhead)}
      </div>
      <p className="yt-muted">{s.overheadHint}</p>

      <div className="yt-grid" style={{ marginTop: "16px" }}>
        <div className="yt-card">
          <div className="yt-muted">{s.weights}</div>
          <div className="yt-big-display">{result.weightsGb.toFixed(2)} GB</div>
        </div>
        <div className="yt-card">
          <div className="yt-muted">{s.kv}</div>
          <div className="yt-big-display">{result.kvGb.toFixed(2)} GB</div>
        </div>
        <div className="yt-card">
          <div className="yt-muted">{s.total}</div>
          <div className="yt-big-display">{result.totalGb.toFixed(2)} GB</div>
        </div>
      </div>
      <p style={{ marginTop: "12px" }}>
        {result.fitsTier !== null ? (
          <span className="yt-badge">{s.fits(result.fitsTier)}</span>
        ) : (
          <span className="yt-error">{s.tooBig}</span>
        )}
      </p>
      <p className="yt-muted">{s.kvNote}</p>
      <p className="yt-muted">{s.formula}</p>
    </div>
  );
}
