import { useEffect, useState } from "react";
import { localeTag, type Locale } from "@yunedia/i18n";

const STR = {
  en: {
    boxLabel: "Omikuji box — click to draw today's fortune",
    boxText: "OMIKUJI",
    draw: "Draw your fortune",
    drawing: "Drawing…",
    todayIs: "Today",
    rank: "Fortune",
    luckyColor: "Lucky color",
    luckyItem: "Lucky item",
    luckyNumber: "Lucky number",
    fixed: "Today's fortune is fixed — the same result all day. Come back tomorrow for a new one.",
    loading: "Preparing today's fortune…",
  },
  ja: {
    boxLabel: "おみくじの筒 — クリックして今日の運勢を引く",
    boxText: "おみくじ",
    draw: "おみくじを引く",
    drawing: "引いています…",
    todayIs: "今日",
    rank: "運勢",
    luckyColor: "ラッキーカラー",
    luckyItem: "ラッキーアイテム",
    luckyNumber: "ラッキーナンバー",
    fixed: "今日の運勢は1日中同じ結果です。また明日引いてください。",
    loading: "今日の運勢を用意しています…",
  },
  es: {
    boxLabel: "Caja de omikuji: haz clic para sacar tu fortuna de hoy",
    boxText: "OMIKUJI",
    draw: "Saca tu fortuna",
    drawing: "Sacando…",
    todayIs: "Hoy",
    rank: "Fortuna",
    luckyColor: "Color de la suerte",
    luckyItem: "Objeto de la suerte",
    luckyNumber: "Número de la suerte",
    fixed: "La fortuna de hoy es fija: el mismo resultado todo el día. Vuelve mañana para una nueva.",
    loading: "Preparando tu fortuna de hoy…",
  },
  fr: {
    boxLabel: "Boîte omikuji — cliquez pour tirer votre fortune du jour",
    boxText: "OMIKUJI",
    draw: "Tirez votre fortune",
    drawing: "Tirage…",
    todayIs: "Aujourd'hui",
    rank: "Fortune",
    luckyColor: "Couleur porte-bonheur",
    luckyItem: "Objet porte-bonheur",
    luckyNumber: "Numéro porte-bonheur",
    fixed: "La fortune du jour est fixe : le même résultat toute la journée. Revenez demain pour une nouvelle fortune.",
    loading: "Préparation de votre fortune du jour…",
  },
  de: {
    boxLabel: "Omikuji-Box — klicken, um dein heutiges Glück zu ziehen",
    boxText: "OMIKUJI",
    draw: "Ziehe dein Glück",
    drawing: "Ziehen…",
    todayIs: "Heute",
    rank: "Glück",
    luckyColor: "Glücksfarbe",
    luckyItem: "Glücksgegenstand",
    luckyNumber: "Glückszahl",
    fixed: "Das heutige Glück steht fest — den ganzen Tag dasselbe Ergebnis. Komm morgen für ein neues wieder.",
    loading: "Dein heutiges Glück wird vorbereitet…",
  },
  "pt-BR": {
    boxLabel: "Caixa de omikuji — clique para tirar sua sorte de hoje",
    boxText: "OMIKUJI",
    draw: "Tire sua sorte",
    drawing: "Tirando…",
    todayIs: "Hoje",
    rank: "Sorte",
    luckyColor: "Cor da sorte",
    luckyItem: "Item da sorte",
    luckyNumber: "Número da sorte",
    fixed: "A sorte de hoje é fixa — o mesmo resultado o dia todo. Volte amanhã para uma nova.",
    loading: "Preparando sua sorte de hoje…",
  },
  ko: {
    boxLabel: "오미쿠지 통 — 클릭해서 오늘의 운세를 뽑으세요",
    boxText: "오미쿠지",
    draw: "운세 뽑기",
    drawing: "뽑는 중…",
    todayIs: "오늘",
    rank: "운세",
    luckyColor: "행운의 색",
    luckyItem: "행운의 아이템",
    luckyNumber: "행운의 숫자",
    fixed: "오늘의 운세는 하루 종일 같은 결과로 고정됩니다. 내일 다시 뽑아 보세요.",
    loading: "오늘의 운세를 준비하고 있습니다…",
  },
  "zh-Hans": {
    boxLabel: "御神签筒 — 点击抽取今天的运势",
    boxText: "御神签",
    draw: "抽取运势",
    drawing: "抽取中…",
    todayIs: "今天",
    rank: "运势",
    luckyColor: "幸运颜色",
    luckyItem: "幸运物品",
    luckyNumber: "幸运数字",
    fixed: "今天的运势是固定的——全天都是同一个结果。明天再来抽新的吧。",
    loading: "正在准备今天的运势…",
  },
  "zh-Hant": {
    boxLabel: "御神籤筒 — 點擊抽取今天的運勢",
    boxText: "御神籤",
    draw: "抽取運勢",
    drawing: "抽取中…",
    todayIs: "今天",
    rank: "運勢",
    luckyColor: "幸運顏色",
    luckyItem: "幸運物品",
    luckyNumber: "幸運數字",
    fixed: "今天的運勢是固定的——全天都是同一個結果。明天再來抽新的吧。",
    loading: "正在準備今天的運勢…",
  },
  hi: {
    boxLabel: "ओमिकुजी बॉक्स — आज का भाग्य निकालने के लिए क्लिक करें",
    boxText: "ओमिकुजी",
    draw: "अपना भाग्य निकालें",
    drawing: "निकाला जा रहा है…",
    todayIs: "आज",
    rank: "भाग्य",
    luckyColor: "भाग्यशाली रंग",
    luckyItem: "भाग्यशाली वस्तु",
    luckyNumber: "भाग्यशाली संख्या",
    fixed: "आज का भाग्य तय है — पूरे दिन एक ही परिणाम। नए भाग्य के लिए कल फिर आएं।",
    loading: "आज का भाग्य तैयार किया जा रहा है…",
  },
  ar: {
    boxLabel: "صندوق الأوميکوجي — انقر لسحب حظك اليوم",
    boxText: "أوميکوجي",
    draw: "اسحب حظك",
    drawing: "جارٍ السحب…",
    todayIs: "اليوم",
    rank: "الحظ",
    luckyColor: "لون الحظ",
    luckyItem: "غرض الحظ",
    luckyNumber: "رقم الحظ",
    fixed: "حظ اليوم ثابت — النتيجة نفسها طوال اليوم. عد غدًا للحصول على حظ جديد.",
    loading: "جارٍ تجهيز حظك لليوم…",
  },
  id: {
    boxLabel: "Kotak omikuji — klik untuk mengambil ramalan hari ini",
    boxText: "OMIKUJI",
    draw: "Ambil ramalanmu",
    drawing: "Mengambil…",
    todayIs: "Hari ini",
    rank: "Ramalan",
    luckyColor: "Warna keberuntungan",
    luckyItem: "Benda keberuntungan",
    luckyNumber: "Angka keberuntungan",
    fixed: "Ramalan hari ini tetap — hasil yang sama sepanjang hari. Kembali besok untuk ramalan baru.",
    loading: "Menyiapkan ramalan hari ini…",
  },
} as const;

