import { useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { copyText } from "../lib/clipboard";

type SourceType = "book" | "journal" | "website";
type Style = "apa" | "mla" | "chicago";

interface Author {
  family: string;
  given: string;
}

const STR = {
  en: {
    sourceType: "Source type",
    book: "Book",
    journal: "Journal article",
    website: "Website",
    style: "Citation style",
    authors: "Authors (one per line, as “Family, Given”)",
    authorsPlaceholder: "Tanaka, Taro\nSmith, Jane Mary",
    year: "Year",
    title: "Title",
    publisher: "Publisher",
    journalName: "Journal name",
    volume: "Volume",
    issue: "Issue (optional)",
    pages: "Pages (e.g. 123-145)",
    siteName: "Site name",
    url: "URL",
    accessDate: "Date accessed",
    result: "Formatted reference",
    copy: "Copy",
    copied: "Copied",
    copyFailed: "Copy failed",
    empty: "Fill in the fields to see the formatted reference.",
    needAuthorTitle: "At least an author (or title) and a year are needed.",
  },
  ja: {
    sourceType: "資料の種類",
    book: "書籍",
    journal: "学術論文",
    website: "Webサイト",
    style: "引用スタイル",
    authors: "著者（1行に1人、「姓, 名」の形式）",
    authorsPlaceholder: "Tanaka, Taro\nSmith, Jane Mary",
    year: "出版年",
    title: "タイトル",
    publisher: "出版社",
    journalName: "誌名",
    volume: "巻",
    issue: "号（任意）",
    pages: "ページ（例：123-145）",
    siteName: "サイト名",
    url: "URL",
    accessDate: "アクセス日",
    result: "整形された参考文献",
    copy: "コピー",
    copied: "コピーしました",
    copyFailed: "コピーに失敗しました",
    empty: "項目を入力すると整形された参考文献が表示されます。",
    needAuthorTitle: "著者（またはタイトル）と出版年が必要です。",
  },
  es: {
    sourceType: "Tipo de fuente",
    book: "Libro",
    journal: "Artículo de revista",
    website: "Sitio web",
    style: "Estilo de cita",
    authors: "Autores (uno por línea, como «Apellido, Nombre»)",
    authorsPlaceholder: "Tanaka, Taro\nSmith, Jane Mary",
    year: "Año",
    title: "Título",
    publisher: "Editorial",
    journalName: "Nombre de la revista",
    volume: "Volumen",
    issue: "Número (opcional)",
    pages: "Páginas (p. ej. 123-145)",
    siteName: "Nombre del sitio",
    url: "URL",
    accessDate: "Fecha de acceso",
    result: "Referencia formateada",
    copy: "Copiar",
    copied: "Copiado",
    copyFailed: "Error al copiar",
    empty: "Completa los campos para ver la referencia formateada.",
    needAuthorTitle: "Se necesita al menos un autor (o título) y un año.",
  },
  fr: {
    sourceType: "Type de source",
    book: "Livre",
    journal: "Article de revue",
    website: "Site web",
    style: "Style de citation",
    authors: "Auteurs (un par ligne, sous la forme « Nom, Prénom »)",
    authorsPlaceholder: "Tanaka, Taro\nSmith, Jane Mary",
    year: "Année",
    title: "Titre",
    publisher: "Éditeur",
    journalName: "Nom de la revue",
    volume: "Volume",
    issue: "Numéro (facultatif)",
    pages: "Pages (p. ex. 123-145)",
    siteName: "Nom du site",
    url: "URL",
    accessDate: "Date de consultation",
    result: "Référence formatée",
    copy: "Copier",
    copied: "Copié",
    copyFailed: "Échec de la copie",
    empty: "Remplissez les champs pour voir la référence formatée.",
    needAuthorTitle: "Au moins un auteur (ou un titre) et une année sont requis.",
  },
  de: {
    sourceType: "Quellentyp",
    book: "Buch",
    journal: "Zeitschriftenartikel",
    website: "Website",
    style: "Zitierstil",
    authors: "Autoren (einer pro Zeile, als „Familienname, Vorname“)",
    authorsPlaceholder: "Tanaka, Taro\nSmith, Jane Mary",
    year: "Jahr",
    title: "Titel",
    publisher: "Verlag",
    journalName: "Zeitschriftenname",
    volume: "Band",
    issue: "Heft (optional)",
    pages: "Seiten (z. B. 123-145)",
    siteName: "Websitename",
    url: "URL",
    accessDate: "Zugriffsdatum",
    result: "Formatierte Quellenangabe",
    copy: "Kopieren",
    copied: "Kopiert",
    copyFailed: "Kopieren fehlgeschlagen",
    empty: "Fülle die Felder aus, um die formatierte Quellenangabe zu sehen.",
    needAuthorTitle: "Mindestens ein Autor (oder Titel) und ein Jahr sind erforderlich.",
  },
  "pt-BR": {
    sourceType: "Tipo de fonte",
    book: "Livro",
    journal: "Artigo de periódico",
    website: "Site",
    style: "Estilo de citação",
    authors: "Autores (um por linha, como “Sobrenome, Nome”)",
    authorsPlaceholder: "Tanaka, Taro\nSmith, Jane Mary",
    year: "Ano",
    title: "Título",
    publisher: "Editora",
    journalName: "Nome do periódico",
    volume: "Volume",
    issue: "Número (opcional)",
    pages: "Páginas (ex.: 123-145)",
    siteName: "Nome do site",
    url: "URL",
    accessDate: "Data de acesso",
    result: "Referência formatada",
    copy: "Copiar",
    copied: "Copiado",
    copyFailed: "Falha ao copiar",
    empty: "Preencha os campos para ver a referência formatada.",
    needAuthorTitle: "É necessário pelo menos um autor (ou título) e um ano.",
  },
  ko: {
    sourceType: "자료 유형",
    book: "도서",
    journal: "학술지 논문",
    website: "웹사이트",
    style: "인용 스타일",
    authors: "저자 (한 줄에 한 명, “성, 이름” 형식)",
    authorsPlaceholder: "Tanaka, Taro\nSmith, Jane Mary",
    year: "연도",
    title: "제목",
    publisher: "출판사",
    journalName: "학술지명",
    volume: "권",
    issue: "호 (선택 사항)",
    pages: "페이지 (예: 123-145)",
    siteName: "사이트 이름",
    url: "URL",
    accessDate: "접근 날짜",
    result: "서식이 적용된 참고문헌",
    copy: "복사",
    copied: "복사됨",
    copyFailed: "복사 실패",
    empty: "항목을 입력하면 서식이 적용된 참고문헌이 표시됩니다.",
    needAuthorTitle: "저자(또는 제목)와 연도가 최소 하나씩 필요합니다.",
  },
  "zh-Hans": {
    sourceType: "来源类型",
    book: "图书",
    journal: "期刊文章",
    website: "网站",
    style: "引用样式",
    authors: "作者（每行一位，格式为“姓, 名”）",
    authorsPlaceholder: "Tanaka, Taro\nSmith, Jane Mary",
    year: "年份",
    title: "标题",
    publisher: "出版社",
    journalName: "期刊名称",
    volume: "卷",
    issue: "期（可选）",
    pages: "页码（例如 123-145）",
    siteName: "网站名称",
    url: "URL",
    accessDate: "访问日期",
    result: "格式化参考文献",
    copy: "复制",
    copied: "已复制",
    copyFailed: "复制失败",
    empty: "填写各字段即可查看格式化的参考文献。",
    needAuthorTitle: "至少需要一位作者（或标题）和年份。",
  },
  "zh-Hant": {
    sourceType: "來源類型",
    book: "圖書",
    journal: "期刊文章",
    website: "網站",
    style: "引用樣式",
    authors: "作者（每行一位，格式為「姓, 名」）",
    authorsPlaceholder: "Tanaka, Taro\nSmith, Jane Mary",
    year: "年份",
    title: "標題",
    publisher: "出版社",
    journalName: "期刊名稱",
    volume: "卷",
    issue: "期（選填）",
    pages: "頁碼（例如 123-145）",
    siteName: "網站名稱",
    url: "URL",
    accessDate: "存取日期",
    result: "格式化參考文獻",
    copy: "複製",
    copied: "已複製",
    copyFailed: "複製失敗",
    empty: "填寫各欄位即可查看格式化的參考文獻。",
    needAuthorTitle: "至少需要一位作者（或標題）和年份。",
  },
  hi: {
    sourceType: "स्रोत का प्रकार",
    book: "पुस्तक",
    journal: "जर्नल लेख",
    website: "वेबसाइट",
    style: "उद्धरण शैली",
    authors: "लेखक (प्रति पंक्ति एक, “उपनाम, नाम” के रूप में)",
    authorsPlaceholder: "Tanaka, Taro\nSmith, Jane Mary",
    year: "वर्ष",
    title: "शीर्षक",
    publisher: "प्रकाशक",
    journalName: "जर्नल का नाम",
    volume: "खंड",
    issue: "अंक (वैकल्पिक)",
    pages: "पृष्ठ (जैसे 123-145)",
    siteName: "साइट का नाम",
    url: "URL",
    accessDate: "पहुँच की तिथि",
    result: "स्वरूपित संदर्भ",
    copy: "कॉपी करें",
    copied: "कॉपी किया गया",
    copyFailed: "कॉपी विफल",
    empty: "स्वरूपित संदर्भ देखने के लिए फ़ील्ड भरें।",
    needAuthorTitle: "कम से कम एक लेखक (या शीर्षक) और एक वर्ष आवश्यक है।",
  },
  ar: {
    sourceType: "نوع المصدر",
    book: "كتاب",
    journal: "مقالة دورية",
    website: "موقع إلكتروني",
    style: "أسلوب الاستشهاد",
    authors: "المؤلفون (واحد في كل سطر، بصيغة «اللقب، الاسم»)",
    authorsPlaceholder: "Tanaka, Taro\nSmith, Jane Mary",
    year: "السنة",
    title: "العنوان",
    publisher: "الناشر",
    journalName: "اسم الدورية",
    volume: "المجلد",
    issue: "العدد (اختياري)",
    pages: "الصفحات (مثال 123-145)",
    siteName: "اسم الموقع",
    url: "URL",
    accessDate: "تاريخ الوصول",
    result: "المرجع المنسق",
    copy: "نسخ",
    copied: "تم النسخ",
    copyFailed: "فشل النسخ",
    empty: "املأ الحقول لعرض المرجع المنسق.",
    needAuthorTitle: "يلزم مؤلف واحد على الأقل (أو عنوان) وسنة.",
  },
  id: {
    sourceType: "Jenis sumber",
    book: "Buku",
    journal: "Artikel jurnal",
    website: "Situs web",
    style: "Gaya kutipan",
    authors: "Penulis (satu per baris, sebagai “Nama Keluarga, Nama Depan”)",
    authorsPlaceholder: "Tanaka, Taro\nSmith, Jane Mary",
    year: "Tahun",
    title: "Judul",
    publisher: "Penerbit",
    journalName: "Nama jurnal",
    volume: "Volume",
    issue: "Edisi (opsional)",
    pages: "Halaman (mis. 123-145)",
    siteName: "Nama situs",
    url: "URL",
    accessDate: "Tanggal diakses",
    result: "Referensi terformat",
    copy: "Salin",
    copied: "Disalin",
    copyFailed: "Gagal menyalin",
    empty: "Isi kolom untuk melihat referensi terformat.",
    needAuthorTitle: "Diperlukan setidaknya satu penulis (atau judul) dan satu tahun.",
  },
} as const;

/** A formatted reference is a list of segments; italic segments render in <i>. */
interface Segment {
  text: string;
  italic?: boolean;
}

function parseAuthors(raw: string): Author[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "")
    .map((line) => {
      const comma = line.indexOf(",");
      if (comma === -1) return { family: line, given: "" };
      return {
        family: line.slice(0, comma).trim(),
        given: line.slice(comma + 1).trim(),
      };
    });
}

