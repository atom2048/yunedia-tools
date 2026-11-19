import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { EmptyState, FileDropzone } from "@yunedia/ui/react";
import { useToolTracker } from "@yunedia/ui/analytics/react";
import { idbDelete, idbGet, idbPut } from "@yunedia/state";
import { formatBytes, stripExt } from "../lib/files";
import { useUnsavedGuard } from "../lib/unsaved-guard";

const STR = {
  en: {
    chooseImage: "Choose an image",
    dropHint: "…or drop an image file here.",
    invalidImage: "That file could not be opened as an image.",
    original: "Original",
    output: "Output",
    size: "Size",
    dimensions: (w: number, h: number) => `${w} × ${h} px`,
    resize: "Resize",
    width: "Width (px)",
    height: "Height (px)",
    lockAspect: "Lock aspect ratio",
    rotateFlip: "Rotate & flip",
    rotateLeft: "Rotate −90°",
    rotateRight: "Rotate +90°",
    flipH: "Flip horizontal",
    flipV: "Flip vertical",
    filter: "Filter",
    filterNone: "None",
    filterGray: "Grayscale",
    filterSepia: "Sepia",
    filterInvert: "Invert",
    format: "Output format",
    quality: "Quality",
    download: "Download result",
    smallerBy: (pct: string) => `${pct}% smaller than the original`,
    largerBy: (pct: string) => `${pct}% larger than the original`,
    sameSize: "same size as the original",
    noImage: "No image loaded yet.",
  },
  ja: {
    chooseImage: "画像を選択",
    dropHint: "…または画像ファイルをここにドロップ。",
    invalidImage: "そのファイルを画像として開けませんでした。",
    original: "元の画像",
    output: "出力",
    size: "サイズ",
    dimensions: (w: number, h: number) => `${w} × ${h} px`,
    resize: "リサイズ",
    width: "幅（px）",
    height: "高さ（px）",
    lockAspect: "縦横比を固定",
    rotateFlip: "回転・反転",
    rotateLeft: "−90°回転",
    rotateRight: "+90°回転",
    flipH: "左右反転",
    flipV: "上下反転",
    filter: "フィルター",
    filterNone: "なし",
    filterGray: "グレースケール",
    filterSepia: "セピア",
    filterInvert: "色反転",
    format: "出力形式",
    quality: "画質",
    download: "結果をダウンロード",
    smallerBy: (pct: string) => `元の画像より ${pct}% 小さい`,
    largerBy: (pct: string) => `元の画像より ${pct}% 大きい`,
    sameSize: "元の画像と同じサイズ",
    noImage: "画像がまだ読み込まれていません。",
  },
  es: {
    chooseImage: "Elige una imagen",
    dropHint: "…o suelta un archivo de imagen aquí.",
    invalidImage: "Ese archivo no se pudo abrir como imagen.",
    original: "Original",
    output: "Salida",
    size: "Tamaño",
    dimensions: (w: number, h: number) => `${w} × ${h} px`,
    resize: "Redimensionar",
    width: "Ancho (px)",
    height: "Alto (px)",
    lockAspect: "Bloquear relación de aspecto",
    rotateFlip: "Girar y voltear",
    rotateLeft: "Girar −90°",
    rotateRight: "Girar +90°",
    flipH: "Voltear horizontalmente",
    flipV: "Voltear verticalmente",
    filter: "Filtro",
    filterNone: "Ninguno",
    filterGray: "Escala de grises",
    filterSepia: "Sepia",
    filterInvert: "Invertir",
    format: "Formato de salida",
    quality: "Calidad",
    download: "Descargar resultado",
    smallerBy: (pct: string) => `${pct}% más pequeño que el original`,
    largerBy: (pct: string) => `${pct}% más grande que el original`,
    sameSize: "mismo tamaño que el original",
    noImage: "Aún no se ha cargado ninguna imagen.",
  },
  fr: {
    chooseImage: "Choisir une image",
    dropHint: "…ou déposez un fichier image ici.",
    invalidImage: "Ce fichier n'a pas pu être ouvert comme image.",
    original: "Original",
    output: "Sortie",
    size: "Taille",
    dimensions: (w: number, h: number) => `${w} × ${h} px`,
    resize: "Redimensionner",
    width: "Largeur (px)",
    height: "Hauteur (px)",
    lockAspect: "Verrouiller les proportions",
    rotateFlip: "Rotation et retournement",
    rotateLeft: "Pivoter de −90°",
    rotateRight: "Pivoter de +90°",
    flipH: "Retourner horizontalement",
    flipV: "Retourner verticalement",
    filter: "Filtre",
    filterNone: "Aucun",
    filterGray: "Niveaux de gris",
    filterSepia: "Sépia",
    filterInvert: "Inverser",
    format: "Format de sortie",
    quality: "Qualité",
    download: "Télécharger le résultat",
    smallerBy: (pct: string) => `${pct} % plus petit que l'original`,
    largerBy: (pct: string) => `${pct} % plus grand que l'original`,
    sameSize: "même taille que l'original",
    noImage: "Aucune image chargée pour le moment.",
  },
  de: {
    chooseImage: "Bild auswählen",
    dropHint: "…oder eine Bilddatei hierher ziehen.",
    invalidImage: "Diese Datei konnte nicht als Bild geöffnet werden.",
    original: "Original",
    output: "Ausgabe",
    size: "Größe",
    dimensions: (w: number, h: number) => `${w} × ${h} px`,
    resize: "Größe ändern",
    width: "Breite (px)",
    height: "Höhe (px)",
    lockAspect: "Seitenverhältnis sperren",
    rotateFlip: "Drehen & spiegeln",
    rotateLeft: "Um −90° drehen",
    rotateRight: "Um +90° drehen",
    flipH: "Horizontal spiegeln",
    flipV: "Vertikal spiegeln",
    filter: "Filter",
    filterNone: "Keiner",
    filterGray: "Graustufen",
    filterSepia: "Sepia",
    filterInvert: "Invertieren",
    format: "Ausgabeformat",
    quality: "Qualität",
    download: "Ergebnis herunterladen",
    smallerBy: (pct: string) => `${pct} % kleiner als das Original`,
    largerBy: (pct: string) => `${pct} % größer als das Original`,
    sameSize: "gleiche Größe wie das Original",
    noImage: "Noch kein Bild geladen.",
  },
  "pt-BR": {
    chooseImage: "Escolher uma imagem",
    dropHint: "…ou solte um arquivo de imagem aqui.",
    invalidImage: "Esse arquivo não pôde ser aberto como imagem.",
    original: "Original",
    output: "Saída",
    size: "Tamanho",
    dimensions: (w: number, h: number) => `${w} × ${h} px`,
    resize: "Redimensionar",
    width: "Largura (px)",
    height: "Altura (px)",
    lockAspect: "Bloquear proporção",
    rotateFlip: "Girar e espelhar",
    rotateLeft: "Girar −90°",
    rotateRight: "Girar +90°",
    flipH: "Espelhar horizontalmente",
    flipV: "Espelhar verticalmente",
    filter: "Filtro",
    filterNone: "Nenhum",
    filterGray: "Escala de cinza",
    filterSepia: "Sépia",
    filterInvert: "Inverter",
    format: "Formato de saída",
    quality: "Qualidade",
    download: "Baixar resultado",
    smallerBy: (pct: string) => `${pct}% menor que o original`,
    largerBy: (pct: string) => `${pct}% maior que o original`,
    sameSize: "mesmo tamanho do original",
    noImage: "Nenhuma imagem carregada ainda.",
  },
  ko: {
    chooseImage: "이미지 선택",
    dropHint: "…또는 이미지 파일을 여기에 드롭하세요.",
    invalidImage: "해당 파일을 이미지로 열 수 없었습니다.",
    original: "원본",
    output: "출력",
    size: "크기",
    dimensions: (w: number, h: number) => `${w} × ${h} px`,
    resize: "크기 조정",
    width: "너비 (px)",
    height: "높이 (px)",
    lockAspect: "종횡비 고정",
    rotateFlip: "회전 및 뒤집기",
    rotateLeft: "−90° 회전",
    rotateRight: "+90° 회전",
    flipH: "좌우 뒤집기",
    flipV: "상하 뒤집기",
    filter: "필터",
    filterNone: "없음",
    filterGray: "흑백",
    filterSepia: "세피아",
    filterInvert: "색상 반전",
    format: "출력 형식",
    quality: "품질",
    download: "결과 다운로드",
    smallerBy: (pct: string) => `원본보다 ${pct}% 작음`,
    largerBy: (pct: string) => `원본보다 ${pct}% 큼`,
    sameSize: "원본과 같은 크기",
    noImage: "아직 불러온 이미지가 없습니다.",
  },
  "zh-Hans": {
    chooseImage: "选择图片",
    dropHint: "…或将图片文件拖放到此处。",
    invalidImage: "无法将该文件作为图片打开。",
    original: "原图",
    output: "输出",
    size: "大小",
    dimensions: (w: number, h: number) => `${w} × ${h} px`,
    resize: "调整大小",
    width: "宽度 (px)",
    height: "高度 (px)",
    lockAspect: "锁定宽高比",
    rotateFlip: "旋转与翻转",
    rotateLeft: "旋转 −90°",
    rotateRight: "旋转 +90°",
    flipH: "水平翻转",
    flipV: "垂直翻转",
    filter: "滤镜",
    filterNone: "无",
    filterGray: "灰度",
    filterSepia: "棕褐色",
    filterInvert: "反色",
    format: "输出格式",
    quality: "质量",
    download: "下载结果",
    smallerBy: (pct: string) => `比原始文件小 ${pct}%`,
    largerBy: (pct: string) => `比原始文件大 ${pct}%`,
    sameSize: "与原始文件大小相同",
    noImage: "尚未加载图片。",
  },
  "zh-Hant": {
    chooseImage: "選擇圖片",
    dropHint: "…或將圖片檔案拖放到此處。",
    invalidImage: "無法將該檔案作為圖片開啟。",
    original: "原圖",
    output: "輸出",
    size: "大小",
    dimensions: (w: number, h: number) => `${w} × ${h} px`,
    resize: "調整大小",
    width: "寬度 (px)",
    height: "高度 (px)",
    lockAspect: "鎖定長寬比",
    rotateFlip: "旋轉與翻轉",
    rotateLeft: "旋轉 −90°",
    rotateRight: "旋轉 +90°",
    flipH: "水平翻轉",
    flipV: "垂直翻轉",
    filter: "濾鏡",
    filterNone: "無",
    filterGray: "灰階",
    filterSepia: "棕褐色",
    filterInvert: "反色",
    format: "輸出格式",
    quality: "品質",
    download: "下載結果",
    smallerBy: (pct: string) => `比原始檔案小 ${pct}%`,
    largerBy: (pct: string) => `比原始檔案大 ${pct}%`,
    sameSize: "與原始檔案大小相同",
    noImage: "尚未載入圖片。",
  },
  hi: {
    chooseImage: "एक छवि चुनें",
    dropHint: "…या यहाँ एक छवि फ़ाइल छोड़ें।",
    invalidImage: "उस फ़ाइल को छवि के रूप में नहीं खोला जा सका।",
    original: "मूल",
    output: "आउटपुट",
    size: "आकार",
    dimensions: (w: number, h: number) => `${w} × ${h} px`,
    resize: "आकार बदलें",
    width: "चौड़ाई (px)",
    height: "ऊंचाई (px)",
    lockAspect: "आस्पेक्ट अनुपात लॉक करें",
    rotateFlip: "घुमाएँ और पलटें",
    rotateLeft: "−90° घुमाएँ",
    rotateRight: "+90° घुमाएँ",
    flipH: "क्षैतिज पलटें",
    flipV: "ऊर्ध्वाधर पलटें",
    filter: "फ़िल्टर",
    filterNone: "कोई नहीं",
    filterGray: "ग्रेस्केल",
    filterSepia: "सीपिया",
    filterInvert: "उल्टा करें",
    format: "आउटपुट प्रारूप",
    quality: "गुणवत्ता",
    download: "परिणाम डाउनलोड करें",
    smallerBy: (pct: string) => `मूल से ${pct}% छोटा`,
    largerBy: (pct: string) => `मूल से ${pct}% बड़ा`,
    sameSize: "मूल के समान आकार",
    noImage: "अभी तक कोई छवि लोड नहीं हुई है।",
  },
  ar: {
    chooseImage: "اختر صورة",
    dropHint: "…أو أسقط ملف صورة هنا.",
    invalidImage: "تعذر فتح هذا الملف كصورة.",
    original: "الأصلي",
    output: "الإخراج",
    size: "الحجم",
    dimensions: (w: number, h: number) => `${w} × ${h} px`,
    resize: "تغيير الحجم",
    width: "العرض (px)",
    height: "الارتفاع (px)",
    lockAspect: "قفل نسبة العرض إلى الارتفاع",
    rotateFlip: "التدوير والقلب",
    rotateLeft: "تدوير −90°",
    rotateRight: "تدوير +90°",
    flipH: "قلب أفقي",
    flipV: "قلب عمودي",
    filter: "المرشح",
    filterNone: "لا شيء",
    filterGray: "تدرج الرمادي",
    filterSepia: "بني داكن",
    filterInvert: "عكس",
    format: "تنسيق الإخراج",
    quality: "الجودة",
    download: "تنزيل النتيجة",
    smallerBy: (pct: string) => `أصغر من الأصل بنسبة ${pct}%`,
    largerBy: (pct: string) => `أكبر من الأصل بنسبة ${pct}%`,
    sameSize: "نفس حجم الأصل",
    noImage: "لم يتم تحميل أي صورة بعد.",
  },
  id: {
    chooseImage: "Pilih gambar",
    dropHint: "…atau jatuhkan file gambar di sini.",
    invalidImage: "File tersebut tidak dapat dibuka sebagai gambar.",
    original: "Asli",
    output: "Keluaran",
    size: "Ukuran",
    dimensions: (w: number, h: number) => `${w} × ${h} px`,
    resize: "Ubah ukuran",
    width: "Lebar (px)",
    height: "Tinggi (px)",
    lockAspect: "Kunci rasio aspek",
    rotateFlip: "Putar & balik",
    rotateLeft: "Putar −90°",
    rotateRight: "Putar +90°",
    flipH: "Balik horizontal",
    flipV: "Balik vertikal",
    filter: "Filter",
    filterNone: "Tidak ada",
    filterGray: "Skala abu-abu",
    filterSepia: "Sepia",
    filterInvert: "Balikkan",
    format: "Format keluaran",
    quality: "Kualitas",
    download: "Unduh hasil",
    smallerBy: (pct: string) => `${pct}% lebih kecil dari aslinya`,
    largerBy: (pct: string) => `${pct}% lebih besar dari aslinya`,
    sameSize: "ukuran sama dengan aslinya",
    noImage: "Belum ada gambar yang dimuat.",
  },
} as const;

