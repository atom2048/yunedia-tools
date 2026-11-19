import { useEffect, useRef, useState } from "react";
import { createTranslator, type Locale } from "@yunedia/i18n";
import { formatHMS, remainingMs } from "@yunedia/core-time";
import { Button, Input, Progress, ShareLinkButton } from "@yunedia/ui/react";
import { readShareState } from "@yunedia/ui/share-state";
import { useToolTracker } from "@yunedia/ui/analytics/react";
import { beep, ensureAudio } from "../lib/beep";
import { useScreenWakeLock } from "../lib/wake-lock";

const STR = {
  en: {
    label: "Label",
    labelPlaceholder: "e.g. Pasta",
    hours: "Hours",
    minutes: "Minutes",
    seconds: "Seconds",
    add: "Add timer",
    start: "Start",
    pause: "Pause",
    resume: "Resume",
    reset: "Reset",
    del: "Delete",
    finished: "Finished",
    empty: "No timers yet. Add one above.",
    invalid: "Set a duration longer than zero.",
    defaultLabel: "Timer",
    presets: "Presets",
    shortcutsHelp: "Keyboard: Space = start/pause the selected timer, R = reset",
  },
  ja: {
    label: "ラベル",
    labelPlaceholder: "例：パスタ",
    hours: "時",
    minutes: "分",
    seconds: "秒",
    add: "タイマーを追加",
    start: "開始",
    pause: "一時停止",
    resume: "再開",
    reset: "リセット",
    del: "削除",
    finished: "終了",
    empty: "タイマーはまだありません。上から追加してください。",
    invalid: "0より長い時間を設定してください。",
    defaultLabel: "タイマー",
    presets: "プリセット",
    shortcutsHelp: "キーボード：Space = 選択中のタイマーを開始/一時停止、R = リセット",
  },
  es: {
    label: "Etiqueta",
    labelPlaceholder: "p. ej., Pasta",
    hours: "Horas",
    minutes: "Minutos",
    seconds: "Segundos",
    add: "Añadir temporizador",
    start: "Iniciar",
    pause: "Pausar",
    resume: "Reanudar",
    reset: "Restablecer",
    del: "Eliminar",
    finished: "Finalizado",
    empty: "Aún no hay temporizadores. Añade uno arriba.",
    invalid: "Establece una duración mayor que cero.",
    defaultLabel: "Temporizador",
    presets: "Preajustes",
    shortcutsHelp: "Teclado: Espacio = iniciar/pausar el temporizador seleccionado, R = restablecer",
  },
  fr: {
    label: "Libellé",
    labelPlaceholder: "ex. : Pâtes",
    hours: "Heures",
    minutes: "Minutes",
    seconds: "Secondes",
    add: "Ajouter un minuteur",
    start: "Démarrer",
    pause: "Pause",
    resume: "Reprendre",
    reset: "Réinitialiser",
    del: "Supprimer",
    finished: "Terminé",
    empty: "Aucun minuteur pour le moment. Ajoutez-en un ci-dessus.",
    invalid: "Définissez une durée supérieure à zéro.",
    defaultLabel: "Minuteur",
    presets: "Préréglages",
    shortcutsHelp: "Clavier : Espace = démarrer/mettre en pause le minuteur sélectionné, R = réinitialiser",
  },
  de: {
    label: "Bezeichnung",
    labelPlaceholder: "z. B. Pasta",
    hours: "Stunden",
    minutes: "Minuten",
    seconds: "Sekunden",
    add: "Timer hinzufügen",
    start: "Start",
    pause: "Pause",
    resume: "Fortsetzen",
    reset: "Zurücksetzen",
    del: "Löschen",
    finished: "Fertig",
    empty: "Noch keine Timer. Füge oben einen hinzu.",
    invalid: "Stelle eine Dauer größer als null ein.",
    defaultLabel: "Timer",
    presets: "Voreinstellungen",
    shortcutsHelp: "Tastatur: Leertaste = ausgewählten Timer starten/pausieren, R = Zurücksetzen",
  },
  "pt-BR": {
    label: "Rótulo",
    labelPlaceholder: "ex.: Macarrão",
    hours: "Horas",
    minutes: "Minutos",
    seconds: "Segundos",
    add: "Adicionar timer",
    start: "Iniciar",
    pause: "Pausar",
    resume: "Continuar",
    reset: "Redefinir",
    del: "Excluir",
    finished: "Concluído",
    empty: "Nenhum timer ainda. Adicione um acima.",
    invalid: "Defina uma duração maior que zero.",
    defaultLabel: "Timer",
    presets: "Predefinições",
    shortcutsHelp: "Teclado: Espaço = iniciar/pausar o timer selecionado, R = redefinir",
  },
  ko: {
    label: "라벨",
    labelPlaceholder: "예: 파스타",
    hours: "시간",
    minutes: "분",
    seconds: "초",
    add: "타이머 추가",
    start: "시작",
    pause: "일시 정지",
    resume: "계속",
    reset: "초기화",
    del: "삭제",
    finished: "종료",
    empty: "아직 타이머가 없습니다. 위에서 추가하세요.",
    invalid: "0보다 긴 시간을 설정하세요.",
    defaultLabel: "타이머",
    presets: "프리셋",
    shortcutsHelp: "키보드: Space = 선택한 타이머 시작/일시 정지, R = 초기화",
  },
  "zh-Hans": {
    label: "标签",
    labelPlaceholder: "例如：意面",
    hours: "小时",
    minutes: "分钟",
    seconds: "秒",
    add: "添加计时器",
    start: "开始",
    pause: "暂停",
    resume: "继续",
    reset: "重置",
    del: "删除",
    finished: "已结束",
    empty: "尚无计时器。在上方添加一个。",
    invalid: "请设置大于零的时长。",
    defaultLabel: "计时器",
    presets: "预设",
    shortcutsHelp: "键盘：空格 = 开始/暂停所选计时器，R = 重置",
  },
  "zh-Hant": {
    label: "標籤",
    labelPlaceholder: "例如：義大利麵",
    hours: "小時",
    minutes: "分鐘",
    seconds: "秒",
    add: "新增計時器",
    start: "開始",
    pause: "暫停",
    resume: "繼續",
    reset: "重設",
    del: "刪除",
    finished: "已結束",
    empty: "尚無計時器。在上方新增一個。",
    invalid: "請設定大於零的時長。",
    defaultLabel: "計時器",
    presets: "預設",
    shortcutsHelp: "鍵盤：空白鍵 = 開始/暫停所選計時器，R = 重設",
  },
  hi: {
    label: "लेबल",
    labelPlaceholder: "जैसे पास्ता",
    hours: "घंटे",
    minutes: "मिनट",
    seconds: "सेकंड",
    add: "टाइमर जोड़ें",
    start: "शुरू करें",
    pause: "रोकें",
    resume: "जारी रखें",
    reset: "रीसेट करें",
    del: "हटाएँ",
    finished: "समाप्त",
    empty: "अभी कोई टाइमर नहीं है। ऊपर एक जोड़ें।",
    invalid: "शून्य से अधिक अवधि सेट करें।",
    defaultLabel: "टाइमर",
    presets: "प्रीसेट",
    shortcutsHelp: "कीबोर्ड: Space = चुना टाइमर शुरू/रोकें, R = रीसेट",
  },
  ar: {
    label: "التسمية",
    labelPlaceholder: "مثال: باستا",
    hours: "ساعات",
    minutes: "دقائق",
    seconds: "ثوانٍ",
    add: "إضافة مؤقّت",
    start: "ابدأ",
    pause: "إيقاف مؤقت",
    resume: "استئناف",
    reset: "إعادة تعيين",
    del: "حذف",
    finished: "انتهى",
    empty: "لا توجد مؤقّتات بعد. أضف واحدًا أعلاه.",
    invalid: "عيّن مدة أطول من الصفر.",
    defaultLabel: "المؤقّت",
    presets: "إعدادات مسبقة",
    shortcutsHelp: "لوحة المفاتيح: المسافة = بدء/إيقاف المؤقّت المحدد مؤقتًا، R = إعادة تعيين",
  },
  id: {
    label: "Label",
    labelPlaceholder: "mis. Pasta",
    hours: "Jam",
    minutes: "Menit",
    seconds: "Detik",
    add: "Tambah timer",
    start: "Mulai",
    pause: "Jeda",
    resume: "Lanjutkan",
    reset: "Atur ulang",
    del: "Hapus",
    finished: "Selesai",
    empty: "Belum ada timer. Tambahkan satu di atas.",
    invalid: "Atur durasi lebih dari nol.",
    defaultLabel: "Timer",
    presets: "Prasetel",
    shortcutsHelp: "Keyboard: Spasi = mulai/jeda timer terpilih, R = atur ulang",
  },
} as const;

