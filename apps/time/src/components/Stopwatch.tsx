import { useEffect, useRef, useState } from "react";
import { createTranslator, type Locale } from "@yunedia/i18n";
import { loadState, removeState, saveState } from "@yunedia/state";
import { Button, ShareLinkButton } from "@yunedia/ui/react";
import { useToolTracker } from "@yunedia/ui/analytics/react";
import { useScreenWakeLock } from "../lib/wake-lock";

const STR = {
  en: {
    start: "Start",
    stop: "Stop",
    resume: "Resume",
    lap: "Lap",
    reset: "Reset",
    exportCsv: "Export CSV",
    copy: "Copy",
    copied: "Copied",
    lapCol: "Lap",
    lapTime: "Lap time",
    totalTime: "Total time",
    fastest: "Fastest",
    slowest: "Slowest",
    noLaps: "No laps yet.",
    shortcutsHelp: "Keyboard: Space = start/stop, L = lap, R = reset",
  },
  ja: {
    start: "開始",
    stop: "停止",
    resume: "再開",
    lap: "ラップ",
    reset: "リセット",
    exportCsv: "CSV出力",
    copy: "コピー",
    copied: "コピーしました",
    lapCol: "ラップ",
    lapTime: "ラップタイム",
    totalTime: "合計時間",
    fastest: "最速",
    slowest: "最遅",
    noLaps: "ラップはまだありません。",
    shortcutsHelp: "キーボード：Space = 開始/停止、L = ラップ、R = リセット",
  },
  es: {
    start: "Iniciar",
    stop: "Detener",
    resume: "Reanudar",
    lap: "Vuelta",
    reset: "Restablecer",
    exportCsv: "Exportar CSV",
    copy: "Copiar",
    copied: "Copiado",
    lapCol: "Vuelta",
    lapTime: "Tiempo de vuelta",
    totalTime: "Tiempo total",
    fastest: "La más rápida",
    slowest: "La más lenta",
    noLaps: "Aún no hay vueltas.",
    shortcutsHelp: "Teclado: Espacio = iniciar/detener, L = vuelta, R = restablecer",
  },
  fr: {
    start: "Démarrer",
    stop: "Arrêter",
    resume: "Reprendre",
    lap: "Tour",
    reset: "Réinitialiser",
    exportCsv: "Exporter en CSV",
    copy: "Copier",
    copied: "Copié",
    lapCol: "Tour",
    lapTime: "Temps au tour",
    totalTime: "Temps total",
    fastest: "Le plus rapide",
    slowest: "Le plus lent",
    noLaps: "Aucun tour pour le moment.",
    shortcutsHelp: "Clavier : Espace = démarrer/arrêter, L = tour, R = réinitialiser",
  },
  de: {
    start: "Start",
    stop: "Stopp",
    resume: "Fortsetzen",
    lap: "Runde",
    reset: "Zurücksetzen",
    exportCsv: "CSV exportieren",
    copy: "Kopieren",
    copied: "Kopiert",
    lapCol: "Runde",
    lapTime: "Rundenzeit",
    totalTime: "Gesamtzeit",
    fastest: "Schnellste",
    slowest: "Langsamste",
    noLaps: "Noch keine Runden.",
    shortcutsHelp: "Tastatur: Leertaste = Start/Stopp, L = Runde, R = Zurücksetzen",
  },
  "pt-BR": {
    start: "Iniciar",
    stop: "Parar",
    resume: "Continuar",
    lap: "Volta",
    reset: "Redefinir",
    exportCsv: "Exportar CSV",
    copy: "Copiar",
    copied: "Copiado",
    lapCol: "Volta",
    lapTime: "Tempo da volta",
    totalTime: "Tempo total",
    fastest: "Mais rápida",
    slowest: "Mais lenta",
    noLaps: "Nenhuma volta ainda.",
    shortcutsHelp: "Teclado: Espaço = iniciar/parar, L = volta, R = redefinir",
  },
  ko: {
    start: "시작",
    stop: "정지",
    resume: "계속",
    lap: "랩",
    reset: "초기화",
    exportCsv: "CSV 내보내기",
    copy: "복사",
    copied: "복사됨",
    lapCol: "랩",
    lapTime: "랩 타임",
    totalTime: "전체 시간",
    fastest: "가장 빠름",
    slowest: "가장 느림",
    noLaps: "아직 랩이 없습니다.",
    shortcutsHelp: "키보드: Space = 시작/정지, L = 랩, R = 초기화",
  },
  "zh-Hans": {
    start: "开始",
    stop: "停止",
    resume: "继续",
    lap: "计圈",
    reset: "重置",
    exportCsv: "导出 CSV",
    copy: "复制",
    copied: "已复制",
    lapCol: "圈",
    lapTime: "单圈时间",
    totalTime: "总时间",
    fastest: "最快",
    slowest: "最慢",
    noLaps: "尚无圈速记录。",
    shortcutsHelp: "键盘：空格 = 开始/停止，L = 计圈，R = 重置",
  },
  "zh-Hant": {
    start: "開始",
    stop: "停止",
    resume: "繼續",
    lap: "計圈",
    reset: "重設",
    exportCsv: "匯出 CSV",
    copy: "複製",
    copied: "已複製",
    lapCol: "圈",
    lapTime: "單圈時間",
    totalTime: "總時間",
    fastest: "最快",
    slowest: "最慢",
    noLaps: "尚無圈速記錄。",
    shortcutsHelp: "鍵盤：空白鍵 = 開始/停止，L = 計圈，R = 重設",
  },
  hi: {
    start: "शुरू करें",
    stop: "रोकें",
    resume: "जारी रखें",
    lap: "लैप",
    reset: "रीसेट करें",
    exportCsv: "CSV निर्यात करें",
    copy: "कॉपी करें",
    copied: "कॉपी हो गया",
    lapCol: "लैप",
    lapTime: "लैप समय",
    totalTime: "कुल समय",
    fastest: "सबसे तेज़",
    slowest: "सबसे धीमा",
    noLaps: "अभी कोई लैप नहीं है।",
    shortcutsHelp: "कीबोर्ड: Space = शुरू/रोकें, L = लैप, R = रीसेट",
  },
  ar: {
    start: "ابدأ",
    stop: "إيقاف",
    resume: "استئناف",
    lap: "لفة",
    reset: "إعادة تعيين",
    exportCsv: "تصدير CSV",
    copy: "نسخ",
    copied: "تم النسخ",
    lapCol: "اللفة",
    lapTime: "وقت اللفة",
    totalTime: "الوقت الإجمالي",
    fastest: "الأسرع",
    slowest: "الأبطأ",
    noLaps: "لا توجد لفات بعد.",
    shortcutsHelp: "لوحة المفاتيح: المسافة = بدء/إيقاف، L = لفة، R = إعادة تعيين",
  },
  id: {
    start: "Mulai",
    stop: "Berhenti",
    resume: "Lanjutkan",
    lap: "Putaran",
    reset: "Atur ulang",
    exportCsv: "Ekspor CSV",
    copy: "Salin",
    copied: "Disalin",
    lapCol: "Putaran",
    lapTime: "Waktu putaran",
    totalTime: "Total waktu",
    fastest: "Tercepat",
    slowest: "Terlambat",
    noLaps: "Belum ada putaran.",
    shortcutsHelp: "Keyboard: Spasi = mulai/berhenti, L = putaran, R = atur ulang",
  },
} as const;

