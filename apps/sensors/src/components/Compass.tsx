import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";

interface Props {
  locale: Locale;
}

const STR = {
  en: {
    start: "Start compass",
    stop: "Stop",
    waiting: "Press Start compass. On iPhone/iPad you will be asked to allow motion sensor access.",
    noSensorTitle: "No compass data received",
    noSensor:
      "No orientation events arrived from this device. Desktop computers usually have no compass sensor, so this tool needs a phone or tablet with one. If your phone has a sensor, check that motion sensor access is allowed for this site and try again.",
    denied:
      "Motion sensor access was not granted, so the compass cannot run. Allow it in the browser prompt (or site settings) and press Start again.",
    unsupported: "This browser does not provide device orientation events (DeviceOrientationEvent).",
    calibrate:
      "For better accuracy, wave the phone slowly in a figure-8 a few times to calibrate the magnetometer, and keep it away from magnets, metal and electronic devices.",
    accuracy:
      "Accuracy depends entirely on your device's magnetometer and surroundings; treat the heading as a guide, not a surveying measurement. Magnetic (not true) north is shown unless your device reports otherwise.",
    heading: "Heading",
  },
  ja: {
    start: "コンパスを開始",
    stop: "停止",
    waiting: "「コンパスを開始」を押してください。iPhone/iPad ではモーションセンサーへのアクセス許可が求められます。",
    noSensorTitle: "コンパスのデータを受信できませんでした",
    noSensor:
      "この端末から方位イベントが届きませんでした。デスクトップPCには通常コンパスセンサーがないため、このツールにはセンサーを備えたスマートフォンやタブレットが必要です。スマートフォンでセンサーがある場合は、このサイトへのモーションセンサー許可を確認して再度お試しください。",
    denied:
      "モーションセンサーへのアクセスが許可されなかったため、コンパスを実行できません。ブラウザの確認画面（またはサイト設定）で許可してから、再度「開始」を押してください。",
    unsupported: "このブラウザは端末の方位イベント（DeviceOrientationEvent）を提供していません。",
    calibrate:
      "精度を上げるには、スマートフォンを8の字を描くようにゆっくり数回振って磁力計をキャリブレーションし、磁石・金属・電子機器から離してください。",
    accuracy:
      "精度は端末の磁力計と周囲の環境に完全に依存します。方位は目安として扱い、測量レベルの測定とは考えないでください。端末が別の値を報告しない限り、表示は磁北（真北ではありません）です。",
    heading: "方位角",
  },
  es: {
    start: "Iniciar brújula",
    stop: "Detener",
    waiting: "Pulsa Iniciar brújula. En iPhone/iPad se te pedirá que permitas el acceso al sensor de movimiento.",
    noSensorTitle: "No se recibieron datos de la brújula",
    noSensor:
      "No llegaron eventos de orientación desde este dispositivo. Los ordenadores de escritorio normalmente no tienen sensor de brújula, por lo que esta herramienta necesita un teléfono o una tableta que sí lo tenga. Si tu teléfono tiene sensor, comprueba que el acceso al sensor de movimiento esté permitido para este sitio e inténtalo de nuevo.",
    denied:
      "No se concedió el acceso al sensor de movimiento, por lo que la brújula no puede funcionar. Permítelo en el aviso del navegador (o en los ajustes del sitio) y pulsa Iniciar de nuevo.",
    unsupported: "Este navegador no proporciona eventos de orientación del dispositivo (DeviceOrientationEvent).",
    calibrate:
      "Para mejorar la precisión, mueve el teléfono lentamente dibujando un 8 varias veces para calibrar el magnetometer y mantenlo alejado de imanes, metales y dispositivos electrónicos.",
    accuracy:
      "La precisión depende por completo del magnetometer de tu dispositivo y del entorno; toma la orientación como una guía, no como una medición topográfica. Se muestra el norte magnético (no el norte verdadero), salvo que tu dispositivo indique otra cosa.",
    heading: "Rumbo",
  },
  fr: {
    start: "Démarrer la boussole",
    stop: "Arrêter",
    waiting: "Appuyez sur Démarrer la boussole. Sur iPhone/iPad, vous serez invité à autoriser l'accès au capteur de mouvement.",
    noSensorTitle: "Aucune donnée de boussole reçue",
    noSensor:
      "Aucun événement d'orientation n'est arrivé depuis cet appareil. Les ordinateurs de bureau n'ont généralement pas de capteur de boussole, cet outil nécessite donc un téléphone ou une tablette qui en possède un. Si votre téléphone a un capteur, vérifiez que l'accès au capteur de mouvement est autorisé pour ce site et réessayez.",
    denied:
      "L'accès au capteur de mouvement n'a pas été accordé, la boussole ne peut donc pas fonctionner. Autorisez-le dans l'invite du navigateur (ou dans les paramètres du site) et appuyez à nouveau sur Démarrer.",
    unsupported: "Ce navigateur ne fournit pas d'événements d'orientation de l'appareil (DeviceOrientationEvent).",
    calibrate:
      "Pour une meilleure précision, agitez lentement le téléphone en dessinant un 8 à plusieurs reprises pour calibrer le magnetometer, et tenez-le éloigné des aimants, du métal et des appareils électroniques.",
    accuracy:
      "La précision dépend entièrement du magnetometer de votre appareil et de l'environnement ; considérez le cap comme un repère, pas comme une mesure d'arpentage. Le nord magnétique (et non le nord vrai) est affiché, sauf indication contraire de votre appareil.",
    heading: "Cap",
  },
  de: {
    start: "Kompass starten",
    stop: "Stopp",
    waiting: "Tippen Sie auf Kompass starten. Auf iPhone/iPad werden Sie gebeten, den Zugriff auf den Bewegungssensor zu erlauben.",
    noSensorTitle: "Keine Kompassdaten empfangen",
    noSensor:
      "Von diesem Gerät sind keine Ausrichtungsereignisse eingetroffen. Desktop-Computer haben in der Regel keinen Kompasssensor, daher benötigt dieses Tool ein Telefon oder Tablet mit einem solchen Sensor. Wenn Ihr Telefon einen Sensor hat, prüfen Sie, ob der Zugriff auf den Bewegungssensor für diese Website erlaubt ist, und versuchen Sie es erneut.",
    denied:
      "Der Zugriff auf den Bewegungssensor wurde nicht gewährt, daher kann der Kompass nicht ausgeführt werden. Erlauben Sie ihn in der Browser-Abfrage (oder in den Website-Einstellungen) und tippen Sie erneut auf Start.",
    unsupported: "Dieser Browser stellt keine Geräteausrichtungsereignisse (DeviceOrientationEvent) bereit.",
    calibrate:
      "Für bessere Genauigkeit bewegen Sie das Telefon langsam einige Male in einer Acht, um das magnetometer zu kalibrieren, und halten Sie es von Magneten, Metall und elektronischen Geräten fern.",
    accuracy:
      "Die Genauigkeit hängt vollständig vom magnetometer Ihres Geräts und der Umgebung ab; behandeln Sie die Richtung als Orientierungshilfe, nicht als Vermessungswert. Es wird der magnetische Norden (nicht der geografische Norden) angezeigt, sofern Ihr Gerät nichts anderes meldet.",
    heading: "Kurs",
  },
  "pt-BR": {
    start: "Iniciar bússola",
    stop: "Parar",
    waiting: "Toque em Iniciar bússola. No iPhone/iPad, será solicitado que você permita o acesso ao sensor de movimento.",
    noSensorTitle: "Nenhum dado da bússola recebido",
    noSensor:
      "Nenhum evento de orientação chegou deste dispositivo. Computadores desktop normalmente não têm sensor de bússola, portanto esta ferramenta precisa de um celular ou tablet que tenha um. Se o seu celular tiver um sensor, verifique se o acesso ao sensor de movimento está permitido para este site e tente novamente.",
    denied:
      "O acesso ao sensor de movimento não foi concedido, portanto a bússola não pode funcionar. Permita-o no aviso do navegador (ou nas configurações do site) e toque em Iniciar novamente.",
    unsupported: "Este navegador não fornece eventos de orientação do dispositivo (DeviceOrientationEvent).",
    calibrate:
      "Para maior precisão, mova o celular lentamente em forma de 8 algumas vezes para calibrar o magnetometer e mantenha-o longe de ímãs, metais e dispositivos eletrônicos.",
    accuracy:
      "A precisão depende totalmente do magnetometer do seu dispositivo e do ambiente; trate a direção como um guia, não como uma medição topográfica. É exibido o norte magnético (não o norte verdadeiro), a menos que seu dispositivo informe o contrário.",
    heading: "Direção",
  },
  ko: {
    start: "나침반 시작",
    stop: "중지",
    waiting: "나침반 시작을 누르세요. iPhone/iPad에서는 동작 센서 접근 허용을 요청받습니다.",
    noSensorTitle: "나침반 데이터를 받지 못했습니다",
    noSensor:
      "이 기기에서 방향 이벤트가 도착하지 않았습니다. 데스크톱 컴퓨터에는 보통 나침반 센서가 없으므로, 이 도구를 사용하려면 센서가 있는 휴대폰이나 태블릿이 필요합니다. 휴대폰에 센서가 있다면 이 사이트에 대한 동작 센서 접근이 허용되어 있는지 확인하고 다시 시도하세요.",
    denied:
      "동작 센서 접근이 허용되지 않아 나침반을 실행할 수 없습니다. 브라우저 안내(또는 사이트 설정)에서 허용한 뒤 다시 시작을 누르세요.",
    unsupported: "이 브라우저는 기기 방향 이벤트(DeviceOrientationEvent)를 제공하지 않습니다.",
    calibrate:
      "정확도를 높이려면 휴대폰을 8자 모양으로 천천히 몇 번 흔들어 magnetometer를 보정하고, 자석, 금속, 전자 기기에서 멀리 두세요.",
    accuracy:
      "정확도는 기기의 magnetometer와 주변 환경에 전적으로 좌우됩니다. 방향은 측량 측정값이 아닌 참고용으로 취급하세요. 기기가 달리 보고하지 않는 한 진북이 아닌 자북이 표시됩니다.",
    heading: "방위각",
  },
  "zh-Hans": {
    start: "启动指南针",
    stop: "停止",
    waiting: "点击“启动指南针”。在 iPhone/iPad 上，系统会要求您允许访问运动传感器。",
    noSensorTitle: "未收到指南针数据",
    noSensor:
      "未从此设备收到方向事件。台式电脑通常没有指南针传感器，因此此工具需要配备传感器的手机或平板电脑。如果您的手机有传感器，请检查是否已允许此网站访问运动传感器，然后重试。",
    denied:
      "未授予运动传感器访问权限，因此指南针无法运行。请在浏览器提示（或网站设置）中允许访问，然后再次点击启动。",
    unsupported: "此浏览器不提供设备方向事件（DeviceOrientationEvent）。",
    calibrate:
      "为了提高准确度，请将手机缓慢地以 8 字形挥动几次以校准 magnetometer，并远离磁铁、金属和电子设备。",
    accuracy:
      "准确度完全取决于您设备的 magnetometer 和周围环境；请将航向视为参考，而非测量结果。除非您的设备另有报告，否则显示的是磁北（而非真北）。",
    heading: "航向",
  },
  "zh-Hant": {
    start: "啟動指南針",
    stop: "停止",
    waiting: "點按「啟動指南針」。在 iPhone/iPad 上，系統會要求您允許存取動作感測器。",
    noSensorTitle: "未收到指南針資料",
    noSensor:
      "未從此裝置收到方向事件。桌上型電腦通常沒有指南針感測器，因此此工具需要配備感測器的手機或平板電腦。如果您的手機有感測器，請檢查是否已允許此網站存取動作感測器，然後再試一次。",
    denied:
      "未授予動作感測器存取權限，因此指南針無法執行。請在瀏覽器提示（或網站設定）中允許存取，然後再次點按啟動。",
    unsupported: "此瀏覽器不提供裝置方向事件（DeviceOrientationEvent）。",
    calibrate:
      "為了提高準確度，請將手機緩慢地以 8 字形揮動幾次以校準 magnetometer，並遠離磁鐵、金屬和電子裝置。",
    accuracy:
      "準確度完全取決於您裝置的 magnetometer 和周圍環境；請將航向視為參考，而非測量結果。除非您的裝置另有報告，否則顯示的是磁北（而非真北）。",
    heading: "航向",
  },
  hi: {
    start: "कंपास शुरू करें",
    stop: "रोकें",
    waiting: "कंपास शुरू करें दबाएँ। iPhone/iPad पर आपसे मोशन सेंसर एक्सेस की अनुमति देने के लिए कहा जाएगा।",
    noSensorTitle: "कोई कंपास डेटा प्राप्त नहीं हुआ",
    noSensor:
      "इस डिवाइस से कोई ओरिएंटेशन इवेंट नहीं आया। डेस्कटॉप कंप्यूटरों में आमतौर पर कंपास सेंसर नहीं होता, इसलिए इस टूल के लिए सेंसर वाला फ़ोन या टैबलेट चाहिए। यदि आपके फ़ोन में सेंसर है, तो जाँचें कि इस साइट के लिए मोशन सेंसर एक्सेस अनुमत है और फिर से प्रयास करें।",
    denied:
      "मोशन सेंसर एक्सेस नहीं दिया गया, इसलिए कंपास नहीं चल सकता। ब्राउज़र प्रॉम्प्ट (या साइट सेटिंग) में इसे अनुमति दें और फिर से शुरू करें दबाएँ।",
    unsupported: "यह ब्राउज़र डिवाइस ओरिएंटेशन इवेंट (DeviceOrientationEvent) प्रदान नहीं करता है।",
    calibrate:
      "बेहतर सटीकता के लिए, magnetometer को कैलिब्रेट करने के लिए फ़ोन को धीरे-धीरे 8 के आकार में कुछ बार हिलाएँ, और इसे चुंबक, धातु और इलेक्ट्रॉनिक उपकरणों से दूर रखें।",
    accuracy:
      "सटीकता पूरी तरह से आपके डिवाइस के magnetometer और आसपास के वातावरण पर निर्भर करती है; दिशा को सर्वेक्षण माप नहीं, बल्कि एक मार्गदर्शक मानें। जब तक आपका डिवाइस अन्यथा रिपोर्ट न करे, चुंबकीय उत्तर (वास्तविक उत्तर नहीं) दिखाया जाता है।",
    heading: "दिशा",
  },
  ar: {
    start: "بدء البوصلة",
    stop: "إيقاف",
    waiting: "اضغط على بدء البوصلة. على iPhone/iPad سيُطلب منك السماح بالوصول إلى مستشعر الحركة.",
    noSensorTitle: "لم يتم استلام بيانات البوصلة",
    noSensor:
      "لم تصل أي أحداث اتجاه من هذا الجهاز. عادةً لا تحتوي أجهزة الكمبيوتر المكتبية على مستشعر بوصلة، لذا تحتاج هذه الأداة إلى هاتف أو جهاز لوحي مزود بمستشعر. إذا كان هاتفك يحتوي على مستشعر، فتحقق من السماح بالوصول إلى مستشعر الحركة لهذا الموقع وحاول مرة أخرى.",
    denied:
      "لم يتم منح الوصول إلى مستشعر الحركة، لذا لا يمكن تشغيل البوصلة. اسمح بذلك في موجه المتصفح (أو إعدادات الموقع) واضغط على بدء مرة أخرى.",
    unsupported: "لا يوفر هذا المتصفح أحداث اتجاه الجهاز (DeviceOrientationEvent).",
    calibrate:
      "للحصول على دقة أفضل، حرّك الهاتف ببطء على شكل رقم 8 عدة مرات لمعايرة magnetometer، وأبعده عن المغناطيسات والمعادن والأجهزة الإلكترونية.",
    accuracy:
      "تعتمد الدقة بالكامل على magnetometer في جهازك والبيئة المحيطة؛ تعامل مع الاتجاه كدليل إرشادي وليس كقياس مساحي. يتم عرض الشمال المغناطيسي (وليس الشمال الحقيقي) ما لم يفد جهازك بخلاف ذلك.",
    heading: "الاتجاه",
  },
  id: {
    start: "Mulai kompas",
    stop: "Berhenti",
    waiting: "Tekan Mulai kompas. Di iPhone/iPad Anda akan diminta untuk mengizinkan akses sensor gerak.",
    noSensorTitle: "Tidak ada data kompas yang diterima",
    noSensor:
      "Tidak ada peristiwa orientasi yang tiba dari perangkat ini. Komputer desktop biasanya tidak memiliki sensor kompas, jadi alat ini memerlukan ponsel atau tablet yang memilikinya. Jika ponsel Anda memiliki sensor, periksa apakah akses sensor gerak diizinkan untuk situs ini dan coba lagi.",
    denied:
      "Akses sensor gerak tidak diberikan, sehingga kompas tidak dapat berjalan. Izinkan di prompt browser (atau pengaturan situs) dan tekan Mulai lagi.",
    unsupported: "Browser ini tidak menyediakan peristiwa orientasi perangkat (DeviceOrientationEvent).",
    calibrate:
      "Untuk akurasi yang lebih baik, gerakkan ponsel perlahan membentuk angka 8 beberapa kali untuk mengkalibrasi magnetometer, dan jauhkan dari magnet, logam, dan perangkat elektronik.",
    accuracy:
      "Akurasi sepenuhnya bergantung pada magnetometer perangkat Anda dan lingkungan sekitar; anggap arah sebagai panduan, bukan pengukuran survei. Yang ditampilkan adalah utara magnetik (bukan utara sejati), kecuali perangkat Anda melaporkan sebaliknya.",
    heading: "Arah",
  },
} as const;

