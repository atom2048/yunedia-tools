import { useMemo, useState } from "react";
import { Input, Segmented, Select } from "@yunedia/ui/react";
import type { Locale } from "@yunedia/i18n";
import {
  determinant,
  matrixAdd,
  matrixInverse,
  matrixMultiply,
  matrixScalar,
  matrixTranspose,
  type Matrix,
} from "@yunedia/core-study";

const STR = {
  en: {
    modeLabel: "Mode",
    rowsA: "A rows",
    colsA: "A columns",
    rowsB: "B rows",
    colsB: "B columns",
    scalar: "Scalar k (for k·A)",
    result: "Result",
    notComputed: "Choose an operation. Results appear here.",
    invalidCells: "Some cells are not valid numbers; they are treated as 0.",
    scalarError: "Scalar is not a number",
  },
  ja: {
    modeLabel: "モード",
    rowsA: "A の行数",
    colsA: "A の列数",
    rowsB: "B の行数",
    colsB: "B の列数",
    scalar: "スカラー k（k·A 用）",
    result: "結果",
    notComputed: "演算を選ぶと結果がここに表示されます。",
    invalidCells: "数値でないセルは 0 として扱われます。",
    scalarError: "スカラーが数値ではありません",
  },
  es: {
    modeLabel: "Modo",
    rowsA: "Filas de A",
    colsA: "Columnas de A",
    rowsB: "Filas de B",
    colsB: "Columnas de B",
    scalar: "Escalar k (para k·A)",
    result: "Resultado",
    notComputed: "Elige una operación. Los resultados aparecen aquí.",
    invalidCells: "Algunas celdas no son números válidos; se tratan como 0.",
    scalarError: "El escalar no es un número",
  },
  fr: {
    modeLabel: "Mode",
    rowsA: "Lignes de A",
    colsA: "Colonnes de A",
    rowsB: "Lignes de B",
    colsB: "Colonnes de B",
    scalar: "Scalaire k (pour k·A)",
    result: "Résultat",
    notComputed: "Choisissez une opération. Les résultats s'affichent ici.",
    invalidCells: "Certaines cellules ne sont pas des nombres valides ; elles sont traitées comme 0.",
    scalarError: "Le scalaire n'est pas un nombre",
  },
  de: {
    modeLabel: "Modus",
    rowsA: "Zeilen von A",
    colsA: "Spalten von A",
    rowsB: "Zeilen von B",
    colsB: "Spalten von B",
    scalar: "Skalar k (für k·A)",
    result: "Ergebnis",
    notComputed: "Wähle eine Operation. Die Ergebnisse erscheinen hier.",
    invalidCells: "Einige Zellen sind keine gültigen Zahlen; sie werden als 0 behandelt.",
    scalarError: "Der Skalar ist keine Zahl",
  },
  "pt-BR": {
    modeLabel: "Modo",
    rowsA: "Linhas de A",
    colsA: "Colunas de A",
    rowsB: "Linhas de B",
    colsB: "Colunas de B",
    scalar: "Escalar k (para k·A)",
    result: "Resultado",
    notComputed: "Escolha uma operação. Os resultados aparecem aqui.",
    invalidCells: "Algumas células não são números válidos; elas são tratadas como 0.",
    scalarError: "O escalar não é um número",
  },
  ko: {
    modeLabel: "모드",
    rowsA: "A의 행 수",
    colsA: "A의 열 수",
    rowsB: "B의 행 수",
    colsB: "B의 열 수",
    scalar: "스칼라 k (k·A용)",
    result: "결과",
    notComputed: "연산을 선택하세요. 결과가 여기에 표시됩니다.",
    invalidCells: "숫자가 아닌 셀은 0으로 처리됩니다.",
    scalarError: "스칼라가 숫자가 아닙니다",
  },
  "zh-Hans": {
    modeLabel: "模式",
    rowsA: "A 的行数",
    colsA: "A 的列数",
    rowsB: "B 的行数",
    colsB: "B 的列数",
    scalar: "标量 k（用于 k·A）",
    result: "结果",
    notComputed: "选择一个运算。结果将显示在这里。",
    invalidCells: "某些单元格不是有效数字，将按 0 处理。",
    scalarError: "标量不是数字",
  },
  "zh-Hant": {
    modeLabel: "模式",
    rowsA: "A 的行數",
    colsA: "A 的列數",
    rowsB: "B 的行數",
    colsB: "B 的列數",
    scalar: "純量 k（用於 k·A）",
    result: "結果",
    notComputed: "選擇一個運算。結果會顯示在這裡。",
    invalidCells: "某些儲存格不是有效數字，將按 0 處理。",
    scalarError: "純量不是數字",
  },
  hi: {
    modeLabel: "मोड",
    rowsA: "A की पंक्तियाँ",
    colsA: "A के स्तंभ",
    rowsB: "B की पंक्तियाँ",
    colsB: "B के स्तंभ",
    scalar: "अदिश k (k·A के लिए)",
    result: "परिणाम",
    notComputed: "कोई संक्रिया चुनें। परिणाम यहाँ दिखाई देंगे।",
    invalidCells: "कुछ सेल मान्य संख्याएँ नहीं हैं; उन्हें 0 माना जाता है।",
    scalarError: "अदिश कोई संख्या नहीं है",
  },
  ar: {
    modeLabel: "الوضع",
    rowsA: "صفوف A",
    colsA: "أعمدة A",
    rowsB: "صفوف B",
    colsB: "أعمدة B",
    scalar: "العدد القياسي k (لـ k·A)",
    result: "النتيجة",
    notComputed: "اختر عملية. ستظهر النتائج هنا.",
    invalidCells: "بعض الخلايا ليست أرقامًا صالحة؛ تُعامل كـ 0.",
    scalarError: "العدد القياسي ليس رقمًا",
  },
  id: {
    modeLabel: "Mode",
    rowsA: "Baris A",
    colsA: "Kolom A",
    rowsB: "Baris B",
    colsB: "Kolom B",
    scalar: "Skalar k (untuk k·A)",
    result: "Hasil",
    notComputed: "Pilih operasi. Hasil akan muncul di sini.",
    invalidCells: "Beberapa sel bukan angka yang valid; sel tersebut diperlakukan sebagai 0.",
    scalarError: "Skalar bukan angka",
  },
} as const;

