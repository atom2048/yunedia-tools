import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { formatHMS, remainingMs } from "@yunedia/core-time";
import { loadState, saveState } from "@yunedia/state";
import { beep, ensureAudio } from "../lib/beep";

const STR = {
  en: {
    prepare: "Prepare",
    work: "Work",
    rest: "Rest",
    done: "Done",
    prepareSec: "Prepare (seconds)",
    workSec: "Work (seconds)",
    restSec: "Rest (seconds)",
    rounds: "Rounds",
    round: "Round",
    start: "Start",
    pause: "Pause",
    resume: "Resume",
    reset: "Reset",
    finished: "All rounds complete.",
  },
  ja: {
    prepare: "準備",
    work: "作業",
    rest: "休憩",
    done: "終了",
    prepareSec: "準備（秒）",
    workSec: "作業（秒）",
    restSec: "休憩（秒）",
    rounds: "ラウンド数",
    round: "ラウンド",
    start: "開始",
    pause: "一時停止",
    resume: "再開",
    reset: "リセット",
    finished: "全ラウンドが完了しました。",
  },
  es: {
    prepare: "Preparación",
    work: "Trabajo",
    rest: "Descanso",
    done: "Terminado",
    prepareSec: "Preparación (segundos)",
    workSec: "Trabajo (segundos)",
    restSec: "Descanso (segundos)",
    rounds: "Rondas",
    round: "Ronda",
    start: "Iniciar",
    pause: "Pausar",
    resume: "Reanudar",
    reset: "Restablecer",
    finished: "Todas las rondas completadas.",
  },
  fr: {
    prepare: "Préparation",
    work: "Travail",
    rest: "Repos",
    done: "Terminé",
    prepareSec: "Préparation (secondes)",
    workSec: "Travail (secondes)",
    restSec: "Repos (secondes)",
    rounds: "Tours",
    round: "Tour",
    start: "Démarrer",
    pause: "Pause",
    resume: "Reprendre",
    reset: "Réinitialiser",
    finished: "Tous les tours sont terminés.",
  },
  de: {
    prepare: "Vorbereitung",
    work: "Arbeit",
    rest: "Pause",
    done: "Fertig",
    prepareSec: "Vorbereitung (Sekunden)",
    workSec: "Arbeit (Sekunden)",
    restSec: "Pause (Sekunden)",
    rounds: "Runden",
    round: "Runde",
    start: "Start",
    pause: "Pause",
    resume: "Fortsetzen",
    reset: "Zurücksetzen",
    finished: "Alle Runden abgeschlossen.",
  },
  "pt-BR": {
    prepare: "Preparação",
    work: "Trabalho",
    rest: "Descanso",
    done: "Concluído",
    prepareSec: "Preparação (segundos)",
    workSec: "Trabalho (segundos)",
    restSec: "Descanso (segundos)",
    rounds: "Rodadas",
    round: "Rodada",
    start: "Iniciar",
    pause: "Pausar",
    resume: "Continuar",
    reset: "Redefinir",
    finished: "Todas as rodadas concluídas.",
  },
  ko: {
    prepare: "준비",
    work: "작업",
    rest: "휴식",
    done: "완료",
    prepareSec: "준비 (초)",
    workSec: "작업 (초)",
    restSec: "휴식 (초)",
    rounds: "라운드 수",
    round: "라운드",
    start: "시작",
    pause: "일시 정지",
    resume: "계속",
    reset: "초기화",
    finished: "모든 라운드가 완료되었습니다.",
  },
  "zh-Hans": {
    prepare: "准备",
    work: "工作",
    rest: "休息",
    done: "完成",
    prepareSec: "准备（秒）",
    workSec: "工作（秒）",
    restSec: "休息（秒）",
    rounds: "轮数",
    round: "轮",
    start: "开始",
    pause: "暂停",
    resume: "继续",
    reset: "重置",
    finished: "所有轮次已完成。",
  },
  "zh-Hant": {
    prepare: "準備",
    work: "工作",
    rest: "休息",
    done: "完成",
    prepareSec: "準備（秒）",
    workSec: "工作（秒）",
    restSec: "休息（秒）",
    rounds: "輪數",
    round: "輪",
    start: "開始",
    pause: "暫停",
    resume: "繼續",
    reset: "重設",
    finished: "所有輪次已完成。",
  },
  hi: {
    prepare: "तैयारी",
    work: "कार्य",
    rest: "आराम",
    done: "पूर्ण",
    prepareSec: "तैयारी (सेकंड)",
    workSec: "कार्य (सेकंड)",
    restSec: "आराम (सेकंड)",
    rounds: "राउंड",
    round: "राउंड",
    start: "शुरू करें",
    pause: "रोकें",
    resume: "जारी रखें",
    reset: "रीसेट करें",
    finished: "सभी राउंड पूरे हो गए।",
  },
  ar: {
    prepare: "التحضير",
    work: "العمل",
    rest: "الراحة",
    done: "انتهى",
    prepareSec: "التحضير (ثوانٍ)",
    workSec: "العمل (ثوانٍ)",
    restSec: "الراحة (ثوانٍ)",
    rounds: "الجولات",
    round: "الجولة",
    start: "بدء",
    pause: "إيقاف مؤقت",
    resume: "استئناف",
    reset: "إعادة تعيين",
    finished: "اكتملت جميع الجولات.",
  },
  id: {
    prepare: "Persiapan",
    work: "Kerja",
    rest: "Istirahat",
    done: "Selesai",
    prepareSec: "Persiapan (detik)",
    workSec: "Kerja (detik)",
    restSec: "Istirahat (detik)",
    rounds: "Putaran",
    round: "Putaran",
    start: "Mulai",
    pause: "Jeda",
    resume: "Lanjutkan",
    reset: "Atur ulang",
    finished: "Semua putaran selesai.",
  },
} as const;

