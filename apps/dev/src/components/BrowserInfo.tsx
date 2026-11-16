import { useEffect, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";

const dict = {
  en: {
    collecting: "Collecting information from your browser…",
    property: "Property",
    value: "Value",
    copyAll: "Copy all",
    notAvailable: "Not available",
    yes: "Yes",
    no: "No",
    userAgent: "User agent",
    platform: "Platform",
    language: "Language",
    languages: "Languages",
    cookies: "Cookies enabled",
    online: "Online",
    cores: "Hardware concurrency (logical cores)",
    memory: "Device memory (approx., GB)",
    touch: "Touch support",
    maxTouchPoints: "Max touch points",
    screen: "Screen size",
    colorDepth: "Color depth (bits)",
    viewport: "Viewport size",
    pixelRatio: "Device pixel ratio",
    timezone: "Time zone",
  },
  ja: {
    collecting: "ブラウザから情報を取得しています…",
    property: "項目",
    value: "値",
    copyAll: "すべてコピー",
    notAvailable: "取得不可",
    yes: "はい",
    no: "いいえ",
    userAgent: "ユーザーエージェント",
    platform: "プラットフォーム",
    language: "言語",
    languages: "言語一覧",
    cookies: "クッキー有効",
    online: "オンライン",
    cores: "論理コア数（hardwareConcurrency）",
    memory: "デバイスメモリ（概算、GB）",
    touch: "タッチ対応",
    maxTouchPoints: "最大タッチポイント数",
    screen: "画面サイズ",
    colorDepth: "色深度（ビット）",
    viewport: "ビューポートサイズ",
    pixelRatio: "デバイスピクセル比",
    timezone: "タイムゾーン",
  },
  es: {
    collecting: "Recopilando información de tu navegador…",
    property: "Propiedad",
    value: "Valor",
    copyAll: "Copiar todo",
    notAvailable: "No disponible",
    yes: "Sí",
    no: "No",
    userAgent: "Agente de usuario",
    platform: "Plataforma",
    language: "Idioma",
    languages: "Idiomas",
    cookies: "Cookies activadas",
    online: "En línea",
    cores: "Concurrencia de hardware (núcleos lógicos)",
    memory: "Memoria del dispositivo (aprox., GB)",
    touch: "Compatibilidad táctil",
    maxTouchPoints: "Puntos táctiles máximos",
    screen: "Tamaño de pantalla",
    colorDepth: "Profundidad de color (bits)",
    viewport: "Tamaño de la ventana gráfica",
    pixelRatio: "Relación de píxeles del dispositivo",
    timezone: "Zona horaria",
  },
  fr: {
    collecting: "Collecte des informations de votre navigateur…",
    property: "Propriété",
    value: "Valeur",
    copyAll: "Tout copier",
    notAvailable: "Non disponible",
    yes: "Oui",
    no: "Non",
    userAgent: "Agent utilisateur",
    platform: "Plateforme",
    language: "Langue",
    languages: "Langues",
    cookies: "Cookies activés",
    online: "En ligne",
    cores: "Concurrence matérielle (cœurs logiques)",
    memory: "Mémoire de l'appareil (approx., Go)",
    touch: "Prise en charge tactile",
    maxTouchPoints: "Points de contact max.",
    screen: "Taille de l'écran",
    colorDepth: "Profondeur de couleur (bits)",
    viewport: "Taille de la zone d'affichage",
    pixelRatio: "Ratio de pixels de l'appareil",
    timezone: "Fuseau horaire",
  },
  de: {
    collecting: "Informationen aus Ihrem Browser werden gesammelt…",
    property: "Eigenschaft",
    value: "Wert",
    copyAll: "Alles kopieren",
    notAvailable: "Nicht verfügbar",
    yes: "Ja",
    no: "Nein",
    userAgent: "User-Agent",
    platform: "Plattform",
    language: "Sprache",
    languages: "Sprachen",
    cookies: "Cookies aktiviert",
    online: "Online",
    cores: "Hardware-Concurrency (logische Kerne)",
    memory: "Gerätespeicher (ca., GB)",
    touch: "Touch-Unterstützung",
    maxTouchPoints: "Max. Touch-Punkte",
    screen: "Bildschirmgröße",
    colorDepth: "Farbtiefe (Bit)",
    viewport: "Viewport-Größe",
    pixelRatio: "Geräte-Pixelverhältnis",
    timezone: "Zeitzone",
  },
  "pt-BR": {
    collecting: "Coletando informações do seu navegador…",
    property: "Propriedade",
    value: "Valor",
    copyAll: "Copiar tudo",
    notAvailable: "Não disponível",
    yes: "Sim",
    no: "Não",
    userAgent: "User agent",
    platform: "Plataforma",
    language: "Idioma",
    languages: "Idiomas",
    cookies: "Cookies ativados",
    online: "Online",
    cores: "Concorrência de hardware (núcleos lógicos)",
    memory: "Memória do dispositivo (aprox., GB)",
    touch: "Suporte a toque",
    maxTouchPoints: "Máx. de pontos de toque",
    screen: "Tamanho da tela",
    colorDepth: "Profundidade de cor (bits)",
    viewport: "Tamanho da viewport",
    pixelRatio: "Proporção de pixels do dispositivo",
    timezone: "Fuso horário",
  },
  ko: {
    collecting: "브라우저에서 정보를 수집하고 있습니다…",
    property: "항목",
    value: "값",
    copyAll: "모두 복사",
    notAvailable: "사용할 수 없음",
    yes: "예",
    no: "아니요",
    userAgent: "사용자 에이전트",
    platform: "플랫폼",
    language: "언어",
    languages: "언어 목록",
    cookies: "쿠키 활성화됨",
    online: "온라인",
    cores: "하드웨어 동시성(논리 코어 수)",
    memory: "기기 메모리(약, GB)",
    touch: "터치 지원",
    maxTouchPoints: "최대 터치 포인트 수",
    screen: "화면 크기",
    colorDepth: "색상 깊이(비트)",
    viewport: "뷰포트 크기",
    pixelRatio: "기기 픽셀 비율",
    timezone: "시간대",
  },
  "zh-Hans": {
    collecting: "正在从您的浏览器收集信息…",
    property: "属性",
    value: "值",
    copyAll: "全部复制",
    notAvailable: "不可用",
    yes: "是",
    no: "否",
    userAgent: "用户代理",
    platform: "平台",
    language: "语言",
    languages: "语言列表",
    cookies: "已启用 Cookie",
    online: "在线",
    cores: "硬件并发数（逻辑核心数）",
    memory: "设备内存（约，GB）",
    touch: "触摸支持",
    maxTouchPoints: "最大触摸点数",
    screen: "屏幕尺寸",
    colorDepth: "色深（位）",
    viewport: "视口尺寸",
    pixelRatio: "设备像素比",
    timezone: "时区",
  },
  "zh-Hant": {
    collecting: "正在從您的瀏覽器收集資訊…",
    property: "屬性",
    value: "值",
    copyAll: "全部複製",
    notAvailable: "無法取得",
    yes: "是",
    no: "否",
    userAgent: "使用者代理程式",
    platform: "平台",
    language: "語言",
    languages: "語言清單",
    cookies: "已啟用 Cookie",
    online: "線上",
    cores: "硬體並行數（邏輯核心數）",
    memory: "裝置記憶體（約，GB）",
    touch: "觸控支援",
    maxTouchPoints: "最大觸控點數",
    screen: "螢幕尺寸",
    colorDepth: "色彩深度（位元）",
    viewport: "視口尺寸",
    pixelRatio: "裝置像素比",
    timezone: "時區",
  },
  hi: {
    collecting: "आपके ब्राउज़र से जानकारी इकट्ठा की जा रही है…",
    property: "गुण",
    value: "मान",
    copyAll: "सब कॉपी करें",
    notAvailable: "उपलब्ध नहीं",
    yes: "हाँ",
    no: "नहीं",
    userAgent: "यूज़र एजेंट",
    platform: "प्लेटफ़ॉर्म",
    language: "भाषा",
    languages: "भाषाएँ",
    cookies: "कुकीज़ सक्षम हैं",
    online: "ऑनलाइन",
    cores: "हार्डवेयर समवर्तीता (लॉजिकल कोर)",
    memory: "डिवाइस मेमोरी (लगभग, GB)",
    touch: "टच समर्थन",
    maxTouchPoints: "अधिकतम टच पॉइंट",
    screen: "स्क्रीन आकार",
    colorDepth: "रंग गहराई (बिट)",
    viewport: "व्यूपोर्ट आकार",
    pixelRatio: "डिवाइस पिक्सेल अनुपात",
    timezone: "समय क्षेत्र",
  },
  ar: {
    collecting: "جارٍ جمع المعلومات من متصفحك…",
    property: "الخاصية",
    value: "القيمة",
    copyAll: "نسخ الكل",
    notAvailable: "غير متاح",
    yes: "نعم",
    no: "لا",
    userAgent: "وكيل المستخدم",
    platform: "المنصة",
    language: "اللغة",
    languages: "اللغات",
    cookies: "ملفات تعريف الارتباط مفعّلة",
    online: "متصل",
    cores: "تزامن الأجهزة (الأنوية المنطقية)",
    memory: "ذاكرة الجهاز (تقريبًا، GB)",
    touch: "دعم اللمس",
    maxTouchPoints: "الحد الأقصى لنقاط اللمس",
    screen: "حجم الشاشة",
    colorDepth: "عمق اللون (بت)",
    viewport: "حجم إطار العرض",
    pixelRatio: "نسبة بكسل الجهاز",
    timezone: "المنطقة الزمنية",
  },
  id: {
    collecting: "Mengumpulkan informasi dari browser Anda…",
    property: "Properti",
    value: "Nilai",
    copyAll: "Salin semua",
    notAvailable: "Tidak tersedia",
    yes: "Ya",
    no: "Tidak",
    userAgent: "User agent",
    platform: "Platform",
    language: "Bahasa",
    languages: "Bahasa-bahasa",
    cookies: "Cookie diaktifkan",
    online: "Online",
    cores: "Konkurensi perangkat keras (inti logis)",
    memory: "Memori perangkat (perkiraan, GB)",
    touch: "Dukungan sentuh",
    maxTouchPoints: "Titik sentuh maks.",
    screen: "Ukuran layar",
    colorDepth: "Kedalaman warna (bit)",
    viewport: "Ukuran viewport",
    pixelRatio: "Rasio piksel perangkat",
    timezone: "Zona waktu",
  },
} as const;

interface Row {
  label: string;
  value: string;
}

export default function BrowserInfo({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [rows, setRows] = useState<Row[] | null>(null);
  const [viewport, setViewport] = useState("");

  useEffect(() => {
    const collect = () => {
      const nav = navigator as Navigator & { deviceMemory?: number };
      const na = s.notAvailable;
      setRows([
        { label: s.userAgent, value: nav.userAgent },
        { label: s.platform, value: nav.platform || na },
        { label: s.language, value: nav.language },
        { label: s.languages, value: nav.languages.join(", ") },
        { label: s.cookies, value: nav.cookieEnabled ? s.yes : s.no },
        { label: s.online, value: nav.onLine ? s.yes : s.no },
        { label: s.cores, value: nav.hardwareConcurrency ? String(nav.hardwareConcurrency) : na },
        { label: s.memory, value: nav.deviceMemory ? String(nav.deviceMemory) : na },
        { label: s.touch, value: nav.maxTouchPoints > 0 ? s.yes : s.no },
        { label: s.maxTouchPoints, value: String(nav.maxTouchPoints) },
        { label: s.screen, value: `${window.screen.width} × ${window.screen.height}` },
        { label: s.colorDepth, value: String(window.screen.colorDepth) },
        { label: s.pixelRatio, value: String(window.devicePixelRatio) },
        {
          label: s.timezone,
          value: Intl.DateTimeFormat().resolvedOptions().timeZone ?? na,
        },
      ]);
      setViewport(`${window.innerWidth} × ${window.innerHeight}`);
    };
    collect();
    window.addEventListener("resize", collect);
    return () => window.removeEventListener("resize", collect);
  }, [s]);

  if (!rows) {
    return <p className="yt-muted">{s.collecting}</p>;
  }

  const allRows: Row[] = [
    ...rows.slice(0, 11),
    { label: s.viewport, value: viewport },
    ...rows.slice(11),
  ];

  return (
    <div>
      <table className="yt-table">
        <thead>
          <tr>
            <th>{s.property}</th>
            <th>{s.value}</th>
          </tr>
        </thead>
        <tbody>
          {allRows.map((row) => (
            <tr key={row.label}>
              <td>{row.label}</td>
              <td style={{ wordBreak: "break-all" }}>{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="yt-row">
        <CopyButton
          locale={locale}
          label={s.copyAll}
          getText={() => allRows.map((r) => `${r.label}\t${r.value}`).join("\n")}
        />
      </div>
    </div>
  );
}
