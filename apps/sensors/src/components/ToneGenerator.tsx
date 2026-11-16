import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";

interface Props {
  locale: Locale;
}

const STR = {
  en: {
    frequency: "Frequency",
    waveform: "Waveform",
    sine: "Sine",
    square: "Square",
    triangle: "Triangle",
    sawtooth: "Sawtooth",
    volume: "Volume",
    play: "Play",
    stop: "Stop",
    playing: "Playing",
    unsupported: "This browser does not provide the Web Audio API, so tones cannot be generated.",
    safety:
      "Hearing safety: start with the volume low and raise it slowly. Loud sounds — especially high frequencies and square/sawtooth waves — can damage hearing and speakers. Avoid prolonged listening at high volume.",
    note: "The tone is synthesized live by the Web Audio API on this device; nothing is recorded or sent anywhere.",
  },
  ja: {
    frequency: "周波数",
    waveform: "波形",
    sine: "サイン波",
    square: "矩形波",
    triangle: "三角波",
    sawtooth: "のこぎり波",
    volume: "音量",
    play: "再生",
    stop: "停止",
    playing: "再生中",
    unsupported: "このブラウザは Web Audio API を提供していないため、トーンを生成できません。",
    safety:
      "聴覚への注意：音量は小さい状態から始めて、ゆっくり上げてください。大きな音（特に高周波や矩形波・のこぎり波）は聴覚やスピーカーを傷めるおそれがあります。大音量での長時間の試聴は避けてください。",
    note: "トーンはこの端末上の Web Audio API でリアルタイムに合成されます。録音や送信は行われません。",
  },
  es: {
    frequency: "Frecuencia",
    waveform: "Forma de onda",
    sine: "Senoidal",
    square: "Cuadrada",
    triangle: "Triangular",
    sawtooth: "Diente de sierra",
    volume: "Volumen",
    play: "Reproducir",
    stop: "Detener",
    playing: "Reproduciendo",
    unsupported: "Este navegador no ofrece la Web Audio API, por lo que no se pueden generar tonos.",
    safety:
      "Seguridad auditiva: empieza con el volumen bajo y súbelo poco a poco. Los sonidos fuertes —especialmente las frecuencias altas y las ondas cuadradas o de diente de sierra— pueden dañar la audición y los altavoces. Evita escuchar durante mucho tiempo a un volumen alto.",
    note: "El tono se sintetiza en vivo con la Web Audio API en este dispositivo; no se graba ni se envía nada a ningún sitio.",
  },
  fr: {
    frequency: "Fréquence",
    waveform: "Forme d'onde",
    sine: "Sinusoïdale",
    square: "Carrée",
    triangle: "Triangulaire",
    sawtooth: "En dents de scie",
    volume: "Volume",
    play: "Lire",
    stop: "Arrêter",
    playing: "Lecture en cours",
    unsupported: "Ce navigateur ne fournit pas la Web Audio API, les sons ne peuvent donc pas être générés.",
    safety:
      "Sécurité auditive : commencez avec un volume faible et augmentez-le lentement. Les sons forts — en particulier les fréquences élevées et les ondes carrées ou en dents de scie — peuvent endommager l'audition et les haut-parleurs. Évitez une écoute prolongée à volume élevé.",
    note: "Le son est synthétisé en direct par la Web Audio API sur cet appareil ; rien n'est enregistré ni envoyé où que ce soit.",
  },
  de: {
    frequency: "Frequenz",
    waveform: "Wellenform",
    sine: "Sinus",
    square: "Rechteck",
    triangle: "Dreieck",
    sawtooth: "Sägezahn",
    volume: "Lautstärke",
    play: "Abspielen",
    stop: "Stopp",
    playing: "Wiedergabe läuft",
    unsupported: "Dieser Browser bietet die Web Audio API nicht, daher können keine Töne erzeugt werden.",
    safety:
      "Gehörschutz: Beginnen Sie mit niedriger Lautstärke und erhöhen Sie sie langsam. Laute Klänge — insbesondere hohe Frequenzen und Rechteck-/Sägezahnwellen — können Gehör und Lautsprecher schädigen. Vermeiden Sie langes Hören bei hoher Lautstärke.",
    note: "Der Ton wird live mit der Web Audio API auf diesem Gerät synthetisiert; nichts wird aufgezeichnet oder irgendwohin gesendet.",
  },
  "pt-BR": {
    frequency: "Frequência",
    waveform: "Forma de onda",
    sine: "Senoidal",
    square: "Quadrada",
    triangle: "Triangular",
    sawtooth: "Dente de serra",
    volume: "Volume",
    play: "Reproduzir",
    stop: "Parar",
    playing: "Reproduzindo",
    unsupported: "Este navegador não oferece a Web Audio API, portanto não é possível gerar tons.",
    safety:
      "Segurança auditiva: comece com o volume baixo e aumente-o devagar. Sons altos — especialmente frequências altas e ondas quadradas ou dente de serra — podem prejudicar a audição e danificar alto-falantes. Evite ouvir por muito tempo em volume alto.",
    note: "O tom é sintetizado ao vivo pela Web Audio API neste dispositivo; nada é gravado nem enviado para lugar nenhum.",
  },
  ko: {
    frequency: "주파수",
    waveform: "파형",
    sine: "사인파",
    square: "구형파",
    triangle: "삼각파",
    sawtooth: "톱니파",
    volume: "볼륨",
    play: "재생",
    stop: "정지",
    playing: "재생 중",
    unsupported: "이 브라우저는 Web Audio API를 제공하지 않아 톤을 생성할 수 없습니다.",
    safety:
      "청력 보호: 볼륨을 작게 시작한 뒤 천천히 높이세요. 큰 소리, 특히 고주파와 구형파·톱니파는 청력과 스피커를 손상시킬 수 있습니다. 큰 볼륨으로 오래 듣는 것은 피하세요.",
    note: "톤은 이 기기의 Web Audio API로 실시간 합성되며, 녹음되거나 어디로도 전송되지 않습니다.",
  },
  "zh-Hans": {
    frequency: "频率",
    waveform: "波形",
    sine: "正弦波",
    square: "方波",
    triangle: "三角波",
    sawtooth: "锯齿波",
    volume: "音量",
    play: "播放",
    stop: "停止",
    playing: "正在播放",
    unsupported: "此浏览器不提供 Web Audio API，因此无法生成音调。",
    safety:
      "听力安全：请从低音量开始，慢慢调高。响亮的声音——尤其是高频以及方波和锯齿波——可能损伤听力和扬声器。请避免长时间以高音量聆听。",
    note: "音调由本设备上的 Web Audio API 实时合成；不会录制或发送任何内容。",
  },
  "zh-Hant": {
    frequency: "頻率",
    waveform: "波形",
    sine: "正弦波",
    square: "方波",
    triangle: "三角波",
    sawtooth: "鋸齒波",
    volume: "音量",
    play: "播放",
    stop: "停止",
    playing: "正在播放",
    unsupported: "此瀏覽器不提供 Web Audio API，因此無法產生音調。",
    safety:
      "聽力安全：請從低音量開始，慢慢調高。響亮的聲音——尤其是高頻以及方波和鋸齒波——可能損傷聽力和揚聲器。請避免長時間以高音量聆聽。",
    note: "音調由本裝置上的 Web Audio API 即時合成；不會錄製或傳送任何內容。",
  },
  hi: {
    frequency: "आवृत्ति",
    waveform: "तरंगरूप",
    sine: "साइन",
    square: "वर्ग",
    triangle: "त्रिभुज",
    sawtooth: "आरीदाँत",
    volume: "वॉल्यूम",
    play: "चलाएँ",
    stop: "बंद करें",
    playing: "चल रहा है",
    unsupported: "यह ब्राउज़र Web Audio API प्रदान नहीं करता है, इसलिए टोन उत्पन्न नहीं किए जा सकते।",
    safety:
      "श्रवण सुरक्षा: वॉल्यूम कम से शुरू करें और धीरे-धीरे बढ़ाएँ। तेज़ आवाज़ें — विशेष रूप से उच्च आवृत्तियाँ और वर्ग/आरीदाँत तरंगें — सुनने की क्षमता और स्पीकर को नुकसान पहुँचा सकती हैं। उच्च वॉल्यूम पर लंबे समय तक सुनने से बचें।",
    note: "टोन इस डिवाइस पर Web Audio API द्वारा लाइव संश्लेषित किया जाता है; कुछ भी रिकॉर्ड या कहीं भेजा नहीं जाता।",
  },
  ar: {
    frequency: "التردد",
    waveform: "شكل الموجة",
    sine: "جيبية",
    square: "مربعة",
    triangle: "مثلثة",
    sawtooth: "سن المنشار",
    volume: "مستوى الصوت",
    play: "تشغيل",
    stop: "إيقاف",
    playing: "جارٍ التشغيل",
    unsupported: "لا يوفر هذا المتصفح Web Audio API، لذا لا يمكن إنشاء النغمات.",
    safety:
      "سلامة السمع: ابدأ بمستوى صوت منخفض وارفعه ببطء. يمكن للأصوات العالية — وخاصة الترددات العالية والموجات المربعة وسن المنشار — أن تضر بالسمع ومكبرات الصوت. تجنب الاستماع المطول بمستوى صوت مرتفع.",
    note: "تُولَّد النغمة مباشرةً بواسطة Web Audio API على هذا الجهاز؛ لا يُسجَّل أي شيء ولا يُرسَل إلى أي مكان.",
  },
  id: {
    frequency: "Frekuensi",
    waveform: "Bentuk gelombang",
    sine: "Sinus",
    square: "Kotak",
    triangle: "Segitiga",
    sawtooth: "Gigi gergaji",
    volume: "Volume",
    play: "Putar",
    stop: "Berhenti",
    playing: "Sedang diputar",
    unsupported: "Browser ini tidak menyediakan Web Audio API, sehingga nada tidak dapat dihasilkan.",
    safety:
      "Keselamatan pendengaran: mulailah dengan volume rendah dan naikkan perlahan. Suara keras — terutama frekuensi tinggi dan gelombang kotak/gigi gergaji — dapat merusak pendengaran dan speaker. Hindari mendengarkan dalam waktu lama dengan volume tinggi.",
    note: "Nada disintesis secara langsung oleh Web Audio API di perangkat ini; tidak ada yang direkam atau dikirim ke mana pun.",
  },
} as const;

