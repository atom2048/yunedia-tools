/**
 * Deterministic intent data for the portal search (Phase P1).
 *
 * Two tables, both pure data — no APIs, no models:
 *
 * - STOPWORDS: function words per locale ("the", "want", "を",
 *   "の", …) that carry no tool intent. searchTools drops them
 *   before scoring so a natural task phrase ("split the dinner bill
 *   with friends") is judged on its content words. Content verbs
 *   (make, generate, convert, …) are deliberately NOT stopwords:
 *   they appear in tool names and keywords and do carry intent.
 *
 * - SYNONYMS: task-intent phrases mapped to the tool that serves
 *   them. An entry matches when every substring of one of its match
 *   sets appears in the normalized (lowercased, accent-folded)
 *   query — order and surrounding filler do not matter, which is
 *   what makes spaceless CJK phrases ("PDFを結合したい") and
 *   filler-heavy phrases work. A matched tool is rescued into the
 *   results at SYNONYM_SCORE even when strict token AND-matching
 *   fails on a filler word. Entries are kept specific: a bare tool
 *   name is never a synonym (the exact pass owns names), except for
 *   a few distinctive name words ("flashcards", "countdown") whose
 *   mention is unambiguous intent.
 *
 * Matching is substring-based on the raw query, so entries are
 * written in the script of their users; Latin entries are matched
 * accent-folded ("código" also matches "codigo").
 */
import type { Locale } from "@yunedia/i18n";

/**
 * Score a synonym-rescued tool receives. It must beat every
 * partial exact match (name parts, keywords, description sums from
 * a natural phrase) but never an exact whole-name match (100) or a
 * strong multi-token exact score: a user who typed another tool's
 * exact name always gets that tool first.
 */
export const SYNONYM_SCORE = 95;

export interface SynonymEntry {
  tool: string;
  /** Alternative substring sets; a set matches when fully contained. */
  match: string[][];
}

export const SYNONYMS: SynonymEntry[] = [
  {
    tool: "pdf-tools",
    match: [
      ["merge", "pdf"],
      ["combine", "pdf"],
      ["split", "pdf"],
      ["unir", "pdf"],
      ["fusionner", "pdf"],
      ["zusammenführen", "pdf"],
      ["juntar", "pdf"],
      ["pdf", "結合"],
      ["pdf", "分割"],
      ["pdf", "合併"],
      ["合并", "pdf"],
      ["合併", "pdf"],
      ["pdf", "합치"],
      ["pdf", "병합"],
      ["pdf", "मर्ज"],
      ["pdf", "دمج"],
      ["gabung", "pdf"],
    ],
  },
  {
    tool: "text-counter",
    match: [
      ["count", "words"],
      ["文字数"],
      ["単語数"],
      ["字数"],
      ["字數"],
      ["contar", "palabras"],
      ["contar", "palavras"],
      ["compter", "mots"],
      ["wörter", "zähl"],
      ["단어", "수"],
      ["عد", "كلمات"],
      ["hitung", "kata"],
      ["शब्द", "गिन"],
    ],
  },
  {
    tool: "timer",
    match: [
      ["countdown"],
      ["カウントダウン"],
      ["倒计时"],
      ["倒計時"],
      ["카운트다운"],
    ],
  },
  {
    tool: "split-bill",
    match: [
      ["split", "bill"],
      ["split", "check"],
      ["割り勘"],
      ["더치페이"],
      ["aa制"],
      ["dividir", "cuenta"],
      ["dividir", "conta"],
      ["partager", "addition"],
      ["rechnung", "teilen"],
      ["bagi", "tagihan"],
    ],
  },
  {
    tool: "password-generator",
    match: [
      ["password", "generat"],
      ["strong", "password"],
      ["secure", "password"],
      ["パスワード", "生成"],
      ["パスワード", "作"],
      ["contraseña"],
      ["mot de passe"],
      ["passwort", "gener"],
      ["senha"],
      ["비밀번호", "생성"],
      ["비밀번호", "만들"],
      ["密码", "生成"],
      ["密碼", "產生"],
      ["產生密碼"],
      ["पासवर्ड", "बना"],
      ["كلمة", "مرور"],
      ["kata", "sandi"],
    ],
  },
  {
    tool: "qr-generator",
    match: [
      ["qrコード", "作"],
      ["qrコード", "生成"],
      ["qrコード", "作成"],
      ["código", "qr"],
      ["code", "qr"],
      ["crear", "qr"],
      ["criar", "qr"],
      ["qr", "만들"],
      ["生成", "二维码"],
      ["رمز", "qr"],
    ],
  },
  {
    tool: "qr-scanner",
    match: [
      ["qrコード", "読"],
      ["qrコード", "スキャン"],
      ["scan", "qr"],
      ["escanear", "qr"],
      ["scanner", "qr"],
    ],
  },
  {
    tool: "unit-converter",
    match: [
      ["kilometers", "miles"],
      ["kilómetros", "millas"],
      ["kilomètres", "miles"],
      ["kilometer", "meilen"],
      ["quilômetros", "milhas"],
      ["km", "miles"],
    ],
  },
  {
    tool: "summarize",
    match: [["summarize"], ["要約"], ["resumir", "texto"]],
  },
  {
    tool: "flashcards",
    match: [["flashcards"], ["暗記"]],
  },
  {
    tool: "video-trim",
    match: [
      ["trim", "video"],
      ["動画", "カット"],
      ["動画", "トリミング"],
      ["동영상", "자르"],
    ],
  },
  {
    tool: "hash",
    match: [["checksum"], ["ハッシュ"]],
  },
];

