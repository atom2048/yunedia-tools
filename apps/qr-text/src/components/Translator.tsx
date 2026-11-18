import { useCallback, useMemo, useRef, useState } from "react";
import { usePersistentState } from "@yunedia/state/react";
import { localeTag, type Locale } from "@yunedia/i18n";
import {
  OPUS_MODEL_DOWNLOADS,
  OPUS_SIZES_MEASURED_AT,
  RunGuard,
  formatBytes,
  translateParagraphs,
} from "../lib/translate-run";

/**
 * On-device translation with Transformers.js OPUS-MT models.
 *
 * The @huggingface/transformers runtime is loaded ONLY through a dynamic
 * import() inside the load handler below, so none of it ships in the
 * initial page bundle. Each supported pair is a separate Xenova OPUS-MT
 * model that downloads from Hugging Face on first use and is then cached
 * by the browser. Translation itself runs locally (WebAssembly, q8).
 *
 * Cancellation (Phase Q2, scaffolding in lib/translate-run.ts): the
 * text is translated chunk by chunk, and cancelling stops the loop
 * between chunks — remaining chunks are never started. The chunk call
 * already in flight cannot be interrupted; it finishes in the
 * background and its result is discarded. Cancelling during the model
 * download cannot abort the download either; the files stay cached
 * for the next run and the cancelled run is discarded. The UI copy
 * for the Cancel button says exactly this and never claims the
 * in-flight work stopped.
 */

const MAX_INPUT = 2000;

type LangCode = "en" | "ja" | "es" | "fr" | "de" | "ko" | "zh" | "pt" | "it";

const LANGS: { code: LangCode; names: { en: string; ja: string; es: string; fr: string; de: string; "pt-BR": string; ko: string; "zh-Hans": string; "zh-Hant": string; hi: string; ar: string; id: string } }[] = [
  { code: "en", names: { en: "English", ja: "英語", es: "inglés", fr: "anglais", de: "Englisch", "pt-BR": "inglês", ko: "영어", "zh-Hans": "英语", "zh-Hant": "英語", hi: "अंग्रेज़ी", ar: "الإنجليزية", id: "Inggris" } },
  { code: "ja", names: { en: "Japanese", ja: "日本語", es: "japonés", fr: "japonais", de: "Japanisch", "pt-BR": "japonês", ko: "일본어", "zh-Hans": "日语", "zh-Hant": "日語", hi: "जापानी", ar: "اليابانية", id: "Jepang" } },
  { code: "es", names: { en: "Spanish", ja: "スペイン語", es: "español", fr: "espagnol", de: "Spanisch", "pt-BR": "espanhol", ko: "스페인어", "zh-Hans": "西班牙语", "zh-Hant": "西班牙語", hi: "स्पेनिश", ar: "الإسبانية", id: "Spanyol" } },
  { code: "fr", names: { en: "French", ja: "フランス語", es: "francés", fr: "français", de: "Französisch", "pt-BR": "francês", ko: "프랑스어", "zh-Hans": "法语", "zh-Hant": "法語", hi: "फ़्रेंच", ar: "الفرنسية", id: "Prancis" } },
  { code: "de", names: { en: "German", ja: "ドイツ語", es: "alemán", fr: "allemand", de: "Deutsch", "pt-BR": "alemão", ko: "독일어", "zh-Hans": "德语", "zh-Hant": "德語", hi: "जर्मन", ar: "الألمانية", id: "Jerman" } },
  { code: "ko", names: { en: "Korean", ja: "韓国語", es: "coreano", fr: "coréen", de: "Koreanisch", "pt-BR": "coreano", ko: "한국어", "zh-Hans": "韩语", "zh-Hant": "韓語", hi: "कोरियाई", ar: "الكورية", id: "Korea" } },
  { code: "zh", names: { en: "Chinese", ja: "中国語", es: "chino", fr: "chinois", de: "Chinesisch", "pt-BR": "chinês", ko: "중국어", "zh-Hans": "中文", "zh-Hant": "中文", hi: "चीनी", ar: "الصينية", id: "Tionghoa" } },
  { code: "pt", names: { en: "Portuguese", ja: "ポルトガル語", es: "portugués", fr: "portugais", de: "Portugiesisch", "pt-BR": "português", ko: "포르투갈어", "zh-Hans": "葡萄牙语", "zh-Hant": "葡萄牙語", hi: "पुर्तगाली", ar: "البرتغالية", id: "Portugis" } },
  { code: "it", names: { en: "Italian", ja: "イタリア語", es: "italiano", fr: "italien", de: "Italienisch", "pt-BR": "italiano", ko: "이탈리아어", "zh-Hans": "意大利语", "zh-Hant": "義大利語", hi: "इतालवी", ar: "الإيطالية", id: "Italia" } },
];

/**
 * Supported pairs ("source>target") and their Hugging Face model ids.
 * Only pairs involving English are wired up: those are the OPUS-MT pairs
 * with Xenova ONNX builds. Any other pair is reported as unavailable
 * instead of failing silently.
 */
