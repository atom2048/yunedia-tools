import { useRef, useState } from "react";
import { localeTag, type Locale } from "@yunedia/i18n";

const dict = {
  en: {
    run: "Run test",
    running: "Running…",
    phaseLatency: "Measuring latency…",
    phaseDownload: "Measuring download…",
    phaseUpload: "Measuring upload…",
    downloaded: "Downloaded so far",
    sent: "Sent so far",
    results: "Results",
    latency: "Latency",
    jitter: "Jitter",
    download: "Download",
    upload: "Upload",
    testedAt: "Tested at",
    notMeasured: "Not measured",
    latencyFailed:
      "Latency measurement failed. The test assets could not be fetched from this server.",
    downloadFailed:
      "Download measurement failed. The test payload (/speed-payload.bin) could not be fetched.",
    uploadUnavailable:
      "Upload test unavailable: the same-origin upload endpoint (/__speed-upload) did not accept the test data in this environment. Download and latency results above are still valid.",
    note: "Results measure the route between your browser and this site's Cloudflare edge over a few seconds. They are estimates: they vary with network congestion, Wi-Fi conditions, VPNs and the distance to the nearest edge, and they are not a measurement of your plan's maximum speed.",
  },
  ja: {
    run: "測定開始",
    running: "測定中…",
    phaseLatency: "遅延を測定中…",
    phaseDownload: "ダウンロード速度を測定中…",
    phaseUpload: "アップロード速度を測定中…",
    downloaded: "受信済み",
    sent: "送信済み",
    results: "測定結果",
    latency: "遅延（レイテンシ）",
    jitter: "ジッター",
    download: "ダウンロード",
    upload: "アップロード",
    testedAt: "測定時刻",
    notMeasured: "未測定",
    latencyFailed:
      "遅延の測定に失敗しました。このサーバーからテスト用アセットを取得できませんでした。",
    downloadFailed:
      "ダウンロード測定に失敗しました。テスト用ペイロード（/speed-payload.bin）を取得できませんでした。",
    uploadUnavailable:
      "アップロード測定は利用できません。この環境では同一オリジンのアップロード用エンドポイント（/__speed-upload）がテストデータを受け付けませんでした。上記のダウンロードと遅延の結果は有効です。",
    note: "結果は、ブラウザからこのサイトのCloudflareエッジまでの経路を数秒間測定した概算です。回線の混雑、Wi-Fiの状態、VPN、最寄りエッジまでの距離で変動し、契約プランの最大速度を保証する測定ではありません。",
  },
  "es": {
    run: "Iniciar prueba",
    running: "Midiendo…",
    phaseLatency: "Midiendo la latencia…",
    phaseDownload: "Midiendo la descarga…",
    phaseUpload: "Midiendo la subida…",
    downloaded: "Descargado hasta ahora",
    sent: "Enviado hasta ahora",
    results: "Resultados",
    latency: "Latencia",
    jitter: "Jitter (fluctuación)",
    download: "Descarga",
    upload: "Subida",
    testedAt: "Medido el",
    notMeasured: "Sin medir",
    latencyFailed: "La medición de latencia falló. No se pudieron obtener los recursos de prueba de este servidor.",
    downloadFailed: "La medición de descarga falló. No se pudo obtener la carga de prueba (/speed-payload.bin).",
    uploadUnavailable: "Prueba de subida no disponible: el endpoint de subida del mismo origen (/__speed-upload) no aceptó los datos de prueba en este entorno. Los resultados de descarga y latencia anteriores siguen siendo válidos.",
    note: "Los resultados miden la ruta entre tu navegador y el edge de Cloudflare más cercano de este sitio durante unos segundos. Son estimaciones: varían según la congestión de la red, las condiciones del Wi-Fi, las VPN y la distancia al edge más cercano, y no miden la velocidad máxima de tu plan.",
  },
  "fr": {
    run: "Lancer le test",
    running: "Mesure en cours…",
    phaseLatency: "Mesure de la latence…",
    phaseDownload: "Mesure du téléchargement descendant…",
    phaseUpload: "Mesure du téléversement…",
    downloaded: "Téléchargé jusqu'ici",
    sent: "Envoyé jusqu'ici",
    results: "Résultats",
    latency: "Latence",
    jitter: "Gigue (jitter)",
    download: "Téléchargement descendant",
    upload: "Téléversement",
    testedAt: "Mesuré le",
    notMeasured: "Non mesuré",
    latencyFailed: "La mesure de la latence a échoué. Les ressources de test n'ont pas pu être récupérées depuis ce serveur.",
    downloadFailed: "La mesure du téléchargement a échoué. La charge de test (/speed-payload.bin) n'a pas pu être récupérée.",
    uploadUnavailable: "Test de téléversement indisponible : le point de terminaison de téléversement de même origine (/__speed-upload) n'a pas accepté les données de test dans cet environnement. Les résultats de téléchargement et de latence ci-dessus restent valides.",
    note: "Les résultats mesurent la route entre votre navigateur et le point d'accès Cloudflare de ce site pendant quelques secondes. Ce sont des estimations : elles varient selon la congestion du réseau, les conditions Wi-Fi, les VPN et la distance jusqu'au point d'accès le plus proche, et elles ne mesurent pas la vitesse maximale de votre forfait.",
  },
  "de": {
    run: "Test starten",
    running: "Messung läuft…",
    phaseLatency: "Latenz wird gemessen…",
    phaseDownload: "Download wird gemessen…",
    phaseUpload: "Upload wird gemessen…",
    downloaded: "Bisher heruntergeladen",
    sent: "Bisher gesendet",
    results: "Ergebnisse",
    latency: "Latenz",
    jitter: "Jitter",
    download: "Download",
    upload: "Upload",
    testedAt: "Gemessen um",
    notMeasured: "Nicht gemessen",
    latencyFailed: "Die Latenzmessung ist fehlgeschlagen. Die Testdateien konnten von diesem Server nicht abgerufen werden.",
    downloadFailed: "Die Download-Messung ist fehlgeschlagen. Die Testdatei (/speed-payload.bin) konnte nicht abgerufen werden.",
    uploadUnavailable: "Upload-Test nicht verfügbar: Der gleichursprüngliche Upload-Endpunkt (/__speed-upload) hat die Testdaten in dieser Umgebung nicht akzeptiert. Die obigen Download- und Latenzergebnisse bleiben gültig.",
    note: "Die Ergebnisse messen die Route zwischen Ihrem Browser und der Cloudflare-Edge dieser Website über einige Sekunden. Es sind Schätzwerte: Sie variieren je nach Netzwerkauslastung, WLAN-Bedingungen, VPNs und der Entfernung zur nächsten Edge und sind keine Messung der maximalen Geschwindigkeit Ihres Tarifs.",
  },
  "pt-BR": {
    run: "Iniciar teste",
    running: "Medindo…",
    phaseLatency: "Medindo a latência…",
    phaseDownload: "Medindo o download…",
    phaseUpload: "Medindo o upload…",
    downloaded: "Baixado até agora",
    sent: "Enviado até agora",
    results: "Resultados",
    latency: "Latência",
    jitter: "Jitter",
    download: "Download",
    upload: "Upload",
    testedAt: "Medido em",
    notMeasured: "Não medido",
    latencyFailed: "A medição de latência falhou. Os arquivos de teste não puderam ser obtidos deste servidor.",
    downloadFailed: "A medição de download falhou. A carga de teste (/speed-payload.bin) não pôde ser obtida.",
    uploadUnavailable: "Teste de upload indisponível: o endpoint de upload da mesma origem (/__speed-upload) não aceitou os dados de teste neste ambiente. Os resultados de download e latência acima continuam válidos.",
    note: "Os resultados medem a rota entre o seu navegador e a borda da Cloudflare deste site durante alguns segundos. São estimativas: variam com o congestionamento da rede, as condições do Wi-Fi, VPNs e a distância até a borda mais próxima, e não são uma medição da velocidade máxima do seu plano.",
  },
  "ko": {
    run: "측정 시작",
    running: "측정 중…",
    phaseLatency: "지연 시간 측정 중…",
    phaseDownload: "다운로드 측정 중…",
    phaseUpload: "업로드 측정 중…",
    downloaded: "지금까지 다운로드됨",
    sent: "지금까지 전송됨",
    results: "결과",
    latency: "지연 시간",
    jitter: "지터",
    download: "다운로드",
    upload: "업로드",
    testedAt: "측정 시각",
    notMeasured: "측정 안 됨",
    latencyFailed: "지연 시간 측정에 실패했습니다. 이 서버에서 테스트 자산을 가져올 수 없었습니다.",
    downloadFailed: "다운로드 측정에 실패했습니다. 테스트 페이로드(/speed-payload.bin)를 가져올 수 없었습니다.",
    uploadUnavailable: "업로드 테스트를 사용할 수 없습니다. 이 환경에서는 동일 출처 업로드 엔드포인트(/__speed-upload)가 테스트 데이터를 수락하지 않았습니다. 위의 다운로드 및 지연 시간 결과는 여전히 유효합니다.",
    note: "결과는 몇 초 동안 브라우저와 이 사이트의 Cloudflare 엣지 사이의 경로를 측정한 값입니다. 이는 추정치로, 네트워크 혼잡, Wi-Fi 상태, VPN, 가장 가까운 엣지까지의 거리에 따라 달라지며, 요금제의 최대 속도를 측정한 값이 아닙니다.",
  },
  "zh-Hans": {
    run: "开始测速",
    running: "测速中…",
    phaseLatency: "正在测量延迟…",
    phaseDownload: "正在测量下载速度…",
    phaseUpload: "正在测量上传速度…",
    downloaded: "已下载",
    sent: "已发送",
    results: "结果",
    latency: "延迟",
    jitter: "抖动",
    download: "下载",
    upload: "上传",
    testedAt: "测速时间",
    notMeasured: "未测量",
    latencyFailed: "延迟测量失败。无法从此服务器获取测试资源。",
    downloadFailed: "下载测量失败。无法获取测试负载（/speed-payload.bin）。",
    uploadUnavailable: "上传测试不可用：同源上传端点（/__speed-upload）在当前环境中未接受测试数据。上方的下载和延迟结果仍然有效。",
    note: "结果测量的是数秒内浏览器与本站 Cloudflare 边缘节点之间的路径。它们是估算值，会随网络拥塞、Wi-Fi 状况、VPN 以及到最近边缘节点的距离而变化，并非对套餐最高速度的测量。",
  },
  "zh-Hant": {
    run: "開始測速",
    running: "測速中…",
    phaseLatency: "正在測量延遲…",
    phaseDownload: "正在測量下載速度…",
    phaseUpload: "正在測量上傳速度…",
    downloaded: "已下載",
    sent: "已傳送",
    results: "結果",
    latency: "延遲",
    jitter: "抖動",
    download: "下載",
    upload: "上傳",
    testedAt: "測速時間",
    notMeasured: "未測量",
    latencyFailed: "延遲測量失敗。無法從此伺服器取得測試資源。",
    downloadFailed: "下載測量失敗。無法取得測試負載（/speed-payload.bin）。",
    uploadUnavailable: "上傳測試無法使用：同源上傳端點（/__speed-upload）在目前環境中未接受測試資料。上方的下載和延遲結果仍然有效。",
    note: "結果測量的是數秒內瀏覽器與本站 Cloudflare 邊緣節點之間的路徑。它們是估算值，會隨網路壅塞、Wi-Fi 狀況、VPN 以及到最近邊緣節點的距離而變化，並非對方案最高速度的測量。",
  },
  "hi": {
    run: "टेस्ट शुरू करें",
    running: "मापा जा रहा है…",
    phaseLatency: "विलंबता मापी जा रही है…",
    phaseDownload: "डाउनलोड मापा जा रहा है…",
    phaseUpload: "अपलोड मापा जा रहा है…",
    downloaded: "अब तक डाउनलोड किया गया",
    sent: "अब तक भेजा गया",
    results: "परिणाम",
    latency: "विलंबता (Latency)",
    jitter: "जिटर (Jitter)",
    download: "डाउनलोड",
    upload: "अपलोड",
    testedAt: "मापन समय",
    notMeasured: "मापा नहीं गया",
    latencyFailed: "विलंबता मापन विफल रहा। इस सर्वर से टेस्ट एसेट प्राप्त नहीं किए जा सके।",
    downloadFailed: "डाउनलोड मापन विफल रहा। टेस्ट पेलोड (/speed-payload.bin) प्राप्त नहीं किया जा सका।",
    uploadUnavailable: "अपलोड टेस्ट उपलब्ध नहीं है: समान-मूल अपलोड एंडपॉइंट (/__speed-upload) ने इस परिवेश में टेस्ट डेटा स्वीकार नहीं किया। ऊपर दिए गए डाउनलोड और विलंबता परिणाम अभी भी मान्य हैं।",
    note: "परिणाम कुछ सेकंड में आपके ब्राउज़र और इस साइट के Cloudflare edge के बीच के मार्ग को मापते हैं। ये अनुमान हैं: ये नेटवर्क भीड़, Wi-Fi स्थितियों, VPN और निकटतम edge की दूरी के अनुसार बदलते हैं, और ये आपके प्लान की अधिकतम गति का मापन नहीं हैं।",
  },
  "ar": {
    run: "بدء الاختبار",
    running: "جارٍ القياس…",
    phaseLatency: "جارٍ قياس زمن الاستجابة…",
    phaseDownload: "جارٍ قياس التنزيل…",
    phaseUpload: "جارٍ قياس الرفع…",
    downloaded: "تم تنزيله حتى الآن",
    sent: "تم إرساله حتى الآن",
    results: "النتائج",
    latency: "زمن الاستجابة",
    jitter: "الاهتزاز (Jitter)",
    download: "التنزيل",
    upload: "الرفع",
    testedAt: "وقت القياس",
    notMeasured: "غير مُقاس",
    latencyFailed: "فشل قياس زمن الاستجابة. تعذّر جلب ملفات الاختبار من هذا الخادم.",
    downloadFailed: "فشل قياس التنزيل. تعذّر جلب حمولة الاختبار (/speed-payload.bin).",
    uploadUnavailable: "اختبار الرفع غير متاح: لم تقبل نقطة نهاية الرفع من نفس المصدر (/__speed-upload) بيانات الاختبار في هذه البيئة. تظل نتائج التنزيل وزمن الاستجابة أعلاه صالحة.",
    note: "تقيس النتائج المسار بين متصفحك وحافة Cloudflare لهذا الموقع خلال بضع ثوانٍ. وهي تقديرات: تختلف حسب ازدحام الشبكة وحالة Wi-Fi وشبكات VPN والمسافة إلى أقرب حافة، وليست قياسًا للسرعة القصوى لخطتك.",
  },
  "id": {
    run: "Mulai tes",
    running: "Mengukur…",
    phaseLatency: "Mengukur latensi…",
    phaseDownload: "Mengukur unduhan…",
    phaseUpload: "Mengukur unggahan…",
    downloaded: "Diunduh sejauh ini",
    sent: "Terkirim sejauh ini",
    results: "Hasil",
    latency: "Latensi",
    jitter: "Jitter",
    download: "Unduh",
    upload: "Unggah",
    testedAt: "Diukur pada",
    notMeasured: "Tidak diukur",
    latencyFailed: "Pengukuran latensi gagal. Aset pengujian tidak dapat diambil dari server ini.",
    downloadFailed: "Pengukuran unduhan gagal. Muatan pengujian (/speed-payload.bin) tidak dapat diambil.",
    uploadUnavailable: "Tes unggah tidak tersedia: endpoint unggah same-origin (/__speed-upload) tidak menerima data pengujian di lingkungan ini. Hasil unduhan dan latensi di atas tetap valid.",
    note: "Hasil mengukur rute antara browser Anda dan edge Cloudflare situs ini selama beberapa detik. Ini adalah perkiraan: hasilnya bervariasi tergantung kepadatan jaringan, kondisi Wi-Fi, VPN, dan jarak ke edge terdekat, dan bukan pengukuran kecepatan maksimum paket Anda.",
  },
} as const;

