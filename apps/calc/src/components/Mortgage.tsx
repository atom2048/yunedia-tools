import { usePersistentState } from "@yunedia/state/react";
import { amortizationSchedule, type AmortizationResult } from "@yunedia/core-math";
import { localeTag, type Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";
import { downloadText } from "../lib/download";

const dict = {
  en: {
    amount: "Loan amount",
    rate: "Annual interest rate (%)",
    years: "Term (years)",
    extra: "Extra monthly payment",
    monthlyPayment: "Monthly payment",
    monthlyWithExtra: "Monthly payment incl. extra",
    payoff: "Payoff time",
    totalPayment: "Total payment",
    totalInterest: "Total interest",
    monthsSaved: "Months saved by extra payments",
    interestSaved: "Interest saved by extra payments",
    year: "Year",
    principalPaid: "Principal paid",
    interestPaid: "Interest paid",
    remaining: "Remaining balance",
    month: "Month",
    payment: "Payment",
    downloadCsv: "Download CSV",
    yearsUnit: "years",
    monthsUnit: "months",
    amountError: "Enter a loan amount greater than 0.",
    rateError: "Enter an annual rate between 0% and 30%.",
    yearsError: "Enter a whole number of years from 1 to 50.",
    extraError: "Enter an extra monthly payment of 0 or more.",
    note: "Calculation only — this tool does not recommend any loan product. Taxes, fees, insurance and other closing costs are excluded, and the rate is assumed to stay fixed for the whole term.",
  },
  ja: {
    amount: "借入額",
    rate: "年利（%）",
    years: "返済期間（年）",
    extra: "毎月の繰上返済額",
    monthlyPayment: "毎月の返済額",
    monthlyWithExtra: "毎月の返済額（繰上分を含む）",
    payoff: "完済までの期間",
    totalPayment: "返済総額",
    totalInterest: "利息総額",
    monthsSaved: "繰上返済で短縮される期間（月）",
    interestSaved: "繰上返済で減る利息",
    year: "年",
    principalPaid: "元本返済分",
    interestPaid: "利息分",
    remaining: "残高",
    month: "月",
    payment: "返済額",
    downloadCsv: "CSVをダウンロード",
    yearsUnit: "年",
    monthsUnit: "か月",
    amountError: "借入額は0より大きい金額で入力してください。",
    rateError: "年利は0%から30%の間で入力してください。",
    yearsError: "返済期間は1年から50年の整数で入力してください。",
    extraError: "繰上返済額は0以上で入力してください。",
    note: "これは計算のみを行うツールで、特定のローン商品を推奨するものではありません。税金・手数料・保険料などの諸費用は含まれておらず、金利は全期間固定と仮定しています。",
  },
  es: {
    amount: "Importe del préstamo",
    rate: "Tasa de interés anual (%)",
    years: "Plazo (años)",
    extra: "Pago mensual extra",
    monthlyPayment: "Pago mensual",
    monthlyWithExtra: "Pago mensual con extra",
    payoff: "Tiempo hasta liquidar",
    totalPayment: "Pago total",
    totalInterest: "Intereses totales",
    monthsSaved: "Meses ahorrados con pagos extra",
    interestSaved: "Intereses ahorrados con pagos extra",
    year: "Año",
    principalPaid: "Capital amortizado",
    interestPaid: "Intereses pagados",
    remaining: "Saldo restante",
    month: "Mes",
    payment: "Pago",
    downloadCsv: "Descargar CSV",
    yearsUnit: "años",
    monthsUnit: "meses",
    amountError: "Introduce un importe de préstamo mayor que 0.",
    rateError: "Introduce una tasa anual entre 0% y 30%.",
    yearsError: "Introduce un número entero de años entre 1 y 50.",
    extraError: "Introduce un pago mensual extra de 0 o más.",
    note: "Solo cálculo: esta herramienta no recomienda ningún producto de préstamo. Se excluyen impuestos, comisiones, seguros y otros gastos de cierre, y se supone que la tasa se mantiene fija durante todo el plazo.",
  },
  fr: {
    amount: "Montant du prêt",
    rate: "Taux d'intérêt annuel (%)",
    years: "Durée (années)",
    extra: "Versement mensuel supplémentaire",
    monthlyPayment: "Mensualité",
    monthlyWithExtra: "Mensualité avec supplément",
    payoff: "Durée de remboursement",
    totalPayment: "Total remboursé",
    totalInterest: "Intérêts totaux",
    monthsSaved: "Mois gagnés grâce aux versements supplémentaires",
    interestSaved: "Intérêts économisés grâce aux versements supplémentaires",
    year: "Année",
    principalPaid: "Capital remboursé",
    interestPaid: "Intérêts payés",
    remaining: "Capital restant dû",
    month: "Mois",
    payment: "Versement",
    downloadCsv: "Télécharger le CSV",
    yearsUnit: "ans",
    monthsUnit: "mois",
    amountError: "Saisissez un montant de prêt supérieur à 0.",
    rateError: "Saisissez un taux annuel entre 0 % et 30 %.",
    yearsError: "Saisissez un nombre entier d'années entre 1 et 50.",
    extraError: "Saisissez un versement mensuel supplémentaire de 0 ou plus.",
    note: "Calcul uniquement : cet outil ne recommande aucun produit de prêt. Les impôts, frais, assurances et autres frais de dossier sont exclus, et le taux est supposé fixe pendant toute la durée.",
  },
  de: {
    amount: "Darlehensbetrag",
    rate: "Jahreszins (%)",
    years: "Laufzeit (Jahre)",
    extra: "Monatliche Sondertilgung",
    monthlyPayment: "Monatliche Rate",
    monthlyWithExtra: "Monatliche Rate inkl. Sondertilgung",
    payoff: "Dauer bis zur Rückzahlung",
    totalPayment: "Gesamtzahlung",
    totalInterest: "Zinsen insgesamt",
    monthsSaved: "Durch Sondertilgung gesparte Monate",
    interestSaved: "Durch Sondertilgung gesparte Zinsen",
    year: "Jahr",
    principalPaid: "Getilgtes Kapital",
    interestPaid: "Gezahlte Zinsen",
    remaining: "Restschuld",
    month: "Monat",
    payment: "Rate",
    downloadCsv: "CSV herunterladen",
    yearsUnit: "Jahre",
    monthsUnit: "Monate",
    amountError: "Geben Sie einen Darlehensbetrag größer als 0 ein.",
    rateError: "Geben Sie einen Jahreszins zwischen 0 % und 30 % ein.",
    yearsError: "Geben Sie eine ganze Anzahl von Jahren zwischen 1 und 50 ein.",
    extraError: "Geben Sie eine monatliche Sondertilgung von 0 oder mehr ein.",
    note: "Nur Berechnung — dieses Tool empfiehlt kein Darlehensprodukt. Steuern, Gebühren, Versicherungen und andere Abschlusskosten sind ausgeschlossen, und der Zinssatz wird für die gesamte Laufzeit als fest angenommen.",
  },
  "pt-BR": {
    amount: "Valor do empréstimo",
    rate: "Taxa de juros anual (%)",
    years: "Prazo (anos)",
    extra: "Pagamento mensal extra",
    monthlyPayment: "Pagamento mensal",
    monthlyWithExtra: "Pagamento mensal com extra",
    payoff: "Tempo até quitar",
    totalPayment: "Pagamento total",
    totalInterest: "Juros totais",
    monthsSaved: "Meses economizados com pagamentos extras",
    interestSaved: "Juros economizados com pagamentos extras",
    year: "Ano",
    principalPaid: "Principal pago",
    interestPaid: "Juros pagos",
    remaining: "Saldo restante",
    month: "Mês",
    payment: "Pagamento",
    downloadCsv: "Baixar CSV",
    yearsUnit: "anos",
    monthsUnit: "meses",
    amountError: "Insira um valor de empréstimo maior que 0.",
    rateError: "Insira uma taxa anual entre 0% e 30%.",
    yearsError: "Insira um número inteiro de anos entre 1 e 50.",
    extraError: "Insira um pagamento mensal extra de 0 ou mais.",
    note: "Apenas cálculo — esta ferramenta não recomenda nenhum produto de empréstimo. Impostos, taxas, seguros e outros custos de fechamento estão excluídos, e a taxa é considerada fixa durante todo o prazo.",
  },
  ko: {
    amount: "대출 금액",
    rate: "연이율 (%)",
    years: "기간 (년)",
    extra: "월 추가 상환액",
    monthlyPayment: "월 상환액",
    monthlyWithExtra: "월 상환액 (추가분 포함)",
    payoff: "완제까지의 기간",
    totalPayment: "총 상환액",
    totalInterest: "총 이자",
    monthsSaved: "추가 상환으로 단축되는 기간 (개월)",
    interestSaved: "추가 상환으로 줄어드는 이자",
    year: "연도",
    principalPaid: "원금 상환분",
    interestPaid: "이자분",
    remaining: "잔액",
    month: "월",
    payment: "상환액",
    downloadCsv: "CSV 다운로드",
    yearsUnit: "년",
    monthsUnit: "개월",
    amountError: "대출 금액은 0보다 크게 입력하세요.",
    rateError: "연이율은 0%에서 30% 사이로 입력하세요.",
    yearsError: "기간은 1년에서 50년 사이의 정수로 입력하세요.",
    extraError: "추가 상환액은 0 이상으로 입력하세요.",
    note: "이것은 계산만 하는 도구이며 특정 대출 상품을 추천하지 않습니다. 세금·수수료·보험료 등 부대 비용은 포함되지 않으며, 금리는 전 기간 고정으로 가정합니다.",
  },
  "zh-Hans": {
    amount: "贷款金额",
    rate: "年利率 (%)",
    years: "期限 (年)",
    extra: "每月额外还款",
    monthlyPayment: "每月还款额",
    monthlyWithExtra: "每月还款额 (含额外)",
    payoff: "还清所需时间",
    totalPayment: "还款总额",
    totalInterest: "利息总额",
    monthsSaved: "额外还款缩短的月份",
    interestSaved: "额外还款节省的利息",
    year: "年份",
    principalPaid: "已还本金",
    interestPaid: "已付利息",
    remaining: "剩余余额",
    month: "月份",
    payment: "还款额",
    downloadCsv: "下载 CSV",
    yearsUnit: "年",
    monthsUnit: "个月",
    amountError: "请输入大于 0 的贷款金额。",
    rateError: "请输入 0% 到 30% 之间的年利率。",
    yearsError: "请输入 1 到 50 之间的整数年数。",
    extraError: "请输入 0 或以上的每月额外还款。",
    note: "仅作计算——本工具不推荐任何贷款产品。不包括税费、手续费、保险费等其他费用，并假设利率在整个期限内保持不变。",
  },
  "zh-Hant": {
    amount: "貸款金額",
    rate: "年利率 (%)",
    years: "期限 (年)",
    extra: "每月額外還款",
    monthlyPayment: "每月還款額",
    monthlyWithExtra: "每月還款額 (含額外)",
    payoff: "還清所需時間",
    totalPayment: "還款總額",
    totalInterest: "利息總額",
    monthsSaved: "額外還款縮短的月份",
    interestSaved: "額外還款節省的利息",
    year: "年份",
    principalPaid: "已還本金",
    interestPaid: "已付利息",
    remaining: "剩餘餘額",
    month: "月份",
    payment: "還款額",
    downloadCsv: "下載 CSV",
    yearsUnit: "年",
    monthsUnit: "個月",
    amountError: "請輸入大於 0 的貸款金額。",
    rateError: "請輸入 0% 到 30% 之間的年利率。",
    yearsError: "請輸入 1 到 50 之間的整數年數。",
    extraError: "請輸入 0 或以上的每月額外還款。",
    note: "僅作計算——本工具不推薦任何貸款產品。不包括稅費、手續費、保險費等其他費用，並假設利率在整個期限內保持不變。",
  },
  hi: {
    amount: "ऋण राशि",
    rate: "वार्षिक ब्याज दर (%)",
    years: "अवधि (वर्ष)",
    extra: "अतिरिक्त मासिक भुगतान",
    monthlyPayment: "मासिक भुगतान",
    monthlyWithExtra: "अतिरिक्त सहित मासिक भुगतान",
    payoff: "चुकाने का समय",
    totalPayment: "कुल भुगतान",
    totalInterest: "कुल ब्याज",
    monthsSaved: "अतिरिक्त भुगतान से बचे महीने",
    interestSaved: "अतिरिक्त भुगतान से बचा ब्याज",
    year: "वर्ष",
    principalPaid: "चुकाया गया मूलधन",
    interestPaid: "चुकाया गया ब्याज",
    remaining: "शेष राशि",
    month: "महीना",
    payment: "भुगतान",
    downloadCsv: "CSV डाउनलोड करें",
    yearsUnit: "वर्ष",
    monthsUnit: "महीने",
    amountError: "ऋण राशि 0 से अधिक दर्ज करें।",
    rateError: "वार्षिक दर 0% से 30% के बीच दर्ज करें।",
    yearsError: "वर्षों की पूर्ण संख्या 1 से 50 के बीच दर्ज करें।",
    extraError: "अतिरिक्त मासिक भुगतान 0 या अधिक दर्ज करें।",
    note: "केवल गणना — यह टूल किसी ऋण उत्पाद की सिफारिश नहीं करता। कर, शुल्क, बीमा और अन्य समापन लागतें शामिल नहीं हैं, और दर को पूरी अवधि के लिए स्थिर माना गया है।",
  },
  ar: {
    amount: "مبلغ القرض",
    rate: "معدل الفائدة السنوي (%)",
    years: "المدة (بالسنوات)",
    extra: "الدفعة الشهرية الإضافية",
    monthlyPayment: "الدفعة الشهرية",
    monthlyWithExtra: "الدفعة الشهرية مع الإضافية",
    payoff: "الوقت حتى السداد الكامل",
    totalPayment: "إجمالي المدفوع",
    totalInterest: "إجمالي الفوائد",
    monthsSaved: "الأشهر الموفّرة بالدفعات الإضافية",
    interestSaved: "الفوائد الموفّرة بالدفعات الإضافية",
    year: "السنة",
    principalPaid: "الأصل المسدد",
    interestPaid: "الفوائد المدفوعة",
    remaining: "الرصيد المتبقي",
    month: "الشهر",
    payment: "الدفعة",
    downloadCsv: "تنزيل CSV",
    yearsUnit: "سنوات",
    monthsUnit: "أشهر",
    amountError: "أدخل مبلغ قرض أكبر من 0.",
    rateError: "أدخل معدلًا سنويًا بين 0% و30%.",
    yearsError: "أدخل عددًا صحيحًا من السنوات بين 1 و50.",
    extraError: "أدخل دفعة شهرية إضافية بقيمة 0 أو أكثر.",
    note: "حساب فقط — لا توصي هذه الأداة بأي منتج قرض. تُستبعد الضرائب والرسوم والتأمين وتكاليف الإغلاق الأخرى، ويُفترض أن يبقى المعدل ثابتًا طوال المدة.",
  },
  id: {
    amount: "Jumlah pinjaman",
    rate: "Suku bunga tahunan (%)",
    years: "Jangka waktu (tahun)",
    extra: "Pembayaran bulanan ekstra",
    monthlyPayment: "Pembayaran bulanan",
    monthlyWithExtra: "Pembayaran bulanan termasuk ekstra",
    payoff: "Waktu pelunasan",
    totalPayment: "Total pembayaran",
    totalInterest: "Total bunga",
    monthsSaved: "Bulan yang dihemat dari pembayaran ekstra",
    interestSaved: "Bunga yang dihemat dari pembayaran ekstra",
    year: "Tahun",
    principalPaid: "Pokok yang dibayar",
    interestPaid: "Bunga yang dibayar",
    remaining: "Sisa saldo",
    month: "Bulan",
    payment: "Pembayaran",
    downloadCsv: "Unduh CSV",
    yearsUnit: "tahun",
    monthsUnit: "bulan",
    amountError: "Masukkan jumlah pinjaman lebih dari 0.",
    rateError: "Masukkan suku bunga tahunan antara 0% dan 30%.",
    yearsError: "Masukkan jumlah tahun bulat antara 1 dan 50.",
    extraError: "Masukkan pembayaran bulanan ekstra 0 atau lebih.",
    note: "Hanya perhitungan — alat ini tidak merekomendasikan produk pinjaman apa pun. Pajak, biaya, asuransi, dan biaya penutupan lainnya tidak termasuk, dan suku bunga diasumsikan tetap selama seluruh jangka waktu.",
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

interface YearSummary {
  year: number;
  principal: number;
  interest: number;
  balance: number;
}

function yearlySummary(schedule: AmortizationResult): YearSummary[] {
  const out: YearSummary[] = [];
  for (const row of schedule.rows) {
    const year = Math.floor((row.month - 1) / 12) + 1;
    const entry = out[year - 1] ?? { year, principal: 0, interest: 0, balance: row.balance };
    entry.principal += row.principal;
    entry.interest += row.interest;
    entry.balance = row.balance;
    out[year - 1] = entry;
  }
  return out;
}

export default function Mortgage({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const num = new Intl.NumberFormat(localeTag(locale), {
    maximumFractionDigits: 0,
  });

  const [amount, setAmount] = usePersistentState("mortgage", "amount", "200000", { backend: "session" });
  const [rate, setRate] = usePersistentState("mortgage", "rate", "3.5", { backend: "session" });
  const [years, setYears] = usePersistentState("mortgage", "years", "30", { backend: "session" });
  const [extra, setExtra] = usePersistentState("mortgage", "extra", "0", { backend: "session" });

  const amountNum = parseField(amount);
  const rateNum = parseField(rate);
  const yearsNum = parseField(years);
  const extraNum = parseField(extra);

  const amountValid = amountNum !== null && amountNum > 0;
  const rateValid = rateNum !== null && rateNum >= 0 && rateNum <= 30;
  const yearsValid =
    yearsNum !== null && Number.isInteger(yearsNum) && yearsNum >= 1 && yearsNum <= 50;
  const extraValid = extraNum !== null && extraNum >= 0;

  const allValid =
    amountValid &&
    rateValid &&
    yearsValid &&
    extraValid &&
    amountNum !== null &&
    rateNum !== null &&
    yearsNum !== null &&
    extraNum !== null;

  const result = allValid
    ? (() => {
        const schedule = amortizationSchedule(amountNum, rateNum, yearsNum, extraNum);
        const base =
          extraNum > 0 ? amortizationSchedule(amountNum, rateNum, yearsNum, 0) : schedule;
        return {
          schedule,
          base,
          yearly: yearlySummary(schedule),
          monthsSaved: extraNum > 0 ? base.months - schedule.months : 0,
          interestSaved: extraNum > 0 ? base.totalInterest - schedule.totalInterest : 0,
        };
      })()
    : null;

  const payoffText = result
    ? `${Math.floor(result.schedule.months / 12)} ${s.yearsUnit} ${result.schedule.months % 12} ${s.monthsUnit}`
    : "";

  return (
    <div>
      <div className="yt-row" style={{ flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 10rem", maxWidth: "14rem" }}>
          <label className="yt-label" htmlFor="mg-amount">
            {s.amount}
          </label>
          <input
            id="mg-amount"
            className="yt-input"
            type="number"
            inputMode="decimal"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>
        <div style={{ flex: "1 1 8rem", maxWidth: "12rem" }}>
          <label className="yt-label" htmlFor="mg-rate">
            {s.rate}
          </label>
          <input
            id="mg-rate"
            className="yt-input"
            type="number"
            inputMode="decimal"
            min="0"
            max="30"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>
        <div style={{ flex: "1 1 8rem", maxWidth: "12rem" }}>
          <label className="yt-label" htmlFor="mg-years">
            {s.years}
          </label>
          <input
            id="mg-years"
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
        <div style={{ flex: "1 1 10rem", maxWidth: "14rem" }}>
          <label className="yt-label" htmlFor="mg-extra">
            {s.extra}
          </label>
          <input
            id="mg-extra"
            className="yt-input"
            type="number"
            inputMode="decimal"
            min="0"
            value={extra}
            onChange={(e) => setExtra(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>
      </div>

      {!amountValid && amount.trim() !== "" && (
        <p className="yt-error" role="alert">
          {s.amountError}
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
      {!extraValid && extra.trim() !== "" && (
        <p className="yt-error" role="alert">
          {s.extraError}
        </p>
      )}

      {result && (
        <div aria-live="polite" style={{ marginTop: "1.25rem" }}>
          <table className="yt-table">
            <tbody>
              <tr>
                <th scope="row">{s.monthlyPayment}</th>
                <td style={{ textAlign: "right" }}>
                  <strong>{num.format(result.schedule.monthlyPayment)}</strong>
                </td>
              </tr>
              {extraNum !== null && extraNum > 0 && (
                <tr>
                  <th scope="row">{s.monthlyWithExtra}</th>
                  <td style={{ textAlign: "right" }}>
                    {num.format(result.schedule.monthlyPayment + extraNum)}
                  </td>
                </tr>
              )}
              <tr>
                <th scope="row">{s.payoff}</th>
                <td style={{ textAlign: "right" }}>{payoffText}</td>
              </tr>
              <tr>
                <th scope="row">{s.totalPayment}</th>
                <td style={{ textAlign: "right" }}>{num.format(result.schedule.totalPayment)}</td>
              </tr>
              <tr>
                <th scope="row">{s.totalInterest}</th>
                <td style={{ textAlign: "right" }}>{num.format(result.schedule.totalInterest)}</td>
              </tr>
              {extraNum !== null && extraNum > 0 && (
                <>
                  <tr>
                    <th scope="row">{s.monthsSaved}</th>
                    <td style={{ textAlign: "right" }}>{num.format(result.monthsSaved)}</td>
                  </tr>
                  <tr>
                    <th scope="row">{s.interestSaved}</th>
                    <td style={{ textAlign: "right" }}>{num.format(result.interestSaved)}</td>
                  </tr>
                </>
              )}
            </tbody>
          </table>

          <table className="yt-table" style={{ marginTop: "1rem" }}>
            <thead>
              <tr>
                <th scope="col">{s.year}</th>
                <th scope="col" style={{ textAlign: "right" }}>
                  {s.principalPaid}
                </th>
                <th scope="col" style={{ textAlign: "right" }}>
                  {s.interestPaid}
                </th>
                <th scope="col" style={{ textAlign: "right" }}>
                  {s.remaining}
                </th>
              </tr>
            </thead>
            <tbody>
              {result.yearly.map((row) => (
                <tr key={row.year}>
                  <th scope="row">{row.year}</th>
                  <td style={{ textAlign: "right" }}>{num.format(row.principal)}</td>
                  <td style={{ textAlign: "right" }}>{num.format(row.interest)}</td>
                  <td style={{ textAlign: "right" }}>{num.format(row.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="yt-row" style={{ marginTop: "1rem" }}>
            <CopyButton
              locale={locale}
              getText={() =>
                [
                  `${s.amount}: ${num.format(amountNum!)}`,
                  `${s.rate}: ${rateNum}%`,
                  `${s.years}: ${yearsNum}`,
                  ...(extraNum !== null && extraNum > 0
                    ? [`${s.extra}: ${num.format(extraNum)}`]
                    : []),
                  `${s.monthlyPayment}: ${num.format(result.schedule.monthlyPayment)}`,
                  `${s.payoff}: ${payoffText}`,
                  `${s.totalPayment}: ${num.format(result.schedule.totalPayment)}`,
                  `${s.totalInterest}: ${num.format(result.schedule.totalInterest)}`,
                  ...(extraNum !== null && extraNum > 0
                    ? [
                        `${s.monthsSaved}: ${num.format(result.monthsSaved)}`,
                        `${s.interestSaved}: ${num.format(result.interestSaved)}`,
                      ]
                    : []),
                ].join("\n")
              }
            />
            <button
              type="button"
              className="yt-btn"
              onClick={() => {
                const header = [s.month, s.payment, s.principalPaid, s.interestPaid, s.remaining].join(",");
                const lines = result.schedule.rows.map((row) =>
                  [row.month, csvNum(row.payment), csvNum(row.principal), csvNum(row.interest), csvNum(row.balance)].join(","),
                );
                downloadText("amortization-schedule.csv", [header, ...lines].join("\n"), "text/csv");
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
