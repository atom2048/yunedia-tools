import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";

/* ------------------------- Safe expression parser ------------------------- */
/* Grammar:
 *   expr    := term (("+" | "-") term)*
 *   term    := power (("*" | "/") power | power)*     (juxtaposition = ×)
 *   power   := unary ("^" power)?
 *   unary   := ("-" | "+") unary | primary
 *   primary := number | "x" | "pi" | "e" | func "(" expr ")" | "(" expr ")"
 * No eval / Function constructor is used anywhere.
 */

type Node =
  | { kind: "num"; value: number }
  | { kind: "var" }
  | { kind: "neg"; arg: Node }
  | { kind: "bin"; op: "+" | "-" | "*" | "/" | "^"; left: Node; right: Node }
  | { kind: "func"; name: string; arg: Node };

const FUNCTIONS: Record<string, (v: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  exp: Math.exp,
  log: Math.log,
  sqrt: Math.sqrt,
  abs: Math.abs,
};

const PERR = {
  en: {
    invalidNumber: (raw: string) => `Invalid number: ${raw}`,
    unexpectedChar: (ch: string) => `Unexpected character: ${ch}`,
    empty: "Empty expression",
    unexpectedEnd: "Unexpected end of expression",
    expectedParenAfter: (name: string) => `Expected ( after ${name}`,
    missingParen: "Missing closing parenthesis",
    unknownName: (name: string) => `Unknown name: ${name}`,
    unexpectedToken: (v: string) => `Unexpected token: ${v}`,
    whole: "Could not parse the whole expression",
  },
  ja: {
    invalidNumber: (raw: string) => `無効な数値: ${raw}`,
    unexpectedChar: (ch: string) => `予期しない文字: ${ch}`,
    empty: "式が空です",
    unexpectedEnd: "式が途中で終わっています",
    expectedParenAfter: (name: string) => `${name} の後に ( が必要です`,
    missingParen: "閉じ括弧がありません",
    unknownName: (name: string) => `不明な名前: ${name}`,
    unexpectedToken: (v: string) => `予期しないトークン: ${v}`,
    whole: "式全体を解釈できませんでした",
  },
  es: {
    invalidNumber: (raw: string) => `Número no válido: ${raw}`,
    unexpectedChar: (ch: string) => `Carácter inesperado: ${ch}`,
    empty: "Expresión vacía",
    unexpectedEnd: "Fin inesperado de la expresión",
    expectedParenAfter: (name: string) => `Se esperaba ( después de ${name}`,
    missingParen: "Falta el paréntesis de cierre",
    unknownName: (name: string) => `Nombre desconocido: ${name}`,
    unexpectedToken: (v: string) => `Token inesperado: ${v}`,
    whole: "No se pudo interpretar toda la expresión",
  },
  fr: {
    invalidNumber: (raw: string) => `Nombre invalide : ${raw}`,
    unexpectedChar: (ch: string) => `Caractère inattendu : ${ch}`,
    empty: "Expression vide",
    unexpectedEnd: "Fin inattendue de l'expression",
    expectedParenAfter: (name: string) => `( attendu après ${name}`,
    missingParen: "Parenthèse fermante manquante",
    unknownName: (name: string) => `Nom inconnu : ${name}`,
    unexpectedToken: (v: string) => `Jeton inattendu : ${v}`,
    whole: "Impossible d'interpréter toute l'expression",
  },
  de: {
    invalidNumber: (raw: string) => `Ungültige Zahl: ${raw}`,
    unexpectedChar: (ch: string) => `Unerwartetes Zeichen: ${ch}`,
    empty: "Leerer Ausdruck",
    unexpectedEnd: "Unerwartetes Ende des Ausdrucks",
    expectedParenAfter: (name: string) => `( nach ${name} erwartet`,
    missingParen: "Schließende Klammer fehlt",
    unknownName: (name: string) => `Unbekannter Name: ${name}`,
    unexpectedToken: (v: string) => `Unerwartetes Token: ${v}`,
    whole: "Der gesamte Ausdruck konnte nicht interpretiert werden",
  },
  "pt-BR": {
    invalidNumber: (raw: string) => `Número inválido: ${raw}`,
    unexpectedChar: (ch: string) => `Caractere inesperado: ${ch}`,
    empty: "Expressão vazia",
    unexpectedEnd: "Fim inesperado da expressão",
    expectedParenAfter: (name: string) => `Esperado ( após ${name}`,
    missingParen: "Parêntese de fechamento ausente",
    unknownName: (name: string) => `Nome desconhecido: ${name}`,
    unexpectedToken: (v: string) => `Token inesperado: ${v}`,
    whole: "Não foi possível interpretar toda a expressão",
  },
  ko: {
    invalidNumber: (raw: string) => `잘못된 숫자: ${raw}`,
    unexpectedChar: (ch: string) => `예상치 못한 문자: ${ch}`,
    empty: "빈 식입니다",
    unexpectedEnd: "식이 예상치 못하게 끝났습니다",
    expectedParenAfter: (name: string) => `${name} 뒤에 (가 필요합니다`,
    missingParen: "닫는 괄호가 없습니다",
    unknownName: (name: string) => `알 수 없는 이름: ${name}`,
    unexpectedToken: (v: string) => `예상치 못한 토큰: ${v}`,
    whole: "식 전체를 해석할 수 없습니다",
  },
  "zh-Hans": {
    invalidNumber: (raw: string) => `无效数字：${raw}`,
    unexpectedChar: (ch: string) => `意外字符：${ch}`,
    empty: "表达式为空",
    unexpectedEnd: "表达式意外结束",
    expectedParenAfter: (name: string) => `${name} 后应有 (`,
    missingParen: "缺少右括号",
    unknownName: (name: string) => `未知名称：${name}`,
    unexpectedToken: (v: string) => `意外标记：${v}`,
    whole: "无法解析整个表达式",
  },
  "zh-Hant": {
    invalidNumber: (raw: string) => `無效數字：${raw}`,
    unexpectedChar: (ch: string) => `意外字元：${ch}`,
    empty: "運算式為空",
    unexpectedEnd: "運算式意外結束",
    expectedParenAfter: (name: string) => `${name} 後應有 (`,
    missingParen: "缺少右括號",
    unknownName: (name: string) => `未知名稱：${name}`,
    unexpectedToken: (v: string) => `意外記號：${v}`,
    whole: "無法解析整個運算式",
  },
  hi: {
    invalidNumber: (raw: string) => `अमान्य संख्या: ${raw}`,
    unexpectedChar: (ch: string) => `अप्रत्याशित वर्ण: ${ch}`,
    empty: "खाली व्यंजक",
    unexpectedEnd: "व्यंजक का अप्रत्याशित अंत",
    expectedParenAfter: (name: string) => `${name} के बाद ( अपेक्षित है`,
    missingParen: "बंद कोष्ठक गायब है",
    unknownName: (name: string) => `अज्ञात नाम: ${name}`,
    unexpectedToken: (v: string) => `अप्रत्याशित टोकन: ${v}`,
    whole: "पूरे व्यंजक को पार्स नहीं किया जा सका",
  },
  ar: {
    invalidNumber: (raw: string) => `رقم غير صالح: ${raw}`,
    unexpectedChar: (ch: string) => `حرف غير متوقع: ${ch}`,
    empty: "تعبير فارغ",
    unexpectedEnd: "نهاية غير متوقعة للتعبير",
    expectedParenAfter: (name: string) => `يُتوقع ( بعد ${name}`,
    missingParen: "قوس الإغلاق مفقود",
    unknownName: (name: string) => `اسم غير معروف: ${name}`,
    unexpectedToken: (v: string) => `رمز غير متوقع: ${v}`,
    whole: "تعذر تحليل التعبير بالكامل",
  },
  id: {
    invalidNumber: (raw: string) => `Angka tidak valid: ${raw}`,
    unexpectedChar: (ch: string) => `Karakter tak terduga: ${ch}`,
    empty: "Ekspresi kosong",
    unexpectedEnd: "Akhir ekspresi yang tak terduga",
    expectedParenAfter: (name: string) => `Diharapkan ( setelah ${name}`,
    missingParen: "Kurung tutup hilang",
    unknownName: (name: string) => `Nama tidak dikenal: ${name}`,
    unexpectedToken: (v: string) => `Token tak terduga: ${v}`,
    whole: "Tidak dapat menguraikan seluruh ekspresi",
  },
} as const;

