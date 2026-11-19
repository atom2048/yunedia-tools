import { useEffect, useMemo, useRef, useState } from "react";
import { usePersistentState } from "@yunedia/state/react";
import QRCode from "qrcode";
import { createTranslator, type Locale } from "@yunedia/i18n";
import { ShareLinkButton } from "@yunedia/ui/react";
import { useToolTracker } from "@yunedia/ui/analytics/react";
import CopyButton from "./CopyButton";

type QrType = "url" | "text" | "wifi" | "contact";
type EcLevel = "L" | "M" | "Q" | "H";
type WifiEncryption = "WPA" | "WEP" | "nopass";

const dict = {
  en: {
    type: "Content type",
    tabUrl: "URL",
    tabText: "Text",
    tabWifi: "Wi-Fi",
    tabContact: "Contact",
    url: "URL",
    urlPlaceholder: "https://example.com",
    text: "Text",
    textPlaceholder: "Enter any text",
    ssid: "Network name (SSID)",
    password: "Password",
    encryption: "Encryption",
    hidden: "Hidden network",
    contactName: "Name",
    contactPhone: "Phone",
    contactEmail: "Email",
    contactOrg: "Organization",
    size: "Image size",
    ecLevel: "Error correction",
    ecL: "L — up to 7% damage",
    ecM: "M — up to 15% damage",
    ecQ: "Q — up to 25% damage",
    ecH: "H — up to 30% damage",
    downloadPng: "Download PNG",
    downloadSvg: "Download SVG",
    payload: "QR code content (payload)",
    payloadHint: "This is exactly what a scanner will read. Check it before sharing.",
    copyPayload: "Copy payload",
    copyImage: "Copy image",
    imageCopied: "Image copied",
    copyImageFailed: "Copy failed — use Download PNG instead",
    empty: "Enter content to generate a QR code.",
    previewAlt: "QR code preview",
    generateError: "Could not generate a QR code",
  },
  ja: {
    type: "内容の種類",
    tabUrl: "URL",
    tabText: "テキスト",
    tabWifi: "Wi-Fi",
    tabContact: "連絡先",
    url: "URL",
    urlPlaceholder: "https://example.com",
    text: "テキスト",
    textPlaceholder: "任意のテキストを入力",
    ssid: "ネットワーク名（SSID）",
    password: "パスワード",
    encryption: "暗号化方式",
    hidden: "ステルス（非公開）ネットワーク",
    contactName: "名前",
    contactPhone: "電話番号",
    contactEmail: "メールアドレス",
    contactOrg: "組織・会社",
    size: "画像サイズ",
    ecLevel: "誤り訂正レベル",
    ecL: "L — 約7%の破損まで復元",
    ecM: "M — 約15%の破損まで復元",
    ecQ: "Q — 約25%の破損まで復元",
    ecH: "H — 約30%の破損まで復元",
    downloadPng: "PNGをダウンロード",
    downloadSvg: "SVGをダウンロード",
    payload: "QRコードの内容（ペイロード）",
    payloadHint: "読み取り時に取得される文字列そのものです。共有前に確認してください。",
    copyPayload: "内容をコピー",
    copyImage: "画像をコピー",
    imageCopied: "画像をコピーしました",
    copyImageFailed: "コピーに失敗しました。PNGダウンロードを使ってください",
    empty: "内容を入力するとQRコードが生成されます。",
    previewAlt: "QRコードのプレビュー",
    generateError: "QRコードを生成できませんでした",
  },
  es: {
    type: "Tipo de contenido",
    tabUrl: "URL",
    tabText: "Texto",
    tabWifi: "Wi-Fi",
    tabContact: "Contacto",
    url: "URL",
    urlPlaceholder: "https://example.com",
    text: "Texto",
    textPlaceholder: "Introduce cualquier texto",
    ssid: "Nombre de la red (SSID)",
    password: "Contraseña",
    encryption: "Cifrado",
    hidden: "Red oculta",
    contactName: "Nombre",
    contactPhone: "Teléfono",
    contactEmail: "Correo electrónico",
    contactOrg: "Organización",
    size: "Tamaño de la imagen",
    ecLevel: "Corrección de errores",
    ecL: "L — hasta 7% de daño",
    ecM: "M — hasta 15% de daño",
    ecQ: "Q — hasta 25% de daño",
    ecH: "H — hasta 30% de daño",
    downloadPng: "Descargar PNG",
    downloadSvg: "Descargar SVG",
    payload: "Contenido del código QR (carga útil)",
    payloadHint: "Esto es exactamente lo que leerá un escáner. Revísalo antes de compartirlo.",
    copyPayload: "Copiar contenido",
    copyImage: "Copiar imagen",
    imageCopied: "Imagen copiada",
    copyImageFailed: "La copia falló: usa Descargar PNG",
    empty: "Introduce contenido para generar un código QR.",
    previewAlt: "Vista previa del código QR",
    generateError: "No se pudo generar un código QR",
  },
  fr: {
    type: "Type de contenu",
    tabUrl: "URL",
    tabText: "Texte",
    tabWifi: "Wi-Fi",
    tabContact: "Contact",
    url: "URL",
    urlPlaceholder: "https://example.com",
    text: "Texte",
    textPlaceholder: "Saisissez n'importe quel texte",
    ssid: "Nom du réseau (SSID)",
    password: "Mot de passe",
    encryption: "Chiffrement",
    hidden: "Réseau masqué",
    contactName: "Nom",
    contactPhone: "Téléphone",
    contactEmail: "E-mail",
    contactOrg: "Organisation",
    size: "Taille de l'image",
    ecLevel: "Correction d'erreurs",
    ecL: "L — jusqu'à 7 % de dommages",
    ecM: "M — jusqu'à 15 % de dommages",
    ecQ: "Q — jusqu'à 25 % de dommages",
    ecH: "H — jusqu'à 30 % de dommages",
    downloadPng: "Télécharger PNG",
    downloadSvg: "Télécharger SVG",
    payload: "Contenu du code QR (charge utile)",
    payloadHint: "C'est exactement ce qu'un scanner lira. Vérifiez-le avant de le partager.",
    copyPayload: "Copier le contenu",
    copyImage: "Copier l'image",
    imageCopied: "Image copiée",
    copyImageFailed: "Échec de la copie — utilisez Télécharger PNG",
    empty: "Saisissez du contenu pour générer un code QR.",
    previewAlt: "Aperçu du code QR",
    generateError: "Impossible de générer un code QR",
  },
  de: {
    type: "Inhaltstyp",
    tabUrl: "URL",
    tabText: "Text",
    tabWifi: "Wi-Fi",
    tabContact: "Kontakt",
    url: "URL",
    urlPlaceholder: "https://example.com",
    text: "Text",
    textPlaceholder: "Beliebigen Text eingeben",
    ssid: "Netzwerkname (SSID)",
    password: "Passwort",
    encryption: "Verschlüsselung",
    hidden: "Verstecktes Netzwerk",
    contactName: "Name",
    contactPhone: "Telefon",
    contactEmail: "E-Mail",
    contactOrg: "Organisation",
    size: "Bildgröße",
    ecLevel: "Fehlerkorrektur",
    ecL: "L — bis zu 7% Schaden",
    ecM: "M — bis zu 15% Schaden",
    ecQ: "Q — bis zu 25% Schaden",
    ecH: "H — bis zu 30% Schaden",
    downloadPng: "PNG herunterladen",
    downloadSvg: "SVG herunterladen",
    payload: "Inhalt des QR-Codes (Payload)",
    payloadHint: "Das ist genau das, was ein Scanner liest. Prüfe es vor dem Teilen.",
    copyPayload: "Inhalt kopieren",
    copyImage: "Bild kopieren",
    imageCopied: "Bild kopiert",
    copyImageFailed: "Kopieren fehlgeschlagen — bitte PNG herunterladen",
    empty: "Gib Inhalt ein, um einen QR-Code zu generieren.",
    previewAlt: "Vorschau des QR-Codes",
    generateError: "QR-Code konnte nicht generiert werden",
  },
  "pt-BR": {
    type: "Tipo de conteúdo",
    tabUrl: "URL",
    tabText: "Texto",
    tabWifi: "Wi-Fi",
    tabContact: "Contato",
    url: "URL",
    urlPlaceholder: "https://example.com",
    text: "Texto",
    textPlaceholder: "Digite qualquer texto",
    ssid: "Nome da rede (SSID)",
    password: "Senha",
    encryption: "Criptografia",
    hidden: "Rede oculta",
    contactName: "Nome",
    contactPhone: "Telefone",
    contactEmail: "E-mail",
    contactOrg: "Organização",
    size: "Tamanho da imagem",
    ecLevel: "Correção de erros",
    ecL: "L — até 7% de dano",
    ecM: "M — até 15% de dano",
    ecQ: "Q — até 25% de dano",
    ecH: "H — até 30% de dano",
    downloadPng: "Baixar PNG",
    downloadSvg: "Baixar SVG",
    payload: "Conteúdo do código QR (payload)",
    payloadHint: "Isso é exatamente o que um scanner lerá. Verifique antes de compartilhar.",
    copyPayload: "Copiar conteúdo",
    copyImage: "Copiar imagem",
    imageCopied: "Imagem copiada",
    copyImageFailed: "A cópia falhou — use Baixar PNG",
    empty: "Digite conteúdo para gerar um código QR.",
    previewAlt: "Pré-visualização do código QR",
    generateError: "Não foi possível gerar um código QR",
  },
  ko: {
    type: "콘텐츠 유형",
    tabUrl: "URL",
    tabText: "텍스트",
    tabWifi: "Wi-Fi",
    tabContact: "연락처",
    url: "URL",
    urlPlaceholder: "https://example.com",
    text: "텍스트",
    textPlaceholder: "아무 텍스트나 입력하세요",
    ssid: "네트워크 이름 (SSID)",
    password: "비밀번호",
    encryption: "암호화",
    hidden: "숨김 네트워크",
    contactName: "이름",
    contactPhone: "전화번호",
    contactEmail: "이메일",
    contactOrg: "조직",
    size: "이미지 크기",
    ecLevel: "오류 정정",
    ecL: "L — 최대 7% 손상",
    ecM: "M — 최대 15% 손상",
    ecQ: "Q — 최대 25% 손상",
    ecH: "H — 최대 30% 손상",
    downloadPng: "PNG 다운로드",
    downloadSvg: "SVG 다운로드",
    payload: "QR 코드 내용 (페이로드)",
    payloadHint: "스캐너가 읽는 내용이 정확히 이것입니다. 공유하기 전에 확인하세요.",
    copyPayload: "내용 복사",
    copyImage: "이미지 복사",
    imageCopied: "이미지가 복사됨",
    copyImageFailed: "복사에 실패했습니다. PNG 다운로드를 사용하세요",
    empty: "콘텐츠를 입력하면 QR 코드가 생성됩니다.",
    previewAlt: "QR 코드 미리보기",
    generateError: "QR 코드를 생성할 수 없습니다",
  },
  "zh-Hans": {
    type: "内容类型",
    tabUrl: "URL",
    tabText: "文本",
    tabWifi: "Wi-Fi",
    tabContact: "联系人",
    url: "URL",
    urlPlaceholder: "https://example.com",
    text: "文本",
    textPlaceholder: "输入任意文本",
    ssid: "网络名称 (SSID)",
    password: "密码",
    encryption: "加密",
    hidden: "隐藏网络",
    contactName: "姓名",
    contactPhone: "电话",
    contactEmail: "电子邮箱",
    contactOrg: "组织",
    size: "图像大小",
    ecLevel: "纠错等级",
    ecL: "L — 最多 7% 损坏",
    ecM: "M — 最多 15% 损坏",
    ecQ: "Q — 最多 25% 损坏",
    ecH: "H — 最多 30% 损坏",
    downloadPng: "下载 PNG",
    downloadSvg: "下载 SVG",
    payload: "QR 码内容（载荷）",
    payloadHint: "这正是扫描器将读取的内容。分享前请检查。",
    copyPayload: "复制内容",
    copyImage: "复制图片",
    imageCopied: "图片已复制",
    copyImageFailed: "复制失败——请使用下载 PNG",
    empty: "输入内容以生成 QR 码。",
    previewAlt: "QR 码预览",
    generateError: "无法生成 QR 码",
  },
  "zh-Hant": {
    type: "內容類型",
    tabUrl: "URL",
    tabText: "文字",
    tabWifi: "Wi-Fi",
    tabContact: "聯絡人",
    url: "URL",
    urlPlaceholder: "https://example.com",
    text: "文字",
    textPlaceholder: "輸入任意文字",
    ssid: "網路名稱 (SSID)",
    password: "密碼",
    encryption: "加密",
    hidden: "隱藏網路",
    contactName: "姓名",
    contactPhone: "電話",
    contactEmail: "電子郵件",
    contactOrg: "組織",
    size: "影像大小",
    ecLevel: "錯誤更正",
    ecL: "L — 最多 7% 損壞",
    ecM: "M — 最多 15% 損壞",
    ecQ: "Q — 最多 25% 損壞",
    ecH: "H — 最多 30% 損壞",
    downloadPng: "下載 PNG",
    downloadSvg: "下載 SVG",
    payload: "QR 碼內容（承載資料）",
    payloadHint: "這正是掃描器將讀取的內容。分享前請檢查。",
    copyPayload: "複製內容",
    copyImage: "複製圖片",
    imageCopied: "圖片已複製",
    copyImageFailed: "複製失敗——請使用下載 PNG",
    empty: "輸入內容以產生 QR 碼。",
    previewAlt: "QR 碼預覽",
    generateError: "無法產生 QR 碼",
  },
  hi: {
    type: "सामग्री का प्रकार",
    tabUrl: "URL",
    tabText: "टेक्स्ट",
    tabWifi: "Wi-Fi",
    tabContact: "संपर्क",
    url: "URL",
    urlPlaceholder: "https://example.com",
    text: "टेक्स्ट",
    textPlaceholder: "कोई भी टेक्स्ट दर्ज करें",
    ssid: "नेटवर्क का नाम (SSID)",
    password: "पासवर्ड",
    encryption: "एन्क्रिप्शन",
    hidden: "छिपा हुआ नेटवर्क",
    contactName: "नाम",
    contactPhone: "फ़ोन",
    contactEmail: "ईमेल",
    contactOrg: "संगठन",
    size: "छवि का आकार",
    ecLevel: "त्रुटि सुधार",
    ecL: "L — 7% तक क्षति",
    ecM: "M — 15% तक क्षति",
    ecQ: "Q — 25% तक क्षति",
    ecH: "H — 30% तक क्षति",
    downloadPng: "PNG डाउनलोड करें",
    downloadSvg: "SVG डाउनलोड करें",
    payload: "QR कोड सामग्री (पेलोड)",
    payloadHint: "स्कैनर ठीक यही पढ़ेगा। साझा करने से पहले इसे जांचें।",
    copyPayload: "सामग्री कॉपी करें",
    copyImage: "छवि कॉपी करें",
    imageCopied: "छवि कॉपी हो गई",
    copyImageFailed: "कॉपी विफल — PNG डाउनलोड करें",
    empty: "QR कोड बनाने के लिए सामग्री दर्ज करें।",
    previewAlt: "QR कोड पूर्वावलोकन",
    generateError: "QR कोड नहीं बनाया जा सका",
  },
  ar: {
    type: "نوع المحتوى",
    tabUrl: "URL",
    tabText: "نص",
    tabWifi: "Wi-Fi",
    tabContact: "جهة اتصال",
    url: "URL",
    urlPlaceholder: "https://example.com",
    text: "نص",
    textPlaceholder: "أدخل أي نص",
    ssid: "اسم الشبكة (SSID)",
    password: "كلمة المرور",
    encryption: "التشفير",
    hidden: "شبكة مخفية",
    contactName: "الاسم",
    contactPhone: "الهاتف",
    contactEmail: "البريد الإلكتروني",
    contactOrg: "المؤسسة",
    size: "حجم الصورة",
    ecLevel: "تصحيح الأخطاء",
    ecL: "L — حتى 7% من التلف",
    ecM: "M — حتى 15% من التلف",
    ecQ: "Q — حتى 25% من التلف",
    ecH: "H — حتى 30% من التلف",
    downloadPng: "تنزيل PNG",
    downloadSvg: "تنزيل SVG",
    payload: "محتوى رمز QR (الحمولة)",
    payloadHint: "هذا بالضبط ما سيقرأه الماسح. تحقق منه قبل المشاركة.",
    copyPayload: "نسخ المحتوى",
    copyImage: "نسخ الصورة",
    imageCopied: "تم نسخ الصورة",
    copyImageFailed: "فشل النسخ — استخدم تنزيل PNG بدلًا من ذلك",
    empty: "أدخل محتوى لإنشاء رمز QR.",
    previewAlt: "معاينة رمز QR",
    generateError: "تعذر إنشاء رمز QR",
  },
  id: {
    type: "Jenis konten",
    tabUrl: "URL",
    tabText: "Teks",
    tabWifi: "Wi-Fi",
    tabContact: "Kontak",
    url: "URL",
    urlPlaceholder: "https://example.com",
    text: "Teks",
    textPlaceholder: "Masukkan teks apa pun",
    ssid: "Nama jaringan (SSID)",
    password: "Kata sandi",
    encryption: "Enkripsi",
    hidden: "Jaringan tersembunyi",
    contactName: "Nama",
    contactPhone: "Telepon",
    contactEmail: "Email",
    contactOrg: "Organisasi",
    size: "Ukuran gambar",
    ecLevel: "Koreksi kesalahan",
    ecL: "L — kerusakan hingga 7%",
    ecM: "M — kerusakan hingga 15%",
    ecQ: "Q — kerusakan hingga 25%",
    ecH: "H — kerusakan hingga 30%",
    downloadPng: "Unduh PNG",
    downloadSvg: "Unduh SVG",
    payload: "Konten kode QR (payload)",
    payloadHint: "Inilah tepatnya yang akan dibaca pemindai. Periksa sebelum membagikan.",
    copyPayload: "Salin konten",
    copyImage: "Salin gambar",
    imageCopied: "Gambar disalin",
    copyImageFailed: "Penyalinan gagal — gunakan Unduh PNG",
    empty: "Masukkan konten untuk membuat kode QR.",
    previewAlt: "Pratinjau kode QR",
    generateError: "Tidak dapat membuat kode QR",
  },
} as const;

