import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { formatHMS, remainingMs } from "@yunedia/core-time";
import { loadState, removeState, saveState } from "@yunedia/state";
import { beep, ensureAudio } from "../lib/beep";
import { todayLocalISO } from "../lib/local-date";

const STR = {
  en: {
    focus: "Focus",
    short: "Short break",
    long: "Long break",
    focusMin: "Focus (minutes)",
    shortMin: "Short break (minutes)",
    longMin: "Long break (minutes)",
    cycles: "Cycles before long break",
    start: "Start",
    pause: "Pause",
    resume: "Resume",
    reset: "Reset",
    autoStart: "Auto-start next phase",
    sessionsToday: "Focus sessions today",
    cycleProgress: "Cycle",
  },
  ja: {
    focus: "集中",
    short: "短い休憩",
    long: "長い休憩",
    focusMin: "集中（分）",
    shortMin: "短い休憩（分）",
    longMin: "長い休憩（分）",
    cycles: "長い休憩までのサイクル数",
    start: "開始",
    pause: "一時停止",
    resume: "再開",
    reset: "リセット",
    autoStart: "次のフェーズを自動開始",
    sessionsToday: "今日の集中セッション",
    cycleProgress: "サイクル",
  },
  es: {
    focus: "Concentración",
    short: "Pausa corta",
    long: "Pausa larga",
    focusMin: "Concentración (minutos)",
    shortMin: "Pausa corta (minutos)",
    longMin: "Pausa larga (minutos)",
    cycles: "Ciclos antes de la pausa larga",
    start: "Iniciar",
    pause: "Pausar",
    resume: "Reanudar",
    reset: "Restablecer",
    autoStart: "Iniciar la siguiente fase automáticamente",
    sessionsToday: "Sesiones de concentración hoy",
    cycleProgress: "Ciclo",
  },
  fr: {
    focus: "Concentration",
    short: "Pause courte",
    long: "Pause longue",
    focusMin: "Concentration (minutes)",
    shortMin: "Pause courte (minutes)",
    longMin: "Pause longue (minutes)",
    cycles: "Cycles avant la pause longue",
    start: "Démarrer",
    pause: "Pause",
    resume: "Reprendre",
    reset: "Réinitialiser",
    autoStart: "Démarrer automatiquement la phase suivante",
    sessionsToday: "Sessions de concentration aujourd'hui",
    cycleProgress: "Cycle",
  },
  de: {
    focus: "Fokus",
    short: "Kurze Pause",
    long: "Lange Pause",
    focusMin: "Fokus (Minuten)",
    shortMin: "Kurze Pause (Minuten)",
    longMin: "Lange Pause (Minuten)",
    cycles: "Zyklen bis zur langen Pause",
    start: "Start",
    pause: "Pause",
    resume: "Fortsetzen",
    reset: "Zurücksetzen",
    autoStart: "Nächste Phase automatisch starten",
    sessionsToday: "Fokus-Sitzungen heute",
    cycleProgress: "Zyklus",
  },
  "pt-BR": {
    focus: "Foco",
    short: "Pausa curta",
    long: "Pausa longa",
    focusMin: "Foco (minutos)",
    shortMin: "Pausa curta (minutos)",
    longMin: "Pausa longa (minutos)",
    cycles: "Ciclos antes da pausa longa",
    start: "Iniciar",
    pause: "Pausar",
    resume: "Continuar",
    reset: "Redefinir",
    autoStart: "Iniciar a próxima fase automaticamente",
    sessionsToday: "Sessões de foco hoje",
    cycleProgress: "Ciclo",
  },
  ko: {
    focus: "집중",
    short: "짧은 휴식",
    long: "긴 휴식",
    focusMin: "집중 (분)",
    shortMin: "짧은 휴식 (분)",
    longMin: "긴 휴식 (분)",
    cycles: "긴 휴식까지의 사이클 수",
    start: "시작",
    pause: "일시 정지",
    resume: "계속",
    reset: "초기화",
    autoStart: "다음 단계 자동 시작",
    sessionsToday: "오늘의 집중 세션",
    cycleProgress: "사이클",
  },
  "zh-Hans": {
    focus: "专注",
    short: "短休息",
    long: "长休息",
    focusMin: "专注（分钟）",
    shortMin: "短休息（分钟）",
    longMin: "长休息（分钟）",
    cycles: "长休息前的循环次数",
    start: "开始",
    pause: "暂停",
    resume: "继续",
    reset: "重置",
    autoStart: "自动开始下一阶段",
    sessionsToday: "今日专注次数",
    cycleProgress: "循环",
  },
  "zh-Hant": {
    focus: "專注",
    short: "短休息",
    long: "長休息",
    focusMin: "專注（分鐘）",
    shortMin: "短休息（分鐘）",
    longMin: "長休息（分鐘）",
    cycles: "長休息前的循環次數",
    start: "開始",
    pause: "暫停",
    resume: "繼續",
    reset: "重設",
    autoStart: "自動開始下一階段",
    sessionsToday: "今日專注次數",
    cycleProgress: "循環",
  },
  hi: {
    focus: "ध्यान",
    short: "छोटा ब्रेक",
    long: "लंबा ब्रेक",
    focusMin: "ध्यान (मिनट)",
    shortMin: "छोटा ब्रेक (मिनट)",
    longMin: "लंबा ब्रेक (मिनट)",
    cycles: "लंबे ब्रेक से पहले के चक्र",
    start: "शुरू करें",
    pause: "रोकें",
    resume: "जारी रखें",
    reset: "रीसेट करें",
    autoStart: "अगला चरण अपने आप शुरू करें",
    sessionsToday: "आज के ध्यान सत्र",
    cycleProgress: "चक्र",
  },
  ar: {
    focus: "التركيز",
    short: "استراحة قصيرة",
    long: "استراحة طويلة",
    focusMin: "التركيز (دقائق)",
    shortMin: "استراحة قصيرة (دقائق)",
    longMin: "استراحة طويلة (دقائق)",
    cycles: "الدورات قبل الاستراحة الطويلة",
    start: "بدء",
    pause: "إيقاف مؤقت",
    resume: "استئناف",
    reset: "إعادة تعيين",
    autoStart: "بدء المرحلة التالية تلقائيًا",
    sessionsToday: "جلسات التركيز اليوم",
    cycleProgress: "الدورة",
  },
  id: {
    focus: "Fokus",
    short: "Istirahat singkat",
    long: "Istirahat panjang",
    focusMin: "Fokus (menit)",
    shortMin: "Istirahat singkat (menit)",
    longMin: "Istirahat panjang (menit)",
    cycles: "Siklus sebelum istirahat panjang",
    start: "Mulai",
    pause: "Jeda",
    resume: "Lanjutkan",
    reset: "Atur ulang",
    autoStart: "Mulai fase berikutnya secara otomatis",
    sessionsToday: "Sesi fokus hari ini",
    cycleProgress: "Siklus",
  },
} as const;

