import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { stripExt } from "../lib/files";
import { useUnsavedGuard } from "../lib/unsaved-guard";
import { useFileDrop } from "../lib/use-file-drop";

const STR = {
  en: {
    chooseImage: "Choose an image",
    language: "Recognition language",
    langEng: "English",
    langJpn: "Japanese",
    langBoth: "English + Japanese",
    run: "Recognize text",
    working: "Recognizing…",
    result: "Recognized text",
    copy: "Copy",
    copied: "Copied",
    downloadTxt: "Download .txt",
    error: "Text recognition failed. Try a clearer image, or check your connection (the first run downloads the OCR engine).",
    statusLoadingCore: "Loading the OCR engine…",
    statusLoadingLang: "Loading language data…",
    statusInit: "Initializing…",
    statusRecognize: "Recognizing text…",
  },
  ja: {
    chooseImage: "画像を選択",
    language: "認識言語",
    langEng: "英語",
    langJpn: "日本語",
    langBoth: "英語＋日本語",
    run: "テキストを認識",
    working: "認識中…",
    result: "認識結果",
    copy: "コピー",
    copied: "コピーしました",
    downloadTxt: "txtでダウンロード",
    error: "テキスト認識に失敗しました。より鮮明な画像で試すか、接続を確認してください（初回はOCRエンジンをダウンロードします）。",
    statusLoadingCore: "OCRエンジンを読み込み中…",
    statusLoadingLang: "言語データを読み込み中…",
    statusInit: "初期化中…",
    statusRecognize: "テキストを認識中…",
  },
  es: {
    chooseImage: "Elige una imagen",
    language: "Idioma de reconocimiento",
    langEng: "Inglés",
    langJpn: "Japonés",
    langBoth: "Inglés + Japonés",
    run: "Reconocer texto",
    working: "Reconociendo…",
    result: "Texto reconocido",
    copy: "Copiar",
    copied: "Copiado",
    downloadTxt: "Descargar .txt",
    error: "Error en el reconocimiento de texto. Prueba con una imagen más nítida o comprueba tu conexión (la primera vez se descarga el motor OCR).",
    statusLoadingCore: "Cargando el motor OCR…",
    statusLoadingLang: "Cargando datos de idioma…",
    statusInit: "Inicializando…",
    statusRecognize: "Reconociendo texto…",
  },
  fr: {
    chooseImage: "Choisir une image",
    language: "Langue de reconnaissance",
    langEng: "Anglais",
    langJpn: "Japonais",
    langBoth: "Anglais + Japonais",
    run: "Reconnaître le texte",
    working: "Reconnaissance…",
    result: "Texte reconnu",
    copy: "Copier",
    copied: "Copié",
    downloadTxt: "Télécharger .txt",
    error: "Échec de la reconnaissance de texte. Essayez une image plus nette ou vérifiez votre connexion (le moteur OCR est téléchargé lors de la première utilisation).",
    statusLoadingCore: "Chargement du moteur OCR…",
    statusLoadingLang: "Chargement des données de langue…",
    statusInit: "Initialisation…",
    statusRecognize: "Reconnaissance du texte…",
  },
  de: {
    chooseImage: "Bild auswählen",
    language: "Erkennungssprache",
    langEng: "Englisch",
    langJpn: "Japanisch",
    langBoth: "Englisch + Japanisch",
    run: "Text erkennen",
    working: "Erkennung läuft…",
    result: "Erkannter Text",
    copy: "Kopieren",
    copied: "Kopiert",
    downloadTxt: ".txt herunterladen",
    error: "Texterkennung fehlgeschlagen. Versuche ein schärferes Bild oder prüfe deine Verbindung (beim ersten Start wird die OCR-Engine heruntergeladen).",
    statusLoadingCore: "OCR-Engine wird geladen…",
    statusLoadingLang: "Sprachdaten werden geladen…",
    statusInit: "Initialisierung…",
    statusRecognize: "Text wird erkannt…",
  },
  "pt-BR": {
    chooseImage: "Escolher uma imagem",
    language: "Idioma de reconhecimento",
    langEng: "Inglês",
    langJpn: "Japonês",
    langBoth: "Inglês + Japonês",
    run: "Reconhecer texto",
    working: "Reconhecendo…",
    result: "Texto reconhecido",
    copy: "Copiar",
    copied: "Copiado",
    downloadTxt: "Baixar .txt",
    error: "Falha no reconhecimento de texto. Tente uma imagem mais nítida ou verifique sua conexão (na primeira execução, o mecanismo OCR é baixado).",
    statusLoadingCore: "Carregando o mecanismo OCR…",
    statusLoadingLang: "Carregando dados de idioma…",
    statusInit: "Inicializando…",
    statusRecognize: "Reconhecendo texto…",
  },
  ko: {
    chooseImage: "이미지 선택",
    language: "인식 언어",
    langEng: "영어",
    langJpn: "일본어",
    langBoth: "영어 + 일본어",
    run: "텍스트 인식",
    working: "인식 중…",
    result: "인식된 텍스트",
    copy: "복사",
    copied: "복사됨",
    downloadTxt: ".txt 다운로드",
    error: "텍스트 인식에 실패했습니다. 더 선명한 이미지로 시도하거나 연결을 확인하세요 (첫 실행 시 OCR 엔진을 다운로드합니다).",
    statusLoadingCore: "OCR 엔진 로딩 중…",
    statusLoadingLang: "언어 데이터 로딩 중…",
    statusInit: "초기화 중…",
    statusRecognize: "텍스트 인식 중…",
  },
  "zh-Hans": {
    chooseImage: "选择图片",
    language: "识别语言",
    langEng: "英语",
    langJpn: "日语",
    langBoth: "英语 + 日语",
    run: "识别文字",
    working: "识别中…",
    result: "识别结果",
    copy: "复制",
    copied: "已复制",
    downloadTxt: "下载 .txt",
    error: "文字识别失败。请尝试更清晰的图片，或检查网络连接（首次运行会下载 OCR 引擎）。",
    statusLoadingCore: "正在加载 OCR 引擎…",
    statusLoadingLang: "正在加载语言数据…",
    statusInit: "正在初始化…",
    statusRecognize: "正在识别文字…",
  },
  "zh-Hant": {
    chooseImage: "選擇圖片",
    language: "辨識語言",
    langEng: "英語",
    langJpn: "日語",
    langBoth: "英語 + 日語",
    run: "辨識文字",
    working: "辨識中…",
    result: "辨識結果",
    copy: "複製",
    copied: "已複製",
    downloadTxt: "下載 .txt",
    error: "文字辨識失敗。請嘗試更清晰的圖片，或檢查網路連線（首次執行會下載 OCR 引擎）。",
    statusLoadingCore: "正在載入 OCR 引擎…",
    statusLoadingLang: "正在載入語言資料…",
    statusInit: "正在初始化…",
    statusRecognize: "正在辨識文字…",
  },
  hi: {
    chooseImage: "एक छवि चुनें",
    language: "पहचान की भाषा",
    langEng: "अंग्रेज़ी",
    langJpn: "जापानी",
    langBoth: "अंग्रेज़ी + जापानी",
    run: "टेक्स्ट पहचानें",
    working: "पहचान जारी है…",
    result: "पहचाना गया टेक्स्ट",
    copy: "कॉपी करें",
    copied: "कॉपी किया गया",
    downloadTxt: ".txt डाउनलोड करें",
    error: "टेक्स्ट पहचान विफल रही। अधिक स्पष्ट छवि आज़माएँ, या अपना कनेक्शन जाँचें (पहली बार OCR इंजन डाउनलोड होता है)।",
    statusLoadingCore: "OCR इंजन लोड हो रहा है…",
    statusLoadingLang: "भाषा डेटा लोड हो रहा है…",
    statusInit: "प्रारंभ हो रहा है…",
    statusRecognize: "टेक्स्ट पहचाना जा रहा है…",
  },
  ar: {
    chooseImage: "اختر صورة",
    language: "لغة التعرف",
    langEng: "الإنجليزية",
    langJpn: "اليابانية",
    langBoth: "الإنجليزية + اليابانية",
    run: "التعرف على النص",
    working: "جارٍ التعرف…",
    result: "النص المُتعرَّف عليه",
    copy: "نسخ",
    copied: "تم النسخ",
    downloadTxt: "تنزيل .txt",
    error: "فشل التعرف على النص. جرّب صورة أوضح، أو تحقق من اتصالك (في المرة الأولى يتم تنزيل محرك OCR).",
    statusLoadingCore: "جارٍ تحميل محرك OCR…",
    statusLoadingLang: "جارٍ تحميل بيانات اللغة…",
    statusInit: "جارٍ التهيئة…",
    statusRecognize: "جارٍ التعرف على النص…",
  },
  id: {
    chooseImage: "Pilih gambar",
    language: "Bahasa pengenalan",
    langEng: "Inggris",
    langJpn: "Jepang",
    langBoth: "Inggris + Jepang",
    run: "Kenali teks",
    working: "Mengenali…",
    result: "Teks yang dikenali",
    copy: "Salin",
    copied: "Disalin",
    downloadTxt: "Unduh .txt",
    error: "Pengenalan teks gagal. Coba gambar yang lebih jelas, atau periksa koneksi Anda (pada penggunaan pertama, mesin OCR akan diunduh).",
    statusLoadingCore: "Memuat mesin OCR…",
    statusLoadingLang: "Memuat data bahasa…",
    statusInit: "Menginisialisasi…",
    statusRecognize: "Mengenali teks…",
  },
} as const;

