import { useState, type CSSProperties } from "react";
import type { Locale } from "@yunedia/i18n";
import { randomInt } from "../lib/random";

const STR = {
  en: {
    flip: "Flip",
    flipping: "Flipping…",
    heads: "Heads",
    tails: "Tails",
    headsCount: "Heads",
    tailsCount: "Tails",
    streak: "Current streak",
    reset: "Reset counts",
    noFlips: "No flips yet this session.",
    result: "Result",
    faceHeads: "H",
    faceTails: "T",
  },
  ja: {
    flip: "投げる",
    flipping: "投げています…",
    heads: "表",
    tails: "裏",
    headsCount: "表",
    tailsCount: "裏",
    streak: "現在の連続",
    reset: "カウントをリセット",
    noFlips: "このセッションではまだ投げていません。",
    result: "結果",
    faceHeads: "表",
    faceTails: "裏",
  },
  es: {
    flip: "Lanzar",
    flipping: "Lanzando…",
    heads: "Cara",
    tails: "Sello",
    headsCount: "Cara",
    tailsCount: "Sello",
    streak: "Racha actual",
    reset: "Restablecer conteo",
    noFlips: "Aún no hay lanzamientos en esta sesión.",
    result: "Resultado",
    faceHeads: "C",
    faceTails: "S",
  },
  fr: {
    flip: "Lancer",
    flipping: "Lancement…",
    heads: "Pile",
    tails: "Face",
    headsCount: "Pile",
    tailsCount: "Face",
    streak: "Série en cours",
    reset: "Réinitialiser les compteurs",
    noFlips: "Aucun lancer pour le moment dans cette session.",
    result: "Résultat",
    faceHeads: "P",
    faceTails: "F",
  },
  de: {
    flip: "Werfen",
    flipping: "Wirft…",
    heads: "Kopf",
    tails: "Zahl",
    headsCount: "Kopf",
    tailsCount: "Zahl",
    streak: "Aktuelle Serie",
    reset: "Zähler zurücksetzen",
    noFlips: "Noch keine Würfe in dieser Sitzung.",
    result: "Ergebnis",
    faceHeads: "K",
    faceTails: "Z",
  },
  "pt-BR": {
    flip: "Jogar",
    flipping: "Jogando…",
    heads: "Cara",
    tails: "Coroa",
    headsCount: "Cara",
    tailsCount: "Coroa",
    streak: "Sequência atual",
    reset: "Redefinir contagem",
    noFlips: "Nenhuma jogada nesta sessão ainda.",
    result: "Resultado",
    faceHeads: "Ca",
    faceTails: "Co",
  },
  ko: {
    flip: "던지기",
    flipping: "던지는 중…",
    heads: "앞면",
    tails: "뒷면",
    headsCount: "앞면",
    tailsCount: "뒷면",
    streak: "현재 연속 기록",
    reset: "횟수 초기화",
    noFlips: "이번 세션에서는 아직 던지지 않았습니다.",
    result: "결과",
    faceHeads: "앞",
    faceTails: "뒤",
  },
  "zh-Hans": {
    flip: "抛掷",
    flipping: "抛掷中…",
    heads: "正面",
    tails: "反面",
    headsCount: "正面",
    tailsCount: "反面",
    streak: "当前连续次数",
    reset: "重置计数",
    noFlips: "本次会话还没有抛掷过。",
    result: "结果",
    faceHeads: "正",
    faceTails: "反",
  },
  "zh-Hant": {
    flip: "拋擲",
    flipping: "拋擲中…",
    heads: "正面",
    tails: "反面",
    headsCount: "正面",
    tailsCount: "反面",
    streak: "目前連續次數",
    reset: "重置計數",
    noFlips: "本次工作階段還沒有拋擲過。",
    result: "結果",
    faceHeads: "正",
    faceTails: "反",
  },
  hi: {
    flip: "उछालें",
    flipping: "उछाल रहे हैं…",
    heads: "चित",
    tails: "पट",
    headsCount: "चित",
    tailsCount: "पट",
    streak: "वर्तमान सिलसिला",
    reset: "गिनती रीसेट करें",
    noFlips: "इस सत्र में अभी तक कोई उछाल नहीं।",
    result: "परिणाम",
    faceHeads: "चि",
    faceTails: "पट",
  },
  ar: {
    flip: "اقلب",
    flipping: "جارٍ القلب…",
    heads: "الصورة",
    tails: "الكتابة",
    headsCount: "الصورة",
    tailsCount: "الكتابة",
    streak: "السلسلة الحالية",
    reset: "إعادة تعيين العدد",
    noFlips: "لا قذفات بعد في هذه الجلسة.",
    result: "النتيجة",
    faceHeads: "ص",
    faceTails: "ك",
  },
  id: {
    flip: "Lempar",
    flipping: "Melempar…",
    heads: "Gambar",
    tails: "Angka",
    headsCount: "Gambar",
    tailsCount: "Angka",
    streak: "Rangkaian saat ini",
    reset: "Atur ulang hitungan",
    noFlips: "Belum ada lemparan di sesi ini.",
    result: "Hasil",
    faceHeads: "G",
    faceTails: "A",
  },
} as const;

