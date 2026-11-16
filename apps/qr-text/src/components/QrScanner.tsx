import { useEffect, useRef, useState } from "react";
import { BrowserQRCodeReader } from "@zxing/browser";
import type { Locale } from "@yunedia/i18n";

type Controls = Awaited<ReturnType<BrowserQRCodeReader["decodeFromVideoDevice"]>>;

const dict = {
  en: {
    modeCamera: "Camera",
    modeFile: "Image file",
    camera: "Camera",
    start: "Start camera",
    stop: "Stop",
    chooseImage: "Choose an image with a QR code",
    result: "Decoded result",
    copy: "Copy",
    copied: "Copied",
    openLink: "Open this link",
    linkWarning:
      "This link came from a QR code. Check the address carefully before opening it — this page never opens links automatically.",
    starting: "Starting camera…",
    scanning: "Point the camera at a QR code.",
    permissionDenied:
      "Camera permission was denied. Allow camera access in your browser settings, or use the image file mode instead.",
    noCamera: "No camera was found on this device. Use the image file mode instead.",
    cameraError: "Could not use the camera",
    noQrInImage: "No QR code could be found in that image. Try a clearer or larger image.",
    decodeError: "Could not decode that image",
    noResultYet: "No result yet.",
    inputLabel: "Input",
  },
  ja: {
    modeCamera: "カメラ",
    modeFile: "画像ファイル",
    camera: "カメラ",
    start: "カメラを開始",
    stop: "停止",
    chooseImage: "QRコードを含む画像を選択",
    result: "読み取り結果",
    copy: "コピー",
    copied: "コピーしました",
    openLink: "このリンクを開く",
    linkWarning:
      "QRコードから読み取ったリンクです。開く前にアドレスをよく確認してください。このページが自動でリンクを開くことはありません。",
    starting: "カメラを起動しています…",
    scanning: "QRコードをカメラに映してください。",
    permissionDenied:
      "カメラの許可が拒否されました。ブラウザの設定でカメラを許可するか、画像ファイルモードをご利用ください。",
    noCamera: "この端末でカメラが見つかりませんでした。画像ファイルモードをご利用ください。",
    cameraError: "カメラを利用できませんでした",
    noQrInImage: "画像からQRコードが見つかりませんでした。より鮮明な、または大きな画像でお試しください。",
    decodeError: "画像を読み取れませんでした",
    noResultYet: "まだ結果がありません。",
    inputLabel: "入力方法",
  },
  es: {
    modeCamera: "Cámara",
    modeFile: "Archivo de imagen",
    camera: "Cámara",
    start: "Iniciar cámara",
    stop: "Detener",
    chooseImage: "Elige una imagen con un código QR",
    result: "Resultado decodificado",
    copy: "Copiar",
    copied: "Copiado",
    openLink: "Abrir este enlace",
    linkWarning:
      "Este enlace procede de un código QR. Comprueba la dirección con atención antes de abrirlo: esta página nunca abre enlaces automáticamente.",
    starting: "Iniciando la cámara…",
    scanning: "Apunta la cámara a un código QR.",
    permissionDenied:
      "Se denegó el permiso de la cámara. Permite el acceso a la cámara en los ajustes de tu navegador o usa el modo de archivo de imagen.",
    noCamera: "No se encontró ninguna cámara en este dispositivo. Usa el modo de archivo de imagen.",
    cameraError: "No se pudo usar la cámara",
    noQrInImage: "No se encontró ningún código QR en esa imagen. Prueba con una imagen más nítida o más grande.",
    decodeError: "No se pudo decodificar esa imagen",
    noResultYet: "Aún no hay resultados.",
    inputLabel: "Entrada",
  },
  fr: {
    modeCamera: "Caméra",
    modeFile: "Fichier image",
    camera: "Caméra",
    start: "Démarrer la caméra",
    stop: "Arrêter",
    chooseImage: "Choisissez une image contenant un code QR",
    result: "Résultat décodé",
    copy: "Copier",
    copied: "Copié",
    openLink: "Ouvrir ce lien",
    linkWarning:
      "Ce lien provient d'un code QR. Vérifiez attentivement l'adresse avant de l'ouvrir — cette page n'ouvre jamais les liens automatiquement.",
    starting: "Démarrage de la caméra…",
    scanning: "Pointez la caméra vers un code QR.",
    permissionDenied:
      "L'autorisation d'accès à la caméra a été refusée. Autorisez l'accès à la caméra dans les paramètres de votre navigateur, ou utilisez le mode fichier image.",
    noCamera: "Aucune caméra n'a été trouvée sur cet appareil. Utilisez le mode fichier image.",
    cameraError: "Impossible d'utiliser la caméra",
    noQrInImage: "Aucun code QR n'a pu être trouvé dans cette image. Essayez une image plus nette ou plus grande.",
    decodeError: "Impossible de décoder cette image",
    noResultYet: "Aucun résultat pour le moment.",
    inputLabel: "Entrée",
  },
  de: {
    modeCamera: "Kamera",
    modeFile: "Bilddatei",
    camera: "Kamera",
    start: "Kamera starten",
    stop: "Stopp",
    chooseImage: "Wählen Sie ein Bild mit einem QR-Code",
    result: "Decodiertes Ergebnis",
    copy: "Kopieren",
    copied: "Kopiert",
    openLink: "Diesen Link öffnen",
    linkWarning:
      "Dieser Link stammt aus einem QR-Code. Prüfen Sie die Adresse sorgfältig, bevor Sie ihn öffnen — diese Seite öffnet Links niemals automatisch.",
    starting: "Kamera wird gestartet…",
    scanning: "Richten Sie die Kamera auf einen QR-Code.",
    permissionDenied:
      "Die Kamera-Berechtigung wurde verweigert. Erlauben Sie den Kamerazugriff in Ihren Browsereinstellungen oder verwenden Sie stattdessen den Bilddatei-Modus.",
    noCamera: "Auf diesem Gerät wurde keine Kamera gefunden. Verwenden Sie stattdessen den Bilddatei-Modus.",
    cameraError: "Kamera konnte nicht verwendet werden",
    noQrInImage: "In diesem Bild konnte kein QR-Code gefunden werden. Versuchen Sie es mit einem schärferen oder größeren Bild.",
    decodeError: "Dieses Bild konnte nicht decodiert werden",
    noResultYet: "Noch kein Ergebnis.",
    inputLabel: "Eingabe",
  },
  "pt-BR": {
    modeCamera: "Câmera",
    modeFile: "Arquivo de imagem",
    camera: "Câmera",
    start: "Iniciar câmera",
    stop: "Parar",
    chooseImage: "Escolha uma imagem com um código QR",
    result: "Resultado decodificado",
    copy: "Copiar",
    copied: "Copiado",
    openLink: "Abrir este link",
    linkWarning:
      "Este link veio de um código QR. Verifique o endereço com atenção antes de abri-lo — esta página nunca abre links automaticamente.",
    starting: "Iniciando a câmera…",
    scanning: "Aponte a câmera para um código QR.",
    permissionDenied:
      "A permissão da câmera foi negada. Permita o acesso à câmera nas configurações do navegador ou use o modo de arquivo de imagem.",
    noCamera: "Nenhuma câmera foi encontrada neste dispositivo. Use o modo de arquivo de imagem.",
    cameraError: "Não foi possível usar a câmera",
    noQrInImage: "Nenhum código QR foi encontrado nessa imagem. Tente uma imagem mais nítida ou maior.",
    decodeError: "Não foi possível decodificar essa imagem",
    noResultYet: "Nenhum resultado ainda.",
    inputLabel: "Entrada",
  },
  ko: {
    modeCamera: "카메라",
    modeFile: "이미지 파일",
    camera: "카메라",
    start: "카메라 시작",
    stop: "중지",
    chooseImage: "QR 코드가 있는 이미지 선택",
    result: "디코딩 결과",
    copy: "복사",
    copied: "복사됨",
    openLink: "이 링크 열기",
    linkWarning:
      "이 링크는 QR 코드에서 가져온 것입니다. 열기 전에 주소를 주의 깊게 확인하세요 — 이 페이지는 링크를 자동으로 열지 않습니다.",
    starting: "카메라를 시작하는 중…",
    scanning: "카메라를 QR 코드에 맞추세요.",
    permissionDenied:
      "카메라 권한이 거부되었습니다. 브라우저 설정에서 카메라 접근을 허용하거나 이미지 파일 모드를 사용하세요.",
    noCamera: "이 기기에서 카메라를 찾을 수 없습니다. 이미지 파일 모드를 사용하세요.",
    cameraError: "카메라를 사용할 수 없습니다",
    noQrInImage: "해당 이미지에서 QR 코드를 찾을 수 없습니다. 더 선명하거나 큰 이미지로 시도해 보세요.",
    decodeError: "해당 이미지를 디코딩할 수 없습니다",
    noResultYet: "아직 결과가 없습니다.",
    inputLabel: "입력 방법",
  },
  "zh-Hans": {
    modeCamera: "相机",
    modeFile: "图像文件",
    camera: "相机",
    start: "启动相机",
    stop: "停止",
    chooseImage: "选择包含 QR 码的图片",
    result: "解码结果",
    copy: "复制",
    copied: "已复制",
    openLink: "打开此链接",
    linkWarning:
      "此链接来自 QR 码。打开前请仔细检查地址——本页面不会自动打开链接。",
    starting: "正在启动相机…",
    scanning: "将相机对准 QR 码。",
    permissionDenied:
      "相机权限被拒绝。请在浏览器设置中允许相机访问，或改用图像文件模式。",
    noCamera: "在此设备上未找到相机。请改用图像文件模式。",
    cameraError: "无法使用相机",
    noQrInImage: "在该图片中未找到 QR 码。请尝试更清晰或更大的图片。",
    decodeError: "无法解码该图片",
    noResultYet: "暂无结果。",
    inputLabel: "输入方式",
  },
  "zh-Hant": {
    modeCamera: "相機",
    modeFile: "圖像檔案",
    camera: "相機",
    start: "啟動相機",
    stop: "停止",
    chooseImage: "選擇包含 QR 碼的圖片",
    result: "解碼結果",
    copy: "複製",
    copied: "已複製",
    openLink: "開啟此連結",
    linkWarning:
      "此連結來自 QR 碼。開啟前請仔細檢查網址——本頁面不會自動開啟連結。",
    starting: "正在啟動相機…",
    scanning: "將相機對準 QR 碼。",
    permissionDenied:
      "相機權限被拒絕。請在瀏覽器設定中允許相機存取，或改用圖像檔案模式。",
    noCamera: "在此裝置上找不到相機。請改用圖像檔案模式。",
    cameraError: "無法使用相機",
    noQrInImage: "在該圖片中找不到 QR 碼。請嘗試更清晰或更大的圖片。",
    decodeError: "無法解碼該圖片",
    noResultYet: "尚無結果。",
    inputLabel: "輸入方式",
  },
  hi: {
    modeCamera: "कैमरा",
    modeFile: "इमेज फ़ाइल",
    camera: "कैमरा",
    start: "कैमरा शुरू करें",
    stop: "रोकें",
    chooseImage: "QR कोड वाली इमेज चुनें",
    result: "डीकोड किया गया परिणाम",
    copy: "कॉपी करें",
    copied: "कॉपी हो गया",
    openLink: "यह लिंक खोलें",
    linkWarning:
      "यह लिंक QR कोड से आया है। खोलने से पहले पते को ध्यान से जांचें — यह पेज लिंक को कभी अपने आप नहीं खोलता।",
    starting: "कैमरा शुरू हो रहा है…",
    scanning: "कैमरे को QR कोड की ओर करें।",
    permissionDenied:
      "कैमरा अनुमति अस्वीकार कर दी गई। अपने ब्राउज़र सेटिंग में कैमरा एक्सेस की अनुमति दें, या इसके बजाय इमेज फ़ाइल मोड का उपयोग करें।",
    noCamera: "इस डिवाइस पर कोई कैमरा नहीं मिला। इसके बजाय इमेज फ़ाइल मोड का उपयोग करें।",
    cameraError: "कैमरा का उपयोग नहीं हो सका",
    noQrInImage: "उस इमेज में कोई QR कोड नहीं मिला। अधिक स्पष्ट या बड़ी इमेज आज़माएं।",
    decodeError: "उस इमेज को डीकोड नहीं किया जा सका",
    noResultYet: "अभी कोई परिणाम नहीं।",
    inputLabel: "इनपुट",
  },
  ar: {
    modeCamera: "الكاميرا",
    modeFile: "ملف صورة",
    camera: "الكاميرا",
    start: "تشغيل الكاميرا",
    stop: "إيقاف",
    chooseImage: "اختر صورة تحتوي على رمز QR",
    result: "النتيجة المفكوكة",
    copy: "نسخ",
    copied: "تم النسخ",
    openLink: "فتح هذا الرابط",
    linkWarning:
      "هذا الرابط مأخوذ من رمز QR. تحقق من العنوان بعناية قبل فتحه — لا تفتح هذه الصفحة الروابط تلقائيًا أبدًا.",
    starting: "جارٍ تشغيل الكاميرا…",
    scanning: "وجّه الكاميرا نحو رمز QR.",
    permissionDenied:
      "تم رفض إذن الكاميرا. اسمح بالوصول إلى الكاميرا في إعدادات المتصفح، أو استخدم وضع ملف الصورة بدلاً من ذلك.",
    noCamera: "لم يتم العثور على كاميرا على هذا الجهاز. استخدم وضع ملف الصورة بدلاً من ذلك.",
    cameraError: "تعذّر استخدام الكاميرا",
    noQrInImage: "تعذّر العثور على رمز QR في تلك الصورة. جرّب صورة أوضح أو أكبر.",
    decodeError: "تعذّر فك تشفير تلك الصورة",
    noResultYet: "لا توجد نتيجة بعد.",
    inputLabel: "الإدخال",
  },
  id: {
    modeCamera: "Kamera",
    modeFile: "File gambar",
    camera: "Kamera",
    start: "Mulai kamera",
    stop: "Hentikan",
    chooseImage: "Pilih gambar yang berisi kode QR",
    result: "Hasil dekode",
    copy: "Salin",
    copied: "Disalin",
    openLink: "Buka tautan ini",
    linkWarning:
      "Tautan ini berasal dari kode QR. Periksa alamatnya dengan cermat sebelum membukanya — halaman ini tidak pernah membuka tautan secara otomatis.",
    starting: "Memulai kamera…",
    scanning: "Arahkan kamera ke kode QR.",
    permissionDenied:
      "Izin kamera ditolak. Izinkan akses kamera di pengaturan browser Anda, atau gunakan mode file gambar sebagai gantinya.",
    noCamera: "Tidak ada kamera yang ditemukan di perangkat ini. Gunakan mode file gambar sebagai gantinya.",
    cameraError: "Tidak dapat menggunakan kamera",
    noQrInImage: "Tidak ada kode QR yang ditemukan dalam gambar tersebut. Coba gambar yang lebih jelas atau lebih besar.",
    decodeError: "Tidak dapat mendekode gambar tersebut",
    noResultYet: "Belum ada hasil.",
    inputLabel: "Masukan",
  },
} as const;