interface TimerItem {
  id: string;
  label: string;
  totalMs: number;
  /** Absolute end timestamp while running, null while paused/idle. */
  endAt: number | null;
  /** Remaining ms while paused/idle. */
  remaining: number;
  done: boolean;
}

const STORAGE_KEY = "yt-timers";

/** One-tap durations (minutes) offered as preset chips. */
const PRESET_MINUTES = [1, 3, 5, 10, 15, 30, 60] as const;

function loadTimers(): TimerItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as TimerItem[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    /* ignore */
  }
  return [];
}

export default function MultiTimer({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  // G1 analytics (docs/growth/ANALYTICS_PRIVACY.md): completion =
  // a timer reaching zero. Each timer is a keyed operation, so
  // several running timers latch independently.
  const tracker = useToolTracker("timer");
  // loadTimers() reads localStorage, so it must not run during
  // render: the server render is always the empty list, and a first
  // client render that adopted saved timers here mismatched it
  // (React #418 for every returning user — docs/hydration-audit.md).
  // The list starts empty on both sides; a mount effect loads the
  // saved timers, and the save effect stays closed until `loaded`
  // flips, so the empty list can never be written over them.
  const [timers, setTimers] = useState<TimerItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [label, setLabel] = useState("");
  const [h, setH] = useState(0);
  const [m, setM] = useState(5);
  const [sec, setSec] = useState(0);
  const [error, setError] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const beepedRef = useRef<Set<string>>(new Set());

  // Keep the screen on while any timer is counting down; the lock is
  // released when the last running timer pauses, finishes or is
  // deleted, and on unmount.
  useScreenWakeLock(timers.some((t) => t.endAt !== null));

  useEffect(() => {
    setTimers(loadTimers());
    setLoaded(true);
  }, []);

  const tr = createTranslator(locale);

  // G5 share state (docs/growth/SHARING_DESIGN.md): a `#s=` fragment
  // may carry {d: [seconds, ...]} — timer durations only, never
  // labels (labels are user text). Received timers are added idle
  // with the default label; nothing is started and nothing counts
  // until the recipient starts one (resume opens the operation,
  // exactly as for timers restored from localStorage). At most 10
  // durations are accepted, each between 5 seconds and 24 hours.
  const shareAppliedRef = useRef(false);
  useEffect(() => {
    if (!loaded || shareAppliedRef.current) return;
    shareAppliedRef.current = true;
    const st = readShareState();
    if (!st || !Array.isArray(st.d)) return;
    const durations = st.d
      .filter(
        (v): v is number =>
          typeof v === "number" && Number.isInteger(v) && v >= 5 && v <= 86400,
      )
      .slice(0, 10);
    if (durations.length === 0) return;
    setTimers((prev) => [
      ...prev,
      ...durations.map((sec, i) => ({
        id: `shared-${Date.now()}-${i}`,
        label: s.defaultLabel,
        totalMs: sec * 1000,
        endAt: null,
        remaining: sec * 1000,
        done: false,
      })),
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(timers));
    } catch {
      /* storage unavailable */
    }
  }, [timers, loaded]);

  // Detect finishes on each tick.
  useEffect(() => {
    const newlyDone = timers.filter(
      (t) => t.endAt !== null && !t.done && remainingMs(t.endAt, now) <= 0,
    );
    if (newlyDone.length === 0) return;
    for (const t of newlyDone) {
      // G1 analytics: a finish counts only for timers started or
      // resumed in this session — the tracker latch drops the
      // rest (timers restored from localStorage that expire
      // passively are excluded, METRICS_DEFINITIONS §3.4).
      tracker.completed(t.id);
      if (!beepedRef.current.has(t.id)) {
        beepedRef.current.add(t.id);
        beep(880, 250);
        beep(880, 250, 350);
      }
    }
    setTimers((prev) =>
      prev.map((t) =>
        t.endAt !== null && !t.done && remainingMs(t.endAt, now) <= 0
          ? { ...t, done: true, endAt: null, remaining: 0 }
          : t,
      ),
    );
  }, [now, timers]);

  const addTimerWith = (totalMs: number) => {
    if (totalMs <= 0) {
      setError(s.invalid);
      return;
    }
    setError("");
    ensureAudio();
    const item: TimerItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      label: label.trim() || s.defaultLabel,
      totalMs,
      endAt: Date.now() + totalMs,
      remaining: totalMs,
      done: false,
    };
    setTimers((prev) => [...prev, item]);
    setActiveId(item.id);
    setLabel("");
    tracker.started(item.id);
  };

  const addTimer = () => addTimerWith((h * 3600 + m * 60 + sec) * 1000);

  const pause = (t: TimerItem) => {
    if (t.endAt === null) return;
    const rem = remainingMs(t.endAt, Date.now());
    setTimers((prev) =>
      prev.map((x) => (x.id === t.id ? { ...x, endAt: null, remaining: rem } : x)),
    );
  };

  const resume = (t: TimerItem) => {
    ensureAudio();
    beepedRef.current.delete(t.id);
    setTimers((prev) =>
      prev.map((x) =>
        x.id === t.id ? { ...x, endAt: Date.now() + x.remaining, done: false } : x,
      ),
    );
    // Resuming (including a timer restored from localStorage)
    // opens the operation in this session, so its finish counts.
    tracker.started(t.id);
  };

  const reset = (t: TimerItem) => {
    beepedRef.current.delete(t.id);
    setTimers((prev) =>
      prev.map((x) =>
        x.id === t.id ? { ...x, endAt: null, remaining: x.totalMs, done: false } : x,
      ),
    );
  };

  const remove = (id: string) => {
    // Deleting a still-running timer is a user-initiated abort
    // (METRICS_DEFINITIONS §3.3); deleting a paused or finished
    // one emits nothing because its operation is closed/absent.
    const target = timers.find((x) => x.id === id);
    if (target && target.endAt !== null && !target.done) {
      tracker.cancelled(id);
    }
    setTimers((prev) => prev.filter((x) => x.id !== id));
  };

  // Keyboard control targets the most recently added or interacted-with
  // timer (falling back to the last timer in the list).
  const activeTimer =
    timers.find((t) => t.id === activeId) ?? timers[timers.length - 1];
  const activeRef = useRef(activeTimer);
  activeRef.current = activeTimer;
  const actionsRef = useRef({ pause, resume, reset });
  actionsRef.current = { pause, resume, reset };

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
      const t = activeRef.current;
      if (!t) return;
      if (e.key === " ") {
        // Leave Space alone when a button has focus: the button's own
        // Space activation must win.
        if (target && target.closest("button, a")) return;
        e.preventDefault();
        if (t.endAt !== null) actionsRef.current.pause(t);
        else if (t.done) {
          actionsRef.current.reset(t);
          actionsRef.current.resume({ ...t, remaining: t.totalMs, done: false });
        } else actionsRef.current.resume(t);
      } else if (e.key === "r" || e.key === "R") {
        actionsRef.current.reset(t);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div>
      <style>{`@keyframes yt-flash { 0%,100% { outline: 3px solid transparent; } 50% { outline: 3px solid var(--yt-danger); } } .yt-timer-done { animation: yt-flash 1s ease-in-out 6; }`}</style>
      <div className="yt-row">
        <Input
          id="yt-t-label"
          label={s.label}
          type="text"
          value={label}
          placeholder={s.labelPlaceholder}
          onChange={(e) => setLabel(e.target.value)}
        />
        <Input
          id="yt-t-h"
          label={s.hours}
          type="number"
          min={0}
          max={99}
          value={h}
          onChange={(e) => setH(Number(e.target.value))}
        />
        <Input
          id="yt-t-m"
          label={s.minutes}
          type="number"
          min={0}
          max={59}
          value={m}
          onChange={(e) => setM(Number(e.target.value))}
        />
        <Input
          id="yt-t-s"
          label={s.seconds}
          type="number"
          min={0}
          max={59}
          value={sec}
          onChange={(e) => setSec(Number(e.target.value))}
        />
        <Button variant="primary" onClick={addTimer}>
          {s.add}
        </Button>
      </div>
      <div className="yt-row" style={{ marginTop: "0.75rem", flexWrap: "wrap" }}>
        <span className="yt-label" style={{ margin: 0 }}>
          {s.presets}
        </span>
        {PRESET_MINUTES.map((min) => (
          <Button key={min} onClick={() => addTimerWith(min * 60 * 1000)}>
            {formatHMS(min * 60 * 1000)}
          </Button>
        ))}
      </div>
      {timers.length > 0 && (
        <div className="yt-row" style={{ marginTop: "0.75rem", flexWrap: "wrap" }}>
          <ShareLinkButton
            label={tr("share.link")}
            copiedLabel={tr("share.copied")}
            getState={() => ({
              d: timers.map((tm) => Math.round(tm.totalMs / 1000)),
            })}
          />
        </div>
      )}
      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}
      <p className="yt-muted">{s.shortcutsHelp}</p>

      {timers.length === 0 ? (
        <p className="yt-muted">{s.empty}</p>
      ) : (
        <div className="yt-grid" style={{ marginTop: "1rem" }}>
          {timers.map((t) => {
            const rem = t.endAt !== null ? remainingMs(t.endAt, now) : t.remaining;
            const pct = t.totalMs > 0 ? Math.min(100, (rem / t.totalMs) * 100) : 0;
            return (
              <article
                key={t.id}
                className={`yt-card${t.done ? " yt-timer-done" : ""}`}
                onClick={() => setActiveId(t.id)}
              >
                <h3>
                  {t.label} {t.done && <span className="yt-badge">{s.finished}</span>}
                </h3>
                <p className="yt-big-display">{formatHMS(rem)}</p>
                <Progress value={Math.round(pct)} label={t.label} />
                <div className="yt-row" style={{ marginTop: "0.75rem" }}>
                  {t.endAt !== null ? (
                    <Button
                      onClick={() => pause(t)}
                      title={`${s.pause} (Space)`}
                      aria-keyshortcuts="Space"
                    >
                      {s.pause}
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      onClick={() => resume(t)}
                      title={`${t.done || rem < t.totalMs ? s.resume : s.start} (Space)`}
                      aria-keyshortcuts="Space"
                    >
                      {t.done || rem < t.totalMs ? s.resume : s.start}
                    </Button>
                  )}
                  <Button
                    onClick={() => reset(t)}
                    title={`${s.reset} (R)`}
                    aria-keyshortcuts="R"
                  >
                    {s.reset}
                  </Button>
                  <Button variant="danger" onClick={() => remove(t.id)}>
                    {s.del}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
