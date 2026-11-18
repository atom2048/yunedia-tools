import { useEffect, useRef, useState } from "react";
import { localeTag, type Locale } from "@yunedia/i18n";
import { listTimeZones } from "@yunedia/core-time";
import { loadState, saveState } from "@yunedia/state";
import { Button, Segmented, Select } from "@yunedia/ui/react";
import { isWakeLockSupported, useScreenWakeLock } from "../lib/wake-lock";

const STR = {
  en: {
    digital: "Digital",
    analog: "Analog",
    world: "World",
    fullscreen: "Full screen",
    addZone: "Add time zone",
    add: "Add",
    remove: "Remove",
    yourTime: "Your time zone",
    modeLabel: "Clock mode",
    keepScreenOn: "Keep screen on",
  },
  ja: {
    digital: "デジタル",
    analog: "アナログ",
    world: "世界時計",
    fullscreen: "全画面",
    addZone: "タイムゾーンを追加",
    add: "追加",
    remove: "削除",
    yourTime: "あなたのタイムゾーン",
    modeLabel: "時計モード",
    keepScreenOn: "画面オンを維持",
  },
  es: {
    digital: "Digital",
    analog: "Analógico",
    world: "Mundial",
    fullscreen: "Pantalla completa",
    addZone: "Añadir zona horaria",
    add: "Añadir",
    remove: "Quitar",
    yourTime: "Tu zona horaria",
    modeLabel: "Modo de reloj",
    keepScreenOn: "Mantener la pantalla encendida",
  },
  fr: {
    digital: "Numérique",
    analog: "Analogique",
    world: "Mondiale",
    fullscreen: "Plein écran",
    addZone: "Ajouter un fuseau horaire",
    add: "Ajouter",
    remove: "Supprimer",
    yourTime: "Votre fuseau horaire",
    modeLabel: "Mode d'horloge",
    keepScreenOn: "Garder l'écran allumé",
  },
  de: {
    digital: "Digital",
    analog: "Analog",
    world: "Weltuhr",
    fullscreen: "Vollbild",
    addZone: "Zeitzone hinzufügen",
    add: "Hinzufügen",
    remove: "Entfernen",
    yourTime: "Deine Zeitzone",
    modeLabel: "Uhrmodus",
    keepScreenOn: "Bildschirm eingeschaltet lassen",
  },
  "pt-BR": {
    digital: "Digital",
    analog: "Analógico",
    world: "Mundial",
    fullscreen: "Tela cheia",
    addZone: "Adicionar fuso horário",
    add: "Adicionar",
    remove: "Remover",
    yourTime: "Seu fuso horário",
    modeLabel: "Modo do relógio",
    keepScreenOn: "Manter a tela ligada",
  },
  ko: {
    digital: "디지털",
    analog: "아날로그",
    world: "세계 시계",
    fullscreen: "전체 화면",
    addZone: "시간대 추가",
    add: "추가",
    remove: "삭제",
    yourTime: "내 시간대",
    modeLabel: "시계 모드",
    keepScreenOn: "화면 켜짐 유지",
  },
  "zh-Hans": {
    digital: "数字",
    analog: "模拟",
    world: "世界时钟",
    fullscreen: "全屏",
    addZone: "添加时区",
    add: "添加",
    remove: "删除",
    yourTime: "你的时区",
    modeLabel: "时钟模式",
    keepScreenOn: "保持屏幕常亮",
  },
  "zh-Hant": {
    digital: "數位",
    analog: "類比",
    world: "世界時鐘",
    fullscreen: "全螢幕",
    addZone: "新增時區",
    add: "新增",
    remove: "刪除",
    yourTime: "你的時區",
    modeLabel: "時鐘模式",
    keepScreenOn: "保持螢幕常亮",
  },
  hi: {
    digital: "डिजिटल",
    analog: "एनालॉग",
    world: "विश्व",
    fullscreen: "पूर्ण स्क्रीन",
    addZone: "समय क्षेत्र जोड़ें",
    add: "जोड़ें",
    remove: "हटाएँ",
    yourTime: "आपका समय क्षेत्र",
    modeLabel: "घड़ी मोड",
    keepScreenOn: "स्क्रीन चालू रखें",
  },
  ar: {
    digital: "رقمية",
    analog: "تناظرية",
    world: "العالمية",
    fullscreen: "ملء الشاشة",
    addZone: "إضافة منطقة زمنية",
    add: "إضافة",
    remove: "إزالة",
    yourTime: "منطقتك الزمنية",
    modeLabel: "وضع الساعة",
    keepScreenOn: "إبقاء الشاشة مضيئة",
  },
  id: {
    digital: "Digital",
    analog: "Analog",
    world: "Dunia",
    fullscreen: "Layar penuh",
    addZone: "Tambah zona waktu",
    add: "Tambah",
    remove: "Hapus",
    yourTime: "Zona waktu Anda",
    modeLabel: "Mode jam",
    keepScreenOn: "Biarkan layar tetap menyala",
  },
} as const;

