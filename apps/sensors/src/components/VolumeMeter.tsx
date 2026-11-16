import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";

interface Props {
  locale: Locale;
}

const STR = {
  en: {
    start: "Start measuring",
    stop: "Stop",
    current: "Current level",
    peak: "Peak (hold)",
    resetPeak: "Reset peak",
    waiting: "Press Start measuring and allow microphone access.",
    denied:
      "Microphone access was not granted, so the level cannot be measured. Check the browser's site permissions and try again.",
    unsupported:
      "This browser does not provide microphone access (getUserMedia), so the meter cannot run. Try a current version of Chrome, Edge, Firefox or Safari.",
    warningTitle: "This is a relative level (dBFS), not a sound pressure level",
    warning:
      "The value shown is in decibels relative to digital full scale (dBFS): 0 dBFS is the loudest signal the microphone input can represent, and quieter sounds are negative. It is NOT a calibrated sound pressure level (dB SPL), so it cannot tell you how loud a sound physically is. Microphone sensitivity, automatic gain control and distance change the reading from device to device — use it only to compare levels on the same device in the same session.",
    note: "The microphone is only used after you press Start and is released when you press Stop. Audio is analyzed on this device and is never recorded or sent anywhere.",
  },
  ja: {
    start: "測定を開始",
    stop: "停止",
    current: "現在のレベル",
    peak: "ピーク（ホールド）",
    resetPeak: "ピークをリセット",
    waiting: "「測定を開始」を押してマイクの使用を許可してください。",
    denied:
      "マイクの使用が許可されなかったため、レベルを測定できません。ブラウザのサイト権限を確認してから再度お試しください。",
    unsupported:
      "このブラウザはマイクへのアクセス（getUserMedia）を提供していないため、メーターを実行できません。Chrome、Edge、Firefox、Safari の最新版でお試しください。",
    warningTitle: "これは相対レベル（dBFS）であり、音圧レベルではありません",
    warning:
      "表示される値はフルスケール比のデシベル（dBFS）です。0 dBFS がマイク入力で表現できる最大の信号で、静かな音ほど負の大きな値になります。校正された音圧レベル（dB SPL）ではないため、音の物理的な大きさを表すことはできません。マイクの感度、自動ゲイン制御、距離によって値は端末ごとに変わります。同じ端末・同じセッション内での相対比較にのみ使ってください。",
    note: "マイクは「測定を開始」を押した後にのみ使われ、「停止」で解放されます。音声はこの端末上で解析され、録音も送信もされません。",
  },
  es: {
    start: "Iniciar medición",
    stop: "Detener",
    current: "Nivel actual",
    peak: "Pico (retenido)",
    resetPeak: "Restablecer pico",
    waiting: "Pulsa Iniciar medición y permite el acceso al micrófono.",
    denied:
      "No se concedió el acceso al micrófono, por lo que no se puede medir el nivel. Revisa los permisos del sitio en el navegador e inténtalo de nuevo.",
    unsupported:
      "Este navegador no ofrece acceso al micrófono (getUserMedia), por lo que el medidor no puede funcionar. Prueba con una versión actual de Chrome, Edge, Firefox o Safari.",
    warningTitle: "Esto es un nivel relativo (dBFS), no un nivel de presión sonora",
    warning:
      "El valor mostrado está en decibelios relativos a la escala completa digital (dBFS): 0 dBFS es la señal más fuerte que la entrada del micrófono puede representar, y los sonidos más silenciosos son negativos. NO es un nivel de presión sonora calibrado (dB SPL), por lo que no puede indicar qué tan fuerte es físicamente un sonido. La sensibilidad del micrófono, el control automático de ganancia y la distancia cambian la lectura de un dispositivo a otro: úsalo solo para comparar niveles en el mismo dispositivo y en la misma sesión.",
    note: "El micrófono solo se usa después de pulsar Iniciar y se libera al pulsar Detener. El audio se analiza en este dispositivo y nunca se graba ni se envía a ningún sitio.",
  },
  fr: {
    start: "Démarrer la mesure",
    stop: "Arrêter",
    current: "Niveau actuel",
    peak: "Crête (maintenue)",
    resetPeak: "Réinitialiser la crête",
    waiting: "Appuyez sur Démarrer la mesure et autorisez l'accès au microphone.",
    denied:
      "L'accès au microphone n'a pas été accordé, le niveau ne peut donc pas être mesuré. Vérifiez les autorisations du site dans le navigateur et réessayez.",
    unsupported:
      "Ce navigateur ne fournit pas d'accès au microphone (getUserMedia), le mesureur ne peut donc pas fonctionner. Essayez une version récente de Chrome, Edge, Firefox ou Safari.",
    warningTitle: "Il s'agit d'un niveau relatif (dBFS), pas d'un niveau de pression acoustique",
    warning:
      "La valeur affichée est en décibels par rapport à la pleine échelle numérique (dBFS) : 0 dBFS est le signal le plus fort que l'entrée microphone peut représenter, et les sons plus faibles sont négatifs. Ce n'est PAS un niveau de pression acoustique calibré (dB SPL), elle ne peut donc pas indiquer l'intensité physique d'un son. La sensibilité du microphone, le contrôle automatique de gain et la distance modifient la lecture d'un appareil à l'autre — utilisez-la uniquement pour comparer des niveaux sur le même appareil et au cours de la même session.",
    note: "Le microphone n'est utilisé qu'après avoir appuyé sur Démarrer et est libéré lorsque vous appuyez sur Arrêter. L'audio est analysé sur cet appareil et n'est jamais enregistré ni envoyé où que ce soit.",
  },
  de: {
    start: "Messung starten",
    stop: "Stopp",
    current: "Aktueller Pegel",
    peak: "Spitze (gehalten)",
    resetPeak: "Spitze zurücksetzen",
    waiting: "Drücken Sie auf Messung starten und erlauben Sie den Mikrofonzugriff.",
    denied:
      "Der Mikrofonzugriff wurde nicht erteilt, daher kann der Pegel nicht gemessen werden. Überprüfen Sie die Website-Berechtigungen des Browsers und versuchen Sie es erneut.",
    unsupported:
      "Dieser Browser bietet keinen Mikrofonzugriff (getUserMedia), daher kann das Messgerät nicht ausgeführt werden. Versuchen Sie es mit einer aktuellen Version von Chrome, Edge, Firefox oder Safari.",
    warningTitle: "Dies ist ein relativer Pegel (dBFS), kein Schalldruckpegel",
    warning:
      "Der angezeigte Wert ist in Dezibel relativ zum digitalen Vollpegel (dBFS) angegeben: 0 dBFS ist das lauteste Signal, das der Mikrofoneingang darstellen kann, und leisere Geräusche sind negativ. Es handelt sich NICHT um einen kalibrierten Schalldruckpegel (dB SPL), daher kann er nicht angeben, wie laut ein Geräusch physikalisch ist. Mikrofonempfindlichkeit, automatische Verstärkungsregelung und Entfernung verändern den Messwert von Gerät zu Gerät — verwenden Sie ihn nur zum Vergleichen von Pegeln auf demselben Gerät in derselben Sitzung.",
    note: "Das Mikrofon wird erst verwendet, nachdem Sie auf Start gedrückt haben, und wird freigegeben, wenn Sie auf Stopp drücken. Audio wird auf diesem Gerät analysiert und niemals aufgezeichnet oder irgendwohin gesendet.",
  },
  "pt-BR": {
    start: "Iniciar medição",
    stop: "Parar",
    current: "Nível atual",
    peak: "Pico (retido)",
    resetPeak: "Redefinir pico",
    waiting: "Pressione Iniciar medição e permita o acesso ao microfone.",
    denied:
      "O acesso ao microfone não foi concedido, portanto o nível não pode ser medido. Verifique as permissões do site no navegador e tente novamente.",
    unsupported:
      "Este navegador não oferece acesso ao microfone (getUserMedia), portanto o medidor não pode ser executado. Tente uma versão atual do Chrome, Edge, Firefox ou Safari.",
    warningTitle: "Este é um nível relativo (dBFS), não um nível de pressão sonora",
    warning:
      "O valor exibido está em decibéis relativos à escala completa digital (dBFS): 0 dBFS é o sinal mais alto que a entrada do microfone pode representar, e sons mais silenciosos são negativos. NÃO é um nível de pressão sonora calibrado (dB SPL), portanto não pode indicar o quão alto um som é fisicamente. A sensibilidade do microfone, o controle automático de ganho e a distância alteram a leitura de um dispositivo para outro — use-o apenas para comparar níveis no mesmo dispositivo e na mesma sessão.",
    note: "O microfone só é usado depois que você pressiona Iniciar e é liberado quando você pressiona Parar. O áudio é analisado neste dispositivo e nunca é gravado nem enviado para lugar nenhum.",
  },
  ko: {
    start: "측정 시작",
    stop: "중지",
    current: "현재 레벨",
    peak: "피크 (홀드)",
    resetPeak: "피크 초기화",
    waiting: "측정 시작을 누르고 마이크 접근을 허용하세요.",
    denied:
      "마이크 접근이 허용되지 않아 레벨을 측정할 수 없습니다. 브라우저의 사이트 권한을 확인하고 다시 시도하세요.",
    unsupported:
      "이 브라우저는 마이크 접근(getUserMedia)을 제공하지 않아 미터를 실행할 수 없습니다. 최신 버전의 Chrome, Edge, Firefox 또는 Safari를 사용해 보세요.",
    warningTitle: "이것은 음압 레벨이 아닌 상대 레벨(dBFS)입니다",
    warning:
      "표시되는 값은 디지털 풀 스케일 기준 데시벨(dBFS)입니다. 0 dBFS는 마이크 입력이 표현할 수 있는 가장 큰 신호이며, 더 조용한 소리는 음수입니다. 보정된 음압 레벨(dB SPL)이 아니므로 소리가 물리적으로 얼마나 큰지 알려줄 수 없습니다. 마이크 감도, 자동 게인 제어, 거리에 따라 기기마다 측정값이 달라집니다 — 같은 기기, 같은 세션 내에서 레벨을 비교하는 용도로만 사용하세요.",
    note: "마이크는 시작을 누른 후에만 사용되며 중지를 누르면 해제됩니다. 오디오는 이 기기에서 분석되며 녹음되거나 어디로도 전송되지 않습니다.",
  },
  "zh-Hans": {
    start: "开始测量",
    stop: "停止",
    current: "当前电平",
    peak: "峰值（保持）",
    resetPeak: "重置峰值",
    waiting: "点击“开始测量”并允许使用麦克风。",
    denied:
      "未获得麦克风访问权限，因此无法测量电平。请检查浏览器的网站权限后重试。",
    unsupported:
      "此浏览器不提供麦克风访问（getUserMedia），因此无法运行电平表。请尝试使用最新版本的 Chrome、Edge、Firefox 或 Safari。",
    warningTitle: "这是相对电平（dBFS），不是声压级",
    warning:
      "显示的值是相对于数字满刻度的分贝（dBFS）：0 dBFS 是麦克风输入可表示的最强信号，更安静的声音为负值。它不是经过校准的声压级（dB SPL），因此无法说明声音在物理上有多响。麦克风灵敏度、自动增益控制和距离都会使不同设备的读数不同——请仅用于在同一设备、同一会话中比较电平。",
    note: "麦克风仅在您点击开始后使用，点击停止后即释放。音频在本设备上分析，绝不会被录制或发送到任何地方。",
  },
  "zh-Hant": {
    start: "開始測量",
    stop: "停止",
    current: "目前電平",
    peak: "峰值（保持）",
    resetPeak: "重設峰值",
    waiting: "按下「開始測量」並允許使用麥克風。",
    denied:
      "未獲得麥克風存取權限，因此無法測量電平。請檢查瀏覽器的網站權限後再試一次。",
    unsupported:
      "此瀏覽器不提供麥克風存取（getUserMedia），因此無法執行電平表。請嘗試使用最新版本的 Chrome、Edge、Firefox 或 Safari。",
    warningTitle: "這是相對電平（dBFS），不是聲壓級",
    warning:
      "顯示的值是相對於數位滿刻度的分貝（dBFS）：0 dBFS 是麥克風輸入可表示的最強訊號，較安靜的聲音為負值。它不是經過校準的聲壓級（dB SPL），因此無法說明聲音在物理上有多大聲。麥克風靈敏度、自動增益控制和距離都會使不同裝置的讀數不同——請僅用於在同一裝置、同一工作階段中比較電平。",
    note: "麥克風僅在您按下開始後使用，按下停止後即釋放。音訊在本裝置上分析，絕不會被錄製或傳送到任何地方。",
  },
  hi: {
    start: "माप शुरू करें",
    stop: "रोकें",
    current: "वर्तमान स्तर",
    peak: "पीक (होल्ड)",
    resetPeak: "पीक रीसेट करें",
    waiting: "माप शुरू करें दबाएँ और माइक्रोफ़ोन एक्सेस की अनुमति दें।",
    denied:
      "माइक्रोफ़ोन एक्सेस नहीं दिया गया, इसलिए स्तर मापा नहीं जा सकता। ब्राउज़र की साइट अनुमतियाँ जाँचें और फिर से कोशिश करें।",
    unsupported:
      "यह ब्राउज़र माइक्रोफ़ोन एक्सेस (getUserMedia) प्रदान नहीं करता, इसलिए मीटर नहीं चल सकता। Chrome, Edge, Firefox या Safari के वर्तमान संस्करण का उपयोग करें।",
    warningTitle: "यह एक सापेक्ष स्तर (dBFS) है, ध्वनि दबाव स्तर नहीं",
    warning:
      "दिखाया गया मान डिजिटल फुल स्केल के सापेक्ष डेसिबल (dBFS) में है: 0 dBFS सबसे तेज़ सिग्नल है जिसे माइक्रोफ़ोन इनपुट दर्शा सकता है, और शांत ध्वनियाँ ऋणात्मक होती हैं। यह कैलिब्रेट किया गया ध्वनि दबाव स्तर (dB SPL) नहीं है, इसलिए यह नहीं बता सकता कि कोई ध्वनि भौतिक रूप से कितनी तेज़ है। माइक्रोफ़ोन संवेदनशीलता, स्वचालित गेन नियंत्रण और दूरी के कारण रीडिंग डिवाइस-दर-डिवाइस बदलती है — इसका उपयोग केवल एक ही डिवाइस पर एक ही सत्र में स्तरों की तुलना के लिए करें।",
    note: "माइक्रोफ़ोन का उपयोग केवल आपके द्वारा शुरू दबाने के बाद होता है और रोकें दबाने पर रिलीज़ हो जाता है। ऑडियो का विश्लेषण इस डिवाइस पर किया जाता है और इसे कभी रिकॉर्ड या कहीं भेजा नहीं जाता।",
  },
  ar: {
    start: "بدء القياس",
    stop: "إيقاف",
    current: "المستوى الحالي",
    peak: "الذروة (مثبتة)",
    resetPeak: "إعادة تعيين الذروة",
    waiting: "اضغط على بدء القياس واسمح بالوصول إلى الميكروفون.",
    denied:
      "لم يتم منح الوصول إلى الميكروفون، لذا لا يمكن قياس المستوى. تحقق من أذونات الموقع في المتصفح وحاول مرة أخرى.",
    unsupported:
      "لا يوفر هذا المتصفح الوصول إلى الميكروفون (getUserMedia)، لذا لا يمكن تشغيل العداد. جرّب إصدارًا حديثًا من Chrome أو Edge أو Firefox أو Safari.",
    warningTitle: "هذا مستوى نسبي (dBFS)، وليس مستوى ضغط صوت",
    warning:
      "القيمة المعروضة هي بالديسيبل نسبة إلى المقياس الرقمي الكامل (dBFS): 0 dBFS هي أقوى إشارة يمكن لإدخال الميكروفون تمثيلها، والأصوات الأهدأ تكون سالبة. إنها ليست مستوى ضغط صوت معايرًا (dB SPL)، لذا لا يمكنها إخبارك بمدى ارتفاع الصوت فعليًا. تغيّر حساسية الميكروفون والتحكم التلقائي في الكسب والمسافة القراءة من جهاز إلى آخر — استخدمها فقط لمقارنة المستويات على الجهاز نفسه وفي الجلسة نفسها.",
    note: "يُستخدم الميكروفون فقط بعد الضغط على بدء ويتم تحريره عند الضغط على إيقاف. يتم تحليل الصوت على هذا الجهاز ولا يتم تسجيله أو إرساله إلى أي مكان أبدًا.",
  },
  id: {
    start: "Mulai mengukur",
    stop: "Berhenti",
    current: "Level saat ini",
    peak: "Puncak (tahan)",
    resetPeak: "Atur ulang puncak",
    waiting: "Tekan Mulai mengukur dan izinkan akses mikrofon.",
    denied:
      "Akses mikrofon tidak diberikan, sehingga level tidak dapat diukur. Periksa izin situs di browser dan coba lagi.",
    unsupported:
      "Browser ini tidak menyediakan akses mikrofon (getUserMedia), sehingga meter tidak dapat dijalankan. Coba versi terbaru Chrome, Edge, Firefox, atau Safari.",
    warningTitle: "Ini adalah level relatif (dBFS), bukan level tekanan suara",
    warning:
      "Nilai yang ditampilkan dalam desibel relatif terhadap skala penuh digital (dBFS): 0 dBFS adalah sinyal terkeras yang dapat direpresentasikan oleh input mikrofon, dan suara yang lebih pelan bernilai negatif. Ini BUKAN level tekanan suara yang terkalibrasi (dB SPL), sehingga tidak dapat menunjukkan seberapa keras suara secara fisik. Sensitivitas mikrofon, kontrol gain otomatis, dan jarak mengubah pembacaan dari satu perangkat ke perangkat lain — gunakan hanya untuk membandingkan level pada perangkat yang sama dalam sesi yang sama.",
    note: "Mikrofon hanya digunakan setelah Anda menekan Mulai dan dilepaskan saat Anda menekan Berhenti. Audio dianalisis di perangkat ini dan tidak pernah direkam atau dikirim ke mana pun.",
  },
} as const;

