import { useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";

const STR = {
  "en": {
    textA: "Text A",
    textB: "Text B",
    tfidf: "TF-IDF cosine",
    tfidfDesc: "Compares which words matter in each text, weighted by how distinctive they are. High when both texts use the same important words.",
    jaccard: "Jaccard (word sets)",
    jaccardDesc: "Shared distinct tokens divided by all distinct tokens. Ignores how often words repeat.",
    levenshtein: "Levenshtein similarity",
    levenshteinDesc: "1 − (edit distance ÷ longer length). Compares the raw character sequence, so word order and every character matter.",
    empty: "Enter text in both fields to compare them.",
    truncated: "Levenshtein uses at most 5,000 characters from each text.",
    tokenRule: "Token rule: if a text is mostly CJK characters it is split into character bigrams; otherwise it is split into lowercase words.",
  },
  "ja": {
    textA: "テキストA",
    textB: "テキストB",
    tfidf: "TF-IDF コサイン",
    tfidfDesc: "各テキストで「特徴的な語」がどれだけ共通するかを重みつきで比べる。重要な語が一致すると高くなる。",
    jaccard: "Jaccard（単語集合）",
    jaccardDesc: "共通する相異なるトークン数を、全体の相異なるトークン数で割ったもの。出現回数は無視する。",
    levenshtein: "レーベンシュタイン類似度",
    levenshteinDesc: "1 −（編集距離 ÷ 長い方の長さ）。生の文字列を比べるため、語順と全文字が影響する。",
    empty: "両方の欄にテキストを入力すると比較する。",
    truncated: "レーベンシュタインは各テキスト最大5,000文字までを使う。",
    tokenRule: "トークン化のルール：テキストの大半が CJK 文字なら文字バイグラムに分割し、そうでなければ小文字化した単語に分割する。",
  },
  "es": {
    textA: "Texto A",
    textB: "Texto B",
    tfidf: "Coseno TF-IDF",
    tfidfDesc: "Compara qué palabras importan en cada texto, ponderadas por lo distintivas que son. Es alto cuando ambos textos usan las mismas palabras importantes.",
    jaccard: "Jaccard (conjuntos de palabras)",
    jaccardDesc: "Tokens distintos compartidos divididos por todos los tokens distintos. Ignora cuántas veces se repiten las palabras.",
    levenshtein: "Similitud de Levenshtein",
    levenshteinDesc: "1 − (distancia de edición ÷ longitud mayor). Compara la secuencia de caracteres sin procesar, por lo que el orden de las palabras y cada carácter importan.",
    empty: "Introduce texto en ambos campos para compararlos.",
    truncated: "Levenshtein usa como máximo 5.000 caracteres de cada texto.",
    tokenRule: "Regla de tokens: si un texto es mayoritariamente caracteres CJK, se divide en bigramas de caracteres; de lo contrario, se divide en palabras en minúsculas.",
  },
  "fr": {
    textA: "Texte A",
    textB: "Texte B",
    tfidf: "Cosinus TF-IDF",
    tfidfDesc: "Compare les mots qui comptent dans chaque texte, pondérés par leur caractère distinctif. Élevé lorsque les deux textes utilisent les mêmes mots importants.",
    jaccard: "Jaccard (ensembles de mots)",
    jaccardDesc: "Jetons distincts partagés divisés par l'ensemble des jetons distincts. Ignore la fréquence de répétition des mots.",
    levenshtein: "Similarité de Levenshtein",
    levenshteinDesc: "1 − (distance d'édition ÷ longueur la plus longue). Compare la séquence brute de caractères, donc l'ordre des mots et chaque caractère comptent.",
    empty: "Saisissez du texte dans les deux champs pour les comparer.",
    truncated: "Levenshtein utilise au maximum 5 000 caractères de chaque texte.",
    tokenRule: "Règle de tokenisation : si un texte est majoritairement composé de caractères CJK, il est découpé en bigrammes de caractères ; sinon, il est découpé en mots en minuscules.",
  },
  "de": {
    textA: "Text A",
    textB: "Text B",
    tfidf: "TF-IDF-Kosinus",
    tfidfDesc: "Vergleicht, welche Wörter in jedem Text wichtig sind, gewichtet nach ihrer Unterscheidungskraft. Hoch, wenn beide Texte dieselben wichtigen Wörter verwenden.",
    jaccard: "Jaccard (Wortmengen)",
    jaccardDesc: "Gemeinsame unterschiedliche Token geteilt durch alle unterschiedlichen Token. Ignoriert, wie oft Wörter wiederholt werden.",
    levenshtein: "Levenshtein-Ähnlichkeit",
    levenshteinDesc: "1 − (Editierdistanz ÷ längere Länge). Vergleicht die reine Zeichenfolge, daher sind Wortreihenfolge und jedes Zeichen relevant.",
    empty: "Geben Sie Text in beide Felder ein, um sie zu vergleichen.",
    truncated: "Levenshtein verwendet höchstens 5.000 Zeichen aus jedem Text.",
    tokenRule: "Token-Regel: Wenn ein Text überwiegend aus CJK-Zeichen besteht, wird er in Zeichen-Bigramme aufgeteilt; andernfalls in kleingeschriebene Wörter.",
  },
  "pt-BR": {
    textA: "Texto A",
    textB: "Texto B",
    tfidf: "Cosseno TF-IDF",
    tfidfDesc: "Compara quais palavras importam em cada texto, ponderadas pelo quão distintivas elas são. Alto quando ambos os textos usam as mesmas palavras importantes.",
    jaccard: "Jaccard (conjuntos de palavras)",
    jaccardDesc: "Tokens distintos compartilhados divididos por todos os tokens distintos. Ignora quantas vezes as palavras se repetem.",
    levenshtein: "Similaridade de Levenshtein",
    levenshteinDesc: "1 − (distância de edição ÷ maior comprimento). Compara a sequência bruta de caracteres, portanto a ordem das palavras e cada caractere importam.",
    empty: "Insira texto nos dois campos para compará-los.",
    truncated: "Levenshtein usa no máximo 5.000 caracteres de cada texto.",
    tokenRule: "Regra de token: se um texto for majoritariamente caracteres CJK, ele é dividido em bigramas de caracteres; caso contrário, é dividido em palavras em minúsculas.",
  },
  "ko": {
    textA: "텍스트 A",
    textB: "텍스트 B",
    tfidf: "TF-IDF 코사인",
    tfidfDesc: "각 텍스트에서 어떤 단어가 중요한지를, 그 단어가 얼마나 특징적인지로 가중하여 비교합니다. 두 텍스트가 같은 중요한 단어를 사용할 때 높습니다.",
    jaccard: "Jaccard (단어 집합)",
    jaccardDesc: "공유된 서로 다른 토큰 수를 전체 서로 다른 토큰 수로 나눈 값입니다. 단어가 몇 번 반복되는지는 무시합니다.",
    levenshtein: "레벤슈타인 유사도",
    levenshteinDesc: "1 − (편집 거리 ÷ 더 긴 길이). 원시 문자 시퀀스를 비교하므로 단어 순서와 모든 문자가 영향을 미칩니다.",
    empty: "비교하려면 두 필드에 모두 텍스트를 입력하세요.",
    truncated: "레벤슈타인은 각 텍스트에서 최대 5,000자까지 사용합니다.",
    tokenRule: "토큰 규칙: 텍스트가 대부분 CJK 문자이면 문자 바이그램으로 나누고, 그렇지 않으면 소문자 단어로 나눕니다.",
  },
  "zh-Hans": {
    textA: "文本 A",
    textB: "文本 B",
    tfidf: "TF-IDF 余弦",
    tfidfDesc: "比较每个文本中哪些词语重要，并按其区分度加权。当两个文本使用相同的重要词语时数值较高。",
    jaccard: "Jaccard（词集合）",
    jaccardDesc: "共享的不同词元数除以所有不同词元数。忽略词语重复的次数。",
    levenshtein: "Levenshtein 相似度",
    levenshteinDesc: "1 −（编辑距离 ÷ 较长长度）。比较原始字符序列，因此词序和每个字符都很重要。",
    empty: "在两个字段中都输入文本以进行比较。",
    truncated: "Levenshtein 最多使用每个文本的 5,000 个字符。",
    tokenRule: "分词规则：如果文本主要是 CJK 字符，则拆分为字符二元组；否则拆分为小写单词。",
  },
  "zh-Hant": {
    textA: "文字 A",
    textB: "文字 B",
    tfidf: "TF-IDF 餘弦",
    tfidfDesc: "比較每個文字中哪些詞語重要，並依其區分度加權。當兩個文字使用相同的重要詞語時數值較高。",
    jaccard: "Jaccard（詞集合）",
    jaccardDesc: "共享的不同詞元數除以所有不同詞元數。忽略詞語重複的次數。",
    levenshtein: "Levenshtein 相似度",
    levenshteinDesc: "1 −（編輯距離 ÷ 較長長度）。比較原始字元序列，因此詞序和每個字元都很重要。",
    empty: "在兩個欄位中都輸入文字以進行比較。",
    truncated: "Levenshtein 最多使用每個文字的 5,000 個字元。",
    tokenRule: "分詞規則：如果文字主要是 CJK 字元，則拆分為字元二元組；否則拆分為小寫單詞。",
  },
  "hi": {
    textA: "पाठ A",
    textB: "पाठ B",
    tfidf: "TF-IDF कोसाइन",
    tfidfDesc: "तुलना करता है कि प्रत्येक पाठ में कौन से शब्द महत्वपूर्ण हैं, उनके विशिष्ट होने के आधार पर भारित। जब दोनों पाठ एक ही महत्वपूर्ण शब्दों का उपयोग करते हैं तो उच्च होता है।",
    jaccard: "Jaccard (शब्द समूह)",
    jaccardDesc: "साझा अलग-अलग टोकन को सभी अलग-अलग टोकन से विभाजित किया गया। शब्द कितनी बार दोहराए जाते हैं, इसे अनदेखा करता है।",
    levenshtein: "Levenshtein समानता",
    levenshteinDesc: "1 − (संपादन दूरी ÷ लंबी लंबाई)। कच्चे वर्ण क्रम की तुलना करता है, इसलिए शब्द क्रम और प्रत्येक वर्ण मायने रखता है।",
    empty: "तुलना करने के लिए दोनों फ़ील्ड में पाठ दर्ज करें।",
    truncated: "Levenshtein प्रत्येक पाठ से अधिकतम 5,000 वर्णों का उपयोग करता है।",
    tokenRule: "टोकन नियम: यदि कोई पाठ अधिकांशतः CJK वर्णों से बना है तो उसे वर्ण बाइग्राम में विभाजित किया जाता है; अन्यथा उसे लोअरकेस शब्दों में विभाजित किया जाता है।",
  },
  "ar": {
    textA: "النص A",
    textB: "النص B",
    tfidf: "جيب تمام TF-IDF",
    tfidfDesc: "يقارن الكلمات المهمة في كل نص، مرجحة بمدى تميزها. يكون مرتفعًا عندما يستخدم كلا النصين نفس الكلمات المهمة.",
    jaccard: "Jaccard (مجموعات الكلمات)",
    jaccardDesc: "الرموز المميزة المشتركة مقسومة على جميع الرموز المميزة. يتجاهل عدد مرات تكرار الكلمات.",
    levenshtein: "تشابه Levenshtein",
    levenshteinDesc: "1 − (مسافة التحرير ÷ الطول الأطول). يقارن تسلسل الأحرف الخام، لذا يهم ترتيب الكلمات وكل حرف.",
    empty: "أدخل نصًا في كلا الحقلين لمقارنتهما.",
    truncated: "يستخدم Levenshtein 5,000 حرف كحد أقصى من كل نص.",
    tokenRule: "قاعدة الرموز: إذا كان النص يتكون في معظمه من أحرف CJK، يتم تقسيمه إلى ثنائيات أحرف؛ وإلا يتم تقسيمه إلى كلمات بأحرف صغيرة.",
  },
  "id": {
    textA: "Teks A",
    textB: "Teks B",
    tfidf: "Kosinus TF-IDF",
    tfidfDesc: "Membandingkan kata mana yang penting di setiap teks, dibobotkan berdasarkan seberapa khas kata tersebut. Tinggi ketika kedua teks menggunakan kata penting yang sama.",
    jaccard: "Jaccard (himpunan kata)",
    jaccardDesc: "Token berbeda yang sama dibagi dengan semua token berbeda. Mengabaikan seberapa sering kata berulang.",
    levenshtein: "Kemiripan Levenshtein",
    levenshteinDesc: "1 − (jarak edit ÷ panjang yang lebih panjang). Membandingkan urutan karakter mentah, jadi urutan kata dan setiap karakter berpengaruh.",
    empty: "Masukkan teks di kedua bidang untuk membandingkannya.",
    truncated: "Levenshtein menggunakan maksimal 5.000 karakter dari setiap teks.",
    tokenRule: "Aturan token: jika teks sebagian besar berupa karakter CJK, teks dipecah menjadi bigram karakter; jika tidak, dipecah menjadi kata huruf kecil.",
  },
} as const;

function isCjk(ch: string): boolean {
  const code = ch.codePointAt(0) ?? 0;
  return (
    (code >= 0x3040 && code <= 0x30ff) || // hiragana + katakana
    (code >= 0x3400 && code <= 0x9fff) || // CJK ideographs
    (code >= 0xac00 && code <= 0xd7af) // hangul
  );
}

function tokenize(text: string): string[] {
  const chars = Array.from(text);
  if (chars.length === 0) return [];
  const cjkCount = chars.filter(isCjk).length;
  if (cjkCount / chars.length > 0.3) {
    const tokens: string[] = [];
    let run: string[] = [];
    const flush = () => {
      if (run.length === 1) tokens.push(run[0] as string);
      for (let i = 0; i + 1 < run.length; i++) {
        tokens.push((run[i] as string) + (run[i + 1] as string));
      }
      run = [];
    };
    for (const ch of chars) {
      if (isCjk(ch)) run.push(ch);
      else flush();
    }
    flush();
    return tokens;
  }
  return text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w !== "");
}

