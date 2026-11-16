import { usePersistentState } from "@yunedia/state/react";
import { addTax, removeTax } from "@yunedia/core-math";
import { localeTag, type Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";

const dict = {
  en: {
    amount: "Amount",
    rate: "Tax rate",
    customRate: "Custom rate (%)",
    mode: "Mode",
    addMode: "Add tax (net → gross)",
    removeMode: "Remove tax (gross → net)",
    net: "Net (before tax)",
    tax: "Tax amount",
    gross: "Gross (with tax)",
    roundingNote:
      "Amounts are calculated with exact decimal arithmetic and rounded half-up to 2 decimal places for display.",
    amountError: "Enter an amount of 0 or more.",
  },
  ja: {
    amount: "金額",
    rate: "税率",
    customRate: "カスタム税率（%）",
    mode: "計算モード",
    addMode: "税込を計算（税抜 → 税込）",
    removeMode: "税抜を計算（税込 → 税抜）",
    net: "本体価格（税抜）",
    tax: "税額",
    gross: "合計（税込）",
    roundingNote:
      "金額は10進数の正確な計算を行い、表示時に小数第2位へ四捨五入（半上げ）しています。",
    amountError: "金額は0以上で入力してください。",
  },
  es: {
    amount: "Importe",
    rate: "Tasa de impuesto",
    customRate: "Tasa personalizada (%)",
    mode: "Modo",
    addMode: "Añadir impuesto (neto → bruto)",
    removeMode: "Quitar impuesto (bruto → neto)",
    net: "Neto (antes de impuestos)",
    tax: "Importe del impuesto",
    gross: "Bruto (con impuesto)",
    roundingNote:
      "Los importes se calculan con aritmética decimal exacta y se redondean al alza por mitades a 2 decimales para su visualización.",
    amountError: "Introduce un importe de 0 o más.",
  },
  fr: {
    amount: "Montant",
    rate: "Taux de taxe",
    customRate: "Taux personnalisé (%)",
    mode: "Mode",
    addMode: "Ajouter la taxe (net → brut)",
    removeMode: "Retirer la taxe (brut → net)",
    net: "Net (avant taxe)",
    tax: "Montant de la taxe",
    gross: "Brut (taxe incluse)",
    roundingNote:
      "Les montants sont calculés en arithmétique décimale exacte et arrondis au demi supérieur à 2 décimales pour l'affichage.",
    amountError: "Saisissez un montant de 0 ou plus.",
  },
  de: {
    amount: "Betrag",
    rate: "Steuersatz",
    customRate: "Benutzerdefinierter Satz (%)",
    mode: "Modus",
    addMode: "Steuer hinzufügen (netto → brutto)",
    removeMode: "Steuer entfernen (brutto → netto)",
    net: "Netto (vor Steuern)",
    tax: "Steuerbetrag",
    gross: "Brutto (mit Steuer)",
    roundingNote:
      "Beträge werden mit exakter Dezimalarithmetik berechnet und zur Anzeige auf 2 Dezimalstellen (halbes Aufrunden) gerundet.",
    amountError: "Geben Sie einen Betrag von 0 oder mehr ein.",
  },
  "pt-BR": {
    amount: "Valor",
    rate: "Taxa de imposto",
    customRate: "Taxa personalizada (%)",
    mode: "Modo",
    addMode: "Adicionar imposto (líquido → bruto)",
    removeMode: "Remover imposto (bruto → líquido)",
    net: "Líquido (antes do imposto)",
    tax: "Valor do imposto",
    gross: "Bruto (com imposto)",
    roundingNote:
      "Os valores são calculados com aritmética decimal exata e arredondados para cima na metade para 2 casas decimais na exibição.",
    amountError: "Insira um valor de 0 ou mais.",
  },
  ko: {
    amount: "금액",
    rate: "세율",
    customRate: "사용자 지정 세율 (%)",
    mode: "계산 모드",
    addMode: "세금 더하기 (세전 → 세후)",
    removeMode: "세금 빼기 (세후 → 세전)",
    net: "본체 가격 (세전)",
    tax: "세액",
    gross: "합계 (세후)",
    roundingNote:
      "금액은 10진수 정밀 계산으로 구하고, 표시할 때 소수 둘째 자리에서 반올림(반올림)합니다.",
    amountError: "금액은 0 이상으로 입력하세요.",
  },
  "zh-Hans": {
    amount: "金额",
    rate: "税率",
    customRate: "自定义税率 (%)",
    mode: "模式",
    addMode: "加税 (不含税 → 含税)",
    removeMode: "去税 (含税 → 不含税)",
    net: "不含税价",
    tax: "税额",
    gross: "含税价",
    roundingNote: "金额使用精确的十进制运算计算，显示时四舍五入 (半上) 到小数点后 2 位。",
    amountError: "请输入 0 或以上的金额。",
  },
  "zh-Hant": {
    amount: "金額",
    rate: "稅率",
    customRate: "自訂稅率 (%)",
    mode: "模式",
    addMode: "加稅 (未稅 → 含稅)",
    removeMode: "去稅 (含稅 → 未稅)",
    net: "未稅價",
    tax: "稅額",
    gross: "含稅價",
    roundingNote: "金額使用精確的十進位運算計算，顯示時四捨五入 (半上) 到小數點後 2 位。",
    amountError: "請輸入 0 或以上的金額。",
  },
  hi: {
    amount: "राशि",
    rate: "कर दर",
    customRate: "कस्टम दर (%)",
    mode: "मोड",
    addMode: "कर जोड़ें (शुद्ध → सकल)",
    removeMode: "कर हटाएँ (सकल → शुद्ध)",
    net: "शुद्ध (कर से पहले)",
    tax: "कर राशि",
    gross: "सकल (कर सहित)",
    roundingNote:
      "राशियाँ सटीक दशमलव गणना से निकाली जाती हैं और प्रदर्शन के लिए 2 दशमलव स्थानों तक अर्ध-ऊपर राउंड की जाती हैं।",
    amountError: "राशि 0 या अधिक दर्ज करें।",
  },
  ar: {
    amount: "المبلغ",
    rate: "معدل الضريبة",
    customRate: "معدل مخصص (%)",
    mode: "الوضع",
    addMode: "إضافة الضريبة (الصافي → الإجمالي)",
    removeMode: "إزالة الضريبة (الإجمالي → الصافي)",
    net: "الصافي (قبل الضريبة)",
    tax: "مبلغ الضريبة",
    gross: "الإجمالي (شامل الضريبة)",
    roundingNote:
      "تُحسب المبالغ بحساب عشري دقيق وتُقرّب تصاعديًا عند النصف إلى منزلتين عشريتين للعرض.",
    amountError: "أدخل مبلغًا بقيمة 0 أو أكثر.",
  },
  id: {
    amount: "Jumlah",
    rate: "Tarif pajak",
    customRate: "Tarif khusus (%)",
    mode: "Mode",
    addMode: "Tambah pajak (neto → bruto)",
    removeMode: "Hapus pajak (bruto → neto)",
    net: "Neto (sebelum pajak)",
    tax: "Jumlah pajak",
    gross: "Bruto (termasuk pajak)",
    roundingNote:
      "Jumlah dihitung dengan aritmetika desimal yang tepat dan dibulatkan setengah ke atas ke 2 tempat desimal untuk tampilan.",
    amountError: "Masukkan jumlah 0 atau lebih.",
  },
} as const;

type Mode = "add" | "remove";
type Preset = "10" | "8" | "custom";

export default function TaxCalculator({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const money = new Intl.NumberFormat(localeTag(locale), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const [amount, setAmount] = usePersistentState("tax-calculator", "amount", "1000", { backend: "session" });
  const [preset, setPreset] = usePersistentState<Preset>("tax-calculator", "preset", "10", { backend: "session" });
  const [customRate, setCustomRate] = usePersistentState("tax-calculator", "customRate", "20", { backend: "session" });
  const [mode, setMode] = usePersistentState<Mode>("tax-calculator", "mode", "add", { backend: "session" });

  const amountNum = amount.trim() === "" ? null : Number(amount);
  const amountValid = amountNum !== null && Number.isFinite(amountNum) && amountNum >= 0;
  const rate =
    preset === "custom"
      ? customRate.trim() === ""
        ? null
        : Number(customRate)
      : Number(preset);
  const rateValid = rate !== null && Number.isFinite(rate) && rate >= 0;

  const result =
    amountValid && rateValid && amountNum !== null && rate !== null
      ? mode === "add"
        ? addTax(amountNum, rate)
        : removeTax(amountNum, rate)
      : null;

  return (
    <div>
      <div className="yt-row" style={{ flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 12rem", maxWidth: "16rem" }}>
          <label className="yt-label" htmlFor="tax-amount">
            {s.amount}
          </label>
          <input
            id="tax-amount"
            className="yt-input"
            type="number"
            inputMode="decimal"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>
        <div style={{ flex: "1 1 12rem", maxWidth: "16rem" }}>
          <label className="yt-label" htmlFor="tax-rate">
            {s.rate}
          </label>
          <select
            id="tax-rate"
            className="yt-select"
            value={preset}
            onChange={(e) => setPreset(e.target.value as Preset)}
            style={{ width: "100%" }}
          >
            <option value="10">10%</option>
            <option value="8">8%</option>
            <option value="custom">{s.customRate}</option>
          </select>
        </div>
        {preset === "custom" && (
          <div style={{ flex: "1 1 8rem", maxWidth: "12rem" }}>
            <label className="yt-label" htmlFor="tax-custom-rate">
              {s.customRate}
            </label>
            <input
              id="tax-custom-rate"
              className="yt-input"
              type="number"
              inputMode="decimal"
              min="0"
              value={customRate}
              onChange={(e) => setCustomRate(e.target.value)}
              style={{ width: "100%" }}
            />
          </div>
        )}
      </div>

      <fieldset style={{ marginTop: "1rem", border: "none", padding: 0 }}>
        <legend className="yt-label">{s.mode}</legend>
        <div className="yt-row" role="group" aria-label={s.mode}>
          <button
            type="button"
            className={mode === "add" ? "yt-btn yt-btn-primary" : "yt-btn"}
            aria-pressed={mode === "add"}
            onClick={() => setMode("add")}
          >
            {s.addMode}
          </button>
          <button
            type="button"
            className={mode === "remove" ? "yt-btn yt-btn-primary" : "yt-btn"}
            aria-pressed={mode === "remove"}
            onClick={() => setMode("remove")}
          >
            {s.removeMode}
          </button>
        </div>
      </fieldset>

      {!amountValid && amount.trim() !== "" && (
        <p className="yt-error" role="alert">
          {s.amountError}
        </p>
      )}

      {result && (
        <div aria-live="polite" style={{ marginTop: "1.25rem" }}>
          <table className="yt-table">
            <tbody>
              <tr>
                <th scope="row">{s.net}</th>
                <td style={{ textAlign: "right" }}>{money.format(result.net.toNumber())}</td>
              </tr>
              <tr>
                <th scope="row">{s.tax}</th>
                <td style={{ textAlign: "right" }}>{money.format(result.tax.toNumber())}</td>
              </tr>
              <tr>
                <th scope="row">{s.gross}</th>
                <td style={{ textAlign: "right" }}>
                  <strong>{money.format(result.gross.toNumber())}</strong>
                </td>
              </tr>
            </tbody>
          </table>
          <div style={{ marginTop: "0.75rem" }}>
            <CopyButton
              locale={locale}
              getText={() =>
                [
                  `${s.amount}: ${money.format(amountNum!)}`,
                  `${s.rate}: ${rate}%`,
                  `${s.net}: ${money.format(result.net.toNumber())}`,
                  `${s.tax}: ${money.format(result.tax.toNumber())}`,
                  `${s.gross}: ${money.format(result.gross.toNumber())}`,
                ].join("\n")
              }
            />
          </div>
          <p className="yt-muted">{s.roundingNote}</p>
        </div>
      )}
    </div>
  );
}
