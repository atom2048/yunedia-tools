import { usePersistentState } from "@yunedia/state/react";
import { fireProjection } from "@yunedia/core-math";
import { localeTag, type Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";
import { downloadText } from "../lib/download";

const dict = {
  en: {
    currentAssets: "Current assets",
    monthly: "Monthly contribution",
    returnRate: "Annual return (%)",
    spending: "Annual spending",
    multiplier: "FIRE multiplier",
    fireNumber: "Your FIRE number (spending × multiplier)",
    yearsToFire: "Years to reach it",
    alreadyReached: "Already reached",
    notReached: "Not reached within 60 years",
    yearsSuffix: "years",
    year: "Year",
    assets: "Assets",
    cumContributions: "Contributions so far",
    growth: "Growth so far",
    assetsError: "Enter current assets of 0 or more.",
    monthlyError: "Enter a monthly contribution of 0 or more.",
    returnError: "Enter an annual return between −10% and 30%.",
    spendingError: "Enter annual spending greater than 0.",
    multiplierError: "Enter a multiplier between 10 and 40.",
    note: "This is a plain arithmetic projection, not financial advice. It assumes the same return every year; real returns vary. Inflation, taxes and fees are not modeled, and past performance does not predict future results.",
    downloadCsv: "Download CSV",
  },
  ja: {
    currentAssets: "現在の資産",
    monthly: "毎月の積立額",
    returnRate: "年間リターン（%）",
    spending: "年間支出",
    multiplier: "FIRE倍率",
    fireNumber: "FIREナンバー（年間支出 × 倍率）",
    yearsToFire: "到達までの年数",
    alreadyReached: "すでに到達しています",
    notReached: "60年以内には到達しません",
    yearsSuffix: "年",
    year: "年",
    assets: "資産",
    cumContributions: "積立累計",
    growth: "運用益累計",
    assetsError: "現在の資産は0以上で入力してください。",
    monthlyError: "毎月の積立額は0以上で入力してください。",
    returnError: "年間リターンは−10%から30%の間で入力してください。",
    spendingError: "年間支出は0より大きい金額で入力してください。",
    multiplierError: "倍率は10から40の間で入力してください。",
    note: "これは単純な算術による試算であり、金融アドバイスではありません。毎年同じリターンが続くと仮定していますが、実際のリターンは変動します。インフレ・税金・手数料は考慮しておらず、過去の実績が将来を保証するものでもありません。",
    downloadCsv: "CSVをダウンロード",
  },
  es: {
    currentAssets: "Activos actuales",
    monthly: "Aportación mensual",
    returnRate: "Rentabilidad anual (%)",
    spending: "Gasto anual",
    multiplier: "Multiplicador FIRE",
    fireNumber: "Tu número FIRE (gasto × multiplicador)",
    yearsToFire: "Años para alcanzarlo",
    alreadyReached: "Ya alcanzado",
    notReached: "No alcanzado en 60 años",
    yearsSuffix: "años",
    year: "Año",
    assets: "Activos",
    cumContributions: "Aportaciones acumuladas",
    growth: "Crecimiento acumulado",
    assetsError: "Introduce unos activos actuales de 0 o más.",
    monthlyError: "Introduce una aportación mensual de 0 o más.",
    returnError: "Introduce una rentabilidad anual entre −10% y 30%.",
    spendingError: "Introduce un gasto anual mayor que 0.",
    multiplierError: "Introduce un multiplicador entre 10 y 40.",
    note: "Esto es una simple proyección aritmética, no asesoramiento financiero. Supone la misma rentabilidad cada año; las rentabilidades reales varían. No se modelan la inflación, los impuestos ni las comisiones, y el rendimiento pasado no predice resultados futuros.",
    downloadCsv: "Descargar CSV",
  },
  fr: {
    currentAssets: "Actifs actuels",
    monthly: "Versement mensuel",
    returnRate: "Rendement annuel (%)",
    spending: "Dépenses annuelles",
    multiplier: "Multiplicateur FIRE",
    fireNumber: "Votre nombre FIRE (dépenses × multiplicateur)",
    yearsToFire: "Années pour l'atteindre",
    alreadyReached: "Déjà atteint",
    notReached: "Non atteint en 60 ans",
    yearsSuffix: "ans",
    year: "Année",
    assets: "Actifs",
    cumContributions: "Versements cumulés",
    growth: "Croissance cumulée",
    assetsError: "Saisissez des actifs actuels de 0 ou plus.",
    monthlyError: "Saisissez un versement mensuel de 0 ou plus.",
    returnError: "Saisissez un rendement annuel entre −10 % et 30 %.",
    spendingError: "Saisissez des dépenses annuelles supérieures à 0.",
    multiplierError: "Saisissez un multiplicateur entre 10 et 40.",
    note: "Il s'agit d'une simple projection arithmétique, pas d'un conseil financier. Elle suppose le même rendement chaque année ; les rendements réels varient. L'inflation, les impôts et les frais ne sont pas modélisés, et les performances passées ne prédisent pas les résultats futurs.",
    downloadCsv: "Télécharger le CSV",
  },
  de: {
    currentAssets: "Aktuelles Vermögen",
    monthly: "Monatlicher Beitrag",
    returnRate: "Jährliche Rendite (%)",
    spending: "Jährliche Ausgaben",
    multiplier: "FIRE-Multiplikator",
    fireNumber: "Ihre FIRE-Zahl (Ausgaben × Multiplikator)",
    yearsToFire: "Jahre bis zum Erreichen",
    alreadyReached: "Bereits erreicht",
    notReached: "Nicht innerhalb von 60 Jahren erreicht",
    yearsSuffix: "Jahre",
    year: "Jahr",
    assets: "Vermögen",
    cumContributions: "Beiträge bisher",
    growth: "Wachstum bisher",
    assetsError: "Geben Sie ein aktuelles Vermögen von 0 oder mehr ein.",
    monthlyError: "Geben Sie einen monatlichen Beitrag von 0 oder mehr ein.",
    returnError: "Geben Sie eine jährliche Rendite zwischen −10 % und 30 % ein.",
    spendingError: "Geben Sie jährliche Ausgaben größer als 0 ein.",
    multiplierError: "Geben Sie einen Multiplikator zwischen 10 und 40 ein.",
    note: "Dies ist eine einfache arithmetische Projektion, keine Finanzberatung. Sie geht von derselben Rendite in jedem Jahr aus; tatsächliche Renditen schwanken. Inflation, Steuern und Gebühren sind nicht modelliert, und vergangene Wertentwicklungen sagen nichts über zukünftige Ergebnisse aus.",
    downloadCsv: "CSV herunterladen",
  },
  "pt-BR": {
    currentAssets: "Patrimônio atual",
    monthly: "Aporte mensal",
    returnRate: "Retorno anual (%)",
    spending: "Gastos anuais",
    multiplier: "Multiplicador FIRE",
    fireNumber: "Seu número FIRE (gastos × multiplicador)",
    yearsToFire: "Anos para alcançar",
    alreadyReached: "Já alcançado",
    notReached: "Não alcançado em 60 anos",
    yearsSuffix: "anos",
    year: "Ano",
    assets: "Patrimônio",
    cumContributions: "Aportes acumulados",
    growth: "Crescimento acumulado",
    assetsError: "Insira um patrimônio atual de 0 ou mais.",
    monthlyError: "Insira um aporte mensal de 0 ou mais.",
    returnError: "Insira um retorno anual entre −10% e 30%.",
    spendingError: "Insira gastos anuais maiores que 0.",
    multiplierError: "Insira um multiplicador entre 10 e 40.",
    note: "Esta é uma projeção aritmética simples, não aconselhamento financeiro. Pressupõe o mesmo retorno todos os anos; os retornos reais variam. Inflação, impostos e taxas não são modelados, e desempenho passado não prevê resultados futuros.",
    downloadCsv: "Baixar CSV",
  },
  ko: {
    currentAssets: "현재 자산",
    monthly: "월 적립액",
    returnRate: "연간 수익률 (%)",
    spending: "연간 지출",
    multiplier: "FIRE 배율",
    fireNumber: "FIRE 넘버 (연간 지출 × 배율)",
    yearsToFire: "도달까지 걸리는 기간",
    alreadyReached: "이미 도달했습니다",
    notReached: "60년 이내에는 도달하지 않습니다",
    yearsSuffix: "년",
    year: "연도",
    assets: "자산",
    cumContributions: "적립 누적",
    growth: "운용 수익 누적",
    assetsError: "현재 자산은 0 이상으로 입력하세요.",
    monthlyError: "월 적립액은 0 이상으로 입력하세요.",
    returnError: "연간 수익률은 −10%에서 30% 사이로 입력하세요.",
    spendingError: "연간 지출은 0보다 크게 입력하세요.",
    multiplierError: "배율은 10에서 40 사이로 입력하세요.",
    note: "이것은 단순한 산술 예상이며 금융 조언이 아닙니다. 매년 같은 수익률이 이어진다고 가정하지만 실제 수익률은 변동합니다. 인플레이션·세금·수수료는 반영되지 않았으며, 과거 실적이 미래 결과를 보장하지도 않습니다.",
    downloadCsv: "CSV 다운로드",
  },
  "zh-Hans": {
    currentAssets: "当前资产",
    monthly: "每月投入",
    returnRate: "年收益率 (%)",
    spending: "年支出",
    multiplier: "FIRE 倍数",
    fireNumber: "你的 FIRE 数字 (年支出 × 倍数)",
    yearsToFire: "达到目标所需年数",
    alreadyReached: "已经达到",
    notReached: "60 年内无法达到",
    yearsSuffix: "年",
    year: "年份",
    assets: "资产",
    cumContributions: "累计投入",
    growth: "累计增长",
    assetsError: "请输入 0 或以上的当前资产。",
    monthlyError: "请输入 0 或以上的每月投入。",
    returnError: "请输入 −10% 到 30% 之间的年收益率。",
    spendingError: "请输入大于 0 的年支出。",
    multiplierError: "请输入 10 到 40 之间的倍数。",
    note: "这只是简单的算术预测，不是理财建议。它假设每年的收益率相同；实际收益率会波动。未考虑通货膨胀、税费和手续费，过去的表现也不能预测未来的结果。",
    downloadCsv: "下载 CSV",
  },
  "zh-Hant": {
    currentAssets: "目前資產",
    monthly: "每月投入",
    returnRate: "年收益率 (%)",
    spending: "年支出",
    multiplier: "FIRE 倍數",
    fireNumber: "你的 FIRE 數字 (年支出 × 倍數)",
    yearsToFire: "達到目標所需年數",
    alreadyReached: "已經達到",
    notReached: "60 年內無法達到",
    yearsSuffix: "年",
    year: "年份",
    assets: "資產",
    cumContributions: "累計投入",
    growth: "累計增長",
    assetsError: "請輸入 0 或以上的目前資產。",
    monthlyError: "請輸入 0 或以上的每月投入。",
    returnError: "請輸入 −10% 到 30% 之間的年收益率。",
    spendingError: "請輸入大於 0 的年支出。",
    multiplierError: "請輸入 10 到 40 之間的倍數。",
    note: "這只是簡單的算術預測，不是理財建議。它假設每年的收益率相同；實際收益率會波動。未考慮通貨膨脹、稅費和手續費，過去的表現也不能預測未來的結果。",
    downloadCsv: "下載 CSV",
  },
  hi: {
    currentAssets: "वर्तमान संपत्ति",
    monthly: "मासिक योगदान",
    returnRate: "वार्षिक रिटर्न (%)",
    spending: "वार्षिक खर्च",
    multiplier: "FIRE गुणक",
    fireNumber: "आपका FIRE नंबर (खर्च × गुणक)",
    yearsToFire: "पहुंचने में लगने वाले वर्ष",
    alreadyReached: "पहले ही पहुंच चुके हैं",
    notReached: "60 वर्षों के भीतर नहीं पहुंचा",
    yearsSuffix: "वर्ष",
    year: "वर्ष",
    assets: "संपत्ति",
    cumContributions: "अब तक का योगदान",
    growth: "अब तक की वृद्धि",
    assetsError: "वर्तमान संपत्ति 0 या अधिक दर्ज करें।",
    monthlyError: "मासिक योगदान 0 या अधिक दर्ज करें।",
    returnError: "वार्षिक रिटर्न −10% से 30% के बीच दर्ज करें।",
    spendingError: "वार्षिक खर्च 0 से अधिक दर्ज करें।",
    multiplierError: "गुणक 10 से 40 के बीच दर्ज करें।",
    note: "यह एक साधारण अंकगणितीय अनुमान है, वित्तीय सलाह नहीं। यह मानता है कि हर साल रिटर्न एक जैसा रहेगा; वास्तविक रिटर्न बदलते रहते हैं। मुद्रास्फीति, कर और शुल्क शामिल नहीं हैं, और पिछला प्रदर्शन भविष्य के परिणामों की भविष्यवाणी नहीं करता।",
    downloadCsv: "CSV डाउनलोड करें",
  },
  ar: {
    currentAssets: "الأصول الحالية",
    monthly: "المساهمة الشهرية",
    returnRate: "العائد السنوي (%)",
    spending: "الإنفاق السنوي",
    multiplier: "مضاعف FIRE",
    fireNumber: "رقم FIRE الخاص بك (الإنفاق × المضاعف)",
    yearsToFire: "السنوات اللازمة للوصول إليه",
    alreadyReached: "تم الوصول إليه بالفعل",
    notReached: "لن يتم الوصول إليه خلال 60 عامًا",
    yearsSuffix: "سنوات",
    year: "السنة",
    assets: "الأصول",
    cumContributions: "المساهمات حتى الآن",
    growth: "النمو حتى الآن",
    assetsError: "أدخل أصولًا حالية بقيمة 0 أو أكثر.",
    monthlyError: "أدخل مساهمة شهرية بقيمة 0 أو أكثر.",
    returnError: "أدخل عائدًا سنويًا بين −10% و30%.",
    spendingError: "أدخل إنفاقًا سنويًا أكبر من 0.",
    multiplierError: "أدخل مضاعفًا بين 10 و40.",
    note: "هذا مجرد توقع حسابي بسيط، وليس نصيحة مالية. يفترض نفس العائد كل عام؛ أما العوائد الحقيقية فتتغير. لا يشمل التضخم والضرائب والرسوم، والأداء السابق لا يتنبأ بالنتائج المستقبلية.",
    downloadCsv: "تنزيل CSV",
  },
  id: {
    currentAssets: "Aset saat ini",
    monthly: "Setoran bulanan",
    returnRate: "Imbal hasil tahunan (%)",
    spending: "Pengeluaran tahunan",
    multiplier: "Pengali FIRE",
    fireNumber: "Angka FIRE Anda (pengeluaran × pengali)",
    yearsToFire: "Tahun untuk mencapainya",
    alreadyReached: "Sudah tercapai",
    notReached: "Tidak tercapai dalam 60 tahun",
    yearsSuffix: "tahun",
    year: "Tahun",
    assets: "Aset",
    cumContributions: "Setoran hingga kini",
    growth: "Pertumbuhan hingga kini",
    assetsError: "Masukkan aset saat ini 0 atau lebih.",
    monthlyError: "Masukkan setoran bulanan 0 atau lebih.",
    returnError: "Masukkan imbal hasil tahunan antara −10% dan 30%.",
    spendingError: "Masukkan pengeluaran tahunan lebih dari 0.",
    multiplierError: "Masukkan pengali antara 10 dan 40.",
    note: "Ini adalah proyeksi aritmetika sederhana, bukan nasihat keuangan. Proyeksi ini mengasumsikan imbal hasil yang sama setiap tahun; imbal hasil sebenarnya bervariasi. Inflasi, pajak, dan biaya tidak dimodelkan, dan kinerja masa lalu tidak memprediksi hasil di masa depan.",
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

export default function FireSimulator({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const num = new Intl.NumberFormat(localeTag(locale), {
    maximumFractionDigits: 0,
  });

  const [assets, setAssets] = usePersistentState("fire-simulator", "assets", "10000", { backend: "session" });
  const [monthly, setMonthly] = usePersistentState("fire-simulator", "monthly", "500", { backend: "session" });
  const [returnRate, setReturnRate] = usePersistentState("fire-simulator", "returnRate", "5", { backend: "session" });
  const [spending, setSpending] = usePersistentState("fire-simulator", "spending", "40000", { backend: "session" });
  const [multiplier, setMultiplier] = usePersistentState("fire-simulator", "multiplier", "25", { backend: "session" });

  const assetsNum = parseField(assets);
  const monthlyNum = parseField(monthly);
  const returnNum = parseField(returnRate);
  const spendingNum = parseField(spending);
  const multiplierNum = parseField(multiplier);

  const assetsValid = assetsNum !== null && assetsNum >= 0;
  const monthlyValid = monthlyNum !== null && monthlyNum >= 0;
  const returnValid = returnNum !== null && returnNum >= -10 && returnNum <= 30;
  const spendingValid = spendingNum !== null && spendingNum > 0;
  const multiplierValid = multiplierNum !== null && multiplierNum >= 10 && multiplierNum <= 40;

  const allValid =
    assetsValid &&
    monthlyValid &&
    returnValid &&
    spendingValid &&
    multiplierValid &&
    assetsNum !== null &&
    monthlyNum !== null &&
    returnNum !== null &&
    spendingNum !== null &&
    multiplierNum !== null;

  const result = allValid
    ? fireProjection({
        currentAssets: assetsNum,
        monthlyContribution: monthlyNum,
        annualReturnPct: returnNum,
        annualSpending: spendingNum,
        multiplier: multiplierNum,
        maxYears: 60,
      })
    : null;

  const yearsText =
    result === null
      ? ""
      : result.yearsToFire === null
        ? s.notReached
        : result.yearsToFire === 0
          ? s.alreadyReached
          : `${result.yearsToFire} ${s.yearsSuffix}`;

  return (
    <div>
      <div className="yt-row" style={{ flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 10rem", maxWidth: "14rem" }}>
          <label className="yt-label" htmlFor="fire-assets">
            {s.currentAssets}
          </label>
          <input
            id="fire-assets"
            className="yt-input"
            type="number"
            inputMode="decimal"
            min="0"
            value={assets}
            onChange={(e) => setAssets(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>
        <div style={{ flex: "1 1 10rem", maxWidth: "14rem" }}>
          <label className="yt-label" htmlFor="fire-monthly">
            {s.monthly}
          </label>
          <input
            id="fire-monthly"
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
          <label className="yt-label" htmlFor="fire-return">
            {s.returnRate}
          </label>
          <input
            id="fire-return"
            className="yt-input"
            type="number"
            inputMode="decimal"
            min="-10"
            max="30"
            value={returnRate}
            onChange={(e) => setReturnRate(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>
        <div style={{ flex: "1 1 10rem", maxWidth: "14rem" }}>
          <label className="yt-label" htmlFor="fire-spending">
            {s.spending}
          </label>
          <input
            id="fire-spending"
            className="yt-input"
            type="number"
            inputMode="decimal"
            min="0"
            value={spending}
            onChange={(e) => setSpending(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>
        <div style={{ flex: "1 1 8rem", maxWidth: "12rem" }}>
          <label className="yt-label" htmlFor="fire-multiplier">
            {s.multiplier}
          </label>
          <input
            id="fire-multiplier"
            className="yt-input"
            type="number"
            inputMode="decimal"
            min="10"
            max="40"
            value={multiplier}
            onChange={(e) => setMultiplier(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>
      </div>

      {!assetsValid && assets.trim() !== "" && (
        <p className="yt-error" role="alert">
          {s.assetsError}
        </p>
      )}
      {!monthlyValid && monthly.trim() !== "" && (
        <p className="yt-error" role="alert">
          {s.monthlyError}
        </p>
      )}
      {!returnValid && returnRate.trim() !== "" && (
        <p className="yt-error" role="alert">
          {s.returnError}
        </p>
      )}
      {!spendingValid && spending.trim() !== "" && (
        <p className="yt-error" role="alert">
          {s.spendingError}
        </p>
      )}
      {!multiplierValid && multiplier.trim() !== "" && (
        <p className="yt-error" role="alert">
          {s.multiplierError}
        </p>
      )}

      {result && assetsNum !== null && (
        <div aria-live="polite" style={{ marginTop: "1.25rem" }}>
          <table className="yt-table">
            <tbody>
              <tr>
                <th scope="row">{s.fireNumber}</th>
                <td style={{ textAlign: "right" }}>
                  <strong>{num.format(result.fireNumber)}</strong>
                </td>
              </tr>
              <tr>
                <th scope="row">{s.yearsToFire}</th>
                <td style={{ textAlign: "right" }}>{yearsText}</td>
              </tr>
            </tbody>
          </table>

          <table className="yt-table" style={{ marginTop: "1rem" }}>
            <thead>
              <tr>
                <th scope="col">{s.year}</th>
                <th scope="col" style={{ textAlign: "right" }}>
                  {s.assets}
                </th>
                <th scope="col" style={{ textAlign: "right" }}>
                  {s.cumContributions}
                </th>
                <th scope="col" style={{ textAlign: "right" }}>
                  {s.growth}
                </th>
              </tr>
            </thead>
            <tbody>
              {result.rows.slice(0, 61).map((row) => (
                <tr key={row.year}>
                  <th scope="row">{row.year}</th>
                  <td style={{ textAlign: "right" }}>{num.format(row.assets)}</td>
                  <td style={{ textAlign: "right" }}>{num.format(row.contributed)}</td>
                  <td style={{ textAlign: "right" }}>
                    {num.format(row.assets - assetsNum - row.contributed)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="yt-row" style={{ marginTop: "1rem" }}>
            <CopyButton
              locale={locale}
              getText={() =>
                [
                  `${s.currentAssets}: ${num.format(assetsNum)}`,
                  `${s.monthly}: ${num.format(monthlyNum!)}`,
                  `${s.returnRate}: ${returnNum}%`,
                  `${s.spending}: ${num.format(spendingNum!)}`,
                  `${s.multiplier}: ${multiplierNum}`,
                  `${s.fireNumber}: ${num.format(result.fireNumber)}`,
                  `${s.yearsToFire}: ${yearsText}`,
                ].join("\n")
              }
            />
            <button
              type="button"
              className="yt-btn"
              onClick={() => {
                const header = [s.year, s.assets, s.cumContributions, s.growth].join(",");
                const lines = result.rows.map((row) =>
                  [
                    row.year,
                    csvNum(row.assets),
                    csvNum(row.contributed),
                    csvNum(row.assets - assetsNum - row.contributed),
                  ].join(","),
                );
                downloadText("fire-projection.csv", [header, ...lines].join("\n"), "text/csv");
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
