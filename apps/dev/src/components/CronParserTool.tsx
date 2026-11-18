import { useEffect, useMemo, useState } from "react";
import { usePersistentState } from "@yunedia/state/react";
import { nextRuns, parseCron, type CronSchedule } from "@yunedia/core-dev";
import { localeTag, type Locale } from "@yunedia/i18n";

const dict = {
  en: {
    expression: "Cron expression (minute hour day-of-month month day-of-week)",
    presets: "Presets",
    everyMinute: "Every minute",
    hourly: "Hourly",
    daily9: "Daily at 9:00",
    weekdays9: "Weekdays at 9:00",
    weeklyMonday: "Mondays at 0:00",
    monthlyFirst: "1st of month at 0:00",
    field: "Field",
    values: "Matching values",
    every: "every",
    minute: "Minute",
    hour: "Hour",
    dayOfMonth: "Day of month",
    month: "Month",
    dayOfWeek: "Day of week (0 = Sunday)",
    nextRuns: "Next 10 runs (your local time)",
    errorPrefix: "Invalid expression:",
    none: "No run found within the next two years.",
  },
  ja: {
    expression: "Cron式（分 時 日 月 曜日）",
    presets: "プリセット",
    everyMinute: "毎分",
    hourly: "毎時",
    daily9: "毎日9:00",
    weekdays9: "平日9:00",
    weeklyMonday: "毎週月曜0:00",
    monthlyFirst: "毎月1日0:00",
    field: "フィールド",
    values: "一致する値",
    every: "すべて",
    minute: "分",
    hour: "時",
    dayOfMonth: "日",
    month: "月",
    dayOfWeek: "曜日（0 = 日曜）",
    nextRuns: "次の10回の実行時刻（ローカル時間）",
    errorPrefix: "無効な式です:",
    none: "今後2年以内に実行時刻が見つかりませんでした。",
  },
  es: {
    expression: "Expresión cron (minuto hora día del mes mes día de la semana)",
    presets: "Preajustes",
    everyMinute: "Cada minuto",
    hourly: "Cada hora",
    daily9: "Diario a las 9:00",
    weekdays9: "Días laborables a las 9:00",
    weeklyMonday: "Lunes a las 0:00",
    monthlyFirst: "Día 1 de cada mes a las 0:00",
    field: "Campo",
    values: "Valores coincidentes",
    every: "todos",
    minute: "Minuto",
    hour: "Hora",
    dayOfMonth: "Día del mes",
    month: "Mes",
    dayOfWeek: "Día de la semana (0 = domingo)",
    nextRuns: "Próximas 10 ejecuciones (tu hora local)",
    errorPrefix: "Expresión no válida:",
    none: "No se encontró ninguna ejecución en los próximos dos años.",
  },
  fr: {
    expression: "Expression cron (minute heure jour du mois mois jour de la semaine)",
    presets: "Préréglages",
    everyMinute: "Chaque minute",
    hourly: "Chaque heure",
    daily9: "Tous les jours à 9:00",
    weekdays9: "En semaine à 9:00",
    weeklyMonday: "Les lundis à 0:00",
    monthlyFirst: "Le 1er du mois à 0:00",
    field: "Champ",
    values: "Valeurs correspondantes",
    every: "tous",
    minute: "Minute",
    hour: "Heure",
    dayOfMonth: "Jour du mois",
    month: "Mois",
    dayOfWeek: "Jour de la semaine (0 = dimanche)",
    nextRuns: "10 prochaines exécutions (votre heure locale)",
    errorPrefix: "Expression invalide :",
    none: "Aucune exécution trouvée dans les deux prochaines années.",
  },
  de: {
    expression: "Cron-Ausdruck (Minute Stunde Tag des Monats Monat Wochentag)",
    presets: "Voreinstellungen",
    everyMinute: "Jede Minute",
    hourly: "Stündlich",
    daily9: "Täglich um 9:00",
    weekdays9: "Werktags um 9:00",
    weeklyMonday: "Montags um 0:00",
    monthlyFirst: "Am 1. des Monats um 0:00",
    field: "Feld",
    values: "Übereinstimmende Werte",
    every: "alle",
    minute: "Minute",
    hour: "Stunde",
    dayOfMonth: "Tag des Monats",
    month: "Monat",
    dayOfWeek: "Wochentag (0 = Sonntag)",
    nextRuns: "Nächste 10 Ausführungen (Ihre Ortszeit)",
    errorPrefix: "Ungültiger Ausdruck:",
    none: "Keine Ausführung innerhalb der nächsten zwei Jahre gefunden.",
  },
  "pt-BR": {
    expression: "Expressão cron (minuto hora dia do mês mês dia da semana)",
    presets: "Predefinições",
    everyMinute: "A cada minuto",
    hourly: "A cada hora",
    daily9: "Diariamente às 9:00",
    weekdays9: "Dias úteis às 9:00",
    weeklyMonday: "Segundas-feiras às 0:00",
    monthlyFirst: "Dia 1º do mês às 0:00",
    field: "Campo",
    values: "Valores correspondentes",
    every: "todos",
    minute: "Minuto",
    hour: "Hora",
    dayOfMonth: "Dia do mês",
    month: "Mês",
    dayOfWeek: "Dia da semana (0 = domingo)",
    nextRuns: "Próximas 10 execuções (seu horário local)",
    errorPrefix: "Expressão inválida:",
    none: "Nenhuma execução encontrada nos próximos dois anos.",
  },
  ko: {
    expression: "Cron 식 (분 시 일 월 요일)",
    presets: "프리셋",
    everyMinute: "매분",
    hourly: "매시간",
    daily9: "매일 9:00",
    weekdays9: "평일 9:00",
    weeklyMonday: "매주 월요일 0:00",
    monthlyFirst: "매월 1일 0:00",
    field: "필드",
    values: "일치하는 값",
    every: "전체",
    minute: "분",
    hour: "시",
    dayOfMonth: "일",
    month: "월",
    dayOfWeek: "요일 (0 = 일요일)",
    nextRuns: "다음 10회 실행 시각 (로컬 시간)",
    errorPrefix: "유효하지 않은 식입니다:",
    none: "향후 2년 이내에 실행 시각을 찾을 수 없습니다.",
  },
  "zh-Hans": {
    expression: "Cron 表达式（分 时 日 月 星期）",
    presets: "预设",
    everyMinute: "每分钟",
    hourly: "每小时",
    daily9: "每天 9:00",
    weekdays9: "工作日 9:00",
    weeklyMonday: "每周一 0:00",
    monthlyFirst: "每月 1 日 0:00",
    field: "字段",
    values: "匹配的值",
    every: "全部",
    minute: "分",
    hour: "时",
    dayOfMonth: "日",
    month: "月",
    dayOfWeek: "星期（0 = 星期日）",
    nextRuns: "接下来 10 次运行时间（您的本地时间）",
    errorPrefix: "表达式无效：",
    none: "在未来两年内未找到运行时间。",
  },
  "zh-Hant": {
    expression: "Cron 運算式（分 時 日 月 星期）",
    presets: "預設",
    everyMinute: "每分鐘",
    hourly: "每小時",
    daily9: "每天 9:00",
    weekdays9: "平日 9:00",
    weeklyMonday: "每週一 0:00",
    monthlyFirst: "每月 1 日 0:00",
    field: "欄位",
    values: "相符的值",
    every: "全部",
    minute: "分",
    hour: "時",
    dayOfMonth: "日",
    month: "月",
    dayOfWeek: "星期（0 = 星期日）",
    nextRuns: "接下來 10 次執行時間（您的當地時間）",
    errorPrefix: "運算式無效：",
    none: "在未來兩年內找不到執行時間。",
  },
  hi: {
    expression: "Cron एक्सप्रेशन (मिनट घंटा महीने का दिन महीना सप्ताह का दिन)",
    presets: "प्रीसेट",
    everyMinute: "हर मिनट",
    hourly: "हर घंटे",
    daily9: "रोज़ 9:00 बजे",
    weekdays9: "कार्यदिवसों में 9:00 बजे",
    weeklyMonday: "सोमवार को 0:00 बजे",
    monthlyFirst: "महीने की 1 तारीख को 0:00 बजे",
    field: "फ़ील्ड",
    values: "मेल खाने वाले मान",
    every: "सभी",
    minute: "मिनट",
    hour: "घंटा",
    dayOfMonth: "महीने का दिन",
    month: "महीना",
    dayOfWeek: "सप्ताह का दिन (0 = रविवार)",
    nextRuns: "अगली 10 बार चलने का समय (आपका स्थानीय समय)",
    errorPrefix: "अमान्य एक्सप्रेशन:",
    none: "अगले दो वर्षों में कोई रन नहीं मिला।",
  },
  ar: {
    expression: "تعبير cron (دقيقة ساعة يوم الشهر شهر يوم الأسبوع)",
    presets: "الإعدادات المسبقة",
    everyMinute: "كل دقيقة",
    hourly: "كل ساعة",
    daily9: "يوميًا في 9:00",
    weekdays9: "أيام الأسبوع في 9:00",
    weeklyMonday: "أيام الاثنين في 0:00",
    monthlyFirst: "اليوم الأول من الشهر في 0:00",
    field: "الحقل",
    values: "القيم المطابقة",
    every: "الكل",
    minute: "الدقيقة",
    hour: "الساعة",
    dayOfMonth: "يوم الشهر",
    month: "الشهر",
    dayOfWeek: "يوم الأسبوع (0 = الأحد)",
    nextRuns: "أوقات التشغيل العشرة التالية (بتوقيتك المحلي)",
    errorPrefix: "تعبير غير صالح:",
    none: "لم يتم العثور على أي تشغيل خلال العامين المقبلين.",
  },
  id: {
    expression: "Ekspresi cron (menit jam hari-dalam-bulan bulan hari-dalam-minggu)",
    presets: "Preset",
    everyMinute: "Setiap menit",
    hourly: "Setiap jam",
    daily9: "Setiap hari pukul 9:00",
    weekdays9: "Hari kerja pukul 9:00",
    weeklyMonday: "Senin pukul 0:00",
    monthlyFirst: "Tanggal 1 setiap bulan pukul 0:00",
    field: "Kolom",
    values: "Nilai yang cocok",
    every: "semua",
    minute: "Menit",
    hour: "Jam",
    dayOfMonth: "Hari dalam bulan",
    month: "Bulan",
    dayOfWeek: "Hari dalam minggu (0 = Minggu)",
    nextRuns: "10 waktu jalan berikutnya (waktu lokal Anda)",
    errorPrefix: "Ekspresi tidak valid:",
    none: "Tidak ditemukan waktu jalan dalam dua tahun ke depan.",
  },
} as const;