const MODEL_IDS: Record<string, string> = {
  "en>ja": "Xenova/opus-mt-en-jap",
  "ja>en": "Xenova/opus-mt-ja-en",
  "en>es": "Xenova/opus-mt-en-es",
  "es>en": "Xenova/opus-mt-es-en",
  "en>fr": "Xenova/opus-mt-en-fr",
  "fr>en": "Xenova/opus-mt-fr-en",
  "en>de": "Xenova/opus-mt-en-de",
  "de>en": "Xenova/opus-mt-de-en",
  "ko>en": "Xenova/opus-mt-ko-en",
  "en>zh": "Xenova/opus-mt-en-zh",
  "zh>en": "Xenova/opus-mt-zh-en",
  "en>it": "Xenova/opus-mt-en-it",
  "it>en": "Xenova/opus-mt-it-en",
};

interface ProgressInfo {
  status?: string;
  file?: string;
  progress?: number;
  loaded?: number;
  total?: number;
}

type TranslateFn = (
  text: string,
  options?: Record<string, unknown>,
) => Promise<{ translation_text: string }[]>;

/** Pipelines are cached per model id for the life of the page. */
const pipelineCache = new Map<string, Promise<TranslateFn>>();

async function loadTranslator(
  modelId: string,
  onProgress: (info: ProgressInfo) => void,
): Promise<TranslateFn> {
  const cached = pipelineCache.get(modelId);
  if (cached) return cached;
  const promise = (async () => {
    const mod = (await import("@huggingface/transformers")) as unknown as {
      pipeline: (
        task: string,
        model: string,
        options: Record<string, unknown>,
      ) => Promise<TranslateFn>;
      env: { allowLocalModels: boolean };
    };
    // Model files come from the Hugging Face Hub, never from this origin.
    mod.env.allowLocalModels = false;
    return mod.pipeline("translation", modelId, {
      device: "wasm",
      dtype: "q8",
      progress_callback: onProgress,
    });
  })();
  pipelineCache.set(modelId, promise);
  // A failed load must not poison the cache: allow the user to retry.
  promise.catch(() => {
    if (pipelineCache.get(modelId) === promise) pipelineCache.delete(modelId);
  });
  return promise;
}

