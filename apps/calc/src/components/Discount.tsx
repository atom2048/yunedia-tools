import { usePersistentState } from "@yunedia/state/react";
import { addTax, applyDiscounts, Decimal } from "@yunedia/core-math";
import { localeTag, type Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";

const dict = {
  en: {
    price: "Original price",
    discount: "Discount",
    taxToggle: "Add tax after discounts",
    taxRate: "Tax rate (%)",
    breakdown: "Breakdown",
    startPrice: "Starting price",
    afterDiscount: "After discount",
    results: "Results",
    finalPrice: "Final price (after discounts)",
    totalSaved: "You save",
    effectiveOff: "Effective discount",
    taxAmount: "Tax",
    totalWithTax: "Total to pay (with tax)",
    percentRangeError: "Each discount must be between 0 and 100.",
    priceError: "Enter a price of 0 or more.",
  },
  ja: {
    price: "元の価格",
    discount: "割引",
    taxToggle: "割引後に税金を加える",
    taxRate: "税率（%）",
    breakdown: "計算の内訳",
    startPrice: "開始価格",
    afterDiscount: "割引後",
    results: "結果",
    finalPrice: "割引後の価格",
    totalSaved: "割引額（合計）",
    effectiveOff: "実質割引率",
    taxAmount: "税額",
    totalWithTax: "支払合計（税込）",
    percentRangeError: "各割引は0〜100の範囲で入力してください。",
    priceError: "価格は0以上で入力してください。",
  },
  es: {
    price: "Precio original",
    discount: "Descuento",
    taxToggle: "Añadir impuesto tras los descuentos",
    taxRate: "Tasa de impuesto (%)",
    breakdown: "Desglose",
    startPrice: "Precio inicial",
    afterDiscount: "Tras el descuento",
    results: "Resultados",
    finalPrice: "Precio final (tras los descuentos)",
    totalSaved: "Ahorras",
    effectiveOff: "Descuento efectivo",
    taxAmount: "Impuesto",
    totalWithTax: "Total a pagar (con impuesto)",
    percentRangeError: "Cada descuento debe estar entre 0 y 100.",
    priceError: "Introduce un precio de 0 o más.",
  },
  fr: {
    price: "Prix d'origine",
    discount: "Remise",
    taxToggle: "Ajouter la taxe après les remises",
    taxRate: "Taux de taxe (%)",
    breakdown: "Détail",
    startPrice: "Prix de départ",
    afterDiscount: "Après remise",
    results: "Résultats",
    finalPrice: "Prix final (après remises)",
    totalSaved: "Vous économisez",
    effectiveOff: "Remise effective",
    taxAmount: "Taxe",
    totalWithTax: "Total à payer (taxe incluse)",
    percentRangeError: "Chaque remise doit être entre 0 et 100.",
    priceError: "Saisissez un prix de 0 ou plus.",
  },
  de: {
    price: "Originalpreis",
    discount: "Rabatt",
    taxToggle: "Steuer nach Rabatten hinzufügen",
    taxRate: "Steuersatz (%)",
    breakdown: "Aufschlüsselung",
    startPrice: "Startpreis",
    afterDiscount: "Nach Rabatt",
    results: "Ergebnisse",
    finalPrice: "Endpreis (nach Rabatten)",
    totalSaved: "Sie sparen",
    effectiveOff: "Effektiver Rabatt",
    taxAmount: "Steuer",
    totalWithTax: "Gesamtbetrag (mit Steuer)",
    percentRangeError: "Jeder Rabatt muss zwischen 0 und 100 liegen.",
    priceError: "Geben Sie einen Preis von 0 oder mehr ein.",
  },
  "pt-BR": {
    price: "Preço original",
    discount: "Desconto",
    taxToggle: "Adicionar imposto após os descontos",
    taxRate: "Taxa de imposto (%)",
    breakdown: "Detalhamento",
    startPrice: "Preço inicial",
    afterDiscount: "Após o desconto",
    results: "Resultados",
    finalPrice: "Preço final (após os descontos)",
    totalSaved: "Você economiza",
    effectiveOff: "Desconto efetivo",
    taxAmount: "Imposto",
    totalWithTax: "Total a pagar (com imposto)",
    percentRangeError: "Cada desconto deve estar entre 0 e 100.",
    priceError: "Insira um preço de 0 ou mais.",
  },
  ko: {
    price: "원래 가격",
    discount: "할인",
    taxToggle: "할인 후 세금 추가",
    taxRate: "세율 (%)",
    breakdown: "계산 내역",
    startPrice: "시작 가격",
    afterDiscount: "할인 후",
    results: "결과",
    finalPrice: "최종 가격 (할인 후)",
    totalSaved: "절약 금액",
    effectiveOff: "실질 할인율",
    taxAmount: "세금",
    totalWithTax: "지불 총액 (세금 포함)",
    percentRangeError: "각 할인은 0에서 100 사이여야 합니다.",
    priceError: "가격은 0 이상으로 입력하세요.",
  },
  "zh-Hans": {
    price: "原价",
    discount: "折扣",
    taxToggle: "折扣后加税",
    taxRate: "税率 (%)",
    breakdown: "计算明细",
    startPrice: "起始价格",
    afterDiscount: "折扣后",
    results: "结果",
    finalPrice: "最终价格 (折扣后)",
    totalSaved: "节省金额",
    effectiveOff: "实际折扣率",
    taxAmount: "税额",
    totalWithTax: "应付总额 (含税)",
    percentRangeError: "每个折扣必须在 0 到 100 之间。",
    priceError: "请输入 0 或以上的价格。",
  },
  "zh-Hant": {
    price: "原價",
    discount: "折扣",
    taxToggle: "折扣後加稅",
    taxRate: "稅率 (%)",
    breakdown: "計算明細",
    startPrice: "起始價格",
    afterDiscount: "折扣後",
    results: "結果",
    finalPrice: "最終價格 (折扣後)",
    totalSaved: "節省金額",
    effectiveOff: "實際折扣率",
    taxAmount: "稅額",
    totalWithTax: "應付總額 (含稅)",
    percentRangeError: "每個折扣必須在 0 到 100 之間。",
    priceError: "請輸入 0 或以上的價格。",
  },
  hi: {
    price: "मूल कीमत",
    discount: "छूट",
    taxToggle: "छूट के बाद कर जोड़ें",
    taxRate: "कर दर (%)",
    breakdown: "विवरण",
    startPrice: "प्रारंभिक कीमत",
    afterDiscount: "छूट के बाद",
    results: "परिणाम",
    finalPrice: "अंतिम कीमत (छूट के बाद)",
    totalSaved: "आपकी बचत",
    effectiveOff: "प्रभावी छूट",
    taxAmount: "कर",
    totalWithTax: "कुल देय (कर सहित)",
    percentRangeError: "प्रत्येक छूट 0 से 100 के बीच होनी चाहिए।",
    priceError: "कीमत 0 या अधिक दर्ज करें।",
  },
  ar: {
    price: "السعر الأصلي",
    discount: "الخصم",
    taxToggle: "إضافة الضريبة بعد الخصومات",
    taxRate: "معدل الضريبة (%)",
    breakdown: "التفصيل",
    startPrice: "سعر البداية",
    afterDiscount: "بعد الخصم",
    results: "النتائج",
    finalPrice: "السعر النهائي (بعد الخصومات)",
    totalSaved: "توفّر",
    effectiveOff: "الخصم الفعلي",
    taxAmount: "الضريبة",
    totalWithTax: "الإجمالي المستحق (شامل الضريبة)",
    percentRangeError: "يجب أن يكون كل خصم بين 0 و100.",
    priceError: "أدخل سعرًا بقيمة 0 أو أكثر.",
  },
  id: {
    price: "Harga asli",
    discount: "Diskon",
    taxToggle: "Tambahkan pajak setelah diskon",
    taxRate: "Tarif pajak (%)",
    breakdown: "Rincian",
    startPrice: "Harga awal",
    afterDiscount: "Setelah diskon",
    results: "Hasil",
    finalPrice: "Harga akhir (setelah diskon)",
    totalSaved: "Anda hemat",
    effectiveOff: "Diskon efektif",
    taxAmount: "Pajak",
    totalWithTax: "Total yang harus dibayar (termasuk pajak)",
    percentRangeError: "Setiap diskon harus antara 0 dan 100.",
    priceError: "Masukkan harga 0 atau lebih.",
  },
} as const;

function parse(value: string): number | null {
  if (value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export default function Discount({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const money = new Intl.NumberFormat(localeTag(locale), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const pct = new Intl.NumberFormat(localeTag(locale), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const [price, setPrice] = usePersistentState("discount", "price", "10000", { backend: "session" });
  const [discounts, setDiscounts] = usePersistentState<string[]>("discount", "discounts", ["20", "10", ""], { backend: "session" });
  const [taxOn, setTaxOn] = usePersistentState("discount", "taxOn", false, { backend: "session" });
  const [taxRate, setTaxRate] = usePersistentState("discount", "taxRate", "10", { backend: "session" });

  const priceNum = parse(price);
  const percents = discounts
    .map(parse)
    .filter((n): n is number => n !== null);
  const rangeError =
    percents.some((p) => p < 0 || p > 100) ||
    discounts.some((d) => {
      const n = parse(d);
      return n !== null && (n < 0 || n > 100);
    });
  const priceError = priceNum === null || priceNum < 0;

  let steps: { label: string; value: string }[] = [];
  let finalPrice: string | null = null;
  let saved: string | null = null;
  let effective: string | null = null;
  let taxAmount: string | null = null;
  let totalWithTax: string | null = null;

  if (!priceError && !rangeError && priceNum !== null) {
    const result = applyDiscounts(priceNum, percents);
    let current = new Decimal(priceNum);
    steps = [{ label: s.startPrice, value: money.format(current.toNumber()) }];
    percents.forEach((p, i) => {
      current = current.mul(new Decimal(100).minus(p).div(100));
      steps.push({
        label: `${s.afterDiscount} ${i + 1} (−${p}%)`,
        value: money.format(current.toNumber()),
      });
    });
    finalPrice = money.format(result.finalPrice.toNumber());
    saved = money.format(result.saved.toNumber());
    effective = `${pct.format(result.effectivePercentOff.toNumber())}%`;
    const rateNum = parse(taxRate);
    if (taxOn && rateNum !== null && rateNum >= 0) {
      const taxed = addTax(result.finalPrice.toNumber(), rateNum);
      taxAmount = money.format(taxed.tax.toNumber());
      totalWithTax = money.format(taxed.gross.toNumber());
    }
  }

  return (
    <div>
      <div style={{ maxWidth: "16rem" }}>
        <label className="yt-label" htmlFor="disc-price">
          {s.price}
        </label>
        <input
          id="disc-price"
          className="yt-input"
          type="number"
          inputMode="decimal"
          min="0"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          style={{ width: "100%" }}
        />
      </div>

      <div className="yt-row" style={{ flexWrap: "wrap", marginTop: "1rem" }}>
        {discounts.map((d, i) => (
          <div key={i} style={{ flex: "1 1 8rem", maxWidth: "12rem" }}>
            <label className="yt-label" htmlFor={`disc-${i}`}>
              {s.discount} {i + 1} (%)
            </label>
            <input
              id={`disc-${i}`}
              className="yt-input"
              type="number"
              inputMode="decimal"
              min="0"
              max="100"
              value={d}
              onChange={(e) => {
                const next = [...discounts];
                next[i] = e.target.value;
                setDiscounts(next);
              }}
              style={{ width: "100%" }}
            />
          </div>
        ))}
      </div>

      <div className="yt-row" style={{ marginTop: "1rem", alignItems: "center" }}>
        <label>
          <input
            type="checkbox"
            checked={taxOn}
            onChange={(e) => setTaxOn(e.target.checked)}
          />{" "}
          {s.taxToggle}
        </label>
        {taxOn && (
          <div style={{ maxWidth: "10rem" }}>
            <label className="yt-label" htmlFor="disc-tax-rate">
              {s.taxRate}
            </label>
            <input
              id="disc-tax-rate"
              className="yt-input"
              type="number"
              inputMode="decimal"
              min="0"
              value={taxRate}
              onChange={(e) => setTaxRate(e.target.value)}
              style={{ width: "100%" }}
            />
          </div>
        )}
      </div>

      {priceError && (
        <p className="yt-error" role="alert">
          {s.priceError}
        </p>
      )}
      {rangeError && (
        <p className="yt-error" role="alert">
          {s.percentRangeError}
        </p>
      )}

      {!priceError && !rangeError && finalPrice !== null && (
        <div aria-live="polite" style={{ marginTop: "1.25rem" }}>
          <h3>{s.breakdown}</h3>
          <table className="yt-table">
            <tbody>
              {steps.map((step) => (
                <tr key={step.label}>
                  <th scope="row">{step.label}</th>
                  <td style={{ textAlign: "right" }}>{step.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h3>{s.results}</h3>
          <table className="yt-table">
            <tbody>
              <tr>
                <th scope="row">{s.finalPrice}</th>
                <td style={{ textAlign: "right" }}>
                  <strong>{finalPrice}</strong>
                </td>
              </tr>
              <tr>
                <th scope="row">{s.totalSaved}</th>
                <td style={{ textAlign: "right" }}>{saved}</td>
              </tr>
              <tr>
                <th scope="row">{s.effectiveOff}</th>
                <td style={{ textAlign: "right" }}>{effective}</td>
              </tr>
              {totalWithTax !== null && (
                <>
                  <tr>
                    <th scope="row">{s.taxAmount}</th>
                    <td style={{ textAlign: "right" }}>{taxAmount}</td>
                  </tr>
                  <tr>
                    <th scope="row">{s.totalWithTax}</th>
                    <td style={{ textAlign: "right" }}>
                      <strong>{totalWithTax}</strong>
                    </td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
          <div style={{ marginTop: "0.75rem" }}>
            <CopyButton
              locale={locale}
              getText={() =>
                [
                  `${s.price}: ${money.format(priceNum!)}`,
                  `${s.discount}: ${percents.map((p) => `${p}%`).join(", ")}`,
                  `${s.finalPrice}: ${finalPrice}`,
                  `${s.totalSaved}: ${saved}`,
                  `${s.effectiveOff}: ${effective}`,
                  ...(totalWithTax !== null
                    ? [`${s.taxAmount}: ${taxAmount}`, `${s.totalWithTax}: ${totalWithTax}`]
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