type ParseErrors = (typeof PERR)["en"];

type Token =
  | { type: "num"; value: number }
  | { type: "ident"; name: string }
  | { type: "op"; value: string };

function tokenize(input: string, err: ParseErrors): Token[] {
  const tokens: Token[] = [];
  const text = input.replace(/\s+/g, "");
  let i = 0;
  while (i < text.length) {
    const ch = text[i] as string;
    if (/[0-9.]/.test(ch)) {
      let j = i;
      while (j < text.length && /[0-9.]/.test(text[j] as string)) j++;
      const raw = text.slice(i, j);
      const value = Number(raw);
      if (!Number.isFinite(value)) throw new Error(err.invalidNumber(raw));
      tokens.push({ type: "num", value });
      i = j;
    } else if (/[a-zA-Z]/.test(ch)) {
      let j = i;
      while (j < text.length && /[a-zA-Z]/.test(text[j] as string)) j++;
      tokens.push({ type: "ident", name: text.slice(i, j).toLowerCase() });
      i = j;
    } else if ("+-*/^()".includes(ch)) {
      tokens.push({ type: "op", value: ch });
      i++;
    } else {
      throw new Error(err.unexpectedChar(ch));
    }
  }
  return tokens;
}

function parseExpression(input: string, err: ParseErrors): Node {
  const tokens = tokenize(input, err);
  if (tokens.length === 0) throw new Error(err.empty);
  let pos = 0;
  const peek = () => tokens[pos];
  const isOp = (t: Token | undefined, v: string) =>
    t !== undefined && t.type === "op" && t.value === v;

  const parseExpr = (): Node => {
    let left = parseTerm();
    for (;;) {
      const t = peek();
      if (isOp(t, "+") || isOp(t, "-")) {
        pos++;
        const right = parseTerm();
        left = {
          kind: "bin",
          op: (t as { value: string }).value as "+" | "-",
          left,
          right,
        };
      } else return left;
    }
  };

  const startsPrimary = (t: Token | undefined): boolean =>
    t !== undefined &&
    (t.type === "num" || t.type === "ident" || isOp(t, "("));

  const parseTerm = (): Node => {
    let left = parsePower();
    for (;;) {
      const t = peek();
      if (isOp(t, "*") || isOp(t, "/")) {
        pos++;
        const right = parsePower();
        left = {
          kind: "bin",
          op: (t as { value: string }).value as "*" | "/",
          left,
          right,
        };
      } else if (startsPrimary(t)) {
        // Implicit multiplication: 2x, 2(x+1), (x+1)(x-1), x sin(x)
        const right = parsePower();
        left = { kind: "bin", op: "*", left, right };
      } else return left;
    }
  };

  const parsePower = (): Node => {
    const base = parseUnary();
    if (isOp(peek(), "^")) {
      pos++;
      const exponent = parsePower();
      return { kind: "bin", op: "^", left: base, right: exponent };
    }
    return base;
  };

  const parseUnary = (): Node => {
    const t = peek();
    if (isOp(t, "-")) {
      pos++;
      return { kind: "neg", arg: parseUnary() };
    }
    if (isOp(t, "+")) {
      pos++;
      return parseUnary();
    }
    return parsePrimary();
  };

  const parsePrimary = (): Node => {
    const t = tokens[pos++];
    if (!t) throw new Error(err.unexpectedEnd);
    if (t.type === "num") return { kind: "num", value: t.value };
    if (t.type === "ident") {
      if (t.name === "x") return { kind: "var" };
      if (t.name === "pi") return { kind: "num", value: Math.PI };
      if (t.name === "e") return { kind: "num", value: Math.E };
      if (t.name in FUNCTIONS) {
        if (!isOp(peek(), "(")) throw new Error(err.expectedParenAfter(t.name));
        pos++;
        const arg = parseExpr();
        if (!isOp(peek(), ")")) throw new Error(err.missingParen);
        pos++;
        return { kind: "func", name: t.name, arg };
      }
      throw new Error(err.unknownName(t.name));
    }
    if (isOp(t, "(")) {
      const inner = parseExpr();
      if (!isOp(peek(), ")")) throw new Error(err.missingParen);
      pos++;
      return inner;
    }
    throw new Error(err.unexpectedToken(t.type === "op" ? t.value : "?"));
  };

  const root = parseExpr();
  if (pos !== tokens.length) throw new Error(err.whole);
  return root;
}