type FilterKind = "none" | "grayscale" | "sepia" | "invert";
type FormatKind = "image/png" | "image/jpeg" | "image/webp";

const FORMAT_EXT: Record<FormatKind, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

/**
 * Strings for the explicit work save/restore feature. Only en/ja are
 * defined here; every other locale falls back to English, following the
 * same `?? STR.en` fallback pattern the dictionaries above use.
 */
const SAVE_STR = {
  en: {
    saveWork: "Save work",
    restoreWork: "Restore saved work",
    deleteSave: "Delete saved work",
    savedWork: "Saved work",
    saveFailed: "The work could not be saved.",
    restoreFailed: "The saved work could not be restored.",
  },
  ja: {
    saveWork: "作業を保存",
    restoreWork: "保存した作業を復元",
    deleteSave: "保存した作業を削除",
    savedWork: "保存済みの作業",
    saveFailed: "作業を保存できませんでした。",
    restoreFailed: "保存した作業を復元できませんでした。",
  },
  es: {
    saveWork: "Guardar trabajo",
    restoreWork: "Restaurar trabajo guardado",
    deleteSave: "Eliminar trabajo guardado",
    savedWork: "Trabajo guardado",
    saveFailed: "No se pudo guardar el trabajo.",
    restoreFailed: "No se pudo restaurar el trabajo guardado.",
  },
  fr: {
    saveWork: "Enregistrer le travail",
    restoreWork: "Restaurer le travail enregistré",
    deleteSave: "Supprimer le travail enregistré",
    savedWork: "Travail enregistré",
    saveFailed: "Le travail n'a pas pu être enregistré.",
    restoreFailed: "Le travail enregistré n'a pas pu être restauré.",
  },
  de: {
    saveWork: "Arbeit speichern",
    restoreWork: "Gespeicherte Arbeit wiederherstellen",
    deleteSave: "Gespeicherte Arbeit löschen",
    savedWork: "Gespeicherte Arbeit",
    saveFailed: "Die Arbeit konnte nicht gespeichert werden.",
    restoreFailed: "Die gespeicherte Arbeit konnte nicht wiederhergestellt werden.",
  },
  "pt-BR": {
    saveWork: "Salvar trabalho",
    restoreWork: "Restaurar trabalho salvo",
    deleteSave: "Excluir trabalho salvo",
    savedWork: "Trabalho salvo",
    saveFailed: "Não foi possível salvar o trabalho.",
    restoreFailed: "Não foi possível restaurar o trabalho salvo.",
  },
  ko: {
    saveWork: "작업 저장",
    restoreWork: "저장한 작업 복원",
    deleteSave: "저장한 작업 삭제",
    savedWork: "저장된 작업",
    saveFailed: "작업을 저장할 수 없었습니다.",
    restoreFailed: "저장한 작업을 복원할 수 없었습니다.",
  },
  "zh-Hans": {
    saveWork: "保存工作",
    restoreWork: "恢复已保存的工作",
    deleteSave: "删除已保存的工作",
    savedWork: "已保存的工作",
    saveFailed: "无法保存工作。",
    restoreFailed: "无法恢复已保存的工作。",
  },
  "zh-Hant": {
    saveWork: "儲存工作",
    restoreWork: "還原已儲存的工作",
    deleteSave: "刪除已儲存的工作",
    savedWork: "已儲存的工作",
    saveFailed: "無法儲存工作。",
    restoreFailed: "無法還原已儲存的工作。",
  },
  hi: {
    saveWork: "कार्य सहेजें",
    restoreWork: "सहेजा गया कार्य पुनर्स्थापित करें",
    deleteSave: "सहेजा गया कार्य हटाएँ",
    savedWork: "सहेजा गया कार्य",
    saveFailed: "कार्य सहेजा नहीं जा सका।",
    restoreFailed: "सहेजा गया कार्य पुनर्स्थापित नहीं किया जा सका।",
  },
  ar: {
    saveWork: "حفظ العمل",
    restoreWork: "استعادة العمل المحفوظ",
    deleteSave: "حذف العمل المحفوظ",
    savedWork: "العمل المحفوظ",
    saveFailed: "تعذر حفظ العمل.",
    restoreFailed: "تعذرت استعادة العمل المحفوظ.",
  },
  id: {
    saveWork: "Simpan pekerjaan",
    restoreWork: "Pulihkan pekerjaan tersimpan",
    deleteSave: "Hapus pekerjaan tersimpan",
    savedWork: "Pekerjaan tersimpan",
    saveFailed: "Pekerjaan tidak dapat disimpan.",
    restoreFailed: "Pekerjaan tersimpan tidak dapat dipulihkan.",
  },
} as const;

