import { useEffect, useMemo, useRef, useState } from "react";
import { usePersistentState } from "@yunedia/state/react";
import { countText } from "@yunedia/core-text";
import { createTranslator, localeTag, type Locale } from "@yunedia/i18n";
import { getTool, lt, toolUrl } from "@yunedia/tool-registry";
import { HANDOFF_LIMIT, encodeHandoff, readHandoff } from "@yunedia/ui/handoff";
import { ShareLinkButton } from "@yunedia/ui/react";
import { useToolTracker } from "@yunedia/ui/analytics/react";

const dict = {
  en: {
    input: "Text",
    inputPlaceholder: "Type or paste text here",
    characters: "Characters",
    charactersNoWhitespace: "Characters (no whitespace)",
    words: "Words",
    lines: "Lines",
    sentences: "Sentences",
    paragraphs: "Paragraphs",
    bytes: "Bytes (UTF-8)",
    reportCharacters: "Report characters (no line breaks)",
    target: "Target length (report characters)",
    customTarget: "Custom target",
    remaining: "characters remaining",
    over: "characters over the target",
    reached: "Target reached",
    copy: "Copy text",
    copied: "Copied",
    clear: "Clear",
  },
  ja: {
    input: "テキスト",
    inputPlaceholder: "ここにテキストを入力または貼り付け",
    characters: "文字数",
    charactersNoWhitespace: "文字数（空白除く）",
    words: "単語数",
    lines: "行数",
    sentences: "文数",
    paragraphs: "段落数",
    bytes: "バイト数（UTF-8）",
    reportCharacters: "レポート文字数（改行除く）",
    target: "目標文字数（レポート文字数）",
    customTarget: "カスタム目標",
    remaining: "文字不足",
    over: "文字超過",
    reached: "目標に到達しました",
    copy: "テキストをコピー",
    copied: "コピーしました",
    clear: "クリア",
  },
  es: {
    input: "Texto",
    inputPlaceholder: "Escribe o pega texto aquí",
    characters: "Caracteres",
    charactersNoWhitespace: "Caracteres (sin espacios)",
    words: "Palabras",
    lines: "Líneas",
    sentences: "Frases",
    paragraphs: "Párrafos",
    bytes: "Bytes (UTF-8)",
    reportCharacters: "Caracteres de informe (sin saltos de línea)",
    target: "Longitud objetivo (caracteres de informe)",
    customTarget: "Objetivo personalizado",
    remaining: "caracteres restantes",
    over: "caracteres por encima del objetivo",
    reached: "Objetivo alcanzado",
    copy: "Copiar texto",
    copied: "Copiado",
    clear: "Borrar",
  },
  fr: {
    input: "Texte",
    inputPlaceholder: "Saisissez ou collez du texte ici",
    characters: "Caractères",
    charactersNoWhitespace: "Caractères (sans espaces)",
    words: "Mots",
    lines: "Lignes",
    sentences: "Phrases",
    paragraphs: "Paragraphes",
    bytes: "Octets (UTF-8)",
    reportCharacters: "Caractères de rapport (sans sauts de ligne)",
    target: "Longueur cible (caractères de rapport)",
    customTarget: "Objectif personnalisé",
    remaining: "caractères restants",
    over: "caractères au-delà de l’objectif",
    reached: "Objectif atteint",
    copy: "Copier le texte",
    copied: "Copié",
    clear: "Effacer",
  },
  de: {
    input: "Text",
    inputPlaceholder: "Text hier eingeben oder einfügen",
    characters: "Zeichen",
    charactersNoWhitespace: "Zeichen (ohne Leerzeichen)",
    words: "Wörter",
    lines: "Zeilen",
    sentences: "Sätze",
    paragraphs: "Absätze",
    bytes: "Bytes (UTF-8)",
    reportCharacters: "Berichtszeichen (ohne Zeilenumbrüche)",
    target: "Ziellänge (Berichtszeichen)",
    customTarget: "Eigenes Ziel",
    remaining: "Zeichen übrig",
    over: "Zeichen über dem Ziel",
    reached: "Ziel erreicht",
    copy: "Text kopieren",
    copied: "Kopiert",
    clear: "Leeren",
  },
  "pt-BR": {
    input: "Texto",
    inputPlaceholder: "Digite ou cole o texto aqui",
    characters: "Caracteres",
    charactersNoWhitespace: "Caracteres (sem espaços)",
    words: "Palavras",
    lines: "Linhas",
    sentences: "Frases",
    paragraphs: "Parágrafos",
    bytes: "Bytes (UTF-8)",
    reportCharacters: "Caracteres de relatório (sem quebras de linha)",
    target: "Tamanho alvo (caracteres de relatório)",
    customTarget: "Meta personalizada",
    remaining: "caracteres restantes",
    over: "caracteres acima da meta",
    reached: "Meta alcançada",
    copy: "Copiar texto",
    copied: "Copiado",
    clear: "Limpar",
  },
  ko: {
    input: "텍스트",
    inputPlaceholder: "여기에 텍스트를 입력하거나 붙여넣으세요",
    characters: "문자 수",
    charactersNoWhitespace: "문자 수 (공백 제외)",
    words: "단어 수",
    lines: "줄 수",
    sentences: "문장 수",
    paragraphs: "단락 수",
    bytes: "바이트 (UTF-8)",
    reportCharacters: "보고서 문자 수 (줄바꿈 제외)",
    target: "목표 길이 (보고서 문자)",
    customTarget: "사용자 지정 목표",
    remaining: "문자 남음",
    over: "문자 초과",
    reached: "목표에 도달했습니다",
    copy: "텍스트 복사",
    copied: "복사됨",
    clear: "지우기",
  },
  "zh-Hans": {
    input: "文本",
    inputPlaceholder: "在此输入或粘贴文本",
    characters: "字符数",
    charactersNoWhitespace: "字符数（不含空白）",
    words: "词语数",
    lines: "行数",
    sentences: "句子数",
    paragraphs: "段落数",
    bytes: "字节数（UTF-8）",
    reportCharacters: "报告字符数（不含换行）",
    target: "目标长度（报告字符）",
    customTarget: "自定义目标",
    remaining: "个字符剩余",
    over: "个字符超出目标",
    reached: "已达到目标",
    copy: "复制文本",
    copied: "已复制",
    clear: "清除",
  },
  "zh-Hant": {
    input: "文字",
    inputPlaceholder: "在此輸入或貼上文字",
    characters: "字元數",
    charactersNoWhitespace: "字元數（不含空白）",
    words: "詞語數",
    lines: "行數",
    sentences: "句子數",
    paragraphs: "段落數",
    bytes: "位元組數（UTF-8）",
    reportCharacters: "報告字元數（不含換行）",
    target: "目標長度（報告字元）",
    customTarget: "自訂目標",
    remaining: "個字元剩餘",
    over: "個字元超出目標",
    reached: "已達到目標",
    copy: "複製文字",
    copied: "已複製",
    clear: "清除",
  },
  hi: {
    input: "टेक्स्ट",
    inputPlaceholder: "यहाँ टेक्स्ट लिखें या पेस्ट करें",
    characters: "वर्ण",
    charactersNoWhitespace: "वर्ण (बिना रिक्त स्थान)",
    words: "शब्द",
    lines: "पंक्तियाँ",
    sentences: "वाक्य",
    paragraphs: "अनुच्छेद",
    bytes: "बाइट्स (UTF-8)",
    reportCharacters: "रिपोर्ट वर्ण (बिना लाइन ब्रेक)",
    target: "लक्ष्य लंबाई (रिपोर्ट वर्ण)",
    customTarget: "कस्टम लक्ष्य",
    remaining: "वर्ण शेष",
    over: "वर्ण लक्ष्य से अधिक",
    reached: "लक्ष्य पूरा हुआ",
    copy: "टेक्स्ट कॉपी करें",
    copied: "कॉपी हो गया",
    clear: "साफ़ करें",
  },
  ar: {
    input: "النص",
    inputPlaceholder: "اكتب النص أو الصقه هنا",
    characters: "الأحرف",
    charactersNoWhitespace: "الأحرف (بدون مسافات)",
    words: "الكلمات",
    lines: "الأسطر",
    sentences: "الجمل",
    paragraphs: "الفقرات",
    bytes: "البايتات (UTF-8)",
    reportCharacters: "أحرف التقرير (بدون فواصل أسطر)",
    target: "الطول المستهدف (أحرف التقرير)",
    customTarget: "هدف مخصص",
    remaining: "أحرف متبقية",
    over: "أحرف فوق الهدف",
    reached: "تم الوصول إلى الهدف",
    copy: "نسخ النص",
    copied: "تم النسخ",
    clear: "مسح",
  },
  id: {
    input: "Teks",
    inputPlaceholder: "Ketik atau tempel teks di sini",
    characters: "Karakter",
    charactersNoWhitespace: "Karakter (tanpa spasi)",
    words: "Kata",
    lines: "Baris",
    sentences: "Kalimat",
    paragraphs: "Paragraf",
    bytes: "Byte (UTF-8)",
    reportCharacters: "Karakter laporan (tanpa jeda baris)",
    target: "Panjang target (karakter laporan)",
    customTarget: "Target khusus",
    remaining: "karakter tersisa",
    over: "karakter melebihi target",
    reached: "Target tercapai",
    copy: "Salin teks",
    copied: "Disalin",
    clear: "Bersihkan",
  },
} as const;

