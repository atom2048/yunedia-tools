import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { dateDifference, daysBetween, parseISODate, toISODate, addDays } from "@yunedia/core-time";
import { todayLocalISO } from "../lib/local-date";

const STR = {
  en: {
    from: "Start date",
    to: "End date",
    totalDays: "Total days",
    weeks: "Weeks",
    months: "Months",
    years: "Years",
    andDays: (n: number) => `and ${n} day${n === 1 ? "" : "s"}`,
    includeBoth: "Include both endpoints (+1 day)",
    includeNote: "The total above counts both the first and the last day.",
    invalid: "Enter two valid dates.",
  },
  ja: {
    from: "開始日",
    to: "終了日",
    totalDays: "合計日数",
    weeks: "週",
    months: "月",
    years: "年",
    andDays: (n: number) => `と ${n} 日`,
    includeBoth: "両端の日を含める（+1日）",
    includeNote: "上の合計は開始日と終了日の両方を含んでいます。",
    invalid: "有効な日付を2つ入力してください。",
  },
  es: {
    from: "Fecha de inicio",
    to: "Fecha de fin",
    totalDays: "Días totales",
    weeks: "Semanas",
    months: "Meses",
    years: "Años",
    andDays: (n: number) => `y ${n} día${n === 1 ? "" : "s"}`,
    includeBoth: "Incluir ambos extremos (+1 día)",
    includeNote: "El total de arriba cuenta tanto el primer como el último día.",
    invalid: "Introduce dos fechas válidas.",
  },
  fr: {
    from: "Date de début",
    to: "Date de fin",
    totalDays: "Nombre total de jours",
    weeks: "Semaines",
    months: "Mois",
    years: "Ans",
    andDays: (n: number) => `et ${n} jour${n === 1 ? "" : "s"}`,
    includeBoth: "Inclure les deux dates (+1 jour)",
    includeNote: "Le total ci-dessus compte à la fois le premier et le dernier jour.",
    invalid: "Saisissez deux dates valides.",
  },
  de: {
    from: "Startdatum",
    to: "Enddatum",
    totalDays: "Gesamttage",
    weeks: "Wochen",
    months: "Monate",
    years: "Jahre",
    andDays: (n: number) => `und ${n} Tag${n === 1 ? "" : "e"}`,
    includeBoth: "Beide Enddaten einschließen (+1 Tag)",
    includeNote: "Die obige Summe zählt sowohl den ersten als auch den letzten Tag.",
    invalid: "Gib zwei gültige Daten ein.",
  },
  "pt-BR": {
    from: "Data inicial",
    to: "Data final",
    totalDays: "Total de dias",
    weeks: "Semanas",
    months: "Meses",
    years: "Anos",
    andDays: (n: number) => `e ${n} dia${n === 1 ? "" : "s"}`,
    includeBoth: "Incluir ambas as datas (+1 dia)",
    includeNote: "O total acima conta tanto o primeiro quanto o último dia.",
    invalid: "Insira duas datas válidas.",
  },
  ko: {
    from: "시작일",
    to: "종료일",
    totalDays: "총 일수",
    weeks: "주",
    months: "개월",
    years: "년",
    andDays: (n: number) => `그리고 ${n}일`,
    includeBoth: "양쪽 날짜 모두 포함 (+1일)",
    includeNote: "위 합계는 시작일과 종료일을 모두 포함합니다.",
    invalid: "유효한 날짜를 두 개 입력하세요.",
  },
  "zh-Hans": {
    from: "开始日期",
    to: "结束日期",
    totalDays: "总天数",
    weeks: "周",
    months: "个月",
    years: "年",
    andDays: (n: number) => `和 ${n} 天`,
    includeBoth: "包含首尾两天（+1天）",
    includeNote: "上方合计同时包含开始日和结束日。",
    invalid: "请输入两个有效的日期。",
  },
  "zh-Hant": {
    from: "開始日期",
    to: "結束日期",
    totalDays: "總天數",
    weeks: "週",
    months: "個月",
    years: "年",
    andDays: (n: number) => `和 ${n} 天`,
    includeBoth: "包含首尾兩天（+1天）",
    includeNote: "上方合計同時包含開始日和結束日。",
    invalid: "請輸入兩個有效的日期。",
  },
  hi: {
    from: "प्रारंभ तिथि",
    to: "समाप्ति तिथि",
    totalDays: "कुल दिन",
    weeks: "सप्ताह",
    months: "महीने",
    years: "वर्ष",
    andDays: (n: number) => `और ${n} दिन`,
    includeBoth: "दोनों अंतिम तिथियाँ शामिल करें (+1 दिन)",
    includeNote: "ऊपर दिया गया योग पहले और अंतिम दोनों दिनों को गिनता है।",
    invalid: "दो मान्य तिथियाँ दर्ज करें।",
  },
  ar: {
    from: "تاريخ البدء",
    to: "تاريخ الانتهاء",
    totalDays: "إجمالي الأيام",
    weeks: "أسابيع",
    months: "أشهر",
    years: "سنوات",
    andDays: (n: number) =>
      n === 1 ? `و${n} يوم` : n === 2 ? `و${n} يومان` : n <= 10 ? `و${n} أيام` : `و${n} يومًا`,
    includeBoth: "تضمين كلا التاريخين (+يوم واحد)",
    includeNote: "يحسب الإجمالي أعلاه اليوم الأول والأخير معًا.",
    invalid: "أدخل تاريخين صالحين.",
  },
  id: {
    from: "Tanggal mulai",
    to: "Tanggal selesai",
    totalDays: "Total hari",
    weeks: "Minggu",
    months: "Bulan",
    years: "Tahun",
    andDays: (n: number) => `dan ${n} hari`,
    includeBoth: "Sertakan kedua tanggal ujung (+1 hari)",
    includeNote: "Total di atas menghitung hari pertama dan terakhir.",
    invalid: "Masukkan dua tanggal yang valid.",
  },
} as const;

