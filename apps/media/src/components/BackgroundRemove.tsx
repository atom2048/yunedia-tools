import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { formatBytes, stripExt } from "../lib/files";
import { useUnsavedGuard } from "../lib/unsaved-guard";
import { FileDropzone, Progress } from "@yunedia/ui/react";

const STR = {
  en: {
    chooseImage: "Choose an image",
    unsupportedImage: "not an image file; it was skipped.",
    run: "Remove background",
    working: "Processing…",
    stageFetch: "Downloading the model and runtime (first run only)…",
    stageCompute: "Removing the background…",
    stageOther: "Processing…",
    original: "Original",
    result: "Result (transparent background)",
    download: "Download PNG",
    resultSize: "Result size",
    error:
      "Background removal failed. The first run needs a connection to download the model; please check your connection and try again.",
  },
  ja: {
    chooseImage: "画像を選択",
    unsupportedImage: "画像ファイルではないため除外しました。",
    run: "背景を除去",
    working: "処理中…",
    stageFetch: "モデルとランタイムをダウンロード中（初回のみ）…",
    stageCompute: "背景を除去中…",
    stageOther: "処理中…",
    original: "元の画像",
    result: "結果（背景が透明）",
    download: "PNGをダウンロード",
    resultSize: "結果サイズ",
    error:
      "背景の除去に失敗しました。初回はモデルのダウンロードに接続が必要です。接続を確認して、もう一度お試しください。",
  },
  es: {
    chooseImage: "Elige una imagen",
    unsupportedImage: "no es un archivo de imagen; se omitió.",
    run: "Eliminar fondo",
    working: "Procesando…",
    stageFetch: "Descargando el modelo y el entorno de ejecución (solo la primera vez)…",
    stageCompute: "Eliminando el fondo…",
    stageOther: "Procesando…",
    original: "Original",
    result: "Resultado (fondo transparente)",
    download: "Descargar PNG",
    resultSize: "Tamaño del resultado",
    error:
      "Error al eliminar el fondo. La primera vez se necesita conexión para descargar el modelo; comprueba tu conexión e inténtalo de nuevo.",
  },
  fr: {
    chooseImage: "Choisir une image",
    unsupportedImage: "n'est pas un fichier image; il a été ignoré.",
    run: "Supprimer l'arrière-plan",
    working: "Traitement…",
    stageFetch: "Téléchargement du modèle et de l'environnement d'exécution (première fois uniquement)…",
    stageCompute: "Suppression de l'arrière-plan…",
    stageOther: "Traitement…",
    original: "Original",
    result: "Résultat (arrière-plan transparent)",
    download: "Télécharger PNG",
    resultSize: "Taille du résultat",
    error:
      "Échec de la suppression de l'arrière-plan. La première utilisation nécessite une connexion pour télécharger le modèle ; vérifiez votre connexion et réessayez.",
  },
  de: {
    chooseImage: "Bild auswählen",
    unsupportedImage: "keine Bilddatei; sie wurde übersprungen.",
    run: "Hintergrund entfernen",
    working: "Verarbeitung…",
    stageFetch: "Modell und Laufzeit werden heruntergeladen (nur beim ersten Start)…",
    stageCompute: "Hintergrund wird entfernt…",
    stageOther: "Verarbeitung…",
    original: "Original",
    result: "Ergebnis (transparenter Hintergrund)",
    download: "PNG herunterladen",
    resultSize: "Ergebnisgröße",
    error:
      "Hintergrundentfernung fehlgeschlagen. Beim ersten Start ist eine Verbindung zum Herunterladen des Modells erforderlich; prüfe deine Verbindung und versuche es erneut.",
  },
  "pt-BR": {
    chooseImage: "Escolher uma imagem",
    unsupportedImage: "não é um arquivo de imagem; foi ignorado.",
    run: "Remover fundo",
    working: "Processando…",
    stageFetch: "Baixando o modelo e o runtime (apenas na primeira vez)…",
    stageCompute: "Removendo o fundo…",
    stageOther: "Processando…",
    original: "Original",
    result: "Resultado (fundo transparente)",
    download: "Baixar PNG",
    resultSize: "Tamanho do resultado",
    error:
      "Falha ao remover o fundo. Na primeira execução, é necessária uma conexão para baixar o modelo; verifique sua conexão e tente novamente.",
  },
  ko: {
    chooseImage: "이미지 선택",
    unsupportedImage: "이미지 파일이 아니어서 제외했습니다.",
    run: "배경 제거",
    working: "처리 중…",
    stageFetch: "모델과 런타임 다운로드 중 (첫 실행 시에만)…",
    stageCompute: "배경 제거 중…",
    stageOther: "처리 중…",
    original: "원본",
    result: "결과 (투명 배경)",
    download: "PNG 다운로드",
    resultSize: "결과 크기",
    error:
      "배경 제거에 실패했습니다. 첫 실행 시 모델 다운로드에 연결이 필요합니다. 연결을 확인하고 다시 시도하세요.",
  },
  "zh-Hans": {
    chooseImage: "选择图片",
    unsupportedImage: "不是图像文件，已跳过。",
    run: "去除背景",
    working: "处理中…",
    stageFetch: "正在下载模型和运行时（仅首次）…",
    stageCompute: "正在去除背景…",
    stageOther: "处理中…",
    original: "原图",
    result: "结果（透明背景）",
    download: "下载 PNG",
    resultSize: "结果大小",
    error:
      "背景去除失败。首次运行需要网络连接来下载模型；请检查网络连接后重试。",
  },
  "zh-Hant": {
    chooseImage: "選擇圖片",
    unsupportedImage: "不是影像檔案，已跳過。",
    run: "去除背景",
    working: "處理中…",
    stageFetch: "正在下載模型和執行環境（僅首次）…",
    stageCompute: "正在去除背景…",
    stageOther: "處理中…",
    original: "原圖",
    result: "結果（透明背景）",
    download: "下載 PNG",
    resultSize: "結果大小",
    error:
      "背景去除失敗。首次執行需要網路連線來下載模型；請檢查網路連線後再試一次。",
  },
  hi: {
    chooseImage: "एक छवि चुनें",
    unsupportedImage: "छवि फ़ाइल नहीं है; छोड़ दिया गया।",
    run: "पृष्ठभूमि हटाएँ",
    working: "प्रोसेस हो रहा है…",
    stageFetch: "मॉडल और रनटाइम डाउनलोड हो रहा है (केवल पहली बार)…",
    stageCompute: "पृष्ठभूमि हटाई जा रही है…",
    stageOther: "प्रोसेस हो रहा है…",
    original: "मूल",
    result: "परिणाम (पारदर्शी पृष्ठभूमि)",
    download: "PNG डाउनलोड करें",
    resultSize: "परिणाम का आकार",
    error:
      "पृष्ठभूमि हटाना विफल रहा। पहली बार मॉडल डाउनलोड करने के लिए कनेक्शन आवश्यक है; कृपया अपना कनेक्शन जाँचें और फिर से प्रयास करें।",
  },
  ar: {
    chooseImage: "اختر صورة",
    unsupportedImage: "ليس ملف صورة؛ تم تخطيه.",
    run: "إزالة الخلفية",
    working: "جارٍ المعالجة…",
    stageFetch: "جارٍ تنزيل النموذج وبيئة التشغيل (في المرة الأولى فقط)…",
    stageCompute: "جارٍ إزالة الخلفية…",
    stageOther: "جارٍ المعالجة…",
    original: "الأصلية",
    result: "النتيجة (خلفية شفافة)",
    download: "تنزيل PNG",
    resultSize: "حجم النتيجة",
    error:
      "فشلت إزالة الخلفية. في المرة الأولى يلزم اتصال لتنزيل النموذج؛ يُرجى التحقق من اتصالك والمحاولة مرة أخرى.",
  },
  id: {
    chooseImage: "Pilih gambar",
    unsupportedImage: "bukan file gambar; dilewati.",
    run: "Hapus latar belakang",
    working: "Memproses…",
    stageFetch: "Mengunduh model dan runtime (hanya penggunaan pertama)…",
    stageCompute: "Menghapus latar belakang…",
    stageOther: "Memproses…",
    original: "Asli",
    result: "Hasil (latar belakang transparan)",
    download: "Unduh PNG",
    resultSize: "Ukuran hasil",
    error:
      "Penghapusan latar belakang gagal. Pada penggunaan pertama, diperlukan koneksi untuk mengunduh model; periksa koneksi Anda dan coba lagi.",
  },
} as const;

