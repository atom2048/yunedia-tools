import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";

type EncodingName = "cl100k_base" | "o200k_base";
type EncodeFn = (text: string) => number[];

type CounterKind =
  | { type: "exact"; encoding: EncodingName }
  | { type: "estimate"; divisor: number };

const COUNTERS: Record<string, CounterKind> = {
  "gpt-4o": { type: "exact", encoding: "o200k_base" },
  "gpt-4o-mini": { type: "exact", encoding: "o200k_base" },
  "gpt-4": { type: "exact", encoding: "cl100k_base" },
  "gpt-3.5": { type: "exact", encoding: "cl100k_base" },
  claude: { type: "estimate", divisor: 3.6 },
  gemini: { type: "estimate", divisor: 4 },
  llama: { type: "estimate", divisor: 4 },
  mistral: { type: "estimate", divisor: 4 },
};

// The gpt-tokenizer BPE tables are large (~1.5 MB per encoding), so they are
// loaded on demand via dynamic import: only the encoding for the currently
// selected model is ever fetched, and nothing is downloaded until the user
// actually counts something (or picks an exact model). Promises are cached
// per encoding so switching back and forth does not re-download.
const encoderPromises = new Map<EncodingName, Promise<EncodeFn>>();

function loadEncoder(encoding: EncodingName): Promise<EncodeFn> {
  let pending = encoderPromises.get(encoding);
  if (!pending) {
    pending = (
      encoding === "o200k_base"
        ? import("gpt-tokenizer/encoding/o200k_base")
        : import("gpt-tokenizer/encoding/cl100k_base")
    ).then((m) => m.encode as EncodeFn);
    encoderPromises.set(encoding, pending);
  }
  return pending;
}

// Base display names. Estimate models get a localized "(…)" suffix from
// STR.estimateSuffix at render time; exact models carry the encoding name.
const MODEL_LABELS: Record<string, string> = {
  "gpt-4o": "GPT-4o (o200k_base)",
  "gpt-4o-mini": "GPT-4o mini (o200k_base)",
  "gpt-4": "GPT-4 (cl100k_base)",
  "gpt-3.5": "GPT-3.5 Turbo (cl100k_base)",
  claude: "Claude",
  gemini: "Gemini",
  llama: "Llama",
  mistral: "Mistral",
};

