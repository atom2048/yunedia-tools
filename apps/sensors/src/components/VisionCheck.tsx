import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";

interface Props {
  locale: Locale;
}

const STR = {
  en: {
    disclaimerTitle: "Reference only — not a medical diagnosis",
    disclaimer:
      "These checks are rough references that depend on your screen, its calibration, the lighting and your viewing distance. They cannot detect or rule out any condition. Only an examination by an eye-care professional can assess your vision. If you have any concern about your eyes, please get a proper test.",
    colorTitle: "Check 1: Color vision plates (reference)",
    colorIntro:
      "You will see 6 plates made of colored dots. Each plate hides a number. Type the number you see, or choose “I can't see a number”. There is no time limit.",
    start: "Start",
    plate: "Plate",
    of: "of",
    yourAnswer: "Number you see",
    nothing: "I can't see a number",
    next: "Next",
    colorResult: "You matched",
    colorResultSuffix: "of 6 plates.",
    colorNote:
      "A different score here does not mean you have a color vision deficiency, and a perfect score does not rule one out: phone and monitor color rendering varies a lot. Professional plates are printed under controlled lighting for a reason.",
    acuityTitle: "Check 2: Visual acuity (reference)",
    acuityIntro:
      "An “E” will be shown at decreasing sizes. Say which way the three bars of the E point (right, up, left or down). Hold your device at the distance below, set browser zoom to 100%, and cover one eye at a time if you want to check each eye. Each size allows 3 attempts; you need 2 correct to move smaller.",
    distance: "Viewing distance",
    startAcuity: "Start acuity check",
    restart: "Start again",
    smallestRead: "Smallest size read",
    largerThan: "Even the largest size could not be read reliably at this distance (indicative only).",
    approxNote:
      "Sizes are computed from the 5-arcminute optotype rule. On most screens the smallest sizes are only a few pixels tall, so this check stops at 20/25 — a real 20/20 letter at 1 m is about 1.5 mm tall and cannot be drawn crisply on a typical display.",
    calibrated: "Using your saved screen calibration from the Measure tool.",
    uncalibrated:
      "No screen calibration found, so 96 DPI is assumed — sizes may be noticeably off. Calibrate on the Measure tool (measure.yunedia.com) for a better estimate.",
    correct: "Correct",
    wrong: "Not quite",
    ariaDirUp: "E points up",
    ariaDirDown: "E points down",
    ariaDirLeft: "E points left",
    ariaDirRight: "E points right",
  },
  ja: {
    disclaimerTitle: "参考用であり、医学的診断ではありません",
    disclaimer:
      "これらのチェックは、画面とその校正、照明、視聴距離に依存する大まかな参考情報です。いかなる状態も検出したり否定したりすることはできません。視力の評価は眼科の専門機関での検査でのみ可能です。目について気になることがあれば、適切な検査を受けてください。",
    colorTitle: "チェック1：色覚プレート（参考）",
    colorIntro:
      "色のドットでできたプレートが6枚表示されます。各プレートには数字が隠れています。見えた数字を入力するか、「数字が見えない」を選んでください。時間制限はありません。",
    start: "開始",
    plate: "プレート",
    of: "/",
    yourAnswer: "見えた数字",
    nothing: "数字が見えない",
    next: "次へ",
    colorResult: "6枚中",
    colorResultSuffix: "枚が一致しました。",
    colorNote:
      "ここでの結果が異なっても色覚異常があることにはならず、満点でも否定はできません。スマートフォンやモニターの色再現は大きく異なります。専門のプレートが管理された照明の下で印刷されるのには理由があります。",
    acuityTitle: "チェック2：視力（参考）",
    acuityIntro:
      "「E」の文字がだんだん小さいサイズで表示されます。Eの3本の棒が向いている方向（右・上・左・下）を答えてください。下の距離だけ端末を離し、ブラウザのズームを100%にし、片目ずつ確認したい場合は片目を覆ってください。各サイズ3回まで挑戦でき、2回正解で次のサイズに進みます。",
    distance: "視聴距離",
    startAcuity: "視力チェックを開始",
    restart: "もう一度",
    smallestRead: "読めた最小サイズ",
    largerThan: "この距離では最大サイズでも安定して読めませんでした（あくまで目安です）。",
    approxNote:
      "サイズは5分角の視標ルールから計算しています。多くの画面では最小サイズは数ピクセルしかないため、このチェックは 20/25 までとしています。1m先の本物の 20/20 の文字は高さ約1.5mmで、一般的なディスプレイでは鮮明に描けません。",
    calibrated: "計測ツールで保存した画面の校正値を使っています。",
    uncalibrated:
      "画面の校正値が見つからないため 96 DPI と仮定しています。サイズがかなりずれることがあります。より良い推定には計測ツール（measure.yunedia.com）で校正してください。",
    correct: "正解",
    wrong: "違います",
    ariaDirUp: "Eは上を向いています",
    ariaDirDown: "Eは下を向いています",
    ariaDirLeft: "Eは左を向いています",
    ariaDirRight: "Eは右を向いています",
  },
  es: {
    disclaimerTitle: "Solo como referencia — no es un diagnóstico médico",
    disclaimer:
      "Estas pruebas son referencias aproximadas que dependen de tu pantalla, su calibración, la iluminación y la distancia de visualización. No pueden detectar ni descartar ninguna afección. Solo un examen realizado por un profesional de la salud visual puede evaluar tu visión. Si tienes alguna preocupación sobre tus ojos, hazte una prueba adecuada.",
    colorTitle: "Prueba 1: Láminas de visión cromática (referencia)",
    colorIntro:
      "Verás 6 láminas hechas de puntos de colores. Cada lámina oculta un número. Escribe el número que veas o elige «No veo ningún número». No hay límite de tiempo.",
    start: "Empezar",
    plate: "Lámina",
    of: "de",
    yourAnswer: "Número que ves",
    nothing: "No veo ningún número",
    next: "Siguiente",
    colorResult: "Has acertado",
    colorResultSuffix: "de 6 láminas.",
    colorNote:
      "Un resultado diferente aquí no significa que tengas una deficiencia de la visión cromática, y una puntuación perfecta tampoco la descarta: la reproducción del color en teléfonos y monitores varía mucho. Las láminas profesionales se imprimen bajo una iluminación controlada por una razón.",
    acuityTitle: "Prueba 2: Agudeza visual (referencia)",
    acuityIntro:
      "Se mostrará una «E» en tamaños cada vez menores. Indica hacia dónde apuntan las tres barras de la E (derecha, arriba, izquierda o abajo). Mantén tu dispositivo a la distancia indicada abajo, ajusta el zoom del navegador al 100 % y tápate un ojo cada vez si quieres comprobar cada ojo por separado. Cada tamaño permite 3 intentos; necesitas 2 aciertos para pasar a un tamaño menor.",
    distance: "Distancia de visualización",
    startAcuity: "Iniciar la prueba de agudeza",
    restart: "Empezar de nuevo",
    smallestRead: "Tamaño más pequeño leído",
    largerThan: "Ni siquiera el tamaño más grande pudo leerse con fiabilidad a esta distancia (solo orientativo).",
    approxNote:
      "Los tamaños se calculan a partir de la regla del optotipo de 5 minutos de arco. En la mayoría de las pantallas, los tamaños más pequeños tienen solo unos pocos píxeles de altura, por lo que esta prueba se detiene en 20/25: una letra real de 20/20 a 1 m mide unos 1,5 mm de altura y no puede dibujarse con nitidez en una pantalla típica.",
    calibrated: "Se está usando la calibración de pantalla guardada de la herramienta Medir.",
    uncalibrated:
      "No se encontró ninguna calibración de pantalla, por lo que se asumen 96 DPI: los tamaños pueden desviarse notablemente. Calibra en la herramienta Medir (measure.yunedia.com) para obtener una estimación mejor.",
    correct: "Correcto",
    wrong: "No es ese",
    ariaDirUp: "La E apunta hacia arriba",
    ariaDirDown: "La E apunta hacia abajo",
    ariaDirLeft: "La E apunta hacia la izquierda",
    ariaDirRight: "La E apunta hacia la derecha",
  },
  fr: {
    disclaimerTitle: "À titre de référence uniquement — pas un diagnostic médical",
    disclaimer:
      "Ces tests sont des références approximatives qui dépendent de votre écran, de son étalonnage, de l'éclairage et de votre distance de visionnage. Ils ne peuvent détecter ni exclure aucune affection. Seul un examen par un professionnel de la santé visuelle peut évaluer votre vision. Si vous avez la moindre inquiétude concernant vos yeux, faites un test approprié.",
    colorTitle: "Test 1 : Planches de vision des couleurs (référence)",
    colorIntro:
      "Vous verrez 6 planches composées de points colorés. Chaque planche cache un nombre. Saisissez le nombre que vous voyez ou choisissez « Je ne vois aucun nombre ». Il n'y a pas de limite de temps.",
    start: "Commencer",
    plate: "Planche",
    of: "sur",
    yourAnswer: "Nombre que vous voyez",
    nothing: "Je ne vois aucun nombre",
    next: "Suivant",
    colorResult: "Vous avez reconnu",
    colorResultSuffix: "planches sur 6.",
    colorNote:
      "Un score différent ici ne signifie pas que vous avez un trouble de la vision des couleurs, et un score parfait ne l'exclut pas non plus : le rendu des couleurs des téléphones et des moniteurs varie énormément. Les planches professionnelles sont imprimées sous un éclairage contrôlé pour une bonne raison.",
    acuityTitle: "Test 2 : Acuité visuelle (référence)",
    acuityIntro:
      "Un « E » s'affichera dans des tailles décroissantes. Indiquez vers où pointent les trois barres du E (à droite, en haut, à gauche ou en bas). Tenez votre appareil à la distance ci-dessous, réglez le zoom du navigateur à 100 % et couvrez un œil à la fois si vous voulez tester chaque œil. Chaque taille autorise 3 essais ; il faut 2 réponses correctes pour passer plus petit.",
    distance: "Distance de visionnage",
    startAcuity: "Commencer le test d'acuité",
    restart: "Recommencer",
    smallestRead: "Plus petite taille lue",
    largerThan: "Même la plus grande taille n'a pas pu être lue de manière fiable à cette distance (à titre indicatif uniquement).",
    approxNote:
      "Les tailles sont calculées à partir de la règle de l'optotype de 5 minutes d'arc. Sur la plupart des écrans, les plus petites tailles ne font que quelques pixels de haut, ce test s'arrête donc à 20/25 — une vraie lettre 20/20 à 1 m mesure environ 1,5 mm de haut et ne peut pas être dessinée nettement sur un écran typique.",
    calibrated: "Utilisation de l'étalonnage d'écran enregistré dans l'outil Mesure.",
    uncalibrated:
      "Aucun étalonnage d'écran trouvé, 96 DPI sont donc supposés — les tailles peuvent être sensiblement fausses. Étalonnez dans l'outil Mesure (measure.yunedia.com) pour une meilleure estimation.",
    correct: "Correct",
    wrong: "Pas tout à fait",
    ariaDirUp: "Le E pointe vers le haut",
    ariaDirDown: "Le E pointe vers le bas",
    ariaDirLeft: "Le E pointe vers la gauche",
    ariaDirRight: "Le E pointe vers la droite",
  },
  de: {
    disclaimerTitle: "Nur als Referenz — keine medizinische Diagnose",
    disclaimer:
      "Diese Tests sind grobe Anhaltspunkte, die von Ihrem Bildschirm, seiner Kalibrierung, der Beleuchtung und Ihrem Betrachtungsabstand abhängen. Sie können keine Erkrankung erkennen oder ausschließen. Nur eine Untersuchung durch eine Augenfachkraft kann Ihr Sehvermögen beurteilen. Wenn Sie Bedenken wegen Ihrer Augen haben, lassen Sie bitte einen richtigen Test durchführen.",
    colorTitle: "Test 1: Farbsehtafeln (Referenz)",
    colorIntro:
      "Sie sehen 6 Tafeln aus farbigen Punkten. Jede Tafel verbirgt eine Zahl. Geben Sie die Zahl ein, die Sie sehen, oder wählen Sie „Ich kann keine Zahl erkennen“. Es gibt kein Zeitlimit.",
    start: "Starten",
    plate: "Tafel",
    of: "von",
    yourAnswer: "Zahl, die Sie sehen",
    nothing: "Ich kann keine Zahl erkennen",
    next: "Weiter",
    colorResult: "Sie haben",
    colorResultSuffix: "von 6 Tafeln richtig erkannt.",
    colorNote:
      "Ein abweichendes Ergebnis hier bedeutet nicht, dass Sie eine Farbsehschwäche haben, und ein perfektes Ergebnis schließt eine solche auch nicht aus: Die Farbwiedergabe von Handys und Monitoren variiert stark. Professionelle Tafeln werden nicht ohne Grund unter kontrollierter Beleuchtung gedruckt.",
    acuityTitle: "Test 2: Sehschärfe (Referenz)",
    acuityIntro:
      "Ein „E“ wird in immer kleineren Größen gezeigt. Geben Sie an, in welche Richtung die drei Balken des E zeigen (rechts, oben, links oder unten). Halten Sie Ihr Gerät in dem unten angegebenen Abstand, stellen Sie den Browser-Zoom auf 100 % und bedecken Sie jeweils ein Auge, wenn Sie jedes Auge einzeln prüfen möchten. Jede Größe erlaubt 3 Versuche; Sie brauchen 2 richtige Antworten, um kleiner zu werden.",
    distance: "Betrachtungsabstand",
    startAcuity: "Sehschärfetest starten",
    restart: "Neu starten",
    smallestRead: "Kleinste gelesene Größe",
    largerThan: "Selbst die größte Größe konnte in diesem Abstand nicht zuverlässig gelesen werden (nur als Anhaltspunkt).",
    approxNote:
      "Die Größen werden nach der 5-Bogenminuten-Optotypen-Regel berechnet. Auf den meisten Bildschirmen sind die kleinsten Größen nur wenige Pixel hoch, daher endet dieser Test bei 20/25 — ein echter 20/20-Buchstabe in 1 m Entfernung ist etwa 1,5 mm hoch und lässt sich auf einem typischen Display nicht scharf zeichnen.",
    calibrated: "Ihre gespeicherte Bildschirmkalibrierung aus dem Messwerkzeug wird verwendet.",
    uncalibrated:
      "Keine Bildschirmkalibrierung gefunden, daher werden 96 DPI angenommen — die Größen können deutlich abweichen. Kalibrieren Sie im Messwerkzeug (measure.yunedia.com) für eine bessere Schätzung.",
    correct: "Richtig",
    wrong: "Nicht ganz",
    ariaDirUp: "E zeigt nach oben",
    ariaDirDown: "E zeigt nach unten",
    ariaDirLeft: "E zeigt nach links",
    ariaDirRight: "E zeigt nach rechts",
  },
  "pt-BR": {
    disclaimerTitle: "Apenas como referência — não é um diagnóstico médico",
    disclaimer:
      "Esses testes são referências aproximadas que dependem da sua tela, da calibração dela, da iluminação e da sua distância de visualização. Eles não podem detectar nem descartar nenhuma condição. Somente um exame com um profissional de saúde ocular pode avaliar sua visão. Se você tiver qualquer preocupação com seus olhos, faça um exame adequado.",
    colorTitle: "Teste 1: Pranchas de visão de cores (referência)",
    colorIntro:
      "Você verá 6 pranchas feitas de pontos coloridos. Cada prancha esconde um número. Digite o número que você vê ou escolha “Não consigo ver nenhum número”. Não há limite de tempo.",
    start: "Iniciar",
    plate: "Prancha",
    of: "de",
    yourAnswer: "Número que você vê",
    nothing: "Não consigo ver nenhum número",
    next: "Próximo",
    colorResult: "Você acertou",
    colorResultSuffix: "de 6 pranchas.",
    colorNote:
      "Um resultado diferente aqui não significa que você tenha deficiência na visão de cores, e uma pontuação perfeita também não a descarta: a reprodução de cores de celulares e monitores varia muito. As pranchas profissionais são impressas sob iluminação controlada por um motivo.",
    acuityTitle: "Teste 2: Acuidade visual (referência)",
    acuityIntro:
      "Um “E” será mostrado em tamanhos cada vez menores. Diga para onde apontam as três barras do E (direita, cima, esquerda ou baixo). Mantenha o dispositivo na distância abaixo, defina o zoom do navegador para 100% e cubra um olho de cada vez se quiser testar cada olho. Cada tamanho permite 3 tentativas; você precisa de 2 acertos para ir para um tamanho menor.",
    distance: "Distância de visualização",
    startAcuity: "Iniciar o teste de acuidade",
    restart: "Começar de novo",
    smallestRead: "Menor tamanho lido",
    largerThan: "Nem mesmo o maior tamanho pôde ser lido com confiabilidade a essa distância (apenas indicativo).",
    approxNote:
      "Os tamanhos são calculados a partir da regra do optotipo de 5 minutos de arco. Na maioria das telas, os menores tamanhos têm apenas alguns pixels de altura, então este teste para em 20/25 — uma letra real de 20/20 a 1 m tem cerca de 1,5 mm de altura e não pode ser desenhada com nitidez em uma tela típica.",
    calibrated: "Usando a calibração de tela salva da ferramenta Medir.",
    uncalibrated:
      "Nenhuma calibração de tela encontrada, então 96 DPI são assumidos — os tamanhos podem estar visivelmente errados. Calibre na ferramenta Medir (measure.yunedia.com) para uma estimativa melhor.",
    correct: "Correto",
    wrong: "Não exatamente",
    ariaDirUp: "O E aponta para cima",
    ariaDirDown: "O E aponta para baixo",
    ariaDirLeft: "O E aponta para a esquerda",
    ariaDirRight: "O E aponta para a direita",
  },
  ko: {
    disclaimerTitle: "참고용일 뿐 — 의학적 진단이 아닙니다",
    disclaimer:
      "이 검사는 화면과 그 보정 상태, 조명, 시청 거리에 따라 달라지는 대략적인 참고 자료입니다. 어떤 상태도 감지하거나 배제할 수 없습니다. 시력을 평가할 수 있는 것은 안과 전문가의 검사뿐입니다. 눈에 대해 걱정되는 점이 있다면 제대로 된 검사를 받으세요.",
    colorTitle: "검사 1: 색각 검사판 (참고)",
    colorIntro:
      "색 점으로 이루어진 검사판 6개가 표시됩니다. 각 검사판에는 숫자가 숨겨져 있습니다. 보이는 숫자를 입력하거나 '숫자가 보이지 않음'을 선택하세요. 시간 제한은 없습니다.",
    start: "시작",
    plate: "검사판",
    of: "/",
    yourAnswer: "보이는 숫자",
    nothing: "숫자가 보이지 않음",
    next: "다음",
    colorResult: "6개 중",
    colorResultSuffix: "개를 맞혔습니다.",
    colorNote:
      "여기서 다른 점수가 나왔다고 해서 색각 이상이 있는 것은 아니며, 만점이라고 해서 배제할 수도 없습니다. 휴대폰과 모니터의 색 재현은 크게 다릅니다. 전문 검사판이 통제된 조명 아래에서 인쇄되는 데는 이유가 있습니다.",
    acuityTitle: "검사 2: 시력 (참고)",
    acuityIntro:
      "'E' 글자가 점점 작은 크기로 표시됩니다. E의 세 줄기가 향하는 방향(오른쪽, 위쪽, 왼쪽, 아래쪽)을 답하세요. 아래 거리만큼 기기를 떨어뜨리고, 브라우저 확대/축소를 100%로 설정하며, 각 눈을 따로 확인하고 싶으면 한쪽 눈씩 가리세요. 각 크기마다 3번까지 시도할 수 있으며, 2번 맞혀야 더 작은 크기로 넘어갑니다.",
    distance: "시청 거리",
    startAcuity: "시력 검사 시작",
    restart: "다시 시작",
    smallestRead: "읽을 수 있었던 가장 작은 크기",
    largerThan: "이 거리에서는 가장 큰 크기도 안정적으로 읽을 수 없었습니다 (참고용일 뿐입니다).",
    approxNote:
      "크기는 5분각 시표 규칙으로 계산합니다. 대부분의 화면에서는 가장 작은 크기가 몇 픽셀 높이에 불과하므로 이 검사는 20/25까지만 측정합니다 — 1m 거리에서 실제 20/20 글자는 높이가 약 1.5mm로, 일반적인 디스플레이에서는 선명하게 그릴 수 없습니다.",
    calibrated: "측정 도구에 저장된 화면 보정값을 사용하고 있습니다.",
    uncalibrated:
      "화면 보정값이 없어 96 DPI로 가정합니다 — 크기가 눈에 띄게 어긋날 수 있습니다. 더 나은 추정을 위해 측정 도구(measure.yunedia.com)에서 보정하세요.",
    correct: "정답",
    wrong: "아닙니다",
    ariaDirUp: "E가 위쪽을 향하고 있습니다",
    ariaDirDown: "E가 아래쪽을 향하고 있습니다",
    ariaDirLeft: "E가 왼쪽을 향하고 있습니다",
    ariaDirRight: "E가 오른쪽을 향하고 있습니다",
  },
  "zh-Hans": {
    disclaimerTitle: "仅供参考 — 不是医学诊断",
    disclaimer:
      "这些检查只是粗略参考，结果取决于您的屏幕、其校准情况、光线和观看距离。它们无法检测或排除任何疾病。只有眼科专业人员的检查才能评估您的视力。如果您对眼睛有任何担忧，请进行正规检查。",
    colorTitle: "检查 1：色觉图版（参考）",
    colorIntro:
      "您将看到 6 张由彩色圆点组成的图版。每张图版都隐藏着一个数字。请输入您看到的数字，或选择“我看不到数字”。没有时间限制。",
    start: "开始",
    plate: "图版",
    of: "/",
    yourAnswer: "您看到的数字",
    nothing: "我看不到数字",
    next: "下一张",
    colorResult: "您答对了",
    colorResultSuffix: "张，共 6 张。",
    colorNote:
      "这里得分不同并不意味着您有色觉缺陷，满分也不能排除色觉缺陷：手机和显示器的色彩呈现差异很大。专业图版在受控光线下印刷是有原因的。",
    acuityTitle: "检查 2：视力（参考）",
    acuityIntro:
      "将以逐渐变小的尺寸显示一个“E”。请说出 E 的三条横线指向的方向（右、上、左或下）。请将设备保持在下方距离，将浏览器缩放设为 100%，如果想分别检查每只眼睛，请每次遮住一只眼睛。每个尺寸可尝试 3 次；需要答对 2 次才能进入更小的尺寸。",
    distance: "观看距离",
    startAcuity: "开始视力检查",
    restart: "重新开始",
    smallestRead: "能读出的最小尺寸",
    largerThan: "在这个距离下，即使是最大尺寸也无法可靠读出（仅供参考）。",
    approxNote:
      "尺寸根据 5 分视角视标规则计算。在大多数屏幕上，最小尺寸只有几像素高，因此本检查止于 20/25——1 米处真正的 20/20 字母高约 1.5 毫米，在普通显示器上无法清晰绘制。",
    calibrated: "正在使用您在测量工具中保存的屏幕校准值。",
    uncalibrated:
      "未找到屏幕校准值，因此假定为 96 DPI——尺寸可能明显偏差。请在测量工具 (measure.yunedia.com) 中校准以获得更好的估计。",
    correct: "正确",
    wrong: "不对",
    ariaDirUp: "E 朝上",
    ariaDirDown: "E 朝下",
    ariaDirLeft: "E 朝左",
    ariaDirRight: "E 朝右",
  },
  "zh-Hant": {
    disclaimerTitle: "僅供參考 — 不是醫學診斷",
    disclaimer:
      "這些檢查只是粗略參考，結果取決於您的螢幕、其校準情況、光線和觀看距離。它們無法檢測或排除任何疾病。只有眼科專業人員的檢查才能評估您的視力。如果您對眼睛有任何擔憂，請進行正規檢查。",
    colorTitle: "檢查 1：色覺圖版（參考）",
    colorIntro:
      "您將看到 6 張由彩色圓點組成的圖版。每張圖版都隱藏著一個數字。請輸入您看到的數字，或選擇「我看不到數字」。沒有時間限制。",
    start: "開始",
    plate: "圖版",
    of: "/",
    yourAnswer: "您看到的數字",
    nothing: "我看不到數字",
    next: "下一張",
    colorResult: "您答對了",
    colorResultSuffix: "張，共 6 張。",
    colorNote:
      "這裡得分不同並不意味著您有色覺缺陷，滿分也不能排除色覺缺陷：手機和顯示器的色彩呈現差異很大。專業圖版在受控光線下印刷是有原因的。",
    acuityTitle: "檢查 2：視力（參考）",
    acuityIntro:
      "將以逐漸變小的尺寸顯示一個「E」。請說出 E 的三條橫線指向的方向（右、上、左或下）。請將裝置保持在下方距離，將瀏覽器縮放設為 100%，如果想分別檢查每隻眼睛，請每次遮住一隻眼睛。每個尺寸可嘗試 3 次；需要答對 2 次才能進入更小的尺寸。",
    distance: "觀看距離",
    startAcuity: "開始視力檢查",
    restart: "重新開始",
    smallestRead: "能讀出的最小尺寸",
    largerThan: "在這個距離下，即使是最大尺寸也無法可靠讀出（僅供參考）。",
    approxNote:
      "尺寸根據 5 分視角視標規則計算。在大多數螢幕上，最小尺寸只有幾像素高，因此本檢查止於 20/25——1 公尺處真正的 20/20 字母高約 1.5 毫米，在普通顯示器上無法清晰繪製。",
    calibrated: "正在使用您在測量工具中儲存的螢幕校準值。",
    uncalibrated:
      "未找到螢幕校準值，因此假定為 96 DPI——尺寸可能明顯偏差。請在測量工具 (measure.yunedia.com) 中校準以獲得更好的估計。",
    correct: "正確",
    wrong: "不對",
    ariaDirUp: "E 朝上",
    ariaDirDown: "E 朝下",
    ariaDirLeft: "E 朝左",
    ariaDirRight: "E 朝右",
  },
  hi: {
    disclaimerTitle: "केवल संदर्भ के लिए — चिकित्सा निदान नहीं है",
    disclaimer:
      "ये जांचें मोटे तौर पर संदर्भ हैं जो आपकी स्क्रीन, उसके कैलिब्रेशन, रोशनी और आपकी देखने की दूरी पर निर्भर करती हैं। ये किसी भी स्थिति का पता नहीं लगा सकतीं और न ही उसे खारिज कर सकती हैं। केवल नेत्र देखभाल विशेषज्ञ की जांच ही आपकी दृष्टि का आकलन कर सकती है। यदि आपको अपनी आंखों को लेकर कोई चिंता है, तो कृपया उचित जांच करवाएं।",
    colorTitle: "जांच 1: रंग दृष्टि प्लेटें (संदर्भ)",
    colorIntro:
      "आपको रंगीन बिंदुओं से बनी 6 प्लेटें दिखाई देंगी। प्रत्येक प्लेट में एक संख्या छिपी है। जो संख्या आपको दिखे उसे लिखें, या “मुझे कोई संख्या नहीं दिख रही” चुनें। कोई समय सीमा नहीं है।",
    start: "शुरू करें",
    plate: "प्लेट",
    of: "/",
    yourAnswer: "आपको दिखने वाली संख्या",
    nothing: "मुझे कोई संख्या नहीं दिख रही",
    next: "अगला",
    colorResult: "आपने 6 प्लेटों में से",
    colorResultSuffix: "को सही पहचाना।",
    colorNote:
      "यहां अलग परिणाम आने का मतलब यह नहीं है कि आपको रंग दृष्टि की कमी है, और पूरा स्कोर भी इसे खारिज नहीं करता: फोन और मॉनिटर पर रंगों का प्रदर्शन बहुत भिन्न होता है। पेशेवर प्लेटें नियंत्रित रोशनी में एक कारण से छापी जाती हैं।",
    acuityTitle: "जांच 2: दृश्य तीक्ष्णता (संदर्भ)",
    acuityIntro:
      "एक “E” घटते आकारों में दिखाया जाएगा। बताएं कि E की तीन पट्टियां किस ओर इशारा करती हैं (दाएं, ऊपर, बाएं या नीचे)। अपने डिवाइस को नीचे दी गई दूरी पर रखें, ब्राउज़र ज़ूम 100% पर सेट करें, और यदि आप प्रत्येक आंख को अलग से जांचना चाहते हैं तो एक बार में एक आंख ढकें। प्रत्येक आकार के लिए 3 प्रयास मिलते हैं; छोटे आकार पर जाने के लिए 2 सही उत्तर चाहिए।",
    distance: "देखने की दूरी",
    startAcuity: "तीक्ष्णता जांच शुरू करें",
    restart: "फिर से शुरू करें",
    smallestRead: "पढ़ा गया सबसे छोटा आकार",
    largerThan: "इस दूरी पर सबसे बड़ा आकार भी विश्वसनीय रूप से नहीं पढ़ा जा सका (केवल संकेत के लिए)।",
    approxNote:
      "आकार 5-आर्कमिनट ऑप्टोटाइप नियम से गणना किए जाते हैं। अधिकांश स्क्रीन पर सबसे छोटे आकार केवल कुछ पिक्सेल ऊंचे होते हैं, इसलिए यह जांच 20/25 पर रुक जाती है — 1 m पर असली 20/20 अक्षर लगभग 1.5 mm ऊंचा होता है और सामान्य डिस्प्ले पर उसे स्पष्ट रूप से नहीं बनाया जा सकता।",
    calibrated: "माप उपकरण से आपकी सहेजी गई स्क्रीन कैलिब्रेशन का उपयोग किया जा रहा है।",
    uncalibrated:
      "कोई स्क्रीन कैलिब्रेशन नहीं मिला, इसलिए 96 DPI माना गया है — आकार काफी अलग हो सकते हैं। बेहतर अनुमान के लिए माप उपकरण (measure.yunedia.com) पर कैलिब्रेट करें।",
    correct: "सही",
    wrong: "पूरी तरह सही नहीं",
    ariaDirUp: "E ऊपर की ओर इशारा करता है",
    ariaDirDown: "E नीचे की ओर इशारा करता है",
    ariaDirLeft: "E बाएं की ओर इशारा करता है",
    ariaDirRight: "E दाएं की ओर इशारा करता है",
  },
  ar: {
    disclaimerTitle: "للمرجع فقط — ليس تشخيصًا طبيًا",
    disclaimer:
      "هذه الفحوصات هي مراجع تقريبية تعتمد على شاشتك ومعايرتها والإضاءة ومسافة المشاهدة. لا يمكنها اكتشاف أي حالة أو استبعادها. وحده فحص أخصائي العناية بالعيون يمكنه تقييم بصرك. إذا كان لديك أي قلق بشأن عينيك، يرجى إجراء فحص مناسب.",
    colorTitle: "الفحص 1: لوحات رؤية الألوان (مرجع)",
    colorIntro:
      "سترى 6 لوحات مكوّنة من نقاط ملونة. تخفي كل لوحة رقمًا. اكتب الرقم الذي تراه، أو اختر «لا أستطيع رؤية رقم». لا يوجد حد زمني.",
    start: "ابدأ",
    plate: "اللوحة",
    of: "من",
    yourAnswer: "الرقم الذي تراه",
    nothing: "لا أستطيع رؤية رقم",
    next: "التالي",
    colorResult: "لقد طابقت",
    colorResultSuffix: "من 6 لوحات.",
    colorNote:
      "نتيجة مختلفة هنا لا تعني أن لديك قصورًا في رؤية الألوان، والنتيجة الكاملة لا تستبعده أيضًا: يختلف عرض الألوان في الهواتف والشاشات كثيرًا. تُطبع اللوحات الاحترافية تحت إضاءة مضبوطة لسبب وجيه.",
    acuityTitle: "الفحص 2: حدة البصر (مرجع)",
    acuityIntro:
      "سيُعرض حرف «E» بأحجام متناقصة. حدّد الاتجاه الذي تشير إليه القضبان الثلاثة لحرف E (يمين أو أعلى أو يسار أو أسفل). أمسك جهازك على المسافة أدناه، واضبط تكبير المتصفح على 100%، وغطِّ عينًا واحدة في كل مرة إذا أردت فحص كل عين على حدة. يسمح كل حجم بـ 3 محاولات؛ تحتاج إلى إجابتين صحيحتين للانتقال إلى حجم أصغر.",
    distance: "مسافة المشاهدة",
    startAcuity: "ابدأ فحص حدة البصر",
    restart: "ابدأ من جديد",
    smallestRead: "أصغر حجم تمت قراءته",
    largerThan: "حتى أكبر حجم لم يمكن قراءته بشكل موثوق على هذه المسافة (للدلالة فقط).",
    approxNote:
      "تُحسب الأحجام من قاعدة النمط البصري ذات 5 دقائق قوسية. في معظم الشاشات، لا يزيد ارتفاع أصغر الأحجام عن بضع بكسلات، لذا يتوقف هذا الفحص عند 20/25 — فحرف 20/20 الحقيقي على بعد 1 m يبلغ ارتفاعه حوالي 1.5 mm ولا يمكن رسمه بوضوح على شاشة نموذجية.",
    calibrated: "يتم استخدام معايرة الشاشة المحفوظة من أداة القياس.",
    uncalibrated:
      "لم يتم العثور على معايرة للشاشة، لذا يُفترض 96 DPI — قد تكون الأحجام بعيدة بشكل ملحوظ. عايِر في أداة القياس (measure.yunedia.com) للحصول على تقدير أفضل.",
    correct: "صحيح",
    wrong: "ليس تمامًا",
    ariaDirUp: "يشير E إلى الأعلى",
    ariaDirDown: "يشير E إلى الأسفل",
    ariaDirLeft: "يشير E إلى اليسار",
    ariaDirRight: "يشير E إلى اليمين",
  },
  id: {
    disclaimerTitle: "Hanya sebagai referensi — bukan diagnosis medis",
    disclaimer:
      "Pemeriksaan ini adalah referensi kasar yang bergantung pada layar Anda, kalibrasinya, pencahayaan, dan jarak pandang Anda. Pemeriksaan ini tidak dapat mendeteksi atau menyingkirkan kondisi apa pun. Hanya pemeriksaan oleh profesional perawatan mata yang dapat menilai penglihatan Anda. Jika Anda memiliki kekhawatiran tentang mata Anda, silakan lakukan pemeriksaan yang tepat.",
    colorTitle: "Pemeriksaan 1: Pelat penglihatan warna (referensi)",
    colorIntro:
      "Anda akan melihat 6 pelat yang terbuat dari titik-titik berwarna. Setiap pelat menyembunyikan sebuah angka. Ketik angka yang Anda lihat, atau pilih “Saya tidak dapat melihat angka”. Tidak ada batas waktu.",
    start: "Mulai",
    plate: "Pelat",
    of: "dari",
    yourAnswer: "Angka yang Anda lihat",
    nothing: "Saya tidak dapat melihat angka",
    next: "Berikutnya",
    colorResult: "Anda mencocokkan",
    colorResultSuffix: "dari 6 pelat.",
    colorNote:
      "Hasil yang berbeda di sini tidak berarti Anda memiliki kekurangan penglihatan warna, dan skor sempurna juga tidak menyingkirkannya: rendering warna ponsel dan monitor sangat bervariasi. Pelat profesional dicetak di bawah pencahayaan terkontrol karena suatu alasan.",
    acuityTitle: "Pemeriksaan 2: Ketajaman visual (referensi)",
    acuityIntro:
      "Sebuah “E” akan ditampilkan dengan ukuran yang semakin kecil. Sebutkan ke arah mana ketiga batang E menunjuk (kanan, atas, kiri, atau bawah). Pegang perangkat Anda pada jarak di bawah ini, atur zoom browser ke 100%, dan tutup satu mata pada satu waktu jika Anda ingin memeriksa setiap mata. Setiap ukuran memungkinkan 3 percobaan; Anda perlu 2 jawaban benar untuk beralih ke ukuran yang lebih kecil.",
    distance: "Jarak pandang",
    startAcuity: "Mulai pemeriksaan ketajaman",
    restart: "Mulai lagi",
    smallestRead: "Ukuran terkecil yang terbaca",
    largerThan: "Bahkan ukuran terbesar pun tidak dapat dibaca dengan andal pada jarak ini (hanya sebagai indikasi).",
    approxNote:
      "Ukuran dihitung dari aturan optotipe 5 menit busur. Di sebagian besar layar, ukuran terkecil hanya setinggi beberapa piksel, jadi pemeriksaan ini berhenti pada 20/25 — huruf 20/20 asli pada jarak 1 m tingginya sekitar 1,5 mm dan tidak dapat digambar dengan tajam di layar biasa.",
    calibrated: "Menggunakan kalibrasi layar tersimpan Anda dari alat Ukur.",
    uncalibrated:
      "Tidak ditemukan kalibrasi layar, jadi diasumsikan 96 DPI — ukuran mungkin jauh meleset. Kalibrasi di alat Ukur (measure.yunedia.com) untuk perkiraan yang lebih baik.",
    correct: "Benar",
    wrong: "Kurang tepat",
    ariaDirUp: "E menunjuk ke atas",
    ariaDirDown: "E menunjuk ke bawah",
    ariaDirLeft: "E menunjuk ke kiri",
    ariaDirRight: "E menunjuk ke kanan",
  },
} as const;

