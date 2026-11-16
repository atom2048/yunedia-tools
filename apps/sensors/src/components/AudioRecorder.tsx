import { useEffect, useRef, useState } from "react";
import { localePath, localeTag, type Locale } from "@yunedia/i18n";
import {
  getAllRecordings,
  putRecording,
  removeRecording,
  type RecordingRecord,
} from "../lib/idb";
import { downloadBlob } from "../lib/download";

interface Props {
  locale: Locale;
}

const STR = {
  en: {
    start: "Start recording",
    pause: "Pause",
    resume: "Resume",
    stop: "Stop",
    recording: "Recording",
    paused: "Paused",
    ready: "Press Start recording and allow microphone access to begin.",
    elapsed: "Elapsed",
    format: "Recording format",
    saved: "Saved recordings (this device only)",
    empty: "No recordings yet.",
    play: "Play",
    stopPlayback: "Stop",
    download: "Download",
    delete: "Delete",
    confirmDelete: "Delete this recording?",
    cancel: "Cancel",
    edit: "Edit in Audio Editor",
    unsupported:
      "This browser does not support microphone recording (MediaRecorder / getUserMedia is unavailable). Try a current version of Chrome, Edge, Firefox or Safari.",
    denied:
      "Microphone access was not granted, so recording cannot start. Check the browser's site permissions and try again.",
    loadError: "Saved recordings could not be loaded from this device's storage.",
    saveError: "The recording could not be saved to this device's storage.",
    note: "The microphone is only used after you press Start, and it is released as soon as you stop. Recordings are stored in this browser's IndexedDB on this device; nothing is uploaded.",
  },
  ja: {
    start: "録音を開始",
    pause: "一時停止",
    resume: "再開",
    stop: "停止",
    recording: "録音中",
    paused: "一時停止中",
    ready: "「録音を開始」を押してマイクの使用を許可すると録音が始まります。",
    elapsed: "経過時間",
    format: "録音形式",
    saved: "保存済みの録音（この端末のみ）",
    empty: "まだ録音がありません。",
    play: "再生",
    stopPlayback: "停止",
    download: "ダウンロード",
    delete: "削除",
    confirmDelete: "この録音を削除しますか？",
    cancel: "キャンセル",
    edit: "音声編集で開く",
    unsupported:
      "このブラウザはマイク録音（MediaRecorder / getUserMedia）に対応していません。Chrome、Edge、Firefox、Safari の最新版でお試しください。",
    denied:
      "マイクの使用が許可されなかったため、録音を開始できません。ブラウザのサイト権限を確認してから再度お試しください。",
    loadError: "保存済みの録音をこの端末のストレージから読み込めませんでした。",
    saveError: "録音をこの端末のストレージに保存できませんでした。",
    note: "マイクは「録音を開始」を押した後にのみ使われ、停止するとすぐに解放されます。録音はこの端末のブラウザ内 IndexedDB に保存され、アップロードされることはありません。",
  },
  es: {
    start: "Iniciar grabación",
    pause: "Pausar",
    resume: "Reanudar",
    stop: "Detener",
    recording: "Grabando",
    paused: "En pausa",
    ready: "Pulsa Iniciar grabación y permite el acceso al micrófono para empezar.",
    elapsed: "Transcurrido",
    format: "Formato de grabación",
    saved: "Grabaciones guardadas (solo en este dispositivo)",
    empty: "Aún no hay grabaciones.",
    play: "Reproducir",
    stopPlayback: "Detener",
    download: "Descargar",
    delete: "Eliminar",
    confirmDelete: "¿Eliminar esta grabación?",
    cancel: "Cancelar",
    edit: "Editar en el Editor de audio",
    unsupported:
      "Este navegador no admite la grabación con micrófono (MediaRecorder / getUserMedia no está disponible). Prueba con una versión actual de Chrome, Edge, Firefox o Safari.",
    denied:
      "No se concedió el acceso al micrófono, por lo que no se puede iniciar la grabación. Revisa los permisos del sitio en el navegador e inténtalo de nuevo.",
    loadError: "No se pudieron cargar las grabaciones guardadas desde el almacenamiento de este dispositivo.",
    saveError: "No se pudo guardar la grabación en el almacenamiento de este dispositivo.",
    note: "El micrófono solo se usa después de pulsar Iniciar y se libera en cuanto detienes la grabación. Las grabaciones se guardan en IndexedDB de este navegador, en este dispositivo; no se sube nada.",
  },
  fr: {
    start: "Démarrer l'enregistrement",
    pause: "Pause",
    resume: "Reprendre",
    stop: "Arrêter",
    recording: "Enregistrement en cours",
    paused: "En pause",
    ready: "Appuyez sur Démarrer l'enregistrement et autorisez l'accès au microphone pour commencer.",
    elapsed: "Temps écoulé",
    format: "Format d'enregistrement",
    saved: "Enregistrements sauvegardés (sur cet appareil uniquement)",
    empty: "Aucun enregistrement pour le moment.",
    play: "Lire",
    stopPlayback: "Arrêter",
    download: "Télécharger",
    delete: "Supprimer",
    confirmDelete: "Supprimer cet enregistrement ?",
    cancel: "Annuler",
    edit: "Modifier dans l'Éditeur audio",
    unsupported:
      "Ce navigateur ne prend pas en charge l'enregistrement au microphone (MediaRecorder / getUserMedia indisponible). Essayez une version récente de Chrome, Edge, Firefox ou Safari.",
    denied:
      "L'accès au microphone n'a pas été accordé, l'enregistrement ne peut donc pas démarrer. Vérifiez les autorisations du site dans le navigateur et réessayez.",
    loadError: "Impossible de charger les enregistrements sauvegardés depuis le stockage de cet appareil.",
    saveError: "Impossible d'enregistrer l'enregistrement dans le stockage de cet appareil.",
    note: "Le microphone n'est utilisé qu'après avoir appuyé sur Démarrer et il est libéré dès que vous arrêtez. Les enregistrements sont stockés dans IndexedDB de ce navigateur, sur cet appareil ; rien n'est téléversé.",
  },
  de: {
    start: "Aufnahme starten",
    pause: "Pause",
    resume: "Fortsetzen",
    stop: "Stopp",
    recording: "Aufnahme läuft",
    paused: "Pausiert",
    ready: "Drücke auf „Aufnahme starten“ und erlaube den Zugriff auf das Mikrofon, um zu beginnen.",
    elapsed: "Vergangen",
    format: "Aufnahmeformat",
    saved: "Gespeicherte Aufnahmen (nur auf diesem Gerät)",
    empty: "Noch keine Aufnahmen.",
    play: "Abspielen",
    stopPlayback: "Stopp",
    download: "Herunterladen",
    delete: "Löschen",
    confirmDelete: "Diese Aufnahme löschen?",
    cancel: "Abbrechen",
    edit: "Im Audio-Editor bearbeiten",
    unsupported:
      "Dieser Browser unterstützt keine Mikrofonaufnahme (MediaRecorder / getUserMedia ist nicht verfügbar). Versuche es mit einer aktuellen Version von Chrome, Edge, Firefox oder Safari.",
    denied:
      "Der Zugriff auf das Mikrofon wurde nicht erlaubt, daher kann die Aufnahme nicht starten. Prüfe die Website-Berechtigungen im Browser und versuche es erneut.",
    loadError: "Die gespeicherten Aufnahmen konnten nicht aus dem Speicher dieses Geräts geladen werden.",
    saveError: "Die Aufnahme konnte nicht im Speicher dieses Geräts gespeichert werden.",
    note: "Das Mikrofon wird erst verwendet, nachdem du auf Start gedrückt hast, und wird sofort freigegeben, sobald du stoppst. Aufnahmen werden in der IndexedDB dieses Browsers auf diesem Gerät gespeichert; nichts wird hochgeladen.",
  },
  "pt-BR": {
    start: "Iniciar gravação",
    pause: "Pausar",
    resume: "Retomar",
    stop: "Parar",
    recording: "Gravando",
    paused: "Pausado",
    ready: "Pressione Iniciar gravação e permita o acesso ao microfone para começar.",
    elapsed: "Decorrido",
    format: "Formato de gravação",
    saved: "Gravações salvas (somente neste dispositivo)",
    empty: "Ainda não há gravações.",
    play: "Reproduzir",
    stopPlayback: "Parar",
    download: "Baixar",
    delete: "Excluir",
    confirmDelete: "Excluir esta gravação?",
    cancel: "Cancelar",
    edit: "Editar no Editor de áudio",
    unsupported:
      "Este navegador não oferece suporte à gravação com microfone (MediaRecorder / getUserMedia indisponível). Tente uma versão atual do Chrome, Edge, Firefox ou Safari.",
    denied:
      "O acesso ao microfone não foi permitido, portanto a gravação não pode começar. Verifique as permissões do site no navegador e tente novamente.",
    loadError: "Não foi possível carregar as gravações salvas do armazenamento deste dispositivo.",
    saveError: "Não foi possível salvar a gravação no armazenamento deste dispositivo.",
    note: "O microfone só é usado depois que você pressiona Iniciar e é liberado assim que você para. As gravações ficam no IndexedDB deste navegador, neste dispositivo; nada é enviado.",
  },
  ko: {
    start: "녹음 시작",
    pause: "일시 정지",
    resume: "재개",
    stop: "정지",
    recording: "녹음 중",
    paused: "일시 정지됨",
    ready: "「녹음 시작」을 누르고 마이크 사용을 허용하면 녹음이 시작됩니다.",
    elapsed: "경과 시간",
    format: "녹음 형식",
    saved: "저장된 녹음 (이 기기에만)",
    empty: "아직 녹음이 없습니다.",
    play: "재생",
    stopPlayback: "정지",
    download: "다운로드",
    delete: "삭제",
    confirmDelete: "이 녹음을 삭제할까요?",
    cancel: "취소",
    edit: "오디오 편집기에서 편집",
    unsupported:
      "이 브라우저는 마이크 녹음(MediaRecorder / getUserMedia)을 지원하지 않습니다. Chrome, Edge, Firefox 또는 Safari의 최신 버전으로 시도해 보세요.",
    denied:
      "마이크 사용이 허용되지 않아 녹음을 시작할 수 없습니다. 브라우저의 사이트 권한을 확인한 뒤 다시 시도해 주세요.",
    loadError: "이 기기의 저장소에서 저장된 녹음을 불러오지 못했습니다.",
    saveError: "녹음을 이 기기의 저장소에 저장하지 못했습니다.",
    note: "마이크는 시작을 누른 뒤에만 사용되며, 정지하면 즉시 해제됩니다. 녹음은 이 기기 브라우저의 IndexedDB에 저장되며, 업로드되는 것은 없습니다.",
  },
  "zh-Hans": {
    start: "开始录音",
    pause: "暂停",
    resume: "继续",
    stop: "停止",
    recording: "正在录音",
    paused: "已暂停",
    ready: "点击“开始录音”并允许使用麦克风，即可开始。",
    elapsed: "已用时间",
    format: "录音格式",
    saved: "已保存的录音（仅限此设备）",
    empty: "暂无录音。",
    play: "播放",
    stopPlayback: "停止",
    download: "下载",
    delete: "删除",
    confirmDelete: "要删除此录音吗？",
    cancel: "取消",
    edit: "在音频编辑器中编辑",
    unsupported:
      "此浏览器不支持麦克风录音（MediaRecorder / getUserMedia 不可用）。请尝试最新版本的 Chrome、Edge、Firefox 或 Safari。",
    denied:
      "未获得麦克风使用权限，因此无法开始录音。请检查浏览器的网站权限后重试。",
    loadError: "无法从此设备的存储中加载已保存的录音。",
    saveError: "无法将录音保存到此设备的存储中。",
    note: "只有在您点击开始后才会使用麦克风，停止后会立即释放。录音保存在此设备上此浏览器的 IndexedDB 中；不会上传任何内容。",
  },
  "zh-Hant": {
    start: "開始錄音",
    pause: "暫停",
    resume: "繼續",
    stop: "停止",
    recording: "正在錄音",
    paused: "已暫停",
    ready: "按下「開始錄音」並允許使用麥克風，即可開始。",
    elapsed: "已用時間",
    format: "錄音格式",
    saved: "已儲存的錄音（僅限此裝置）",
    empty: "尚無錄音。",
    play: "播放",
    stopPlayback: "停止",
    download: "下載",
    delete: "刪除",
    confirmDelete: "要刪除此錄音嗎？",
    cancel: "取消",
    edit: "在音訊編輯器中編輯",
    unsupported:
      "此瀏覽器不支援麥克風錄音（MediaRecorder / getUserMedia 無法使用）。請嘗試最新版本的 Chrome、Edge、Firefox 或 Safari。",
    denied:
      "未取得麥克風使用權限，因此無法開始錄音。請檢查瀏覽器的網站權限後重試。",
    loadError: "無法從此裝置的儲存空間載入已儲存的錄音。",
    saveError: "無法將錄音儲存到此裝置的儲存空間。",
    note: "只有在您按下開始後才會使用麥克風，停止後會立即釋放。錄音儲存在此裝置上此瀏覽器的 IndexedDB 中；不會上傳任何內容。",
  },
  hi: {
    start: "रिकॉर्डिंग शुरू करें",
    pause: "रोकें",
    resume: "जारी रखें",
    stop: "बंद करें",
    recording: "रिकॉर्ड हो रहा है",
    paused: "रुका हुआ",
    ready: "रिकॉर्डिंग शुरू करें दबाएँ और शुरू करने के लिए microphone एक्सेस की अनुमति दें।",
    elapsed: "बीता समय",
    format: "रिकॉर्डिंग फ़ॉर्मेट",
    saved: "सहेजी गई रिकॉर्डिंग (केवल इस डिवाइस पर)",
    empty: "अभी तक कोई रिकॉर्डिंग नहीं है।",
    play: "चलाएँ",
    stopPlayback: "बंद करें",
    download: "डाउनलोड",
    delete: "हटाएँ",
    confirmDelete: "क्या यह रिकॉर्डिंग हटाएँ?",
    cancel: "रद्द करें",
    edit: "ऑडियो एडिटर में संपादित करें",
    unsupported:
      "यह ब्राउज़र microphone रिकॉर्डिंग (MediaRecorder / getUserMedia उपलब्ध नहीं है) का समर्थन नहीं करता। Chrome, Edge, Firefox या Safari के वर्तमान संस्करण को आज़माएँ।",
    denied:
      "Microphone एक्सेस नहीं दिया गया, इसलिए रिकॉर्डिंग शुरू नहीं हो सकती। ब्राउज़र की साइट अनुमतियाँ जाँचें और फिर से प्रयास करें।",
    loadError: "इस डिवाइस के स्टोरेज से सहेजी गई रिकॉर्डिंग लोड नहीं हो सकीं।",
    saveError: "रिकॉर्डिंग इस डिवाइस के स्टोरेज में सहेजी नहीं जा सकी।",
    note: "Microphone का उपयोग केवल आपके Start दबाने के बाद होता है, और बंद करते ही उसे छोड़ दिया जाता है। रिकॉर्डिंग इस डिवाइस पर इस ब्राउज़र के IndexedDB में संग्रहीत होती हैं; कुछ भी अपलोड नहीं होता।",
  },
  ar: {
    start: "بدء التسجيل",
    pause: "إيقاف مؤقت",
    resume: "استئناف",
    stop: "إيقاف",
    recording: "جارٍ التسجيل",
    paused: "متوقف مؤقتًا",
    ready: "اضغط على بدء التسجيل واسمح بالوصول إلى microphone للبدء.",
    elapsed: "المنقضي",
    format: "تنسيق التسجيل",
    saved: "التسجيلات المحفوظة (على هذا الجهاز فقط)",
    empty: "لا توجد تسجيلات بعد.",
    play: "تشغيل",
    stopPlayback: "إيقاف",
    download: "تنزيل",
    delete: "حذف",
    confirmDelete: "حذف هذا التسجيل؟",
    cancel: "إلغاء",
    edit: "التحرير في محرر الصوت",
    unsupported:
      "هذا المتصفح لا يدعم التسجيل عبر microphone (MediaRecorder / getUserMedia غير متاح). جرّب إصدارًا حديثًا من Chrome أو Edge أو Firefox أو Safari.",
    denied:
      "لم يتم منح الوصول إلى microphone، لذا لا يمكن بدء التسجيل. تحقق من أذونات الموقع في المتصفح وحاول مرة أخرى.",
    loadError: "تعذّر تحميل التسجيلات المحفوظة من مساحة تخزين هذا الجهاز.",
    saveError: "تعذّر حفظ التسجيل في مساحة تخزين هذا الجهاز.",
    note: "لا يُستخدم microphone إلا بعد الضغط على بدء، ويتم تحريره فور الإيقاف. تُحفظ التسجيلات في IndexedDB الخاص بهذا المتصفح على هذا الجهاز؛ ولا يتم رفع أي شيء.",
  },
  id: {
    start: "Mulai merekam",
    pause: "Jeda",
    resume: "Lanjutkan",
    stop: "Berhenti",
    recording: "Merekam",
    paused: "Dijeda",
    ready: "Tekan Mulai merekam dan izinkan akses mikrofon untuk memulai.",
    elapsed: "Berlalu",
    format: "Format rekaman",
    saved: "Rekaman tersimpan (khusus perangkat ini)",
    empty: "Belum ada rekaman.",
    play: "Putar",
    stopPlayback: "Berhenti",
    download: "Unduh",
    delete: "Hapus",
    confirmDelete: "Hapus rekaman ini?",
    cancel: "Batal",
    edit: "Edit di Editor Audio",
    unsupported:
      "Browser ini tidak mendukung perekaman mikrofon (MediaRecorder / getUserMedia tidak tersedia). Coba versi terkini Chrome, Edge, Firefox, atau Safari.",
    denied:
      "Akses mikrofon tidak diberikan, sehingga perekaman tidak dapat dimulai. Periksa izin situs di browser dan coba lagi.",
    loadError: "Rekaman tersimpan tidak dapat dimuat dari penyimpanan perangkat ini.",
    saveError: "Rekaman tidak dapat disimpan ke penyimpanan perangkat ini.",
    note: "Mikrofon hanya digunakan setelah Anda menekan Mulai, dan langsung dilepas saat Anda berhenti. Rekaman disimpan di IndexedDB browser ini pada perangkat ini; tidak ada yang diunggah.",
  },
} as const;