/** Weighted ranks, best to worst. Weights sum to 100. */
const RANKS = [
  { en: "Excellent luck", ja: "大吉", es: "Suerte excelente", fr: "Excellente chance", de: "Großes Glück", "pt-BR": "Sorte excelente", ko: "대길", "zh-Hans": "大吉", "zh-Hant": "大吉", hi: "अत्यंत शुभ", ar: "حظ عظيم", id: "Sangat beruntung", weight: 10 },
  { en: "Good luck", ja: "中吉", es: "Buena suerte", fr: "Bonne chance", de: "Mittleres Glück", "pt-BR": "Boa sorte", ko: "중길", "zh-Hans": "中吉", "zh-Hant": "中吉", hi: "शुभ", ar: "حظ جيد", id: "Beruntung", weight: 15 },
  { en: "Fair luck", ja: "小吉", es: "Suerte regular", fr: "Chance moyenne", de: "Kleines Glück", "pt-BR": "Sorte razoável", ko: "소길", "zh-Hans": "小吉", "zh-Hant": "小吉", hi: "सामान्य शुभ", ar: "حظ لا بأس به", id: "Agak beruntung", weight: 15 },
  { en: "Luck", ja: "吉", es: "Suerte", fr: "Chance", de: "Glück", "pt-BR": "Sorte", ko: "길", "zh-Hans": "吉", "zh-Hant": "吉", hi: "शुभ संकेत", ar: "حظ", id: "Cukup beruntung", weight: 25 },
  { en: "Uncertain luck", ja: "末吉", es: "Suerte incierta", fr: "Chance incertaine", de: "Ungewisses Glück", "pt-BR": "Sorte incerta", ko: "말길", "zh-Hans": "末吉", "zh-Hant": "末吉", hi: "अनिश्चित भाग्य", ar: "حظ غير مؤكد", id: "Sedikit beruntung", weight: 15 },
  { en: "Bad luck", ja: "凶", es: "Mala suerte", fr: "Malchance", de: "Pech", "pt-BR": "Azar", ko: "흉", "zh-Hans": "凶", "zh-Hant": "凶", hi: "अशुभ", ar: "حظ سيئ", id: "Sial", weight: 12 },
  { en: "Terrible luck", ja: "大凶", es: "Suerte terrible", fr: "Terrible malchance", de: "Großes Pech", "pt-BR": "Azar terrível", ko: "대흉", "zh-Hans": "大凶", "zh-Hant": "大凶", hi: "अत्यंत अशुभ", ar: "حظ فظيع", id: "Sangat sial", weight: 8 },
] as const;