type Strings = (typeof STR)["en"];

function localizeStatus(s: Strings, status: string): string {
  if (status.includes("core") || status.includes("worker")) return s.statusLoadingCore;
  if (status.includes("language") || status.includes("traineddata")) return s.statusLoadingLang;
  if (status.includes("recogniz")) return s.statusRecognize;
  if (status.includes("initial")) return s.statusInit;
  return status;
}

interface TesseractWorker {
  recognize: (image: File) => Promise<{ data: { text: string } }>;
  terminate: () => Promise<unknown>;
}

export default function ImageOcr({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [lang, setLang] = useState("eng");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const workerRef = useRef<TesseractWorker | null>(null);
  // Neither the image nor the recognized text is persisted: warn before losing them.
  useUnsavedGuard(file !== null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      void workerRef.current?.terminate();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pick = (f: File | undefined) => {
    setError("");
    setText("");
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (!f) {
      setFile(null);
      setPreviewUrl("");
      return;
    }
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
  };

  const dropProps = useFileDrop((dropped) => pick(dropped[0]));

  const run = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    setText("");
    setProgress(0);
    setStatus("");
    try {
      const { createWorker, OEM } = await import("tesseract.js");
      const worker = (await createWorker(lang, OEM.DEFAULT, {
        logger: (m: { status: string; progress: number }) => {
          setStatus(localizeStatus(s, m.status));
          if (typeof m.progress === "number") setProgress(m.progress);
        },
      })) as unknown as TesseractWorker;
      workerRef.current = worker;
      try {
        const result = await worker.recognize(file);
        setText(result.data.text);
      } finally {
        await worker.terminate();
        workerRef.current = null;
      }
    } catch {
      setError(s.error);
    } finally {
      setStatus("");
      setProgress(0);
      setBusy(false);
    }
  };

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  const downloadTxt = () => {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${file ? stripExt(file.name) : "ocr"}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  return (
    <div>
      <div className="yt-dropzone" {...dropProps}>
        <label className="yt-label" htmlFor="ocr-input" style={{ marginTop: 0 }}>
          {s.chooseImage}
        </label>
        <input
          id="ocr-input"
          className="yt-input"
          type="file"
          accept="image/*"
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      {previewUrl && (
        <div className="yt-surface-frame" style={{ marginTop: "12px" }}>
          <img
            className="yt-preview-img"
            src={previewUrl}
            alt=""
            style={{ maxHeight: "320px", display: "block" }}
          />
        </div>
      )}
      <label className="yt-label" htmlFor="ocr-lang">
        {s.language}
      </label>
      <select
        id="ocr-lang"
        className="yt-select"
        value={lang}
        onChange={(e) => setLang(e.target.value)}
      >
        <option value="eng">{s.langEng}</option>
        <option value="jpn">{s.langJpn}</option>
        <option value="eng+jpn">{s.langBoth}</option>
      </select>
      {error && <p className="yt-error">{error}</p>}
      {busy && (
        <div style={{ marginTop: "1rem" }}>
          <p className="yt-muted">{status || s.working}</p>
          <div className="yt-progress" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
            <div style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
        </div>
      )}
      <div className="yt-toolbar" style={{ marginTop: "1rem" }}>
        <button type="button" className="yt-btn yt-btn-primary" disabled={!file || busy} onClick={run}>
          {busy ? s.working : s.run}
        </button>
      </div>
      {text && (
        <>
          <label className="yt-label" htmlFor="ocr-result">
            {s.result}
          </label>
          <textarea
            id="ocr-result"
            className="yt-textarea"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={10}
          />
          <div className="yt-toolbar">
            <button type="button" className="yt-btn" onClick={copyText}>
              {copied ? s.copied : s.copy}
            </button>
            <button type="button" className="yt-btn" onClick={downloadTxt}>
              {s.downloadTxt}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