function summarize(set: Set<number>, all: number, everyLabel: string): string {
  if (set.size === all) return everyLabel;
  return [...set].sort((a, b) => a - b).join(", ");
}

/**
 * Localized versions of the English error messages thrown by the shared
 * @yunedia packages, matched by pattern; interpolated values from the
 * original message are preserved via {0}, {1}, ... placeholders.
 * Unknown messages are returned unchanged.
 */
const PKG_ERRORS: { pattern: RegExp; text: Record<Locale, string> }[] = [
  {
    pattern: /^Invalid cron value: (.*)$/,
    text: {
      en: "Invalid cron value: {0}",
      ja: "無効なcron値です: {0}",
      es: "Valor de cron no válido: {0}",
      fr: "Valeur cron non valide : {0}",
      de: "Ungültiger Cron-Wert: {0}",
      "pt-BR": "Valor de cron inválido: {0}",
      ko: "잘못된 cron 값입니다: {0}",
      "zh-Hans": "无效的 cron 值：{0}",
      "zh-Hant": "無效的 cron 值：{0}",
      hi: "अमान्य cron मान: {0}",
      ar: "قيمة cron غير صالحة: {0}",
      id: "Nilai cron tidak valid: {0}",
    },
  },
  {
    pattern: /^Invalid cron step: (.*)$/,
    text: {
      en: "Invalid cron step: {0}",
      ja: "無効なcronステップです: {0}",
      es: "Paso de cron no válido: {0}",
      fr: "Pas cron non valide : {0}",
      de: "Ungültiger Cron-Schritt: {0}",
      "pt-BR": "Passo de cron inválido: {0}",
      ko: "잘못된 cron 단계입니다: {0}",
      "zh-Hans": "无效的 cron 步长：{0}",
      "zh-Hant": "無效的 cron 步長：{0}",
      hi: "अमान्य cron चरण: {0}",
      ar: "خطوة cron غير صالحة: {0}",
      id: "Langkah cron tidak valid: {0}",
    },
  },
  {
    pattern: /^Cron value out of range \((\d+)-(\d+)\): (.*)$/,
    text: {
      en: "Cron value out of range ({0}-{1}): {2}",
      ja: "cron値が範囲外です（{0}-{1}）: {2}",
      es: "Valor de cron fuera de rango ({0}-{1}): {2}",
      fr: "Valeur cron hors plage ({0}-{1}) : {2}",
      de: "Cron-Wert außerhalb des Bereichs ({0}-{1}): {2}",
      "pt-BR": "Valor de cron fora do intervalo ({0}-{1}): {2}",
      ko: "cron 값이 범위를 벗어났습니다({0}-{1}): {2}",
      "zh-Hans": "cron 值超出范围（{0}-{1}）：{2}",
      "zh-Hant": "cron 值超出範圍（{0}-{1}）：{2}",
      hi: "cron मान सीमा से बाहर है ({0}-{1}): {2}",
      ar: "قيمة cron خارج النطاق ({0}-{1}): {2}",
      id: "Nilai cron di luar rentang ({0}-{1}): {2}",
    },
  },
  {
    pattern: /^Cron expressions need exactly 5 fields, got (\d+)$/,
    text: {
      en: "Cron expressions need exactly 5 fields, got {0}",
      ja: "cron式にはちょうど5つのフィールドが必要です（{0}個指定されました）",
      es: "Las expresiones cron necesitan exactamente 5 campos, se recibieron {0}",
      fr: "Les expressions cron requièrent exactement 5 champs, {0} reçu(s)",
      de: "Cron-Ausdrücke benötigen genau 5 Felder, erhalten: {0}",
      "pt-BR": "Expressões cron precisam de exatamente 5 campos, recebidos {0}",
      ko: "cron 식에는 정확히 5개의 필드가 필요합니다(입력값 {0}개)",
      "zh-Hans": "cron 表达式需要恰好 5 个字段，实际为 {0} 个",
      "zh-Hant": "cron 運算式需要恰好 5 個欄位，實際為 {0} 個",
      hi: "cron व्यंजकों के लिए ठीक 5 फ़ील्ड आवश्यक हैं, मिले {0}",
      ar: "تتطلب تعبيرات cron خمسة حقول بالضبط، وتم إدخال {0}",
      id: "Ekspresi cron memerlukan tepat 5 bidang, diterima {0}",
    },
  },
];

