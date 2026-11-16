import { useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";

interface Props {
  locale: Locale;
}

const STR = {
  en: {
    framingTitle: "General information for adults — not medical advice",
    framing:
      "These are standard arithmetic formulas (WHO BMI categories, Mifflin-St Jeor, the US Navy circumference method). Their results are population-level estimates that can be far off for any individual — athletes, older adults and many others fall outside what these formulas describe. They are not a diagnosis, an assessment of your health, or a recommendation to gain or lose weight. For anything about your own body, talk to a medical professional.",
    profile: "Your details",
    sex: "Sex (used by the formulas)",
    female: "Female",
    male: "Male",
    age: "Age",
    height: "Height (cm)",
    weight: "Weight (kg)",
    adultsOnly: "These calculators are for adults: enter an age between 18 and 120 to see results.",
    tabBmi: "BMI",
    tabEnergy: "BMR & calories",
    tabFat: "Body fat (estimate)",
    tabRange: "Weight range",
    bmi: "BMI",
    underweight: "Underweight (below 18.5)",
    normal: "Normal range (18.5 – 24.9)",
    overweight: "Overweight (25 – 29.9)",
    obese: "Obese range (30 and above)",
    bmr: "Basal metabolic rate (BMR)",
    tdee: "Estimated daily energy needs (TDEE)",
    activity: "Activity level",
    sedentary: "Sedentary (little or no exercise)",
    light: "Light (exercise 1–3 days/week)",
    moderate: "Moderate (exercise 3–5 days/week)",
    active: "Active (exercise 6–7 days/week)",
    veryActive: "Very active (physical job or hard training)",
    kcalDay: "kcal / day",
    neck: "Neck circumference (cm)",
    waist: "Waist circumference (cm)",
    hip: "Hip circumference (cm, women)",
    bodyFat: "Estimated body fat",
    fatNote:
      "The US Navy method estimates body fat from circumferences. Measure the neck just below the larynx, the waist at the navel (men) or narrowest point (women), and the hips at the widest point (women). A few millimetres of tape placement change the result noticeably.",
    fatError: "Check the measurements: the waist (plus hips for women) must be larger than the neck.",
    rangeText: "For your height, the weight range corresponding to a BMI of 18.5 – 24.9 is",
    kg: "kg",
    note: "Nothing you enter is stored or sent anywhere; the calculations run in this browser tab and are gone when you close it.",
    calculators: "Calculators",
  },
  ja: {
    framingTitle: "成人向けの一般情報であり、医療アドバイスではありません",
    framing:
      "これらは標準的な計算式（WHO の BMI 区分、Mifflin-St Jeor 式、米海軍の周囲径法）による算出です。結果は集団レベルの推定であり、個人では大きく外れることがあります。アスリートや高齢者など、これらの式が想定しない人も多くいます。診断でも健康状態の評価でもなく、体重を増やす・減らすことの推奨でもありません。自分の体については医療の専門家に相談してください。",
    profile: "あなたの情報",
    sex: "性別（計算式で使用）",
    female: "女性",
    male: "男性",
    age: "年齢",
    height: "身長（cm）",
    weight: "体重（kg）",
    adultsOnly: "これらの計算は成人向けです。結果を見るには18歳から120歳までの年齢を入力してください。",
    tabBmi: "BMI",
    tabEnergy: "基礎代謝とカロリー",
    tabFat: "体脂肪率（推定）",
    tabRange: "体重の範囲",
    bmi: "BMI",
    underweight: "低体重（18.5未満）",
    normal: "普通体重（18.5 – 24.9）",
    overweight: "過体重（25 – 29.9）",
    obese: "肥満（30以上）",
    bmr: "基礎代謝量（BMR）",
    tdee: "推定1日消費カロリー（TDEE）",
    activity: "活動レベル",
    sedentary: "ほぼ運動しない",
    light: "軽い運動（週1–3日）",
    moderate: "中程度の運動（週3–5日）",
    active: "活発（週6–7日）",
    veryActive: "非常に活発（肉体労働や激しいトレーニング）",
    kcalDay: "kcal / 日",
    neck: "首回り（cm）",
    waist: "ウエスト周囲（cm）",
    hip: "ヒップ周囲（cm、女性）",
    bodyFat: "推定体脂肪率",
    fatNote:
      "米海軍法は周囲径から体脂肪率を推定します。首は喉の下、ウエストはへその位置（男性）または最も細い位置（女性）、ヒップは最も広い位置（女性）で測ります。メジャーの位置が数ミリずれるだけで結果は目立って変わります。",
    fatError: "測定値を確認してください。ウエスト（女性はウエスト＋ヒップ）が首回りより大きい必要があります。",
    rangeText: "あなたの身長では、BMI 18.5 – 24.9 に対応する体重の範囲は",
    kg: "kg",
    note: "入力した情報は保存も送信もされません。計算はこのブラウザのタブ内で行われ、閉じると消えます。",
    calculators: "計算ツール",
  },
  es: {
    framingTitle: "Información general para adultos — no es consejo médico",
    framing:
      "Se trata de fórmulas aritméticas estándar (categorías de BMI de la OMS, Mifflin-St Jeor, el método de circunferencias de la Marina de EE. UU.). Sus resultados son estimaciones a nivel poblacional que pueden desviarse mucho en una persona concreta: deportistas, adultos mayores y muchas otras personas quedan fuera de lo que describen estas fórmulas. No son un diagnóstico, ni una evaluación de tu salud, ni una recomendación para ganar o perder peso. Para cualquier cuestión sobre tu propio cuerpo, consulta a un profesional médico.",
    profile: "Tus datos",
    sex: "Sexo (utilizado por las fórmulas)",
    female: "Femenino",
    male: "Masculino",
    age: "Edad",
    height: "Altura (cm)",
    weight: "Peso (kg)",
    adultsOnly: "Estas calculadoras son para adultos: introduce una edad entre 18 y 120 años para ver los resultados.",
    tabBmi: "BMI",
    tabEnergy: "BMR y calorías",
    tabFat: "Grasa corporal (estimación)",
    tabRange: "Rango de peso",
    bmi: "BMI",
    underweight: "Peso bajo (menos de 18.5)",
    normal: "Rango normal (18.5 – 24.9)",
    overweight: "Sobrepeso (25 – 29.9)",
    obese: "Rango de obesidad (30 o más)",
    bmr: "Tasa metabólica basal (BMR)",
    tdee: "Necesidades energéticas diarias estimadas (TDEE)",
    activity: "Nivel de actividad",
    sedentary: "Sedentario (poco o ningún ejercicio)",
    light: "Ligero (ejercicio 1–3 días/semana)",
    moderate: "Moderado (ejercicio 3–5 días/semana)",
    active: "Activo (ejercicio 6–7 días/semana)",
    veryActive: "Muy activo (trabajo físico o entrenamiento intenso)",
    kcalDay: "kcal / día",
    neck: "Circunferencia del cuello (cm)",
    waist: "Circunferencia de la cintura (cm)",
    hip: "Circunferencia de la cadera (cm, mujeres)",
    bodyFat: "Grasa corporal estimada",
    fatNote:
      "El método de la Marina de EE. UU. estima la grasa corporal a partir de las circunferencias. Mide el cuello justo debajo de la laringe, la cintura a la altura del ombligo (hombres) o en el punto más estrecho (mujeres) y las caderas en el punto más ancho (mujeres). Unos pocos milímetros de diferencia en la colocación de la cinta cambian notablemente el resultado.",
    fatError: "Revisa las medidas: la cintura (más las caderas en el caso de las mujeres) debe ser mayor que el cuello.",
    rangeText: "Para tu altura, el rango de peso correspondiente a un BMI de 18.5 – 24.9 es",
    kg: "kg",
    note: "Nada de lo que introduces se guarda ni se envía a ningún sitio; los cálculos se realizan en esta pestaña del navegador y desaparecen al cerrarla.",
    calculators: "Calculadoras",
  },
  fr: {
    framingTitle: "Informations générales pour adultes — pas un avis médical",
    framing:
      "Il s'agit de formules arithmétiques standard (catégories BMI de l'OMS, Mifflin-St Jeor, méthode des circonférences de la marine américaine). Leurs résultats sont des estimations à l'échelle de la population qui peuvent être très éloignées pour un individu donné — les sportifs, les personnes âgées et bien d'autres ne correspondent pas à ce que décrivent ces formules. Ce ne sont ni un diagnostic, ni une évaluation de votre santé, ni une recommandation de prendre ou de perdre du poids. Pour toute question concernant votre propre corps, adressez-vous à un professionnel de santé.",
    profile: "Vos informations",
    sex: "Sexe (utilisé par les formules)",
    female: "Femme",
    male: "Homme",
    age: "Âge",
    height: "Taille (cm)",
    weight: "Poids (kg)",
    adultsOnly: "Ces calculateurs sont réservés aux adultes : saisissez un âge entre 18 et 120 ans pour voir les résultats.",
    tabBmi: "BMI",
    tabEnergy: "BMR et calories",
    tabFat: "Masse grasse (estimation)",
    tabRange: "Plage de poids",
    bmi: "BMI",
    underweight: "Insuffisance pondérale (moins de 18.5)",
    normal: "Plage normale (18.5 – 24.9)",
    overweight: "Surpoids (25 – 29.9)",
    obese: "Plage d'obésité (30 et plus)",
    bmr: "Métabolisme de base (BMR)",
    tdee: "Besoins énergétiques quotidiens estimés (TDEE)",
    activity: "Niveau d'activité",
    sedentary: "Sédentaire (peu ou pas d'exercice)",
    light: "Léger (exercice 1–3 jours/semaine)",
    moderate: "Modéré (exercice 3–5 jours/semaine)",
    active: "Actif (exercice 6–7 jours/semaine)",
    veryActive: "Très actif (travail physique ou entraînement intense)",
    kcalDay: "kcal / jour",
    neck: "Tour de cou (cm)",
    waist: "Tour de taille (cm)",
    hip: "Tour de hanches (cm, femmes)",
    bodyFat: "Masse grasse estimée",
    fatNote:
      "La méthode de la marine américaine estime la masse grasse à partir des circonférences. Mesurez le cou juste sous le larynx, la taille au niveau du nombril (hommes) ou au point le plus étroit (femmes), et les hanches au point le plus large (femmes). Quelques millimètres de différence dans le placement du mètre modifient sensiblement le résultat.",
    fatError: "Vérifiez les mesures : la taille (plus les hanches pour les femmes) doit être supérieure au tour de cou.",
    rangeText: "Pour votre taille, la plage de poids correspondant à un BMI de 18.5 – 24.9 est",
    kg: "kg",
    note: "Rien de ce que vous saisissez n'est enregistré ni envoyé où que ce soit ; les calculs s'effectuent dans cet onglet du navigateur et disparaissent à sa fermeture.",
    calculators: "Calculateurs",
  },
  de: {
    framingTitle: "Allgemeine Informationen für Erwachsene — keine medizinische Beratung",
    framing:
      "Dies sind standardmäßige Rechenformeln (WHO-BMI-Kategorien, Mifflin-St Jeor, die Umfangsmethode der US Navy). Ihre Ergebnisse sind Schätzungen auf Bevölkerungsebene, die für eine einzelne Person stark abweichen können — Sportler, ältere Menschen und viele andere fallen nicht unter das, was diese Formeln beschreiben. Sie sind keine Diagnose, keine Bewertung Ihrer Gesundheit und keine Empfehlung, zu- oder abzunehmen. Wenden Sie sich bei Fragen zu Ihrem eigenen Körper an eine medizinische Fachkraft.",
    profile: "Ihre Angaben",
    sex: "Geschlecht (wird von den Formeln verwendet)",
    female: "Weiblich",
    male: "Männlich",
    age: "Alter",
    height: "Körpergröße (cm)",
    weight: "Gewicht (kg)",
    adultsOnly: "Diese Rechner sind für Erwachsene: Geben Sie ein Alter zwischen 18 und 120 Jahren ein, um Ergebnisse zu sehen.",
    tabBmi: "BMI",
    tabEnergy: "BMR & Kalorien",
    tabFat: "Körperfett (Schätzung)",
    tabRange: "Gewichtsbereich",
    bmi: "BMI",
    underweight: "Untergewicht (unter 18.5)",
    normal: "Normalbereich (18.5 – 24.9)",
    overweight: "Übergewicht (25 – 29.9)",
    obese: "Adipositas-Bereich (30 und darüber)",
    bmr: "Grundumsatz (BMR)",
    tdee: "Geschätzter täglicher Energiebedarf (TDEE)",
    activity: "Aktivitätsniveau",
    sedentary: "Sitzend (wenig oder kein Sport)",
    light: "Leicht (Sport an 1–3 Tagen/Woche)",
    moderate: "Moderat (Sport an 3–5 Tagen/Woche)",
    active: "Aktiv (Sport an 6–7 Tagen/Woche)",
    veryActive: "Sehr aktiv (körperliche Arbeit oder hartes Training)",
    kcalDay: "kcal / Tag",
    neck: "Halsumfang (cm)",
    waist: "Taillenumfang (cm)",
    hip: "Hüftumfang (cm, Frauen)",
    bodyFat: "Geschätztes Körperfett",
    fatNote:
      "Die US-Navy-Methode schätzt das Körperfett anhand von Umfängen. Messen Sie den Hals direkt unter dem Kehlkopf, die Taille auf Höhe des Bauchnabels (Männer) bzw. an der schmalsten Stelle (Frauen) und die Hüften an der breitesten Stelle (Frauen). Schon wenige Millimeter Unterschied bei der Platzierung des Maßbands verändern das Ergebnis spürbar.",
    fatError: "Überprüfen Sie die Messwerte: Die Taille (bei Frauen plus Hüften) muss größer sein als der Hals.",
    rangeText: "Für Ihre Körpergröße beträgt der Gewichtsbereich, der einem BMI von 18.5 – 24.9 entspricht,",
    kg: "kg",
    note: "Nichts von dem, was Sie eingeben, wird gespeichert oder irgendwohin gesendet; die Berechnungen laufen in diesem Browser-Tab und sind weg, wenn Sie ihn schließen.",
    calculators: "Rechner",
  },
  "pt-BR": {
    framingTitle: "Informações gerais para adultos — não é orientação médica",
    framing:
      "Estas são fórmulas aritméticas padrão (categorias de BMI da OMS, Mifflin-St Jeor, método de circunferências da Marinha dos EUA). Seus resultados são estimativas em nível populacional que podem ficar bem distantes para uma pessoa específica — atletas, idosos e muitas outras pessoas estão fora do que essas fórmulas descrevem. Não são um diagnóstico, nem uma avaliação da sua saúde, nem uma recomendação para ganhar ou perder peso. Para qualquer assunto sobre o seu próprio corpo, fale com um profissional de saúde.",
    profile: "Seus dados",
    sex: "Sexo (usado pelas fórmulas)",
    female: "Feminino",
    male: "Masculino",
    age: "Idade",
    height: "Altura (cm)",
    weight: "Peso (kg)",
    adultsOnly: "Estas calculadoras são para adultos: informe uma idade entre 18 e 120 anos para ver os resultados.",
    tabBmi: "BMI",
    tabEnergy: "BMR e calorias",
    tabFat: "Gordura corporal (estimativa)",
    tabRange: "Faixa de peso",
    bmi: "BMI",
    underweight: "Abaixo do peso (abaixo de 18.5)",
    normal: "Faixa normal (18.5 – 24.9)",
    overweight: "Sobrepeso (25 – 29.9)",
    obese: "Faixa de obesidade (30 ou mais)",
    bmr: "Taxa metabólica basal (BMR)",
    tdee: "Necessidade energética diária estimada (TDEE)",
    activity: "Nível de atividade",
    sedentary: "Sedentário (pouco ou nenhum exercício)",
    light: "Leve (exercício 1–3 dias/semana)",
    moderate: "Moderado (exercício 3–5 dias/semana)",
    active: "Ativo (exercício 6–7 dias/semana)",
    veryActive: "Muito ativo (trabalho físico ou treino intenso)",
    kcalDay: "kcal / dia",
    neck: "Circunferência do pescoço (cm)",
    waist: "Circunferência da cintura (cm)",
    hip: "Circunferência do quadril (cm, mulheres)",
    bodyFat: "Gordura corporal estimada",
    fatNote:
      "O método da Marinha dos EUA estima a gordura corporal a partir das circunferências. Meça o pescoço logo abaixo da laringe, a cintura na altura do umbigo (homens) ou no ponto mais estreito (mulheres) e os quadris no ponto mais largo (mulheres). Poucos milímetros de diferença na posição da fita alteram o resultado de forma perceptível.",
    fatError: "Verifique as medidas: a cintura (mais os quadris, no caso das mulheres) precisa ser maior que o pescoço.",
    rangeText: "Para a sua altura, a faixa de peso correspondente a um BMI de 18.5 – 24.9 é",
    kg: "kg",
    note: "Nada do que você informa é armazenado ou enviado para qualquer lugar; os cálculos são feitos nesta aba do navegador e desaparecem quando você a fecha.",
    calculators: "Calculadoras",
  },
  ko: {
    framingTitle: "성인용 일반 정보 — 의료 조언이 아닙니다",
    framing:
      "이 계산기는 표준 산술 공식(WHO BMI 분류, Mifflin-St Jeor, 미 해군 둘레 측정법)을 사용합니다. 그 결과는 집단 수준의 추정치로, 개인에게는 크게 벗어날 수 있습니다. 운동선수, 고령자 등 많은 사람이 이 공식이 설명하는 범위에 해당하지 않습니다. 이는 진단도, 건강 상태 평가도, 체중을 늘리거나 줄이라는 권고도 아닙니다. 자신의 몸에 관한 사항은 의료 전문가와 상담하세요.",
    profile: "내 정보",
    sex: "성별 (공식에 사용됨)",
    female: "여성",
    male: "남성",
    age: "나이",
    height: "키 (cm)",
    weight: "몸무게 (kg)",
    adultsOnly: "이 계산기는 성인용입니다. 결과를 보려면 18세에서 120세 사이의 나이를 입력하세요.",
    tabBmi: "BMI",
    tabEnergy: "BMR 및 칼로리",
    tabFat: "체지방 (추정)",
    tabRange: "체중 범위",
    bmi: "BMI",
    underweight: "저체중 (18.5 미만)",
    normal: "정상 범위 (18.5 – 24.9)",
    overweight: "과체중 (25 – 29.9)",
    obese: "비만 범위 (30 이상)",
    bmr: "기초대사량 (BMR)",
    tdee: "추정 일일 에너지 필요량 (TDEE)",
    activity: "활동 수준",
    sedentary: "비활동적 (운동을 거의 하지 않거나 전혀 하지 않음)",
    light: "가벼움 (주 1–3일 운동)",
    moderate: "보통 (주 3–5일 운동)",
    active: "활발함 (주 6–7일 운동)",
    veryActive: "매우 활발함 (육체노동 또는 강도 높은 훈련)",
    kcalDay: "kcal / 일",
    neck: "목둘레 (cm)",
    waist: "허리둘레 (cm)",
    hip: "엉덩이둘레 (cm, 여성)",
    bodyFat: "추정 체지방",
    fatNote:
      "미 해군 방법은 둘레를 이용해 체지방을 추정합니다. 목은 후두 바로 아래, 허리는 배꼽 위치(남성) 또는 가장 가는 부분(여성), 엉덩이는 가장 넓은 부분(여성)에서 측정하세요. 줄자 위치가 몇 밀리미터만 달라져도 결과가 눈에 띄게 달라집니다.",
    fatError: "측정값을 확인하세요. 허리(여성은 허리와 엉덩이의 합)가 목보다 커야 합니다.",
    rangeText: "회원님의 키에서 BMI 18.5 – 24.9에 해당하는 체중 범위는 다음과 같습니다",
    kg: "kg",
    note: "입력한 내용은 어디에도 저장되거나 전송되지 않습니다. 계산은 이 브라우저 탭 안에서 이루어지며, 탭을 닫으면 사라집니다.",
    calculators: "계산기",
  },
  "zh-Hans": {
    framingTitle: "面向成人的一般信息 — 并非医疗建议",
    framing:
      "这些是标准算术公式（WHO BMI 分类、Mifflin-St Jeor 公式、美国海军围度法）。其结果是人群层面的估计值，对任何个人都可能偏差很大——运动员、老年人以及许多其他人都不在这些公式所描述的范围内。它们不是诊断，不是健康评估，也不是增重或减重的建议。有关您自身身体的任何问题，请咨询医疗专业人员。",
    profile: "您的信息",
    sex: "性别（公式需要）",
    female: "女性",
    male: "男性",
    age: "年龄",
    height: "身高 (cm)",
    weight: "体重 (kg)",
    adultsOnly: "这些计算器仅供成人使用：请输入 18 至 120 岁之间的年龄以查看结果。",
    tabBmi: "BMI",
    tabEnergy: "BMR 与热量",
    tabFat: "体脂（估计）",
    tabRange: "体重范围",
    bmi: "BMI",
    underweight: "体重过轻（低于 18.5）",
    normal: "正常范围（18.5 – 24.9）",
    overweight: "超重（25 – 29.9）",
    obese: "肥胖范围（30 及以上）",
    bmr: "基础代谢率 (BMR)",
    tdee: "估计每日能量需求 (TDEE)",
    activity: "活动水平",
    sedentary: "久坐（很少或不运动）",
    light: "轻度（每周运动 1–3 天）",
    moderate: "中度（每周运动 3–5 天）",
    active: "活跃（每周运动 6–7 天）",
    veryActive: "非常活跃（体力工作或高强度训练）",
    kcalDay: "kcal / 天",
    neck: "颈围 (cm)",
    waist: "腰围 (cm)",
    hip: "臀围 (cm，女性)",
    bodyFat: "估计体脂",
    fatNote:
      "美国海军方法根据围度估计体脂。在喉结正下方测量颈部，在肚脐处（男性）或最细处（女性）测量腰部，在最宽处测量臀部（女性）。卷尺位置相差几毫米，结果就会有明显变化。",
    fatError: "请检查测量值：腰围（女性还需加上臀围）必须大于颈围。",
    rangeText: "根据您的身高，BMI 为 18.5 – 24.9 所对应的体重范围是",
    kg: "kg",
    note: "您输入的任何内容都不会被存储或发送到任何地方；计算在此浏览器标签页中进行，关闭标签页后即消失。",
    calculators: "计算器",
  },
  "zh-Hant": {
    framingTitle: "給成人的一般資訊 — 並非醫療建議",
    framing:
      "這些是標準算術公式（WHO BMI 分類、Mifflin-St Jeor 公式、美國海軍圍度法）。其結果是群體層面的估計值，對任何個人都可能偏差很大——運動員、年長者以及許多其他人都不在這些公式所描述的範圍內。它們不是診斷，不是健康評估，也不是增重或減重的建議。有關您自身身體的任何問題，請諮詢醫療專業人員。",
    profile: "您的資料",
    sex: "性別（公式需要）",
    female: "女性",
    male: "男性",
    age: "年齡",
    height: "身高 (cm)",
    weight: "體重 (kg)",
    adultsOnly: "這些計算器僅供成人使用：請輸入 18 至 120 歲之間的年齡以查看結果。",
    tabBmi: "BMI",
    tabEnergy: "BMR 與熱量",
    tabFat: "體脂（估計）",
    tabRange: "體重範圍",
    bmi: "BMI",
    underweight: "體重過輕（低於 18.5）",
    normal: "正常範圍（18.5 – 24.9）",
    overweight: "過重（25 – 29.9）",
    obese: "肥胖範圍（30 及以上）",
    bmr: "基礎代謝率 (BMR)",
    tdee: "估計每日能量需求 (TDEE)",
    activity: "活動程度",
    sedentary: "久坐（很少或不運動）",
    light: "輕度（每週運動 1–3 天）",
    moderate: "中度（每週運動 3–5 天）",
    active: "活躍（每週運動 6–7 天）",
    veryActive: "非常活躍（體力工作或高強度訓練）",
    kcalDay: "kcal / 天",
    neck: "頸圍 (cm)",
    waist: "腰圍 (cm)",
    hip: "臀圍 (cm，女性)",
    bodyFat: "估計體脂",
    fatNote:
      "美國海軍方法根據圍度估計體脂。在喉結正下方測量頸部，在肚臍處（男性）或最細處（女性）測量腰部，在最寬處測量臀部（女性）。捲尺位置相差幾毫米，結果就會有明顯變化。",
    fatError: "請檢查測量值：腰圍（女性還需加上臀圍）必須大於頸圍。",
    rangeText: "根據您的身高，BMI 為 18.5 – 24.9 所對應的體重範圍是",
    kg: "kg",
    note: "您輸入的任何內容都不會被儲存或傳送到任何地方；計算在此瀏覽器分頁中進行，關閉分頁後即消失。",
    calculators: "計算器",
  },
  hi: {
    framingTitle: "वयस्कों के लिए सामान्य जानकारी — चिकित्सा सलाह नहीं",
    framing:
      "ये मानक अंकगणितीय सूत्र हैं (WHO BMI श्रेणियाँ, Mifflin-St Jeor, अमेरिकी नौसेना की परिधि विधि)। इनके परिणाम जनसंख्या-स्तर के अनुमान हैं जो किसी व्यक्ति के लिए काफी अलग हो सकते हैं — खिलाड़ी, वृद्ध वयस्क और कई अन्य लोग इन सूत्रों के दायरे से बाहर होते हैं। ये न तो निदान हैं, न आपके स्वास्थ्य का मूल्यांकन हैं, और न ही वजन बढ़ाने या घटाने की सिफारिश हैं। अपने शरीर से जुड़ी किसी भी बात के लिए किसी चिकित्सा पेशेवर से बात करें।",
    profile: "आपका विवरण",
    sex: "लिंग (सूत्रों द्वारा उपयोग किया जाता है)",
    female: "महिला",
    male: "पुरुष",
    age: "आयु",
    height: "ऊँचाई (cm)",
    weight: "वजन (kg)",
    adultsOnly: "ये कैलकुलेटर वयस्कों के लिए हैं: परिणाम देखने के लिए 18 से 120 के बीच की आयु दर्ज करें।",
    tabBmi: "BMI",
    tabEnergy: "BMR और कैलोरी",
    tabFat: "शरीर की वसा (अनुमान)",
    tabRange: "वजन सीमा",
    bmi: "BMI",
    underweight: "कम वजन (18.5 से कम)",
    normal: "सामान्य सीमा (18.5 – 24.9)",
    overweight: "अधिक वजन (25 – 29.9)",
    obese: "मोटापे की सीमा (30 और उससे अधिक)",
    bmr: "मूल चयापचय दर (BMR)",
    tdee: "अनुमानित दैनिक ऊर्जा आवश्यकता (TDEE)",
    activity: "गतिविधि स्तर",
    sedentary: "निष्क्रिय (बहुत कम या कोई व्यायाम नहीं)",
    light: "हल्का (सप्ताह में 1–3 दिन व्यायाम)",
    moderate: "मध्यम (सप्ताह में 3–5 दिन व्यायाम)",
    active: "सक्रिय (सप्ताह में 6–7 दिन व्यायाम)",
    veryActive: "बहुत सक्रिय (शारीरिक काम या कठिन प्रशिक्षण)",
    kcalDay: "kcal / दिन",
    neck: "गर्दन की परिधि (cm)",
    waist: "कमर की परिधि (cm)",
    hip: "कूल्हे की परिधि (cm, महिलाएँ)",
    bodyFat: "अनुमानित शरीर वसा",
    fatNote:
      "अमेरिकी नौसेना विधि परिधियों से शरीर की वसा का अनुमान लगाती है। गर्दन को कंठ के ठीक नीचे, कमर को नाभि पर (पुरुष) या सबसे पतले बिंदु पर (महिलाएँ), और कूल्हों को सबसे चौड़े बिंदु पर (महिलाएँ) मापें। टेप की स्थिति में कुछ मिलीमीटर का अंतर भी परिणाम को स्पष्ट रूप से बदल देता है।",
    fatError: "मापों की जाँच करें: कमर (महिलाओं के लिए कूल्हों सहित) गर्दन से बड़ी होनी चाहिए।",
    rangeText: "आपकी ऊँचाई के लिए, BMI 18.5 – 24.9 के अनुरूप वजन सीमा है",
    kg: "kg",
    note: "आप जो कुछ भी दर्ज करते हैं वह कहीं संग्रहीत या भेजा नहीं जाता; गणनाएँ इसी ब्राउज़र टैब में होती हैं और टैब बंद करते ही समाप्त हो जाती हैं।",
    calculators: "कैलकुलेटर",
  },
  ar: {
    framingTitle: "معلومات عامة للبالغين — ليست نصيحة طبية",
    framing:
      "هذه صيغ حسابية قياسية (فئات BMI لمنظمة الصحة العالمية، Mifflin-St Jeor، طريقة المحيطات للبحرية الأمريكية). نتائجها تقديرات على مستوى السكان قد تكون بعيدة جدًا عن أي فرد — فالرياضيون وكبار السن وكثيرون غيرهم يقعون خارج ما تصفه هذه الصيغ. وهي ليست تشخيصًا ولا تقييمًا لصحتك ولا توصية بزيادة الوزن أو إنقاصه. لأي أمر يتعلق بجسمك، تحدث إلى مختص طبي.",
    profile: "بياناتك",
    sex: "الجنس (تستخدمه الصيغ)",
    female: "أنثى",
    male: "ذكر",
    age: "العمر",
    height: "الطول (cm)",
    weight: "الوزن (kg)",
    adultsOnly: "هذه الحاسبات مخصصة للبالغين: أدخل عمرًا بين 18 و120 لعرض النتائج.",
    tabBmi: "BMI",
    tabEnergy: "BMR والسعرات الحرارية",
    tabFat: "دهون الجسم (تقدير)",
    tabRange: "نطاق الوزن",
    bmi: "BMI",
    underweight: "نقص الوزن (أقل من 18.5)",
    normal: "النطاق الطبيعي (18.5 – 24.9)",
    overweight: "زيادة الوزن (25 – 29.9)",
    obese: "نطاق السمنة (30 فأكثر)",
    bmr: "معدل الأيض الأساسي (BMR)",
    tdee: "الاحتياجات اليومية المقدرة من الطاقة (TDEE)",
    activity: "مستوى النشاط",
    sedentary: "خامل (تمارين قليلة أو معدومة)",
    light: "خفيف (تمارين 1–3 أيام/أسبوع)",
    moderate: "متوسط (تمارين 3–5 أيام/أسبوع)",
    active: "نشط (تمارين 6–7 أيام/أسبوع)",
    veryActive: "نشط جدًا (عمل بدني أو تدريب شاق)",
    kcalDay: "kcal / يوم",
    neck: "محيط الرقبة (cm)",
    waist: "محيط الخصر (cm)",
    hip: "محيط الوركين (cm، للنساء)",
    bodyFat: "دهون الجسم المقدرة",
    fatNote:
      "تقدّر طريقة البحرية الأمريكية دهون الجسم من المحيطات. قِس الرقبة أسفل الحنجرة مباشرة، والخصر عند السرة (للرجال) أو عند أضيق نقطة (للنساء)، والوركين عند أوسع نقطة (للنساء). تغيير موضع الشريط ببضعة مليمترات يغيّر النتيجة بشكل ملحوظ.",
    fatError: "تحقق من القياسات: يجب أن يكون الخصر (مضافًا إليه الوركان للنساء) أكبر من الرقبة.",
    rangeText: "بالنسبة لطولك، نطاق الوزن المقابل لـ BMI من 18.5 – 24.9 هو",
    kg: "kg",
    note: "لا يُحفظ أي شيء تدخله ولا يُرسل إلى أي مكان؛ تتم العمليات الحسابية في علامة تبويب المتصفح هذه وتختفي عند إغلاقها.",
    calculators: "الحاسبات",
  },
  id: {
    framingTitle: "Informasi umum untuk orang dewasa — bukan nasihat medis",
    framing:
      "Ini adalah rumus aritmetika standar (kategori BMI WHO, Mifflin-St Jeor, metode lingkar Angkatan Laut AS). Hasilnya adalah perkiraan tingkat populasi yang bisa jauh berbeda untuk individu mana pun — atlet, lansia, dan banyak orang lain berada di luar cakupan rumus ini. Hasil ini bukan diagnosis, bukan penilaian kesehatan Anda, dan bukan rekomendasi untuk menambah atau mengurangi berat badan. Untuk hal apa pun tentang tubuh Anda sendiri, bicaralah dengan tenaga medis profesional.",
    profile: "Data Anda",
    sex: "Jenis kelamin (digunakan oleh rumus)",
    female: "Perempuan",
    male: "Laki-laki",
    age: "Usia",
    height: "Tinggi badan (cm)",
    weight: "Berat badan (kg)",
    adultsOnly: "Kalkulator ini untuk orang dewasa: masukkan usia antara 18 dan 120 tahun untuk melihat hasil.",
    tabBmi: "BMI",
    tabEnergy: "BMR & kalori",
    tabFat: "Lemak tubuh (perkiraan)",
    tabRange: "Rentang berat badan",
    bmi: "BMI",
    underweight: "Berat badan kurang (di bawah 18.5)",
    normal: "Rentang normal (18.5 – 24.9)",
    overweight: "Berat badan berlebih (25 – 29.9)",
    obese: "Rentang obesitas (30 ke atas)",
    bmr: "Laju metabolisme basal (BMR)",
    tdee: "Perkiraan kebutuhan energi harian (TDEE)",
    activity: "Tingkat aktivitas",
    sedentary: "Tidak aktif (sedikit atau tanpa olahraga)",
    light: "Ringan (olahraga 1–3 hari/minggu)",
    moderate: "Sedang (olahraga 3–5 hari/minggu)",
    active: "Aktif (olahraga 6–7 hari/minggu)",
    veryActive: "Sangat aktif (pekerjaan fisik atau latihan berat)",
    kcalDay: "kcal / hari",
    neck: "Lingkar leher (cm)",
    waist: "Lingkar pinggang (cm)",
    hip: "Lingkar pinggul (cm, perempuan)",
    bodyFat: "Perkiraan lemak tubuh",
    fatNote:
      "Metode Angkatan Laut AS memperkirakan lemak tubuh dari lingkar. Ukur leher tepat di bawah jakun, pinggang setinggi pusar (pria) atau pada titik tersempit (perempuan), dan pinggul pada titik terlebar (perempuan). Perbedaan posisi pita ukur beberapa milimeter saja sudah mengubah hasil secara nyata.",
    fatError: "Periksa pengukuran: pinggang (ditambah pinggul untuk perempuan) harus lebih besar daripada leher.",
    rangeText: "Untuk tinggi badan Anda, rentang berat badan yang sesuai dengan BMI 18.5 – 24.9 adalah",
    kg: "kg",
    note: "Tidak ada yang Anda masukkan yang disimpan atau dikirim ke mana pun; perhitungan berjalan di tab browser ini dan hilang saat Anda menutupnya.",
    calculators: "Kalkulator",
  },
} as const;

type Tab = "bmi" | "energy" | "fat" | "range";

const ACTIVITY: { id: string; factor: number; labelKey: "sedentary" | "light" | "moderate" | "active" | "veryActive" }[] = [
  { id: "sedentary", factor: 1.2, labelKey: "sedentary" },
  { id: "light", factor: 1.375, labelKey: "light" },
  { id: "moderate", factor: 1.55, labelKey: "moderate" },
  { id: "active", factor: 1.725, labelKey: "active" },
  { id: "veryActive", factor: 1.9, labelKey: "veryActive" },
];

function num(value: string): number | null {
  const v = Number(value);
  return value.trim() !== "" && Number.isFinite(v) ? v : null;
}

export default function HealthCalculators({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  const [tab, setTab] = useState<Tab>("bmi");
  const [sex, setSex] = useState<"female" | "male">("female");
  const [ageText, setAgeText] = useState("30");
  const [heightText, setHeightText] = useState("165");
  const [weightText, setWeightText] = useState("60");
  const [activityId, setActivityId] = useState("sedentary");
  const [neckText, setNeckText] = useState("32");
  const [waistText, setWaistText] = useState("75");
  const [hipText, setHipText] = useState("95");

  const age = num(ageText);
  const heightCm = num(heightText);
  const weightKg = num(weightText);
  const ageValid = age !== null && age >= 18 && age <= 120;
  const heightValid = heightCm !== null && heightCm >= 100 && heightCm <= 250;
  const weightValid = weightKg !== null && weightKg >= 25 && weightKg <= 400;
  const inputsValid = ageValid && heightValid && weightValid;

  const bmi = useMemo(() => {
    if (!inputsValid) return null;
    const m = (heightCm as number) / 100;
    return (weightKg as number) / (m * m);
  }, [inputsValid, heightCm, weightKg]);

  const bmiCategory =
    bmi === null
      ? null
      : bmi < 18.5
        ? s.underweight
        : bmi < 25
          ? s.normal
          : bmi < 30
            ? s.overweight
            : s.obese;

  const bmr = useMemo(() => {
    if (!inputsValid) return null;
    const base =
      10 * (weightKg as number) + 6.25 * (heightCm as number) - 5 * (age as number);
    return sex === "male" ? base + 5 : base - 161;
  }, [inputsValid, weightKg, heightCm, age, sex]);

  const activity = ACTIVITY.find((a) => a.id === activityId) ?? ACTIVITY[0];
  const tdee = bmr !== null && activity ? bmr * activity.factor : null;

  const bodyFat = useMemo(() => {
    if (!inputsValid) return { value: null as number | null, error: false };
    const neck = num(neckText);
    const waist = num(waistText);
    const hip = num(hipText);
    const height = heightCm as number;
    if (neck === null || waist === null || neck <= 0 || waist <= 0) {
      return { value: null, error: false };
    }
    if (sex === "male") {
      if (waist <= neck) return { value: null, error: true };
      const density =
        1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(height);
      return { value: 495 / density - 450, error: false };
    }
    if (hip === null || hip <= 0 || waist + hip <= neck) {
      return { value: null, error: true };
    }
    const density =
      1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.221 * Math.log10(height);
    return { value: 495 / density - 450, error: false };
  }, [inputsValid, neckText, waistText, hipText, heightCm, sex]);

  const range = useMemo(() => {
    if (!inputsValid) return null;
    const m = (heightCm as number) / 100;
    return { low: 18.5 * m * m, high: 24.9 * m * m };
  }, [inputsValid, heightCm]);

  const summary: string | null =
    tab === "bmi" && bmi !== null
      ? `${s.height}: ${heightCm}, ${s.weight}: ${weightKg} -> ${s.bmi}: ${bmi.toFixed(1)} · ${bmiCategory}`
      : tab === "energy" && bmr !== null && tdee !== null
        ? `${s.bmr}: ${Math.round(bmr).toLocaleString()} ${s.kcalDay}\n${s.tdee}: ${Math.round(tdee).toLocaleString()} ${s.kcalDay}`
        : tab === "fat" && bodyFat.value !== null
          ? `${s.bodyFat}: ${bodyFat.value.toFixed(1)}%`
          : tab === "range" && range !== null
            ? `${s.rangeText} ${range.low.toFixed(1)} – ${range.high.toFixed(1)} ${s.kg}`
            : null;

  const tabs: { id: Tab; label: string }[] = [
    { id: "bmi", label: s.tabBmi },
    { id: "energy", label: s.tabEnergy },
    { id: "fat", label: s.tabFat },
    { id: "range", label: s.tabRange },
  ];

  const numberField = (
    id: string,
    label: string,
    value: string,
    set: (v: string) => void,
  ) => (
    <div>
      <label className="yt-label" htmlFor={id}>{label}</label>
      <input
        id={id}
        type="number"
        className="yt-input"
        value={value}
        onChange={(e) => set(e.target.value)}
      />
    </div>
  );

  return (
    <div className="yt-tool-panel">
      <div className="yt-card" style={{ padding: "12px 14px", borderLeft: "4px solid #dc2626" }}>
        <strong>{s.framingTitle}</strong>
        <p style={{ margin: "6px 0 0" }}>{s.framing}</p>
      </div>

      <h3>{s.profile}</h3>
      <div style={{ display: "grid", gap: "12px", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))" }}>
        <div>
          <label className="yt-label" htmlFor="yt-health-sex">{s.sex}</label>
          <select
            id="yt-health-sex"
            className="yt-select"
            value={sex}
            onChange={(e) => setSex(e.target.value as "female" | "male")}
          >
            <option value="female">{s.female}</option>
            <option value="male">{s.male}</option>
          </select>
        </div>
        {numberField("yt-health-age", s.age, ageText, setAgeText)}
        {numberField("yt-health-height", s.height, heightText, setHeightText)}
        {numberField("yt-health-weight", s.weight, weightText, setWeightText)}
      </div>
      {!ageValid && (
        <p className="yt-error" role="alert" style={{ marginTop: "10px" }}>{s.adultsOnly}</p>
      )}

      <div className="yt-row" role="tablist" aria-label={s.calculators} style={{ marginTop: "18px" }}>
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`yt-btn ${tab === t.id ? "yt-btn-primary" : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ marginTop: "14px" }} aria-live="polite">
        {tab === "bmi" && (
          bmi !== null ? (
            <p style={{ fontSize: "1.15rem" }}>
              {s.bmi}: <strong>{bmi.toFixed(1)}</strong> · {bmiCategory}
            </p>
          ) : (
            <p className="yt-muted">—</p>
          )
        )}
        {tab === "energy" && (
          <div>
            <div style={{ maxWidth: "320px", marginBottom: "10px" }}>
              <label className="yt-label" htmlFor="yt-health-activity">{s.activity}</label>
              <select
                id="yt-health-activity"
                className="yt-select"
                value={activityId}
                onChange={(e) => setActivityId(e.target.value)}
              >
                {ACTIVITY.map((a) => (
                  <option key={a.id} value={a.id}>{s[a.labelKey]}</option>
                ))}
              </select>
            </div>
            {bmr !== null && tdee !== null ? (
              <>
                <p style={{ fontSize: "1.15rem" }}>
                  {s.bmr}: <strong>{Math.round(bmr).toLocaleString()}</strong> {s.kcalDay}
                </p>
                <p style={{ fontSize: "1.15rem" }}>
                  {s.tdee}: <strong>{Math.round(tdee).toLocaleString()}</strong> {s.kcalDay}
                </p>
              </>
            ) : (
              <p className="yt-muted">—</p>
            )}
          </div>
        )}
        {tab === "fat" && (
          <div>
            <div style={{ display: "grid", gap: "12px", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", maxWidth: "560px" }}>
              {numberField("yt-health-neck", s.neck, neckText, setNeckText)}
              {numberField("yt-health-waist", s.waist, waistText, setWaistText)}
              {sex === "female" && numberField("yt-health-hip", s.hip, hipText, setHipText)}
            </div>
            {bodyFat.error ? (
              <p className="yt-error" role="alert" style={{ marginTop: "10px" }}>{s.fatError}</p>
            ) : bodyFat.value !== null ? (
              <p style={{ fontSize: "1.15rem", marginTop: "10px" }}>
                {s.bodyFat}: <strong>{bodyFat.value.toFixed(1)}%</strong>
              </p>
            ) : (
              <p className="yt-muted" style={{ marginTop: "10px" }}>—</p>
            )}
            <p className="yt-muted">{s.fatNote}</p>
          </div>
        )}
        {tab === "range" && (
          range !== null ? (
            <p style={{ fontSize: "1.15rem" }}>
              {s.rangeText}{" "}
              <strong>
                {range.low.toFixed(1)} – {range.high.toFixed(1)} {s.kg}
              </strong>
            </p>
          ) : (
            <p className="yt-muted">—</p>
          )
        )}
      </div>
      {summary !== null && (
        <div style={{ marginTop: "10px" }}>
          <CopyButton locale={locale} text={summary} />
        </div>
      )}
      <p className="yt-muted" style={{ marginTop: "14px" }}>{s.note}</p>
    </div>
  );
}