function initials(given: string): string {
  return given
    .split(/[\s-]+/)
    .filter((part) => part !== "")
    .map((part) => `${part.charAt(0).toUpperCase()}.`)
    .join(" ");
}

/** APA-style sentence case: first word and the word after a colon capitalized. */
function sentenceCase(title: string): string {
  const lower = title.toLowerCase();
  return lower.replace(/(^\s*[a-z])|(:\s*[a-z])/g, (m) => m.toUpperCase());
}

/** Title case for MLA / Chicago titles (small words stay lowercase mid-title). */
function titleCase(title: string): string {
  const small = new Set([
    "a", "an", "the", "and", "but", "or", "nor", "for", "so", "yet",
    "at", "by", "in", "of", "on", "to", "up", "via", "with", "from", "into",
  ]);
  const words = title.split(/\s+/);
  return words
    .map((word, i) => {
      const bare = word.toLowerCase().replace(/[^a-z'-]/g, "");
      if (i !== 0 && i !== words.length - 1 && small.has(bare)) {
        return word.toLowerCase();
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

interface Fields {
  authors: Author[];
  year: string;
  title: string;
  publisher: string;
  journalName: string;
  volume: string;
  issue: string;
  pages: string;
  siteName: string;
  url: string;
  accessDate: string;
}

function formatApa(type: SourceType, f: Fields): Segment[] {
  const renderedAuthors = f.authors.map((a) =>
    a.given ? `${a.family}, ${initials(a.given)}` : a.family,
  );
  const authorText =
    renderedAuthors.length === 0
      ? ""
      : renderedAuthors.length === 1
        ? (renderedAuthors[0] as string)
        : `${renderedAuthors.slice(0, -1).join(", ")}, & ${renderedAuthors[renderedAuthors.length - 1]}`;
  const segs: Segment[] = [];
  if (authorText) segs.push({ text: `${authorText} ` });
  segs.push({ text: `(${f.year}). ` });
  if (type === "book") {
    segs.push({ text: sentenceCase(f.title), italic: true });
    segs.push({ text: `. ${f.publisher}.` });
  } else if (type === "journal") {
    segs.push({ text: `${sentenceCase(f.title)}. ` });
    segs.push({ text: titleCase(f.journalName), italic: true });
    if (f.volume) segs.push({ text: ", ", italic: false }, { text: f.volume, italic: true });
    if (f.issue) segs.push({ text: `(${f.issue})` });
    if (f.pages) segs.push({ text: `, ${f.pages.replace(/-/g, "–")}` });
    segs.push({ text: "." });
  } else {
    segs.push({ text: `${sentenceCase(f.title)}. ` });
    if (f.siteName) segs.push({ text: `${f.siteName}. ` });
    if (f.url) segs.push({ text: f.url });
  }
  return segs;
}

const MONTHS_SHORT = [
  "Jan.", "Feb.", "Mar.", "Apr.", "May", "June",
  "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec.",
];
const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Format an ISO date (yyyy-mm-dd from a date input) for citations. */
function formatAccessDate(iso: string, style: "mla" | "chicago"): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const year = match[1] as string;
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) return iso;
  return style === "mla"
    ? `${day} ${MONTHS_SHORT[month - 1]} ${year}`
    : `${MONTHS_LONG[month - 1]} ${day}, ${year}`;
}

function mlaAuthors(authors: Author[]): string {
  if (authors.length === 0) return "";
  const first = authors[0] as Author;
  const firstText = first.given ? `${first.family}, ${first.given}` : first.family;
  if (authors.length === 1) return firstText;
  if (authors.length === 2) {
    const second = authors[1] as Author;
    return `${firstText}, and ${second.given} ${second.family}`.trim();
  }
  return `${firstText}, et al`;
}

function formatMla(type: SourceType, f: Fields): Segment[] {
  const segs: Segment[] = [];
  const authors = mlaAuthors(f.authors);
  if (authors) segs.push({ text: `${authors}. ` });
  if (type === "book") {
    segs.push({ text: titleCase(f.title), italic: true });
    segs.push({ text: `, ${f.publisher}, ${f.year}.` });
  } else if (type === "journal") {
    segs.push({ text: `“${titleCase(f.title)}.” ` });
    segs.push({ text: titleCase(f.journalName), italic: true });
    if (f.volume) segs.push({ text: `, vol. ${f.volume}` });
    if (f.issue) segs.push({ text: `, no. ${f.issue}` });
    segs.push({ text: `, ${f.year}` });
    if (f.pages) segs.push({ text: `, pp. ${f.pages.replace(/-/g, "–")}` });
    segs.push({ text: "." });
  } else {
    segs.push({ text: `“${titleCase(f.title)}.” ` });
    if (f.siteName) segs.push({ text: f.siteName, italic: true });
    segs.push({ text: `, ${f.year}` });
    if (f.url) segs.push({ text: `, ${f.url}` });
    segs.push({ text: "." });
    if (f.accessDate)
      segs.push({ text: ` Accessed ${formatAccessDate(f.accessDate, "mla")}.` });
  }
  return segs;
}

function chicagoAuthors(authors: Author[]): string {
  if (authors.length === 0) return "";
  const render = (a: Author, inverted: boolean) =>
    inverted
      ? a.given
        ? `${a.family}, ${a.given}`
        : a.family
      : `${a.given} ${a.family}`.trim();
  if (authors.length === 1) return render(authors[0] as Author, true);
  if (authors.length <= 3) {
    const parts = authors.map((a, i) => render(a, i === 0));
    return `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]}`;
  }
  return `${render(authors[0] as Author, true)}, et al`;
}

function formatChicago(type: SourceType, f: Fields): Segment[] {
  const segs: Segment[] = [];
  const authors = chicagoAuthors(f.authors);
  if (authors) segs.push({ text: `${authors}. ` });
  segs.push({ text: `${f.year}. ` });
  if (type === "book") {
    segs.push({ text: titleCase(f.title), italic: true });
    segs.push({ text: `. ${f.publisher}.` });
  } else if (type === "journal") {
    segs.push({ text: `“${titleCase(f.title)}.” ` });
    segs.push({ text: titleCase(f.journalName), italic: true });
    if (f.volume) segs.push({ text: ` ${f.volume}` });
    if (f.issue) segs.push({ text: ` (${f.issue})` });
    if (f.pages) segs.push({ text: `: ${f.pages.replace(/-/g, "–")}` });
    segs.push({ text: "." });
  } else {
    segs.push({ text: `“${titleCase(f.title)}.” ` });
    if (f.siteName) segs.push({ text: `${f.siteName}. ` });
    if (f.url) segs.push({ text: f.url });
    if (f.accessDate)
      segs.push({ text: ` (accessed ${formatAccessDate(f.accessDate, "chicago")})` });
    segs.push({ text: "." });
  }
  return segs;
}

const FORMATTERS: Record<Style, (t: SourceType, f: Fields) => Segment[]> = {
  apa: formatApa,
  mla: formatMla,
  chicago: formatChicago,
};

export default function Bibliography({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [type, setType] = useState<SourceType>("book");
  const [style, setStyle] = useState<Style>("apa");
  const [authorsRaw, setAuthorsRaw] = useState("");
  const [year, setYear] = useState("");
  const [title, setTitle] = useState("");
  const [publisher, setPublisher] = useState("");
  const [journalName, setJournalName] = useState("");
  const [volume, setVolume] = useState("");
  const [issue, setIssue] = useState("");
  const [pages, setPages] = useState("");
  const [siteName, setSiteName] = useState("");
  const [url, setUrl] = useState("");
  const [accessDate, setAccessDate] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const fields: Fields = useMemo(
    () => ({
      authors: parseAuthors(authorsRaw),
      year: year.trim(),
      title: title.trim(),
      publisher: publisher.trim(),
      journalName: journalName.trim(),
      volume: volume.trim(),
      issue: issue.trim(),
      pages: pages.trim(),
      siteName: siteName.trim(),
      url: url.trim(),
      accessDate: accessDate.trim(),
    }),
    [authorsRaw, year, title, publisher, journalName, volume, issue, pages, siteName, url, accessDate],
  );

  const hasInput =
    fields.authors.length > 0 || fields.title !== "" || fields.year !== "";
  const isValid = (fields.authors.length > 0 || fields.title !== "") && fields.year !== "";
  const segments = isValid ? FORMATTERS[style](type, fields) : [];
  const plainText = segments.map((seg) => seg.text).join("");

  const doCopy = async () => {
    const ok = await copyText(plainText);
    setFeedback(ok ? s.copied : s.copyFailed);
    setTimeout(() => setFeedback(null), 1600);
  };

  const field = (
    id: string,
    label: string,
    value: string,
    setter: (v: string) => void,
    extra?: { type?: string; placeholder?: string },
  ) => (
    <div>
      <label className="yt-label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className="yt-input"
        type={extra?.type ?? "text"}
        value={value}
        placeholder={extra?.placeholder}
        onChange={(e) => setter(e.target.value)}
        style={{ width: "100%" }}
      />
    </div>
  );

  return (
    <div>
      <div className="yt-row" style={{ flexWrap: "wrap" }}>
        <div>
          <label className="yt-label" htmlFor="bib-type">
            {s.sourceType}
          </label>
          <select
            id="bib-type"
            className="yt-select"
            value={type}
            onChange={(e) => setType(e.target.value as SourceType)}
          >
            <option value="book">{s.book}</option>
            <option value="journal">{s.journal}</option>
            <option value="website">{s.website}</option>
          </select>
        </div>
        <div>
          <label className="yt-label" htmlFor="bib-style">
            {s.style}
          </label>
          <select
            id="bib-style"
            className="yt-select"
            value={style}
            onChange={(e) => setStyle(e.target.value as Style)}
          >
            <option value="apa">APA (7th)</option>
            <option value="mla">MLA (9th)</option>
            <option value="chicago">Chicago (author-date)</option>
          </select>
        </div>
      </div>

      <div style={{ display: "grid", gap: "10px", marginTop: "14px", maxWidth: "640px" }}>
        <div>
          <label className="yt-label" htmlFor="bib-authors">
            {s.authors}
          </label>
          <textarea
            id="bib-authors"
            className="yt-textarea"
            rows={2}
            value={authorsRaw}
            placeholder={s.authorsPlaceholder}
            onChange={(e) => setAuthorsRaw(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>
        <div className="yt-grid" style={{ gap: "10px" }}>
          {field("bib-year", s.year, year, setYear)}
          {field("bib-title", s.title, title, setTitle)}
        </div>
        {type === "book" && field("bib-publisher", s.publisher, publisher, setPublisher)}
        {type === "journal" && (
          <div className="yt-grid" style={{ gap: "10px" }}>
            {field("bib-journal", s.journalName, journalName, setJournalName)}
            {field("bib-volume", s.volume, volume, setVolume)}
            {field("bib-issue", s.issue, issue, setIssue)}
            {field("bib-pages", s.pages, pages, setPages)}
          </div>
        )}
        {type === "website" && (
          <div className="yt-grid" style={{ gap: "10px" }}>
            {field("bib-site", s.siteName, siteName, setSiteName)}
            {field("bib-url", s.url, url, setUrl, { type: "url" })}
            {field("bib-access", s.accessDate, accessDate, setAccessDate, {
              type: "date",
            })}
          </div>
        )}
      </div>

      <div className="yt-card" style={{ marginTop: "20px" }}>
        <div className="yt-label">{s.result}</div>
        {!hasInput ? (
          <p className="yt-muted" style={{ margin: 0 }}>
            {s.empty}
          </p>
        ) : !isValid ? (
          <p className="yt-error" role="alert" style={{ margin: 0 }}>
            {s.needAuthorTitle}
          </p>
        ) : (
          <>
            <p style={{ margin: "4px 0 12px", lineHeight: 1.7 }}>
              {segments.map((seg, i) =>
                seg.italic ? <i key={i}>{seg.text}</i> : <span key={i}>{seg.text}</span>,
              )}
            </p>
            <button type="button" className="yt-btn" onClick={() => void doCopy()}>
              {s.copy}
            </button>
            {feedback && (
              <span className="yt-muted" style={{ marginLeft: "10px" }} role="status">
                {feedback}
              </span>
            )}
          </>
        )}
      </div>
    </div>
  );
}
