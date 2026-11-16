import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";

const STORAGE_KEY = "yt-gpa-calculator";

type ScaleId = "us" | "jp";

interface GradeOption {
  label: string;
  points: number;
}

const SCALES: Record<ScaleId, GradeOption[]> = {
  us: [
    { label: "A", points: 4.0 },
    { label: "A-", points: 3.7 },
    { label: "B+", points: 3.3 },
    { label: "B", points: 3.0 },
    { label: "B-", points: 2.7 },
    { label: "C+", points: 2.3 },
    { label: "C", points: 2.0 },
    { label: "C-", points: 1.7 },
    { label: "D+", points: 1.3 },
    { label: "D", points: 1.0 },
    { label: "F", points: 0 },
  ],
  jp: [
    { label: "秀 (S)", points: 4 },
    { label: "優 (A)", points: 3 },
    { label: "良 (B)", points: 2 },
    { label: "可 (C)", points: 1 },
    { label: "不可 (F)", points: 0 },
  ],
};

const JP_GRADE_LABELS: Record<string, string[]> = {
  en: ["秀 (S)", "優 (A)", "良 (B)", "可 (C)", "不可 (F)"],
  ja: ["秀 (S)", "優 (A)", "良 (B)", "可 (C)", "不可 (F)"],
  es: ["Sobresaliente (S)", "Superior (A)", "Bueno (B)", "Aprobado (C)", "Reprobado (F)"],
  fr: ["Excellent (S)", "Supérieur (A)", "Bien (B)", "Passable (C)", "Échec (F)"],
  de: ["Ausgezeichnet (S)", "Gut (A)", "Befriedigend (B)", "Ausreichend (C)", "Nicht bestanden (F)"],
  "pt-BR": ["Excelente (S)", "Superior (A)", "Bom (B)", "Aprovado (C)", "Reprovado (F)"],
  ko: ["수 (S)", "우 (A)", "양 (B)", "가 (C)", "불가 (F)"],
  "zh-Hans": ["秀 (S)", "优 (A)", "良 (B)", "可 (C)", "不可 (F)"],
  "zh-Hant": ["秀 (S)", "優 (A)", "良 (B)", "可 (C)", "不可 (F)"],
  hi: ["उत्कृष्ट (S)", "श्रेष्ठ (A)", "अच्छा (B)", "उत्तीर्ण (C)", "अनुत्तीर्ण (F)"],
  ar: ["ممتاز (S)", "جيد جدًا (A)", "جيد (B)", "مقبول (C)", "راسب (F)"],
  id: ["Istimewa (S)", "Unggul (A)", "Baik (B)", "Lulus (C)", "Gagal (F)"],
};

interface Row {
  id: string;
  course: string;
  gradeIndex: number;
  credits: string;
}

