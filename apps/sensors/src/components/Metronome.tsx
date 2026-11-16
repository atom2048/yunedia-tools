import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";

interface Props {
  locale: Locale;
}

const STR = {
  en: {
    tempo: "Tempo",
    tap: "Tap tempo",
    beatsPerBar: "Beats per bar",
    subdivision: "Subdivision",
    quarter: "Quarter notes",
    eighth: "Eighth notes",
    triplet: "Triplets",
    sixteenth: "Sixteenth notes",
    start: "Start",
    stop: "Stop",
    unsupported: "This browser does not provide the Web Audio API, so the metronome cannot run.",
    note: "Clicks are scheduled with the Web Audio clock for stable timing. Your tempo, beats and subdivision settings are remembered in this browser (localStorage).",
  },
  ja: {
    tempo: "テンポ",
    tap: "タップテンポ",
    beatsPerBar: "拍子（1小節の拍数）",
    subdivision: "分割",
    quarter: "4分音符",
    eighth: "8分音符",
    triplet: "3連符",
    sixteenth: "16分音符",
    start: "開始",
    stop: "停止",
    unsupported: "このブラウザは Web Audio API を提供していないため、メトロノームを実行できません。",
    note: "クリックは Web Audio の時計でスケジュールされ、タイミングが安定しています。テンポ・拍子・分割の設定はこのブラウザに保存されます（localStorage）。",
  },
  es: {
    tempo: "Tempo",
    tap: "Marcar tempo",
    beatsPerBar: "Tiempos por compás",
    subdivision: "Subdivisión",
    quarter: "Negras",
    eighth: "Corcheas",
    triplet: "Tresillos",
    sixteenth: "Semicorcheas",
    start: "Iniciar",
    stop: "Detener",
    unsupported: "Este navegador no ofrece la Web Audio API, por lo que el metrónomo no puede funcionar.",
    note: "Los clics se programan con el reloj de Web Audio para un ritmo estable. Tu tempo, tiempos y subdivisión se recuerdan en este navegador (localStorage).",
  },
  fr: {
    tempo: "Tempo",
    tap: "Battre le tempo",
    beatsPerBar: "Temps par mesure",
    subdivision: "Subdivision",
    quarter: "Noires",
    eighth: "Croches",
    triplet: "Triolets",
    sixteenth: "Doubles-croches",
    start: "Démarrer",
    stop: "Arrêter",
    unsupported: "Ce navigateur ne fournit pas la Web Audio API, le métronome ne peut donc pas fonctionner.",
    note: "Les clics sont planifiés avec l'horloge Web Audio pour un rythme stable. Votre tempo, vos temps et votre subdivision sont mémorisés dans ce navigateur (localStorage).",
  },
  de: {
    tempo: "Tempo",
    tap: "Tempo tippen",
    beatsPerBar: "Schläge pro Takt",
    subdivision: "Unterteilung",
    quarter: "Viertelnoten",
    eighth: "Achtelnoten",
    triplet: "Triolen",
    sixteenth: "Sechzehntelnoten",
    start: "Start",
    stop: "Stopp",
    unsupported: "Dieser Browser bietet die Web Audio API nicht, daher kann das Metronom nicht laufen.",
    note: "Die Klicks werden mit der Web-Audio-Uhr geplant, für stabiles Timing. Tempo, Schläge und Unterteilung werden in diesem Browser gespeichert (localStorage).",
  },
  "pt-BR": {
    tempo: "Andamento",
    tap: "Marcar andamento",
    beatsPerBar: "Batidas por compasso",
    subdivision: "Subdivisão",
    quarter: "Semínimas",
    eighth: "Colcheias",
    triplet: "Tercinas",
    sixteenth: "Semicolcheias",
    start: "Iniciar",
    stop: "Parar",
    unsupported: "Este navegador não oferece a Web Audio API, portanto o metrônomo não pode funcionar.",
    note: "Os cliques são agendados com o relógio da Web Audio para um ritmo estável. Seu andamento, batidas e subdivisão são lembrados neste navegador (localStorage).",
  },
  ko: {
    tempo: "템포",
    tap: "탭 템포",
    beatsPerBar: "마디당 박자",
    subdivision: "분할",
    quarter: "4분음표",
    eighth: "8분음표",
    triplet: "셋잇단음표",
    sixteenth: "16분음표",
    start: "시작",
    stop: "정지",
    unsupported: "이 브라우저는 Web Audio API를 제공하지 않아 메트로놈을 실행할 수 없습니다.",
    note: "클릭은 Web Audio 시계로 예약되어 타이밍이 안정적입니다. 템포, 박자, 분할 설정은 이 브라우저에 저장됩니다(localStorage).",
  },
  "zh-Hans": {
    tempo: "速度",
    tap: "敲击定速",
    beatsPerBar: "每小节拍数",
    subdivision: "细分",
    quarter: "四分音符",
    eighth: "八分音符",
    triplet: "三连音",
    sixteenth: "十六分音符",
    start: "开始",
    stop: "停止",
    unsupported: "此浏览器不提供 Web Audio API，因此节拍器无法运行。",
    note: "点击声使用 Web Audio 时钟调度，节奏稳定。你的速度、拍数和细分设置会保存在此浏览器中（localStorage）。",
  },
  "zh-Hant": {
    tempo: "速度",
    tap: "敲擊定速",
    beatsPerBar: "每小節拍數",
    subdivision: "細分",
    quarter: "四分音符",
    eighth: "八分音符",
    triplet: "三連音",
    sixteenth: "十六分音符",
    start: "開始",
    stop: "停止",
    unsupported: "此瀏覽器不提供 Web Audio API，因此節拍器無法執行。",
    note: "點擊聲使用 Web Audio 時鐘排程，節奏穩定。你的速度、拍數和細分設定會保存在此瀏覽器中（localStorage）。",
  },
  hi: {
    tempo: "टेम्पो",
    tap: "टैप टेम्पो",
    beatsPerBar: "प्रति बार बीट्स",
    subdivision: "उपविभाजन",
    quarter: "क्वार्टर नोट्स",
    eighth: "आठवें नोट्स",
    triplet: "ट्रिपलेट्स",
    sixteenth: "सोलहवें नोट्स",
    start: "शुरू करें",
    stop: "बंद करें",
    unsupported: "यह ब्राउज़र Web Audio API प्रदान नहीं करता है, इसलिए मेट्रोनोम नहीं चल सकता।",
    note: "स्थिर समय के लिए क्लिक Web Audio घड़ी से शेड्यूल किए जाते हैं। आपका टेम्पो, बीट्स और उपविभाजन सेटिंग इस ब्राउज़र में याद रखी जाती हैं (localStorage)।",
  },
  ar: {
    tempo: "الإيقاع",
    tap: "النقر للإيقاع",
    beatsPerBar: "النبضات في كل مازورة",
    subdivision: "التقسيم",
    quarter: "نغمات ربعية",
    eighth: "نغمات ثمنية",
    triplet: "ثلاثيات",
    sixteenth: "نغمات سدس عشرية",
    start: "بدء",
    stop: "إيقاف",
    unsupported: "لا يوفر هذا المتصفح Web Audio API، لذا لا يمكن تشغيل بندول الإيقاع.",
    note: "تُجدوَل النقرات باستخدام ساعة Web Audio لتوقيت مستقر. تُحفَظ إعدادات الإيقاع والنبضات والتقسيم في هذا المتصفح (localStorage).",
  },
  id: {
    tempo: "Tempo",
    tap: "Ketuk tempo",
    beatsPerBar: "Ketukan per birama",
    subdivision: "Subdivisi",
    quarter: "Not seperempat",
    eighth: "Not seperdelapan",
    triplet: "Triplet",
    sixteenth: "Not seperenam belas",
    start: "Mulai",
    stop: "Berhenti",
    unsupported: "Browser ini tidak menyediakan Web Audio API, sehingga metronom tidak dapat berjalan.",
    note: "Klik dijadwalkan dengan jam Web Audio agar waktunya stabil. Pengaturan tempo, ketukan, dan subdivisi Anda diingat di browser ini (localStorage).",
  },
} as const;