function localizePkgError(message: string, locale: Locale): string {
  for (const entry of PKG_ERRORS) {
    const match = entry.pattern.exec(message);
    if (!match) continue;
    let out = entry.text[locale] ?? entry.text.en;
    for (let i = 1; i < match.length; i += 1) {
      out = out.split(`{${i - 1}}`).join(match[i] ?? "");
    }
    return out;
  }
  return message;
}

export default function CronParserTool({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [expression, setExpression] = usePersistentState("cron-parser", "input", "0 9 * * 1-5", { backend: "session" });

  // The "next runs" list depends on the current time, which the server
  // (build machine) and the client never agree on: computing it during
  // render makes the first client render differ from the server render
  // and hydration fails (React error #418) whenever the build-to-visit
  // gap crosses a run boundary. Anchor the computation to a `now` that
  // is only set in an effect after mount; until then the section
  // renders nothing, exactly like the server render.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
  }, [expression]);

  const parsed = useMemo<
    | { schedule: CronSchedule; runs: Date[] }
    | { error: string }
  >(() => {
    try {
      const schedule = parseCron(expression);
      const runs = now ? nextRuns(expression, now, 10) : [];
      return { schedule, runs };
    } catch (e) {
      return { error: e instanceof Error ? localizePkgError(e.message, locale) : String(e) };
    }
  }, [expression, locale, now]);

  const presets: { label: string; expr: string }[] = [
    { label: s.everyMinute, expr: "* * * * *" },
    { label: s.hourly, expr: "0 * * * *" },
    { label: s.daily9, expr: "0 9 * * *" },
    { label: s.weekdays9, expr: "0 9 * * 1-5" },
    { label: s.weeklyMonday, expr: "0 0 * * 1" },
    { label: s.monthlyFirst, expr: "0 0 1 * *" },
  ];

  const rows =
    "schedule" in parsed
      ? [
          { name: s.minute, values: summarize(parsed.schedule.minutes, 60, s.every) },
          { name: s.hour, values: summarize(parsed.schedule.hours, 24, s.every) },
          { name: s.dayOfMonth, values: summarize(parsed.schedule.daysOfMonth, 31, s.every) },
          { name: s.month, values: summarize(parsed.schedule.months, 12, s.every) },
          { name: s.dayOfWeek, values: summarize(parsed.schedule.daysOfWeek, 7, s.every) },
        ]
      : [];

  const formatter = new Intl.DateTimeFormat(localeTag(locale), {
    dateStyle: "medium",
    timeStyle: "medium",
  });

  return (
    <div>
      <label className="yt-label" htmlFor="cron-input">
        {s.expression}
      </label>
      <input
        id="cron-input"
        className="yt-input yt-code"
        type="text"
        value={expression}
        onChange={(e) => setExpression(e.target.value)}
        spellCheck={false}
        placeholder="0 9 * * 1-5"
      />
      <div className="yt-toolbar">
        <span className="yt-muted">{s.presets}:</span>
        {presets.map((p) => (
          <button
            key={p.expr + p.label}
            type="button"
            className="yt-btn"
            onClick={() => setExpression(p.expr)}
          >
            {p.label}
          </button>
        ))}
      </div>
      {"error" in parsed ? (
        <p className="yt-error" role="alert">
          {s.errorPrefix} {parsed.error}
        </p>
      ) : (
        <div>
          <table className="yt-table">
            <thead>
              <tr>
                <th>{s.field}</th>
                <th>{s.values}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.name}>
                  <td>{row.name}</td>
                  <td>{row.values}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {now !== null && (
            <>
              <h2>{s.nextRuns}</h2>
              {parsed.runs.length === 0 ? (
                <p className="yt-muted">{s.none}</p>
              ) : (
                <ol>
                  {parsed.runs.map((run, i) => (
                    <li key={i}>{formatter.format(run)}</li>
                  ))}
                </ol>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
