import { useState } from "react";
import { usePersistentState } from "@yunedia/state/react";
import {
  base64ToBytes,
  bytesToBase64,
  decodeBase64Text,
  encodeBase64Text,
} from "@yunedia/core-dev";
import type { Locale } from "@yunedia/i18n";
import { useToolTracker } from "@yunedia/ui/analytics/react";
import CopyButton from "./CopyButton";

const dict = {
  en: {
    text: "Text",
    encode: "Encode text",
    decode: "Decode to text",
    urlSafe: "URL-safe alphabet (- and _, no padding)",
    output: "Result",
    errorPrefix: "Failed:",
    file: "File to encode (max 10 MB)",
    fileTooBig: "The file is larger than 10 MB. This tool caps file encoding at 10 MB.",
    dataUrl: "Data URL",
    mime: "MIME type for download",
    downloadDecoded: "Download decoded bytes",
    decodedSize: "Decoded size",
    bytes: "bytes",
  },
  ja: {
    text: "テキスト",
    encode: "テキストをエンコード",
    decode: "テキストへデコード",
    urlSafe: "URLセーフな文字（- と _、パディングなし）",
    output: "結果",
    errorPrefix: "失敗しました:",
    file: "エンコードするファイル（最大10 MB）",
    fileTooBig: "ファイルが10 MBを超えています。このツールの上限は10 MBです。",
    dataUrl: "データURL",
    mime: "ダウンロード時のMIMEタイプ",
    downloadDecoded: "デコードしたバイト列をダウンロード",
    decodedSize: "デコード後のサイズ",
    bytes: "バイト",
  },
  es: {
    text: "Texto",
    encode: "Codificar texto",
    decode: "Decodificar a texto",
    urlSafe: "Alfabeto seguro para URL (- y _, sin relleno)",
    output: "Resultado",
    errorPrefix: "Error:",
    file: "Archivo para codificar (máx. 10 MB)",
    fileTooBig: "El archivo supera los 10 MB. Esta herramienta limita la codificación de archivos a 10 MB.",
    dataUrl: "URL de datos",
    mime: "Tipo MIME para la descarga",
    downloadDecoded: "Descargar los bytes decodificados",
    decodedSize: "Tamaño decodificado",
    bytes: "bytes",
  },
  fr: {
    text: "Texte",
    encode: "Encoder le texte",
    decode: "Décoder en texte",
    urlSafe: "Alphabet compatible URL (- et _, sans remplissage)",
    output: "Résultat",
    errorPrefix: "Échec :",
    file: "Fichier à encoder (max. 10 Mo)",
    fileTooBig: "Le fichier dépasse 10 Mo. Cet outil limite l'encodage de fichiers à 10 Mo.",
    dataUrl: "URL de données",
    mime: "Type MIME pour le téléchargement",
    downloadDecoded: "Télécharger les octets décodés",
    decodedSize: "Taille décodée",
    bytes: "octets",
  },
  de: {
    text: "Text",
    encode: "Text codieren",
    decode: "Zu Text decodieren",
    urlSafe: "URL-sicheres Alphabet (- und _, ohne Padding)",
    output: "Ergebnis",
    errorPrefix: "Fehlgeschlagen:",
    file: "Zu codierende Datei (max. 10 MB)",
    fileTooBig: "Die Datei ist größer als 10 MB. Dieses Tool begrenzt die Dateicodierung auf 10 MB.",
    dataUrl: "Data-URL",
    mime: "MIME-Typ für den Download",
    downloadDecoded: "Decodierte Bytes herunterladen",
    decodedSize: "Decodierte Größe",
    bytes: "Bytes",
  },
  "pt-BR": {
    text: "Texto",
    encode: "Codificar texto",
    decode: "Decodificar para texto",
    urlSafe: "Alfabeto seguro para URL (- e _, sem preenchimento)",
    output: "Resultado",
    errorPrefix: "Falha:",
    file: "Arquivo para codificar (máx. 10 MB)",
    fileTooBig: "O arquivo é maior que 10 MB. Esta ferramenta limita a codificação de arquivos a 10 MB.",
    dataUrl: "URL de dados",
    mime: "Tipo MIME para download",
    downloadDecoded: "Baixar bytes decodificados",
    decodedSize: "Tamanho decodificado",
    bytes: "bytes",
  },
  ko: {
    text: "텍스트",
    encode: "텍스트 인코딩",
    decode: "텍스트로 디코딩",
    urlSafe: "URL 안전 알파벳 (- 및 _, 패딩 없음)",
    output: "결과",
    errorPrefix: "실패:",
    file: "인코딩할 파일 (최대 10 MB)",
    fileTooBig: "파일이 10 MB를 초과합니다. 이 도구는 파일 인코딩을 10 MB로 제한합니다.",
    dataUrl: "데이터 URL",
    mime: "다운로드용 MIME 유형",
    downloadDecoded: "디코딩된 바이트 다운로드",
    decodedSize: "디코딩된 크기",
    bytes: "바이트",
  },
  "zh-Hans": {
    text: "文本",
    encode: "编码文本",
    decode: "解码为文本",
    urlSafe: "URL 安全字母表（- 和 _，无填充）",
    output: "结果",
    errorPrefix: "失败：",
    file: "要编码的文件（最大 10 MB）",
    fileTooBig: "文件大于 10 MB。此工具将文件编码上限设为 10 MB。",
    dataUrl: "数据 URL",
    mime: "下载的 MIME 类型",
    downloadDecoded: "下载解码后的字节",
    decodedSize: "解码后大小",
    bytes: "字节",
  },
  "zh-Hant": {
    text: "文字",
    encode: "編碼文字",
    decode: "解碼為文字",
    urlSafe: "URL 安全字母表（- 和 _，無填補）",
    output: "結果",
    errorPrefix: "失敗：",
    file: "要編碼的檔案（最大 10 MB）",
    fileTooBig: "檔案大於 10 MB。此工具將檔案編碼上限設為 10 MB。",
    dataUrl: "資料 URL",
    mime: "下載的 MIME 類型",
    downloadDecoded: "下載解碼後的位元組",
    decodedSize: "解碼後大小",
    bytes: "位元組",
  },
  hi: {
    text: "टेक्स्ट",
    encode: "टेक्स्ट एन्कोड करें",
    decode: "टेक्स्ट में डीकोड करें",
    urlSafe: "URL-सुरक्षित वर्णमाला (- और _, पैडिंग नहीं)",
    output: "परिणाम",
    errorPrefix: "विफल:",
    file: "एन्कोड करने के लिए फ़ाइल (अधिकतम 10 MB)",
    fileTooBig: "फ़ाइल 10 MB से बड़ी है। यह टूल फ़ाइल एन्कोडिंग को 10 MB तक सीमित करता है।",
    dataUrl: "डेटा URL",
    mime: "डाउनलोड के लिए MIME प्रकार",
    downloadDecoded: "डीकोड किए गए बाइट्स डाउनलोड करें",
    decodedSize: "डीकोड किया गया आकार",
    bytes: "बाइट्स",
  },
  ar: {
    text: "نص",
    encode: "ترميز النص",
    decode: "فك الترميز إلى نص",
    urlSafe: "أبجدية آمنة للروابط (- و _، بدون حشو)",
    output: "النتيجة",
    errorPrefix: "فشل:",
    file: "الملف المراد ترميزه (بحد أقصى 10 MB)",
    fileTooBig: "الملف أكبر من 10 MB. تحد هذه الأداة ترميز الملفات عند 10 MB.",
    dataUrl: "رابط البيانات",
    mime: "نوع MIME للتنزيل",
    downloadDecoded: "تنزيل البايتات التي تم فك ترميزها",
    decodedSize: "الحجم بعد فك الترميز",
    bytes: "بايت",
  },
  id: {
    text: "Teks",
    encode: "Enkode teks",
    decode: "Dekode ke teks",
    urlSafe: "Alfabet aman URL (- dan _, tanpa padding)",
    output: "Hasil",
    errorPrefix: "Gagal:",
    file: "Berkas untuk dienkode (maks. 10 MB)",
    fileTooBig: "Berkas lebih besar dari 10 MB. Alat ini membatasi enkode berkas hingga 10 MB.",
    dataUrl: "URL data",
    mime: "Jenis MIME untuk unduhan",
    downloadDecoded: "Unduh byte hasil dekode",
    decodedSize: "Ukuran hasil dekode",
    bytes: "byte",
  },
} as const;

