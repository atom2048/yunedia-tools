import { useMemo, useState } from "react";
import { localeTag, type Locale } from "@yunedia/i18n";
import { calculateAge, parseISODate } from "@yunedia/core-time";
import { todayLocalISO } from "../lib/local-date";

const STR = {
  en: {
    birth: "Date of birth",
    asOf: "Age at (as of date)",
    age: "Age",
    years: "years",
    months: "months",
    days: "days",
    totalDays: "Total days lived",
    birthWeekday: "Day of the week you were born",
    nextBirthday: "Next birthday",
    daysUntil: "days from the as-of date",
    error: "The date of birth must not be after the as-of date.",
    invalid: "Enter valid dates.",
  },
  ja: {
    birth: "生年月日",
    asOf: "基準日",
    age: "年齢",
    years: "歳",
    months: "か月",
    days: "日",
    totalDays: "生まれてからの総日数",
    birthWeekday: "生まれた曜日",
    nextBirthday: "次の誕生日",
    daysUntil: "基準日からあと何日",
    error: "生年月日は基準日より後にできません。",
    invalid: "有効な日付を入力してください。",
  },
  es: {
    birth: "Fecha de nacimiento",
    asOf: "Edad en la fecha",
    age: "Edad",
    years: "años",
    months: "meses",
    days: "días",
    totalDays: "Días totales vividos",
    birthWeekday: "Día de la semana en que naciste",
    nextBirthday: "Próximo cumpleaños",
    daysUntil: "días desde la fecha de referencia",
    error: "La fecha de nacimiento no puede ser posterior a la fecha de referencia.",
    invalid: "Introduce fechas válidas.",
  },
  fr: {
    birth: "Date de naissance",
    asOf: "Âge à la date",
    age: "Âge",
    years: "ans",
    months: "mois",
    days: "jours",
    totalDays: "Nombre total de jours vécus",
    birthWeekday: "Jour de la semaine de votre naissance",
    nextBirthday: "Prochain anniversaire",
    daysUntil: "jours à partir de la date de référence",
    error: "La date de naissance ne peut pas être postérieure à la date de référence.",
    invalid: "Saisissez des dates valides.",
  },
  de: {
    birth: "Geburtsdatum",
    asOf: "Stichtag",
    age: "Alter",
    years: "Jahre",
    months: "Monate",
    days: "Tage",
    totalDays: "Gesamte Lebenstage",
    birthWeekday: "Wochentag deiner Geburt",
    nextBirthday: "Nächster Geburtstag",
    daysUntil: "Tage ab dem Stichtag",
    error: "Das Geburtsdatum darf nicht nach dem Stichtag liegen.",
    invalid: "Gib gültige Daten ein.",
  },
  "pt-BR": {
    birth: "Data de nascimento",
    asOf: "Data de referência",
    age: "Idade",
    years: "anos",
    months: "meses",
    days: "dias",
    totalDays: "Total de dias vividos",
    birthWeekday: "Dia da semana em que você nasceu",
    nextBirthday: "Próximo aniversário",
    daysUntil: "dias a partir da data de referência",
    error: "A data de nascimento não pode ser posterior à data de referência.",
    invalid: "Insira datas válidas.",
  },
  ko: {
    birth: "생년월일",
    asOf: "기준일",
    age: "나이",
    years: "세",
    months: "개월",
    days: "일",
    totalDays: "태어난 후 총 일수",
    birthWeekday: "태어난 요일",
    nextBirthday: "다음 생일",
    daysUntil: "기준일로부터 남은 일수",
    error: "생년월일은 기준일보다 뒤일 수 없습니다.",
    invalid: "유효한 날짜를 입력하세요.",
  },
  "zh-Hans": {
    birth: "出生日期",
    asOf: "基准日期",
    age: "年龄",
    years: "岁",
    months: "个月",
    days: "天",
    totalDays: "出生以来的总天数",
    birthWeekday: "出生时的星期",
    nextBirthday: "下一个生日",
    daysUntil: "距基准日的天数",
    error: "出生日期不能晚于基准日期。",
    invalid: "请输入有效的日期。",
  },
  "zh-Hant": {
    birth: "出生日期",
    asOf: "基準日期",
    age: "年齡",
    years: "歲",
    months: "個月",
    days: "天",
    totalDays: "出生以來的總天數",
    birthWeekday: "出生時的星期",
    nextBirthday: "下一個生日",
    daysUntil: "距基準日的天數",
    error: "出生日期不能晚於基準日期。",
    invalid: "請輸入有效的日期。",
  },
  hi: {
    birth: "जन्म तिथि",
    asOf: "तिथि के अनुसार आयु",
    age: "आयु",
    years: "वर्ष",
    months: "महीने",
    days: "दिन",
    totalDays: "जीवन के कुल दिन",
    birthWeekday: "आपके जन्म का सप्ताह-दिन",
    nextBirthday: "अगला जन्मदिन",
    daysUntil: "संदर्भ तिथि से दिन",
    error: "जन्म तिथि संदर्भ तिथि के बाद नहीं हो सकती।",
    invalid: "मान्य तिथियाँ दर्ज करें।",
  },
  ar: {
    birth: "تاريخ الميلاد",
    asOf: "العمر في (تاريخ الحساب)",
    age: "العمر",
    years: "عام",
    months: "شهر",
    days: "يوم",
    totalDays: "إجمالي أيام العمر",
    birthWeekday: "يوم الأسبوع الذي وُلدت فيه",
    nextBirthday: "عيد الميلاد القادم",
    daysUntil: "يومًا من تاريخ الحساب",
    error: "لا يمكن أن يكون تاريخ الميلاد بعد تاريخ الحساب.",
    invalid: "أدخل تواريخ صالحة.",
  },
  id: {
    birth: "Tanggal lahir",
    asOf: "Tanggal acuan",
    age: "Usia",
    years: "tahun",
    months: "bulan",
    days: "hari",
    totalDays: "Total hari hidup",
    birthWeekday: "Hari kelahiran",
    nextBirthday: "Ulang tahun berikutnya",
    daysUntil: "hari dari tanggal acuan",
    error: "Tanggal lahir tidak boleh setelah tanggal acuan.",
    invalid: "Masukkan tanggal yang valid.",
  },
} as const;

