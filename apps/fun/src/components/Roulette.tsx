import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { randomInt } from "../lib/random";

const STR = {
  en: {
    entries: "Entries (one per line, 2–24)",
    spin: "Spin",
    spinning: "Spinning…",
    winner: "Winner",
    history: "Winner history",
    errCount: "Enter between 2 and 24 entries.",
    placeholder: "Pizza\nSushi\nBurgers\nSalad",
  },
  ja: {
    entries: "項目（1行に1つ、2〜24個）",
    spin: "回す",
    spinning: "回しています…",
    winner: "当選",
    history: "当選履歴",
    errCount: "項目は2個から24個の間で入力してください。",
    placeholder: "ピザ\n寿司\nハンバーガー\nサラダ",
  },
  es: {
    entries: "Entradas (una por línea, 2–24)",
    spin: "Girar",
    spinning: "Girando…",
    winner: "Ganador",
    history: "Historial de ganadores",
    errCount: "Introduce entre 2 y 24 entradas.",
    placeholder: "Pizza\nSushi\nHamburguesas\nEnsalada",
  },
  fr: {
    entries: "Entrées (une par ligne, 2–24)",
    spin: "Tourner",
    spinning: "Rotation…",
    winner: "Gagnant",
    history: "Historique des gagnants",
    errCount: "Saisissez entre 2 et 24 entrées.",
    placeholder: "Pizza\nSushi\nBurgers\nSalade",
  },
  de: {
    entries: "Einträge (einer pro Zeile, 2–24)",
    spin: "Drehen",
    spinning: "Dreht…",
    winner: "Gewinner",
    history: "Gewinnerverlauf",
    errCount: "Gib zwischen 2 und 24 Einträge ein.",
    placeholder: "Pizza\nSushi\nBurger\nSalat",
  },
  "pt-BR": {
    entries: "Itens (um por linha, 2–24)",
    spin: "Girar",
    spinning: "Girando…",
    winner: "Vencedor",
    history: "Histórico de vencedores",
    errCount: "Insira entre 2 e 24 itens.",
    placeholder: "Pizza\nSushi\nHambúrgueres\nSalada",
  },
  ko: {
    entries: "항목 (한 줄에 하나, 2~24개)",
    spin: "돌리기",
    spinning: "돌리는 중…",
    winner: "당첨",
    history: "당첨 기록",
    errCount: "항목은 2개에서 24개 사이로 입력하세요.",
    placeholder: "피자\n초밥\n햄버거\n샐러드",
  },
  "zh-Hans": {
    entries: "项目（每行一个，2–24 个）",
    spin: "旋转",
    spinning: "旋转中…",
    winner: "获胜者",
    history: "获胜记录",
    errCount: "请输入 2 到 24 个项目。",
    placeholder: "披萨\n寿司\n汉堡\n沙拉",
  },
  "zh-Hant": {
    entries: "項目（每行一個，2–24 個）",
    spin: "旋轉",
    spinning: "旋轉中…",
    winner: "獲勝者",
    history: "獲勝記錄",
    errCount: "請輸入 2 到 24 個項目。",
    placeholder: "披薩\n壽司\n漢堡\n沙拉",
  },
  hi: {
    entries: "प्रविष्टियाँ (एक प्रति पंक्ति, 2–24)",
    spin: "घुमाएँ",
    spinning: "घूम रहा है…",
    winner: "विजेता",
    history: "विजेताओं का इतिहास",
    errCount: "2 से 24 प्रविष्टियाँ दर्ज करें।",
    placeholder: "पिज़्ज़ा\nसुशी\nबर्गर\nसलाद",
  },
  ar: {
    entries: "العناصر (واحد في كل سطر، 2–24)",
    spin: "أدر",
    spinning: "جارٍ الدوران…",
    winner: "الفائز",
    history: "سجل الفائزين",
    errCount: "أدخل ما بين عنصرين و24 عنصرًا.",
    placeholder: "بيتزا\nسوشي\nبرجر\nسلطة",
  },
  id: {
    entries: "Entri (satu per baris, 2–24)",
    spin: "Putar",
    spinning: "Memutar…",
    winner: "Pemenang",
    history: "Riwayat pemenang",
    errCount: "Masukkan antara 2 dan 24 entri.",
    placeholder: "Pizza\nSushi\nBurger\nSalad",
  },
} as const;

const SEGMENT_COLORS = [
  "#2563eb", "#dc2626", "#16a34a", "#f59e0b", "#7c3aed", "#0891b2",
  "#db2777", "#65a30d", "#ea580c", "#4f46e5", "#0d9488", "#b45309",
];

