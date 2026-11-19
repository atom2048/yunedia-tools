/**
 * Curated search-quality regression cases for the portal search.
 *
 * Three kinds of cases, all run against the REAL registry data (the
 * same data the generated search index is built from):
 *
 * - name: the query is the tool's own localized name in that locale,
 *   generated from the registry — what a user types when they know
 *   the tool exists. The tool must rank first.
 * - phrase: a task phrase a real user would type ("merge pdf files",
 *   "PDFを結合したい", "dividir la cuenta"). `level` is "top1" when
 *   the intent is unambiguous, "top3" when several tools could
 *   plausibly serve the phrase and the expected one must at least
 *   make the first three.
 * - typo: misspellings, missing accents/diacritics, small-kana and
 *   partial-name variants.
 *
 * Rates are computed over every case: Top-1 = the expected tool is
 * the first result; Top-3 = it appears within the first three.
 * Baseline and current rates live in docs/search-quality.md.
 */
import { lt, type ToolDef } from "@yunedia/tool-registry";
import type { Locale } from "@yunedia/i18n";

export const QUALITY_LOCALES: Locale[] = [
  "en",
  "ja",
  "es",
  "fr",
  "de",
  "pt-BR",
  "ko",
  "zh-Hans",
  "zh-Hant",
  "hi",
  "ar",
  "id",
];

export interface QualityCase {
  locale: Locale;
  query: string;
  expect: string;
  level: "top1" | "top3";
  kind: "name" | "phrase" | "typo";
}

/** Tools whose localized name is queried in every locale. */
export const NAME_CASE_TOOL_IDS = [
  "clock",
  "timer",
  "pomodoro",
  "stopwatch",
  "calendar",
  "qr-generator",
  "qr-scanner",
  "text-counter",
  "pdf-tools",
  "image-tools",
  "color-picker",
  "json-formatter",
  "base64",
  "uuid",
  "password-generator",
  "translate",
  "summarize",
  "flashcards",
  "calculator",
  "unit-converter",
  "mortgage",
  "dice",
  "metronome",
  "video-trim",
];

type PhraseCase = [Locale, string, string, "top1" | "top3"];