/**
 * Function words stripped from multi-token queries before scoring.
 * English is always applied (mixed-language queries are common);
 * the current locale's list is added on top.
 */
export const STOPWORDS: Partial<Record<Locale, string[]>> & { en: string[] } = {
  en: [
    "i", "me", "my", "we", "you", "he", "she", "it", "its",
    "the", "a", "an", "and", "or", "to", "of", "for", "in", "on",
    "at", "with", "from", "by", "as", "into", "how", "do", "does",
    "did", "can", "could", "please", "want", "wants", "need",
    "needs", "is", "are", "was", "were", "be", "been", "this",
    "that", "these", "those", "your", "our", "their", "his", "her",
    "they", "them", "us", "let", "lets", "get", "gets", "show",
    "find", "give", "gives", "there", "here", "what", "which",
    "when", "who", "will", "would", "should", "shall", "may",
    "might", "am", "an", "if", "so", "than", "then", "too",
    "very", "just", "about", "over", "under", "between",
  ],
  ja: [
    "を", "に", "は", "が", "の", "で", "と", "も", "へ", "から",
    "まで", "する", "したい", "です", "ます", "ください", "だ",
    "た", "て", "や", "か", "ね", "よ",
  ],
  es: [
    "el", "la", "los", "las", "un", "una", "unos", "unas", "de",
    "del", "en", "con", "por", "para", "y", "o", "que", "como",
    "cómo", "quiero", "necesito", "mi", "mis", "su", "sus", "al",
    "es", "se", "lo", "le", "les", "me", "te", "nos", "una",
    "entre", "sobre", "desde", "hasta", "cuando", "donde",
  ],
  fr: [
    "le", "la", "les", "un", "une", "des", "de", "du", "en",
    "avec", "pour", "et", "ou", "que", "comment", "je", "tu",
    "il", "elle", "nous", "vous", "mon", "ma", "mes", "au",
    "aux", "est", "sont", "sur", "dans", "par", "ce", "cette",
    "ces", "qui", "quoi", "dont", "où", "se", "sa", "ses",
    "leur", "leurs", "être", "avoir", "faire", "veux", "veut",
    "entre", "chez", "vers",
  ],
  de: [
    "der", "die", "das", "ein", "eine", "einen", "einem",
    "einer", "eines", "und", "oder", "von", "zu", "zum", "zur",
    "mit", "für", "in", "im", "am", "an", "den", "dem", "des",
    "wie", "ich", "du", "er", "sie", "es", "wir", "mein",
    "meine", "meinen", "meinem", "ist", "sind", "war", "sich",
    "auf", "bei", "nach", "über", "unter", "zwischen", "durch",
    "um", "so", "da", "doch", "noch", "auch", "wenn", "als",
    "wie", "kann", "möchte", "will",
  ],
  "pt-BR": [
    "o", "a", "os", "as", "um", "uma", "uns", "umas", "de",
    "do", "da", "dos", "das", "em", "no", "na", "nos", "nas",
    "com", "por", "para", "e", "ou", "que", "como", "eu",
    "meu", "minha", "meus", "minhas", "ao", "aos", "à", "às",
    "se", "me", "te", "lhe", "isso", "este", "esta", "entre",
    "sobre", "desde", "quando", "onde", "quero", "preciso",
  ],
  ko: [
    "을", "를", "이", "가", "은", "는", "의", "에", "에서",
    "으로", "로", "와", "과", "하고", "도", "만", "좀", "제",
    "그", "이것", "저", "나", "내", "우리",
  ],
  "zh-Hans": [
    "的", "了", "我", "想", "要", "在", "和", "与", "是", "把",
    "被", "给", "请", "怎么", "如何", "一个", "之", "中", "上",
    "下", "为", "吗", "呢", "吧", "啊", "个", "些", "这", "那",
  ],
  "zh-Hant": [
    "的", "了", "我", "想", "要", "在", "和", "與", "是", "把",
    "被", "給", "請", "怎麼", "如何", "一個", "之", "中", "上",
    "下", "為", "麼", "嗎", "呢", "吧", "啊", "個", "些", "這",
    "那",
  ],
  hi: [
    "का", "की", "के", "में", "से", "को", "और", "है", "हैं",
    "था", "थी", "मैं", "मुझे", "हम", "एक", "यह", "वह", "पर",
    "लिए", "करना", "करें", "कैसे", "मेरा", "मेरी", "मेरे",
    "आप", "तुम", "भी", "ही", "तो", "जो", "कि", "या", "ने",
    "हो", "कर", "दे", "दें",
  ],
  ar: [
    "في", "من", "إلى", "على", "و", "أن", "ما", "كيف", "أريد",
    "اريد", "انا", "أنا", "لي", "مع", "عن", "هو", "هي", "هذا",
    "هذه", "عندي", "يمكنني", "هل", "لم", "لا", "لن", "قد",
    "لقد", "بين", "عند", "لدى", "ذو", "ذات", "أي", "كل",
    "بعد", "قبل", "تحت", "فوق",
  ],
  id: [
    "yang", "di", "ke", "dari", "dan", "atau", "untuk",
    "dengan", "saya", "aku", "kamu", "dia", "kami", "kita",
    "ingin", "mau", "bisa", "dapat", "tidak", "ini", "itu",
    "ada", "pada", "dalam", "oleh", "cara", "bagaimana",
    "berapa", "apa", "siapa", "kapan", "dimana", "kenapa",
    "juga", "sudah", "akan", "telah", "sebagai", "antara",
    "atas", "bawah", "sangat", "lebih", "paling",
  ],
};
