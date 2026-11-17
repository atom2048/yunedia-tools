import { useEffect, useRef, useState } from "react";
import { createTranslator, type Locale } from "@yunedia/i18n";
import {
  MAX_TOTAL_BYTES,
  downloadBlob,
  formatBytes,
  parsePageRanges,
  stripExt,
  type PageRangeMessages,
} from "../lib/files";
import { useUnsavedGuard } from "../lib/unsaved-guard";
import {
  FileDropzone,
  Progress,
  Segmented,
  Spinner,
  ToastProvider,
  useToast,
} from "@yunedia/ui/react";
import { buildZip } from "../lib/zip";
import {
  EMPTY_METADATA,
  deletePageAt,
  initialPageOrder,
  movePage,
  splitKeywords,
  validatePageOrder,
  type PdfMetadata,
} from "../lib/pdf-pages";
import type { PDFDocumentProxy } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

type NumStyle = "plain" | "slash" | "page" | "pageOf";
type NumPosition =
  | "bottom-center"
  | "bottom-right"
  | "bottom-left"
  | "top-center"
  | "top-right"
  | "top-left";

const STR = {
  en: {
    tabMerge: "Merge",
    tabSplit: "Split",
    tabRotate: "Rotate",
    tabExtract: "Extract pages",
    tabToImages: "PDF to images",
    tabFromImages: "Images to PDF",
    choosePdfs: "Choose PDF files",
    choosePdf: "Choose a PDF file",
    chooseImages: "Choose image files (PNG / JPEG)",
    addMore: "Add more files",
    remove: "Remove",
    totalSize: "Total",
    tooBig: `The total input size exceeds the 50 MB limit.`,
    notPdf: (name: string) => `"${name}" is not a PDF file and was skipped.`,
    unsupportedPdf: "not a PDF file; it was skipped.",
    notImage: (name: string) => `"${name}" is not a PNG or JPEG image and was skipped.`,
    unsupportedImage: "not a PNG or JPEG image; it was skipped.",
    invalidPdf: (name: string) => `"${name}" could not be read as a PDF. It may be corrupted or password-protected.`,
    needTwo: "Add at least 2 PDF files to merge.",
    merge: "Merge and download",
    pages: (n: number) => `${n} page${n === 1 ? "" : "s"}`,
    pageRanges: "Page ranges",
    pageRangesHint: '1-based, for example "1-3,5,8-10".',
    split: "Split and download",
    extract: "Extract and download",
    keepPages: "Pages to keep",
    keepMode: "Keep pages",
    removeMode: "Remove pages",
    pagesToRemove: "Pages to remove",
    removeDownload: "Remove and download",
    noPagesLeft: "Removing those pages would leave an empty PDF. Keep at least one page.",
    downloadZip: "Download all as ZIP",
    angle: "Rotation angle",
    applyTo: "Apply to",
    allPages: "All pages",
    rangeOnly: "Only these pages",
    rotate: "Rotate and download",
    scale: "Render scale",
    render: "Render pages",
    rendering: (done: number, total: number) => `Rendering… ${done} / ${total}`,
    downloadPng: "Download PNG",
    pageLabel: (n: number) => `Page ${n}`,
    toImagesNote: "Each page is rendered in your browser and offered as a separate PNG download.",
    convert: "Convert and download",
    working: "Working…",
    done: (msg: string) => msg,
    madePages: (n: number, name: string) => `Created ${name} with ${n} page${n === 1 ? "" : "s"}.`,
    rangeError: (msg: string) => `Invalid page range: ${msg}`,
    genericError: "Something went wrong while processing the file.",
    tabFinishing: "Finishing",
    tabOrganize: "Organize",
    organizeNote: "Reorder the pages, delete pages you do not need, and edit the document information (metadata). The result is a newly built PDF, so form field values and some annotations may not carry over.",
    metadataHeading: "Document information",
    metaTitle: "Title",
    metaAuthor: "Author",
    metaSubject: "Subject",
    metaKeywords: "Keywords",
    metaCreator: "Creator",
    metaKeywordsHint: "Separate keywords with commas.",
    pagesHeading: "Pages",
    deletePage: "Delete page",
    moveEarlier: "Move earlier",
    moveLater: "Move later",
    resetPages: "Reset pages",
    organizeDownload: "Save and download",
    organizeDone: (n: number, name: string, size: string) =>
      `Created ${name} with ${n} page${n === 1 ? "" : "s"} (${size}).`,
    thumbsCapped: (n: number) =>
      `Thumbnails are rendered for the first ${n} pages only; the remaining pages appear as placeholders but can still be moved or deleted.`,
    finishingNote: "Page numbers and the watermark are drawn with a standard Latin font (Helvetica), so in this version the watermark text can only contain Latin characters.",
    pageNumbers: "Add page numbers",
    position: "Position",
    posBottomCenter: "Bottom center",
    posBottomRight: "Bottom right",
    posBottomLeft: "Bottom left",
    posTopCenter: "Top center",
    posTopRight: "Top right",
    posTopLeft: "Top left",
    numFormat: "Format",
    pageWord: "Page",
    numText: (style: NumStyle, n: number, total: number) =>
      style === "plain"
        ? `${n}`
        : style === "slash"
          ? `${n} / ${total}`
          : style === "page"
            ? `Page ${n}`
            : `Page ${n} of ${total}`,
    numStyleLabel: (style: NumStyle) =>
      style === "plain" ? "1" : style === "slash" ? "1 / N" : style === "page" ? "Page 1" : "Page 1 of N",
    fontSize: "Font size",
    marginPt: "Margin (pt)",
    startNumber: "Start number",
    skipFirst: "Skip the first page (cover)",
    watermarkText: "Watermark text",
    watermarkSize: "Watermark size",
    watermarkNonLatin: "This watermark text contains characters that the standard Latin font cannot draw (such as Japanese, Chinese, or emoji). Remove those characters to apply the watermark.",
    pageWordFallback: "The word for “Page” in this language cannot be drawn with the standard Latin font, so only the number is stamped.",
    applyFinishing: "Apply and download",
    finishingDone: (n: number, name: string, size: string) =>
      `Created ${name} with ${n} page${n === 1 ? "" : "s"} (${size}).`,
    rangeMsgs: {
      empty: "empty",
      invalidTokenInSpec: (spec: string) => `invalid token in "${spec}"`,
      rangeOutOfBounds: (from: number, to: number, pageCount: number) =>
        `page range ${from}-${to} is out of bounds (1-${pageCount})`,
      pageOutOfBounds: (page: number, pageCount: number) =>
        `page ${page} is out of bounds (1-${pageCount})`,
      invalidToken: (token: string) => `invalid token "${token}"`,
    } satisfies PageRangeMessages,
  },
  ja: {
    tabMerge: "結合",
    tabSplit: "分割",
    tabRotate: "回転",
    tabExtract: "ページ抽出",
    tabToImages: "PDFを画像に",
    tabFromImages: "画像をPDFに",
    choosePdfs: "PDFファイルを選択",
    choosePdf: "PDFファイルを選択",
    chooseImages: "画像ファイルを選択（PNG / JPEG）",
    addMore: "ファイルを追加",
    remove: "削除",
    totalSize: "合計",
    tooBig: "入力ファイルの合計が上限の50 MBを超えています。",
    notPdf: (name: string) => `「${name}」はPDFファイルではないため除外しました。`,
    unsupportedPdf: "PDFファイルではないため除外しました。",
    notImage: (name: string) => `「${name}」はPNG/JPEG画像ではないため除外しました。`,
    unsupportedImage: "PNG/JPEG画像ではないため除外しました。",
    invalidPdf: (name: string) =>
      `「${name}」をPDFとして読み込めませんでした。破損しているか、パスワード保護されている可能性があります。`,
    needTwo: "結合するにはPDFを2つ以上追加してください。",
    merge: "結合してダウンロード",
    pages: (n: number) => `${n}ページ`,
    pageRanges: "ページ範囲",
    pageRangesHint: "1始まりで、例：「1-3,5,8-10」のように指定します。",
    split: "分割してダウンロード",
    extract: "抽出してダウンロード",
    keepPages: "残すページ",
    keepMode: "残すページ",
    removeMode: "削除するページ",
    pagesToRemove: "削除するページ",
    removeDownload: "削除してダウンロード",
    noPagesLeft: "そのページを削除するとPDFが空になります。少なくとも1ページ残してください。",
    downloadZip: "すべてZIPでダウンロード",
    angle: "回転角度",
    applyTo: "適用対象",
    allPages: "すべてのページ",
    rangeOnly: "指定したページのみ",
    rotate: "回転してダウンロード",
    scale: "描画スケール",
    render: "ページを描画",
    rendering: (done: number, total: number) => `描画中… ${done} / ${total}`,
    downloadPng: "PNGをダウンロード",
    pageLabel: (n: number) => `${n}ページ目`,
    toImagesNote: "各ページをブラウザ内で描画し、PNGとして個別にダウンロードできます。",
    convert: "変換してダウンロード",
    working: "処理中…",
    done: (msg: string) => msg,
    madePages: (n: number, name: string) => `${name}（${n}ページ）を作成しました。`,
    rangeError: (msg: string) => `ページ範囲が正しくありません： ${msg}`,
    genericError: "ファイルの処理中に問題が発生しました。",
    tabFinishing: "仕上げ",
    tabOrganize: "ページ整理",
    organizeNote: "ページの並べ替え、不要なページの削除、文書情報（メタデータ）の編集ができる。結果は新しく構築されたPDFになるため、フォーム入力値や一部の注釈は引き継がれない場合がある。",
    metadataHeading: "文書情報",
    metaTitle: "タイトル",
    metaAuthor: "作成者",
    metaSubject: "件名",
    metaKeywords: "キーワード",
    metaCreator: "作成アプリケーション",
    metaKeywordsHint: "キーワードはカンマで区切る。",
    pagesHeading: "ページ",
    deletePage: "ページを削除",
    moveEarlier: "前へ移動",
    moveLater: "後へ移動",
    resetPages: "ページをリセット",
    organizeDownload: "保存してダウンロード",
    organizeDone: (n: number, name: string, size: string) =>
      `${name}を作成した（${n}ページ、${size}）。`,
    thumbsCapped: (n: number) =>
      `サムネイルは最初の${n}ページ分のみ描画される。残りのページはプレースホルダー表示になるが、移動や削除はできる。`,
    finishingNote: "ページ番号と透かしは標準ラテンフォント（Helvetica）で描画します。そのため、このバージョンでは透かし文字にはラテン文字のみ使用できます。",
    pageNumbers: "ページ番号を追加",
    position: "位置",
    posBottomCenter: "下・中央",
    posBottomRight: "下・右",
    posBottomLeft: "下・左",
    posTopCenter: "上・中央",
    posTopRight: "上・右",
    posTopLeft: "上・左",
    numFormat: "書式",
    pageWord: "ページ",
    numText: (style: NumStyle, n: number, total: number) =>
      style === "plain"
        ? `${n}`
        : style === "slash"
          ? `${n} / ${total}`
          : style === "page"
            ? `${n} ページ`
            : `${n} / ${total} ページ`,
    numStyleLabel: (style: NumStyle) =>
      style === "plain" ? "1" : style === "slash" ? "1 / N" : style === "page" ? "1 ページ" : "1 / N ページ",
    fontSize: "フォントサイズ",
    marginPt: "余白（pt）",
    startNumber: "開始番号",
    skipFirst: "最初のページ（表紙）をスキップ",
    watermarkText: "透かし文字",
    watermarkSize: "透かしのサイズ",
    watermarkNonLatin: "この透かし文字には、標準ラテンフォントで描画できない文字（日本語・中国語・絵文字など）が含まれています。その文字を取り除くと透かしを適用できます。",
    pageWordFallback: "この言語の「ページ」という語は標準ラテンフォントで描画できないため、番号のみを印字します。",
    applyFinishing: "適用してダウンロード",
    finishingDone: (n: number, name: string, size: string) =>
      `${name}（${n}ページ、${size}）を作成しました。`,
    rangeMsgs: {
      empty: "空です",
      invalidTokenInSpec: (spec: string) => `「${spec}」に無効な指定が含まれています`,
      rangeOutOfBounds: (from: number, to: number, pageCount: number) =>
        `ページ範囲 ${from}-${to} は範囲外です（1-${pageCount}）`,
      pageOutOfBounds: (page: number, pageCount: number) =>
        `ページ ${page} は範囲外です（1-${pageCount}）`,
      invalidToken: (token: string) => `無効な指定「${token}」`,
    } satisfies PageRangeMessages,
  },
  es: {
    tabMerge: "Combinar",
    tabSplit: "Dividir",
    tabRotate: "Girar",
    tabExtract: "Extraer páginas",
    tabToImages: "PDF a imágenes",
    tabFromImages: "Imágenes a PDF",
    choosePdfs: "Elige archivos PDF",
    choosePdf: "Elige un archivo PDF",
    chooseImages: "Elige archivos de imagen (PNG / JPEG)",
    addMore: "Añadir más archivos",
    remove: "Quitar",
    totalSize: "Total",
    tooBig: "El tamaño total de entrada supera el límite de 50 MB.",
    notPdf: (name: string) => `"${name}" no es un archivo PDF y se omitió.`,
    unsupportedPdf: "no es un archivo PDF; se omitió.",
    notImage: (name: string) => `"${name}" no es una imagen PNG o JPEG y se omitió.`,
    unsupportedImage: "no es una imagen PNG o JPEG; se omitió.",
    invalidPdf: (name: string) => `"${name}" no se pudo leer como PDF. Puede estar dañado o protegido con contraseña.`,
    needTwo: "Añade al menos 2 archivos PDF para combinarlos.",
    merge: "Combinar y descargar",
    pages: (n: number) => `${n} página${n === 1 ? "" : "s"}`,
    pageRanges: "Rangos de páginas",
    pageRangesHint: 'Con numeración desde 1, por ejemplo "1-3,5,8-10".',
    split: "Dividir y descargar",
    extract: "Extraer y descargar",
    keepPages: "Páginas que se conservarán",
    keepMode: "Conservar páginas",
    removeMode: "Quitar páginas",
    pagesToRemove: "Páginas que se quitarán",
    removeDownload: "Quitar y descargar",
    noPagesLeft: "Quitar esas páginas dejaría un PDF vacío. Conserve al menos una página.",
    downloadZip: "Descargar todo como ZIP",
    angle: "Ángulo de rotación",
    applyTo: "Aplicar a",
    allPages: "Todas las páginas",
    rangeOnly: "Solo estas páginas",
    rotate: "Girar y descargar",
    scale: "Escala de renderizado",
    render: "Renderizar páginas",
    rendering: (done: number, total: number) => `Renderizando… ${done} / ${total}`,
    downloadPng: "Descargar PNG",
    pageLabel: (n: number) => `Página ${n}`,
    toImagesNote: "Cada página se renderiza en tu navegador y se ofrece como una descarga PNG independiente.",
    convert: "Convertir y descargar",
    working: "Procesando…",
    done: (msg: string) => msg,
    madePages: (n: number, name: string) => `Se creó ${name} con ${n} página${n === 1 ? "" : "s"}.`,
    rangeError: (msg: string) => `Rango de páginas no válido: ${msg}`,
    genericError: "Algo salió mal al procesar el archivo.",
    tabFinishing: "Acabado",
    tabOrganize: "Organizar",
    organizeNote: "Reordena las páginas, elimina las que no necesites y edita la información del documento (metadatos). El resultado es un PDF recién construido, por lo que los valores de los campos de formulario y algunas anotaciones podrían no transferirse.",
    metadataHeading: "Información del documento",
    metaTitle: "Título",
    metaAuthor: "Autor",
    metaSubject: "Asunto",
    metaKeywords: "Palabras clave",
    metaCreator: "Creador",
    metaKeywordsHint: "Separa las palabras clave con comas.",
    pagesHeading: "Páginas",
    deletePage: "Eliminar página",
    moveEarlier: "Mover antes",
    moveLater: "Mover después",
    resetPages: "Restablecer páginas",
    organizeDownload: "Guardar y descargar",
    organizeDone: (n: number, name: string, size: string) =>
      `Se creó ${name} con ${n} página${n === 1 ? "" : "s"} (${size}).`,
    thumbsCapped: (n: number) =>
      `Las miniaturas se renderizan solo para las primeras ${n} páginas; el resto aparece como marcadores, pero aún se puede mover o eliminar.`,
    finishingNote: "Los números de página y la marca de agua se dibujan con una fuente latina estándar (Helvetica), por lo que en esta versión el texto de la marca de agua solo puede contener caracteres latinos.",
    pageNumbers: "Añadir números de página",
    position: "Posición",
    posBottomCenter: "Inferior centrado",
    posBottomRight: "Inferior derecho",
    posBottomLeft: "Inferior izquierdo",
    posTopCenter: "Superior centrado",
    posTopRight: "Superior derecho",
    posTopLeft: "Superior izquierdo",
    numFormat: "Formato",
    pageWord: "Página",
    numText: (style: NumStyle, n: number, total: number) =>
      style === "plain"
        ? `${n}`
        : style === "slash"
          ? `${n} / ${total}`
          : style === "page"
            ? `Página ${n}`
            : `Página ${n} de ${total}`,
    numStyleLabel: (style: NumStyle) =>
      style === "plain" ? "1" : style === "slash" ? "1 / N" : style === "page" ? "Página 1" : "Página 1 de N",
    fontSize: "Tamaño de fuente",
    marginPt: "Margen (pt)",
    startNumber: "Número inicial",
    skipFirst: "Omitir la primera página (portada)",
    watermarkText: "Texto de la marca de agua",
    watermarkSize: "Tamaño de la marca de agua",
    watermarkNonLatin: "Este texto de marca de agua contiene caracteres que la fuente latina estándar no puede dibujar (como japonés, chino o emoji). Elimina esos caracteres para aplicar la marca de agua.",
    pageWordFallback: "La palabra para “Página” en este idioma no se puede dibujar con la fuente latina estándar, por lo que solo se imprime el número.",
    applyFinishing: "Aplicar y descargar",
    finishingDone: (n: number, name: string, size: string) =>
      `Se creó ${name} con ${n} página${n === 1 ? "" : "s"} (${size}).`,
    rangeMsgs: {
      empty: "vacío",
      invalidTokenInSpec: (spec: string) => `elemento no válido en "${spec}"`,
      rangeOutOfBounds: (from: number, to: number, pageCount: number) =>
        `el rango de páginas ${from}-${to} está fuera de los límites (1-${pageCount})`,
      pageOutOfBounds: (page: number, pageCount: number) =>
        `la página ${page} está fuera de los límites (1-${pageCount})`,
      invalidToken: (token: string) => `elemento no válido "${token}"`,
    } satisfies PageRangeMessages,
  },
  fr: {
    tabMerge: "Fusionner",
    tabSplit: "Diviser",
    tabRotate: "Pivoter",
    tabExtract: "Extraire des pages",
    tabToImages: "PDF en images",
    tabFromImages: "Images en PDF",
    choosePdfs: "Choisir des fichiers PDF",
    choosePdf: "Choisir un fichier PDF",
    chooseImages: "Choisir des fichiers image (PNG / JPEG)",
    addMore: "Ajouter d'autres fichiers",
    remove: "Retirer",
    totalSize: "Total",
    tooBig: "La taille totale des fichiers dépasse la limite de 50 MB.",
    notPdf: (name: string) => `"${name}" n'est pas un fichier PDF et a été ignoré.`,
    unsupportedPdf: "n'est pas un fichier PDF; il a été ignoré.",
    notImage: (name: string) => `"${name}" n'est pas une image PNG ou JPEG et a été ignoré.`,
    unsupportedImage: "n'est pas une image PNG ou JPEG; elle a été ignorée.",
    invalidPdf: (name: string) =>
      `"${name}" n'a pas pu être lu comme un PDF. Il est peut-être endommagé ou protégé par un mot de passe.`,
    needTwo: "Ajoutez au moins 2 fichiers PDF à fusionner.",
    merge: "Fusionner et télécharger",
    pages: (n: number) => `${n} page${n === 1 ? "" : "s"}`,
    pageRanges: "Plages de pages",
    pageRangesHint: 'Numérotation à partir de 1, par exemple "1-3,5,8-10".',
    split: "Diviser et télécharger",
    extract: "Extraire et télécharger",
    keepPages: "Pages à conserver",
    keepMode: "Conserver les pages",
    removeMode: "Supprimer les pages",
    pagesToRemove: "Pages à supprimer",
    removeDownload: "Supprimer et télécharger",
    noPagesLeft: "Supprimer ces pages donnerait un PDF vide. Conservez au moins une page.",
    downloadZip: "Tout télécharger en ZIP",
    angle: "Angle de rotation",
    applyTo: "Appliquer à",
    allPages: "Toutes les pages",
    rangeOnly: "Uniquement ces pages",
    rotate: "Pivoter et télécharger",
    scale: "Échelle de rendu",
    render: "Rendre les pages",
    rendering: (done: number, total: number) => `Rendu… ${done} / ${total}`,
    downloadPng: "Télécharger le PNG",
    pageLabel: (n: number) => `Page ${n}`,
    toImagesNote: "Chaque page est rendue dans votre navigateur et proposée en téléchargement PNG séparé.",
    convert: "Convertir et télécharger",
    working: "Traitement…",
    done: (msg: string) => msg,
    madePages: (n: number, name: string) => `${name} a été créé avec ${n} page${n === 1 ? "" : "s"}.`,
    rangeError: (msg: string) => `Plage de pages invalide : ${msg}`,
    genericError: "Une erreur s'est produite lors du traitement du fichier.",
    tabFinishing: "Finition",
    tabOrganize: "Organiser",
    organizeNote: "Réorganisez les pages, supprimez celles dont vous n'avez pas besoin et modifiez les informations du document (métadonnées). Le résultat est un PDF nouvellement construit : les valeurs des champs de formulaire et certaines annotations peuvent donc ne pas être reprises.",
    metadataHeading: "Informations du document",
    metaTitle: "Titre",
    metaAuthor: "Auteur",
    metaSubject: "Sujet",
    metaKeywords: "Mots-clés",
    metaCreator: "Créateur",
    metaKeywordsHint: "Séparez les mots-clés par des virgules.",
    pagesHeading: "Pages",
    deletePage: "Supprimer la page",
    moveEarlier: "Déplacer avant",
    moveLater: "Déplacer après",
    resetPages: "Réinitialiser les pages",
    organizeDownload: "Enregistrer et télécharger",
    organizeDone: (n: number, name: string, size: string) =>
      `${name} créé avec ${n} page${n === 1 ? "" : "s"} (${size}).`,
    thumbsCapped: (n: number) =>
      `Les vignettes ne sont rendues que pour les ${n} premières pages ; les autres apparaissent comme des espaces réservés, mais peuvent toujours être déplacées ou supprimées.`,
    finishingNote: "Les numéros de page et le filigrane sont dessinés avec une police latine standard (Helvetica) ; dans cette version, le texte du filigrane ne peut donc contenir que des caractères latins.",
    pageNumbers: "Ajouter les numéros de page",
    position: "Position",
    posBottomCenter: "Bas, centré",
    posBottomRight: "Bas, à droite",
    posBottomLeft: "Bas, à gauche",
    posTopCenter: "Haut, centré",
    posTopRight: "Haut, à droite",
    posTopLeft: "Haut, à gauche",
    numFormat: "Format",
    pageWord: "Page",
    numText: (style: NumStyle, n: number, total: number) =>
      style === "plain"
        ? `${n}`
        : style === "slash"
          ? `${n} / ${total}`
          : style === "page"
            ? `Page ${n}`
            : `Page ${n} sur ${total}`,
    numStyleLabel: (style: NumStyle) =>
      style === "plain" ? "1" : style === "slash" ? "1 / N" : style === "page" ? "Page 1" : "Page 1 sur N",
    fontSize: "Taille de police",
    marginPt: "Marge (pt)",
    startNumber: "Numéro de départ",
    skipFirst: "Ignorer la première page (couverture)",
    watermarkText: "Texte du filigrane",
    watermarkSize: "Taille du filigrane",
    watermarkNonLatin: "Ce texte de filigrane contient des caractères que la police latine standard ne peut pas dessiner (comme le japonais, le chinois ou les emoji). Retirez ces caractères pour appliquer le filigrane.",
    pageWordFallback: "Le mot pour « Page » dans cette langue ne peut pas être dessiné avec la police latine standard, seul le numéro est donc imprimé.",
    applyFinishing: "Appliquer et télécharger",
    finishingDone: (n: number, name: string, size: string) =>
      `${name} créé avec ${n} page${n === 1 ? "" : "s"} (${size}).`,
    rangeMsgs: {
      empty: "vide",
      invalidTokenInSpec: (spec: string) => `élément invalide dans "${spec}"`,
      rangeOutOfBounds: (from: number, to: number, pageCount: number) =>
        `la plage de pages ${from}-${to} est hors limites (1-${pageCount})`,
      pageOutOfBounds: (page: number, pageCount: number) =>
        `la page ${page} est hors limites (1-${pageCount})`,
      invalidToken: (token: string) => `élément invalide "${token}"`,
    } satisfies PageRangeMessages,
  },
  de: {
    tabMerge: "Zusammenführen",
    tabSplit: "Teilen",
    tabRotate: "Drehen",
    tabExtract: "Seiten extrahieren",
    tabToImages: "PDF in Bilder",
    tabFromImages: "Bilder in PDF",
    choosePdfs: "PDF-Dateien auswählen",
    choosePdf: "Eine PDF-Datei auswählen",
    chooseImages: "Bilddateien auswählen (PNG / JPEG)",
    addMore: "Weitere Dateien hinzufügen",
    remove: "Entfernen",
    totalSize: "Gesamt",
    tooBig: "Die Gesamtgröße der Eingabedateien überschreitet das Limit von 50 MB.",
    notPdf: (name: string) => `"${name}" ist keine PDF-Datei und wurde übersprungen.`,
    unsupportedPdf: "keine PDF-Datei; sie wurde übersprungen.",
    notImage: (name: string) => `"${name}" ist kein PNG- oder JPEG-Bild und wurde übersprungen.`,
    unsupportedImage: "kein PNG- oder JPEG-Bild; es wurde übersprungen.",
    invalidPdf: (name: string) =>
      `"${name}" konnte nicht als PDF gelesen werden. Die Datei ist möglicherweise beschädigt oder passwortgeschützt.`,
    needTwo: "Fügen Sie mindestens 2 PDF-Dateien zum Zusammenführen hinzu.",
    merge: "Zusammenführen und herunterladen",
    pages: (n: number) => `${n} Seite${n === 1 ? "" : "n"}`,
    pageRanges: "Seitenbereiche",
    pageRangesHint: '1-basiert, zum Beispiel "1-3,5,8-10".',
    split: "Teilen und herunterladen",
    extract: "Extrahieren und herunterladen",
    keepPages: "Zu behaltende Seiten",
    keepMode: "Seiten behalten",
    removeMode: "Seiten entfernen",
    pagesToRemove: "Zu entfernende Seiten",
    removeDownload: "Entfernen und herunterladen",
    noPagesLeft: "Das Entfernen dieser Seiten würde ein leeres PDF ergeben. Behalten Sie mindestens eine Seite.",
    downloadZip: "Alle als ZIP herunterladen",
    angle: "Drehwinkel",
    applyTo: "Anwenden auf",
    allPages: "Alle Seiten",
    rangeOnly: "Nur diese Seiten",
    rotate: "Drehen und herunterladen",
    scale: "Render-Maßstab",
    render: "Seiten rendern",
    rendering: (done: number, total: number) => `Rendern… ${done} / ${total}`,
    downloadPng: "PNG herunterladen",
    pageLabel: (n: number) => `Seite ${n}`,
    toImagesNote: "Jede Seite wird in Ihrem Browser gerendert und als separater PNG-Download angeboten.",
    convert: "Konvertieren und herunterladen",
    working: "Wird verarbeitet…",
    done: (msg: string) => msg,
    madePages: (n: number, name: string) => `${name} mit ${n} Seite${n === 1 ? "" : "n"} wurde erstellt.`,
    rangeError: (msg: string) => `Ungültiger Seitenbereich: ${msg}`,
    genericError: "Bei der Verarbeitung der Datei ist ein Fehler aufgetreten.",
    tabFinishing: "Fertigstellung",
    tabOrganize: "Organisieren",
    organizeNote: "Ordnen Sie die Seiten neu, löschen Sie nicht benötigte Seiten und bearbeiten Sie die Dokumentinformationen (Metadaten). Das Ergebnis ist ein neu erstelltes PDF, sodass Formularfeldwerte und einige Anmerkungen möglicherweise nicht übernommen werden.",
    metadataHeading: "Dokumentinformationen",
    metaTitle: "Titel",
    metaAuthor: "Autor",
    metaSubject: "Betreff",
    metaKeywords: "Schlüsselwörter",
    metaCreator: "Ersteller",
    metaKeywordsHint: "Schlüsselwörter mit Kommas trennen.",
    pagesHeading: "Seiten",
    deletePage: "Seite löschen",
    moveEarlier: "Nach vorne verschieben",
    moveLater: "Nach hinten verschieben",
    resetPages: "Seiten zurücksetzen",
    organizeDownload: "Speichern und herunterladen",
    organizeDone: (n: number, name: string, size: string) =>
      `${name} mit ${n} Seite${n === 1 ? "" : "n"} erstellt (${size}).`,
    thumbsCapped: (n: number) =>
      `Miniaturen werden nur für die ersten ${n} Seiten gerendert; die übrigen erscheinen als Platzhalter, können aber weiterhin verschoben oder gelöscht werden.`,
    finishingNote: "Seitenzahlen und Wasserzeichen werden mit einer lateinischen Standardschrift (Helvetica) gezeichnet. Der Wasserzeichentext kann in dieser Version daher nur lateinische Zeichen enthalten.",
    pageNumbers: "Seitenzahlen hinzufügen",
    position: "Position",
    posBottomCenter: "Unten mittig",
    posBottomRight: "Unten rechts",
    posBottomLeft: "Unten links",
    posTopCenter: "Oben mittig",
    posTopRight: "Oben rechts",
    posTopLeft: "Oben links",
    numFormat: "Format",
    pageWord: "Seite",
    numText: (style: NumStyle, n: number, total: number) =>
      style === "plain"
        ? `${n}`
        : style === "slash"
          ? `${n} / ${total}`
          : style === "page"
            ? `Seite ${n}`
            : `Seite ${n} von ${total}`,
    numStyleLabel: (style: NumStyle) =>
      style === "plain" ? "1" : style === "slash" ? "1 / N" : style === "page" ? "Seite 1" : "Seite 1 von N",
    fontSize: "Schriftgröße",
    marginPt: "Rand (pt)",
    startNumber: "Startnummer",
    skipFirst: "Erste Seite (Deckblatt) überspringen",
    watermarkText: "Wasserzeichentext",
    watermarkSize: "Größe des Wasserzeichens",
    watermarkNonLatin: "Dieser Wasserzeichentext enthält Zeichen, die die lateinische Standardschrift nicht darstellen kann (z. B. Japanisch, Chinesisch oder Emoji). Entfernen Sie diese Zeichen, um das Wasserzeichen anzuwenden.",
    pageWordFallback: "Das Wort für „Seite“ in dieser Sprache kann mit der lateinischen Standardschrift nicht gezeichnet werden, daher wird nur die Zahl gestempelt.",
    applyFinishing: "Anwenden und herunterladen",
    finishingDone: (n: number, name: string, size: string) =>
      `${name} mit ${n} Seite${n === 1 ? "" : "n"} erstellt (${size}).`,
    rangeMsgs: {
      empty: "leer",
      invalidTokenInSpec: (spec: string) => `ungültiges Element in "${spec}"`,
      rangeOutOfBounds: (from: number, to: number, pageCount: number) =>
        `Seitenbereich ${from}-${to} liegt außerhalb der Grenzen (1-${pageCount})`,
      pageOutOfBounds: (page: number, pageCount: number) =>
        `Seite ${page} liegt außerhalb der Grenzen (1-${pageCount})`,
      invalidToken: (token: string) => `ungültiges Element "${token}"`,
    } satisfies PageRangeMessages,
  },
  "pt-BR": {
    tabMerge: "Mesclar",
    tabSplit: "Dividir",
    tabRotate: "Girar",
    tabExtract: "Extrair páginas",
    tabToImages: "PDF para imagens",
    tabFromImages: "Imagens para PDF",
    choosePdfs: "Escolher arquivos PDF",
    choosePdf: "Escolher um arquivo PDF",
    chooseImages: "Escolher arquivos de imagem (PNG / JPEG)",
    addMore: "Adicionar mais arquivos",
    remove: "Remover",
    totalSize: "Total",
    tooBig: "O tamanho total de entrada excede o limite de 50 MB.",
    notPdf: (name: string) => `"${name}" não é um arquivo PDF e foi ignorado.`,
    unsupportedPdf: "não é um arquivo PDF; foi ignorado.",
    notImage: (name: string) => `"${name}" não é uma imagem PNG ou JPEG e foi ignorado.`,
    unsupportedImage: "não é uma imagem PNG ou JPEG; foi ignorada.",
    invalidPdf: (name: string) => `"${name}" não pôde ser lido como PDF. Pode estar corrompido ou protegido por senha.`,
    needTwo: "Adicione pelo menos 2 arquivos PDF para mesclar.",
    merge: "Mesclar e baixar",
    pages: (n: number) => `${n} página${n === 1 ? "" : "s"}`,
    pageRanges: "Intervalos de páginas",
    pageRangesHint: 'Base 1, por exemplo "1-3,5,8-10".',
    split: "Dividir e baixar",
    extract: "Extrair e baixar",
    keepPages: "Páginas a manter",
    keepMode: "Manter páginas",
    removeMode: "Remover páginas",
    pagesToRemove: "Páginas a remover",
    removeDownload: "Remover e baixar",
    noPagesLeft: "Remover essas páginas resultaria em um PDF vazio. Mantenha pelo menos uma página.",
    downloadZip: "Baixar tudo como ZIP",
    angle: "Ângulo de rotação",
    applyTo: "Aplicar a",
    allPages: "Todas as páginas",
    rangeOnly: "Somente estas páginas",
    rotate: "Girar e baixar",
    scale: "Escala de renderização",
    render: "Renderizar páginas",
    rendering: (done: number, total: number) => `Renderizando… ${done} / ${total}`,
    downloadPng: "Baixar PNG",
    pageLabel: (n: number) => `Página ${n}`,
    toImagesNote: "Cada página é renderizada no seu navegador e oferecida como um download PNG separado.",
    convert: "Converter e baixar",
    working: "Processando…",
    done: (msg: string) => msg,
    madePages: (n: number, name: string) => `${name} foi criado com ${n} página${n === 1 ? "" : "s"}.`,
    rangeError: (msg: string) => `Intervalo de páginas inválido: ${msg}`,
    genericError: "Algo deu errado ao processar o arquivo.",
    tabFinishing: "Acabamento",
    tabOrganize: "Organizar",
    organizeNote: "Reordene as páginas, exclua as que não precisa e edite as informações do documento (metadados). O resultado é um PDF recém-construído, portanto os valores dos campos de formulário e algumas anotações podem não ser transferidos.",
    metadataHeading: "Informações do documento",
    metaTitle: "Título",
    metaAuthor: "Autor",
    metaSubject: "Assunto",
    metaKeywords: "Palavras-chave",
    metaCreator: "Criador",
    metaKeywordsHint: "Separe as palavras-chave com vírgulas.",
    pagesHeading: "Páginas",
    deletePage: "Excluir página",
    moveEarlier: "Mover para antes",
    moveLater: "Mover para depois",
    resetPages: "Redefinir páginas",
    organizeDownload: "Salvar e baixar",
    organizeDone: (n: number, name: string, size: string) =>
      `${name} criado com ${n} página${n === 1 ? "" : "s"} (${size}).`,
    thumbsCapped: (n: number) =>
      `As miniaturas são renderizadas apenas para as primeiras ${n} páginas; as demais aparecem como espaços reservados, mas ainda podem ser movidas ou excluídas.`,
    finishingNote: "Os números de página e a marca d'água são desenhados com uma fonte latina padrão (Helvetica), portanto, nesta versão, o texto da marca d'água só pode conter caracteres latinos.",
    pageNumbers: "Adicionar números de página",
    position: "Posição",
    posBottomCenter: "Inferior centralizado",
    posBottomRight: "Inferior direito",
    posBottomLeft: "Inferior esquerdo",
    posTopCenter: "Superior centralizado",
    posTopRight: "Superior direito",
    posTopLeft: "Superior esquerdo",
    numFormat: "Formato",
    pageWord: "Página",
    numText: (style: NumStyle, n: number, total: number) =>
      style === "plain"
        ? `${n}`
        : style === "slash"
          ? `${n} / ${total}`
          : style === "page"
            ? `Página ${n}`
            : `Página ${n} de ${total}`,
    numStyleLabel: (style: NumStyle) =>
      style === "plain" ? "1" : style === "slash" ? "1 / N" : style === "page" ? "Página 1" : "Página 1 de N",
    fontSize: "Tamanho da fonte",
    marginPt: "Margem (pt)",
    startNumber: "Número inicial",
    skipFirst: "Pular a primeira página (capa)",
    watermarkText: "Texto da marca d'água",
    watermarkSize: "Tamanho da marca d'água",
    watermarkNonLatin: "Este texto de marca d'água contém caracteres que a fonte latina padrão não consegue desenhar (como japonês, chinês ou emoji). Remova esses caracteres para aplicar a marca d'água.",
    pageWordFallback: "A palavra para “Página” neste idioma não pode ser desenhada com a fonte latina padrão, então apenas o número é impresso.",
    applyFinishing: "Aplicar e baixar",
    finishingDone: (n: number, name: string, size: string) =>
      `${name} criado com ${n} página${n === 1 ? "" : "s"} (${size}).`,
    rangeMsgs: {
      empty: "vazio",
      invalidTokenInSpec: (spec: string) => `token inválido em "${spec}"`,
      rangeOutOfBounds: (from: number, to: number, pageCount: number) =>
        `o intervalo de páginas ${from}-${to} está fora dos limites (1-${pageCount})`,
      pageOutOfBounds: (page: number, pageCount: number) =>
        `a página ${page} está fora dos limites (1-${pageCount})`,
      invalidToken: (token: string) => `token inválido "${token}"`,
    } satisfies PageRangeMessages,
  },
  ko: {
    tabMerge: "병합",
    tabSplit: "분할",
    tabRotate: "회전",
    tabExtract: "페이지 추출",
    tabToImages: "PDF를 이미지로",
    tabFromImages: "이미지를 PDF로",
    choosePdfs: "PDF 파일 선택",
    choosePdf: "PDF 파일 선택",
    chooseImages: "이미지 파일 선택 (PNG / JPEG)",
    addMore: "파일 추가",
    remove: "제거",
    totalSize: "합계",
    tooBig: "입력 파일의 전체 크기가 50 MB 제한을 초과합니다.",
    notPdf: (name: string) => `"${name}" 파일은 PDF 파일이 아니어서 제외했습니다.`,
    unsupportedPdf: "PDF 파일이 아니어서 제외했습니다.",
    notImage: (name: string) => `"${name}" 파일은 PNG 또는 JPEG 이미지가 아니어서 제외했습니다.`,
    unsupportedImage: "PNG 또는 JPEG 이미지가 아니어서 제외했습니다.",
    invalidPdf: (name: string) =>
      `"${name}" 파일을 PDF로 읽을 수 없습니다. 파일이 손상되었거나 비밀번호로 보호되어 있을 수 있습니다.`,
    needTwo: "병합하려면 PDF 파일을 2개 이상 추가하세요.",
    merge: "병합하고 다운로드",
    pages: (n: number) => `${n}페이지`,
    pageRanges: "페이지 범위",
    pageRangesHint: '1부터 시작합니다. 예: "1-3,5,8-10".',
    split: "분할하고 다운로드",
    extract: "추출하고 다운로드",
    keepPages: "유지할 페이지",
    keepMode: "유지할 페이지",
    removeMode: "제거할 페이지",
    pagesToRemove: "제거할 페이지",
    removeDownload: "제거하고 다운로드",
    noPagesLeft: "해당 페이지를 제거하면 빈 PDF가 됩니다. 최소 한 페이지는 유지하세요.",
    downloadZip: "전부 ZIP으로 다운로드",
    angle: "회전 각도",
    applyTo: "적용 대상",
    allPages: "모든 페이지",
    rangeOnly: "이 페이지만",
    rotate: "회전하고 다운로드",
    scale: "렌더링 배율",
    render: "페이지 렌더링",
    rendering: (done: number, total: number) => `렌더링 중… ${done} / ${total}`,
    downloadPng: "PNG 다운로드",
    pageLabel: (n: number) => `${n}페이지`,
    toImagesNote: "각 페이지가 브라우저에서 렌더링되어 별도의 PNG 다운로드로 제공됩니다.",
    convert: "변환하고 다운로드",
    working: "처리 중…",
    done: (msg: string) => msg,
    madePages: (n: number, name: string) => `${n}페이지의 ${name} 파일을 만들었습니다.`,
    rangeError: (msg: string) => `잘못된 페이지 범위: ${msg}`,
    genericError: "파일을 처리하는 중 문제가 발생했습니다.",
    tabFinishing: "마무리",
    tabOrganize: "페이지 정리",
    organizeNote: "페이지를 재정렬하고, 필요 없는 페이지를 삭제하고, 문서 정보(메타데이터)를 편집하세요. 결과는 새로 구축된 PDF이므로 양식 필드 값과 일부 주석이 반영되지 않을 수 있습니다.",
    metadataHeading: "문서 정보",
    metaTitle: "제목",
    metaAuthor: "작성자",
    metaSubject: "주제",
    metaKeywords: "키워드",
    metaCreator: "만든 프로그램",
    metaKeywordsHint: "키워드는 쉼표로 구분하세요.",
    pagesHeading: "페이지",
    deletePage: "페이지 삭제",
    moveEarlier: "앞으로 이동",
    moveLater: "뒤로 이동",
    resetPages: "페이지 초기화",
    organizeDownload: "저장하고 다운로드",
    organizeDone: (n: number, name: string, size: string) =>
      `${name}을(를) 만들었습니다(${n}페이지, ${size}).`,
    thumbsCapped: (n: number) =>
      `썸네일은 처음 ${n}페이지만 렌더링됩니다. 나머지 페이지는 자리 표시자로 나타나지만 이동하거나 삭제할 수 있습니다.`,
    finishingNote: "페이지 번호와 워터마크는 표준 라틴 글꼴(Helvetica)로 그려집니다. 따라서 이 버전에서는 워터마크 텍스트에 라틴 문자만 사용할 수 있습니다.",
    pageNumbers: "페이지 번호 추가",
    position: "위치",
    posBottomCenter: "아래쪽 가운데",
    posBottomRight: "아래쪽 오른쪽",
    posBottomLeft: "아래쪽 왼쪽",
    posTopCenter: "위쪽 가운데",
    posTopRight: "위쪽 오른쪽",
    posTopLeft: "위쪽 왼쪽",
    numFormat: "형식",
    pageWord: "페이지",
    numText: (style: NumStyle, n: number, total: number) =>
      style === "plain"
        ? `${n}`
        : style === "slash"
          ? `${n} / ${total}`
          : style === "page"
            ? `${n} 페이지`
            : `${n} / ${total} 페이지`,
    numStyleLabel: (style: NumStyle) =>
      style === "plain" ? "1" : style === "slash" ? "1 / N" : style === "page" ? "1 페이지" : "1 / N 페이지",
    fontSize: "글꼴 크기",
    marginPt: "여백(pt)",
    startNumber: "시작 번호",
    skipFirst: "첫 페이지(표지) 건너뛰기",
    watermarkText: "워터마크 텍스트",
    watermarkSize: "워터마크 크기",
    watermarkNonLatin: "이 워터마크 텍스트에는 표준 라틴 글꼴로 그릴 수 없는 문자(일본어, 중국어, 이모지 등)가 포함되어 있습니다. 해당 문자를 제거하면 워터마크를 적용할 수 있습니다.",
    pageWordFallback: "이 언어의 '페이지'라는 단어는 표준 라틴 글꼴로 그릴 수 없어 숫자만 표시됩니다.",
    applyFinishing: "적용하고 다운로드",
    finishingDone: (n: number, name: string, size: string) =>
      `${name}(${n}페이지, ${size})을(를) 만들었습니다.`,
    rangeMsgs: {
      empty: "비어 있음",
      invalidTokenInSpec: (spec: string) => `"${spec}"에 잘못된 항목이 있습니다`,
      rangeOutOfBounds: (from: number, to: number, pageCount: number) =>
        `페이지 범위 ${from}-${to}는 범위(1-${pageCount})를 벗어났습니다`,
      pageOutOfBounds: (page: number, pageCount: number) =>
        `페이지 ${page}는 범위(1-${pageCount})를 벗어났습니다`,
      invalidToken: (token: string) => `잘못된 항목 "${token}"`,
    } satisfies PageRangeMessages,
  },
  "zh-Hans": {
    tabMerge: "合并",
    tabSplit: "拆分",
    tabRotate: "旋转",
    tabExtract: "提取页面",
    tabToImages: "PDF 转图片",
    tabFromImages: "图片转 PDF",
    choosePdfs: "选择 PDF 文件",
    choosePdf: "选择 PDF 文件",
    chooseImages: "选择图片文件（PNG / JPEG）",
    addMore: "添加更多文件",
    remove: "移除",
    totalSize: "总计",
    tooBig: "输入文件总大小超过 50 MB 的上限。",
    notPdf: (name: string) => `"${name}" 不是 PDF 文件，已跳过。`,
    unsupportedPdf: "不是 PDF 文件，已跳过。",
    notImage: (name: string) => `"${name}" 不是 PNG 或 JPEG 图片，已跳过。`,
    unsupportedImage: "不是 PNG 或 JPEG 图像，已跳过。",
    invalidPdf: (name: string) => `无法将 "${name}" 作为 PDF 读取。该文件可能已损坏或受密码保护。`,
    needTwo: "请至少添加 2 个 PDF 文件进行合并。",
    merge: "合并并下载",
    pages: (n: number) => `${n} 页`,
    pageRanges: "页面范围",
    pageRangesHint: '从 1 开始，例如 "1-3,5,8-10"。',
    split: "拆分并下载",
    extract: "提取并下载",
    keepPages: "要保留的页面",
    keepMode: "保留页面",
    removeMode: "删除页面",
    pagesToRemove: "要删除的页面",
    removeDownload: "删除并下载",
    noPagesLeft: "删除这些页面后将得到空 PDF。请至少保留一页。",
    downloadZip: "全部下载为 ZIP",
    angle: "旋转角度",
    applyTo: "应用于",
    allPages: "所有页面",
    rangeOnly: "仅这些页面",
    rotate: "旋转并下载",
    scale: "渲染比例",
    render: "渲染页面",
    rendering: (done: number, total: number) => `正在渲染… ${done} / ${total}`,
    downloadPng: "下载 PNG",
    pageLabel: (n: number) => `第 ${n} 页`,
    toImagesNote: "每一页都会在您的浏览器中渲染，并作为单独的 PNG 文件供下载。",
    convert: "转换并下载",
    working: "处理中…",
    done: (msg: string) => msg,
    madePages: (n: number, name: string) => `已创建 ${name}，共 ${n} 页。`,
    rangeError: (msg: string) => `页面范围无效：${msg}`,
    genericError: "处理文件时出现问题。",
    tabFinishing: "收尾处理",
    tabOrganize: "整理页面",
    organizeNote: "重新排列页面、删除不需要的页面，并编辑文档信息（元数据）。结果是重新构建的 PDF，因此表单字段值和部分注释可能不会保留。",
    metadataHeading: "文档信息",
    metaTitle: "标题",
    metaAuthor: "作者",
    metaSubject: "主题",
    metaKeywords: "关键词",
    metaCreator: "创建程序",
    metaKeywordsHint: "关键词之间用逗号分隔。",
    pagesHeading: "页面",
    deletePage: "删除页面",
    moveEarlier: "前移",
    moveLater: "后移",
    resetPages: "重置页面",
    organizeDownload: "保存并下载",
    organizeDone: (n: number, name: string, size: string) =>
      `已创建 ${name}，共 ${n} 页（${size}）。`,
    thumbsCapped: (n: number) =>
      `仅为前 ${n} 页渲染缩略图；其余页面显示为占位符，但仍可移动或删除。`,
    finishingNote: "页码和水印使用标准拉丁字体（Helvetica）绘制，因此在此版本中，水印文字只能包含拉丁字符。",
    pageNumbers: "添加页码",
    position: "位置",
    posBottomCenter: "底部居中",
    posBottomRight: "底部右侧",
    posBottomLeft: "底部左侧",
    posTopCenter: "顶部居中",
    posTopRight: "顶部右侧",
    posTopLeft: "顶部左侧",
    numFormat: "格式",
    pageWord: "页",
    numText: (style: NumStyle, n: number, total: number) =>
      style === "plain"
        ? `${n}`
        : style === "slash"
          ? `${n} / ${total}`
          : style === "page"
            ? `第 ${n} 页`
            : `第 ${n} 页，共 ${total} 页`,
    numStyleLabel: (style: NumStyle) =>
      style === "plain" ? "1" : style === "slash" ? "1 / N" : style === "page" ? "第 1 页" : "第 1 页，共 N 页",
    fontSize: "字体大小",
    marginPt: "边距（pt）",
    startNumber: "起始编号",
    skipFirst: "跳过第一页（封面）",
    watermarkText: "水印文字",
    watermarkSize: "水印大小",
    watermarkNonLatin: "此水印文字包含标准拉丁字体无法绘制的字符（如日语、中文或表情符号）。删除这些字符后即可应用水印。",
    pageWordFallback: "此语言中表示“页”的词无法用标准拉丁字体绘制，因此只印数字。",
    applyFinishing: "应用并下载",
    finishingDone: (n: number, name: string, size: string) =>
      `已创建 ${name}，共 ${n} 页（${size}）。`,
    rangeMsgs: {
      empty: "为空",
      invalidTokenInSpec: (spec: string) => `"${spec}" 中包含无效内容`,
      rangeOutOfBounds: (from: number, to: number, pageCount: number) =>
        `页面范围 ${from}-${to} 超出界限 (1-${pageCount})`,
      pageOutOfBounds: (page: number, pageCount: number) =>
        `页面 ${page} 超出界限 (1-${pageCount})`,
      invalidToken: (token: string) => `无效内容 "${token}"`,
    } satisfies PageRangeMessages,
  },
  "zh-Hant": {
    tabMerge: "合併",
    tabSplit: "拆分",
    tabRotate: "旋轉",
    tabExtract: "擷取頁面",
    tabToImages: "PDF 轉圖片",
    tabFromImages: "圖片轉 PDF",
    choosePdfs: "選擇 PDF 檔案",
    choosePdf: "選擇 PDF 檔案",
    chooseImages: "選擇圖片檔案（PNG / JPEG）",
    addMore: "新增更多檔案",
    remove: "移除",
    totalSize: "總計",
    tooBig: "輸入檔案總大小超過 50 MB 的上限。",
    notPdf: (name: string) => `"${name}" 不是 PDF 檔案，已略過。`,
    unsupportedPdf: "不是 PDF 檔案，已跳過。",
    notImage: (name: string) => `"${name}" 不是 PNG 或 JPEG 圖片，已略過。`,
    unsupportedImage: "不是 PNG 或 JPEG 影像，已跳過。",
    invalidPdf: (name: string) => `無法將 "${name}" 作為 PDF 讀取。該檔案可能已損毀或受密碼保護。`,
    needTwo: "請至少新增 2 個 PDF 檔案進行合併。",
    merge: "合併並下載",
    pages: (n: number) => `${n} 頁`,
    pageRanges: "頁面範圍",
    pageRangesHint: '從 1 開始，例如 "1-3,5,8-10"。',
    split: "拆分並下載",
    extract: "擷取並下載",
    keepPages: "要保留的頁面",
    keepMode: "保留頁面",
    removeMode: "刪除頁面",
    pagesToRemove: "要刪除的頁面",
    removeDownload: "刪除並下載",
    noPagesLeft: "刪除這些頁面後將得到空 PDF。請至少保留一頁。",
    downloadZip: "全部下載為 ZIP",
    angle: "旋轉角度",
    applyTo: "套用至",
    allPages: "所有頁面",
    rangeOnly: "僅這些頁面",
    rotate: "旋轉並下載",
    scale: "渲染比例",
    render: "渲染頁面",
    rendering: (done: number, total: number) => `正在渲染… ${done} / ${total}`,
    downloadPng: "下載 PNG",
    pageLabel: (n: number) => `第 ${n} 頁`,
    toImagesNote: "每一頁都會在您的瀏覽器中渲染，並作為單獨的 PNG 檔案供下載。",
    convert: "轉換並下載",
    working: "處理中…",
    done: (msg: string) => msg,
    madePages: (n: number, name: string) => `已建立 ${name}，共 ${n} 頁。`,
    rangeError: (msg: string) => `頁面範圍無效：${msg}`,
    genericError: "處理檔案時發生問題。",
    tabFinishing: "收尾處理",
    tabOrganize: "整理頁面",
    organizeNote: "重新排列頁面、刪除不需要的頁面，並編輯文件資訊（詮釋資料）。結果是重新建構的 PDF，因此表單欄位值和部分註解可能不會保留。",
    metadataHeading: "文件資訊",
    metaTitle: "標題",
    metaAuthor: "作者",
    metaSubject: "主旨",
    metaKeywords: "關鍵字",
    metaCreator: "建立程式",
    metaKeywordsHint: "關鍵字之間用逗號分隔。",
    pagesHeading: "頁面",
    deletePage: "刪除頁面",
    moveEarlier: "前移",
    moveLater: "後移",
    resetPages: "重置頁面",
    organizeDownload: "儲存並下載",
    organizeDone: (n: number, name: string, size: string) =>
      `已建立 ${name}，共 ${n} 頁（${size}）。`,
    thumbsCapped: (n: number) =>
      `僅為前 ${n} 頁算繪縮圖；其餘頁面顯示為佔位符，但仍可移動或刪除。`,
    finishingNote: "頁碼和浮水印使用標準拉丁字體（Helvetica）繪製，因此在此版本中，浮水印文字只能包含拉丁字元。",
    pageNumbers: "新增頁碼",
    position: "位置",
    posBottomCenter: "底部置中",
    posBottomRight: "底部右側",
    posBottomLeft: "底部左側",
    posTopCenter: "頂部置中",
    posTopRight: "頂部右側",
    posTopLeft: "頂部左側",
    numFormat: "格式",
    pageWord: "頁",
    numText: (style: NumStyle, n: number, total: number) =>
      style === "plain"
        ? `${n}`
        : style === "slash"
          ? `${n} / ${total}`
          : style === "page"
            ? `第 ${n} 頁`
            : `第 ${n} 頁，共 ${total} 頁`,
    numStyleLabel: (style: NumStyle) =>
      style === "plain" ? "1" : style === "slash" ? "1 / N" : style === "page" ? "第 1 頁" : "第 1 頁，共 N 頁",
    fontSize: "字體大小",
    marginPt: "邊距（pt）",
    startNumber: "起始編號",
    skipFirst: "跳過第一頁（封面）",
    watermarkText: "浮水印文字",
    watermarkSize: "浮水印大小",
    watermarkNonLatin: "此浮水印文字包含標準拉丁字體無法繪製的字元（如日語、中文或表情符號）。刪除這些字元後即可套用浮水印。",
    pageWordFallback: "此語言中表示「頁」的詞無法用標準拉丁字體繪製，因此只印數字。",
    applyFinishing: "套用並下載",
    finishingDone: (n: number, name: string, size: string) =>
      `已建立 ${name}，共 ${n} 頁（${size}）。`,
    rangeMsgs: {
      empty: "為空",
      invalidTokenInSpec: (spec: string) => `"${spec}" 中包含無效內容`,
      rangeOutOfBounds: (from: number, to: number, pageCount: number) =>
        `頁面範圍 ${from}-${to} 超出界限 (1-${pageCount})`,
      pageOutOfBounds: (page: number, pageCount: number) =>
        `頁面 ${page} 超出界限 (1-${pageCount})`,
      invalidToken: (token: string) => `無效內容 "${token}"`,
    } satisfies PageRangeMessages,
  },
  hi: {
    tabMerge: "मर्ज करें",
    tabSplit: "विभाजित करें",
    tabRotate: "घुमाएँ",
    tabExtract: "पृष्ठ निकालें",
    tabToImages: "PDF से छवियाँ",
    tabFromImages: "छवियों से PDF",
    choosePdfs: "PDF फ़ाइलें चुनें",
    choosePdf: "PDF फ़ाइल चुनें",
    chooseImages: "छवि फ़ाइलें चुनें (PNG / JPEG)",
    addMore: "और फ़ाइलें जोड़ें",
    remove: "हटाएँ",
    totalSize: "कुल",
    tooBig: "कुल इनपुट आकार 50 MB की सीमा से अधिक है।",
    notPdf: (name: string) => `"${name}" PDF फ़ाइल नहीं है और इसे छोड़ दिया गया।`,
    unsupportedPdf: "PDF फ़ाइल नहीं है; छोड़ दिया गया।",
    notImage: (name: string) => `"${name}" PNG या JPEG छवि नहीं है और इसे छोड़ दिया गया।`,
    unsupportedImage: "PNG या JPEG छवि नहीं है; छोड़ दिया गया।",
    invalidPdf: (name: string) => `"${name}" को PDF के रूप में नहीं पढ़ा जा सका। यह क्षतिग्रस्त या पासवर्ड-सुरक्षित हो सकता है।`,
    needTwo: "मर्ज करने के लिए कम से कम 2 PDF फ़ाइलें जोड़ें।",
    merge: "मर्ज करें और डाउनलोड करें",
    pages: (n: number) => `${n} पृष्ठ`,
    pageRanges: "पृष्ठ श्रेणियाँ",
    pageRangesHint: '1 से शुरू, उदाहरण के लिए "1-3,5,8-10"।',
    split: "विभाजित करें और डाउनलोड करें",
    extract: "निकालें और डाउनलोड करें",
    keepPages: "रखे जाने वाले पृष्ठ",
    keepMode: "पृष्ठ रखें",
    removeMode: "पृष्ठ हटाएँ",
    pagesToRemove: "हटाए जाने वाले पृष्ठ",
    removeDownload: "हटाएँ और डाउनलोड करें",
    noPagesLeft: "उन पृष्ठों को हटाने से खाली PDF बनेगा। कम से कम एक पृष्ठ रखें।",
    downloadZip: "सभी को ZIP के रूप में डाउनलोड करें",
    angle: "घूर्णन कोण",
    applyTo: "इस पर लागू करें",
    allPages: "सभी पृष्ठ",
    rangeOnly: "केवल ये पृष्ठ",
    rotate: "घुमाएँ और डाउनलोड करें",
    scale: "रेंडर स्केल",
    render: "पृष्ठ रेंडर करें",
    rendering: (done: number, total: number) => `रेंडर हो रहा है… ${done} / ${total}`,
    downloadPng: "PNG डाउनलोड करें",
    pageLabel: (n: number) => `पृष्ठ ${n}`,
    toImagesNote: "प्रत्येक पृष्ठ आपके ब्राउज़र में रेंडर किया जाता है और अलग PNG डाउनलोड के रूप में उपलब्ध कराया जाता है।",
    convert: "बदलें और डाउनलोड करें",
    working: "प्रोसेस हो रहा है…",
    done: (msg: string) => msg,
    madePages: (n: number, name: string) => `${name} बनाया गया, जिसमें ${n} पृष्ठ ${n === 1 ? "है" : "हैं"}।`,
    rangeError: (msg: string) => `अमान्य पृष्ठ श्रेणी: ${msg}`,
    genericError: "फ़ाइल को प्रोसेस करते समय कुछ गड़बड़ हो गई।",
    tabFinishing: "फ़िनिशिंग",
    tabOrganize: "व्यवस्थित करें",
    organizeNote: "पेजों को फिर से क्रमबद्ध करें, जिन पेजों की ज़रूरत नहीं है उन्हें हटाएँ, और दस्तावेज़ जानकारी (मेटाडेटा) संपादित करें। परिणाम एक नया बनाया गया PDF होता है, इसलिए फ़ॉर्म फ़ील्ड मान और कुछ एनोटेशन आगे नहीं बढ़ सकते।",
    metadataHeading: "दस्तावेज़ जानकारी",
    metaTitle: "शीर्षक",
    metaAuthor: "लेखक",
    metaSubject: "विषय",
    metaKeywords: "कीवर्ड",
    metaCreator: "निर्माता",
    metaKeywordsHint: "कीवर्ड को अल्पविराम से अलग करें।",
    pagesHeading: "पेज",
    deletePage: "पेज हटाएँ",
    moveEarlier: "पहले ले जाएँ",
    moveLater: "बाद में ले जाएँ",
    resetPages: "पेज रीसेट करें",
    organizeDownload: "सहेजें और डाउनलोड करें",
    organizeDone: (n: number, name: string, size: string) =>
      `${name} बनाया गया (${n} पेज, ${size})।`,
    thumbsCapped: (n: number) =>
      `थंबनेल केवल पहले ${n} पेजों के लिए रेंडर होते हैं; बाकी पेज प्लेसहोल्डर के रूप में दिखाई देते हैं, लेकिन उन्हें फिर भी ले जाया या हटाया जा सकता है।`,
    finishingNote: "पृष्ठ संख्याएँ और वॉटरमार्क एक मानक लैटिन फ़ॉन्ट (Helvetica) से बनाए जाते हैं, इसलिए इस संस्करण में वॉटरमार्क टेक्स्ट में केवल लैटिन अक्षर हो सकते हैं।",
    pageNumbers: "पृष्ठ संख्याएँ जोड़ें",
    position: "स्थिति",
    posBottomCenter: "नीचे मध्य",
    posBottomRight: "नीचे दाएँ",
    posBottomLeft: "नीचे बाएँ",
    posTopCenter: "ऊपर मध्य",
    posTopRight: "ऊपर दाएँ",
    posTopLeft: "ऊपर बाएँ",
    numFormat: "प्रारूप",
    pageWord: "पृष्ठ",
    numText: (style: NumStyle, n: number, total: number) =>
      style === "plain"
        ? `${n}`
        : style === "slash"
          ? `${n} / ${total}`
          : style === "page"
            ? `पृष्ठ ${n}`
            : `पृष्ठ ${n} / ${total}`,
    numStyleLabel: (style: NumStyle) =>
      style === "plain" ? "1" : style === "slash" ? "1 / N" : style === "page" ? "पृष्ठ 1" : "पृष्ठ 1 / N",
    fontSize: "फ़ॉन्ट आकार",
    marginPt: "मार्जिन (pt)",
    startNumber: "प्रारंभ संख्या",
    skipFirst: "पहला पृष्ठ (कवर) छोड़ें",
    watermarkText: "वॉटरमार्क टेक्स्ट",
    watermarkSize: "वॉटरमार्क आकार",
    watermarkNonLatin: "इस वॉटरमार्क टेक्स्ट में ऐसे अक्षर हैं जिन्हें मानक लैटिन फ़ॉन्ट नहीं बना सकता (जैसे जापानी, चीनी या इमोजी)। वॉटरमार्क लागू करने के लिए वे अक्षर हटा दें।",
    pageWordFallback: "इस भाषा में 'पृष्ठ' शब्द मानक लैटिन फ़ॉन्ट से नहीं बनाया जा सकता, इसलिए केवल संख्या छपती है।",
    applyFinishing: "लागू करें और डाउनलोड करें",
    finishingDone: (n: number, name: string, size: string) =>
      `${name} बनाया गया, ${n} पृष्ठ (${size})।`,
    rangeMsgs: {
      empty: "खाली",
      invalidTokenInSpec: (spec: string) => `"${spec}" में अमान्य टोकन`,
      rangeOutOfBounds: (from: number, to: number, pageCount: number) =>
        `पृष्ठ श्रेणी ${from}-${to} सीमा से बाहर है (1-${pageCount})`,
      pageOutOfBounds: (page: number, pageCount: number) =>
        `पृष्ठ ${page} सीमा से बाहर है (1-${pageCount})`,
      invalidToken: (token: string) => `अमान्य टोकन "${token}"`,
    } satisfies PageRangeMessages,
  },
  ar: {
    tabMerge: "دمج",
    tabSplit: "تقسيم",
    tabRotate: "تدوير",
    tabExtract: "استخراج الصفحات",
    tabToImages: "PDF إلى صور",
    tabFromImages: "الصور إلى PDF",
    choosePdfs: "اختر ملفات PDF",
    choosePdf: "اختر ملف PDF",
    chooseImages: "اختر ملفات الصور (PNG / JPEG)",
    addMore: "إضافة المزيد من الملفات",
    remove: "إزالة",
    totalSize: "المجموع",
    tooBig: "يتجاوز الحجم الإجمالي للإدخال حد 50 MB.",
    notPdf: (name: string) => `"${name}" ليس ملف PDF وتم تخطيه.`,
    unsupportedPdf: "ليس ملف PDF؛ تم تخطيه.",
    notImage: (name: string) => `"${name}" ليست صورة PNG أو JPEG وتم تخطيها.`,
    unsupportedImage: "ليست صورة PNG أو JPEG؛ تم تخطيها.",
    invalidPdf: (name: string) => `تعذرت قراءة "${name}" كملف PDF. قد يكون تالفًا أو محميًا بكلمة مرور.`,
    needTwo: "أضف ملفي PDF على الأقل للدمج.",
    merge: "دمج وتنزيل",
    pages: (n: number) =>
      n === 1 ? "صفحة واحدة" : n === 2 ? "صفحتان" : n <= 10 ? `${n} صفحات` : `${n} صفحة`,
    pageRanges: "نطاقات الصفحات",
    pageRangesHint: 'تبدأ من 1، على سبيل المثال "1-3,5,8-10".',
    split: "تقسيم وتنزيل",
    extract: "استخراج وتنزيل",
    keepPages: "الصفحات المراد الاحتفاظ بها",
    keepMode: "الاحتفاظ بالصفحات",
    removeMode: "إزالة الصفحات",
    pagesToRemove: "الصفحات المراد إزالتها",
    removeDownload: "إزالة وتنزيل",
    noPagesLeft: "ستؤدي إزالة تلك الصفحات إلى PDF فارغ. احتفظ بصفحة واحدة على الأقل.",
    downloadZip: "تنزيل الكل كملف ZIP",
    angle: "زاوية التدوير",
    applyTo: "تطبيق على",
    allPages: "كل الصفحات",
    rangeOnly: "هذه الصفحات فقط",
    rotate: "تدوير وتنزيل",
    scale: "مقياس العرض",
    render: "عرض الصفحات",
    rendering: (done: number, total: number) => `جارٍ العرض… ${done} / ${total}`,
    downloadPng: "تنزيل PNG",
    pageLabel: (n: number) => `الصفحة ${n}`,
    toImagesNote: "تُعرض كل صفحة في متصفحك وتُتاح كتنزيل PNG منفصل.",
    convert: "تحويل وتنزيل",
    working: "جارٍ العمل…",
    done: (msg: string) => msg,
    madePages: (n: number, name: string) =>
      `تم إنشاء ${name} (${n === 1 ? "صفحة واحدة" : n === 2 ? "صفحتان" : n <= 10 ? `${n} صفحات` : `${n} صفحة`}).`,
    rangeError: (msg: string) => `نطاق صفحات غير صالح: ${msg}`,
    genericError: "حدث خطأ أثناء معالجة الملف.",
    tabFinishing: "اللمسات الأخيرة",
    tabOrganize: "تنظيم",
    organizeNote: "أعد ترتيب الصفحات، واحذف الصفحات التي لا تحتاجها، وحرّر معلومات المستند (البيانات الوصفية). النتيجة ملف PDF مُنشأ حديثًا، لذا قد لا تنتقل قيم حقول النماذج وبعض التعليقات التوضيحية.",
    metadataHeading: "معلومات المستند",
    metaTitle: "العنوان",
    metaAuthor: "المؤلف",
    metaSubject: "الموضوع",
    metaKeywords: "الكلمات المفتاحية",
    metaCreator: "المنشئ",
    metaKeywordsHint: "افصل الكلمات المفتاحية بفواصل.",
    pagesHeading: "الصفحات",
    deletePage: "حذف الصفحة",
    moveEarlier: "نقل إلى الأمام",
    moveLater: "نقل إلى الخلف",
    resetPages: "إعادة تعيين الصفحات",
    organizeDownload: "حفظ وتنزيل",
    organizeDone: (n: number, name: string, size: string) =>
      `تم إنشاء ${name} بعدد ${n} صفحة (${size}).`,
    thumbsCapped: (n: number) =>
      `تُعرض الصور المصغرة لأول ${n} صفحة فقط؛ وتظهر الصفحات المتبقية كعناصر نائبة، لكن لا يزال بإمكانك نقلها أو حذفها.`,
    finishingNote: "تُرسم أرقام الصفحات والعلامة المائية بخط لاتيني قياسي (Helvetica)، لذا لا يمكن أن يحتوي نص العلامة المائية في هذا الإصدار إلا على أحرف لاتينية.",
    pageNumbers: "إضافة أرقام الصفحات",
    position: "الموضع",
    posBottomCenter: "أسفل المنتصف",
    posBottomRight: "أسفل اليمين",
    posBottomLeft: "أسفل اليسار",
    posTopCenter: "أعلى المنتصف",
    posTopRight: "أعلى اليمين",
    posTopLeft: "أعلى اليسار",
    numFormat: "التنسيق",
    pageWord: "صفحة",
    numText: (style: NumStyle, n: number, total: number) =>
      style === "plain"
        ? `${n}`
        : style === "slash"
          ? `${n} / ${total}`
          : style === "page"
            ? `صفحة ${n}`
            : `صفحة ${n} من ${total}`,
    numStyleLabel: (style: NumStyle) =>
      style === "plain" ? "1" : style === "slash" ? "1 / N" : style === "page" ? "صفحة 1" : "صفحة 1 من N",
    fontSize: "حجم الخط",
    marginPt: "الهامش (نقطة)",
    startNumber: "رقم البداية",
    skipFirst: "تخطي الصفحة الأولى (الغلاف)",
    watermarkText: "نص العلامة المائية",
    watermarkSize: "حجم العلامة المائية",
    watermarkNonLatin: "يحتوي نص العلامة المائية هذا على أحرف لا يستطيع الخط اللاتيني القياسي رسمها (مثل اليابانية أو الصينية أو الرموز التعبيرية). أزل تلك الأحرف لتطبيق العلامة المائية.",
    pageWordFallback: "لا يمكن رسم كلمة «صفحة» بهذه اللغة بالخط اللاتيني القياسي، لذا يُطبع الرقم فقط.",
    applyFinishing: "تطبيق وتنزيل",
    finishingDone: (n: number, name: string, size: string) =>
      `تم إنشاء ${name} بعدد ${n} صفحة (${size}).`,
    rangeMsgs: {
      empty: "فارغ",
      invalidTokenInSpec: (spec: string) => `رمز غير صالح في "${spec}"`,
      rangeOutOfBounds: (from: number, to: number, pageCount: number) =>
        `نطاق الصفحات ${from}-${to} خارج الحدود (1-${pageCount})`,
      pageOutOfBounds: (page: number, pageCount: number) =>
        `الصفحة ${page} خارج الحدود (1-${pageCount})`,
      invalidToken: (token: string) => `رمز غير صالح "${token}"`,
    } satisfies PageRangeMessages,
  },
  id: {
    tabMerge: "Gabungkan",
    tabSplit: "Pisahkan",
    tabRotate: "Putar",
    tabExtract: "Ekstrak halaman",
    tabToImages: "PDF ke gambar",
    tabFromImages: "Gambar ke PDF",
    choosePdfs: "Pilih file PDF",
    choosePdf: "Pilih file PDF",
    chooseImages: "Pilih file gambar (PNG / JPEG)",
    addMore: "Tambah file lain",
    remove: "Hapus",
    totalSize: "Total",
    tooBig: "Ukuran total masukan melebihi batas 50 MB.",
    notPdf: (name: string) => `"${name}" bukan file PDF dan dilewati.`,
    unsupportedPdf: "bukan file PDF; dilewati.",
    notImage: (name: string) => `"${name}" bukan gambar PNG atau JPEG dan dilewati.`,
    unsupportedImage: "bukan gambar PNG atau JPEG; dilewati.",
    invalidPdf: (name: string) => `"${name}" tidak dapat dibaca sebagai PDF. File mungkin rusak atau dilindungi kata sandi.`,
    needTwo: "Tambahkan setidaknya 2 file PDF untuk digabungkan.",
    merge: "Gabungkan dan unduh",
    pages: (n: number) => `${n} halaman`,
    pageRanges: "Rentang halaman",
    pageRangesHint: 'Berbasis 1, misalnya "1-3,5,8-10".',
    split: "Pisahkan dan unduh",
    extract: "Ekstrak dan unduh",
    keepPages: "Halaman yang dipertahankan",
    keepMode: "Pertahankan halaman",
    removeMode: "Hapus halaman",
    pagesToRemove: "Halaman yang dihapus",
    removeDownload: "Hapus dan unduh",
    noPagesLeft: "Menghapus halaman tersebut akan menghasilkan PDF kosong. Pertahankan setidaknya satu halaman.",
    downloadZip: "Unduh semua sebagai ZIP",
    angle: "Sudut rotasi",
    applyTo: "Terapkan ke",
    allPages: "Semua halaman",
    rangeOnly: "Hanya halaman ini",
    rotate: "Putar dan unduh",
    scale: "Skala render",
    render: "Render halaman",
    rendering: (done: number, total: number) => `Merender… ${done} / ${total}`,
    downloadPng: "Unduh PNG",
    pageLabel: (n: number) => `Halaman ${n}`,
    toImagesNote: "Setiap halaman dirender di browser Anda dan ditawarkan sebagai unduhan PNG terpisah.",
    convert: "Konversi dan unduh",
    working: "Memproses…",
    done: (msg: string) => msg,
    madePages: (n: number, name: string) => `${name} dibuat dengan ${n} halaman.`,
    rangeError: (msg: string) => `Rentang halaman tidak valid: ${msg}`,
    genericError: "Terjadi kesalahan saat memproses file.",
    tabFinishing: "Penyelesaian",
    tabOrganize: "Atur halaman",
    organizeNote: "Susun ulang halaman, hapus halaman yang tidak Anda perlukan, dan edit informasi dokumen (metadata). Hasilnya adalah PDF yang baru dibangun, sehingga nilai kolom formulir dan beberapa anotasi mungkin tidak terbawa.",
    metadataHeading: "Informasi dokumen",
    metaTitle: "Judul",
    metaAuthor: "Penulis",
    metaSubject: "Subjek",
    metaKeywords: "Kata kunci",
    metaCreator: "Pembuat",
    metaKeywordsHint: "Pisahkan kata kunci dengan koma.",
    pagesHeading: "Halaman",
    deletePage: "Hapus halaman",
    moveEarlier: "Pindah ke depan",
    moveLater: "Pindah ke belakang",
    resetPages: "Atur ulang halaman",
    organizeDownload: "Simpan dan unduh",
    organizeDone: (n: number, name: string, size: string) =>
      `${name} dibuat dengan ${n} halaman (${size}).`,
    thumbsCapped: (n: number) =>
      `Gambar mini hanya dirender untuk ${n} halaman pertama; halaman sisanya tampil sebagai penampung, tetapi tetap dapat dipindahkan atau dihapus.`,
    finishingNote: "Nomor halaman dan watermark digambar dengan font Latin standar (Helvetica), jadi dalam versi ini teks watermark hanya dapat berisi karakter Latin.",
    pageNumbers: "Tambahkan nomor halaman",
    position: "Posisi",
    posBottomCenter: "Bawah tengah",
    posBottomRight: "Bawah kanan",
    posBottomLeft: "Bawah kiri",
    posTopCenter: "Atas tengah",
    posTopRight: "Atas kanan",
    posTopLeft: "Atas kiri",
    numFormat: "Format",
    pageWord: "Halaman",
    numText: (style: NumStyle, n: number, total: number) =>
      style === "plain"
        ? `${n}`
        : style === "slash"
          ? `${n} / ${total}`
          : style === "page"
            ? `Halaman ${n}`
            : `Halaman ${n} dari ${total}`,
    numStyleLabel: (style: NumStyle) =>
      style === "plain" ? "1" : style === "slash" ? "1 / N" : style === "page" ? "Halaman 1" : "Halaman 1 dari N",
    fontSize: "Ukuran font",
    marginPt: "Margin (pt)",
    startNumber: "Nomor awal",
    skipFirst: "Lewati halaman pertama (sampul)",
    watermarkText: "Teks watermark",
    watermarkSize: "Ukuran watermark",
    watermarkNonLatin: "Teks watermark ini berisi karakter yang tidak dapat digambar oleh font Latin standar (seperti bahasa Jepang, Mandarin, atau emoji). Hapus karakter tersebut untuk menerapkan watermark.",
    pageWordFallback: "Kata untuk “Halaman” dalam bahasa ini tidak dapat digambar dengan font Latin standar, jadi hanya nomor yang dicetak.",
    applyFinishing: "Terapkan dan unduh",
    finishingDone: (n: number, name: string, size: string) =>
      `${name} dibuat dengan ${n} halaman (${size}).`,
    rangeMsgs: {
      empty: "kosong",
      invalidTokenInSpec: (spec: string) => `token tidak valid dalam "${spec}"`,
      rangeOutOfBounds: (from: number, to: number, pageCount: number) =>
        `rentang halaman ${from}-${to} berada di luar batas (1-${pageCount})`,
      pageOutOfBounds: (page: number, pageCount: number) =>
        `halaman ${page} berada di luar batas (1-${pageCount})`,
      invalidToken: (token: string) => `token tidak valid "${token}"`,
    } satisfies PageRangeMessages,
  },
} as const;

