import { useState } from "react";
import type { Locale } from "@yunedia/i18n";

const dict = {
  en: {
    url: "URL",
    method: "Method",
    send: "Send request",
    sending: "Sending…",
    status: "Status",
    finalUrl: "Final URL (after redirects)",
    elapsed: "Elapsed",
    ms: "ms",
    responseType: "Response type",
    headers: "Response headers",
    headerName: "Header",
    headerValue: "Value",
    noHeaders: "No readable headers. Cross-origin responses only expose a small set of headers unless the server allows more via CORS.",
    failedTitle: "The request failed before a readable response arrived.",
    failedBody:
      "In a browser, this almost always means one of: (1) CORS — the target server did not send Access-Control-Allow-Origin, so the browser blocks reading the response; (2) a network error, DNS failure or an invalid URL; or (3) a mixed-content block (an http:// URL from this https:// page). This tool runs entirely in your browser and cannot bypass CORS; use curl or a server-side tool when you need to inspect servers that do not allow cross-origin reads.",
    opaqueNote:
      "The response type is \"opaque\": the request reached the server, but CORS hides the status and headers, so nothing more can be shown.",
  },
  ja: {
    url: "URL",
    method: "メソッド",
    send: "リクエスト送信",
    sending: "送信中…",
    status: "ステータス",
    finalUrl: "最終URL（リダイレクト後）",
    elapsed: "所要時間",
    ms: "ms",
    responseType: "レスポンス種別",
    headers: "レスポンスヘッダー",
    headerName: "ヘッダー",
    headerValue: "値",
    noHeaders: "読み取れるヘッダーがありません。クロスオリジンのレスポンスでは、サーバーがCORSで許可しない限り一部のヘッダーしか読めません。",
    failedTitle: "読み取れるレスポンスが返る前にリクエストが失敗しました。",
    failedBody:
      "ブラウザでは、ほとんどの場合次のいずれかが原因です。(1) CORS：対象サーバーが Access-Control-Allow-Origin を返さず、ブラウザがレスポンスの読み取りをブロックした。(2) ネットワークエラー、DNS失敗、URLの誤り。(3) 混在コンテンツのブロック（このhttpsページからhttp://へアクセス）。このツールはブラウザ内で完結するためCORSを回避できません。クロスオリジン読み取りを許可しないサーバーの調査には curl やサーバー側ツールを使ってください。",
    opaqueNote:
      "レスポンス種別が \"opaque\" です。リクエストはサーバーに届きましたが、CORSのためステータスとヘッダーが隠されており、これ以上表示できません。",
  },
  es: {
    url: "URL",
    method: "Método",
    send: "Enviar solicitud",
    sending: "Enviando…",
    status: "Estado",
    finalUrl: "URL final (después de redirecciones)",
    elapsed: "Tiempo transcurrido",
    ms: "ms",
    responseType: "Tipo de respuesta",
    headers: "Encabezados de respuesta",
    headerName: "Encabezado",
    headerValue: "Valor",
    noHeaders: "No hay encabezados legibles. Las respuestas de origen cruzado solo exponen un conjunto reducido de encabezados, a menos que el servidor permita más mediante CORS.",
    failedTitle: "La solicitud falló antes de que llegara una respuesta legible.",
    failedBody:
      "En un navegador, esto casi siempre significa una de estas cosas: (1) CORS: el servidor de destino no envió Access-Control-Allow-Origin, por lo que el navegador bloquea la lectura de la respuesta; (2) un error de red, un fallo de DNS o una URL no válida; o (3) un bloqueo de contenido mixto (una URL http:// desde esta página https://). Esta herramienta se ejecuta por completo en tu navegador y no puede eludir CORS; usa curl o una herramienta del lado del servidor cuando necesites inspeccionar servidores que no permiten lecturas de origen cruzado.",
    opaqueNote:
      "El tipo de respuesta es \"opaque\": la solicitud llegó al servidor, pero CORS oculta el estado y los encabezados, así que no se puede mostrar nada más.",
  },
  fr: {
    url: "URL",
    method: "Méthode",
    send: "Envoyer la requête",
    sending: "Envoi…",
    status: "Statut",
    finalUrl: "URL finale (après redirections)",
    elapsed: "Temps écoulé",
    ms: "ms",
    responseType: "Type de réponse",
    headers: "En-têtes de réponse",
    headerName: "En-tête",
    headerValue: "Valeur",
    noHeaders: "Aucun en-tête lisible. Les réponses cross-origin n'exposent qu'un petit ensemble d'en-têtes, sauf si le serveur en autorise davantage via CORS.",
    failedTitle: "La requête a échoué avant l'arrivée d'une réponse lisible.",
    failedBody:
      "Dans un navigateur, cela signifie presque toujours l'une de ces causes : (1) CORS — le serveur cible n'a pas envoyé Access-Control-Allow-Origin, donc le navigateur bloque la lecture de la réponse ; (2) une erreur réseau, un échec DNS ou une URL invalide ; ou (3) un blocage de contenu mixte (une URL http:// depuis cette page https://). Cet outil s'exécute entièrement dans votre navigateur et ne peut pas contourner CORS ; utilisez curl ou un outil côté serveur pour inspecter des serveurs qui n'autorisent pas les lectures cross-origin.",
    opaqueNote:
      "Le type de réponse est « opaque » : la requête a atteint le serveur, mais CORS masque le statut et les en-têtes, donc rien de plus ne peut être affiché.",
  },
  de: {
    url: "URL",
    method: "Methode",
    send: "Anfrage senden",
    sending: "Wird gesendet…",
    status: "Status",
    finalUrl: "Endgültige URL (nach Weiterleitungen)",
    elapsed: "Dauer",
    ms: "ms",
    responseType: "Antworttyp",
    headers: "Antwort-Header",
    headerName: "Header",
    headerValue: "Wert",
    noHeaders: "Keine lesbaren Header. Cross-Origin-Antworten geben nur einen kleinen Satz von Headern frei, sofern der Server nicht per CORS mehr erlaubt.",
    failedTitle: "Die Anfrage ist fehlgeschlagen, bevor eine lesbare Antwort eingetroffen ist.",
    failedBody:
      "In einem Browser bedeutet das fast immer eines der folgenden Dinge: (1) CORS – der Zielserver hat kein Access-Control-Allow-Origin gesendet, sodass der Browser das Lesen der Antwort blockiert; (2) ein Netzwerkfehler, ein DNS-Fehler oder eine ungültige URL; oder (3) eine Blockierung gemischter Inhalte (eine http://-URL von dieser https://-Seite). Dieses Tool läuft vollständig in Ihrem Browser und kann CORS nicht umgehen; verwenden Sie curl oder ein serverseitiges Tool, wenn Sie Server untersuchen müssen, die keine Cross-Origin-Lesezugriffe erlauben.",
    opaqueNote:
      "Der Antworttyp ist „opaque“: Die Anfrage hat den Server erreicht, aber CORS verbirgt Status und Header, sodass nichts weiter angezeigt werden kann.",
  },
  "pt-BR": {
    url: "URL",
    method: "Método",
    send: "Enviar solicitação",
    sending: "Enviando…",
    status: "Status",
    finalUrl: "URL final (após redirecionamentos)",
    elapsed: "Tempo decorrido",
    ms: "ms",
    responseType: "Tipo de resposta",
    headers: "Cabeçalhos de resposta",
    headerName: "Cabeçalho",
    headerValue: "Valor",
    noHeaders: "Nenhum cabeçalho legível. Respostas de origem cruzada expõem apenas um pequeno conjunto de cabeçalhos, a menos que o servidor permita mais via CORS.",
    failedTitle: "A solicitação falhou antes que uma resposta legível chegasse.",
    failedBody:
      "Em um navegador, isso quase sempre significa uma destas coisas: (1) CORS — o servidor de destino não enviou Access-Control-Allow-Origin, então o navegador bloqueia a leitura da resposta; (2) um erro de rede, falha de DNS ou uma URL inválida; ou (3) um bloqueio de conteúdo misto (uma URL http:// a partir desta página https://). Esta ferramenta é executada inteiramente no seu navegador e não pode contornar o CORS; use o curl ou uma ferramenta do lado do servidor quando precisar inspecionar servidores que não permitem leituras de origem cruzada.",
    opaqueNote:
      "O tipo de resposta é \"opaque\": a solicitação chegou ao servidor, mas o CORS oculta o status e os cabeçalhos, então nada mais pode ser exibido.",
  },
  ko: {
    url: "URL",
    method: "메서드",
    send: "요청 보내기",
    sending: "보내는 중…",
    status: "상태",
    finalUrl: "최종 URL(리다이렉트 후)",
    elapsed: "소요 시간",
    ms: "ms",
    responseType: "응답 유형",
    headers: "응답 헤더",
    headerName: "헤더",
    headerValue: "값",
    noHeaders: "읽을 수 있는 헤더가 없습니다. 교차 출처 응답은 서버가 CORS로 더 많은 헤더를 허용하지 않는 한 일부 헤더만 노출합니다.",
    failedTitle: "읽을 수 있는 응답이 도착하기 전에 요청이 실패했습니다.",
    failedBody:
      "브라우저에서는 대부분 다음 중 하나가 원인입니다. (1) CORS: 대상 서버가 Access-Control-Allow-Origin을 보내지 않아 브라우저가 응답 읽기를 차단한 경우. (2) 네트워크 오류, DNS 실패 또는 잘못된 URL. (3) 혼합 콘텐츠 차단(이 https:// 페이지에서 http:// URL에 접근). 이 도구는 브라우저 안에서만 동작하므로 CORS를 우회할 수 없습니다. 교차 출처 읽기를 허용하지 않는 서버를 조사할 때는 curl이나 서버 측 도구를 사용하세요.",
    opaqueNote:
      "응답 유형이 \"opaque\"입니다. 요청은 서버에 도달했지만 CORS 때문에 상태와 헤더가 숨겨져 있어 더 이상 표시할 수 없습니다.",
  },
  "zh-Hans": {
    url: "URL",
    method: "方法",
    send: "发送请求",
    sending: "发送中…",
    status: "状态",
    finalUrl: "最终 URL（重定向后）",
    elapsed: "耗时",
    ms: "ms",
    responseType: "响应类型",
    headers: "响应头",
    headerName: "标头",
    headerValue: "值",
    noHeaders: "没有可读的响应头。除非服务器通过 CORS 允许更多标头，否则跨源响应只会公开一小部分标头。",
    failedTitle: "请求在收到可读响应之前失败了。",
    failedBody:
      "在浏览器中，这几乎总是意味着以下情况之一：（1）CORS——目标服务器没有发送 Access-Control-Allow-Origin，因此浏览器阻止读取响应；（2）网络错误、DNS 失败或 URL 无效；或（3）混合内容拦截（从此 https:// 页面访问 http:// URL）。此工具完全在您的浏览器中运行，无法绕过 CORS；当您需要检查不允许跨源读取的服务器时，请使用 curl 或服务器端工具。",
    opaqueNote:
      "响应类型为 \"opaque\"：请求已到达服务器，但 CORS 隐藏了状态和响应头，因此无法显示更多内容。",
  },
  "zh-Hant": {
    url: "URL",
    method: "方法",
    send: "傳送請求",
    sending: "傳送中…",
    status: "狀態",
    finalUrl: "最終 URL（重新導向後）",
    elapsed: "耗時",
    ms: "ms",
    responseType: "回應類型",
    headers: "回應標頭",
    headerName: "標頭",
    headerValue: "值",
    noHeaders: "沒有可讀的回應標頭。除非伺服器透過 CORS 允許更多標頭，否則跨來源回應只會公開一小部分標頭。",
    failedTitle: "請求在收到可讀回應之前失敗了。",
    failedBody:
      "在瀏覽器中，這幾乎總是代表以下情況之一：（1）CORS——目標伺服器沒有傳送 Access-Control-Allow-Origin，因此瀏覽器阻止讀取回應；（2）網路錯誤、DNS 失敗或 URL 無效；或（3）混合內容攔截（從此 https:// 頁面存取 http:// URL）。此工具完全在您的瀏覽器中執行，無法繞過 CORS；當您需要檢查不允許跨來源讀取的伺服器時，請使用 curl 或伺服器端工具。",
    opaqueNote:
      "回應類型為 \"opaque\"：請求已到達伺服器，但 CORS 隱藏了狀態和標頭，因此無法顯示更多內容。",
  },
  hi: {
    url: "URL",
    method: "मेथड",
    send: "अनुरोध भेजें",
    sending: "भेजा जा रहा है…",
    status: "स्थिति",
    finalUrl: "अंतिम URL (रीडायरेक्ट के बाद)",
    elapsed: "लगा समय",
    ms: "ms",
    responseType: "प्रतिक्रिया प्रकार",
    headers: "प्रतिक्रिया हेडर",
    headerName: "हेडर",
    headerValue: "मान",
    noHeaders: "कोई पठनीय हेडर नहीं है। क्रॉस-ऑरिजिन प्रतिक्रियाएँ केवल कुछ ही हेडर दिखाती हैं, जब तक कि सर्वर CORS के ज़रिए और की अनुमति न दे।",
    failedTitle: "पठनीय प्रतिक्रिया आने से पहले अनुरोध विफल हो गया।",
    failedBody:
      "ब्राउज़र में, इसका मतलब लगभग हमेशा इनमें से कोई एक होता है: (1) CORS — लक्षित सर्वर ने Access-Control-Allow-Origin नहीं भेजा, इसलिए ब्राउज़र प्रतिक्रिया पढ़ने से रोकता है; (2) नेटवर्क त्रुटि, DNS विफलता या अमान्य URL; या (3) मिश्रित सामग्री अवरोध (इस https:// पेज से http:// URL)। यह टूल पूरी तरह आपके ब्राउज़र में चलता है और CORS को बायपास नहीं कर सकता; जब आपको ऐसे सर्वर की जाँच करनी हो जो क्रॉस-ऑरिजिन पठन की अनुमति नहीं देते, तो curl या सर्वर-साइड टूल का उपयोग करें।",
    opaqueNote:
      "प्रतिक्रिया प्रकार \"opaque\" है: अनुरोध सर्वर तक पहुँच गया, लेकिन CORS स्थिति और हेडर छिपा देता है, इसलिए और कुछ नहीं दिखाया जा सकता।",
  },
  ar: {
    url: "URL",
    method: "الطريقة",
    send: "إرسال الطلب",
    sending: "جارٍ الإرسال…",
    status: "الحالة",
    finalUrl: "URL النهائي (بعد إعادة التوجيه)",
    elapsed: "الوقت المستغرق",
    ms: "ms",
    responseType: "نوع الاستجابة",
    headers: "ترويسات الاستجابة",
    headerName: "الترويسة",
    headerValue: "القيمة",
    noHeaders: "لا توجد ترويسات قابلة للقراءة. لا تكشف الاستجابات عبر المصادر إلا عن مجموعة صغيرة من الترويسات ما لم يسمح الخادم بالمزيد عبر CORS.",
    failedTitle: "فشل الطلب قبل وصول استجابة قابلة للقراءة.",
    failedBody:
      "في المتصفح، يعني هذا في الغالب أحد الأمور التالية: (1) CORS — لم يرسل الخادم المستهدف Access-Control-Allow-Origin، لذا يحظر المتصفح قراءة الاستجابة؛ (2) خطأ في الشبكة أو فشل DNS أو URL غير صالح؛ أو (3) حظر المحتوى المختلط (URL من نوع http:// من صفحة https:// هذه). تعمل هذه الأداة بالكامل داخل متصفحك ولا يمكنها تجاوز CORS؛ استخدم curl أو أداة من جانب الخادم عندما تحتاج إلى فحص خوادم لا تسمح بالقراءة عبر المصادر.",
    opaqueNote:
      "نوع الاستجابة هو \"opaque\": وصل الطلب إلى الخادم، لكن CORS يخفي الحالة والترويسات، لذا لا يمكن عرض المزيد.",
  },
  id: {
    url: "URL",
    method: "Metode",
    send: "Kirim permintaan",
    sending: "Mengirim…",
    status: "Status",
    finalUrl: "URL akhir (setelah pengalihan)",
    elapsed: "Waktu tempuh",
    ms: "ms",
    responseType: "Jenis respons",
    headers: "Header respons",
    headerName: "Header",
    headerValue: "Nilai",
    noHeaders: "Tidak ada header yang dapat dibaca. Respons lintas asal hanya menampilkan sebagian kecil header, kecuali jika server mengizinkan lebih banyak melalui CORS.",
    failedTitle: "Permintaan gagal sebelum respons yang dapat dibaca tiba.",
    failedBody:
      "Di browser, ini hampir selalu berarti salah satu dari hal berikut: (1) CORS — server target tidak mengirim Access-Control-Allow-Origin, sehingga browser memblokir pembacaan respons; (2) kesalahan jaringan, kegagalan DNS, atau URL tidak valid; atau (3) pemblokiran konten campuran (URL http:// dari halaman https:// ini). Alat ini berjalan sepenuhnya di browser Anda dan tidak dapat melewati CORS; gunakan curl atau alat sisi server saat Anda perlu memeriksa server yang tidak mengizinkan pembacaan lintas asal.",
    opaqueNote:
      "Jenis responsnya adalah \"opaque\": permintaan sampai ke server, tetapi CORS menyembunyikan status dan header, jadi tidak ada lagi yang dapat ditampilkan.",
  },
} as const;

