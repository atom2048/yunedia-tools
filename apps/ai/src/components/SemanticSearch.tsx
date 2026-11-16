import { useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import {
  loadTransformers,
  makeDownloadProgressTracker,
  type AnyPipeline,
} from "../lib/transformers";
import { ModelDownloadSize, ModelEnvironment } from "./ModelEnvironment";

const MODEL_ID = "Xenova/all-MiniLM-L6-v2";

type Str = {
  notice: string;
  englishNote: string;
  docsLabel: string;
  docsPlaceholder: string;
  queryLabel: string;
  queryPlaceholder: string;
  run: string;
  running: string;
  cancel: string;
  cancelled: string;
  downloading: string;
  embedding: string;
  results: string;
  score: string;
  needDocs: (n: number) => string;
  needQuery: string;
  errorPrefix: string;
};

const STR: Record<Locale, Str> = {
  en: {
    notice:
      "First use downloads the all-MiniLM-L6-v2 embedding model (roughly 25 MB) from Hugging Face. After that, everything runs on your device: your documents and query are never uploaded.",
    englishNote:
      "Important: this embedding model is English-centric. It ranks English documents well; Japanese and other non-English text usually matches poorly, because the model was trained mostly on English.",
    docsLabel: "Documents (separate documents with a blank line; the first line of a block is used as its title)",
    docsPlaceholder:
      "Photosynthesis\nPlants convert sunlight into energy…\n\nCooking rice\nRinse the rice, add water at a 1:1.2 ratio…",
    queryLabel: "Query",
    queryPlaceholder: "How do plants make food?",
    run: "Search",
    running: "Working…",
    cancel: "Cancel",
    cancelled: "Cancelled.",
    downloading: "Downloading model files:",
    embedding: "Embedding documents and query…",
    results: "Ranked results",
    score: "Cosine similarity",
    needDocs: (n: number) =>
      `Found ${n} document(s). Enter between 2 and 20 documents separated by blank lines.`,
    needQuery: "Enter a query.",
    errorPrefix: "Something went wrong: ",
  },
  ja: {
    notice:
      "初回利用時に埋め込みモデル all-MiniLM-L6-v2（約25MB）を Hugging Face からダウンロードする。その後はすべて端末上で処理され、文書もクエリもアップロードされることはない。",
    englishNote:
      "重要：この埋め込みモデルは英語中心。英語の文書はよく順位づけできるが、日本語など英語以外のテキストはモデルの学習データがほぼ英語のため、うまく一致しないことが多い。",
    docsLabel: "文書（空行で文書を区切る；各ブロックの1行目がタイトルとして使われる）",
    docsPlaceholder:
      "光合成\n植物は太陽光をエネルギーに変える…\n\nご飯の炊き方\n米を研ぎ、水を1:1.2の割合で加える…",
    queryLabel: "クエリ",
    queryPlaceholder: "植物はどうやって栄養を作る？",
    run: "検索する",
    running: "処理中…",
    cancel: "キャンセル",
    cancelled: "キャンセルした。",
    downloading: "モデルファイルをダウンロード中：",
    embedding: "文書とクエリを埋め込み中…",
    results: "ランキング結果",
    score: "コサイン類似度",
    needDocs: (n: number) => `文書は ${n} 件。空行で区切って2〜20件の文書を入力してください。`,
    needQuery: "クエリを入力してください。",
    errorPrefix: "エラーが発生した：",
  },
  es: {
    notice:
      "El primer uso descarga el modelo de incrustación all-MiniLM-L6-v2 (aproximadamente 25 MB) desde Hugging Face. Después, todo se ejecuta en tu dispositivo: tus documentos y tu consulta nunca se suben.",
    englishNote:
      "Importante: este modelo de incrustación está centrado en el inglés. Clasifica bien los documentos en inglés; el japonés y otros textos que no están en inglés suelen coincidir mal, porque el modelo se entrenó principalmente con inglés.",
    docsLabel: "Documentos (separa los documentos con una línea en blanco; la primera línea de cada bloque se usa como su título)",
    docsPlaceholder:
      "Photosynthesis\nPlants convert sunlight into energy…\n\nCooking rice\nRinse the rice, add water at a 1:1.2 ratio…",
    queryLabel: "Consulta",
    queryPlaceholder: "How do plants make food?",
    run: "Buscar",
    running: "Procesando…",
    cancel: "Cancelar",
    cancelled: "Cancelado.",
    downloading: "Descargando archivos del modelo:",
    embedding: "Incrustando documentos y consulta…",
    results: "Resultados clasificados",
    score: "Similitud del coseno",
    needDocs: (n: number) =>
      `Se encontraron ${n} documento(s). Introduce entre 2 y 20 documentos separados por líneas en blanco.`,
    needQuery: "Introduce una consulta.",
    errorPrefix: "Algo salió mal: ",
  },
  fr: {
    notice:
      "La première utilisation télécharge le modèle d'embedding all-MiniLM-L6-v2 (environ 25 Mo) depuis Hugging Face. Ensuite, tout s'exécute sur votre appareil : vos documents et votre requête ne sont jamais envoyés.",
    englishNote:
      "Important : ce modèle d'embedding est centré sur l'anglais. Il classe bien les documents en anglais ; les textes japonais et autres textes non anglais correspondent généralement mal, car le modèle a été entraîné principalement sur l'anglais.",
    docsLabel: "Documents (séparez les documents par une ligne vide ; la première ligne de chaque bloc sert de titre)",
    docsPlaceholder:
      "Photosynthesis\nPlants convert sunlight into energy…\n\nCooking rice\nRinse the rice, add water at a 1:1.2 ratio…",
    queryLabel: "Requête",
    queryPlaceholder: "How do plants make food?",
    run: "Rechercher",
    running: "Traitement…",
    cancel: "Annuler",
    cancelled: "Annulé.",
    downloading: "Téléchargement des fichiers du modèle :",
    embedding: "Calcul des embeddings des documents et de la requête…",
    results: "Résultats classés",
    score: "Similarité cosinus",
    needDocs: (n: number) =>
      `${n} document(s) trouvé(s). Saisissez entre 2 et 20 documents séparés par des lignes vides.`,
    needQuery: "Saisissez une requête.",
    errorPrefix: "Une erreur s'est produite : ",
  },
  de: {
    notice:
      "Bei der ersten Verwendung wird das Embedding-Modell all-MiniLM-L6-v2 (etwa 25 MB) von Hugging Face heruntergeladen. Danach läuft alles auf Ihrem Gerät: Ihre Dokumente und Ihre Anfrage werden niemals hochgeladen.",
    englishNote:
      "Wichtig: Dieses Embedding-Modell ist auf Englisch ausgerichtet. Es bewertet englische Dokumente gut; japanische und andere nicht-englische Texte stimmen in der Regel schlecht überein, weil das Modell hauptsächlich mit Englisch trainiert wurde.",
    docsLabel: "Dokumente (trennen Sie Dokumente durch eine Leerzeile; die erste Zeile eines Blocks wird als Titel verwendet)",
    docsPlaceholder:
      "Photosynthesis\nPlants convert sunlight into energy…\n\nCooking rice\nRinse the rice, add water at a 1:1.2 ratio…",
    queryLabel: "Anfrage",
    queryPlaceholder: "How do plants make food?",
    run: "Suchen",
    running: "Wird verarbeitet…",
    cancel: "Abbrechen",
    cancelled: "Abgebrochen.",
    downloading: "Modelldateien werden heruntergeladen:",
    embedding: "Dokumente und Anfrage werden eingebettet…",
    results: "Ergebnisse nach Rangfolge",
    score: "Kosinusähnlichkeit",
    needDocs: (n: number) =>
      `${n} Dokument(e) gefunden. Geben Sie zwischen 2 und 20 Dokumente ein, getrennt durch Leerzeilen.`,
    needQuery: "Geben Sie eine Anfrage ein.",
    errorPrefix: "Etwas ist schiefgelaufen: ",
  },
  "pt-BR": {
    notice:
      "O primeiro uso baixa o modelo de embedding all-MiniLM-L6-v2 (aproximadamente 25 MB) do Hugging Face. Depois disso, tudo roda no seu dispositivo: seus documentos e sua consulta nunca são enviados.",
    englishNote:
      "Importante: este modelo de embedding é centrado no inglês. Ele classifica bem documentos em inglês; textos em japonês e em outros idiomas geralmente têm correspondência ruim, porque o modelo foi treinado principalmente em inglês.",
    docsLabel: "Documentos (separe os documentos com uma linha em branco; a primeira linha de cada bloco é usada como título)",
    docsPlaceholder:
      "Photosynthesis\nPlants convert sunlight into energy…\n\nCooking rice\nRinse the rice, add water at a 1:1.2 ratio…",
    queryLabel: "Consulta",
    queryPlaceholder: "How do plants make food?",
    run: "Pesquisar",
    running: "Processando…",
    cancel: "Cancelar",
    cancelled: "Cancelado.",
    downloading: "Baixando arquivos do modelo:",
    embedding: "Gerando embeddings dos documentos e da consulta…",
    results: "Resultados classificados",
    score: "Similaridade de cosseno",
    needDocs: (n: number) =>
      `${n} documento(s) encontrado(s). Insira entre 2 e 20 documentos separados por linhas em branco.`,
    needQuery: "Insira uma consulta.",
    errorPrefix: "Algo deu errado: ",
  },
  ko: {
    notice:
      "처음 사용할 때 임베딩 모델 all-MiniLM-L6-v2(약 25MB)를 Hugging Face에서 다운로드합니다. 그 이후에는 모든 처리가 기기에서 이루어집니다. 문서와 쿼리는 절대 업로드되지 않습니다.",
    englishNote:
      "중요: 이 임베딩 모델은 영어 중심입니다. 영어 문서는 잘 순위가 매겨지지만, 일본어 및 기타 비영어 텍스트는 모델이 주로 영어로 학습되었기 때문에 일반적으로 잘 일치하지 않습니다.",
    docsLabel: "문서 (빈 줄로 문서를 구분하세요. 각 블록의 첫 줄이 제목으로 사용됩니다)",
    docsPlaceholder:
      "Photosynthesis\nPlants convert sunlight into energy…\n\nCooking rice\nRinse the rice, add water at a 1:1.2 ratio…",
    queryLabel: "쿼리",
    queryPlaceholder: "How do plants make food?",
    run: "검색",
    running: "처리 중…",
    cancel: "취소",
    cancelled: "취소했습니다.",
    downloading: "모델 파일 다운로드 중:",
    embedding: "문서와 쿼리를 임베딩 중…",
    results: "순위 결과",
    score: "코사인 유사도",
    needDocs: (n: number) => `문서 ${n}개를 찾았습니다. 빈 줄로 구분하여 2~20개의 문서를 입력하세요.`,
    needQuery: "쿼리를 입력하세요.",
    errorPrefix: "오류가 발생했습니다: ",
  },
  "zh-Hans": {
    notice:
      "首次使用时会从 Hugging Face 下载嵌入模型 all-MiniLM-L6-v2（约 25 MB）。之后，所有处理都在您的设备上运行：您的文档和查询永远不会被上传。",
    englishNote:
      "重要：此嵌入模型以英语为中心。它能很好地对英语文档进行排名；日语和其他非英语文本通常匹配效果较差，因为该模型主要使用英语进行训练。",
    docsLabel: "文档（用空行分隔文档；每个块的第一行用作标题）",
    docsPlaceholder:
      "Photosynthesis\nPlants convert sunlight into energy…\n\nCooking rice\nRinse the rice, add water at a 1:1.2 ratio…",
    queryLabel: "查询",
    queryPlaceholder: "How do plants make food?",
    run: "搜索",
    running: "处理中…",
    cancel: "取消",
    cancelled: "已取消。",
    downloading: "正在下载模型文件：",
    embedding: "正在嵌入文档和查询…",
    results: "排名结果",
    score: "余弦相似度",
    needDocs: (n: number) => `找到 ${n} 个文档。请输入 2 到 20 个文档，用空行分隔。`,
    needQuery: "请输入查询。",
    errorPrefix: "出了点问题：",
  },
  "zh-Hant": {
    notice:
      "首次使用時會從 Hugging Face 下載嵌入模型 all-MiniLM-L6-v2（約 25 MB）。之後，所有處理都在您的裝置上執行：您的文件和查詢永遠不會被上傳。",
    englishNote:
      "重要：此嵌入模型以英語為中心。它能很好地對英語文件進行排名；日語和其他非英語文字通常配對效果較差，因為該模型主要使用英語進行訓練。",
    docsLabel: "文件（用空行分隔文件；每個區塊的第一行用作標題）",
    docsPlaceholder:
      "Photosynthesis\nPlants convert sunlight into energy…\n\nCooking rice\nRinse the rice, add water at a 1:1.2 ratio…",
    queryLabel: "查詢",
    queryPlaceholder: "How do plants make food?",
    run: "搜尋",
    running: "處理中…",
    cancel: "取消",
    cancelled: "已取消。",
    downloading: "正在下載模型檔案：",
    embedding: "正在嵌入文件和查詢…",
    results: "排名結果",
    score: "餘弦相似度",
    needDocs: (n: number) => `找到 ${n} 個文件。請輸入 2 到 20 個文件，用空行分隔。`,
    needQuery: "請輸入查詢。",
    errorPrefix: "出了點問題：",
  },
  hi: {
    notice:
      "पहले उपयोग पर Hugging Face से एम्बेडिंग मॉडल all-MiniLM-L6-v2 (लगभग 25 MB) डाउनलोड होता है। उसके बाद, सब कुछ आपके डिवाइस पर चलता है: आपके दस्तावेज़ और क्वेरी कभी अपलोड नहीं होते।",
    englishNote:
      "महत्वपूर्ण: यह एम्बेडिंग मॉडल अंग्रेज़ी-केंद्रित है। यह अंग्रेज़ी दस्तावेज़ों को अच्छी तरह रैंक करता है; जापानी और अन्य गैर-अंग्रेज़ी पाठ आमतौर पर खराब मेल खाते हैं, क्योंकि मॉडल को मुख्य रूप से अंग्रेज़ी पर प्रशिक्षित किया गया था।",
    docsLabel: "दस्तावेज़ (दस्तावेज़ों को खाली पंक्ति से अलग करें; प्रत्येक ब्लॉक की पहली पंक्ति उसका शीर्षक के रूप में उपयोग होती है)",
    docsPlaceholder:
      "Photosynthesis\nPlants convert sunlight into energy…\n\nCooking rice\nRinse the rice, add water at a 1:1.2 ratio…",
    queryLabel: "क्वेरी",
    queryPlaceholder: "How do plants make food?",
    run: "खोजें",
    running: "कार्य चल रहा है…",
    cancel: "रद्द करें",
    cancelled: "रद्द कर दिया गया।",
    downloading: "मॉडल फ़ाइलें डाउनलोड हो रही हैं:",
    embedding: "दस्तावेज़ों और क्वेरी को एम्बेड किया जा रहा है…",
    results: "रैंक किए गए परिणाम",
    score: "कोसाइन समानता",
    needDocs: (n: number) => `${n} दस्तावेज़ मिले। खाली पंक्तियों से अलग करके 2 से 20 दस्तावेज़ दर्ज करें।`,
    needQuery: "एक क्वेरी दर्ज करें।",
    errorPrefix: "कुछ गलत हो गया: ",
  },
  ar: {
    notice:
      "عند الاستخدام الأول، يتم تنزيل نموذج التضمين all-MiniLM-L6-v2 (حوالي 25 ميغابايت) من Hugging Face. بعد ذلك، يعمل كل شيء على جهازك: لا يتم تحميل مستنداتك واستعلامك أبدًا.",
    englishNote:
      "مهم: نموذج التضمين هذا يركز على الإنجليزية. يرتب المستندات الإنجليزية جيدًا؛ أما النصوص اليابانية وغيرها من النصوص غير الإنجليزية فعادةً ما تتطابق بشكل ضعيف، لأن النموذج دُرّب في الغالب على الإنجليزية.",
    docsLabel: "المستندات (افصل بين المستندات بسطر فارغ؛ يُستخدم السطر الأول من كل كتلة كعنوان لها)",
    docsPlaceholder:
      "Photosynthesis\nPlants convert sunlight into energy…\n\nCooking rice\nRinse the rice, add water at a 1:1.2 ratio…",
    queryLabel: "الاستعلام",
    queryPlaceholder: "How do plants make food?",
    run: "بحث",
    running: "جارٍ العمل…",
    cancel: "إلغاء",
    cancelled: "تم الإلغاء.",
    downloading: "جارٍ تنزيل ملفات النموذج:",
    embedding: "جارٍ تضمين المستندات والاستعلام…",
    results: "النتائج المرتبة",
    score: "تشابه جيب التمام",
    needDocs: (n: number) => `تم العثور على ${n} مستند (مستندات). أدخل ما بين 2 و20 مستندًا مفصولة بأسطر فارغة.`,
    needQuery: "أدخل استعلامًا.",
    errorPrefix: "حدث خطأ ما: ",
  },
  id: {
    notice:
      "Penggunaan pertama mengunduh model embedding all-MiniLM-L6-v2 (sekitar 25 MB) dari Hugging Face. Setelah itu, semuanya berjalan di perangkat Anda: dokumen dan kueri Anda tidak pernah diunggah.",
    englishNote:
      "Penting: model embedding ini berpusat pada bahasa Inggris. Model ini memberi peringkat dokumen bahasa Inggris dengan baik; teks bahasa Jepang dan bahasa non-Inggris lainnya biasanya cocok dengan buruk, karena model ini dilatih terutama pada bahasa Inggris.",
    docsLabel: "Dokumen (pisahkan dokumen dengan baris kosong; baris pertama setiap blok digunakan sebagai judulnya)",
    docsPlaceholder:
      "Photosynthesis\nPlants convert sunlight into energy…\n\nCooking rice\nRinse the rice, add water at a 1:1.2 ratio…",
    queryLabel: "Kueri",
    queryPlaceholder: "How do plants make food?",
    run: "Cari",
    running: "Memproses…",
    cancel: "Batal",
    cancelled: "Dibatalkan.",
    downloading: "Mengunduh file model:",
    embedding: "Menyematkan dokumen dan kueri…",
    results: "Hasil berperingkat",
    score: "Kesamaan kosinus",
    needDocs: (n: number) => `Ditemukan ${n} dokumen. Masukkan antara 2 dan 20 dokumen yang dipisahkan oleh baris kosong.`,
    needQuery: "Masukkan kueri.",
    errorPrefix: "Terjadi kesalahan: ",
  },
};

interface Doc {
  title: string;
  body: string;
  text: string;
}

interface RankedDoc extends Doc {
  score: number;
}

let cachedExtractor: AnyPipeline | null = null;

function parseDocs(raw: string): Doc[] {
  return raw
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter((block) => block !== "")
    .map((block) => {
      const lines = block.split("\n");
      if (lines.length > 1) {
        return {
          title: (lines[0] as string).trim(),
          body: lines.slice(1).join("\n").trim(),
          text: block,
        };
      }
      return { title: block.slice(0, 60), body: block, text: block };
    });
}

export default function SemanticSearch({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [docsRaw, setDocsRaw] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<RankedDoc[]>([]);
  // Generation counter for cancellation: bumping it invalidates the
  // in-flight run, whose late results are then discarded.
  const runGenRef = useRef(0);

  // Cancelling during the embedding loop stops the search for real:
  // texts are embedded one at a time and the generation is checked
  // between texts, so no further embeddings are computed. Cancelling
  // during the model download discards the run; the downloaded model
  // stays in the pipeline cache for the next run.
  const cancel = () => {
    runGenRef.current += 1;
    setBusy(false);
    setProgress(null);
    setStatus(s.cancelled);
  };

  const run = async () => {
    const docs = parseDocs(docsRaw);
    if (docs.length < 2 || docs.length > 20) {
      setError(s.needDocs(docs.length));
      return;
    }
    if (query.trim() === "") {
      setError(s.needQuery);
      return;
    }
    const gen = (runGenRef.current += 1);
    const isCurrent = () => runGenRef.current === gen;
    setBusy(true);
    setError(null);
    setResults([]);
    setProgress(null);
    try {
      if (!cachedExtractor) {
        setStatus(s.downloading);
        const { pipeline } = await loadTransformers();
        const extractor = (await pipeline("feature-extraction", MODEL_ID, {
          device: "wasm",
          dtype: "q8",
          progress_callback: makeDownloadProgressTracker(({ percent, text }) => {
            if (!isCurrent()) return;
            setProgress(percent);
            setStatus(text);
          }),
        })) as AnyPipeline;
        // Cache even when this run was cancelled mid-download: the
        // model files stay downloaded and the next run can use them.
        cachedExtractor = extractor;
        if (!isCurrent()) return;
      }
      setProgress(null);
      // Embed one text at a time (instead of one batched call) so a
      // cancel between texts stops the remaining work immediately.
      // Pooling and normalization are per-text, so the vectors — and
      // therefore the ranking — are the same as the batched version.
      const inputs = [...docs.map((d) => d.text), query];
      const vectors: Float32Array[] = [];
      for (let i = 0; i < inputs.length; i++) {
        if (!isCurrent()) return;
        setStatus(`${s.embedding} (${i + 1}/${inputs.length})`);
        const output = await cachedExtractor(inputs[i] as string, {
          pooling: "mean",
          normalize: true,
        });
        if (!isCurrent()) return; // cancelled mid-loop: stop here
        vectors.push(new Float32Array(output.data as Float32Array));
      }
      const queryVec = vectors[docs.length] as Float32Array;
      const ranked: RankedDoc[] = docs.map((doc, i) => {
        const docVec = vectors[i] as Float32Array;
        let dot = 0;
        for (let j = 0; j < docVec.length; j++) {
          dot += (docVec[j] as number) * (queryVec[j] as number);
        }
        return { ...doc, score: dot };
      });
      ranked.sort((a, b) => b.score - a.score);
      setResults(ranked);
      setStatus("");
    } catch (e) {
      if (!isCurrent()) return;
      setError(`${s.errorPrefix}${e instanceof Error ? e.message : String(e)}`);
      setStatus("");
    } finally {
      if (isCurrent()) {
        setBusy(false);
        setProgress(null);
      }
    }
  };

  return (
    <div>
      <p className="yt-muted">{s.notice}</p>
      <ModelDownloadSize locale={locale} modelId={MODEL_ID} />
      <p className="yt-muted">{s.englishNote}</p>
      <label className="yt-label" htmlFor="yt-ss-docs">
        {s.docsLabel}
      </label>
      <textarea
        id="yt-ss-docs"
        className="yt-textarea"
        rows={10}
        value={docsRaw}
        placeholder={s.docsPlaceholder}
        onChange={(e) => setDocsRaw(e.target.value)}
      />
      <label className="yt-label" htmlFor="yt-ss-query" style={{ marginTop: "12px" }}>
        {s.queryLabel}
      </label>
      <input
        id="yt-ss-query"
        className="yt-input"
        type="text"
        value={query}
        placeholder={s.queryPlaceholder}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div style={{ marginTop: "12px" }}>
        <button type="button" className="yt-btn yt-btn-primary" disabled={busy} onClick={run}>
          {busy ? s.running : s.run}
        </button>
        {busy && (
          <button
            type="button"
            className="yt-btn"
            style={{ marginLeft: "8px" }}
            onClick={cancel}
          >
            {s.cancel}
          </button>
        )}
      </div>
      {status && (
        <pre className="yt-muted" style={{ whiteSpace: "pre-wrap" }}>
          {status}
        </pre>
      )}
      {progress !== null && (
        <div
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          style={{
            height: "8px",
            borderRadius: "4px",
            background: "var(--yt-border, #e5e7eb)",
            overflow: "hidden",
            marginTop: "8px",
          }}
        >
          <div
            style={{
              height: "100%",
              borderRadius: "4px",
              background: "var(--yt-primary, #2563eb)",
              width: `${progress}%`,
            }}
          />
        </div>
      )}
      {error && <p className="yt-error">{error}</p>}
      {results.length > 0 && (
        <div style={{ marginTop: "16px" }}>
          <h3>{s.results}</h3>
          {results.map((r, i) => (
            <div className="yt-card" key={i} style={{ marginBottom: "8px" }}>
              <div className="yt-row" style={{ justifyContent: "space-between" }}>
                <strong>
                  {i + 1}. {r.title}
                </strong>
                <span className="yt-badge">
                  {s.score}: {r.score.toFixed(3)}
                </span>
              </div>
              <p style={{ margin: "6px 0 0", whiteSpace: "pre-wrap" }}>{r.body}</p>
            </div>
          ))}
        </div>
      )}
      <ModelEnvironment locale={locale} />
    </div>
  );
}
