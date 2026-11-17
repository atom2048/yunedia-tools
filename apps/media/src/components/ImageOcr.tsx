import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { stripExt } from "../lib/files";
import { useUnsavedGuard } from "../lib/unsaved-guard";
import { FileDropzone, Progress } from "@yunedia/ui/react";

const STR = {
  en: {
    chooseImage: "Choose an image",
    chooseImages: "Choose images",
    unsupportedImage: "not an image file; it was skipped.",
    pageN: (n: number) => `Page ${n}`,
    removePage: "Remove",
    downloadAll: "Download all (.txt)",
    recognizingPage: (i: number, total: number) => `Recognizing page ${i} of ${total}…`,
    pageError: "Recognition failed for this image.",
    notRun: "Not recognized yet",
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
    chooseImages: "画像を選択",
    unsupportedImage: "画像ファイルではないため除外しました。",
    pageN: (n: number) => `${n}ページ目`,
    removePage: "削除",
    downloadAll: "すべてを .txt でダウンロード",
    recognizingPage: (i: number, total: number) => `${total}ページ中 ${i}ページ目を認識中…`,
    pageError: "この画像の認識に失敗しました。",
    notRun: "未認識",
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
    chooseImages: "Elige imágenes",
    unsupportedImage: "no es un archivo de imagen; se omitió.",
    pageN: (n: number) => `Página ${n}`,
    removePage: "Eliminar",
    downloadAll: "Descargar todo (.txt)",
    recognizingPage: (i: number, total: number) => `Reconociendo la página ${i} de ${total}…`,
    pageError: "Error al reconocer esta imagen.",
    notRun: "Aún no reconocido",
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
    chooseImages: "Choisir des images",
    unsupportedImage: "n'est pas un fichier image; il a été ignoré.",
    pageN: (n: number) => `Page ${n}`,
    removePage: "Retirer",
    downloadAll: "Tout télécharger (.txt)",
    recognizingPage: (i: number, total: number) => `Reconnaissance de la page ${i} sur ${total}…`,
    pageError: "Échec de la reconnaissance pour cette image.",
    notRun: "Pas encore reconnu",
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
    chooseImages: "Bilder auswählen",
    unsupportedImage: "keine Bilddatei; sie wurde übersprungen.",
    pageN: (n: number) => `Seite ${n}`,
    removePage: "Entfernen",
    downloadAll: "Alle herunterladen (.txt)",
    recognizingPage: (i: number, total: number) => `Seite ${i} von ${total} wird erkannt…`,
    pageError: "Erkennung für dieses Bild fehlgeschlagen.",
    notRun: "Noch nicht erkannt",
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
    chooseImages: "Escolher imagens",
    unsupportedImage: "não é um arquivo de imagem; foi ignorado.",
    pageN: (n: number) => `Página ${n}`,
    removePage: "Remover",
    downloadAll: "Baixar tudo (.txt)",
    recognizingPage: (i: number, total: number) => `Reconhecendo a página ${i} de ${total}…`,
    pageError: "Falha no reconhecimento desta imagem.",
    notRun: "Ainda não reconhecido",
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
    chooseImages: "이미지 선택",
    unsupportedImage: "이미지 파일이 아니어서 제외했습니다.",
    pageN: (n: number) => `${n}페이지`,
    removePage: "제거",
    downloadAll: "모두 다운로드 (.txt)",
    recognizingPage: (i: number, total: number) => `${total}페이지 중 ${i}페이지 인식 중…`,
    pageError: "이 이미지의 인식에 실패했습니다.",
    notRun: "아직 인식되지 않음",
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
    chooseImages: "选择图片",
    unsupportedImage: "不是图像文件，已跳过。",
    pageN: (n: number) => `第 ${n} 页`,
    removePage: "移除",
    downloadAll: "下载全部 (.txt)",
    recognizingPage: (i: number, total: number) => `正在识别第 ${i} 页，共 ${total} 页…`,
    pageError: "此图片识别失败。",
    notRun: "尚未识别",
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
    chooseImages: "選擇圖片",
    unsupportedImage: "不是影像檔案，已跳過。",
    pageN: (n: number) => `第 ${n} 頁`,
    removePage: "移除",
    downloadAll: "下載全部 (.txt)",
    recognizingPage: (i: number, total: number) => `正在辨識第 ${i} 頁，共 ${total} 頁…`,
    pageError: "此圖片辨識失敗。",
    notRun: "尚未辨識",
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
    chooseImages: "छवियाँ चुनें",
    unsupportedImage: "छवि फ़ाइल नहीं है; छोड़ दिया गया।",
    pageN: (n: number) => `पेज ${n}`,
    removePage: "हटाएँ",
    downloadAll: "सभी डाउनलोड करें (.txt)",
    recognizingPage: (i: number, total: number) => `${total} में से पेज ${i} पहचाना जा रहा है…`,
    pageError: "इस छवि की पहचान विफल रही।",
    notRun: "अभी तक पहचाना नहीं गया",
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
    chooseImages: "اختر صورًا",
    unsupportedImage: "ليس ملف صورة؛ تم تخطيه.",
    pageN: (n: number) => `الصفحة ${n}`,
    removePage: "إزالة",
    downloadAll: "تنزيل الكل (.txt)",
    recognizingPage: (i: number, total: number) => `جارٍ التعرف على الصفحة ${i} من ${total}…`,
    pageError: "فشل التعرف على هذه الصورة.",
    notRun: "لم يتم التعرف بعد",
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
    chooseImages: "Pilih gambar",
    unsupportedImage: "bukan file gambar; dilewati.",
    pageN: (n: number) => `Halaman ${n}`,
    removePage: "Hapus",
    downloadAll: "Unduh semua (.txt)",
    recognizingPage: (i: number, total: number) => `Mengenali halaman ${i} dari ${total}…`,
    pageError: "Pengenalan gagal untuk gambar ini.",
    notRun: "Belum dikenali",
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

type OcrPage = {
  id: number;
  file: File;
  previewUrl: string;
  text: string;
  status: "idle" | "done" | "error";
};

function downloadTextFile(text: string, name: string) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export default function ImageOcr({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [pages, setPages] = useState<OcrPage[]>([]);
  const [lang, setLang] = useState("eng");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);
  const [runPage, setRunPage] = useState<{ i: number; total: number } | null>(null);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const workerRef = useRef<TesseractWorker | null>(null);
  const nextId = useRef(1);
  const urlsRef = useRef<Set<string>>(new Set());
  // Neither the images nor the recognized text is persisted: warn before losing them.
  useUnsavedGuard(pages.length > 0);

  useEffect(() => {
    return () => {
      for (const url of urlsRef.current) URL.revokeObjectURL(url);
      void workerRef.current?.terminate();
    };
  }, []);

  const addFiles = (files: FileList | File[]) => {
    const images = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (images.length === 0) return;
    setError("");
    setPages((prev) => [
      ...prev,
      ...images.map((file) => {
        const previewUrl = URL.createObjectURL(file);
        urlsRef.current.add(previewUrl);
        return {
          id: nextId.current++,
          file,
          previewUrl,
          text: "",
          status: "idle" as const,
        };
      }),
    ]);
  };

  const removePage = (id: number) => {
    setPages((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        urlsRef.current.delete(target.previewUrl);
      }
      return prev.filter((p) => p.id !== id);
    });
  };

  const patchPage = (id: number, patch: Partial<OcrPage>) => {
    setPages((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const run = async () => {
    if (busy) return;
    // Snapshot the pending pages up front: pages added mid-run are
    // picked up by the next run, not this one.
    const pending = pages.filter((p) => p.status !== "done");
    if (pending.length === 0) return;
    setBusy(true);
    setError("");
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
        // One worker is reused across pages; a page that fails is
        // marked and the remaining pages still run.
        for (let i = 0; i < pending.length; i++) {
          const page = pending[i];
          setRunPage({ i: i + 1, total: pending.length });
          setProgress(0);
          try {
            const result = await worker.recognize(page.file);
            patchPage(page.id, { text: result.data.text, status: "done" });
          } catch {
            patchPage(page.id, { status: "error" });
          }
        }
      } finally {
        await worker.terminate();
        workerRef.current = null;
      }
    } catch {
      setError(s.error);
    } finally {
      setStatus("");
      setProgress(0);
      setRunPage(null);
      setBusy(false);
    }
  };

  const copyText = async (page: OcrPage) => {
    try {
      await navigator.clipboard.writeText(page.text);
      setCopiedId(page.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  const downloadAll = () => {
    const parts = pages
      .filter((p) => p.text)
      .map((p, i) => `--- ${s.pageN(i + 1)}: ${p.file.name} ---\n${p.text.replace(/\s+$/, "")}`);
    if (parts.length === 0) return;
    downloadTextFile(parts.join("\n\n") + "\n", `${stripExt(pages[0].file.name)}-all.txt`);
  };

  const changeLang = (value: string) => {
    setLang(value);
    // Results in another language are stale: keep the text visible
    // but mark finished pages pending so Run re-recognizes them.
    setPages((prev) =>
      prev.map((p) => (p.status === "done" ? { ...p, status: "idle" as const } : p)),
    );
  };

  const hasPending = pages.some((p) => p.status !== "done");
  const hasAnyText = pages.some((p) => p.text);

  return (
    <div>
      <FileDropzone
        accept="image/*"
        label={s.chooseImages}
        onFiles={addFiles}
        unsupportedMessage={s.unsupportedImage}
      />
      <label className="yt-label" htmlFor="ocr-lang">
        {s.language}
      </label>
      <select
        id="ocr-lang"
        className="yt-select"
        value={lang}
        onChange={(e) => changeLang(e.target.value)}
      >
        <option value="eng">{s.langEng}</option>
        <option value="jpn">{s.langJpn}</option>
        <option value="eng+jpn">{s.langBoth}</option>
      </select>
      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}
      {busy && (
        <div style={{ marginTop: "1rem" }} aria-busy="true">
          <p className="yt-muted">
            {runPage ? `${s.recognizingPage(runPage.i, runPage.total)} ` : ""}
            {status || s.working}
          </p>
          <Progress value={progress} max={1} label={status || s.working} />
        </div>
      )}
      <div className="yt-toolbar" style={{ marginTop: "1rem" }}>
        <button type="button" className="yt-btn yt-btn-primary" disabled={pages.length === 0 || !hasPending || busy} onClick={run}>
          {busy ? s.working : s.run}
        </button>
        <button type="button" className="yt-btn" disabled={!hasAnyText || busy} onClick={downloadAll}>
          {s.downloadAll}
        </button>
      </div>
      {pages.map((page, index) => (
        <section key={page.id} style={{ marginTop: "20px" }}>
          <h3 style={{ marginBottom: "4px" }}>
            {s.pageN(index + 1)}: {page.file.name}
          </h3>
          <div className="yt-surface-frame">
            <img
              className="yt-preview-img"
              src={page.previewUrl}
              alt=""
              style={{ maxHeight: "240px", display: "block" }}
            />
          </div>
          {page.status === "error" && <p className="yt-error">{s.pageError}</p>}
          {page.status === "done" || page.text ? (
            <>
              <label className="yt-label" htmlFor={`ocr-result-${page.id}`}>
                {s.result}
              </label>
              <textarea
                id={`ocr-result-${page.id}`}
                className="yt-textarea"
                value={page.text}
                onChange={(e) => patchPage(page.id, { text: e.target.value })}
                rows={8}
              />
              <div className="yt-toolbar">
                <button type="button" className="yt-btn" disabled={!page.text} onClick={() => void copyText(page)}>
                  {copiedId === page.id ? s.copied : s.copy}
                </button>
                <button
                  type="button"
                  className="yt-btn"
                  disabled={!page.text}
                  onClick={() => downloadTextFile(page.text, `${stripExt(page.file.name)}.txt`)}
                >
                  {s.downloadTxt}
                </button>
                <button type="button" className="yt-btn" disabled={busy} onClick={() => removePage(page.id)}>
                  {s.removePage}
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="yt-muted">{s.notRun}</p>
              <div className="yt-toolbar">
                <button type="button" className="yt-btn" disabled={busy} onClick={() => removePage(page.id)}>
                  {s.removePage}
                </button>
              </div>
            </>
          )}
        </section>
      ))}
    </div>
  );
}
