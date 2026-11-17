import { useState } from "react";
import { Button, Input } from "@yunedia/ui/react";
import type { Locale } from "@yunedia/i18n";
import { copyText } from "../lib/clipboard";

interface CrossrefAuthor {
  family?: string;
  given?: string;
  name?: string;
}

interface CrossrefWork {
  title?: string[];
  author?: CrossrefAuthor[];
  "container-title"?: string[];
  published?: { "date-parts"?: number[][] };
  issued?: { "date-parts"?: number[][] };
  type?: string;
  DOI?: string;
  URL?: string;
  publisher?: string;
}

const STR = {
  en: {
    input: "DOI or DOI link",
    placeholder: "10.1038/nphys1170 or https://doi.org/10.1038/nphys1170",
    lookup: "Look up",
    lookingUp: "Looking up…",
    networkNote:
      "Lookup sends only the DOI you enter to the public Crossref API (api.crossref.org). Nothing else leaves your browser.",
    invalid: "That does not look like a DOI. Enter a DOI such as 10.1038/nphys1170 or a doi.org link.",
    notFound: "No record was found for that DOI in Crossref.",
    failed: "The lookup failed. Check your connection and try again.",
    title: "Title",
    authors: "Authors",
    container: "Published in",
    year: "Year",
    type: "Type",
    doi: "DOI",
    citation: "APA citation",
    copy: "Copy citation",
    copied: "Copied",
    copyFailed: "Copy failed",
    unknown: "—",
  },
  ja: {
    input: "DOIまたはDOIリンク",
    placeholder: "10.1038/nphys1170 または https://doi.org/10.1038/nphys1170",
    lookup: "検索",
    lookingUp: "検索中…",
    networkNote:
      "検索では、入力したDOIだけが公開Crossref API（api.crossref.org）に送信されます。それ以外の情報がブラウザ外に出ることはありません。",
    invalid: "DOIの形式ではないようです。10.1038/nphys1170 のようなDOI、またはdoi.orgリンクを入力してください。",
    notFound: "そのDOIのレコードはCrossrefに見つかりませんでした。",
    failed: "検索に失敗しました。接続を確認して再試行してください。",
    title: "タイトル",
    authors: "著者",
    container: "掲載誌",
    year: "出版年",
    type: "種別",
    doi: "DOI",
    citation: "APA形式の引用",
    copy: "引用をコピー",
    copied: "コピーしました",
    copyFailed: "コピーに失敗しました",
    unknown: "—",
  },
  es: {
    input: "DOI o enlace DOI",
    placeholder: "10.1038/nphys1170 o https://doi.org/10.1038/nphys1170",
    lookup: "Buscar",
    lookingUp: "Buscando…",
    networkNote: "La búsqueda envía solo el DOI que introduces a la API pública de Crossref (api.crossref.org). Nada más sale de tu navegador.",
    invalid: "Eso no parece un DOI. Introduce un DOI como 10.1038/nphys1170 o un enlace doi.org.",
    notFound: "No se encontró ningún registro para ese DOI en Crossref.",
    failed: "La búsqueda falló. Comprueba tu conexión e inténtalo de nuevo.",
    title: "Título",
    authors: "Autores",
    container: "Publicado en",
    year: "Año",
    type: "Tipo",
    doi: "DOI",
    citation: "Cita APA",
    copy: "Copiar cita",
    copied: "Copiado",
    copyFailed: "Error al copiar",
    unknown: "—",
  },
  fr: {
    input: "DOI ou lien DOI",
    placeholder: "10.1038/nphys1170 ou https://doi.org/10.1038/nphys1170",
    lookup: "Rechercher",
    lookingUp: "Recherche…",
    networkNote: "La recherche envoie uniquement le DOI saisi à l'API publique Crossref (api.crossref.org). Rien d'autre ne quitte votre navigateur.",
    invalid: "Cela ne ressemble pas à un DOI. Saisissez un DOI tel que 10.1038/nphys1170 ou un lien doi.org.",
    notFound: "Aucun enregistrement trouvé pour ce DOI dans Crossref.",
    failed: "La recherche a échoué. Vérifiez votre connexion et réessayez.",
    title: "Titre",
    authors: "Auteurs",
    container: "Publié dans",
    year: "Année",
    type: "Type",
    doi: "DOI",
    citation: "Citation APA",
    copy: "Copier la citation",
    copied: "Copié",
    copyFailed: "Échec de la copie",
    unknown: "—",
  },
  de: {
    input: "DOI oder DOI-Link",
    placeholder: "10.1038/nphys1170 oder https://doi.org/10.1038/nphys1170",
    lookup: "Suchen",
    lookingUp: "Suche läuft…",
    networkNote: "Bei der Suche wird nur die eingegebene DOI an die öffentliche Crossref-API (api.crossref.org) gesendet. Sonst verlässt nichts deinen Browser.",
    invalid: "Das sieht nicht nach einer DOI aus. Gib eine DOI wie 10.1038/nphys1170 oder einen doi.org-Link ein.",
    notFound: "Für diese DOI wurde in Crossref kein Eintrag gefunden.",
    failed: "Die Suche ist fehlgeschlagen. Prüfe deine Verbindung und versuche es erneut.",
    title: "Titel",
    authors: "Autoren",
    container: "Erschienen in",
    year: "Jahr",
    type: "Typ",
    doi: "DOI",
    citation: "APA-Zitat",
    copy: "Zitat kopieren",
    copied: "Kopiert",
    copyFailed: "Kopieren fehlgeschlagen",
    unknown: "—",
  },
  "pt-BR": {
    input: "DOI ou link DOI",
    placeholder: "10.1038/nphys1170 ou https://doi.org/10.1038/nphys1170",
    lookup: "Pesquisar",
    lookingUp: "Pesquisando…",
    networkNote: "A pesquisa envia apenas o DOI digitado para a API pública do Crossref (api.crossref.org). Nada mais sai do seu navegador.",
    invalid: "Isso não parece um DOI. Digite um DOI como 10.1038/nphys1170 ou um link doi.org.",
    notFound: "Nenhum registro foi encontrado para esse DOI no Crossref.",
    failed: "A pesquisa falhou. Verifique sua conexão e tente novamente.",
    title: "Título",
    authors: "Autores",
    container: "Publicado em",
    year: "Ano",
    type: "Tipo",
    doi: "DOI",
    citation: "Citação APA",
    copy: "Copiar citação",
    copied: "Copiado",
    copyFailed: "Falha ao copiar",
    unknown: "—",
  },
  ko: {
    input: "DOI 또는 DOI 링크",
    placeholder: "10.1038/nphys1170 또는 https://doi.org/10.1038/nphys1170",
    lookup: "검색",
    lookingUp: "검색 중…",
    networkNote: "검색 시 입력한 DOI만 공개 Crossref API(api.crossref.org)로 전송됩니다. 그 외의 정보는 브라우저 밖으로 나가지 않습니다.",
    invalid: "DOI 형식이 아닌 것 같습니다. 10.1038/nphys1170 같은 DOI나 doi.org 링크를 입력하세요.",
    notFound: "해당 DOI에 대한 레코드를 Crossref에서 찾을 수 없습니다.",
    failed: "검색에 실패했습니다. 연결을 확인하고 다시 시도하세요.",
    title: "제목",
    authors: "저자",
    container: "수록지",
    year: "연도",
    type: "유형",
    doi: "DOI",
    citation: "APA 인용",
    copy: "인용 복사",
    copied: "복사됨",
    copyFailed: "복사 실패",
    unknown: "—",
  },
  "zh-Hans": {
    input: "DOI 或 DOI 链接",
    placeholder: "10.1038/nphys1170 或 https://doi.org/10.1038/nphys1170",
    lookup: "查询",
    lookingUp: "查询中…",
    networkNote: "查询时仅将您输入的 DOI 发送到公共 Crossref API（api.crossref.org）。其他任何信息都不会离开您的浏览器。",
    invalid: "这看起来不像 DOI。请输入如 10.1038/nphys1170 的 DOI 或 doi.org 链接。",
    notFound: "在 Crossref 中未找到该 DOI 的记录。",
    failed: "查询失败。请检查网络连接后重试。",
    title: "标题",
    authors: "作者",
    container: "发表于",
    year: "年份",
    type: "类型",
    doi: "DOI",
    citation: "APA 引用",
    copy: "复制引用",
    copied: "已复制",
    copyFailed: "复制失败",
    unknown: "—",
  },
  "zh-Hant": {
    input: "DOI 或 DOI 連結",
    placeholder: "10.1038/nphys1170 或 https://doi.org/10.1038/nphys1170",
    lookup: "查詢",
    lookingUp: "查詢中…",
    networkNote: "查詢時僅將您輸入的 DOI 傳送到公共 Crossref API（api.crossref.org）。其他任何資訊都不會離開您的瀏覽器。",
    invalid: "這看起來不像 DOI。請輸入如 10.1038/nphys1170 的 DOI 或 doi.org 連結。",
    notFound: "在 Crossref 中未找到該 DOI 的記錄。",
    failed: "查詢失敗。請檢查網路連線後重試。",
    title: "標題",
    authors: "作者",
    container: "發表於",
    year: "年份",
    type: "類型",
    doi: "DOI",
    citation: "APA 引用",
    copy: "複製引用",
    copied: "已複製",
    copyFailed: "複製失敗",
    unknown: "—",
  },
  hi: {
    input: "DOI या DOI लिंक",
    placeholder: "10.1038/nphys1170 या https://doi.org/10.1038/nphys1170",
    lookup: "खोजें",
    lookingUp: "खोजा जा रहा है…",
    networkNote: "खोज में केवल आपके द्वारा दर्ज किया गया DOI सार्वजनिक Crossref API (api.crossref.org) को भेजा जाता है। इसके अलावा कुछ भी आपके ब्राउज़र से बाहर नहीं जाता।",
    invalid: "यह DOI जैसा नहीं लगता। 10.1038/nphys1170 जैसा DOI या doi.org लिंक दर्ज करें।",
    notFound: "Crossref में उस DOI का कोई रिकॉर्ड नहीं मिला।",
    failed: "खोज विफल रही। अपना कनेक्शन जाँचें और फिर से प्रयास करें।",
    title: "शीर्षक",
    authors: "लेखक",
    container: "प्रकाशित",
    year: "वर्ष",
    type: "प्रकार",
    doi: "DOI",
    citation: "APA उद्धरण",
    copy: "उद्धरण कॉपी करें",
    copied: "कॉपी किया गया",
    copyFailed: "कॉपी विफल",
    unknown: "—",
  },
  ar: {
    input: "DOI أو رابط DOI",
    placeholder: "10.1038/nphys1170 أو https://doi.org/10.1038/nphys1170",
    lookup: "بحث",
    lookingUp: "جارٍ البحث…",
    networkNote: "يرسل البحث فقط DOI الذي تدخله إلى واجهة Crossref العامة (api.crossref.org). لا يغادر أي شيء آخر متصفحك.",
    invalid: "لا يبدو هذا كـ DOI. أدخل DOI مثل 10.1038/nphys1170 أو رابط doi.org.",
    notFound: "لم يتم العثور على سجل لهذا DOI في Crossref.",
    failed: "فشل البحث. تحقق من اتصالك وحاول مرة أخرى.",
    title: "العنوان",
    authors: "المؤلفون",
    container: "نُشر في",
    year: "السنة",
    type: "النوع",
    doi: "DOI",
    citation: "استشهاد APA",
    copy: "نسخ الاستشهاد",
    copied: "تم النسخ",
    copyFailed: "فشل النسخ",
    unknown: "—",
  },
  id: {
    input: "DOI atau tautan DOI",
    placeholder: "10.1038/nphys1170 atau https://doi.org/10.1038/nphys1170",
    lookup: "Cari",
    lookingUp: "Mencari…",
    networkNote: "Pencarian hanya mengirim DOI yang Anda masukkan ke API publik Crossref (api.crossref.org). Tidak ada hal lain yang keluar dari browser Anda.",
    invalid: "Itu tampaknya bukan DOI. Masukkan DOI seperti 10.1038/nphys1170 atau tautan doi.org.",
    notFound: "Tidak ditemukan catatan untuk DOI tersebut di Crossref.",
    failed: "Pencarian gagal. Periksa koneksi Anda dan coba lagi.",
    title: "Judul",
    authors: "Penulis",
    container: "Diterbitkan di",
    year: "Tahun",
    type: "Jenis",
    doi: "DOI",
    citation: "Kutipan APA",
    copy: "Salin kutipan",
    copied: "Disalin",
    copyFailed: "Gagal menyalin",
    unknown: "—",
  },
} as const;