const COLORS = [
  { en: "red", ja: "赤", es: "rojo", fr: "rouge", de: "Rot", "pt-BR": "vermelho", ko: "빨간색", "zh-Hans": "红色", "zh-Hant": "紅色", hi: "लाल", ar: "أحمر", id: "merah", hex: "#dc2626" },
  { en: "blue", ja: "青", es: "azul", fr: "bleu", de: "Blau", "pt-BR": "azul", ko: "파란색", "zh-Hans": "蓝色", "zh-Hant": "藍色", hi: "नीला", ar: "أزرق", id: "biru", hex: "#2563eb" },
  { en: "green", ja: "緑", es: "verde", fr: "vert", de: "Grün", "pt-BR": "verde", ko: "초록색", "zh-Hans": "绿色", "zh-Hant": "綠色", hi: "हरा", ar: "أخضر", id: "hijau", hex: "#16a34a" },
  { en: "gold", ja: "金色", es: "dorado", fr: "doré", de: "Gold", "pt-BR": "dourado", ko: "금색", "zh-Hans": "金色", "zh-Hant": "金色", hi: "सुनहरा", ar: "ذهبي", id: "emas", hex: "#d4a017" },
  { en: "silver", ja: "銀色", es: "plateado", fr: "argenté", de: "Silber", "pt-BR": "prateado", ko: "은색", "zh-Hans": "银色", "zh-Hant": "銀色", hi: "चांदी जैसा", ar: "فضي", id: "perak", hex: "#c0c0c0" },
  { en: "purple", ja: "紫", es: "morado", fr: "violet", de: "Lila", "pt-BR": "roxo", ko: "보라색", "zh-Hans": "紫色", "zh-Hant": "紫色", hi: "बैंगनी", ar: "بنفسجي", id: "ungu", hex: "#7c3aed" },
  { en: "pink", ja: "ピンク", es: "rosa", fr: "rose", de: "Rosa", "pt-BR": "rosa", ko: "분홍색", "zh-Hans": "粉色", "zh-Hant": "粉色", hi: "गुलाबी", ar: "وردي", id: "merah muda", hex: "#ec4899" },
  { en: "orange", ja: "オレンジ", es: "naranja", fr: "orange", de: "Orange", "pt-BR": "laranja", ko: "주황색", "zh-Hans": "橙色", "zh-Hant": "橙色", hi: "नारंगी", ar: "برتقالي", id: "oranye", hex: "#f97316" },
  { en: "white", ja: "白", es: "blanco", fr: "blanc", de: "Weiß", "pt-BR": "branco", ko: "흰색", "zh-Hans": "白色", "zh-Hant": "白色", hi: "सफेद", ar: "أبيض", id: "putih", hex: "#f1f5f9" },
  { en: "teal", ja: "青緑", es: "verde azulado", fr: "sarcelle", de: "Petrol", "pt-BR": "verde-azulado", ko: "청록색", "zh-Hans": "蓝绿色", "zh-Hant": "藍綠色", hi: "टील", ar: "أخضر مزرق", id: "hijau kebiruan", hex: "#0d9488" },
] as const;

