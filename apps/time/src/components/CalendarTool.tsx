import { useEffect, useMemo, useState } from "react";
import { localeTag, type Locale } from "@yunedia/i18n";
import { addDays, daysBetween, parseISODate, toISODate } from "@yunedia/core-time";
import { todayLocalISO } from "../lib/local-date";

const STR = {
  en: {
    prev: "Previous month",
    next: "Next month",
    today: "Today",
    week: "Wk",
    dayOfYear: "Day of year",
    isoWeek: "ISO week",
    daysLeft: "Days remaining in the year",
    selectHint: "Select a day to see details.",
  },
  ja: {
    prev: "前月",
    next: "次月",
    today: "今日",
    week: "週",
    dayOfYear: "年初からの日数",
    isoWeek: "ISO週番号",
    daysLeft: "年末までの残り日数",
    selectHint: "日をクリックすると詳細が表示されます。",
  },
  es: {
    prev: "Mes anterior",
    next: "Mes siguiente",
    today: "Hoy",
    week: "Sem.",
    dayOfYear: "Día del año",
    isoWeek: "Semana ISO",
    daysLeft: "Días restantes en el año",
    selectHint: "Selecciona un día para ver los detalles.",
  },
  fr: {
    prev: "Mois précédent",
    next: "Mois suivant",
    today: "Aujourd'hui",
    week: "Sem.",
    dayOfYear: "Jour de l'année",
    isoWeek: "Semaine ISO",
    daysLeft: "Jours restants dans l'année",
    selectHint: "Sélectionnez un jour pour voir ses détails.",
  },
  de: {
    prev: "Vorheriger Monat",
    next: "Nächster Monat",
    today: "Heute",
    week: "KW",
    dayOfYear: "Tag des Jahres",
    isoWeek: "ISO-Woche",
    daysLeft: "Verbleibende Tage im Jahr",
    selectHint: "Wähle einen Tag, um Details zu sehen.",
  },
  "pt-BR": {
    prev: "Mês anterior",
    next: "Próximo mês",
    today: "Hoje",
    week: "Sem.",
    dayOfYear: "Dia do ano",
    isoWeek: "Semana ISO",
    daysLeft: "Dias restantes no ano",
    selectHint: "Selecione um dia para ver os detalhes.",
  },
  ko: {
    prev: "이전 달",
    next: "다음 달",
    today: "오늘",
    week: "주",
    dayOfYear: "연중 일수",
    isoWeek: "ISO 주차",
    daysLeft: "올해 남은 일수",
    selectHint: "날짜를 선택하면 상세가 표시됩니다.",
  },
  "zh-Hans": {
    prev: "上个月",
    next: "下个月",
    today: "今天",
    week: "周",
    dayOfYear: "一年中的第几天",
    isoWeek: "ISO 周数",
    daysLeft: "今年剩余天数",
    selectHint: "选择一天查看详情。",
  },
  "zh-Hant": {
    prev: "上個月",
    next: "下個月",
    today: "今天",
    week: "週",
    dayOfYear: "一年中的第幾天",
    isoWeek: "ISO 週數",
    daysLeft: "今年剩餘天數",
    selectHint: "選擇一天查看詳情。",
  },
  hi: {
    prev: "पिछला महीना",
    next: "अगला महीना",
    today: "आज",
    week: "सप्ताह",
    dayOfYear: "वर्ष का दिन",
    isoWeek: "ISO सप्ताह",
    daysLeft: "वर्ष में शेष दिन",
    selectHint: "विवरण देखने के लिए कोई दिन चुनें।",
  },
  ar: {
    prev: "الشهر السابق",
    next: "الشهر التالي",
    today: "اليوم",
    week: "أسبوع",
    dayOfYear: "اليوم من السنة",
    isoWeek: "أسبوع ISO",
    daysLeft: "الأيام المتبقية في السنة",
    selectHint: "اختر يومًا لعرض التفاصيل.",
  },
  id: {
    prev: "Bulan sebelumnya",
    next: "Bulan berikutnya",
    today: "Hari ini",
    week: "Mggu",
    dayOfYear: "Hari dalam tahun",
    isoWeek: "Minggu ISO",
    daysLeft: "Sisa hari dalam tahun",
    selectHint: "Pilih hari untuk melihat detail.",
  },
} as const;

/** ISO 8601 week number for a UTC date. */
function isoWeek(date: Date): number {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = (d.getUTCDay() + 6) % 7; // Mon=0..Sun=6
  d.setUTCDate(d.getUTCDate() - dayNum + 3); // Thursday of this week
  const firstThursday = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  const fDayNum = (firstThursday.getUTCDay() + 6) % 7;
  firstThursday.setUTCDate(firstThursday.getUTCDate() - fDayNum + 3);
  return 1 + Math.round((d.getTime() - firstThursday.getTime()) / (7 * 86_400_000));
}