function evaluate(node: Node, x: number): number {
  switch (node.kind) {
    case "num":
      return node.value;
    case "var":
      return x;
    case "neg":
      return -evaluate(node.arg, x);
    case "func":
      return (FUNCTIONS[node.name] as (v: number) => number)(evaluate(node.arg, x));
    case "bin": {
      const l = evaluate(node.left, x);
      const r = evaluate(node.right, x);
      switch (node.op) {
        case "+":
          return l + r;
        case "-":
          return l - r;
        case "*":
          return l * r;
        case "/":
          return l / r;
        case "^":
          return Math.pow(l, r);
      }
    }
  }
}

/* ---------------------------------- UI ------------------------------------ */

const STR = {
  en: {
    functionLabel: "f(x) =",
    function2Label: "g(x) =",
    function3Label: "h(x) =",
    xMin: "x min",
    xMax: "x max",
    redraw: "Redraw",
    syntaxHelp:
      "Operators + − * / ^ and parentheses. Functions: sin cos tan asin acos atan exp log sqrt abs. Constants: pi, e. Implicit multiplication works: 2x, 2(x+1). log is the natural logarithm.",
    valueTable: "Values at integer x",
    rangeError: "x min must be smaller than x max.",
    parseError: "Could not parse:",
    empty: "Enter at least one function.",
  },
  ja: {
    functionLabel: "f(x) =",
    function2Label: "g(x) =",
    function3Label: "h(x) =",
    xMin: "x の最小",
    xMax: "x の最大",
    redraw: "再描画",
    syntaxHelp:
      "演算子 + − * / ^ と括弧が使えます。関数：sin cos tan asin acos atan exp log sqrt abs。定数：pi、e。2x や 2(x+1) のような暗黙の乗算も使えます。log は自然対数です。",
    valueTable: "整数 x での値",
    rangeError: "x の最小は最大より小さくしてください。",
    parseError: "解釈できませんでした：",
    empty: "関数を1つ以上入力してください。",
  },
  es: {
    functionLabel: "f(x) =",
    function2Label: "g(x) =",
    function3Label: "h(x) =",
    xMin: "x mín.",
    xMax: "x máx.",
    redraw: "Redibujar",
    syntaxHelp: "Operadores + − * / ^ y paréntesis. Funciones: sin cos tan asin acos atan exp log sqrt abs. Constantes: pi, e. La multiplicación implícita funciona: 2x, 2(x+1). log es el logaritmo natural.",
    valueTable: "Valores en x entero",
    rangeError: "x mín. debe ser menor que x máx.",
    parseError: "No se pudo interpretar:",
    empty: "Introduce al menos una función.",
  },
  fr: {
    functionLabel: "f(x) =",
    function2Label: "g(x) =",
    function3Label: "h(x) =",
    xMin: "x min",
    xMax: "x max",
    redraw: "Redessiner",
    syntaxHelp: "Opérateurs + − * / ^ et parenthèses. Fonctions : sin cos tan asin acos atan exp log sqrt abs. Constantes : pi, e. La multiplication implicite fonctionne : 2x, 2(x+1). log est le logarithme naturel.",
    valueTable: "Valeurs pour x entier",
    rangeError: "x min doit être inférieur à x max.",
    parseError: "Interprétation impossible :",
    empty: "Saisissez au moins une fonction.",
  },
  de: {
    functionLabel: "f(x) =",
    function2Label: "g(x) =",
    function3Label: "h(x) =",
    xMin: "x-Minimum",
    xMax: "x-Maximum",
    redraw: "Neu zeichnen",
    syntaxHelp: "Operatoren + − * / ^ und Klammern. Funktionen: sin cos tan asin acos atan exp log sqrt abs. Konstanten: pi, e. Implizite Multiplikation funktioniert: 2x, 2(x+1). log ist der natürliche Logarithmus.",
    valueTable: "Werte bei ganzzahligem x",
    rangeError: "x-Minimum muss kleiner als x-Maximum sein.",
    parseError: "Konnte nicht interpretiert werden:",
    empty: "Gib mindestens eine Funktion ein.",
  },
  "pt-BR": {
    functionLabel: "f(x) =",
    function2Label: "g(x) =",
    function3Label: "h(x) =",
    xMin: "x mín.",
    xMax: "x máx.",
    redraw: "Redesenhar",
    syntaxHelp: "Operadores + − * / ^ e parênteses. Funções: sin cos tan asin acos atan exp log sqrt abs. Constantes: pi, e. A multiplicação implícita funciona: 2x, 2(x+1). log é o logaritmo natural.",
    valueTable: "Valores em x inteiro",
    rangeError: "x mín. deve ser menor que x máx.",
    parseError: "Não foi possível interpretar:",
    empty: "Digite pelo menos uma função.",
  },
  ko: {
    functionLabel: "f(x) =",
    function2Label: "g(x) =",
    function3Label: "h(x) =",
    xMin: "x 최소",
    xMax: "x 최대",
    redraw: "다시 그리기",
    syntaxHelp: "연산자 + − * / ^와 괄호를 사용할 수 있습니다. 함수: sin cos tan asin acos atan exp log sqrt abs. 상수: pi, e. 2x, 2(x+1)과 같은 암시적 곱셈도 사용할 수 있습니다. log는 자연로그입니다.",
    valueTable: "정수 x에서의 값",
    rangeError: "x 최소값은 최대값보다 작아야 합니다.",
    parseError: "해석할 수 없습니다:",
    empty: "함수를 하나 이상 입력하세요.",
  },
  "zh-Hans": {
    functionLabel: "f(x) =",
    function2Label: "g(x) =",
    function3Label: "h(x) =",
    xMin: "x 最小值",
    xMax: "x 最大值",
    redraw: "重新绘制",
    syntaxHelp: "运算符 + − * / ^ 和括号。函数：sin cos tan asin acos atan exp log sqrt abs。常数：pi、e。支持隐式乘法：2x、2(x+1)。log 是自然对数。",
    valueTable: "整数 x 处的值",
    rangeError: "x 最小值必须小于 x 最大值。",
    parseError: "无法解析：",
    empty: "请至少输入一个函数。",
  },
  "zh-Hant": {
    functionLabel: "f(x) =",
    function2Label: "g(x) =",
    function3Label: "h(x) =",
    xMin: "x 最小值",
    xMax: "x 最大值",
    redraw: "重新繪製",
    syntaxHelp: "運算子 + − * / ^ 和括號。函數：sin cos tan asin acos atan exp log sqrt abs。常數：pi、e。支援隱式乘法：2x、2(x+1)。log 是自然對數。",
    valueTable: "整數 x 處的值",
    rangeError: "x 最小值必須小於 x 最大值。",
    parseError: "無法解析：",
    empty: "請至少輸入一個函數。",
  },
  hi: {
    functionLabel: "f(x) =",
    function2Label: "g(x) =",
    function3Label: "h(x) =",
    xMin: "x न्यूनतम",
    xMax: "x अधिकतम",
    redraw: "फिर से बनाएँ",
    syntaxHelp: "संक्रियाएँ + − * / ^ और कोष्ठक। फलन: sin cos tan asin acos atan exp log sqrt abs। स्थिरांक: pi, e। अंतर्निहित गुणा काम करता है: 2x, 2(x+1)। log प्राकृतिक लघुगणक है।",
    valueTable: "पूर्णांक x पर मान",
    rangeError: "x न्यूनतम, x अधिकतम से छोटा होना चाहिए।",
    parseError: "पार्स नहीं हो सका:",
    empty: "कम से कम एक फलन दर्ज करें।",
  },
  ar: {
    functionLabel: "f(x) =",
    function2Label: "g(x) =",
    function3Label: "h(x) =",
    xMin: "الحد الأدنى لـ x",
    xMax: "الحد الأقصى لـ x",
    redraw: "إعادة الرسم",
    syntaxHelp: "العوامل + − * / ^ والأقواس. الدوال: sin cos tan asin acos atan exp log sqrt abs. الثوابت: pi، e. يعمل الضرب الضمني: 2x، 2(x+1). log هو اللوغاريتم الطبيعي.",
    valueTable: "القيم عند x صحيح",
    rangeError: "يجب أن يكون الحد الأدنى لـ x أصغر من الحد الأقصى.",
    parseError: "تعذر التحليل:",
    empty: "أدخل دالة واحدة على الأقل.",
  },
  id: {
    functionLabel: "f(x) =",
    function2Label: "g(x) =",
    function3Label: "h(x) =",
    xMin: "x min",
    xMax: "x maks",
    redraw: "Gambar ulang",
    syntaxHelp: "Operator + − * / ^ dan tanda kurung. Fungsi: sin cos tan asin acos atan exp log sqrt abs. Konstanta: pi, e. Perkalian implisit berfungsi: 2x, 2(x+1). log adalah logaritma natural.",
    valueTable: "Nilai pada x bilangan bulat",
    rangeError: "x min harus lebih kecil dari x maks.",
    parseError: "Tidak dapat diuraikan:",
    empty: "Masukkan setidaknya satu fungsi.",
  },
} as const;

