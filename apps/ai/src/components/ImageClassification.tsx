import { useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import {
  loadTransformers,
  makeDownloadProgressTracker,
  type AnyPipeline,
} from "../lib/transformers";
import { ModelDownloadSize, ModelEnvironment } from "./ModelEnvironment";

const MODEL_ID = "Xenova/vit-base-patch16-224";

const STR = {
  en: {
    notice:
      "First use downloads the ViT image-classification model (Xenova/vit-base-patch16-224, quantized build) from Hugging Face. After the download, classification runs entirely on your device and your image is never uploaded anywhere.",
    choose: "Choose an image (or take a photo)",
    run: "Classify image",
    running: "Working…",
    cancel: "Cancel",
    cancelled: "Cancelled. The result still being computed will be discarded when it finishes.",
    downloading: "Downloading model files:",
    classifying: "Classifying…",
    results: "Top predictions",
    labelsNote:
      "Labels are the 1,000 ImageNet-1k classes, in English. Scores are the model's confidence, not a guarantee — this model is a general-purpose demo-grade classifier.",
    errorPrefix: "Something went wrong: ",
    noImage: "Choose an image first.",
  },
  ja: {
    notice:
      "初回利用時に ViT 画像分類モデル（Xenova/vit-base-patch16-224、量子化ビルド）を Hugging Face からダウンロードする。ダウンロード後は分類はすべて端末上で行われ、画像がどこかへアップロードされることはない。",
    choose: "画像を選ぶ（または写真を撮る）",
    run: "画像を分類する",
    running: "処理中…",
    cancel: "キャンセル",
    cancelled: "キャンセルした。計算中の結果は、完了しても破棄される。",
    downloading: "モデルファイルをダウンロード中：",
    classifying: "分類中…",
    results: "予測トップ5",
    labelsNote:
      "ラベルは ImageNet-1k の1,000クラスで、英語表記。スコアはモデルの確信度で、正しさの保証ではない（汎用のデモ水準の分類器）。",
    errorPrefix: "エラーが発生した：",
    noImage: "先に画像を選んでください。",
  },
  es: {
    notice:
      "El primer uso descarga el modelo de clasificación de imágenes ViT (Xenova/vit-base-patch16-224, versión cuantizada) desde Hugging Face. Tras la descarga, la clasificación se realiza por completo en tu dispositivo y tu imagen nunca se sube a ningún sitio.",
    choose: "Elige una imagen (o haz una foto)",
    run: "Clasificar imagen",
    running: "Procesando…",
    cancel: "Cancelar",
    cancelled: "Cancelado. El resultado que aún se está calculando se descartará cuando termine.",
    downloading: "Descargando archivos del modelo:",
    classifying: "Clasificando…",
    results: "Mejores predicciones",
    labelsNote:
      "Las etiquetas son las 1.000 clases de ImageNet-1k, en inglés. Las puntuaciones son la confianza del modelo, no una garantía: este modelo es un clasificador general de nivel de demostración.",
    errorPrefix: "Algo salió mal: ",
    noImage: "Primero elige una imagen.",
  },
  fr: {
    notice:
      "La première utilisation télécharge le modèle de classification d'images ViT (Xenova/vit-base-patch16-224, version quantifiée) depuis Hugging Face. Après le téléchargement, la classification s'effectue entièrement sur votre appareil et votre image n'est jamais envoyée nulle part.",
    choose: "Choisissez une image (ou prenez une photo)",
    run: "Classifier l'image",
    running: "Traitement…",
    cancel: "Annuler",
    cancelled: "Annulé. Le résultat encore en cours de calcul sera ignoré à la fin.",
    downloading: "Téléchargement des fichiers du modèle :",
    classifying: "Classification…",
    results: "Meilleures prédictions",
    labelsNote:
      "Les étiquettes sont les 1 000 classes d'ImageNet-1k, en anglais. Les scores correspondent à la confiance du modèle, pas à une garantie : ce modèle est un classifieur généraliste de niveau démonstration.",
    errorPrefix: "Une erreur s'est produite : ",
    noImage: "Choisissez d'abord une image.",
  },
  de: {
    notice:
      "Bei der ersten Nutzung wird das ViT-Bildklassifizierungsmodell (Xenova/vit-base-patch16-224, quantisierte Version) von Hugging Face heruntergeladen. Nach dem Download läuft die Klassifizierung vollständig auf Ihrem Gerät und Ihr Bild wird nirgendwo hochgeladen.",
    choose: "Bild auswählen (oder Foto aufnehmen)",
    run: "Bild klassifizieren",
    running: "Wird verarbeitet…",
    cancel: "Abbrechen",
    cancelled: "Abgebrochen. Das noch laufende Ergebnis wird am Ende verworfen.",
    downloading: "Modelldateien werden heruntergeladen:",
    classifying: "Wird klassifiziert…",
    results: "Top-Vorhersagen",
    labelsNote:
      "Die Labels sind die 1.000 ImageNet-1k-Klassen auf Englisch. Die Werte geben die Sicherheit des Modells an, sind aber keine Garantie - dieses Modell ist ein allgemeiner Klassifizierer auf Demo-Niveau.",
    errorPrefix: "Etwas ist schiefgelaufen: ",
    noImage: "Wählen Sie zuerst ein Bild aus.",
  },
  "pt-BR": {
    notice:
      "O primeiro uso baixa o modelo de classificação de imagens ViT (Xenova/vit-base-patch16-224, versão quantizada) do Hugging Face. Após o download, a classificação é executada inteiramente no seu dispositivo e sua imagem nunca é enviada para lugar nenhum.",
    choose: "Escolha uma imagem (ou tire uma foto)",
    run: "Classificar imagem",
    running: "Processando…",
    cancel: "Cancelar",
    cancelled: "Cancelado. O resultado ainda em cálculo será descartado ao terminar.",
    downloading: "Baixando arquivos do modelo:",
    classifying: "Classificando…",
    results: "Principais previsões",
    labelsNote:
      "Os rótulos são as 1.000 classes do ImageNet-1k, em inglês. As pontuações são a confiança do modelo, não uma garantia — este modelo é um classificador de uso geral, em nível de demonstração.",
    errorPrefix: "Algo deu errado: ",
    noImage: "Escolha uma imagem primeiro.",
  },
  ko: {
    notice:
      "처음 사용할 때 ViT 이미지 분류 모델(Xenova/vit-base-patch16-224, 양자화 빌드)을 Hugging Face에서 다운로드합니다. 다운로드 후에는 분류가 전적으로 사용자의 기기에서 수행되며, 이미지가 어디에도 업로드되지 않습니다.",
    choose: "이미지 선택 (또는 사진 촬영)",
    run: "이미지 분류하기",
    running: "처리 중…",
    cancel: "취소",
    cancelled: "취소했습니다. 아직 계산 중인 결과는 완료되어도 버려집니다.",
    downloading: "모델 파일 다운로드 중:",
    classifying: "분류 중…",
    results: "상위 예측 결과",
    labelsNote:
      "레이블은 ImageNet-1k의 1,000개 클래스로, 영어로 표시됩니다. 점수는 모델의 확신도일 뿐 정확성을 보장하지 않습니다. 이 모델은 범용 데모 수준의 분류기입니다.",
    errorPrefix: "문제가 발생했습니다: ",
    noImage: "먼저 이미지를 선택하세요.",
  },
  "zh-Hans": {
    notice:
      "首次使用时会从 Hugging Face 下载 ViT 图像分类模型（Xenova/vit-base-patch16-224，量化版本）。下载完成后，分类完全在您的设备上运行，您的图像绝不会上传到任何地方。",
    choose: "选择图片（或拍照）",
    run: "分类图片",
    running: "处理中…",
    cancel: "取消",
    cancelled: "已取消。仍在计算的结果完成后将被丢弃。",
    downloading: "正在下载模型文件：",
    classifying: "正在分类…",
    results: "最佳预测",
    labelsNote:
      "标签是 ImageNet-1k 的 1,000 个类别，使用英文。分数是模型的置信度，并不保证正确——此模型是通用型演示级分类器。",
    errorPrefix: "出现错误：",
    noImage: "请先选择一张图片。",
  },
  "zh-Hant": {
    notice:
      "首次使用時會從 Hugging Face 下載 ViT 影像分類模型（Xenova/vit-base-patch16-224，量化版本）。下載完成後，分類完全在您的裝置上執行，您的影像絕不會上傳到任何地方。",
    choose: "選擇圖片（或拍照）",
    run: "分類圖片",
    running: "處理中…",
    cancel: "取消",
    cancelled: "已取消。仍在計算的結果完成後將被捨棄。",
    downloading: "正在下載模型檔案：",
    classifying: "正在分類…",
    results: "最佳預測",
    labelsNote:
      "標籤是 ImageNet-1k 的 1,000 個類別，使用英文。分數是模型的信心程度，並不保證正確——此模型是通用型展示級分類器。",
    errorPrefix: "發生錯誤：",
    noImage: "請先選擇一張圖片。",
  },
  hi: {
    notice:
      "पहली बार उपयोग करने पर ViT इमेज-क्लासिफ़िकेशन मॉडल (Xenova/vit-base-patch16-224, क्वांटाइज़्ड बिल्ड) Hugging Face से डाउनलोड होता है। डाउनलोड के बाद, वर्गीकरण पूरी तरह आपके डिवाइस पर होता है और आपकी इमेज कहीं भी अपलोड नहीं होती।",
    choose: "इमेज चुनें (या फ़ोटो लें)",
    run: "इमेज वर्गीकृत करें",
    running: "प्रोसेस हो रहा है…",
    cancel: "रद्द करें",
    cancelled: "रद्द कर दिया गया। जो परिणाम अभी गणना में है, वह पूरा होने पर छोड़ दिया जाएगा।",
    downloading: "मॉडल फ़ाइलें डाउनलोड हो रही हैं:",
    classifying: "वर्गीकरण हो रहा है…",
    results: "शीर्ष भविष्यवाणियाँ",
    labelsNote:
      "लेबल ImageNet-1k की 1,000 श्रेणियाँ हैं, अंग्रेज़ी में। स्कोर मॉडल का आत्मविश्वास है, गारंटी नहीं — यह मॉडल सामान्य-उद्देश्य, डेमो-स्तर का क्लासिफ़ायर है।",
    errorPrefix: "कुछ गलत हो गया: ",
    noImage: "पहले एक इमेज चुनें।",
  },
  ar: {
    notice:
      "عند الاستخدام الأول، يتم تنزيل نموذج ViT لتصنيف الصور (Xenova/vit-base-patch16-224، الإصدار المُكمَّم) من Hugging Face. بعد التنزيل، يتم التصنيف بالكامل على جهازك ولا تُرفع صورتك إلى أي مكان أبدًا.",
    choose: "اختر صورة (أو التقط صورة)",
    run: "تصنيف الصورة",
    running: "جارٍ العمل…",
    cancel: "إلغاء",
    cancelled: "تم الإلغاء. سيتم تجاهل النتيجة التي لا تزال قيد الحساب عند انتهائها.",
    downloading: "جارٍ تنزيل ملفات النموذج:",
    classifying: "جارٍ التصنيف…",
    results: "أفضل التوقعات",
    labelsNote:
      "التسميات هي فئات ImageNet-1k الألف، باللغة الإنجليزية. الدرجات هي ثقة النموذج، وليست ضمانًا — هذا النموذج مصنّف عام للأغراض التجريبية.",
    errorPrefix: "حدث خطأ ما: ",
    noImage: "اختر صورة أولًا.",
  },
  id: {
    notice:
      "Penggunaan pertama mengunduh model klasifikasi gambar ViT (Xenova/vit-base-patch16-224, build terkuantisasi) dari Hugging Face. Setelah pengunduhan, klasifikasi berjalan sepenuhnya di perangkat Anda dan gambar Anda tidak pernah diunggah ke mana pun.",
    choose: "Pilih gambar (atau ambil foto)",
    run: "Klasifikasikan gambar",
    running: "Memproses…",
    cancel: "Batal",
    cancelled: "Dibatalkan. Hasil yang masih dihitung akan dibuang saat selesai.",
    downloading: "Mengunduh file model:",
    classifying: "Mengklasifikasikan…",
    results: "Prediksi teratas",
    labelsNote:
      "Label adalah 1.000 kelas ImageNet-1k, dalam bahasa Inggris. Skor adalah tingkat keyakinan model, bukan jaminan — model ini adalah pengklasifikasi serbaguna tingkat demo.",
    errorPrefix: "Terjadi kesalahan: ",
    noImage: "Pilih gambar terlebih dahulu.",
  },
} as const;

interface Prediction {
  label: string;
  score: number;
}

let cachedPipeline: AnyPipeline | null = null;

export default function ImageClassification({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("");
  const [progress, setProgress] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  // Generation counter for cancellation: bumping it invalidates the
  // in-flight run, whose late results are then discarded.
  const runGenRef = useRef(0);

  const onFile = (file: File | undefined) => {
    if (!file) return;
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl(URL.createObjectURL(file));
    setPredictions([]);
    setError(null);
  };

  // Cancellation is honest about its limits: classification is a
  // single transformers.js call that cannot be interrupted mid-flight,
  // so cancelling returns the UI to idle immediately and the in-flight
  // result (or a model that finishes downloading) is discarded when
  // it arrives. A downloaded model stays in the pipeline cache, so
  // the next run does not download it again.
  const cancel = () => {
    runGenRef.current += 1;
    setBusy(false);
    setProgress(null);
    setStatus(s.cancelled);
  };

  const run = async () => {
    if (!imageUrl) {
      setError(s.noImage);
      return;
    }
    const gen = (runGenRef.current += 1);
    const isCurrent = () => runGenRef.current === gen;
    setBusy(true);
    setError(null);
    setPredictions([]);
    setProgress(null);
    try {
      if (!cachedPipeline) {
        setStatus(s.downloading);
        const { pipeline } = await loadTransformers();
        const pipe = (await pipeline("image-classification", MODEL_ID, {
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
        cachedPipeline = pipe;
        if (!isCurrent()) return;
      }
      setProgress(null);
      setStatus(s.classifying);
      const out = (await cachedPipeline(imageUrl, { top_k: 5 })) as Prediction[];
      if (!isCurrent()) return; // cancelled while classifying: discard
      setPredictions(Array.isArray(out) ? out : []);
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
      <label className="yt-label" htmlFor="yt-ic-file">
        {s.choose}
      </label>
      <input
        id="yt-ic-file"
        ref={fileRef}
        className="yt-input"
        type="file"
        accept="image/*"
        onChange={(e) => onFile(e.target.files?.[0])}
      />
      {imageUrl && (
        <div style={{ marginTop: "12px" }}>
          <img
            src={imageUrl}
            alt=""
            style={{ maxWidth: "100%", maxHeight: "320px", borderRadius: "8px" }}
          />
        </div>
      )}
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
      {predictions.length > 0 && (
        <div style={{ marginTop: "16px" }}>
          <h3>{s.results}</h3>
          {predictions.map((p) => (
            <div key={p.label} style={{ marginBottom: "8px" }}>
              <div className="yt-row" style={{ justifyContent: "space-between" }}>
                <span>{p.label}</span>
                <span>{(p.score * 100).toFixed(1)}%</span>
              </div>
              <div
                style={{
                  height: "8px",
                  borderRadius: "4px",
                  background: "var(--yt-primary, #2563eb)",
                  width: `${Math.max(2, Math.round(p.score * 100))}%`,
                }}
              />
            </div>
          ))}
          <p className="yt-muted">{s.labelsNote}</p>
        </div>
      )}
      <ModelEnvironment locale={locale} />
    </div>
  );
}