function tfidfCosine(a: string[], b: string[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const df = new Map<string, number>();
  for (const doc of [a, b]) {
    for (const t of new Set(doc)) df.set(t, (df.get(t) ?? 0) + 1);
  }
  const vector = (doc: string[]): Map<string, number> => {
    const tf = new Map<string, number>();
    for (const t of doc) tf.set(t, (tf.get(t) ?? 0) + 1);
    const v = new Map<string, number>();
    for (const [t, count] of tf) {
      const idf = Math.log(2 / (df.get(t) ?? 1)) + 1; // smoothed for a 2-doc corpus
      v.set(t, (count / doc.length) * idf);
    }
    return v;
  };
  const va = vector(a);
  const vb = vector(b);
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (const [t, x] of va) {
    na += x * x;
    const y = vb.get(t);
    if (y) dot += x * y;
  }
  for (const y of vb.values()) nb += y * y;
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

function jaccard(a: string[], b: string[]): number {
  const sa = new Set(a);
  const sb = new Set(b);
  if (sa.size === 0 && sb.size === 0) return 1;
  let inter = 0;
  for (const t of sa) if (sb.has(t)) inter++;
  return inter / (sa.size + sb.size - inter);
}

function levenshteinSimilarity(aRaw: string, bRaw: string): { value: number; truncated: boolean } {
  const a = Array.from(aRaw).slice(0, 5000);
  const b = Array.from(bRaw).slice(0, 5000);
  const truncated = Array.from(aRaw).length > 5000 || Array.from(bRaw).length > 5000;
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return { value: 1, truncated };
  let prev = new Array<number>(b.length + 1);
  let curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        (prev[j] as number) + 1,
        (curr[j - 1] as number) + 1,
        (prev[j - 1] as number) + cost,
      );
    }
    [prev, curr] = [curr, prev];
  }
  const distance = prev[b.length] as number;
  return { value: 1 - distance / maxLen, truncated };
}

