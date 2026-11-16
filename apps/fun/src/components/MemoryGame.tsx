import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { shuffle } from "../lib/random";

const STR = {
  en: {
    size: "Board size",
    newGame: "New game",
    moves: "Moves",
    time: "Time",
    best: "Best (fewest moves)",
    noBest: "No completed game yet at this size.",
    won: "You matched them all!",
    pairs: "pairs",
  },
  ja: {
    size: "盤面の大きさ",
    newGame: "新しいゲーム",
    moves: "手数",
    time: "時間",
    best: "ベスト（最少手数）",
    noBest: "この大きさではまだクリア記録がありません。",
    won: "全部そろいました！",
    pairs: "ペア",
  },
  es: {
    size: "Tamaño del tablero",
    newGame: "Nueva partida",
    moves: "Movimientos",
    time: "Tiempo",
    best: "Mejor (menos movimientos)",
    noBest: "Aún no hay partidas completadas en este tamaño.",
    won: "¡Las emparejaste todas!",
    pairs: "parejas",
  },
  fr: {
    size: "Taille du plateau",
    newGame: "Nouvelle partie",
    moves: "Coups",
    time: "Temps",
    best: "Record (moins de coups)",
    noBest: "Aucune partie terminée à cette taille pour le moment.",
    won: "Vous les avez toutes appariées !",
    pairs: "paires",
  },
  de: {
    size: "Spielfeldgröße",
    newGame: "Neues Spiel",
    moves: "Züge",
    time: "Zeit",
    best: "Rekord (wenigste Züge)",
    noBest: "Noch kein abgeschlossenes Spiel bei dieser Größe.",
    won: "Du hast alle Paare gefunden!",
    pairs: "Paare",
  },
  "pt-BR": {
    size: "Tamanho do tabuleiro",
    newGame: "Novo jogo",
    moves: "Jogadas",
    time: "Tempo",
    best: "Recorde (menos jogadas)",
    noBest: "Nenhum jogo concluído neste tamanho ainda.",
    won: "Você combinou todas!",
    pairs: "pares",
  },
  ko: {
    size: "보드 크기",
    newGame: "새 게임",
    moves: "횟수",
    time: "시간",
    best: "베스트 (최소 횟수)",
    noBest: "이 크기에서는 아직 완료한 게임이 없습니다.",
    won: "전부 맞혔습니다!",
    pairs: "쌍",
  },
  "zh-Hans": {
    size: "棋盘大小",
    newGame: "新游戏",
    moves: "步数",
    time: "时间",
    best: "最佳（最少步数）",
    noBest: "该大小下尚无完成记录。",
    won: "全部配对成功！",
    pairs: "对",
  },
  "zh-Hant": {
    size: "棋盤大小",
    newGame: "新遊戲",
    moves: "步數",
    time: "時間",
    best: "最佳（最少步數）",
    noBest: "此大小下尚無完成紀錄。",
    won: "全部配對成功！",
    pairs: "對",
  },
  hi: {
    size: "बोर्ड का आकार",
    newGame: "नया खेल",
    moves: "चालें",
    time: "समय",
    best: "सर्वश्रेष्ठ (सबसे कम चालें)",
    noBest: "इस आकार में अभी कोई खेल पूरा नहीं हुआ है।",
    won: "आपने सभी जोड़ियां मिला लीं!",
    pairs: "जोड़ियां",
  },
  ar: {
    size: "حجم اللوحة",
    newGame: "لعبة جديدة",
    moves: "الحركات",
    time: "الوقت",
    best: "الأفضل (أقل حركات)",
    noBest: "لا توجد لعبة مكتملة بهذا الحجم بعد.",
    won: "لقد طابقتها كلها!",
    pairs: "أزواج",
  },
  id: {
    size: "Ukuran papan",
    newGame: "Permainan baru",
    moves: "Langkah",
    time: "Waktu",
    best: "Terbaik (langkah paling sedikit)",
    noBest: "Belum ada permainan yang selesai pada ukuran ini.",
    won: "Kamu mencocokkan semuanya!",
    pairs: "pasang",
  },
} as const;

const EMOJIS = ["🍎", "🍌", "🍇", "🍓", "🍊", "🍉", "🍒", "🍑", "🥝", "🍍", "🦁", "🐶", "🐱", "🐼", "🦊"];

const SIZES = {
  "4x3": { cols: 4, pairs: 6, label: "4 × 3" },
  "4x4": { cols: 4, pairs: 8, label: "4 × 4" },
  "6x5": { cols: 6, pairs: 15, label: "6 × 5" },
} as const;

type SizeKey = keyof typeof SIZES;

