import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import type { Locale } from "@yunedia/i18n";
import { Button } from "@yunedia/ui/react";

interface Props {
  locale: Locale;
}

const STR = {
  en: {
    calibrateTitle: "1. Calibrate with a real card",
    calibrateText:
      "Place a standard card (bank card, ID card: 85.60 × 53.98 mm) against the outline below and move the slider until the outline matches the card exactly. The calibration is saved in this browser and is also used by the Vision Check tool.",
    cardWidth: "Outline width",
    calibrated: "Calibrated",
    approximate: "Not calibrated — assuming 96 DPI, which is approximate and can be off by 20% or more.",
    rulerTitle: "2. Screen ruler",
    measureTitle: "3. Drag to measure",
    measureText:
      "Press and drag inside the strip below to measure a distance on the screen. Distances are exact in pixels; millimetres depend on the calibration above.",
    clear: "Clear measurement",
    distance: "Distance",
    note: "A screen ruler can only be as accurate as its calibration. Different monitors, browser zoom and display scaling all change the physical size — recalibrate after changing any of them, and do not use this for machining or construction tolerances.",
  },
  ja: {
    calibrateTitle: "1. 実物のカードで校正",
    calibrateText:
      "標準サイズのカード（クレジットカードやマイナンバーカード等：85.60 × 53.98 mm）を下の枠線に合わせ、枠線がカードとぴったり重なるまでスライダーを動かしてください。校正値はこのブラウザに保存され、視覚チェックツールでも使われます。",
    cardWidth: "枠線の幅",
    calibrated: "校正済み",
    approximate: "未校正のため 96 DPI と仮定しています。これは近似値で、20%以上ずれることがあります。",
    rulerTitle: "2. 画面上の定規",
    measureTitle: "3. ドラッグで計測",
    measureText:
      "下のエリア内を押してドラッグすると、画面上の距離を測れます。ピクセルは正確ですが、ミリメートルは上の校正に依存します。",
    clear: "計測をクリア",
    distance: "距離",
    note: "画面上の定規の精度は校正次第です。モニター、ブラウザのズーム、ディスプレイの拡大率が変わると物理サイズも変わります。変更したら再校正し、工作や建築の公差用途には使わないでください。",
  },
  "es": {
    calibrateTitle: "1. Calibrar con una tarjeta real",
    calibrateText: "Coloca una tarjeta estándar (tarjeta bancaria, documento de identidad: 85,60 × 53,98 mm) sobre el contorno de abajo y mueve el control deslizante hasta que el contorno coincida exactamente con la tarjeta. La calibración se guarda en este navegador y también la usa la herramienta de revisión visual.",
    cardWidth: "Ancho del contorno",
    calibrated: "Calibrado",
    approximate: "Sin calibrar: se asumen 96 DPI, un valor aproximado que puede desviarse un 20 % o más.",
    rulerTitle: "2. Regla en pantalla",
    measureTitle: "3. Arrastra para medir",
    measureText: "Mantén pulsado y arrastra dentro de la franja de abajo para medir una distancia en la pantalla. Las distancias en píxeles son exactas; los milímetros dependen de la calibración anterior.",
    clear: "Borrar medición",
    distance: "Distancia",
    note: "Una regla en pantalla solo es tan precisa como su calibración. Cada monitor, el zoom del navegador y la escala de pantalla cambian el tamaño físico: vuelve a calibrar tras cambiar cualquiera de ellos y no la uses para tolerancias de mecanizado o construcción.",
  },
  "fr": {
    calibrateTitle: "1. Étalonner avec une vraie carte",
    calibrateText: "Placez une carte standard (carte bancaire, pièce d'identité : 85,60 × 53,98 mm) contre le contour ci-dessous et déplacez le curseur jusqu'à ce que le contour corresponde exactement à la carte. L'étalonnage est enregistré dans ce navigateur et est aussi utilisé par l'outil de test visuel.",
    cardWidth: "Largeur du contour",
    calibrated: "Étalonné",
    approximate: "Non étalonné : 96 DPI supposés, une valeur approximative qui peut être fausse de 20 % ou plus.",
    rulerTitle: "2. Règle à l'écran",
    measureTitle: "3. Glisser pour mesurer",
    measureText: "Appuyez et faites glisser dans la bande ci-dessous pour mesurer une distance à l'écran. Les distances en pixels sont exactes ; les millimètres dépendent de l'étalonnage ci-dessus.",
    clear: "Effacer la mesure",
    distance: "Distance",
    note: "Une règle à l'écran n'est précise qu'à hauteur de son étalonnage. Chaque écran, le zoom du navigateur et la mise à l'échelle de l'affichage modifient la taille physique : réétalonnez après tout changement et ne l'utilisez pas pour des tolérances d'usinage ou de construction.",
  },
  "de": {
    calibrateTitle: "1. Mit einer echten Karte kalibrieren",
    calibrateText: "Lege eine Standardkarte (Bankkarte, Ausweis: 85,60 × 53,98 mm) an die Umrisslinie unten und verschiebe den Regler, bis die Umrisslinie genau mit der Karte übereinstimmt. Die Kalibrierung wird in diesem Browser gespeichert und auch vom Sehtest-Werkzeug verwendet.",
    cardWidth: "Breite der Umrisslinie",
    calibrated: "Kalibriert",
    approximate: "Nicht kalibriert – es werden 96 DPI angenommen, ein Näherungswert, der um 20 % oder mehr danebenliegen kann.",
    rulerTitle: "2. Bildschirmlineal",
    measureTitle: "3. Zum Messen ziehen",
    measureText: "Drücke und ziehe innerhalb des Streifens unten, um eine Strecke auf dem Bildschirm zu messen. Strecken in Pixeln sind exakt; Millimeter hängen von der Kalibrierung oben ab.",
    clear: "Messung löschen",
    distance: "Strecke",
    note: "Ein Bildschirmlineal ist nur so genau wie seine Kalibrierung. Jeder Monitor, Browserzoom und jede Anzeigeskalierung verändert die physische Größe – kalibriere nach jeder Änderung neu und verwende es nicht für Bearbeitungs- oder Bautoleranzen.",
  },
  "pt-BR": {
    calibrateTitle: "1. Calibrar com um cartão real",
    calibrateText: "Encoste um cartão padrão (cartão bancário, documento de identidade: 85,60 × 53,98 mm) no contorno abaixo e mova o controle deslizante até o contorno coincidir exatamente com o cartão. A calibração é salva neste navegador e também é usada pela ferramenta de teste de visão.",
    cardWidth: "Largura do contorno",
    calibrated: "Calibrado",
    approximate: "Sem calibração — presumindo 96 DPI, um valor aproximado que pode errar em 20% ou mais.",
    rulerTitle: "2. Régua na tela",
    measureTitle: "3. Arraste para medir",
    measureText: "Pressione e arraste dentro da faixa abaixo para medir uma distância na tela. As distâncias em pixels são exatas; os milímetros dependem da calibração acima.",
    clear: "Limpar medição",
    distance: "Distância",
    note: "Uma régua na tela só é tão precisa quanto sua calibração. Cada monitor, o zoom do navegador e a escala de exibição alteram o tamanho físico — recalibre após alterar qualquer um deles e não a use para tolerâncias de usinagem ou construção.",
  },
  "ko": {
    calibrateTitle: "1. 실제 카드로 보정하기",
    calibrateText: "표준 카드(은행 카드, 신분증: 85.60 × 53.98 mm)를 아래 윤곽선에 대고 윤곽선이 카드와 정확히 일치할 때까지 슬라이더를 움직이세요. 보정값은 이 브라우저에 저장되며 시력 검사 도구에서도 사용됩니다.",
    cardWidth: "윤곽선 너비",
    calibrated: "보정됨",
    approximate: "보정되지 않음 — 96 DPI로 가정합니다. 이는 근사값으로 20% 이상 차이 날 수 있습니다.",
    rulerTitle: "2. 화면 자",
    measureTitle: "3. 드래그하여 측정",
    measureText: "아래 영역 안을 누른 채 드래그하면 화면상의 거리를 측정할 수 있습니다. 픽셀 거리는 정확하지만 밀리미터는 위의 보정에 따라 달라집니다.",
    clear: "측정 지우기",
    distance: "거리",
    note: "화면 자의 정확도는 보정에 달려 있습니다. 모니터, 브라우저 확대/축소, 디스플레이 배율이 바뀌면 물리적 크기도 바뀝니다. 변경한 뒤에는 다시 보정하고, 가공이나 건축 공차 용도로는 사용하지 마세요.",
  },
  "zh-Hans": {
    calibrateTitle: "1. 用真实卡片校准",
    calibrateText: "将一张标准卡片（银行卡、身份证：85.60 × 53.98 mm）贴合下方的轮廓，移动滑块，直到轮廓与卡片完全重合。校准值会保存在此浏览器中，视力检查工具也会使用。",
    cardWidth: "轮廓宽度",
    calibrated: "已校准",
    approximate: "未校准——按 96 DPI 估算，这是近似值，误差可能达到 20% 或更多。",
    rulerTitle: "2. 屏幕标尺",
    measureTitle: "3. 拖动测量",
    measureText: "在下方区域内按住并拖动，即可测量屏幕上的距离。像素距离是准确的；毫米数取决于上方的校准。",
    clear: "清除测量",
    distance: "距离",
    note: "屏幕标尺的准确度完全取决于校准。不同的显示器、浏览器缩放和显示缩放比例都会改变物理尺寸——更改其中任何一项后请重新校准，也不要将其用于机械加工或建筑公差。",
  },
  "zh-Hant": {
    calibrateTitle: "1. 用真實卡片校正",
    calibrateText: "將一張標準卡片（銀行卡、身分證：85.60 × 53.98 mm）貼合下方的輪廓，移動滑桿，直到輪廓與卡片完全重合。校正值會儲存在此瀏覽器中，視力檢查工具也會使用。",
    cardWidth: "輪廓寬度",
    calibrated: "已校正",
    approximate: "未校正——按 96 DPI 估算，這是近似值，誤差可能達到 20% 或更多。",
    rulerTitle: "2. 螢幕尺",
    measureTitle: "3. 拖曳測量",
    measureText: "在下方區域內按住並拖曳，即可測量螢幕上的距離。像素距離是準確的；毫米數取決於上方的校正。",
    clear: "清除測量",
    distance: "距離",
    note: "螢幕尺的準確度完全取決於校正。不同的螢幕、瀏覽器縮放和顯示縮放比例都會改變實際尺寸——變更其中任何一項後請重新校正，也不要將其用於機械加工或建築公差。",
  },
  "hi": {
    calibrateTitle: "1. असली कार्ड से कैलिब्रेट करें",
    calibrateText: "एक मानक कार्ड (बैंक कार्ड, पहचान पत्र: 85.60 × 53.98 mm) को नीचे दी गई रूपरेखा पर रखें और स्लाइडर को तब तक हिलाएँ जब तक रूपरेखा कार्ड से बिल्कुल मेल न खा जाए। कैलिब्रेशन इस ब्राउज़र में सहेजा जाता है और दृष्टि जाँच टूल भी इसका उपयोग करता है।",
    cardWidth: "रूपरेखा की चौड़ाई",
    calibrated: "कैलिब्रेट किया गया",
    approximate: "कैलिब्रेट नहीं — 96 DPI माना गया है, जो एक अनुमान है और 20% या उससे अधिक गलत हो सकता है।",
    rulerTitle: "2. स्क्रीन रूलर",
    measureTitle: "3. मापने के लिए खींचें",
    measureText: "स्क्रीन पर दूरी मापने के लिए नीचे वाली पट्टी के अंदर दबाकर खींचें। पिक्सेल में दूरियाँ सटीक होती हैं; मिलीमीटर ऊपर किए गए कैलिब्रेशन पर निर्भर करते हैं।",
    clear: "माप साफ़ करें",
    distance: "दूरी",
    note: "स्क्रीन रूलर उतना ही सटीक होता है जितना उसका कैलिब्रेशन। अलग-अलग मॉनिटर, ब्राउज़र ज़ूम और डिस्प्ले स्केलिंग सभी भौतिक आकार बदल देते हैं — इनमें से कोई भी बदलने के बाद फिर से कैलिब्रेट करें, और इसे मशीनिंग या निर्माण सहनशीलता के लिए उपयोग न करें।",
  },
  "ar": {
    calibrateTitle: "1. المعايرة ببطاقة حقيقية",
    calibrateText: "ضع بطاقة قياسية (بطاقة مصرفية أو بطاقة هوية: 85.60 × 53.98 mm) مقابل المخطط أدناه وحرّك المنزلق حتى يطابق المخطط البطاقة تمامًا. تُحفظ المعايرة في هذا المتصفح وتستخدمها أيضًا أداة فحص النظر.",
    cardWidth: "عرض المخطط",
    calibrated: "تمت المعايرة",
    approximate: "غير مُعايَر — يُفترض 96 DPI، وهو قيمة تقريبية قد تخطئ بنسبة 20% أو أكثر.",
    rulerTitle: "2. مسطرة الشاشة",
    measureTitle: "3. اسحب للقياس",
    measureText: "اضغط واسحب داخل الشريط أدناه لقياس مسافة على الشاشة. المسافات بالبكسل دقيقة؛ أما المليمترات فتعتمد على المعايرة أعلاه.",
    clear: "مسح القياس",
    distance: "المسافة",
    note: "لا تكون مسطرة الشاشة دقيقة إلا بقدر معايرتها. فكل شاشة وزوم المتصفح وتحجيم العرض يغيّر الحجم الفعلي — أعد المعايرة بعد تغيير أي منها، ولا تستخدمها لتفاوتات التشغيل الآلي أو البناء.",
  },
  "id": {
    calibrateTitle: "1. Kalibrasi dengan kartu asli",
    calibrateText: "Tempelkan kartu standar (kartu bank, kartu identitas: 85,60 × 53,98 mm) pada garis luar di bawah ini dan geser penggeser hingga garis luar persis sama dengan kartu. Kalibrasi disimpan di browser ini dan juga digunakan oleh alat Pemeriksaan Penglihatan.",
    cardWidth: "Lebar garis luar",
    calibrated: "Sudah dikalibrasi",
    approximate: "Belum dikalibrasi — mengasumsikan 96 DPI, nilai perkiraan yang bisa meleset 20% atau lebih.",
    rulerTitle: "2. Penggaris layar",
    measureTitle: "3. Seret untuk mengukur",
    measureText: "Tekan dan seret di dalam strip di bawah ini untuk mengukur jarak di layar. Jarak dalam piksel bersifat eksak; milimeter bergantung pada kalibrasi di atas.",
    clear: "Hapus pengukuran",
    distance: "Jarak",
    note: "Penggaris layar hanya seakurat kalibrasinya. Monitor yang berbeda, zoom browser, dan penskalaan tampilan semuanya mengubah ukuran fisik — kalibrasi ulang setelah mengubah salah satunya, dan jangan gunakan untuk toleransi permesinan atau konstruksi.",
  },
} as const;