type Strings = (typeof STR)["en"];

function stageLabel(s: Strings, key: string): string {
  if (key.startsWith("fetch")) return s.stageFetch;
  if (key.startsWith("compute")) return s.stageCompute;
  return s.stageOther;
}

export default function BackgroundRemove({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [resultUrl, setResultUrl] = useState("");
  const [resultBytes, setResultBytes] = useState(0);
  const [error, setError] = useState("");
  const urlsRef = useRef<string[]>([]);
  // Source photos are never persisted: warn before losing the work.
  useUnsavedGuard(file !== null);

  useEffect(() => {
    return () => {
      for (const u of urlsRef.current) URL.revokeObjectURL(u);
    };
  }, []);

  const pick = (f: File | undefined) => {
    setError("");
    setResultUrl("");
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (!f) {
      setFile(null);
      setPreviewUrl("");
      return;
    }
    setFile(f);
    const url = URL.createObjectURL(f);
    urlsRef.current.push(url);
    setPreviewUrl(url);
  };

  const run = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    setResultUrl("");
    setStage(s.stageOther);
    setProgress(null);
    try {
      const { removeBackground } = await import("@imgly/background-removal");
      const blob = await removeBackground(file, {
        progress: (key: string, current: number, total: number) => {
          setStage(stageLabel(s, key));
          setProgress(total > 0 ? current / total : null);
        },
      });
      const url = URL.createObjectURL(blob);
      urlsRef.current.push(url);
      setResultBytes(blob.size);
      setResultUrl(url);
    } catch {
      setError(s.error);
    } finally {
      setBusy(false);
      setStage("");
      setProgress(null);
    }
  };

  return (
    <div>
      <FileDropzone
        accept="image/*"
        multiple={false}
        label={s.chooseImage}
        onFiles={(selected) => pick(selected[0])}
        unsupportedMessage={s.unsupportedImage}
      />
      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}
      {busy && (
        <div style={{ marginTop: "1rem" }} aria-busy="true">
          <p className="yt-muted">{stage || s.working}</p>
          {progress !== null ? (
            <Progress value={progress} max={1} label={stage || s.working} />
          ) : (
            <Progress label={stage || s.working} />
          )}
        </div>
      )}
      <div className="yt-toolbar" style={{ marginTop: "1rem" }}>
        <button type="button" className="yt-btn yt-btn-primary" disabled={!file || busy} onClick={run}>
          {busy ? s.working : s.run}
        </button>
      </div>
      {previewUrl && (
        <>
          <h3>{s.original}</h3>
          <div className="yt-surface-frame">
            <img
              className="yt-preview-img"
              src={previewUrl}
              alt=""
              style={{ maxHeight: "360px", display: "block" }}
            />
          </div>
        </>
      )}
      {resultUrl && file && (
        <>
          <h3>{s.result}</h3>
          <div className="yt-checkerboard yt-surface-frame" style={{ padding: "12px" }}>
            <img className="yt-preview-img" src={resultUrl} alt="" style={{ maxHeight: "360px" }} />
          </div>
          <p className="yt-muted">
            {s.resultSize}: {formatBytes(resultBytes)}
          </p>
          <div className="yt-toolbar">
            <a
              className="yt-btn yt-btn-primary"
              href={resultUrl}
              download={`${stripExt(file.name)}-no-background.png`}
            >
              {s.download}
            </a>
          </div>
        </>
      )}
    </div>
  );
}
