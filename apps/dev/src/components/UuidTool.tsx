import { useState } from "react";
import {
  generateUuidV4,
  generateUuidV7,
  isValidUuid,
  parseUuid,
} from "@yunedia/core-dev";
import type { Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";

const dict = {
  en: {
    version: "Version",
    count: "Count (1–100)",
    uppercase: "Uppercase",
    hyphens: "Hyphens",
    hyphensOffNote: "Shown without hyphens. Without hyphens this is not the standard UUID text format.",
    generate: "Generate",
    result: "Generated UUIDs",
    validateTitle: "Validate a UUID",
    validate: "Validate",
    valid: "Valid UUID.",
    invalid: "Not a valid UUID format.",
    versionLabel: "Version",
    variantLabel: "Variant",
    v4Option: "UUID v4 (random)",
    v7Option: "UUID v7 (time-ordered)",
  },
  ja: {
    version: "バージョン",
    count: "生成数（1〜100）",
    uppercase: "大文字",
    hyphens: "ハイフン",
    hyphensOffNote: "ハイフンなしで表示しています。ハイフンがない形式は標準のUUID文字列形式ではありません。",
    generate: "生成",
    result: "生成したUUID",
    validateTitle: "UUIDを検証",
    validate: "検証",
    valid: "有効なUUIDです。",
    invalid: "有効なUUID形式ではありません。",
    versionLabel: "バージョン",
    variantLabel: "バリアント",
    v4Option: "UUID v4（ランダム）",
    v7Option: "UUID v7（時系列順）",
  },
  es: {
    version: "Versión",
    count: "Cantidad (1–100)",
    uppercase: "Mayúsculas",
    hyphens: "Guiones",
    hyphensOffNote: "Se muestra sin guiones. Sin guiones, este no es el formato de texto estándar de UUID.",
    generate: "Generar",
    result: "UUID generados",
    validateTitle: "Validar un UUID",
    validate: "Validar",
    valid: "UUID válido.",
    invalid: "Formato de UUID no válido.",
    versionLabel: "Versión",
    variantLabel: "Variante",
    v4Option: "UUID v4 (aleatorio)",
    v7Option: "UUID v7 (ordenado por tiempo)",
  },
  fr: {
    version: "Version",
    count: "Nombre (1–100)",
    uppercase: "Majuscules",
    hyphens: "Tirets",
    hyphensOffNote: "Affiché sans tirets. Sans tirets, ce n'est pas le format texte standard des UUID.",
    generate: "Générer",
    result: "UUID générés",
    validateTitle: "Valider un UUID",
    validate: "Valider",
    valid: "UUID valide.",
    invalid: "Format d'UUID invalide.",
    versionLabel: "Version",
    variantLabel: "Variante",
    v4Option: "UUID v4 (aléatoire)",
    v7Option: "UUID v7 (ordonné par le temps)",
  },
  de: {
    version: "Version",
    count: "Anzahl (1–100)",
    uppercase: "Großbuchstaben",
    hyphens: "Bindestriche",
    hyphensOffNote: "Ohne Bindestriche angezeigt. Ohne Bindestriche ist dies nicht das Standard-UUID-Textformat.",
    generate: "Generieren",
    result: "Generierte UUIDs",
    validateTitle: "UUID validieren",
    validate: "Validieren",
    valid: "Gültige UUID.",
    invalid: "Kein gültiges UUID-Format.",
    versionLabel: "Version",
    variantLabel: "Variante",
    v4Option: "UUID v4 (zufällig)",
    v7Option: "UUID v7 (zeitlich geordnet)",
  },
  "pt-BR": {
    version: "Versão",
    count: "Quantidade (1–100)",
    uppercase: "Maiúsculas",
    hyphens: "Hífens",
    hyphensOffNote: "Exibido sem hífens. Sem hífens, este não é o formato de texto padrão de UUID.",
    generate: "Gerar",
    result: "UUIDs gerados",
    validateTitle: "Validar um UUID",
    validate: "Validar",
    valid: "UUID válido.",
    invalid: "Formato de UUID inválido.",
    versionLabel: "Versão",
    variantLabel: "Variante",
    v4Option: "UUID v4 (aleatório)",
    v7Option: "UUID v7 (ordenado por tempo)",
  },
  ko: {
    version: "버전",
    count: "개수 (1–100)",
    uppercase: "대문자",
    hyphens: "하이픈",
    hyphensOffNote: "하이픈 없이 표시됩니다. 하이픈이 없는 형식은 표준 UUID 문자열 형식이 아닙니다.",
    generate: "생성",
    result: "생성된 UUID",
    validateTitle: "UUID 검증",
    validate: "검증",
    valid: "유효한 UUID입니다.",
    invalid: "유효한 UUID 형식이 아닙니다.",
    versionLabel: "버전",
    variantLabel: "변형",
    v4Option: "UUID v4 (무작위)",
    v7Option: "UUID v7 (시간순)",
  },
  "zh-Hans": {
    version: "版本",
    count: "数量（1–100）",
    uppercase: "大写",
    hyphens: "连字符",
    hyphensOffNote: "以无连字符形式显示。没有连字符时，这不是标准的 UUID 文本格式。",
    generate: "生成",
    result: "生成的 UUID",
    validateTitle: "验证 UUID",
    validate: "验证",
    valid: "有效的 UUID。",
    invalid: "不是有效的 UUID 格式。",
    versionLabel: "版本",
    variantLabel: "变体",
    v4Option: "UUID v4（随机）",
    v7Option: "UUID v7（按时间排序）",
  },
  "zh-Hant": {
    version: "版本",
    count: "數量（1–100）",
    uppercase: "大寫",
    hyphens: "連字號",
    hyphensOffNote: "以無連字號形式顯示。沒有連字號時，這不是標準的 UUID 文字格式。",
    generate: "產生",
    result: "產生的 UUID",
    validateTitle: "驗證 UUID",
    validate: "驗證",
    valid: "有效的 UUID。",
    invalid: "不是有效的 UUID 格式。",
    versionLabel: "版本",
    variantLabel: "變體",
    v4Option: "UUID v4（隨機）",
    v7Option: "UUID v7（依時間排序）",
  },
  hi: {
    version: "संस्करण",
    count: "संख्या (1–100)",
    uppercase: "अपरकेस",
    hyphens: "हाइफ़न",
    hyphensOffNote: "हाइफ़न के बिना दिखाया गया है। हाइफ़न के बिना यह मानक UUID टेक्स्ट फ़ॉर्मेट नहीं है।",
    generate: "बनाएँ",
    result: "बनाए गए UUID",
    validateTitle: "UUID सत्यापित करें",
    validate: "सत्यापित करें",
    valid: "मान्य UUID है।",
    invalid: "मान्य UUID फ़ॉर्मेट नहीं है।",
    versionLabel: "संस्करण",
    variantLabel: "वेरिएंट",
    v4Option: "UUID v4 (यादृच्छिक)",
    v7Option: "UUID v7 (समय-क्रमित)",
  },
  ar: {
    version: "الإصدار",
    count: "العدد (1–100)",
    uppercase: "أحرف كبيرة",
    hyphens: "الواصلات",
    hyphensOffNote: "يُعرض بدون واصلات. بدون الواصلات، لا يُعد هذا تنسيق النص القياسي لـ UUID.",
    generate: "إنشاء",
    result: "معرفات UUID المنشأة",
    validateTitle: "التحقق من UUID",
    validate: "تحقق",
    valid: "UUID صالح.",
    invalid: "تنسيق UUID غير صالح.",
    versionLabel: "الإصدار",
    variantLabel: "المتغير",
    v4Option: "UUID v4 (عشوائي)",
    v7Option: "UUID v7 (مرتب زمنيًا)",
  },
  id: {
    version: "Versi",
    count: "Jumlah (1–100)",
    uppercase: "Huruf besar",
    hyphens: "Tanda hubung",
    hyphensOffNote: "Ditampilkan tanpa tanda hubung. Tanpa tanda hubung, ini bukan format teks UUID standar.",
    generate: "Buat",
    result: "UUID yang dibuat",
    validateTitle: "Validasi UUID",
    validate: "Validasi",
    valid: "UUID valid.",
    invalid: "Format UUID tidak valid.",
    versionLabel: "Versi",
    variantLabel: "Varian",
    v4Option: "UUID v4 (acak)",
    v7Option: "UUID v7 (berurutan waktu)",
  },
} as const;

function secureRandom(n: number): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(n));
}