interface Lap {
  n: number;
  lapMs: number;
  totalMs: number;
}

/** MM:SS.cs (centiseconds). Hours are folded into minutes. */
function fmt(ms: number): string {
  const totalCs = Math.floor(ms / 10);
  const cs = totalCs % 100;
  const totalSec = Math.floor(totalCs / 100);
  const sec = totalSec % 60;
  const min = Math.floor(totalSec / 60);
  return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
}

type SwPhase = "idle" | "running" | "paused";

interface StopwatchSaved {
  phase: SwPhase;
  /** Absolute Date.now() at which the current running segment began. */
  startedAt: number | null;
  /** Elapsed ms accumulated before the current segment. */
  accumulatedMs: number;
  laps: Lap[];
}

/**
 * Load and sanitize the saved stopwatch session. A stopwatch that was
 * running when the page was left restores as running: the elapsed time
 * is recomputed from the absolute start timestamp, so time spent away
 * counts exactly as if the page had stayed open. A paused stopwatch
 * restores with its accumulated time and laps. Anything malformed is
 * treated as "no saved session".
 */
function loadStopwatch(): StopwatchSaved | null {
  const raw = loadState<StopwatchSaved | null>("stopwatch", "main", null);
  if (!raw || typeof raw !== "object") return null;
  const startedAt =
    typeof raw.startedAt === "number" && raw.startedAt > 0 ? raw.startedAt : null;
  const accumulatedMs =
    typeof raw.accumulatedMs === "number" && raw.accumulatedMs >= 0
      ? raw.accumulatedMs
      : 0;
  const laps = Array.isArray(raw.laps)
    ? raw.laps.filter(
        (l): l is Lap =>
          !!l &&
          typeof l.n === "number" &&
          typeof l.lapMs === "number" &&
          typeof l.totalMs === "number",
      )
    : [];
  if (raw.phase === "running" && startedAt !== null) {
    return { phase: "running", startedAt, accumulatedMs, laps };
  }
  if (accumulatedMs > 0 || laps.length > 0) {
    return { phase: "paused", startedAt: null, accumulatedMs, laps };
  }
  return null;
}

