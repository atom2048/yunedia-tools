import { useEffect, useRef, useState } from "react";
import { localeTag, type Locale } from "@yunedia/i18n";
import { copyText, downloadText } from "../lib/download";

interface Props {
  locale: Locale;
}

const STR = {
  en: {
    start: "Start transcription",
    stop: "Stop",
    listening: "Listening… speak now.",
    idle: "Press Start transcription and allow microphone access.",
    language: "Recognition language",
    continuous: "Keep listening (continuous mode)",
    transcript: "Transcript",
    interim: "Hearing",
    placeholder: "Your transcript will appear here.",
    copy: "Copy",
    copied: "Copied",
    download: "Download .txt",
    clear: "Clear",
    unsupportedTitle: "Speech recognition is not available in this browser",
    unsupported:
      "This tool uses the Web Speech API (SpeechRecognition), which this browser does not provide. It is available in Chrome and Edge; it is not available in Firefox and most other browsers. Nothing on this page can work around that — the controls stay disabled rather than pretend to listen.",
    errorDenied:
      "Microphone access was not granted, so transcription cannot start. Check the browser's site permissions and try again.",
    errorGeneric: "Speech recognition stopped with an error",
    note: "Important: recognition is performed by your browser's speech service, not by this site. In Chrome, that service is provided by Google and your audio may be sent to Google's servers for recognition. This site itself receives only the finished text shown above and never stores or uploads your audio.",
  },
  ja: {
    start: "文字起こしを開始",
    stop: "停止",
    listening: "聞き取り中… 話してください。",
    idle: "「文字起こしを開始」を押してマイクの使用を許可してください。",
    language: "認識言語",
    continuous: "聞き取りを続ける（継続モード）",
    transcript: "文字起こし結果",
    interim: "聞き取り中",
    placeholder: "ここに文字起こし結果が表示されます。",
    copy: "コピー",
    copied: "コピーしました",
    download: ".txtでダウンロード",
    clear: "クリア",
    unsupportedTitle: "このブラウザでは音声認識を利用できません",
    unsupported:
      "このツールは Web Speech API（SpeechRecognition）を使いますが、このブラウザはそれを提供していません。Chrome と Edge で利用でき、Firefox など多くのブラウザでは利用できません。このページ側で回避する方法はないため、聞き取りできるふりはせず、操作を無効にしています。",
    errorDenied:
      "マイクの使用が許可されなかったため、文字起こしを開始できません。ブラウザのサイト権限を確認してから再度お試しください。",
    errorGeneric: "音声認識がエラーで停止しました",
    note: "重要：認識を行うのはこのサイトではなく、お使いのブラウザの音声サービスです。Chrome の場合、そのサービスは Google が提供しており、音声が認識のために Google のサーバーへ送信されることがあります。このサイト自体が受け取るのは上に表示される完成したテキストのみで、音声を保存・アップロードすることはありません。",
  },
  es: {
    start: "Iniciar transcripción",
    stop: "Detener",
    listening: "Escuchando… habla ahora.",
    idle: "Pulsa Iniciar transcripción y permite el acceso al micrófono.",
    language: "Idioma de reconocimiento",
    continuous: "Seguir escuchando (modo continuo)",
    transcript: "Transcripción",
    interim: "Escuchando",
    placeholder: "Tu transcripción aparecerá aquí.",
    copy: "Copiar",
    copied: "Copiado",
    download: "Descargar .txt",
    clear: "Borrar",
    unsupportedTitle: "El reconocimiento de voz no está disponible en este navegador",
    unsupported:
      "Esta herramienta usa la Web Speech API (SpeechRecognition), que este navegador no ofrece. Está disponible en Chrome y Edge; no está disponible en Firefox ni en la mayoría de los demás navegadores. Nada en esta página puede solucionarlo: los controles permanecen desactivados en lugar de fingir que escucha.",
    errorDenied:
      "No se concedió el acceso al micrófono, por lo que la transcripción no puede comenzar. Revisa los permisos del sitio en el navegador e inténtalo de nuevo.",
    errorGeneric: "El reconocimiento de voz se detuvo con un error",
    note: "Importante: el reconocimiento lo realiza el servicio de voz de tu navegador, no este sitio. En Chrome, ese servicio lo proporciona Google y tu audio puede enviarse a los servidores de Google para su reconocimiento. Este sitio solo recibe el texto final que se muestra arriba y nunca almacena ni sube tu audio.",
  },
  fr: {
    start: "Démarrer la transcription",
    stop: "Arrêter",
    listening: "Écoute en cours… parlez maintenant.",
    idle: "Appuyez sur Démarrer la transcription et autorisez l'accès au microphone.",
    language: "Langue de reconnaissance",
    continuous: "Continuer l'écoute (mode continu)",
    transcript: "Transcription",
    interim: "Écoute",
    placeholder: "Votre transcription apparaîtra ici.",
    copy: "Copier",
    copied: "Copié",
    download: "Télécharger .txt",
    clear: "Effacer",
    unsupportedTitle: "La reconnaissance vocale n'est pas disponible dans ce navigateur",
    unsupported:
      "Cet outil utilise la Web Speech API (SpeechRecognition), que ce navigateur ne fournit pas. Elle est disponible dans Chrome et Edge ; elle n'est pas disponible dans Firefox ni dans la plupart des autres navigateurs. Rien sur cette page ne peut contourner cela — les contrôles restent désactivés plutôt que de faire semblant d'écouter.",
    errorDenied:
      "L'accès au microphone n'a pas été accordé, la transcription ne peut donc pas démarrer. Vérifiez les autorisations du site dans le navigateur et réessayez.",
    errorGeneric: "La reconnaissance vocale s'est arrêtée avec une erreur",
    note: "Important : la reconnaissance est effectuée par le service vocal de votre navigateur, pas par ce site. Dans Chrome, ce service est fourni par Google et votre audio peut être envoyé aux serveurs de Google pour être reconnu. Ce site ne reçoit que le texte final affiché ci-dessus et ne stocke ni ne téléverse jamais votre audio.",
  },
  de: {
    start: "Transkription starten",
    stop: "Stopp",
    listening: "Höre zu… bitte jetzt sprechen.",
    idle: "Drücke auf „Transkription starten“ und erlaube den Zugriff auf das Mikrofon.",
    language: "Erkennungssprache",
    continuous: "Weiter zuhören (kontinuierlicher Modus)",
    transcript: "Transkript",
    interim: "Höre zu",
    placeholder: "Dein Transkript erscheint hier.",
    copy: "Kopieren",
    copied: "Kopiert",
    download: ".txt herunterladen",
    clear: "Leeren",
    unsupportedTitle: "Spracherkennung ist in diesem Browser nicht verfügbar",
    unsupported:
      "Dieses Tool nutzt die Web Speech API (SpeechRecognition), die dieser Browser nicht bereitstellt. Sie ist in Chrome und Edge verfügbar; in Firefox und den meisten anderen Browsern ist sie nicht verfügbar. Nichts auf dieser Seite kann das umgehen — die Steuerelemente bleiben deaktiviert, statt nur so zu tun, als würde zugehört.",
    errorDenied:
      "Der Zugriff auf das Mikrofon wurde nicht erlaubt, daher kann die Transkription nicht starten. Prüfe die Website-Berechtigungen im Browser und versuche es erneut.",
    errorGeneric: "Die Spracherkennung wurde mit einem Fehler beendet",
    note: "Wichtig: Die Erkennung erfolgt durch den Sprachdienst deines Browsers, nicht durch diese Website. In Chrome wird dieser Dienst von Google bereitgestellt, und dein Audio kann zur Erkennung an Googles Server gesendet werden. Diese Website erhält nur den fertigen Text, der oben angezeigt wird, und speichert oder lädt dein Audio niemals hoch.",
  },
  "pt-BR": {
    start: "Iniciar transcrição",
    stop: "Parar",
    listening: "Ouvindo… fale agora.",
    idle: "Pressione Iniciar transcrição e permita o acesso ao microfone.",
    language: "Idioma de reconhecimento",
    continuous: "Continuar ouvindo (modo contínuo)",
    transcript: "Transcrição",
    interim: "Ouvindo",
    placeholder: "Sua transcrição aparecerá aqui.",
    copy: "Copiar",
    copied: "Copiado",
    download: "Baixar .txt",
    clear: "Limpar",
    unsupportedTitle: "O reconhecimento de fala não está disponível neste navegador",
    unsupported:
      "Esta ferramenta usa a Web Speech API (SpeechRecognition), que este navegador não oferece. Ela está disponível no Chrome e no Edge; não está disponível no Firefox e na maioria dos outros navegadores. Nada nesta página pode contornar isso — os controles permanecem desativados em vez de fingir que estão ouvindo.",
    errorDenied:
      "O acesso ao microfone não foi permitido, portanto a transcrição não pode começar. Verifique as permissões do site no navegador e tente novamente.",
    errorGeneric: "O reconhecimento de fala parou com um erro",
    note: "Importante: o reconhecimento é feito pelo serviço de fala do seu navegador, não por este site. No Chrome, esse serviço é fornecido pelo Google e seu áudio pode ser enviado aos servidores do Google para reconhecimento. Este site recebe apenas o texto final exibido acima e nunca armazena nem envia seu áudio.",
  },
  ko: {
    start: "전사 시작",
    stop: "정지",
    listening: "듣고 있습니다… 말씀해 주세요.",
    idle: "「전사 시작」을 누르고 마이크 사용을 허용해 주세요.",
    language: "인식 언어",
    continuous: "계속 듣기 (연속 모드)",
    transcript: "전사 결과",
    interim: "듣는 중",
    placeholder: "여기에 전사 결과가 표시됩니다.",
    copy: "복사",
    copied: "복사했습니다",
    download: ".txt로 다운로드",
    clear: "지우기",
    unsupportedTitle: "이 브라우저에서는 음성 인식을 사용할 수 없습니다",
    unsupported:
      "이 도구는 Web Speech API(SpeechRecognition)를 사용하지만, 이 브라우저는 이를 제공하지 않습니다. Chrome과 Edge에서 사용할 수 있으며, Firefox를 비롯한 대부분의 다른 브라우저에서는 사용할 수 없습니다. 이 페이지에서 우회할 방법은 없으므로, 듣는 척하지 않고 조작을 비활성화합니다.",
    errorDenied:
      "마이크 사용이 허용되지 않아 전사를 시작할 수 없습니다. 브라우저의 사이트 권한을 확인한 뒤 다시 시도해 주세요.",
    errorGeneric: "음성 인식이 오류로 중단되었습니다",
    note: "중요: 인식은 이 사이트가 아니라 브라우저의 음성 서비스가 수행합니다. Chrome에서는 해당 서비스를 Google이 제공하며, 인식을 위해 음성이 Google 서버로 전송될 수 있습니다. 이 사이트가 받는 것은 위에 표시되는 완성된 텍스트뿐이며, 음성을 저장하거나 업로드하지 않습니다.",
  },
  "zh-Hans": {
    start: "开始转写",
    stop: "停止",
    listening: "正在聆听……请开始说话。",
    idle: "点击“开始转写”并允许使用麦克风。",
    language: "识别语言",
    continuous: "持续聆听（连续模式）",
    transcript: "转写结果",
    interim: "正在聆听",
    placeholder: "转写结果将显示在这里。",
    copy: "复制",
    copied: "已复制",
    download: "下载 .txt",
    clear: "清除",
    unsupportedTitle: "此浏览器无法使用语音识别",
    unsupported:
      "此工具使用 Web Speech API (SpeechRecognition)，但此浏览器不提供该功能。它可在 Chrome 和 Edge 中使用；在 Firefox 和大多数其他浏览器中不可用。本页面无法绕过此限制——控件将保持禁用状态，而不是假装在聆听。",
    errorDenied:
      "未获得麦克风使用权限，因此无法开始转写。请检查浏览器的网站权限后重试。",
    errorGeneric: "语音识别因错误而停止",
    note: "重要：识别由您浏览器的语音服务执行，而不是本站。在 Chrome 中，该服务由 Google 提供，您的音频可能会被发送到 Google 的服务器进行识别。本站仅接收上方显示的最终文本，绝不会存储或上传您的音频。",
  },
  "zh-Hant": {
    start: "開始轉寫",
    stop: "停止",
    listening: "正在聆聽……請開始說話。",
    idle: "按下「開始轉寫」並允許使用麥克風。",
    language: "辨識語言",
    continuous: "持續聆聽（連續模式）",
    transcript: "轉寫結果",
    interim: "正在聆聽",
    placeholder: "轉寫結果將顯示在這裡。",
    copy: "複製",
    copied: "已複製",
    download: "下載 .txt",
    clear: "清除",
    unsupportedTitle: "此瀏覽器無法使用語音辨識",
    unsupported:
      "此工具使用 Web Speech API (SpeechRecognition)，但此瀏覽器不提供該功能。它可在 Chrome 和 Edge 中使用；在 Firefox 和大多數其他瀏覽器中無法使用。本頁面無法繞過此限制——控件將保持停用狀態，而不是假裝在聆聽。",
    errorDenied:
      "未取得麥克風使用權限，因此無法開始轉寫。請檢查瀏覽器的網站權限後重試。",
    errorGeneric: "語音辨識因錯誤而停止",
    note: "重要：辨識由您瀏覽器的語音服務執行，而不是本站。在 Chrome 中，該服務由 Google 提供，您的音訊可能會被傳送到 Google 的伺服器進行辨識。本站僅接收上方顯示的最終文字，絕不會儲存或上傳您的音訊。",
  },
  hi: {
    start: "ट्रांसक्रिप्शन शुरू करें",
    stop: "बंद करें",
    listening: "सुन रहे हैं… अब बोलें।",
    idle: "ट्रांसक्रिप्शन शुरू करें दबाएँ और microphone एक्सेस की अनुमति दें।",
    language: "पहचान की भाषा",
    continuous: "सुनते रहें (निरंतर मोड)",
    transcript: "ट्रांसक्रिप्ट",
    interim: "सुन रहे हैं",
    placeholder: "आपका ट्रांसक्रिप्ट यहाँ दिखाई देगा।",
    copy: "कॉपी करें",
    copied: "कॉपी हो गया",
    download: ".txt डाउनलोड करें",
    clear: "साफ़ करें",
    unsupportedTitle: "इस ब्राउज़र में स्पीच रिकग्निशन उपलब्ध नहीं है",
    unsupported:
      "यह टूल Web Speech API (SpeechRecognition) का उपयोग करता है, जो यह ब्राउज़र प्रदान नहीं करता। यह Chrome और Edge में उपलब्ध है; यह Firefox और अधिकांश अन्य ब्राउज़रों में उपलब्ध नहीं है। इस पेज पर इसका कोई उपाय नहीं है — नियंत्रण सुनने का दिखावा करने के बजाय अक्षम रहते हैं।",
    errorDenied:
      "Microphone एक्सेस नहीं दिया गया, इसलिए ट्रांसक्रिप्शन शुरू नहीं हो सकता। ब्राउज़र की साइट अनुमतियाँ जाँचें और फिर से प्रयास करें।",
    errorGeneric: "स्पीच रिकग्निशन त्रुटि के कारण रुक गया",
    note: "महत्वपूर्ण: पहचान इस साइट द्वारा नहीं, बल्कि आपके ब्राउज़र की स्पीच सेवा द्वारा की जाती है। Chrome में वह सेवा Google द्वारा प्रदान की जाती है और आपका ऑडियो पहचान के लिए Google के सर्वरों पर भेजा जा सकता है। यह साइट केवल ऊपर दिखाया गया अंतिम टेक्स्ट प्राप्त करती है और आपके ऑडियो को कभी संग्रहीत या अपलोड नहीं करती।",
  },
  ar: {
    start: "بدء النسخ",
    stop: "إيقاف",
    listening: "جارٍ الاستماع… تحدث الآن.",
    idle: "اضغط على بدء النسخ واسمح بالوصول إلى microphone.",
    language: "لغة التعرف",
    continuous: "الاستمرار في الاستماع (الوضع المستمر)",
    transcript: "النص المفرّغ",
    interim: "يستمع",
    placeholder: "سيظهر النص المفرّغ هنا.",
    copy: "نسخ",
    copied: "تم النسخ",
    download: "تنزيل .txt",
    clear: "مسح",
    unsupportedTitle: "التعرف على الكلام غير متاح في هذا المتصفح",
    unsupported:
      "تستخدم هذه الأداة Web Speech API (SpeechRecognition)، التي لا يوفرها هذا المتصفح. وهي متاحة في Chrome وEdge؛ وغير متاحة في Firefox ومعظم المتصفحات الأخرى. لا يمكن لأي شيء في هذه الصفحة تجاوز ذلك — تبقى عناصر التحكم معطلة بدلاً من التظاهر بالاستماع.",
    errorDenied:
      "لم يتم منح الوصول إلى microphone، لذا لا يمكن بدء النسخ. تحقق من أذونات الموقع في المتصفح وحاول مرة أخرى.",
    errorGeneric: "توقف التعرف على الكلام بسبب خطأ",
    note: "مهم: يتم التعرف بواسطة خدمة الكلام في متصفحك، وليس بواسطة هذا الموقع. في Chrome، تقدم Google هذه الخدمة وقد يُرسل صوتك إلى خوادم Google للتعرف عليه. لا يتلقى هذا الموقع إلا النص النهائي المعروض أعلاه ولا يخزن صوتك أو يرفعه أبدًا.",
  },
  id: {
    start: "Mulai transkripsi",
    stop: "Berhenti",
    listening: "Mendengarkan… silakan bicara sekarang.",
    idle: "Tekan Mulai transkripsi dan izinkan akses mikrofon.",
    language: "Bahasa pengenalan",
    continuous: "Terus mendengarkan (mode berkelanjutan)",
    transcript: "Transkrip",
    interim: "Mendengarkan",
    placeholder: "Transkrip Anda akan muncul di sini.",
    copy: "Salin",
    copied: "Disalin",
    download: "Unduh .txt",
    clear: "Hapus",
    unsupportedTitle: "Pengenalan ucapan tidak tersedia di browser ini",
    unsupported:
      "Alat ini menggunakan Web Speech API (SpeechRecognition), yang tidak disediakan browser ini. Fitur ini tersedia di Chrome dan Edge; tidak tersedia di Firefox dan sebagian besar browser lainnya. Tidak ada cara di halaman ini untuk mengatasinya — kontrol tetap dinonaktifkan daripada berpura-pura mendengarkan.",
    errorDenied:
      "Akses mikrofon tidak diberikan, sehingga transkripsi tidak dapat dimulai. Periksa izin situs di browser dan coba lagi.",
    errorGeneric: "Pengenalan ucapan berhenti karena error",
    note: "Penting: pengenalan dilakukan oleh layanan ucapan browser Anda, bukan oleh situs ini. Di Chrome, layanan tersebut disediakan oleh Google dan audio Anda dapat dikirim ke server Google untuk dikenali. Situs ini hanya menerima teks akhir yang ditampilkan di atas dan tidak pernah menyimpan atau mengunggah audio Anda.",
  },
} as const;

