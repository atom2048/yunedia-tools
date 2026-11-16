import { useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import {
  formatSet,
  isSubset,
  parseSet,
  setDifference,
  setIntersection,
  setSymmetricDifference,
  setUnion,
} from "@yunedia/core-study";

const STR = {
  en: {
    setA: "Set A (elements separated by commas or spaces)",
    setB: "Set B",
    placeholder: "1, 2, 3, 5, 8",
    union: "Union A ∪ B",
    intersection: "Intersection A ∩ B",
    diffAB: "Difference A − B",
    diffBA: "Difference B − A",
    symDiff: "Symmetric difference A △ B",
    sizeA: "|A|",
    sizeB: "|B|",
    subsetAB: "A ⊆ B",
    subsetBA: "B ⊆ A",
    yes: "Yes",
    no: "No",
    emptySet: "∅ (empty set)",
  },
  ja: {
    setA: "集合A（要素はカンマまたは空白で区切り）",
    setB: "集合B",
    placeholder: "1, 2, 3, 5, 8",
    union: "和集合 A ∪ B",
    intersection: "積集合 A ∩ B",
    diffAB: "差集合 A − B",
    diffBA: "差集合 B − A",
    symDiff: "対称差 A △ B",
    sizeA: "|A|",
    sizeB: "|B|",
    subsetAB: "A ⊆ B",
    subsetBA: "B ⊆ A",
    yes: "はい",
    no: "いいえ",
    emptySet: "∅（空集合）",
  },
  es: {
    setA: "Conjunto A (elementos separados por comas o espacios)",
    setB: "Conjunto B",
    placeholder: "1, 2, 3, 5, 8",
    union: "Unión A ∪ B",
    intersection: "Intersección A ∩ B",
    diffAB: "Diferencia A − B",
    diffBA: "Diferencia B − A",
    symDiff: "Diferencia simétrica A △ B",
    sizeA: "|A|",
    sizeB: "|B|",
    subsetAB: "A ⊆ B",
    subsetBA: "B ⊆ A",
    yes: "Sí",
    no: "No",
    emptySet: "∅ (conjunto vacío)",
  },
  fr: {
    setA: "Ensemble A (éléments séparés par des virgules ou des espaces)",
    setB: "Ensemble B",
    placeholder: "1, 2, 3, 5, 8",
    union: "Union A ∪ B",
    intersection: "Intersection A ∩ B",
    diffAB: "Différence A − B",
    diffBA: "Différence B − A",
    symDiff: "Différence symétrique A △ B",
    sizeA: "|A|",
    sizeB: "|B|",
    subsetAB: "A ⊆ B",
    subsetBA: "B ⊆ A",
    yes: "Oui",
    no: "Non",
    emptySet: "∅ (ensemble vide)",
  },
  de: {
    setA: "Menge A (Elemente durch Kommas oder Leerzeichen getrennt)",
    setB: "Menge B",
    placeholder: "1, 2, 3, 5, 8",
    union: "Vereinigung A ∪ B",
    intersection: "Schnittmenge A ∩ B",
    diffAB: "Differenz A − B",
    diffBA: "Differenz B − A",
    symDiff: "Symmetrische Differenz A △ B",
    sizeA: "|A|",
    sizeB: "|B|",
    subsetAB: "A ⊆ B",
    subsetBA: "B ⊆ A",
    yes: "Ja",
    no: "Nein",
    emptySet: "∅ (leere Menge)",
  },
  "pt-BR": {
    setA: "Conjunto A (elementos separados por vírgulas ou espaços)",
    setB: "Conjunto B",
    placeholder: "1, 2, 3, 5, 8",
    union: "União A ∪ B",
    intersection: "Interseção A ∩ B",
    diffAB: "Diferença A − B",
    diffBA: "Diferença B − A",
    symDiff: "Diferença simétrica A △ B",
    sizeA: "|A|",
    sizeB: "|B|",
    subsetAB: "A ⊆ B",
    subsetBA: "B ⊆ A",
    yes: "Sim",
    no: "Não",
    emptySet: "∅ (conjunto vazio)",
  },
  ko: {
    setA: "집합 A (원소는 쉼표 또는 공백으로 구분)",
    setB: "집합 B",
    placeholder: "1, 2, 3, 5, 8",
    union: "합집합 A ∪ B",
    intersection: "교집합 A ∩ B",
    diffAB: "차집합 A − B",
    diffBA: "차집합 B − A",
    symDiff: "대칭차 A △ B",
    sizeA: "|A|",
    sizeB: "|B|",
    subsetAB: "A ⊆ B",
    subsetBA: "B ⊆ A",
    yes: "예",
    no: "아니요",
    emptySet: "∅ (공집합)",
  },
  "zh-Hans": {
    setA: "集合 A（元素以逗号或空格分隔）",
    setB: "集合 B",
    placeholder: "1, 2, 3, 5, 8",
    union: "并集 A ∪ B",
    intersection: "交集 A ∩ B",
    diffAB: "差集 A − B",
    diffBA: "差集 B − A",
    symDiff: "对称差 A △ B",
    sizeA: "|A|",
    sizeB: "|B|",
    subsetAB: "A ⊆ B",
    subsetBA: "B ⊆ A",
    yes: "是",
    no: "否",
    emptySet: "∅（空集）",
  },
  "zh-Hant": {
    setA: "集合 A（元素以逗號或空格分隔）",
    setB: "集合 B",
    placeholder: "1, 2, 3, 5, 8",
    union: "聯集 A ∪ B",
    intersection: "交集 A ∩ B",
    diffAB: "差集 A − B",
    diffBA: "差集 B − A",
    symDiff: "對稱差 A △ B",
    sizeA: "|A|",
    sizeB: "|B|",
    subsetAB: "A ⊆ B",
    subsetBA: "B ⊆ A",
    yes: "是",
    no: "否",
    emptySet: "∅（空集合）",
  },
  hi: {
    setA: "समुच्चय A (तत्व अल्पविराम या रिक्त स्थान से अलग करें)",
    setB: "समुच्चय B",
    placeholder: "1, 2, 3, 5, 8",
    union: "सम्मिलन A ∪ B",
    intersection: "सर्वनिष्ठ A ∩ B",
    diffAB: "अंतर A − B",
    diffBA: "अंतर B − A",
    symDiff: "सममित अंतर A △ B",
    sizeA: "|A|",
    sizeB: "|B|",
    subsetAB: "A ⊆ B",
    subsetBA: "B ⊆ A",
    yes: "हाँ",
    no: "नहीं",
    emptySet: "∅ (रिक्त समुच्चय)",
  },
  ar: {
    setA: "المجموعة A (العناصر مفصولة بفواصل أو مسافات)",
    setB: "المجموعة B",
    placeholder: "1, 2, 3, 5, 8",
    union: "الاتحاد A ∪ B",
    intersection: "التقاطع A ∩ B",
    diffAB: "الفرق A − B",
    diffBA: "الفرق B − A",
    symDiff: "الفرق المتماثل A △ B",
    sizeA: "|A|",
    sizeB: "|B|",
    subsetAB: "A ⊆ B",
    subsetBA: "B ⊆ A",
    yes: "نعم",
    no: "لا",
    emptySet: "∅ (المجموعة الخالية)",
  },
  id: {
    setA: "Himpunan A (elemen dipisahkan koma atau spasi)",
    setB: "Himpunan B",
    placeholder: "1, 2, 3, 5, 8",
    union: "Gabungan A ∪ B",
    intersection: "Irisan A ∩ B",
    diffAB: "Selisih A − B",
    diffBA: "Selisih B − A",
    symDiff: "Selisih simetris A △ B",
    sizeA: "|A|",
    sizeB: "|B|",
    subsetAB: "A ⊆ B",
    subsetBA: "B ⊆ A",
    yes: "Ya",
    no: "Tidak",
    emptySet: "∅ (himpunan kosong)",
  },
} as const;

export default function SetOperations({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [textA, setTextA] = useState("1, 2, 3, 5, 8");
  const [textB, setTextB] = useState("2, 3, 4, 8, 13");

  const result = useMemo(() => {
    const a = parseSet(textA);
    const b = parseSet(textB);
    return {
      a,
      b,
      union: setUnion(a, b),
      intersection: setIntersection(a, b),
      diffAB: setDifference(a, b),
      diffBA: setDifference(b, a),
      symDiff: setSymmetricDifference(a, b),
      aSubsetB: isSubset(a, b),
      bSubsetA: isSubset(b, a),
    };
  }, [textA, textB]);

  const show = (set: Set<string>) =>
    set.size === 0 ? s.emptySet : formatSet(set);

  const row = (label: string, value: string) => (
    <tr>
      <th>{label}</th>
      <td style={{ fontFamily: "var(--yt-font-mono)" }}>{value}</td>
    </tr>
  );

  return (
    <div>
      <div className="yt-grid" style={{ gap: "10px" }}>
        <div>
          <label className="yt-label" htmlFor="set-a">
            {s.setA}
          </label>
          <input
            id="set-a"
            className="yt-input"
            type="text"
            value={textA}
            placeholder={s.placeholder}
            onChange={(e) => setTextA(e.target.value)}
            style={{ width: "100%", fontFamily: "var(--yt-font-mono)" }}
          />
        </div>
        <div>
          <label className="yt-label" htmlFor="set-b">
            {s.setB}
          </label>
          <input
            id="set-b"
            className="yt-input"
            type="text"
            value={textB}
            placeholder={s.placeholder}
            onChange={(e) => setTextB(e.target.value)}
            style={{ width: "100%", fontFamily: "var(--yt-font-mono)" }}
          />
        </div>
      </div>

      <table className="yt-table" style={{ marginTop: "16px" }}>
        <tbody>
          {row(s.sizeA, String(result.a.size))}
          {row(s.sizeB, String(result.b.size))}
          {row(s.union, show(result.union))}
          {row(s.intersection, show(result.intersection))}
          {row(s.diffAB, show(result.diffAB))}
          {row(s.diffBA, show(result.diffBA))}
          {row(s.symDiff, show(result.symDiff))}
          {row(s.subsetAB, result.aSubsetB ? s.yes : s.no)}
          {row(s.subsetBA, result.bSubsetA ? s.yes : s.no)}
        </tbody>
      </table>
    </div>
  );
}