export default function DateDifference({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  // "Today" belongs to the visitor, not the build machine: the
  // default range (today .. today+30) and every number derived from
  // it are anchored to it, so adopting it during render makes the
  // first client render differ from the server render on any day
  // other than build day and hydration fails (React error #418).
  // Start unanchored — identical on both sides — and adopt the
  // visitor's today in an effect after mount (same pattern as
  // CalendarTool). Until then the result area stays empty instead
  // of showing the invalid-date message for dates the visitor has
  // not entered yet.
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const today = todayLocalISO();
    setFrom(today);
    setTo(toISODate(addDays(parseISODate(today), 30)));
    setReady(true);
  }, []);
  const [includeBoth, setIncludeBoth] = useState(false);

  const result = useMemo(() => {
    try {
      const a = parseISODate(from);
      const b = parseISODate(to);
      return { ok: true as const, diff: dateDifference(a, b), days: daysBetween(a, b) };
    } catch {
      return { ok: false as const, diff: null, days: 0 };
    }
  }, [from, to]);

  const totalDays = Math.abs(result.days) + (includeBoth ? 1 : 0);

  return (
    <div>
      <div className="yt-row">
        <div>
          <label className="yt-label" htmlFor="yt-dd-from">
            {s.from}
          </label>
          <input
            id="yt-dd-from"
            className="yt-input"
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </div>
        <div>
          <label className="yt-label" htmlFor="yt-dd-to">
            {s.to}
          </label>
          <input
            id="yt-dd-to"
            className="yt-input"
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
        <label className="yt-label">
          <input
            type="checkbox"
            checked={includeBoth}
            onChange={(e) => setIncludeBoth(e.target.checked)}
          />{" "}
          {s.includeBoth}
        </label>
      </div>

      {ready && (result.ok && result.diff ? (
        <div className="yt-result-panel">
          <p className="yt-label">{s.totalDays}</p>
          <p className="yt-big-display">{totalDays}</p>
          {includeBoth && <p className="yt-muted">{s.includeNote}</p>}
          <table className="yt-table">
            <tbody>
              <tr>
                <td>{s.weeks}</td>
                <td>
                  {result.diff.weeks} {s.andDays(result.diff.remainingDaysAfterWeeks)}
                </td>
              </tr>
              <tr>
                <td>{s.months}</td>
                <td>
                  {result.diff.months} {s.andDays(result.diff.remainingDaysAfterMonths)}
                </td>
              </tr>
              <tr>
                <td>{s.years}</td>
                <td>
                  {result.diff.years} {s.andDays(result.diff.remainingDaysAfterYears)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <p className="yt-error" role="alert">
          {s.invalid}
        </p>
      ))}
    </div>
  );
}