type Phase = "idle" | "latency" | "download" | "upload" | "done";

interface Results {
  latencyMs: number | null;
  jitterMs: number | null;
  downloadMbps: number | null;
  uploadMbps: number | null;
  testedAt: string;
}

function cacheBust(path: string): string {
  const rand = Math.random().toString(36).slice(2) + Date.now().toString(36);
  return `${path}?speedtest=${rand}`;
}

async function measureLatency(): Promise<{ avg: number; jitter: number }> {
  const samples: number[] = [];
  for (let i = 0; i < 5; i++) {
    const started = performance.now();
    const response = await fetch(cacheBust("/favicon.svg"), { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    // Consume the body so the timing covers the full round trip.
    await response.arrayBuffer();
    samples.push(performance.now() - started);
  }
  const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
  let jitter = 0;
  for (let i = 1; i < samples.length; i++) {
    jitter += Math.abs(samples[i]! - samples[i - 1]!);
  }
  jitter /= samples.length - 1;
  return { avg, jitter };
}

async function measureDownload(onProgress: (bytes: number) => void): Promise<number> {
  let totalBytes = 0;
  let totalMs = 0;
  const deadline = performance.now() + 10_000;
  let rounds = 0;
  while (rounds < 4 && performance.now() < deadline) {
    const started = performance.now();
    const response = await fetch(cacheBust("/speed-payload.bin"), { cache: "no-store" });
    if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`);
    const reader = response.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      onProgress(totalBytes);
    }
    totalMs += performance.now() - started;
    rounds++;
  }
  if (totalBytes === 0 || totalMs === 0) throw new Error("No data received");
  return totalBytes * 8 / (totalMs / 1000) / 1_000_000;
}

/** A 1 MiB buffer filled with random bytes (getRandomValues is capped at 64 KiB per call). */
function makeUploadChunk(): Uint8Array {
  const chunk = new Uint8Array(1024 * 1024);
  const slice = 65_536;
  for (let offset = 0; offset < chunk.length; offset += slice) {
    crypto.getRandomValues(chunk.subarray(offset, offset + slice));
  }
  return chunk;
}

async function measureUpload(onProgress: (bytes: number) => void): Promise<number> {
  const chunk = makeUploadChunk();
  let sentBytes = 0;
  let totalMs = 0;
  const deadline = performance.now() + 8_000;
  for (;;) {
    const body = new Blob([chunk.buffer as ArrayBuffer], {
      type: "application/octet-stream",
    });
    const started = performance.now();
    const response = await fetch("/__speed-upload", {
      method: "POST",
      body,
      cache: "no-store",
    });
    totalMs += performance.now() - started;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    sentBytes += chunk.byteLength;
    onProgress(sentBytes);
    if (performance.now() >= deadline) break;
  }
  if (sentBytes === 0 || totalMs === 0) throw new Error("No data acknowledged");
  return sentBytes * 8 / (totalMs / 1000) / 1_000_000;
}

function formatMbps(value: number | null, fallback: string): string {
  return value === null ? fallback : `${value.toFixed(2)} Mbps`;
}

function formatMs(value: number | null, fallback: string): string {
  return value === null ? fallback : `${value.toFixed(1)} ms`;
}

export default function SpeedTest({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [phase, setPhase] = useState<Phase>("idle");
  const [progressMb, setProgressMb] = useState(0);
  const [results, setResults] = useState<Results | null>(null);
  const [latencyError, setLatencyError] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  const [uploadError, setUploadError] = useState(false);
  const lastShownMb = useRef(0);

  const running = phase === "latency" || phase === "download" || phase === "upload";

  const reportProgress = (bytes: number) => {
    const mb = bytes / (1024 * 1024);
    if (mb - lastShownMb.current >= 0.1 || bytes === 0) {
      lastShownMb.current = mb;
      setProgressMb(mb);
    }
  };

  const onRun = async () => {
    setResults(null);
    setLatencyError(false);
    setDownloadError(false);
    setUploadError(false);
    lastShownMb.current = 0;
    setProgressMb(0);

    let latencyMs: number | null = null;
    let jitterMs: number | null = null;
    let downloadMbps: number | null = null;
    let uploadMbps: number | null = null;

    setPhase("latency");
    try {
      const latency = await measureLatency();
      latencyMs = latency.avg;
      jitterMs = latency.jitter;
    } catch {
      setLatencyError(true);
    }

    setPhase("download");
    lastShownMb.current = 0;
    setProgressMb(0);
    try {
      downloadMbps = await measureDownload(reportProgress);
    } catch {
      setDownloadError(true);
    }

    setPhase("upload");
    lastShownMb.current = 0;
    setProgressMb(0);
    try {
      uploadMbps = await measureUpload(reportProgress);
    } catch {
      setUploadError(true);
    }

    setResults({
      latencyMs,
      jitterMs,
      downloadMbps,
      uploadMbps,
      testedAt: new Date().toLocaleString(localeTag(locale)),
    });
    setPhase("done");
  };

  const phaseLabel =
    phase === "latency"
      ? s.phaseLatency
      : phase === "download"
        ? s.phaseDownload
        : phase === "upload"
          ? s.phaseUpload
          : null;

  return (
    <div>
      <div className="yt-row" style={{ flexWrap: "wrap", alignItems: "center" }}>
        <button
          type="button"
          className="yt-btn yt-btn-primary"
          onClick={onRun}
          disabled={running}
        >
          {running ? s.running : s.run}
        </button>
        {phaseLabel && <span role="status">{phaseLabel}</span>}
        {phase === "download" && (
          <span className="yt-muted">
            {s.downloaded}: {progressMb.toFixed(1)} MB
          </span>
        )}
        {phase === "upload" && (
          <span className="yt-muted">
            {s.sent}: {progressMb.toFixed(1)} MB
          </span>
        )}
      </div>

      {latencyError && (
        <p className="yt-error" role="alert">
          {s.latencyFailed}
        </p>
      )}
      {downloadError && (
        <p className="yt-error" role="alert">
          {s.downloadFailed}
        </p>
      )}
      {uploadError && (
        <p className="yt-error" role="alert">
          {s.uploadUnavailable}
        </p>
      )}

      {results && (
        <div>
          <h3>{s.results}</h3>
          <table className="yt-table">
            <tbody>
              <tr>
                <td>{s.latency}</td>
                <td>{formatMs(results.latencyMs, s.notMeasured)}</td>
              </tr>
              <tr>
                <td>{s.jitter}</td>
                <td>{formatMs(results.jitterMs, s.notMeasured)}</td>
              </tr>
              <tr>
                <td>{s.download}</td>
                <td>{formatMbps(results.downloadMbps, s.notMeasured)}</td>
              </tr>
              <tr>
                <td>{s.upload}</td>
                <td>{formatMbps(results.uploadMbps, s.notMeasured)}</td>
              </tr>
              <tr>
                <td>{s.testedAt}</td>
                <td>{results.testedAt}</td>
              </tr>
            </tbody>
          </table>
          <p className="yt-muted">{s.note}</p>
        </div>
      )}
    </div>
  );
}