export default function AgeCalculator({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const tag = localeTag(locale);
  const [birth, setBirth] = useState("");
  const [asOf, setAsOf] = useState(todayLocalISO);

  const result = useMemo(() => {
    if (!birth) return { state: "empty" as const };
    try {
      const b = parseISODate(birth);
      const a = parseISODate(asOf);
      if (b.getTime() > a.getTime()) return { state: "future" as const };
      const age = calculateAge(b, a);
      return {
        state: "ok" as const,
        age,
        weekday: new Intl.DateTimeFormat(tag, {
          weekday: "long",
          timeZone: "UTC",
        }).format(b),
        nextBirthdayText: new Intl.DateTimeFormat(tag, {
          dateStyle: "full",
          timeZone: "UTC",
        }).format(parseISODate(age.nextBirthday)),
      };
    } catch {
      return { state: "invalid" as const };
    }
  }, [birth, asOf, tag]);

  return (
    <div>
      <div className="yt-row">
        <div>
          <label className="yt-label" htmlFor="yt-age-birth">
            {s.birth}
          </label>
          <input
            id="yt-age-birth"
            className="yt-input"
            type="date"
            value={birth}
            max={asOf || undefined}
            onChange={(e) => setBirth(e.target.value)}
          />
        </div>
        <div>
          <label className="yt-label" htmlFor="yt-age-asof">
            {s.asOf}
          </label>
          <input
            id="yt-age-asof"
            className="yt-input"
            type="date"
            value={asOf}
            onChange={(e) => setAsOf(e.target.value)}
          />
        </div>
      </div>

      {result.state === "future" && (
        <p className="yt-error" role="alert">
          {s.error}
        </p>
      )}
      {result.state === "invalid" && (
        <p className="yt-error" role="alert">
          {s.invalid}
        </p>
      )}
      {result.state === "ok" && (
        <div style={{ marginTop: "1rem" }}>
          <p className="yt-label">{s.age}</p>
          <p className="yt-big-display" style={{ fontSize: "2rem" }}>
            {result.age.years} {s.years} {result.age.months} {s.months} {result.age.days}{" "}
            {s.days}
          </p>
          <table className="yt-table">
            <tbody>
              <tr>
                <td>{s.totalDays}</td>
                <td>{result.age.totalDays.toLocaleString(tag)}</td>
              </tr>
              <tr>
                <td>{s.birthWeekday}</td>
                <td>{result.weekday}</td>
              </tr>
              <tr>
                <td>{s.nextBirthday}</td>
                <td>
                  {result.nextBirthdayText} ({result.age.daysUntilNextBirthday} {s.daysUntil})
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
