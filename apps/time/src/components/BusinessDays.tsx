import { useEffect, useMemo, useState } from "react";
import { localeTag, type Locale } from "@yunedia/i18n";
import {
  addBusinessDays,
  countBusinessDays,
  parseISODate,
  toISODate,
} from "@yunedia/core-time";
import { Segmented } from "@yunedia/ui/react";
import { JP_HOLIDAYS_2026 } from "../lib/jp-holidays-2026";
import { todayLocalISO } from "../lib/local-date";

const STR = {
  en: {
    modeCount: "Count business days",
    modeAdd: "Add business days",
    from: "Start date",
    to: "End date",
    start: "Start date",
    n: "Business days to add (negative goes back)",
    resultCount: "Business days",
    resultDate: "Resulting date",
    excludeJp: "Exclude Japanese national holidays (2026 only)",
    jpNote:
      "The built-in holiday set covers the year 2026 only. Dates outside 2026 are treated as non-holidays unless you add them below.",
    custom: "Additional holidays (one YYYY-MM-DD per line)",
    invalid: "Enter valid dates.",
    modeLabel: "Mode",
  },
  ja: {
    modeCount: "営業日数を数える",
    modeAdd: "営業日を加算する",
    from: "開始日",
    to: "終了日",
    start: "開始日",
    n: "加算する営業日数（マイナスで過去へ）",
    resultCount: "営業日数",
    resultDate: "計算結果の日付",
    excludeJp: "日本の祝日を除外する（2026年のみ）",
    jpNote:
      "内蔵の祝日セットは2026年のみ対応です。2026年以外の祝日は、下で追加しない限り祝日として扱われません。",
    custom: "追加の休日（1行に1つ、YYYY-MM-DD形式）",
    invalid: "有効な日付を入力してください。",
    modeLabel: "モード",
  },
  es: {
    modeCount: "Contar días laborables",
    modeAdd: "Sumar días laborables",
    from: "Fecha de inicio",
    to: "Fecha de fin",
    start: "Fecha de inicio",
    n: "Días laborables a sumar (negativo retrocede)",
    resultCount: "Días laborables",
    resultDate: "Fecha resultante",
    excludeJp: "Excluir los festivos nacionales de Japón (solo 2026)",
    jpNote:
      "El conjunto de festivos integrado solo cubre el año 2026. Las fechas fuera de 2026 se tratan como no festivas a menos que las añadas abajo.",
    custom: "Festivos adicionales (un YYYY-MM-DD por línea)",
    invalid: "Introduce fechas válidas.",
    modeLabel: "Modo",
  },
  fr: {
    modeCount: "Compter les jours ouvrés",
    modeAdd: "Ajouter des jours ouvrés",
    from: "Date de début",
    to: "Date de fin",
    start: "Date de début",
    n: "Jours ouvrés à ajouter (négatif = en arrière)",
    resultCount: "Jours ouvrés",
    resultDate: "Date obtenue",
    excludeJp: "Exclure les jours fériés japonais (2026 uniquement)",
    jpNote:
      "L'ensemble de jours fériés intégré ne couvre que l'année 2026. Les dates hors 2026 sont traitées comme non fériées, sauf si vous les ajoutez ci-dessous.",
    custom: "Jours fériés supplémentaires (un AAAA-MM-JJ par ligne)",
    invalid: "Saisissez des dates valides.",
    modeLabel: "Mode",
  },
  de: {
    modeCount: "Arbeitstage zählen",
    modeAdd: "Arbeitstage addieren",
    from: "Startdatum",
    to: "Enddatum",
    start: "Startdatum",
    n: "Hinzuzufügende Arbeitstage (negativ = rückwärts)",
    resultCount: "Arbeitstage",
    resultDate: "Ergebnisdatum",
    excludeJp: "Japanische Feiertage ausschließen (nur 2026)",
    jpNote:
      "Der integrierte Feiertagssatz deckt nur das Jahr 2026 ab. Daten außerhalb von 2026 gelten als keine Feiertage, sofern du sie unten nicht hinzufügst.",
    custom: "Zusätzliche Feiertage (ein YYYY-MM-DD pro Zeile)",
    invalid: "Gib gültige Daten ein.",
    modeLabel: "Modus",
  },
  "pt-BR": {
    modeCount: "Contar dias úteis",
    modeAdd: "Adicionar dias úteis",
    from: "Data inicial",
    to: "Data final",
    start: "Data inicial",
    n: "Dias úteis a adicionar (negativo volta)",
    resultCount: "Dias úteis",
    resultDate: "Data resultante",
    excludeJp: "Excluir feriados nacionais do Japão (somente 2026)",
    jpNote:
      "O conjunto de feriados integrado cobre apenas o ano de 2026. Datas fora de 2026 são tratadas como não feriados, a menos que você as adicione abaixo.",
    custom: "Feriados adicionais (um AAAA-MM-DD por linha)",
    invalid: "Insira datas válidas.",
    modeLabel: "Modo",
  },
  ko: {
    modeCount: "영업일 수 세기",
    modeAdd: "영업일 더하기",
    from: "시작일",
    to: "종료일",
    start: "시작일",
    n: "더할 영업일 수 (음수면 과거로)",
    resultCount: "영업일 수",
    resultDate: "결과 날짜",
    excludeJp: "일본 공휴일 제외 (2026년만)",
    jpNote:
      "내장된 공휴일 세트는 2026년만 지원합니다. 2026년 이외의 날짜는 아래에서 추가하지 않는 한 공휴일로 취급되지 않습니다.",
    custom: "추가 공휴일 (한 줄에 하나, YYYY-MM-DD)",
    invalid: "유효한 날짜를 입력하세요.",
    modeLabel: "모드",
  },
  "zh-Hans": {
    modeCount: "计算工作日数",
    modeAdd: "加上工作日",
    from: "开始日期",
    to: "结束日期",
    start: "开始日期",
    n: "要加上的工作日数（负数表示往过去）",
    resultCount: "工作日数",
    resultDate: "计算结果日期",
    excludeJp: "排除日本法定假日（仅2026年）",
    jpNote:
      "内置假日集仅涵盖2026年。2026年以外的日期除非在下方添加，否则不视为假日。",
    custom: "额外假日（每行一个，YYYY-MM-DD格式）",
    invalid: "请输入有效的日期。",
    modeLabel: "模式",
  },
  "zh-Hant": {
    modeCount: "計算工作日數",
    modeAdd: "加上工作日",
    from: "開始日期",
    to: "結束日期",
    start: "開始日期",
    n: "要加上的工作日數（負數表示往過去）",
    resultCount: "工作日數",
    resultDate: "計算結果日期",
    excludeJp: "排除日本法定假日（僅2026年）",
    jpNote:
      "內建假日集僅涵蓋2026年。2026年以外的日期除非在下方新增，否則不視為假日。",
    custom: "額外假日（每行一個，YYYY-MM-DD格式）",
    invalid: "請輸入有效的日期。",
    modeLabel: "模式",
  },
  hi: {
    modeCount: "कार्यदिवस गिनें",
    modeAdd: "कार्यदिवस जोड़ें",
    from: "प्रारंभ तिथि",
    to: "समाप्ति तिथि",
    start: "प्रारंभ तिथि",
    n: "जोड़ने वाले कार्यदिवस (ऋणात्मक = पीछे)",
    resultCount: "कार्यदिवस",
    resultDate: "परिणामी तिथि",
    excludeJp: "जापानी राष्ट्रीय अवकाश हटाएँ (केवल 2026)",
    jpNote:
      "अंतर्निहित अवकाश सेट केवल वर्ष 2026 को कवर करता है। 2026 के बाहर की तिथियों को अवकाश नहीं माना जाएगा, जब तक कि आप उन्हें नीचे न जोड़ें।",
    custom: "अतिरिक्त अवकाश (प्रति पंक्ति एक YYYY-MM-DD)",
    invalid: "मान्य तिथियाँ दर्ज करें।",
    modeLabel: "मोड",
  },
  ar: {
    modeCount: "حساب أيام العمل",
    modeAdd: "إضافة أيام عمل",
    from: "تاريخ البدء",
    to: "تاريخ الانتهاء",
    start: "تاريخ البدء",
    n: "أيام العمل المراد إضافتها (السالب يعني الرجوع للخلف)",
    resultCount: "أيام العمل",
    resultDate: "التاريخ الناتج",
    excludeJp: "استبعاد العطلات الوطنية اليابانية (2026 فقط)",
    jpNote:
      "تغطي مجموعة العطلات المدمجة عام 2026 فقط. تُعامل التواريخ خارج 2026 على أنها ليست عطلات ما لم تضفها أدناه.",
    custom: "عطلات إضافية (واحدة بصيغة YYYY-MM-DD في كل سطر)",
    invalid: "أدخل تواريخ صالحة.",
    modeLabel: "الوضع",
  },
  id: {
    modeCount: "Hitung hari kerja",
    modeAdd: "Tambah hari kerja",
    from: "Tanggal mulai",
    to: "Tanggal selesai",
    start: "Tanggal mulai",
    n: "Hari kerja untuk ditambahkan (negatif = mundur)",
    resultCount: "Hari kerja",
    resultDate: "Tanggal hasil",
    excludeJp: "Kecualikan hari libur nasional Jepang (hanya 2026)",
    jpNote:
      "Set hari libur bawaan hanya mencakup tahun 2026. Tanggal di luar 2026 dianggap bukan hari libur kecuali Anda menambahkannya di bawah.",
    custom: "Hari libur tambahan (satu YYYY-MM-DD per baris)",
    invalid: "Masukkan tanggal yang valid.",
    modeLabel: "Mode",
  },
} as const;

