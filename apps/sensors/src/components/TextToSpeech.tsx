import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";

interface Props {
  locale: Locale;
}

const STR = {
  en: {
    textLabel: "Text to read aloud",
    placeholder: "Type or paste the text you want to hear…",
    chars: "characters",
    voice: "Voice",
    defaultVoice: "Browser default",
    rate: "Speed",
    pitch: "Pitch",
    speak: "Speak",
    pause: "Pause",
    resume: "Resume",
    stop: "Stop",
    speaking: "Speaking…",
    pausedState: "Paused",
    unsupported:
      "This browser does not provide speech synthesis (speechSynthesis), so text cannot be read aloud here. Try a current version of Chrome, Edge, Firefox or Safari.",
    note: "The list of voices, their languages and their quality all come from your device and browser — this page adds no voices of its own. Some browsers load voices a moment after the page opens. The text you type is handed to the browser's speech engine on this device and is not sent to this site's server.",
  },
  ja: {
    textLabel: "読み上げるテキスト",
    placeholder: "読み上げたいテキストを入力または貼り付け…",
    chars: "文字",
    voice: "音声",
    defaultVoice: "ブラウザの既定",
    rate: "速度",
    pitch: "ピッチ",
    speak: "読み上げ",
    pause: "一時停止",
    resume: "再開",
    stop: "停止",
    speaking: "読み上げ中…",
    pausedState: "一時停止中",
    unsupported:
      "このブラウザは音声合成（speechSynthesis）を提供していないため、ここでは読み上げできません。Chrome、Edge、Firefox、Safari の最新版でお試しください。",
    note: "音声の一覧、対応言語、品質はすべてお使いの端末とブラウザに依存します。このページが音声を追加することはありません。ブラウザによっては、ページを開いて少し経ってから音声が読み込まれます。入力したテキストはこの端末上のブラウザの音声エンジンに渡され、このサイトのサーバーへ送信されることはありません。",
  },
  es: {
    textLabel: "Texto para leer en voz alta",
    placeholder: "Escribe o pega el texto que quieres escuchar…",
    chars: "caracteres",
    voice: "Voz",
    defaultVoice: "Predeterminada del navegador",
    rate: "Velocidad",
    pitch: "Tono",
    speak: "Leer",
    pause: "Pausar",
    resume: "Reanudar",
    stop: "Detener",
    speaking: "Leyendo…",
    pausedState: "En pausa",
    unsupported:
      "Este navegador no ofrece síntesis de voz (speechSynthesis), por lo que no se puede leer texto en voz alta aquí. Prueba con una versión actual de Chrome, Edge, Firefox o Safari.",
    note: "La lista de voces, sus idiomas y su calidad dependen de tu dispositivo y navegador; esta página no añade voces propias. Algunos navegadores cargan las voces unos instantes después de abrir la página. El texto que escribes se entrega al motor de voz del navegador en este dispositivo y no se envía al servidor de este sitio.",
  },
  fr: {
    textLabel: "Texte à lire à voix haute",
    placeholder: "Saisissez ou collez le texte que vous souhaitez entendre…",
    chars: "caractères",
    voice: "Voix",
    defaultVoice: "Par défaut du navigateur",
    rate: "Vitesse",
    pitch: "Hauteur",
    speak: "Lire",
    pause: "Pause",
    resume: "Reprendre",
    stop: "Arrêter",
    speaking: "Lecture en cours…",
    pausedState: "En pause",
    unsupported:
      "Ce navigateur ne fournit pas de synthèse vocale (speechSynthesis), la lecture à voix haute n'est donc pas possible ici. Essayez une version récente de Chrome, Edge, Firefox ou Safari.",
    note: "La liste des voix, leurs langues et leur qualité dépendent entièrement de votre appareil et de votre navigateur — cette page n'ajoute aucune voix. Certains navigateurs chargent les voix quelques instants après l'ouverture de la page. Le texte saisi est transmis au moteur vocal du navigateur sur cet appareil et n'est pas envoyé au serveur de ce site.",
  },
  de: {
    textLabel: "Vorzulesender Text",
    placeholder: "Geben Sie den Text ein oder fügen Sie ihn ein…",
    chars: "Zeichen",
    voice: "Stimme",
    defaultVoice: "Browser-Standard",
    rate: "Geschwindigkeit",
    pitch: "Tonhöhe",
    speak: "Vorlesen",
    pause: "Pause",
    resume: "Fortsetzen",
    stop: "Stopp",
    speaking: "Wird vorgelesen…",
    pausedState: "Pausiert",
    unsupported:
      "Dieser Browser bietet keine Sprachsynthese (speechSynthesis), daher kann hier kein Text vorgelesen werden. Versuchen Sie es mit einer aktuellen Version von Chrome, Edge, Firefox oder Safari.",
    note: "Die Liste der Stimmen, ihre Sprachen und ihre Qualität stammen vollständig von Ihrem Gerät und Browser — diese Seite fügt keine eigenen Stimmen hinzu. Manche Browser laden die Stimmen erst kurz nach dem Öffnen der Seite. Der eingegebene Text wird an die Sprach-Engine des Browsers auf diesem Gerät übergeben und nicht an den Server dieser Website gesendet.",
  },
  "pt-BR": {
    textLabel: "Texto para ler em voz alta",
    placeholder: "Digite ou cole o texto que você quer ouvir…",
    chars: "caracteres",
    voice: "Voz",
    defaultVoice: "Padrão do navegador",
    rate: "Velocidade",
    pitch: "Tom",
    speak: "Ler",
    pause: "Pausar",
    resume: "Continuar",
    stop: "Parar",
    speaking: "Lendo…",
    pausedState: "Pausado",
    unsupported:
      "Este navegador não oferece síntese de fala (speechSynthesis), portanto não é possível ler texto em voz alta aqui. Tente uma versão atual do Chrome, Edge, Firefox ou Safari.",
    note: "A lista de vozes, seus idiomas e sua qualidade vêm do seu dispositivo e navegador — esta página não adiciona vozes próprias. Alguns navegadores carregam as vozes instantes após a abertura da página. O texto digitado é entregue ao mecanismo de fala do navegador neste dispositivo e não é enviado ao servidor deste site.",
  },
  ko: {
    textLabel: "읽어 줄 텍스트",
    placeholder: "듣고 싶은 텍스트를 입력하거나 붙여넣으세요…",
    chars: "자",
    voice: "음성",
    defaultVoice: "브라우저 기본값",
    rate: "속도",
    pitch: "높낮이",
    speak: "읽기",
    pause: "일시 정지",
    resume: "계속",
    stop: "정지",
    speaking: "읽는 중…",
    pausedState: "일시 정지됨",
    unsupported:
      "이 브라우저는 음성 합성(speechSynthesis)을 제공하지 않아 여기에서 텍스트를 읽어 줄 수 없습니다. Chrome, Edge, Firefox 또는 Safari의 최신 버전으로 시도해 보세요.",
    note: "음성 목록, 지원 언어, 품질은 모두 사용 중인 기기와 브라우저에 따라 달라지며, 이 페이지는 음성을 따로 추가하지 않습니다. 일부 브라우저는 페이지를 연 뒤 잠시 후에 음성을 불러옵니다. 입력한 텍스트는 이 기기의 브라우저 음성 엔진에 전달되며, 이 사이트의 서버로 전송되지 않습니다.",
  },
  "zh-Hans": {
    textLabel: "要朗读的文本",
    placeholder: "输入或粘贴你想听的文本…",
    chars: "个字符",
    voice: "语音",
    defaultVoice: "浏览器默认",
    rate: "语速",
    pitch: "音调",
    speak: "朗读",
    pause: "暂停",
    resume: "继续",
    stop: "停止",
    speaking: "正在朗读…",
    pausedState: "已暂停",
    unsupported:
      "此浏览器不提供语音合成（speechSynthesis），因此无法在此朗读文本。请尝试使用最新版的 Chrome、Edge、Firefox 或 Safari。",
    note: "语音列表、支持的语言和音质都取决于你的设备和浏览器——本页面不会添加任何语音。某些浏览器会在页面打开后稍等片刻才加载语音。你输入的文本会交给本设备上浏览器的语音引擎处理，不会发送到本站服务器。",
  },
  "zh-Hant": {
    textLabel: "要朗讀的文字",
    placeholder: "輸入或貼上你想聽的文字…",
    chars: "個字元",
    voice: "語音",
    defaultVoice: "瀏覽器預設",
    rate: "語速",
    pitch: "音調",
    speak: "朗讀",
    pause: "暫停",
    resume: "繼續",
    stop: "停止",
    speaking: "正在朗讀…",
    pausedState: "已暫停",
    unsupported:
      "此瀏覽器不提供語音合成（speechSynthesis），因此無法在此朗讀文字。請嘗試使用最新版的 Chrome、Edge、Firefox 或 Safari。",
    note: "語音清單、支援的語言和音質都取決於你的裝置和瀏覽器——本頁面不會新增任何語音。某些瀏覽器會在頁面開啟後稍等片刻才載入語音。你輸入的文字會交給本裝置上瀏覽器的語音引擎處理，不會傳送到本站伺服器。",
  },
  hi: {
    textLabel: "जोर से पढ़ा जाने वाला पाठ",
    placeholder: "वह पाठ लिखें या चिपकाएँ जो आप सुनना चाहते हैं…",
    chars: "वर्ण",
    voice: "आवाज़",
    defaultVoice: "ब्राउज़र डिफ़ॉल्ट",
    rate: "गति",
    pitch: "पिच",
    speak: "बोलें",
    pause: "रोकें",
    resume: "जारी रखें",
    stop: "बंद करें",
    speaking: "बोल रहा है…",
    pausedState: "रोका गया",
    unsupported:
      "यह ब्राउज़र वाक् संश्लेषण (speechSynthesis) प्रदान नहीं करता है, इसलिए यहाँ पाठ जोर से नहीं पढ़ा जा सकता। Chrome, Edge, Firefox या Safari के वर्तमान संस्करण का प्रयास करें।",
    note: "आवाज़ों की सूची, उनकी भाषाएँ और उनकी गुणवत्ता सभी आपके डिवाइस और ब्राउज़र से आती हैं — यह पेज अपनी कोई आवाज़ नहीं जोड़ता। कुछ ब्राउज़र पेज खुलने के कुछ क्षण बाद आवाज़ें लोड करते हैं। आप जो पाठ लिखते हैं वह इस डिवाइस पर ब्राउज़र के स्पीच इंजन को दिया जाता है और इस साइट के सर्वर पर नहीं भेजा जाता।",
  },
  ar: {
    textLabel: "النص المراد قراءته بصوت عالٍ",
    placeholder: "اكتب أو الصق النص الذي تريد سماعه…",
    chars: "حرف",
    voice: "الصوت",
    defaultVoice: "الافتراضي للمتصفح",
    rate: "السرعة",
    pitch: "درجة الصوت",
    speak: "قراءة",
    pause: "إيقاف مؤقت",
    resume: "استئناف",
    stop: "إيقاف",
    speaking: "جارٍ القراءة…",
    pausedState: "متوقف مؤقتًا",
    unsupported:
      "لا يوفر هذا المتصفح تركيب الكلام (speechSynthesis)، لذا لا يمكن قراءة النص بصوت عالٍ هنا. جرّب إصدارًا حديثًا من Chrome أو Edge أو Firefox أو Safari.",
    note: "تأتي قائمة الأصوات ولغاتها وجودتها بالكامل من جهازك ومتصفحك — لا تضيف هذه الصفحة أي أصوات خاصة بها. تقوم بعض المتصفحات بتحميل الأصوات بعد لحظات من فتح الصفحة. يُسلَّم النص الذي تكتبه إلى محرك الكلام في المتصفح على هذا الجهاز ولا يُرسَل إلى خادم هذا الموقع.",
  },
  id: {
    textLabel: "Teks untuk dibacakan",
    placeholder: "Ketik atau tempel teks yang ingin Anda dengar…",
    chars: "karakter",
    voice: "Suara",
    defaultVoice: "Bawaan browser",
    rate: "Kecepatan",
    pitch: "Nada",
    speak: "Bacakan",
    pause: "Jeda",
    resume: "Lanjutkan",
    stop: "Berhenti",
    speaking: "Sedang membacakan…",
    pausedState: "Dijeda",
    unsupported:
      "Browser ini tidak menyediakan sintesis ucapan (speechSynthesis), sehingga teks tidak dapat dibacakan di sini. Coba versi terbaru Chrome, Edge, Firefox, atau Safari.",
    note: "Daftar suara, bahasa, dan kualitasnya semuanya berasal dari perangkat dan browser Anda — halaman ini tidak menambahkan suara sendiri. Beberapa browser memuat suara sesaat setelah halaman dibuka. Teks yang Anda ketik diserahkan ke mesin ucapan browser di perangkat ini dan tidak dikirim ke server situs ini.",
  },
} as const;