const STR = {
  en: {
    scale: "Grade scale",
    scaleUs: "US letter grades (4.0)",
    scaleJp: "Japanese grades （秀・優・良・可）",
    course: "Course (optional)",
    grade: "Grade",
    credits: "Credits",
    remove: "Remove",
    addRow: "Add course",
    gpa: "GPA",
    totalCredits: "Total credits",
    countedCredits: "Credits counted",
    empty: "Add at least one course with credits above 0 to compute a GPA.",
    invalidCredits: "Rows with invalid credits are ignored.",
    clear: "Clear all",
    note: "Grades with 0 credits are excluded from both totals.",
  },
  ja: {
    scale: "成績スケール",
    scaleUs: "米国式レターグレード（4.0）",
    scaleJp: "日本の成績（秀・優・良・可）",
    course: "科目名（任意）",
    grade: "成績",
    credits: "単位数",
    remove: "削除",
    addRow: "科目を追加",
    gpa: "GPA",
    totalCredits: "合計単位数",
    countedCredits: "計算対象の単位数",
    empty: "単位数が0より大きい科目を1つ以上追加するとGPAを計算します。",
    invalidCredits: "単位数が不正な行は無視されます。",
    clear: "すべて消去",
    note: "単位数0の成績はどちらの合計にも含まれません。",
  },
  es: {
    scale: "Escala de calificaciones",
    scaleUs: "Calificaciones con letras de EE. UU. (4.0)",
    scaleJp: "Calificaciones japonesas （秀・優・良・可）",
    course: "Asignatura (opcional)",
    grade: "Calificación",
    credits: "Créditos",
    remove: "Eliminar",
    addRow: "Añadir asignatura",
    gpa: "GPA",
    totalCredits: "Créditos totales",
    countedCredits: "Créditos contabilizados",
    empty: "Añade al menos una asignatura con créditos superiores a 0 para calcular un GPA.",
    invalidCredits: "Las filas con créditos no válidos se ignoran.",
    clear: "Borrar todo",
    note: "Las calificaciones con 0 créditos se excluyen de ambos totales.",
  },
  fr: {
    scale: "Barème de notes",
    scaleUs: "Notes en lettres américaines (4.0)",
    scaleJp: "Notes japonaises （秀・優・良・可）",
    course: "Matière (facultatif)",
    grade: "Note",
    credits: "Crédits",
    remove: "Supprimer",
    addRow: "Ajouter une matière",
    gpa: "GPA",
    totalCredits: "Crédits au total",
    countedCredits: "Crédits comptabilisés",
    empty: "Ajoutez au moins une matière avec des crédits supérieurs à 0 pour calculer un GPA.",
    invalidCredits: "Les lignes avec des crédits invalides sont ignorées.",
    clear: "Tout effacer",
    note: "Les notes avec 0 crédit sont exclues des deux totaux.",
  },
  de: {
    scale: "Notenskala",
    scaleUs: "US-Buchstabennoten (4.0)",
    scaleJp: "Japanische Noten （秀・優・良・可）",
    course: "Kurs (optional)",
    grade: "Note",
    credits: "Credits",
    remove: "Entfernen",
    addRow: "Kurs hinzufügen",
    gpa: "GPA",
    totalCredits: "Credits insgesamt",
    countedCredits: "Gezählte Credits",
    empty: "Füge mindestens einen Kurs mit mehr als 0 Credits hinzu, um einen GPA zu berechnen.",
    invalidCredits: "Zeilen mit ungültigen Credits werden ignoriert.",
    clear: "Alles löschen",
    note: "Noten mit 0 Credits werden in beiden Summen ausgeschlossen.",
  },
  "pt-BR": {
    scale: "Escala de notas",
    scaleUs: "Notas em letras dos EUA (4.0)",
    scaleJp: "Notas japonesas （秀・優・良・可）",
    course: "Disciplina (opcional)",
    grade: "Nota",
    credits: "Créditos",
    remove: "Remover",
    addRow: "Adicionar disciplina",
    gpa: "GPA",
    totalCredits: "Total de créditos",
    countedCredits: "Créditos contabilizados",
    empty: "Adicione pelo menos uma disciplina com créditos acima de 0 para calcular um GPA.",
    invalidCredits: "Linhas com créditos inválidos são ignoradas.",
    clear: "Limpar tudo",
    note: "Notas com 0 créditos são excluídas de ambos os totais.",
  },
  ko: {
    scale: "성적 척도",
    scaleUs: "미국식 문자 등급 (4.0)",
    scaleJp: "일본 성적 （秀・優・良・可）",
    course: "과목명 (선택)",
    grade: "성적",
    credits: "학점",
    remove: "삭제",
    addRow: "과목 추가",
    gpa: "GPA",
    totalCredits: "전체 학점",
    countedCredits: "계산 대상 학점",
    empty: "GPA를 계산하려면 학점이 0보다 큰 과목을 하나 이상 추가하세요.",
    invalidCredits: "학점이 잘못된 행은 무시됩니다.",
    clear: "모두 지우기",
    note: "학점이 0인 성적은 두 합계 모두에서 제외됩니다.",
  },
  "zh-Hans": {
    scale: "成绩等级体系",
    scaleUs: "美国字母等级 (4.0)",
    scaleJp: "日本成绩 （秀・優・良・可）",
    course: "课程（可选）",
    grade: "成绩",
    credits: "学分",
    remove: "删除",
    addRow: "添加课程",
    gpa: "GPA",
    totalCredits: "总学分",
    countedCredits: "计入学分",
    empty: "至少添加一门学分大于 0 的课程即可计算 GPA。",
    invalidCredits: "学分无效的行将被忽略。",
    clear: "全部清除",
    note: "学分为 0 的成绩不计入任一总计。",
  },
  "zh-Hant": {
    scale: "成績等級體系",
    scaleUs: "美國字母等級 (4.0)",
    scaleJp: "日本成績 （秀・優・良・可）",
    course: "課程（可選）",
    grade: "成績",
    credits: "學分",
    remove: "刪除",
    addRow: "新增課程",
    gpa: "GPA",
    totalCredits: "總學分",
    countedCredits: "計入學分",
    empty: "至少新增一門學分大於 0 的課程即可計算 GPA。",
    invalidCredits: "學分無效的行將被忽略。",
    clear: "全部清除",
    note: "學分為 0 的成績不計入任一總計。",
  },
  hi: {
    scale: "ग्रेड स्केल",
    scaleUs: "अमेरिकी अक्षर ग्रेड (4.0)",
    scaleJp: "जापानी ग्रेड （秀・優・良・可）",
    course: "पाठ्यक्रम (वैकल्पिक)",
    grade: "ग्रेड",
    credits: "क्रेडिट",
    remove: "हटाएँ",
    addRow: "पाठ्यक्रम जोड़ें",
    gpa: "GPA",
    totalCredits: "कुल क्रेडिट",
    countedCredits: "गिने गए क्रेडिट",
    empty: "GPA की गणना के लिए 0 से अधिक क्रेडिट वाला कम से कम एक पाठ्यक्रम जोड़ें।",
    invalidCredits: "अमान्य क्रेडिट वाली पंक्तियों को अनदेखा किया जाता है।",
    clear: "सब साफ़ करें",
    note: "0 क्रेडिट वाले ग्रेड दोनों योगों से बाहर रखे जाते हैं।",
  },
  ar: {
    scale: "مقياس الدرجات",
    scaleUs: "الدرجات الحرفية الأمريكية (4.0)",
    scaleJp: "الدرجات اليابانية （秀・優・良・可）",
    course: "المقرر (اختياري)",
    grade: "الدرجة",
    credits: "الساعات المعتمدة",
    remove: "إزالة",
    addRow: "إضافة مقرر",
    gpa: "المعدل التراكمي GPA",
    totalCredits: "إجمالي الساعات",
    countedCredits: "الساعات المحتسبة",
    empty: "أضف مقررًا واحدًا على الأقل بساعات أكبر من 0 لحساب المعدل.",
    invalidCredits: "يتم تجاهل الصفوف ذات الساعات غير الصالحة.",
    clear: "مسح الكل",
    note: "تُستبعد الدرجات ذات 0 ساعة من كلا الإجماليين.",
  },
  id: {
    scale: "Skala nilai",
    scaleUs: "Nilai huruf AS (4.0)",
    scaleJp: "Nilai Jepang （秀・優・良・可）",
    course: "Mata kuliah (opsional)",
    grade: "Nilai",
    credits: "SKS",
    remove: "Hapus",
    addRow: "Tambah mata kuliah",
    gpa: "IPK",
    totalCredits: "Total SKS",
    countedCredits: "SKS yang dihitung",
    empty: "Tambahkan setidaknya satu mata kuliah dengan SKS di atas 0 untuk menghitung IPK.",
    invalidCredits: "Baris dengan SKS tidak valid diabaikan.",
    clear: "Hapus semua",
    note: "Nilai dengan 0 SKS dikecualikan dari kedua total.",
  },
} as const;