type Phase = "focus" | "short" | "long";
type Status = "idle" | "running" | "paused";

interface Persisted {
  date: string;
  sessions: number;
  focusMin: number;
  shortMin: number;
  longMin: number;
  cycles: number;
  autoStart: boolean;
}

const STORAGE_KEY = "yt-pomodoro";
const DEFAULTS: Persisted = {
  date: todayLocalISO(),
  sessions: 0,
  focusMin: 25,
  shortMin: 5,
  longMin: 15,
  cycles: 4,
  autoStart: false,
};

function load(): Persisted {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Persisted>) };
      if (p.date !== todayLocalISO()) {
        p.date = todayLocalISO();
        p.sessions = 0;
      }
      return p;
    }
  } catch {
    /* ignore */
  }
  return DEFAULTS;
}

function durationOf(p: Phase, cfg: Persisted): number {
  return (p === "focus" ? cfg.focusMin : p === "short" ? cfg.shortMin : cfg.longMin) * 60_000;
}

/**
 * The in-progress session, saved separately from the settings above via
 * @yunedia/state (key yt-state:pomodoro:session). The settings record
 * under yt-pomodoro is untouched, so existing users keep their data.
 */
interface SessionSaved {
  phase: Phase;
  status: Status;
  /** Absolute end time (Date.now base) while running; null otherwise. */
  endAt: number | null;
  /** Frozen remaining ms while paused. */
  remainingMs: number;
  /** Completed focus sessions within the current cycle (cycle position). */
  inCycle: number;
}

interface Boot {
  persisted: Persisted;
  phase: Phase;
  status: Status;
  endAt: number | null;
  remaining: number;
  inCycle: number;
}

/**
 * Restore semantics for a session that was in progress when the page was
 * left (reload, language switch, tab close):
 * - Still running (endAt in the future): resume exactly where it was;
 *   the remaining time is recomputed from the absolute end time.
 * - The phase ended while away: advance exactly ONE phase and come back
 *   PAUSED at the start of the next phase. Phases never cascade, and the
 *   next phase never auto-starts (even when autoStart is on) because the
 *   user was not there. If the finished phase was a focus phase it counts
 *   as one completed session; load() has already rolled the record over
 *   to today when the date changed, so the count lands on today's record
 *   per the existing daily rule.
 * - Paused: restore phase, remaining time and cycle position as saved.
 */
