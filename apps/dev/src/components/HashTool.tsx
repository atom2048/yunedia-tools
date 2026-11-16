import { useState } from "react";
import type { Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";

const dict = {
  en: {
    text: "Text to hash",
    file: "Or hash a file",
    compute: "Compute hashes",
    working: "Computing…",
    uppercase: "Uppercase hex",
    algorithm: "Algorithm",
    digest: "Digest (hex)",
    errorPrefix: "Hashing failed:",
    note: "MD5 is not offered: the Web Crypto API does not provide it, and MD5 is collision-broken and unsafe for security use.",
  },
  ja: {
    text: "ハッシュするテキスト",
    file: "またはファイルをハッシュ",
    compute: "ハッシュを計算",
    working: "計算中…",
    uppercase: "16進数を大文字で表示",
    algorithm: "アルゴリズム",
    digest: "ダイジェスト（16進数）",
    errorPrefix: "ハッシュ計算に失敗しました:",
    note: "MD5は提供していません。Web Crypto APIが対応していないうえ、MD5は衝突が見つかっておりセキュリティ用途には安全ではありません。",
  },
  es: {
    text: "Texto para calcular el hash",
    file: "O calcula el hash de un archivo",
    compute: "Calcular hashes",
    working: "Calculando…",
    uppercase: "Hexadecimal en mayúsculas",
    algorithm: "Algoritmo",
    digest: "Resumen (hex)",
    errorPrefix: "Error al calcular el hash:",
    note: "MD5 no se ofrece: la Web Crypto API no lo proporciona y MD5 tiene colisiones demostradas, por lo que no es seguro para uso de seguridad.",
  },
  fr: {
    text: "Texte à hacher",
    file: "Ou hacher un fichier",
    compute: "Calculer les hachages",
    working: "Calcul en cours…",
    uppercase: "Hexadécimal en majuscules",
    algorithm: "Algorithme",
    digest: "Empreinte (hex)",
    errorPrefix: "Échec du hachage :",
    note: "MD5 n'est pas proposé : la Web Crypto API ne le fournit pas, et MD5 est cassé par collisions et dangereux pour un usage de sécurité.",
  },
  de: {
    text: "Text zum Hashen",
    file: "Oder eine Datei hashen",
    compute: "Hashes berechnen",
    working: "Wird berechnet…",
    uppercase: "Hex in Großbuchstaben",
    algorithm: "Algorithmus",
    digest: "Digest (Hex)",
    errorPrefix: "Hashen fehlgeschlagen:",
    note: "MD5 wird nicht angeboten: Die Web Crypto API stellt es nicht bereit, und MD5 ist durch Kollisionen gebrochen und für Sicherheitszwecke unsicher.",
  },
  "pt-BR": {
    text: "Texto para gerar hash",
    file: "Ou gere o hash de um arquivo",
    compute: "Calcular hashes",
    working: "Calculando…",
    uppercase: "Hexadecimal em maiúsculas",
    algorithm: "Algoritmo",
    digest: "Resumo (hex)",
    errorPrefix: "Falha ao calcular o hash:",
    note: "O MD5 não é oferecido: a Web Crypto API não o fornece, e o MD5 está quebrado por colisões e não é seguro para uso de segurança.",
  },
  ko: {
    text: "해시할 텍스트",
    file: "또는 파일 해시하기",
    compute: "해시 계산",
    working: "계산 중…",
    uppercase: "16진수 대문자 표시",
    algorithm: "알고리즘",
    digest: "다이제스트 (16진수)",
    errorPrefix: "해시 계산에 실패했습니다:",
    note: "MD5는 제공하지 않습니다. Web Crypto API가 지원하지 않으며, MD5는 충돌이 입증되어 보안 용도로 안전하지 않습니다.",
  },
  "zh-Hans": {
    text: "要计算哈希的文本",
    file: "或对文件计算哈希",
    compute: "计算哈希",
    working: "计算中…",
    uppercase: "大写十六进制",
    algorithm: "算法",
    digest: "摘要（十六进制）",
    errorPrefix: "哈希计算失败：",
    note: "不提供 MD5：Web Crypto API 不支持它，且 MD5 已被证明存在碰撞，不适合安全用途。",
  },
  "zh-Hant": {
    text: "要計算雜湊的文字",
    file: "或對檔案計算雜湊",
    compute: "計算雜湊",
    working: "計算中…",
    uppercase: "大寫十六進位",
    algorithm: "演算法",
    digest: "摘要（十六進位）",
    errorPrefix: "雜湊計算失敗：",
    note: "不提供 MD5：Web Crypto API 不支援它，且 MD5 已被證明存在碰撞，不適合安全用途。",
  },
  hi: {
    text: "हैश करने के लिए टेक्स्ट",
    file: "या किसी फ़ाइल का हैश करें",
    compute: "हैश की गणना करें",
    working: "गणना हो रही है…",
    uppercase: "अपरकेस हेक्स",
    algorithm: "एल्गोरिदम",
    digest: "डाइजेस्ट (हेक्स)",
    errorPrefix: "हैश गणना विफल:",
    note: "MD5 उपलब्ध नहीं है: Web Crypto API इसे प्रदान नहीं करता है, और MD5 टकराव के कारण टूट चुका है तथा सुरक्षा उपयोग के लिए असुरक्षित है।",
  },
  ar: {
    text: "النص المراد تجزئته",
    file: "أو تجزئة ملف",
    compute: "حساب التجزئات",
    working: "جارٍ الحساب…",
    uppercase: "ست عشري بأحرف كبيرة",
    algorithm: "الخوارزمية",
    digest: "الملخص (ست عشري)",
    errorPrefix: "فشل حساب التجزئة:",
    note: "لا يتم تقديم MD5: واجهة Web Crypto API لا توفره، كما أن MD5 مكسور بسبب التصادمات وغير آمن للاستخدام الأمني.",
  },
  id: {
    text: "Teks untuk di-hash",
    file: "Atau hash sebuah berkas",
    compute: "Hitung hash",
    working: "Menghitung…",
    uppercase: "Heksadesimal huruf besar",
    algorithm: "Algoritma",
    digest: "Digest (hex)",
    errorPrefix: "Gagal menghitung hash:",
    note: "MD5 tidak ditawarkan: Web Crypto API tidak menyediakannya, dan MD5 sudah terbukti rentan tabrakan serta tidak aman untuk penggunaan keamanan.",
  },
} as const;

const ALGORITHMS = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const;

interface HashResult {
  algorithm: string;
  hex: string;
}

function toHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export default function HashTool({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [text, setText] = useState("");
  const [fileBytes, setFileBytes] = useState<ArrayBuffer | null>(null);
  const [fileName, setFileName] = useState("");
  const [results, setResults] = useState<HashResult[]>([]);
  const [uppercase, setUppercase] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onCompute = async () => {
    setBusy(true);
    setError(null);
    try {
      const data = fileBytes ?? new TextEncoder().encode(text);
      const out: HashResult[] = [];
      for (const algorithm of ALGORITHMS) {
        const digest = await crypto.subtle.digest(algorithm, data as BufferSource);
        out.push({ algorithm, hex: toHex(digest) });
      }
      setResults(out);
    } catch (e) {
      setError(`${s.errorPrefix} ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <label className="yt-label" htmlFor="hash-text">
        {s.text}
      </label>
      <textarea
        id="hash-text"
        className="yt-textarea yt-code"
        rows={4}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setFileBytes(null);
          setFileName("");
        }}
        spellCheck={false}
      />
      <label className="yt-label" htmlFor="hash-file">
        {s.file}
        {fileName ? `: ${fileName}` : ""}
      </label>
      <input
        id="hash-file"
        className="yt-input"
        type="file"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          setFileName(file.name);
          void file.arrayBuffer().then((buf) => setFileBytes(buf));
        }}
      />
      <div className="yt-toolbar">
        <button
          type="button"
          className="yt-btn yt-btn-primary"
          onClick={onCompute}
          disabled={busy}
        >
          {busy ? s.working : s.compute}
        </button>
        <label>
          <input
            type="checkbox"
            checked={uppercase}
            onChange={(e) => setUppercase(e.target.checked)}
          />{" "}
          {s.uppercase}
        </label>
      </div>
      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}
      {results.length > 0 && (
        <table className="yt-table">
          <thead>
            <tr>
              <th>{s.algorithm}</th>
              <th>{s.digest}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {results.map((r) => {
              const shown = uppercase ? r.hex.toUpperCase() : r.hex;
              return (
                <tr key={r.algorithm}>
                  <td>{r.algorithm}</td>
                  <td>
                    <code style={{ wordBreak: "break-all" }}>{shown}</code>
                  </td>
                  <td>
                    <CopyButton locale={locale} text={shown} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      <p className="yt-muted">{s.note}</p>
    </div>
  );
}
