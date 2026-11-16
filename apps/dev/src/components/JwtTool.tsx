import { useState } from "react";
import { decodeJwt, type DecodedJwt } from "@yunedia/core-dev";
import type { Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";

const dict = {
  en: {
    token: "JWT (JSON Web Token)",
    decode: "Decode",
    warningTitle: "Decoding is not verification",
    warning:
      "This tool only decodes the Base64URL-encoded parts of the token. The signature is NOT verified, so the contents shown here must not be trusted on their own. Anyone can create a token with arbitrary contents; only a verified signature proves authenticity. The token is processed locally and never stored or sent anywhere.",
    header: "Header",
    payload: "Payload",
    signature: "Signature (not verified)",
    claim: "Claim",
    rawValue: "Raw value",
    isoTime: "As ISO 8601 time",
    expired: "This token is expired (exp is in the past).",
    notYetValid: "This token is not yet valid (nbf is in the future).",
    errorPrefix: "Could not decode:",
  },
  ja: {
    token: "JWT（JSON Web Token）",
    decode: "デコード",
    warningTitle: "デコードは検証ではありません",
    warning:
      "このツールはトークンのBase64URL部分をデコードするだけです。署名は検証されないため、ここに表示される内容をそのまま信用してはいけません。トークンは誰でも任意の内容で作れます。本物であることの証明には署名の検証が必要です。トークンは端末内で処理され、保存も送信もされません。",
    header: "ヘッダー",
    payload: "ペイロード",
    signature: "署名（未検証）",
    claim: "クレーム",
    rawValue: "元の値",
    isoTime: "ISO 8601形式",
    expired: "このトークンは期限切れです（expが過去です）。",
    notYetValid: "このトークンはまだ有効ではありません（nbfが未来です）。",
    errorPrefix: "デコードできませんでした:",
  },
  es: {
    token: "JWT (JSON Web Token)",
    decode: "Decodificar",
    warningTitle: "Decodificar no es verificar",
    warning:
      "Esta herramienta solo decodifica las partes del token codificadas en Base64URL. La firma NO se verifica, por lo que el contenido que se muestra aquí no debe considerarse fiable por sí solo. Cualquiera puede crear un token con contenido arbitrario; solo una firma verificada demuestra su autenticidad. El token se procesa localmente y nunca se almacena ni se envía a ningún sitio.",
    header: "Encabezado",
    payload: "Carga útil",
    signature: "Firma (sin verificar)",
    claim: "Declaración",
    rawValue: "Valor sin procesar",
    isoTime: "Como hora ISO 8601",
    expired: "Este token ha caducado (exp está en el pasado).",
    notYetValid: "Este token aún no es válido (nbf está en el futuro).",
    errorPrefix: "No se pudo decodificar:",
  },
  fr: {
    token: "JWT (JSON Web Token)",
    decode: "Décoder",
    warningTitle: "Décoder n'est pas vérifier",
    warning:
      "Cet outil décode uniquement les parties du jeton encodées en Base64URL. La signature n'est PAS vérifiée, donc le contenu affiché ici ne doit pas être considéré comme fiable en soi. N'importe qui peut créer un jeton au contenu arbitraire ; seule une signature vérifiée prouve son authenticité. Le jeton est traité localement et n'est jamais stocké ni envoyé nulle part.",
    header: "En-tête",
    payload: "Charge utile",
    signature: "Signature (non vérifiée)",
    claim: "Revendication",
    rawValue: "Valeur brute",
    isoTime: "Au format ISO 8601",
    expired: "Ce jeton a expiré (exp est dans le passé).",
    notYetValid: "Ce jeton n'est pas encore valide (nbf est dans le futur).",
    errorPrefix: "Impossible de décoder :",
  },
  de: {
    token: "JWT (JSON Web Token)",
    decode: "Decodieren",
    warningTitle: "Decodieren ist keine Verifizierung",
    warning:
      "Dieses Tool decodiert nur die Base64URL-codierten Teile des Tokens. Die Signatur wird NICHT geprüft, daher darf den hier angezeigten Inhalten allein nicht vertraut werden. Jeder kann ein Token mit beliebigem Inhalt erstellen; nur eine geprüfte Signatur beweist die Echtheit. Das Token wird lokal verarbeitet und niemals gespeichert oder irgendwohin gesendet.",
    header: "Header",
    payload: "Payload",
    signature: "Signatur (nicht verifiziert)",
    claim: "Claim",
    rawValue: "Rohwert",
    isoTime: "Als ISO-8601-Zeit",
    expired: "Dieses Token ist abgelaufen (exp liegt in der Vergangenheit).",
    notYetValid: "Dieses Token ist noch nicht gültig (nbf liegt in der Zukunft).",
    errorPrefix: "Decodierung fehlgeschlagen:",
  },
  "pt-BR": {
    token: "JWT (JSON Web Token)",
    decode: "Decodificar",
    warningTitle: "Decodificar não é verificar",
    warning:
      "Esta ferramenta apenas decodifica as partes do token codificadas em Base64URL. A assinatura NÃO é verificada, portanto o conteúdo exibido aqui não deve ser considerado confiável por si só. Qualquer pessoa pode criar um token com conteúdo arbitrário; somente uma assinatura verificada comprova a autenticidade. O token é processado localmente e nunca é armazenado nem enviado para nenhum lugar.",
    header: "Cabeçalho",
    payload: "Payload",
    signature: "Assinatura (não verificada)",
    claim: "Declaração",
    rawValue: "Valor bruto",
    isoTime: "Como horário ISO 8601",
    expired: "Este token expirou (exp está no passado).",
    notYetValid: "Este token ainda não é válido (nbf está no futuro).",
    errorPrefix: "Não foi possível decodificar:",
  },
  ko: {
    token: "JWT (JSON Web Token)",
    decode: "디코딩",
    warningTitle: "디코딩은 검증이 아닙니다",
    warning:
      "이 도구는 토큰의 Base64URL로 인코딩된 부분만 디코딩합니다. 서명은 검증되지 않으므로, 여기에 표시된 내용을 그대로 신뢰해서는 안 됩니다. 누구나 임의의 내용으로 토큰을 만들 수 있으며, 진위 여부는 검증된 서명으로만 증명됩니다. 토큰은 로컬에서 처리되며 저장되거나 어디에도 전송되지 않습니다.",
    header: "헤더",
    payload: "페이로드",
    signature: "서명 (미검증)",
    claim: "클레임",
    rawValue: "원본 값",
    isoTime: "ISO 8601 형식",
    expired: "이 토큰은 만료되었습니다(exp가 과거입니다).",
    notYetValid: "이 토큰은 아직 유효하지 않습니다(nbf가 미래입니다).",
    errorPrefix: "디코딩할 수 없습니다:",
  },
  "zh-Hans": {
    token: "JWT (JSON Web Token)",
    decode: "解码",
    warningTitle: "解码不等于验证",
    warning:
      "此工具仅解码令牌中 Base64URL 编码的部分。签名不会被验证，因此不能仅凭此处显示的内容就予以信任。任何人都可以创建内容任意的令牌；只有经过验证的签名才能证明其真实性。令牌仅在本地处理，绝不会被存储或发送到任何地方。",
    header: "标头",
    payload: "载荷",
    signature: "签名（未验证）",
    claim: "声明",
    rawValue: "原始值",
    isoTime: "ISO 8601 时间",
    expired: "此令牌已过期（exp 已是过去时间）。",
    notYetValid: "此令牌尚未生效（nbf 是未来时间）。",
    errorPrefix: "无法解码：",
  },
  "zh-Hant": {
    token: "JWT (JSON Web Token)",
    decode: "解碼",
    warningTitle: "解碼不等於驗證",
    warning:
      "此工具僅解碼權杖中 Base64URL 編碼的部分。簽章不會被驗證，因此不能僅憑此處顯示的內容就予以信任。任何人都可以建立內容任意的權杖；只有經過驗證的簽章才能證明其真實性。權杖僅在本機處理，絕不會被儲存或傳送到任何地方。",
    header: "標頭",
    payload: "酬載",
    signature: "簽章（未驗證）",
    claim: "宣告",
    rawValue: "原始值",
    isoTime: "ISO 8601 時間",
    expired: "此權杖已過期（exp 已是過去時間）。",
    notYetValid: "此權杖尚未生效（nbf 是未來時間）。",
    errorPrefix: "無法解碼：",
  },
  hi: {
    token: "JWT (JSON Web Token)",
    decode: "डीकोड करें",
    warningTitle: "डीकोड करना सत्यापन नहीं है",
    warning:
      "यह टूल केवल टोकन के Base64URL-एन्कोड किए गए हिस्सों को डीकोड करता है। हस्ताक्षर सत्यापित नहीं किया जाता है, इसलिए यहाँ दिखाए गए कंटेंट पर अपने आप भरोसा नहीं किया जाना चाहिए। कोई भी मनमाने कंटेंट वाला टोकन बना सकता है; केवल सत्यापित हस्ताक्षर ही प्रामाणिकता साबित करता है। टोकन स्थानीय रूप से संसाधित किया जाता है और कभी संग्रहीत या कहीं भेजा नहीं जाता।",
    header: "हेडर",
    payload: "पेलोड",
    signature: "हस्ताक्षर (सत्यापित नहीं)",
    claim: "दावा",
    rawValue: "मूल मान",
    isoTime: "ISO 8601 समय के रूप में",
    expired: "यह टोकन समाप्त हो गया है (exp अतीत में है)।",
    notYetValid: "यह टोकन अभी मान्य नहीं है (nbf भविष्य में है)।",
    errorPrefix: "डीकोड नहीं हो सका:",
  },
  ar: {
    token: "JWT (JSON Web Token)",
    decode: "فك الترميز",
    warningTitle: "فك الترميز ليس تحققًا",
    warning:
      "تقوم هذه الأداة فقط بفك ترميز الأجزاء المشفرة بـ Base64URL من الرمز. لا يتم التحقق من التوقيع، لذا يجب عدم الوثوق بالمحتوى المعروض هنا بمفرده. يمكن لأي شخص إنشاء رمز بمحتوى عشوائي؛ ولا يثبت صحة الرمز إلا توقيع تم التحقق منه. تتم معالجة الرمز محليًا ولا يتم تخزينه أو إرساله إلى أي مكان أبدًا.",
    header: "الترويسة",
    payload: "الحمولة",
    signature: "التوقيع (غير مُتحقق منه)",
    claim: "المطالبة",
    rawValue: "القيمة الخام",
    isoTime: "بتنسيق ISO 8601",
    expired: "انتهت صلاحية هذا الرمز (exp في الماضي).",
    notYetValid: "هذا الرمز غير صالح بعد (nbf في المستقبل).",
    errorPrefix: "تعذر فك الترميز:",
  },
  id: {
    token: "JWT (JSON Web Token)",
    decode: "Dekode",
    warningTitle: "Mendekode bukan memverifikasi",
    warning:
      "Alat ini hanya mendekode bagian token yang dikodekan dengan Base64URL. Tanda tangan TIDAK diverifikasi, jadi konten yang ditampilkan di sini tidak boleh dipercaya begitu saja. Siapa pun dapat membuat token dengan konten sembarang; hanya tanda tangan yang terverifikasi yang membuktikan keasliannya. Token diproses secara lokal dan tidak pernah disimpan atau dikirim ke mana pun.",
    header: "Header",
    payload: "Payload",
    signature: "Tanda tangan (tidak diverifikasi)",
    claim: "Klaim",
    rawValue: "Nilai mentah",
    isoTime: "Sebagai waktu ISO 8601",
    expired: "Token ini telah kedaluwarsa (exp di masa lalu).",
    notYetValid: "Token ini belum berlaku (nbf di masa depan).",
    errorPrefix: "Tidak dapat mendekode:",
  },
} as const;

/**
 * Localized versions of the English error messages thrown by the shared
 * @yunedia packages, matched by pattern; interpolated values from the
 * original message are preserved via {0}, {1}, ... placeholders.
 * Unknown messages are returned unchanged.
 */
const PKG_ERRORS: { pattern: RegExp; text: Record<Locale, string> }[] = [
  {
    pattern: /^A JWT has exactly 3 dot-separated parts$/,
    text: {
      en: "A JWT has exactly 3 dot-separated parts",
      ja: "JWTはドットで区切られたちょうど3つの部分から構成されます",
      es: "Un JWT tiene exactamente 3 partes separadas por puntos",
      fr: "Un JWT comporte exactement 3 parties séparées par des points",
      de: "Ein JWT besteht aus genau 3 durch Punkte getrennten Teilen",
      "pt-BR": "Um JWT tem exatamente 3 partes separadas por pontos",
      ko: "JWT는 점으로 구분된 정확히 3개의 부분으로 구성됩니다",
      "zh-Hans": "JWT 恰好由 3 个以点分隔的部分组成",
      "zh-Hant": "JWT 恰好由 3 個以點分隔的部分組成",
      hi: "JWT में ठीक 3 बिंदु-पृथक भाग होते हैं",
      ar: "يتكون JWT من 3 أجزاء مفصولة بنقاط بالضبط",
      id: "JWT memiliki tepat 3 bagian yang dipisahkan titik",
    },
  },
  {
    pattern: /^The (.*) is not valid Base64URL-encoded JSON$/,
    text: {
      en: "The {0} is not valid Base64URL-encoded JSON",
      ja: "{0} は有効なBase64URLエンコードJSONではありません",
      es: "El {0} no es JSON codificado en Base64URL válido",
      fr: "Le {0} n'est pas un JSON encodé en Base64URL valide",
      de: "Der {0} ist kein gültiges Base64URL-kodiertes JSON",
      "pt-BR": "O {0} não é um JSON codificado em Base64URL válido",
      ko: "{0}이(가) 유효한 Base64URL 인코딩 JSON이 아닙니다",
      "zh-Hans": "{0} 不是有效的 Base64URL 编码 JSON",
      "zh-Hant": "{0} 不是有效的 Base64URL 編碼 JSON",
      hi: "{0} मान्य Base64URL-एन्कोडेड JSON नहीं है",
      ar: "{0} ليس JSON صالحًا مشفرًا بـ Base64URL",
      id: "{0} bukan JSON terenkode Base64URL yang valid",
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

export default function JwtTool({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [token, setToken] = useState("");
  const [decoded, setDecoded] = useState<DecodedJwt | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDecode = () => {
    try {
      setDecoded(decodeJwt(token));
      setError(null);
    } catch (e) {
      setDecoded(null);
      setError(`${s.errorPrefix} ${e instanceof Error ? localizePkgError(e.message, locale) : String(e)}`);
    }
  };

  const timeRows: { claim: "exp" | "iat" | "nbf"; raw: unknown; iso?: string }[] = [];
  if (decoded) {
    for (const claim of ["exp", "iat", "nbf"] as const) {
      if (decoded.payload[claim] !== undefined) {
        timeRows.push({ claim, raw: decoded.payload[claim], iso: decoded.times[claim] });
      }
    }
  }
  const nowSeconds = Math.floor(Date.now() / 1000);
  const expValue = decoded?.payload["exp"];
  const nbfValue = decoded?.payload["nbf"];

  return (
    <div>
      <div
        className="yt-card"
        role="note"
        style={{ borderColor: "var(--yt-danger, #c0392b)" }}
      >
        <strong>{s.warningTitle}</strong>
        <p>{s.warning}</p>
      </div>
      <label className="yt-label" htmlFor="jwt-input">
        {s.token}
      </label>
      <textarea
        id="jwt-input"
        className="yt-textarea yt-code"
        rows={4}
        value={token}
        onChange={(e) => setToken(e.target.value)}
        spellCheck={false}
        autoComplete="off"
      />
      <div className="yt-toolbar">
        <button type="button" className="yt-btn yt-btn-primary" onClick={onDecode}>
          {s.decode}
        </button>
      </div>
      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}
      {decoded && (
        <div>
          {typeof expValue === "number" && expValue < nowSeconds && (
            <p className="yt-error" role="alert">
              {s.expired}
            </p>
          )}
          {typeof nbfValue === "number" && nbfValue > nowSeconds && (
            <p role="alert">{s.notYetValid}</p>
          )}
          <div
            className="yt-row"
            style={{ justifyContent: "space-between", alignItems: "center" }}
          >
            <h3>{s.header}</h3>
            <CopyButton
              locale={locale}
              text={JSON.stringify(decoded.header, null, 2)}
            />
          </div>
          <div className="yt-surface-frame">
            <pre className="yt-code" style={{ overflowX: "auto", margin: 0, padding: "12px 14px" }}>
              <code>{JSON.stringify(decoded.header, null, 2)}</code>
            </pre>
          </div>
          <div
            className="yt-row"
            style={{ justifyContent: "space-between", alignItems: "center" }}
          >
            <h3>{s.payload}</h3>
            <CopyButton
              locale={locale}
              text={JSON.stringify(decoded.payload, null, 2)}
            />
          </div>
          <div className="yt-surface-frame">
            <pre className="yt-code" style={{ overflowX: "auto", margin: 0, padding: "12px 14px" }}>
              <code>{JSON.stringify(decoded.payload, null, 2)}</code>
            </pre>
          </div>
          {timeRows.length > 0 && (
            <table className="yt-table">
              <thead>
                <tr>
                  <th>{s.claim}</th>
                  <th>{s.rawValue}</th>
                  <th>{s.isoTime}</th>
                </tr>
              </thead>
              <tbody>
                {timeRows.map((row) => (
                  <tr key={row.claim}>
                    <td>
                      <code>{row.claim}</code>
                    </td>
                    <td>{String(row.raw)}</td>
                    <td>{row.iso ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <h3>{s.signature}</h3>
          <p>
            <code className="yt-code" style={{ wordBreak: "break-all" }}>{decoded.signature}</code>
          </p>
        </div>
      )}
    </div>
  );
}