let rowCounter = 0;
const nextId = () => `row-${Date.now().toString(36)}-${rowCounter++}`;

const emptyRow = (gradeIndex = 0): Row => ({
  id: nextId(),
  course: "",
  gradeIndex,
  credits: "2",
});

export default function GpaCalculator({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [scale, setScale] = useState<ScaleId>("us");
  const [rows, setRows] = useState<Row[]>([emptyRow(), emptyRow(), emptyRow()]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (
          parsed &&
          typeof parsed === "object" &&
          "scale" in parsed &&
          "rows" in parsed
        ) {
          const data = parsed as { scale: ScaleId; rows: Row[] };
          if (data.scale === "us" || data.scale === "jp") setScale(data.scale);
          if (Array.isArray(data.rows) && data.rows.length > 0) {
            setRows(
              data.rows.map((r) => ({
                id: String(r.id ?? nextId()),
                course: String(r.course ?? ""),
                gradeIndex: Number(r.gradeIndex) || 0,
                credits: String(r.credits ?? ""),
              })),
            );
          }
        }
      }
    } catch {
      // Corrupt storage: fall back to defaults.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ scale, rows }));
    } catch {
      // Storage full or unavailable: the calculator still works in memory.
    }
  }, [loaded, scale, rows]);

  const jpLabels = JP_GRADE_LABELS[locale] ?? JP_GRADE_LABELS.en;
  const grades =
    scale === "jp"
      ? SCALES.jp.map((g, i) => ({ label: jpLabels[i] ?? g.label, points: g.points }))
      : SCALES[scale];

  const result = useMemo(() => {
    let points = 0;
    let counted = 0;
    let total = 0;
    let invalid = false;
    for (const row of rows) {
      const credits = Number(row.credits);
      if (row.credits.trim() === "" || Number.isNaN(credits) || credits < 0) {
        if (row.credits.trim() !== "") invalid = true;
        continue;
      }
      const grade = grades[Math.min(row.gradeIndex, grades.length - 1)];
      if (!grade) continue;
      total += credits;
      if (credits > 0) {
        points += grade.points * credits;
        counted += credits;
      }
    }
    return {
      gpa: counted > 0 ? points / counted : null,
      counted,
      total,
      invalid,
    };
  }, [rows, grades]);

  const changeScale = (next: ScaleId) => {
    setScale(next);
    // Keep the selected grade valid under the new scale.
    setRows((prev) =>
      prev.map((r) => ({
        ...r,
        gradeIndex: Math.min(r.gradeIndex, SCALES[next].length - 1),
      })),
    );
  };

  const updateRow = (id: string, patch: Partial<Row>) =>
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  return (
    <div>
      <div className="yt-row" style={{ alignItems: "flex-end" }}>
        <div>
          <label className="yt-label" htmlFor="gpa-scale">
            {s.scale}
          </label>
          <select
            id="gpa-scale"
            className="yt-select"
            value={scale}
            onChange={(e) => changeScale(e.target.value as ScaleId)}
          >
            <option value="us">{s.scaleUs}</option>
            <option value="jp">{s.scaleJp}</option>
          </select>
        </div>
        <button
          type="button"
          className="yt-btn"
          onClick={() => setRows([emptyRow()])}
        >
          {s.clear}
        </button>
      </div>

      <div style={{ marginTop: "16px", display: "grid", gap: "8px" }}>
        {rows.map((row) => (
          <div
            key={row.id}
            className="yt-row"
            style={{ alignItems: "flex-end", flexWrap: "wrap" }}
          >
            <div style={{ flex: "2 1 160px" }}>
              <label className="yt-label" htmlFor={`course-${row.id}`}>
                {s.course}
              </label>
              <input
                id={`course-${row.id}`}
                className="yt-input"
                type="text"
                value={row.course}
                onChange={(e) => updateRow(row.id, { course: e.target.value })}
              />
            </div>
            <div style={{ flex: "1 1 110px" }}>
              <label className="yt-label" htmlFor={`grade-${row.id}`}>
                {s.grade}
              </label>
              <select
                id={`grade-${row.id}`}
                className="yt-select"
                value={row.gradeIndex}
                onChange={(e) =>
                  updateRow(row.id, { gradeIndex: Number(e.target.value) })
                }
              >
                {grades.map((g, i) => (
                  <option key={g.label} value={i}>
                    {g.label} ({g.points.toFixed(1)})
                  </option>
                ))}
              </select>
            </div>
            <div style={{ flex: "1 1 90px" }}>
              <label className="yt-label" htmlFor={`credits-${row.id}`}>
                {s.credits}
              </label>
              <input
                id={`credits-${row.id}`}
                className="yt-input"
                type="number"
                min="0"
                step="0.5"
                value={row.credits}
                onChange={(e) => updateRow(row.id, { credits: e.target.value })}
              />
            </div>
            <button
              type="button"
              className="yt-btn yt-btn-danger"
              onClick={() =>
                setRows((prev) =>
                  prev.length > 1 ? prev.filter((r) => r.id !== row.id) : prev,
                )
              }
            >
              {s.remove}
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        className="yt-btn"
        style={{ marginTop: "12px" }}
        onClick={() => setRows((prev) => [...prev, emptyRow()])}
      >
        {s.addRow}
      </button>

      <div className="yt-card" style={{ marginTop: "20px" }}>
        {result.gpa === null ? (
          <p className="yt-muted" style={{ margin: 0 }}>
            {s.empty}
          </p>
        ) : (
          <div className="yt-row" style={{ gap: "32px", flexWrap: "wrap" }}>
            <div>
              <div className="yt-muted">{s.gpa}</div>
              <div className="yt-big-display">{result.gpa.toFixed(2)}</div>
            </div>
            <div>
              <div className="yt-muted">{s.countedCredits}</div>
              <div className="yt-big-display">{result.counted}</div>
            </div>
            <div>
              <div className="yt-muted">{s.totalCredits}</div>
              <div className="yt-big-display">{result.total}</div>
            </div>
          </div>
        )}
        {result.invalid && (
          <p className="yt-error" role="alert" style={{ margin: "8px 0 0" }}>
            {s.invalidCredits}
          </p>
        )}
        <p className="yt-muted" style={{ margin: "8px 0 0", fontSize: "0.85rem" }}>
          {s.note}
        </p>
      </div>
    </div>
  );
}
