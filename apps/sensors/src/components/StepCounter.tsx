import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { staleStepKeys, stepDayKey } from "../lib/step-keys";

interface Props {
  locale: Locale;
}

const STR = {
  en: {
    start: "Start counting",
    pause: "Pause",
    resume: "Resume",
    reset: "Reset session",
    steps: "Steps (this session)",
    todayTotal: "Today's total (this device)",
    stepLength: "Step length",
    distance: "Estimated distance",
    waiting:
      "Press Start counting and allow motion sensor access. Keep this page open — counting stops when the page is closed or the screen locks on many phones.",
    denied:
      "Motion sensor access was not granted, so steps cannot be counted. Allow it in the browser prompt (or site settings) and press Start again.",
    unsupported: "This browser does not provide device motion events (DeviceMotionEvent).",
    noData:
      "No motion data is arriving. This tool needs a phone or tablet with an accelerometer; desktop computers do not have one.",
    warningTitle: "This is an estimate, not a step count you can rely on",
    warning:
      "Steps are estimated from the accelerometer while this page is open, using a simple peak detector. Walking style, where the phone is carried, and the device itself all change the result — it can easily differ from a dedicated pedometer or fitness tracker by a wide margin. It is not a medical or fitness device, and counting stops when the page closes.",
    note: "Only the daily total number is stored (in this browser's localStorage). No motion data is recorded or sent anywhere.",
  },
  ja: {
    start: "カウント開始",
    pause: "一時停止",
    resume: "再開",
    reset: "セッションをリセット",
    steps: "歩数（このセッション）",
    todayTotal: "今日の合計（この端末）",
    stepLength: "歩幅",
    distance: "推定距離",
    waiting:
      "「カウント開始」を押してモーションセンサーへのアクセスを許可してください。このページを開いたままにしてください。多くのスマートフォンでは、ページを閉じたり画面がロックされたりするとカウントが止まります。",
    denied:
      "モーションセンサーへのアクセスが許可されなかったため、歩数を数えられません。ブラウザの確認画面（またはサイト設定）で許可してから、再度「開始」を押してください。",
    unsupported: "このブラウザは端末のモーションイベント（DeviceMotionEvent）を提供していません。",
    noData:
      "モーションデータが届いていません。このツールには加速度センサーを備えたスマートフォンやタブレットが必要です。デスクトップPCには搭載されていません。",
    warningTitle: "これは推定値であり、信頼できる歩数計測ではありません",
    warning:
      "歩数は、このページを開いている間の加速度センサーから単純なピーク検出で推定しています。歩き方、端末の持ち方、端末自体によって結果は大きく変わり、専用の歩数計やフィットネストラッカーとは大きく異なることがあります。医療・フィットネス機器ではなく、ページを閉じるとカウントは止まります。",
    note: "保存されるのは1日の合計歩数の数字のみです（このブラウザの localStorage）。モーションデータが記録・送信されることはありません。",
  },
  "es": {
    start: "Empezar a contar",
    pause: "Pausar",
    resume: "Continuar",
    reset: "Reiniciar sesión",
    steps: "Pasos (esta sesión)",
    todayTotal: "Total de hoy (este dispositivo)",
    stepLength: "Longitud de zancada",
    distance: "Distancia estimada",
    waiting: "Pulsa Empezar a contar y permite el acceso a los sensores de movimiento. Mantén esta página abierta: en muchos teléfonos el conteo se detiene al cerrar la página o al bloquearse la pantalla.",
    denied: "No se concedió acceso a los sensores de movimiento, por lo que no se pueden contar los pasos. Permítelo en el aviso del navegador (o en los ajustes del sitio) y pulsa Empezar de nuevo.",
    unsupported: "Este navegador no ofrece eventos de movimiento del dispositivo (DeviceMotionEvent).",
    noData: "No llegan datos de movimiento. Esta herramienta necesita un teléfono o una tableta con acelerómetro; los ordenadores de sobremesa no tienen uno.",
    warningTitle: "Esto es una estimación, no un conteo de pasos fiable",
    warning: "Los pasos se estiman a partir del acelerómetro mientras esta página está abierta, con un detector de picos sencillo. El estilo al caminar, dónde llevas el teléfono y el propio dispositivo cambian el resultado: puede diferir mucho de un podómetro dedicado o un rastreador de actividad. No es un dispositivo médico ni de fitness, y el conteo se detiene al cerrar la página.",
    note: "Solo se guarda el número total diario (en el localStorage de este navegador). No se registra ni se envía ningún dato de movimiento a ningún sitio.",
  },
  "fr": {
    start: "Commencer le comptage",
    pause: "Pause",
    resume: "Reprendre",
    reset: "Réinitialiser la session",
    steps: "Pas (cette session)",
    todayTotal: "Total du jour (cet appareil)",
    stepLength: "Longueur de foulée",
    distance: "Distance estimée",
    waiting: "Appuyez sur Commencer le comptage et autorisez l'accès aux capteurs de mouvement. Gardez cette page ouverte : sur de nombreux téléphones, le comptage s'arrête lorsque la page est fermée ou que l'écran se verrouille.",
    denied: "L'accès aux capteurs de mouvement n'a pas été accordé, les pas ne peuvent donc pas être comptés. Autorisez-le dans l'invite du navigateur (ou les paramètres du site) puis appuyez à nouveau sur Commencer.",
    unsupported: "Ce navigateur ne fournit pas d'événements de mouvement de l'appareil (DeviceMotionEvent).",
    noData: "Aucune donnée de mouvement n'arrive. Cet outil nécessite un téléphone ou une tablette doté d'un accéléromètre ; les ordinateurs de bureau n'en ont pas.",
    warningTitle: "Ceci est une estimation, pas un comptage de pas fiable",
    warning: "Les pas sont estimés à partir de l'accéléromètre tant que cette page est ouverte, à l'aide d'un simple détecteur de pics. La façon de marcher, l'endroit où le téléphone est porté et l'appareil lui-même modifient le résultat : il peut différer largement d'un podomètre dédié ou d'un tracker d'activité. Ce n'est pas un dispositif médical ou de fitness, et le comptage s'arrête à la fermeture de la page.",
    note: "Seul le nombre total quotidien est conservé (dans le localStorage de ce navigateur). Aucune donnée de mouvement n'est enregistrée ni envoyée nulle part.",
  },
  "de": {
    start: "Zählen starten",
    pause: "Pause",
    resume: "Fortsetzen",
    reset: "Sitzung zurücksetzen",
    steps: "Schritte (diese Sitzung)",
    todayTotal: "Tagesgesamt (dieses Gerät)",
    stepLength: "Schrittlänge",
    distance: "Geschätzte Strecke",
    waiting: "Tippe auf Zählen starten und erlaube den Zugriff auf die Bewegungssensoren. Lass diese Seite geöffnet – auf vielen Handys stoppt die Zählung, wenn die Seite geschlossen wird oder der Bildschirm sperrt.",
    denied: "Der Zugriff auf die Bewegungssensoren wurde nicht erlaubt, daher können keine Schritte gezählt werden. Erlaube ihn in der Browser-Abfrage (oder in den Website-Einstellungen) und tippe erneut auf Start.",
    unsupported: "Dieser Browser stellt keine Gerätebewegungsereignisse (DeviceMotionEvent) bereit.",
    noData: "Es kommen keine Bewegungsdaten an. Dieses Werkzeug benötigt ein Handy oder Tablet mit Beschleunigungssensor; Desktop-Computer haben keinen.",
    warningTitle: "Dies ist eine Schätzung, keine verlässliche Schrittzahl",
    warning: "Schritte werden aus dem Beschleunigungssensor geschätzt, solange diese Seite geöffnet ist, mit einem einfachen Spitzen-Detektor. Gangart, Trageweise des Handys und das Gerät selbst verändern das Ergebnis – es kann deutlich von einem dedizierten Schrittzähler oder Fitness-Tracker abweichen. Es ist kein Medizin- oder Fitnessgerät, und die Zählung stoppt, wenn die Seite geschlossen wird.",
    note: "Gespeichert wird nur die tägliche Gesamtzahl (im localStorage dieses Browsers). Es werden keine Bewegungsdaten aufgezeichnet oder irgendwohin gesendet.",
  },
  "pt-BR": {
    start: "Começar a contar",
    pause: "Pausar",
    resume: "Continuar",
    reset: "Redefinir sessão",
    steps: "Passos (esta sessão)",
    todayTotal: "Total de hoje (este dispositivo)",
    stepLength: "Comprimento do passo",
    distance: "Distância estimada",
    waiting: "Toque em Começar a contar e permita o acesso aos sensores de movimento. Mantenha esta página aberta — em muitos celulares a contagem para quando a página é fechada ou a tela bloqueia.",
    denied: "O acesso aos sensores de movimento não foi concedido, portanto os passos não podem ser contados. Permita no aviso do navegador (ou nas configurações do site) e toque em Começar novamente.",
    unsupported: "Este navegador não fornece eventos de movimento do dispositivo (DeviceMotionEvent).",
    noData: "Nenhum dado de movimento está chegando. Esta ferramenta precisa de um celular ou tablet com acelerômetro; computadores de mesa não têm um.",
    warningTitle: "Isto é uma estimativa, não uma contagem de passos confiável",
    warning: "Os passos são estimados a partir do acelerômetro enquanto esta página está aberta, usando um detector de picos simples. O jeito de andar, onde o celular é carregado e o próprio aparelho alteram o resultado — pode diferir bastante de um pedômetro dedicado ou rastreador fitness. Não é um dispositivo médico ou de fitness, e a contagem para quando a página fecha.",
    note: "Apenas o número total diário é armazenado (no localStorage deste navegador). Nenhum dado de movimento é registrado ou enviado para lugar algum.",
  },
  "ko": {
    start: "세기 시작",
    pause: "일시 정지",
    resume: "계속",
    reset: "세션 초기화",
    steps: "걸음 수 (이번 세션)",
    todayTotal: "오늘 총합 (이 기기)",
    stepLength: "보폭",
    distance: "추정 거리",
    waiting: "세기 시작을 누르고 모션 센서 접근을 허용하세요. 이 페이지를 열어 두세요 — 많은 휴대전화에서는 페이지를 닫거나 화면이 잠기면 세기가 중단됩니다.",
    denied: "모션 센서 접근이 허용되지 않아 걸음을 셀 수 없습니다. 브라우저 안내(또는 사이트 설정)에서 허용한 뒤 다시 시작을 누르세요.",
    unsupported: "이 브라우저는 기기 모션 이벤트(DeviceMotionEvent)를 제공하지 않습니다.",
    noData: "모션 데이터가 들어오지 않습니다. 이 도구에는 가속도 센서가 있는 휴대전화나 태블릿이 필요합니다. 데스크톱 컴퓨터에는 없습니다.",
    warningTitle: "이것은 추정치이며 신뢰할 수 있는 걸음 수가 아닙니다",
    warning: "걸음 수는 이 페이지가 열려 있는 동안 가속도 센서에서 단순한 피크 검출로 추정합니다. 걷는 방식, 휴대전화를 휴대하는 위치, 기기 자체에 따라 결과가 크게 달라지며 전용 만보계나 피트니스 트래커와 크게 다를 수 있습니다. 의료·피트니스 기기가 아니며, 페이지를 닫으면 세기가 중단됩니다.",
    note: "저장되는 것은 하루 총합 숫자뿐입니다(이 브라우저의 localStorage). 모션 데이터는 기록되거나 어디로도 전송되지 않습니다.",
  },
  "zh-Hans": {
    start: "开始计数",
    pause: "暂停",
    resume: "继续",
    reset: "重置本次会话",
    steps: "步数（本次会话）",
    todayTotal: "今日总计（此设备）",
    stepLength: "步长",
    distance: "估计距离",
    waiting: "点击开始计数并允许访问运动传感器。请保持此页面打开——在许多手机上，关闭页面或锁屏后计数就会停止。",
    denied: "未获得运动传感器访问权限，因此无法计步。请在浏览器提示（或网站设置）中允许，然后再次点击开始。",
    unsupported: "此浏览器不提供设备运动事件（DeviceMotionEvent）。",
    noData: "没有收到运动数据。此工具需要带加速度计的手机或平板电脑；台式电脑没有加速度计。",
    warningTitle: "这是估计值，不是可靠的步数",
    warning: "步数是在此页面打开期间根据加速度计用简单的峰值检测估算的。走路方式、手机携带位置以及设备本身都会改变结果——与专用计步器或健身追踪器的数值可能相差很大。它不是医疗或健身设备，关闭页面后计数即停止。",
    note: "仅存储每日总步数（在此浏览器的 localStorage 中）。不会记录或发送任何运动数据。",
  },
  "zh-Hant": {
    start: "開始計數",
    pause: "暫停",
    resume: "繼續",
    reset: "重設本次工作階段",
    steps: "步數（本次工作階段）",
    todayTotal: "今日總計（此裝置）",
    stepLength: "步長",
    distance: "估計距離",
    waiting: "點按開始計數並允許存取運動感應器。請保持此頁面開啟——在許多手機上，關閉頁面或鎖定螢幕後計數就會停止。",
    denied: "未獲得運動感應器存取權限，因此無法計步。請在瀏覽器提示（或網站設定）中允許，然後再次點按開始。",
    unsupported: "此瀏覽器不提供裝置運動事件（DeviceMotionEvent）。",
    noData: "沒有收到運動資料。此工具需要附有加速度計的手機或平板電腦；桌上型電腦沒有加速度計。",
    warningTitle: "這是估計值，不是可靠的步數",
    warning: "步數是在此頁面開啟期間根據加速度計用簡單的峰值偵測估算的。走路方式、手機攜帶位置以及裝置本身都會改變結果——與專用計步器或健身追蹤器的數值可能相差很大。它不是醫療或健身裝置，關閉頁面後計數即停止。",
    note: "僅儲存每日總步數（在此瀏覽器的 localStorage 中）。不會記錄或傳送任何運動資料。",
  },
  "hi": {
    start: "गिनना शुरू करें",
    pause: "रोकें",
    resume: "जारी रखें",
    reset: "सत्र रीसेट करें",
    steps: "कदम (इस सत्र)",
    todayTotal: "आज का कुल (इस डिवाइस)",
    stepLength: "कदम की लंबाई",
    distance: "अनुमानित दूरी",
    waiting: "गिनना शुरू करें दबाएँ और मोशन सेंसर तक पहुँच की अनुमति दें। इस पेज को खुला रखें — कई फ़ोनों पर पेज बंद होने या स्क्रीन लॉक होने पर गिनती रुक जाती है।",
    denied: "मोशन सेंसर तक पहुँच नहीं मिली, इसलिए कदम नहीं गिने जा सकते। ब्राउज़र प्रॉम्प्ट (या साइट सेटिंग) में अनुमति दें और फिर से शुरू करें दबाएँ।",
    unsupported: "यह ब्राउज़र डिवाइस मोशन इवेंट (DeviceMotionEvent) प्रदान नहीं करता।",
    noData: "कोई मोशन डेटा नहीं आ रहा। इस टूल के लिए एक्सेलेरोमीटर वाला फ़ोन या टैबलेट चाहिए; डेस्कटॉप कंप्यूटरों में यह नहीं होता।",
    warningTitle: "यह एक अनुमान है, भरोसेमंद कदम-गिनती नहीं",
    warning: "जब तक यह पेज खुला है, कदम एक्सेलेरोमीटर से एक सरल पीक डिटेक्टर द्वारा अनुमानित किए जाते हैं। चलने का तरीका, फ़ोन रखने की जगह और डिवाइस स्वयं परिणाम बदल देते हैं — यह किसी समर्पित पेडोमीटर या फ़िटनेस ट्रैकर से काफी अलग हो सकता है। यह कोई चिकित्सा या फ़िटनेस डिवाइस नहीं है, और पेज बंद होते ही गिनती रुक जाती है।",
    note: "केवल दैनिक कुल संख्या ही संग्रहीत होती है (इस ब्राउज़र के localStorage में)। कोई मोशन डेटा रिकॉर्ड या कहीं भेजा नहीं जाता।",
  },
  "ar": {
    start: "بدء العدّ",
    pause: "إيقاف مؤقت",
    resume: "استئناف",
    reset: "إعادة تعيين الجلسة",
    steps: "الخطوات (هذه الجلسة)",
    todayTotal: "مجموع اليوم (هذا الجهاز)",
    stepLength: "طول الخطوة",
    distance: "المسافة المقدّرة",
    waiting: "اضغط بدء العدّ واسمح بالوصول إلى مستشعرات الحركة. أبقِ هذه الصفحة مفتوحة — ففي كثير من الهواتف يتوقف العدّ عند إغلاق الصفحة أو قفل الشاشة.",
    denied: "لم يُمنح الوصول إلى مستشعرات الحركة، لذا لا يمكن عدّ الخطوات. اسمح بذلك في مطالبة المتصفح (أو إعدادات الموقع) واضغط بدء مرة أخرى.",
    unsupported: "لا يوفر هذا المتصفح أحداث حركة الجهاز (DeviceMotionEvent).",
    noData: "لا تصل أي بيانات حركة. تحتاج هذه الأداة إلى هاتف أو جهاز لوحي مزود بمقياس تسارع؛ أجهزة الكمبيوتر المكتبية لا تحتوي على واحد.",
    warningTitle: "هذا تقدير، وليس عدّ خطوات يمكن الاعتماد عليه",
    warning: "تُقدَّر الخطوات من مقياس التسارع أثناء فتح هذه الصفحة، باستخدام كاشف قمم بسيط. فأسلوب المشي ومكان حمل الهاتف والجهاز نفسه كلها تغيّر النتيجة — وقد تختلف كثيرًا عن عدّاد خطوات مخصص أو متعقب لياقة. ليست جهازًا طبيًا أو للياقة، ويتوقف العدّ عند إغلاق الصفحة.",
    note: "يُحفظ فقط الرقم الإجمالي اليومي (في localStorage في هذا المتصفح). لا تُسجَّل أي بيانات حركة ولا تُرسل إلى أي مكان.",
  },
  "id": {
    start: "Mulai menghitung",
    pause: "Jeda",
    resume: "Lanjutkan",
    reset: "Atur ulang sesi",
    steps: "Langkah (sesi ini)",
    todayTotal: "Total hari ini (perangkat ini)",
    stepLength: "Panjang langkah",
    distance: "Perkiraan jarak",
    waiting: "Tekan Mulai menghitung dan izinkan akses sensor gerak. Biarkan halaman ini tetap terbuka — di banyak ponsel penghitungan berhenti saat halaman ditutup atau layar terkunci.",
    denied: "Akses sensor gerak tidak diberikan, sehingga langkah tidak dapat dihitung. Izinkan di prompt browser (atau pengaturan situs) lalu tekan Mulai lagi.",
    unsupported: "Browser ini tidak menyediakan peristiwa gerak perangkat (DeviceMotionEvent).",
    noData: "Tidak ada data gerak yang masuk. Alat ini memerlukan ponsel atau tablet dengan akselerometer; komputer desktop tidak memilikinya.",
    warningTitle: "Ini perkiraan, bukan hitungan langkah yang bisa diandalkan",
    warning: "Langkah diperkirakan dari akselerometer selama halaman ini terbuka, menggunakan detektor puncak sederhana. Gaya berjalan, posisi membawa ponsel, dan perangkat itu sendiri semuanya mengubah hasil — bisa sangat berbeda dari pedometer khusus atau pelacak kebugaran. Ini bukan perangkat medis atau kebugaran, dan penghitungan berhenti saat halaman ditutup.",
    note: "Hanya angka total harian yang disimpan (di localStorage browser ini). Tidak ada data gerak yang direkam atau dikirim ke mana pun.",
  },
} as const;

