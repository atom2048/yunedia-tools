import { usePersistentState } from "@yunedia/state/react";
import { Decimal, splitBill } from "@yunedia/core-math";
import { localeTag, type Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";

const dict = {
  en: {
    total: "Total amount",
    people: "Number of people",
    rounding: "Per-person rounding",
    roundNone: "Exact (whole yen, remainder shown)",
    round1: "Round up to the nearest 1 yen",
    round10: "Round up to the nearest 10 yen",
    round100: "Round up to the nearest 100 yen",
    perPerson: "Per person",
    exactShare: "Exact share",
    remainder: "Remainder",
    collected: "Total collected",
    overage: "Overage (extra collected)",
    peopleError: "People must be a positive whole number.",
    totalError: "Enter a total of 0 or more.",
    yen: "yen",
  },
  ja: {
    total: "合計金額",
    people: "人数",
    rounding: "1人あたりの端数処理",
    roundNone: "端数あり（1円単位、余りを表示）",
    round1: "1円単位で切り上げ",
    round10: "10円単位で切り上げ",
    round100: "100円単位で切り上げ",
    perPerson: "1人あたり",
    exactShare: "割り切った場合の金額",
    remainder: "余り",
    collected: "集まる合計",
    overage: "余分に集まる金額",
    peopleError: "人数は1以上の整数で入力してください。",
    totalError: "合計金額は0以上で入力してください。",
    yen: "円",
  },
  es: {
    total: "Importe total",
    people: "Número de personas",
    rounding: "Redondeo por persona",
    roundNone: "Exacto (yenes enteros, se muestra el resto)",
    round1: "Redondear hacia arriba al yen",
    round10: "Redondear hacia arriba a 10 yenes",
    round100: "Redondear hacia arriba a 100 yenes",
    perPerson: "Por persona",
    exactShare: "Parte exacta",
    remainder: "Resto",
    collected: "Total recaudado",
    overage: "Excedente (de más recaudado)",
    peopleError: "El número de personas debe ser un entero positivo.",
    totalError: "Introduce un total de 0 o más.",
    yen: "yenes",
  },
  fr: {
    total: "Montant total",
    people: "Nombre de personnes",
    rounding: "Arrondi par personne",
    roundNone: "Exact (yens entiers, reste affiché)",
    round1: "Arrondir au yen supérieur",
    round10: "Arrondir à 10 yens supérieurs",
    round100: "Arrondir à 100 yens supérieurs",
    perPerson: "Par personne",
    exactShare: "Part exacte",
    remainder: "Reste",
    collected: "Total collecté",
    overage: "Excédent (collecté en trop)",
    peopleError: "Le nombre de personnes doit être un entier positif.",
    totalError: "Saisissez un total de 0 ou plus.",
    yen: "yens",
  },
  de: {
    total: "Gesamtbetrag",
    people: "Anzahl der Personen",
    rounding: "Rundung pro Person",
    roundNone: "Exakt (ganze Yen, Rest wird angezeigt)",
    round1: "Auf den nächsten 1 Yen aufrunden",
    round10: "Auf die nächsten 10 Yen aufrunden",
    round100: "Auf die nächsten 100 Yen aufrunden",
    perPerson: "Pro Person",
    exactShare: "Exakter Anteil",
    remainder: "Rest",
    collected: "Eingesammelte Summe",
    overage: "Überschuss (zu viel eingesammelt)",
    peopleError: "Die Personenzahl muss eine positive ganze Zahl sein.",
    totalError: "Geben Sie eine Summe von 0 oder mehr ein.",
    yen: "Yen",
  },
  "pt-BR": {
    total: "Valor total",
    people: "Número de pessoas",
    rounding: "Arredondamento por pessoa",
    roundNone: "Exato (ienes inteiros, resto exibido)",
    round1: "Arredondar para cima para 1 iene",
    round10: "Arredondar para cima para 10 ienes",
    round100: "Arredondar para cima para 100 ienes",
    perPerson: "Por pessoa",
    exactShare: "Parte exata",
    remainder: "Resto",
    collected: "Total arrecadado",
    overage: "Excedente (arrecadado a mais)",
    peopleError: "O número de pessoas deve ser um inteiro positivo.",
    totalError: "Insira um total de 0 ou mais.",
    yen: "ienes",
  },
  ko: {
    total: "합계 금액",
    people: "인원수",
    rounding: "1인당 반올림",
    roundNone: "정확히 (1엔 단위, 나머지 표시)",
    round1: "1엔 단위로 올림",
    round10: "10엔 단위로 올림",
    round100: "100엔 단위로 올림",
    perPerson: "1인당",
    exactShare: "정확히 나눈 금액",
    remainder: "나머지",
    collected: "모이는 합계",
    overage: "초과분 (더 모이는 금액)",
    peopleError: "인원수는 1 이상의 정수여야 합니다.",
    totalError: "합계는 0 이상으로 입력하세요.",
    yen: "엔",
  },
  "zh-Hans": {
    total: "总金额",
    people: "人数",
    rounding: "每人取整方式",
    roundNone: "精确 (以 1 日元为单位，显示余数)",
    round1: "向上取整到 1 日元",
    round10: "向上取整到 10 日元",
    round100: "向上取整到 100 日元",
    perPerson: "每人",
    exactShare: "精确分摊金额",
    remainder: "余数",
    collected: "收取总额",
    overage: "多收金额",
    peopleError: "人数必须是正整数。",
    totalError: "请输入 0 或以上的总额。",
    yen: "日元",
  },
  "zh-Hant": {
    total: "總金額",
    people: "人數",
    rounding: "每人取整方式",
    roundNone: "精確 (以 1 日圓為單位，顯示餘數)",
    round1: "向上取整到 1 日圓",
    round10: "向上取整到 10 日圓",
    round100: "向上取整到 100 日圓",
    perPerson: "每人",
    exactShare: "精確分攤金額",
    remainder: "餘數",
    collected: "收取總額",
    overage: "多收金額",
    peopleError: "人數必須是正整數。",
    totalError: "請輸入 0 或以上的總額。",
    yen: "日圓",
  },
  hi: {
    total: "कुल राशि",
    people: "लोगों की संख्या",
    rounding: "प्रति व्यक्ति राउंडिंग",
    roundNone: "सटीक (पूर्ण येन, शेष दिखाया जाता है)",
    round1: "निकटतम 1 येन तक ऊपर राउंड करें",
    round10: "निकटतम 10 येन तक ऊपर राउंड करें",
    round100: "निकटतम 100 येन तक ऊपर राउंड करें",
    perPerson: "प्रति व्यक्ति",
    exactShare: "सटीक हिस्सा",
    remainder: "शेष",
    collected: "कुल एकत्रित",
    overage: "अतिरिक्त (अधिक एकत्रित)",
    peopleError: "लोगों की संख्या धनात्मक पूर्ण संख्या होनी चाहिए।",
    totalError: "कुल राशि 0 या अधिक दर्ज करें।",
    yen: "येन",
  },
  ar: {
    total: "المبلغ الإجمالي",
    people: "عدد الأشخاص",
    rounding: "التقريب لكل شخص",
    roundNone: "دقيق (ين كامل، يظهر الباقي)",
    round1: "التقريب لأعلى إلى 1 ين",
    round10: "التقريب لأعلى إلى 10 ين",
    round100: "التقريب لأعلى إلى 100 ين",
    perPerson: "لكل شخص",
    exactShare: "الحصة الدقيقة",
    remainder: "الباقي",
    collected: "الإجمالي المجموع",
    overage: "الفائض (المجموع الزائد)",
    peopleError: "يجب أن يكون عدد الأشخاص عددًا صحيحًا موجبًا.",
    totalError: "أدخل إجماليًا بقيمة 0 أو أكثر.",
    yen: "ين",
  },
  id: {
    total: "Jumlah total",
    people: "Jumlah orang",
    rounding: "Pembulatan per orang",
    roundNone: "Tepat (yen bulat, sisa ditampilkan)",
    round1: "Bulatkan ke atas ke 1 yen",
    round10: "Bulatkan ke atas ke 10 yen",
    round100: "Bulatkan ke atas ke 100 yen",
    perPerson: "Per orang",
    exactShare: "Bagian tepat",
    remainder: "Sisa",
    collected: "Total terkumpul",
    overage: "Kelebihan (terkumpul lebih)",
    peopleError: "Jumlah orang harus bilangan bulat positif.",
    totalError: "Masukkan total 0 atau lebih.",
    yen: "yen",
  },
} as const;

type Rounding = "exact" | "1" | "10" | "100";

export default function SplitBill({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const money = new Intl.NumberFormat(localeTag(locale), {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  const money2 = new Intl.NumberFormat(localeTag(locale), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const [total, setTotal] = usePersistentState("split-bill", "total", "10000", { backend: "session" });
  const [people, setPeople] = usePersistentState("split-bill", "people", "3", { backend: "session" });
  const [rounding, setRounding] = usePersistentState<Rounding>("split-bill", "rounding", "exact", { backend: "session" });

  const totalNum = total.trim() === "" ? null : Number(total);
  const totalValid = totalNum !== null && Number.isFinite(totalNum) && totalNum >= 0;
  const peopleNum = people.trim() === "" ? null : Number(people);
  const peopleValid =
    peopleNum !== null && Number.isInteger(peopleNum) && peopleNum >= 1;

  let view: {
    perPerson: string;
    exactShare: string;
    remainder?: string;
    collected: string;
    overage?: string;
  } | null = null;

  if (totalValid && peopleValid && totalNum !== null && peopleNum !== null) {
    const exactShare = new Decimal(totalNum).div(peopleNum);
    if (rounding === "exact") {
      const r = splitBill(totalNum, peopleNum);
      view = {
        perPerson: money.format(r.perPerson.toNumber()),
        exactShare: money2.format(exactShare.toNumber()),
        remainder: money.format(r.remainder.toNumber()),
        collected: money.format(r.perPerson.mul(peopleNum).toNumber()),
      };
    } else {
      const unit = new Decimal(rounding);
      const per = exactShare
        .div(unit)
        .toDecimalPlaces(0, Decimal.ROUND_CEIL)
        .mul(unit);
      const collected = per.mul(peopleNum);
      view = {
        perPerson: money.format(per.toNumber()),
        exactShare: money2.format(exactShare.toNumber()),
        collected: money.format(collected.toNumber()),
        overage: money.format(collected.minus(totalNum).toNumber()),
      };
    }
  }

  return (
    <div>
      <div className="yt-row" style={{ flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 10rem", maxWidth: "14rem" }}>
          <label className="yt-label" htmlFor="split-total">
            {s.total}
          </label>
          <input
            id="split-total"
            className="yt-input"
            type="number"
            inputMode="decimal"
            min="0"
            value={total}
            onChange={(e) => setTotal(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>
        <div style={{ flex: "1 1 8rem", maxWidth: "10rem" }}>
          <label className="yt-label" htmlFor="split-people">
            {s.people}
          </label>
          <input
            id="split-people"
            className="yt-input"
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            value={people}
            onChange={(e) => setPeople(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>
        <div style={{ flex: "1 1 12rem", maxWidth: "18rem" }}>
          <label className="yt-label" htmlFor="split-rounding">
            {s.rounding}
          </label>
          <select
            id="split-rounding"
            className="yt-select"
            value={rounding}
            onChange={(e) => setRounding(e.target.value as Rounding)}
            style={{ width: "100%" }}
          >
            <option value="exact">{s.roundNone}</option>
            <option value="1">{s.round1}</option>
            <option value="10">{s.round10}</option>
            <option value="100">{s.round100}</option>
          </select>
        </div>
      </div>

      {!totalValid && total.trim() !== "" && (
        <p className="yt-error" role="alert">
          {s.totalError}
        </p>
      )}
      {!peopleValid && people.trim() !== "" && (
        <p className="yt-error" role="alert">
          {s.peopleError}
        </p>
      )}

      {view && (
        <div aria-live="polite" style={{ marginTop: "1.25rem" }}>
          <span className="yt-muted">{s.perPerson}</span>
          <div className="yt-big-display">
            {view.perPerson} {s.yen}
          </div>
          <table className="yt-table" style={{ marginTop: "1rem" }}>
            <tbody>
              <tr>
                <th scope="row">{s.exactShare}</th>
                <td style={{ textAlign: "right" }}>
                  {view.exactShare} {s.yen}
                </td>
              </tr>
              {view.remainder !== undefined && (
                <tr>
                  <th scope="row">{s.remainder}</th>
                  <td style={{ textAlign: "right" }}>
                    {view.remainder} {s.yen}
                  </td>
                </tr>
              )}
              <tr>
                <th scope="row">{s.collected}</th>
                <td style={{ textAlign: "right" }}>
                  {view.collected} {s.yen}
                </td>
              </tr>
              {view.overage !== undefined && (
                <tr>
                  <th scope="row">{s.overage}</th>
                  <td style={{ textAlign: "right" }}>
                    {view.overage} {s.yen}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <div style={{ marginTop: "0.75rem" }}>
            <CopyButton
              locale={locale}
              getText={() =>
                [
                  `${s.total}: ${money.format(totalNum!)} ${s.yen}`,
                  `${s.people}: ${peopleNum}`,
                  `${s.perPerson}: ${view.perPerson} ${s.yen}`,
                  `${s.exactShare}: ${view.exactShare} ${s.yen}`,
                  ...(view.remainder !== undefined
                    ? [`${s.remainder}: ${view.remainder} ${s.yen}`]
                    : []),
                  `${s.collected}: ${view.collected} ${s.yen}`,
                  ...(view.overage !== undefined
                    ? [`${s.overage}: ${view.overage} ${s.yen}`]
                    : []),
                ].join("\n")
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}