const PLATE_ANSWERS = ["12", "74", "6", "29", "57", "3"];
const FIGURE_COLORS = ["#c1440e", "#d2691e", "#b3541e", "#cd5c5c", "#a0522d", "#bf5700"];
const GROUND_COLORS = ["#6b8e23", "#808000", "#556b2f", "#7a9a3d", "#688a4a", "#7f9c46"];

function drawPlate(canvas: HTMLCanvasElement, digit: string): void {
  const size = 320;
  canvas.width = size;
  canvas.height = size;
  const g = canvas.getContext("2d");
  if (!g) return;
  g.fillStyle = "#f3f4f6";
  g.fillRect(0, 0, size, size);

  const glyph = document.createElement("canvas");
  glyph.width = size;
  glyph.height = size;
  const gg = glyph.getContext("2d");
  if (!gg) return;
  gg.fillStyle = "#000";
  gg.font = `700 ${digit.length > 1 ? 190 : 220}px system-ui, sans-serif`;
  gg.textAlign = "center";
  gg.textBaseline = "middle";
  gg.fillText(digit, size / 2, size / 2 + 8);
  const data = gg.getImageData(0, 0, size, size).data;

  const center = size / 2;
  const radius = size / 2 - 8;
  let placed = 0;
  let guard = 0;
  while (placed < 900 && guard < 30000) {
    guard++;
    const x = Math.random() * size;
    const y = Math.random() * size;
    if (Math.hypot(x - center, y - center) > radius) continue;
    const px = Math.min(size - 1, Math.max(0, Math.floor(x)));
    const py = Math.min(size - 1, Math.max(0, Math.floor(y)));
    const inside = (data[(py * size + px) * 4 + 3] as number) > 100;
    const palette = inside ? FIGURE_COLORS : GROUND_COLORS;
    const color = palette[Math.floor(Math.random() * palette.length)] as string;
    const r = 3.5 + Math.random() * 5.5;
    g.beginPath();
    g.fillStyle = color;
    // Lightness jitter so brightness alone does not reveal the digit.
    g.globalAlpha = 0.75 + Math.random() * 0.25;
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
    placed++;
  }
  g.globalAlpha = 1;
}