export default function TextSimilarity({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [textA, setTextA] = useState("");
  const [textB, setTextB] = useState("");

  const result = useMemo(() => {
    if (textA.trim() === "" || textB.trim() === "") return null;
    const tokensA = tokenize(textA);
    const tokensB = tokenize(textB);
    const lev = levenshteinSimilarity(textA, textB);
    return {
      tfidf: tfidfCosine(tokensA, tokensB),
      jaccard: jaccard(tokensA, tokensB),
      levenshtein: lev.value,
      truncated: lev.truncated,
    };
  }, [textA, textB]);

  const metric = (label: string, desc: string, value: number) => (
    <div className="yt-card">
      <div className="yt-muted">{label}</div>
      <div className="yt-big-display">{(value * 100).toFixed(1)}%</div>
      <div
        style={{
          height: "8px",
          borderRadius: "4px",
          background: "var(--yt-primary, #2563eb)",
          width: `${Math.max(1, Math.round(value * 100))}%`,
          marginBottom: "8px",
        }}
      />
      <p className="yt-muted" style={{ margin: 0 }}>
        {desc}
      </p>
    </div>
  );

  return (
    <div>
      <div className="yt-editor">
        <div className="yt-editor-panes">
          <div className="yt-editor-pane">
            <label className="yt-label" htmlFor="yt-ts-a">
              {s.textA}
            </label>
            <textarea
              id="yt-ts-a"
              className="yt-textarea"
              rows={7}
              value={textA}
              onChange={(e) => setTextA(e.target.value)}
            />
          </div>
          <div className="yt-editor-pane">
            <label className="yt-label" htmlFor="yt-ts-b">
              {s.textB}
            </label>
            <textarea
              id="yt-ts-b"
              className="yt-textarea"
              rows={7}
              value={textB}
              onChange={(e) => setTextB(e.target.value)}
            />
          </div>
        </div>
      </div>
      {result === null ? (
        <p className="yt-muted">{s.empty}</p>
      ) : (
        <>
          <div className="yt-grid" style={{ marginTop: "16px" }}>
            {metric(s.tfidf, s.tfidfDesc, result.tfidf)}
            {metric(s.jaccard, s.jaccardDesc, result.jaccard)}
            {metric(s.levenshtein, s.levenshteinDesc, result.levenshtein)}
          </div>
          {result.truncated && <p className="yt-muted">{s.truncated}</p>}
        </>
      )}
      <p className="yt-muted">{s.tokenRule}</p>
    </div>
  );
}