const dict = {
  en: {
    source: "From",
    target: "To",
    swap: "Swap languages",
    input: "Text to translate",
    inputPlaceholder: "Type or paste text here",
    output: "Translation",
    outputPlaceholder: "The translation will appear here",
    translate: "Translate",
    translating: "Translating…",
    loadingModel: "Downloading model files",
    cancel: "Cancel",
    cancelled:
      "Cancelled. Work already in progress finishes in the background and its result is discarded; nothing further is started. A model that finished downloading stays cached for next time.",
    copy: "Copy translation",
    copied: "Copied",
    clear: "Clear",
    downloadNotice: (modelId: string, size: string, date: string) =>
      `First use of this pair downloads the model ${modelId} from Hugging Face (about ${size}, measured ${date}). It is cached by your browser afterwards, and your text itself is never sent anywhere.`,
    modelReady: (modelId: string) => `Model ${modelId} is loaded and ready.`,
    sameLanguage:
      "The source and target languages are the same, so there is nothing to translate.",
    unsupportedPair:
      "This pair is not available on-device. Only pairs to or from English are supported — translate via English in two steps instead.",
    emptyError: "Enter some text to translate first.",
    failed: (modelId: string, detail: string) =>
      `Translation failed. The model ${modelId} could not be loaded or run${detail ? ` (${detail})` : ""}. Check your connection and try again.`,
    chunkProgress: (done: number, total: number) =>
      `Translating part ${done} of ${total}…`,
  },
  ja: {
    source: "翻訳元",
    target: "翻訳先",
    swap: "言語を入れ替え",
    input: "翻訳するテキスト",
    inputPlaceholder: "ここにテキストを入力または貼り付け",
    output: "翻訳結果",
    outputPlaceholder: "翻訳結果がここに表示されます",
    translate: "翻訳する",
    translating: "翻訳中…",
    loadingModel: "モデルをダウンロード中",
    cancel: "キャンセル",
    cancelled:
      "キャンセルした。すでに始まっている処理は裏で完了するが、結果は破棄され、それ以上の処理は始まらない。ダウンロードが完了したモデルは次回用にキャッシュに残る。",
    copy: "翻訳をコピー",
    copied: "コピーしました",
    clear: "クリア",
    downloadNotice: (modelId: string, size: string, date: string) =>
      `このペアの初回利用時は、モデル ${modelId} を Hugging Face からダウンロードします（約 ${size}、${date} 実測）。その後はブラウザにキャッシュされ、テキスト自体が送信されることはありません。`,
    modelReady: (modelId: string) => `モデル ${modelId} は読み込み済みです。`,
    sameLanguage: "翻訳元と翻訳先が同じ言語のため、翻訳は不要です。",
    unsupportedPair:
      "このペアは端末内翻訳では利用できません。対応しているのは英語とのペアのみです。英語を経由して2段階で翻訳してください。",
    emptyError: "先に翻訳するテキストを入力してください。",
    failed: (modelId: string, detail: string) =>
      `翻訳に失敗しました。モデル ${modelId} を読み込めなかったか、実行できませんでした${detail ? `（${detail}）` : ""}。接続を確認して再試行してください。`,
    chunkProgress: (done: number, total: number) =>
      `${total} 分割中 ${done} 件目を翻訳中…`,
  },
  es: {
    source: "Origen",
    target: "Destino",
    swap: "Intercambiar idiomas",
    input: "Texto a traducir",
    inputPlaceholder: "Escribe o pega texto aquí",
    output: "Traducción",
    outputPlaceholder: "La traducción aparecerá aquí",
    translate: "Traducir",
    translating: "Traduciendo…",
    loadingModel: "Descargando archivos del modelo",
    cancel: "Cancelar",
    cancelled:
      "Cancelado. El trabajo ya en curso termina en segundo plano y su resultado se descarta; no se inicia nada más. Un modelo que terminó de descargarse queda en caché para la próxima vez.",
    copy: "Copiar traducción",
    copied: "Copiado",
    clear: "Borrar",
    downloadNotice: (modelId: string, size: string, date: string) =>
      `El primer uso de este par descarga el modelo ${modelId} desde Hugging Face (aproximadamente ${size}, medido el ${date}). Después queda guardado en la caché de tu navegador, y tu texto en sí nunca se envía a ningún sitio.`,
    modelReady: (modelId: string) => `El modelo ${modelId} está cargado y listo.`,
    sameLanguage:
      "Los idiomas de origen y destino son el mismo, por lo que no hay nada que traducir.",
    unsupportedPair:
      "Este par no está disponible en el dispositivo. Solo se admiten pares hacia o desde el inglés: traduce pasando por el inglés en dos pasos.",
    emptyError: "Introduce primero algún texto para traducir.",
    failed: (modelId: string, detail: string) =>
      `La traducción falló. El modelo ${modelId} no se pudo cargar ni ejecutar${detail ? ` (${detail})` : ""}. Comprueba tu conexión e inténtalo de nuevo.`,
    chunkProgress: (done: number, total: number) =>
      `Traduciendo la parte ${done} de ${total}…`,
  },
  fr: {
    source: "De",
    target: "Vers",
    swap: "Échanger les langues",
    input: "Texte à traduire",
    inputPlaceholder: "Saisissez ou collez du texte ici",
    output: "Traduction",
    outputPlaceholder: "La traduction apparaîtra ici",
    translate: "Traduire",
    translating: "Traduction…",
    loadingModel: "Téléchargement des fichiers du modèle",
    cancel: "Annuler",
    cancelled:
      "Annulé. Le travail déjà en cours se termine en arrière-plan et son résultat est ignoré ; rien d'autre n'est lancé. Un modèle dont le téléchargement s'est terminé reste en cache pour la prochaine fois.",
    copy: "Copier la traduction",
    copied: "Copié",
    clear: "Effacer",
    downloadNotice: (modelId: string, size: string, date: string) =>
      `La première utilisation de cette paire télécharge le modèle ${modelId} depuis Hugging Face (environ ${size}, mesuré le ${date}). Il est ensuite mis en cache par votre navigateur, et votre texte lui-même n'est jamais envoyé où que ce soit.`,
    modelReady: (modelId: string) => `Le modèle ${modelId} est chargé et prêt.`,
    sameLanguage:
      "Les langues source et cible sont identiques, il n'y a donc rien à traduire.",
    unsupportedPair:
      "Cette paire n'est pas disponible sur l'appareil. Seules les paires vers ou depuis l'anglais sont prises en charge — traduisez via l'anglais en deux étapes.",
    emptyError: "Saisissez d'abord du texte à traduire.",
    failed: (modelId: string, detail: string) =>
      `La traduction a échoué. Le modèle ${modelId} n'a pas pu être chargé ni exécuté${detail ? ` (${detail})` : ""}. Vérifiez votre connexion et réessayez.`,
    chunkProgress: (done: number, total: number) =>
      `Traduction de la partie ${done} sur ${total}…`,
  },
  de: {
    source: "Von",
    target: "Nach",
    swap: "Sprachen tauschen",
    input: "Zu übersetzender Text",
    inputPlaceholder: "Text hier eingeben oder einfügen",
    output: "Übersetzung",
    outputPlaceholder: "Die Übersetzung erscheint hier",
    translate: "Übersetzen",
    translating: "Übersetzen…",
    loadingModel: "Modelldateien werden heruntergeladen",
    cancel: "Abbrechen",
    cancelled:
      "Abgebrochen. Bereits laufende Arbeit wird im Hintergrund beendet und ihr Ergebnis verworfen; es wird nichts Weiteres gestartet. Ein fertig heruntergeladenes Modell bleibt für das nächste Mal im Cache.",
    copy: "Übersetzung kopieren",
    copied: "Kopiert",
    clear: "Leeren",
    downloadNotice: (modelId: string, size: string, date: string) =>
      `Bei der ersten Verwendung dieses Paares wird das Modell ${modelId} von Hugging Face heruntergeladen (etwa ${size}, gemessen am ${date}). Es wird danach von Ihrem Browser im Cache gespeichert, und Ihr Text selbst wird niemals irgendwohin gesendet.`,
    modelReady: (modelId: string) => `Modell ${modelId} ist geladen und bereit.`,
    sameLanguage:
      "Ausgangs- und Zielsprache sind gleich, daher gibt es nichts zu übersetzen.",
    unsupportedPair:
      "Dieses Paar ist auf dem Gerät nicht verfügbar. Unterstützt werden nur Paare ins Englische oder aus dem Englischen — übersetzen Sie stattdessen in zwei Schritten über Englisch.",
    emptyError: "Geben Sie zuerst einen Text zum Übersetzen ein.",
    failed: (modelId: string, detail: string) =>
      `Übersetzung fehlgeschlagen. Das Modell ${modelId} konnte nicht geladen oder ausgeführt werden${detail ? ` (${detail})` : ""}. Überprüfen Sie Ihre Verbindung und versuchen Sie es erneut.`,
    chunkProgress: (done: number, total: number) =>
      `Teil ${done} von ${total} wird übersetzt…`,
  },
  "pt-BR": {
    source: "De",
    target: "Para",
    swap: "Trocar idiomas",
    input: "Texto para traduzir",
    inputPlaceholder: "Digite ou cole o texto aqui",
    output: "Tradução",
    outputPlaceholder: "A tradução aparecerá aqui",
    translate: "Traduzir",
    translating: "Traduzindo…",
    loadingModel: "Baixando arquivos do modelo",
    cancel: "Cancelar",
    cancelled:
      "Cancelado. O trabalho já em andamento termina em segundo plano e seu resultado é descartado; nada mais é iniciado. Um modelo que terminou de baixar fica em cache para a próxima vez.",
    copy: "Copiar tradução",
    copied: "Copiado",
    clear: "Limpar",
    downloadNotice: (modelId: string, size: string, date: string) =>
      `O primeiro uso deste par baixa o modelo ${modelId} do Hugging Face (aproximadamente ${size}, medido em ${date}). Depois ele fica armazenado em cache pelo seu navegador, e seu texto em si nunca é enviado para lugar nenhum.`,
    modelReady: (modelId: string) => `O modelo ${modelId} está carregado e pronto.`,
    sameLanguage:
      "Os idiomas de origem e de destino são os mesmos, portanto não há nada para traduzir.",
    unsupportedPair:
      "Este par não está disponível no dispositivo. Apenas pares para ou do inglês são compatíveis — traduza passando pelo inglês em duas etapas.",
    emptyError: "Digite primeiro algum texto para traduzir.",
    failed: (modelId: string, detail: string) =>
      `A tradução falhou. O modelo ${modelId} não pôde ser carregado ou executado${detail ? ` (${detail})` : ""}. Verifique sua conexão e tente novamente.`,
    chunkProgress: (done: number, total: number) =>
      `Traduzindo a parte ${done} de ${total}…`,
  },
  ko: {
    source: "출발 언어",
    target: "도착 언어",
    swap: "언어 교환",
    input: "번역할 텍스트",
    inputPlaceholder: "여기에 텍스트를 입력하거나 붙여넣으세요",
    output: "번역 결과",
    outputPlaceholder: "번역 결과가 여기에 표시됩니다",
    translate: "번역",
    translating: "번역 중…",
    loadingModel: "모델 파일 다운로드 중",
    cancel: "취소",
    cancelled:
      "취소했습니다. 이미 진행 중인 작업은 백그라운드에서 완료되지만 결과는 버려지며, 그 이상의 작업은 시작되지 않습니다. 다운로드가 완료된 모델은 다음 사용을 위해 캐시에 남습니다.",
    copy: "번역 복사",
    copied: "복사됨",
    clear: "지우기",
    downloadNotice: (modelId: string, size: string, date: string) =>
      `이 쌍을 처음 사용하면 모델 ${modelId}를 Hugging Face에서 다운로드합니다(약 ${size}, ${date} 측정). 이후에는 브라우저에 캐시되며, 텍스트 자체는 어디로도 전송되지 않습니다.`,
    modelReady: (modelId: string) => `모델 ${modelId}가 로드되어 준비되었습니다.`,
    sameLanguage: "출발 언어와 도착 언어가 같으므로 번역할 내용이 없습니다.",
    unsupportedPair:
      "이 쌍은 기기에서 사용할 수 없습니다. 영어로 또는 영어에서 번역하는 쌍만 지원됩니다 — 대신 영어를 거쳐 두 단계로 번역하세요.",
    emptyError: "먼저 번역할 텍스트를 입력하세요.",
    failed: (modelId: string, detail: string) =>
      `번역에 실패했습니다. 모델 ${modelId}를 로드하거나 실행할 수 없습니다${detail ? ` (${detail})` : ""}. 연결을 확인하고 다시 시도하세요.`,
    chunkProgress: (done: number, total: number) =>
      `총 ${total}개 중 ${done}번째 부분을 번역 중…`,
  },
  "zh-Hans": {
    source: "源语言",
    target: "目标语言",
    swap: "交换语言",
    input: "要翻译的文本",
    inputPlaceholder: "在此输入或粘贴文本",
    output: "翻译结果",
    outputPlaceholder: "翻译结果将显示在这里",
    translate: "翻译",
    translating: "翻译中…",
    loadingModel: "正在下载模型文件",
    cancel: "取消",
    cancelled:
      "已取消。已经开始的处理会在后台完成，但其结果将被丢弃，且不会再启动任何后续处理。已下载完成的模型会保留在缓存中供下次使用。",
    copy: "复制翻译",
    copied: "已复制",
    clear: "清除",
    downloadNotice: (modelId: string, size: string, date: string) =>
      `首次使用此语言对时，会从 Hugging Face 下载模型 ${modelId}（约 ${size}，${date} 实测）。之后它会被浏览器缓存，而您的文本本身绝不会发送到任何地方。`,
    modelReady: (modelId: string) => `模型 ${modelId} 已加载并就绪。`,
    sameLanguage: "源语言和目标语言相同，因此没有需要翻译的内容。",
    unsupportedPair:
      "此语言对在设备上不可用。仅支持与英语互译的语言对——请改为通过英语分两步翻译。",
    emptyError: "请先输入要翻译的文本。",
    failed: (modelId: string, detail: string) =>
      `翻译失败。无法加载或运行模型 ${modelId}${detail ? ` (${detail})` : ""}。请检查您的连接并重试。`,
    chunkProgress: (done: number, total: number) =>
      `正在翻译第 ${done} 部分，共 ${total} 部分…`,
  },
  "zh-Hant": {
    source: "來源語言",
    target: "目標語言",
    swap: "交換語言",
    input: "要翻譯的文字",
    inputPlaceholder: "在此輸入或貼上文字",
    output: "翻譯結果",
    outputPlaceholder: "翻譯結果將顯示在這裡",
    translate: "翻譯",
    translating: "翻譯中…",
    loadingModel: "正在下載模型檔案",
    cancel: "取消",
    cancelled:
      "已取消。已經開始的處理會在背景完成，但其結果將被捨棄，且不會再啟動任何後續處理。已下載完成的模型會保留在快取中供下次使用。",
    copy: "複製翻譯",
    copied: "已複製",
    clear: "清除",
    downloadNotice: (modelId: string, size: string, date: string) =>
      `首次使用此語言對時，會從 Hugging Face 下載模型 ${modelId}（約 ${size}，${date} 實測）。之後它會被瀏覽器快取，而您的文字本身絕不會傳送到任何地方。`,
    modelReady: (modelId: string) => `模型 ${modelId} 已載入並就緒。`,
    sameLanguage: "來源語言和目標語言相同，因此沒有需要翻譯的內容。",
    unsupportedPair:
      "此語言對在裝置上不可用。僅支援與英語互譯的語言對——請改為透過英語分兩步驟翻譯。",
    emptyError: "請先輸入要翻譯的文字。",
    failed: (modelId: string, detail: string) =>
      `翻譯失敗。無法載入或執行模型 ${modelId}${detail ? ` (${detail})` : ""}。請檢查您的連線並重試。`,
    chunkProgress: (done: number, total: number) =>
      `正在翻譯第 ${done} 部分，共 ${total} 部分…`,
  },
  hi: {
    source: "स्रोत",
    target: "लक्ष्य",
    swap: "भाषाएँ बदलें",
    input: "अनुवाद करने के लिए पाठ",
    inputPlaceholder: "यहाँ पाठ टाइप या पेस्ट करें",
    output: "अनुवाद",
    outputPlaceholder: "अनुवाद यहाँ दिखाई देगा",
    translate: "अनुवाद करें",
    translating: "अनुवाद हो रहा है…",
    loadingModel: "मॉडल फ़ाइलें डाउनलोड हो रही हैं",
    cancel: "रद्द करें",
    cancelled:
      "रद्द कर दिया गया। जो कार्य पहले से चल रहा है वह पृष्ठभूमि में पूरा होगा और उसका परिणाम छोड़ दिया जाएगा; आगे कुछ भी शुरू नहीं होगा। जो मॉडल डाउनलोड हो चुका है वह अगली बार के लिए कैश में रहेगा।",
    copy: "अनुवाद कॉपी करें",
    copied: "कॉपी किया गया",
    clear: "साफ़ करें",
    downloadNotice: (modelId: string, size: string, date: string) =>
      `इस जोड़े के पहले उपयोग पर मॉडल ${modelId} Hugging Face से डाउनलोड होता है (लगभग ${size}, ${date} को मापा गया)। उसके बाद यह आपके ब्राउज़र द्वारा कैश कर लिया जाता है, और आपका पाठ स्वयं कभी कहीं नहीं भेजा जाता।`,
    modelReady: (modelId: string) => `मॉडल ${modelId} लोड है और तैयार है।`,
    sameLanguage:
      "स्रोत और लक्ष्य भाषाएँ एक ही हैं, इसलिए अनुवाद करने के लिए कुछ नहीं है।",
    unsupportedPair:
      "यह जोड़ा डिवाइस पर उपलब्ध नहीं है। केवल अंग्रेज़ी से या अंग्रेज़ी में अनुवाद वाले जोड़े समर्थित हैं — इसके बजाय अंग्रेज़ी के माध्यम से दो चरणों में अनुवाद करें।",
    emptyError: "पहले अनुवाद करने के लिए कुछ पाठ दर्ज करें।",
    failed: (modelId: string, detail: string) =>
      `अनुवाद विफल रहा। मॉडल ${modelId} लोड या चलाया नहीं जा सका${detail ? ` (${detail})` : ""}। अपना कनेक्शन जाँचें और फिर से प्रयास करें।`,
    chunkProgress: (done: number, total: number) =>
      `${total} में से भाग ${done} का अनुवाद हो रहा है…`,
  },
  ar: {
    source: "من",
    target: "إلى",
    swap: "تبديل اللغات",
    input: "النص المراد ترجمته",
    inputPlaceholder: "اكتب أو الصق النص هنا",
    output: "الترجمة",
    outputPlaceholder: "ستظهر الترجمة هنا",
    translate: "ترجمة",
    translating: "جارٍ الترجمة…",
    loadingModel: "جارٍ تنزيل ملفات النموذج",
    cancel: "إلغاء",
    cancelled:
      "تم الإلغاء. العمل الجاري بالفعل ينتهي في الخلفية ويتم تجاهل نتيجته؛ ولا يبدأ أي عمل آخر. النموذج الذي اكتمل تنزيله يبقى في ذاكرة التخزين المؤقت للمرة القادمة.",
    copy: "نسخ الترجمة",
    copied: "تم النسخ",
    clear: "مسح",
    downloadNotice: (modelId: string, size: string, date: string) =>
      `عند أول استخدام لهذا الزوج يتم تنزيل النموذج ${modelId} من Hugging Face (حوالي ${size}، تم القياس في ${date}). يتم تخزينه مؤقتًا بواسطة متصفحك بعد ذلك، ونصك نفسه لا يُرسل أبدًا إلى أي مكان.`,
    modelReady: (modelId: string) => `النموذج ${modelId} محمّل وجاهز.`,
    sameLanguage: "لغتا المصدر والهدف متماثلتان، لذا لا يوجد ما يمكن ترجمته.",
    unsupportedPair:
      "هذا الزوج غير متاح على الجهاز. فقط الأزواج إلى الإنجليزية أو منها مدعومة — ترجم عبر الإنجليزية في خطوتين بدلاً من ذلك.",
    emptyError: "أدخل أولاً بعض النص للترجمة.",
    failed: (modelId: string, detail: string) =>
      `فشلت الترجمة. تعذر تحميل النموذج ${modelId} أو تشغيله${detail ? ` (${detail})` : ""}. تحقق من اتصالك وحاول مرة أخرى.`,
    chunkProgress: (done: number, total: number) =>
      `جارٍ ترجمة الجزء ${done} من ${total}…`,
  },
  id: {
    source: "Dari",
    target: "Ke",
    swap: "Tukar bahasa",
    input: "Teks yang akan diterjemahkan",
    inputPlaceholder: "Ketik atau tempel teks di sini",
    output: "Terjemahan",
    outputPlaceholder: "Terjemahan akan muncul di sini",
    translate: "Terjemahkan",
    translating: "Menerjemahkan…",
    loadingModel: "Mengunduh file model",
    cancel: "Batal",
    cancelled:
      "Dibatalkan. Pekerjaan yang sudah berjalan akan selesai di latar belakang dan hasilnya dibuang; tidak ada lagi yang dimulai. Model yang selesai diunduh tetap tersimpan di cache untuk penggunaan berikutnya.",
    copy: "Salin terjemahan",
    copied: "Disalin",
    clear: "Bersihkan",
    downloadNotice: (modelId: string, size: string, date: string) =>
      `Penggunaan pertama pasangan ini mengunduh model ${modelId} dari Hugging Face (sekitar ${size}, diukur pada ${date}). Model tersebut kemudian disimpan dalam cache oleh browser Anda, dan teks Anda sendiri tidak pernah dikirim ke mana pun.`,
    modelReady: (modelId: string) => `Model ${modelId} sudah dimuat dan siap.`,
    sameLanguage:
      "Bahasa sumber dan bahasa target sama, jadi tidak ada yang perlu diterjemahkan.",
    unsupportedPair:
      "Pasangan ini tidak tersedia di perangkat. Hanya pasangan ke atau dari bahasa Inggris yang didukung — terjemahkan melalui bahasa Inggris dalam dua langkah sebagai gantinya.",
    emptyError: "Masukkan dulu teks yang akan diterjemahkan.",
    failed: (modelId: string, detail: string) =>
      `Terjemahan gagal. Model ${modelId} tidak dapat dimuat atau dijalankan${detail ? ` (${detail})` : ""}. Periksa koneksi Anda dan coba lagi.`,
    chunkProgress: (done: number, total: number) =>
      `Menerjemahkan bagian ${done} dari ${total}…`,
  },
} as const;

