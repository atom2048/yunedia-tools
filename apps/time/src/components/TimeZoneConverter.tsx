import { useEffect, useMemo, useState } from "react";
import { localeTag, type Locale } from "@yunedia/i18n";
import { convertTimeZone, listTimeZones } from "@yunedia/core-time";
import { nowLocalInput } from "../lib/local-date";

const STR = {
  en: {
    dateTime: "Date and time",
    from: "From time zone",
    to: "To time zone",
    swap: "Swap zones",
    result: "Converted time",
    offset: "Offset of target zone",
    major: "Same moment in major cities",
    invalid: "Enter a valid date and time.",
    city: "Time zone",
    time: "Time",
  },
  ja: {
    dateTime: "日時",
    from: "変換元のタイムゾーン",
    to: "変換先のタイムゾーン",
    swap: "ゾーンを入れ替え",
    result: "変換結果",
    offset: "変換先のオフセット",
    major: "主要都市での同時刻",
    invalid: "有効な日時を入力してください。",
    city: "タイムゾーン",
    time: "時刻",
  },
  es: {
    dateTime: "Fecha y hora",
    from: "Zona horaria de origen",
    to: "Zona horaria de destino",
    swap: "Intercambiar zonas",
    result: "Hora convertida",
    offset: "Desfase de la zona de destino",
    major: "El mismo momento en las principales ciudades",
    invalid: "Introduce una fecha y hora válidas.",
    city: "Zona horaria",
    time: "Hora",
  },
  fr: {
    dateTime: "Date et heure",
    from: "Fuseau horaire source",
    to: "Fuseau horaire de destination",
    swap: "Inverser les fuseaux",
    result: "Heure convertie",
    offset: "Décalage du fuseau de destination",
    major: "Le même instant dans les grandes villes",
    invalid: "Saisissez une date et une heure valides.",
    city: "Fuseau horaire",
    time: "Heure",
  },
  de: {
    dateTime: "Datum und Uhrzeit",
    from: "Von Zeitzone",
    to: "Nach Zeitzone",
    swap: "Zeitzonen tauschen",
    result: "Umgewandelte Zeit",
    offset: "Offset der Zielzeitzone",
    major: "Derselbe Zeitpunkt in großen Städten",
    invalid: "Gib ein gültiges Datum und eine gültige Uhrzeit ein.",
    city: "Zeitzone",
    time: "Uhrzeit",
  },
  "pt-BR": {
    dateTime: "Data e hora",
    from: "Fuso horário de origem",
    to: "Fuso horário de destino",
    swap: "Trocar fusos",
    result: "Hora convertida",
    offset: "Deslocamento do fuso de destino",
    major: "O mesmo momento nas principais cidades",
    invalid: "Insira uma data e hora válidas.",
    city: "Fuso horário",
    time: "Hora",
  },
  ko: {
    dateTime: "날짜와 시간",
    from: "변환 전 시간대",
    to: "변환 후 시간대",
    swap: "시간대 교체",
    result: "변환 결과",
    offset: "대상 시간대 오프셋",
    major: "주요 도시의 같은 시각",
    invalid: "유효한 날짜와 시간을 입력하세요.",
    city: "시간대",
    time: "시각",
  },
  "zh-Hans": {
    dateTime: "日期和时间",
    from: "源时区",
    to: "目标时区",
    swap: "交换时区",
    result: "转换结果",
    offset: "目标时区偏移",
    major: "主要城市的同一时刻",
    invalid: "请输入有效的日期和时间。",
    city: "时区",
    time: "时间",
  },
  "zh-Hant": {
    dateTime: "日期和時間",
    from: "來源時區",
    to: "目標時區",
    swap: "交換時區",
    result: "轉換結果",
    offset: "目標時區偏移",
    major: "主要城市的同一時刻",
    invalid: "請輸入有效的日期和時間。",
    city: "時區",
    time: "時間",
  },
  hi: {
    dateTime: "दिनांक और समय",
    from: "स्रोत समय क्षेत्र",
    to: "लक्ष्य समय क्षेत्र",
    swap: "ज़ोन बदलें",
    result: "परिवर्तित समय",
    offset: "लक्ष्य क्षेत्र का ऑफ़सेट",
    major: "प्रमुख शहरों में वही क्षण",
    invalid: "मान्य दिनांक और समय दर्ज करें।",
    city: "समय क्षेत्र",
    time: "समय",
  },
  ar: {
    dateTime: "التاريخ والوقت",
    from: "المنطقة الزمنية المصدر",
    to: "المنطقة الزمنية الهدف",
    swap: "تبديل المنطقتين",
    result: "الوقت المحوَّل",
    offset: "إزاحة المنطقة الهدف",
    major: "اللحظة نفسها في المدن الكبرى",
    invalid: "أدخل تاريخًا ووقتًا صالحين.",
    city: "المنطقة الزمنية",
    time: "الوقت",
  },
  id: {
    dateTime: "Tanggal dan waktu",
    from: "Zona waktu asal",
    to: "Zona waktu tujuan",
    swap: "Tukar zona",
    result: "Waktu hasil konversi",
    offset: "Offset zona tujuan",
    major: "Momen yang sama di kota-kota besar",
    invalid: "Masukkan tanggal dan waktu yang valid.",
    city: "Zona waktu",
    time: "Waktu",
  },
} as const;