const CURVE_COLORS = ["#2563eb", "#16a34a", "#dc2626"];
const WIDTH = 720;
const HEIGHT = 460;

export default function FunctionGraph({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const perr = PERR[locale] ?? PERR.en;
  const [f1, setF1] = useState("x^2");
  const [f2, setF2] = useState("sin(x)");
  const [f3, setF3] = useState("");
  const [xMinText, setXMinText] = useState("-10");
  const [xMaxText, setXMaxText] = useState("10");
  const [submitted, setSubmitted] = useState({
    fns: ["x^2", "sin(x)", ""],
    xMin: -10,
    xMax: 10,
  });
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const parsed = useMemo(() => {
    return submitted.fns.map((text) => {
      if (text.trim() === "") return null;
      try {
        return { node: parseExpression(text, perr), error: null as string | null };
      } catch (e) {
        return { node: null, error: e instanceof Error ? e.message : String(e) };
      }
    });
  }, [submitted, perr]);

  const rangeError =
    !(submitted.xMin < submitted.xMax) ||
    !Number.isFinite(submitted.xMin) ||
    !Number.isFinite(submitted.xMax);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || rangeError) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = WIDTH * dpr;
    canvas.height = HEIGHT * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    const styles = getComputedStyle(canvas);
    const gridColor = styles.getPropertyValue("--yt-border").trim() || "#e2e5ea";
    const axisColor = styles.getPropertyValue("--yt-text-soft").trim() || "#5b6472";
    const textColor = styles.getPropertyValue("--yt-text-soft").trim() || "#5b6472";

    const { xMin, xMax } = submitted;
    const xRange = xMax - xMin;
    const yRange = xRange * (HEIGHT / WIDTH);
    const yMin = -yRange / 2;
    const yMax = yRange / 2;
    const toPx = (x: number) => ((x - xMin) / xRange) * WIDTH;
    const toPy = (y: number) => HEIGHT - ((y - yMin) / yRange) * HEIGHT;

    // Grid + labels, one line per integer unit (skip if too dense).
    const step = xRange > 40 ? 5 : 1;
    ctx.font = "10px sans-serif";
    ctx.lineWidth = 1;
    for (let gx = Math.ceil(xMin); gx <= xMax; gx += step) {
      const px = toPx(gx);
      ctx.strokeStyle = gridColor;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, HEIGHT);
      ctx.stroke();
      if (gx !== 0 && yMin < 0 && yMax > 0) {
        ctx.fillStyle = textColor;
        ctx.fillText(String(gx), px + 2, toPy(0) - 3);
      }
    }
    for (let gy = Math.ceil(yMin); gy <= yMax; gy += step) {
      const py = toPy(gy);
      ctx.strokeStyle = gridColor;
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(WIDTH, py);
      ctx.stroke();
      if (gy !== 0 && xMin < 0 && xMax > 0) {
        ctx.fillStyle = textColor;
        ctx.fillText(String(gy), toPx(0) + 3, py - 3);
      }
    }
    // Axes
    ctx.strokeStyle = axisColor;
    ctx.lineWidth = 1.5;
    if (yMin < 0 && yMax > 0) {
      ctx.beginPath();
      ctx.moveTo(0, toPy(0));
      ctx.lineTo(WIDTH, toPy(0));
      ctx.stroke();
    }
    if (xMin < 0 && xMax > 0) {
      ctx.beginPath();
      ctx.moveTo(toPx(0), 0);
      ctx.lineTo(toPx(0), HEIGHT);
      ctx.stroke();
    }

    // Curves
    parsed.forEach((entry, idx) => {
      if (!entry || !entry.node) return;
      ctx.strokeStyle = CURVE_COLORS[idx] as string;
      ctx.lineWidth = 2;
      ctx.beginPath();
      let drawing = false;
      let prevPy = 0;
      for (let px = 0; px <= WIDTH; px++) {
        const x = xMin + (px / WIDTH) * xRange;
        let y: number;
        try {
          y = evaluate(entry.node, x);
        } catch {
          drawing = false;
          continue;
        }
        if (!Number.isFinite(y)) {
          drawing = false;
          continue;
        }
        const py = toPy(y);
        // Break the line on huge jumps (asymptotes) to avoid vertical streaks.
        if (drawing && Math.abs(py - prevPy) > HEIGHT * 1.5) drawing = false;
        if (!drawing) {
          ctx.moveTo(px, py);
          drawing = true;
        } else {
          ctx.lineTo(px, py);
        }
        prevPy = py;
      }
      ctx.stroke();
    });
  }, [parsed, submitted, rangeError]);

  const redraw = () => {
    setSubmitted({
      fns: [f1, f2, f3],
      xMin: Number(xMinText),
      xMax: Number(xMaxText),
    });
  };

  const tableRows = useMemo(() => {
    if (rangeError) return [];
    const rows: { x: number; values: (number | null)[] }[] = [];
    for (let x = Math.ceil(submitted.xMin); x <= Math.floor(submitted.xMax); x++) {
      rows.push({
        x,
        values: parsed.map((entry) => {
          if (!entry || !entry.node) return null;
          try {
            const y = evaluate(entry.node, x);
            return Number.isFinite(y) ? y : null;
          } catch {
            return null;
          }
        }),
      });
    }
    return rows;
  }, [parsed, submitted, rangeError]);

  const anyFunction = submitted.fns.some((f) => f.trim() !== "");
  const firstError = parsed.find((p) => p && p.error)?.error ?? null;

  const fnField = (
    id: string,
    label: string,
    value: string,
    setter: (v: string) => void,
    color: string,
  ) => (
    <div style={{ flex: "1 1 180px" }}>
      <label className="yt-label" htmlFor={id} style={{ color }}>
        {label}
      </label>
      <input
        id={id}
        className="yt-input"
        type="text"
        value={value}
        onChange={(e) => setter(e.target.value)}
        spellCheck={false}
        style={{ width: "100%", fontFamily: "var(--yt-font-mono)" }}
      />
    </div>
  );

  return (
    <div>
      <div className="yt-row" style={{ alignItems: "flex-end", flexWrap: "wrap" }}>
        {fnField("fg-f1", s.functionLabel, f1, setF1, CURVE_COLORS[0] as string)}
        {fnField("fg-f2", s.function2Label, f2, setF2, CURVE_COLORS[1] as string)}
        {fnField("fg-f3", s.function3Label, f3, setF3, CURVE_COLORS[2] as string)}
      </div>
      <div className="yt-row" style={{ alignItems: "flex-end", flexWrap: "wrap", marginTop: "10px" }}>
        <div>
          <label className="yt-label" htmlFor="fg-xmin">
            {s.xMin}
          </label>
          <input
            id="fg-xmin"
            className="yt-input"
            type="number"
            value={xMinText}
            onChange={(e) => setXMinText(e.target.value)}
            style={{ width: "110px" }}
          />
        </div>
        <div>
          <label className="yt-label" htmlFor="fg-xmax">
            {s.xMax}
          </label>
          <input
            id="fg-xmax"
            className="yt-input"
            type="number"
            value={xMaxText}
            onChange={(e) => setXMaxText(e.target.value)}
            style={{ width: "110px" }}
          />
        </div>
        <button type="button" className="yt-btn yt-btn-primary" onClick={redraw}>
          {s.redraw}
        </button>
      </div>
      <p className="yt-muted" style={{ fontSize: "0.85rem" }}>
        {s.syntaxHelp}
      </p>

      {rangeError ? (
        <p className="yt-error" role="alert">
          {s.rangeError}
        </p>
      ) : !anyFunction ? (
        <p className="yt-muted">{s.empty}</p>
      ) : (
        <>
          {firstError && (
            <p className="yt-error" role="alert">
              {s.parseError} {firstError}
            </p>
          )}
          <div style={{ overflowX: "auto" }}>
            <canvas
              ref={canvasRef}
              style={{
                width: `${WIDTH}px`,
                height: `${HEIGHT}px`,
                maxWidth: "100%",
                border: "1px solid var(--yt-border)",
                borderRadius: "var(--yt-radius)",
                background: "var(--yt-surface)",
              }}
            />
          </div>
          {tableRows.length > 0 && (
            <div style={{ marginTop: "16px", overflowX: "auto" }}>
              <h3>{s.valueTable}</h3>
              <table className="yt-table" style={{ width: "auto" }}>
                <thead>
                  <tr>
                    <th>x</th>
                    {submitted.fns.map((f, i) =>
                      f.trim() !== "" ? (
                        <th key={i} style={{ color: CURVE_COLORS[i] }}>
                          {["f", "g", "h"][i]}(x)
                        </th>
                      ) : null,
                    )}
                  </tr>
                </thead>
                <tbody>
                  {tableRows.map((row) => (
                    <tr key={row.x}>
                      <td>{row.x}</td>
                      {row.values.map((value, i) =>
                        submitted.fns[i]?.trim() !== "" ? (
                          <td key={i} style={{ fontFamily: "var(--yt-font-mono)" }}>
                            {value === null
                              ? "—"
                              : String(Math.round(value * 10000) / 10000)}
                          </td>
                        ) : null,
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