type Status = "idle" | "loading" | "translating";

export default function Translator({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const fmt = useMemo(() => new Intl.NumberFormat(localeTag(locale)), [locale]);
  const [source, setSource] = usePersistentState<LangCode>("translate", "source", locale === "ja" ? "ja" : "en", { backend: "session" });
  const [target, setTarget] = usePersistentState<LangCode>("translate", "target", locale === "ja" ? "en" : "ja", { backend: "session" });
  const [input, setInput] = usePersistentState("translate", "input", "", { backend: "session" });
  const [output, setOutput] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState<{ file: string; percent: number } | null>(null);
  const [chunkNote, setChunkNote] = useState<string | null>(null);
  const [readyModels, setReadyModels] = useState<ReadonlySet<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [cancelledNote, setCancelledNote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileProgress = useRef(new Map<string, number>());
  // Run guard (lib/translate-run): cancelling bumps the generation,
  // which invalidates the in-flight run; its late results are
  // discarded and its progress callbacks stop applying.
  const guardRef = useRef(new RunGuard());
  // Generation whose download progress may update the UI. The
  // pipeline cache keeps the FIRST run's progress callback, so the
  // callback reads this ref to decide whether it still speaks for
  // the active run.
  const progressGenRef = useRef(0);

  const modelId = MODEL_IDS[`${source}>${target}`];
  const sameLanguage = source === target;
  const pairSupported = !sameLanguage && modelId !== undefined;
  const busy = status !== "idle";

  const onProgress = useCallback((info: ProgressInfo) => {
    if (!guardRef.current.isCurrent(progressGenRef.current)) return;
    if (!info.file) return;
    if (info.status === "progress") {
      fileProgress.current.set(info.file, info.progress ?? 0);
    } else if (info.status === "done") {
      fileProgress.current.set(info.file, 100);
    } else {
      return;
    }
    const values = [...fileProgress.current.values()];
    const percent = values.reduce((a, b) => a + b, 0) / values.length;
    setProgress({ file: info.file, percent });
  }, []);

  // Cancel: invalidate the run and return the UI to idle at once.
  // The chunk loop stops between chunks; a chunk (or the model
  // download) already in flight finishes in the background and its
  // result is discarded via the guard — the cancelled message says so.
  const cancel = () => {
    guardRef.current.cancel();
    setStatus("idle");
    setProgress(null);
    setChunkNote(null);
    setCancelledNote(s.cancelled);
  };

  const runTranslate = async () => {
    if (busy || !pairSupported || !modelId) return;
    const text = input.trim();
    if (!text) {
      setError(s.emptyError);
      return;
    }
    const gen = guardRef.current.begin();
    progressGenRef.current = gen;
    const isCurrent = () => guardRef.current.isCurrent(gen);
    setError(null);
    setCancelledNote(null);
    setOutput("");
    setChunkNote(null);
    try {
      let translator: TranslateFn;
      if (readyModels.has(modelId)) {
        translator = await loadTranslator(modelId, onProgress);
      } else {
        fileProgress.current.clear();
        setProgress({ file: "", percent: 0 });
        setStatus("loading");
        translator = await loadTranslator(modelId, onProgress);
        // The model is downloaded and cached even when this run was
        // cancelled mid-download, so it counts as ready either way.
        setReadyModels((prev) => new Set(prev).add(modelId));
      }
      if (!isCurrent()) return;
      setStatus("translating");
      // Paragraphs are translated separately so line breaks survive.
      const joiner = target === "ja" || target === "zh" ? "" : " ";
      const paragraphs = text.split(/\n+/).map((p) => p.trim()).filter(Boolean);
      const translated = await translateParagraphs(
        paragraphs,
        async (chunk) => {
          const result = await translator(chunk);
          return result[0]?.translation_text ?? "";
        },
        {
          joiner,
          isCurrent,
          onChunkProgress: (done, total) => {
            if (total > 1) setChunkNote(s.chunkProgress(done, total));
          },
        },
      );
      // null means the run was cancelled mid-loop: discard everything,
      // including the parts that were already translated.
      if (translated === null) return;
      setOutput(translated);
    } catch (e) {
      if (!isCurrent()) return;
      const detail = e instanceof Error ? e.message : String(e);
      setError(s.failed(modelId, detail));
    } finally {
      // Only the live run resets the UI; a cancelled run's finally
      // must not clobber a run started after the cancel.
      if (isCurrent()) {
        setStatus("idle");
        setProgress(null);
        setChunkNote(null);
      }
    }
  };

  const swap = () => {
    setSource(target);
    setTarget(source);
    setError(null);
    if (output) {
      setInput(output.slice(0, MAX_INPUT));
      setOutput("");
    }
  };

  const copyOutput = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable; the text stays selectable.
    }
  };

  return (
    <div className="yt-editor">
      <div className="yt-editor-toolbar">
        <div>
          <label className="yt-label" htmlFor="tr-source">{s.source}</label>
          <select
            id="tr-source"
            className="yt-select"
            value={source}
            disabled={busy}
            onChange={(e) => setSource(e.target.value as LangCode)}
          >
            {LANGS.map((l) => (
              <option key={l.code} value={l.code}>{l.names[locale] ?? l.names.en}</option>
            ))}
          </select>
        </div>
        <button
          type="button"
          className="yt-btn"
          onClick={swap}
          disabled={busy}
          aria-label={s.swap}
          title={s.swap}
        >
          ⇄
        </button>
        <div>
          <label className="yt-label" htmlFor="tr-target">{s.target}</label>
          <select
            id="tr-target"
            className="yt-select"
            value={target}
            disabled={busy}
            onChange={(e) => setTarget(e.target.value as LangCode)}
          >
            {LANGS.map((l) => (
              <option key={l.code} value={l.code}>{l.names[locale] ?? l.names.en}</option>
            ))}
          </select>
        </div>
      </div>

      {sameLanguage && (
        <p className="yt-muted" role="note">{s.sameLanguage}</p>
      )}
      {!sameLanguage && !modelId && (
        <p className="yt-muted" role="note">{s.unsupportedPair}</p>
      )}
      {pairSupported && modelId && !readyModels.has(modelId) && (
        <p className="yt-muted" role="note">
          {s.downloadNotice(
            modelId,
            formatBytes(OPUS_MODEL_DOWNLOADS[modelId]!),
            OPUS_SIZES_MEASURED_AT,
          )}
        </p>
      )}
      {pairSupported && modelId && readyModels.has(modelId) && (
        <p className="yt-muted" role="note">{s.modelReady(modelId)}</p>
      )}

      <div className="yt-editor-panes">
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="tr-input">{s.input}</label>
          <textarea
            id="tr-input"
            className="yt-textarea"
            rows={8}
            value={input}
            placeholder={s.inputPlaceholder}
            maxLength={MAX_INPUT}
            onChange={(e) => setInput(e.target.value)}
          />
          <p className="yt-muted mt-1">
            {fmt.format(input.length)} / {fmt.format(MAX_INPUT)}
          </p>
        </div>
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="tr-output">{s.output}</label>
          <textarea
            id="tr-output"
            className="yt-textarea"
            rows={8}
            value={output}
            placeholder={s.outputPlaceholder}
            readOnly
          />
          <div className="yt-row mt-3">
            <button
              type="button"
              className="yt-btn"
              onClick={() => void copyOutput()}
              disabled={output.length === 0}
            >
              {copied ? s.copied : s.copy}
            </button>
          </div>
        </div>
      </div>

      <div className="yt-row">
        <button
          type="button"
          className="yt-btn yt-btn-primary"
          onClick={() => void runTranslate()}
          disabled={busy || !pairSupported || input.trim().length === 0}
        >
          {s.translate}
        </button>
        {busy && (
          <button
            type="button"
            className="yt-btn"
            onClick={cancel}
          >
            {s.cancel}
          </button>
        )}
        <button
          type="button"
          className="yt-btn yt-btn-danger"
          onClick={() => {
            setInput("");
            setOutput("");
            setError(null);
            setCancelledNote(null);
          }}
          disabled={busy}
        >
          {s.clear}
        </button>
      </div>

      {status === "loading" && progress && (
        <section aria-label={s.loadingModel}>
          <p className="yt-muted">
            {s.loadingModel}
            {progress.file ? `: ${progress.file}` : ""} — {progress.percent.toFixed(0)}%
          </p>
          <div
            className="mt-2 h-3 w-full overflow-hidden rounded bg-black/10 dark:bg-white/10"
            role="progressbar"
            aria-label={s.loadingModel}
            aria-valuenow={Math.round(progress.percent)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="h-full bg-blue-600" style={{ width: `${progress.percent}%` }} />
          </div>
        </section>
      )}
      {status === "translating" && (
        <p className="yt-muted" role="status">
          {chunkNote ?? s.translating}
        </p>
      )}
      {cancelledNote && (
        <p className="yt-muted" role="status">
          {cancelledNote}
        </p>
      )}
      {error && (
        <p className="yt-error" role="alert">{error}</p>
      )}
    </div>
  );
}