export default function BusinessDays({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const tag = localeTag(locale);
  const [mode, setMode] = useState<"count" | "add">("count");
  // "Today" belongs to the visitor, not the build machine: the
  // default dates and the counts derived from them are anchored to
  // it, so adopting it during render makes the first client render
  // differ from the server render on any day other than build day
  // and hydration fails (React error #418). Start unanchored —
  // identical on both sides — and adopt the visitor's today in an
  // effect after mount (same pattern as CalendarTool). Until then
  // the result area stays empty instead of showing the
  // invalid-date message for dates the visitor has not entered yet.
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [start, setStart] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const today = todayLocalISO();
    setFrom(today);
    setTo(today);
    setStart(today);
    setReady(true);
  }, []);
  const [n, setN] = useState(5);
  const [excludeJp, setExcludeJp] = useState(true);
  const [custom, setCustom] = useState("");

  const holidays = useMemo(() => {
    const set = new Set<string>(excludeJp ? JP_HOLIDAYS_2026 : []);
    for (const line of custom.split(/\r?\n/)) {
      const v = line.trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(v)) set.add(v);
    }
    return set;
  }, [excludeJp, custom]);

  const countResult = useMemo(() => {
    if (mode !== "count") return null;
    try {
      return countBusinessDays(parseISODate(from), parseISODate(to), holidays);
    } catch {
      return null;
    }
  }, [mode, from, to, holidays]);

  const addResult = useMemo(() => {
    if (mode !== "add") return null;
    try {
      const d = addBusinessDays(parseISODate(start), n, holidays);
      return {
        iso: toISODate(d),
        text: new Intl.DateTimeFormat(tag, { dateStyle: "full", timeZone: "UTC" }).format(d),
      };
    } catch {
      return null;
    }
  }, [mode, start, n, holidays, tag]);

  const invalid = (mode === "count" && countResult === null) || (mode === "add" && addResult === null);

  return (
    <div>
      <Segmented<"count" | "add">
        aria-label={s.modeLabel}
        value={mode}
        onChange={setMode}
        options={[
          { value: "count", label: s.modeCount },
          { value: "add", label: s.modeAdd },
        ]}
      />

      {mode === "count" ? (
        <div className="yt-row" style={{ marginTop: "0.75rem" }}>
          <div>
            <label className="yt-label" htmlFor="yt-bd-from">
              {s.from}
            </label>
            <input
              id="yt-bd-from"
              className="yt-input"
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </div>
          <div>
            <label className="yt-label" htmlFor="yt-bd-to">
              {s.to}
            </label>
            <input
              id="yt-bd-to"
              className="yt-input"
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>
        </div>
      ) : (
        <div className="yt-row" style={{ marginTop: "0.75rem" }}>
          <div>
            <label className="yt-label" htmlFor="yt-bd-start">
              {s.start}
            </label>
            <input
              id="yt-bd-start"
              className="yt-input"
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
          </div>
          <div>
            <label className="yt-label" htmlFor="yt-bd-n">
              {s.n}
            </label>
            <input
              id="yt-bd-n"
              className="yt-input"
              type="number"
              value={n}
              onChange={(e) => setN(Number(e.target.value) || 0)}
            />
          </div>
        </div>
      )}

      <div style={{ marginTop: "0.75rem" }}>
        <label className="yt-label">
          <input
            type="checkbox"
            checked={excludeJp}
            onChange={(e) => setExcludeJp(e.target.checked)}
          />{" "}
          {s.excludeJp}
        </label>
        <p className="yt-muted">{s.jpNote}</p>
        <label className="yt-label" htmlFor="yt-bd-custom">
          {s.custom}
        </label>
        <textarea
          id="yt-bd-custom"
          className="yt-textarea"
          rows={3}
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          placeholder={"2026-12-29\n2026-12-30"}
        />
      </div>

      {ready && (invalid ? (
        <p className="yt-error" role="alert">
          {s.invalid}
        </p>
      ) : mode === "count" ? (
        <div className="yt-result-panel">
          <p className="yt-label">{s.resultCount}</p>
          <p className="yt-big-display">{countResult}</p>
        </div>
      ) : (
        <div className="yt-result-panel">
          <p className="yt-label">{s.resultDate}</p>
          <p className="yt-big-display" style={{ fontSize: "1.6rem" }}>
            {addResult!.text}
          </p>
          <p className="yt-muted">{addResult!.iso}</p>
        </div>
      ))}
    </div>
  );
}
