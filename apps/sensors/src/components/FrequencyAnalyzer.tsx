import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";

interface Props {
  locale: Locale;
}

const STR = {
  en: {
    modeLabel: "Mode",
    modeMic: "Microphone",
    modeFile: "Audio file",
    startMic: "Start microphone",
    stop: "Stop",
    chooseFile: "Choose an audio file",
    play: "Play",
    pause: "Pause",
    dominant: "Dominant frequency",
    note: "Nearest note",
    cents: "cents",
    noSignal: "No clear peak yet — make a sound or play the file.",
    denied:
      "Microphone access was not granted. Check the browser's site permissions and try again.",
    unsupported:
      "This browser does not provide the Web Audio API, so the analyzer cannot run.",
    fileError: "That file could not be decoded as audio by this browser.",
    noteText:
      "Analysis runs on this device. In microphone mode the mic is released as soon as you stop; files you open are decoded locally and never uploaded.",
  },
  ja: {
    modeLabel: "モード",
    modeMic: "マイク",
    modeFile: "音声ファイル",
    startMic: "マイクを開始",
    stop: "停止",
    chooseFile: "音声ファイルを選択",
    play: "再生",
    pause: "一時停止",
    dominant: "主成分の周波数",
    note: "最も近い音名",
    cents: "セント",
    noSignal: "まだ明確なピークがありません。音を出すかファイルの再生をしてください。",
    denied:
      "マイクの使用が許可されませんでした。ブラウザのサイト権限を確認してから再度お試しください。",
    unsupported: "このブラウザは Web Audio API を提供していないため、分析を実行できません。",
    fileError: "そのファイルはこのブラウザで音声としてデコードできませんでした。",
    noteText:
      "分析はこの端末上で行われます。マイクモードでは停止するとすぐにマイクが解放されます。開いたファイルはローカルでデコードされ、アップロードされることはありません。",
  },
  es: {
    modeLabel: "Modo",
    modeMic: "Micrófono",
    modeFile: "Archivo de audio",
    startMic: "Iniciar micrófono",
    stop: "Detener",
    chooseFile: "Elegir un archivo de audio",
    play: "Reproducir",
    pause: "Pausar",
    dominant: "Frecuencia dominante",
    note: "Nota más cercana",
    cents: "cents",
    noSignal: "Aún no hay un pico claro: emite un sonido o reproduce el archivo.",
    denied:
      "No se concedió el acceso al micrófono. Revisa los permisos del sitio en el navegador e inténtalo de nuevo.",
    unsupported:
      "Este navegador no ofrece la Web Audio API, por lo que el analizador no puede funcionar.",
    fileError: "Este navegador no pudo decodificar ese archivo como audio.",
    noteText:
      "El análisis se realiza en este dispositivo. En modo micrófono, el micrófono se libera en cuanto detienes; los archivos que abres se decodifican localmente y nunca se suben.",
  },
  fr: {
    modeLabel: "Mode",
    modeMic: "Microphone",
    modeFile: "Fichier audio",
    startMic: "Démarrer le microphone",
    stop: "Arrêter",
    chooseFile: "Choisir un fichier audio",
    play: "Lire",
    pause: "Pause",
    dominant: "Fréquence dominante",
    note: "Note la plus proche",
    cents: "cents",
    noSignal: "Pas encore de pic net — émettez un son ou lisez le fichier.",
    denied:
      "L'accès au microphone n'a pas été accordé. Vérifiez les autorisations du site dans le navigateur et réessayez.",
    unsupported: "Ce navigateur ne fournit pas la Web Audio API, l'analyseur ne peut donc pas fonctionner.",
    fileError: "Ce fichier n'a pas pu être décodé comme audio par ce navigateur.",
    noteText:
      "L'analyse s'effectue sur cet appareil. En mode microphone, le micro est libéré dès que vous arrêtez ; les fichiers que vous ouvrez sont décodés localement et ne sont jamais téléversés.",
  },
  de: {
    modeLabel: "Modus",
    modeMic: "Mikrofon",
    modeFile: "Audiodatei",
    startMic: "Mikrofon starten",
    stop: "Stopp",
    chooseFile: "Audiodatei auswählen",
    play: "Abspielen",
    pause: "Pause",
    dominant: "Dominante Frequenz",
    note: "Nächste Note",
    cents: "Cent",
    noSignal: "Noch keine klare Spitze — erzeugen Sie einen Ton oder spielen Sie die Datei ab.",
    denied:
      "Der Mikrofonzugriff wurde nicht erteilt. Überprüfen Sie die Website-Berechtigungen des Browsers und versuchen Sie es erneut.",
    unsupported: "Dieser Browser bietet die Web Audio API nicht, daher kann der Analysator nicht ausgeführt werden.",
    fileError: "Diese Datei konnte von diesem Browser nicht als Audio dekodiert werden.",
    noteText:
      "Die Analyse erfolgt auf diesem Gerät. Im Mikrofonmodus wird das Mikrofon freigegeben, sobald Sie stoppen; geöffnete Dateien werden lokal dekodiert und niemals hochgeladen.",
  },
  "pt-BR": {
    modeLabel: "Modo",
    modeMic: "Microfone",
    modeFile: "Arquivo de áudio",
    startMic: "Iniciar microfone",
    stop: "Parar",
    chooseFile: "Escolher um arquivo de áudio",
    play: "Reproduzir",
    pause: "Pausar",
    dominant: "Frequência dominante",
    note: "Nota mais próxima",
    cents: "cents",
    noSignal: "Ainda não há um pico claro — emita um som ou reproduza o arquivo.",
    denied:
      "O acesso ao microfone não foi concedido. Verifique as permissões do site no navegador e tente novamente.",
    unsupported: "Este navegador não oferece a Web Audio API, portanto o analisador não pode ser executado.",
    fileError: "Esse arquivo não pôde ser decodificado como áudio por este navegador.",
    noteText:
      "A análise é executada neste dispositivo. No modo microfone, o microfone é liberado assim que você para; os arquivos abertos são decodificados localmente e nunca enviados.",
  },
  ko: {
    modeLabel: "모드",
    modeMic: "마이크",
    modeFile: "오디오 파일",
    startMic: "마이크 시작",
    stop: "중지",
    chooseFile: "오디오 파일 선택",
    play: "재생",
    pause: "일시 정지",
    dominant: "주요 주파수",
    note: "가장 가까운 음",
    cents: "센트",
    noSignal: "아직 뚜렷한 피크가 없습니다 — 소리를 내거나 파일을 재생하세요.",
    denied:
      "마이크 접근이 허용되지 않았습니다. 브라우저의 사이트 권한을 확인하고 다시 시도하세요.",
    unsupported: "이 브라우저는 Web Audio API를 제공하지 않아 분석기를 실행할 수 없습니다.",
    fileError: "이 브라우저에서 해당 파일을 오디오로 디코딩할 수 없습니다.",
    noteText:
      "분석은 이 기기에서 실행됩니다. 마이크 모드에서는 중지하면 즉시 마이크가 해제됩니다. 연 파일은 로컬에서 디코딩되며 업로드되지 않습니다.",
  },
  "zh-Hans": {
    modeLabel: "模式",
    modeMic: "麦克风",
    modeFile: "音频文件",
    startMic: "启动麦克风",
    stop: "停止",
    chooseFile: "选择音频文件",
    play: "播放",
    pause: "暂停",
    dominant: "主导频率",
    note: "最接近的音符",
    cents: "音分",
    noSignal: "尚无明显峰值——请发出声音或播放文件。",
    denied:
      "未获得麦克风访问权限。请检查浏览器的网站权限后重试。",
    unsupported: "此浏览器不提供 Web Audio API，因此无法运行分析器。",
    fileError: "此浏览器无法将该文件解码为音频。",
    noteText:
      "分析在本设备上运行。在麦克风模式下，停止后麦克风会立即释放；您打开的文件仅在本地解码，绝不会上传。",
  },
  "zh-Hant": {
    modeLabel: "模式",
    modeMic: "麥克風",
    modeFile: "音訊檔案",
    startMic: "啟動麥克風",
    stop: "停止",
    chooseFile: "選擇音訊檔案",
    play: "播放",
    pause: "暫停",
    dominant: "主導頻率",
    note: "最接近的音符",
    cents: "音分",
    noSignal: "尚無明顯峰值——請發出聲音或播放檔案。",
    denied:
      "未獲得麥克風存取權限。請檢查瀏覽器的網站權限後再試一次。",
    unsupported: "此瀏覽器不提供 Web Audio API，因此無法執行分析器。",
    fileError: "此瀏覽器無法將該檔案解碼為音訊。",
    noteText:
      "分析在本裝置上執行。在麥克風模式下，停止後麥克風會立即釋放；您開啟的檔案僅在本機解碼，絕不會上傳。",
  },
  hi: {
    modeLabel: "मोड",
    modeMic: "माइक्रोफ़ोन",
    modeFile: "ऑडियो फ़ाइल",
    startMic: "माइक्रोफ़ोन शुरू करें",
    stop: "रोकें",
    chooseFile: "ऑडियो फ़ाइल चुनें",
    play: "चलाएँ",
    pause: "पॉज़ करें",
    dominant: "प्रमुख आवृत्ति",
    note: "निकटतम नोट",
    cents: "सेंट",
    noSignal: "अभी तक कोई स्पष्ट पीक नहीं है — आवाज़ करें या फ़ाइल चलाएँ।",
    denied:
      "माइक्रोफ़ोन एक्सेस नहीं दिया गया। ब्राउज़र की साइट अनुमतियाँ जाँचें और फिर से कोशिश करें।",
    unsupported: "यह ब्राउज़र Web Audio API प्रदान नहीं करता, इसलिए विश्लेषक नहीं चल सकता।",
    fileError: "उस फ़ाइल को इस ब्राउज़र द्वारा ऑडियो के रूप में डीकोड नहीं किया जा सका।",
    noteText:
      "विश्लेषण इस डिवाइस पर चलता है। माइक्रोफ़ोन मोड में जैसे ही आप रोकते हैं माइक रिलीज़ हो जाता है; आपके द्वारा खोली गई फ़ाइलें स्थानीय रूप से डीकोड होती हैं और कभी अपलोड नहीं होतीं।",
  },
  ar: {
    modeLabel: "الوضع",
    modeMic: "الميكروفون",
    modeFile: "ملف صوتي",
    startMic: "بدء الميكروفون",
    stop: "إيقاف",
    chooseFile: "اختيار ملف صوتي",
    play: "تشغيل",
    pause: "إيقاف مؤقت",
    dominant: "التردد السائد",
    note: "أقرب نغمة",
    cents: "سنت",
    noSignal: "لا توجد ذروة واضحة بعد — أصدِر صوتًا أو شغّل الملف.",
    denied:
      "لم يتم منح الوصول إلى الميكروفون. تحقق من أذونات الموقع في المتصفح وحاول مرة أخرى.",
    unsupported: "لا يوفر هذا المتصفح Web Audio API، لذا لا يمكن تشغيل المحلل.",
    fileError: "تعذر على هذا المتصفح فك تشفير هذا الملف كصوت.",
    noteText:
      "يتم التحليل على هذا الجهاز. في وضع الميكروفون يتم تحرير الميكروفون بمجرد الإيقاف؛ والملفات التي تفتحها يتم فك تشفيرها محليًا ولا يتم تحميلها أبدًا.",
  },
  id: {
    modeLabel: "Mode",
    modeMic: "Mikrofon",
    modeFile: "File audio",
    startMic: "Mulai mikrofon",
    stop: "Berhenti",
    chooseFile: "Pilih file audio",
    play: "Putar",
    pause: "Jeda",
    dominant: "Frekuensi dominan",
    note: "Nada terdekat",
    cents: "sen",
    noSignal: "Belum ada puncak yang jelas — buat suara atau putar file.",
    denied:
      "Akses mikrofon tidak diberikan. Periksa izin situs di browser dan coba lagi.",
    unsupported: "Browser ini tidak menyediakan Web Audio API, sehingga penganalisis tidak dapat dijalankan.",
    fileError: "File tersebut tidak dapat didekode sebagai audio oleh browser ini.",
    noteText:
      "Analisis berjalan di perangkat ini. Dalam mode mikrofon, mikrofon dilepaskan segera setelah Anda berhenti; file yang Anda buka didekode secara lokal dan tidak pernah diunggah.",
  },
} as const;

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