/** Escape a value for the WIFI: payload format (\ ; , : " must be escaped). */
function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"'])/g, "\\$1");
}

/** Escape a value for a vCard 3.0 field. */
function escapeVCard(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");
}

function toDataURL(text: string, width: number, level: EcLevel): Promise<string> {
  return new Promise((resolve, reject) => {
    QRCode.toDataURL(text, { width, margin: 2, errorCorrectionLevel: level }, (err, url) =>
      err ? reject(err) : resolve(url),
    );
  });
}

function toSvgString(text: string, level: EcLevel): Promise<string> {
  return new Promise((resolve, reject) => {
    QRCode.toString(text, { type: "svg", margin: 2, errorCorrectionLevel: level }, (err, svg) =>
      err ? reject(err) : resolve(svg),
    );
  });
}

export default function QrGenerator({
  locale,
  initialTab,
}: {
  locale: Locale;
  /** Intent pages (e.g. the Wi-Fi QR page) preselect a content type on mount. */
  initialTab?: QrType;
}) {
  const s = dict[locale] ?? dict.en;
  const t = createTranslator(locale);
  // G1 analytics (docs/growth/ANALYTICS_PRIVACY.md): the episode
  // belongs to the page's tool (the Wi-Fi intent page is its own
  // tool); completion = a QR image generated and displayed.
  // Generation is reactive, so events fire only after a real
  // user interaction — the mount generation from session-restored
  // inputs is passive and must not count (METRICS_DEFINITIONS
  // §3.4).
  const tracker = useToolTracker(initialTab === "wifi" ? "qr-wifi" : "qr-generator");
  const interactedRef = useRef(false);
  const [tab, setTab] = usePersistentState<QrType>("qr-generator", "tab", "url", { backend: "session" });
  // Preselect the intent tab once on mount. The shared session state keeps
  // its normal meaning afterwards (the main generator page still restores
  // the last-used tab); only the first paint of an intent page differs.
  const tabPreselected = useRef(false);
  useEffect(() => {
    if (initialTab && !tabPreselected.current) {
      tabPreselected.current = true;
      setTab(initialTab);
    }
  }, [initialTab, setTab]);
  const [url, setUrl] = usePersistentState("qr-generator", "url", "", { backend: "session" });
  const [text, setText] = usePersistentState("qr-generator", "text", "", { backend: "session" });
  const [ssid, setSsid] = usePersistentState("qr-generator", "ssid", "", { backend: "session" });
  const [wifiPassword, setWifiPassword] = useState("");
  const [encryption, setEncryption] = usePersistentState<WifiEncryption>("qr-generator", "encryption", "WPA", { backend: "session" });
  const [hidden, setHidden] = usePersistentState("qr-generator", "hidden", false, { backend: "session" });
  const [contactName, setContactName] = usePersistentState("qr-generator", "contactName", "", { backend: "session" });
  const [contactPhone, setContactPhone] = usePersistentState("qr-generator", "contactPhone", "", { backend: "session" });
  const [contactEmail, setContactEmail] = usePersistentState("qr-generator", "contactEmail", "", { backend: "session" });
  const [contactOrg, setContactOrg] = usePersistentState("qr-generator", "contactOrg", "", { backend: "session" });
  const [size, setSize] = usePersistentState("qr-generator", "size", 512, { backend: "session" });
  const [ecLevel, setEcLevel] = usePersistentState<EcLevel>("qr-generator", "ecLevel", "M", { backend: "session" });
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef(0);

  const payload = useMemo(() => {
    switch (tab) {
      case "url":
        return url;
      case "text":
        return text;
      case "wifi": {
        if (ssid === "") return "";
        const parts = [`WIFI:T:${encryption};S:${escapeWifi(ssid)};`];
        if (encryption !== "nopass") parts.push(`P:${escapeWifi(wifiPassword)};`);
        if (hidden) parts.push("H:true;");
        parts.push(";");
        return parts.join("");
      }
      case "contact": {
        if (!contactName && !contactPhone && !contactEmail && !contactOrg) return "";
        const lines = ["BEGIN:VCARD", "VERSION:3.0"];
        if (contactName) lines.push(`FN:${escapeVCard(contactName)}`);
        if (contactOrg) lines.push(`ORG:${escapeVCard(contactOrg)}`);
        if (contactPhone) lines.push(`TEL;TYPE=CELL:${escapeVCard(contactPhone)}`);
        if (contactEmail) lines.push(`EMAIL:${escapeVCard(contactEmail)}`);
        lines.push("END:VCARD");
        return lines.join("\n");
      }
    }
  }, [tab, url, text, ssid, wifiPassword, encryption, hidden, contactName, contactPhone, contactEmail, contactOrg]);

  useEffect(() => {
    if (payload === "") {
      setDataUrl(null);
      setSvg(null);
      setError(null);
      return;
    }
    const id = ++requestRef.current;
    if (interactedRef.current) tracker.started();
    const timer = setTimeout(() => {
      Promise.all([toDataURL(payload, size, ecLevel), toSvgString(payload, ecLevel)])
        .then(([png, svgStr]) => {
          if (requestRef.current !== id) return;
          setDataUrl(png);
          setSvg(svgStr);
          setError(null);
          if (interactedRef.current) tracker.completed();
        })
        .catch((err: unknown) => {
          if (requestRef.current !== id) return;
          setDataUrl(null);
          setSvg(null);
          setError(err instanceof Error ? err.message : String(err));
          if (interactedRef.current) tracker.failed();
        });
    }, 200);
    return () => clearTimeout(timer);
  }, [payload, size, ecLevel]);

  const downloadSvg = () => {
    if (!svg) return;
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const objUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = objUrl;
    a.download = "qr-code.svg";
    a.click();
    URL.revokeObjectURL(objUrl);
  };

  // Copy-image is a progressive enhancement: the button only renders when
  // the browser exposes the async clipboard image API, so it can never be
  // a dead button. Download PNG remains the universal fallback.
  const canCopyImage =
    typeof navigator !== "undefined" &&
    typeof navigator.clipboard?.write === "function" &&
    typeof ClipboardItem !== "undefined";
  const [imageCopyState, setImageCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const imageCopyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    return () => {
      if (imageCopyTimer.current) clearTimeout(imageCopyTimer.current);
    };
  }, []);
  const copyImage = async () => {
    if (!dataUrl) return;
    try {
      const blob = await (await fetch(dataUrl)).blob();
      await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
      setImageCopyState("copied");
    } catch {
      setImageCopyState("failed");
    }
    if (imageCopyTimer.current) clearTimeout(imageCopyTimer.current);
    imageCopyTimer.current = setTimeout(() => setImageCopyState("idle"), 2400);
  };

  const tabs: { id: QrType; label: string }[] = [
    { id: "url", label: s.tabUrl },
    { id: "text", label: s.tabText },
    { id: "wifi", label: s.tabWifi },
    { id: "contact", label: s.tabContact },
  ];

  return (
    <div
      onChangeCapture={() => {
        interactedRef.current = true;
      }}
      onClickCapture={() => {
        interactedRef.current = true;
      }}
    >
      <div className="yt-row" role="tablist" aria-label={s.type}>
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={tab === t.id ? "yt-btn yt-btn-primary" : "yt-btn"}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {tab === "url" && (
          <div>
            <label className="yt-label" htmlFor="qr-url">{s.url}</label>
            <input
              id="qr-url"
              className="yt-input"
              type="url"
              value={url}
              placeholder={s.urlPlaceholder}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>
        )}
        {tab === "text" && (
          <div>
            <label className="yt-label" htmlFor="qr-text">{s.text}</label>
            <textarea
              id="qr-text"
              className="yt-textarea"
              rows={4}
              value={text}
              placeholder={s.textPlaceholder}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
        )}
        {tab === "wifi" && (
          <div className="yt-grid">
            <div>
              <label className="yt-label" htmlFor="qr-ssid">{s.ssid}</label>
              <input id="qr-ssid" className="yt-input" type="text" value={ssid} onChange={(e) => setSsid(e.target.value)} />
            </div>
            <div>
              <label className="yt-label" htmlFor="qr-wifi-pass">{s.password}</label>
              <input
                id="qr-wifi-pass"
                className="yt-input"
                type="text"
                value={wifiPassword}
                disabled={encryption === "nopass"}
                onChange={(e) => setWifiPassword(e.target.value)}
              />
            </div>
            <div>
              <label className="yt-label" htmlFor="qr-enc">{s.encryption}</label>
              <select id="qr-enc" className="yt-select" value={encryption} onChange={(e) => setEncryption(e.target.value as WifiEncryption)}>
                <option value="WPA">WPA/WPA2</option>
                <option value="WEP">WEP</option>
                <option value="nopass">None</option>
              </select>
            </div>
            <label className="yt-row items-center gap-2">
              <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} />
              {s.hidden}
            </label>
          </div>
        )}
        {tab === "contact" && (
          <div className="yt-grid">
            <div>
              <label className="yt-label" htmlFor="qr-c-name">{s.contactName}</label>
              <input id="qr-c-name" className="yt-input" type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} />
            </div>
            <div>
              <label className="yt-label" htmlFor="qr-c-phone">{s.contactPhone}</label>
              <input id="qr-c-phone" className="yt-input" type="tel" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
            </div>
            <div>
              <label className="yt-label" htmlFor="qr-c-email">{s.contactEmail}</label>
              <input id="qr-c-email" className="yt-input" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
            </div>
            <div>
              <label className="yt-label" htmlFor="qr-c-org">{s.contactOrg}</label>
              <input id="qr-c-org" className="yt-input" type="text" value={contactOrg} onChange={(e) => setContactOrg(e.target.value)} />
            </div>
          </div>
        )}
      </div>

      <div className="yt-row mt-4">
        <div>
          <label className="yt-label" htmlFor="qr-size">{s.size}</label>
          <select id="qr-size" className="yt-select" value={size} onChange={(e) => setSize(Number(e.target.value))}>
            <option value={256}>256 px</option>
            <option value={512}>512 px</option>
            <option value={1024}>1024 px</option>
          </select>
        </div>
        <div>
          <label className="yt-label" htmlFor="qr-ec">{s.ecLevel}</label>
          <select id="qr-ec" className="yt-select" value={ecLevel} onChange={(e) => setEcLevel(e.target.value as EcLevel)}>
            <option value="L">{s.ecL}</option>
            <option value="M">{s.ecM}</option>
            <option value="Q">{s.ecQ}</option>
            <option value="H">{s.ecH}</option>
          </select>
        </div>
      </div>

      <div className="mt-6">
        {error && (
          <p className="yt-error" role="alert">
            {s.generateError}: {error}
          </p>
        )}
        {!error && dataUrl && (
          <img src={dataUrl} alt={s.previewAlt} width={size} height={size} className="h-auto w-full max-w-64 border" />
        )}
        {!error && !dataUrl && <p className="yt-muted">{s.empty}</p>}
      </div>

      {dataUrl && (
        <div className="yt-row mt-4">
          <a className="yt-btn yt-btn-primary" href={dataUrl} download="qr-code.png">
            {s.downloadPng}
          </a>
          <button type="button" className="yt-btn" onClick={downloadSvg}>
            {s.downloadSvg}
          </button>
          {canCopyImage && (
            <button type="button" className="yt-btn" onClick={copyImage}>
              {imageCopyState === "copied"
                ? s.imageCopied
                : imageCopyState === "failed"
                  ? s.copyImageFailed
                  : s.copyImage}
            </button>
          )}
          {/* G5 (docs/growth/SHARING_DESIGN.md): a plain link to this
              tool — the link carries no QR content. Deliberately not
              rendered on the Wi-Fi page or while the Wi-Fi tab is
              active, so nothing next to a password field ever looks
              like it shares the Wi-Fi configuration. */}
          {initialTab !== "wifi" && tab !== "wifi" && (
            <ShareLinkButton label={t("share.toolLink")} copiedLabel={t("share.copied")} />
          )}
        </div>
      )}

      {payload !== "" && (
        <div className="mt-6">
          <label className="yt-label" htmlFor="qr-payload">{s.payload}</label>
          <textarea id="qr-payload" className="yt-textarea" rows={3} readOnly value={payload} />
          <div className="yt-row mt-4">
            <CopyButton locale={locale} text={payload} label={s.copyPayload} />
          </div>
          <p className="yt-muted">{s.payloadHint}</p>
        </div>
      )}
    </div>
  );
}