interface CardState {
  emoji: string;
  matched: boolean;
}

const BEST_KEY = "yt-memorygame-best";

function loadBest(): Record<string, number> {
  try {
    const raw = localStorage.getItem(BEST_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return parsed as Record<string, number>;
    }
  } catch {
    // Ignore: best scores are a nicety.
  }
  return {};
}

interface Props {
  locale: Locale;
}

export default function MemoryGame({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  const [size, setSize] = useState<SizeKey>("4x4");
  const [deck, setDeck] = useState<CardState[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);
  const [best, setBest] = useState<Record<string, number>>({});
  const lockRef = useRef(false);

  const pairs = SIZES[size].pairs;
  const matchedCount = deck.filter((c) => c.matched).length / 2;
  const won = deck.length > 0 && matchedCount === pairs;

  const deal = (sz: SizeKey) => {
    const chosen = EMOJIS.slice(0, SIZES[sz].pairs);
    const cards = shuffle([...chosen, ...chosen]).map((emoji) => ({ emoji, matched: false }));
    setDeck(cards);
    setOpen([]);
    setMoves(0);
    setSeconds(0);
    setStarted(false);
    lockRef.current = false;
  };

  useEffect(() => {
    setBest(loadBest());
    deal("4x4");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!started || won) return;
    const id = setInterval(() => setSeconds((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [started, won]);

  useEffect(() => {
    if (!won) return;
    setBest((prev) => {
      if ((prev[size] ?? Infinity) <= moves) return prev;
      const next = { ...prev, [size]: moves };
      try {
        localStorage.setItem(BEST_KEY, JSON.stringify(next));
      } catch {
        // Storage unavailable.
      }
      return next;
    });
  }, [won, moves, size]);

  const flip = (index: number) => {
    if (lockRef.current || won) return;
    const card = deck[index];
    if (!card || card.matched || open.includes(index)) return;
    if (!started) setStarted(true);
    const nextOpen = [...open, index];
    setOpen(nextOpen);
    if (nextOpen.length === 2) {
      setMoves((n) => n + 1);
      const [a, b] = nextOpen as [number, number];
      if (deck[a]?.emoji === deck[b]?.emoji) {
        setDeck((d) => d.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c)));
        setOpen([]);
      } else {
        lockRef.current = true;
        setTimeout(() => {
          setOpen([]);
          lockRef.current = false;
        }, 750);
      }
    }
  };

  const bestFor = best[size];

  return (
    <div>
      <div className="yt-row">
        <div>
          <label className="yt-label" htmlFor="memory-size">{s.size}</label>
          <select id="memory-size" className="yt-select" value={size}
            onChange={(e) => {
              const sz = e.target.value as SizeKey;
              setSize(sz);
              deal(sz);
            }}>
            {(Object.keys(SIZES) as SizeKey[]).map((k) => (
              <option key={k} value={k}>{SIZES[k].label} ({SIZES[k].pairs} {s.pairs})</option>
            ))}
          </select>
        </div>
        <button type="button" className="yt-btn yt-btn-primary" onClick={() => deal(size)}>
          {s.newGame}
        </button>
        <span role="status">{s.moves}: <strong>{moves}</strong></span>
        <span role="status">{s.time}: <strong>{seconds}s</strong></span>
        <span className="yt-muted">{s.best}: {bestFor !== undefined ? bestFor : s.noBest}</span>
      </div>
      {won && (
        <p className="yt-big-display" role="status" style={{ marginTop: "1rem" }}>
          {s.won} ({moves} {s.moves}, {seconds}s)
        </p>
      )}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${SIZES[size].cols}, 1fr)`,
          gap: "0.5rem",
          maxWidth: size === "6x5" ? "560px" : "440px",
          marginTop: "1rem",
        }}
      >
        {deck.map((card, i) => {
          const faceUp = card.matched || open.includes(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => flip(i)}
              aria-label={faceUp ? card.emoji : "?"}
              aria-pressed={faceUp}
              style={{
                aspectRatio: "1",
                fontSize: "clamp(1.4rem, 5vw, 2.2rem)",
                borderRadius: "10px",
                border: "2px solid var(--yt-border)",
                background: card.matched
                  ? "var(--yt-accent-soft)"
                  : faceUp
                    ? "var(--yt-surface)"
                    : "var(--yt-accent)",
                color: "var(--yt-text)",
                cursor: faceUp ? "default" : "pointer",
                opacity: card.matched ? 0.75 : 1,
              }}
            >
              {faceUp ? card.emoji : "?"}
            </button>
          );
        })}
      </div>
    </div>
  );
}