/** Edit settings captured by an explicit work save. */
interface EditSettings {
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  filter: FilterKind;
  format: FormatKind;
  quality: number;
  outW: number;
  outH: number;
  lockAspect: boolean;
}

interface SavedWorkMeta {
  v: 1;
  savedAt: number;
  fileName: string;
  settings: EditSettings;
}

const FILTER_KINDS: FilterKind[] = ["none", "grayscale", "sepia", "invert"];
const FORMAT_KINDS: FormatKind[] = ["image/png", "image/jpeg", "image/webp"];

/** Validates untrusted saved settings, returning null when unusable. */
function sanitizeSettings(raw: unknown): EditSettings | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const num = (v: unknown, min: number, max: number, fallback: number) =>
    typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
  return {
    rotation: num(r.rotation, 0, 360, 0) % 360,
    flipH: r.flipH === true,
    flipV: r.flipV === true,
    filter: FILTER_KINDS.includes(r.filter as FilterKind) ? (r.filter as FilterKind) : "none",
    format: FORMAT_KINDS.includes(r.format as FormatKind)
      ? (r.format as FormatKind)
      : "image/png",
    quality: num(r.quality, 0.1, 1, 0.85),
    outW: Math.floor(num(r.outW, 1, 16384, 0)),
    outH: Math.floor(num(r.outH, 1, 16384, 0)),
    lockAspect: r.lockAspect !== false,
  };
}