const STORAGE_KEY = "yt-metronome";
const SUBDIVISIONS: Record<string, number> = {
  quarter: 1,
  eighth: 2,
  triplet: 3,
  sixteenth: 4,
};

interface Settings {
  bpm: number;
  beatsPerBar: number;
  subdivision: string;
}

function loadSettings(): Settings {
  const fallback: Settings = { bpm: 100, beatsPerBar: 4, subdivision: "quarter" };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      bpm: Math.min(240, Math.max(30, Number(parsed.bpm) || fallback.bpm)),
      beatsPerBar: Math.min(8, Math.max(2, Number(parsed.beatsPerBar) || fallback.beatsPerBar)),
      subdivision:
        typeof parsed.subdivision === "string" && parsed.subdivision in SUBDIVISIONS
          ? parsed.subdivision
          : fallback.subdivision,
    };
  } catch {
    return fallback;
  }
}

export default function Metronome({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  // Capability probe: the server cannot know which APIs the browser
  // has, so probing during render makes the first client render differ
  // from the server render and hydration fails (React error #418).
  // Probe in an effect instead; null means "not probed yet" and the
  // component renders nothing until the probe lands.
  const [supported, setSupported] = useState<boolean | null>(null);
  useEffect(() => {
    setSupported(typeof AudioContext !== "undefined");
  }, []);
  const [settings, setSettings] = useState<Settings>(() =>
    typeof window === "undefined"
      ? { bpm: 100, beatsPerBar: 4, subdivision: "quarter" }
      : loadSettings(),
  );
  const [running, setRunning] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(-1);

  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const nextNoteTimeRef = useRef(0);
  const tickRef = useRef(0); // counts subdivision ticks
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const tapsRef = useRef<number[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // storage unavailable; settings simply will not persist
    }
  }, [settings]);

  const scheduleClick = (time: number, accented: boolean) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.value = accented ? 1568 : 1046;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(accented ? 0.5 : 0.32, time + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.06);
  };

  const scheduler = () => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    const { bpm, beatsPerBar, subdivision } = settingsRef.current;
    const perBeat = SUBDIVISIONS[subdivision] ?? 1;
    const secondsPerTick = 60 / bpm / perBeat;
    while (nextNoteTimeRef.current < ctx.currentTime + 0.1) {
      const tick = tickRef.current;
      const isBeatStart = tick % perBeat === 0;
      const beatIndex = Math.floor(tick / perBeat) % beatsPerBar;
      const when = nextNoteTimeRef.current;
      scheduleClick(when, isBeatStart && beatIndex === 0);
      if (isBeatStart) {
        const delay = Math.max(0, (when - ctx.currentTime) * 1000);
        window.setTimeout(() => setCurrentBeat(beatIndex), delay);
      }
      nextNoteTimeRef.current += secondsPerTick;
      tickRef.current = tick + 1;
    }
  };

  const start = () => {
    const ctx = new AudioContext();
    ctxRef.current = ctx;
    tickRef.current = 0;
    nextNoteTimeRef.current = ctx.currentTime + 0.06;
    timerRef.current = window.setInterval(scheduler, 25);
    setRunning(true);
  };

  const stop = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (ctxRef.current && ctxRef.current.state !== "closed") {
      void ctxRef.current.close().catch(() => undefined);
    }
    ctxRef.current = null;
    setRunning(false);
    setCurrentBeat(-1);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      if (ctxRef.current && ctxRef.current.state !== "closed") {
        void ctxRef.current.close().catch(() => undefined);
      }
    };
  }, []);

  const tapTempo = () => {
    const now = performance.now();
    const taps = [...tapsRef.current.filter((t) => now - t < 2000), now];
    tapsRef.current = taps;
    if (taps.length >= 2) {
      const intervals: number[] = [];
      for (let i = 1; i < taps.length; i++) intervals.push((taps[i] as number) - (taps[i - 1] as number));
      const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      const bpm = Math.min(240, Math.max(30, Math.round(60000 / avg)));
      setSettings((prev) => ({ ...prev, bpm }));
    }
  };

  if (supported === null) return null;
  if (!supported) {
    return (
      <div className="yt-tool-panel">
        <p className="yt-error" role="alert">{s.unsupported}</p>
      </div>
    );
  }

  return (
    <div className="yt-tool-panel">
      <div style={{ display: "flex", alignItems: "baseline", gap: "14px", flexWrap: "wrap" }}>
        <span className="yt-big-display" style={{ fontVariantNumeric: "tabular-nums" }}>
          {settings.bpm}
        </span>
        <span className="yt-muted">BPM</span>
      </div>
      <div
        aria-hidden="true"
        style={{ display: "flex", gap: "8px", margin: "14px 0" }}
      >
        {Array.from({ length: settings.beatsPerBar }, (_, i) => (
          <span
            key={i}
            style={{
              width: "26px",
              height: "26px",
              borderRadius: "50%",
              border: "2px solid var(--yt-border)",
              background:
                running && currentBeat === i
                  ? i === 0
                    ? "#dc2626"
                    : "#2563eb"
                  : "transparent",
              transition: "background 60ms linear",
            }}
          />
        ))}
      </div>
      <label className="yt-label" htmlFor="yt-metro-bpm">
        {s.tempo}: {settings.bpm} BPM
      </label>
      <input
        id="yt-metro-bpm"
        type="range"
        min={30}
        max={240}
        step={1}
        value={settings.bpm}
        onChange={(e) => setSettings((p) => ({ ...p, bpm: Number(e.target.value) }))}
        style={{ width: "100%" }}
      />
      <div style={{ display: "grid", gap: "12px", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", marginTop: "8px" }}>
        <div>
          <label className="yt-label" htmlFor="yt-metro-beats">{s.beatsPerBar}</label>
          <select
            id="yt-metro-beats"
            className="yt-select"
            value={settings.beatsPerBar}
            onChange={(e) => setSettings((p) => ({ ...p, beatsPerBar: Number(e.target.value) }))}
          >
            {[2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="yt-label" htmlFor="yt-metro-sub">{s.subdivision}</label>
          <select
            id="yt-metro-sub"
            className="yt-select"
            value={settings.subdivision}
            onChange={(e) => setSettings((p) => ({ ...p, subdivision: e.target.value }))}
          >
            <option value="quarter">{s.quarter}</option>
            <option value="eighth">{s.eighth}</option>
            <option value="triplet">{s.triplet}</option>
            <option value="sixteenth">{s.sixteenth}</option>
          </select>
        </div>
      </div>
      <div className="yt-row" style={{ marginTop: "14px" }}>
        {running ? (
          <button type="button" className="yt-btn yt-btn-danger" onClick={stop}>{s.stop}</button>
        ) : (
          <button type="button" className="yt-btn yt-btn-primary" onClick={start}>{s.start}</button>
        )}
        <button type="button" className="yt-btn" onClick={tapTempo}>{s.tap}</button>
      </div>
      <p className="yt-muted" style={{ marginTop: "14px" }}>{s.note}</p>
    </div>
  );
}