/** Snellen denominators to test, largest first. */
const ACUITY_LEVELS = [200, 100, 70, 50, 40, 30, 25];
type Direction = 0 | 1 | 2 | 3; // 0=right 1=down 2=left 3=up (rotation of the E)

function drawE(canvas: HTMLCanvasElement, heightPx: number, direction: Direction): void {
  const box = 200;
  canvas.width = box;
  canvas.height = box;
  const g = canvas.getContext("2d");
  if (!g) return;
  g.clearRect(0, 0, box, box);
  g.save();
  g.translate(box / 2, box / 2);
  g.rotate((direction * Math.PI) / 2);
  const h = heightPx;
  const w = h * 0.8;
  const t = h / 5;
  g.fillStyle = "#111827";
  // E pointing right: vertical spine + three arms.
  g.fillRect(-w / 2, -h / 2, t, h);
  g.fillRect(-w / 2, -h / 2, w, t);
  g.fillRect(-w / 2, -t / 2, w * 0.85, t);
  g.fillRect(-w / 2, h / 2 - t, w, t);
  g.restore();
}

export default function VisionCheck({ locale }: Props) {
  const s = STR[locale] ?? STR.en;

  // --- color plates state ---
  const plateCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [colorPhase, setColorPhase] = useState<"intro" | "plates" | "done">("intro");
  const [plateIndex, setPlateIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (colorPhase === "plates" && plateCanvasRef.current) {
      drawPlate(plateCanvasRef.current, PLATE_ANSWERS[plateIndex] as string);
    }
  }, [colorPhase, plateIndex]);

  const submitPlate = (value: string) => {
    if (value.trim() === (PLATE_ANSWERS[plateIndex] as string)) {
      setScore((prev) => prev + 1);
    }
    setAnswer("");
    if (plateIndex + 1 >= PLATE_ANSWERS.length) {
      setColorPhase("done");
    } else {
      setPlateIndex(plateIndex + 1);
    }
  };

  // --- acuity state ---
  const eCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pxPerMm, setPxPerMm] = useState<number>(96 / 25.4);
  const [calibrated, setCalibrated] = useState(false);
  const [distanceM, setDistanceM] = useState(1);
  const [acuityPhase, setAcuityPhase] = useState<"intro" | "testing" | "done">("intro");
  const [levelIndex, setLevelIndex] = useState(0);
  const [direction, setDirection] = useState<Direction>(0);
  const [attempts, setAttempts] = useState(0);
  const [correctAtLevel, setCorrectAtLevel] = useState(0);
  const [lastPassed, setLastPassed] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("yt-measure-pxmm");
      if (raw) {
        const v = Number(raw);
        if (Number.isFinite(v) && v > 0.5 && v < 50) {
          setPxPerMm(v);
          setCalibrated(true);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const heightPxFor = (denominator: number): number => {
    const angleRad = ((5 * (denominator / 20)) / 60) * (Math.PI / 180);
    const mm = distanceM * 1000 * Math.tan(angleRad);
    return mm * pxPerMm;
  };

  const newDirection = (): Direction => Math.floor(Math.random() * 4) as Direction;

  useEffect(() => {
    if (acuityPhase === "testing" && eCanvasRef.current) {
      drawE(eCanvasRef.current, heightPxFor(ACUITY_LEVELS[levelIndex] as number), direction);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acuityPhase, levelIndex, direction, distanceM, pxPerMm]);

  const answerDirection = (d: Direction) => {
    const isCorrect = d === direction;
    const nextAttempts = attempts + 1;
    const nextCorrect = correctAtLevel + (isCorrect ? 1 : 0);
    setFeedback(isCorrect ? s.correct : s.wrong);
    if (nextCorrect >= 2) {
      setLastPassed(ACUITY_LEVELS[levelIndex] as number);
      if (levelIndex + 1 >= ACUITY_LEVELS.length) {
        setAcuityPhase("done");
      } else {
        setLevelIndex(levelIndex + 1);
        setAttempts(0);
        setCorrectAtLevel(0);
        setDirection(newDirection());
      }
    } else if (nextAttempts >= 3) {
      setAcuityPhase("done");
    } else {
      setAttempts(nextAttempts);
      setCorrectAtLevel(nextCorrect);
      setDirection(newDirection());
    }
  };

  const directionButtons: { d: Direction; label: string; aria: string }[] = [
    { d: 3, label: "↑", aria: s.ariaDirUp },
    { d: 0, label: "→", aria: s.ariaDirRight },
    { d: 1, label: "↓", aria: s.ariaDirDown },
    { d: 2, label: "←", aria: s.ariaDirLeft },
  ];

  return (
    <div className="yt-tool-panel">
      <div className="yt-card" style={{ padding: "12px 14px", borderLeft: "4px solid #dc2626" }}>
        <strong>{s.disclaimerTitle}</strong>
        <p style={{ margin: "6px 0 0" }}>{s.disclaimer}</p>
      </div>

      <h3>{s.colorTitle}</h3>
      {colorPhase === "intro" && (
        <>
          <p className="yt-muted">{s.colorIntro}</p>
          <button type="button" className="yt-btn yt-btn-primary" onClick={() => setColorPhase("plates")}>
            {s.start}
          </button>
        </>
      )}
      {colorPhase === "plates" && (
        <div>
          <p className="yt-muted">
            {s.plate} {plateIndex + 1} {s.of} {PLATE_ANSWERS.length}
          </p>
          <canvas
            ref={plateCanvasRef}
            style={{ width: "min(320px, 90vw)", height: "auto", borderRadius: "50%", border: "1px solid var(--yt-border)" }}
            role="img"
            aria-label={`${s.plate} ${plateIndex + 1}`}
          />
          <div className="yt-row" style={{ marginTop: "10px" }}>
            <input
              type="text"
              inputMode="numeric"
              className="yt-input"
              value={answer}
              placeholder={s.yourAnswer}
              aria-label={s.yourAnswer}
              onChange={(e) => setAnswer(e.target.value.replace(/[^0-9]/g, "").slice(0, 3))}
              onKeyDown={(e) => {
                if (e.key === "Enter" && answer !== "") submitPlate(answer);
              }}
              style={{ width: "150px" }}
            />
            <button
              type="button"
              className="yt-btn yt-btn-primary"
              onClick={() => submitPlate(answer)}
              disabled={answer === ""}
            >
              {s.next}
            </button>
            <button type="button" className="yt-btn" onClick={() => submitPlate("")}>
              {s.nothing}
            </button>
          </div>
        </div>
      )}
      {colorPhase === "done" && (
        <div aria-live="polite">
          <p style={{ fontSize: "1.15rem" }}>
            {s.colorResult} <strong>{score}</strong> {s.colorResultSuffix}
          </p>
          <p className="yt-muted">{s.colorNote}</p>
          <button
            type="button"
            className="yt-btn"
            onClick={() => {
              setScore(0);
              setPlateIndex(0);
              setColorPhase("intro");
            }}
          >
            {s.restart}
          </button>
        </div>
      )}

      <h3 style={{ marginTop: "26px" }}>{s.acuityTitle}</h3>
      {acuityPhase === "intro" && (
        <>
          <p className="yt-muted">{s.acuityIntro}</p>
          <div style={{ maxWidth: "280px" }}>
            <label className="yt-label" htmlFor="yt-vision-dist">
              {s.distance}: {distanceM.toFixed(1)} m
            </label>
            <input
              id="yt-vision-dist"
              type="range"
              min={0.5}
              max={3}
              step={0.5}
              value={distanceM}
              onChange={(e) => setDistanceM(Number(e.target.value))}
              style={{ width: "100%" }}
            />
          </div>
          <p className="yt-muted">{calibrated ? s.calibrated : s.uncalibrated}</p>
          <button
            type="button"
            className="yt-btn yt-btn-primary"
            onClick={() => {
              setLevelIndex(0);
              setAttempts(0);
              setCorrectAtLevel(0);
              setLastPassed(null);
              setFeedback(null);
              setDirection(newDirection());
              setAcuityPhase("testing");
            }}
          >
            {s.startAcuity}
          </button>
        </>
      )}
      {acuityPhase === "testing" && (
        <div>
          <p className="yt-muted" aria-live="polite">
            20/{ACUITY_LEVELS[levelIndex]} · {attempts + 1}/3
            {feedback ? ` · ${feedback}` : ""}
          </p>
          <canvas
            ref={eCanvasRef}
            style={{ width: "200px", height: "200px", border: "1px solid var(--yt-border)", borderRadius: "8px", background: "#fff" }}
            role="img"
            aria-label="E"
          />
          <div className="yt-row" style={{ marginTop: "10px" }}>
            {directionButtons.map((b) => (
              <button
                key={b.d}
                type="button"
                className="yt-btn"
                style={{ fontSize: "1.3rem", minWidth: "56px" }}
                onClick={() => answerDirection(b.d)}
                aria-label={b.aria}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>
      )}
      {acuityPhase === "done" && (
        <div aria-live="polite">
          <p style={{ fontSize: "1.15rem" }}>
            {s.smallestRead}:{" "}
            <strong>{lastPassed !== null ? `≈ 20/${lastPassed}` : "—"}</strong>
          </p>
          {lastPassed === null && <p className="yt-muted">{s.largerThan}</p>}
          <p className="yt-muted">{s.approxNote}</p>
          <p className="yt-muted">{s.disclaimer}</p>
          <button
            type="button"
            className="yt-btn"
            onClick={() => setAcuityPhase("intro")}
          >
            {s.restart}
          </button>
        </div>
      )}
    </div>
  );
}