const STR = {
  en: {
    label: "Text to count",
    placeholder: "Paste or type the text you want to count…",
    model: "Model / tokenizer",
    tokens: "Tokens",
    characters: "Characters",
    words: "Words",
    exact: "EXACT",
    estimate: "ESTIMATE",
    estimateSuffix: "estimate",
    exactNote: (encoding: string) =>
      `Counted exactly with the ${encoding} encoding (the same tokenizer these models use), via gpt-tokenizer, entirely in your browser.`,
    estimateNote: (divisor: number) =>
      `This provider does not publish a browser tokenizer for these models, so this is an estimate: characters ÷ ${divisor}, rounded. The real count can differ, especially for code, numbers and non-English text.`,
    cjkNote:
      "Note: Japanese and other CJK text usually costs more tokens per character than English, because each character (or part of it) tends to become its own token. Try the exact GPT counters above with Japanese text to see the difference.",
    empty: "Enter some text to see the count.",
    loading: "Loading the tokenizer…",
  },
  ja: {
    label: "数えるテキスト",
    placeholder: "数えたいテキストを貼り付けるか入力…",
    model: "モデル / トークナイザー",
    tokens: "トークン数",
    characters: "文字数",
    words: "単語数",
    exact: "正確な値",
    estimate: "推定値",
    estimateSuffix: "推定値",
    exactNote: (encoding: string) =>
      `これらのモデルが使う ${encoding} エンコーディングで、gpt-tokenizer を使いブラウザ内で正確に数えた値。`,
    estimateNote: (divisor: number) =>
      `このプロバイダーはブラウザ用トークナイザーを公開していないため推定値：文字数 ÷ ${divisor}（四捨五入）。コード、数字、英語以外のテキストでは実際の値とずれやすい。`,
    cjkNote:
      "注意：日本語などの CJK テキストは、1文字（またはその一部）がほぼ1トークンになるため、英語より文字あたりのトークン数が多くなりがち。上部の GPT 向け正確カウンターに日本語を入れて違いを確認できる。",
    empty: "テキストを入力すると数が表示される。",
    loading: "トークナイザーを読み込み中…",
  },
  es: {
    label: "Texto a contar",
    placeholder: "Pega o escribe el texto que quieres contar…",
    model: "Modelo / tokenizador",
    tokens: "Tokens",
    characters: "Caracteres",
    words: "Palabras",
    exact: "EXACTO",
    estimate: "ESTIMACIÓN",
    estimateSuffix: "estimación",
    exactNote: (encoding: string) =>
      `Contado con exactitud con la codificación ${encoding} (el mismo tokenizador que usan estos modelos), mediante gpt-tokenizer, íntegramente en tu navegador.`,
    estimateNote: (divisor: number) =>
      `Este proveedor no publica un tokenizador para navegador para estos modelos, así que esto es una estimación: caracteres ÷ ${divisor}, redondeado. El recuento real puede diferir, sobre todo con código, números y texto en idiomas distintos del inglés.`,
    cjkNote:
      "Nota: el texto japonés y otros textos CJK suelen costar más tokens por carácter que el inglés, porque cada carácter (o parte de él) tiende a convertirse en un token propio. Prueba los contadores exactos de GPT de arriba con texto en japonés para ver la diferencia.",
    empty: "Escribe algún texto para ver el recuento.",
    loading: "Cargando el tokenizador…",
  },
  fr: {
    label: "Texte à compter",
    placeholder: "Collez ou saisissez le texte à compter…",
    model: "Modèle / tokenizer",
    tokens: "Tokens",
    characters: "Caractères",
    words: "Mots",
    exact: "EXACT",
    estimate: "ESTIMATION",
    estimateSuffix: "estimation",
    exactNote: (encoding: string) =>
      `Compté exactement avec l’encodage ${encoding} (le même tokenizer que celui utilisé par ces modèles), via gpt-tokenizer, entièrement dans votre navigateur.`,
    estimateNote: (divisor: number) =>
      `Ce fournisseur ne publie pas de tokenizer pour navigateur pour ces modèles : il s’agit donc d’une estimation — nombre de caractères ÷ ${divisor}, arrondi. Le nombre réel peut différer, surtout pour le code, les nombres et les textes non anglais.`,
    cjkNote:
      "Remarque : le japonais et les autres textes CJK coûtent généralement plus de tokens par caractère que l’anglais, car chaque caractère (ou une partie) tend à devenir un token à part entière. Essayez les compteurs GPT exacts ci-dessus avec du texte japonais pour voir la différence.",
    empty: "Saisissez du texte pour voir le nombre de tokens.",
    loading: "Chargement du tokenizer…",
  },
  de: {
    label: "Zu zählender Text",
    placeholder: "Füge den Text ein oder tippe ihn ein, den du zählen möchtest…",
    model: "Modell / Tokenizer",
    tokens: "Tokens",
    characters: "Zeichen",
    words: "Wörter",
    exact: "EXAKT",
    estimate: "SCHÄTZUNG",
    estimateSuffix: "Schätzung",
    exactNote: (encoding: string) =>
      `Exakt gezählt mit der Kodierung ${encoding} (derselbe Tokenizer, den diese Modelle verwenden), über gpt-tokenizer, vollständig in deinem Browser.`,
    estimateNote: (divisor: number) =>
      `Dieser Anbieter veröffentlicht keinen Browser-Tokenizer für diese Modelle, daher ist dies eine Schätzung: Zeichen ÷ ${divisor}, gerundet. Der tatsächliche Wert kann abweichen, besonders bei Code, Zahlen und nicht-englischem Text.`,
    cjkNote:
      "Hinweis: Japanischer und anderer CJK-Text kostet in der Regel mehr Tokens pro Zeichen als Englisch, weil jedes Zeichen (oder ein Teil davon) meist zu einem eigenen Token wird. Probiere die exakten GPT-Zähler oben mit japanischem Text aus, um den Unterschied zu sehen.",
    empty: "Gib Text ein, um die Anzahl zu sehen.",
    loading: "Tokenizer wird geladen…",
  },
  "pt-BR": {
    label: "Texto para contar",
    placeholder: "Cole ou digite o texto que você quer contar…",
    model: "Modelo / tokenizador",
    tokens: "Tokens",
    characters: "Caracteres",
    words: "Palavras",
    exact: "EXATO",
    estimate: "ESTIMATIVA",
    estimateSuffix: "estimativa",
    exactNote: (encoding: string) =>
      `Contado com exatidão usando a codificação ${encoding} (o mesmo tokenizador usado por esses modelos), via gpt-tokenizer, inteiramente no seu navegador.`,
    estimateNote: (divisor: number) =>
      `Este provedor não publica um tokenizador para navegador para esses modelos, então isto é uma estimativa: caracteres ÷ ${divisor}, arredondado. A contagem real pode ser diferente, especialmente em código, números e textos que não estejam em inglês.`,
    cjkNote:
      "Observação: textos em japonês e outros textos CJK costumam custar mais tokens por caractere do que o inglês, porque cada caractere (ou parte dele) tende a se tornar um token próprio. Experimente os contadores exatos de GPT acima com texto em japonês para ver a diferença.",
    empty: "Digite algum texto para ver a contagem.",
    loading: "Carregando o tokenizador…",
  },
  ko: {
    label: "셀 텍스트",
    placeholder: "세려는 텍스트를 붙여넣거나 입력하세요…",
    model: "모델 / 토크나이저",
    tokens: "토큰 수",
    characters: "문자 수",
    words: "단어 수",
    exact: "정확한 값",
    estimate: "추정값",
    estimateSuffix: "추정",
    exactNote: (encoding: string) =>
      `${encoding} 인코딩(이 모델들이 사용하는 바로 그 토크나이저)으로 gpt-tokenizer를 이용해 브라우저 안에서 정확히 센 값입니다.`,
    estimateNote: (divisor: number) =>
      `이 제공업체는 해당 모델용 브라우저 토크나이저를 공개하지 않으므로 추정값입니다: 문자 수 ÷ ${divisor}(반올림). 실제 개수는 특히 코드, 숫자, 영어가 아닌 텍스트에서 다를 수 있습니다.`,
    cjkNote:
      "참고: 일본어 등 CJK 텍스트는 문자(또는 그 일부)가 각각 하나의 토큰이 되는 경향이 있어, 영어보다 문자당 토큰 수가 많아지기 쉽습니다. 위의 GPT용 정확한 카운터에 일본어 텍스트를 넣어 차이를 확인해 보세요.",
    empty: "텍스트를 입력하면 개수가 표시됩니다.",
    loading: "토크나이저를 불러오는 중…",
  },
  "zh-Hans": {
    label: "要计数的文本",
    placeholder: "粘贴或输入要计数的文本…",
    model: "模型 / 分词器",
    tokens: "Token 数",
    characters: "字符数",
    words: "词数",
    exact: "精确值",
    estimate: "估算值",
    estimateSuffix: "估算",
    exactNote: (encoding: string) =>
      `使用 ${encoding} 编码（即这些模型所用的同一分词器），通过 gpt-tokenizer 完全在浏览器中精确计数。`,
    estimateNote: (divisor: number) =>
      `该提供商未发布这些模型的浏览器分词器，因此这是估算值：字符数 ÷ ${divisor}，四舍五入。实际计数可能不同，尤其是代码、数字和非英文文本。`,
    cjkNote:
      "注意：日语等 CJK 文本通常比英语每字符消耗更多 token，因为每个字符（或其一部分）往往会成为一个独立的 token。可以用上方的 GPT 精确计数器输入日语文本来查看差异。",
    empty: "输入文本后即可看到计数。",
    loading: "正在加载分词器…",
  },
  "zh-Hant": {
    label: "要計數的文字",
    placeholder: "貼上或輸入要計數的文字…",
    model: "模型 / 分詞器",
    tokens: "Token 數",
    characters: "字元數",
    words: "詞數",
    exact: "精確值",
    estimate: "估算值",
    estimateSuffix: "估算",
    exactNote: (encoding: string) =>
      `使用 ${encoding} 編碼（即這些模型所用的同一個分詞器），透過 gpt-tokenizer 完全在瀏覽器中精確計數。`,
    estimateNote: (divisor: number) =>
      `此提供者未發布這些模型的瀏覽器分詞器，因此這是估算值：字元數 ÷ ${divisor}，四捨五入。實際計數可能不同，尤其是程式碼、數字和非英文文字。`,
    cjkNote:
      "注意：日語等 CJK 文字通常比英語每字元消耗更多 token，因為每個字元（或其一部分）往往會成為一個獨立的 token。可以用上方的 GPT 精確計數器輸入日語文字來查看差異。",
    empty: "輸入文字後即可看到計數。",
    loading: "正在載入分詞器…",
  },
  hi: {
    label: "गिनने वाला टेक्स्ट",
    placeholder: "जो टेक्स्ट गिनना है उसे पेस्ट करें या टाइप करें…",
    model: "मॉडल / टोकनाइज़र",
    tokens: "टोकन",
    characters: "वर्ण",
    words: "शब्द",
    exact: "सटीक",
    estimate: "अनुमान",
    estimateSuffix: "अनुमान",
    exactNote: (encoding: string) =>
      `${encoding} एन्कोडिंग (वही टोकनाइज़र जो ये मॉडल उपयोग करते हैं) के साथ, gpt-tokenizer द्वारा, पूरी तरह आपके ब्राउज़र में सटीक गिनती की गई है।`,
    estimateNote: (divisor: number) =>
      `यह प्रदाता इन मॉडलों के लिए ब्राउज़र टोकनाइज़र प्रकाशित नहीं करता, इसलिए यह एक अनुमान है: वर्ण ÷ ${divisor}, पूर्णांकित। वास्तविक गिनती अलग हो सकती है, विशेषकर कोड, संख्याओं और गैर-अंग्रेज़ी टेक्स्ट में।`,
    cjkNote:
      "ध्यान दें: जापानी और अन्य CJK टेक्स्ट में आमतौर पर अंग्रेज़ी की तुलना में प्रति वर्ण अधिक टोकन लगते हैं, क्योंकि प्रत्येक वर्ण (या उसका भाग) अपना अलग टोकन बन जाता है। अंतर देखने के लिए ऊपर दिए गए सटीक GPT काउंटरों में जापानी टेक्स्ट डालकर देखें।",
    empty: "गिनती देखने के लिए कुछ टेक्स्ट दर्ज करें।",
    loading: "टोकनाइज़र लोड हो रहा है…",
  },
  ar: {
    label: "النص المراد عدّه",
    placeholder: "الصق النص الذي تريد عدّه أو اكتبه…",
    model: "النموذج / أداة الترميز",
    tokens: "الرموز (Tokens)",
    characters: "الأحرف",
    words: "الكلمات",
    exact: "دقيق",
    estimate: "تقديري",
    estimateSuffix: "تقديري",
    exactNote: (encoding: string) =>
      `تم العد بدقة باستخدام ترميز ${encoding} (نفس أداة الترميز التي تستخدمها هذه النماذج)، عبر gpt-tokenizer، بالكامل داخل متصفحك.`,
    estimateNote: (divisor: number) =>
      `لا ينشر هذا المزوّد أداة ترميز للمتصفح لهذه النماذج، لذا فهذه قيمة تقديرية: عدد الأحرف ÷ ${divisor}، مع التقريب. قد يختلف العدد الحقيقي، خاصة مع الشيفرات والأرقام والنصوص غير الإنجليزية.`,
    cjkNote:
      "ملاحظة: عادةً ما تستهلك النصوص اليابانية ونصوص CJK الأخرى رموزًا أكثر لكل حرف مقارنة بالإنجليزية، لأن كل حرف (أو جزءًا منه) يميل إلى أن يصبح رمزًا مستقلًا. جرّب عدّادات GPT الدقيقة أعلاه مع نص ياباني لترى الفرق.",
    empty: "أدخل بعض النص لعرض العدد.",
    loading: "جارٍ تحميل أداة الترميز…",
  },
  id: {
    label: "Teks yang dihitung",
    placeholder: "Tempel atau ketik teks yang ingin Anda hitung…",
    model: "Model / tokenizer",
    tokens: "Token",
    characters: "Karakter",
    words: "Kata",
    exact: "TEPAT",
    estimate: "PERKIRAAN",
    estimateSuffix: "perkiraan",
    exactNote: (encoding: string) =>
      `Dihitung secara tepat dengan encoding ${encoding} (tokenizer yang sama yang digunakan model-model ini), melalui gpt-tokenizer, sepenuhnya di browser Anda.`,
    estimateNote: (divisor: number) =>
      `Penyedia ini tidak menerbitkan tokenizer browser untuk model-model ini, jadi ini adalah perkiraan: karakter ÷ ${divisor}, dibulatkan. Jumlah sebenarnya dapat berbeda, terutama untuk kode, angka, dan teks non-Inggris.`,
    cjkNote:
      "Catatan: teks Jepang dan teks CJK lainnya biasanya membutuhkan lebih banyak token per karakter daripada bahasa Inggris, karena setiap karakter (atau sebagiannya) cenderung menjadi token tersendiri. Coba penghitung GPT yang tepat di atas dengan teks Jepang untuk melihat perbedaannya.",
    empty: "Masukkan teks untuk melihat jumlahnya.",
    loading: "Memuat tokenizer…",
  },
} as const;