const MAX_FILE_BYTES = 10 * 1024 * 1024;

/**
 * Localized versions of the English error messages thrown by the shared
 * @yunedia packages, matched by pattern; interpolated values from the
 * original message are preserved via {0}, {1}, ... placeholders.
 * Unknown messages are returned unchanged.
 */
const PKG_ERRORS: { pattern: RegExp; text: Record<Locale, string> }[] = [
  {
    pattern: /^Invalid Base64 input$/,
    text: {
      en: "Invalid Base64 input",
      ja: "無効なBase64入力です",
      es: "Entrada Base64 no válida",
      fr: "Entrée Base64 non valide",
      de: "Ungültige Base64-Eingabe",
      "pt-BR": "Entrada Base64 inválida",
      ko: "잘못된 Base64 입력입니다",
      "zh-Hans": "无效的 Base64 输入",
      "zh-Hant": "無效的 Base64 輸入",
      hi: "अमान्य Base64 इनपुट",
      ar: "إدخال Base64 غير صالح",
      id: "Masukan Base64 tidak valid",
    },
  },
];

function localizePkgError(message: string, locale: Locale): string {
  for (const entry of PKG_ERRORS) {
    const match = entry.pattern.exec(message);
    if (!match) continue;
    let out = entry.text[locale] ?? entry.text.en;
    for (let i = 1; i < match.length; i += 1) {
      out = out.split(`{${i - 1}}`).join(match[i] ?? "");
    }
    return out;
  }
  return message;
}