type Status = "idle" | "recording" | "paused";

function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function extensionFor(mimeType: string): string {
  if (mimeType.includes("mp4")) return "m4a";
  if (mimeType.includes("ogg")) return "ogg";
  if (mimeType.includes("mpeg")) return "mp3";
  return "webm";
}

export default function AudioRecorder({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  // Capability probe: the server cannot know which APIs the browser
  // has, so probing during render makes the first client render differ
  // from the server render and hydration fails (React error #418).
  // Probe in an effect instead; null means "not probed yet" and the
  // component renders nothing until the probe lands.
  const [supported, setSupported] = useState<boolean | null>(null);
  useEffect(() => {
    setSupported(typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia);
  }, []);
  const [status, setStatus] = useState<Status>("idle");
  const [elapsedMs, setElapsedMs] = useState(0);
  const [mimeType, setMimeType] = useState<string>("");
  const [records, setRecords] = useState<RecordingRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef(0);
  const accumulatedRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playUrlRef = useRef<string | null>(null);

  const refresh = async () => {
    try {
      const all = await getAllRecordings();
      all.sort((a, b) => b.createdAt - a.createdAt);
      setRecords(all);
    } catch {
      setError(s.loadError);
    }
  };

  useEffect(() => {
    void refresh();
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioRef.current?.pause();
      if (playUrlRef.current) URL.revokeObjectURL(playUrlRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tick = () => {
    setElapsedMs(accumulatedRef.current + (performance.now() - startedAtRef.current));
  };

  const start = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      setMimeType(recorder.mimeType || "audio/webm");
      chunksRef.current = [];
      accumulatedRef.current = 0;
      setElapsedMs(0);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        void (async () => {
          const type = recorder.mimeType || "audio/webm";
          const blob = new Blob(chunksRef.current, { type });
          const durationMs = accumulatedRef.current;
          const createdAt = Date.now();
          const record: RecordingRecord = {
            id: `${createdAt}-${Math.random().toString(36).slice(2, 8)}`,
            name: new Date(createdAt).toLocaleString(localeTag(locale)),
            createdAt,
            durationMs,
            mimeType: type,
            blob,
          };
          try {
            await putRecording(record);
            await refresh();
          } catch {
            setError(s.saveError);
          }
        })();
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setStatus("idle");
      };
      recorder.start(250);
      startedAtRef.current = performance.now();
      timerRef.current = window.setInterval(tick, 200);
      setStatus("recording");
    } catch {
      setError(s.denied);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const pause = () => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state !== "recording") return;
    recorder.pause();
    accumulatedRef.current += performance.now() - startedAtRef.current;
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setElapsedMs(accumulatedRef.current);
    setStatus("paused");
  };

  const resume = () => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state !== "paused") return;
    recorder.resume();
    startedAtRef.current = performance.now();
    timerRef.current = window.setInterval(tick, 200);
    setStatus("recording");
  };

  const stop = () => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state === "inactive") return;
    if (recorder.state === "recording") {
      accumulatedRef.current += performance.now() - startedAtRef.current;
    }
    recorder.stop();
  };

  const togglePlay = (record: RecordingRecord) => {
    if (playingId === record.id) {
      audioRef.current?.pause();
      setPlayingId(null);
      return;
    }
    audioRef.current?.pause();
    if (playUrlRef.current) URL.revokeObjectURL(playUrlRef.current);
    const url = URL.createObjectURL(record.blob);
    playUrlRef.current = url;
    const audio = new Audio(url);
    audioRef.current = audio;
    audio.onended = () => setPlayingId(null);
    void audio.play().catch(() => setPlayingId(null));
    setPlayingId(record.id);
  };

  const doDelete = async (id: string) => {
    if (playingId === id) {
      audioRef.current?.pause();
      setPlayingId(null);
    }
    try {
      await removeRecording(id);
      await refresh();
    } catch {
      setError(s.loadError);
    }
    setConfirmId(null);
  };

  if (supported === null) return null;
  if (!supported) {
    return (
      <div className="yt-tool-panel">
        <p className="yt-error" role="alert">{s.unsupported}</p>
        <p className="yt-muted">{s.note}</p>
      </div>
    );
  }

  return (
    <div className="yt-tool-panel">
      <div aria-live="polite" style={{ display: "flex", alignItems: "baseline", gap: "16px", flexWrap: "wrap" }}>
        <span className="yt-big-display" style={{ fontVariantNumeric: "tabular-nums" }}>
          {formatDuration(elapsedMs)}
        </span>
        <span className="yt-muted">
          {status === "recording" ? `● ${s.recording}` : status === "paused" ? s.paused : s.ready}
        </span>
      </div>
      <p className="yt-muted" style={{ margin: "4px 0" }}>
        {s.elapsed} · {mimeType ? `${s.format}: ${mimeType}` : ""}
      </p>
      <div className="yt-row" style={{ marginTop: "8px" }}>
        {status === "idle" && (
          <button type="button" className="yt-btn yt-btn-primary" onClick={() => void start()}>
            {s.start}
          </button>
        )}
        {status === "recording" && (
          <>
            <button type="button" className="yt-btn" onClick={pause}>{s.pause}</button>
            <button type="button" className="yt-btn yt-btn-danger" onClick={stop}>{s.stop}</button>
          </>
        )}
        {status === "paused" && (
          <>
            <button type="button" className="yt-btn yt-btn-primary" onClick={resume}>{s.resume}</button>
            <button type="button" className="yt-btn yt-btn-danger" onClick={stop}>{s.stop}</button>
          </>
        )}
      </div>
      {error && (
        <p className="yt-error" role="alert" style={{ marginTop: "10px" }}>{error}</p>
      )}
      <h3 style={{ marginTop: "20px" }}>{s.saved}</h3>
      {records.length === 0 ? (
        <p className="yt-muted">{s.empty}</p>
      ) : (
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "8px" }}>
          {records.map((r) => (
            <li
              key={r.id}
              className="yt-card"
              style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", padding: "10px 12px" }}
            >
              <span style={{ flex: "1 1 180px" }}>
                <strong>{r.name}</strong>
                <br />
                <span className="yt-muted">
                  {formatDuration(r.durationMs)} · {r.mimeType} · {(r.blob.size / 1024).toFixed(1)} KB
                </span>
              </span>
              <button type="button" className="yt-btn" onClick={() => togglePlay(r)}>
                {playingId === r.id ? s.stopPlayback : s.play}
              </button>
              <button
                type="button"
                className="yt-btn"
                onClick={() => downloadBlob(`${r.id}.${extensionFor(r.mimeType)}`, r.blob)}
              >
                {s.download}
              </button>
              <a className="yt-btn" href={localePath(locale, "/editor")}>
                {s.edit}
              </a>
              {confirmId === r.id ? (
                <>
                  <span className="yt-muted">{s.confirmDelete}</span>
                  <button type="button" className="yt-btn yt-btn-danger" onClick={() => void doDelete(r.id)}>
                    {s.delete}
                  </button>
                  <button type="button" className="yt-btn" onClick={() => setConfirmId(null)}>
                    {s.cancel}
                  </button>
                </>
              ) : (
                <button type="button" className="yt-btn" onClick={() => setConfirmId(r.id)}>
                  {s.delete}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="yt-muted" style={{ marginTop: "14px" }}>{s.note}</p>
    </div>
  );
}