function boot(): Boot {
  const persisted = load();
  const fresh: Boot = {
    persisted,
    phase: "focus",
    status: "idle",
    endAt: null,
    remaining: durationOf("focus", persisted),
    inCycle: 0,
  };
  const saved = loadState<SessionSaved | null>("pomodoro", "session", null);
  if (!saved || typeof saved !== "object" || saved.status === "idle") return fresh;
  const phase: Phase =
    saved.phase === "short" || saved.phase === "long" ? saved.phase : "focus";
  const inCycle =
    typeof saved.inCycle === "number" && saved.inCycle >= 0
      ? Math.floor(saved.inCycle)
      : 0;
  if (saved.status === "paused") {
    const remaining =
      typeof saved.remainingMs === "number" && saved.remainingMs > 0
        ? saved.remainingMs
        : durationOf(phase, persisted);
    return { persisted, phase, status: "paused", endAt: null, remaining, inCycle };
  }
  if (saved.status === "running" && typeof saved.endAt === "number") {
    if (saved.endAt > Date.now()) {
      return {
        persisted,
        phase,
        status: "running",
        endAt: saved.endAt,
        remaining: remainingMs(saved.endAt, Date.now()),
        inCycle,
      };
    }
    // The phase finished while the user was away: advance one phase and
    // come back paused at its start (see the semantics note above).
    let nextInCycle = inCycle;
    let nextPersisted = persisted;
    if (phase === "focus") {
      nextInCycle = inCycle + 1;
      nextPersisted = { ...persisted, sessions: persisted.sessions + 1 };
    }
    const next: Phase =
      phase === "focus"
        ? nextInCycle % Math.max(1, persisted.cycles) === 0
          ? "long"
          : "short"
        : "focus";
    if (next === "focus" && phase === "long") nextInCycle = 0;
    return {
      persisted: nextPersisted,
      phase: next,
      status: "paused",
      endAt: null,
      remaining: durationOf(next, persisted),
      inCycle: nextInCycle,
    };
  }
  return fresh;
}

