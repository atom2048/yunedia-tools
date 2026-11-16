import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { MAX_TOTAL_BYTES, downloadBlob, stripExt } from "../lib/files";
import { useUnsavedGuard } from "../lib/unsaved-guard";
import { useFileDrop } from "../lib/use-file-drop";
import {
  detectDocumentQuad,
  enhanceDocument,
  toBlackAndWhite,
  warpPerspective,
  type Quad,
  type RgbaImage,
} from "../lib/scan";

const STR = {
  en: {
    chooseImage: "Choose a photo of a document",
    hint: "Drag the four corners onto the edges of the document, then create the scan.",
    autoFound: "Corners were estimated automatically. Drag any corner that does not sit on the page edge.",
    autoNotFound: "No document outline was found automatically, so the corners start at a plain inset rectangle. Drag them onto the page edges.",
    autoCorners: "Auto corners",
    resetCorners: "Reset corners",
    mode: "Enhancement",
    modeOriginal: "Original",
    modeDocument: "Document",
    modeBw: "Black & white",
    scan: "Create scan",
    working: "Processing…",
    result: "Scan",
    downloadJpg: "Download JPEG",
    downloadPng: "Download PNG",
    addToPdf: "Add to PDF",
    pageAdded: (n: number) => `Added to the PDF (${n} page${n === 1 ? "" : "s"} so far).`,
    downloadPdf: "Download PDF",
    pagesTitle: "PDF pages",
    pageLabel: (n: number) => `Page ${n}`,
    remove: "Remove",
    newPhoto: "New photo",
    tooBig: "That image is too large. The limit is 50 MB.",
    notImage: "Please choose an image file.",
    error: "Something went wrong while processing this image. Try a smaller or different photo.",
    cornerLabel: (n: number) => `Corner ${n}`,
  },
  ja: {
    chooseImage: "文書の写真を選択",
    hint: "4つの角を文書の端に合わせてから、スキャンを作成してください。",
    autoFound: "角を自動で推定しました。ページの端からずれている角はドラッグで調整してください。",
    autoNotFound: "文書の輪郭を自動で見つけられなかったため、角は内側の矩形から始まります。ページの端に合わせてドラッグしてください。",
    autoCorners: "角を自動検出",
    resetCorners: "角をリセット",
    mode: "画質補正",
    modeOriginal: "補正なし",
    modeDocument: "ドキュメント",
    modeBw: "白黒",
    scan: "スキャンを作成",
    working: "処理中…",
    result: "スキャン結果",
    downloadJpg: "JPEGでダウンロード",
    downloadPng: "PNGでダウンロード",
    addToPdf: "PDFに追加",
    pageAdded: (n: number) => `PDFに追加しました（現在${n}ページ）。`,
    downloadPdf: "PDFをダウンロード",
    pagesTitle: "PDFのページ",
    pageLabel: (n: number) => `${n}ページ目`,
    remove: "削除",
    newPhoto: "別の写真を使う",
    tooBig: "画像が大きすぎます。上限は50MBです。",
    notImage: "画像ファイルを選択してください。",
    error: "画像の処理中に問題が発生しました。小さい写真か別の写真で試してください。",
    cornerLabel: (n: number) => `角${n}`,
  },
  es: {
    chooseImage: "Elige una foto de un documento",
    hint: "Arrastra las cuatro esquinas hasta los bordes del documento y luego crea el escaneo.",
    autoFound: "Las esquinas se estimaron automáticamente. Arrastra cualquier esquina que no coincida con el borde de la página.",
    autoNotFound: "No se encontró automáticamente el contorno del documento, así que las esquinas parten de un rectángulo interior simple. Arrástralas hasta los bordes de la página.",
    autoCorners: "Esquinas automáticas",
    resetCorners: "Restablecer esquinas",
    mode: "Mejora",
    modeOriginal: "Original",
    modeDocument: "Documento",
    modeBw: "Blanco y negro",
    scan: "Crear escaneo",
    working: "Procesando…",
    result: "Escaneo",
    downloadJpg: "Descargar JPEG",
    downloadPng: "Descargar PNG",
    addToPdf: "Añadir al PDF",
    pageAdded: (n: number) => `Añadido al PDF (${n} página${n === 1 ? "" : "s"} hasta ahora).`,
    downloadPdf: "Descargar PDF",
    pagesTitle: "Páginas del PDF",
    pageLabel: (n: number) => `Página ${n}`,
    remove: "Quitar",
    newPhoto: "Nueva foto",
    tooBig: "Esa imagen es demasiado grande. El límite es de 50 MB.",
    notImage: "Elige un archivo de imagen.",
    error: "Algo salió mal al procesar esta imagen. Prueba con una foto más pequeña o diferente.",
    cornerLabel: (n: number) => `Esquina ${n}`,
  },
  fr: {
    chooseImage: "Choisir une photo d'un document",
    hint: "Faites glisser les quatre coins sur les bords du document, puis créez le scan.",
    autoFound: "Les coins ont été estimés automatiquement. Faites glisser tout coin qui ne se trouve pas sur le bord de la page.",
    autoNotFound: "Aucun contour de document n'a été trouvé automatiquement ; les coins partent donc d'un simple rectangle intérieur. Faites-les glisser sur les bords de la page.",
    autoCorners: "Coins automatiques",
    resetCorners: "Réinitialiser les coins",
    mode: "Amélioration",
    modeOriginal: "Original",
    modeDocument: "Document",
    modeBw: "Noir et blanc",
    scan: "Créer le scan",
    working: "Traitement…",
    result: "Scan",
    downloadJpg: "Télécharger en JPEG",
    downloadPng: "Télécharger en PNG",
    addToPdf: "Ajouter au PDF",
    pageAdded: (n: number) => `Ajouté au PDF (${n} page${n === 1 ? "" : "s"} pour le moment).`,
    downloadPdf: "Télécharger le PDF",
    pagesTitle: "Pages du PDF",
    pageLabel: (n: number) => `Page ${n}`,
    remove: "Retirer",
    newPhoto: "Nouvelle photo",
    tooBig: "Cette image est trop grande. La limite est de 50 Mo.",
    notImage: "Veuillez choisir un fichier image.",
    error: "Un problème est survenu lors du traitement de cette image. Essayez une photo plus petite ou différente.",
    cornerLabel: (n: number) => `Coin ${n}`,
  },
  de: {
    chooseImage: "Foto eines Dokuments auswählen",
    hint: "Ziehe die vier Ecken auf die Kanten des Dokuments und erstelle dann den Scan.",
    autoFound: "Die Ecken wurden automatisch geschätzt. Ziehe jede Ecke, die nicht auf der Seitenkante sitzt, an die richtige Stelle.",
    autoNotFound: "Es wurde automatisch keine Dokumentkontur gefunden, daher beginnen die Ecken an einem einfachen inneren Rechteck. Ziehe sie auf die Seitenkanten.",
    autoCorners: "Ecken automatisch",
    resetCorners: "Ecken zurücksetzen",
    mode: "Verbesserung",
    modeOriginal: "Original",
    modeDocument: "Dokument",
    modeBw: "Schwarz & Weiß",
    scan: "Scan erstellen",
    working: "Wird verarbeitet…",
    result: "Scan",
    downloadJpg: "JPEG herunterladen",
    downloadPng: "PNG herunterladen",
    addToPdf: "Zum PDF hinzufügen",
    pageAdded: (n: number) => `Zum PDF hinzugefügt (${n} Seite${n === 1 ? "" : "n"} bisher).`,
    downloadPdf: "PDF herunterladen",
    pagesTitle: "PDF-Seiten",
    pageLabel: (n: number) => `Seite ${n}`,
    remove: "Entfernen",
    newPhoto: "Neues Foto",
    tooBig: "Dieses Bild ist zu groß. Das Limit beträgt 50 MB.",
    notImage: "Bitte wähle eine Bilddatei.",
    error: "Bei der Verarbeitung dieses Bildes ist etwas schiefgegangen. Versuche ein kleineres oder anderes Foto.",
    cornerLabel: (n: number) => `Ecke ${n}`,
  },
  "pt-BR": {
    chooseImage: "Escolha uma foto de um documento",
    hint: "Arraste os quatro cantos até as bordas do documento e depois crie a digitalização.",
    autoFound: "Os cantos foram estimados automaticamente. Arraste qualquer canto que não esteja na borda da página.",
    autoNotFound: "Nenhum contorno de documento foi encontrado automaticamente, então os cantos começam em um retângulo interno simples. Arraste-os até as bordas da página.",
    autoCorners: "Cantos automáticos",
    resetCorners: "Redefinir cantos",
    mode: "Aprimoramento",
    modeOriginal: "Original",
    modeDocument: "Documento",
    modeBw: "Preto e branco",
    scan: "Criar digitalização",
    working: "Processando…",
    result: "Digitalização",
    downloadJpg: "Baixar JPEG",
    downloadPng: "Baixar PNG",
    addToPdf: "Adicionar ao PDF",
    pageAdded: (n: number) => `Adicionado ao PDF (${n} página${n === 1 ? "" : "s"} até agora).`,
    downloadPdf: "Baixar PDF",
    pagesTitle: "Páginas do PDF",
    pageLabel: (n: number) => `Página ${n}`,
    remove: "Remover",
    newPhoto: "Nova foto",
    tooBig: "Essa imagem é muito grande. O limite é de 50 MB.",
    notImage: "Escolha um arquivo de imagem.",
    error: "Algo deu errado ao processar esta imagem. Tente uma foto menor ou diferente.",
    cornerLabel: (n: number) => `Canto ${n}`,
  },
  ko: {
    chooseImage: "문서 사진 선택",
    hint: "네 모서리를 문서의 가장자리로 드래그한 뒤 스캔을 만드세요.",
    autoFound: "모서리가 자동으로 추정되었습니다. 페이지 가장자리와 맞지 않는 모서리는 드래그해서 조정하세요.",
    autoNotFound: "문서 윤곽을 자동으로 찾지 못해 모서리가 안쪽 직사각형에서 시작합니다. 페이지 가장자리로 드래그하세요.",
    autoCorners: "모서리 자동 감지",
    resetCorners: "모서리 초기화",
    mode: "보정",
    modeOriginal: "원본",
    modeDocument: "문서",
    modeBw: "흑백",
    scan: "스캔 만들기",
    working: "처리 중…",
    result: "스캔 결과",
    downloadJpg: "JPEG 다운로드",
    downloadPng: "PNG 다운로드",
    addToPdf: "PDF에 추가",
    pageAdded: (n: number) => `PDF에 추가했습니다(현재 ${n}페이지).`,
    downloadPdf: "PDF 다운로드",
    pagesTitle: "PDF 페이지",
    pageLabel: (n: number) => `${n}페이지`,
    remove: "삭제",
    newPhoto: "새 사진",
    tooBig: "이미지가 너무 큽니다. 제한은 50MB입니다.",
    notImage: "이미지 파일을 선택하세요.",
    error: "이 이미지를 처리하는 중 문제가 발생했습니다. 더 작거나 다른 사진으로 시도하세요.",
    cornerLabel: (n: number) => `모서리 ${n}`,
  },
  "zh-Hans": {
    chooseImage: "选择一张文档照片",
    hint: "将四个角拖到文档的边缘，然后创建扫描件。",
    autoFound: "已自动估计四个角的位置。如有角不在页面边缘上，请拖动调整。",
    autoNotFound: "未能自动找到文档轮廓，因此四个角从一个内缩矩形开始。请将它们拖到页面边缘。",
    autoCorners: "自动检测角点",
    resetCorners: "重置角点",
    mode: "增强",
    modeOriginal: "原始",
    modeDocument: "文档",
    modeBw: "黑白",
    scan: "创建扫描件",
    working: "处理中…",
    result: "扫描结果",
    downloadJpg: "下载 JPEG",
    downloadPng: "下载 PNG",
    addToPdf: "添加到 PDF",
    pageAdded: (n: number) => `已添加到 PDF（目前共 ${n} 页）。`,
    downloadPdf: "下载 PDF",
    pagesTitle: "PDF 页面",
    pageLabel: (n: number) => `第 ${n} 页`,
    remove: "删除",
    newPhoto: "换一张照片",
    tooBig: "这张图片太大了。上限为 50 MB。",
    notImage: "请选择图片文件。",
    error: "处理这张图片时出现问题。请尝试更小或不同的照片。",
    cornerLabel: (n: number) => `角点 ${n}`,
  },
  "zh-Hant": {
    chooseImage: "選擇一張文件照片",
    hint: "將四個角拖到文件的邊緣，然後建立掃描件。",
    autoFound: "已自動估算四個角的位置。如有角不在頁面邊緣上，請拖曳調整。",
    autoNotFound: "未能自動找到文件輪廓，因此四個角從一個內縮矩形開始。請將它們拖到頁面邊緣。",
    autoCorners: "自動偵測角點",
    resetCorners: "重置角點",
    mode: "增強",
    modeOriginal: "原始",
    modeDocument: "文件",
    modeBw: "黑白",
    scan: "建立掃描件",
    working: "處理中…",
    result: "掃描結果",
    downloadJpg: "下載 JPEG",
    downloadPng: "下載 PNG",
    addToPdf: "加入 PDF",
    pageAdded: (n: number) => `已加入 PDF（目前共 ${n} 頁）。`,
    downloadPdf: "下載 PDF",
    pagesTitle: "PDF 頁面",
    pageLabel: (n: number) => `第 ${n} 頁`,
    remove: "刪除",
    newPhoto: "換一張照片",
    tooBig: "這張圖片太大了。上限為 50 MB。",
    notImage: "請選擇圖片檔案。",
    error: "處理這張圖片時發生問題。請嘗試更小或不同的照片。",
    cornerLabel: (n: number) => `角點 ${n}`,
  },
  hi: {
    chooseImage: "दस्तावेज़ की फ़ोटो चुनें",
    hint: "चारों कोनों को दस्तावेज़ के किनारों पर खींचें, फिर स्कैन बनाएँ।",
    autoFound: "कोनों का स्वचालित अनुमान लगाया गया है। जो कोना पेज के किनारे पर न हो, उसे खींचकर ठीक करें।",
    autoNotFound: "दस्तावेज़ की रूपरेखा स्वचालित रूप से नहीं मिली, इसलिए कोने एक साधारण अंदरूनी आयत से शुरू होते हैं। उन्हें पेज के किनारों पर खींचें।",
    autoCorners: "स्वचालित कोने",
    resetCorners: "कोने रीसेट करें",
    mode: "बेहतर बनाना",
    modeOriginal: "मूल",
    modeDocument: "दस्तावेज़",
    modeBw: "श्वेत-श्याम",
    scan: "स्कैन बनाएँ",
    working: "प्रोसेस हो रहा है…",
    result: "स्कैन",
    downloadJpg: "JPEG डाउनलोड करें",
    downloadPng: "PNG डाउनलोड करें",
    addToPdf: "PDF में जोड़ें",
    pageAdded: (n: number) => `PDF में जोड़ा गया (अब तक ${n} पेज)।`,
    downloadPdf: "PDF डाउनलोड करें",
    pagesTitle: "PDF पेज",
    pageLabel: (n: number) => `पेज ${n}`,
    remove: "हटाएँ",
    newPhoto: "नई फ़ोटो",
    tooBig: "यह इमेज बहुत बड़ी है। सीमा 50 MB है।",
    notImage: "कृपया एक इमेज फ़ाइल चुनें।",
    error: "इस इमेज को प्रोसेस करते समय कुछ गड़बड़ हुई। छोटी या दूसरी फ़ोटो आज़माएँ।",
    cornerLabel: (n: number) => `कोना ${n}`,
  },
  ar: {
    chooseImage: "اختر صورة لمستند",
    hint: "اسحب الزوايا الأربع إلى حواف المستند، ثم أنشئ المسح الضوئي.",
    autoFound: "تم تقدير الزوايا تلقائيًا. اسحب أي زاوية لا تقع على حافة الصفحة.",
    autoNotFound: "لم يتم العثور على مخطط المستند تلقائيًا، لذا تبدأ الزوايا من مستطيل داخلي بسيط. اسحبها إلى حواف الصفحة.",
    autoCorners: "زوايا تلقائية",
    resetCorners: "إعادة تعيين الزوايا",
    mode: "التحسين",
    modeOriginal: "الأصلي",
    modeDocument: "مستند",
    modeBw: "أبيض وأسود",
    scan: "إنشاء المسح",
    working: "جارٍ المعالجة…",
    result: "المسح",
    downloadJpg: "تنزيل JPEG",
    downloadPng: "تنزيل PNG",
    addToPdf: "إضافة إلى PDF",
    pageAdded: (n: number) => `تمت الإضافة إلى PDF (${n} صفحة حتى الآن).`,
    downloadPdf: "تنزيل PDF",
    pagesTitle: "صفحات PDF",
    pageLabel: (n: number) => `الصفحة ${n}`,
    remove: "إزالة",
    newPhoto: "صورة جديدة",
    tooBig: "هذه الصورة كبيرة جدًا. الحد هو 50 ميغابايت.",
    notImage: "يرجى اختيار ملف صورة.",
    error: "حدث خطأ أثناء معالجة هذه الصورة. جرّب صورة أصغر أو مختلفة.",
    cornerLabel: (n: number) => `الزاوية ${n}`,
  },
  id: {
    chooseImage: "Pilih foto dokumen",
    hint: "Seret keempat sudut ke tepi dokumen, lalu buat pindaian.",
    autoFound: "Sudut diperkirakan secara otomatis. Seret sudut mana pun yang tidak berada di tepi halaman.",
    autoNotFound: "Garis luar dokumen tidak ditemukan secara otomatis, jadi sudut dimulai dari persegi panjang dalam yang sederhana. Seret ke tepi halaman.",
    autoCorners: "Sudut otomatis",
    resetCorners: "Atur ulang sudut",
    mode: "Peningkatan",
    modeOriginal: "Asli",
    modeDocument: "Dokumen",
    modeBw: "Hitam & putih",
    scan: "Buat pindaian",
    working: "Memproses…",
    result: "Pindaian",
    downloadJpg: "Unduh JPEG",
    downloadPng: "Unduh PNG",
    addToPdf: "Tambahkan ke PDF",
    pageAdded: (n: number) => `Ditambahkan ke PDF (${n} halaman sejauh ini).`,
    downloadPdf: "Unduh PDF",
    pagesTitle: "Halaman PDF",
    pageLabel: (n: number) => `Halaman ${n}`,
    remove: "Hapus",
    newPhoto: "Foto baru",
    tooBig: "Gambar itu terlalu besar. Batasnya 50 MB.",
    notImage: "Pilih file gambar.",
    error: "Terjadi kesalahan saat memproses gambar ini. Coba foto yang lebih kecil atau berbeda.",
    cornerLabel: (n: number) => `Sudut ${n}`,
  },
} as const;