type Strings = (typeof STR)["en"];

interface LoadedPdf {
  file: File;
  bytes: Uint8Array;
  pageCount: number;
}

/** Loads a single PDF with pdf-lib and exposes its page count. */
function useSinglePdf(s: Strings) {
  const [pdf, setPdf] = useState<LoadedPdf | null>(null);
  const [error, setError] = useState("");
  // The loaded PDF lives in memory only: warn before losing it.
  useUnsavedGuard(pdf !== null);
  const load = async (file: File | undefined) => {
    setError("");
    setPdf(null);
    if (!file) return;
    if (file.size > MAX_TOTAL_BYTES) {
      setError(s.tooBig);
      return;
    }
    try {
      const { PDFDocument } = await import("pdf-lib");
      const bytes = new Uint8Array(await file.arrayBuffer());
      const doc = await PDFDocument.load(bytes.slice());
      setPdf({ file, bytes, pageCount: doc.getPageCount() });
    } catch {
      setError(s.invalidPdf(file.name));
    }
  };
  return { pdf, error, setError, load };
}

/**
 * Best-effort first-page thumbnail for one PDF in the merge list.
 * Rendering happens lazily with pdf.js (the same loader the
 * PDF-to-images panel uses); any failure — corrupt file, encrypted
 * file, no 2D context — falls back to a plain document placeholder
 * and never blocks the merge itself.
 */