const ITEMS = [
  { en: "an umbrella", ja: "傘", es: "un paraguas", fr: "un parapluie", de: "ein Regenschirm", "pt-BR": "um guarda-chuva", ko: "우산", "zh-Hans": "一把雨伞", "zh-Hant": "一把雨傘", hi: "एक छाता", ar: "مظلة", id: "payung" },
  { en: "a book", ja: "本", es: "un libro", fr: "un livre", de: "ein Buch", "pt-BR": "um livro", ko: "책", "zh-Hans": "一本书", "zh-Hant": "一本書", hi: "एक किताब", ar: "كتاب", id: "buku" },
  { en: "a pen", ja: "ペン", es: "un bolígrafo", fr: "un stylo", de: "ein Stift", "pt-BR": "uma caneta", ko: "펜", "zh-Hans": "一支笔", "zh-Hant": "一支筆", hi: "एक कलम", ar: "قلم", id: "pulpen" },
  { en: "a handkerchief", ja: "ハンカチ", es: "un pañuelo", fr: "un mouchoir", de: "ein Taschentuch", "pt-BR": "um lenço", ko: "손수건", "zh-Hans": "一块手帕", "zh-Hant": "一塊手帕", hi: "एक रुमाल", ar: "منديل", id: "sapu tangan" },
  { en: "a keychain", ja: "キーホルダー", es: "un llavero", fr: "un porte-clés", de: "ein Schlüsselanhänger", "pt-BR": "um chaveiro", ko: "키링", "zh-Hans": "一个钥匙扣", "zh-Hant": "一個鑰匙圈", hi: "एक चाबी का छल्ला", ar: "سلسلة مفاتيح", id: "gantungan kunci" },
  { en: "a coin purse", ja: "小銭入れ", es: "un monedero", fr: "un porte-monnaie", de: "ein Portemonnaie", "pt-BR": "um porta-moedas", ko: "동전 지갑", "zh-Hans": "一个零钱包", "zh-Hant": "一個零錢包", hi: "एक सिक्कों वाला बटुआ", ar: "محفظة نقود", id: "dompet koin" },
  { en: "a notebook", ja: "ノート", es: "un cuaderno", fr: "un carnet", de: "ein Notizbuch", "pt-BR": "um caderno", ko: "노트", "zh-Hans": "一个笔记本", "zh-Hant": "一本筆記本", hi: "एक नोटबुक", ar: "دفتر ملاحظات", id: "buku catatan" },
  { en: "a scarf", ja: "マフラー", es: "una bufanda", fr: "une écharpe", de: "ein Schal", "pt-BR": "um cachecol", ko: "머플러", "zh-Hans": "一条围巾", "zh-Hant": "一條圍巾", hi: "एक स्कार्फ", ar: "وشاح", id: "syal" },
  { en: "a water bottle", ja: "水筒", es: "una botella de agua", fr: "une gourde", de: "eine Trinkflasche", "pt-BR": "uma garrafa de água", ko: "물병", "zh-Hans": "一个水杯", "zh-Hant": "一個水杯", hi: "एक पानी की बोतल", ar: "زجاجة ماء", id: "botol minum" },
  { en: "a hair tie", ja: "ヘアゴム", es: "una goma para el pelo", fr: "un élastique à cheveux", de: "ein Haargummi", "pt-BR": "um elástico de cabelo", ko: "머리끈", "zh-Hans": "一个发圈", "zh-Hant": "一個髮圈", hi: "एक हेयर टाई", ar: "ربطة شعر", id: "ikat rambut" },
  { en: "a sticker", ja: "シール", es: "una pegatina", fr: "un autocollant", de: "ein Aufkleber", "pt-BR": "um adesivo", ko: "스티커", "zh-Hans": "一张贴纸", "zh-Hant": "一張貼紙", hi: "एक स्टिकर", ar: "ملصق", id: "stiker" },
  { en: "a postcard", ja: "ポストカード", es: "una postal", fr: "une carte postale", de: "eine Postkarte", "pt-BR": "um cartão-postal", ko: "엽서", "zh-Hans": "一张明信片", "zh-Hant": "一張明信片", hi: "एक पोस्टकार्ड", ar: "بطاقة بريدية", id: "kartu pos" },
  { en: "a houseplant", ja: "観葉植物", es: "una planta de interior", fr: "une plante d'intérieur", de: "eine Zimmerpflanze", "pt-BR": "uma planta de interior", ko: "화분", "zh-Hans": "一盆绿植", "zh-Hant": "一盆室內植物", hi: "एक इनडोर पौधा", ar: "نبتة منزلية", id: "tanaman hias" },
  { en: "a candle", ja: "キャンドル", es: "una vela", fr: "une bougie", de: "eine Kerze", "pt-BR": "uma vela", ko: "양초", "zh-Hans": "一支蜡烛", "zh-Hant": "一支蠟燭", hi: "एक मोमबत्ती", ar: "شمعة", id: "lilin" },
  { en: "a tote bag", ja: "トートバッグ", es: "una bolsa de tela", fr: "un sac fourre-tout", de: "eine Stofftasche", "pt-BR": "uma ecobag", ko: "토트백", "zh-Hans": "一个托特包", "zh-Hant": "一個托特包", hi: "एक टोट बैग", ar: "حقيبة قماشية", id: "tas jinjing" },
  { en: "headphones", ja: "ヘッドホン", es: "unos auriculares", fr: "un casque audio", de: "Kopfhörer", "pt-BR": "fones de ouvido", ko: "헤드폰", "zh-Hans": "一副耳机", "zh-Hant": "一副耳機", hi: "हेडफ़ोन", ar: "سماعات رأس", id: "headphone" },
] as const;

