import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { downloadBlob, stripExt } from "../lib/files";
import { gridToCsv, tsvToGrid } from "../lib/table-grid";
import { useUnsavedGuard } from "../lib/unsaved-guard";
import { useFileDrop } from "../lib/use-file-drop";

const STR = {

  en: {
    chooseImage: "Choose an image",
    language: "Recognition language",
    langEng: "English",
    langJpn: "Japanese",
    langBoth: "English + Japanese",
    run: "Extract table",
    working: "Extracting…",
    estimateNote: "The grid below is a layout estimate rebuilt from word positions. Merged cells, multi-line cells, and skewed or rotated scans will not reconstruct perfectly — review and edit the cells before downloading.",
    result: "Extracted table",
    downloadCsv: "Download CSV",
    error: "Table extraction failed. Try a clearer, straight-on image, or check your connection (the first run downloads the OCR engine).",
    noWords: "No words were recognized in this image, so no table could be built.",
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
    run: "表を抽出",
    working: "抽出中…",
    estimateNote: "下の表は、単語の位置から再構成したレイアウト推定です。結合セル、複数行のセル、傾いた・回転したスキャンは正確に再現できません。ダウンロード前にセルを確認・編集してください。",
    result: "抽出された表",
    downloadCsv: "CSVをダウンロード",
    error: "表の抽出に失敗しました。より鮮明な正面の画像で試すか、接続を確認してください（初回はOCRエンジンをダウンロードします）。",
    noWords: "この画像からは単語が認識できなかったため、表を作成できませんでした。",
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
    run: "Extraer tabla",
    working: "Extrayendo…",
    estimateNote: "La cuadrícula siguiente es una estimación de diseño reconstruida a partir de las posiciones de las palabras. Las celdas combinadas, las celdas de varias líneas y los escaneos torcidos o girados no se reconstruirán perfectamente: revisa y edita las celdas antes de descargar.",
    result: "Tabla extraída",
    downloadCsv: "Descargar CSV",
    error: "La extracción de la tabla falló. Prueba con una imagen más nítida y frontal, o comprueba tu conexión (la primera ejecución descarga el motor OCR).",
    noWords: "No se reconoció ninguna palabra en esta imagen, por lo que no se pudo crear una tabla.",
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
    run: "Extraire le tableau",
    working: "Extraction…",
    estimateNote: "La grille ci-dessous est une estimation de mise en page reconstruite à partir des positions des mots. Les cellules fusionnées, les cellules sur plusieurs lignes et les numérisations inclinées ou pivotées ne seront pas reconstruites parfaitement : vérifiez et modifiez les cellules avant de télécharger.",
    result: "Tableau extrait",
    downloadCsv: "Télécharger le CSV",
    error: "L'extraction du tableau a échoué. Essayez une image plus nette et bien droite, ou vérifiez votre connexion (la première exécution télécharge le moteur OCR).",
    noWords: "Aucun mot n'a été reconnu dans cette image, donc aucun tableau n'a pu être créé.",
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
    run: "Tabelle extrahieren",
    working: "Extrahieren…",
    estimateNote: "Das Raster unten ist eine Layout-Schätzung, die aus Wortpositionen rekonstruiert wurde. Verbundene Zellen, mehrzeilige Zellen und schiefe oder gedrehte Scans werden nicht perfekt rekonstruiert — prüfen und bearbeiten Sie die Zellen vor dem Herunterladen.",
    result: "Extrahierte Tabelle",
    downloadCsv: "CSV herunterladen",
    error: "Die Tabellenextraktion ist fehlgeschlagen. Versuchen Sie ein klareres, gerades Bild oder prüfen Sie Ihre Verbindung (der erste Lauf lädt die OCR-Engine herunter).",
    noWords: "In diesem Bild wurden keine Wörter erkannt, daher konnte keine Tabelle erstellt werden.",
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
    run: "Extrair tabela",
    working: "Extraindo…",
    estimateNote: "A grade abaixo é uma estimativa de layout reconstruída a partir das posições das palavras. Células mescladas, células com várias linhas e digitalizações inclinadas ou giradas não serão reconstruídas perfeitamente — revise e edite as células antes de baixar.",
    result: "Tabela extraída",
    downloadCsv: "Baixar CSV",
    error: "A extração da tabela falhou. Tente uma imagem mais nítida e reta, ou verifique sua conexão (a primeira execução baixa o mecanismo de OCR).",
    noWords: "Nenhuma palavra foi reconhecida nesta imagem, portanto nenhuma tabela pôde ser criada.",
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
    run: "표 추출",
    working: "추출 중…",
    estimateNote: "아래 표는 단어 위치로부터 재구성한 레이아웃 추정입니다. 병합된 셀, 여러 줄 셀, 기울어지거나 회전된 스캔은 완벽하게 재구성되지 않으므로 다운로드 전에 셀을 확인하고 편집하세요.",
    result: "추출된 표",
    downloadCsv: "CSV 다운로드",
    error: "표 추출에 실패했습니다. 더 선명하고 바른 이미지로 시도하거나 연결을 확인하세요(첫 실행 시 OCR 엔진을 다운로드합니다).",
    noWords: "이 이미지에서 단어가 인식되지 않아 표를 만들 수 없었습니다.",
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
    run: "提取表格",
    working: "正在提取…",
    estimateNote: "下方的网格是根据单词位置重建的布局估计。合并单元格、多行单元格以及倾斜或旋转的扫描件无法完美重建——请在下载前检查并编辑单元格。",
    result: "提取的表格",
    downloadCsv: "下载 CSV",
    error: "表格提取失败。请尝试更清晰、端正的图片，或检查您的连接（首次运行会下载 OCR 引擎）。",
    noWords: "此图片中未识别出任何单词，因此无法构建表格。",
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
    run: "擷取表格",
    working: "正在擷取…",
    estimateNote: "下方的網格是根據單詞位置重建的版面估計。合併儲存格、多行儲存格以及傾斜或旋轉的掃描件無法完美重建——請在下載前檢查並編輯儲存格。",
    result: "擷取的表格",
    downloadCsv: "下載 CSV",
    error: "表格擷取失敗。請嘗試更清晰、端正的圖片，或檢查您的連線（首次執行會下載 OCR 引擎）。",
    noWords: "此圖片中未辨識出任何單詞，因此無法建立表格。",
    statusLoadingCore: "正在載入 OCR 引擎…",
    statusLoadingLang: "正在載入語言資料…",
    statusInit: "正在初始化…",
    statusRecognize: "正在辨識文字…",
  },
  hi: {
    chooseImage: "एक इमेज चुनें",
    language: "पहचान की भाषा",
    langEng: "अंग्रेज़ी",
    langJpn: "जापानी",
    langBoth: "अंग्रेज़ी + जापानी",
    run: "टेबल निकालें",
    working: "निकाला जा रहा है…",
    estimateNote: "नीचे दी गई ग्रिड शब्दों की स्थितियों से पुनर्निर्मित एक लेआउट अनुमान है। मर्ज किए गए सेल, कई पंक्तियों वाले सेल और तिरछे या घुमाए गए स्कैन पूरी तरह पुनर्निर्मित नहीं होंगे — डाउनलोड करने से पहले सेलों की जाँच करें और उन्हें संपादित करें।",
    result: "निकाली गई टेबल",
    downloadCsv: "CSV डाउनलोड करें",
    error: "टेबल निकालना विफल रहा। अधिक स्पष्ट, सीधी इमेज आज़माएँ, या अपना कनेक्शन जाँचें (पहली बार चलाने पर OCR इंजन डाउनलोड होता है)।",
    noWords: "इस इमेज में कोई शब्द नहीं पहचाना गया, इसलिए कोई टेबल नहीं बनाई जा सकी।",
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
    run: "استخراج الجدول",
    working: "جارٍ الاستخراج…",
    estimateNote: "الشبكة أدناه هي تقدير للتخطيط تمت إعادة بنائه من مواضع الكلمات. لن تتم إعادة بناء الخلايا المدمجة والخلايا متعددة الأسطر والمسوح المائلة أو المدوّرة بشكل مثالي — راجع الخلايا وحررها قبل التنزيل.",
    result: "الجدول المستخرج",
    downloadCsv: "تنزيل CSV",
    error: "فشل استخراج الجدول. جرّب صورة أوضح ومستقيمة، أو تحقق من اتصالك (المرة الأولى تنزّل محرك OCR).",
    noWords: "لم يتم التعرف على أي كلمات في هذه الصورة، لذا تعذر إنشاء جدول.",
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
    run: "Ekstrak tabel",
    working: "Mengekstrak…",
    estimateNote: "Kisi di bawah ini adalah perkiraan tata letak yang dibangun kembali dari posisi kata. Sel yang digabungkan, sel multi-baris, dan pindaian miring atau terputar tidak akan direkonstruksi dengan sempurna — periksa dan edit sel sebelum mengunduh.",
    result: "Tabel yang diekstrak",
    downloadCsv: "Unduh CSV",
    error: "Ekstraksi tabel gagal. Coba gambar yang lebih jelas dan lurus, atau periksa koneksi Anda (proses pertama mengunduh mesin OCR).",
    noWords: "Tidak ada kata yang dikenali dalam gambar ini, sehingga tabel tidak dapat dibuat.",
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

interface TesseractTsvWorker {
  recognize: (
    image: File,
    options?: Record<string, unknown>,
    output?: { tsv?: boolean },
  ) => Promise<{ data: { tsv?: string | null } }>;
  terminate: () => Promise<unknown>;
}

export default function TableToCsv({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [lang, setLang] = useState("eng");
  const [grid, setGrid] = useState<string[][] | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const workerRef = useRef<TesseractTsvWorker | null>(null);
  // The image and the edited grid are never persisted: warn before losing them.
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
    setNotice("");
    setGrid(null);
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
    if (!file || busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    setGrid(null);
    setProgress(0);
    setStatus("");
    try {
      const { createWorker, OEM } = await import("tesseract.js");
      const worker = (await createWorker(lang, OEM.DEFAULT, {
        logger: (m: { status: string; progress: number }) => {
          setStatus(localizeStatus(s, m.status));
          if (typeof m.progress === "number") setProgress(m.progress);
        },
      })) as unknown as TesseractTsvWorker;
      workerRef.current = worker;
      try {
        const result = await worker.recognize(file, {}, { tsv: true });
        const built = result.data.tsv ? tsvToGrid(result.data.tsv) : [];
        if (built.length === 0) {
          setNotice(s.noWords);
        } else {
          setGrid(built);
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
      setBusy(false);
    }
  };

  const setCell = (r: number, c: number, value: string) => {
    setGrid((prev) =>
      prev ? prev.map((row, ri) => (ri === r ? row.map((cell, ci) => (ci === c ? value : cell)) : row)) : prev,
    );
  };

  const downloadCsv = () => {
    if (!grid || !file) return;
    downloadBlob(
      new Blob([gridToCsv(grid)], { type: "text/csv;charset=utf-8" }),
      `${stripExt(file.name)}.csv`,
    );
  };

  return (
    <div>
      <div className="yt-dropzone" {...dropProps}>
        <label className="yt-label" htmlFor="table-input" style={{ marginTop: 0 }}>
          {s.chooseImage}
        </label>
        <input
          id="table-input"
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
      <label className="yt-label" htmlFor="table-lang">
        {s.language}
      </label>
      <select
        id="table-lang"
        className="yt-select"
        value={lang}
        onChange={(e) => setLang(e.target.value)}
      >
        <option value="eng">{s.langEng}</option>
        <option value="jpn">{s.langJpn}</option>
        <option value="eng+jpn">{s.langBoth}</option>
      </select>
      <p className="yt-muted">{s.estimateNote}</p>
      {error && <p className="yt-error">{error}</p>}
      {notice && <p>{notice}</p>}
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
        <button type="button" className="yt-btn" disabled={!grid} onClick={downloadCsv}>
          {s.downloadCsv}
        </button>
      </div>
      {grid && (
        <>
          <h3>{s.result}</h3>
          <div style={{ overflowX: "auto" }}>
            <table>
              <tbody>
                {grid.map((row, r) => (
                  <tr key={r}>
                    {row.map((cell, c) => (
                      <td key={c} style={{ padding: "2px" }}>
                        <input
                          className="yt-input"
                          type="text"
                          value={cell}
                          aria-label={`${r + 1},${c + 1}`}
                          onChange={(e) => setCell(r, c, e.target.value)}
                          style={{ minWidth: "90px" }}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