function PdfThumb({ file }: { file: File }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    void (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
        const data = new Uint8Array(await file.arrayBuffer());
        const doc = await pdfjs.getDocument({ data }).promise;
        try {
          if (cancelled) return;
          const page = await doc.getPage(1);
          try {
            if (cancelled) return;
            const canvas = canvasRef.current;
            if (!canvas) return;
            // ~64 CSS px wide, rendered at up to 2x for retina screens.
            const base = page.getViewport({ scale: 1 });
            const target = 64 * Math.min(window.devicePixelRatio || 1, 2);
            const viewport = page.getViewport({ scale: target / base.width });
            canvas.width = Math.max(1, Math.ceil(viewport.width));
            canvas.height = Math.max(1, Math.ceil(viewport.height));
            const ctx = canvas.getContext("2d");
            if (!ctx) throw new Error("no 2d context");
            await page.render({ canvasContext: ctx, viewport }).promise;
          } finally {
            page.cleanup();
          }
        } finally {
          await doc.destroy();
        }
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [file]);

  if (failed) {
    return (
      <span
        aria-hidden="true"
        style={{ width: 64, flexShrink: 0, textAlign: "center", fontSize: 28 }}
      >
        📄
      </span>
    );
  }
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      width={64}
      height={84}
      style={{
        width: 64,
        height: "auto",
        flexShrink: 0,
        background: "#fff",
        border: "1px solid #d4d4d8",
        borderRadius: 4,
      }}
    />
  );
}