const WINDS: Record<string, string[]> = {
  en: [
    "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
    "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW",
  ],
  ja: [
    "北", "北北東", "北東", "東北東", "東", "東南東", "南東", "南南東",
    "南", "南南西", "南西", "西南西", "西", "西北西", "北西", "北北西",
  ],
  es: [
    "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
    "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO",
  ],
  fr: [
    "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
    "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO",
  ],
  de: [
    "N", "NNO", "NO", "ONO", "O", "OSO", "SO", "SSO",
    "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW",
  ],
  "pt-BR": [
    "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
    "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO",
  ],
  ko: [
    "북", "북북동", "북동", "동북동", "동", "동남동", "남동", "남남동",
    "남", "남남서", "남서", "서남서", "서", "서북서", "북서", "북북서",
  ],
  "zh-Hans": [
    "北", "北北东", "东北", "东北东", "东", "东南东", "东南", "南南东",
    "南", "南南西", "西南", "西南西", "西", "西北西", "西北", "北北西",
  ],
  "zh-Hant": [
    "北", "北北東", "東北", "東北東", "東", "東南東", "東南", "南南東",
    "南", "南南西", "西南", "西南西", "西", "西北西", "西北", "北北西",
  ],
  hi: [
    "उत्तर", "उत्तर-उत्तर-पूर्व", "उत्तर-पूर्व", "पूर्व-उत्तर-पूर्व", "पूर्व", "पूर्व-दक्षिण-पूर्व", "दक्षिण-पूर्व", "दक्षिण-दक्षिण-पूर्व",
    "दक्षिण", "दक्षिण-दक्षिण-पश्चिम", "दक्षिण-पश्चिम", "पश्चिम-दक्षिण-पश्चिम", "पश्चिम", "पश्चिम-उत्तर-पश्चिम", "उत्तर-पश्चिम", "उत्तर-उत्तर-पश्चिम",
  ],
  ar: [
    "شمال", "شمال-شمال شرق", "شمال شرق", "شرق-شمال شرق", "شرق", "شرق-جنوب شرق", "جنوب شرق", "جنوب-جنوب شرق",
    "جنوب", "جنوب-جنوب غرب", "جنوب غرب", "غرب-جنوب غرب", "غرب", "غرب-شمال غرب", "شمال غرب", "شمال-شمال غرب",
  ],
  id: [
    "U", "UTL", "TL", "TTL", "T", "TTg", "Tg", "STg",
    "S", "SBD", "BD", "BBD", "B", "BBL", "BL", "UBL",
  ],
};