type Phase = "prepare" | "work" | "rest" | "done";
type Status = "idle" | "running" | "paused";

/**
 * Settings plus in-progress state, saved via @yunedia/state
 * (key yt-state:interval-timer:main). The step position is the
 * phase + round pair.
 */
interface IntervalSaved {
  prepareSec: number;
  workSec: number;
  restSec: number;
  rounds: number;
  phase: Phase;
  round: number;
  status: Status;
  /** Absolute end time (Date.now base) while running; null otherwise. */
  endAt: number | null;
  /** Frozen remaining ms while paused/idle (pausedRemainingMs). */
  remainingMs: number;
}

type IntervalBoot = IntervalSaved;

function phaseDurationMs(b: {
  prepareSec: number;
  workSec: number;
  restSec: number;
  phase: Phase;
}): number {
  return b.phase === "prepare"
    ? b.prepareSec * 1000
    : b.phase === "work"
      ? b.workSec * 1000
      : b.phase === "rest"
        ? b.restSec * 1000
        : 0;
}

/**
 * Restore semantics for a session left mid-run (reload, language
 * switch, tab close):
 * - Still running (endAt in the future): resume; remaining time is
 *   recomputed from the absolute end time.
 * - The current step had already ended while away: come back in the
 *   completed ("done") state rather than silently cascading through
 *   the remaining steps unobserved.
 * - Paused: restore step position and the frozen remaining time.
 * Settings are always restored. Malformed values fall back per field.
 */
function bootInterval(): IntervalBoot {
  const base: IntervalBoot = {
    prepareSec: 10,
    workSec: 30,
    restSec: 10,
    rounds: 8,
    phase: "prepare",
    round: 1,
    status: "idle",
    endAt: null,
    remainingMs: 10_000,
  };
  const saved = loadState<IntervalSaved | null>("interval-timer", "main", null);
  if (!saved || typeof saved !== "object") return base;
  const num = (v: unknown, fallback: number, min: number): number =>
    typeof v === "number" && Number.isFinite(v) ? Math.max(min, Math.floor(v)) : fallback;
  const b: IntervalBoot = {
    prepareSec: num(saved.prepareSec, base.prepareSec, 0),
    workSec: num(saved.workSec, base.workSec, 1),
    restSec: num(saved.restSec, base.restSec, 0),
    rounds: num(saved.rounds, base.rounds, 1),
    phase:
      saved.phase === "work" || saved.phase === "rest" || saved.phase === "done"
        ? saved.phase
        : "prepare",
    round: num(saved.round, 1, 1),
    status: "idle",
    endAt: null,
    remainingMs: 0,
  };
  b.remainingMs = phaseDurationMs(b);
  if (b.phase === "done") return b;
  if (saved.status === "paused") {
    b.status = "paused";
    if (typeof saved.remainingMs === "number" && saved.remainingMs > 0) {
      b.remainingMs = saved.remainingMs;
    }
  } else if (saved.status === "running" && typeof saved.endAt === "number") {
    if (saved.endAt > Date.now()) {
      b.status = "running";
      b.endAt = saved.endAt;
      b.remainingMs = remainingMs(saved.endAt, Date.now());
    } else {
      // Ended while away: restore as completed (see semantics above).
      b.phase = "done";
      b.remainingMs = 0;
    }
  }
  return b;
}

