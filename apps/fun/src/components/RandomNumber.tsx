import { useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { randomFloat, randomInt } from "../lib/random";
import { copyText } from "../lib/clipboard";

const STR = {
  en: {
    count: "How many",
    min: "Minimum",
    max: "Maximum",
    mode: "Mode",
    integer: "Integers",
    decimal: "Decimals",
    decimalPlaces: "Decimal places",
    allowDuplicates: "Allow duplicates",
    sort: "Sort ascending",
    generate: "Generate",
    results: "Results",
    copy: "Copy results",
    copied: "Copied",
    copyFailed: "Copy failed",
    errRange: "Minimum must be smaller than maximum.",
    errCount: "Count must be between 1 and 100.",
    errUnique: "Without duplicates, the count cannot exceed the number of integers in the range.",
  },
  ja: {
    count: "個数",
    min: "最小値",
    max: "最大値",
    mode: "種類",
    integer: "整数",
    decimal: "小数",
    decimalPlaces: "小数点以下の桁数",
    allowDuplicates: "重複を許可",
    sort: "小さい順に並べる",
    generate: "生成",
    results: "結果",
    copy: "結果をコピー",
    copied: "コピーしました",
    copyFailed: "コピーに失敗しました",
    errRange: "最小値は最大値より小さくしてください。",
    errCount: "個数は1から100の間で指定してください。",
    errUnique: "重複なしの場合、個数は範囲内の整数の個数以下にしてください。",
  },
  es: {
    count: "Cantidad",
    min: "Mínimo",
    max: "Máximo",
    mode: "Tipo",
    integer: "Enteros",
    decimal: "Decimales",
    decimalPlaces: "Cifras decimales",
    allowDuplicates: "Permitir duplicados",
    sort: "Ordenar de menor a mayor",
    generate: "Generar",
    results: "Resultados",
    copy: "Copiar resultados",
    copied: "Copiado",
    copyFailed: "Error al copiar",
    errRange: "El mínimo debe ser menor que el máximo.",
    errCount: "La cantidad debe estar entre 1 y 100.",
    errUnique: "Sin duplicados, la cantidad no puede superar el número de enteros del rango.",
  },
  fr: {
    count: "Quantité",
    min: "Minimum",
    max: "Maximum",
    mode: "Type",
    integer: "Entiers",
    decimal: "Décimaux",
    decimalPlaces: "Décimales",
    allowDuplicates: "Autoriser les doublons",
    sort: "Trier par ordre croissant",
    generate: "Générer",
    results: "Résultats",
    copy: "Copier les résultats",
    copied: "Copié",
    copyFailed: "Échec de la copie",
    errRange: "Le minimum doit être inférieur au maximum.",
    errCount: "La quantité doit être comprise entre 1 et 100.",
    errUnique: "Sans doublons, la quantité ne peut pas dépasser le nombre d'entiers dans l'intervalle.",
  },
  de: {
    count: "Anzahl",
    min: "Minimum",
    max: "Maximum",
    mode: "Art",
    integer: "Ganze Zahlen",
    decimal: "Dezimalzahlen",
    decimalPlaces: "Dezimalstellen",
    allowDuplicates: "Duplikate erlauben",
    sort: "Aufsteigend sortieren",
    generate: "Generieren",
    results: "Ergebnisse",
    copy: "Ergebnisse kopieren",
    copied: "Kopiert",
    copyFailed: "Kopieren fehlgeschlagen",
    errRange: "Das Minimum muss kleiner als das Maximum sein.",
    errCount: "Die Anzahl muss zwischen 1 und 100 liegen.",
    errUnique: "Ohne Duplikate darf die Anzahl die Anzahl der ganzen Zahlen im Bereich nicht überschreiten.",
  },
  "pt-BR": {
    count: "Quantidade",
    min: "Mínimo",
    max: "Máximo",
    mode: "Tipo",
    integer: "Inteiros",
    decimal: "Decimais",
    decimalPlaces: "Casas decimais",
    allowDuplicates: "Permitir duplicados",
    sort: "Ordenar em ordem crescente",
    generate: "Gerar",
    results: "Resultados",
    copy: "Copiar resultados",
    copied: "Copiado",
    copyFailed: "Falha ao copiar",
    errRange: "O mínimo deve ser menor que o máximo.",
    errCount: "A quantidade deve estar entre 1 e 100.",
    errUnique: "Sem duplicados, a quantidade não pode exceder o número de inteiros no intervalo.",
  },
  ko: {
    count: "개수",
    min: "최솟값",
    max: "최댓값",
    mode: "종류",
    integer: "정수",
    decimal: "소수",
    decimalPlaces: "소수점 이하 자릿수",
    allowDuplicates: "중복 허용",
    sort: "오름차순 정렬",
    generate: "생성",
    results: "결과",
    copy: "결과 복사",
    copied: "복사했습니다",
    copyFailed: "복사에 실패했습니다",
    errRange: "최솟값은 최댓값보다 작아야 합니다.",
    errCount: "개수는 1에서 100 사이로 지정하세요.",
    errUnique: "중복을 허용하지 않으면 개수는 범위 내 정수의 개수보다 클 수 없습니다.",
  },
  "zh-Hans": {
    count: "数量",
    min: "最小值",
    max: "最大值",
    mode: "类型",
    integer: "整数",
    decimal: "小数",
    decimalPlaces: "小数位数",
    allowDuplicates: "允许重复",
    sort: "升序排序",
    generate: "生成",
    results: "结果",
    copy: "复制结果",
    copied: "已复制",
    copyFailed: "复制失败",
    errRange: "最小值必须小于最大值。",
    errCount: "数量必须在 1 到 100 之间。",
    errUnique: "不允许重复时，数量不能超过范围内整数的个数。",
  },
  "zh-Hant": {
    count: "數量",
    min: "最小值",
    max: "最大值",
    mode: "類型",
    integer: "整數",
    decimal: "小數",
    decimalPlaces: "小數位數",
    allowDuplicates: "允許重複",
    sort: "升冪排序",
    generate: "產生",
    results: "結果",
    copy: "複製結果",
    copied: "已複製",
    copyFailed: "複製失敗",
    errRange: "最小值必須小於最大值。",
    errCount: "數量必須在 1 到 100 之間。",
    errUnique: "不允許重複時，數量不能超過範圍內整數的個數。",
  },
  hi: {
    count: "संख्या (कितने)",
    min: "न्यूनतम",
    max: "अधिकतम",
    mode: "प्रकार",
    integer: "पूर्णांक",
    decimal: "दशमलव",
    decimalPlaces: "दशमलव स्थान",
    allowDuplicates: "डुप्लिकेट की अनुमति दें",
    sort: "बढ़ते क्रम में क्रमबद्ध करें",
    generate: "बनाएँ",
    results: "परिणाम",
    copy: "परिणाम कॉपी करें",
    copied: "कॉपी हो गया",
    copyFailed: "कॉपी विफल",
    errRange: "न्यूनतम, अधिकतम से छोटा होना चाहिए।",
    errCount: "संख्या 1 से 100 के बीच होनी चाहिए।",
    errUnique: "डुप्लिकेट के बिना, संख्या सीमा में पूर्णांकों की संख्या से अधिक नहीं हो सकती।",
  },
  ar: {
    count: "العدد",
    min: "الحد الأدنى",
    max: "الحد الأقصى",
    mode: "النوع",
    integer: "أعداد صحيحة",
    decimal: "أعداد عشرية",
    decimalPlaces: "المنازل العشرية",
    allowDuplicates: "السماح بالتكرار",
    sort: "ترتيب تصاعدي",
    generate: "إنشاء",
    results: "النتائج",
    copy: "نسخ النتائج",
    copied: "تم النسخ",
    copyFailed: "فشل النسخ",
    errRange: "يجب أن يكون الحد الأدنى أصغر من الحد الأقصى.",
    errCount: "يجب أن يكون العدد بين 1 و100.",
    errUnique: "بدون تكرار، لا يمكن أن يتجاوز العدد عدد الأعداد الصحيحة في النطاق.",
  },
  id: {
    count: "Jumlah",
    min: "Minimum",
    max: "Maksimum",
    mode: "Jenis",
    integer: "Bilangan bulat",
    decimal: "Desimal",
    decimalPlaces: "Tempat desimal",
    allowDuplicates: "Izinkan duplikat",
    sort: "Urutkan menaik",
    generate: "Hasilkan",
    results: "Hasil",
    copy: "Salin hasil",
    copied: "Disalin",
    copyFailed: "Gagal menyalin",
    errRange: "Minimum harus lebih kecil dari maksimum.",
    errCount: "Jumlah harus antara 1 dan 100.",
    errUnique: "Tanpa duplikat, jumlah tidak boleh melebihi jumlah bilangan bulat dalam rentang.",
  },
} as const;

interface Props {
  locale: Locale;
}

export default function RandomNumber({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  const [count, setCount] = useState("5");
  const [min, setMin] = useState("1");
  const [max, setMax] = useState("100");
  const [mode, setMode] = useState<"integer" | "decimal">("integer");
  const [places, setPlaces] = useState("2");
  const [duplicates, setDuplicates] = useState(true);
  const [sortAsc, setSortAsc] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const generate = () => {
    setFeedback(null);
    const n = Number.parseInt(count, 10);
    const lo = Number(min);
    const hi = Number(max);
    if (!Number.isInteger(n) || n < 1 || n > 100) {
      setError(s.errCount);
      return;
    }
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo >= hi) {
      setError(s.errRange);
      return;
    }
    const out: string[] = [];
    if (mode === "integer") {
      const loI = Math.ceil(lo);
      const hiI = Math.floor(hi);
      if (hiI < loI) {
        setError(s.errRange);
        return;
      }
      const rangeSize = hiI - loI + 1;
      if (!duplicates && n > rangeSize) {
        setError(s.errUnique);
        return;
      }
      if (duplicates) {
        for (let i = 0; i < n; i++) out.push(String(loI + randomInt(rangeSize)));
      } else {
        // Partial Fisher-Yates over the range indices keeps this O(n).
        const seen = new Set<number>();
        while (seen.size < n) seen.add(loI + randomInt(rangeSize));
        out.push(...[...seen].map(String));
      }
      if (sortAsc) out.sort((a, b) => Number(a) - Number(b));
    } else {
      const p = Math.min(10, Math.max(0, Number.parseInt(places, 10) || 0));
      for (let i = 0; i < n; i++) {
        out.push((lo + randomFloat() * (hi - lo)).toFixed(p));
      }
      if (sortAsc) out.sort((a, b) => Number(a) - Number(b));
    }
    setError(null);
    setResults(out);
  };

  const doCopy = async () => {
    const ok = await copyText(results.join(", "));
    setFeedback(ok ? s.copied : s.copyFailed);
  };

  return (
    <div>
      <div className="yt-row">
        <div>
          <label className="yt-label" htmlFor="rn-count">{s.count}</label>
          <input id="rn-count" className="yt-input" type="number" min={1} max={100} value={count}
            onChange={(e) => setCount(e.target.value)} />
        </div>
        <div>
          <label className="yt-label" htmlFor="rn-min">{s.min}</label>
          <input id="rn-min" className="yt-input" type="number" value={min}
            onChange={(e) => setMin(e.target.value)} />
        </div>
        <div>
          <label className="yt-label" htmlFor="rn-max">{s.max}</label>
          <input id="rn-max" className="yt-input" type="number" value={max}
            onChange={(e) => setMax(e.target.value)} />
        </div>
        <div>
          <label className="yt-label" htmlFor="rn-mode">{s.mode}</label>
          <select id="rn-mode" className="yt-select" value={mode}
            onChange={(e) => setMode(e.target.value as "integer" | "decimal")}>
            <option value="integer">{s.integer}</option>
            <option value="decimal">{s.decimal}</option>
          </select>
        </div>
        {mode === "decimal" && (
          <div>
            <label className="yt-label" htmlFor="rn-places">{s.decimalPlaces}</label>
            <input id="rn-places" className="yt-input" type="number" min={0} max={10} value={places}
              onChange={(e) => setPlaces(e.target.value)} />
          </div>
        )}
      </div>
      <div className="yt-row" style={{ marginTop: "0.5rem" }}>
        <label>
          <input type="checkbox" checked={duplicates} onChange={(e) => setDuplicates(e.target.checked)} />{" "}
          {s.allowDuplicates}
        </label>
        <label>
          <input type="checkbox" checked={sortAsc} onChange={(e) => setSortAsc(e.target.checked)} />{" "}
          {s.sort}
        </label>
      </div>
      {error && <p className="yt-error" role="alert">{error}</p>}
      <div className="yt-row" style={{ marginTop: "0.75rem" }}>
        <button type="button" className="yt-btn yt-btn-primary" onClick={generate}>{s.generate}</button>
        {results.length > 0 && (
          <button type="button" className="yt-btn" onClick={doCopy}>{s.copy}</button>
        )}
        {feedback && <span className="yt-muted" role="status">{feedback}</span>}
      </div>
      {results.length > 0 && (
        <div style={{ marginTop: "1rem" }}>
          <h3 style={{ margin: "0 0 0.5rem" }}>{s.results}</h3>
          <div className="yt-row" style={{ flexWrap: "wrap", gap: "0.5rem" }}>
            {results.map((r, i) => (
              <span key={i} className="yt-badge" style={{ fontFamily: "var(--yt-font-mono)", fontSize: "1rem" }}>
                {r}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