/** Extract a bare DOI from raw input (accepts doi.org URLs and doi: prefix). */
function extractDoi(raw: string): string | null {
  let text = raw.trim();
  if (text === "") return null;
  text = text.replace(/^https?:\/\/(dx\.)?doi\.org\//i, "");
  text = text.replace(/^doi:\s*/i, "");
  // DOI syntax: 10.<registrant>/<suffix>
  if (/^10\.\d{4,9}\/\S+$/.test(text)) return text;
  return null;
}

function authorDisplay(a: CrossrefAuthor): string {
  if (a.name) return a.name;
  return [a.given, a.family].filter(Boolean).join(" ");
}

function apaAuthors(authors: CrossrefAuthor[]): string {
  const rendered = authors.map((a) => {
    if (a.name) return a.name;
    const initials = (a.given ?? "")
      .split(/[\s-]+/)
      .filter(Boolean)
      .map((part) => `${part.charAt(0).toUpperCase()}.`)
      .join(" ");
    return `${a.family ?? ""}, ${initials}`.replace(/, $/, "");
  });
  if (rendered.length <= 1) return rendered.join("");
  return `${rendered.slice(0, -1).join(", ")}, & ${rendered[rendered.length - 1]}`;
}

function sentenceCase(title: string): string {
  const lower = title.toLowerCase();
  return lower.replace(/(^\s*[a-z])|(:\s*[a-z])/g, (m) => m.toUpperCase());
}

export default function DoiLookup({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [work, setWork] = useState<CrossrefWork | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const lookup = async () => {
    const doi = extractDoi(input);
    if (!doi) {
      setError(s.invalid);
      setWork(null);
      return;
    }
    setBusy(true);
    setError(null);
    setWork(null);
    try {
      const res = await fetch(
        `https://api.crossref.org/works/${encodeURIComponent(doi)}`,
        { headers: { Accept: "application/json" } },
      );
      if (res.status === 404) {
        setError(s.notFound);
        return;
      }
      if (!res.ok) {
        setError(s.failed);
        return;
      }
      const data: unknown = await res.json();
      const message = (data as { message?: CrossrefWork }).message;
      if (!message) {
        setError(s.failed);
        return;
      }
      setWork(message);
    } catch {
      setError(s.failed);
    } finally {
      setBusy(false);
    }
  };

  const year =
    work?.published?.["date-parts"]?.[0]?.[0] ??
    work?.issued?.["date-parts"]?.[0]?.[0];
  const title = work?.title?.[0];
  const container = work?.["container-title"]?.[0];
  const authors = work?.author ?? [];

  const citation =
    work && title
      ? `${apaAuthors(authors)} (${year ?? "n.d."}). ${sentenceCase(title)}.${
          container ? ` ${container}.` : ""
        } https://doi.org/${work.DOI ?? extractDoi(input) ?? ""}`
      : null;

  const doCopy = async () => {
    if (!citation) return;
    const ok = await copyText(citation);
    setFeedback(ok ? s.copied : s.copyFailed);
    setTimeout(() => setFeedback(null), 1600);
  };

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void lookup();
        }}
      >
        <div className="yt-row" style={{ alignItems: "flex-end" }}>
          <div style={{ flex: "1 1 320px" }}>
            <Input
              id="doi-input"
              label={s.input}
              type="text"
              value={input}
              placeholder={s.placeholder}
              onChange={(e) => setInput(e.target.value)}
              style={{ width: "100%", fontFamily: "var(--yt-font-mono)" }}
            />
          </div>
          <Button variant="primary" type="submit" loading={busy}>
            {busy ? s.lookingUp : s.lookup}
          </Button>
        </div>
      </form>
      <p className="yt-muted" style={{ fontSize: "0.85rem" }}>
        {s.networkNote}
      </p>

      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}

      {work && (
        <div className="yt-result-panel" style={{ marginTop: "16px" }}>
          <dl style={{ display: "grid", gap: "8px", margin: 0 }}>
            <div>
              <dt className="yt-muted">{s.title}</dt>
              <dd style={{ margin: 0, fontWeight: 600 }}>{title ?? s.unknown}</dd>
            </div>
            <div>
              <dt className="yt-muted">{s.authors}</dt>
              <dd style={{ margin: 0 }}>
                {authors.length > 0
                  ? authors.map(authorDisplay).join(", ")
                  : s.unknown}
              </dd>
            </div>
            <div>
              <dt className="yt-muted">{s.container}</dt>
              <dd style={{ margin: 0 }}>{container ?? s.unknown}</dd>
            </div>
            <div>
              <dt className="yt-muted">{s.year}</dt>
              <dd style={{ margin: 0 }}>{year ?? s.unknown}</dd>
            </div>
            <div>
              <dt className="yt-muted">{s.type}</dt>
              <dd style={{ margin: 0 }}>{work.type ?? s.unknown}</dd>
            </div>
            <div>
              <dt className="yt-muted">{s.doi}</dt>
              <dd style={{ margin: 0, fontFamily: "var(--yt-font-mono)" }}>
                {work.DOI ?? s.unknown}
              </dd>
            </div>
          </dl>
          {citation && (
            <div style={{ marginTop: "16px" }}>
              <div className="yt-label">{s.citation}</div>
              <p style={{ margin: "4px 0 10px", lineHeight: 1.7 }}>{citation}</p>
              <Button onClick={() => void doCopy()}>
                {s.copy}
              </Button>
              {feedback && (
                <span className="yt-muted" style={{ marginLeft: "10px" }} role="status">
                  {feedback}
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