interface DailyFortune {
  dateLabel: string;
  rankIndex: number;
  colorIndex: number;
  itemIndex: number;
  number: number;
}

/** FNV-1a 32-bit string hash. */
function hashString(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32: small deterministic PRNG, used only for the daily fortune. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function todaysFortune(locale: Locale): DailyFortune {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const key = `${y}-${m}-${d}`;
  const rand = mulberry32(hashString(`yunedia-fortune:${key}`));
  // Fixed draw order: rank, color, item, number — so the result is stable.
  const roll = rand() * 100;
  let acc = 0;
  let rankIndex = RANKS.length - 1;
  for (let i = 0; i < RANKS.length; i++) {
    acc += RANKS[i]?.weight ?? 0;
    if (roll < acc) {
      rankIndex = i;
      break;
    }
  }
  const colorIndex = Math.floor(rand() * COLORS.length);
  const itemIndex = Math.floor(rand() * ITEMS.length);
  const number = 1 + Math.floor(rand() * 99);
  const dateLabel = now.toLocaleDateString(localeTag(locale), {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });
  return { dateLabel, rankIndex, colorIndex, itemIndex, number };
}

type Stage = "idle" | "shaking" | "revealed";

interface Props {
  locale: Locale;
}

export default function Fortune({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  // Computed on the client from the visitor's local date: the static page
  // is prerendered, so the date must not be baked in at build time.
  const [fortune, setFortune] = useState<DailyFortune | null>(null);
  const [stage, setStage] = useState<Stage>("idle");

  useEffect(() => {
    setFortune(todaysFortune(locale));
  }, [locale]);

  const draw = () => {
    if (stage !== "idle" || !fortune) return;
    setStage("shaking");
    setTimeout(() => setStage("revealed"), 900);
  };

  if (!fortune) return <p className="yt-muted">{s.loading}</p>;

  const rank = RANKS[fortune.rankIndex] ?? RANKS[3];
  const color = COLORS[fortune.colorIndex] ?? COLORS[0];
  const item = ITEMS[fortune.itemIndex] ?? ITEMS[0];

  return (
    <div>
      <style>{`@keyframes yt-omikuji-shake { 0%,100% { transform: rotate(0deg); } 20% { transform: rotate(-7deg); } 40% { transform: rotate(6deg); } 60% { transform: rotate(-5deg); } 80% { transform: rotate(4deg); } }`}</style>
      <p className="yt-muted">{s.todayIs}: {fortune.dateLabel}</p>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem", marginTop: "0.5rem" }}>
        <button
          type="button"
          onClick={draw}
          disabled={stage !== "idle"}
          aria-label={s.boxLabel}
          style={{
            width: "130px",
            height: "190px",
            borderRadius: "14px",
            border: "3px solid #92400e",
            background: "linear-gradient(160deg, #b45309, #92400e 60%, #78350f)",
            color: "#fef3c7",
            fontSize: "1.3rem",
            fontWeight: 700,
            writingMode: "vertical-rl",
            letterSpacing: "0.35em",
            cursor: stage === "idle" ? "pointer" : "default",
            animation: stage === "shaking" ? "yt-omikuji-shake 0.18s linear infinite" : undefined,
          }}
        >
          {s.boxText}
        </button>
        {stage === "idle" && (
          <span className="yt-muted">{s.draw}</span>
        )}
        {stage === "shaking" && <span role="status">{s.drawing}</span>}
        {stage === "revealed" && (
          <div
            className="yt-card"
            role="status"
            style={{ maxWidth: "420px", width: "100%", textAlign: "center", padding: "1.25rem" }}
          >
            <p className="yt-muted" style={{ margin: 0 }}>{s.rank}</p>
            <p style={{ fontSize: "3rem", fontWeight: 800, margin: "0.25rem 0 1rem" }}>
              {rank?.[locale] ?? rank?.en}
            </p>
            <table className="yt-table" style={{ textAlign: "left" }}>
              <tbody>
                <tr>
                  <th>{s.luckyColor}</th>
                  <td>
                    <span
                      aria-hidden="true"
                      style={{
                        display: "inline-block",
                        width: "14px",
                        height: "14px",
                        borderRadius: "50%",
                        background: color?.hex,
                        border: "1px solid var(--yt-border)",
                        marginRight: "0.4rem",
                        verticalAlign: "middle",
                      }}
                    />
                    {color?.[locale] ?? color?.en}
                  </td>
                </tr>
                <tr>
                  <th>{s.luckyItem}</th>
                  <td>{item?.[locale] ?? item?.en}</td>
                </tr>
                <tr>
                  <th>{s.luckyNumber}</th>
                  <td>{fortune.number}</td>
                </tr>
              </tbody>
            </table>
            <p className="yt-muted" style={{ margin: "1rem 0 0" }}>{s.fixed}</p>
          </div>
        )}
      </div>
    </div>
  );
}
