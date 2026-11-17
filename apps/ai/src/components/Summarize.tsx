import { useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { Button, Segmented } from "@yunedia/ui/react";
import CopyButton from "./CopyButton";

const EN_STOPWORDS = new Set(
  "a an the and or but if then else of at by for with about into through after over between out against during without before under around among is am are was were be been being have has had do does did will would shall should can could may might must i you he she it we they me him her us them my your his its our their this that these those as from in on to not no so than too very".split(
    " ",
  ),
);

const JA_STOPWORDS = new Set(
  "は が を に へ と の で や も だ です ます た て い る れ さ せ し く す る こと もの ため よう な に は から まで より など として について という といった における に対して によって により による でも ある いる なる れる られる せる させる たい ない なく".split(
    " ",
  ),
);

type Str = {
  label: string;
  placeholder: string;
  method: string;
  modeCount: string;
  modeRatio: string;
  mode: string;
  run: string;
  summary: string;
  stats: (before: number, after: number, sentences: number) => string;
  empty: string;
  chars: string;
};

const STR: Record<Locale, Str> = {
  en: {
    label: "Text to summarize",
    placeholder: "Paste a longer text (an article, a report, notes)…",
    method:
      "Method: extractive, frequency-based. Sentences are scored by how often their important words appear in the whole text, with a small bonus for early sentences. The output is original sentences copied as-is — nothing is rewritten or generated.",
    modeCount: "Number of sentences",
    modeRatio: "Keep ratio (%)",
    mode: "Summary length",
    run: "Summarize",
    summary: "Summary (extracted sentences)",
    stats: (before: number, after: number, sentences: number) =>
      `${sentences} sentences kept · characters ${before.toLocaleString()} → ${after.toLocaleString()}`,
    empty: "Paste at least a few sentences of text first.",
    chars: "characters",
  },
  ja: {
    label: "要約するテキスト",
    placeholder: "長めのテキスト（記事、レポート、メモ）を貼り付け…",
    method:
      "手法：抽出型・頻度ベース。文中の重要語がテキスト全体に何回出るかで文を採点し、冒頭の文に小さなボーナスを付ける。出力は元の文をそのまま抜き出したもので、書き換えや生成は一切しない。",
    modeCount: "文の数",
    modeRatio: "残す割合（%）",
    mode: "要約の長さ",
    run: "要約する",
    summary: "要約（抽出された文）",
    stats: (before: number, after: number, sentences: number) =>
      `${sentences}文を保持 · 文字数 ${before.toLocaleString()} → ${after.toLocaleString()}`,
    empty: "先に数文以上のテキストを貼り付けてください。",
    chars: "文字",
  },
  es: {
    label: "Texto para resumir",
    placeholder: "Pega un texto más largo (un artículo, un informe, notas)…",
    method:
      "Método: extractivo, basado en frecuencias. Las oraciones se puntúan según la frecuencia con la que sus palabras importantes aparecen en todo el texto, con una pequeña bonificación para las primeras oraciones. El resultado son oraciones originales copiadas tal cual: no se reescribe ni se genera nada.",
    modeCount: "Número de oraciones",
    modeRatio: "Proporción a conservar (%)",
    mode: "Longitud del resumen",
    run: "Resumir",
    summary: "Resumen (oraciones extraídas)",
    stats: (before: number, after: number, sentences: number) =>
      `Se conservaron ${sentences} oraciones · caracteres ${before.toLocaleString()} → ${after.toLocaleString()}`,
    empty: "Primero pega un texto de al menos unas cuantas oraciones.",
    chars: "caracteres",
  },
  fr: {
    label: "Texte à résumer",
    placeholder: "Collez un texte plus long (un article, un rapport, des notes)…",
    method:
      "Méthode : extractive, basée sur la fréquence. Les phrases sont notées selon la fréquence à laquelle leurs mots importants apparaissent dans l'ensemble du texte, avec un petit bonus pour les premières phrases. Le résultat est constitué de phrases originales copiées telles quelles — rien n'est réécrit ni généré.",
    modeCount: "Nombre de phrases",
    modeRatio: "Proportion à conserver (%)",
    mode: "Longueur du résumé",
    run: "Résumer",
    summary: "Résumé (phrases extraites)",
    stats: (before: number, after: number, sentences: number) =>
      `${sentences} phrases conservées · caractères ${before.toLocaleString()} → ${after.toLocaleString()}`,
    empty: "Collez d'abord un texte d'au moins quelques phrases.",
    chars: "caractères",
  },
  de: {
    label: "Zusammenzufassender Text",
    placeholder: "Fügen Sie einen längeren Text ein (einen Artikel, einen Bericht, Notizen)…",
    method:
      "Methode: extraktiv, frequenzbasiert. Sätze werden danach bewertet, wie oft ihre wichtigen Wörter im gesamten Text vorkommen, mit einem kleinen Bonus für frühe Sätze. Die Ausgabe besteht aus Originalsätzen, die unverändert übernommen werden — nichts wird umgeschrieben oder generiert.",
    modeCount: "Anzahl der Sätze",
    modeRatio: "Anteil behalten (%)",
    mode: "Länge der Zusammenfassung",
    run: "Zusammenfassen",
    summary: "Zusammenfassung (extrahierte Sätze)",
    stats: (before: number, after: number, sentences: number) =>
      `${sentences} Sätze behalten · Zeichen ${before.toLocaleString()} → ${after.toLocaleString()}`,
    empty: "Fügen Sie zuerst einen Text mit mindestens einigen Sätzen ein.",
    chars: "Zeichen",
  },
  "pt-BR": {
    label: "Texto para resumir",
    placeholder: "Cole um texto mais longo (um artigo, um relatório, anotações)…",
    method:
      "Método: extrativo, baseado em frequência. As frases são pontuadas pela frequência com que suas palavras importantes aparecem em todo o texto, com um pequeno bônus para as primeiras frases. O resultado são frases originais copiadas como estão — nada é reescrito ou gerado.",
    modeCount: "Número de frases",
    modeRatio: "Proporção a manter (%)",
    mode: "Tamanho do resumo",
    run: "Resumir",
    summary: "Resumo (frases extraídas)",
    stats: (before: number, after: number, sentences: number) =>
      `${sentences} frases mantidas · caracteres ${before.toLocaleString()} → ${after.toLocaleString()}`,
    empty: "Primeiro cole um texto com pelo menos algumas frases.",
    chars: "caracteres",
  },
  ko: {
    label: "요약할 텍스트",
    placeholder: "긴 텍스트(기사, 보고서, 메모)를 붙여넣으세요…",
    method:
      "방식: 추출형, 빈도 기반. 각 문장은 중요한 단어가 전체 텍스트에 얼마나 자주 등장하는지로 점수가 매겨지며, 앞부분의 문장에는 작은 보너스가 부여됩니다. 출력은 원문 문장을 그대로 복사한 것으로, 다시 쓰거나 생성하는 것은 없습니다.",
    modeCount: "문장 수",
    modeRatio: "유지 비율 (%)",
    mode: "요약 길이",
    run: "요약하기",
    summary: "요약 (추출된 문장)",
    stats: (before: number, after: number, sentences: number) =>
      `${sentences}개 문장 유지 · 문자 수 ${before.toLocaleString()} → ${after.toLocaleString()}`,
    empty: "먼저 최소 몇 문장 이상의 텍스트를 붙여넣으세요.",
    chars: "문자",
  },
  "zh-Hans": {
    label: "要摘要的文本",
    placeholder: "粘贴较长的文本（文章、报告、笔记）…",
    method:
      "方法：抽取式，基于词频。系统会根据每个句子中的重要词语在全文中出现的频率为句子打分，并为靠前的句子给予少量加分。输出是原样复制的原文句子——不会改写或生成任何内容。",
    modeCount: "句子数量",
    modeRatio: "保留比例 (%)",
    mode: "摘要长度",
    run: "生成摘要",
    summary: "摘要（抽取的句子）",
    stats: (before: number, after: number, sentences: number) =>
      `保留了 ${sentences} 个句子 · 字符数 ${before.toLocaleString()} → ${after.toLocaleString()}`,
    empty: "请先粘贴至少包含几个句子的文本。",
    chars: "字符",
  },
  "zh-Hant": {
    label: "要摘要的文字",
    placeholder: "貼上較長的文字（文章、報告、筆記）…",
    method:
      "方法：擷取式，基於詞頻。系統會根據每個句子中的重要詞語在全文中出現的頻率為句子評分，並為靠前的句子給予少量加分。輸出是原樣複製的原文句子——不會改寫或生成任何內容。",
    modeCount: "句子數量",
    modeRatio: "保留比例 (%)",
    mode: "摘要長度",
    run: "產生摘要",
    summary: "摘要（擷取的句子）",
    stats: (before: number, after: number, sentences: number) =>
      `保留了 ${sentences} 個句子 · 字元數 ${before.toLocaleString()} → ${after.toLocaleString()}`,
    empty: "請先貼上至少包含幾個句子的文字。",
    chars: "字元",
  },
  hi: {
    label: "सारांश बनाने के लिए पाठ",
    placeholder: "कोई लंबा पाठ चिपकाएँ (लेख, रिपोर्ट, नोट्स)…",
    method:
      "विधि: निष्कर्षण-आधारित, आवृत्ति पर आधारित। वाक्यों को इस आधार पर अंक दिए जाते हैं कि उनके महत्वपूर्ण शब्द पूरे पाठ में कितनी बार आते हैं, और शुरुआती वाक्यों को छोटा बोनस मिलता है। आउटपुट मूल वाक्य हैं, जैसे हैं वैसे ही कॉपी किए गए — कुछ भी दोबारा नहीं लिखा जाता या उत्पन्न नहीं किया जाता।",
    modeCount: "वाक्यों की संख्या",
    modeRatio: "रखने का अनुपात (%)",
    mode: "सारांश की लंबाई",
    run: "सारांश बनाएँ",
    summary: "सारांश (निकाले गए वाक्य)",
    stats: (before: number, after: number, sentences: number) =>
      `${sentences} वाक्य रखे गए · वर्ण ${before.toLocaleString()} → ${after.toLocaleString()}`,
    empty: "पहले कम से कम कुछ वाक्यों वाला पाठ चिपकाएँ।",
    chars: "वर्ण",
  },
  ar: {
    label: "النص المراد تلخيصه",
    placeholder: "الصق نصًا أطول (مقالًا أو تقريرًا أو ملاحظات)…",
    method:
      "الطريقة: استخراجية، تعتمد على التكرار. تُقيَّم الجمل وفقًا لعدد مرات ظهور كلماتها المهمة في النص بأكمله، مع مكافأة صغيرة للجمل الأولى. الناتج هو جمل أصلية منسوخة كما هي — لا يُعاد صياغة أي شيء ولا يُولَّد.",
    modeCount: "عدد الجمل",
    modeRatio: "نسبة الاحتفاظ (%)",
    mode: "طول الملخص",
    run: "لخّص",
    summary: "الملخص (الجمل المستخرجة)",
    stats: (before: number, after: number, sentences: number) =>
      `تم الاحتفاظ بـ ${sentences} جملة · الأحرف ${before.toLocaleString()} → ${after.toLocaleString()}`,
    empty: "الصق أولًا نصًا يحتوي على بضع جمل على الأقل.",
    chars: "أحرف",
  },
  id: {
    label: "Teks yang akan diringkas",
    placeholder: "Tempel teks yang lebih panjang (artikel, laporan, catatan)…",
    method:
      "Metode: ekstraktif, berbasis frekuensi. Kalimat dinilai berdasarkan seberapa sering kata-kata pentingnya muncul di seluruh teks, dengan bonus kecil untuk kalimat-kalimat awal. Hasilnya adalah kalimat asli yang disalin apa adanya — tidak ada yang ditulis ulang atau dihasilkan.",
    modeCount: "Jumlah kalimat",
    modeRatio: "Rasio yang dipertahankan (%)",
    mode: "Panjang ringkasan",
    run: "Ringkas",
    summary: "Ringkasan (kalimat yang diekstrak)",
    stats: (before: number, after: number, sentences: number) =>
      `${sentences} kalimat dipertahankan · karakter ${before.toLocaleString()} → ${after.toLocaleString()}`,
    empty: "Tempel terlebih dahulu teks yang terdiri dari setidaknya beberapa kalimat.",
    chars: "karakter",
  },
};

function splitSentences(text: string): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized === "") return [];
  const parts = normalized.match(/[^.!?。！？]+[.!?。！？]+["'”’）)]*|[^.!?。！？]+$/g);
  return (parts ?? [normalized]).map((p) => p.trim()).filter((p) => p !== "");
}

function tokenize(sentence: string): string[] {
  const lower = sentence.toLowerCase();
  const latin = lower.match(/[a-z0-9']+/g) ?? [];
  const cjk = lower.match(/[぀-ヿ一-鿿]+/g) ?? [];
  const tokens: string[] = [...latin.filter((w) => !EN_STOPWORDS.has(w))];
  for (const run of cjk) {
    // Character bigrams for Japanese/Chinese runs, minus stopword-only bigrams.
    const chars = Array.from(run);
    if (chars.length === 1) {
      tokens.push(chars[0] as string);
    } else {
      for (let i = 0; i < chars.length - 1; i++) {
        const bigram = (chars[i] as string) + (chars[i + 1] as string);
        if (!JA_STOPWORDS.has(chars[i] as string) || !JA_STOPWORDS.has(chars[i + 1] as string)) {
          tokens.push(bigram);
        }
      }
    }
  }
  return tokens;
}

interface ScoredSentence {
  index: number;
  text: string;
  score: number;
}

function summarize(text: string, keepCount: number): ScoredSentence[] {
  const sentences = splitSentences(text);
  if (sentences.length === 0) return [];
  const tokenized = sentences.map(tokenize);
  const freq = new Map<string, number>();
  for (const tokens of tokenized) {
    for (const t of tokens) freq.set(t, (freq.get(t) ?? 0) + 1);
  }
  const maxFreq = Math.max(1, ...freq.values());
  const scored: ScoredSentence[] = sentences.map((sentence, index) => {
    const tokens = tokenized[index] as string[];
    if (tokens.length === 0) return { index, text: sentence, score: 0 };
    const sum = tokens.reduce((acc, t) => acc + (freq.get(t) ?? 0) / maxFreq, 0);
    const lengthFactor = Math.sqrt(tokens.length);
    const positionBonus = 1 + 0.15 * (1 - index / sentences.length);
    return { index, text: sentence, score: (sum / lengthFactor) * positionBonus };
  });
  const keep = Math.max(1, Math.min(keepCount, sentences.length));
  return [...scored]
    .sort((a, b) => b.score - a.score)
    .slice(0, keep)
    .sort((a, b) => a.index - b.index);
}

export default function Summarize({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [text, setText] = useState("");
  const [mode, setMode] = useState<"count" | "ratio">("count");
  const [count, setCount] = useState("3");
  const [ratio, setRatio] = useState("30");
  const [result, setResult] = useState<ScoredSentence[] | null>(null);

  const totalSentences = useMemo(() => splitSentences(text).length, [text]);

  const run = () => {
    const total = splitSentences(text).length;
    if (total === 0) {
      setResult([]);
      return;
    }
    const keep =
      mode === "count"
        ? Math.max(1, Math.min(Number(count) || 3, total))
        : Math.max(1, Math.round((total * Math.min(100, Math.max(1, Number(ratio) || 30))) / 100));
    setResult(summarize(text, keep));
  };

  const summaryText = result?.map((r) => r.text).join(" ") ?? "";
  const beforeChars = Array.from(text).length;
  const afterChars = Array.from(summaryText).length;

  return (
    <div>
      <p className="yt-muted">{s.method}</p>
      <div className="yt-editor">
        <div className="yt-editor-toolbar">
          <Segmented<"count" | "ratio">
            aria-label={s.mode}
            value={mode}
            onChange={setMode}
            options={[
              { value: "count", label: s.modeCount },
              { value: "ratio", label: s.modeRatio },
            ]}
          />
          {mode === "count" ? (
            <input
              className="yt-input"
              type="number"
              min={1}
              max={10}
              value={count}
              onChange={(e) => setCount(e.target.value)}
              aria-label={s.modeCount}
              style={{ width: "90px" }}
            />
          ) : (
            <input
              className="yt-input"
              type="number"
              min={1}
              max={100}
              value={ratio}
              onChange={(e) => setRatio(e.target.value)}
              aria-label={s.modeRatio}
              style={{ width: "90px" }}
            />
          )}
          <Button variant="primary" onClick={run}>
            {s.run}
          </Button>
        </div>
        <div className="yt-editor-panes">
          <div className="yt-editor-pane">
            <label className="yt-label" htmlFor="yt-sm-text">
              {s.label}
            </label>
            <textarea
              id="yt-sm-text"
              className="yt-textarea"
              rows={10}
              value={text}
              placeholder={s.placeholder}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
          <div className="yt-editor-pane">
            <span className="yt-label" id="yt-sm-out-label">
              {s.summary}
            </span>
            <div role="region" aria-labelledby="yt-sm-out-label">
              {result === null ? null : result.length === 0 ? (
                <p className="yt-error" role="alert">
                  {s.empty}
                </p>
              ) : (
                <>
                  <div className="yt-card" style={{ lineHeight: 1.8 }}>
                    {summaryText}
                  </div>
                  <p className="yt-muted">
                    {s.stats(beforeChars, afterChars, result.length)} / {totalSentences}
                  </p>
                  <div className="yt-row" style={{ marginTop: "8px" }}>
                    <CopyButton locale={locale} text={summaryText} />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