type Face = "heads" | "tails";

interface Props {
  locale: Locale;
}

export default function CoinFlip({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  const [face, setFace] = useState<Face>("heads");
  const [rotation, setRotation] = useState(0);
  const [flipping, setFlipping] = useState(false);
  const [heads, setHeads] = useState(0);
  const [tails, setTails] = useState(0);
  const [streakFace, setStreakFace] = useState<Face | null>(null);
  const [streakCount, setStreakCount] = useState(0);
  const [hasFlipped, setHasFlipped] = useState(false);

  const flip = () => {
    if (flipping) return;
    const result: Face = randomInt(2) === 0 ? "heads" : "tails";
    setFlipping(true);
    // Land on the result face after at least five full turns. The back face
    // is pre-rotated 180deg, so tails needs an extra half turn.
    setRotation((prev) => {
      const base = Math.ceil(prev / 360) * 360 + 5 * 360;
      return base + (result === "tails" ? 180 : 0);
    });
    setTimeout(() => {
      setFace(result);
      setFlipping(false);
      setHasFlipped(true);
      if (result === "heads") setHeads((n) => n + 1);
      else setTails((n) => n + 1);
      // streakFace/streakCount here are the values from the last completed
      // flip (flips cannot overlap), so reading them from the closure is safe.
      if (streakFace === result) setStreakCount((n) => n + 1);
      else setStreakCount(1);
      setStreakFace(result);
    }, 1050);
  };

  const reset = () => {
    setHeads(0);
    setTails(0);
    setStreakFace(null);
    setStreakCount(0);
    setHasFlipped(false);
  };

  const faceStyle: CSSProperties = {
    position: "absolute",
    inset: 0,
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    fontSize: "2rem",
    fontWeight: 700,
    backfaceVisibility: "hidden",
    border: "3px solid var(--yt-border)",
    background: "var(--yt-accent-soft)",
    color: "var(--yt-text)",
  };

  return (
    <div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
        <div style={{ perspective: "800px" }} aria-live="polite" aria-label={`${s.result}: ${face === "heads" ? s.heads : s.tails}`}>
          <div
            style={{
              position: "relative",
              width: "140px",
              height: "140px",
              transformStyle: "preserve-3d",
              transform: `rotateX(${rotation}deg)`,
              transition: flipping ? "transform 1s cubic-bezier(0.15, 0.6, 0.25, 1)" : undefined,
            }}
          >
            <div style={faceStyle}>{s.faceHeads}</div>
            <div style={{ ...faceStyle, transform: "rotateX(180deg)" }}>{s.faceTails}</div>
          </div>
        </div>
        <div className="yt-row">
          <button type="button" className="yt-btn yt-btn-primary" onClick={flip} disabled={flipping}>
            {flipping ? s.flipping : s.flip}
          </button>
          <button type="button" className="yt-btn" onClick={reset}>{s.reset}</button>
        </div>
        {hasFlipped ? (
          <table className="yt-table" style={{ maxWidth: "320px" }}>
            <tbody>
              <tr><th>{s.headsCount}</th><td>{heads}</td></tr>
              <tr><th>{s.tailsCount}</th><td>{tails}</td></tr>
              <tr>
                <th>{s.streak}</th>
                <td>{streakFace ? `${streakFace === "heads" ? s.heads : s.tails} × ${streakCount}` : "–"}</td>
              </tr>
            </tbody>
          </table>
        ) : (
          <p className="yt-muted">{s.noFlips}</p>
        )}
      </div>
    </div>
  );
}
