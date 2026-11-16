import { useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";
import {
  bmiCategory,
  bmiValue,
  healthyWeightRangeKg,
  imperialToMetric,
  isPlausibleMetric,
  type BmiCategory,
} from "../lib/bmi";

interface BmiStrings {
  framingTitle: string;
  framing: string;
  age: string;
  height: string;
  weight: string;
  underweight: string;
  normal: string;
  overweight: string;
  obese: string;
  units: string;
  metric: string;
  imperial: string;
  feet: string;
  inches: string;
  category: string;
  healthyRange: (lo: string, hi: string, u: string) => string;
}

// The framing and category wording intentionally matches the Health
// Calculators bundle verbatim, so the adults-only framing and the WHO
// category names read identically on both pages.
const STR: Record<Locale, BmiStrings> = {
  en: {
    framingTitle: "General information for adults — not medical advice",
    framing: "These are standard arithmetic formulas (WHO BMI categories, Mifflin-St Jeor, the US Navy circumference method). Their results are population-level estimates that can be far off for any individual — athletes, older adults and many others fall outside what these formulas describe. They are not a diagnosis, an assessment of your health, or a recommendation to gain or lose weight. For anything about your own body, talk to a medical professional.",
    age: "Age",
    height: "Height (cm)",
    weight: "Weight (kg)",
    underweight: "Underweight (below 18.5)",
    normal: "Normal range (18.5 – 24.9)",
    overweight: "Overweight (25 – 29.9)",
    obese: "Obese range (30 and above)",
    units: "Units",
    metric: "Metric",
    imperial: "Imperial",
    feet: "ft",
    inches: "in",
    category: "Category",
    healthyRange: (lo: string, hi: string, u: string) => `For your height, a BMI of 18.5–24.9 corresponds to ${lo}–${hi} ${u}.`,
  },
  ja: {
    framingTitle: "成人向けの一般情報であり、医療アドバイスではありません",
    framing: "これらは標準的な計算式（WHO の BMI 区分、Mifflin-St Jeor 式、米海軍の周囲径法）による算出です。結果は集団レベルの推定であり、個人では大きく外れることがあります。アスリートや高齢者など、これらの式が想定しない人も多くいます。診断でも健康状態の評価でもなく、体重を増やす・減らすことの推奨でもありません。自分の体については医療の専門家に相談してください。",
    age: "年齢",
    height: "身長（cm）",
    weight: "体重（kg）",
    underweight: "低体重（18.5未満）",
    normal: "普通体重（18.5 – 24.9）",
    overweight: "過体重（25 – 29.9）",
    obese: "肥満（30以上）",
    units: "単位",
    metric: "メートル法",
    imperial: "ヤード・ポンド法",
    feet: "フィート",
    inches: "インチ",
    category: "区分",
    healthyRange: (lo: string, hi: string, u: string) => `あなたの身長では、BMI 18.5〜24.9に対応する体重は ${lo}〜${hi} ${u} です。`,
  },
  es: {
    framingTitle: "Información general para adultos — no es consejo médico",
    framing: "Se trata de fórmulas aritméticas estándar (categorías de BMI de la OMS, Mifflin-St Jeor, el método de circunferencias de la Marina de EE. UU.). Sus resultados son estimaciones a nivel poblacional que pueden desviarse mucho en una persona concreta: deportistas, adultos mayores y muchas otras personas quedan fuera de lo que describen estas fórmulas. No son un diagnóstico, ni una evaluación de tu salud, ni una recomendación para ganar o perder peso. Para cualquier cuestión sobre tu propio cuerpo, consulta a un profesional médico.",
    age: "Edad",
    height: "Altura (cm)",
    weight: "Peso (kg)",
    underweight: "Peso bajo (menos de 18.5)",
    normal: "Rango normal (18.5 – 24.9)",
    overweight: "Sobrepeso (25 – 29.9)",
    obese: "Rango de obesidad (30 o más)",
    units: "Unidades",
    metric: "Métrico",
    imperial: "Imperial",
    feet: "pies",
    inches: "pulgadas",
    category: "Categoría",
    healthyRange: (lo: string, hi: string, u: string) => `Para tu estatura, un IMC de 18,5–24,9 corresponde a ${lo}–${hi} ${u}.`,
  },
  fr: {
    framingTitle: "Informations générales pour adultes — pas un avis médical",
    framing: "Il s'agit de formules arithmétiques standard (catégories BMI de l'OMS, Mifflin-St Jeor, méthode des circonférences de la marine américaine). Leurs résultats sont des estimations à l'échelle de la population qui peuvent être très éloignées pour un individu donné — les sportifs, les personnes âgées et bien d'autres ne correspondent pas à ce que décrivent ces formules. Ce ne sont ni un diagnostic, ni une évaluation de votre santé, ni une recommandation de prendre ou de perdre du poids. Pour toute question concernant votre propre corps, adressez-vous à un professionnel de santé.",
    age: "Âge",
    height: "Taille (cm)",
    weight: "Poids (kg)",
    underweight: "Insuffisance pondérale (moins de 18.5)",
    normal: "Plage normale (18.5 – 24.9)",
    overweight: "Surpoids (25 – 29.9)",
    obese: "Plage d'obésité (30 et plus)",
    units: "Unités",
    metric: "Métrique",
    imperial: "Impérial",
    feet: "pieds",
    inches: "pouces",
    category: "Catégorie",
    healthyRange: (lo: string, hi: string, u: string) => `Pour votre taille, un IMC de 18,5–24,9 correspond à ${lo}–${hi} ${u}.`,
  },
  de: {
    framingTitle: "Allgemeine Informationen für Erwachsene — keine medizinische Beratung",
    framing: "Dies sind standardmäßige Rechenformeln (WHO-BMI-Kategorien, Mifflin-St Jeor, die Umfangsmethode der US Navy). Ihre Ergebnisse sind Schätzungen auf Bevölkerungsebene, die für eine einzelne Person stark abweichen können — Sportler, ältere Menschen und viele andere fallen nicht unter das, was diese Formeln beschreiben. Sie sind keine Diagnose, keine Bewertung Ihrer Gesundheit und keine Empfehlung, zu- oder abzunehmen. Wenden Sie sich bei Fragen zu Ihrem eigenen Körper an eine medizinische Fachkraft.",
    age: "Alter",
    height: "Körpergröße (cm)",
    weight: "Gewicht (kg)",
    underweight: "Untergewicht (unter 18.5)",
    normal: "Normalbereich (18.5 – 24.9)",
    overweight: "Übergewicht (25 – 29.9)",
    obese: "Adipositas-Bereich (30 und darüber)",
    units: "Einheiten",
    metric: "Metrisch",
    imperial: "Imperial",
    feet: "Fuß",
    inches: "Zoll",
    category: "Kategorie",
    healthyRange: (lo: string, hi: string, u: string) => `Bei Ihrer Größe entspricht ein BMI von 18,5–24,9 einem Gewicht von ${lo}–${hi} ${u}.`,
  },
  "pt-BR": {
    framingTitle: "Informações gerais para adultos — não é orientação médica",
    framing: "Estas são fórmulas aritméticas padrão (categorias de BMI da OMS, Mifflin-St Jeor, método de circunferências da Marinha dos EUA). Seus resultados são estimativas em nível populacional que podem ficar bem distantes para uma pessoa específica — atletas, idosos e muitas outras pessoas estão fora do que essas fórmulas descrevem. Não são um diagnóstico, nem uma avaliação da sua saúde, nem uma recomendação para ganhar ou perder peso. Para qualquer assunto sobre o seu próprio corpo, fale com um profissional de saúde.",
    age: "Idade",
    height: "Altura (cm)",
    weight: "Peso (kg)",
    underweight: "Abaixo do peso (abaixo de 18.5)",
    normal: "Faixa normal (18.5 – 24.9)",
    overweight: "Sobrepeso (25 – 29.9)",
    obese: "Faixa de obesidade (30 ou mais)",
    units: "Unidades",
    metric: "Métrico",
    imperial: "Imperial",
    feet: "pés",
    inches: "polegadas",
    category: "Categoria",
    healthyRange: (lo: string, hi: string, u: string) => `Para a sua altura, um IMC de 18,5–24,9 corresponde a ${lo}–${hi} ${u}.`,
  },
  ko: {
    framingTitle: "성인용 일반 정보 — 의료 조언이 아닙니다",
    framing: "이 계산기는 표준 산술 공식(WHO BMI 분류, Mifflin-St Jeor, 미 해군 둘레 측정법)을 사용합니다. 그 결과는 집단 수준의 추정치로, 개인에게는 크게 벗어날 수 있습니다. 운동선수, 고령자 등 많은 사람이 이 공식이 설명하는 범위에 해당하지 않습니다. 이는 진단도, 건강 상태 평가도, 체중을 늘리거나 줄이라는 권고도 아닙니다. 자신의 몸에 관한 사항은 의료 전문가와 상담하세요.",
    age: "나이",
    height: "키 (cm)",
    weight: "몸무게 (kg)",
    underweight: "저체중 (18.5 미만)",
    normal: "정상 범위 (18.5 – 24.9)",
    overweight: "과체중 (25 – 29.9)",
    obese: "비만 범위 (30 이상)",
    units: "단위",
    metric: "미터법",
    imperial: "야드파운드법",
    feet: "피트",
    inches: "인치",
    category: "분류",
    healthyRange: (lo: string, hi: string, u: string) => `당신의 키에서는 BMI 18.5~24.9에 해당하는 몸무게가 ${lo}~${hi} ${u}입니다.`,
  },
  "zh-Hans": {
    framingTitle: "面向成人的一般信息 — 并非医疗建议",
    framing: "这些是标准算术公式（WHO BMI 分类、Mifflin-St Jeor 公式、美国海军围度法）。其结果是人群层面的估计值，对任何个人都可能偏差很大——运动员、老年人以及许多其他人都不在这些公式所描述的范围内。它们不是诊断，不是健康评估，也不是增重或减重的建议。有关您自身身体的任何问题，请咨询医疗专业人员。",
    age: "年龄",
    height: "身高 (cm)",
    weight: "体重 (kg)",
    underweight: "体重过轻（低于 18.5）",
    normal: "正常范围（18.5 – 24.9）",
    overweight: "超重（25 – 29.9）",
    obese: "肥胖范围（30 及以上）",
    units: "单位",
    metric: "公制",
    imperial: "英制",
    feet: "英尺",
    inches: "英寸",
    category: "分类",
    healthyRange: (lo: string, hi: string, u: string) => `以你的身高，BMI 18.5–24.9 对应的体重是 ${lo}–${hi} ${u}。`,
  },
  "zh-Hant": {
    framingTitle: "給成人的一般資訊 — 並非醫療建議",
    framing: "這些是標準算術公式（WHO BMI 分類、Mifflin-St Jeor 公式、美國海軍圍度法）。其結果是群體層面的估計值，對任何個人都可能偏差很大——運動員、年長者以及許多其他人都不在這些公式所描述的範圍內。它們不是診斷，不是健康評估，也不是增重或減重的建議。有關您自身身體的任何問題，請諮詢醫療專業人員。",
    age: "年齡",
    height: "身高 (cm)",
    weight: "體重 (kg)",
    underweight: "體重過輕（低於 18.5）",
    normal: "正常範圍（18.5 – 24.9）",
    overweight: "過重（25 – 29.9）",
    obese: "肥胖範圍（30 及以上）",
    units: "單位",
    metric: "公制",
    imperial: "英制",
    feet: "英尺",
    inches: "英寸",
    category: "分類",
    healthyRange: (lo: string, hi: string, u: string) => `以你的身高，BMI 18.5–24.9 對應的體重是 ${lo}–${hi} ${u}。`,
  },
  hi: {
    framingTitle: "वयस्कों के लिए सामान्य जानकारी — चिकित्सा सलाह नहीं",
    framing: "ये मानक अंकगणितीय सूत्र हैं (WHO BMI श्रेणियाँ, Mifflin-St Jeor, अमेरिकी नौसेना की परिधि विधि)। इनके परिणाम जनसंख्या-स्तर के अनुमान हैं जो किसी व्यक्ति के लिए काफी अलग हो सकते हैं — खिलाड़ी, वृद्ध वयस्क और कई अन्य लोग इन सूत्रों के दायरे से बाहर होते हैं। ये न तो निदान हैं, न आपके स्वास्थ्य का मूल्यांकन हैं, और न ही वजन बढ़ाने या घटाने की सिफारिश हैं। अपने शरीर से जुड़ी किसी भी बात के लिए किसी चिकित्सा पेशेवर से बात करें।",
    age: "आयु",
    height: "ऊँचाई (cm)",
    weight: "वजन (kg)",
    underweight: "कम वजन (18.5 से कम)",
    normal: "सामान्य सीमा (18.5 – 24.9)",
    overweight: "अधिक वजन (25 – 29.9)",
    obese: "मोटापे की सीमा (30 और उससे अधिक)",
    units: "इकाइयाँ",
    metric: "मीट्रिक",
    imperial: "इंपीरियल",
    feet: "फ़ुट",
    inches: "इंच",
    category: "श्रेणी",
    healthyRange: (lo: string, hi: string, u: string) => `आपकी लंबाई के लिए, 18.5–24.9 का BMI ${lo}–${hi} ${u} वज़न के अनुरूप है।`,
  },
  ar: {
    framingTitle: "معلومات عامة للبالغين — ليست نصيحة طبية",
    framing: "هذه صيغ حسابية قياسية (فئات BMI لمنظمة الصحة العالمية، Mifflin-St Jeor، طريقة المحيطات للبحرية الأمريكية). نتائجها تقديرات على مستوى السكان قد تكون بعيدة جدًا عن أي فرد — فالرياضيون وكبار السن وكثيرون غيرهم يقعون خارج ما تصفه هذه الصيغ. وهي ليست تشخيصًا ولا تقييمًا لصحتك ولا توصية بزيادة الوزن أو إنقاصه. لأي أمر يتعلق بجسمك، تحدث إلى مختص طبي.",
    age: "العمر",
    height: "الطول (cm)",
    weight: "الوزن (kg)",
    underweight: "نقص الوزن (أقل من 18.5)",
    normal: "النطاق الطبيعي (18.5 – 24.9)",
    overweight: "زيادة الوزن (25 – 29.9)",
    obese: "نطاق السمنة (30 فأكثر)",
    units: "الوحدات",
    metric: "متري",
    imperial: "إمبراطوري",
    feet: "قدم",
    inches: "بوصة",
    category: "الفئة",
    healthyRange: (lo: string, hi: string, u: string) => `بالنسبة لطولك، يقابل مؤشر كتلة جسم 18.5–24.9 وزنًا قدره ${lo}–${hi} ${u}.`,
  },
  id: {
    framingTitle: "Informasi umum untuk orang dewasa — bukan nasihat medis",
    framing: "Ini adalah rumus aritmetika standar (kategori BMI WHO, Mifflin-St Jeor, metode lingkar Angkatan Laut AS). Hasilnya adalah perkiraan tingkat populasi yang bisa jauh berbeda untuk individu mana pun — atlet, lansia, dan banyak orang lain berada di luar cakupan rumus ini. Hasil ini bukan diagnosis, bukan penilaian kesehatan Anda, dan bukan rekomendasi untuk menambah atau mengurangi berat badan. Untuk hal apa pun tentang tubuh Anda sendiri, bicaralah dengan tenaga medis profesional.",
    age: "Usia",
    height: "Tinggi badan (cm)",
    weight: "Berat badan (kg)",
    underweight: "Berat badan kurang (di bawah 18.5)",
    normal: "Rentang normal (18.5 – 24.9)",
    overweight: "Berat badan berlebih (25 – 29.9)",
    obese: "Rentang obesitas (30 ke atas)",
    units: "Satuan",
    metric: "Metrik",
    imperial: "Imperial",
    feet: "kaki",
    inches: "inci",
    category: "Kategori",
    healthyRange: (lo: string, hi: string, u: string) => `Untuk tinggi Anda, BMI 18,5–24,9 setara dengan berat ${lo}–${hi} ${u}.`,
  }
};

export default function BmiCalculator({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [units, setUnits] = useState<"metric" | "imperial">("metric");
  const [age, setAge] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [heightFt, setHeightFt] = useState("");
  const [heightIn, setHeightIn] = useState("");
  const [weightLb, setWeightLb] = useState("");

  const metric = useMemo(() => {
    if (units === "metric") {
      return { heightCm: parseFloat(heightCm), weightKg: parseFloat(weightKg) };
    }
    return imperialToMetric(parseFloat(weightLb), parseFloat(heightFt), parseFloat(heightIn));
  }, [units, heightCm, weightKg, heightFt, heightIn, weightLb]);

  const ageN = parseFloat(age);
  const valid =
    ageN >= 18 && ageN <= 120 && isPlausibleMetric(metric.heightCm, metric.weightKg);
  const bmi = valid ? bmiValue(metric.weightKg, metric.heightCm) : null;
  const category: BmiCategory | null = bmi !== null ? bmiCategory(bmi) : null;
  const range = valid ? healthyWeightRangeKg(metric.heightCm) : null;
  const rangeText =
    range === null
      ? null
      : units === "metric"
        ? s.healthyRange(range.low.toFixed(1), range.high.toFixed(1), "kg")
        : s.healthyRange(
            (range.low / 0.45359237).toFixed(1),
            (range.high / 0.45359237).toFixed(1),
            "lb",
          );
  const categoryName =
    category === null
      ? ""
      : category === "underweight"
        ? s.underweight
        : category === "normal"
          ? s.normal
          : category === "overweight"
            ? s.overweight
            : s.obese;
  // The shared height/weight labels already carry "(cm)" / "(kg)"; strip
  // the unit suffix to compose the imperial labels.
  const heightBase = s.height.replace(/\s*[（(][^）)]*[）)]\s*$/, "");
  const weightBase = s.weight.replace(/\s*[（(][^）)]*[）)]\s*$/, "");
  const summary =
    bmi !== null && rangeText !== null
      ? `BMI ${bmi.toFixed(1)} — ${s.category}: ${categoryName}. ${rangeText}`
      : "";

  return (
    <div>
      <div className="yt-card" style={{ marginBottom: "16px" }}>
        <strong>{s.framingTitle}</strong>
        <p className="yt-muted" style={{ marginTop: "6px" }}>{s.framing}</p>
      </div>

      <div className="yt-row" style={{ alignItems: "end" }}>
        <div>
          <label className="yt-label" htmlFor="bmi-units">{s.units}</label>
          <select
            id="bmi-units"
            className="yt-select"
            value={units}
            onChange={(e) => setUnits(e.target.value as "metric" | "imperial")}
          >
            <option value="metric">{s.metric}</option>
            <option value="imperial">{s.imperial}</option>
          </select>
        </div>
        <div>
          <label className="yt-label" htmlFor="bmi-age">{s.age}</label>
          <input
            id="bmi-age"
            className="yt-input"
            type="number"
            min={18}
            max={120}
            value={age}
            onChange={(e) => setAge(e.target.value)}
          />
        </div>
      </div>

      {units === "metric" ? (
        <div className="yt-row" style={{ marginTop: "12px", alignItems: "end" }}>
          <div>
            <label className="yt-label" htmlFor="bmi-height-cm">{s.height}</label>
            <input
              id="bmi-height-cm"
              className="yt-input"
              type="number"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
            />
          </div>
          <div>
            <label className="yt-label" htmlFor="bmi-weight-kg">{s.weight}</label>
            <input
              id="bmi-weight-kg"
              className="yt-input"
              type="number"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
            />
          </div>
        </div>
      ) : (
        <div className="yt-row" style={{ marginTop: "12px", alignItems: "end" }}>
          <div>
            <label className="yt-label" htmlFor="bmi-height-ft">{heightBase} ({s.feet})</label>
            <input
              id="bmi-height-ft"
              className="yt-input"
              type="number"
              value={heightFt}
              onChange={(e) => setHeightFt(e.target.value)}
            />
          </div>
          <div>
            <label className="yt-label" htmlFor="bmi-height-in">({s.inches})</label>
            <input
              id="bmi-height-in"
              className="yt-input"
              type="number"
              value={heightIn}
              onChange={(e) => setHeightIn(e.target.value)}
            />
          </div>
          <div>
            <label className="yt-label" htmlFor="bmi-weight-lb">{weightBase} (lb)</label>
            <input
              id="bmi-weight-lb"
              className="yt-input"
              type="number"
              value={weightLb}
              onChange={(e) => setWeightLb(e.target.value)}
            />
          </div>
        </div>
      )}

      {bmi !== null && rangeText !== null && (
        <div style={{ marginTop: "16px" }}>
          <p style={{ fontSize: "2rem", fontWeight: 700 }}>{bmi.toFixed(1)}</p>
          <p>
            {s.category}: {categoryName}
          </p>
          <p className="yt-muted">{rangeText}</p>
          <div className="yt-row" style={{ marginTop: "8px" }}>
            <CopyButton locale={locale} text={summary} />
          </div>
        </div>
      )}
    </div>
  );
}