interface OrientationEventWithPermission {
  requestPermission?: () => Promise<"granted" | "denied">;
}

export default function Compass({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  // Capability probe: the server cannot know which APIs the browser
  // has, so probing during render makes the first client render differ
  // from the server render and hydration fails (React error #418).
  // Probe in an effect instead; null means "not probed yet" and the
  // component renders nothing until the probe lands.
  const [supported, setSupported] = useState<boolean | null>(null);
  useEffect(() => {
    setSupported("DeviceOrientationEvent" in window);
  }, []);
  const [running, setRunning] = useState(false);
  const [heading, setHeading] = useState<number | null>(null);
  const [noSensor, setNoSensor] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const gotEventRef = useRef(false);
  const timeoutRef = useRef<number | null>(null);

  const handlerRef = useRef<(e: DeviceOrientationEvent) => void>(() => undefined);
  handlerRef.current = (e: DeviceOrientationEvent) => {
    const withHeading = e as DeviceOrientationEvent & { webkitCompassHeading?: number };
    let value: number | null = null;
    if (typeof withHeading.webkitCompassHeading === "number") {
      value = withHeading.webkitCompassHeading;
    } else if (typeof e.alpha === "number") {
      value = (360 - e.alpha) % 360;
    }
    if (value !== null && Number.isFinite(value)) {
      gotEventRef.current = true;
      setHeading(((value % 360) + 360) % 360);
      setNoSensor(false);
    }
  };

  const stop = () => {
    window.removeEventListener("deviceorientation", handlerRef.current);
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = null;
    setRunning(false);
  };

  useEffect(() => {
    return () => {
      window.removeEventListener("deviceorientation", handlerRef.current);
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const start = async () => {
    setError(null);
    setNoSensor(false);
    gotEventRef.current = false;
    const doe = window.DeviceOrientationEvent as unknown as OrientationEventWithPermission;
    if (typeof doe.requestPermission === "function") {
      try {
        const result = await doe.requestPermission();
        if (result !== "granted") {
          setError(s.denied);
          return;
        }
      } catch {
        setError(s.denied);
        return;
      }
    }
    window.addEventListener("deviceorientation", handlerRef.current);
    setRunning(true);
    timeoutRef.current = window.setTimeout(() => {
      if (!gotEventRef.current) setNoSensor(true);
    }, 2000);
  };

  if (supported === null) return null;
  if (!supported) {
    return (
      <div className="yt-tool-panel">
        <p className="yt-error" role="alert">{s.unsupported}</p>
      </div>
    );
  }

  const winds = WINDS[locale] ?? WINDS.en;
  const wind = heading !== null ? winds[Math.round(heading / 22.5) % 16] : null;

  return (
    <div className="yt-tool-panel">
      <div style={{ display: "flex", gap: "24px", flexWrap: "wrap", alignItems: "center" }}>
        <svg
          width="220"
          height="220"
          viewBox="0 0 220 220"
          role="img"
          aria-label={heading !== null ? `${s.heading}: ${Math.round(heading)}° ${wind ?? ""}` : s.heading}
          style={{ flexShrink: 0 }}
        >
          <g transform={`rotate(${heading !== null ? -heading : 0} 110 110)`} style={{ transition: "transform 120ms linear" }}>
            <circle cx="110" cy="110" r="104" fill="none" stroke="var(--yt-border)" strokeWidth="2" />
            {Array.from({ length: 72 }, (_, i) => {
              const major = i % 18 === 0;
              const mid = i % 6 === 0;
              const len = major ? 16 : mid ? 11 : 6;
              const a = (i * 5 * Math.PI) / 180;
              const x1 = 110 + Math.sin(a) * 104;
              const y1 = 110 - Math.cos(a) * 104;
              const x2 = 110 + Math.sin(a) * (104 - len);
              const y2 = 110 - Math.cos(a) * (104 - len);
              return (
                <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--yt-border)" strokeWidth={major ? 2.5 : 1.2} />
              );
            })}
            <text x="110" y="34" textAnchor="middle" fontSize="20" fontWeight="700" fill="#dc2626">N</text>
            <text x="110" y="196" textAnchor="middle" fontSize="16" fill="currentColor">S</text>
            <text x="188" y="116" textAnchor="middle" fontSize="16" fill="currentColor">E</text>
            <text x="32" y="116" textAnchor="middle" fontSize="16" fill="currentColor">W</text>
            <polygon points="110,28 103,110 117,110" fill="#dc2626" />
            <polygon points="110,192 103,110 117,110" fill="#6b7280" />
          </g>
          <circle cx="110" cy="110" r="5" fill="var(--yt-border)" />
        </svg>
        <div aria-live="polite">
          <div className="yt-big-display" style={{ fontVariantNumeric: "tabular-nums" }}>
            {heading !== null ? `${Math.round(heading)}°` : "---°"}
          </div>
          <div style={{ fontSize: "1.3rem" }}>{wind ?? "—"}</div>
          <div className="yt-muted">{s.heading}</div>
        </div>
      </div>
      <div className="yt-row" style={{ marginTop: "14px" }}>
        {running ? (
          <button type="button" className="yt-btn yt-btn-danger" onClick={stop}>{s.stop}</button>
        ) : (
          <button type="button" className="yt-btn yt-btn-primary" onClick={() => void start()}>{s.start}</button>
        )}
        {!running && <span className="yt-muted">{s.waiting}</span>}
      </div>
      {error && (
        <p className="yt-error" role="alert" style={{ marginTop: "10px" }}>{error}</p>
      )}
      {noSensor && (
        <div className="yt-card" style={{ marginTop: "12px" }}>
          <strong>{s.noSensorTitle}</strong>
          <p style={{ margin: "6px 0 0" }}>{s.noSensor}</p>
        </div>
      )}
      <p className="yt-muted" style={{ marginTop: "14px" }}>{s.calibrate}</p>
      <p className="yt-muted">{s.accuracy}</p>
    </div>
  );
}