type OpId = "add" | "sub" | "mul" | "scalar" | "transpose" | "det" | "inverse";

const OP_LABELS: Record<string, Record<OpId, string>> = {
  en: {
    add: "A + B",
    sub: "A − B",
    mul: "A × B",
    scalar: "k · A",
    transpose: "Aᵀ",
    det: "det(A)",
    inverse: "A⁻¹",
  },
  ja: {
    add: "A + B",
    sub: "A − B",
    mul: "A × B",
    scalar: "k · A",
    transpose: "Aᵀ",
    det: "det(A)",
    inverse: "A⁻¹",
  },
  es: {
    add: "A + B",
    sub: "A − B",
    mul: "A × B",
    scalar: "k · A",
    transpose: "Aᵀ",
    det: "det(A)",
    inverse: "A⁻¹",
  },
  fr: {
    add: "A + B",
    sub: "A − B",
    mul: "A × B",
    scalar: "k · A",
    transpose: "Aᵀ",
    det: "det(A)",
    inverse: "A⁻¹",
  },
  de: {
    add: "A + B",
    sub: "A − B",
    mul: "A × B",
    scalar: "k · A",
    transpose: "Aᵀ",
    det: "det(A)",
    inverse: "A⁻¹",
  },
  "pt-BR": {
    add: "A + B",
    sub: "A − B",
    mul: "A × B",
    scalar: "k · A",
    transpose: "Aᵀ",
    det: "det(A)",
    inverse: "A⁻¹",
  },
  ko: {
    add: "A + B",
    sub: "A − B",
    mul: "A × B",
    scalar: "k · A",
    transpose: "Aᵀ",
    det: "det(A)",
    inverse: "A⁻¹",
  },
  "zh-Hans": {
    add: "A + B",
    sub: "A − B",
    mul: "A × B",
    scalar: "k · A",
    transpose: "Aᵀ",
    det: "det(A)",
    inverse: "A⁻¹",
  },
  "zh-Hant": {
    add: "A + B",
    sub: "A − B",
    mul: "A × B",
    scalar: "k · A",
    transpose: "Aᵀ",
    det: "det(A)",
    inverse: "A⁻¹",
  },
  hi: {
    add: "A + B",
    sub: "A − B",
    mul: "A × B",
    scalar: "k · A",
    transpose: "Aᵀ",
    det: "det(A)",
    inverse: "A⁻¹",
  },
  ar: {
    add: "A + B",
    sub: "A − B",
    mul: "A × B",
    scalar: "k · A",
    transpose: "Aᵀ",
    det: "det(A)",
    inverse: "A⁻¹",
  },
  id: {
    add: "A + B",
    sub: "A − B",
    mul: "A × B",
    scalar: "k · A",
    transpose: "Aᵀ",
    det: "det(A)",
    inverse: "A⁻¹",
  },
};