export default function Pomodoro({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  // Settings and any in-progress session are restored together (boot()).
  // boot() reads localStorage, so it must not run during render: the
  // server render is always the fresh state, and a first client render
  // that adopted saved state here mismatched it (React #418 for every
  // returning user — docs/hydration-audit.md). The first render is the
  // storage-free fresh boot; a mount effect runs boot() and adopts the
  // result, and every persistence path stays closed until `booted`
  // flips, so the fresh state can never overwrite — or, via
  // writeSession's pristine-idle branch, delete — the saved records.
  const [persisted, setPersisted] = useState<Persisted>(DEFAULTS);
  const [phase, setPhase] = useState<Phase>("focus");
  const [status, setStatus] = useState<Status>("idle");
  const [endAt, setEndAt] = useState<number | null>(null);
  const [remaining, setRemaining] = useState(() => durationOf("focus", DEFAULTS));
  const [inCycle, setInCycle] = useState(0);
  const [booted, setBooted] = useState(false);
  const bootedRef = useRef(false);
  const [now, setNow] = useState(() => Date.now());
  const transitionRef = useRef(false);

  useEffect(() => {
    const b = boot();
    bootedRef.current = true;
    setPersisted(b.persisted);
    setPhase(b.phase);
    setStatus(b.status);
    setEndAt(b.endAt);
    setRemaining(b.remaining);
    setInCycle(b.inCycle);
    setBooted(true);
  }, []);

  useEffect(() => {
    if (status !== "running") return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [status]);

  useEffect(() => {
    if (!booted) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      /* storage unavailable */
    }
  }, [persisted, booted]);

  // Persist the in-progress session on every change so a reload or a
  // language switch restores it (restore semantics: see boot()). The
  // pristine idle state is stored as "no session" instead.
  const writeSession = (v: {
    phase: Phase;
    status: Status;
    endAt: number | null;
    remaining: number;
    inCycle: number;
  }) => {
    if (v.status === "idle" && v.phase === "focus" && v.inCycle === 0) {
      removeState("pomodoro", "session");
    } else {
      saveState<SessionSaved>("pomodoro", "session", {
        phase: v.phase,
        status: v.status,
        endAt: v.endAt,
        remainingMs: v.remaining,
        inCycle: v.inCycle,
      });
    }
  };
  useEffect(() => {
    if (!booted) return;
    writeSession({ phase, status, endAt, remaining, inCycle });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, status, endAt, remaining, inCycle, booted]);

  const sessionRef = useRef({ phase, status, endAt, remaining, inCycle });
  sessionRef.current = { phase, status, endAt, remaining, inCycle };
  useEffect(() => {
    const flush = () => {
      if (bootedRef.current) writeSession(sessionRef.current);
    };
    window.addEventListener("pagehide", flush);
    return () => window.removeEventListener("pagehide", flush);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle midnight rollover for the daily session count.
  useEffect(() => {
    if (!booted) return;
    if (persisted.date !== todayLocalISO()) {
      setPersisted((p) => ({ ...p, date: todayLocalISO(), sessions: 0 }));
    }
  }, [now, persisted.date, booted]);

  // Phase transition when the countdown reaches zero.
  useEffect(() => {
    if (status !== "running" || endAt === null) return;
    if (remainingMs(endAt, now) > 0 || transitionRef.current) return;
    transitionRef.current = true;
    beep(phase === "focus" ? 880 : 660, 250);
    beep(phase === "focus" ? 880 : 660, 250, 350);

    let nextInCycle = inCycle;
    if (phase === "focus") {
      nextInCycle = inCycle + 1;
      setInCycle(nextInCycle);
      setPersisted((p) => ({ ...p, sessions: p.sessions + 1 }));
    }
    const next: Phase =
      phase === "focus"
        ? nextInCycle % Math.max(1, persisted.cycles) === 0
          ? "long"
          : "short"
        : "focus";
    if (next === "focus" && phase === "long") setInCycle(0);
    setPhase(next);
    const dur = durationOf(next, persisted);
    setRemaining(dur);
    if (persisted.autoStart) {
      setEndAt(Date.now() + dur);
      setStatus("running");
    } else {
      setEndAt(null);
      setStatus("idle");
    }
    setTimeout(() => {
      transitionRef.current = false;
    }, 500);
  }, [now, status, endAt, phase, inCycle, persisted]);

  const display = status === "running" && endAt !== null ? remainingMs(endAt, now) : remaining;

  const start = () => {
    ensureAudio();
    setEndAt(Date.now() + remaining);
    setStatus("running");
  };
  const pause = () => {
    if (endAt !== null) setRemaining(remainingMs(endAt, Date.now()));
    setEndAt(null);
    setStatus("paused");
  };
  const reset = () => {
    setEndAt(null);
    setStatus("idle");
    setPhase("focus");
    setInCycle(0);
    setRemaining(durationOf("focus", persisted));
  };

  const updateSetting = (patch: Partial<Persisted>) => {
    setPersisted((p) => {
      const next = { ...p, ...patch };
      if (status === "idle") setRemaining(durationOf(phase, next));
      return next;
    });
  };

  const num = (
    id: string,
    labelText: string,
    value: number,
    apply: (v: number) => void,
  ) => (
    <div>
      <label className="yt-label" htmlFor={id}>
        {labelText}
      </label>
      <input
        id={id}
        className="yt-input"
        type="number"
        min={1}
        max={999}
        value={value}
        onChange={(e) => apply(Math.max(1, Number(e.target.value) || 1))}
      />
    </div>
  );

  return (
    <div>
      <p className="yt-badge" aria-live="polite">
        {s[phase]}
      </p>
      <p className="yt-big-display">{formatHMS(display)}</p>
      <p className="yt-muted">
        {s.sessionsToday}: {persisted.sessions} · {s.cycleProgress}: {inCycle}/
        {persisted.cycles}
      </p>
      <div className="yt-row">
        {status === "running" ? (
          <button type="button" className="yt-btn" onClick={pause}>
            {s.pause}
          </button>
        ) : (
          <button type="button" className="yt-btn yt-btn-primary" onClick={start}>
            {status === "paused" ? s.resume : s.start}
          </button>
        )}
        <button type="button" className="yt-btn" onClick={reset}>
          {s.reset}
        </button>
      </div>

      <div className="yt-row" style={{ marginTop: "1.25rem" }}>
        {num("yt-p-focus", s.focusMin, persisted.focusMin, (v) =>
          updateSetting({ focusMin: v }),
        )}
        {num("yt-p-short", s.shortMin, persisted.shortMin, (v) =>
          updateSetting({ shortMin: v }),
        )}
        {num("yt-p-long", s.longMin, persisted.longMin, (v) =>
          updateSetting({ longMin: v }),
        )}
        {num("yt-p-cycles", s.cycles, persisted.cycles, (v) =>
          updateSetting({ cycles: v }),
        )}
        <label className="yt-label">
          <input
            type="checkbox"
            checked={persisted.autoStart}
            onChange={(e) => updateSetting({ autoStart: e.target.checked })}
          />{" "}
          {s.autoStart}
        </label>
      </div>
    </div>
  );
}