interface MotionEventWithPermission {
  requestPermission?: () => Promise<"granted" | "denied">;
}

function todayKey(): string {
  return stepDayKey(new Date());
}

/**
 * Delete dated step keys older than the retention window
 * (lib/step-keys.ts). Runs once on mount; best-effort — a storage
 * failure must never break the counter.
 */
function pruneOldStepKeys(): void {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key !== null) keys.push(key);
    }
    for (const key of staleStepKeys(keys, new Date())) {
      localStorage.removeItem(key);
    }
  } catch {
    // Storage unavailable: nothing to prune.
  }
}

function loadToday(): number {
  try {
    const v = Number(localStorage.getItem(todayKey()));
    return Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
  } catch {
    return 0;
  }
}

export default function StepCounter({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  // Capability probe: the server cannot know which APIs the browser
  // has, so probing during render makes the first client render differ
  // from the server render and hydration fails (React error #418).
  // Probe in an effect instead; null means "not probed yet" and the
  // component renders nothing until the probe lands.
  const [supported, setSupported] = useState<boolean | null>(null);
  useEffect(() => {
    setSupported("DeviceMotionEvent" in window);
  }, []);
  const [running, setRunning] = useState(false);
  const [sessionSteps, setSessionSteps] = useState(0);
  const [todaySteps, setTodaySteps] = useState<number>(() =>
    typeof window === "undefined" ? 0 : loadToday(),
  );
  const [stepLengthCm, setStepLengthCm] = useState(70);
  const [error, setError] = useState<string | null>(null);
  const [noData, setNoData] = useState(false);

  const detectorRef = useRef({
    ema: 0,
    initialized: false,
    above: false,
    lastStepAt: 0,
    gotData: false,
  });
  const timeoutRef = useRef<number | null>(null);

  const handlerRef = useRef<(e: DeviceMotionEvent) => void>(() => undefined);
  handlerRef.current = (e: DeviceMotionEvent) => {
    const acc = e.accelerationIncludingGravity;
    if (!acc || acc.x === null || acc.y === null || acc.z === null) return;
    const magnitude = Math.sqrt(acc.x * acc.x + acc.y * acc.y + acc.z * acc.z);
    const d = detectorRef.current;
    d.gotData = true;
    if (!d.initialized) {
      d.ema = magnitude;
      d.initialized = true;
      return;
    }
    // Dynamic threshold: slow-moving average of the magnitude plus an offset.
    // A step is a rising crossing of that threshold, at most one per 300 ms.
    d.ema = d.ema * 0.95 + magnitude * 0.05;
    const threshold = d.ema + 1.6;
    const now = performance.now();
    if (magnitude > threshold) {
      if (!d.above && now - d.lastStepAt >= 300) {
        d.lastStepAt = now;
        setSessionSteps((prev) => prev + 1);
        setTodaySteps((prev) => {
          const next = prev + 1;
          try {
            localStorage.setItem(todayKey(), String(next));
          } catch {
            // ignore
          }
          return next;
        });
      }
      d.above = true;
    } else if (magnitude < d.ema + 0.4) {
      d.above = false;
    }
  };

  const stop = () => {
    window.removeEventListener("devicemotion", handlerRef.current);
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = null;
    setRunning(false);
  };

  useEffect(() => {
    pruneOldStepKeys();
    return () => {
      window.removeEventListener("devicemotion", handlerRef.current);
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const start = async () => {
    setError(null);
    setNoData(false);
    detectorRef.current = {
      ema: 0,
      initialized: false,
      above: false,
      lastStepAt: 0,
      gotData: false,
    };
    const dme = window.DeviceMotionEvent as unknown as MotionEventWithPermission;
    if (typeof dme.requestPermission === "function") {
      try {
        const result = await dme.requestPermission();
        if (result !== "granted") {
          setError(s.denied);
          return;
        }
      } catch {
        setError(s.denied);
        return;
      }
    }
    window.addEventListener("devicemotion", handlerRef.current);
    setRunning(true);
    timeoutRef.current = window.setTimeout(() => {
      if (!detectorRef.current.gotData) setNoData(true);
    }, 2500);
  };

  const reset = () => {
    setTodaySteps((prev) => {
      const next = Math.max(0, prev - sessionSteps);
      try {
        localStorage.setItem(todayKey(), String(next));
      } catch {
        // ignore
      }
      return next;
    });
    setSessionSteps(0);
  };

  if (supported === null) return null;
  if (!supported) {
    return (
      <div className="yt-tool-panel">
        <p className="yt-error" role="alert">{s.unsupported}</p>
        <p className="yt-muted">{s.warning}</p>
      </div>
    );
  }

  const distanceKm = (sessionSteps * stepLengthCm) / 100000;

  return (
    <div className="yt-tool-panel">
      <div className="yt-card" style={{ padding: "12px 14px", borderLeft: "4px solid #d97706" }}>
        <strong>{s.warningTitle}</strong>
        <p style={{ margin: "6px 0 0" }}>{s.warning}</p>
      </div>
      <div style={{ display: "flex", gap: "28px", flexWrap: "wrap", marginTop: "16px" }} aria-live="polite">
        <div>
          <div className="yt-big-display" style={{ fontVariantNumeric: "tabular-nums" }}>
            {sessionSteps.toLocaleString()}
          </div>
          <div className="yt-muted">{s.steps}</div>
        </div>
        <div>
          <div className="yt-big-display" style={{ fontVariantNumeric: "tabular-nums" }}>
            {todaySteps.toLocaleString()}
          </div>
          <div className="yt-muted">{s.todayTotal}</div>
        </div>
        <div>
          <div className="yt-big-display" style={{ fontVariantNumeric: "tabular-nums" }}>
            {distanceKm.toFixed(2)}
          </div>
          <div className="yt-muted">{s.distance} (km)</div>
        </div>
      </div>
      <div style={{ maxWidth: "260px", marginTop: "10px" }}>
        <label className="yt-label" htmlFor="yt-steps-length">
          {s.stepLength}: {stepLengthCm} cm
        </label>
        <input
          id="yt-steps-length"
          type="range"
          min={40}
          max={110}
          step={1}
          value={stepLengthCm}
          onChange={(e) => setStepLengthCm(Number(e.target.value))}
          style={{ width: "100%" }}
        />
      </div>
      <div className="yt-row" style={{ marginTop: "10px" }}>
        {running ? (
          <button type="button" className="yt-btn yt-btn-danger" onClick={stop}>{s.pause}</button>
        ) : (
          <button type="button" className="yt-btn yt-btn-primary" onClick={() => void start()}>
            {sessionSteps > 0 ? s.resume : s.start}
          </button>
        )}
        <button type="button" className="yt-btn" onClick={reset} disabled={sessionSteps === 0}>
          {s.reset}
        </button>
        {!running && <span className="yt-muted">{s.waiting}</span>}
      </div>
      {error && (
        <p className="yt-error" role="alert" style={{ marginTop: "10px" }}>{error}</p>
      )}
      {noData && running && (
        <p className="yt-error" role="alert" style={{ marginTop: "10px" }}>{s.noData}</p>
      )}
      <p className="yt-muted" style={{ marginTop: "14px" }}>{s.note}</p>
    </div>
  );
}
