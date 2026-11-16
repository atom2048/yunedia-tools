import { useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { evaluateLogic, type TruthTable as TruthTableData } from "@yunedia/core-study";

const STR = {
  en: {
    formula: "Formula",
    placeholder: "(A & B) -> C",
    generate: "Generate truth table",
    syntax: "Syntax",
    syntaxItems: [
      "Variables: single letters A–Z (up to 6)",
      "& or && : AND",
      "| or || : OR",
      "! or ~ : NOT",
      "^ : XOR (exclusive or)",
      "-> : implication",
      "<-> : equivalence (iff)",
      "Parentheses ( ) group sub-formulas",
      "Precedence: ! > & > ^ > | > -> > <->",
    ],
    examples: "Examples",
    classification: "Classification",
    tautology: "Tautology — true under every assignment",
    contradiction: "Contradiction — false under every assignment",
    contingent: "Contingent — true for some assignments, false for others",
    true: "T",
    false: "F",
    result: "Result",
    empty: "Enter a formula and press “Generate truth table”.",
  },
  ja: {
    formula: "論理式",
    placeholder: "(A & B) -> C",
    generate: "真理値表を生成",
    syntax: "記法",
    syntaxItems: [
      "変数：英字1文字 A–Z（最大6個）",
      "& または && ： 論理積（AND）",
      "| または || ： 論理和（OR）",
      "! または ~ ： 否定（NOT）",
      "^ ： 排他的論理和（XOR）",
      "-> ： 含意",
      "<-> ： 同値",
      "括弧 ( ) で部分式をグループ化",
      "優先順位： ! > & > ^ > | > -> > <->",
    ],
    examples: "例",
    classification: "分類",
    tautology: "恒真式（トートロジー）— すべての割り当てで真",
    contradiction: "矛盾式 — すべての割り当てで偽",
    contingent: "偶然式 — 真になる割り当てと偽になる割り当てがある",
    true: "T",
    false: "F",
    result: "結果",
    empty: "論理式を入力して「真理値表を生成」を押してください。",
  },
  es: {
    formula: "Fórmula",
    placeholder: "(A & B) -> C",
    generate: "Generar tabla de verdad",
    syntax: "Sintaxis",
    syntaxItems: [
      "Variables: letras individuales A–Z (hasta 6)",
      "& o && : AND (y)",
      "| o || : OR (o)",
      "! o ~ : NOT (negación)",
      "^ : XOR (o exclusivo)",
      "-> : implicación",
      "<-> : equivalencia (si y solo si)",
      "Los paréntesis ( ) agrupan subfórmulas",
      "Precedencia: ! > & > ^ > | > -> > <->",
    ],
    examples: "Ejemplos",
    classification: "Clasificación",
    tautology: "Tautología — verdadera en toda asignación",
    contradiction: "Contradicción — falsa en toda asignación",
    contingent: "Contingente — verdadera en algunas asignaciones, falsa en otras",
    true: "T",
    false: "F",
    result: "Resultado",
    empty: "Introduce una fórmula y pulsa «Generar tabla de verdad».",
  },
  fr: {
    formula: "Formule",
    placeholder: "(A & B) -> C",
    generate: "Générer la table de vérité",
    syntax: "Syntaxe",
    syntaxItems: [
      "Variables : lettres uniques A–Z (6 au maximum)",
      "& ou && : ET",
      "| ou || : OU",
      "! ou ~ : NON",
      "^ : XOR (ou exclusif)",
      "-> : implication",
      "<-> : équivalence (ssi)",
      "Les parenthèses ( ) regroupent les sous-formules",
      "Priorité : ! > & > ^ > | > -> > <->",
    ],
    examples: "Exemples",
    classification: "Classification",
    tautology: "Tautologie — vraie pour toute affectation",
    contradiction: "Contradiction — fausse pour toute affectation",
    contingent: "Contingente — vraie pour certaines affectations, fausse pour d'autres",
    true: "T",
    false: "F",
    result: "Résultat",
    empty: "Saisissez une formule et cliquez sur « Générer la table de vérité ».",
  },
  de: {
    formula: "Formel",
    placeholder: "(A & B) -> C",
    generate: "Wahrheitstabelle erstellen",
    syntax: "Syntax",
    syntaxItems: [
      "Variablen: einzelne Buchstaben A–Z (bis zu 6)",
      "& oder && : UND",
      "| oder || : ODER",
      "! oder ~ : NICHT",
      "^ : XOR (ausschließendes Oder)",
      "-> : Implikation",
      "<-> : Äquivalenz (genau dann, wenn)",
      "Klammern ( ) gruppieren Teilformeln",
      "Vorrang: ! > & > ^ > | > -> > <->",
    ],
    examples: "Beispiele",
    classification: "Klassifikation",
    tautology: "Tautologie — unter jeder Belegung wahr",
    contradiction: "Widerspruch — unter jeder Belegung falsch",
    contingent: "Kontingent — unter manchen Belegungen wahr, unter anderen falsch",
    true: "T",
    false: "F",
    result: "Ergebnis",
    empty: "Gib eine Formel ein und klicke auf „Wahrheitstabelle erstellen“.",
  },
  "pt-BR": {
    formula: "Fórmula",
    placeholder: "(A & B) -> C",
    generate: "Gerar tabela-verdade",
    syntax: "Sintaxe",
    syntaxItems: [
      "Variáveis: letras únicas A–Z (até 6)",
      "& ou && : E (AND)",
      "| ou || : OU (OR)",
      "! ou ~ : NÃO (NOT)",
      "^ : XOR (ou exclusivo)",
      "-> : implicação",
      "<-> : equivalência (se e somente se)",
      "Parênteses ( ) agrupam subfórmulas",
      "Precedência: ! > & > ^ > | > -> > <->",
    ],
    examples: "Exemplos",
    classification: "Classificação",
    tautology: "Tautologia — verdadeira em toda atribuição",
    contradiction: "Contradição — falsa em toda atribuição",
    contingent: "Contingente — verdadeira em algumas atribuições, falsa em outras",
    true: "T",
    false: "F",
    result: "Resultado",
    empty: "Insira uma fórmula e pressione “Gerar tabela-verdade”.",
  },
  ko: {
    formula: "논리식",
    placeholder: "(A & B) -> C",
    generate: "진리표 생성",
    syntax: "문법",
    syntaxItems: [
      "변수: 영문 한 글자 A–Z (최대 6개)",
      "& 또는 && : AND (논리곱)",
      "| 또는 || : OR (논리합)",
      "! 또는 ~ : NOT (부정)",
      "^ : XOR (배타적 논리합)",
      "-> : 함의",
      "<-> : 동치 (필요충분조건)",
      "괄호 ( ) 로 부분식을 묶음",
      "우선순위: ! > & > ^ > | > -> > <->",
    ],
    examples: "예시",
    classification: "분류",
    tautology: "항진식 (토톨로지) — 모든 할당에서 참",
    contradiction: "모순식 — 모든 할당에서 거짓",
    contingent: "우연식 — 참이 되는 할당과 거짓이 되는 할당이 있음",
    true: "T",
    false: "F",
    result: "결과",
    empty: "논리식을 입력하고 “진리표 생성”을 누르세요.",
  },
  "zh-Hans": {
    formula: "公式",
    placeholder: "(A & B) -> C",
    generate: "生成真值表",
    syntax: "语法",
    syntaxItems: [
      "变量：单个字母 A–Z（最多 6 个）",
      "& 或 &&：与 (AND)",
      "| 或 ||：或 (OR)",
      "! 或 ~：非 (NOT)",
      "^：异或 (XOR)",
      "->：蕴含",
      "<->：等价（当且仅当）",
      "括号 ( ) 对子公式分组",
      "优先级：! > & > ^ > | > -> > <->",
    ],
    examples: "示例",
    classification: "分类",
    tautology: "重言式 — 在所有赋值下都为真",
    contradiction: "矛盾式 — 在所有赋值下都为假",
    contingent: "偶然式 — 在某些赋值下为真，在另一些下为假",
    true: "T",
    false: "F",
    result: "结果",
    empty: "输入公式并点击“生成真值表”。",
  },
  "zh-Hant": {
    formula: "公式",
    placeholder: "(A & B) -> C",
    generate: "產生真值表",
    syntax: "語法",
    syntaxItems: [
      "變數：單個字母 A–Z（最多 6 個）",
      "& 或 &&：且 (AND)",
      "| 或 ||：或 (OR)",
      "! 或 ~：非 (NOT)",
      "^：互斥或 (XOR)",
      "->：蘊含",
      "<->：等價（若且唯若）",
      "括號 ( ) 將子公式分組",
      "優先順序：! > & > ^ > | > -> > <->",
    ],
    examples: "範例",
    classification: "分類",
    tautology: "恆真式 — 在所有賦值下都為真",
    contradiction: "矛盾式 — 在所有賦值下都為假",
    contingent: "偶然式 — 在某些賦值下為真，在另一些下為假",
    true: "T",
    false: "F",
    result: "結果",
    empty: "輸入公式並點擊「產生真值表」。",
  },
  hi: {
    formula: "सूत्र",
    placeholder: "(A & B) -> C",
    generate: "सत्यता सारणी बनाएँ",
    syntax: "वाक्यविन्यास",
    syntaxItems: [
      "चर: एकल अक्षर A–Z (अधिकतम 6)",
      "& या && : AND (और)",
      "| या || : OR (या)",
      "! या ~ : NOT (नहीं)",
      "^ : XOR (अपवर्जी या)",
      "-> : निहितार्थ",
      "<-> : तुल्यता (यदि और केवल यदि)",
      "कोष्ठक ( ) उप-सूत्रों को समूहित करते हैं",
      "वरीयता: ! > & > ^ > | > -> > <->",
    ],
    examples: "उदाहरण",
    classification: "वर्गीकरण",
    tautology: "सर्वसत्य — हर निर्धारण में सत्य",
    contradiction: "विरोधाभास — हर निर्धारण में असत्य",
    contingent: "आकस्मिक — कुछ निर्धारणों में सत्य, कुछ में असत्य",
    true: "T",
    false: "F",
    result: "परिणाम",
    empty: "सूत्र दर्ज करें और “सत्यता सारणी बनाएँ” दबाएँ।",
  },
  ar: {
    formula: "الصيغة",
    placeholder: "(A & B) -> C",
    generate: "إنشاء جدول الحقيقة",
    syntax: "الصياغة",
    syntaxItems: [
      "المتغيرات: أحرف مفردة A–Z (حتى 6)",
      "& أو && : AND (و)",
      "| أو || : OR (أو)",
      "! أو ~ : NOT (نفي)",
      "^ : XOR (أو الحصرية)",
      "-> : الاستلزام",
      "<-> : التكافؤ (إذا وفقط إذا)",
      "الأقواس ( ) تجمّع الصيغ الفرعية",
      "الأسبقية: ! > & > ^ > | > -> > <->",
    ],
    examples: "أمثلة",
    classification: "التصنيف",
    tautology: "تحصيل حاصل — صحيح في كل تعيين",
    contradiction: "تناقض — خاطئ في كل تعيين",
    contingent: "احتمالي — صحيح في بعض التعيينات وخاطئ في أخرى",
    true: "T",
    false: "F",
    result: "النتيجة",
    empty: "أدخل صيغة واضغط «إنشاء جدول الحقيقة».",
  },
  id: {
    formula: "Rumus",
    placeholder: "(A & B) -> C",
    generate: "Buat tabel kebenaran",
    syntax: "Sintaks",
    syntaxItems: [
      "Variabel: huruf tunggal A–Z (maksimal 6)",
      "& atau && : AND (dan)",
      "| atau || : OR (atau)",
      "! atau ~ : NOT (negasi)",
      "^ : XOR (atau eksklusif)",
      "-> : implikasi",
      "<-> : ekuivalensi (jika dan hanya jika)",
      "Tanda kurung ( ) mengelompokkan subrumus",
      "Preseden: ! > & > ^ > | > -> > <->",
    ],
    examples: "Contoh",
    classification: "Klasifikasi",
    tautology: "Tautologi — benar pada setiap penetapan",
    contradiction: "Kontradiksi — salah pada setiap penetapan",
    contingent: "Kontingen — benar pada beberapa penetapan, salah pada lainnya",
    true: "T",
    false: "F",
    result: "Hasil",
    empty: "Masukkan rumus dan tekan “Buat tabel kebenaran”.",
  },
} as const;

const EXAMPLES = ["(A & B) -> C", "A <-> !A | B"];

/**
 * Localized versions of the English error messages thrown by the shared
 * @yunedia packages, matched by pattern; interpolated values from the
 * original message are preserved via {0}, {1}, ... placeholders.
 * Unknown messages are returned unchanged.
 */
const PKG_ERRORS: { pattern: RegExp; text: Record<Locale, string> }[] = [
  {
    pattern: /^The formula contains no variables$/,
    text: {
      en: "The formula contains no variables",
      ja: "式に変数が含まれていません",
      es: "La fórmula no contiene variables",
      fr: "La formule ne contient aucune variable",
      de: "Die Formel enthält keine Variablen",
      "pt-BR": "A fórmula não contém variáveis",
      ko: "식에 변수가 없습니다",
      "zh-Hans": "公式中不包含变量",
      "zh-Hant": "公式中不包含變數",
      hi: "सूत्र में कोई चर नहीं है",
      ar: "لا تحتوي الصيغة على متغيرات",
      id: "Rumus tidak mengandung variabel",
    },
  },
  {
    pattern: /^At most 6 variables are supported$/,
    text: {
      en: "At most 6 variables are supported",
      ja: "変数は最大6つまで対応しています",
      es: "Se admiten como máximo 6 variables",
      fr: "6 variables maximum sont prises en charge",
      de: "Es werden höchstens 6 Variablen unterstützt",
      "pt-BR": "São suportadas no máximo 6 variáveis",
      ko: "변수는 최대 6개까지 지원됩니다",
      "zh-Hans": "最多支持 6 个变量",
      "zh-Hant": "最多支援 6 個變數",
      hi: "अधिकतम 6 चर समर्थित हैं",
      ar: "يتم دعم 6 متغيرات كحد أقصى",
      id: "Maksimal 6 variabel yang didukung",
    },
  },
  {
    pattern: /^Unexpected character in formula: (.*)$/,
    text: {
      en: "Unexpected character in formula: {0}",
      ja: "式に予期しない文字があります: {0}",
      es: "Carácter inesperado en la fórmula: {0}",
      fr: "Caractère inattendu dans la formule : {0}",
      de: "Unerwartetes Zeichen in der Formel: {0}",
      "pt-BR": "Caractere inesperado na fórmula: {0}",
      ko: "식에 예상치 못한 문자가 있습니다: {0}",
      "zh-Hans": "公式中有意外的字符：{0}",
      "zh-Hant": "公式中有意外的字元：{0}",
      hi: "सूत्र में अप्रत्याशित वर्ण: {0}",
      ar: "حرف غير متوقع في الصيغة: {0}",
      id: "Karakter tak terduga dalam rumus: {0}",
    },
  },
  {
    pattern: /^Unexpected end of formula$/,
    text: {
      en: "Unexpected end of formula",
      ja: "式が途中で終わっています",
      es: "Fin inesperado de la fórmula",
      fr: "Fin inattendue de la formule",
      de: "Unerwartetes Ende der Formel",
      "pt-BR": "Fim inesperado da fórmula",
      ko: "식이 예상치 못하게 끝났습니다",
      "zh-Hans": "公式意外结束",
      "zh-Hant": "公式意外結束",
      hi: "सूत्र का अप्रत्याशित अंत",
      ar: "نهاية غير متوقعة للصيغة",
      id: "Akhir rumus yang tidak terduga",
    },
  },
  {
    pattern: /^Unknown variable: (.*)$/,
    text: {
      en: "Unknown variable: {0}",
      ja: "未知の変数です: {0}",
      es: "Variable desconocida: {0}",
      fr: "Variable inconnue : {0}",
      de: "Unbekannte Variable: {0}",
      "pt-BR": "Variável desconhecida: {0}",
      ko: "알 수 없는 변수입니다: {0}",
      "zh-Hans": "未知变量：{0}",
      "zh-Hant": "未知變數：{0}",
      hi: "अज्ञात चर: {0}",
      ar: "متغير غير معروف: {0}",
      id: "Variabel tidak dikenal: {0}",
    },
  },
  {
    pattern: /^Missing closing parenthesis$/,
    text: {
      en: "Missing closing parenthesis",
      ja: "閉じ括弧がありません",
      es: "Falta el paréntesis de cierre",
      fr: "Parenthèse fermante manquante",
      de: "Schließende Klammer fehlt",
      "pt-BR": "Falta o parêntese de fechamento",
      ko: "닫는 괄호가 없습니다",
      "zh-Hans": "缺少右括号",
      "zh-Hant": "缺少右括號",
      hi: "बंद कोष्ठक गायब है",
      ar: "قوس الإغلاق مفقود",
      id: "Kurung tutup hilang",
    },
  },
  {
    pattern: /^Unexpected token: (.*)$/,
    text: {
      en: "Unexpected token: {0}",
      ja: "予期しないトークンです: {0}",
      es: "Token inesperado: {0}",
      fr: "Jeton inattendu : {0}",
      de: "Unerwartetes Token: {0}",
      "pt-BR": "Token inesperado: {0}",
      ko: "예상치 못한 토큰입니다: {0}",
      "zh-Hans": "意外的标记：{0}",
      "zh-Hant": "意外的記號：{0}",
      hi: "अप्रत्याशित टोकन: {0}",
      ar: "رمز غير متوقع: {0}",
      id: "Token tidak terduga: {0}",
    },
  },
  {
    pattern: /^Could not parse the whole formula$/,
    text: {
      en: "Could not parse the whole formula",
      ja: "式全体を解析できませんでした",
      es: "No se pudo analizar la fórmula completa",
      fr: "Impossible d'analyser la formule entière",
      de: "Die gesamte Formel konnte nicht analysiert werden",
      "pt-BR": "Não foi possível analisar a fórmula inteira",
      ko: "식 전체를 해석할 수 없습니다",
      "zh-Hans": "无法解析整个公式",
      "zh-Hant": "無法解析整個公式",
      hi: "पूरे सूत्र का विश्लेषण नहीं किया जा सका",
      ar: "تعذر تحليل الصيغة بالكامل",
      id: "Tidak dapat mengurai seluruh rumus",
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

export default function TruthTable({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [formula, setFormula] = useState("(A & B) -> C");
  const [submitted, setSubmitted] = useState("(A & B) -> C");

  const outcome = useMemo(() => {
    if (submitted.trim() === "") {
      return { table: null as TruthTableData | null, error: null as string | null };
    }
    try {
      return { table: evaluateLogic(submitted), error: null };
    } catch (e) {
      return { table: null, error: e instanceof Error ? localizePkgError(e.message, locale) : String(e) };
    }
  }, [submitted, locale]);

  const classification = useMemo(() => {
    if (!outcome.table) return null;
    const results = outcome.table.rows.map((r) => r.result);
    if (results.every(Boolean)) return s.tautology;
    if (results.every((r) => !r)) return s.contradiction;
    return s.contingent;
  }, [outcome.table, s]);

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitted(formula);
        }}
      >
        <label className="yt-label" htmlFor="tt-formula">
          {s.formula}
        </label>
        <div className="yt-row">
          <input
            id="tt-formula"
            className="yt-input"
            type="text"
            value={formula}
            placeholder={s.placeholder}
            onChange={(e) => setFormula(e.target.value)}
            spellCheck={false}
            style={{ flex: "1 1 280px", fontFamily: "var(--yt-font-mono)" }}
          />
          <button type="submit" className="yt-btn yt-btn-primary">
            {s.generate}
          </button>
        </div>
      </form>

      <div className="yt-row" style={{ marginTop: "10px", flexWrap: "wrap" }}>
        <span className="yt-muted">{s.examples}:</span>
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            className="yt-btn"
            style={{ fontFamily: "var(--yt-font-mono)" }}
            onClick={() => {
              setFormula(ex);
              setSubmitted(ex);
            }}
          >
            {ex}
          </button>
        ))}
      </div>

      <details style={{ marginTop: "12px" }}>
        <summary>{s.syntax}</summary>
        <ul style={{ marginTop: "6px" }}>
          {s.syntaxItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </details>

      {outcome.error ? (
        <p className="yt-error" role="alert" style={{ marginTop: "14px" }}>
          {outcome.error}
        </p>
      ) : outcome.table ? (
        <div style={{ marginTop: "14px" }}>
          <p>
            <strong>{s.classification}:</strong> {classification}
          </p>
          <div style={{ overflowX: "auto" }}>
            <table className="yt-table" style={{ width: "auto" }}>
              <thead>
                <tr>
                  {outcome.table.variables.map((v) => (
                    <th key={v}>{v}</th>
                  ))}
                  <th>{s.result}</th>
                </tr>
              </thead>
              <tbody>
                {outcome.table.rows.map((row, i) => (
                  <tr key={i}>
                    {row.assignment.map((value, j) => (
                      <td key={j}>{value ? s.true : s.false}</td>
                    ))}
                    <td>
                      <strong>{row.result ? s.true : s.false}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <p className="yt-muted" style={{ marginTop: "14px" }}>
          {s.empty}
        </p>
      )}
    </div>
  );
}