const FLOOR_DB = -80;

export default function VolumeMeter({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  // Capability probe: the server cannot know which APIs the browser
  // has, so probing during render makes the first client render differ
  // from the server render and hydration fails (React error #418).
  // Probe in an effect instead; null means "not probed yet" and the
  // component renders nothing until the probe lands.
  const [supported, setSupported] = useState<boolean | null>(null);
  useEffect(() => {
    setSupported(!!navigator.mediaDevices?.getUserMedia);
  }, []);
  const [running, setRunning] = useState(false);
  const [db, setDb] = useState<number | null>(null);
  const [peak, setPeak] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef(0);

  const stopAll = () => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (ctxRef.current && ctxRef.current.state !== "closed") {
      void ctxRef.current.close().catch(() => undefined);
    }
    ctxRef.current = null;
    setRunning(false);
    setDb(null);
  };

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (ctxRef.current && ctxRef.current.state !== "closed") {
        void ctxRef.current.close().catch(() => undefined);
      }
    };
  }, []);

  const start = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const ctx = new AudioContext();
      ctxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      const buffer = new Float32Array(analyser.fftSize);
      const loop = () => {
        analyser.getFloatTimeDomainData(buffer);
        let sum = 0;
        for (let i = 0; i < buffer.length; i++) {
          const v = buffer[i] as number;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / buffer.length);
        const value = rms <= 0 ? FLOOR_DB : Math.max(FLOOR_DB, 20 * Math.log10(rms));
        setDb(value);
        setPeak((prev) => (prev === null || value > prev ? value : prev));
        rafRef.current = requestAnimationFrame(loop);
      };
      loop();
      setRunning(true);
    } catch {
      setError(s.denied);
      stopAll();
    }
  };

  const percent = db === null ? 0 : Math.min(100, Math.max(0, ((db - FLOOR_DB) / -FLOOR_DB) * 100));

  if (supported === null) return null;
  if (!supported) {
    return (
      <div className="yt-tool-panel">
        <p className="yt-error" role="alert">{s.unsupported}</p>
      </div>
    );
  }

  return (
    <div className="yt-tool-panel">
      <div className="yt-card" style={{ padding: "12px 14px", borderLeft: "4px solid #d97706" }}>
        <strong>{s.warningTitle}</strong>
        <p style={{ margin: "6px 0 0" }}>{s.warning}</p>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: "20px", flexWrap: "wrap", marginTop: "16px" }}>
        <span aria-live="polite">
          <span className="yt-big-display" style={{ fontVariantNumeric: "tabular-nums" }}>
            {db === null ? "--.-" : db.toFixed(1)}
          </span>{" "}
          <span className="yt-muted">dBFS · {s.current}</span>
        </span>
        <span className="yt-muted">
          {s.peak}: {peak === null ? "--.-" : peak.toFixed(1)} dBFS
        </span>
      </div>
      <div
        role="img"
        aria-label={`${s.current}: ${db === null ? "-" : `${db.toFixed(1)} dBFS`}`}
        style={{
          height: "26px",
          borderRadius: "6px",
          background: "var(--yt-surface-2, #e5e7eb)",
          overflow: "hidden",
          marginTop: "10px",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${percent}%`,
            background:
              percent > 88 ? "#dc2626" : percent > 70 ? "#d97706" : "#16a34a",
            transition: "width 60ms linear",
          }}
        />
      </div>
      <div className="yt-row" style={{ marginTop: "12px" }}>
        {running ? (
          <button type="button" className="yt-btn yt-btn-danger" onClick={stopAll}>{s.stop}</button>
        ) : (
          <button type="button" className="yt-btn yt-btn-primary" onClick={() => void start()}>{s.start}</button>
        )}
        <button
          type="button"
          className="yt-btn"
          onClick={() => setPeak(db)}
          disabled={peak === null}
        >
          {s.resetPeak}
        </button>
        {!running && <span className="yt-muted">{s.waiting}</span>}
      </div>
      {error && (
        <p className="yt-error" role="alert" style={{ marginTop: "10px" }}>{error}</p>
      )}
      <p className="yt-muted" style={{ marginTop: "14px" }}>{s.note}</p>
    </div>
  );
}
