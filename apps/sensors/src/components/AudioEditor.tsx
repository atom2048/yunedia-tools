import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { getAllRecordings, type RecordingRecord } from "../lib/idb";
import { downloadBlob } from "../lib/download";
import {
  applyFades,
  applyGain,
  clampSampleRange,
  detectSilentRanges,
  edgeSilence,
  findPeak,
  gainToReachPeak,
  joinChannels,
  peakToDb,
  pixelToSeconds,
  secondsToPixel,
  sliceChannels,
  waveformPeaks,
  type FadeCurve,
  type SilenceRange,
} from "../lib/audio-dsp";
import { encodeWavPcm16 } from "../lib/wav";
import { useUnsavedGuard } from "../lib/unsaved-guard";

interface Props {
  locale: Locale;
}

interface DocState {
  channels: Float32Array[];
  sampleRate: number;
  name: string;
}

const STR = {
  en: {
    loadLabel: "Open audio files",
    loadHint:
      "Choose one file to edit it, or several files to join them end to end. Opening files replaces the audio shown here; your original files and recordings are never modified.",
    fromRecordings: "From your recordings",
    recordingsHint:
      "Recordings saved by the Audio Recorder on this device can be opened here directly — no download or re-upload needed.",
    recordingsEmpty: "No recordings saved on this device yet.",
    recordingsError: "Saved recordings could not be loaded from this device's storage.",
    open: "Open",
    duration: "Duration",
    sampleRate: "Sample rate",
    channelsLabel: "Channels",
    peakLabel: "Peak",
    play: "Play",
    playSelection: "Play selection",
    stop: "Stop",
    selectionLabel: "Selection",
    noSelection: "Drag on the waveform to select a range.",
    clearSelection: "Clear selection",
    trimToSelection: "Trim to selection",
    fadeInLabel: "Fade in (seconds)",
    fadeOutLabel: "Fade out (seconds)",
    curveLabel: "Fade curve",
    curveLinear: "Linear",
    curveExponential: "Exponential",
    applyFades: "Apply fades",
    normalizeTitle: "Peak normalization",
    normalizeNote:
      "Peak normalization scales the whole file so its loudest sample reaches the target peak. It does not change the balance within the file, and it is not loudness (LUFS) normalization.",
    targetPeakLabel: "Target peak (dBFS)",
    applyNormalize: "Apply peak normalization",
    silenceTitle: "Silence detection",
    thresholdLabel: "Threshold (dBFS)",
    minSilenceLabel: "Minimum silence (seconds)",
    detectSilence: "Detect silence",
    silenceNone: "No silent ranges matched the current settings.",
    silenceListTitle: "Silent ranges",
    trimSilence: "Trim silence at start/end",
    noEdgeSilence: "There is no silence at the very start or end to trim.",
    fullySilent: "The whole file counts as silent at this threshold, so there is nothing to trim.",
    exportLabel: "Export",
    exportWav: "Download WAV",
    exportNote:
      "Export is WAV (16-bit PCM) only. This tool includes no MP3/AAC encoder, so other formats are not offered rather than faked.",
    decodeError: "A file could not be decoded as audio. Nothing was changed.",
    note: "Everything happens on this device: files are decoded and edited in the browser and never uploaded. The edited audio is kept in memory only, so download the WAV before leaving this page.",
    secondsUnit: "s",
  },
  ja: {
    loadLabel: "音声ファイルを開く",
    loadHint:
      "1つのファイルを選ぶとそのまま編集でき、複数選ぶと末尾同士で結合します。ファイルを開くと、表示中の音声は置き換わります。元のファイルや録音が変更されることはありません。",
    fromRecordings: "保存済みの録音から開く",
    recordingsHint:
      "この端末に「録音」で保存した録音は、ダウンロードし直さなくてもここから直接開けます。",
    recordingsEmpty: "この端末に保存された録音はまだありません。",
    recordingsError: "保存済みの録音をこの端末のストレージから読み込めませんでした。",
    open: "開く",
    duration: "長さ",
    sampleRate: "サンプリングレート",
    channelsLabel: "チャンネル",
    peakLabel: "ピーク",
    play: "再生",
    playSelection: "選択範囲を再生",
    stop: "停止",
    selectionLabel: "選択範囲",
    noSelection: "波形をドラッグすると範囲を選択できます。",
    clearSelection: "選択を解除",
    trimToSelection: "選択範囲だけに切り取る",
    fadeInLabel: "フェードイン（秒）",
    fadeOutLabel: "フェードアウト（秒）",
    curveLabel: "フェードのカーブ",
    curveLinear: "直線（リニア）",
    curveExponential: "指数（エクスポネンシャル）",
    applyFades: "フェードを適用",
    normalizeTitle: "ピークノーマライズ",
    normalizeNote:
      "ピークノーマライズは、最も大きなサンプルが目標ピークに届くようにファイル全体を一律に拡大・縮小します。ファイル内のバランスは変わりません。また、ラウドネス（LUFS）ノーマライズではありません。",
    targetPeakLabel: "目標ピーク（dBFS）",
    applyNormalize: "ピークノーマライズを適用",
    silenceTitle: "無音検出",
    thresholdLabel: "しきい値（dBFS）",
    minSilenceLabel: "最小の無音の長さ（秒）",
    detectSilence: "無音を検出",
    silenceNone: "現在の設定に一致する無音区間はありませんでした。",
    silenceListTitle: "無音区間",
    trimSilence: "先頭と末尾の無音を切り取る",
    noEdgeSilence: "先頭と末尾に切り取れる無音がありません。",
    fullySilent: "このしきい値ではファイル全体が無音になるため、切り取る対象がありません。",
    exportLabel: "書き出し",
    exportWav: "WAVをダウンロード",
    exportNote:
      "書き出しは WAV（16ビット PCM）のみです。このツールには MP3/AAC エンコーダーが含まれていないため、他の形式は見せかけで用意せず、提供しません。",
    decodeError: "音声としてデコードできないファイルがありました。何も変更されていません。",
    note: "処理はすべてこの端末で行われ、ファイルがアップロードされることはありません。編集後の音声はメモリ内にのみ保持されるため、このページを離れる前に WAV をダウンロードしてください。",
    secondsUnit: "秒",
  },
  es: {
    loadLabel: "Abrir archivos de audio",
    loadHint:
      "Elige un archivo para editarlo o varios para unirlos uno tras otro. Al abrir archivos se sustituye el audio mostrado; tus archivos y grabaciones originales nunca se modifican.",
    fromRecordings: "Desde tus grabaciones",
    recordingsHint:
      "Las grabaciones guardadas por la Grabadora de audio en este dispositivo se pueden abrir aquí directamente, sin descargarlas ni volver a subirlas.",
    recordingsEmpty: "Aún no hay grabaciones guardadas en este dispositivo.",
    recordingsError: "No se pudieron cargar las grabaciones guardadas desde el almacenamiento de este dispositivo.",
    open: "Abrir",
    duration: "Duración",
    sampleRate: "Frecuencia de muestreo",
    channelsLabel: "Canales",
    peakLabel: "Pico",
    play: "Reproducir",
    playSelection: "Reproducir selección",
    stop: "Detener",
    selectionLabel: "Selección",
    noSelection: "Arrastra sobre la forma de onda para seleccionar un rango.",
    clearSelection: "Borrar selección",
    trimToSelection: "Recortar a la selección",
    fadeInLabel: "Fundido de entrada (segundos)",
    fadeOutLabel: "Fundido de salida (segundos)",
    curveLabel: "Curva de fundido",
    curveLinear: "Lineal",
    curveExponential: "Exponencial",
    applyFades: "Aplicar fundidos",
    normalizeTitle: "Normalización de pico",
    normalizeNote:
      "La normalización de pico escala todo el archivo para que la muestra más alta alcance el pico objetivo. No cambia el equilibrio interno del archivo y no es una normalización de sonoridad (LUFS).",
    targetPeakLabel: "Pico objetivo (dBFS)",
    applyNormalize: "Aplicar normalización de pico",
    silenceTitle: "Detección de silencio",
    thresholdLabel: "Umbral (dBFS)",
    minSilenceLabel: "Silencio mínimo (segundos)",
    detectSilence: "Detectar silencio",
    silenceNone: "Ningún rango silencioso coincidió con los ajustes actuales.",
    silenceListTitle: "Rangos silenciosos",
    trimSilence: "Recortar el silencio del inicio/final",
    noEdgeSilence: "No hay silencio al principio ni al final para recortar.",
    fullySilent: "Todo el archivo cuenta como silencio con este umbral, así que no hay nada que recortar.",
    exportLabel: "Exportar",
    exportWav: "Descargar WAV",
    exportNote:
      "La exportación es solo WAV (PCM de 16 bits). Esta herramienta no incluye ningún codificador MP3/AAC, por lo que no se ofrecen otros formatos en lugar de fingirlos.",
    decodeError: "Un archivo no pudo decodificarse como audio. No se cambió nada.",
    note: "Todo ocurre en este dispositivo: los archivos se decodifican y editan en el navegador y nunca se suben. El audio editado se guarda solo en memoria, así que descarga el WAV antes de salir de esta página.",
    secondsUnit: "s",
  },
  fr: {
    loadLabel: "Ouvrir des fichiers audio",
    loadHint:
      "Choisissez un fichier pour le modifier, ou plusieurs fichiers pour les joindre bout à bout. L'ouverture de fichiers remplace l'audio affiché ; vos fichiers et enregistrements d'origine ne sont jamais modifiés.",
    fromRecordings: "Depuis vos enregistrements",
    recordingsHint:
      "Les enregistrements sauvegardés par l'Enregistreur audio sur cet appareil peuvent être ouverts ici directement, sans téléchargement ni nouvel envoi.",
    recordingsEmpty: "Aucun enregistrement sauvegardé sur cet appareil pour le moment.",
    recordingsError: "Impossible de charger les enregistrements sauvegardés depuis le stockage de cet appareil.",
    open: "Ouvrir",
    duration: "Durée",
    sampleRate: "Fréquence d'échantillonnage",
    channelsLabel: "Canaux",
    peakLabel: "Crête",
    play: "Lire",
    playSelection: "Lire la sélection",
    stop: "Arrêter",
    selectionLabel: "Sélection",
    noSelection: "Faites glisser sur la forme d'onde pour sélectionner une plage.",
    clearSelection: "Effacer la sélection",
    trimToSelection: "Rogner à la sélection",
    fadeInLabel: "Fondu entrant (secondes)",
    fadeOutLabel: "Fondu sortant (secondes)",
    curveLabel: "Courbe de fondu",
    curveLinear: "Linéaire",
    curveExponential: "Exponentielle",
    applyFades: "Appliquer les fondus",
    normalizeTitle: "Normalisation de crête",
    normalizeNote:
      "La normalisation de crête met tout le fichier à l'échelle pour que l'échantillon le plus fort atteigne la crête cible. Elle ne modifie pas l'équilibre interne du fichier, et ce n'est pas une normalisation de loudness (LUFS).",
    targetPeakLabel: "Crête cible (dBFS)",
    applyNormalize: "Appliquer la normalisation de crête",
    silenceTitle: "Détection de silence",
    thresholdLabel: "Seuil (dBFS)",
    minSilenceLabel: "Silence minimal (secondes)",
    detectSilence: "Détecter le silence",
    silenceNone: "Aucune plage silencieuse ne correspond aux réglages actuels.",
    silenceListTitle: "Plages silencieuses",
    trimSilence: "Rogner le silence au début/à la fin",
    noEdgeSilence: "Il n'y a aucun silence tout au début ou à la fin à rogner.",
    fullySilent: "Tout le fichier compte comme silence à ce seuil, il n'y a donc rien à rogner.",
    exportLabel: "Exporter",
    exportWav: "Télécharger le WAV",
    exportNote:
      "L'export est uniquement en WAV (PCM 16 bits). Cet outil n'inclut aucun encodeur MP3/AAC, donc les autres formats ne sont pas proposés plutôt que simulés.",
    decodeError: "Un fichier n'a pas pu être décodé comme audio. Rien n'a été modifié.",
    note: "Tout se passe sur cet appareil : les fichiers sont décodés et modifiés dans le navigateur et ne sont jamais téléversés. L'audio modifié n'est conservé qu'en mémoire, téléchargez donc le WAV avant de quitter cette page.",
    secondsUnit: "s",
  },
  de: {
    loadLabel: "Audiodateien öffnen",
    loadHint:
      "Wähle eine Datei zum Bearbeiten oder mehrere Dateien, um sie aneinanderzufügen. Das Öffnen von Dateien ersetzt die angezeigte Audiodatei; deine Originaldateien und Aufnahmen werden nie verändert.",
    fromRecordings: "Aus deinen Aufnahmen",
    recordingsHint:
      "Aufnahmen, die der Audio-Rekorder auf diesem Gerät gespeichert hat, lassen sich hier direkt öffnen — ohne Herunterladen oder erneutes Hochladen.",
    recordingsEmpty: "Auf diesem Gerät sind noch keine Aufnahmen gespeichert.",
    recordingsError: "Die gespeicherten Aufnahmen konnten nicht aus dem Speicher dieses Geräts geladen werden.",
    open: "Öffnen",
    duration: "Dauer",
    sampleRate: "Abtastrate",
    channelsLabel: "Kanäle",
    peakLabel: "Spitze",
    play: "Abspielen",
    playSelection: "Auswahl abspielen",
    stop: "Stopp",
    selectionLabel: "Auswahl",
    noSelection: "Ziehe über die Wellenform, um einen Bereich auszuwählen.",
    clearSelection: "Auswahl aufheben",
    trimToSelection: "Auf Auswahl zuschneiden",
    fadeInLabel: "Einblenden (Sekunden)",
    fadeOutLabel: "Ausblenden (Sekunden)",
    curveLabel: "Fade-Kurve",
    curveLinear: "Linear",
    curveExponential: "Exponentiell",
    applyFades: "Fades anwenden",
    normalizeTitle: "Peak-Normalisierung",
    normalizeNote:
      "Die Peak-Normalisierung skaliert die gesamte Datei so, dass das lauteste Sample den Zielpegel erreicht. Sie ändert die Balance innerhalb der Datei nicht und ist keine Lautheits-Normalisierung (LUFS).",
    targetPeakLabel: "Zielpegel (dBFS)",
    applyNormalize: "Peak-Normalisierung anwenden",
    silenceTitle: "Stille-Erkennung",
    thresholdLabel: "Schwelle (dBFS)",
    minSilenceLabel: "Mindeststille (Sekunden)",
    detectSilence: "Stille erkennen",
    silenceNone: "Keine stillen Bereiche entsprechen den aktuellen Einstellungen.",
    silenceListTitle: "Stille Bereiche",
    trimSilence: "Stille am Anfang/Ende abschneiden",
    noEdgeSilence: "Am Anfang oder Ende gibt es keine Stille zum Abschneiden.",
    fullySilent: "Die gesamte Datei zählt bei dieser Schwelle als Stille, es gibt also nichts abzuschneiden.",
    exportLabel: "Exportieren",
    exportWav: "WAV herunterladen",
    exportNote:
      "Der Export erfolgt nur als WAV (16-Bit-PCM). Dieses Tool enthält keinen MP3/AAC-Encoder, daher werden andere Formate nicht angeboten, statt sie vorzutäuschen.",
    decodeError: "Eine Datei konnte nicht als Audio dekodiert werden. Es wurde nichts verändert.",
    note: "Alles geschieht auf diesem Gerät: Dateien werden im Browser dekodiert und bearbeitet und niemals hochgeladen. Das bearbeitete Audio liegt nur im Arbeitsspeicher — lade die WAV-Datei herunter, bevor du diese Seite verlässt.",
    secondsUnit: "s",
  },
  "pt-BR": {
    loadLabel: "Abrir arquivos de áudio",
    loadHint:
      "Escolha um arquivo para editá-lo ou vários para uni-los em sequência. Abrir arquivos substitui o áudio exibido; seus arquivos e gravações originais nunca são modificados.",
    fromRecordings: "Das suas gravações",
    recordingsHint:
      "As gravações salvas pelo Gravador de Áudio neste dispositivo podem ser abertas aqui diretamente — sem baixar nem enviar de novo.",
    recordingsEmpty: "Ainda não há gravações salvas neste dispositivo.",
    recordingsError: "Não foi possível carregar as gravações salvas do armazenamento deste dispositivo.",
    open: "Abrir",
    duration: "Duração",
    sampleRate: "Taxa de amostragem",
    channelsLabel: "Canais",
    peakLabel: "Pico",
    play: "Reproduzir",
    playSelection: "Reproduzir seleção",
    stop: "Parar",
    selectionLabel: "Seleção",
    noSelection: "Arraste sobre a forma de onda para selecionar um intervalo.",
    clearSelection: "Limpar seleção",
    trimToSelection: "Cortar para a seleção",
    fadeInLabel: "Fade in (segundos)",
    fadeOutLabel: "Fade out (segundos)",
    curveLabel: "Curva do fade",
    curveLinear: "Linear",
    curveExponential: "Exponencial",
    applyFades: "Aplicar fades",
    normalizeTitle: "Normalização de pico",
    normalizeNote:
      "A normalização de pico escala o arquivo inteiro para que a amostra mais alta atinja o pico alvo. Ela não altera o equilíbrio interno do arquivo e não é normalização de loudness (LUFS).",
    targetPeakLabel: "Pico alvo (dBFS)",
    applyNormalize: "Aplicar normalização de pico",
    silenceTitle: "Detecção de silêncio",
    thresholdLabel: "Limiar (dBFS)",
    minSilenceLabel: "Silêncio mínimo (segundos)",
    detectSilence: "Detectar silêncio",
    silenceNone: "Nenhum intervalo silencioso corresponde às configurações atuais.",
    silenceListTitle: "Intervalos silenciosos",
    trimSilence: "Cortar o silêncio do início/fim",
    noEdgeSilence: "Não há silêncio no início ou no fim para cortar.",
    fullySilent: "O arquivo inteiro conta como silêncio neste limiar, então não há nada para cortar.",
    exportLabel: "Exportar",
    exportWav: "Baixar WAV",
    exportNote:
      "A exportação é somente WAV (PCM de 16 bits). Esta ferramenta não inclui nenhum codificador MP3/AAC, portanto outros formatos não são oferecidos em vez de serem fingidos.",
    decodeError: "Um arquivo não pôde ser decodificado como áudio. Nada foi alterado.",
    note: "Tudo acontece neste dispositivo: os arquivos são decodificados e editados no navegador e nunca são enviados. O áudio editado fica apenas na memória, então baixe o WAV antes de sair desta página.",
    secondsUnit: "s",
  },
  ko: {
    loadLabel: "오디오 파일 열기",
    loadHint:
      "파일 하나를 선택하면 바로 편집할 수 있고, 여러 개를 선택하면 끝과 끝을 이어 붙입니다. 파일을 열면 표시 중인 오디오가 교체됩니다. 원본 파일과 녹음이 변경되는 일은 없습니다.",
    fromRecordings: "저장된 녹음에서 열기",
    recordingsHint:
      "이 기기에 오디오 레코더로 저장한 녹음은 다시 다운로드하지 않고 여기서 바로 열 수 있습니다.",
    recordingsEmpty: "이 기기에 저장된 녹음이 아직 없습니다.",
    recordingsError: "이 기기의 저장소에서 저장된 녹음을 불러오지 못했습니다.",
    open: "열기",
    duration: "길이",
    sampleRate: "샘플레이트",
    channelsLabel: "채널",
    peakLabel: "피크",
    play: "재생",
    playSelection: "선택 구간 재생",
    stop: "정지",
    selectionLabel: "선택 구간",
    noSelection: "파형을 드래그하면 구간을 선택할 수 있습니다.",
    clearSelection: "선택 해제",
    trimToSelection: "선택 구간만 남기기",
    fadeInLabel: "페이드 인(초)",
    fadeOutLabel: "페이드 아웃(초)",
    curveLabel: "페이드 곡선",
    curveLinear: "선형",
    curveExponential: "지수",
    applyFades: "페이드 적용",
    normalizeTitle: "피크 노멀라이제이션",
    normalizeNote:
      "피크 노멀라이제이션은 가장 큰 샘플이 목표 피크에 도달하도록 파일 전체를 균일하게 확대·축소합니다. 파일 내부의 균형은 바뀌지 않으며, 라우드니스(LUFS) 노멀라이제이션이 아닙니다.",
    targetPeakLabel: "목표 피크(dBFS)",
    applyNormalize: "피크 노멀라이제이션 적용",
    silenceTitle: "무음 감지",
    thresholdLabel: "임계값(dBFS)",
    minSilenceLabel: "최소 무음 길이(초)",
    detectSilence: "무음 감지",
    silenceNone: "현재 설정과 일치하는 무음 구간이 없습니다.",
    silenceListTitle: "무음 구간",
    trimSilence: "처음과 끝의 무음 자르기",
    noEdgeSilence: "처음이나 끝에 자를 무음이 없습니다.",
    fullySilent: "이 임계값에서는 파일 전체가 무음이 되어 자를 대상이 없습니다.",
    exportLabel: "내보내기",
    exportWav: "WAV 다운로드",
    exportNote:
      "내보내기는 WAV(16비트 PCM)만 가능합니다. 이 도구에는 MP3/AAC 인코더가 포함되어 있지 않으므로, 다른 형식은 있는 척하지 않고 제공하지 않습니다.",
    decodeError: "오디오로 디코딩할 수 없는 파일이 있었습니다. 아무것도 변경되지 않았습니다.",
    note: "모든 처리는 이 기기에서 이루어지며 파일이 업로드되지 않습니다. 편집된 오디오는 메모리에만 유지되므로, 이 페이지를 떠나기 전에 WAV를 다운로드하세요.",
    secondsUnit: "초",
  },
  "zh-Hans": {
    loadLabel: "打开音频文件",
    loadHint:
      "选择一个文件即可编辑它，选择多个文件则会将它们首尾拼接。打开文件会替换当前显示的音频；您的原始文件和录音永远不会被修改。",
    fromRecordings: "从您的录音打开",
    recordingsHint:
      "录音机保存在此设备上的录音可以直接在这里打开，无需下载或重新上传。",
    recordingsEmpty: "此设备上还没有保存的录音。",
    recordingsError: "无法从此设备的存储中加载已保存的录音。",
    open: "打开",
    duration: "时长",
    sampleRate: "采样率",
    channelsLabel: "声道",
    peakLabel: "峰值",
    play: "播放",
    playSelection: "播放所选区域",
    stop: "停止",
    selectionLabel: "所选区域",
    noSelection: "在波形上拖动即可选择一个范围。",
    clearSelection: "清除选择",
    trimToSelection: "裁剪到所选区域",
    fadeInLabel: "淡入（秒）",
    fadeOutLabel: "淡出（秒）",
    curveLabel: "淡化曲线",
    curveLinear: "线性",
    curveExponential: "指数",
    applyFades: "应用淡化",
    normalizeTitle: "峰值标准化",
    normalizeNote:
      "峰值标准化会整体缩放文件，使最响的采样达到目标峰值。它不会改变文件内部的平衡，也不是响度（LUFS）标准化。",
    targetPeakLabel: "目标峰值（dBFS）",
    applyNormalize: "应用峰值标准化",
    silenceTitle: "静音检测",
    thresholdLabel: "阈值（dBFS）",
    minSilenceLabel: "最短静音（秒）",
    detectSilence: "检测静音",
    silenceNone: "没有静音范围符合当前设置。",
    silenceListTitle: "静音范围",
    trimSilence: "裁剪开头/结尾的静音",
    noEdgeSilence: "开头或结尾没有可裁剪的静音。",
    fullySilent: "在此阈值下整个文件都被视为静音，因此没有可裁剪的内容。",
    exportLabel: "导出",
    exportWav: "下载 WAV",
    exportNote:
      "仅支持导出 WAV（16 位 PCM）。此工具不包含任何 MP3/AAC 编码器，因此不会假装提供其他格式。",
    decodeError: "有一个文件无法解码为音频。未做任何更改。",
    note: "所有处理都在此设备上完成：文件在浏览器中解码和编辑，绝不上传。编辑后的音频仅保存在内存中，因此请在离开此页面之前下载 WAV。",
    secondsUnit: "秒",
  },
  "zh-Hant": {
    loadLabel: "開啟音訊檔案",
    loadHint:
      "選擇一個檔案即可編輯它，選擇多個檔案則會將它們首尾拼接。開啟檔案會取代目前顯示的音訊；您的原始檔案和錄音永遠不會被修改。",
    fromRecordings: "從您的錄音開啟",
    recordingsHint:
      "錄音機儲存在此裝置上的錄音可以直接在這裡開啟，無需下載或重新上傳。",
    recordingsEmpty: "此裝置上還沒有儲存的錄音。",
    recordingsError: "無法從此裝置的儲存空間載入已儲存的錄音。",
    open: "開啟",
    duration: "時長",
    sampleRate: "取樣率",
    channelsLabel: "聲道",
    peakLabel: "峰值",
    play: "播放",
    playSelection: "播放所選區域",
    stop: "停止",
    selectionLabel: "所選區域",
    noSelection: "在波形上拖曳即可選擇一個範圍。",
    clearSelection: "清除選擇",
    trimToSelection: "裁剪到所選區域",
    fadeInLabel: "淡入（秒）",
    fadeOutLabel: "淡出（秒）",
    curveLabel: "淡化曲線",
    curveLinear: "線性",
    curveExponential: "指數",
    applyFades: "套用淡化",
    normalizeTitle: "峰值標準化",
    normalizeNote:
      "峰值標準化會整體縮放檔案，使最響的取樣達到目標峰值。它不會改變檔案內部的平衡，也不是響度（LUFS）標準化。",
    targetPeakLabel: "目標峰值（dBFS）",
    applyNormalize: "套用峰值標準化",
    silenceTitle: "靜音偵測",
    thresholdLabel: "閾值（dBFS）",
    minSilenceLabel: "最短靜音（秒）",
    detectSilence: "偵測靜音",
    silenceNone: "沒有靜音範圍符合目前設定。",
    silenceListTitle: "靜音範圍",
    trimSilence: "裁剪開頭/結尾的靜音",
    noEdgeSilence: "開頭或結尾沒有可裁剪的靜音。",
    fullySilent: "在此閾值下整個檔案都被視為靜音，因此沒有可裁剪的內容。",
    exportLabel: "匯出",
    exportWav: "下載 WAV",
    exportNote:
      "僅支援匯出 WAV（16 位元 PCM）。此工具不包含任何 MP3/AAC 編碼器，因此不會假裝提供其他格式。",
    decodeError: "有一個檔案無法解碼為音訊。未做任何變更。",
    note: "所有處理都在此裝置上完成：檔案在瀏覽器中解碼和編輯，絕不上傳。編輯後的音訊僅保存在記憶體中，因此請在離開此頁面之前下載 WAV。",
    secondsUnit: "秒",
  },
  hi: {
    loadLabel: "ऑडियो फ़ाइलें खोलें",
    loadHint:
      "एक फ़ाइल चुनकर उसे संपादित करें, या कई फ़ाइलें चुनकर उन्हें सिरे से सिरा जोड़ें। फ़ाइलें खोलने से यहाँ दिख रहा ऑडियो बदल जाता है; आपकी मूल फ़ाइलें और रिकॉर्डिंग कभी संशोधित नहीं होतीं।",
    fromRecordings: "आपकी रिकॉर्डिंग से",
    recordingsHint:
      "इस डिवाइस पर ऑडियो रिकॉर्डर द्वारा सहेजी गई रिकॉर्डिंग यहाँ सीधे खोली जा सकती हैं — डाउनलोड या दोबारा अपलोड करने की ज़रूरत नहीं।",
    recordingsEmpty: "इस डिवाइस पर अभी कोई रिकॉर्डिंग सहेजी नहीं गई है।",
    recordingsError: "इस डिवाइस के स्टोरेज से सहेजी गई रिकॉर्डिंग लोड नहीं हो सकीं।",
    open: "खोलें",
    duration: "अवधि",
    sampleRate: "सैंपल रेट",
    channelsLabel: "चैनल",
    peakLabel: "पीक",
    play: "चलाएँ",
    playSelection: "चयन चलाएँ",
    stop: "रोकें",
    selectionLabel: "चयन",
    noSelection: "रेंज चुनने के लिए वेवफ़ॉर्म पर ड्रैग करें।",
    clearSelection: "चयन साफ़ करें",
    trimToSelection: "चयन तक ट्रिम करें",
    fadeInLabel: "फ़ेड इन (सेकंड)",
    fadeOutLabel: "फ़ेड आउट (सेकंड)",
    curveLabel: "फ़ेड कर्व",
    curveLinear: "लीनियर",
    curveExponential: "एक्सपोनेंशियल",
    applyFades: "फ़ेड लागू करें",
    normalizeTitle: "Peak normalization",
    normalizeNote:
      "Peak normalization पूरी फ़ाइल को इस तरह स्केल करता है कि सबसे तेज़ सैंपल लक्षित पीक तक पहुँचे। यह फ़ाइल के अंदर का संतुलन नहीं बदलता, और यह लाउडनेस (LUFS) normalization नहीं है।",
    targetPeakLabel: "लक्ष्य पीक (dBFS)",
    applyNormalize: "Peak normalization लागू करें",
    silenceTitle: "मौन का पता लगाना",
    thresholdLabel: "थ्रेशोल्ड (dBFS)",
    minSilenceLabel: "न्यूनतम मौन (सेकंड)",
    detectSilence: "मौन खोजें",
    silenceNone: "मौजूदा सेटिंग से कोई मौन रेंज मेल नहीं खाती।",
    silenceListTitle: "मौन रेंज",
    trimSilence: "शुरुआत/अंत का मौन ट्रिम करें",
    noEdgeSilence: "शुरुआत या अंत में ट्रिम करने लायक मौन नहीं है।",
    fullySilent: "इस थ्रेशोल्ड पर पूरी फ़ाइल मौन मानी जाती है, इसलिए ट्रिम करने को कुछ नहीं है।",
    exportLabel: "एक्सपोर्ट",
    exportWav: "WAV डाउनलोड करें",
    exportNote:
      "एक्सपोर्ट केवल WAV (16-बिट PCM) है। इस टूल में कोई MP3/AAC एनकोडर शामिल नहीं है, इसलिए दूसरे फ़ॉर्मैट दिखावा करके पेश नहीं किए जाते।",
    decodeError: "एक फ़ाइल ऑडियो के रूप में डिकोड नहीं हो सकी। कुछ भी बदला नहीं गया।",
    note: "सब कुछ इस डिवाइस पर होता है: फ़ाइलें ब्राउज़र में डिकोड और संपादित होती हैं और कभी अपलोड नहीं होतीं। संपादित ऑडियो केवल मेमोरी में रहता है, इसलिए यह पेज छोड़ने से पहले WAV डाउनलोड करें।",
    secondsUnit: "s",
  },
  ar: {
    loadLabel: "فتح ملفات صوتية",
    loadHint:
      "اختر ملفًا واحدًا لتحريره، أو عدة ملفات لضمّها متتابعة. فتح الملفات يستبدل الصوت المعروض هنا؛ لا تُعدَّل ملفاتك وتسجيلاتك الأصلية أبدًا.",
    fromRecordings: "من تسجيلاتك",
    recordingsHint:
      "يمكن فتح التسجيلات التي حفظها مسجّل الصوت على هذا الجهاز هنا مباشرة — دون تنزيل أو إعادة رفع.",
    recordingsEmpty: "لا توجد تسجيلات محفوظة على هذا الجهاز بعد.",
    recordingsError: "تعذّر تحميل التسجيلات المحفوظة من مساحة تخزين هذا الجهاز.",
    open: "فتح",
    duration: "المدة",
    sampleRate: "معدل العيّنة",
    channelsLabel: "القنوات",
    peakLabel: "الذروة",
    play: "تشغيل",
    playSelection: "تشغيل التحديد",
    stop: "إيقاف",
    selectionLabel: "التحديد",
    noSelection: "اسحب على شكل الموجة لتحديد نطاق.",
    clearSelection: "مسح التحديد",
    trimToSelection: "القص إلى التحديد",
    fadeInLabel: "الظهور التدريجي (ثوانٍ)",
    fadeOutLabel: "الاختفاء التدريجي (ثوانٍ)",
    curveLabel: "منحنى التلاشي",
    curveLinear: "خطي",
    curveExponential: "أسي",
    applyFades: "تطبيق التلاشي",
    normalizeTitle: "تطبيع الذروة (Peak normalization)",
    normalizeNote:
      "يُقاس تطبيع الذروة الملف بأكمله بحيث تصل أعلى عيّنة إلى الذروة المستهدفة. لا يغيّر التوازن داخل الملف، وليس تطبيعًا لجهارة الصوت (LUFS).",
    targetPeakLabel: "الذروة المستهدفة (dBFS)",
    applyNormalize: "تطبيق تطبيع الذروة",
    silenceTitle: "كشف الصمت",
    thresholdLabel: "العتبة (dBFS)",
    minSilenceLabel: "الحد الأدنى للصمت (ثوانٍ)",
    detectSilence: "كشف الصمت",
    silenceNone: "لا توجد نطاقات صامتة تطابق الإعدادات الحالية.",
    silenceListTitle: "النطاقات الصامتة",
    trimSilence: "قص الصمت في البداية/النهاية",
    noEdgeSilence: "لا يوجد صمت في البداية أو النهاية لقصّه.",
    fullySilent: "يُعدّ الملف بأكمله صامتًا عند هذه العتبة، فلا يوجد ما يمكن قصّه.",
    exportLabel: "تصدير",
    exportWav: "تنزيل WAV",
    exportNote:
      "التصدير بصيغة WAV فقط (PCM بعمق 16 بت). لا تتضمن هذه الأداة أي مشفّر MP3/AAC، لذا لا تُعرض صيغ أخرى بدلًا من ادّعائها.",
    decodeError: "تعذّر فكّ ترميز أحد الملفات كصوت. لم يتغيّر شيء.",
    note: "كل شيء يحدث على هذا الجهاز: تُفكّ ترميز الملفات وتُحرَّر في المتصفح ولا تُرفع أبدًا. يبقى الصوت المحرَّر في الذاكرة فقط، لذا نزّل ملف WAV قبل مغادرة هذه الصفحة.",
    secondsUnit: "ث",
  },
  id: {
    loadLabel: "Buka file audio",
    loadHint:
      "Pilih satu file untuk mengeditnya, atau beberapa file untuk menggabungkannya ujung ke ujung. Membuka file akan menggantikan audio yang ditampilkan di sini; file dan rekaman asli Anda tidak pernah diubah.",
    fromRecordings: "Dari rekaman Anda",
    recordingsHint:
      "Rekaman yang disimpan oleh Perekam Audio di perangkat ini dapat dibuka langsung di sini — tanpa perlu mengunduh atau mengunggah ulang.",
    recordingsEmpty: "Belum ada rekaman yang disimpan di perangkat ini.",
    recordingsError: "Rekaman yang disimpan tidak dapat dimuat dari penyimpanan perangkat ini.",
    open: "Buka",
    duration: "Durasi",
    sampleRate: "Sample rate",
    channelsLabel: "Kanal",
    peakLabel: "Puncak",
    play: "Putar",
    playSelection: "Putar pilihan",
    stop: "Berhenti",
    selectionLabel: "Pilihan",
    noSelection: "Seret pada waveform untuk memilih rentang.",
    clearSelection: "Hapus pilihan",
    trimToSelection: "Pangkas ke pilihan",
    fadeInLabel: "Fade in (detik)",
    fadeOutLabel: "Fade out (detik)",
    curveLabel: "Kurva fade",
    curveLinear: "Linear",
    curveExponential: "Eksponensial",
    applyFades: "Terapkan fade",
    normalizeTitle: "Normalisasi peak",
    normalizeNote:
      "Normalisasi peak menskalakan seluruh file agar sampel terkeras mencapai peak target. Ini tidak mengubah keseimbangan di dalam file, dan bukan normalisasi loudness (LUFS).",
    targetPeakLabel: "Peak target (dBFS)",
    applyNormalize: "Terapkan normalisasi peak",
    silenceTitle: "Deteksi senyap",
    thresholdLabel: "Ambang (dBFS)",
    minSilenceLabel: "Senyap minimum (detik)",
    detectSilence: "Deteksi senyap",
    silenceNone: "Tidak ada rentang senyap yang cocok dengan pengaturan saat ini.",
    silenceListTitle: "Rentang senyap",
    trimSilence: "Pangkas senyap di awal/akhir",
    noEdgeSilence: "Tidak ada senyap di awal atau akhir untuk dipangkas.",
    fullySilent: "Seluruh file terhitung senyap pada ambang ini, jadi tidak ada yang bisa dipangkas.",
    exportLabel: "Ekspor",
    exportWav: "Unduh WAV",
    exportNote:
      "Ekspor hanya WAV (PCM 16-bit). Alat ini tidak menyertakan encoder MP3/AAC, jadi format lain tidak ditawarkan daripada dipalsukan.",
    decodeError: "Sebuah file tidak dapat didekode sebagai audio. Tidak ada yang berubah.",
    note: "Semua terjadi di perangkat ini: file didekode dan diedit di browser dan tidak pernah diunggah. Audio yang diedit hanya disimpan di memori, jadi unduh WAV sebelum meninggalkan halaman ini.",
    secondsUnit: "dtk",
  },
};

function fmtTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00.0";
  const m = Math.floor(sec / 60);
  const s = sec - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, "0")}`;
}

function fmtDb(db: number): string {
  if (!Number.isFinite(db)) return "−∞ dBFS";
  return `${db.toFixed(1)} dBFS`;
}

function parseNumber(value: string, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export default function AudioEditor({ locale }: Props) {
  const s = STR[locale];
  const [doc, setDoc] = useState<DocState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selection, setSelection] = useState<{ start: number; end: number } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [playPos, setPlayPos] = useState<number | null>(null);
  const [fadeInSec, setFadeInSec] = useState("1");
  const [fadeOutSec, setFadeOutSec] = useState("1");
  const [curve, setCurve] = useState<FadeCurve>("linear");
  const [targetDb, setTargetDb] = useState("-1");
  const [thresholdDb, setThresholdDb] = useState("-40");
  const [minSilenceSec, setMinSilenceSec] = useState("0.5");
  const [silenceRanges, setSilenceRanges] = useState<SilenceRange[] | null>(null);
  const [silenceMsg, setSilenceMsg] = useState<string | null>(null);
  const [recordings, setRecordings] = useState<RecordingRecord[] | null>(null);
  const [recordingsError, setRecordingsError] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sessionRef = useRef(0);
  const rafRef = useRef<number>(0);
  const bufferCacheRef = useRef<{ doc: DocState; buffer: AudioBuffer } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spectrumRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{ startSec: number } | null>(null);

  useUnsavedGuard(doc !== null);

  const duration = doc ? doc.channels[0]!.length / doc.sampleRate : 0;
  const peak = useMemo(() => (doc ? findPeak(doc.channels) : 0), [doc]);
  const peaks = useMemo(
    () => (doc ? waveformPeaks(doc.channels, 1200) : []),
    [doc],
  );

  // Saved recordings live in the same IndexedDB store the recorder
  // writes (same app, same origin), so they can be opened directly.
  useEffect(() => {
    let cancelled = false;
    getAllRecordings()
      .then((records) => {
        if (!cancelled) setRecordings(records);
      })
      .catch(() => {
        if (!cancelled) setRecordingsError(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      sessionRef.current += 1;
      cancelAnimationFrame(rafRef.current);
      try {
        sourceRef.current?.stop();
      } catch {
        /* already stopped */
      }
      void ctxRef.current?.close().catch(() => undefined);
    };
  }, []);

  const ensureCtx = (): AudioContext => {
    ctxRef.current ??= new AudioContext();
    return ctxRef.current;
  };

  const stopPlayback = () => {
    sessionRef.current += 1;
    cancelAnimationFrame(rafRef.current);
    try {
      sourceRef.current?.stop();
    } catch {
      /* already stopped */
    }
    sourceRef.current = null;
    analyserRef.current = null;
    setPlaying(false);
    setPlayPos(null);
    const canvas = spectrumRef.current;
    const g = canvas?.getContext("2d");
    if (canvas && g) g.clearRect(0, 0, canvas.width, canvas.height);
  };

  const buildBuffer = (target: DocState): AudioBuffer => {
    if (bufferCacheRef.current?.doc === target) return bufferCacheRef.current.buffer;
    const ctx = ensureCtx();
    const buffer = ctx.createBuffer(
      target.channels.length,
      target.channels[0]!.length,
      target.sampleRate,
    );
    target.channels.forEach((data, i) => {
      buffer.copyToChannel(new Float32Array(data), i);
    });
    bufferCacheRef.current = { doc: target, buffer };
    return buffer;
  };

  const play = (fromSec: number, toSec: number) => {
    if (!doc || toSec <= fromSec) return;
    stopPlayback();
    const ctx = ensureCtx();
    void ctx.resume();
    const source = ctx.createBufferSource();
    source.buffer = buildBuffer(doc);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    source.connect(analyser);
    analyser.connect(ctx.destination);
    const session = sessionRef.current + 1;
    sessionRef.current = session;
    sourceRef.current = source;
    analyserRef.current = analyser;
    const startedAt = ctx.currentTime;
    source.onended = () => {
      if (sessionRef.current === session) stopPlayback();
    };
    source.start(0, fromSec, toSec - fromSec);
    setPlaying(true);
    const freqData = new Uint8Array(analyser.frequencyBinCount);
    const tick = () => {
      if (sessionRef.current !== session) return;
      const pos = fromSec + (ctx.currentTime - startedAt);
      if (pos >= toSec) {
        stopPlayback();
        return;
      }
      setPlayPos(pos);
      const canvas = spectrumRef.current;
      const g = canvas?.getContext("2d");
      if (canvas && g) {
        analyser.getByteFrequencyData(freqData);
        const w = canvas.width;
        const h = canvas.height;
        g.fillStyle = "#111827";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#38bdf8";
        const bars = 48;
        const step = Math.floor(freqData.length / bars);
        for (let i = 0; i < bars; i++) {
          const v = freqData[i * step]! / 255;
          const barH = Math.max(1, v * h);
          g.fillRect((i * w) / bars + 1, h - barH, w / bars - 2, barH);
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const replaceDoc = (next: DocState | null) => {
    stopPlayback();
    bufferCacheRef.current = null;
    setDoc(next);
    setSelection(null);
    setSilenceRanges(null);
    setSilenceMsg(null);
  };

  const decodeBlob = async (blob: Blob): Promise<{ channels: Float32Array[]; sampleRate: number }> => {
    const ctx = ensureCtx();
    const buffer = await ctx.decodeAudioData(await blob.arrayBuffer());
    const channels: Float32Array[] = [];
    for (let i = 0; i < buffer.numberOfChannels; i++) {
      channels.push(new Float32Array(buffer.getChannelData(i)));
    }
    return { channels, sampleRate: buffer.sampleRate };
  };

  const loadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    // Snapshot synchronously: the change handler clears the input
    // (event.target.value = "") right after calling us, which empties
    // the live FileList — reading files[0] after an await would be
    // undefined and the load would fail with the decode error.
    const fileArray = Array.from(files);
    const firstName = fileArray[0]!.name;
    setError(null);
    try {
      const parts: Float32Array[][] = [];
      let sampleRate = 0;
      for (const file of fileArray) {
        const decoded = await decodeBlob(file);
        parts.push(decoded.channels);
        sampleRate = decoded.sampleRate;
      }
      if (parts.length === 1) {
        replaceDoc({ channels: parts[0]!, sampleRate, name: firstName });
      } else {
        const joined = joinChannels(parts);
        replaceDoc({ channels: joined.channels, sampleRate, name: firstName });
      }
    } catch {
      setError(s.decodeError);
    }
  };

  const loadRecording = async (record: RecordingRecord) => {
    setError(null);
    try {
      const decoded = await decodeBlob(record.blob);
      replaceDoc({ channels: decoded.channels, sampleRate: decoded.sampleRate, name: record.name });
    } catch {
      setError(s.decodeError);
    }
  };

  // Waveform rendering: dark canvas like the frequency analyzer,
  // sky-blue peaks, translucent selection, white playhead.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !doc) return;
    const width = canvas.clientWidth;
    if (width === 0) return;
    const dpr = window.devicePixelRatio || 1;
    const height = 140;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    const g = canvas.getContext("2d");
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = "#111827";
    g.fillRect(0, 0, width, height);
    if (selection) {
      const x1 = secondsToPixel(selection.start, width, duration);
      const x2 = secondsToPixel(selection.end, width, duration);
      g.fillStyle = "rgba(56,189,248,0.25)";
      g.fillRect(x1, 0, Math.max(1, x2 - x1), height);
    }
    g.strokeStyle = "rgba(255,255,255,0.25)";
    g.beginPath();
    g.moveTo(0, height / 2);
    g.lineTo(width, height / 2);
    g.stroke();
    g.strokeStyle = "#38bdf8";
    g.beginPath();
    peaks.forEach((p, i) => {
      const x = (i / peaks.length) * width;
      const y1 = ((1 - p.max) / 2) * height;
      const y2 = ((1 - p.min) / 2) * height;
      g.moveTo(x, y1);
      g.lineTo(x, Math.max(y1 + 1, y2));
    });
    g.stroke();
    if (playPos !== null) {
      const x = secondsToPixel(playPos, width, duration);
      g.strokeStyle = "#f8fafc";
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, height);
      g.stroke();
    }
  }, [doc, peaks, selection, playPos, duration]);

  const canvasSeconds = (event: React.PointerEvent<HTMLCanvasElement>): number => {
    const rect = event.currentTarget.getBoundingClientRect();
    return pixelToSeconds(event.clientX - rect.left, rect.width, duration);
  };

  const onPointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!doc) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const sec = canvasSeconds(event);
    dragRef.current = { startSec: sec };
    setSelection({ start: sec, end: sec });
  };

  const onPointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current) return;
    const sec = canvasSeconds(event);
    const start = dragRef.current.startSec;
    setSelection({ start: Math.min(start, sec), end: Math.max(start, sec) });
  };

  const onPointerUp = () => {
    if (dragRef.current && selection && selection.end - selection.start < 0.02) {
      setSelection(null); // a plain click clears instead of selecting ~nothing
    }
    dragRef.current = null;
  };

  const trimToSelection = () => {
    if (!doc || !selection) return;
    const { start, end } = clampSampleRange(
      selection.start,
      selection.end,
      doc.channels[0]!.length,
      doc.sampleRate,
    );
    replaceDoc({ ...doc, channels: sliceChannels(doc.channels, start, end) });
  };

  const applyFadeClick = () => {
    if (!doc) return;
    stopPlayback();
    bufferCacheRef.current = null;
    setDoc({
      ...doc,
      channels: applyFades(
        doc.channels,
        doc.sampleRate,
        Math.max(0, parseNumber(fadeInSec, 0)),
        Math.max(0, parseNumber(fadeOutSec, 0)),
        curve,
      ),
    });
  };

  const applyNormalizeClick = () => {
    if (!doc) return;
    stopPlayback();
    bufferCacheRef.current = null;
    const gain = gainToReachPeak(peak, parseNumber(targetDb, -1));
    setDoc({ ...doc, channels: applyGain(doc.channels, gain) });
  };

  const runSilenceDetection = (): SilenceRange[] => {
    if (!doc) return [];
    return detectSilentRanges(
      doc.channels,
      doc.sampleRate,
      parseNumber(thresholdDb, -40),
      Math.max(0, parseNumber(minSilenceSec, 0.5)),
    );
  };

  const detectSilenceClick = () => {
    const ranges = runSilenceDetection();
    setSilenceRanges(ranges);
    setSilenceMsg(ranges.length === 0 ? s.silenceNone : null);
  };

  const trimSilenceClick = () => {
    if (!doc) return;
    const ranges = runSilenceDetection();
    const edges = edgeSilence(ranges, duration);
    if (ranges.length === 1 && ranges[0]!.start <= 0.015 && ranges[0]!.end >= duration - 0.015) {
      setSilenceRanges(ranges);
      setSilenceMsg(s.fullySilent);
      return;
    }
    if (edges.trimStart === null && edges.trimEnd === null) {
      setSilenceRanges(ranges);
      setSilenceMsg(s.noEdgeSilence);
      return;
    }
    const { start, end } = clampSampleRange(
      edges.trimStart ?? 0,
      edges.trimEnd ?? duration,
      doc.channels[0]!.length,
      doc.sampleRate,
    );
    replaceDoc({ ...doc, channels: sliceChannels(doc.channels, start, end) });
  };

  const exportWav = () => {
    if (!doc) return;
    const base = doc.name.replace(/\.[^.]+$/, "") || "audio";
    downloadBlob(`${base}-edited.wav`, encodeWavPcm16(doc.channels, doc.sampleRate));
  };

  return (
    <div>
      <div className="yt-card" style={{ padding: "16px" }}>
        <label className="yt-label" htmlFor="yt-editor-files">{s.loadLabel}</label>
        <input
          id="yt-editor-files"
          type="file"
          accept="audio/*"
          multiple
          onChange={(event) => {
            void loadFiles(event.target.files);
            event.target.value = "";
          }}
        />
        <p style={{ marginTop: "10px" }}>{s.loadHint}</p>
        {error && (
          <p className="yt-error" role="alert" style={{ marginTop: "10px" }}>{error}</p>
        )}
      </div>

      <div className="yt-card" style={{ padding: "16px", marginTop: "16px" }}>
        <h2 style={{ marginTop: 0 }}>{s.fromRecordings}</h2>
        <p>{s.recordingsHint}</p>
        {recordingsError && (
          <p className="yt-error" role="alert">{s.recordingsError}</p>
        )}
        {recordings !== null && recordings.length === 0 && <p>{s.recordingsEmpty}</p>}
        {recordings !== null && recordings.length > 0 && (
          <ul style={{ listStyle: "none", padding: 0 }}>
            {recordings.map((record) => (
              <li
                key={record.id}
                style={{ display: "flex", gap: "10px", alignItems: "center", padding: "6px 0" }}
              >
                <span style={{ flex: 1 }}>{record.name}</span>
                <button type="button" className="yt-btn" onClick={() => void loadRecording(record)}>
                  {s.open}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {doc && (
        <>
          <div className="yt-card" style={{ padding: "16px", marginTop: "16px" }}>
            <p style={{ marginTop: 0 }}>
              <strong>{doc.name}</strong>
              {" · "}
              {s.duration}: {fmtTime(duration)}
              {" · "}
              {s.sampleRate}: {doc.sampleRate} Hz
              {" · "}
              {s.channelsLabel}: {doc.channels.length}
              {" · "}
              {s.peakLabel}: {fmtDb(peakToDb(peak))}
            </p>
            <canvas
              ref={canvasRef}
              style={{ width: "100%", height: "140px", display: "block", touchAction: "none", cursor: "crosshair" }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
            />
            <canvas
              ref={spectrumRef}
              width={480}
              height={64}
              style={{ width: "100%", height: "64px", display: "block", marginTop: "8px" }}
            />
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "12px" }}>
              {playing ? (
                <button type="button" className="yt-btn yt-btn-danger" onClick={stopPlayback}>
                  {s.stop}
                </button>
              ) : (
                <button type="button" className="yt-btn yt-btn-primary" onClick={() => play(0, duration)}>
                  {s.play}
                </button>
              )}
              <button
                type="button"
                className="yt-btn"
                disabled={!selection || playing}
                onClick={() => selection && play(selection.start, selection.end)}
              >
                {s.playSelection}
              </button>
            </div>
            <p style={{ marginTop: "12px" }}>
              {s.selectionLabel}:{" "}
              {selection
                ? `${fmtTime(selection.start)} – ${fmtTime(selection.end)} (${(selection.end - selection.start).toFixed(1)}${s.secondsUnit})`
                : s.noSelection}
            </p>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <button
                type="button"
                className="yt-btn"
                disabled={!selection}
                onClick={trimToSelection}
              >
                {s.trimToSelection}
              </button>
              <button
                type="button"
                className="yt-btn"
                disabled={!selection}
                onClick={() => setSelection(null)}
              >
                {s.clearSelection}
              </button>
            </div>
          </div>

          <div className="yt-card" style={{ padding: "16px", marginTop: "16px" }}>
            <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
              <div>
                <label className="yt-label" htmlFor="yt-editor-fadein">{s.fadeInLabel}</label>
                <input
                  id="yt-editor-fadein"
                  className="yt-input"
                  type="number"
                  min="0"
                  step="0.1"
                  value={fadeInSec}
                  onChange={(event) => setFadeInSec(event.target.value)}
                />
              </div>
              <div>
                <label className="yt-label" htmlFor="yt-editor-fadeout">{s.fadeOutLabel}</label>
                <input
                  id="yt-editor-fadeout"
                  className="yt-input"
                  type="number"
                  min="0"
                  step="0.1"
                  value={fadeOutSec}
                  onChange={(event) => setFadeOutSec(event.target.value)}
                />
              </div>
              <div>
                <label className="yt-label" htmlFor="yt-editor-curve">{s.curveLabel}</label>
                <select
                  id="yt-editor-curve"
                  className="yt-select"
                  value={curve}
                  onChange={(event) => setCurve(event.target.value as FadeCurve)}
                >
                  <option value="linear">{s.curveLinear}</option>
                  <option value="exponential">{s.curveExponential}</option>
                </select>
              </div>
            </div>
            <button type="button" className="yt-btn" style={{ marginTop: "12px" }} onClick={applyFadeClick}>
              {s.applyFades}
            </button>
          </div>

          <div className="yt-card" style={{ padding: "16px", marginTop: "16px" }}>
            <h2 style={{ marginTop: 0 }}>{s.normalizeTitle}</h2>
            <p>{s.normalizeNote}</p>
            <div>
              <label className="yt-label" htmlFor="yt-editor-target">{s.targetPeakLabel}</label>
              <input
                id="yt-editor-target"
                className="yt-input"
                type="number"
                max="0"
                step="0.5"
                value={targetDb}
                onChange={(event) => setTargetDb(event.target.value)}
              />
            </div>
            <button type="button" className="yt-btn" style={{ marginTop: "12px" }} onClick={applyNormalizeClick}>
              {s.applyNormalize}
            </button>
          </div>

          <div className="yt-card" style={{ padding: "16px", marginTop: "16px" }}>
            <h2 style={{ marginTop: 0 }}>{s.silenceTitle}</h2>
            <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
              <div>
                <label className="yt-label" htmlFor="yt-editor-threshold">{s.thresholdLabel}</label>
                <input
                  id="yt-editor-threshold"
                  className="yt-input"
                  type="number"
                  max="0"
                  step="1"
                  value={thresholdDb}
                  onChange={(event) => setThresholdDb(event.target.value)}
                />
              </div>
              <div>
                <label className="yt-label" htmlFor="yt-editor-minsilence">{s.minSilenceLabel}</label>
                <input
                  id="yt-editor-minsilence"
                  className="yt-input"
                  type="number"
                  min="0"
                  step="0.1"
                  value={minSilenceSec}
                  onChange={(event) => setMinSilenceSec(event.target.value)}
                />
              </div>
            </div>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "12px" }}>
              <button type="button" className="yt-btn" onClick={detectSilenceClick}>
                {s.detectSilence}
              </button>
              <button type="button" className="yt-btn" onClick={trimSilenceClick}>
                {s.trimSilence}
              </button>
            </div>
            {silenceMsg && <p style={{ marginTop: "10px" }}>{silenceMsg}</p>}
            {silenceRanges !== null && silenceRanges.length > 0 && (
              <>
                <h3>{s.silenceListTitle}</h3>
                <ul>
                  {silenceRanges.map((range, i) => (
                    <li key={i}>
                      {fmtTime(range.start)} – {fmtTime(range.end)} (
                      {(range.end - range.start).toFixed(1)}
                      {s.secondsUnit})
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <div className="yt-card" style={{ padding: "16px", marginTop: "16px" }}>
            <h2 style={{ marginTop: 0 }}>{s.exportLabel}</h2>
            <p>{s.exportNote}</p>
            <button type="button" className="yt-btn yt-btn-primary" onClick={exportWav}>
              {s.exportWav}
            </button>
          </div>
        </>
      )}

      <p className="yt-muted" style={{ marginTop: "16px" }}>{s.note}</p>
    </div>
  );
}

