import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Locale } from "@yunedia/i18n";
import { randomInt } from "../lib/random";

const STR = {
  en: {
    count: "Dice",
    sides: "Sides",
    roll: "Roll",
    rolling: "Rolling…",
    total: "Total",
    history: "Recent rolls",
    noRolls: "No rolls yet. Pick your dice and roll.",
  },
  ja: {
    count: "サイコロの数",
    sides: "面の数",
    roll: "振る",
    rolling: "振っています…",
    total: "合計",
    history: "最近の結果",
    noRolls: "まだ振っていません。サイコロを選んで振ってください。",
  },
  es: {
    count: "Dados",
    sides: "Caras",
    roll: "Lanzar",
    rolling: "Lanzando…",
    total: "Total",
    history: "Lanzamientos recientes",
    noRolls: "Aún no hay lanzamientos. Elige los dados y lanza.",
  },
  fr: {
    count: "Dés",
    sides: "Faces",
    roll: "Lancer",
    rolling: "Lancement…",
    total: "Total",
    history: "Lancers récents",
    noRolls: "Aucun lancer pour le moment. Choisissez vos dés et lancez.",
  },
  de: {
    count: "Würfel",
    sides: "Seiten",
    roll: "Würfeln",
    rolling: "Würfelt…",
    total: "Summe",
    history: "Letzte Würfe",
    noRolls: "Noch keine Würfe. Wähle deine Würfel und würfle.",
  },
  "pt-BR": {
    count: "Dados",
    sides: "Lados",
    roll: "Rolar",
    rolling: "Rolando…",
    total: "Total",
    history: "Rolagens recentes",
    noRolls: "Nenhuma rolagem ainda. Escolha os dados e role.",
  },
  ko: {
    count: "주사위 수",
    sides: "면의 수",
    roll: "굴리기",
    rolling: "굴리는 중…",
    total: "합계",
    history: "최근 결과",
    noRolls: "아직 굴리지 않았습니다. 주사위를 선택하고 굴리세요.",
  },
  "zh-Hans": {
    count: "骰子数量",
    sides: "面数",
    roll: "掷骰子",
    rolling: "掷骰子中…",
    total: "总计",
    history: "最近的结果",
    noRolls: "还没有掷过。请选择骰子并掷骰子。",
  },
  "zh-Hant": {
    count: "骰子數量",
    sides: "面數",
    roll: "擲骰子",
    rolling: "擲骰子中…",
    total: "總計",
    history: "最近的結果",
    noRolls: "還沒有擲過。請選擇骰子並擲骰子。",
  },
  hi: {
    count: "पासे",
    sides: "फलक",
    roll: "फेंकें",
    rolling: "फेंक रहे हैं…",
    total: "कुल",
    history: "हाल के परिणाम",
    noRolls: "अभी तक कोई परिणाम नहीं। अपने पासे चुनें और फेंकें।",
  },
  ar: {
    count: "النرد",
    sides: "الأوجه",
    roll: "ارمِ",
    rolling: "جارٍ الرمي…",
    total: "المجموع",
    history: "الرميات الأخيرة",
    noRolls: "لا رميات بعد. اختر النرد وارمِ.",
  },
  id: {
    count: "Dadu",
    sides: "Sisi",
    roll: "Lempar",
    rolling: "Melempar…",
    total: "Total",
    history: "Lemparan terakhir",
    noRolls: "Belum ada lemparan. Pilih dadu dan lempar.",
  },
} as const;

const SIDE_OPTIONS = [4, 6, 8, 10, 12, 20, 100];

/** Pip positions on a 3x3 grid for a standard d6 face. */
const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function DieFace({ value, sides, rolling }: { value: number; sides: number; rolling: boolean }) {
  const base: CSSProperties = {
    width: "64px",
    height: "64px",
    borderRadius: "12px",
    border: "2px solid var(--yt-border)",
    background: "var(--yt-surface)",
    display: "grid",
    placeItems: "center",
    fontWeight: 700,
    fontSize: "1.4rem",
    transform: rolling ? "rotate(-8deg) scale(0.94)" : "rotate(0deg) scale(1)",
    transition: "transform 90ms ease-in-out",
  };
  if (sides === 6) {
    const pips = PIPS[value] ?? [];
    return (
      <div style={{ ...base, padding: "8px" }} aria-label={String(value)}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", width: "100%", height: "100%" }}>
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} style={{ display: "grid", placeItems: "center" }}>
              {pips.includes(i) && (
                <span style={{ width: "11px", height: "11px", borderRadius: "50%", background: "var(--yt-text)" }} />
              )}
            </span>
          ))}
        </div>
      </div>
    );
  }
  return <div style={base}>{value}</div>;
}

interface Props {
  locale: Locale;
}

export default function DiceRoller({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  const [count, setCount] = useState(2);
  const [sides, setSides] = useState(6);
  const [values, setValues] = useState<number[]>([]);
  const [rolling, setRolling] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  const roll = () => {
    if (rolling) return;
    setRolling(true);
    // Tumble the faces for a moment, then settle on the final roll. Every
    // displayed face, including the final one, is a crypto-random draw.
    timerRef.current = setInterval(() => {
      setValues(Array.from({ length: count }, () => 1 + randomInt(sides)));
    }, 90);
    setTimeout(() => {
      if (timerRef.current) clearInterval(timerRef.current);
      const final = Array.from({ length: count }, () => 1 + randomInt(sides));
      setValues(final);
      setRolling(false);
      const total = final.reduce((a, b) => a + b, 0);
      setHistory((h) => [`${count}d${sides}: ${final.join(", ")} = ${total}`, ...h].slice(0, 10));
    }, 620);
  };

  const total = values.reduce((a, b) => a + b, 0);

  return (
    <div>
      <style>{`@keyframes yt-dice-shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-3px); } 75% { transform: translateX(3px); } }`}</style>
      <div className="yt-row">
        <div>
          <label className="yt-label" htmlFor="dice-count">{s.count}</label>
          <select id="dice-count" className="yt-select" value={count}
            onChange={(e) => setCount(Number(e.target.value))}>
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="yt-label" htmlFor="dice-sides">{s.sides}</label>
          <select id="dice-sides" className="yt-select" value={sides}
            onChange={(e) => setSides(Number(e.target.value))}>
            {SIDE_OPTIONS.map((n) => (
              <option key={n} value={n}>d{n}</option>
            ))}
          </select>
        </div>
        <button type="button" className="yt-btn yt-btn-primary" onClick={roll} disabled={rolling}>
          {rolling ? s.rolling : s.roll}
        </button>
      </div>
      {values.length === 0 ? (
        <p className="yt-muted" style={{ marginTop: "1rem" }}>{s.noRolls}</p>
      ) : (
        <>
          <div
            className="yt-row"
            style={{
              flexWrap: "wrap",
              gap: "0.75rem",
              marginTop: "1rem",
              animation: rolling ? "yt-dice-shake 120ms linear infinite" : undefined,
            }}
          >
            {values.map((v, i) => (
              <DieFace key={i} value={v} sides={sides} rolling={rolling} />
            ))}
          </div>
          <p className="yt-big-display" style={{ marginTop: "0.75rem" }}>
            {s.total}: {total}
          </p>
        </>
      )}
      {history.length > 0 && (
        <div style={{ marginTop: "1rem" }}>
          <h3 style={{ margin: "0 0 0.5rem" }}>{s.history}</h3>
          <ul style={{ margin: 0, paddingLeft: "1.2rem" }}>
            {history.map((h, i) => (
              <li key={i} style={{ fontFamily: "var(--yt-font-mono)" }}>{h}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