export default function Stopwatch({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const tr = createTranslator(locale);
  // The saved session is restored in an effect below, NOT during
  // render: reading storage in a state initializer makes the first
  // client render differ from the server render (which always starts
  // fresh) and hydration fails with React error #418 whenever a
  // returning user has a saved session.
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [laps, setLaps] = useState<Lap[]>([]);
  const [copied, setCopied] = useState(false);
  // Wall-clock (Date.now) stamps, not performance.now: the start stamp
  // must survive a reload so a running stopwatch can be restored.
  const startStampRef = useRef(0);
  const accumulatedRef = useRef(0);
  const lapsRef = useRef(laps);
  lapsRef.current = laps;

  // G3 instrumentation (G1 pattern; METRICS_DEFINITIONS §1.1 —
  // stopwatch): Start opens an operation, Stop with a recorded
  // result completes it, Reset while running cancels it. A
  // stopwatch restored as running has its operation opened for
  // this episode too: the measurement is genuinely in progress
  // in this page view, and otherwise exactly the long
  // measurements §3.2 cares about could never complete.
  const tracker = useToolTracker("stopwatch");

  // Restore the saved session once, right after mount.
  useEffect(() => {
    const saved = loadStopwatch();
    if (!saved) return;
    startStampRef.current = saved.startedAt ?? 0;
    accumulatedRef.current = saved.accumulatedMs;
    setLaps(saved.laps);
    setElapsed(
      saved.accumulatedMs +
        (saved.startedAt ? Date.now() - saved.startedAt : 0),
    );
    setRunning(saved.phase === "running");
    if (saved.phase === "running") tracker.started();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentElapsed = (): number =>
    accumulatedRef.current +
    (startStampRef.current ? Date.now() - startStampRef.current : 0);

  const persist = () => {
    saveState<StopwatchSaved>("stopwatch", "main", {
      phase: startStampRef.current ? "running" : "paused",
      startedAt: startStampRef.current || null,
      accumulatedMs: accumulatedRef.current,
      laps: lapsRef.current,
    });
  };
  const persistRef = useRef(persist);
  persistRef.current = persist;

  // Keep the screen on while the stopwatch is running; the lock is
  // released automatically on stop, reset and unmount.
  useScreenWakeLock(running);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setElapsed(currentElapsed()), 31);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  // Flush the latest snapshot when the page is hidden or unloaded, so a
  // language switch or tab close never loses the current state.
  useEffect(() => {
    const flush = () => {
      if (startStampRef.current || accumulatedRef.current > 0) persistRef.current();
    };
    const onVis = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const start = () => {
    startStampRef.current = Date.now();
    setRunning(true);
    tracker.started();
    persist();
  };
  const stop = () => {
    accumulatedRef.current = currentElapsed();
    startStampRef.current = 0;
    setElapsed(accumulatedRef.current);
    setRunning(false);
    if (accumulatedRef.current > 0) tracker.completed();
    persist();
  };
  const reset = () => {
    if (startStampRef.current) tracker.cancelled();
    setRunning(false);
    startStampRef.current = 0;
    accumulatedRef.current = 0;
    setElapsed(0);
    setLaps([]);
    lapsRef.current = [];
    removeState("stopwatch", "main");
  };
  const lap = () => {
    const total = currentElapsed();
    const prevTotal = laps.length ? laps[laps.length - 1]!.totalMs : 0;
    const next = [...laps, { n: laps.length + 1, lapMs: total - prevTotal, totalMs: total }];
    setLaps(next);
    lapsRef.current = next;
    persist();
  };

  // Keyboard control: Space = start/stop, L = lap, R = reset. Ignored
  // while typing in a field; Space is also left to a focused button so
  // its native activation wins.
  const kbRef = useRef({ start, stop, lap, reset, running });
  kbRef.current = { start, stop, lap, reset, running };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const kb = kbRef.current;
      if (e.key === " ") {
        if (target && target.closest("button, a")) return;
        e.preventDefault();
        if (kb.running) kb.stop();
        else kb.start();
      } else if (e.key === "l" || e.key === "L") {
        if (kb.running) kb.lap();
      } else if (e.key === "r" || e.key === "R") {
        kb.reset();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const fastestMs = laps.length >= 2 ? Math.min(...laps.map((l) => l.lapMs)) : null;
  const slowestMs = laps.length >= 2 ? Math.max(...laps.map((l) => l.lapMs)) : null;

  const tableText = (): string =>
    [
      `${s.lapCol}\t${s.lapTime}\t${s.totalTime}`,
      ...laps.map((l) => `${l.n}\t${fmt(l.lapMs)}\t${fmt(l.totalMs)}`),
    ].join("\n");

  const exportCsv = () => {
    const csv = [
      "Lap,Lap Time,Total Time",
      ...laps.map((l) => `${l.n},${fmt(l.lapMs)},${fmt(l.totalMs)}`),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "stopwatch-laps.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyTable = async () => {
    try {
      await navigator.clipboard.writeText(tableText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div>
      <p className="yt-big-display" style={{ fontVariantNumeric: "tabular-nums" }}>
        {fmt(elapsed)}
      </p>
      <div className="yt-action-row">
        {running ? (
          <Button
            variant="danger"
            onClick={stop}
            title={`${s.stop} (Space)`}
            aria-keyshortcuts="Space"
          >
            {s.stop}
          </Button>
        ) : (
          <Button
            variant="primary"
            onClick={start}
            title={`${elapsed > 0 ? s.resume : s.start} (Space)`}
            aria-keyshortcuts="Space"
          >
            {elapsed > 0 ? s.resume : s.start}
          </Button>
        )}
        <Button
          onClick={lap}
          disabled={!running}
          title={`${s.lap} (L)`}
          aria-keyshortcuts="L"
        >
          {s.lap}
        </Button>
        <Button onClick={reset} title={`${s.reset} (R)`} aria-keyshortcuts="R">
          {s.reset}
        </Button>
        <Button variant="ghost" onClick={exportCsv} disabled={laps.length === 0}>
          {s.exportCsv}
        </Button>
        <Button variant="ghost" onClick={copyTable} disabled={laps.length === 0}>
          {copied ? s.copied : s.copy}
        </Button>
        <ShareLinkButton
          variant="ghost"
          label={tr("share.toolLink")}
          copiedLabel={tr("share.copied")}
        />
      </div>
      <p className="yt-muted">{s.shortcutsHelp}</p>

      {laps.length === 0 ? (
        <p className="yt-muted">{s.noLaps}</p>
      ) : (
        <table className="yt-table" style={{ marginTop: "1rem" }}>
          <thead>
            <tr>
              <th>{s.lapCol}</th>
              <th>{s.lapTime}</th>
              <th>{s.totalTime}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {laps.map((l) => {
              const isFast = fastestMs !== null && l.lapMs === fastestMs;
              const isSlow =
                slowestMs !== null && l.lapMs === slowestMs && slowestMs !== fastestMs;
              return (
                <tr
                  key={l.n}
                  style={
                    isFast
                      ? { color: "var(--yt-success)", fontWeight: 600 }
                      : isSlow
                        ? { color: "var(--yt-danger)", fontWeight: 600 }
                        : undefined
                  }
                >
                  <td>{l.n}</td>
                  <td>{fmt(l.lapMs)}</td>
                  <td>{fmt(l.totalMs)}</td>
                  <td>{isFast ? s.fastest : isSlow ? s.slowest : ""}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