const LANGUAGES = [
  "en-US",
  "ja-JP",
  "en-GB",
  "es-ES",
  "de-DE",
  "fr-FR",
  "ko-KR",
  "zh-CN",
] as const;

interface RecognitionResultLike {
  isFinal: boolean;
  0: { transcript: string };
}

interface RecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<RecognitionResultLike>;
}

interface RecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: RecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type RecognitionCtor = new () => RecognitionLike;

function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export default function AudioTranscription({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  // Capability probe: the server cannot know which APIs the browser
  // has, so probing during render makes the first client render differ
  // from the server render and hydration fails (React error #418).
  // Probe in an effect instead; null means "not probed yet" and the
  // component renders nothing until the probe lands.
  const [supported, setSupported] = useState<boolean | null>(null);
  useEffect(() => {
    setSupported(getRecognitionCtor() !== null);
  }, []);
  const [listening, setListening] = useState(false);
  const [lang, setLang] = useState<string>(localeTag(locale));
  const [continuous, setContinuous] = useState(true);
  const [finalText, setFinalText] = useState("");
  const [interimText, setInterimText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const recognitionRef = useRef<RecognitionLike | null>(null);
  const wantListeningRef = useRef(false);

  useEffect(() => {
    return () => {
      wantListeningRef.current = false;
      recognitionRef.current?.stop();
      recognitionRef.current = null;
    };
  }, []);

  const start = () => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) return;
    setError(null);
    const recognition = new Ctor();
    recognition.lang = lang;
    recognition.continuous = continuous;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let interim = "";
      let finalChunk = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (!result) continue;
        if (result.isFinal) finalChunk += result[0].transcript;
        else interim += result[0].transcript;
      }
      if (finalChunk) {
        setFinalText((prev) => {
          const needsSpace =
            prev !== "" && !/\s$/.test(prev) && !/^[\s、。,.!?]/.test(finalChunk);
          return prev + (needsSpace ? " " : "") + finalChunk;
        });
      }
      setInterimText(interim);
    };
    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setError(s.errorDenied);
        wantListeningRef.current = false;
        setListening(false);
      } else if (event.error !== "no-speech" && event.error !== "aborted") {
        setError(`${s.errorGeneric}: ${event.error}`);
      }
    };
    recognition.onend = () => {
      // In continuous mode Chrome ends sessions periodically; restart while
      // the user still wants to listen.
      if (wantListeningRef.current) {
        try {
          recognition.start();
          return;
        } catch {
          // fall through to stopped state
        }
      }
      setListening(false);
      setInterimText("");
    };
    recognitionRef.current = recognition;
    wantListeningRef.current = true;
    try {
      recognition.start();
      setListening(true);
    } catch {
      wantListeningRef.current = false;
      setError(s.errorGeneric);
    }
  };

  const stop = () => {
    wantListeningRef.current = false;
    recognitionRef.current?.stop();
    setListening(false);
    setInterimText("");
  };

  const doCopy = async () => {
    if (await copyText(finalText)) {
      setFeedback(s.copied);
      setTimeout(() => setFeedback(null), 1600);
    }
  };

  if (supported === null) return null;
  if (!supported) {
    return (
      <div className="yt-tool-panel">
        <h3 style={{ marginTop: 0 }}>{s.unsupportedTitle}</h3>
        <p>{s.unsupported}</p>
        <p className="yt-muted">{s.note}</p>
      </div>
    );
  }

  return (
    <div className="yt-tool-panel">
      <div style={{ display: "grid", gap: "12px", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
        <div>
          <label className="yt-label" htmlFor="yt-tr-lang">{s.language}</label>
          <select
            id="yt-tr-lang"
            className="yt-select"
            value={lang}
            disabled={listening}
            onChange={(e) => setLang(e.target.value)}
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
        <label style={{ display: "flex", gap: "8px", alignItems: "center", alignSelf: "end", paddingBottom: "6px" }}>
          <input
            type="checkbox"
            checked={continuous}
            disabled={listening}
            onChange={(e) => setContinuous(e.target.checked)}
          />
          {s.continuous}
        </label>
      </div>
      <div className="yt-row" style={{ marginTop: "10px" }}>
        {listening ? (
          <button type="button" className="yt-btn yt-btn-danger" onClick={stop}>{s.stop}</button>
        ) : (
          <button type="button" className="yt-btn yt-btn-primary" onClick={start}>{s.start}</button>
        )}
        <span className="yt-muted" aria-live="polite">{listening ? s.listening : s.idle}</span>
      </div>
      {error && (
        <p className="yt-error" role="alert" style={{ marginTop: "10px" }}>{error}</p>
      )}
      <label className="yt-label" htmlFor="yt-tr-output" style={{ marginTop: "16px" }}>
        {s.transcript}
      </label>
      <div
        id="yt-tr-output"
        className="yt-card"
        style={{ minHeight: "140px", padding: "12px", whiteSpace: "pre-wrap", wordBreak: "break-word" }}
        aria-live="polite"
      >
        {finalText}
        {interimText && (
          <span className="yt-muted">
            {finalText ? " " : ""}
            {interimText} <em>({s.interim}…)</em>
          </span>
        )}
        {!finalText && !interimText && <span className="yt-muted">{s.placeholder}</span>}
      </div>
      <div className="yt-row" style={{ marginTop: "10px" }}>
        <button type="button" className="yt-btn" onClick={() => void doCopy()} disabled={finalText === ""}>
          {s.copy}
        </button>
        <button
          type="button"
          className="yt-btn"
          onClick={() => downloadText("transcript.txt", finalText, "text/plain")}
          disabled={finalText === ""}
        >
          {s.download}
        </button>
        <button
          type="button"
          className="yt-btn"
          onClick={() => {
            setFinalText("");
            setInterimText("");
          }}
          disabled={finalText === "" && interimText === ""}
        >
          {s.clear}
        </button>
        {feedback && <span className="yt-muted" aria-live="polite">{feedback}</span>}
      </div>
      <p className="yt-muted" style={{ marginTop: "14px" }}>{s.note}</p>
    </div>
  );
}
