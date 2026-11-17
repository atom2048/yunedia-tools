import { useEffect, useState } from "react";
import { usePersistentState } from "@yunedia/state/react";
import Ajv, { type ErrorObject } from "ajv";
import { readHandoff } from "@yunedia/ui/handoff";
import type { Locale } from "@yunedia/i18n";

const dict = {
  en: {
    schema: "JSON Schema",
    data: "JSON data",
    validate: "Validate",
    valid: "The data is valid against the schema.",
    invalid: "The data does not match the schema:",
    schemaInvalid: "The schema itself is invalid:",
    jsonError: "JSON parse error",
    inSchema: "in the schema",
    inData: "in the data",
    personExample: "Example: person",
    productExample: "Example: product",
    pathRoot: "(root)",
  },
  ja: {
    schema: "JSON Schema",
    data: "JSONデータ",
    validate: "検証",
    valid: "データはスキーマに適合しています。",
    invalid: "データがスキーマに適合しません:",
    schemaInvalid: "スキーマ自体が無効です:",
    jsonError: "JSONの解析エラー",
    inSchema: "（スキーマ側）",
    inData: "（データ側）",
    personExample: "例：人物",
    productExample: "例：商品",
    pathRoot: "（ルート）",
  },
  es: {
    schema: "JSON Schema",
    data: "Datos JSON",
    validate: "Validar",
    valid: "Los datos son válidos según el esquema.",
    invalid: "Los datos no coinciden con el esquema:",
    schemaInvalid: "El propio esquema no es válido:",
    jsonError: "Error de análisis de JSON",
    inSchema: "en el esquema",
    inData: "en los datos",
    personExample: "Ejemplo: persona",
    productExample: "Ejemplo: producto",
    pathRoot: "(raíz)",
  },
  fr: {
    schema: "JSON Schema",
    data: "Données JSON",
    validate: "Valider",
    valid: "Les données sont conformes au schéma.",
    invalid: "Les données ne correspondent pas au schéma :",
    schemaInvalid: "Le schéma lui-même est invalide :",
    jsonError: "Erreur d'analyse JSON",
    inSchema: "dans le schéma",
    inData: "dans les données",
    personExample: "Exemple : personne",
    productExample: "Exemple : produit",
    pathRoot: "(racine)",
  },
  de: {
    schema: "JSON Schema",
    data: "JSON-Daten",
    validate: "Prüfen",
    valid: "Die Daten entsprechen dem Schema.",
    invalid: "Die Daten entsprechen nicht dem Schema:",
    schemaInvalid: "Das Schema selbst ist ungültig:",
    jsonError: "JSON-Parsing-Fehler",
    inSchema: "im Schema",
    inData: "in den Daten",
    personExample: "Beispiel: Person",
    productExample: "Beispiel: Produkt",
    pathRoot: "(Stamm)",
  },
  "pt-BR": {
    schema: "JSON Schema",
    data: "Dados JSON",
    validate: "Validar",
    valid: "Os dados são válidos em relação ao esquema.",
    invalid: "Os dados não correspondem ao esquema:",
    schemaInvalid: "O próprio esquema é inválido:",
    jsonError: "Erro de análise de JSON",
    inSchema: "no esquema",
    inData: "nos dados",
    personExample: "Exemplo: pessoa",
    productExample: "Exemplo: produto",
    pathRoot: "(raiz)",
  },
  ko: {
    schema: "JSON Schema",
    data: "JSON 데이터",
    validate: "검증",
    valid: "데이터가 스키마에 적합합니다.",
    invalid: "데이터가 스키마에 적합하지 않습니다:",
    schemaInvalid: "스키마 자체가 유효하지 않습니다:",
    jsonError: "JSON 구문 분석 오류",
    inSchema: "(스키마 쪽)",
    inData: "(데이터 쪽)",
    personExample: "예: 인물",
    productExample: "예: 상품",
    pathRoot: "(루트)",
  },
  "zh-Hans": {
    schema: "JSON Schema",
    data: "JSON 数据",
    validate: "验证",
    valid: "数据符合架构。",
    invalid: "数据不符合架构：",
    schemaInvalid: "架构本身无效：",
    jsonError: "JSON 解析错误",
    inSchema: "（架构中）",
    inData: "（数据中）",
    personExample: "示例：人物",
    productExample: "示例：商品",
    pathRoot: "（根）",
  },
  "zh-Hant": {
    schema: "JSON Schema",
    data: "JSON 資料",
    validate: "驗證",
    valid: "資料符合架構。",
    invalid: "資料不符合架構：",
    schemaInvalid: "架構本身無效：",
    jsonError: "JSON 解析錯誤",
    inSchema: "（架構中）",
    inData: "（資料中）",
    personExample: "範例：人物",
    productExample: "範例：商品",
    pathRoot: "（根）",
  },
  hi: {
    schema: "JSON Schema",
    data: "JSON डेटा",
    validate: "सत्यापित करें",
    valid: "डेटा स्कीमा के अनुरूप है।",
    invalid: "डेटा स्कीमा से मेल नहीं खाता:",
    schemaInvalid: "स्कीमा स्वयं अमान्य है:",
    jsonError: "JSON पार्स त्रुटि",
    inSchema: "स्कीमा में",
    inData: "डेटा में",
    personExample: "उदाहरण: व्यक्ति",
    productExample: "उदाहरण: उत्पाद",
    pathRoot: "(मूल)",
  },
  ar: {
    schema: "JSON Schema",
    data: "بيانات JSON",
    validate: "التحقق",
    valid: "البيانات صالحة وفقًا للمخطط.",
    invalid: "البيانات لا تطابق المخطط:",
    schemaInvalid: "المخطط نفسه غير صالح:",
    jsonError: "خطأ في تحليل JSON",
    inSchema: "في المخطط",
    inData: "في البيانات",
    personExample: "مثال: شخص",
    productExample: "مثال: منتج",
    pathRoot: "(الجذر)",
  },
  id: {
    schema: "JSON Schema",
    data: "Data JSON",
    validate: "Validasi",
    valid: "Data valid terhadap skema.",
    invalid: "Data tidak sesuai dengan skema:",
    schemaInvalid: "Skema itu sendiri tidak valid:",
    jsonError: "Kesalahan penguraian JSON",
    inSchema: "di skema",
    inData: "di data",
    personExample: "Contoh: orang",
    productExample: "Contoh: produk",
    pathRoot: "(akar)",
  },
} as const;