const STORAGE_KEY = "yt-measure-pxmm";
const CARD_W_MM = 85.6;
const CARD_H_MM = 53.98;
const FALLBACK_PX_PER_MM = 96 / 25.4;

interface DragState {
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  active: boolean;
}

export default function MeasureTool({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  const [pxPerMm, setPxPerMm] = useState<number>(FALLBACK_PX_PER_MM);
  const [calibrated, setCalibrated] = useState(false);
  const [cardWidthPx, setCardWidthPx] = useState<number>(CARD_W_MM * FALLBACK_PX_PER_MM);
  const [drag, setDrag] = useState<DragState | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const value = Number(raw);
        if (Number.isFinite(value) && value > 0.5 && value < 50) {
          setPxPerMm(value);
          setCardWidthPx(CARD_W_MM * value);
          setCalibrated(true);
        }
      }
    } catch {
      // storage unavailable
    }
  }, []);

  const applyCardWidth = (px: number) => {
    setCardWidthPx(px);
    const value = px / CARD_W_MM;
    setPxPerMm(value);
    setCalibrated(true);
    try {
      localStorage.setItem(STORAGE_KEY, String(value));
    } catch {
      // ignore
    }
  };

  // Ruler ticks for a 320mm-wide view (clipped by container overflow).
  const rulerMm = 320;
  const rulerWidthPx = rulerMm * pxPerMm;
  const ticks: ReactNode[] = [];
  for (let mm = 0; mm <= rulerMm; mm++) {
    const isCm = mm % 10 === 0;
    const isHalf = mm % 5 === 0;
    const h = isCm ? 22 : isHalf ? 15 : 9;
    ticks.push(
      <line
        key={mm}
        x1={mm * pxPerMm}
        y1={40}
        x2={mm * pxPerMm}
        y2={40 - h}
        stroke="currentColor"
        strokeWidth={isCm ? 1.4 : 0.8}
      />,
    );
    if (isCm && mm > 0) {
      ticks.push(
        <text key={`t${mm}`} x={mm * pxPerMm} y={52} fontSize="10" textAnchor="middle" fill="currentColor">
          {mm / 10}
        </text>,
      );
    }
  }

  const dragDistancePx =
    drag === null
      ? null
      : Math.hypot(drag.currentX - drag.startX, drag.currentY - drag.startY);

  const stripPoint = (e: ReactPointerEvent): { x: number; y: number } => {
    const rect = (stripRef.current as HTMLDivElement).getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  return (
    <div className="yt-tool-panel">
      <h2 style={{ marginTop: 0 }}>{s.calibrateTitle}</h2>
      <p className="yt-muted">{s.calibrateText}</p>
      <div
        aria-hidden="true"
        style={{
          width: `${cardWidthPx}px`,
          height: `${(cardWidthPx * CARD_H_MM) / CARD_W_MM}px`,
          maxWidth: "100%",
          border: "2px solid #2563eb",
          borderRadius: "10px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#2563eb",
          fontSize: "0.85rem",
        }}
      >
        85.60 × 53.98 mm
      </div>
      <label className="yt-label" htmlFor="yt-measure-cal" style={{ marginTop: "12px" }}>
        {s.cardWidth}: {Math.round(cardWidthPx)} px ·{" "}
        {calibrated ? <strong>{s.calibrated}</strong> : s.approximate}
      </label>
      <input
        id="yt-measure-cal"
        type="range"
        min={200}
        max={700}
        step={0.5}
        value={cardWidthPx}
        onChange={(e) => applyCardWidth(Number(e.target.value))}
        style={{ width: "100%", maxWidth: "560px" }}
      />

      <h2>{s.rulerTitle}</h2>
      <div style={{ overflowX: "auto", border: "1px solid var(--yt-border)", borderRadius: "8px" }}>
        <svg width={rulerWidthPx} height={58} style={{ display: "block" }} aria-hidden="true">
          {ticks}
          <text x={4} y={52} fontSize="10" fill="currentColor">cm</text>
        </svg>
      </div>

      <h2>{s.measureTitle}</h2>
      <p className="yt-muted">{s.measureText}</p>
      <div
        ref={stripRef}
        role="application"
        aria-label={s.measureTitle}
        onPointerDown={(e) => {
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          const p = stripPoint(e);
          setDrag({ startX: p.x, startY: p.y, currentX: p.x, currentY: p.y, active: true });
        }}
        onPointerMove={(e) => {
          if (!drag?.active) return;
          const p = stripPoint(e);
          setDrag({ ...drag, currentX: p.x, currentY: p.y });
        }}
        onPointerUp={() => {
          if (drag) setDrag({ ...drag, active: false });
        }}
        style={{
          position: "relative",
          height: "170px",
          border: "1px dashed var(--yt-border)",
          borderRadius: "8px",
          touchAction: "none",
          cursor: "crosshair",
          overflow: "hidden",
        }}
      >
        {drag !== null && dragDistancePx !== null && (
          <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} aria-hidden="true">
            <line
              x1={drag.startX}
              y1={drag.startY}
              x2={drag.currentX}
              y2={drag.currentY}
              stroke="#dc2626"
              strokeWidth="2"
            />
            <circle cx={drag.startX} cy={drag.startY} r="4" fill="#dc2626" />
            <circle cx={drag.currentX} cy={drag.currentY} r="4" fill="#dc2626" />
          </svg>
        )}
        <div
          aria-live="polite"
          style={{ position: "absolute", left: "10px", bottom: "8px", fontVariantNumeric: "tabular-nums" }}
        >
          {dragDistancePx === null
            ? ""
            : `${s.distance}: ${dragDistancePx.toFixed(0)} px` +
              (calibrated ? ` · ${(dragDistancePx / pxPerMm).toFixed(1)} mm` : " · (mm: —)")}
        </div>
      </div>
      <div className="yt-row" style={{ marginTop: "8px" }}>
        <Button onClick={() => setDrag(null)} disabled={drag === null}>
          {s.clear}
        </Button>
      </div>
      <p className="yt-muted" style={{ marginTop: "14px" }}>{s.note}</p>
    </div>
  );
}