function parseSavedMeta(raw: string | null): SavedWorkMeta | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (typeof parsed.savedAt !== "number" || !Number.isFinite(parsed.savedAt)) return null;
    const settings = sanitizeSettings(parsed.settings);
    if (!settings || settings.outW < 1 || settings.outH < 1) return null;
    return {
      v: 1,
      savedAt: parsed.savedAt,
      fileName: typeof parsed.fileName === "string" ? parsed.fileName : "image",
      settings,
    };
  } catch {
    return null;
  }
}

function applyFilter(ctx: CanvasRenderingContext2D, w: number, h: number, filter: FilterKind) {
  if (filter === "none") return;
  const data = ctx.getImageData(0, 0, w, h);
  const px = data.data;
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i] as number;
    const g = px[i + 1] as number;
    const b = px[i + 2] as number;
    if (filter === "grayscale") {
      const y = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
      px[i] = y;
      px[i + 1] = y;
      px[i + 2] = y;
    } else if (filter === "sepia") {
      px[i] = Math.min(255, Math.round(0.393 * r + 0.769 * g + 0.189 * b));
      px[i + 1] = Math.min(255, Math.round(0.349 * r + 0.686 * g + 0.168 * b));
      px[i + 2] = Math.min(255, Math.round(0.272 * r + 0.534 * g + 0.131 * b));
    } else {
      px[i] = 255 - r;
      px[i + 1] = 255 - g;
      px[i + 2] = 255 - b;
    }
  }
  ctx.putImageData(data, 0, 0);
}

