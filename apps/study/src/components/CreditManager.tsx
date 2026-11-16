import { useCallback, useEffect, useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { getAll, newId, put, remove } from "../lib/idb";

interface Category {
  id: string;
  name: string;
  required: number;
}

interface Course {
  id: string;
  name: string;
  credits: number;
  categoryId: string;
  status: "earned" | "planned";
}

const STR = {
  en: {
    loading: "Loading…",
    loadError: "Your saved data could not be loaded. IndexedDB may be unavailable in this browser.",
    categories: "Requirement categories",
    categoryName: "Category name",
    requiredCredits: "Required credits",
    addCategory: "Add category",
    courses: "Courses",
    courseName: "Course name",
    credits: "Credits",
    category: "Category",
    uncategorized: "Uncategorized",
    status: "Status",
    earned: "Earned",
    planned: "Planned",
    addCourse: "Add course",
    remove: "Delete",
    progress: "Progress",
    overall: "Overall",
    of: "of",
    creditsUnit: "credits",
    noCategories: "No categories yet. Add one to start tracking requirements.",
    noCourses: "No courses yet.",
    confirmDeleteCategory:
      "Delete this category? Its courses become uncategorized.",
    confirmDeleteCourse: "Delete this course?",
    nameRequired: "Enter a name first.",
  },
  ja: {
    loading: "読み込み中…",
    loadError: "保存されたデータを読み込めませんでした。このブラウザではIndexedDBが使えない可能性があります。",
    categories: "要件区分",
    categoryName: "区分名",
    requiredCredits: "必要単位数",
    addCategory: "区分を追加",
    courses: "科目",
    courseName: "科目名",
    credits: "単位数",
    category: "区分",
    uncategorized: "未分類",
    status: "状態",
    earned: "取得済み",
    planned: "履修予定",
    addCourse: "科目を追加",
    remove: "削除",
    progress: "進捗",
    overall: "全体",
    of: "/",
    creditsUnit: "単位",
    noCategories: "区分はまだありません。追加すると要件の管理を始められます。",
    noCourses: "科目はまだありません。",
    confirmDeleteCategory: "この区分を削除しますか？科目は未分類になります。",
    confirmDeleteCourse: "この科目を削除しますか？",
    nameRequired: "先に名前を入力してください。",
  },
  es: {
    loading: "Cargando…",
    loadError: "No se pudieron cargar tus datos guardados. Es posible que IndexedDB no esté disponible en este navegador.",
    categories: "Categorías de requisitos",
    categoryName: "Nombre de la categoría",
    requiredCredits: "Créditos requeridos",
    addCategory: "Añadir categoría",
    courses: "Asignaturas",
    courseName: "Nombre de la asignatura",
    credits: "Créditos",
    category: "Categoría",
    uncategorized: "Sin categoría",
    status: "Estado",
    earned: "Obtenidos",
    planned: "Planificados",
    addCourse: "Añadir asignatura",
    remove: "Eliminar",
    progress: "Progreso",
    overall: "Total",
    of: "de",
    creditsUnit: "créditos",
    noCategories: "Aún no hay categorías. Añade una para empezar a seguir los requisitos.",
    noCourses: "Aún no hay asignaturas.",
    confirmDeleteCategory: "¿Eliminar esta categoría? Sus asignaturas quedarán sin categoría.",
    confirmDeleteCourse: "¿Eliminar esta asignatura?",
    nameRequired: "Introduce primero un nombre.",
  },
  fr: {
    loading: "Chargement…",
    loadError: "Vos données enregistrées n'ont pas pu être chargées. IndexedDB n'est peut-être pas disponible dans ce navigateur.",
    categories: "Catégories d'exigences",
    categoryName: "Nom de la catégorie",
    requiredCredits: "Crédits requis",
    addCategory: "Ajouter une catégorie",
    courses: "Matières",
    courseName: "Nom de la matière",
    credits: "Crédits",
    category: "Catégorie",
    uncategorized: "Sans catégorie",
    status: "Statut",
    earned: "Obtenus",
    planned: "Prévus",
    addCourse: "Ajouter une matière",
    remove: "Supprimer",
    progress: "Progression",
    overall: "Total",
    of: "sur",
    creditsUnit: "crédits",
    noCategories: "Aucune catégorie pour le moment. Ajoutez-en une pour commencer à suivre les exigences.",
    noCourses: "Aucune matière pour le moment.",
    confirmDeleteCategory: "Supprimer cette catégorie ? Ses matières deviendront sans catégorie.",
    confirmDeleteCourse: "Supprimer cette matière ?",
    nameRequired: "Saisissez d'abord un nom.",
  },
  de: {
    loading: "Wird geladen…",
    loadError: "Deine gespeicherten Daten konnten nicht geladen werden. IndexedDB ist in diesem Browser möglicherweise nicht verfügbar.",
    categories: "Anforderungskategorien",
    categoryName: "Kategoriename",
    requiredCredits: "Erforderliche Credits",
    addCategory: "Kategorie hinzufügen",
    courses: "Kurse",
    courseName: "Kursname",
    credits: "Credits",
    category: "Kategorie",
    uncategorized: "Nicht kategorisiert",
    status: "Status",
    earned: "Erreicht",
    planned: "Geplant",
    addCourse: "Kurs hinzufügen",
    remove: "Löschen",
    progress: "Fortschritt",
    overall: "Gesamt",
    of: "von",
    creditsUnit: "Credits",
    noCategories: "Noch keine Kategorien. Füge eine hinzu, um Anforderungen zu verfolgen.",
    noCourses: "Noch keine Kurse.",
    confirmDeleteCategory: "Diese Kategorie löschen? Ihre Kurse werden nicht kategorisiert.",
    confirmDeleteCourse: "Diesen Kurs löschen?",
    nameRequired: "Gib zuerst einen Namen ein.",
  },
  "pt-BR": {
    loading: "Carregando…",
    loadError: "Seus dados salvos não puderam ser carregados. O IndexedDB pode não estar disponível neste navegador.",
    categories: "Categorias de requisitos",
    categoryName: "Nome da categoria",
    requiredCredits: "Créditos necessários",
    addCategory: "Adicionar categoria",
    courses: "Disciplinas",
    courseName: "Nome da disciplina",
    credits: "Créditos",
    category: "Categoria",
    uncategorized: "Sem categoria",
    status: "Status",
    earned: "Concluídos",
    planned: "Planejados",
    addCourse: "Adicionar disciplina",
    remove: "Excluir",
    progress: "Progresso",
    overall: "Geral",
    of: "de",
    creditsUnit: "créditos",
    noCategories: "Nenhuma categoria ainda. Adicione uma para começar a acompanhar os requisitos.",
    noCourses: "Nenhuma disciplina ainda.",
    confirmDeleteCategory: "Excluir esta categoria? Suas disciplinas ficarão sem categoria.",
    confirmDeleteCourse: "Excluir esta disciplina?",
    nameRequired: "Digite um nome primeiro.",
  },
  ko: {
    loading: "불러오는 중…",
    loadError: "저장된 데이터를 불러올 수 없었습니다. 이 브라우저에서는 IndexedDB를 사용할 수 없을 수 있습니다.",
    categories: "요건 구분",
    categoryName: "구분 이름",
    requiredCredits: "필요 학점",
    addCategory: "구분 추가",
    courses: "과목",
    courseName: "과목명",
    credits: "학점",
    category: "구분",
    uncategorized: "미분류",
    status: "상태",
    earned: "취득 완료",
    planned: "이수 예정",
    addCourse: "과목 추가",
    remove: "삭제",
    progress: "진행 상황",
    overall: "전체",
    of: "/",
    creditsUnit: "학점",
    noCategories: "아직 구분이 없습니다. 추가하면 요건 관리를 시작할 수 있습니다.",
    noCourses: "아직 과목이 없습니다.",
    confirmDeleteCategory: "이 구분을 삭제할까요? 해당 과목은 미분류가 됩니다.",
    confirmDeleteCourse: "이 과목을 삭제할까요?",
    nameRequired: "먼저 이름을 입력하세요.",
  },
  "zh-Hans": {
    loading: "加载中…",
    loadError: "无法加载已保存的数据。此浏览器可能无法使用 IndexedDB。",
    categories: "要求类别",
    categoryName: "类别名称",
    requiredCredits: "所需学分",
    addCategory: "添加类别",
    courses: "课程",
    courseName: "课程名称",
    credits: "学分",
    category: "类别",
    uncategorized: "未分类",
    status: "状态",
    earned: "已获得",
    planned: "已计划",
    addCourse: "添加课程",
    remove: "删除",
    progress: "进度",
    overall: "总计",
    of: "/",
    creditsUnit: "学分",
    noCategories: "尚无类别。添加一个即可开始跟踪要求。",
    noCourses: "尚无课程。",
    confirmDeleteCategory: "删除此类别？其课程将变为未分类。",
    confirmDeleteCourse: "删除此课程？",
    nameRequired: "请先输入名称。",
  },
  "zh-Hant": {
    loading: "載入中…",
    loadError: "無法載入已儲存的資料。此瀏覽器可能無法使用 IndexedDB。",
    categories: "要求類別",
    categoryName: "類別名稱",
    requiredCredits: "所需學分",
    addCategory: "新增類別",
    courses: "課程",
    courseName: "課程名稱",
    credits: "學分",
    category: "類別",
    uncategorized: "未分類",
    status: "狀態",
    earned: "已取得",
    planned: "已規劃",
    addCourse: "新增課程",
    remove: "刪除",
    progress: "進度",
    overall: "總計",
    of: "/",
    creditsUnit: "學分",
    noCategories: "尚無類別。新增一個即可開始追蹤要求。",
    noCourses: "尚無課程。",
    confirmDeleteCategory: "刪除此類別？其課程將變為未分類。",
    confirmDeleteCourse: "刪除此課程？",
    nameRequired: "請先輸入名稱。",
  },
  hi: {
    loading: "लोड हो रहा है…",
    loadError: "आपका सहेजा गया डेटा लोड नहीं हो सका। इस ब्राउज़र में IndexedDB उपलब्ध नहीं हो सकता है।",
    categories: "आवश्यकता श्रेणियाँ",
    categoryName: "श्रेणी का नाम",
    requiredCredits: "आवश्यक क्रेडिट",
    addCategory: "श्रेणी जोड़ें",
    courses: "पाठ्यक्रम",
    courseName: "पाठ्यक्रम का नाम",
    credits: "क्रेडिट",
    category: "श्रेणी",
    uncategorized: "अवर्गीकृत",
    status: "स्थिति",
    earned: "अर्जित",
    planned: "नियोजित",
    addCourse: "पाठ्यक्रम जोड़ें",
    remove: "हटाएँ",
    progress: "प्रगति",
    overall: "कुल",
    of: "/",
    creditsUnit: "क्रेडिट",
    noCategories: "अभी कोई श्रेणी नहीं है। आवश्यकताओं को ट्रैक करना शुरू करने के लिए एक जोड़ें।",
    noCourses: "अभी कोई पाठ्यक्रम नहीं है।",
    confirmDeleteCategory: "क्या यह श्रेणी हटाएँ? इसके पाठ्यक्रम अवर्गीकृत हो जाएँगे।",
    confirmDeleteCourse: "क्या यह पाठ्यक्रम हटाएँ?",
    nameRequired: "पहले नाम दर्ज करें।",
  },
  ar: {
    loading: "جارٍ التحميل…",
    loadError: "تعذر تحميل بياناتك المحفوظة. قد لا يكون IndexedDB متاحًا في هذا المتصفح.",
    categories: "فئات المتطلبات",
    categoryName: "اسم الفئة",
    requiredCredits: "الساعات المطلوبة",
    addCategory: "إضافة فئة",
    courses: "المقررات",
    courseName: "اسم المقرر",
    credits: "الساعات",
    category: "الفئة",
    uncategorized: "غير مصنف",
    status: "الحالة",
    earned: "مكتسبة",
    planned: "مخططة",
    addCourse: "إضافة مقرر",
    remove: "حذف",
    progress: "التقدم",
    overall: "الإجمالي",
    of: "من",
    creditsUnit: "ساعات",
    noCategories: "لا توجد فئات بعد. أضف واحدة لبدء تتبع المتطلبات.",
    noCourses: "لا توجد مقررات بعد.",
    confirmDeleteCategory: "حذف هذه الفئة؟ ستصبح مقرراتها غير مصنفة.",
    confirmDeleteCourse: "حذف هذا المقرر؟",
    nameRequired: "أدخل اسمًا أولًا.",
  },
  id: {
    loading: "Memuat…",
    loadError: "Data tersimpan Anda tidak dapat dimuat. IndexedDB mungkin tidak tersedia di browser ini.",
    categories: "Kategori persyaratan",
    categoryName: "Nama kategori",
    requiredCredits: "SKS yang dibutuhkan",
    addCategory: "Tambah kategori",
    courses: "Mata kuliah",
    courseName: "Nama mata kuliah",
    credits: "SKS",
    category: "Kategori",
    uncategorized: "Tanpa kategori",
    status: "Status",
    earned: "Diperoleh",
    planned: "Direncanakan",
    addCourse: "Tambah mata kuliah",
    remove: "Hapus",
    progress: "Kemajuan",
    overall: "Keseluruhan",
    of: "dari",
    creditsUnit: "SKS",
    noCategories: "Belum ada kategori. Tambahkan satu untuk mulai melacak persyaratan.",
    noCourses: "Belum ada mata kuliah.",
    confirmDeleteCategory: "Hapus kategori ini? Mata kuliahnya akan menjadi tanpa kategori.",
    confirmDeleteCourse: "Hapus mata kuliah ini?",
    nameRequired: "Masukkan nama terlebih dahulu.",
  },
} as const;

export default function CreditManager({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [categories, setCategories] = useState<Category[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const [catName, setCatName] = useState("");
  const [catRequired, setCatRequired] = useState("30");
  const [courseName, setCourseName] = useState("");
  const [courseCredits, setCourseCredits] = useState("2");
  const [courseCategory, setCourseCategory] = useState("");
  const [courseStatus, setCourseStatus] = useState<"earned" | "planned">("earned");
  const [formError, setFormError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const [cats, list] = await Promise.all([
      getAll<Category>("creditCategories"),
      getAll<Course>("creditCourses"),
    ]);
    setCategories(cats.sort((a, b) => a.name.localeCompare(b.name)));
    setCourses(list.sort((a, b) => a.name.localeCompare(b.name)));
  }, []);

  useEffect(() => {
    reload()
      .then(() => setLoaded(true))
      .catch(() => {
        setLoadError(true);
        setLoaded(true);
      });
  }, [reload]);

  const addCategory = async () => {
    if (catName.trim() === "") {
      setFormError(s.nameRequired);
      return;
    }
    setFormError(null);
    const required = Math.max(0, Number(catRequired) || 0);
    await put<Category>("creditCategories", {
      id: newId(),
      name: catName.trim(),
      required,
    });
    setCatName("");
    await reload();
  };

  const deleteCategory = async (cat: Category) => {
    if (!window.confirm(s.confirmDeleteCategory)) return;
    await remove("creditCategories", cat.id);
    // Courses in the deleted category become uncategorized.
    for (const course of courses.filter((c) => c.categoryId === cat.id)) {
      await put<Course>("creditCourses", { ...course, categoryId: "" });
    }
    await reload();
  };

  const addCourse = async () => {
    if (courseName.trim() === "") {
      setFormError(s.nameRequired);
      return;
    }
    setFormError(null);
    const credits = Math.max(0, Number(courseCredits) || 0);
    await put<Course>("creditCourses", {
      id: newId(),
      name: courseName.trim(),
      credits,
      categoryId: courseCategory,
      status: courseStatus,
    });
    setCourseName("");
    await reload();
  };

  const deleteCourse = async (course: Course) => {
    if (!window.confirm(s.confirmDeleteCourse)) return;
    await remove("creditCourses", course.id);
    await reload();
  };

  const toggleStatus = async (course: Course) => {
    await put<Course>("creditCourses", {
      ...course,
      status: course.status === "earned" ? "planned" : "earned",
    });
    await reload();
  };

  const progress = useMemo(() => {
    const perCategory = categories.map((cat) => {
      const inCat = courses.filter((c) => c.categoryId === cat.id);
      return {
        cat,
        earned: inCat
          .filter((c) => c.status === "earned")
          .reduce((sum, c) => sum + c.credits, 0),
        planned: inCat
          .filter((c) => c.status === "planned")
          .reduce((sum, c) => sum + c.credits, 0),
      };
    });
    const totalRequired = categories.reduce((sum, c) => sum + c.required, 0);
    const totalEarned = courses
      .filter((c) => c.status === "earned")
      .reduce((sum, c) => sum + c.credits, 0);
    const totalPlanned = courses
      .filter((c) => c.status === "planned")
      .reduce((sum, c) => sum + c.credits, 0);
    return { perCategory, totalRequired, totalEarned, totalPlanned };
  }, [categories, courses]);

  if (!loaded) return <p className="yt-muted">{s.loading}</p>;
  if (loadError) {
    return (
      <p className="yt-error" role="alert">
        {s.loadError}
      </p>
    );
  }

  const bar = (earned: number, planned: number, required: number) => {
    const denom = Math.max(required, earned + planned, 1);
    return (
      <div
        style={{
          height: "10px",
          borderRadius: "5px",
          background: "var(--yt-bg-soft)",
          border: "1px solid var(--yt-border)",
          overflow: "hidden",
          display: "flex",
        }}
        aria-hidden="true"
      >
        <div
          style={{
            width: `${(earned / denom) * 100}%`,
            background: "var(--yt-success)",
          }}
        />
        <div
          style={{
            width: `${(planned / denom) * 100}%`,
            background: "var(--yt-accent)",
            opacity: 0.45,
          }}
        />
      </div>
    );
  };

  return (
    <div>
      <section>
        <h3 style={{ marginTop: 0 }}>{s.progress}</h3>
        <p style={{ margin: "4px 0" }}>
          <strong>{s.overall}:</strong> {progress.totalEarned} {s.of}{" "}
          {progress.totalRequired} {s.creditsUnit} ({s.earned}) ·{" "}
          {progress.totalPlanned} {s.creditsUnit} ({s.planned})
        </p>
        {bar(progress.totalEarned, progress.totalPlanned, progress.totalRequired)}
        {progress.perCategory.map(({ cat, earned, planned }) => (
          <div key={cat.id} style={{ marginTop: "12px" }}>
            <p style={{ margin: "4px 0" }}>
              <strong>{cat.name}:</strong> {earned} {s.of} {cat.required}{" "}
              {s.creditsUnit} ({s.earned}) · {planned} {s.creditsUnit} ({s.planned})
            </p>
            {bar(earned, planned, cat.required)}
          </div>
        ))}
      </section>

      <section style={{ marginTop: "28px" }}>
        <h3>{s.categories}</h3>
        {categories.length === 0 ? (
          <p className="yt-muted">{s.noCategories}</p>
        ) : (
          <ul style={{ paddingLeft: "18px" }}>
            {categories.map((cat) => (
              <li key={cat.id} style={{ marginBottom: "6px" }}>
                {cat.name} — {cat.required} {s.creditsUnit}{" "}
                <button
                  type="button"
                  className="yt-btn yt-btn-danger"
                  onClick={() => void deleteCategory(cat)}
                >
                  {s.remove}
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="yt-row" style={{ alignItems: "flex-end", flexWrap: "wrap" }}>
          <div>
            <label className="yt-label" htmlFor="cm-cat-name">
              {s.categoryName}
            </label>
            <input
              id="cm-cat-name"
              className="yt-input"
              type="text"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
            />
          </div>
          <div>
            <label className="yt-label" htmlFor="cm-cat-required">
              {s.requiredCredits}
            </label>
            <input
              id="cm-cat-required"
              className="yt-input"
              type="number"
              min="0"
              step="1"
              value={catRequired}
              onChange={(e) => setCatRequired(e.target.value)}
            />
          </div>
          <button type="button" className="yt-btn yt-btn-primary" onClick={() => void addCategory()}>
            {s.addCategory}
          </button>
        </div>
      </section>

      <section style={{ marginTop: "28px" }}>
        <h3>{s.courses}</h3>
        {courses.length === 0 ? (
          <p className="yt-muted">{s.noCourses}</p>
        ) : (
          <table className="yt-table">
            <thead>
              <tr>
                <th>{s.courseName}</th>
                <th>{s.credits}</th>
                <th>{s.category}</th>
                <th>{s.status}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course.id}>
                  <td>{course.name}</td>
                  <td>{course.credits}</td>
                  <td>
                    {categories.find((c) => c.id === course.categoryId)?.name ??
                      s.uncategorized}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="yt-btn"
                      onClick={() => void toggleStatus(course)}
                      title={course.status === "earned" ? s.planned : s.earned}
                    >
                      {course.status === "earned" ? s.earned : s.planned}
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="yt-btn yt-btn-danger"
                      onClick={() => void deleteCourse(course)}
                    >
                      {s.remove}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div className="yt-row" style={{ alignItems: "flex-end", flexWrap: "wrap", marginTop: "12px" }}>
          <div>
            <label className="yt-label" htmlFor="cm-course-name">
              {s.courseName}
            </label>
            <input
              id="cm-course-name"
              className="yt-input"
              type="text"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
            />
          </div>
          <div>
            <label className="yt-label" htmlFor="cm-course-credits">
              {s.credits}
            </label>
            <input
              id="cm-course-credits"
              className="yt-input"
              type="number"
              min="0"
              step="0.5"
              value={courseCredits}
              onChange={(e) => setCourseCredits(e.target.value)}
            />
          </div>
          <div>
            <label className="yt-label" htmlFor="cm-course-category">
              {s.category}
            </label>
            <select
              id="cm-course-category"
              className="yt-select"
              value={courseCategory}
              onChange={(e) => setCourseCategory(e.target.value)}
            >
              <option value="">{s.uncategorized}</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="yt-label" htmlFor="cm-course-status">
              {s.status}
            </label>
            <select
              id="cm-course-status"
              className="yt-select"
              value={courseStatus}
              onChange={(e) => setCourseStatus(e.target.value as "earned" | "planned")}
            >
              <option value="earned">{s.earned}</option>
              <option value="planned">{s.planned}</option>
            </select>
          </div>
          <button type="button" className="yt-btn yt-btn-primary" onClick={() => void addCourse()}>
            {s.addCourse}
          </button>
        </div>
        {formError && (
          <p className="yt-error" role="alert" style={{ marginTop: "8px" }}>
            {formError}
          </p>
        )}
      </section>
    </div>
  );
}