const PERSON_SCHEMA = {
  $schema: "http://json-schema.org/draft-07/schema#",
  type: "object",
  properties: {
    name: { type: "string", minLength: 1 },
    age: { type: "integer", minimum: 0 },
    email: { type: "string", format: "email" },
    tags: { type: "array", items: { type: "string" } },
  },
  required: ["name", "age"],
  additionalProperties: false,
};

const PERSON_DATA = {
  name: "Aki",
  age: 28,
  email: "aki@example.com",
  tags: ["developer"],
};

const PRODUCT_SCHEMA = {
  $schema: "http://json-schema.org/draft-07/schema#",
  type: "object",
  properties: {
    id: { type: "string", pattern: "^SKU-[0-9]+$" },
    price: { type: "number", exclusiveMinimum: 0 },
    inStock: { type: "boolean" },
    rating: { type: "number", minimum: 0, maximum: 5 },
  },
  required: ["id", "price", "inStock"],
};

const PRODUCT_DATA = {
  id: "SKU-1024",
  price: 3980,
  inStock: true,
  rating: 4.5,
};

interface Problem {
  path: string;
  message: string;
}

export default function JsonSchemaTool({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [schema, setSchema] = usePersistentState("json-schema", "schema", () => JSON.stringify(PERSON_SCHEMA, null, 2), { backend: "session" });
  const [data, setData] = usePersistentState("json-schema", "data", () => JSON.stringify(PERSON_DATA, null, 2), { backend: "session" });
  // A JSON text handed off from another tool (URL fragment) lands in the
  // data field and wins over the session-saved draft; after taking it
  // in, normal session saving applies.
  useEffect(() => {
    const handed = readHandoff();
    if (handed !== null) setData(handed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [problems, setProblems] = useState<Problem[] | null>(null);
  const [fatal, setFatal] = useState<string | null>(null);
  const [valid, setValid] = useState(false);

  const loadExample = (which: "person" | "product") => {
    setSchema(JSON.stringify(which === "person" ? PERSON_SCHEMA : PRODUCT_SCHEMA, null, 2));
    setData(JSON.stringify(which === "person" ? PERSON_DATA : PRODUCT_DATA, null, 2));
    setProblems(null);
    setFatal(null);
    setValid(false);
  };

  const onValidate = () => {
    setProblems(null);
    setFatal(null);
    setValid(false);
    let schemaObj: unknown;
    let dataObj: unknown;
    try {
      schemaObj = JSON.parse(schema);
    } catch (e) {
      setFatal(`${s.jsonError} ${s.inSchema}: ${e instanceof Error ? e.message : String(e)}`);
      return;
    }
    try {
      dataObj = JSON.parse(data);
    } catch (e) {
      setFatal(`${s.jsonError} ${s.inData}: ${e instanceof Error ? e.message : String(e)}`);
      return;
    }
    const ajv = new Ajv({ allErrors: true });
    if (!ajv.validateSchema(schemaObj as object)) {
      const errs = (ajv.errors ?? []).map((err: ErrorObject) => ({
        path: err.instancePath || s.pathRoot,
        message: err.message ?? "error",
      }));
      setFatal(s.schemaInvalid);
      setProblems(errs);
      return;
    }
    let validateFn;
    try {
      validateFn = ajv.compile(schemaObj as object);
    } catch (e) {
      setFatal(`${s.schemaInvalid} ${e instanceof Error ? e.message : String(e)}`);
      return;
    }
    const ok = validateFn(dataObj);
    if (ok) {
      setValid(true);
    } else {
      setProblems(
        (validateFn.errors ?? []).map((err: ErrorObject) => ({
          path: err.instancePath || s.pathRoot,
          message: `${err.message ?? "error"} (${err.schemaPath})`,
        })),
      );
    }
  };

  return (
    <div className="yt-editor">
      <div className="yt-editor-toolbar">
        <button type="button" className="yt-btn" onClick={() => loadExample("person")}>
          {s.personExample}
        </button>
        <button type="button" className="yt-btn" onClick={() => loadExample("product")}>
          {s.productExample}
        </button>
        <button type="button" className="yt-btn yt-btn-primary" onClick={onValidate}>
          {s.validate}
        </button>
      </div>
      <div className="yt-editor-panes">
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="schema-input">
            {s.schema}
          </label>
          <textarea
            id="schema-input"
            className="yt-textarea yt-code"
            rows={12}
            value={schema}
            onChange={(e) => setSchema(e.target.value)}
            spellCheck={false}
          />
        </div>
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="schema-data">
            {s.data}
          </label>
          <textarea
            id="schema-data"
            className="yt-textarea yt-code"
            rows={8}
            value={data}
            onChange={(e) => setData(e.target.value)}
            spellCheck={false}
          />
        </div>
      </div>
      {fatal && (
        <p className="yt-error" role="alert">
          {fatal}
        </p>
      )}
      {valid && <p role="status">{s.valid}</p>}
      {problems && problems.length > 0 && (
        <div>
          <p className="yt-error" role="alert">
            {s.invalid}
          </p>
          <ul>
            {problems.map((p, i) => (
              <li key={i}>
                <code>{p.path}</code> — {p.message}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