const SIZE = 360;
const CENTER = SIZE / 2;
const RADIUS = SIZE / 2 - 8;

function drawWheel(canvas: HTMLCanvasElement, entries: string[], rotation: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const n = entries.length;
  const seg = (Math.PI * 2) / n;
  ctx.clearRect(0, 0, SIZE, SIZE);
  for (let i = 0; i < n; i++) {
    const start = rotation + i * seg;
    ctx.beginPath();
    ctx.moveTo(CENTER, CENTER);
    ctx.arc(CENTER, CENTER, RADIUS, start, start + seg);
    ctx.closePath();
    ctx.fillStyle = SEGMENT_COLORS[i % SEGMENT_COLORS.length] as string;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 2;
    ctx.stroke();
    // Label along the segment's center line, reading outward.
    ctx.save();
    ctx.translate(CENTER, CENTER);
    ctx.rotate(start + seg / 2);
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    ctx.font = "600 14px system-ui, sans-serif";
    const label = (entries[i] as string).length > 12
      ? `${(entries[i] as string).slice(0, 11)}…`
      : (entries[i] as string);
    ctx.fillText(label, RADIUS - 10, 0);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(CENTER, CENTER, 26, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.15)";
  ctx.stroke();
}

interface Props {
  locale: Locale;
}

export default function Roulette({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  const [text, setText] = useState(s.placeholder);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rotationRef = useRef(0);
  const rafRef = useRef<number>(0);

  const entries = text.split("\n").map((l) => l.trim()).filter((l) => l !== "");
  const valid = entries.length >= 2 && entries.length <= 24;

  useEffect(() => {
    if (canvasRef.current) {
      drawWheel(canvasRef.current, valid ? entries : ["?", "?"], rotation);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, rotation]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const spin = () => {
    if (spinning) return;
    if (!valid) {
      setError(s.errCount);
      return;
    }
    setError(null);
    setWinner(null);
    const n = entries.length;
    const seg = (Math.PI * 2) / n;
    const targetIndex = randomInt(n);
    // Segment k's center must end at the pointer (top = -PI/2). Add five
    // full turns plus the exact offset, always moving forward.
    const targetMod = -Math.PI / 2 - (targetIndex + 0.5) * seg;
    const startRot = rotationRef.current;
    const twoPi = Math.PI * 2;
    let delta = (targetMod - startRot) % twoPi;
    if (delta < 0) delta += twoPi;
    const endRot = startRot + 5 * twoPi + delta;
    const duration = 4000;
    const t0 = performance.now();
    setSpinning(true);
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startRot + (endRot - startRot) * eased;
      rotationRef.current = current;
      setRotation(current);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setSpinning(false);
        const w = entries[targetIndex] as string;
        setWinner(w);
        setHistory((h) => [w, ...h].slice(0, 10));
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  return (
    <div>
      <label className="yt-label" htmlFor="roulette-entries">{s.entries}</label>
      <textarea id="roulette-entries" className="yt-textarea" rows={6} value={text}
        onChange={(e) => setText(e.target.value)} disabled={spinning} />
      {error && <p className="yt-error" role="alert">{error}</p>}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem", marginTop: "1rem" }}>
        <div style={{ position: "relative", width: `${SIZE}px`, maxWidth: "100%" }}>
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              top: "-6px",
              left: "50%",
              transform: "translateX(-50%)",
              width: 0,
              height: 0,
              borderLeft: "12px solid transparent",
              borderRight: "12px solid transparent",
              borderTop: "20px solid var(--yt-danger)",
              zIndex: 1,
            }}
          />
          <canvas ref={canvasRef} width={SIZE} height={SIZE}
            style={{ width: "100%", height: "auto", display: "block" }} />
        </div>
        <button type="button" className="yt-btn yt-btn-primary" onClick={spin} disabled={spinning}>
          {spinning ? s.spinning : s.spin}
        </button>
        {winner && (
          <p className="yt-big-display" role="status" style={{ margin: 0 }}>
            {s.winner}: {winner}
          </p>
        )}
        {history.length > 0 && (
          <div style={{ alignSelf: "stretch" }}>
            <h3 style={{ margin: "0 0 0.5rem" }}>{s.history}</h3>
            <ol style={{ margin: 0, paddingLeft: "1.4rem" }}>
              {history.map((h, i) => <li key={i}>{h}</li>)}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
