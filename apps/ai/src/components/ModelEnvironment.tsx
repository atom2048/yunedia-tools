import { useEffect, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { Button, Progress } from "@yunedia/ui/react";
import {
  MODEL_DOWNLOADS,
  MODEL_SIZES_MEASURED_AT,
  formatBytes,
} from "../lib/model-info";
import {
  deleteModelCache,
  detectWasm,
  detectWebGpu,
} from "../lib/model-run";

/**
 * Shared support panels for the on-device model tools.
 *
 * - ModelDownloadSize: the measured first-use download size of a model,
 *   shown before the model is loaded. Models without a measured entry
 *   are honestly labelled as not measured (see lib/model-info.ts).
 * - ModelEnvironment: factual environment detection (WebGPU adapter
 *   presence, WebAssembly feature detection, and the backend these tools
 *   actually run on — every pipeline here is created with
 *   device: "wasm"), plus model-cache management: the browser storage
 *   estimate for this site and a button that deletes ONLY the
 *   Transformers.js model cache ("transformers-cache"). Tool inputs and
 *   settings live in localStorage / IndexedDB and are never touched.
 */

type Str = {
  downloadSize: (size: string, date: string) => string;
  downloadSizeUnknown: string;
  envTitle: string;
  webgpu: string;
  wasm: string;
  backend: string;
  backendValue: string;
  available: string;
  notAvailable: string;
  supported: string;
  notSupported: string;
  checking: string;
  storageLabel: string;
  storageUnavailable: string;
  deleteModels: string;
  deleting: string;
  deleted: string;
  nothingToDelete: string;
  deleteFailed: string;
  deleteNote: string;
};

const STR: Record<Locale, Str> = {
  en: {
    downloadSize: (size, date) =>
      `First-use download: about ${size} of model files (measured ${date}).`,
    downloadSizeUnknown: "First-use download: size not measured yet.",
    envTitle: "Environment & model storage",
    webgpu: "WebGPU",
    wasm: "WebAssembly",
    backend: "Execution backend",
    backendValue: "WebAssembly (WASM)",
    available: "Available",
    notAvailable: "Not available",
    supported: "Supported",
    notSupported: "Not supported",
    checking: "Checking…",
    storageLabel: "Storage used by this site (browser estimate)",
    storageUnavailable: "Not available in this browser",
    deleteModels: "Delete downloaded models",
    deleting: "Deleting…",
    deleted: "Downloaded models deleted. They will download again on next use.",
    nothingToDelete: "No downloaded models were cached.",
    deleteFailed: "Could not delete the downloaded models.",
    deleteNote:
      "This deletes only the model files the on-device AI tools cached (the browser's “transformers-cache” storage). Your inputs, settings and other saved data are not touched.",
  },
  ja: {
    downloadSize: (size, date) =>
      `初回ダウンロード：モデルファイル約 ${size}（${date} 実測）。`,
    downloadSizeUnknown: "初回ダウンロード：サイズは未計測。",
    envTitle: "実行環境とモデルの保存",
    webgpu: "WebGPU",
    wasm: "WebAssembly",
    backend: "実行バックエンド",
    backendValue: "WebAssembly（WASM）",
    available: "利用可能",
    notAvailable: "利用不可",
    supported: "対応",
    notSupported: "非対応",
    checking: "確認中…",
    storageLabel: "このサイトが使う保存容量（ブラウザの見積もり）",
    storageUnavailable: "このブラウザでは取得できない",
    deleteModels: "ダウンロード済みモデルを削除",
    deleting: "削除中…",
    deleted: "ダウンロード済みモデルを削除した。次回利用時に再ダウンロードされる。",
    nothingToDelete: "キャッシュ済みのモデルはなかった。",
    deleteFailed: "モデルを削除できなかった。",
    deleteNote:
      "削除されるのは、オンデバイスAIツールがキャッシュしたモデルファイル（ブラウザの「transformers-cache」ストレージ）だけ。入力内容や設定などの保存データには触れない。",
  },
  es: {
    downloadSize: (size, date) =>
      `Descarga inicial: aproximadamente ${size} de archivos del modelo (medido el ${date}).`,
    downloadSizeUnknown: "Descarga inicial: tamaño aún no medido.",
    envTitle: "Entorno y almacenamiento de modelos",
    webgpu: "WebGPU",
    wasm: "WebAssembly",
    backend: "Backend de ejecución",
    backendValue: "WebAssembly (WASM)",
    available: "Disponible",
    notAvailable: "No disponible",
    supported: "Compatible",
    notSupported: "No compatible",
    checking: "Comprobando…",
    storageLabel: "Almacenamiento usado por este sitio (estimación del navegador)",
    storageUnavailable: "No disponible en este navegador",
    deleteModels: "Eliminar modelos descargados",
    deleting: "Eliminando…",
    deleted: "Modelos descargados eliminados. Se descargarán de nuevo en el próximo uso.",
    nothingToDelete: "No había modelos descargados en caché.",
    deleteFailed: "No se pudieron eliminar los modelos descargados.",
    deleteNote:
      "Esto elimina solo los archivos de modelo que las herramientas de IA en el dispositivo guardaron en caché (el almacenamiento «transformers-cache» del navegador). Tus entradas, ajustes y otros datos guardados no se tocan.",
  },
  fr: {
    downloadSize: (size, date) =>
      `Téléchargement initial : environ ${size} de fichiers du modèle (mesuré le ${date}).`,
    downloadSizeUnknown: "Téléchargement initial : taille non encore mesurée.",
    envTitle: "Environnement et stockage des modèles",
    webgpu: "WebGPU",
    wasm: "WebAssembly",
    backend: "Backend d'exécution",
    backendValue: "WebAssembly (WASM)",
    available: "Disponible",
    notAvailable: "Non disponible",
    supported: "Pris en charge",
    notSupported: "Non pris en charge",
    checking: "Vérification…",
    storageLabel: "Stockage utilisé par ce site (estimation du navigateur)",
    storageUnavailable: "Non disponible dans ce navigateur",
    deleteModels: "Supprimer les modèles téléchargés",
    deleting: "Suppression…",
    deleted: "Modèles téléchargés supprimés. Ils seront retéléchargés lors de la prochaine utilisation.",
    nothingToDelete: "Aucun modèle téléchargé n'était en cache.",
    deleteFailed: "Impossible de supprimer les modèles téléchargés.",
    deleteNote:
      "Cela supprime uniquement les fichiers de modèle mis en cache par les outils d'IA sur l'appareil (le stockage « transformers-cache » du navigateur). Vos saisies, réglages et autres données enregistrées ne sont pas touchés.",
  },
  de: {
    downloadSize: (size, date) =>
      `Erster Download: etwa ${size} Modelldateien (gemessen am ${date}).`,
    downloadSizeUnknown: "Erster Download: Größe noch nicht gemessen.",
    envTitle: "Umgebung & Modellspeicher",
    webgpu: "WebGPU",
    wasm: "WebAssembly",
    backend: "Ausführungs-Backend",
    backendValue: "WebAssembly (WASM)",
    available: "Verfügbar",
    notAvailable: "Nicht verfügbar",
    supported: "Unterstützt",
    notSupported: "Nicht unterstützt",
    checking: "Wird geprüft…",
    storageLabel: "Von dieser Website genutzter Speicher (Schätzung des Browsers)",
    storageUnavailable: "In diesem Browser nicht verfügbar",
    deleteModels: "Heruntergeladene Modelle löschen",
    deleting: "Wird gelöscht…",
    deleted: "Heruntergeladene Modelle gelöscht. Sie werden bei der nächsten Nutzung erneut heruntergeladen.",
    nothingToDelete: "Es waren keine heruntergeladenen Modelle zwischengespeichert.",
    deleteFailed: "Die heruntergeladenen Modelle konnten nicht gelöscht werden.",
    deleteNote:
      "Dies löscht nur die Modelldateien, die die On-Device-KI-Tools zwischengespeichert haben (der „transformers-cache“-Speicher des Browsers). Ihre Eingaben, Einstellungen und anderen gespeicherten Daten bleiben unberührt.",
  },
  "pt-BR": {
    downloadSize: (size, date) =>
      `Download inicial: aproximadamente ${size} de arquivos do modelo (medido em ${date}).`,
    downloadSizeUnknown: "Download inicial: tamanho ainda não medido.",
    envTitle: "Ambiente e armazenamento de modelos",
    webgpu: "WebGPU",
    wasm: "WebAssembly",
    backend: "Backend de execução",
    backendValue: "WebAssembly (WASM)",
    available: "Disponível",
    notAvailable: "Não disponível",
    supported: "Suportado",
    notSupported: "Não suportado",
    checking: "Verificando…",
    storageLabel: "Armazenamento usado por este site (estimativa do navegador)",
    storageUnavailable: "Não disponível neste navegador",
    deleteModels: "Excluir modelos baixados",
    deleting: "Excluindo…",
    deleted: "Modelos baixados excluídos. Eles serão baixados novamente no próximo uso.",
    nothingToDelete: "Nenhum modelo baixado estava em cache.",
    deleteFailed: "Não foi possível excluir os modelos baixados.",
    deleteNote:
      "Isso exclui apenas os arquivos de modelo que as ferramentas de IA no dispositivo armazenaram em cache (o armazenamento “transformers-cache” do navegador). Suas entradas, configurações e outros dados salvos não são alterados.",
  },
  ko: {
    downloadSize: (size, date) =>
      `첫 다운로드: 모델 파일 약 ${size}(${date} 측정).`,
    downloadSizeUnknown: "첫 다운로드: 크기가 아직 측정되지 않았습니다.",
    envTitle: "실행 환경 및 모델 저장",
    webgpu: "WebGPU",
    wasm: "WebAssembly",
    backend: "실행 백엔드",
    backendValue: "WebAssembly(WASM)",
    available: "사용 가능",
    notAvailable: "사용 불가",
    supported: "지원됨",
    notSupported: "지원되지 않음",
    checking: "확인 중…",
    storageLabel: "이 사이트가 사용하는 저장 공간(브라우저 추정치)",
    storageUnavailable: "이 브라우저에서는 사용할 수 없음",
    deleteModels: "다운로드한 모델 삭제",
    deleting: "삭제 중…",
    deleted: "다운로드한 모델을 삭제했습니다. 다음 사용 시 다시 다운로드됩니다.",
    nothingToDelete: "캐시된 다운로드 모델이 없었습니다.",
    deleteFailed: "다운로드한 모델을 삭제할 수 없었습니다.",
    deleteNote:
      "삭제되는 것은 온디바이스 AI 도구가 캐시한 모델 파일(브라우저의 “transformers-cache” 저장소)뿐입니다. 입력 내용, 설정, 그 밖의 저장 데이터는 건드리지 않습니다.",
  },
  "zh-Hans": {
    downloadSize: (size, date) =>
      `首次下载：模型文件约 ${size}（${date} 实测）。`,
    downloadSizeUnknown: "首次下载：大小尚未测量。",
    envTitle: "运行环境与模型存储",
    webgpu: "WebGPU",
    wasm: "WebAssembly",
    backend: "执行后端",
    backendValue: "WebAssembly (WASM)",
    available: "可用",
    notAvailable: "不可用",
    supported: "支持",
    notSupported: "不支持",
    checking: "正在检查…",
    storageLabel: "本站使用的存储空间（浏览器估算）",
    storageUnavailable: "此浏览器中不可用",
    deleteModels: "删除已下载的模型",
    deleting: "正在删除…",
    deleted: "已下载的模型已删除。下次使用时将重新下载。",
    nothingToDelete: "没有缓存的已下载模型。",
    deleteFailed: "无法删除已下载的模型。",
    deleteNote:
      "此操作仅删除设备端 AI 工具缓存的模型文件（浏览器的“transformers-cache”存储）。您的输入、设置和其他保存的数据不会受到影响。",
  },
  "zh-Hant": {
    downloadSize: (size, date) =>
      `首次下載：模型檔案約 ${size}（${date} 實測）。`,
    downloadSizeUnknown: "首次下載：大小尚未測量。",
    envTitle: "執行環境與模型儲存",
    webgpu: "WebGPU",
    wasm: "WebAssembly",
    backend: "執行後端",
    backendValue: "WebAssembly (WASM)",
    available: "可用",
    notAvailable: "不可用",
    supported: "支援",
    notSupported: "不支援",
    checking: "正在檢查…",
    storageLabel: "本站使用的儲存空間（瀏覽器估算）",
    storageUnavailable: "此瀏覽器中不可用",
    deleteModels: "刪除已下載的模型",
    deleting: "正在刪除…",
    deleted: "已下載的模型已刪除。下次使用時將重新下載。",
    nothingToDelete: "沒有快取的已下載模型。",
    deleteFailed: "無法刪除已下載的模型。",
    deleteNote:
      "此操作僅刪除裝置端 AI 工具快取的模型檔案（瀏覽器的「transformers-cache」儲存空間）。您的輸入、設定和其他已儲存的資料不會受到影響。",
  },
  hi: {
    downloadSize: (size, date) =>
      `पहला डाउनलोड: मॉडल फ़ाइलों का लगभग ${size} (${date} को मापा गया)।`,
    downloadSizeUnknown: "पहला डाउनलोड: आकार अभी मापा नहीं गया है।",
    envTitle: "पर्यावरण और मॉडल संग्रहण",
    webgpu: "WebGPU",
    wasm: "WebAssembly",
    backend: "निष्पादन बैकएंड",
    backendValue: "WebAssembly (WASM)",
    available: "उपलब्ध",
    notAvailable: "उपलब्ध नहीं",
    supported: "समर्थित",
    notSupported: "समर्थित नहीं",
    checking: "जाँच हो रही है…",
    storageLabel: "इस साइट द्वारा उपयोग किया गया संग्रहण (ब्राउज़र अनुमान)",
    storageUnavailable: "इस ब्राउज़र में उपलब्ध नहीं",
    deleteModels: "डाउनलोड किए गए मॉडल हटाएँ",
    deleting: "हटाया जा रहा है…",
    deleted: "डाउनलोड किए गए मॉडल हटा दिए गए। अगले उपयोग पर वे फिर से डाउनलोड होंगे।",
    nothingToDelete: "कोई डाउनलोड किया गया मॉडल कैश में नहीं था।",
    deleteFailed: "डाउनलोड किए गए मॉडल हटाए नहीं जा सके।",
    deleteNote:
      "यह केवल उन मॉडल फ़ाइलों को हटाता है जिन्हें ऑन-डिवाइस AI टूल ने कैश किया था (ब्राउज़र का “transformers-cache” संग्रहण)। आपके इनपुट, सेटिंग और अन्य सहेजा गया डेटा नहीं छुआ जाता।",
  },
  ar: {
    downloadSize: (size, date) =>
      `التنزيل الأول: حوالي ${size} من ملفات النموذج (تم القياس في ${date}).`,
    downloadSizeUnknown: "التنزيل الأول: لم يتم قياس الحجم بعد.",
    envTitle: "البيئة وتخزين النماذج",
    webgpu: "WebGPU",
    wasm: "WebAssembly",
    backend: "واجهة التنفيذ",
    backendValue: "WebAssembly (WASM)",
    available: "متاح",
    notAvailable: "غير متاح",
    supported: "مدعوم",
    notSupported: "غير مدعوم",
    checking: "جارٍ التحقق…",
    storageLabel: "التخزين الذي يستخدمه هذا الموقع (تقدير المتصفح)",
    storageUnavailable: "غير متاح في هذا المتصفح",
    deleteModels: "حذف النماذج التي تم تنزيلها",
    deleting: "جارٍ الحذف…",
    deleted: "تم حذف النماذج التي تم تنزيلها. ستتم إعادة تنزيلها عند الاستخدام التالي.",
    nothingToDelete: "لم تكن هناك نماذج منزّلة في ذاكرة التخزين المؤقت.",
    deleteFailed: "تعذر حذف النماذج التي تم تنزيلها.",
    deleteNote:
      "يحذف هذا فقط ملفات النماذج التي خزّنتها أدوات الذكاء الاصطناعي على الجهاز مؤقتًا (تخزين «transformers-cache» في المتصفح). لا يتم المساس بإدخالاتك وإعداداتك وبياناتك المحفوظة الأخرى.",
  },
  id: {
    downloadSize: (size, date) =>
      `Unduhan pertama: sekitar ${size} file model (diukur pada ${date}).`,
    downloadSizeUnknown: "Unduhan pertama: ukuran belum diukur.",
    envTitle: "Lingkungan & penyimpanan model",
    webgpu: "WebGPU",
    wasm: "WebAssembly",
    backend: "Backend eksekusi",
    backendValue: "WebAssembly (WASM)",
    available: "Tersedia",
    notAvailable: "Tidak tersedia",
    supported: "Didukung",
    notSupported: "Tidak didukung",
    checking: "Memeriksa…",
    storageLabel: "Penyimpanan yang digunakan situs ini (perkiraan browser)",
    storageUnavailable: "Tidak tersedia di browser ini",
    deleteModels: "Hapus model yang diunduh",
    deleting: "Menghapus…",
    deleted: "Model yang diunduh telah dihapus. Model akan diunduh lagi pada penggunaan berikutnya.",
    nothingToDelete: "Tidak ada model unduhan yang tersimpan di cache.",
    deleteFailed: "Tidak dapat menghapus model yang diunduh.",
    deleteNote:
      "Ini hanya menghapus file model yang di-cache oleh alat AI di perangkat (penyimpanan “transformers-cache” browser). Input, pengaturan, dan data tersimpan lainnya tidak disentuh.",
  },
};

/**
 * The aggregate download progress bar shown while a model downloads.
 * Identical markup was previously copy-pasted into AiTranscription,
 * ImageClassification and SemanticSearch (Phase Q2 dedupe). Renders
 * nothing while the percentage is unknown. The percentage is real —
 * it comes from the Transformers.js download progress events — so
 * the shared Progress renders it as a determinate bar (UI-4 WS4:
 * the hand-rolled progressbar markup became the shared component).
 * The label is the consuming tool's own "downloading" string.
 */
export function DownloadProgressBar({
  percent,
  label,
}: {
  percent: number | null;
  label: string;
}) {
  if (percent === null) return null;
  return (
    <div style={{ marginTop: "8px" }}>
      <Progress value={percent} max={100} label={label} />
    </div>
  );
}

export function ModelDownloadSize({
  locale,
  modelId,
}: {
  locale: Locale;
  modelId: string;
}) {
  const s = STR[locale] ?? STR.en;
  const info = MODEL_DOWNLOADS[modelId];
  return (
    <p className="yt-muted">
      {info
        ? s.downloadSize(formatBytes(info.bytes), MODEL_SIZES_MEASURED_AT)
        : s.downloadSizeUnknown}
    </p>
  );
}

type Tri = "checking" | "yes" | "no";

export function ModelEnvironment({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [webgpu, setWebgpu] = useState<Tri>("checking");
  const [wasm, setWasm] = useState<Tri>("checking");
  const [usage, setUsage] = useState<number | null>(null);
  const [usageKnown, setUsageKnown] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteMsg, setDeleteMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    // Capability detection lives in lib/model-run (Phase Q2): WASM is a
    // synchronous minimal-module validation; WebGPU counts as available
    // only when an adapter can actually be obtained.
    setWasm(detectWasm() ? "yes" : "no");
    void detectWebGpu().then((ok) => {
      if (!cancelled) setWebgpu(ok ? "yes" : "no");
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const refreshUsage = async () => {
    try {
      if (typeof navigator.storage?.estimate === "function") {
        const est = await navigator.storage.estimate();
        setUsage(typeof est.usage === "number" ? est.usage : null);
        setUsageKnown(true);
      }
    } catch {
      /* estimate unavailable; the UI says so */
    }
  };

  useEffect(() => {
    void refreshUsage();
  }, []);

  const deleteModels = async () => {
    setDeleting(true);
    setDeleteMsg(null);
    // Cache handling lives in lib/model-run (Phase Q2); the result maps
    // onto the same three messages as before.
    const result = await deleteModelCache();
    setDeleteMsg(
      result === "deleted"
        ? s.deleted
        : result === "absent"
          ? s.nothingToDelete
          : s.deleteFailed,
    );
    setDeleting(false);
    void refreshUsage();
  };

  const tri = (v: Tri, yes: string, no: string) =>
    v === "checking" ? s.checking : v === "yes" ? yes : no;

  const rows: { label: string; value: string }[] = [
    { label: s.webgpu, value: tri(webgpu, s.available, s.notAvailable) },
    { label: s.wasm, value: tri(wasm, s.supported, s.notSupported) },
    { label: s.backend, value: s.backendValue },
    {
      label: s.storageLabel,
      value: usageKnown
        ? usage !== null
          ? formatBytes(usage)
          : s.storageUnavailable
        : s.checking,
    },
  ];

  return (
    <div className="yt-card" style={{ marginTop: "16px" }}>
      {/* UI-7: promoted to h2 for heading order; the inline size/margin
          preserve the .yt-card h3 rendering (1rem, 6px bottom) so the
          level change stays purely semantic inside the card. */}
      <h2 style={{ marginTop: 0, marginBottom: "6px", fontSize: "1rem" }}>{s.envTitle}</h2>
      {rows.map((r) => (
        <div
          className="yt-row"
          key={r.label}
          style={{ justifyContent: "space-between", marginBottom: "6px" }}
        >
          <span className="yt-muted">{r.label}</span>
          <span>{r.value}</span>
        </div>
      ))}
      <div style={{ marginTop: "10px" }}>
        <Button
          disabled={deleting}
          onClick={() => void deleteModels()}
        >
          {deleting ? s.deleting : s.deleteModels}
        </Button>
      </div>
      {deleteMsg && <p className="yt-muted">{deleteMsg}</p>}
      <p className="yt-muted">{s.deleteNote}</p>
    </div>
  );
}