export default function TextToSpeech({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  // Capability probe: the server cannot know which APIs the browser
  // has, so probing during render makes the first client render differ
  // from the server render and hydration fails (React error #418).
  // Probe in an effect instead; null means "not probed yet" and the
  // component renders nothing until the probe lands.
  const [supported, setSupported] = useState<boolean | null>(null);
  useEffect(() => {
    setSupported("speechSynthesis" in window);
  }, []);
  const [text, setText] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceUri, setVoiceUri] = useState("");
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [state, setState] = useState<"idle" | "speaking" | "paused">("idle");
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!supported) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  if (supported === null) return null;
  if (!supported) {
    return (
      <div className="yt-tool-panel">
        <p className="yt-error" role="alert">{s.unsupported}</p>
        <p className="yt-muted">{s.note}</p>
      </div>
    );
  }

  const speak = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(trimmed);
    const voice = voices.find((v) => v.voiceURI === voiceUri);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.onend = () => setState("idle");
    utterance.onerror = () => setState("idle");
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setState("speaking");
  };

  const pause = () => {
    window.speechSynthesis.pause();
    setState("paused");
  };

  const resume = () => {
    window.speechSynthesis.resume();
    setState("speaking");
  };

  const stop = () => {
    window.speechSynthesis.cancel();
    setState("idle");
  };

  return (
    <div className="yt-tool-panel">
      <label className="yt-label" htmlFor="yt-tts-text">{s.textLabel}</label>
      <textarea
        id="yt-tts-text"
        className="yt-textarea"
        rows={6}
        value={text}
        placeholder={s.placeholder}
        onChange={(e) => setText(e.target.value)}
      />
      <p className="yt-muted" aria-live="polite">
        {text.length} {s.chars}
        {state === "speaking" ? ` · ${s.speaking}` : state === "paused" ? ` · ${s.pausedState}` : ""}
      </p>
      <div style={{ display: "grid", gap: "12px", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
        <div>
          <label className="yt-label" htmlFor="yt-tts-voice">{s.voice}</label>
          <select
            id="yt-tts-voice"
            className="yt-select"
            value={voiceUri}
            onChange={(e) => setVoiceUri(e.target.value)}
          >
            <option value="">{s.defaultVoice}</option>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="yt-label" htmlFor="yt-tts-rate">
            {s.rate}: {rate.toFixed(2)}×
          </label>
          <input
            id="yt-tts-rate"
            type="range"
            min={0.5}
            max={2}
            step={0.05}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            style={{ width: "100%" }}
          />
        </div>
        <div>
          <label className="yt-label" htmlFor="yt-tts-pitch">
            {s.pitch}: {pitch.toFixed(2)}
          </label>
          <input
            id="yt-tts-pitch"
            type="range"
            min={0}
            max={2}
            step={0.05}
            value={pitch}
            onChange={(e) => setPitch(Number(e.target.value))}
            style={{ width: "100%" }}
          />
        </div>
      </div>
      <div className="yt-row" style={{ marginTop: "12px" }}>
        {state === "idle" && (
          <button type="button" className="yt-btn yt-btn-primary" onClick={speak} disabled={text.trim() === ""}>
            {s.speak}
          </button>
        )}
        {state === "speaking" && (
          <>
            <button type="button" className="yt-btn" onClick={pause}>{s.pause}</button>
            <button type="button" className="yt-btn yt-btn-danger" onClick={stop}>{s.stop}</button>
          </>
        )}
        {state === "paused" && (
          <>
            <button type="button" className="yt-btn yt-btn-primary" onClick={resume}>{s.resume}</button>
            <button type="button" className="yt-btn yt-btn-danger" onClick={stop}>{s.stop}</button>
          </>
        )}
      </div>
      <p className="yt-muted" style={{ marginTop: "14px" }}>{s.note}</p>
    </div>
  );
}
