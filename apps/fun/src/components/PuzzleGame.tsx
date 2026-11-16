import { useEffect, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import type { Locale } from "@yunedia/i18n";
import { randomInt } from "../lib/random";

const STR = {
  en: {
    size: "Puzzle size",
    shuffle: "Shuffle",
    moves: "Moves",
    time: "Time",
    best: "Best time",
    noBest: "No completed time yet at this size.",
    won: "Solved!",
    hint: "Click a tile next to the empty space, or focus the board and use the arrow keys. Arrow keys slide a tile into the empty space in that direction.",
  },
  ja: {
    size: "パズルの大きさ",
    shuffle: "シャッフル",
    moves: "手数",
    time: "時間",
    best: "ベストタイム",
    noBest: "この大きさではまだクリア記録がありません。",
    won: "完成！",
    hint: "空白の隣のタイルをクリックするか、盤面にフォーカスして矢印キーで操作できます。矢印キーはその方向へタイルを空白へ滑らせます。",
  },
  es: {
    size: "Tamaño del rompecabezas",
    shuffle: "Mezclar",
    moves: "Movimientos",
    time: "Tiempo",
    best: "Mejor tiempo",
    noBest: "Aún no hay tiempo registrado en este tamaño.",
    won: "¡Resuelto!",
    hint: "Haz clic en una ficha junto al espacio vacío, o enfoca el tablero y usa las teclas de flecha. Las flechas deslizan una ficha hacia el espacio vacío en esa dirección.",
  },
  fr: {
    size: "Taille du puzzle",
    shuffle: "Mélanger",
    moves: "Coups",
    time: "Temps",
    best: "Meilleur temps",
    noBest: "Aucun temps terminé à cette taille pour le moment.",
    won: "Résolu !",
    hint: "Cliquez sur une tuile à côté de l'espace vide, ou cliquez sur le plateau pour le focaliser puis utilisez les flèches. Une flèche fait glisser une tuile dans l'espace vide dans cette direction.",
  },
  de: {
    size: "Puzzlegröße",
    shuffle: "Mischen",
    moves: "Züge",
    time: "Zeit",
    best: "Bestzeit",
    noBest: "Noch keine abgeschlossene Zeit bei dieser Größe.",
    won: "Gelöst!",
    hint: "Klicke auf ein Teil neben der Lücke oder fokussiere das Brett und nutze die Pfeiltasten. Die Pfeiltasten schieben ein Teil in dieser Richtung in die Lücke.",
  },
  "pt-BR": {
    size: "Tamanho do quebra-cabeça",
    shuffle: "Embaralhar",
    moves: "Jogadas",
    time: "Tempo",
    best: "Melhor tempo",
    noBest: "Nenhum tempo concluído neste tamanho ainda.",
    won: "Resolvido!",
    hint: "Clique em uma peça ao lado do espaço vazio ou foque o tabuleiro e use as setas. As setas deslizam uma peça para o espaço vazio naquela direção.",
  },
  ko: {
    size: "퍼즐 크기",
    shuffle: "섞기",
    moves: "횟수",
    time: "시간",
    best: "최고 기록",
    noBest: "이 크기에서는 아직 완료 기록이 없습니다.",
    won: "완성!",
    hint: "빈칸 옆 타일을 클릭하거나, 보드를 클릭해 포커스한 뒤 방향키로 조작할 수 있습니다. 방향키는 그 방향으로 타일을 빈칸에 밀어 넣습니다.",
  },
  "zh-Hans": {
    size: "拼图大小",
    shuffle: "打乱",
    moves: "步数",
    time: "时间",
    best: "最佳时间",
    noBest: "该大小下尚无完成时间记录。",
    won: "完成了！",
    hint: "点击空格旁边的滑块，或先点击棋盘使其获得焦点，再使用方向键。方向键会让滑块沿该方向滑入空格。",
  },
  "zh-Hant": {
    size: "拼圖大小",
    shuffle: "打亂",
    moves: "步數",
    time: "時間",
    best: "最佳時間",
    noBest: "此大小下尚無完成時間紀錄。",
    won: "完成了！",
    hint: "點擊空格旁邊的滑塊，或先點擊棋盤使其取得焦點，再使用方向鍵。方向鍵會讓滑塊沿該方向滑入空格。",
  },
  hi: {
    size: "पहेली का आकार",
    shuffle: "मिलाएं",
    moves: "चालें",
    time: "समय",
    best: "सर्वश्रेष्ठ समय",
    noBest: "इस आकार में अभी कोई पूर्ण समय नहीं है।",
    won: "हल हो गया!",
    hint: "खाली जगह के बगल वाली टाइल पर क्लिक करें, या बोर्ड पर फ़ोकस करके तीर कुंजियों का उपयोग करें। तीर कुंजियां किसी टाइल को उस दिशा में खाली जगह में खिसकाती हैं।",
  },
  ar: {
    size: "حجم اللغز",
    shuffle: "اخلط",
    moves: "الحركات",
    time: "الوقت",
    best: "أفضل وقت",
    noBest: "لا يوجد وقت مكتمل بهذا الحجم بعد.",
    won: "تم الحل!",
    hint: "انقر على بلاطة بجانب الفراغ، أو ركّز على اللوحة واستخدم مفاتيح الأسهم. مفاتيح الأسهم تُزلّق بلاطة إلى الفراغ في ذلك الاتجاه.",
  },
  id: {
    size: "Ukuran teka-teki",
    shuffle: "Acak",
    moves: "Langkah",
    time: "Waktu",
    best: "Waktu terbaik",
    noBest: "Belum ada waktu selesai pada ukuran ini.",
    won: "Selesai!",
    hint: "Klik ubin di samping ruang kosong, atau fokuskan papan dan gunakan tombol panah. Tombol panah menggeser ubin ke ruang kosong ke arah tersebut.",
  },
} as const;

const BEST_KEY = "yt-puzzlegame-best";

function solvedBoard(n: number): number[] {
  return [...Array.from({ length: n * n - 1 }, (_, i) => i + 1), 0];
}

function neighbors(index: number, n: number): number[] {
  const row = Math.floor(index / n);
  const col = index % n;
  const out: number[] = [];
  if (row > 0) out.push(index - n);
  if (row < n - 1) out.push(index + n);
  if (col > 0) out.push(index - 1);
  if (col < n - 1) out.push(index + 1);
  return out;
}

/**
 * Shuffle by making random valid moves from the solved state. The result
 * is solvable by construction (every move is reversible). If the walk
 * happens to end back at the solved board, keep walking.
 */
function shuffledBoard(n: number): number[] {
  const board = solvedBoard(n);
  let blank = n * n - 1;
  let prev = -1;
  const steps = 60 * n;
  for (let i = 0; i < steps || board.every((v, idx) => v === (idx + 1) % (n * n)); i++) {
    const options = neighbors(blank, n).filter((idx) => idx !== prev);
    const target = options[randomInt(options.length)] as number;
    board[blank] = board[target] as number;
    board[target] = 0;
    prev = blank;
    blank = target;
  }
  return board;
}

function loadBest(): Record<string, number> {
  try {
    const raw = localStorage.getItem(BEST_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return parsed as Record<string, number>;
    }
  } catch {
    // Ignore: best times are a nicety.
  }
  return {};
}

interface Props {
  locale: Locale;
}

export default function PuzzleGame({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  const [n, setN] = useState(3);
  const [board, setBoard] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);
  const [best, setBest] = useState<Record<string, number>>({});

  const solved = solvedBoard(n);
  const won = board.length > 0 && moves > 0 && board.every((v, i) => v === solved[i]);

  const deal = (size: number) => {
    setBoard(shuffledBoard(size));
    setMoves(0);
    setSeconds(0);
    setStarted(false);
  };

  useEffect(() => {
    setBest(loadBest());
    deal(3);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!started || won) return;
    const id = setInterval(() => setSeconds((v) => v + 1), 1000);
    return () => clearInterval(id);
  }, [started, won]);

  useEffect(() => {
    if (!won) return;
    setBest((prev) => {
      const key = String(n);
      if ((prev[key] ?? Infinity) <= seconds) return prev;
      const next = { ...prev, [key]: seconds };
      try {
        localStorage.setItem(BEST_KEY, JSON.stringify(next));
      } catch {
        // Storage unavailable.
      }
      return next;
    });
  }, [won, n, seconds]);

  const moveTile = (index: number) => {
    if (won) return;
    const blank = board.indexOf(0);
    if (!neighbors(blank, n).includes(index)) return;
    const next = [...board];
    next[blank] = board[index] as number;
    next[index] = 0;
    setBoard(next);
    setMoves((m) => m + 1);
    if (!started) setStarted(true);
  };

  /** Arrow keys slide a tile into the blank in the arrow's direction. */
  const onKeyDown = (e: ReactKeyboardEvent) => {
    const blank = board.indexOf(0);
    const row = Math.floor(blank / n);
    const col = blank % n;
    let target = -1;
    if (e.key === "ArrowUp" && row < n - 1) target = blank + n; // tile below slides up
    if (e.key === "ArrowDown" && row > 0) target = blank - n; // tile above slides down
    if (e.key === "ArrowLeft" && col < n - 1) target = blank + 1; // tile right slides left
    if (e.key === "ArrowRight" && col > 0) target = blank - 1; // tile left slides right
    if (target >= 0) {
      e.preventDefault();
      moveTile(target);
    }
  };

  const bestFor = best[String(n)];

  return (
    <div>
      <div className="yt-row">
        <div>
          <label className="yt-label" htmlFor="puzzle-size">{s.size}</label>
          <select id="puzzle-size" className="yt-select" value={n}
            onChange={(e) => {
              const size = Number(e.target.value);
              setN(size);
              deal(size);
            }}>
            <option value={3}>3 × 3</option>
            <option value={4}>4 × 4</option>
            <option value={5}>5 × 5</option>
          </select>
        </div>
        <button type="button" className="yt-btn yt-btn-primary" onClick={() => deal(n)}>
          {s.shuffle}
        </button>
        <span role="status">{s.moves}: <strong>{moves}</strong></span>
        <span role="status">{s.time}: <strong>{seconds}s</strong></span>
        <span className="yt-muted">{s.best}: {bestFor !== undefined ? `${bestFor}s` : s.noBest}</span>
      </div>
      {won && (
        <p className="yt-big-display" role="status" style={{ marginTop: "1rem" }}>
          {s.won} ({moves} {s.moves}, {seconds}s)
        </p>
      )}
      <div
        tabIndex={0}
        onKeyDown={onKeyDown}
        aria-label={s.hint}
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${n}, 1fr)`,
          gap: "0.4rem",
          maxWidth: "400px",
          marginTop: "1rem",
          outlineOffset: "4px",
        }}
      >
        {board.map((value, i) => {
          if (value === 0) return <div key={i} aria-hidden="true" />;
          const hue = Math.round((value / (n * n)) * 360);
          return (
            <button
              key={i}
              type="button"
              onClick={() => moveTile(i)}
              style={{
                aspectRatio: "1",
                fontSize: "1.4rem",
                fontWeight: 700,
                borderRadius: "10px",
                border: "2px solid var(--yt-border)",
                background: `linear-gradient(135deg, hsl(${hue} 70% 88%), hsl(${hue} 70% 76%))`,
                color: "#1f2937",
                cursor: "pointer",
              }}
            >
              {value}
            </button>
          );
        })}
      </div>
      <p className="yt-muted" style={{ marginTop: "0.75rem" }}>{s.hint}</p>
    </div>
  );
}