export function nearestNote(freq: number): { name: string; cents: number } {
  const midi = 69 + 12 * Math.log2(freq / 440);
  const rounded = Math.round(midi);
  const cents = Math.round((midi - rounded) * 100);
  const name = `${NOTE_NAMES[((rounded % 12) + 12) % 12]}${Math.floor(rounded / 12) - 1}`;
  return { name, cents };
}

export default function FrequencyAnalyzer({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  // Capability probe: the server cannot know which APIs the browser
  // has, so probing during render makes the first client render differ
  // from the server render and hydration fails (React error #418).
  // Probe in an effect instead; null means "not probed yet" and the
  // component renders nothing until the probe lands.
  const [supported, setSupported] = useState<boolean | null>(null);
  useEffect(() => {
    setSupported(typeof AudioContext !== "undefined");
  }, []);
  const [mode, setMode] = useState<"mic" | "file">("mic");
  const [active, setActive] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [fileName, setFileName] = useState("");
  const [peakFreq, setPeakFreq] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const bufferRef = useRef<AudioBuffer | null>(null);
  const rafRef = useRef(0);
  const startedAtRef = useRef(0);
  const pausedAtRef = useRef(0);

  const teardown = () => {
    cancelAnimationFrame(rafRef.current);
    try {
      sourceRef.current?.stop();
    } catch {
      // already stopped
    }
    sourceRef.current?.disconnect();
    sourceRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (ctxRef.current && ctxRef.current.state !== "closed") {
      void ctxRef.current.close().catch(() => undefined);
    }
    ctxRef.current = null;
    analyserRef.current = null;
    setActive(false);
    setPlaying(false);
    setPeakFreq(null);
  };

  useEffect(() => teardown, []);

  const drawLoop = () => {
    const canvas = canvasRef.current;
    const analyser = analyserRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !analyser || !ctx) return;
    const g = canvas.getContext("2d");
    if (!g) return;
    const freqData = new Uint8Array(analyser.frequencyBinCount);
    const minHz = 20;
    const maxHz = Math.min(20000, ctx.sampleRate / 2);
    const xForHz = (hz: number) =>
      (Math.log10(hz / minHz) / Math.log10(maxHz / minHz)) * canvas.width;

    const frame = () => {
      analyser.getByteFrequencyData(freqData);
      const w = canvas.width;
      const h = canvas.height;
      g.clearRect(0, 0, w, h);
      g.fillStyle = "#111827";
      g.fillRect(0, 0, w, h);
      // Grid lines at decade frequencies.
      g.strokeStyle = "rgba(255,255,255,0.15)";
      g.fillStyle = "rgba(255,255,255,0.55)";
      g.font = "11px system-ui, sans-serif";
      for (const hz of [50, 100, 200, 500, 1000, 2000, 5000, 10000]) {
        const x = xForHz(hz);
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, h);
        g.stroke();
        g.fillText(hz >= 1000 ? `${hz / 1000}k` : `${hz}`, x + 3, h - 6);
      }
      // Spectrum: for each pixel column take the max bin in that log range.
      g.fillStyle = "#38bdf8";
      const binHz = ctx.sampleRate / 2 / freqData.length;
      for (let x = 0; x < w; x++) {
        const hzLo = minHz * Math.pow(maxHz / minHz, x / w);
        const hzHi = minHz * Math.pow(maxHz / minHz, (x + 1) / w);
        const iLo = Math.max(1, Math.floor(hzLo / binHz));
        const iHi = Math.min(freqData.length - 1, Math.ceil(hzHi / binHz));
        let max = 0;
        for (let i = iLo; i <= iHi; i++) {
          const v = freqData[i] as number;
          if (v > max) max = v;
        }
        const barH = (max / 255) * h;
        g.fillRect(x, h - barH, 1, barH);
      }
      // Dominant frequency (ignore the lowest bins to skip DC/rumble).
      let peakBin = -1;
      let peakVal = 0;
      for (let i = 2; i < freqData.length; i++) {
        const v = freqData[i] as number;
        if (v > peakVal) {
          peakVal = v;
          peakBin = i;
        }
      }
      if (peakBin >= 0 && peakVal > 40) {
        setPeakFreq(peakBin * binHz);
      } else {
        setPeakFreq(null);
      }
      rafRef.current = requestAnimationFrame(frame);
    };
    frame();
  };

  const ensureCtx = (): { ctx: AudioContext; analyser: AnalyserNode } => {
    const ctx = new AudioContext();
    ctxRef.current = ctx;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 8192;
    analyser.smoothingTimeConstant = 0.6;
    analyserRef.current = analyser;
    return { ctx, analyser };
  };

  const startMic = async () => {
    setError(null);
    teardown();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const { ctx, analyser } = ensureCtx();
      const source = ctx.createMediaStreamSource(stream);
      source.connect(analyser);
      setActive(true);
      drawLoop();
    } catch {
      setError(s.denied);
      teardown();
    }
  };

  const onFile = async (file: File) => {
    setError(null);
    teardown();
    setFileName(file.name);
    try {
      const { ctx } = ensureCtx();
      const raw = await file.arrayBuffer();
      const buffer = await ctx.decodeAudioData(raw);
      bufferRef.current = buffer;
      setActive(true);
      drawLoop();
    } catch {
      setError(s.fileError);
      teardown();
    }
  };

  const playFile = () => {
    const ctx = ctxRef.current;
    const analyser = analyserRef.current;
    const buffer = bufferRef.current;
    if (!ctx || !analyser || !buffer) return;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(analyser);
    analyser.connect(ctx.destination);
    source.onended = () => {
      setPlaying(false);
      pausedAtRef.current = 0;
    };
    const offset = pausedAtRef.current > 0 ? pausedAtRef.current : 0;
    source.start(0, offset);
    startedAtRef.current = ctx.currentTime - offset;
    sourceRef.current = source;
    setPlaying(true);
  };

  const pauseFile = () => {
    const ctx = ctxRef.current;
    if (!ctx || !sourceRef.current) return;
    pausedAtRef.current = ctx.currentTime - startedAtRef.current;
    try {
      sourceRef.current.stop();
    } catch {
      // ignore
    }
    sourceRef.current = null;
    setPlaying(false);
  };

  if (supported === null) return null;
  if (!supported) {
    return (
      <div className="yt-tool-panel">
        <p className="yt-error" role="alert">{s.unsupported}</p>
      </div>
    );
  }

  const note = peakFreq !== null && peakFreq > 0 ? nearestNote(peakFreq) : null;

  return (
    <div className="yt-tool-panel">
      <div className="yt-row" role="tablist" aria-label={s.modeLabel}>
        <button
          type="button"
          className={`yt-btn ${mode === "mic" ? "yt-btn-primary" : ""}`}
          onClick={() => {
            teardown();
            setMode("mic");
          }}
        >
          {s.modeMic}
        </button>
        <button
          type="button"
          className={`yt-btn ${mode === "file" ? "yt-btn-primary" : ""}`}
          onClick={() => {
            teardown();
            setMode("file");
          }}
        >
          {s.modeFile}
        </button>
      </div>

      <canvas
        ref={canvasRef}
        width={880}
        height={260}
        style={{ width: "100%", height: "auto", borderRadius: "8px", marginTop: "12px", background: "#111827" }}
      />

      <div aria-live="polite" style={{ marginTop: "10px", display: "flex", gap: "24px", flexWrap: "wrap" }}>
        <span>
          {s.dominant}:{" "}
          <strong style={{ fontVariantNumeric: "tabular-nums" }}>
            {peakFreq !== null ? `${peakFreq.toFixed(1)} Hz` : "—"}
          </strong>
        </span>
        <span>
          {s.note}:{" "}
          <strong>
            {note
              ? `${note.name} (${note.cents >= 0 ? "+" : ""}${note.cents} ${s.cents})`
              : "—"}
          </strong>
        </span>
        {peakFreq === null && active && <span className="yt-muted">{s.noSignal}</span>}
      </div>

      <div className="yt-row" style={{ marginTop: "12px" }}>
        {mode === "mic" &&
          (active ? (
            <button type="button" className="yt-btn yt-btn-danger" onClick={teardown}>{s.stop}</button>
          ) : (
            <button type="button" className="yt-btn yt-btn-primary" onClick={() => void startMic()}>
              {s.startMic}
            </button>
          ))}
        {mode === "file" && (
          <>
            <label className="yt-btn" style={{ cursor: "pointer" }}>
              {s.chooseFile}
              <input
                type="file"
                accept="audio/*"
                style={{ display: "none" }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void onFile(f);
                  e.target.value = "";
                }}
              />
            </label>
            {fileName && <span className="yt-muted">{fileName}</span>}
            {active &&
              (playing ? (
                <button type="button" className="yt-btn" onClick={pauseFile}>{s.pause}</button>
              ) : (
                <button type="button" className="yt-btn yt-btn-primary" onClick={playFile}>{s.play}</button>
              ))}
            {active && (
              <button type="button" className="yt-btn yt-btn-danger" onClick={teardown}>{s.stop}</button>
            )}
          </>
        )}
      </div>
      {error && (
        <p className="yt-error" role="alert" style={{ marginTop: "10px" }}>{error}</p>
      )}
      <p className="yt-muted" style={{ marginTop: "14px" }}>{s.noteText}</p>
    </div>
  );
}
