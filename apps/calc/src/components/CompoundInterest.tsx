import { usePersistentState } from "@yunedia/state/react";
import { compoundInterest } from "@yunedia/core-math";
import { localeTag, type Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";
import { downloadText } from "../lib/download";

const dict = {
  en: {
    principal: "Initial principal",
    monthly: "Monthly contribution",
    rate: "Annual rate (%)",
    years: "Period (years)",
    finalBalance: "Final balance",
    totalContributions: "Total contributed (principal + contributions)",
    totalInterest: "Total interest earned",
    year: "Year",
    balance: "Balance",
    cumContributions: "Contributions so far",
    cumInterest: "Interest so far",
    principalError: "Enter an initial principal of 0 or more.",
    monthlyError: "Enter a monthly contribution of 0 or more.",
    rateError: "Enter an annual rate between 0% and 100%.",
    yearsError: "Enter a whole number of years from 1 to 50.",
    note: "Projection only: monthly compounding is assumed, contributions are added at the end of each month, and taxes, fees and inflation are not included. Results are not a guarantee of future returns.",
    downloadCsv: "Download CSV",
  },
  ja: {
    principal: "初期元本",
    monthly: "毎月の積立額",
    rate: "年利（%）",
    years: "期間（年）",
    finalBalance: "最終残高",
    totalContributions: "拠出合計（元本＋積立）",
    totalInterest: "利息合計",
    year: "年",
    balance: "残高",
    cumContributions: "拠出累計",
    cumInterest: "利息累計",
    principalError: "初期元本は0以上で入力してください。",
    monthlyError: "毎月の積立額は0以上で入力してください。",
    rateError: "年利は0%から100%の間で入力してください。",
    yearsError: "期間は1年から50年の整数で入力してください。",
    note: "これは試算です。月複利を前提とし、積立は各月末に加算されます。税金・手数料・インフレは含まれていません。将来の運用成果を保証するものではありません。",
    downloadCsv: "CSVをダウンロード",
  },
  es: {
    principal: "Capital inicial",
    monthly: "Aportación mensual",
    rate: "Tasa anual (%)",
    years: "Período (años)",
    finalBalance: "Saldo final",
    totalContributions: "Total aportado (capital + aportaciones)",
    totalInterest: "Intereses totales generados",
    year: "Año",
    balance: "Saldo",
    cumContributions: "Aportaciones acumuladas",
    cumInterest: "Intereses acumulados",
    principalError: "Introduce un capital inicial de 0 o más.",
    monthlyError: "Introduce una aportación mensual de 0 o más.",
    rateError: "Introduce una tasa anual entre 0% y 100%.",
    yearsError: "Introduce un número entero de años entre 1 y 50.",
    note: "Solo es una proyección: se supone capitalización mensual, las aportaciones se añaden al final de cada mes y no se incluyen impuestos, comisiones ni inflación. Los resultados no garantizan rendimientos futuros.",
    downloadCsv: "Descargar CSV",
  },
  fr: {
    principal: "Capital initial",
    monthly: "Versement mensuel",
    rate: "Taux annuel (%)",
    years: "Durée (années)",
    finalBalance: "Solde final",
    totalContributions: "Total versé (capital + versements)",
    totalInterest: "Intérêts totaux générés",
    year: "Année",
    balance: "Solde",
    cumContributions: "Versements cumulés",
    cumInterest: "Intérêts cumulés",
    principalError: "Saisissez un capital initial de 0 ou plus.",
    monthlyError: "Saisissez un versement mensuel de 0 ou plus.",
    rateError: "Saisissez un taux annuel entre 0 % et 100 %.",
    yearsError: "Saisissez un nombre entier d'années entre 1 et 50.",
    note: "Projection uniquement : la capitalisation est mensuelle, les versements sont ajoutés à la fin de chaque mois, et les impôts, frais et inflation ne sont pas inclus. Les résultats ne garantissent pas les rendements futurs.",
    downloadCsv: "Télécharger le CSV",
  },
  de: {
    principal: "Anfangskapital",
    monthly: "Monatlicher Beitrag",
    rate: "Jahreszins (%)",
    years: "Zeitraum (Jahre)",
    finalBalance: "Endguthaben",
    totalContributions: "Eingezahlt insgesamt (Kapital + Beiträge)",
    totalInterest: "Erzielte Zinsen insgesamt",
    year: "Jahr",
    balance: "Guthaben",
    cumContributions: "Beiträge bisher",
    cumInterest: "Zinsen bisher",
    principalError: "Geben Sie ein Anfangskapital von 0 oder mehr ein.",
    monthlyError: "Geben Sie einen monatlichen Beitrag von 0 oder mehr ein.",
    rateError: "Geben Sie einen Jahreszins zwischen 0 % und 100 % ein.",
    yearsError: "Geben Sie eine ganze Anzahl von Jahren zwischen 1 und 50 ein.",
    note: "Nur eine Projektion: Es wird monatliche Verzinsung angenommen, Beiträge werden am Ende jedes Monats hinzugefügt, und Steuern, Gebühren und Inflation sind nicht berücksichtigt. Die Ergebnisse sind keine Garantie für zukünftige Renditen.",
    downloadCsv: "CSV herunterladen",
  },
  "pt-BR": {
    principal: "Capital inicial",
    monthly: "Aporte mensal",
    rate: "Taxa anual (%)",
    years: "Período (anos)",
    finalBalance: "Saldo final",
    totalContributions: "Total investido (capital + aportes)",
    totalInterest: "Juros totais acumulados",
    year: "Ano",
    balance: "Saldo",
    cumContributions: "Aportes acumulados",
    cumInterest: "Juros acumulados",
    principalError: "Insira um capital inicial de 0 ou mais.",
    monthlyError: "Insira um aporte mensal de 0 ou mais.",
    rateError: "Insira uma taxa anual entre 0% e 100%.",
    yearsError: "Insira um número inteiro de anos entre 1 e 50.",
    note: "Apenas uma projeção: pressupõe capitalização mensal, os aportes são adicionados no fim de cada mês e impostos, taxas e inflação não estão incluídos. Os resultados não são garantia de retornos futuros.",
    downloadCsv: "Baixar CSV",
  },
  ko: {
    principal: "초기 원금",
    monthly: "월 적립액",
    rate: "연이율 (%)",
    years: "기간 (년)",
    finalBalance: "최종 잔액",
    totalContributions: "총 납입액 (원금 + 적립)",
    totalInterest: "총 이자 수익",
    year: "연도",
    balance: "잔액",
    cumContributions: "누적 납입액",
    cumInterest: "누적 이자",
    principalError: "초기 원금은 0 이상으로 입력하세요.",
    monthlyError: "월 적립액은 0 이상으로 입력하세요.",
    rateError: "연이율은 0%에서 100% 사이로 입력하세요.",
    yearsError: "기간은 1년에서 50년 사이의 정수로 입력하세요.",
    note: "이것은 예상 계산일 뿐입니다. 월 복리를 가정하고, 적립액은 매월 말에 더해지며, 세금·수수료·인플레이션은 포함되지 않습니다. 결과는 미래 수익을 보장하지 않습니다.",
    downloadCsv: "CSV 다운로드",
  },
  "zh-Hans": {
    principal: "初始本金",
    monthly: "每月投入",
    rate: "年利率 (%)",
    years: "期限 (年)",
    finalBalance: "最终余额",
    totalContributions: "累计投入 (本金 + 投入)",
    totalInterest: "累计利息收益",
    year: "年份",
    balance: "余额",
    cumContributions: "累计投入",
    cumInterest: "累计利息",
    principalError: "请输入 0 或以上的初始本金。",
    monthlyError: "请输入 0 或以上的每月投入。",
    rateError: "请输入 0% 到 100% 之间的年利率。",
    yearsError: "请输入 1 到 50 之间的整数年数。",
    note: "仅为预测：假设按月复利，投入金额在每月末加入，不包括税费、手续费和通货膨胀。结果不保证未来收益。",
    downloadCsv: "下载 CSV",
  },
  "zh-Hant": {
    principal: "初始本金",
    monthly: "每月投入",
    rate: "年利率 (%)",
    years: "期限 (年)",
    finalBalance: "最終餘額",
    totalContributions: "累計投入 (本金 + 投入)",
    totalInterest: "累計利息收益",
    year: "年份",
    balance: "餘額",
    cumContributions: "累計投入",
    cumInterest: "累計利息",
    principalError: "請輸入 0 或以上的初始本金。",
    monthlyError: "請輸入 0 或以上的每月投入。",
    rateError: "請輸入 0% 到 100% 之間的年利率。",
    yearsError: "請輸入 1 到 50 之間的整數年數。",
    note: "僅為預測：假設按月複利，投入金額在每月末加入，不包括稅費、手續費和通貨膨脹。結果不保證未來收益。",
    downloadCsv: "下載 CSV",
  },
  hi: {
    principal: "प्रारंभिक मूलधन",
    monthly: "मासिक योगदान",
    rate: "वार्षिक दर (%)",
    years: "अवधि (वर्ष)",
    finalBalance: "अंतिम शेष",
    totalContributions: "कुल योगदान (मूलधन + योगदान)",
    totalInterest: "कुल अर्जित ब्याज",
    year: "वर्ष",
    balance: "शेष",
    cumContributions: "अब तक का योगदान",
    cumInterest: "अब तक का ब्याज",
    principalError: "प्रारंभिक मूलधन 0 या अधिक दर्ज करें।",
    monthlyError: "मासिक योगदान 0 या अधिक दर्ज करें।",
    rateError: "वार्षिक दर 0% से 100% के बीच दर्ज करें।",
    yearsError: "वर्षों की पूर्ण संख्या 1 से 50 के बीच दर्ज करें।",
    note: "केवल एक अनुमान: मासिक चक्रवृद्धि मानी गई है, योगदान प्रत्येक महीने के अंत में जोड़ा जाता है, और कर, शुल्क और मुद्रास्फीति शामिल नहीं हैं। परिणाम भविष्य के रिटर्न की गारंटी नहीं देते।",
    downloadCsv: "CSV डाउनलोड करें",
  },
  ar: {
    principal: "رأس المال الأولي",
    monthly: "المساهمة الشهرية",
    rate: "المعدل السنوي (%)",
    years: "المدة (بالسنوات)",
    finalBalance: "الرصيد النهائي",
    totalContributions: "إجمالي المساهمات (رأس المال + المساهمات)",
    totalInterest: "إجمالي الفوائد المكتسبة",
    year: "السنة",
    balance: "الرصيد",
    cumContributions: "المساهمات حتى الآن",
    cumInterest: "الفوائد حتى الآن",
    principalError: "أدخل رأس مال أولي بقيمة 0 أو أكثر.",
    monthlyError: "أدخل مساهمة شهرية بقيمة 0 أو أكثر.",
    rateError: "أدخل معدلًا سنويًا بين 0% و100%.",
    yearsError: "أدخل عددًا صحيحًا من السنوات بين 1 و50.",
    note: "هذا مجرد توقع: يُفترض التراكم الشهري، وتُضاف المساهمات في نهاية كل شهر، ولا يشمل الضرائب والرسوم والتضخم. النتائج ليست ضمانًا للعوائد المستقبلية.",
    downloadCsv: "تنزيل CSV",
  },
  id: {
    principal: "Modal awal",
    monthly: "Setoran bulanan",
    rate: "Suku bunga tahunan (%)",
    years: "Periode (tahun)",
    finalBalance: "Saldo akhir",
    totalContributions: "Total setoran (modal + setoran)",
    totalInterest: "Total bunga yang diperoleh",
    year: "Tahun",
    balance: "Saldo",
    cumContributions: "Setoran hingga kini",
    cumInterest: "Bunga hingga kini",
    principalError: "Masukkan modal awal 0 atau lebih.",
    monthlyError: "Masukkan setoran bulanan 0 atau lebih.",
    rateError: "Masukkan suku bunga tahunan antara 0% dan 100%.",
    yearsError: "Masukkan jumlah tahun bulat antara 1 dan 50.",
    note: "Hanya proyeksi: diasumsikan bunga majemuk bulanan, setoran ditambahkan di akhir setiap bulan, dan pajak, biaya, serta inflasi tidak termasuk. Hasil bukan jaminan imbal hasil di masa depan.",
    downloadCsv: "Unduh CSV",
  },
} as const;

function parseField(value: string): number | null {
  if (value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** Plain number for CSV cells: at most 2 decimals, no locale grouping. */
function csvNum(n: number): string {
  return String(Math.round(n * 100) / 100);
}

export default function CompoundInterest({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const num = new Intl.NumberFormat(localeTag(locale), {
    maximumFractionDigits: 0,
  });

  const [principal, setPrincipal] = usePersistentState("compound-interest", "principal", "10000", { backend: "session" });
  const [monthly, setMonthly] = usePersistentState("compound-interest", "monthly", "100", { backend: "session" });
  const [rate, setRate] = usePersistentState("compound-interest", "rate", "5", { backend: "session" });
  const [years, setYears] = usePersistentState("compound-interest", "years", "10", { backend: "session" });

  const principalNum = parseField(principal);
  const monthlyNum = parseField(monthly);
  const rateNum = parseField(rate);
  const yearsNum = parseField(years);

  const principalValid = principalNum !== null && principalNum >= 0;
  const monthlyValid = monthlyNum !== null && monthlyNum >= 0;
  const rateValid = rateNum !== null && rateNum >= 0 && rateNum <= 100;
  const yearsValid =
    yearsNum !== null && Number.isInteger(yearsNum) && yearsNum >= 1 && yearsNum <= 50;

  const allValid =
    principalValid &&
    monthlyValid &&
    rateValid &&
    yearsValid &&
    principalNum !== null &&
    monthlyNum !== null &&
    rateNum !== null &&
    yearsNum !== null;

  const result = allValid
    ? (() => {
        const rows = Array.from({ length: yearsNum }, (_, i) => {
          const y = i + 1;
          const balance = compoundInterest(
            principalNum,
            rateNum,
            y,
            12,
            monthlyNum,
          ).toNumber();
          const cumContributions = principalNum + monthlyNum * 12 * y;
          return { year: y, balance, cumContributions, cumInterest: balance - cumContributions };
        });
        const finalBalance = compoundInterest(
          principalNum,
          rateNum,
          yearsNum,
          12,
          monthlyNum,
        ).toNumber();
        const totalContributions = principalNum + monthlyNum * 12 * yearsNum;
        return {
          rows,
          finalBalance,
          totalContributions,
          totalInterest: finalBalance - totalContributions,
        };
      })()
    : null;

  return (
    <div>
      <div className="yt-row" style={{ flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 10rem", maxWidth: "14rem" }}>
          <label className="yt-label" htmlFor="ci-principal">
            {s.principal}
          </label>
          <input
            id="ci-principal"
            className="yt-input"
            type="number"
            inputMode="decimal"
            min="0"
            value={principal}
            onChange={(e) => setPrincipal(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>
        <div style={{ flex: "1 1 10rem", maxWidth: "14rem" }}>
          <label className="yt-label" htmlFor="ci-monthly">
            {s.monthly}
          </label>
          <input
            id="ci-monthly"
            className="yt-input"
            type="number"
            inputMode="decimal"
            min="0"
            value={monthly}
            onChange={(e) => setMonthly(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>
        <div style={{ flex: "1 1 8rem", maxWidth: "12rem" }}>
          <label className="yt-label" htmlFor="ci-rate">
            {s.rate}
          </label>
          <input
            id="ci-rate"
            className="yt-input"
            type="number"
            inputMode="decimal"
            min="0"
            max="100"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>
        <div style={{ flex: "1 1 8rem", maxWidth: "12rem" }}>
          <label className="yt-label" htmlFor="ci-years">
            {s.years}
          </label>
          <input
            id="ci-years"
            className="yt-input"
            type="number"
            inputMode="numeric"
            min="1"
            max="50"
            step="1"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>
      </div>

      {!principalValid && principal.trim() !== "" && (
        <p className="yt-error" role="alert">
          {s.principalError}
        </p>
      )}
      {!monthlyValid && monthly.trim() !== "" && (
        <p className="yt-error" role="alert">
          {s.monthlyError}
        </p>
      )}
      {!rateValid && rate.trim() !== "" && (
        <p className="yt-error" role="alert">
          {s.rateError}
        </p>
      )}
      {!yearsValid && years.trim() !== "" && (
        <p className="yt-error" role="alert">
          {s.yearsError}
        </p>
      )}

      {result && (
        <div aria-live="polite" style={{ marginTop: "1.25rem" }}>
          <table className="yt-table">
            <tbody>
              <tr>
                <th scope="row">{s.finalBalance}</th>
                <td style={{ textAlign: "right" }}>
                  <strong>{num.format(result.finalBalance)}</strong>
                </td>
              </tr>
              <tr>
                <th scope="row">{s.totalContributions}</th>
                <td style={{ textAlign: "right" }}>{num.format(result.totalContributions)}</td>
              </tr>
              <tr>
                <th scope="row">{s.totalInterest}</th>
                <td style={{ textAlign: "right" }}>{num.format(result.totalInterest)}</td>
              </tr>
            </tbody>
          </table>

          <table className="yt-table" style={{ marginTop: "1rem" }}>
            <thead>
              <tr>
                <th scope="col">{s.year}</th>
                <th scope="col" style={{ textAlign: "right" }}>
                  {s.balance}
                </th>
                <th scope="col" style={{ textAlign: "right" }}>
                  {s.cumContributions}
                </th>
                <th scope="col" style={{ textAlign: "right" }}>
                  {s.cumInterest}
                </th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row) => (
                <tr key={row.year}>
                  <th scope="row">{row.year}</th>
                  <td style={{ textAlign: "right" }}>{num.format(row.balance)}</td>
                  <td style={{ textAlign: "right" }}>{num.format(row.cumContributions)}</td>
                  <td style={{ textAlign: "right" }}>{num.format(row.cumInterest)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="yt-row" style={{ marginTop: "1rem" }}>
            <CopyButton
              locale={locale}
              getText={() =>
                [
                  `${s.principal}: ${num.format(principalNum!)}`,
                  `${s.monthly}: ${num.format(monthlyNum!)}`,
                  `${s.rate}: ${rateNum}%`,
                  `${s.years}: ${yearsNum}`,
                  `${s.finalBalance}: ${num.format(result.finalBalance)}`,
                  `${s.totalContributions}: ${num.format(result.totalContributions)}`,
                  `${s.totalInterest}: ${num.format(result.totalInterest)}`,
                ].join("\n")
              }
            />
            <button
              type="button"
              className="yt-btn"
              onClick={() => {
                const header = [s.year, s.balance, s.cumContributions, s.cumInterest].join(",");
                const lines = result.rows.map((row) =>
                  [row.year, csvNum(row.balance), csvNum(row.cumContributions), csvNum(row.cumInterest)].join(","),
                );
                downloadText("compound-interest.csv", [header, ...lines].join("\n"), "text/csv");
              }}
            >
              {s.downloadCsv}
            </button>
          </div>
          <p className="yt-muted">{s.note}</p>
        </div>
      )}
    </div>
  );
}