export default function UuidTool({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [version, setVersion] = useState<"4" | "7">("4");
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [output, setOutput] = useState("");
  const [checkInput, setCheckInput] = useState("");
  const [checkResult, setCheckResult] = useState<string | null>(null);
  const [checkError, setCheckError] = useState(false);

  const onGenerate = () => {
    const n = Math.min(100, Math.max(1, Math.floor(count) || 1));
    const list: string[] = [];
    for (let i = 0; i < n; i++) {
      let uuid =
        version === "4"
          ? generateUuidV4(secureRandom)
          : generateUuidV7(secureRandom, Date.now());
      if (!hyphens) uuid = uuid.replace(/-/g, "");
      if (uppercase) uuid = uuid.toUpperCase();
      list.push(uuid);
    }
    setOutput(list.join("\n"));
  };

  const onValidate = () => {
    if (!isValidUuid(checkInput)) {
      setCheckError(true);
      setCheckResult(s.invalid);
      return;
    }
    const parsed = parseUuid(checkInput);
    setCheckError(false);
    setCheckResult(
      parsed
        ? `${s.valid} ${s.versionLabel}: ${parsed.version} / ${s.variantLabel}: ${parsed.variant}`
        : s.invalid,
    );
  };

  return (
    <div>
      <div className="yt-row" style={{ flexWrap: "wrap", alignItems: "end" }}>
        <div>
          <label className="yt-label" htmlFor="uuid-version">
            {s.version}
          </label>
          <select
            id="uuid-version"
            className="yt-select"
            value={version}
            onChange={(e) => setVersion(e.target.value as "4" | "7")}
          >
            <option value="4">{s.v4Option}</option>
            <option value="7">{s.v7Option}</option>
          </select>
        </div>
        <div>
          <label className="yt-label" htmlFor="uuid-count">
            {s.count}
          </label>
          <input
            id="uuid-count"
            className="yt-input"
            type="number"
            min={1}
            max={100}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
          />
        </div>
        <label>
          <input
            type="checkbox"
            checked={uppercase}
            onChange={(e) => setUppercase(e.target.checked)}
          />{" "}
          {s.uppercase}
        </label>
        <label>
          <input
            type="checkbox"
            checked={hyphens}
            onChange={(e) => setHyphens(e.target.checked)}
          />{" "}
          {s.hyphens}
        </label>
        <button type="button" className="yt-btn yt-btn-primary" onClick={onGenerate}>
          {s.generate}
        </button>
      </div>
      {!hyphens && <p className="yt-muted">{s.hyphensOffNote}</p>}
      <label className="yt-label" htmlFor="uuid-output">
        {s.result}
      </label>
      <textarea
        id="uuid-output"
        className="yt-textarea yt-code"
        rows={6}
        value={output}
        readOnly
        spellCheck={false}
      />
      <div className="yt-toolbar">
        <CopyButton locale={locale} text={output} />
      </div>
      <h2>{s.validateTitle}</h2>
      <div className="yt-toolbar">
        <input
          className="yt-input"
          type="text"
          value={checkInput}
          onChange={(e) => setCheckInput(e.target.value)}
          placeholder="550e8400-e29b-41d4-a716-446655440000"
          spellCheck={false}
          style={{ flex: "1 1 320px" }}
          aria-label={s.validateTitle}
        />
        <button type="button" className="yt-btn" onClick={onValidate}>
          {s.validate}
        </button>
      </div>
      {checkResult &&
        (checkError ? (
          <p className="yt-error" role="alert">
            {checkResult}
          </p>
        ) : (
          <p role="status">{checkResult}</p>
        ))}
    </div>
  );
}