const presets = [400, 800, 1000, 2000];

export default function TextCounter({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const fmt = useMemo(() => new Intl.NumberFormat(localeTag(locale)), [locale]);
  const [text, setText] = usePersistentState("text-counter", "text", "", { backend: "session" });
  // G3 instrumentation (definitions amendment in METRICS_DEFINITIONS
  // §1.1/§7): a reactive counter completes the first time in the
  // session that counts are computed from text the user entered in
  // this session — typed, pasted, or explicitly handed off. Restored
  // text alone counts nothing (§3.4), and later edits do not recount.
  const tracker = useToolTracker("text-counter");
  const enteredRef = useRef(false);
  const countedRef = useRef(false);
  // A text handed off from another tool (URL fragment) wins over the
  // session-saved draft; after taking it in, normal session saving applies.
  useEffect(() => {
    const handed = readHandoff();
    if (handed !== null) {
      enteredRef.current = true;
      setText(handed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!countedRef.current && enteredRef.current && text !== "") {
      countedRef.current = true;
      tracker.started();
      tracker.completed();
    }
  }, [text, tracker]);
  const [target, setTarget] = useState(800);
  const [copied, setCopied] = useState(false);
  const counts = useMemo(() => countText(text), [text]);

  // "Next action" handoff links: the current text rides in the URL
  // fragment (#h=), which never reaches a server. Over the limit the
  // links are disabled with an explanation instead of truncating.
  const t = createTranslator(locale);
  const frag = text === "" ? null : encodeHandoff(text);
  const tooLargeNote = t("handoff.tooLarge").replace(
    "{limit}",
    HANDOFF_LIMIT.toLocaleString("en-US"),
  );
  const nextTools = [getTool("text-compare")!, getTool("markdown-preview")!];

  const stats: { label: string; value: number }[] = [
    { label: s.characters, value: counts.characters },
    { label: s.charactersNoWhitespace, value: counts.charactersNoWhitespace },
    { label: s.words, value: counts.words },
    { label: s.lines, value: counts.lines },
    { label: s.sentences, value: counts.sentences },
    { label: s.paragraphs, value: counts.paragraphs },
    { label: s.bytes, value: counts.bytes },
    { label: s.reportCharacters, value: counts.reportCharacters },
  ];

  const pct = target > 0 ? Math.min(100, (counts.reportCharacters / target) * 100) : 0;
  const diff = target - counts.reportCharacters;

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable; the text stays selectable.
    }
  };

  return (
    <div className="yt-editor">
      <div className="yt-editor-panes">
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="tc-input">{s.input}</label>
          <textarea
            id="tc-input"
            className="yt-textarea"
            rows={10}
            value={text}
            placeholder={s.inputPlaceholder}
            onChange={(e) => {
              enteredRef.current = true;
              setText(e.target.value);
            }}
          />
        </div>
        <div className="yt-editor-pane">
          <div className="yt-grid" aria-live="polite">
            {stats.map((st) => (
              <div key={st.label} className="yt-card">
                <div className="text-2xl font-bold">{fmt.format(st.value)}</div>
                <div className="yt-muted">{st.label}</div>
              </div>
            ))}
          </div>

          <section className="mt-6" aria-label={s.target}>
            <span className="yt-label">{s.target}</span>
            <div className="yt-row">
              {presets.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={target === p ? "yt-btn yt-btn-primary" : "yt-btn"}
                  onClick={() => setTarget(p)}
                >
                  {fmt.format(p)}
                </button>
              ))}
              <input
                className="yt-input w-32"
                type="number"
                min={0}
                aria-label={s.customTarget}
                value={target}
                onChange={(e) => setTarget(Math.max(0, Number(e.target.value) || 0))}
              />
            </div>
            <div
              className="mt-3 h-3 w-full overflow-hidden rounded bg-black/10 dark:bg-white/10"
              role="progressbar"
              aria-label={s.target}
              aria-valuenow={Math.round(pct)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="h-full bg-blue-600" style={{ width: `${pct}%` }} />
            </div>
            <p className="yt-muted mt-2">
              {fmt.format(counts.reportCharacters)} / {fmt.format(target)} ({pct.toFixed(1)}%)
              {" — "}
              {diff > 0 ? `${fmt.format(diff)} ${s.remaining}` : diff < 0 ? `${fmt.format(-diff)} ${s.over}` : s.reached}
            </p>
          </section>
        </div>
      </div>

      <div className="yt-row">
        <button type="button" className="yt-btn" onClick={() => void copyText()}>
          {copied ? s.copied : s.copy}
        </button>
        <ShareLinkButton label={t("share.toolLink")} copiedLabel={t("share.copied")} />
        <button type="button" className="yt-btn yt-btn-danger" onClick={() => setText("")}>
          {s.clear}
        </button>
      </div>

      <div className="yt-row mt-4">
        <span className="yt-muted">{t("handoff.next")}</span>
        {nextTools.map((tool) =>
          frag ? (
            <a key={tool.id} className="yt-btn" href={`${toolUrl(tool, locale)}${frag}`}>
              {lt(tool.name, locale)}
            </a>
          ) : (
            <button
              key={tool.id}
              type="button"
              className="yt-btn"
              disabled
              title={text.length > HANDOFF_LIMIT ? tooLargeNote : undefined}
            >
              {lt(tool.name, locale)}
            </button>
          ),
        )}
      </div>
    </div>
  );
}