function FileList({
  files,
  onRemove,
  onMove,
  moveUpLabel,
  moveDownLabel,
  thumbs,
  s,
}: {
  files: File[];
  onRemove: (index: number) => void;
  /** When given, each row gets up/down buttons that reorder the list. */
  onMove?: (index: number, dir: -1 | 1) => void;
  moveUpLabel?: string;
  moveDownLabel?: string;
  /** When true, each row shows a first-page PDF thumbnail. */
  thumbs?: boolean;
  s: Strings;
}) {
  if (files.length === 0) return null;
  const total = files.reduce((sum, f) => sum + f.size, 0);
  return (
    <>
      <ul className="yt-file-list">
        {files.map((f, i) => (
          <li key={`${f.name}-${i}`}>
            {thumbs && <PdfThumb file={f} />}
            <span style={{ flex: 1 }}>
              {f.name} <span className="yt-muted">({formatBytes(f.size)})</span>
            </span>
            {onMove && (
              <>
                <button
                  type="button"
                  className="yt-btn"
                  aria-label={moveUpLabel}
                  title={moveUpLabel}
                  disabled={i === 0}
                  onClick={() => onMove(i, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="yt-btn"
                  aria-label={moveDownLabel}
                  title={moveDownLabel}
                  disabled={i === files.length - 1}
                  onClick={() => onMove(i, 1)}
                >
                  ↓
                </button>
              </>
            )}
            <button type="button" className="yt-btn" onClick={() => onRemove(i)}>
              {s.remove}
            </button>
          </li>
        ))}
      </ul>
      <p className="yt-muted">
        {s.totalSize}: {formatBytes(total)}
      </p>
    </>
  );
}

/* ---------------------------------- Merge --------------------------------- */

function MergePanel({
  s,
  moveUpLabel,
  moveDownLabel,
}: {
  s: Strings;
  moveUpLabel: string;
  moveDownLabel: string;
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const { toast } = useToast();
  useUnsavedGuard(files.length > 0);

  const addFiles = (list: File[]) => {
    setError("");
    setDone("");
    const next = [...files];
    const problems: string[] = [];
    for (const f of list) {
      if (f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")) {
        next.push(f);
      } else {
        problems.push(s.notPdf(f.name));
      }
    }
    if (next.reduce((sum, f) => sum + f.size, 0) > MAX_TOTAL_BYTES) {
      setError(s.tooBig);
      return;
    }
    setFiles(next);
    if (problems.length) setError(problems.join(" "));
  };

  // The merge run copies pages in list order, so reordering the list
  // directly determines the page order of the merged PDF.
  const moveFile = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= files.length) return;
    const next = [...files];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item!);
    setFiles(next);
    setDone("");
  };

  const run = async () => {
    setBusy(true);
    setError("");
    setDone("");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const out = await PDFDocument.create();
      for (const f of files) {
        let src;
        try {
          src = await PDFDocument.load(new Uint8Array(await f.arrayBuffer()));
        } catch {
          throw new Error(s.invalidPdf(f.name));
        }
        const copied = await out.copyPages(src, src.getPageIndices());
        for (const page of copied) out.addPage(page);
      }
      const bytes = await out.save();
      const name = `${stripExt(files[0]!.name)}-merged.pdf`;
      downloadBlob(new Blob([bytes as BlobPart], { type: "application/pdf" }), name);
      const message = s.madePages(out.getPageCount(), name);
      setDone(message);
      toast({ variant: "success", title: message });
    } catch (e) {
      const message = e instanceof Error ? e.message : s.genericError;
      setError(message);
      toast({ variant: "error", title: message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div aria-busy={busy}>
      <FileDropzone
        accept="application/pdf,.pdf"
        label={files.length === 0 ? s.choosePdfs : s.addMore}
        onFiles={addFiles}
        unsupportedMessage={s.unsupportedPdf}
      />
      <FileList
        files={files}
        onRemove={(i) => setFiles(files.filter((_, j) => j !== i))}
        onMove={moveFile}
        moveUpLabel={moveUpLabel}
        moveDownLabel={moveDownLabel}
        thumbs
        s={s}
      />
      {files.length === 1 && <p className="yt-muted">{s.needTwo}</p>}
      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}
      {done && <p>{done}</p>}
      <div className="yt-toolbar">
        {busy && <Spinner label={s.working} />}
        <button
          type="button"
          className="yt-btn yt-btn-primary"
          disabled={files.length < 2 || busy}
          onClick={run}
        >
          {busy ? s.working : s.merge}
        </button>
      </div>
    </div>
  );
}

/* --------------------------- Split / Extract ------------------------------ */

function RangePanel({
  s,
  mode,
}: {
  s: Strings;
  mode: "split" | "extract";
}) {
  const { pdf, error, setError, load } = useSinglePdf(s);
  const [range, setRange] = useState("");
  // Extract panel only: "keep" copies the listed pages (the original
  // behavior); "remove" treats the same range spec as pages to delete
  // and outputs everything else, in document order.
  const [extractMode, setExtractMode] = useState<"keep" | "remove">("keep");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const { toast } = useToast();
  const removing = mode === "extract" && extractMode === "remove";

  const run = async () => {
    if (!pdf) return;
    setBusy(true);
    setError("");
    setDone("");
    try {
      const selected = parsePageRanges(range, pdf.pageCount, s.rangeMsgs);
      let pages = selected;
      if (removing) {
        const removed = new Set(selected);
        pages = Array.from({ length: pdf.pageCount }, (_, i) => i).filter(
          (i) => !removed.has(i),
        );
        if (pages.length === 0) {
          setError(s.noPagesLeft);
          return;
        }
      }
      const { PDFDocument } = await import("pdf-lib");
      const src = await PDFDocument.load(pdf.bytes.slice());
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, pages);
      for (const page of copied) out.addPage(page);
      const bytes = await out.save();
      const suffix = mode === "split" ? "split" : removing ? "removed" : "extract";
      const name = `${stripExt(pdf.file.name)}-${suffix}.pdf`;
      downloadBlob(new Blob([bytes as BlobPart], { type: "application/pdf" }), name);
      const message = s.madePages(pages.length, name);
      setDone(message);
      toast({ variant: "success", title: message });
    } catch (e) {
      const message = e instanceof Error ? s.rangeError(e.message) : s.genericError;
      setError(message);
      toast({ variant: "error", title: message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div aria-busy={busy}>
      <FileDropzone
        accept="application/pdf,.pdf"
        multiple={false}
        label={s.choosePdf}
        onFiles={(selected) => {
          if (selected[0]) void load(selected[0]);
        }}
        validate={(f) => (f.size > MAX_TOTAL_BYTES ? s.tooBig : null)}
        unsupportedMessage={s.unsupportedPdf}
      />
      {pdf && (
        <p className="yt-muted">
          {pdf.file.name} — {s.pages(pdf.pageCount)}
        </p>
      )}
      {mode === "extract" && (
        <div style={{ marginBottom: "0.75rem" }}>
          <Segmented
            aria-label={s.tabExtract}
            value={extractMode}
            onChange={(v) => {
              setExtractMode(v as "keep" | "remove");
              setDone("");
            }}
            options={[
              { value: "keep", label: s.keepMode },
              { value: "remove", label: s.removeMode },
            ]}
          />
        </div>
      )}
      <label className="yt-label" htmlFor={`${mode}-range`}>
        {mode === "split" ? s.pageRanges : removing ? s.pagesToRemove : s.keepPages}
      </label>
      <input
        id={`${mode}-range`}
        className="yt-input"
        type="text"
        value={range}
        placeholder="1-3,5"
        onChange={(e) => setRange(e.target.value)}
      />
      <p className="yt-muted">{s.pageRangesHint}</p>
      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}
      {done && <p>{done}</p>}
      <div className="yt-toolbar">
        {busy && <Spinner label={s.working} />}
        <button
          type="button"
          className="yt-btn yt-btn-primary"
          disabled={!pdf || !range.trim() || busy}
          onClick={run}
        >
          {busy ? s.working : mode === "split" ? s.split : removing ? s.removeDownload : s.extract}
        </button>
      </div>
    </div>
  );
}

/* --------------------------------- Rotate --------------------------------- */

function RotatePanel({ s }: { s: Strings }) {
  const { pdf, error, setError, load } = useSinglePdf(s);
  const { toast } = useToast();
  const [angle, setAngle] = useState(90);
  const [scope, setScope] = useState<"all" | "range">("all");
  const [range, setRange] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");

  const run = async () => {
    if (!pdf) return;
    setBusy(true);
    setError("");
    setDone("");
    try {
      const targets =
        scope === "all"
          ? Array.from({ length: pdf.pageCount }, (_, i) => i)
          : parsePageRanges(range, pdf.pageCount, s.rangeMsgs);
      const { PDFDocument, degrees } = await import("pdf-lib");
      const doc = await PDFDocument.load(pdf.bytes.slice());
      for (const idx of targets) {
        const page = doc.getPage(idx);
        page.setRotation(degrees((page.getRotation().angle + angle) % 360));
      }
      const bytes = await doc.save();
      const name = `${stripExt(pdf.file.name)}-rotated.pdf`;
      downloadBlob(new Blob([bytes as BlobPart], { type: "application/pdf" }), name);
      const message = s.madePages(pdf.pageCount, name);
      setDone(message);
      toast({ variant: "success", title: message });
    } catch (e) {
      const message = e instanceof Error ? s.rangeError(e.message) : s.genericError;
      setError(message);
      toast({ variant: "error", title: message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div aria-busy={busy}>
      <FileDropzone
        accept="application/pdf,.pdf"
        multiple={false}
        label={s.choosePdf}
        onFiles={(selected) => {
          if (selected[0]) void load(selected[0]);
        }}
        validate={(f) => (f.size > MAX_TOTAL_BYTES ? s.tooBig : null)}
        unsupportedMessage={s.unsupportedPdf}
      />
      {pdf && (
        <p className="yt-muted">
          {pdf.file.name} — {s.pages(pdf.pageCount)}
        </p>
      )}
      <label className="yt-label" htmlFor="rotate-angle">
        {s.angle}
      </label>
      <select
        id="rotate-angle"
        className="yt-select"
        value={angle}
        onChange={(e) => setAngle(Number(e.target.value))}
      >
        <option value={90}>90°</option>
        <option value={180}>180°</option>
        <option value={270}>270°</option>
      </select>
      <label className="yt-label" htmlFor="rotate-scope">
        {s.applyTo}
      </label>
      <select
        id="rotate-scope"
        className="yt-select"
        value={scope}
        onChange={(e) => setScope(e.target.value as "all" | "range")}
      >
        <option value="all">{s.allPages}</option>
        <option value="range">{s.rangeOnly}</option>
      </select>
      {scope === "range" && (
        <>
          <label className="yt-label" htmlFor="rotate-range">
            {s.pageRanges}
          </label>
          <input
            id="rotate-range"
            className="yt-input"
            type="text"
            value={range}
            placeholder="1-3,5"
            onChange={(e) => setRange(e.target.value)}
          />
          <p className="yt-muted">{s.pageRangesHint}</p>
        </>
      )}
      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}
      {done && <p>{done}</p>}
      <div className="yt-toolbar">
        {busy && <Spinner label={s.working} />}
        <button
          type="button"
          className="yt-btn yt-btn-primary"
          disabled={!pdf || (scope === "range" && !range.trim()) || busy}
          onClick={run}
        >
          {busy ? s.working : s.rotate}
        </button>
      </div>
    </div>
  );
}

/* ------------------------------ PDF to images ----------------------------- */

interface RenderedPage {
  page: number;
  url: string;
  /** Kept alongside the object URL so all pages can be bundled as a ZIP. */
  blob: Blob;
}

function ToImagesPanel({ s }: { s: Strings }) {
  const { pdf, error, setError, load } = useSinglePdf(s);
  const [scale, setScale] = useState(1.5);
  const [busy, setBusy] = useState(false);
  const [zipBusy, setZipBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [renderProgress, setRenderProgress] = useState<{ done: number; total: number } | null>(null);
  const [rendered, setRendered] = useState<RenderedPage[]>([]);
  const urlsRef = useRef<string[]>([]);

  const clearRendered = () => {
    for (const u of urlsRef.current) URL.revokeObjectURL(u);
    urlsRef.current = [];
    setRendered([]);
  };

  useEffect(() => {
    return () => {
      for (const u of urlsRef.current) URL.revokeObjectURL(u);
    };
  }, []);

  const run = async () => {
    if (!pdf) return;
    setBusy(true);
    setError("");
    clearRendered();
    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
      const doc = await pdfjs.getDocument({ data: pdf.bytes.slice() }).promise;
      const out: RenderedPage[] = [];
      for (let i = 1; i <= doc.numPages; i++) {
        setProgress(s.rendering(i, doc.numPages));
        setRenderProgress({ done: i, total: doc.numPages });
        const page = await doc.getPage(i);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error(s.genericError);
        await page.render({ canvas, canvasContext: ctx, viewport }).promise;
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/png"),
        );
        if (!blob) throw new Error(s.genericError);
        const url = URL.createObjectURL(blob);
        urlsRef.current.push(url);
        out.push({ page: i, url, blob });
        page.cleanup();
      }
      await doc.destroy();
      setRendered(out);
    } catch {
      setError(s.genericError);
    } finally {
      setProgress("");
      setRenderProgress(null);
      setBusy(false);
    }
  };

  return (
    <div aria-busy={busy}>
      <FileDropzone
        accept="application/pdf,.pdf"
        multiple={false}
        label={s.choosePdf}
        onFiles={(selected) => {
          clearRendered();
          if (selected[0]) void load(selected[0]);
        }}
        validate={(f) => (f.size > MAX_TOTAL_BYTES ? s.tooBig : null)}
        unsupportedMessage={s.unsupportedPdf}
      />
      {pdf && (
        <p className="yt-muted">
          {pdf.file.name} — {s.pages(pdf.pageCount)}
        </p>
      )}
      <label className="yt-label" htmlFor="toimages-scale">
        {s.scale}
      </label>
      <select
        id="toimages-scale"
        className="yt-select"
        value={scale}
        onChange={(e) => setScale(Number(e.target.value))}
      >
        <option value={1}>1×</option>
        <option value={1.5}>1.5×</option>
        <option value={2}>2×</option>
      </select>
      <p className="yt-muted">{s.toImagesNote}</p>
      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}
      {progress && <p className="yt-muted">{progress}</p>}
      {renderProgress && (
        <Progress value={renderProgress.done} max={renderProgress.total} label={progress} />
      )}
      <div className="yt-toolbar">
        <button
          type="button"
          className="yt-btn yt-btn-primary"
          disabled={!pdf || busy}
          onClick={run}
        >
          {busy ? s.working : s.render}
        </button>
      </div>
      {rendered.length > 1 && pdf && (
        <div className="yt-toolbar">
          <button
            type="button"
            className="yt-btn"
            disabled={zipBusy}
            onClick={() => {
              void (async () => {
                setZipBusy(true);
                try {
                  const base = stripExt(pdf.file.name);
                  const entries = await Promise.all(
                    rendered.map(async (r) => ({
                      name: `${base}-page-${r.page}.png`,
                      data: new Uint8Array(await r.blob.arrayBuffer()),
                    })),
                  );
                  downloadBlob(buildZip(entries), `${base}-pages.zip`);
                } catch {
                  setError(s.genericError);
                } finally {
                  setZipBusy(false);
                }
              })();
            }}
          >
            {zipBusy ? s.working : s.downloadZip}
          </button>
        </div>
      )}
      {rendered.length > 0 && pdf && (
        <div className="yt-surface-frame" style={{ padding: "12px" }}>
          <div className="yt-thumb-grid" style={{ marginTop: 0 }}>
            {rendered.map((r) => (
              <div className="yt-thumb" key={r.page}>
                <img src={r.url} alt={s.pageLabel(r.page)} loading="lazy" />
                <p className="yt-muted">{s.pageLabel(r.page)}</p>
                <a
                  className="yt-btn"
                  href={r.url}
                  download={`${stripExt(pdf.file.name)}-page-${r.page}.png`}
                >
                  {s.downloadPng}
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ----------------------------- Images to PDF ------------------------------ */

function FromImagesPanel({ s }: { s: Strings }) {
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const { toast } = useToast();
  useUnsavedGuard(files.length > 0);

  const addFiles = (list: File[]) => {
    setError("");
    setDone("");
    const next = [...files];
    const problems: string[] = [];
    for (const f of list) {
      const lower = f.name.toLowerCase();
      if (f.type === "image/png" || f.type === "image/jpeg" || lower.endsWith(".png") || lower.endsWith(".jpg") || lower.endsWith(".jpeg")) {
        next.push(f);
      } else {
        problems.push(s.notImage(f.name));
      }
    }
    if (next.reduce((sum, f) => sum + f.size, 0) > MAX_TOTAL_BYTES) {
      setError(s.tooBig);
      return;
    }
    setFiles(next);
    if (problems.length) setError(problems.join(" "));
  };

  const run = async () => {
    setBusy(true);
    setError("");
    setDone("");
    try {
      const { PDFDocument } = await import("pdf-lib");
      // Shared with the engine's pdf.fromImages step: photographic
      // PNGs are re-encoded as JPEG before embedding, because
      // pdf-lib's embedPng re-flates decoded pixels in pure JS
      // (~1.2 s per phone photo); transparency and line art keep
      // the lossless PNG path. See @yunedia/engine/image-embed.
      const { prepareImageForPdfEmbed } = await import("@yunedia/engine/image-embed");
      const doc = await PDFDocument.create();
      for (const f of files) {
        const prepared = await prepareImageForPdfEmbed(f);
        const img =
          prepared.format === "jpeg"
            ? await doc.embedJpg(prepared.bytes)
            : await doc.embedPng(prepared.bytes);
        const page = doc.addPage([img.width, img.height]);
        page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
      }
      const bytes = await doc.save();
      const name = files.length ? `${stripExt(files[0]!.name)}-images.pdf` : "images.pdf";
      downloadBlob(new Blob([bytes as BlobPart], { type: "application/pdf" }), name);
      const message = s.madePages(files.length, name);
      setDone(message);
      toast({ variant: "success", title: message });
    } catch {
      setError(s.genericError);
      toast({ variant: "error", title: s.genericError });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div aria-busy={busy}>
      <FileDropzone
        accept="image/png,image/jpeg,.png,.jpg,.jpeg"
        label={files.length === 0 ? s.chooseImages : s.addMore}
        onFiles={addFiles}
        unsupportedMessage={s.unsupportedImage}
      />
      <FileList files={files} onRemove={(i) => setFiles(files.filter((_, j) => j !== i))} s={s} />
      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}
      {done && <p>{done}</p>}
      <div className="yt-toolbar">
        {busy && <Spinner label={s.working} />}
        <button
          type="button"
          className="yt-btn yt-btn-primary"
          disabled={files.length === 0 || busy}
          onClick={run}
        >
          {busy ? s.working : s.convert}
        </button>
      </div>
    </div>
  );
}

/* -------------------------------- Finishing ------------------------------- */

// pdf-lib's standard fonts (Helvetica) encode text as WinAnsi (CP1252).
// A character outside this repertoire makes drawText/widthOfTextAtSize
// throw, so user text is checked up front and rejected with a clear
// message instead of failing mid-run or rendering as tofu.
const WINANSI_EXTRA = new Set([
  0x20ac, 0x201a, 0x0192, 0x201e, 0x2026, 0x2020, 0x2021, 0x02c6, 0x2030,
  0x0160, 0x2039, 0x0152, 0x017d, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022,
  0x2013, 0x2014, 0x02dc, 0x2122, 0x0161, 0x203a, 0x0153, 0x017e, 0x0178,
]);

function isWinAnsiText(text: string): boolean {
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    if ((cp >= 0x20 && cp <= 0x7e) || (cp >= 0xa0 && cp <= 0xff) || WINANSI_EXTRA.has(cp)) {
      continue;
    }
    return false;
  }
  return true;
}

function FinishingPanel({ s }: { s: Strings }) {
  const { pdf, error, setError, load } = useSinglePdf(s);
  const { toast } = useToast();
  const [addNumbers, setAddNumbers] = useState(true);
  const [position, setPosition] = useState<NumPosition>("bottom-center");
  const [style, setStyle] = useState<NumStyle>("slash");
  const [fontSize, setFontSize] = useState(11);
  const [margin, setMargin] = useState(36);
  const [startNumber, setStartNumber] = useState(1);
  const [skipFirst, setSkipFirst] = useState(false);
  const [watermark, setWatermark] = useState("");
  const [wmSize, setWmSize] = useState(60);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");

  const wmText = watermark.trim();
  const wmInvalid = wmText !== "" && !isWinAnsiText(wmText);
  // The localized word for "Page" can only be stamped when the standard
  // Latin font can draw it; otherwise the number-only forms are used and
  // the panel says so (see pageWordFallback below).
  const usesWord = style === "page" || style === "pageOf";
  const wordOk = isWinAnsiText(s.pageWord);
  const effectiveStyle: NumStyle =
    usesWord && !wordOk ? (style === "page" ? "plain" : "slash") : style;
  const canApply = !!pdf && !busy && (addNumbers || wmText !== "") && !wmInvalid;

  const run = async () => {
    if (!pdf) return;
    setBusy(true);
    setError("");
    setDone("");
    try {
      const { PDFDocument, StandardFonts, rgb, degrees } = await import("pdf-lib");
      const doc = await PDFDocument.load(pdf.bytes.slice());
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const total = doc.getPageCount();
      const size = Math.min(14, Math.max(9, Math.round(fontSize) || 11));
      const marginPt = Math.min(200, Math.max(0, margin || 0));
      const start = Math.max(0, Math.round(startNumber) || 0);
      // Watermark first, so page numbers are drawn on top of it.
      if (wmText) {
        const w = font.widthOfTextAtSize(wmText, wmSize);
        const rad = Math.PI / 4;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        for (const page of doc.getPages()) {
          const { width, height } = page.getSize();
          page.drawText(wmText, {
            x: width / 2 - (w * cos) / 2 + wmSize * 0.35 * sin,
            y: height / 2 - (w * sin) / 2 - wmSize * 0.35 * cos,
            size: wmSize,
            font,
            color: rgb(0.65, 0.65, 0.65),
            opacity: 0.3,
            rotate: degrees(45),
          });
        }
      }
      if (addNumbers) {
        let n = start;
        doc.getPages().forEach((page, i) => {
          if (skipFirst && i === 0) return;
          const text = s.numText(effectiveStyle, n, total);
          n += 1;
          const w = font.widthOfTextAtSize(text, size);
          const { width, height } = page.getSize();
          const x = position.endsWith("center")
            ? (width - w) / 2
            : position.endsWith("right")
              ? width - marginPt - w
              : marginPt;
          const y = position.startsWith("top") ? height - marginPt - size : marginPt;
          page.drawText(text, { x, y, size, font, color: rgb(0.25, 0.25, 0.25) });
        });
      }
      const bytes = await doc.save();
      const name = `${stripExt(pdf.file.name)}-finished.pdf`;
      downloadBlob(new Blob([bytes as BlobPart], { type: "application/pdf" }), name);
      const message = s.finishingDone(total, name, formatBytes(bytes.length));
      setDone(message);
      toast({ variant: "success", title: message });
    } catch {
      setError(s.genericError);
      toast({ variant: "error", title: s.genericError });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div aria-busy={busy}>
      <FileDropzone
        accept="application/pdf,.pdf"
        multiple={false}
        label={s.choosePdf}
        onFiles={(selected) => {
          if (selected[0]) void load(selected[0]);
        }}
        validate={(f) => (f.size > MAX_TOTAL_BYTES ? s.tooBig : null)}
        unsupportedMessage={s.unsupportedPdf}
      />
      {pdf && (
        <p className="yt-muted">
          {pdf.file.name} — {s.pages(pdf.pageCount)}
        </p>
      )}
      <p className="yt-muted">{s.finishingNote}</p>

      <label>
        <input
          type="checkbox"
          checked={addNumbers}
          onChange={(e) => setAddNumbers(e.target.checked)}
        />{" "}
        {s.pageNumbers}
      </label>
      {addNumbers && (
        <>
          <label className="yt-label" htmlFor="finishing-position">
            {s.position}
          </label>
          <select
            id="finishing-position"
            className="yt-select"
            value={position}
            onChange={(e) => setPosition(e.target.value as NumPosition)}
          >
            <option value="bottom-center">{s.posBottomCenter}</option>
            <option value="bottom-right">{s.posBottomRight}</option>
            <option value="bottom-left">{s.posBottomLeft}</option>
            <option value="top-center">{s.posTopCenter}</option>
            <option value="top-right">{s.posTopRight}</option>
            <option value="top-left">{s.posTopLeft}</option>
          </select>
          <label className="yt-label" htmlFor="finishing-format">
            {s.numFormat}
          </label>
          <select
            id="finishing-format"
            className="yt-select"
            value={style}
            onChange={(e) => setStyle(e.target.value as NumStyle)}
          >
            <option value="plain">{s.numStyleLabel("plain")}</option>
            <option value="slash">{s.numStyleLabel("slash")}</option>
            <option value="page">{s.numStyleLabel("page")}</option>
            <option value="pageOf">{s.numStyleLabel("pageOf")}</option>
          </select>
          {usesWord && !wordOk && <p className="yt-muted">{s.pageWordFallback}</p>}
          <label className="yt-label" htmlFor="finishing-font-size">
            {s.fontSize}
          </label>
          <input
            id="finishing-font-size"
            className="yt-input"
            type="number"
            min={9}
            max={14}
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
          />
          <label className="yt-label" htmlFor="finishing-margin">
            {s.marginPt}
          </label>
          <input
            id="finishing-margin"
            className="yt-input"
            type="number"
            min={0}
            max={200}
            value={margin}
            onChange={(e) => setMargin(Number(e.target.value))}
          />
          <label className="yt-label" htmlFor="finishing-start">
            {s.startNumber}
          </label>
          <input
            id="finishing-start"
            className="yt-input"
            type="number"
            min={0}
            max={9999}
            value={startNumber}
            onChange={(e) => setStartNumber(Number(e.target.value))}
          />
          <label>
            <input
              type="checkbox"
              checked={skipFirst}
              onChange={(e) => setSkipFirst(e.target.checked)}
            />{" "}
            {s.skipFirst}
          </label>
        </>
      )}

      <label className="yt-label" htmlFor="finishing-watermark">
        {s.watermarkText}
      </label>
      <input
        id="finishing-watermark"
        className="yt-input"
        type="text"
        value={watermark}
        onChange={(e) => setWatermark(e.target.value)}
      />
      {wmInvalid && (
        <p className="yt-error" role="alert">
          {s.watermarkNonLatin}
        </p>
      )}
      <label>
        {s.watermarkSize}: {wmSize}{" "}
        <input
          type="range"
          min={24}
          max={120}
          step={2}
          value={wmSize}
          onChange={(e) => setWmSize(Number(e.target.value))}
        />
      </label>

      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}
      {done && <p>{done}</p>}
      <div className="yt-toolbar">
        {busy && <Spinner label={s.working} />}
        <button
          type="button"
          className="yt-btn yt-btn-primary"
          disabled={!canApply}
          onClick={run}
        >
          {busy ? s.working : s.applyFinishing}
        </button>
      </div>
    </div>
  );
}

/* --------------------------- Organize + metadata -------------------------- */

/** Thumbnails are rendered for at most this many source pages. */
const THUMB_LIMIT = 100;

/**
 * One page thumbnail for the Organize grid. All thumbnails share the
 * panel's single pdf.js document (passed as a promise) instead of
 * re-parsing the file per page; any failure falls back to a plain
 * document placeholder, like the merge list's PdfThumb.
 */
function OrganizeThumb({
  docPromise,
  pageIndex,
}: {
  docPromise: Promise<PDFDocumentProxy> | null;
  pageIndex: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    if (!docPromise) return;
    void (async () => {
      try {
        const doc = await docPromise;
        if (cancelled) return;
        const page = await doc.getPage(pageIndex + 1);
        try {
          if (cancelled) return;
          const canvas = canvasRef.current;
          if (!canvas) return;
          // ~96 CSS px wide, rendered at up to 2x for retina screens.
          const base = page.getViewport({ scale: 1 });
          const target = 96 * Math.min(window.devicePixelRatio || 1, 2);
          const viewport = page.getViewport({ scale: target / base.width });
          canvas.width = Math.max(1, Math.ceil(viewport.width));
          canvas.height = Math.max(1, Math.ceil(viewport.height));
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("no 2d context");
          await page.render({ canvas, canvasContext: ctx, viewport }).promise;
        } finally {
          page.cleanup();
        }
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [docPromise, pageIndex]);

  if (failed) {
    return (
      <span
        aria-hidden="true"
        style={{ display: "block", width: 96, textAlign: "center", fontSize: 36 }}
      >
        📄
      </span>
    );
  }
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      width={96}
      height={124}
      style={{
        width: 96,
        height: "auto",
        display: "block",
        background: "#fff",
        border: "1px solid #d4d4d8",
        borderRadius: 4,
      }}
    />
  );
}

function OrganizePanel({ s }: { s: Strings }) {
  const { pdf, error, setError, load } = useSinglePdf(s);
  const { toast } = useToast();
  const [order, setOrder] = useState<number[]>([]);
  const [meta, setMeta] = useState<PdfMetadata>(EMPTY_METADATA);
  const [docPromise, setDocPromise] = useState<Promise<PDFDocumentProxy> | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");

  // A newly loaded PDF resets the page order, seeds the metadata
  // form from the document's own info dictionary, and gets one
  // shared pdf.js document for all of its thumbnails.
  useEffect(() => {
    if (!pdf) {
      setOrder([]);
      setMeta(EMPTY_METADATA);
      setDocPromise(null);
      return;
    }
    let cancelled = false;
    setOrder(initialPageOrder(pdf.pageCount));
    setDone("");
    void (async () => {
      try {
        const { PDFDocument } = await import("pdf-lib");
        const doc = await PDFDocument.load(pdf.bytes.slice());
        if (cancelled) return;
        setMeta({
          title: doc.getTitle() ?? "",
          author: doc.getAuthor() ?? "",
          subject: doc.getSubject() ?? "",
          keywords: doc.getKeywords() ?? "",
          creator: doc.getCreator() ?? "",
        });
      } catch {
        /* Metadata stays empty; a broken file already errored on load. */
      }
    })();
    const promise = (async () => {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
      return pdfjs.getDocument({ data: pdf.bytes.slice() }).promise;
    })();
    setDocPromise(promise);
    return () => {
      cancelled = true;
      void promise.then((doc) => doc.destroy()).catch(() => undefined);
    };
  }, [pdf]);

  const run = async () => {
    if (!pdf) return;
    if (validatePageOrder(order, pdf.pageCount) !== null) {
      setError(s.genericError);
      return;
    }
    setBusy(true);
    setError("");
    setDone("");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const src = await PDFDocument.load(pdf.bytes.slice());
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, order);
      for (const page of copied) out.addPage(page);
      out.setTitle(meta.title);
      out.setAuthor(meta.author);
      out.setSubject(meta.subject);
      out.setKeywords(splitKeywords(meta.keywords));
      out.setCreator(meta.creator);
      out.setModificationDate(new Date());
      const bytes = await out.save();
      const name = `${stripExt(pdf.file.name)}-organized.pdf`;
      downloadBlob(new Blob([bytes as BlobPart], { type: "application/pdf" }), name);
      const message = s.organizeDone(order.length, name, formatBytes(bytes.length));
      setDone(message);
      toast({ variant: "success", title: message });
    } catch {
      setError(s.genericError);
      toast({ variant: "error", title: s.genericError });
    } finally {
      setBusy(false);
    }
  };

  const metaField = (
    id: string,
    label: string,
    key: keyof PdfMetadata,
    hint?: string,
  ) => (
    <>
      <label className="yt-label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className="yt-input"
        type="text"
        value={meta[key]}
        onChange={(e) => setMeta((m) => ({ ...m, [key]: e.target.value }))}
      />
      {hint && <p className="yt-muted">{hint}</p>}
    </>
  );

  return (
    <div aria-busy={busy}>
      <FileDropzone
        accept="application/pdf,.pdf"
        multiple={false}
        label={s.choosePdf}
        onFiles={(selected) => {
          if (selected[0]) void load(selected[0]);
        }}
        validate={(f) => (f.size > MAX_TOTAL_BYTES ? s.tooBig : null)}
        unsupportedMessage={s.unsupportedPdf}
      />
      {pdf && (
        <p className="yt-muted">
          {pdf.file.name} — {s.pages(pdf.pageCount)} — {formatBytes(pdf.file.size)}
        </p>
      )}
      <p className="yt-muted">{s.organizeNote}</p>

      {pdf && (
        <>
          <h3>{s.metadataHeading}</h3>
          {metaField("organize-title", s.metaTitle, "title")}
          {metaField("organize-author", s.metaAuthor, "author")}
          {metaField("organize-subject", s.metaSubject, "subject")}
          {metaField("organize-keywords", s.metaKeywords, "keywords", s.metaKeywordsHint)}
          {metaField("organize-creator", s.metaCreator, "creator")}

          <h3>
            {s.pagesHeading} ({order.length})
          </h3>
          {pdf.pageCount > THUMB_LIMIT && <p className="yt-muted">{s.thumbsCapped(THUMB_LIMIT)}</p>}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
            {order.map((pageIndex, position) => (
              <div
                key={pageIndex}
                className="yt-card"
                style={{ padding: "8px", width: "116px" }}
              >
                {pageIndex < THUMB_LIMIT ? (
                  <OrganizeThumb docPromise={docPromise} pageIndex={pageIndex} />
                ) : (
                  <span
                    aria-hidden="true"
                    style={{ display: "block", width: 96, textAlign: "center", fontSize: 36 }}
                  >
                    📄
                  </span>
                )}
                <div style={{ marginTop: "6px" }}>{s.pageLabel(pageIndex + 1)}</div>
                <div className="yt-toolbar" style={{ marginTop: "4px" }}>
                  <button
                    type="button"
                    className="yt-btn"
                    aria-label={s.moveEarlier}
                    title={s.moveEarlier}
                    disabled={position === 0}
                    onClick={() => setOrder((o) => movePage(o, position, -1))}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    className="yt-btn"
                    aria-label={s.moveLater}
                    title={s.moveLater}
                    disabled={position === order.length - 1}
                    onClick={() => setOrder((o) => movePage(o, position, 1))}
                  >
                    →
                  </button>
                  <button
                    type="button"
                    className="yt-btn"
                    aria-label={s.deletePage}
                    title={s.deletePage}
                    disabled={order.length <= 1}
                    onClick={() => setOrder((o) => deletePageAt(o, position))}
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="yt-toolbar">
            <button
              type="button"
              className="yt-btn"
              onClick={() => setOrder(initialPageOrder(pdf.pageCount))}
            >
              {s.resetPages}
            </button>
          </div>
        </>
      )}

      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}
      {done && <p>{done}</p>}
      <div className="yt-toolbar">
        {busy && <Spinner label={s.working} />}
        <button
          type="button"
          className="yt-btn yt-btn-primary"
          disabled={!pdf || order.length === 0 || busy}
          onClick={run}
        >
          {busy ? s.working : s.organizeDownload}
        </button>
      </div>
    </div>
  );
}

/* --------------------------------- Root ----------------------------------- */

type Tab =
  | "merge"
  | "split"
  | "rotate"
  | "extract"
  | "toImages"
  | "fromImages"
  | "finishing"
  | "organize";

export default function PdfTools({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const t = createTranslator(locale);
  const [tab, setTab] = useState<Tab>("merge");
  const tabs: { id: Tab; label: string }[] = [
    { id: "merge", label: s.tabMerge },
    { id: "split", label: s.tabSplit },
    { id: "rotate", label: s.tabRotate },
    { id: "extract", label: s.tabExtract },
    { id: "toImages", label: s.tabToImages },
    { id: "fromImages", label: s.tabFromImages },
    { id: "finishing", label: s.tabFinishing },
    { id: "organize", label: s.tabOrganize },
  ];
  return (
    <ToastProvider closeLabel={t("action.dismiss")}>
      <div>
        <Segmented
          aria-label="PDF operations"
          value={tab}
          onChange={(v) => setTab(v as Tab)}
          options={tabs.map((tb) => ({ value: tb.id, label: tb.label }))}
        />
        {tab === "merge" && (
          <MergePanel s={s} moveUpLabel={t("action.moveUp")} moveDownLabel={t("action.moveDown")} />
        )}
        {tab === "split" && <RangePanel s={s} mode="split" />}
        {tab === "rotate" && <RotatePanel s={s} />}
        {tab === "extract" && <RangePanel s={s} mode="extract" />}
        {tab === "toImages" && <ToImagesPanel s={s} />}
        {tab === "fromImages" && <FromImagesPanel s={s} />}
        {tab === "finishing" && <FinishingPanel s={s} />}
        {tab === "organize" && <OrganizePanel s={s} />}
      </div>
    </ToastProvider>
  );
}
