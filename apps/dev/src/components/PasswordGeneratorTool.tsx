import { useEffect, useRef, useState } from "react";
import {
  entropyBits,
  generatePassword,
  passwordPool,
  passwordSets,
  passwordStrength,
  type PasswordOptions,
} from "@yunedia/core-dev";
import type { Locale } from "@yunedia/i18n";
import { useToolTracker } from "@yunedia/ui/analytics/react";
import CopyButton from "./CopyButton";

const dict = {
  en: {
    length: "Length (4–128)",
    count: "Count (1–50)",
    lowercase: "Lowercase (a–z)",
    uppercase: "Uppercase (A–Z)",
    digits: "Digits (0–9)",
    symbols: "Symbols (!@#$…)",
    excludeAmbiguous: "Exclude ambiguous characters (0, O, 1, l, I)",
    requireEach: "At least one of each selected type",
    generate: "Generate",
    result: "Password",
    results: "Passwords",
    strength: "Strength",
    entropy: "Entropy",
    bits: "bits",
    weak: "Weak",
    fair: "Fair",
    strong: "Strong",
    excellent: "Excellent",
    copyAll: "Copy all",
    needSet: "Select at least one character type.",
    strengthHelp:
      "Strength comes from entropy: length × log₂(pool size). Under 50 bits is weak, 50–74 fair, 75–99 strong and 100+ excellent. This estimates guessing resistance only; it does not judge whether a password follows a human pattern.",
  },
  ja: {
    length: "長さ（4〜128）",
    count: "生成数（1〜50）",
    lowercase: "小文字（a–z）",
    uppercase: "大文字（A–Z）",
    digits: "数字（0–9）",
    symbols: "記号（!@#$…）",
    excludeAmbiguous: "紛らわしい文字を除外（0, O, 1, l, I）",
    requireEach: "選択した文字種を最低1つずつ含める",
    generate: "生成",
    result: "パスワード",
    results: "パスワード一覧",
    strength: "強度",
    entropy: "エントロピー",
    bits: "ビット",
    weak: "弱い",
    fair: "普通",
    strong: "強い",
    excellent: "非常に強い",
    copyAll: "すべてコピー",
    needSet: "文字種を少なくとも1つ選択してください。",
    strengthHelp:
      "強度はエントロピー（長さ × log₂（文字プールのサイズ））から推定します。50ビット未満は弱い、50〜74は普通、75〜99は強い、100以上は非常に強いです。これは推測への耐性の目安であり、人間的なパターンで作られたかどうかは判定しません。",
  },
  es: {
    length: "Longitud (4–128)",
    count: "Cantidad (1–50)",
    lowercase: "Minúsculas (a–z)",
    uppercase: "Mayúsculas (A–Z)",
    digits: "Dígitos (0–9)",
    symbols: "Símbolos (!@#$…)",
    excludeAmbiguous: "Excluir caracteres ambiguos (0, O, 1, l, I)",
    requireEach: "Al menos uno de cada tipo seleccionado",
    generate: "Generar",
    result: "Contraseña",
    results: "Contraseñas",
    strength: "Seguridad",
    entropy: "Entropía",
    bits: "bits",
    weak: "Débil",
    fair: "Aceptable",
    strong: "Fuerte",
    excellent: "Excelente",
    copyAll: "Copiar todo",
    needSet: "Selecciona al menos un tipo de carácter.",
    strengthHelp:
      "La seguridad se estima a partir de la entropía: longitud × log₂(tamaño del conjunto de caracteres). Menos de 50 bits es débil, 50–74 aceptable, 75–99 fuerte y 100 o más excelente. Solo estima la resistencia a la adivinación; no juzga si una contraseña sigue un patrón humano.",
  },
  fr: {
    length: "Longueur (4–128)",
    count: "Nombre (1–50)",
    lowercase: "Minuscules (a–z)",
    uppercase: "Majuscules (A–Z)",
    digits: "Chiffres (0–9)",
    symbols: "Symboles (!@#$…)",
    excludeAmbiguous: "Exclure les caractères ambigus (0, O, 1, l, I)",
    requireEach: "Au moins un de chaque type sélectionné",
    generate: "Générer",
    result: "Mot de passe",
    results: "Mots de passe",
    strength: "Robustesse",
    entropy: "Entropie",
    bits: "bits",
    weak: "Faible",
    fair: "Moyenne",
    strong: "Forte",
    excellent: "Excellente",
    copyAll: "Tout copier",
    needSet: "Sélectionnez au moins un type de caractère.",
    strengthHelp:
      "La robustesse est estimée à partir de l'entropie : longueur × log₂(taille du jeu de caractères). Moins de 50 bits : faible, 50–74 : moyenne, 75–99 : forte, 100 et plus : excellente. Cela estime uniquement la résistance aux tentatives de devinette, sans juger si un mot de passe suit un schéma humain.",
  },
  de: {
    length: "Länge (4–128)",
    count: "Anzahl (1–50)",
    lowercase: "Kleinbuchstaben (a–z)",
    uppercase: "Großbuchstaben (A–Z)",
    digits: "Ziffern (0–9)",
    symbols: "Symbole (!@#$…)",
    excludeAmbiguous: "Mehrdeutige Zeichen ausschließen (0, O, 1, l, I)",
    requireEach: "Mindestens eines aus jeder gewählten Art",
    generate: "Generieren",
    result: "Passwort",
    results: "Passwörter",
    strength: "Stärke",
    entropy: "Entropie",
    bits: "Bit",
    weak: "Schwach",
    fair: "Mittel",
    strong: "Stark",
    excellent: "Ausgezeichnet",
    copyAll: "Alle kopieren",
    needSet: "Wähle mindestens eine Zeichenart aus.",
    strengthHelp:
      "Die Stärke wird aus der Entropie geschätzt: Länge × log₂(Größe des Zeichenpools). Unter 50 Bit ist schwach, 50–74 mittel, 75–99 stark und 100+ ausgezeichnet. Das schätzt nur die Widerstandsfähigkeit gegen Erraten, nicht, ob ein Passwort einem menschlichen Muster folgt.",
  },
  "pt-BR": {
    length: "Comprimento (4–128)",
    count: "Quantidade (1–50)",
    lowercase: "Minúsculas (a–z)",
    uppercase: "Maiúsculas (A–Z)",
    digits: "Dígitos (0–9)",
    symbols: "Símbolos (!@#$…)",
    excludeAmbiguous: "Excluir caracteres ambíguos (0, O, 1, l, I)",
    requireEach: "Pelo menos um de cada tipo selecionado",
    generate: "Gerar",
    result: "Senha",
    results: "Senhas",
    strength: "Força",
    entropy: "Entropia",
    bits: "bits",
    weak: "Fraca",
    fair: "Razoável",
    strong: "Forte",
    excellent: "Excelente",
    copyAll: "Copiar tudo",
    needSet: "Selecione pelo menos um tipo de caractere.",
    strengthHelp:
      "A força é estimada pela entropia: comprimento × log₂(tamanho do conjunto de caracteres). Menos de 50 bits é fraca, 50–74 razoável, 75–99 forte e 100+ excelente. Isso estima apenas a resistência a tentativas de adivinhação, sem julgar se uma senha segue um padrão humano.",
  },
  ko: {
    length: "길이 (4–128)",
    count: "생성 개수 (1–50)",
    lowercase: "소문자 (a–z)",
    uppercase: "대문자 (A–Z)",
    digits: "숫자 (0–9)",
    symbols: "기호 (!@#$…)",
    excludeAmbiguous: "혼동하기 쉬운 문자 제외 (0, O, 1, l, I)",
    requireEach: "선택한 문자 종류를 각각 1개 이상 포함",
    generate: "생성",
    result: "비밀번호",
    results: "비밀번호 목록",
    strength: "강도",
    entropy: "엔트로피",
    bits: "비트",
    weak: "약함",
    fair: "보통",
    strong: "강함",
    excellent: "매우 강함",
    copyAll: "모두 복사",
    needSet: "문자 종류를 하나 이상 선택하세요.",
    strengthHelp:
      "강도는 엔트로피(길이 × log₂(문자 풀 크기))로 추정합니다. 50비트 미만은 약함, 50–74는 보통, 75–99는 강함, 100 이상은 매우 강함입니다. 이는 추측에 대한 저항력을 추정할 뿐, 사람이 만든 패턴인지는 판단하지 않습니다.",
  },
  "zh-Hans": {
    length: "长度（4–128）",
    count: "生成数量（1–50）",
    lowercase: "小写字母（a–z）",
    uppercase: "大写字母（A–Z）",
    digits: "数字（0–9）",
    symbols: "符号（!@#$…）",
    excludeAmbiguous: "排除易混淆字符（0、O、1、l、I）",
    requireEach: "每个所选类型至少包含一个",
    generate: "生成",
    result: "密码",
    results: "密码列表",
    strength: "强度",
    entropy: "熵",
    bits: "位",
    weak: "弱",
    fair: "一般",
    strong: "强",
    excellent: "极强",
    copyAll: "全部复制",
    needSet: "请至少选择一种字符类型。",
    strengthHelp:
      "强度由熵估算：长度 × log₂（字符池大小）。低于 50 位为弱，50–74 为一般，75–99 为强，100 位以上为极强。这只估算抗猜测能力，不判断密码是否出自人类习惯模式。",
  },
  "zh-Hant": {
    length: "長度（4–128）",
    count: "產生數量（1–50）",
    lowercase: "小寫字母（a–z）",
    uppercase: "大寫字母（A–Z）",
    digits: "數字（0–9）",
    symbols: "符號（!@#$…）",
    excludeAmbiguous: "排除易混淆字元（0、O、1、l、I）",
    requireEach: "每個所選類型至少包含一個",
    generate: "產生",
    result: "密碼",
    results: "密碼清單",
    strength: "強度",
    entropy: "熵",
    bits: "位元",
    weak: "弱",
    fair: "一般",
    strong: "強",
    excellent: "極強",
    copyAll: "全部複製",
    needSet: "請至少選擇一種字元類型。",
    strengthHelp:
      "強度由熵估算：長度 × log₂（字元池大小）。低於 50 位元為弱，50–74 為一般，75–99 為強，100 位元以上為極強。這只估算抗猜測能力，不判斷密碼是否出自人類習慣模式。",
  },
  hi: {
    length: "लंबाई (4–128)",
    count: "संख्या (1–50)",
    lowercase: "छोटे अक्षर (a–z)",
    uppercase: "बड़े अक्षर (A–Z)",
    digits: "अंक (0–9)",
    symbols: "प्रतीक (!@#$…)",
    excludeAmbiguous: "अस्पष्ट वर्ण हटाएँ (0, O, 1, l, I)",
    requireEach: "प्रत्येक चुने प्रकार का कम से कम एक",
    generate: "बनाएँ",
    result: "पासवर्ड",
    results: "पासवर्ड सूची",
    strength: "मज़बूती",
    entropy: "एंट्रॉपी",
    bits: "बिट",
    weak: "कमज़ोर",
    fair: "ठीक-ठाक",
    strong: "मज़बूत",
    excellent: "उत्कृष्ट",
    copyAll: "सभी कॉपी करें",
    needSet: "कम से कम एक वर्ण प्रकार चुनें।",
    strengthHelp:
      "मज़बूती एंट्रॉपी से अनुमानित है: लंबाई × log₂(वर्ण पूल का आकार)। 50 बिट से कम कमज़ोर, 50–74 ठीक-ठाक, 75–99 मज़बूत और 100+ उत्कृष्ट है। यह केवल अनुमान लगाने के प्रतिरोध का अनुमान है; यह नहीं जाँचता कि पासवर्ड किसी मानवीय पैटर्न से बना है।",
  },
  ar: {
    length: "الطول (4–128)",
    count: "العدد (1–50)",
    lowercase: "أحرف صغيرة (a–z)",
    uppercase: "أحرف كبيرة (A–Z)",
    digits: "أرقام (0–9)",
    symbols: "رموز (!@#$…)",
    excludeAmbiguous: "استبعاد الأحرف الملتبسة (0, O, 1, l, I)",
    requireEach: "حرف واحد على الأقل من كل نوع محدد",
    generate: "إنشاء",
    result: "كلمة المرور",
    results: "كلمات المرور",
    strength: "القوة",
    entropy: "الإنتروبيا",
    bits: "بت",
    weak: "ضعيفة",
    fair: "مقبولة",
    strong: "قوية",
    excellent: "ممتازة",
    copyAll: "نسخ الكل",
    needSet: "اختر نوعًا واحدًا على الأقل من الأحرف.",
    strengthHelp:
      "تُقدَّر القوة من الإنتروبيا: الطول × log₂(حجم مجموعة الأحرف). أقل من 50 بت ضعيفة، و50–74 مقبولة، و75–99 قوية، و100 فأكثر ممتازة. هذا يقدّر مقاومة التخمين فقط، ولا يحكم على ما إذا كانت كلمة المرور تتبع نمطًا بشريًا.",
  },
  id: {
    length: "Panjang (4–128)",
    count: "Jumlah (1–50)",
    lowercase: "Huruf kecil (a–z)",
    uppercase: "Huruf besar (A–Z)",
    digits: "Angka (0–9)",
    symbols: "Simbol (!@#$…)",
    excludeAmbiguous: "Kecualikan karakter ambigu (0, O, 1, l, I)",
    requireEach: "Setidaknya satu dari setiap jenis yang dipilih",
    generate: "Buat",
    result: "Kata sandi",
    results: "Daftar kata sandi",
    strength: "Kekuatan",
    entropy: "Entropi",
    bits: "bit",
    weak: "Lemah",
    fair: "Cukup",
    strong: "Kuat",
    excellent: "Sangat kuat",
    copyAll: "Salin semua",
    needSet: "Pilih setidaknya satu jenis karakter.",
    strengthHelp:
      "Kekuatan diperkirakan dari entropi: panjang × log₂(ukuran kumpulan karakter). Di bawah 50 bit lemah, 50–74 cukup, 75–99 kuat, dan 100+ sangat kuat. Ini hanya memperkirakan ketahanan terhadap tebakan, bukan menilai apakah kata sandi mengikuti pola manusia.",
  },
} as const;