interface CheckResult {
  status: number;
  statusText: string;
  finalUrl: string;
  elapsedMs: number;
  type: string;
  headers: [string, string][];
}

export default function HttpCheck({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [url, setUrl] = useState("https://example.com");
  const [method, setMethod] = useState<"GET" | "HEAD">("GET");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [failed, setFailed] = useState(false);

  const onSend = async () => {
    setBusy(true);
    setResult(null);
    setFailed(false);
    const target = /^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20_000);
    const started = performance.now();
    try {
      const response = await fetch(target, { method, signal: controller.signal });
      const elapsedMs = Math.round(performance.now() - started);
      const headers: [string, string][] = [];
      response.headers.forEach((value, name) => headers.push([name, value]));
      setResult({
        status: response.status,
        statusText: response.statusText,
        finalUrl: response.url,
        elapsedMs,
        type: response.type,
        headers,
      });
    } catch {
      setFailed(true);
    } finally {
      clearTimeout(timeout);
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="yt-row" style={{ flexWrap: "wrap", alignItems: "end" }}>
        <div style={{ flex: "1 1 320px" }}>
          <label className="yt-label" htmlFor="http-url">
            {s.url}
          </label>
          <input
            id="http-url"
            className="yt-input"
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            spellCheck={false}
            placeholder="https://example.com"
          />
        </div>
        <div>
          <label className="yt-label" htmlFor="http-method">
            {s.method}
          </label>
          <select
            id="http-method"
            className="yt-select"
            value={method}
            onChange={(e) => setMethod(e.target.value as "GET" | "HEAD")}
          >
            <option value="GET">GET</option>
            <option value="HEAD">HEAD</option>
          </select>
        </div>
        <button
          type="button"
          className="yt-btn yt-btn-primary"
          onClick={onSend}
          disabled={busy}
        >
          {busy ? s.sending : s.send}
        </button>
      </div>
      {failed && (
        <div className="yt-card" role="alert">
          <strong>{s.failedTitle}</strong>
          <p>{s.failedBody}</p>
        </div>
      )}
      {result && (
        <div>
          <table className="yt-table">
            <tbody>
              <tr>
                <td>{s.status}</td>
                <td>
                  {result.status} {result.statusText}
                </td>
              </tr>
              <tr>
                <td>{s.finalUrl}</td>
                <td style={{ wordBreak: "break-all" }}>{result.finalUrl}</td>
              </tr>
              <tr>
                <td>{s.elapsed}</td>
                <td>
                  {result.elapsedMs} {s.ms}
                </td>
              </tr>
              <tr>
                <td>{s.responseType}</td>
                <td>{result.type}</td>
              </tr>
            </tbody>
          </table>
          {result.type === "opaque" && <p className="yt-muted">{s.opaqueNote}</p>}
          <h3>{s.headers}</h3>
          {result.headers.length === 0 ? (
            <p className="yt-muted">{s.noHeaders}</p>
          ) : (
            <table className="yt-table">
              <thead>
                <tr>
                  <th>{s.headerName}</th>
                  <th>{s.headerValue}</th>
                </tr>
              </thead>
              <tbody>
                {result.headers.map(([name, value]) => (
                  <tr key={name}>
                    <td>
                      <code>{name}</code>
                    </td>
                    <td style={{ wordBreak: "break-all" }}>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