function makeGrid(rows: number, cols: number, fill: (i: number, j: number) => string): string[][] {
  return Array.from({ length: rows }, (_, i) =>
    Array.from({ length: cols }, (_, j) => fill(i, j)),
  );
}

function resizeGrid(grid: string[][], rows: number, cols: number): string[][] {
  return Array.from({ length: rows }, (_, i) =>
    Array.from({ length: cols }, (_, j) => grid[i]?.[j] ?? "0"),
  );
}

function toMatrix(grid: string[][]): { matrix: Matrix; invalid: boolean } {
  let invalid = false;
  const matrix = grid.map((row) =>
    row.map((cell) => {
      const n = Number(cell);
      if (cell.trim() === "" || !Number.isFinite(n)) {
        invalid = true;
        return 0;
      }
      return n;
    }),
  );
  return { matrix, invalid };
}

function fmt(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return String(Math.round(value * 1e6) / 1e6);
}

/**
 * Localized versions of the English error messages thrown by the shared
 * @yunedia packages, matched by pattern; interpolated values from the
 * original message are preserved via {0}, {1}, ... placeholders.
 * Unknown messages are returned unchanged.
 */
const PKG_ERRORS: { pattern: RegExp; text: Record<Locale, string> }[] = [
  {
    pattern: /^Matrix rows must all have the same length$/,
    text: {
      en: "Matrix rows must all have the same length",
      ja: "行列のすべての行は同じ長さでなければなりません",
      es: "Todas las filas de la matriz deben tener la misma longitud",
      fr: "Toutes les lignes de la matrice doivent avoir la même longueur",
      de: "Alle Matrixzeilen müssen dieselbe Länge haben",
      "pt-BR": "Todas as linhas da matriz devem ter o mesmo comprimento",
      ko: "행렬의 모든 행은 길이가 같아야 합니다",
      "zh-Hans": "矩阵的所有行必须具有相同的长度",
      "zh-Hant": "矩陣的所有行必須具有相同的長度",
      hi: "मैट्रिक्स की सभी पंक्तियाँ समान लंबाई की होनी चाहिए",
      ar: "يجب أن تكون جميع صفوف المصفوفة بنفس الطول",
      id: "Semua baris matriks harus memiliki panjang yang sama",
    },
  },
  {
    pattern: /^Matrices must have the same shape to add$/,
    text: {
      en: "Matrices must have the same shape to add",
      ja: "加算するには行列の形状が同じでなければなりません",
      es: "Las matrices deben tener la misma forma para sumarse",
      fr: "Les matrices doivent avoir la même forme pour être additionnées",
      de: "Matrizen müssen zum Addieren dieselbe Form haben",
      "pt-BR": "As matrizes devem ter a mesma forma para serem somadas",
      ko: "행렬을 더하려면 모양이 같아야 합니다",
      "zh-Hans": "矩阵必须具有相同的形状才能相加",
      "zh-Hant": "矩陣必須具有相同的形狀才能相加",
      hi: "जोड़ने के लिए मैट्रिक्स का आकार समान होना चाहिए",
      ar: "يجب أن تكون المصفوفات بنفس الشكل للجمع",
      id: "Matriks harus memiliki bentuk yang sama untuk dijumlahkan",
    },
  },
  {
    pattern: /^Cannot multiply (.*)x(.*) by (.*)x(.*)$/,
    text: {
      en: "Cannot multiply {0}x{1} by {2}x{3}",
      ja: "{0}x{1} と {2}x{3} は乗算できません",
      es: "No se puede multiplicar {0}x{1} por {2}x{3}",
      fr: "Impossible de multiplier {0}x{1} par {2}x{3}",
      de: "{0}x{1} kann nicht mit {2}x{3} multipliziert werden",
      "pt-BR": "Não é possível multiplicar {0}x{1} por {2}x{3}",
      ko: "{0}x{1}에 {2}x{3}을(를) 곱할 수 없습니다",
      "zh-Hans": "无法将 {0}x{1} 与 {2}x{3} 相乘",
      "zh-Hant": "無法將 {0}x{1} 與 {2}x{3} 相乘",
      hi: "{0}x{1} को {2}x{3} से गुणा नहीं किया जा सकता",
      ar: "لا يمكن ضرب {0}x{1} في {2}x{3}",
      id: "Tidak dapat mengalikan {0}x{1} dengan {2}x{3}",
    },
  },
  {
    pattern: /^Determinant requires a square matrix$/,
    text: {
      en: "Determinant requires a square matrix",
      ja: "行列式には正方行列が必要です",
      es: "El determinante requiere una matriz cuadrada",
      fr: "Le déterminant requiert une matrice carrée",
      de: "Die Determinante erfordert eine quadratische Matrix",
      "pt-BR": "O determinante requer uma matriz quadrada",
      ko: "행렬식에는 정방 행렬이 필요합니다",
      "zh-Hans": "行列式需要方阵",
      "zh-Hant": "行列式需要方陣",
      hi: "निर्धारक के लिए वर्ग मैट्रिक्स आवश्यक है",
      ar: "يتطلب المحدد مصفوفة مربعة",
      id: "Determinan memerlukan matriks persegi",
    },
  },
  {
    pattern: /^Inverse requires a square matrix$/,
    text: {
      en: "Inverse requires a square matrix",
      ja: "逆行列には正方行列が必要です",
      es: "La inversa requiere una matriz cuadrada",
      fr: "L'inverse requiert une matrice carrée",
      de: "Die Inverse erfordert eine quadratische Matrix",
      "pt-BR": "A inversa requer uma matriz quadrada",
      ko: "역행렬에는 정방 행렬이 필요합니다",
      "zh-Hans": "逆矩阵需要方阵",
      "zh-Hant": "逆矩陣需要方陣",
      hi: "व्युत्क्रम के लिए वर्ग मैट्रिक्स आवश्यक है",
      ar: "يتطلب المعكوس مصفوفة مربعة",
      id: "Invers memerlukan matriks persegi",
    },
  },
  {
    pattern: /^Matrix is singular \(determinant 0\) and has no inverse$/,
    text: {
      en: "Matrix is singular (determinant 0) and has no inverse",
      ja: "行列が特異（行列式が0）のため、逆行列は存在しません",
      es: "La matriz es singular (determinante 0) y no tiene inversa",
      fr: "La matrice est singulière (déterminant 0) et n'a pas d'inverse",
      de: "Die Matrix ist singulär (Determinante 0) und hat keine Inverse",
      "pt-BR": "A matriz é singular (determinante 0) e não tem inversa",
      ko: "행렬이 특이 행렬(행렬식 0)이라 역행렬이 없습니다",
      "zh-Hans": "矩阵是奇异矩阵（行列式为 0），没有逆矩阵",
      "zh-Hant": "矩陣是奇異矩陣（行列式為 0），沒有逆矩陣",
      hi: "मैट्रिक्स एकवचन है (निर्धारक 0) और इसका कोई व्युत्क्रम नहीं है",
      ar: "المصفوفة منفردة (المحدد 0) وليس لها معكوس",
      id: "Matriks singular (determinan 0) dan tidak memiliki invers",
    },
  },
];

