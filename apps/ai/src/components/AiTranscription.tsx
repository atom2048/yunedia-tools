import { useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { Button, FileDropzone, Select } from "@yunedia/ui/react";
import { makeDownloadProgressTracker } from "../lib/transformers";
import { PipelineCache, RunGuard, toErrorMessage } from "../lib/model-run";
import { chunksToCues, serializeSrt, serializeVtt } from "../lib/subtitles";
import {
  DownloadProgressBar,
  ModelDownloadSize,
  ModelEnvironment,
} from "./ModelEnvironment";

const MODELS = [
  { id: "Xenova/whisper-tiny", labels: { "en": "Whisper Tiny (fast, ~44 MB)", "ja": "Whisper Tiny（高速、約44MB）", "es": "Whisper Tiny (rápido, ~44 MB)", "fr": "Whisper Tiny (rapide, ~44 Mo)", "de": "Whisper Tiny (schnell, ~44 MB)", "pt-BR": "Whisper Tiny (rápido, ~44 MB)", "ko": "Whisper Tiny (빠름, 약 44MB)", "zh-Hans": "Whisper Tiny（快速，约 44 MB）", "zh-Hant": "Whisper Tiny（快速，約 44 MB）", "hi": "Whisper Tiny (तेज़, ~44 MB)", "ar": "Whisper Tiny (سريع، ~44 MB)", "id": "Whisper Tiny (cepat, ~44 MB)" } },
  { id: "Xenova/whisper-base", labels: { "en": "Whisper Base (better quality, ~80 MB)", "ja": "Whisper Base（高品質、約80MB）", "es": "Whisper Base (mejor calidad, ~80 MB)", "fr": "Whisper Base (meilleure qualité, ~80 Mo)", "de": "Whisper Base (bessere Qualität, ~80 MB)", "pt-BR": "Whisper Base (melhor qualidade, ~80 MB)", "ko": "Whisper Base (고품질, 약 80MB)", "zh-Hans": "Whisper Base（更高质量，约 80 MB）", "zh-Hant": "Whisper Base（更高品質，約 80 MB）", "hi": "Whisper Base (बेहतर गुणवत्ता, ~80 MB)", "ar": "Whisper Base (جودة أفضل، ~80 MB)", "id": "Whisper Base (kualitas lebih baik, ~80 MB)" } },
] as const;

const LANGUAGES = [
  { id: "auto", labels: { "en": "Auto-detect", "ja": "自動検出", "es": "Detección automática", "fr": "Détection automatique", "de": "Automatisch erkennen", "pt-BR": "Detecção automática", "ko": "자동 감지", "zh-Hans": "自动检测", "zh-Hant": "自動偵測", "hi": "स्वतः पहचानें", "ar": "كشف تلقائي", "id": "Deteksi otomatis" } },
  { id: "en", labels: { "en": "English", "ja": "英語", "es": "Inglés", "fr": "Anglais", "de": "Englisch", "pt-BR": "Inglês", "ko": "영어", "zh-Hans": "英语", "zh-Hant": "英語", "hi": "अंग्रेज़ी", "ar": "الإنجليزية", "id": "Inggris" } },
  { id: "ja", labels: { "en": "Japanese", "ja": "日本語", "es": "Japonés", "fr": "Japonais", "de": "Japanisch", "pt-BR": "Japonês", "ko": "일본어", "zh-Hans": "日语", "zh-Hant": "日語", "hi": "जापानी", "ar": "اليابانية", "id": "Jepang" } },
  { id: "es", labels: { "en": "Spanish", "ja": "スペイン語", "es": "Español", "fr": "Espagnol", "de": "Spanisch", "pt-BR": "Espanhol", "ko": "스페인어", "zh-Hans": "西班牙语", "zh-Hant": "西班牙文", "hi": "स्पेनिश", "ar": "الإسبانية", "id": "Spanyol" } },
  { id: "fr", labels: { "en": "French", "ja": "フランス語", "es": "Francés", "fr": "Français", "de": "Französisch", "pt-BR": "Francês", "ko": "프랑스어", "zh-Hans": "法语", "zh-Hant": "法文", "hi": "फ़्रेंच", "ar": "الفرنسية", "id": "Prancis" } },
  { id: "de", labels: { "en": "German", "ja": "ドイツ語", "es": "Alemán", "fr": "Allemand", "de": "Deutsch", "pt-BR": "Alemão", "ko": "독일어", "zh-Hans": "德语", "zh-Hant": "德文", "hi": "जर्मन", "ar": "الألمانية", "id": "Jerman" } },
  { id: "ko", labels: { "en": "Korean", "ja": "韓国語", "es": "Coreano", "fr": "Coréen", "de": "Koreanisch", "pt-BR": "Coreano", "ko": "한국어", "zh-Hans": "韩语", "zh-Hant": "韓文", "hi": "कोरियाई", "ar": "الكورية", "id": "Korea" } },
  { id: "zh", labels: { "en": "Chinese", "ja": "中国語", "es": "Chino", "fr": "Chinois", "de": "Chinesisch", "pt-BR": "Chinês", "ko": "중국어", "zh-Hans": "中文", "zh-Hant": "中文", "hi": "चीनी", "ar": "الصينية", "id": "Tionghoa" } },
] as const;

const STR = {
  "en": {
    notice: "First use downloads the selected Whisper model from Hugging Face (see sizes in the model list). After that, transcription runs entirely on your device: your audio is never uploaded anywhere — only the model files are downloaded.",
    model: "Model",
    language: "Language",
    file: "Audio file",
    orRecord: "…or record from the microphone",
    record: "Record",
    stop: "Stop",
    recording: "Recording…",
    recorded: "Recorded clip ready. Press Transcribe.",
    timestamps: "Include timestamps",
    run: "Transcribe",
    running: "Working…",
    cancel: "Cancel",
    cancelled: "Cancelled. The result still being computed will be discarded when it finishes.",
    downloading: "Downloading model files:",
    transcribing: "Transcribing on-device… (long audio can take a while)",
    result: "Transcript",
    copy: "Copy",
    copied: "Copied",
    download: "Download .txt",
    downloadSrt: "Download .srt",
    downloadVtt: "Download .vtt",
    errorPrefix: "Something went wrong: ",
    noAudio: "Choose an audio file or record a clip first.",
    micDenied: "Microphone access was not granted, so recording is unavailable. You can still upload an audio file.",
    unsupported: "Unsupported file type",
  },
  "ja": {
    notice: "初回利用時に選択した Whisper モデルを Hugging Face からダウンロードする（サイズはモデル一覧に記載）。その後は文字起こしはすべて端末上で行われ、音声がどこかへアップロードされることは決してない。ダウンロードされるのはモデルファイルのみ。",
    model: "モデル",
    language: "言語",
    file: "音声ファイル",
    orRecord: "…またはマイクで録音",
    record: "録音する",
    stop: "停止",
    recording: "録音中…",
    recorded: "録音できた。「文字起こし」を押してください。",
    timestamps: "タイムスタンプを含める",
    run: "文字起こし",
    running: "処理中…",
    cancel: "キャンセル",
    cancelled: "キャンセルした。計算中の結果は、完了しても破棄される。",
    downloading: "モデルファイルをダウンロード中：",
    transcribing: "端末上で文字起こし中…（長い音声は時間がかかる）",
    result: "文字起こし結果",
    copy: "コピー",
    copied: "コピーした",
    download: ".txt でダウンロード",
    downloadSrt: ".srt でダウンロード",
    downloadVtt: ".vtt でダウンロード",
    errorPrefix: "エラーが発生した：",
    noAudio: "先に音声ファイルを選ぶか、録音してください。",
    micDenied: "マイクの許可が得られなかったため録音は使えない。音声ファイルのアップロードは引き続き可能。",
    unsupported: "対応していないファイル形式です",
  },
  "es": {
    notice: "En el primer uso se descarga el modelo Whisper seleccionado desde Hugging Face (consulta los tamaños en la lista de modelos). Después, la transcripción se ejecuta por completo en tu dispositivo: tu audio nunca se sube a ningún sitio, solo se descargan los archivos del modelo.",
    model: "Modelo",
    language: "Idioma",
    file: "Archivo de audio",
    orRecord: "…o graba desde el micrófono",
    record: "Grabar",
    stop: "Detener",
    recording: "Grabando…",
    recorded: "Grabación lista. Pulsa Transcribir.",
    timestamps: "Incluir marcas de tiempo",
    run: "Transcribir",
    running: "Procesando…",
    cancel: "Cancelar",
    cancelled: "Cancelado. El resultado que aún se está calculando se descartará cuando termine.",
    downloading: "Descargando archivos del modelo:",
    transcribing: "Transcribiendo en el dispositivo… (el audio largo puede tardar)",
    result: "Transcripción",
    copy: "Copiar",
    copied: "Copiado",
    download: "Descargar .txt",
    downloadSrt: "Descargar .srt",
    downloadVtt: "Descargar .vtt",
    errorPrefix: "Algo salió mal: ",
    noAudio: "Elige primero un archivo de audio o graba un clip.",
    micDenied: "No se concedió el acceso al micrófono, por lo que la grabación no está disponible. Aún puedes subir un archivo de audio.",
    unsupported: "Tipo de archivo no compatible",
  },
  "fr": {
    notice: "Lors de la première utilisation, le modèle Whisper sélectionné est téléchargé depuis Hugging Face (voir les tailles dans la liste des modèles). Ensuite, la transcription s'exécute entièrement sur votre appareil : votre audio n'est jamais envoyé nulle part — seuls les fichiers du modèle sont téléchargés.",
    model: "Modèle",
    language: "Langue",
    file: "Fichier audio",
    orRecord: "…ou enregistrez depuis le microphone",
    record: "Enregistrer",
    stop: "Arrêter",
    recording: "Enregistrement…",
    recorded: "Enregistrement prêt. Appuyez sur Transcrire.",
    timestamps: "Inclure les horodatages",
    run: "Transcrire",
    running: "Traitement…",
    cancel: "Annuler",
    cancelled: "Annulé. Le résultat encore en cours de calcul sera ignoré à la fin.",
    downloading: "Téléchargement des fichiers du modèle :",
    transcribing: "Transcription sur l'appareil… (un audio long peut prendre du temps)",
    result: "Transcription",
    copy: "Copier",
    copied: "Copié",
    download: "Télécharger .txt",
    downloadSrt: "Télécharger .srt",
    downloadVtt: "Télécharger .vtt",
    errorPrefix: "Une erreur s'est produite : ",
    noAudio: "Choisissez d'abord un fichier audio ou enregistrez un clip.",
    micDenied: "L'accès au microphone n'a pas été accordé, l'enregistrement est donc indisponible. Vous pouvez toujours importer un fichier audio.",
    unsupported: "Type de fichier non pris en charge",
  },
  "de": {
    notice: "Beim ersten Gebrauch wird das ausgewählte Whisper-Modell von Hugging Face heruntergeladen (Größen siehe Modellauswahl). Danach läuft die Transkription vollständig auf Ihrem Gerät: Ihr Audio wird nirgendwo hochgeladen — nur die Modelldateien werden heruntergeladen.",
    model: "Modell",
    language: "Sprache",
    file: "Audiodatei",
    orRecord: "…oder über das Mikrofon aufnehmen",
    record: "Aufnehmen",
    stop: "Stopp",
    recording: "Aufnahme läuft…",
    recorded: "Aufnahme bereit. Drücken Sie auf Transkribieren.",
    timestamps: "Zeitstempel einfügen",
    run: "Transkribieren",
    running: "Wird verarbeitet…",
    cancel: "Abbrechen",
    cancelled: "Abgebrochen. Das noch laufende Ergebnis wird am Ende verworfen.",
    downloading: "Modelldateien werden heruntergeladen:",
    transcribing: "Transkription auf dem Gerät… (langes Audio kann dauern)",
    result: "Transkript",
    copy: "Kopieren",
    copied: "Kopiert",
    download: ".txt herunterladen",
    downloadSrt: ".srt herunterladen",
    downloadVtt: ".vtt herunterladen",
    errorPrefix: "Etwas ist schiefgelaufen: ",
    noAudio: "Wählen Sie zuerst eine Audiodatei oder nehmen Sie einen Clip auf.",
    micDenied: "Der Mikrofonzugriff wurde nicht erteilt, daher ist die Aufnahme nicht verfügbar. Sie können weiterhin eine Audiodatei hochladen.",
    unsupported: "Nicht unterstütztes Dateiformat",
  },
  "pt-BR": {
    notice: "No primeiro uso, o modelo Whisper selecionado é baixado do Hugging Face (veja os tamanhos na lista de modelos). Depois disso, a transcrição é executada inteiramente no seu dispositivo: seu áudio nunca é enviado para lugar nenhum — apenas os arquivos do modelo são baixados.",
    model: "Modelo",
    language: "Idioma",
    file: "Arquivo de áudio",
    orRecord: "…ou grave pelo microfone",
    record: "Gravar",
    stop: "Parar",
    recording: "Gravando…",
    recorded: "Gravação pronta. Pressione Transcrever.",
    timestamps: "Incluir marcas de tempo",
    run: "Transcrever",
    running: "Processando…",
    cancel: "Cancelar",
    cancelled: "Cancelado. O resultado ainda em cálculo será descartado ao terminar.",
    downloading: "Baixando arquivos do modelo:",
    transcribing: "Transcrevendo no dispositivo… (áudios longos podem demorar)",
    result: "Transcrição",
    copy: "Copiar",
    copied: "Copiado",
    download: "Baixar .txt",
    downloadSrt: "Baixar .srt",
    downloadVtt: "Baixar .vtt",
    errorPrefix: "Algo deu errado: ",
    noAudio: "Escolha primeiro um arquivo de áudio ou grave um clipe.",
    micDenied: "O acesso ao microfone não foi concedido, portanto a gravação está indisponível. Você ainda pode enviar um arquivo de áudio.",
    unsupported: "Tipo de arquivo não suportado",
  },
  "ko": {
    notice: "처음 사용할 때 선택한 Whisper 모델을 Hugging Face에서 다운로드합니다(크기는 모델 목록 참조). 그 이후 전사는 전적으로 기기에서 실행됩니다. 오디오는 어디에도 업로드되지 않으며, 다운로드되는 것은 모델 파일뿐입니다.",
    model: "모델",
    language: "언어",
    file: "오디오 파일",
    orRecord: "…또는 마이크로 녹음",
    record: "녹음",
    stop: "중지",
    recording: "녹음 중…",
    recorded: "녹음이 준비되었습니다. 전사를 누르세요.",
    timestamps: "타임스탬프 포함",
    run: "전사",
    running: "처리 중…",
    cancel: "취소",
    cancelled: "취소했습니다. 아직 계산 중인 결과는 완료되어도 버려집니다.",
    downloading: "모델 파일 다운로드 중:",
    transcribing: "기기에서 전사 중… (긴 오디오는 시간이 걸릴 수 있습니다)",
    result: "전사 결과",
    copy: "복사",
    copied: "복사됨",
    download: ".txt 다운로드",
    downloadSrt: ".srt 다운로드",
    downloadVtt: ".vtt 다운로드",
    errorPrefix: "문제가 발생했습니다: ",
    noAudio: "먼저 오디오 파일을 선택하거나 클립을 녹음하세요.",
    micDenied: "마이크 접근이 허용되지 않아 녹음을 사용할 수 없습니다. 오디오 파일은 계속 업로드할 수 있습니다.",
    unsupported: "지원하지 않는 파일 형식입니다",
  },
  "zh-Hans": {
    notice: "首次使用时会从 Hugging Face 下载所选的 Whisper 模型（大小见模型列表）。之后，转录完全在您的设备上运行：您的音频永远不会上传到任何地方——只会下载模型文件。",
    model: "模型",
    language: "语言",
    file: "音频文件",
    orRecord: "…或通过麦克风录音",
    record: "录音",
    stop: "停止",
    recording: "录音中…",
    recorded: "录音已就绪。请按转录。",
    timestamps: "包含时间戳",
    run: "转录",
    running: "处理中…",
    cancel: "取消",
    cancelled: "已取消。仍在计算的结果完成后将被丢弃。",
    downloading: "正在下载模型文件：",
    transcribing: "正在设备上转录…（长音频可能需要一些时间）",
    result: "转录结果",
    copy: "复制",
    copied: "已复制",
    download: "下载 .txt",
    downloadSrt: "下载 .srt",
    downloadVtt: "下载 .vtt",
    errorPrefix: "出错了：",
    noAudio: "请先选择音频文件或录制一段音频。",
    micDenied: "未获得麦克风访问权限，因此无法录音。您仍然可以上传音频文件。",
    unsupported: "不支持的文件类型",
  },
  "zh-Hant": {
    notice: "首次使用時會從 Hugging Face 下載所選的 Whisper 模型（大小見模型清單）。之後，轉錄完全在您的裝置上執行：您的音訊永遠不會上傳到任何地方——只會下載模型檔案。",
    model: "模型",
    language: "語言",
    file: "音訊檔案",
    orRecord: "…或透過麥克風錄音",
    record: "錄音",
    stop: "停止",
    recording: "錄音中…",
    recorded: "錄音已就緒。請按轉錄。",
    timestamps: "包含時間戳記",
    run: "轉錄",
    running: "處理中…",
    cancel: "取消",
    cancelled: "已取消。仍在計算的結果完成後將被捨棄。",
    downloading: "正在下載模型檔案：",
    transcribing: "正在裝置上轉錄…（長音訊可能需要一些時間）",
    result: "轉錄結果",
    copy: "複製",
    copied: "已複製",
    download: "下載 .txt",
    downloadSrt: "下載 .srt",
    downloadVtt: "下載 .vtt",
    errorPrefix: "發生錯誤：",
    noAudio: "請先選擇音訊檔案或錄製一段音訊。",
    micDenied: "未獲得麥克風存取權限，因此無法錄音。您仍然可以上傳音訊檔案。",
    unsupported: "不支援的檔案類型",
  },
  "hi": {
    notice: "पहली बार उपयोग करने पर चयनित Whisper मॉडल Hugging Face से डाउनलोड होता है (आकार मॉडल सूची में देखें)। उसके बाद, ट्रांसक्रिप्शन पूरी तरह आपके डिवाइस पर चलता है: आपका ऑडियो कभी कहीं अपलोड नहीं होता — केवल मॉडल फ़ाइलें डाउनलोड होती हैं।",
    model: "मॉडल",
    language: "भाषा",
    file: "ऑडियो फ़ाइल",
    orRecord: "…या माइक्रोफ़ोन से रिकॉर्ड करें",
    record: "रिकॉर्ड करें",
    stop: "रोकें",
    recording: "रिकॉर्ड हो रहा है…",
    recorded: "रिकॉर्डिंग तैयार है। ट्रांसक्राइब दबाएँ।",
    timestamps: "टाइमस्टैम्प शामिल करें",
    run: "ट्रांसक्राइब करें",
    running: "प्रोसेस हो रहा है…",
    cancel: "रद्द करें",
    cancelled: "रद्द कर दिया गया। जो परिणाम अभी गणना में है, वह पूरा होने पर छोड़ दिया जाएगा।",
    downloading: "मॉडल फ़ाइलें डाउनलोड हो रही हैं:",
    transcribing: "डिवाइस पर ट्रांसक्राइब हो रहा है… (लंबा ऑडियो समय ले सकता है)",
    result: "ट्रांसक्रिप्ट",
    copy: "कॉपी करें",
    copied: "कॉपी हो गया",
    download: ".txt डाउनलोड करें",
    downloadSrt: ".srt डाउनलोड करें",
    downloadVtt: ".vtt डाउनलोड करें",
    errorPrefix: "कुछ गलत हो गया: ",
    noAudio: "पहले ऑडियो फ़ाइल चुनें या क्लिप रिकॉर्ड करें।",
    micDenied: "माइक्रोफ़ोन की अनुमति नहीं मिली, इसलिए रिकॉर्डिंग उपलब्ध नहीं है। आप अभी भी ऑडियो फ़ाइल अपलोड कर सकते हैं।",
    unsupported: "असमर्थित फ़ाइल प्रकार",
  },
  "ar": {
    notice: "عند الاستخدام الأول يتم تنزيل نموذج Whisper المحدد من Hugging Face (راجع الأحجام في قائمة النماذج). بعد ذلك، يعمل النسخ بالكامل على جهازك: لا يتم رفع الصوت الخاص بك إلى أي مكان أبدًا — يتم تنزيل ملفات النموذج فقط.",
    model: "النموذج",
    language: "اللغة",
    file: "ملف صوتي",
    orRecord: "…أو سجّل من الميكروفون",
    record: "تسجيل",
    stop: "إيقاف",
    recording: "جارٍ التسجيل…",
    recorded: "المقطع المسجل جاهز. اضغط على نسخ.",
    timestamps: "تضمين الطوابع الزمنية",
    run: "نسخ",
    running: "جارٍ العمل…",
    cancel: "إلغاء",
    cancelled: "تم الإلغاء. سيتم تجاهل النتيجة التي لا تزال قيد الحساب عند انتهائها.",
    downloading: "جارٍ تنزيل ملفات النموذج:",
    transcribing: "جارٍ النسخ على الجهاز… (قد يستغرق الصوت الطويل وقتًا)",
    result: "النص المنسوخ",
    copy: "نسخ",
    copied: "تم النسخ",
    download: "تنزيل .txt",
    downloadSrt: "تنزيل .srt",
    downloadVtt: "تنزيل .vtt",
    errorPrefix: "حدث خطأ ما: ",
    noAudio: "اختر ملفًا صوتيًا أو سجّل مقطعًا أولًا.",
    micDenied: "لم يتم منح إذن الوصول إلى الميكروفون، لذا التسجيل غير متاح. لا يزال بإمكانك رفع ملف صوتي.",
    unsupported: "نوع الملف غير مدعوم",
  },
  "id": {
    notice: "Pada penggunaan pertama, model Whisper yang dipilih diunduh dari Hugging Face (lihat ukuran di daftar model). Setelah itu, transkripsi berjalan sepenuhnya di perangkat Anda: audio Anda tidak pernah diunggah ke mana pun — hanya file model yang diunduh.",
    model: "Model",
    language: "Bahasa",
    file: "File audio",
    orRecord: "…atau rekam dari mikrofon",
    record: "Rekam",
    stop: "Berhenti",
    recording: "Merekam…",
    recorded: "Rekaman siap. Tekan Transkripsi.",
    timestamps: "Sertakan stempel waktu",
    run: "Transkripsi",
    running: "Memproses…",
    cancel: "Batal",
    cancelled: "Dibatalkan. Hasil yang masih dihitung akan dibuang saat selesai.",
    downloading: "Mengunduh file model:",
    transcribing: "Mentranskripsi di perangkat… (audio panjang bisa memakan waktu)",
    result: "Transkrip",
    copy: "Salin",
    copied: "Disalin",
    download: "Unduh .txt",
    downloadSrt: "Unduh .srt",
    downloadVtt: "Unduh .vtt",
    errorPrefix: "Terjadi kesalahan: ",
    noAudio: "Pilih file audio atau rekam klip terlebih dahulu.",
    micDenied: "Akses mikrofon tidak diberikan, jadi perekaman tidak tersedia. Anda tetap dapat mengunggah file audio.",
    unsupported: "Jenis file tidak didukung",
  },
} as const;

interface Chunk {
  timestamp: [number, number | null];
  text: string;
}

// Shared pipeline cache (lib/model-run): one Whisper pipeline per
// model id for the life of the page.
const pipelineCache = new PipelineCache();

async function decodeTo16kMono(data: ArrayBuffer): Promise<Float32Array> {
  const ctx = new AudioContext();
  let buffer: AudioBuffer;
  try {
    buffer = await ctx.decodeAudioData(data);
  } finally {
    await ctx.close();
  }
  const offline = new OfflineAudioContext(
    1,
    Math.max(1, Math.ceil(buffer.duration * 16000)),
    16000,
  );
  const source = offline.createBufferSource();
  source.buffer = buffer;
  source.connect(offline.destination);
  source.start();
  const rendered = await offline.startRendering();
  return rendered.getChannelData(0);
}

function fmtTime(sec: number | null): string {
  if (sec === null || !Number.isFinite(sec)) return "--:--";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function AiTranscription({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [modelId, setModelId] = useState<string>(MODELS[0].id);
  const [language, setLanguage] = useState<string>("auto");
  const [withTimestamps, setWithTimestamps] = useState(false);
  const [audioData, setAudioData] = useState<ArrayBuffer | null>(null);
  const [audioName, setAudioName] = useState("");
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const [recording, setRecording] = useState(false);
  const [copied, setCopied] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  // Run guard for cancellation (lib/model-run): cancelling bumps the
  // generation, which invalidates the in-flight run; its late results
  // are then discarded.
  const guardRef = useRef(new RunGuard());

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setAudioData(await file.arrayBuffer());
    setAudioName(file.name);
    setError(null);
  };

  const toggleRecord = async () => {
    if (recording) {
      recorderRef.current?.stop();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setRecording(false);
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        setAudioData(await blob.arrayBuffer());
        setAudioName("recording");
        setStatus(s.recorded);
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setError(null);
    } catch {
      setError(s.micDenied);
    }
  };

  // Cancellation is honest about its limits: the Whisper call is a
  // single transformers.js invocation that cannot be interrupted
  // mid-flight, so cancelling returns the UI to idle immediately and
  // the in-flight result (or a model that finishes downloading) is
  // discarded when it arrives. A downloaded model stays in the
  // pipeline cache, so the next run does not download it again.
  const cancel = () => {
    guardRef.current.cancel();
    setBusy(false);
    setProgress(null);
    setStatus(s.cancelled);
  };

  const run = async () => {
    if (!audioData) {
      setError(s.noAudio);
      return;
    }
    const gen = guardRef.current.begin();
    const isCurrent = () => guardRef.current.isCurrent(gen);
    setBusy(true);
    setError(null);
    setText("");
    setChunks([]);
    setProgress(null);
    try {
      if (!pipelineCache.has(modelId)) {
        setStatus(s.downloading);
      }
      // PipelineCache caches even when this run was cancelled
      // mid-download: the model files stay downloaded and the next
      // run can use them; this run discards the instance via the guard.
      const pipe = await pipelineCache.load(
        "automatic-speech-recognition",
        modelId,
        makeDownloadProgressTracker(({ percent, text }) => {
          if (!isCurrent()) return;
          setProgress(percent);
          setStatus(text);
        }),
      );
      if (!isCurrent()) return;
      setProgress(null);
      setStatus(s.transcribing);
      const samples = await decodeTo16kMono(audioData.slice(0));
      if (!isCurrent()) return;
      const options: Record<string, unknown> = {
        return_timestamps: withTimestamps,
        chunk_length_s: 30,
        stride_length_s: 5,
      };
      if (language !== "auto") options.language = language;
      const out = await pipe(samples, options);
      if (!isCurrent()) return; // cancelled while transcribing: discard
      setText(typeof out?.text === "string" ? out.text : "");
      if (withTimestamps && Array.isArray(out?.chunks)) setChunks(out.chunks as Chunk[]);
      setStatus("");
    } catch (e) {
      if (!isCurrent()) return;
      setError(`${s.errorPrefix}${toErrorMessage(e)}`);
      setStatus("");
    } finally {
      if (isCurrent()) {
        setBusy(false);
        setProgress(null);
      }
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  };

  const download = () => {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "transcript.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Subtitle export uses the real per-segment timestamps Whisper
  // returned (the chunks above); it is only offered when chunks
  // exist, i.e. when "Include timestamps" was on for the run.
  const downloadSubtitles = (format: "srt" | "vtt") => {
    const cues = chunksToCues(chunks);
    const content = format === "srt" ? serializeSrt(cues) : serializeVtt(cues);
    const blob = new Blob([content], {
      type: format === "srt" ? "application/x-subrip;charset=utf-8" : "text/vtt;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transcript.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <p className="yt-muted">{s.notice}</p>
      <ModelDownloadSize locale={locale} modelId={modelId} />
      <div className="yt-grid">
        <Select
          id="yt-stt-model"
          label={s.model}
          value={modelId}
          onChange={(e) => setModelId(e.target.value)}
        >
          {MODELS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.labels[locale] ?? m.labels.en}
            </option>
          ))}
        </Select>
        <Select
          id="yt-stt-lang"
          label={s.language}
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        >
          {LANGUAGES.map((l) => (
            <option key={l.id} value={l.id}>
              {l.labels[locale] ?? l.labels.en}
            </option>
          ))}
        </Select>
      </div>

      <div style={{ marginTop: "12px" }}>
        <FileDropzone
          label={s.file}
          accept="audio/*"
          multiple={false}
          unsupportedMessage={s.unsupported}
          onFiles={(files) => void onFile(files[0])}
        />
      </div>
      <p className="yt-muted">{s.orRecord}</p>
      <Button
        variant={recording ? "danger" : "secondary"}
        onClick={() => void toggleRecord()}
      >
        {recording ? s.stop : s.record}
      </Button>
      {recording && <span className="yt-badge" style={{ marginLeft: "8px" }}>{s.recording}</span>}
      {audioName && !recording && <p className="yt-muted">{audioName}</p>}

      <label className="yt-row" style={{ marginTop: "12px" }}>
        <input
          type="checkbox"
          checked={withTimestamps}
          onChange={(e) => setWithTimestamps(e.target.checked)}
        />
        <span>{s.timestamps}</span>
      </label>

      <div style={{ marginTop: "12px" }}>
        <Button variant="primary" disabled={busy} onClick={run}>
          {busy ? s.running : s.run}
        </Button>
        {busy && (
          <Button
            style={{ marginLeft: "8px" }}
            onClick={cancel}
          >
            {s.cancel}
          </Button>
        )}
      </div>
      {status && (
        <pre className="yt-muted" style={{ whiteSpace: "pre-wrap" }}>
          {status}
        </pre>
      )}
      <DownloadProgressBar percent={progress} label={s.downloading} />
      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}

      {text && (
        <div style={{ marginTop: "16px" }}>
          <h3>{s.result}</h3>
          <div className="yt-card" style={{ lineHeight: 1.8, whiteSpace: "pre-wrap" }}>
            {text}
          </div>
          {chunks.length > 0 && (
            <div className="yt-card" style={{ marginTop: "8px" }}>
              {chunks.map((c, i) => (
                <div key={i}>
                  <span className="yt-muted">
                    [{fmtTime(c.timestamp[0])} – {fmtTime(c.timestamp[1])}]
                  </span>{" "}
                  {c.text}
                </div>
              ))}
            </div>
          )}
          <div className="yt-row" style={{ marginTop: "8px" }}>
            <Button onClick={copy}>
              {copied ? s.copied : s.copy}
            </Button>
            <Button onClick={download}>
              {s.download}
            </Button>
            {chunks.length > 0 && (
              <>
                <Button onClick={() => downloadSubtitles("srt")}>
                  {s.downloadSrt}
                </Button>
                <Button onClick={() => downloadSubtitles("vtt")}>
                  {s.downloadVtt}
                </Button>
              </>
            )}
          </div>
        </div>
      )}
      <ModelEnvironment locale={locale} />
    </div>
  );
}