export default function CalendarTool({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const tag = localeTag(locale);
  // "Today" belongs to the visitor, not the build machine: the whole
  // grid (month label, day cells, today highlight, detail text) is
  // anchored to it, so adopting it during render makes the first
  // client render differ from the server render on any day other
  // than build day and hydration fails (React error #418). Start
  // unanchored — identical on both sides — and adopt the visitor's
  // today in an effect after mount.
  const [todayISO, setTodayISO] = useState("");
  const [cursor, setCursor] = useState<{ year: number; month: number } | null>(null);
  const [selected, setSelected] = useState("");
  useEffect(() => {
    const today = todayLocalISO();
    const [y, m] = today.split("-").map(Number);
    setTodayISO(today);
    setCursor({ year: y!, month: m! - 1 });
    setSelected(today);
  }, []);

  const monthLabel = cursor
    ? new Intl.DateTimeFormat(tag, {
        year: "numeric",
        month: "long",
        timeZone: "UTC",
      }).format(parseISODate(`${cursor.year}-${String(cursor.month + 1).padStart(2, "0")}-01`))
    : "";

  const weekdayNames = useMemo(() => {
    // 2023-01-01 was a Sunday.
    const base = parseISODate("2023-01-01");
    const fmt = new Intl.DateTimeFormat(tag, { weekday: "short", timeZone: "UTC" });
    return Array.from({ length: 7 }, (_, i) => fmt.format(addDays(base, i)));
  }, [tag]);

  const rows = useMemo(() => {
    if (!cursor) return [];
    const first = parseISODate(
      `${cursor.year}-${String(cursor.month + 1).padStart(2, "0")}-01`,
    );
    const start = addDays(first, -first.getUTCDay()); // back to Sunday
    return Array.from({ length: 6 }, (_, r) =>
      Array.from({ length: 7 }, (_, c) => addDays(start, r * 7 + c)),
    );
  }, [cursor]);

  const moveMonth = (delta: number) =>
    setCursor((cur) => {
      if (!cur) return cur;
      const d = new Date(Date.UTC(cur.year, cur.month + delta, 1));
      return { year: d.getUTCFullYear(), month: d.getUTCMonth() };
    });

  const detail = useMemo(() => {
    if (!selected) return null;
    try {
      const date = parseISODate(selected);
      const jan1 = parseISODate(`${date.getUTCFullYear()}-01-01`);
      const dec31 = parseISODate(`${date.getUTCFullYear()}-12-31`);
      return {
        full: new Intl.DateTimeFormat(tag, { dateStyle: "full", timeZone: "UTC" }).format(
          date,
        ),
        dayOfYear: daysBetween(jan1, date) + 1,
        week: isoWeek(date),
        daysLeft: daysBetween(date, dec31),
      };
    } catch {
      return null;
    }
  }, [selected, tag]);

  return (
    <div>
      <div className="yt-row">
        <button type="button" className="yt-btn" onClick={() => moveMonth(-1)}>
          ← {s.prev}
        </button>
        <strong aria-live="polite">{monthLabel}</strong>
        <button
          type="button"
          className="yt-btn"
          onClick={() => {
            if (!todayISO) return;
            const [y, m] = todayISO.split("-").map(Number);
            setCursor({ year: y!, month: m! - 1 });
            setSelected(todayISO);
          }}
        >
          {s.today}
        </button>
        <button type="button" className="yt-btn" onClick={() => moveMonth(1)}>
          {s.next} →
        </button>
      </div>

      <table className="yt-table" style={{ marginTop: "1rem", textAlign: "center" }}>
        <thead>
          <tr>
            <th>{s.week}</th>
            {weekdayNames.map((w, i) => (
              <th key={i}>{w}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((week, r) => (
            <tr key={r}>
              <td className="yt-muted">{isoWeek(week[0]!)}</td>
              {week.map((day) => {
                const iso = toISODate(day);
                const inMonth = cursor !== null && day.getUTCMonth() === cursor.month;
                const isWeekend = day.getUTCDay() === 0 || day.getUTCDay() === 6;
                const isToday = iso === todayISO;
                const isSelected = iso === selected;
                return (
                  <td key={iso}>
                    <button
                      type="button"
                      onClick={() => setSelected(iso)}
                      aria-pressed={isSelected}
                      aria-label={iso}
                      style={{
                        minWidth: "2.4rem",
                        padding: "0.35rem 0.2rem",
                        borderRadius: "6px",
                        border: isSelected ? "2px solid var(--yt-accent)" : "2px solid transparent",
                        background: isToday ? "var(--yt-accent-soft)" : "transparent",
                        font: "inherit",
                        fontWeight: isToday ? 700 : 400,
                        opacity: inMonth ? (isWeekend ? 0.75 : 1) : 0.35,
                        cursor: "pointer",
                        color: "inherit",
                      }}
                    >
                      {day.getUTCDate()}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {detail ? (
        <section style={{ marginTop: "1rem" }} aria-live="polite">
          <h3>{detail.full}</h3>
          <table className="yt-table">
            <tbody>
              <tr>
                <td>{s.dayOfYear}</td>
                <td>{detail.dayOfYear}</td>
              </tr>
              <tr>
                <td>{s.isoWeek}</td>
                <td>{detail.week}</td>
              </tr>
              <tr>
                <td>{s.daysLeft}</td>
                <td>{detail.daysLeft}</td>
              </tr>
            </tbody>
          </table>
        </section>
      ) : (
        <p className="yt-muted">{s.selectHint}</p>
      )}
    </div>
  );
}
