import { useEffect, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { shuffle } from "../lib/random";

const STR = {
  en: {
    higher: "Higher",
    lower: "Lower",
    current: "Current card",
    next: "Next card",
    streak: "Streak",
    best: "Best streak",
    remaining: "Cards left in deck",
    playAgain: "Play again",
    start: "Start",
    ruleTie: "Rule: if the next card has the same rank, you lose — a tie counts as a loss.",
    correct: (next: string, cur: string) => `Correct! ${next} against ${cur}.`,
    wrong: (next: string, cur: string) => `Wrong — ${next} against ${cur}. Game over.`,
    tie: (next: string) => `Tie — ${next}. A tie loses. Game over.`,
    reshuffled: "The deck ran out, so a fresh shuffled deck is in play.",
    gameOver: "Game over",
    finalStreak: "Final streak",
    guessPrompt: "Will the next card be higher or lower than the current card?",
  },
  ja: {
    higher: "高い",
    lower: "低い",
    current: "現在のカード",
    next: "次のカード",
    streak: "連続正解",
    best: "ベスト記録",
    remaining: "山札の残り",
    playAgain: "もう一度遊ぶ",
    start: "スタート",
    ruleTie: "ルール：次のカードが同じ数字の場合も負けになります（引き分けは負け）。",
    correct: (next: string, cur: string) => `正解！ ${next}（現在 ${cur}）。`,
    wrong: (next: string, cur: string) => `不正解 — ${next}（現在 ${cur}）。ゲームオーバー。`,
    tie: (next: string) => `引き分け — ${next}。引き分けは負けです。ゲームオーバー。`,
    reshuffled: "山札がなくなったので、新しい山札をシャッフルして続けます。",
    gameOver: "ゲームオーバー",
    finalStreak: "最終記録",
    guessPrompt: "次のカードは現在のカードより高い？低い？",
  },
  es: {
    higher: "Mayor",
    lower: "Menor",
    current: "Carta actual",
    next: "Carta siguiente",
    streak: "Racha",
    best: "Mejor racha",
    remaining: "Cartas que quedan en el mazo",
    playAgain: "Jugar de nuevo",
    start: "Empezar",
    ruleTie: "Regla: si la siguiente carta tiene el mismo valor, pierdes — un empate cuenta como derrota.",
    correct: (next: string, cur: string) => `¡Correcto! ${next} frente a ${cur}.`,
    wrong: (next: string, cur: string) => `Incorrecto — ${next} frente a ${cur}. Fin del juego.`,
    tie: (next: string) => `Empate — ${next}. Un empate pierde. Fin del juego.`,
    reshuffled: "El mazo se acabó, así que hay un mazo nuevo barajado en juego.",
    gameOver: "Fin del juego",
    finalStreak: "Racha final",
    guessPrompt: "¿La siguiente carta será mayor o menor que la actual?",
  },
  fr: {
    higher: "Plus haut",
    lower: "Plus bas",
    current: "Carte actuelle",
    next: "Carte suivante",
    streak: "Série",
    best: "Meilleure série",
    remaining: "Cartes restantes dans le paquet",
    playAgain: "Rejouer",
    start: "Commencer",
    ruleTie: "Règle : si la carte suivante a le même rang, vous perdez — une égalité compte comme une défaite.",
    correct: (next: string, cur: string) => `Correct ! ${next} contre ${cur}.`,
    wrong: (next: string, cur: string) => `Faux — ${next} contre ${cur}. Partie terminée.`,
    tie: (next: string) => `Égalité — ${next}. Une égalité perd. Partie terminée.`,
    reshuffled: "Le paquet était épuisé, un nouveau paquet mélangé est en jeu.",
    gameOver: "Partie terminée",
    finalStreak: "Série finale",
    guessPrompt: "La carte suivante sera-t-elle plus haute ou plus basse que la carte actuelle ?",
  },
  de: {
    higher: "Höher",
    lower: "Niedriger",
    current: "Aktuelle Karte",
    next: "Nächste Karte",
    streak: "Serie",
    best: "Beste Serie",
    remaining: "Verbleibende Karten im Stapel",
    playAgain: "Nochmal spielen",
    start: "Start",
    ruleTie: "Regel: Hat die nächste Karte denselben Rang, verlierst du — ein Gleichstand zählt als Niederlage.",
    correct: (next: string, cur: string) => `Richtig! ${next} gegen ${cur}.`,
    wrong: (next: string, cur: string) => `Falsch — ${next} gegen ${cur}. Spiel vorbei.`,
    tie: (next: string) => `Gleichstand — ${next}. Ein Gleichstand verliert. Spiel vorbei.`,
    reshuffled: "Der Stapel war leer, also ist ein frisch gemischter Stapel im Spiel.",
    gameOver: "Spiel vorbei",
    finalStreak: "Endserie",
    guessPrompt: "Wird die nächste Karte höher oder niedriger als die aktuelle Karte sein?",
  },
  "pt-BR": {
    higher: "Maior",
    lower: "Menor",
    current: "Carta atual",
    next: "Próxima carta",
    streak: "Sequência",
    best: "Melhor sequência",
    remaining: "Cartas restantes no baralho",
    playAgain: "Jogar de novo",
    start: "Começar",
    ruleTie: "Regra: se a próxima carta tiver o mesmo valor, você perde — um empate conta como derrota.",
    correct: (next: string, cur: string) => `Correto! ${next} contra ${cur}.`,
    wrong: (next: string, cur: string) => `Errado — ${next} contra ${cur}. Fim de jogo.`,
    tie: (next: string) => `Empate — ${next}. Um empate perde. Fim de jogo.`,
    reshuffled: "O baralho acabou, então um novo baralho embaralhado entrou em jogo.",
    gameOver: "Fim de jogo",
    finalStreak: "Sequência final",
    guessPrompt: "A próxima carta será maior ou menor que a carta atual?",
  },
  ko: {
    higher: "높다",
    lower: "낮다",
    current: "현재 카드",
    next: "다음 카드",
    streak: "연속 정답",
    best: "최고 기록",
    remaining: "덱에 남은 카드",
    playAgain: "다시 하기",
    start: "시작",
    ruleTie: "규칙: 다음 카드가 같은 숫자이면 패배합니다 — 무승부는 패배로 처리됩니다.",
    correct: (next: string, cur: string) => `정답! ${next} (현재 ${cur}).`,
    wrong: (next: string, cur: string) => `오답 — ${next} (현재 ${cur}). 게임 오버.`,
    tie: (next: string) => `무승부 — ${next}. 무승부는 패배입니다. 게임 오버.`,
    reshuffled: "덱이 다 떨어져서 새 덱을 섞어 계속합니다.",
    gameOver: "게임 오버",
    finalStreak: "최종 기록",
    guessPrompt: "다음 카드는 현재 카드보다 높을까요, 낮을까요?",
  },
  "zh-Hans": {
    higher: "更高",
    lower: "更低",
    current: "当前牌",
    next: "下一张牌",
    streak: "连对",
    best: "最佳连对",
    remaining: "牌堆剩余",
    playAgain: "再玩一次",
    start: "开始",
    ruleTie: "规则：如果下一张牌点数相同，你也会输——平局算负。",
    correct: (next: string, cur: string) => `答对了！${next} 对 ${cur}。`,
    wrong: (next: string, cur: string) => `答错了——${next} 对 ${cur}。游戏结束。`,
    tie: (next: string) => `平局——${next}。平局算负。游戏结束。`,
    reshuffled: "牌堆已抽完，已洗入一副新牌继续游戏。",
    gameOver: "游戏结束",
    finalStreak: "最终连对",
    guessPrompt: "下一张牌会比当前牌更高还是更低？",
  },
  "zh-Hant": {
    higher: "更高",
    lower: "更低",
    current: "目前牌",
    next: "下一張牌",
    streak: "連對",
    best: "最佳連對",
    remaining: "牌堆剩餘",
    playAgain: "再玩一次",
    start: "開始",
    ruleTie: "規則：如果下一張牌點數相同，你也會輸——平局算負。",
    correct: (next: string, cur: string) => `答對了！${next} 對 ${cur}。`,
    wrong: (next: string, cur: string) => `答錯了——${next} 對 ${cur}。遊戲結束。`,
    tie: (next: string) => `平局——${next}。平局算負。遊戲結束。`,
    reshuffled: "牌堆已抽完，已洗入一副新牌繼續遊戲。",
    gameOver: "遊戲結束",
    finalStreak: "最終連對",
    guessPrompt: "下一張牌會比目前牌更高還是更低？",
  },
  hi: {
    higher: "ऊंचा",
    lower: "नीचा",
    current: "मौजूदा कार्ड",
    next: "अगला कार्ड",
    streak: "लगातार सही",
    best: "सर्वश्रेष्ठ क्रम",
    remaining: "डेक में बचे कार्ड",
    playAgain: "फिर से खेलें",
    start: "शुरू करें",
    ruleTie: "नियम: यदि अगले कार्ड का रैंक समान हो तो आप हारते हैं — टाई को हार माना जाता है।",
    correct: (next: string, cur: string) => `सही! ${next} बनाम ${cur}।`,
    wrong: (next: string, cur: string) => `गलत — ${next} बनाम ${cur}। खेल समाप्त।`,
    tie: (next: string) => `टाई — ${next}। टाई हार होती है। खेल समाप्त।`,
    reshuffled: "डेक खत्म हो गया था, इसलिए एक नया फेंटा हुआ डेक खेल में है।",
    gameOver: "खेल समाप्त",
    finalStreak: "अंतिम क्रम",
    guessPrompt: "क्या अगला कार्ड मौजूदा कार्ड से ऊंचा होगा या नीचा?",
  },
  ar: {
    higher: "أعلى",
    lower: "أدنى",
    current: "البطاقة الحالية",
    next: "البطاقة التالية",
    streak: "السلسلة",
    best: "أفضل سلسلة",
    remaining: "البطاقات المتبقية في المجموعة",
    playAgain: "العب مجددًا",
    start: "ابدأ",
    ruleTie: "القاعدة: إذا كانت البطاقة التالية بنفس الرتبة، تخسر — التعادل يُحسب خسارة.",
    correct: (next: string, cur: string) => `صحيح! ${next} مقابل ${cur}.`,
    wrong: (next: string, cur: string) => `خطأ — ${next} مقابل ${cur}. انتهت اللعبة.`,
    tie: (next: string) => `تعادل — ${next}. التعادل يخسر. انتهت اللعبة.`,
    reshuffled: "نفدت المجموعة، لذا دخلت مجموعة جديدة مخلوطة إلى اللعب.",
    gameOver: "انتهت اللعبة",
    finalStreak: "السلسلة النهائية",
    guessPrompt: "هل ستكون البطاقة التالية أعلى أم أدنى من البطاقة الحالية؟",
  },
  id: {
    higher: "Lebih tinggi",
    lower: "Lebih rendah",
    current: "Kartu saat ini",
    next: "Kartu berikutnya",
    streak: "Beruntun",
    best: "Rekor beruntun",
    remaining: "Kartu tersisa di dek",
    playAgain: "Main lagi",
    start: "Mulai",
    ruleTie: "Aturan: jika kartu berikutnya memiliki peringkat yang sama, kamu kalah — hasil seri dihitung sebagai kekalahan.",
    correct: (next: string, cur: string) => `Benar! ${next} melawan ${cur}.`,
    wrong: (next: string, cur: string) => `Salah — ${next} melawan ${cur}. Permainan selesai.`,
    tie: (next: string) => `Seri — ${next}. Hasil seri kalah. Permainan selesai.`,
    reshuffled: "Dek habis, jadi dek baru yang sudah dikocok dimainkan.",
    gameOver: "Permainan selesai",
    finalStreak: "Rekor akhir",
    guessPrompt: "Apakah kartu berikutnya akan lebih tinggi atau lebih rendah dari kartu saat ini?",
  },
} as const;

const SUITS = ["♠", "♥", "♦", "♣"] as const;
const BEST_KEY = "yt-cardgame-best";

interface Card {
  rank: number; // 2..14 (11 J, 12 Q, 13 K, 14 A)
  suit: number; // index into SUITS
}

function rankLabel(rank: number): string {
  if (rank === 11) return "J";
  if (rank === 12) return "Q";
  if (rank === 13) return "K";
  if (rank === 14) return "A";
  return String(rank);
}

function cardName(card: Card): string {
  return `${SUITS[card.suit]} ${rankLabel(card.rank)}`;
}

function freshDeck(): Card[] {
  const cards: Card[] = [];
  for (let suit = 0; suit < 4; suit++) {
    for (let rank = 2; rank <= 14; rank++) cards.push({ rank, suit });
  }
  return shuffle(cards);
}

function loadBest(): number {
  try {
    const raw = localStorage.getItem(BEST_KEY);
    const n = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isInteger(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

function CardView({ card, label }: { card: Card; label: string }) {
  const red = card.suit === 1 || card.suit === 2;
  return (
    <div style={{ textAlign: "center" }}>
      <div
        style={{
          width: "110px",
          height: "154px",
          borderRadius: "12px",
          border: "2px solid var(--yt-border)",
          background: "var(--yt-surface)",
          color: red ? "var(--yt-danger)" : "var(--yt-text)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.25rem",
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
        }}
      >
        <span style={{ fontSize: "2.2rem", fontWeight: 700 }}>{rankLabel(card.rank)}</span>
        <span style={{ fontSize: "2rem" }}>{SUITS[card.suit]}</span>
      </div>
      <p className="yt-muted" style={{ margin: "0.4rem 0 0" }}>{label}</p>
    </div>
  );
}

interface Props {
  locale: Locale;
}

export default function CardGame({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  const [deck, setDeck] = useState<Card[]>([]);
  const [current, setCurrent] = useState<Card | null>(null);
  const [lastDrawn, setLastDrawn] = useState<Card | null>(null);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [over, setOver] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const startGame = () => {
    const d = freshDeck();
    setCurrent(d[0] ?? null);
    setDeck(d.slice(1));
    setLastDrawn(null);
    setStreak(0);
    setOver(false);
    setMessage(null);
  };

  useEffect(() => {
    setBest(loadBest());
    startGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const recordStreak = (value: number) => {
    setBest((prev) => {
      if (value <= prev) return prev;
      try {
        localStorage.setItem(BEST_KEY, String(value));
      } catch {
        // Storage unavailable.
      }
      return value;
    });
  };

  const guess = (higher: boolean) => {
    if (over || !current) return;
    let pool = deck;
    let note: string | null = null;
    if (pool.length === 0) {
      pool = freshDeck();
      note = s.reshuffled;
    }
    const next = pool[0] as Card;
    const rest = pool.slice(1);
    setLastDrawn(next);
    setDeck(rest);
    if (next.rank === current.rank) {
      recordStreak(streak);
      setOver(true);
      setMessage(s.tie(cardName(next)));
      return;
    }
    const isHigher = next.rank > current.rank;
    if (isHigher === higher) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      recordStreak(nextStreak);
      setCurrent(next);
      setMessage([note, s.correct(cardName(next), cardName(current))].filter(Boolean).join(" "));
    } else {
      recordStreak(streak);
      setOver(true);
      setMessage(s.wrong(cardName(next), cardName(current)));
    }
  };

  return (
    <div>
      <p className="yt-muted">{s.ruleTie}</p>
      <div className="yt-row" role="status">
        <span>{s.streak}: <strong>{streak}</strong></span>
        <span>{s.best}: <strong>{best}</strong></span>
        <span>{s.remaining}: <strong>{deck.length}</strong></span>
      </div>
      <div className="yt-row" style={{ marginTop: "1rem", alignItems: "flex-start", gap: "2rem" }}>
        {current && <CardView card={current} label={s.current} />}
        {lastDrawn && <CardView card={lastDrawn} label={s.next} />}
      </div>
      {message && <p role="status" style={{ marginTop: "1rem" }}>{message}</p>}
      {over ? (
        <div style={{ marginTop: "0.5rem" }}>
          <p className="yt-big-display" style={{ margin: "0 0 0.5rem" }}>
            {s.gameOver} — {s.finalStreak}: {streak}
          </p>
          <button type="button" className="yt-btn yt-btn-primary" onClick={startGame}>
            {s.playAgain}
          </button>
        </div>
      ) : (
        <div style={{ marginTop: "0.5rem" }}>
          <p>{s.guessPrompt}</p>
          <div className="yt-row">
            <button type="button" className="yt-btn yt-btn-primary" onClick={() => guess(true)}>
              {s.higher} ↑
            </button>
            <button type="button" className="yt-btn yt-btn-primary" onClick={() => guess(false)}>
              {s.lower} ↓
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