const MAJOR = ["Asia/Tokyo", "America/New_York", "Europe/London", "America/Los_Angeles"];

function formatOffset(minutes: number): string {
  const sign = minutes < 0 ? "-" : "+";
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${h}:${String(m).padStart(2, "0")}`;
}

const FALLBACK_ZONES = ["UTC", "Asia/Tokyo", "America/New_York", "Europe/London"];

export default function TimeZoneConverter({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const tag = localeTag(locale);
  // The initial input and from-zone must be identical on the server
  // and the client: the server's clock and time zone belong to the
  // build machine, not the visitor, so adopting them during render
  // makes the first client render differ from the server render and
  // hydration fails (React error #418). Start from fixed values and
  // adopt the visitor's local time and zone in an effect after mount.
  const [input, setInput] = useState("");
  const [fromZone, setFromZone] = useState("UTC");
  const [toZone, setToZone] = useState("UTC");
  // The zone list itself is runtime data too:
  // Intl.supportedValuesOf("timeZone") differs between engines
  // (Node/Chromium return 418 legacy-style names; Firefox returns
  // 445 canonicalized names, e.g. America/Argentina/Buenos_Aires
  // instead of America/Buenos_Aires), so rendering it during
  // hydration mismatches the server HTML in Firefox/WebKit. Render
  // the fixed fallback list first — identical on both sides — and
  // swap in this runtime's full list after mount.
  const [zones, setZones] = useState<string[]>(FALLBACK_ZONES);
  useEffect(() => {
    setZones(listTimeZones());
    setInput(nowLocalInput());
    setFromZone(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
  }, []);

  const result = useMemo(() => {
    try {
      return { ok: true as const, value: convertTimeZone(input, fromZone, toZone) };
    } catch {
      return { ok: false as const, value: null };
    }
  }, [input, fromZone, toZone]);

  const majorRows = useMemo(() => {
    try {
      const utc = convertTimeZone(input, fromZone, "UTC");
      const instant = new Date(`${utc.date}T${utc.time}:00Z`);
      return MAJOR.map((z) => ({
        zone: z,
        text: new Intl.DateTimeFormat(tag, {
          timeZone: z,
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
          weekday: "short",
        }).format(instant),
      }));
    } catch {
      return [];
    }
  }, [input, fromZone, tag]);

  return (
    <div>
      <div className="yt-row">
        <div>
          <label className="yt-label" htmlFor="yt-tzc-input">
            {s.dateTime}
          </label>
          <input
            id="yt-tzc-input"
            className="yt-input"
            type="datetime-local"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </div>
        <div>
          <label className="yt-label" htmlFor="yt-tzc-from">
            {s.from}
          </label>
          <select
            id="yt-tzc-from"
            className="yt-select"
            value={fromZone}
            onChange={(e) => setFromZone(e.target.value)}
          >
            {zones.map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="yt-label" htmlFor="yt-tzc-to">
            {s.to}
          </label>
          <select
            id="yt-tzc-to"
            className="yt-select"
            value={toZone}
            onChange={(e) => setToZone(e.target.value)}
          >
            {zones.map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          className="yt-btn"
          onClick={() => {
            setFromZone(toZone);
            setToZone(fromZone);
          }}
        >
          {s.swap}
        </button>
      </div>

      {result.ok && result.value ? (
        <div style={{ marginTop: "1rem" }}>
          <p className="yt-label">{s.result}</p>
          <p className="yt-big-display">
            {result.value.date} {result.value.time}
          </p>
          <p className="yt-muted">
            {s.offset}: {formatOffset(result.value.offsetMinutes)} ({toZone})
          </p>
        </div>
      ) : (
        <p className="yt-error" role="alert">
          {s.invalid}
        </p>
      )}

      {majorRows.length > 0 && (
        <div style={{ marginTop: "1.5rem" }}>
          <h3>{s.major}</h3>
          <table className="yt-table">
            <thead>
              <tr>
                <th>{s.city}</th>
                <th>{s.time}</th>
              </tr>
            </thead>
            <tbody>
              {majorRows.map((r) => (
                <tr key={r.zone}>
                  <td>{r.zone}</td>
                  <td>{r.text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