export default function TokenCounter({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [text, setText] = useState("");
  const [model, setModel] = useState<string>("gpt-4o");
  // The encode function for the encoding that has finished loading, if any.
  const [loaded, setLoaded] = useState<{ encoding: EncodingName; encode: EncodeFn } | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  const counter = COUNTERS[model] ?? (COUNTERS["gpt-4o"] as CounterKind);
  const neededEncoding = counter.type === "exact" ? counter.encoding : null;
  const encodeReady = neededEncoding !== null && loaded?.encoding === neededEncoding;

  // Load the selected model's encoding only once it is actually needed:
  // when there is text to count. Nothing is fetched for a passive page view.
  useEffect(() => {
    if (neededEncoding === null || text.length === 0 || encodeReady) return;
    let cancelled = false;
    loadEncoder(neededEncoding)
      .then((encode) => {
        if (!cancelled) setLoaded({ encoding: neededEncoding, encode });
      })
      .catch(() => {
        // Drop the failed promise so a later attempt can retry, and retry
        // once automatically; after that the loading message stays until
        // the user changes the model or the text.
        encoderPromises.delete(neededEncoding);
        if (!cancelled && loadAttempt < 1) setLoadAttempt((a) => a + 1);
      });
    return () => {
      cancelled = true;
    };
  }, [neededEncoding, text.length > 0, encodeReady, loadAttempt]);

  const result = useMemo(() => {
    const chars = Array.from(text).length;
    const words = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
    let tokens: number | null = null;
    if (text.length > 0) {
      if (counter.type === "exact") {
        tokens =
          loaded?.encoding === counter.encoding ? loaded.encode(text).length : null;
      } else {
        tokens = Math.round(chars / counter.divisor);
      }
    }
    return { counter, chars, words, tokens };
  }, [text, counter, loaded]);

  const handleModelChange = (id: string) => {
    setModel(id);
    // Picking an exact model is itself the point of need: warm its encoding
    // so the count is ready as soon as text is entered.
    const next = COUNTERS[id];
    if (next?.type === "exact") void loadEncoder(next.encoding).catch(() => {});
  };

  return (
    <div>
      <label className="yt-label" htmlFor="yt-tc-model">
        {s.model}
      </label>
      <select
        id="yt-tc-model"
        className="yt-select"
        value={model}
        onChange={(e) => handleModelChange(e.target.value)}
      >
        {Object.keys(COUNTERS).map((id) => (
          <option key={id} value={id}>
            {COUNTERS[id]?.type === "estimate"
              ? `${MODEL_LABELS[id]} (${s.estimateSuffix})`
              : MODEL_LABELS[id]}
          </option>
        ))}
      </select>

      <label className="yt-label" htmlFor="yt-tc-text" style={{ marginTop: "16px" }}>
        {s.label}
      </label>
      <textarea
        id="yt-tc-text"
        className="yt-textarea"
        rows={8}
        value={text}
        placeholder={s.placeholder}
        onChange={(e) => setText(e.target.value)}
      />

      {text.length === 0 ? (
        <p className="yt-muted">{s.empty}</p>
      ) : result.tokens === null ? (
        <p className="yt-muted">{s.loading}</p>
      ) : (
        <>
          <div className="yt-grid" style={{ marginTop: "16px" }}>
            <div className="yt-card">
              <div className="yt-muted">{s.tokens}</div>
              <div className="yt-big-display">{result.tokens.toLocaleString()}</div>
              <span className="yt-badge">
                {result.counter.type === "exact" ? s.exact : s.estimate}
              </span>
            </div>
            <div className="yt-card">
              <div className="yt-muted">{s.characters}</div>
              <div className="yt-big-display">{result.chars.toLocaleString()}</div>
            </div>
            <div className="yt-card">
              <div className="yt-muted">{s.words}</div>
              <div className="yt-big-display">{result.words.toLocaleString()}</div>
            </div>
          </div>
          <p className="yt-muted" style={{ marginTop: "12px" }}>
            {result.counter.type === "exact"
              ? s.exactNote(result.counter.encoding)
              : s.estimateNote(result.counter.divisor)}
          </p>
          <p className="yt-muted">{s.cjkNote}</p>
        </>
      )}
    </div>
  );
}