export default function IntervalTimer({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  // Settings and any in-progress session are restored by bootInterval().
  // It reads storage, so it must not run during render: the server
  // render is always the fresh base below, and a first client render
  // that adopted saved state here mismatched it (React #418 for every
  // returning user — docs/hydration-audit.md). A mount effect runs the
  // boot and adopts the result; the persistence paths stay closed
  // until `booted` flips, so the fresh base can never be written over
  // the saved record in the gap.
  const [prepareSec, setPrepareSec] = useState(10);
  const [workSec, setWorkSec] = useState(30);
  const [restSec, setRestSec] = useState(10);
  const [rounds, setRounds] = useState(8);

  const [phase, setPhase] = useState<Phase>("prepare");
  const [round, setRound] = useState(1);
  const [status, setStatus] = useState<Status>("idle");
  const [endAt, setEndAt] = useState<number | null>(null);
  const [remaining, setRemaining] = useState(10_000);
  const [booted, setBooted] = useState(false);
  const bootedRef = useRef(false);
  const [now, setNow] = useState(() => Date.now());
  const transitionRef = useRef(false);

  useEffect(() => {
    const b = bootInterval();
    bootedRef.current = true;
    setPrepareSec(b.prepareSec);
    setWorkSec(b.workSec);
    setRestSec(b.restSec);
    setRounds(b.rounds);
    setPhase(b.phase);
    setRound(b.round);
    setStatus(b.status);
    setEndAt(b.endAt);
    setRemaining(b.remainingMs);
    setBooted(true);
  }, []);

  const durationOf = (p: Phase): number =>
    p === "prepare"
      ? prepareSec * 1000
      : p === "work"
        ? workSec * 1000
        : p === "rest"
          ? restSec * 1000
          : 0;

  useEffect(() => {
    if (status !== "running") return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [status]);

  // Persist settings and progress on every change so a reload or a
  // language switch restores them (restore semantics: see bootInterval()).
  const writeState = (v: IntervalSaved) => saveState("interval-timer", "main", v);
  useEffect(() => {
    if (!booted) return;
    writeState({
      prepareSec,
      workSec,
      restSec,
      rounds,
      phase,
      round,
      status,
      endAt,
      remainingMs: remaining,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prepareSec, workSec, restSec, rounds, phase, round, status, endAt, remaining, booted]);

  const stateRef = useRef<IntervalSaved>({
    prepareSec,
    workSec,
    restSec,
    rounds,
    phase,
    round,
    status,
    endAt,
    remainingMs: remaining,
  });
  stateRef.current = {
    prepareSec,
    workSec,
    restSec,
    rounds,
    phase,
    round,
    status,
    endAt,
    remainingMs: remaining,
  };
  useEffect(() => {
    const flush = () => {
      if (bootedRef.current) writeState(stateRef.current);
    };
    window.addEventListener("pagehide", flush);
    return () => window.removeEventListener("pagehide", flush);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (status !== "running" || endAt === null || phase === "done") return;
    if (remainingMs(endAt, now) > 0 || transitionRef.current) return;
    transitionRef.current = true;

    // Decide the next phase. Rest is skipped after the final round.
    let next: Phase;
    let nextRound = round;
    if (phase === "prepare") {
      next = "work";
    } else if (phase === "work") {
      next = round >= rounds ? "done" : "rest";
    } else {
      next = "work";
      nextRound = round + 1;
    }
    beep(next === "work" ? 990 : next === "done" ? 880 : 550, 220);
    if (next === "done") beep(880, 300, 300);

    setPhase(next);
    setRound(nextRound);
    if (next === "done") {
      setEndAt(null);
      setRemaining(0);
      setStatus("idle");
    } else {
      const dur = durationOf(next);
      setRemaining(dur);
      setEndAt(Date.now() + dur);
    }
    setTimeout(() => {
      transitionRef.current = false;
    }, 500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, status, endAt, phase, round, rounds, prepareSec, workSec, restSec]);

  const display =
    phase === "done"
      ? 0
      : status === "running" && endAt !== null
        ? remainingMs(endAt, now)
        : remaining;

  const start = () => {
    ensureAudio();
    if (phase === "done") {
      setPhase("prepare");
      setRound(1);
      const dur = prepareSec * 1000;
      setRemaining(dur);
      setEndAt(Date.now() + dur);
    } else {
      setEndAt(Date.now() + remaining);
    }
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
    setPhase("prepare");
    setRound(1);
    setRemaining(prepareSec * 1000);
  };

  const num = (
    id: string,
    labelText: string,
    value: number,
    apply: (v: number) => void,
    min = 0,
  ) => (
    <div>
      <label className="yt-label" htmlFor={id}>
        {labelText}
      </label>
      <input
        id={id}
        className="yt-input"
        type="number"
        min={min}
        max={86400}
        value={value}
        disabled={status === "running"}
        onChange={(e) => {
          const v = Math.max(min, Number(e.target.value) || min);
          apply(v);
        }}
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
        {s.round} {Math.min(round, rounds)}/{rounds}
      </p>
      {phase === "done" && (
        <p role="status">
          <strong>{s.finished}</strong>
        </p>
      )}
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
        {num("yt-i-prepare", s.prepareSec, prepareSec, (v) => {
          setPrepareSec(v);
          if (status === "idle" && phase === "prepare") setRemaining(v * 1000);
        })}
        {num("yt-i-work", s.workSec, workSec, setWorkSec, 1)}
        {num("yt-i-rest", s.restSec, restSec, setRestSec)}
        {num("yt-i-rounds", s.rounds, rounds, setRounds, 1)}
      </div>
    </div>
  );
}