function httpUrl(text: string): string | null {
  try {
    const u = new URL(text.trim());
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
}

export default function QrScanner({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [mode, setMode] = useState<"camera" | "file">("camera");
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceId, setDeviceId] = useState("");
  const [scanning, setScanning] = useState(false);
  const [starting, setStarting] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const readerRef = useRef<BrowserQRCodeReader | null>(null);
  const controlsRef = useRef<Controls | null>(null);

  const getReader = () => {
    if (!readerRef.current) readerRef.current = new BrowserQRCodeReader();
    return readerRef.current;
  };

  const stopTracks = () => {
    const video = videoRef.current;
    const stream = video?.srcObject;
    if (stream instanceof MediaStream) {
      for (const track of stream.getTracks()) track.stop();
    }
    if (video) video.srcObject = null;
  };

  const stopScanning = () => {
    controlsRef.current?.stop();
    controlsRef.current = null;
    stopTracks();
    setScanning(false);
  };

  useEffect(() => {
    return () => {
      controlsRef.current?.stop();
      controlsRef.current = null;
      const video = videoRef.current;
      const stream = video?.srcObject;
      if (stream instanceof MediaStream) {
        for (const track of stream.getTracks()) track.stop();
      }
    };
  }, []);

  const startScanning = async (selectedId: string) => {
    setError(null);
    setStarting(true);
    try {
      const controls = await getReader().decodeFromVideoDevice(
        selectedId === "" ? undefined : selectedId,
        videoRef.current ?? undefined,
        (res) => {
          if (res) {
            const text = res.getText();
            setResult((prev) => (prev === text ? prev : text));
          }
        },
      );
      controlsRef.current = controls;
      setScanning(true);
      // Device labels only become available after permission is granted.
      try {
        const list = await BrowserQRCodeReader.listVideoInputDevices();
        setDevices(list);
        if (selectedId === "" && list.length > 0) setDeviceId(list[0]!.deviceId);
      } catch {
        // Listing is a convenience only; scanning already works.
      }
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      if (name === "NotAllowedError") setError(s.permissionDenied);
      else if (name === "NotFoundError" || name === "OverconstrainedError") setError(s.noCamera);
      else setError(`${s.cameraError}: ${err instanceof Error ? err.message : String(err)}`);
      setScanning(false);
    } finally {
      setStarting(false);
    }
  };

  const onDeviceChange = (id: string) => {
    setDeviceId(id);
    if (scanning) {
      stopScanning();
      void startScanning(id);
    }
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    const objUrl = URL.createObjectURL(file);
    try {
      const res = await getReader().decodeFromImageUrl(objUrl);
      setResult(res.getText());
    } catch {
      setError(s.noQrInImage);
    } finally {
      URL.revokeObjectURL(objUrl);
    }
  };

  const copyResult = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable; the text stays selectable in the panel.
    }
  };

  const link = result ? httpUrl(result) : null;

  return (
    <div>
      <div className="yt-row" role="tablist" aria-label={s.inputLabel}>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "camera"}
          className={mode === "camera" ? "yt-btn yt-btn-primary" : "yt-btn"}
          onClick={() => setMode("camera")}
        >
          {s.modeCamera}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "file"}
          className={mode === "file" ? "yt-btn yt-btn-primary" : "yt-btn"}
          onClick={() => {
            stopScanning();
            setMode("file");
          }}
        >
          {s.modeFile}
        </button>
      </div>

      {mode === "camera" && (
        <div className="mt-4">
          <video ref={videoRef} className="w-full max-w-md rounded bg-black" muted playsInline />
          {devices.length > 1 && (
            <div className="mt-3 max-w-md">
              <label className="yt-label" htmlFor="qr-device">{s.camera}</label>
              <select
                id="qr-device"
                className="yt-select"
                value={deviceId}
                onChange={(e) => onDeviceChange(e.target.value)}
              >
                {devices.map((d, i) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label || `${s.camera} ${i + 1}`}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="yt-row mt-3">
            {!scanning ? (
              <button type="button" className="yt-btn yt-btn-primary" disabled={starting} onClick={() => void startScanning(deviceId)}>
                {starting ? s.starting : s.start}
              </button>
            ) : (
              <button type="button" className="yt-btn yt-btn-danger" onClick={stopScanning}>
                {s.stop}
              </button>
            )}
            {scanning && <span className="yt-muted">{s.scanning}</span>}
          </div>
        </div>
      )}

      {mode === "file" && (
        <div className="mt-4">
          <label className="yt-label" htmlFor="qr-file">{s.chooseImage}</label>
          <input id="qr-file" className="yt-input" type="file" accept="image/*" onChange={(e) => void onFile(e)} />
        </div>
      )}

      {error && (
        <p className="yt-error mt-4" role="alert">
          {error}
        </p>
      )}

      <div className="mt-6">
        <span className="yt-label">{s.result}</span>
        {result !== null ? (
          <>
            <pre className="overflow-x-auto rounded border p-3 whitespace-pre-wrap break-words">{result}</pre>
            <div className="yt-row mt-3">
              <button type="button" className="yt-btn" onClick={() => void copyResult()}>
                {copied ? s.copied : s.copy}
              </button>
              {link && (
                <a className="yt-btn" href={link} target="_blank" rel="noopener noreferrer">
                  {s.openLink}
                </a>
              )}
            </div>
            {link && <p className="yt-muted mt-2">{s.linkWarning}</p>}
          </>
        ) : (
          <p className="yt-muted">{s.noResultYet}</p>
        )}
      </div>
    </div>
  );
}