function localizePkgError(message: string, locale: Locale): string {
  for (const entry of PKG_ERRORS) {
    const match = entry.pattern.exec(message);
    if (!match) continue;
    let out = entry.text[locale] ?? entry.text.en;
    for (let i = 1; i < match.length; i += 1) {
      out = out.split(`{${i - 1}}`).join(match[i] ?? "");
    }
    return out;
  }
  return message;
}

export default function MatrixCalculator({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const opLabels = OP_LABELS[locale] ?? OP_LABELS.en;
  const [rowsA, setRowsA] = useState(2);
  const [colsA, setColsA] = useState(2);
  const [rowsB, setRowsB] = useState(2);
  const [colsB, setColsB] = useState(2);
  const [gridA, setGridA] = useState<string[][]>(() =>
    makeGrid(2, 2, (i, j) => String(i * 2 + j + 1)),
  );
  const [gridB, setGridB] = useState<string[][]>(() =>
    makeGrid(2, 2, (i, j) => String((i + 1) * (j + 2))),
  );
  const [scalarText, setScalarText] = useState("2");
  const [op, setOp] = useState<OpId>("add");

  const changeSize = (
    which: "A" | "B",
    rows: number,
    cols: number,
  ) => {
    if (which === "A") {
      setRowsA(rows);
      setColsA(cols);
      setGridA((g) => resizeGrid(g, rows, cols));
    } else {
      setRowsB(rows);
      setColsB(cols);
      setGridB((g) => resizeGrid(g, rows, cols));
    }
  };

  const outcome = useMemo(() => {
    const a = toMatrix(gridA);
    const b = toMatrix(gridB);
    const invalid = a.invalid || b.invalid;
    try {
      switch (op) {
        case "add":
          return { matrix: matrixAdd(a.matrix, b.matrix), scalar: null, invalid, error: null };
        case "sub":
          return { matrix: matrixAdd(a.matrix, b.matrix, true), scalar: null, invalid, error: null };
        case "mul":
          return { matrix: matrixMultiply(a.matrix, b.matrix), scalar: null, invalid, error: null };
        case "scalar": {
          const k = Number(scalarText);
          if (!Number.isFinite(k)) throw new Error(s.scalarError);
          return { matrix: matrixScalar(a.matrix, k), scalar: null, invalid, error: null };
        }
        case "transpose":
          return { matrix: matrixTranspose(a.matrix), scalar: null, invalid, error: null };
        case "det":
          return { matrix: null, scalar: determinant(a.matrix), invalid, error: null };
        case "inverse":
          return { matrix: matrixInverse(a.matrix), scalar: null, invalid, error: null };
      }
    } catch (e) {
      return {
        matrix: null,
        scalar: null,
        invalid,
        error: e instanceof Error ? localizePkgError(e.message, locale) : String(e),
      };
    }
  }, [gridA, gridB, op, scalarText, locale]);

  const sizeSelect = (
    id: string,
    label: string,
    value: number,
    onChange: (n: number) => void,
  ) => (
    <div>
      <Select label={label}
        id={id}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      >
        {[2, 3, 4, 5].map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </Select>
    </div>
  );

  const gridEditor = (
    title: string,
    grid: string[][],
    setter: (g: string[][]) => void,
  ) => (
    <div>
      <div className="yt-label">{title}</div>
      <div style={{ display: "grid", gap: "4px" }}>
        {grid.map((row, i) => (
          <div key={i} className="yt-row" style={{ gap: "4px", flexWrap: "nowrap" }}>
            {row.map((cell, j) => (
              <input
                key={j}
                className="yt-input"
                type="text"
                inputMode="decimal"
                aria-label={`${title}[${i + 1}][${j + 1}]`}
                value={cell}
                onChange={(e) =>
                  setter(
                    grid.map((r, ri) =>
                      ri === i ? r.map((c, cj) => (cj === j ? e.target.value : c)) : r,
                    ),
                  )
                }
                style={{ width: "64px", textAlign: "right" }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );

  const needsB = op === "add" || op === "sub" || op === "mul";

  return (
    <div>
      <div className="yt-row" style={{ flexWrap: "wrap", alignItems: "flex-end" }}>
        {sizeSelect("mx-ra", s.rowsA, rowsA, (n) => changeSize("A", n, colsA))}
        {sizeSelect("mx-ca", s.colsA, colsA, (n) => changeSize("A", rowsA, n))}
        {needsB && sizeSelect("mx-rb", s.rowsB, rowsB, (n) => changeSize("B", n, colsB))}
        {needsB && sizeSelect("mx-cb", s.colsB, colsB, (n) => changeSize("B", rowsB, n))}
        {op === "scalar" && (
          <div>
            <Input label={s.scalar}
              id="mx-k"
              type="number"
              value={scalarText}
              onChange={(e) => setScalarText(e.target.value)}
              style={{ width: "100px" }}
            />
          </div>
        )}
      </div>

      <div className="yt-row" style={{ gap: "32px", flexWrap: "wrap", marginTop: "16px", alignItems: "flex-start" }}>
        {gridEditor("A", gridA, setGridA)}
        {needsB && gridEditor("B", gridB, setGridB)}
      </div>

      <div style={{ marginTop: "16px" }}>
        <Segmented
          aria-label={s.modeLabel}
          value={op}
          onChange={setOp}
          options={(Object.keys(opLabels) as OpId[]).map((id) => ({
            value: id,
            label: opLabels[id],
          }))}
        />
      </div>

      <div className="yt-card" style={{ marginTop: "16px" }}>
        <div className="yt-label">
          {s.result}: {opLabels[op]}
        </div>
        {outcome.invalid && (
          <p className="yt-error" role="alert">
            {s.invalidCells}
          </p>
        )}
        {outcome.error ? (
          <p className="yt-error" role="alert" style={{ margin: 0 }}>
            {outcome.error}
          </p>
        ) : outcome.scalar !== null && outcome.scalar !== undefined ? (
          <div className="yt-big-display">{fmt(outcome.scalar)}</div>
        ) : outcome.matrix ? (
          <table className="yt-table" style={{ width: "auto" }}>
            <tbody>
              {outcome.matrix.map((row, i) => (
                <tr key={i}>
                  {row.map((value, j) => (
                    <td key={j} style={{ textAlign: "right", fontFamily: "var(--yt-font-mono)" }}>
                      {fmt(value)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="yt-muted" style={{ margin: 0 }}>
            {s.notComputed}
          </p>
        )}
      </div>
    </div>
  );
}