const PHRASE_ROWS: PhraseCase[] = [
  // English task phrases and synonyms.
  ["en", "merge pdf files", "pdf-tools", "top1"],
  ["en", "count words in my essay", "text-counter", "top1"],
  ["en", "make a qr code for wifi", "qr-generator", "top1"],
  ["en", "countdown for cooking pasta", "timer", "top1"],
  ["en", "split the dinner bill with friends", "split-bill", "top1"],
  ["en", "generate a strong password", "password-generator", "top1"],
  ["en", "convert kilometers to miles", "unit-converter", "top3"],
  ["en", "summarize this article for me", "summarize", "top1"],
  ["en", "flashcards for studying vocabulary", "flashcards", "top1"],
  ["en", "trim the end of my video", "video-trim", "top1"],
  ["en", "countdown", "timer", "top1"],
  ["en", "warikan", "split-bill", "top1"],
  ["en", "tldr", "summarize", "top1"],
  ["en", "checksum of a file", "hash", "top3"],
  // Japanese: spaceless task phrases, particles, synonyms.
  ["ja", "PDFを結合したい", "pdf-tools", "top1"],
  ["ja", "PDFを分割したい", "pdf-tools", "top1"],
  ["ja", "文字数を数えたい", "text-counter", "top1"],
  ["ja", "パスワードを生成したい", "password-generator", "top1"],
  ["ja", "割り勘", "split-bill", "top1"],
  ["ja", "動画をカットしたい", "video-trim", "top3"],
  ["ja", "暗記カードで勉強", "flashcards", "top1"],
  ["ja", "QRコードを作りたい", "qr-generator", "top1"],
  ["ja", "カウントダウン", "timer", "top1"],
  ["ja", "文章を要約したい", "summarize", "top1"],
  // Spanish.
  ["es", "unir archivos pdf", "pdf-tools", "top1"],
  ["es", "contar palabras de un texto", "text-counter", "top1"],
  ["es", "crear un código qr", "qr-generator", "top1"],
  ["es", "dividir la cuenta entre amigos", "split-bill", "top1"],
  ["es", "generar una contraseña segura", "password-generator", "top1"],
  ["es", "convertir kilómetros a millas", "unit-converter", "top3"],
  // French.
  ["fr", "fusionner des fichiers pdf", "pdf-tools", "top1"],
  ["fr", "compter les mots d'un texte", "text-counter", "top1"],
  ["fr", "créer un code qr", "qr-generator", "top1"],
  ["fr", "partager l'addition entre amis", "split-bill", "top1"],
  ["fr", "générer un mot de passe sécurisé", "password-generator", "top1"],
  ["fr", "convertir des kilomètres en miles", "unit-converter", "top3"],
  // German.
  ["de", "pdf dateien zusammenführen", "pdf-tools", "top1"],
  ["de", "wörter in einem text zählen", "text-counter", "top1"],
  ["de", "qr code erstellen", "qr-generator", "top1"],
  ["de", "rechnung mit freunden teilen", "split-bill", "top1"],
  ["de", "sicheres passwort generieren", "password-generator", "top1"],
  ["de", "kilometer in meilen umrechnen", "unit-converter", "top3"],
  // Portuguese (BR).
  ["pt-BR", "juntar arquivos pdf", "pdf-tools", "top1"],
  ["pt-BR", "contar palavras de um texto", "text-counter", "top1"],
  ["pt-BR", "criar um código qr", "qr-generator", "top1"],
  ["pt-BR", "dividir a conta entre amigos", "split-bill", "top1"],
  ["pt-BR", "gerar uma senha forte", "password-generator", "top1"],
  ["pt-BR", "converter quilômetros para milhas", "unit-converter", "top3"],
  // Korean.
  ["ko", "pdf 합치기", "pdf-tools", "top1"],
  ["ko", "단어 수 세기", "text-counter", "top3"],
  ["ko", "qr 코드 만들기", "qr-generator", "top1"],
  ["ko", "비밀번호 만들기", "password-generator", "top1"],
  ["ko", "더치페이 계산", "split-bill", "top1"],
  ["ko", "동영상 자르기", "video-trim", "top3"],
  // Chinese (Simplified): spaceless phrases.
  ["zh-Hans", "合并pdf文件", "pdf-tools", "top1"],
  ["zh-Hans", "统计字数", "text-counter", "top1"],
  ["zh-Hans", "生成二维码", "qr-generator", "top1"],
  ["zh-Hans", "生成随机密码", "password-generator", "top1"],
  ["zh-Hans", "aa制分账", "split-bill", "top3"],
  ["zh-Hans", "倒计时", "timer", "top1"],
  // Chinese (Traditional): spaceless phrases.
  ["zh-Hant", "合併pdf檔案", "pdf-tools", "top1"],
  ["zh-Hant", "統計字數", "text-counter", "top1"],
  ["zh-Hant", "產生密碼", "password-generator", "top1"],
  ["zh-Hant", "aa制分帳", "split-bill", "top3"],
  // Hindi.
  ["hi", "pdf मर्ज करना है", "pdf-tools", "top1"],
  ["hi", "शब्द गिनने हैं", "text-counter", "top3"],
  ["hi", "पासवर्ड बनाना है", "password-generator", "top1"],
  ["hi", "qr कोड बनाना है", "qr-generator", "top1"],
  // Arabic.
  ["ar", "دمج ملفات pdf", "pdf-tools", "top1"],
  ["ar", "عد كلمات النص", "text-counter", "top3"],
  ["ar", "إنشاء كلمة مرور قوية", "password-generator", "top1"],
  ["ar", "إنشاء رمز qr", "qr-generator", "top1"],
  // Indonesian.
  ["id", "gabungkan file pdf", "pdf-tools", "top1"],
  ["id", "hitung jumlah kata", "text-counter", "top1"],
  ["id", "buat kode qr", "qr-generator", "top1"],
  ["id", "buat kata sandi yang kuat", "password-generator", "top1"],
  ["id", "bagi tagihan dengan teman", "split-bill", "top1"],
];