const MIN_HZ = 20;
const MAX_HZ = 20000;

function sliderToHz(v: number): number {
  return Math.round(MIN_HZ * Math.pow(MAX_HZ / MIN_HZ, v));
}
function hzToSlider(hz: number): number {
  return Math.log(hz / MIN_HZ) / Math.log(MAX_HZ / MIN_HZ);
}

export default function ToneGenerator({ locale }: Props) {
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
  const [freq, setFreq] = useState(440);
  const [waveform, setWaveform] = useState<OscillatorType>("sine");
  const [volume, setVolume] = useState(0.05);
  const [playing, setPlaying] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const stopAll = () => {
    try {
      oscRef.current?.stop();
    } catch {
      // already stopped
    }
    oscRef.current?.disconnect();
    gainRef.current?.disconnect();
    oscRef.current = null;
    gainRef.current = null;
    if (ctxRef.current && ctxRef.current.state !== "closed") {
      void ctxRef.current.close().catch(() => undefined);
    }
    ctxRef.current = null;
    setPlaying(false);
  };

  useEffect(() => stopAll, []);

  const play = () => {
    stopAll();
    const ctx = new AudioContext();
    ctxRef.current = ctx;
    const osc = ctx.createOscillator();
    osc.type = waveform;
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    oscRef.current = osc;
    gainRef.current = gain;
    setPlaying(true);
  };

  // Live-update the running oscillator so sliders feel responsive.
  useEffect(() => {
    if (oscRef.current && ctxRef.current) {
      oscRef.current.frequency.setTargetAtTime(freq, ctxRef.current.currentTime, 0.02);
      oscRef.current.type = waveform;
    }
  }, [freq, waveform]);
  useEffect(() => {
    if (gainRef.current && ctxRef.current) {
      gainRef.current.gain.setTargetAtTime(volume, ctxRef.current.currentTime, 0.02);
    }
  }, [volume]);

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
        <p style={{ margin: 0 }}>{s.safety}</p>
      </div>
      <div style={{ marginTop: "16px" }}>
        <label className="yt-label" htmlFor="yt-tone-freq">
          {s.frequency}: <strong style={{ fontVariantNumeric: "tabular-nums" }}>{freq} Hz</strong>
        </label>
        <input
          id="yt-tone-freq"
          type="range"
          min={0}
          max={1}
          step={0.001}
          value={hzToSlider(freq)}
          onChange={(e) => setFreq(sliderToHz(Number(e.target.value)))}
          style={{ width: "100%" }}
        />
        <div className="yt-row">
          <input
            type="number"
            className="yt-input"
            min={MIN_HZ}
            max={MAX_HZ}
            value={freq}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (Number.isFinite(v)) setFreq(Math.min(MAX_HZ, Math.max(MIN_HZ, Math.round(v))));
            }}
            style={{ width: "130px" }}
            aria-label={s.frequency}
          />
          <span className="yt-muted">Hz (20 – 20,000)</span>
          <button type="button" className="yt-btn" onClick={() => setFreq(440)}>440 Hz</button>
          <button type="button" className="yt-btn" onClick={() => setFreq(1000)}>1000 Hz</button>
        </div>
      </div>
      <div style={{ display: "grid", gap: "12px", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", marginTop: "12px" }}>
        <div>
          <label className="yt-label" htmlFor="yt-tone-wave">{s.waveform}</label>
          <select
            id="yt-tone-wave"
            className="yt-select"
            value={waveform}
            onChange={(e) => setWaveform(e.target.value as OscillatorType)}
          >
            <option value="sine">{s.sine}</option>
            <option value="square">{s.square}</option>
            <option value="triangle">{s.triangle}</option>
            <option value="sawtooth">{s.sawtooth}</option>
          </select>
        </div>
        <div>
          <label className="yt-label" htmlFor="yt-tone-vol">
            {s.volume}: {Math.round(volume * 100)}%
          </label>
          <input
            id="yt-tone-vol"
            type="range"
            min={0}
            max={0.5}
            step={0.005}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            style={{ width: "100%" }}
          />
        </div>
      </div>
      <div className="yt-row" style={{ marginTop: "14px" }}>
        {playing ? (
          <button type="button" className="yt-btn yt-btn-danger" onClick={stopAll}>{s.stop}</button>
        ) : (
          <button type="button" className="yt-btn yt-btn-primary" onClick={play}>{s.play}</button>
        )}
        {playing && <span className="yt-muted" aria-live="polite">{s.playing}: {freq} Hz · {waveform === "sine" ? s.sine : waveform === "square" ? s.square : waveform === "triangle" ? s.triangle : s.sawtooth}</span>}
      </div>
      <p className="yt-muted" style={{ marginTop: "14px" }}>{s.note}</p>
    </div>
  );
}