export default function Base64Tool({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [input, setInput] = usePersistentState("base64", "input", "", { backend: "session" });
  const [output, setOutput] = useState("");
  const [urlSafe, setUrlSafe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dataUrl, setDataUrl] = useState("");
  const [mime, setMime] = useState("application/octet-stream");
  const [decodedSize, setDecodedSize] = useState<number | null>(null);

  // G3 instrumentation (G1 pattern): an encode/decode/file/download
  // run on non-empty input is started; a produced output is
  // completed; a shown error is failed. The fail() helper is the
  // single error path, so failures are counted there.
  const tracker = useToolTracker("base64");
  const counted = () => input.trim() !== "";

  const fail = (e: unknown) => {
    setError(`${s.errorPrefix} ${e instanceof Error ? localizePkgError(e.message, locale) : String(e)}`);
    tracker.failed();
  };

  const onEncodeText = () => {
    if (counted()) tracker.started();
    try {
      setOutput(encodeBase64Text(input, urlSafe));
      setError(null);
      setDecodedSize(null);
      if (counted()) tracker.completed();
    } catch (e) {
      fail(e);
    }
  };

  const onDecodeText = () => {
    if (counted()) tracker.started();
    try {
      setOutput(decodeBase64Text(input));
      setError(null);
      setDecodedSize(null);
      if (counted()) tracker.completed();
    } catch (e) {
      fail(e);
    }
  };

  const onFile = async (file: File) => {
    setError(null);
    setDecodedSize(null);
    tracker.started();
    if (file.size > MAX_FILE_BYTES) {
      setError(s.fileTooBig);
      tracker.failed();
      return;
    }
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const b64 = bytesToBase64(bytes, urlSafe);
      const type = file.type || "application/octet-stream";
      setOutput(b64);
      setDataUrl(`data:${type};base64,${bytesToBase64(bytes)}`);
      setMime(type);
      tracker.completed();
    } catch (e) {
      fail(e);
    }
  };

  const onDownloadDecoded = () => {
    if (counted()) tracker.started();
    try {
      const bytes = base64ToBytes(input);
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "decoded.bin";
      a.click();
      URL.revokeObjectURL(url);
      setDecodedSize(bytes.length);
      setError(null);
      if (counted()) tracker.completed();
    } catch (e) {
      fail(e);
    }
  };

  return (
    <div className="yt-editor">
      <div className="yt-editor-toolbar">
        <label>
          <input
            type="checkbox"
            checked={urlSafe}
            onChange={(e) => setUrlSafe(e.target.checked)}
          />{" "}
          {s.urlSafe}
        </label>
        <button type="button" className="yt-btn yt-btn-primary" onClick={onEncodeText}>
          {s.encode}
        </button>
        <button type="button" className="yt-btn" onClick={onDecodeText}>
          {s.decode}
        </button>
      </div>
      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}
      <div className="yt-editor-panes">
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="b64-input">
            {s.text}
          </label>
          <textarea
            id="b64-input"
            className="yt-textarea yt-code"
            rows={6}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
          />
        </div>
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="b64-output">
            {s.output}
          </label>
          <textarea
            id="b64-output"
            className="yt-textarea yt-code"
            rows={6}
            value={output}
            readOnly
            spellCheck={false}
          />
          <div className="yt-toolbar">
            <CopyButton locale={locale} text={output} />
          </div>
        </div>
      </div>
      {dataUrl && (
        <div>
          <label className="yt-label" htmlFor="b64-dataurl">
            {s.dataUrl}
          </label>
          <textarea
            id="b64-dataurl"
            className="yt-textarea yt-code"
            rows={3}
            value={dataUrl}
            readOnly
            spellCheck={false}
          />
          <div className="yt-toolbar">
            <CopyButton locale={locale} text={dataUrl} />
          </div>
        </div>
      )}
      <label className="yt-label" htmlFor="b64-file">
        {s.file}
      </label>
      <input
        id="b64-file"
        className="yt-input"
        type="file"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void onFile(file);
        }}
      />
      <div className="yt-row" style={{ flexWrap: "wrap", alignItems: "end" }}>
        <div>
          <label className="yt-label" htmlFor="b64-mime">
            {s.mime}
          </label>
          <input
            id="b64-mime"
            className="yt-input"
            type="text"
            value={mime}
            onChange={(e) => setMime(e.target.value)}
          />
        </div>
        <button type="button" className="yt-btn" onClick={onDownloadDecoded}>
          {s.downloadDecoded}
        </button>
        {decodedSize !== null && (
          <span className="yt-muted">
            {s.decodedSize}: {decodedSize} {s.bytes}
          </span>
        )}
      </div>
    </div>
  );
}