const TYPO_ROWS: PhraseCase[] = [
  ["en", "calculater", "calculator", "top1"],
  ["en", "stopwacth", "stopwatch", "top1"],
  ["en", "timre", "timer", "top1"],
  ["en", "passwrod", "password-generator", "top3"],
  ["en", "json formater", "json-formatter", "top1"],
  ["en", "unit converterr", "unit-converter", "top1"],
  ["en", "qrcode", "qr-generator", "top3"],
  ["es", "calculdora", "calculator", "top1"],
  ["es", "cronometro", "stopwatch", "top1"],
  ["fr", "chronometre", "stopwatch", "top1"],
  ["fr", "calculatricee", "calculator", "top1"],
  ["de", "stopuhr", "stopwatch", "top1"],
  ["de", "taschenrechne", "calculator", "top1"],
  ["pt-BR", "cronometro", "stopwatch", "top1"],
  ["pt-BR", "calculadorra", "calculator", "top1"],
  ["id", "kalkulatr", "calculator", "top1"],
  ["id", "stopwacth", "stopwatch", "top1"],
  ["ja", "タイマ", "timer", "top1"],
  ["ja", "ストップウオッチ", "stopwatch", "top1"],
  ["ko", "스톱", "stopwatch", "top3"],
  ["zh-Hans", "计算器器", "calculator", "top1"],
  ["zh-Hans", "计时", "timer", "top1"],
  ["hi", "टाइमरर", "timer", "top3"],
  ["ar", "مؤقت", "timer", "top1"],
  ["ar", "الة حاسبة", "calculator", "top1"],
];

/**
 * Tools whose localized keywords (Phase G6, keywords-i18n.ts) are
 * regression-tested: for each of the ten locales beyond en/ja, the
 * first keyword term becomes a phrase case that must rank the tool
 * in the top 3. The terms come from the registry itself, so the
 * case set grows automatically when the overlay is extended.
 */
export const KEYWORD_CASE_TOOL_IDS = [
  "qr-generator",
  "qr-wifi",
  "qr-scanner",
  "text-counter",
  "image-tools",
  "pdf-tools",
  "image-ocr",
  "background-remove",
  "timer",
  "stopwatch",
  "timezone-converter",
  "age-calculator",
  "json-formatter",
  "base64",
  "password-generator",
  "bmi-calculator",
  "percentage",
  "unit-converter",
  "random-number",
  "video-compress",
  "video-convert",
  "video-gif",
  "data-convert",
  "csv-workbench",
  "workspace",
];

const KEYWORD_CASE_LOCALES: Locale[] = [
  "es",
  "fr",
  "de",
  "pt-BR",
  "ko",
  "zh-Hans",
  "zh-Hant",
  "hi",
  "ar",
  "id",
];

/** Every curated case: generated name cases + hand-written rows. */
export function buildQualityCases(tools: ToolDef[]): QualityCase[] {
  const cases: QualityCase[] = [];
  const byId = new Map(tools.map((tool) => [tool.id, tool]));
  for (const id of NAME_CASE_TOOL_IDS) {
    const tool = byId.get(id);
    if (!tool) continue;
    for (const locale of QUALITY_LOCALES) {
      cases.push({
        locale,
        query: lt(tool.name, locale),
        expect: id,
        level: "top1",
        kind: "name",
      });
    }
  }
  for (const [locale, query, expect, level] of PHRASE_ROWS) {
    cases.push({ locale, query, expect, level, kind: "phrase" });
  }
  for (const [locale, query, expect, level] of TYPO_ROWS) {
    cases.push({ locale, query, expect, level, kind: "typo" });
  }
  for (const id of KEYWORD_CASE_TOOL_IDS) {
    const tool = byId.get(id);
    if (!tool?.keywords) continue;
    for (const locale of KEYWORD_CASE_LOCALES) {
      const list = tool.keywords[locale];
      if (!list) continue;
      const term = list.split(",")[0]?.trim();
      if (!term || term.length < 2) continue;
      cases.push({ locale, query: term, expect: id, level: "top3", kind: "phrase" });
    }
  }
  return cases;
}