const clamp = (value: number, min: number, max: number, fallback: number) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, Math.floor(value))) : fallback;

export default function PasswordGeneratorTool({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [length, setLength] = useState(20);
  const [count, setCount] = useState(1);
  const [lowercase, setLowercase] = useState(true);
  const [uppercase, setUppercase] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  const [requireEach, setRequireEach] = useState(true);
  const [passwords, setPasswords] = useState<string[]>([]);

  const safeLength = clamp(length, 4, 128, 20);
  const safeCount = clamp(count, 1, 50, 1);
  const rawOptions: PasswordOptions = {
    length: safeLength,
    lowercase,
    uppercase,
    digits,
    symbols,
    excludeAmbiguous,
    requireEachSet: requireEach,
  };
  const enabledSetCount = passwordSets(rawOptions).length;
  const noSet = enabledSetCount === 0;
  // The guarantee needs at least one slot per enabled set.
  const options: PasswordOptions = {
    ...rawOptions,
    requireEachSet: requireEach && safeLength >= enabledSetCount,
  };
  const poolSize = passwordPool(options).length;
  const bits = Math.round(entropyBits(poolSize, safeLength));
  const strengthKey = passwordStrength(bits);
  const strengthLabel =
    strengthKey === "weak"
      ? s.weak
      : strengthKey === "fair"
        ? s.fair
        : strengthKey === "strong"
          ? s.strong
          : s.excellent;

  const generate = () => {
    if (noSet) {
      setPasswords([]);
      return;
    }
    setPasswords(
      Array.from({ length: safeCount }, () => generatePassword(options)),
    );
  };

  // G3 instrumentation (G1 pattern): for a generator, the
  // completion is a value generated and presented (METRICS §1.1) —
  // but only when the user caused it. The initial mount generation
  // is passive and counts nothing; the Generate button and any
  // option change are explicit actions and count.
  const tracker = useToolTracker("password-generator");
  const countGeneration = () => {
    if (noSet) return;
    tracker.started();
    tracker.completed();
  };
  const firstEffectRef = useRef(true);

  // Regenerate automatically whenever an option changes.
  useEffect(() => {
    generate();
    if (firstEffectRef.current) {
      firstEffectRef.current = false;
      return;
    }
    countGeneration();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    safeLength,
    safeCount,
    lowercase,
    uppercase,
    digits,
    symbols,
    excludeAmbiguous,
    requireEach,
  ]);

  return (
    <div>
      <div className="yt-row" style={{ flexWrap: "wrap", alignItems: "end" }}>
        <div>
          <label className="yt-label" htmlFor="pw-length">
            {s.length}
          </label>
          <div className="yt-row" style={{ alignItems: "center" }}>
            <input
              id="pw-length"
              type="range"
              min={4}
              max={128}
              value={safeLength}
              onChange={(e) => setLength(Number(e.target.value))}
            />
            <input
              className="yt-input"
              type="number"
              min={4}
              max={128}
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
              aria-label={s.length}
              style={{ width: "5.5rem" }}
            />
          </div>
        </div>
        <div>
          <label className="yt-label" htmlFor="pw-count">
            {s.count}
          </label>
          <input
            id="pw-count"
            className="yt-input"
            type="number"
            min={1}
            max={50}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            style={{ width: "5.5rem" }}
          />
        </div>
        <button
          type="button"
          className="yt-btn yt-btn-primary"
          onClick={() => {
            generate();
            countGeneration();
          }}
        >
          {s.generate}
        </button>
      </div>
      <div className="yt-row" style={{ flexWrap: "wrap", marginTop: "0.5rem" }}>
        <label>
          <input
            type="checkbox"
            checked={lowercase}
            onChange={(e) => setLowercase(e.target.checked)}
          />{" "}
          {s.lowercase}
        </label>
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
            checked={digits}
            onChange={(e) => setDigits(e.target.checked)}
          />{" "}
          {s.digits}
        </label>
        <label>
          <input
            type="checkbox"
            checked={symbols}
            onChange={(e) => setSymbols(e.target.checked)}
          />{" "}
          {s.symbols}
        </label>
        <label>
          <input
            type="checkbox"
            checked={excludeAmbiguous}
            onChange={(e) => setExcludeAmbiguous(e.target.checked)}
          />{" "}
          {s.excludeAmbiguous}
        </label>
        <label>
          <input
            type="checkbox"
            checked={requireEach}
            onChange={(e) => setRequireEach(e.target.checked)}
          />{" "}
          {s.requireEach}
        </label>
      </div>

      {noSet ? (
        <p className="yt-error" role="alert">
          {s.needSet}
        </p>
      ) : (
        <>
          <p role="status">
            {s.strength}: {strengthLabel} — {s.entropy}: {bits} {s.bits}
          </p>
          <div
            aria-hidden="true"
            style={{
              height: "0.5rem",
              border: "1px solid var(--yt-border)",
              borderRadius: "999px",
              overflow: "hidden",
              maxWidth: "24rem",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${Math.min(100, (bits / 128) * 100)}%`,
                background: "var(--yt-accent)",
              }}
            />
          </div>
          <p className="yt-muted">{s.strengthHelp}</p>

          {safeCount === 1 ? (
            <>
              <label className="yt-label" htmlFor="pw-output">
                {s.result}
              </label>
              <div className="yt-row" style={{ alignItems: "center" }}>
                <input
                  id="pw-output"
                  className="yt-input yt-code"
                  type="text"
                  value={passwords[0] ?? ""}
                  readOnly
                  spellCheck={false}
                  style={{ flex: "1 1 320px" }}
                />
                <CopyButton locale={locale} text={passwords[0] ?? ""} />
              </div>
            </>
          ) : (
            <>
              <span className="yt-label">{s.results}</span>
              <ul style={{ listStyle: "none", padding: 0 }}>
                {passwords.map((pw, i) => (
                  <li
                    key={i}
                    className="yt-row"
                    style={{ alignItems: "center", marginBottom: "0.35rem" }}
                  >
                    <code
                      className="yt-code"
                      style={{ flex: "1 1 320px", overflowWrap: "anywhere" }}
                    >
                      {pw}
                    </code>
                    <CopyButton locale={locale} text={pw} />
                  </li>
                ))}
              </ul>
              <div className="yt-toolbar">
                <CopyButton
                  locale={locale}
                  text={passwords.join("\n")}
                  label={s.copyAll}
                />
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