type Mode = "original" | "document" | "bw";

interface PdfPage {
  blob: Blob;
  width: number;
  height: number;
}

/** Working-resolution cap: photos above this are downscaled uniformly
 * before processing, so corner coordinates stay proportional. */
const MAX_WORKING_SIDE = 4200;

function insetQuad(w: number, h: number): Quad {
  return [
    { x: w * 0.1, y: h * 0.1 },
    { x: w * 0.9, y: h * 0.1 },
    { x: w * 0.9, y: h * 0.9 },
    { x: w * 0.1, y: h * 0.9 },
  ];
}

export default function DocumentScan({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [fileName, setFileName] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [imgSize, setImgSize] = useState({ w: 0, h: 0 });
  const [corners, setCorners] = useState<Quad | null>(null);
  const [mode, setMode] = useState<Mode>("document");
  const [hasResult, setHasResult] = useState(false);
  const [pages, setPages] = useState<PdfPage[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const sourceRef = useRef<HTMLCanvasElement | null>(null);
  const warpedRef = useRef<RgbaImage | null>(null);
  const resultRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const dragIdx = useRef<number | null>(null);
  // Scans are never persisted: warn before losing a photo or PDF pages.
  useUnsavedGuard(fileName !== "" || pages.length > 0);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // (Re)render the result canvas whenever the warp or the mode changes.
  useEffect(() => {
    const warped = warpedRef.current;
    const canvas = resultRef.current;
    if (!warped || !canvas || !hasResult) return;
    const out =
      mode === "document"
        ? enhanceDocument(warped)
        : mode === "bw"
          ? toBlackAndWhite(warped)
          : warped;
    canvas.width = out.width;
    canvas.height = out.height;
    canvas
      .getContext("2d")!
      .putImageData(new ImageData(out.data, out.width, out.height), 0, 0);
  }, [mode, hasResult]);

  const detectFromSource = (): boolean => {
    const canvas = sourceRef.current;
    if (!canvas) return false;
    const ctx = canvas.getContext("2d")!;
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const detected = detectDocumentQuad({
      data: imgData.data,
      width: canvas.width,
      height: canvas.height,
    });
    if (detected) {
      setCorners(detected);
      setNotice(s.autoFound);
      return true;
    }
    return false;
  };

  const pick = (f: File | undefined) => {
    setError("");
    setNotice("");
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setError(s.notImage);
      return;
    }
    if (f.size > MAX_TOTAL_BYTES) {
      setError(s.tooBig);
      return;
    }
    const url = URL.createObjectURL(f);
    const el = new Image();
    el.onload = () => {
      const scale = Math.min(
        1,
        MAX_WORKING_SIDE / Math.max(el.naturalWidth, el.naturalHeight),
      );
      const w = Math.max(1, Math.round(el.naturalWidth * scale));
      const h = Math.max(1, Math.round(el.naturalHeight * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d")!.drawImage(el, 0, 0, w, h);
      sourceRef.current = canvas;
      warpedRef.current = null;
      setHasResult(false);
      setImgSize({ w, h });
      setFileName(f.name);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(url);
      if (!detectFromSource()) {
        setCorners(insetQuad(w, h));
        setNotice(s.autoNotFound);
      }
    };
    el.onerror = () => {
      URL.revokeObjectURL(url);
      setError(s.error);
    };
    el.src = url;
  };

  const dropProps = useFileDrop((dropped) => pick(dropped[0]));

  const newPhoto = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl("");
    setFileName("");
    setCorners(null);
    setImgSize({ w: 0, h: 0 });
    setHasResult(false);
    setError("");
    setNotice("");
    sourceRef.current = null;
    warpedRef.current = null;
  };

  const onHandleDown = (i: number) => (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragIdx.current = i;
  };
  const onHandleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const i = dragIdx.current;
    const wrap = wrapRef.current;
    if (i === null || !wrap || imgSize.w === 0) return;
    const rect = wrap.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * imgSize.w;
    const y = ((e.clientY - rect.top) / rect.height) * imgSize.h;
    const clamped = {
      x: Math.min(Math.max(x, 0), imgSize.w),
      y: Math.min(Math.max(y, 0), imgSize.h),
    };
    setCorners((prev) =>
      prev ? (prev.map((p, j) => (j === i ? clamped : p)) as unknown as Quad) : prev,
    );
  };
  const onHandleUp = () => {
    dragIdx.current = null;
  };

  const runScan = async () => {
    const canvas = sourceRef.current;
    if (!canvas || !corners) return;
    setBusy(true);
    setError("");
    // Let the busy state paint before the synchronous warp starts.
    await new Promise((r) => setTimeout(r, 30));
    try {
      const ctx = canvas.getContext("2d")!;
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      warpedRef.current = warpPerspective(
        { data: imgData.data, width: canvas.width, height: canvas.height },
        corners,
      );
      setHasResult(true);
    } catch {
      setError(s.error);
    } finally {
      setBusy(false);
    }
  };

  const baseName = fileName ? stripExt(fileName) : "document";

  const downloadImage = (type: "image/jpeg" | "image/png") => {
    const canvas = resultRef.current;
    if (!canvas) return;
    canvas.toBlob(
      (blob) => {
        if (blob) {
          downloadBlob(blob, `${baseName}-scan.${type === "image/png" ? "png" : "jpg"}`);
        }
      },
      type,
      0.92,
    );
  };

  const addToPdf = () => {
    const canvas = resultRef.current;
    if (!canvas) return;
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        setPages((prev) => {
          const next = [...prev, { blob, width: canvas.width, height: canvas.height }];
          setNotice(s.pageAdded(next.length));
          return next;
        });
      },
      "image/jpeg",
      0.92,
    );
  };

  const downloadPdf = async () => {
    if (pages.length === 0) return;
    setBusy(true);
    setError("");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.create();
      for (const p of pages) {
        const bytes = new Uint8Array(await p.blob.arrayBuffer());
        const img = await doc.embedJpg(bytes);
        const page = doc.addPage([img.width, img.height]);
        page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
      }
      const bytes = await doc.save();
      downloadBlob(
        new Blob([bytes as BlobPart], { type: "application/pdf" }),
        `${baseName}-scans.pdf`,
      );
    } catch {
      setError(s.error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="yt-dropzone" {...dropProps}>
        <label className="yt-label" htmlFor="scan-input" style={{ marginTop: 0 }}>
          {s.chooseImage}
        </label>
        <input
          id="scan-input"
          className="yt-input"
          type="file"
          accept="image/*"
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      {error && <p className="yt-error">{error}</p>}
      {previewUrl && corners && (
        <>
          <p className="yt-muted" style={{ marginTop: "12px" }}>
            {s.hint}
          </p>
          <div
            ref={wrapRef}
            style={{ position: "relative", marginTop: "8px", lineHeight: 0 }}
          >
            <img
              src={previewUrl}
              alt=""
              style={{ width: "100%", display: "block" }}
              draggable={false}
            />
            <svg
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                pointerEvents: "none",
              }}
              viewBox={`0 0 ${imgSize.w} ${imgSize.h}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <polygon
                points={corners.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="rgba(37, 99, 235, 0.12)"
                stroke="#2563eb"
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {corners.map((p, i) => (
              <button
                key={i}
                type="button"
                aria-label={s.cornerLabel(i + 1)}
                onPointerDown={onHandleDown(i)}
                onPointerMove={onHandleMove}
                onPointerUp={onHandleUp}
                onPointerCancel={onHandleUp}
                style={{
                  position: "absolute",
                  left: `${(p.x / imgSize.w) * 100}%`,
                  top: `${(p.y / imgSize.h) * 100}%`,
                  width: "36px",
                  height: "36px",
                  transform: "translate(-50%, -50%)",
                  borderRadius: "50%",
                  border: "2px solid #ffffff",
                  background: "rgba(37, 99, 235, 0.85)",
                  boxShadow: "0 1px 4px rgba(0, 0, 0, 0.45)",
                  cursor: "grab",
                  touchAction: "none",
                  padding: 0,
                  zIndex: 2,
                }}
              />
            ))}
          </div>
          {notice && <p className="yt-muted">{notice}</p>}
          <div className="yt-toolbar" style={{ marginTop: "8px" }}>
            <button
              type="button"
              className="yt-btn"
              onClick={() => {
                if (!detectFromSource()) setNotice(s.autoNotFound);
              }}
            >
              {s.autoCorners}
            </button>
            <button
              type="button"
              className="yt-btn"
              onClick={() => setCorners(insetQuad(imgSize.w, imgSize.h))}
            >
              {s.resetCorners}
            </button>
            <button type="button" className="yt-btn" onClick={newPhoto}>
              {s.newPhoto}
            </button>
          </div>
          <label className="yt-label" htmlFor="scan-mode">
            {s.mode}
          </label>
          <select
            id="scan-mode"
            className="yt-select"
            value={mode}
            onChange={(e) => setMode(e.target.value as Mode)}
          >
            <option value="original">{s.modeOriginal}</option>
            <option value="document">{s.modeDocument}</option>
            <option value="bw">{s.modeBw}</option>
          </select>
          <div className="yt-toolbar" style={{ marginTop: "1rem" }}>
            <button
              type="button"
              className="yt-btn yt-btn-primary"
              disabled={busy}
              onClick={runScan}
            >
              {busy ? s.working : s.scan}
            </button>
          </div>
        </>
      )}
      <div style={{ display: hasResult ? "block" : "none", marginTop: "16px" }}>
        <h3>{s.result}</h3>
        <div className="yt-surface-frame">
          <canvas
            ref={resultRef}
            style={{ maxWidth: "100%", height: "auto", display: "block" }}
          />
        </div>
        <div className="yt-toolbar" style={{ marginTop: "8px" }}>
          <button type="button" className="yt-btn" onClick={() => downloadImage("image/jpeg")}>
            {s.downloadJpg}
          </button>
          <button type="button" className="yt-btn" onClick={() => downloadImage("image/png")}>
            {s.downloadPng}
          </button>
          <button type="button" className="yt-btn" onClick={addToPdf}>
            {s.addToPdf}
          </button>
        </div>
      </div>
      {pages.length > 0 && (
        <div style={{ marginTop: "16px" }}>
          <h3>{s.pagesTitle}</h3>
          <ul>
            {pages.map((p, i) => (
              <li key={i}>
                {s.pageLabel(i + 1)} ({p.width} × {p.height}){" "}
                <button
                  type="button"
                  className="yt-btn"
                  onClick={() => setPages(pages.filter((_, j) => j !== i))}
                >
                  {s.remove}
                </button>
              </li>
            ))}
          </ul>
          <div className="yt-toolbar">
            <button
              type="button"
              className="yt-btn yt-btn-primary"
              disabled={busy}
              onClick={downloadPdf}
            >
              {busy ? s.working : s.downloadPdf}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