type Mode = "digital" | "analog" | "world";
const DEFAULT_ZONES = ["Asia/Tokyo", "America/New_York", "Europe/London", "America/Los_Angeles"];
const STORAGE_KEY = "yt-world-clock";

function loadZones(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed) && parsed.every((z) => typeof z === "string")) return parsed;
    }
  } catch {
    /* fall through to defaults */
  }
  return DEFAULT_ZONES;
}

export default function ClockTool({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const tag = localeTag(locale);
  const [mode, setMode] = useState<Mode>("digital");
  // `now` starts null: rendering the current time during SSR makes the
  // first client render differ from the server render (the two clocks
  // never agree to the second) and hydration fails with React error
  // #418. The mount effect below sets the real time immediately after
  // hydration; until then a placeholder is shown.
  const [now, setNow] = useState<Date | null>(null);
  const [zones, setZones] = useState<string[]>(loadZones);
  const [addSelection, setAddSelection] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  // "Keep screen on" is an explicit, persisted opt-in (default off).
  // The toggle only renders when the Wake Lock API exists; support is
  // probed in an effect so server and first client render agree.
  const [keepScreenOn, setKeepScreenOn] = useState<boolean>(
    () => loadState<boolean>("clock", "keep-screen-on", false) === true,
  );
  const [wakeLockSupported, setWakeLockSupported] = useState(false);

  useEffect(() => {
    setWakeLockSupported(isWakeLockSupported());
  }, []);

  useEffect(() => {
    saveState("clock", "keep-screen-on", keepScreenOn);
  }, [keepScreenOn]);

  useScreenWakeLock(keepScreenOn);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 250);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(zones));
    } catch {
      /* storage unavailable */
    }
  }, [zones]);

  const timeFmt = new Intl.DateTimeFormat(tag, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const dateFmt = new Intl.DateTimeFormat(tag, { dateStyle: "full" });

  // Placeholder base for the analog hands until the first tick lands.
  const base = now ?? new Date(0);
  const seconds = base.getSeconds() + base.getMilliseconds() / 1000;
  const minutes = base.getMinutes() + seconds / 60;
  const hours = (base.getHours() % 12) + minutes / 60;
  const secDeg = seconds * 6;
  const minDeg = minutes * 6;
  const hourDeg = hours * 30;

  const allZones = listTimeZones();
  const addable = allZones.filter((z) => !zones.includes(z));

  const goFullscreen = () => {
    const el = containerRef.current;
    if (el && document.fullscreenEnabled) void el.requestFullscreen().catch(() => {});
  };

  return (
    <div>
      <div className="yt-toolbar">
        <Segmented<Mode>
          aria-label={s.modeLabel}
          value={mode}
          onChange={setMode}
          options={(["digital", "analog", "world"] as Mode[]).map((m) => ({
            value: m,
            label: s[m],
          }))}
        />
        <Button onClick={goFullscreen}>{s.fullscreen}</Button>
        {wakeLockSupported && (
          /* UI-5: the native checkbox measured 13x13. The label
             becomes a 44px-tall tappable row and the box itself
             grows to 20px. */
          <label
            className="yt-label"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              minHeight: "44px",
              margin: 0,
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={keepScreenOn}
              onChange={(e) => setKeepScreenOn(e.target.checked)}
              style={{ width: "20px", height: "20px", margin: 0, flexShrink: 0 }}
            />
            {s.keepScreenOn}
          </label>
        )}
      </div>

      <div ref={containerRef} style={{ padding: "1rem 0", textAlign: "center" }}>
        {mode === "digital" && (
          <div>
            <div className="yt-big-display" aria-live="off">
              {now ? timeFmt.format(now) : "--:--:--"}
            </div>
            <p className="yt-muted">{now ? dateFmt.format(now) : ""}</p>
            <p className="yt-muted">
              {s.yourTime}:{" "}
              {now ? Intl.DateTimeFormat().resolvedOptions().timeZone : ""}
            </p>
          </div>
        )}

        {mode === "analog" && (
          <div>
            <svg
              viewBox="0 0 200 200"
              width="240"
              height="240"
              role="img"
              aria-label={timeFmt.format(base)}
              style={{ maxWidth: "80vw", height: "auto" }}
            >
              <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="2" />
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i * 30 * Math.PI) / 180;
                const x1 = 100 + 84 * Math.sin(a);
                const y1 = 100 - 84 * Math.cos(a);
                const x2 = 100 + 92 * Math.sin(a);
                const y2 = 100 - 92 * Math.cos(a);
                return (
                  <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="2" />
                );
              })}
              <line
                x1="100"
                y1="100"
                x2="100"
                y2="52"
                stroke="currentColor"
                strokeWidth="6"
                strokeLinecap="round"
                transform={`rotate(${hourDeg} 100 100)`}
              />
              <line
                x1="100"
                y1="100"
                x2="100"
                y2="30"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                transform={`rotate(${minDeg} 100 100)`}
              />
              <line
                x1="100"
                y1="112"
                x2="100"
                y2="18"
                style={{ stroke: "var(--yt-danger)" }}
                strokeWidth="2"
                strokeLinecap="round"
                transform={`rotate(${secDeg} 100 100)`}
              />
              <circle cx="100" cy="100" r="4" fill="currentColor" />
            </svg>
            <p className="yt-muted">{dateFmt.format(base)}</p>
          </div>
        )}

        {mode === "world" && (
          <div style={{ textAlign: "left" }}>
            <table className="yt-table">
              <tbody>
                {zones.map((z) => (
                  <tr key={z}>
                    <td>{z}</td>
                    <td>
                      {new Intl.DateTimeFormat(tag, {
                        timeZone: z,
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                        hour12: false,
                      }).format(base)}
                    </td>
                    <td>
                      {new Intl.DateTimeFormat(tag, {
                        timeZone: z,
                        month: "short",
                        day: "numeric",
                        weekday: "short",
                      }).format(base)}
                    </td>
                    <td>
                      <Button
                        aria-label={`${s.remove} ${z}`}
                        onClick={() => setZones((prev) => prev.filter((x) => x !== z))}
                      >
                        {s.remove}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="yt-row" style={{ marginTop: "0.75rem" }}>
              <Select
                id="yt-add-zone"
                label={s.addZone}
                value={addSelection}
                onChange={(e) => setAddSelection(e.target.value)}
              >
                <option value="">—</option>
                {addable.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </Select>
              <Button
                variant="primary"
                disabled={!addSelection}
                onClick={() => {
                  if (addSelection) {
                    setZones((prev) => [...prev, addSelection]);
                    setAddSelection("");
                  }
                }}
              >
                {s.add}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