export default function ImageTools({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const sv = SAVE_STR[locale as keyof typeof SAVE_STR] ?? SAVE_STR.en;
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [saveError, setSaveError] = useState("");
  const [fileName, setFileName] = useState("");
  const [origBytes, setOrigBytes] = useState(0);
  const [error, setError] = useState("");
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [filter, setFilter] = useState<FilterKind>("none");
  const [format, setFormat] = useState<FormatKind>("image/png");
  const [quality, setQuality] = useState(0.85);
  const [outW, setOutW] = useState(0);
  const [outH, setOutH] = useState(0);
  const [lockAspect, setLockAspect] = useState(true);
  const [outInfo, setOutInfo] = useState<{ bytes: number; url: string } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const outUrlRef = useRef<string>("");
  // G3 instrumentation (G1 pattern; METRICS §1.1 — image tools):
  // loading a file is started; the first successful encode that
  // produces the downloadable result completes it (once per loaded
  // file — later re-encodes are reactive previews); an unreadable
  // file is failed. Restoring explicitly saved work is passive and
  // counts nothing (§3.4).
  const tracker = useToolTracker("image-tools");
  const pendingCompleteRef = useRef(false);
  // Work is never saved automatically — only via the explicit save
  // button below — so unsaved edits still live in memory only and the
  // leave warning stays necessary while an image is loaded.
  useUnsavedGuard(img !== null);

  // Detect an earlier explicit save so it can be offered for restore.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const meta = parseSavedMeta(await idbGet<string>("image-tools", "work-meta"));
      if (!cancelled && meta) setSavedAt(meta.savedAt);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const rotatedDims = img
    ? rotation % 180 === 0
      ? { w: img.naturalWidth, h: img.naturalHeight }
      : { w: img.naturalHeight, h: img.naturalWidth }
    : { w: 0, h: 0 };

  const loadFile = (file: File | undefined, restore?: EditSettings) => {
    setError("");
    if (!file) return;
    if (!restore) tracker.started();
    const url = URL.createObjectURL(file);
    const el = new Image();
    el.onload = () => {
      if (!restore) pendingCompleteRef.current = true;
      setImg(el);
      setSourceFile(file);
      setFileName(file.name);
      setOrigBytes(file.size);
      if (restore) {
        setRotation(restore.rotation);
        setFlipH(restore.flipH);
        setFlipV(restore.flipV);
        setFilter(restore.filter);
        setFormat(restore.format);
        setQuality(restore.quality);
        setLockAspect(restore.lockAspect);
        setOutW(restore.outW);
        setOutH(restore.outH);
      } else {
        setRotation(0);
        setFlipH(false);
        setFlipV(false);
        setFilter("none");
        setOutW(el.naturalWidth);
        setOutH(el.naturalHeight);
      }
    };
    el.onerror = () => {
      URL.revokeObjectURL(url);
      setError(s.invalidImage);
      if (!restore) tracker.failed();
    };
    el.src = url;
  };

  /**
   * Explicit save (button press only — nothing is ever auto-saved):
   * stores the original image blob plus the current edit settings in
   * this browser's IndexedDB via @yunedia/state. Nothing leaves the
   * device.
   */
  const saveWork = async () => {
    if (!sourceFile) return;
    setSaveError("");
    const meta: SavedWorkMeta = {
      v: 1,
      savedAt: Date.now(),
      fileName,
      settings: { rotation, flipH, flipV, filter, format, quality, outW, outH, lockAspect },
    };
    const okBlob = await idbPut("image-tools", "work-blob", sourceFile);
    const okMeta = okBlob && (await idbPut("image-tools", "work-meta", JSON.stringify(meta)));
    if (okMeta) {
      setSavedAt(meta.savedAt);
    } else {
      setSaveError(sv.saveFailed);
    }
  };

  const restoreWork = async () => {
    setSaveError("");
    const meta = parseSavedMeta(await idbGet<string>("image-tools", "work-meta"));
    const blob = await idbGet<Blob>("image-tools", "work-blob");
    if (!meta || !(blob instanceof Blob)) {
      setSaveError(sv.restoreFailed);
      return;
    }
    loadFile(new File([blob], meta.fileName, { type: blob.type }), meta.settings);
  };

  const deleteSave = async () => {
    setSaveError("");
    await idbDelete("image-tools", "work-blob");
    await idbDelete("image-tools", "work-meta");
    setSavedAt(null);
  };

  // Changing rotation resets the output size to the new rotated dimensions.
  const rotate = (delta: number) => {
    if (!img) return;
    const next = (rotation + delta + 360) % 360;
    setRotation(next);
    const dims =
      next % 180 === 0
        ? { w: img.naturalWidth, h: img.naturalHeight }
        : { w: img.naturalHeight, h: img.naturalWidth };
    setOutW(dims.w);
    setOutH(dims.h);
  };

  const setWidth = (value: number) => {
    const w = Math.max(1, Math.floor(value) || 1);
    setOutW(w);
    if (lockAspect && rotatedDims.w > 0) {
      setOutH(Math.max(1, Math.round((w * rotatedDims.h) / rotatedDims.w)));
    }
  };
  const setHeight = (value: number) => {
    const h = Math.max(1, Math.floor(value) || 1);
    setOutH(h);
    if (lockAspect && rotatedDims.h > 0) {
      setOutW(Math.max(1, Math.round((h * rotatedDims.w) / rotatedDims.h)));
    }
  };
  const applyPercent = (pct: number) => {
    setOutW(Math.max(1, Math.round((rotatedDims.w * pct) / 100)));
    setOutH(Math.max(1, Math.round((rotatedDims.h * pct) / 100)));
  };

  // Full-resolution render into the visible canvas (CSS scales the preview),
  // then encode to learn the real output size and offer a download.
  useEffect(() => {
    if (!img || outW < 1 || outH < 1) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;

    const step = document.createElement("canvas");
    step.width = rotatedDims.w;
    step.height = rotatedDims.h;
    const sctx = step.getContext("2d");
    if (!sctx) return;
    sctx.translate(step.width / 2, step.height / 2);
    sctx.rotate((rotation * Math.PI) / 180);
    sctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    sctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(step, 0, 0, outW, outH);
    applyFilter(ctx, outW, outH, filter);

    canvas.toBlob(
      (blob) => {
        if (cancelled || !blob) return;
        if (outUrlRef.current) URL.revokeObjectURL(outUrlRef.current);
        const url = URL.createObjectURL(blob);
        outUrlRef.current = url;
        setOutInfo({ bytes: blob.size, url });
        if (pendingCompleteRef.current) {
          pendingCompleteRef.current = false;
          tracker.completed();
        }
      },
      format,
      quality,
    );
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [img, rotation, flipH, flipV, filter, format, quality, outW, outH]);

  useEffect(() => {
    return () => {
      if (outUrlRef.current) URL.revokeObjectURL(outUrlRef.current);
    };
  }, []);

  // Output size relative to the original file, shown next to the result.
  const sizeChange =
    outInfo && origBytes > 0
      ? outInfo.bytes === origBytes
        ? s.sameSize
        : outInfo.bytes < origBytes
          ? s.smallerBy((((origBytes - outInfo.bytes) / origBytes) * 100).toFixed(1))
          : s.largerBy((((outInfo.bytes - origBytes) / origBytes) * 100).toFixed(1))
      : null;

  return (
    <div>
      <FileDropzone
        accept="image/*"
        multiple={false}
        label={s.chooseImage}
        hint={s.dropHint}
        onFiles={(selected) => loadFile(selected[0])}
        unsupportedMessage={s.invalidImage}
      />
      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}

      {(img || savedAt !== null) && (
        <div style={{ marginTop: "0.75rem" }}>
          {savedAt !== null && (
            <p className="yt-muted">
              {sv.savedWork}: {new Date(savedAt).toLocaleString(locale)}
            </p>
          )}
          <div className="yt-toolbar">
            {img && (
              <button type="button" className="yt-btn" onClick={() => void saveWork()}>
                {sv.saveWork}
              </button>
            )}
            {savedAt !== null && (
              <>
                <button type="button" className="yt-btn" onClick={() => void restoreWork()}>
                  {sv.restoreWork}
                </button>
                <button type="button" className="yt-btn" onClick={() => void deleteSave()}>
                  {sv.deleteSave}
                </button>
              </>
            )}
          </div>
          {saveError && (
            <p className="yt-error" role="alert">
              {saveError}
            </p>
          )}
        </div>
      )}

      {!img ? (
        <EmptyState title={s.noImage} />
      ) : (
        <>
          <p className="yt-muted">
            {s.original}: {fileName} — {s.dimensions(img.naturalWidth, img.naturalHeight)} —{" "}
            {s.size}: {formatBytes(origBytes)}
          </p>

          <h3>{s.resize}</h3>
          <div className="yt-row">
            <label>
              {s.width}{" "}
              <input
                className="yt-input"
                style={{ width: "7rem" }}
                type="number"
                min={1}
                max={16384}
                value={outW}
                onChange={(e) => setWidth(Number(e.target.value))}
              />
            </label>
            <label>
              {s.height}{" "}
              <input
                className="yt-input"
                style={{ width: "7rem" }}
                type="number"
                min={1}
                max={16384}
                value={outH}
                onChange={(e) => setHeight(Number(e.target.value))}
              />
            </label>
            <label>
              <input
                type="checkbox"
                checked={lockAspect}
                onChange={(e) => setLockAspect(e.target.checked)}
              />{" "}
              {s.lockAspect}
            </label>
          </div>
          <div className="yt-toolbar" style={{ marginTop: "0.5rem" }}>
            {[25, 50, 75, 100].map((pct) => (
              <button key={pct} type="button" className="yt-btn" onClick={() => applyPercent(pct)}>
                {pct}%
              </button>
            ))}
          </div>

          <h3>{s.rotateFlip}</h3>
          <div className="yt-toolbar">
            <button type="button" className="yt-btn" onClick={() => rotate(-90)}>
              {s.rotateLeft}
            </button>
            <button type="button" className="yt-btn" onClick={() => rotate(90)}>
              {s.rotateRight}
            </button>
            <button
              type="button"
              className="yt-btn"
              aria-pressed={flipH}
              onClick={() => setFlipH(!flipH)}
            >
              {s.flipH}
            </button>
            <button
              type="button"
              className="yt-btn"
              aria-pressed={flipV}
              onClick={() => setFlipV(!flipV)}
            >
              {s.flipV}
            </button>
          </div>

          <div className="yt-row" style={{ marginTop: "1rem" }}>
            <label>
              {s.filter}{" "}
              <select
                className="yt-select"
                style={{ width: "auto" }}
                value={filter}
                onChange={(e) => setFilter(e.target.value as FilterKind)}
              >
                <option value="none">{s.filterNone}</option>
                <option value="grayscale">{s.filterGray}</option>
                <option value="sepia">{s.filterSepia}</option>
                <option value="invert">{s.filterInvert}</option>
              </select>
            </label>
            <label>
              {s.format}{" "}
              <select
                className="yt-select"
                style={{ width: "auto" }}
                value={format}
                onChange={(e) => setFormat(e.target.value as FormatKind)}
              >
                <option value="image/png">PNG</option>
                <option value="image/jpeg">JPEG</option>
                <option value="image/webp">WebP</option>
              </select>
            </label>
            {format !== "image/png" && (
              <label>
                {s.quality}: {Math.round(quality * 100)}%{" "}
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                />
              </label>
            )}
          </div>

          <p className="yt-muted" style={{ marginTop: "1rem" }}>
            {s.output}: {s.dimensions(outW, outH)}
            {outInfo ? ` — ${s.size}: ${formatBytes(outInfo.bytes)}` : ""}
            {sizeChange ? ` (${sizeChange})` : ""}
          </p>
          <div className="yt-surface-frame">
            <canvas ref={canvasRef} className="yt-preview-img" style={{ display: "block" }} />
          </div>
          <div className="yt-toolbar" style={{ marginTop: "0.75rem" }}>
            {outInfo && (
              <a
                className="yt-btn yt-btn-primary"
                href={outInfo.url}
                download={`${stripExt(fileName)}-edited.${FORMAT_EXT[format]}`}
              >
                {s.download}
              </a>
            )}
          </div>
        </>
      )}
      {/* Keep the canvas mounted so the render effect always has a target. */}
      {!img && <canvas ref={canvasRef} style={{ display: "none" }} />}
    </div>
  );
}
