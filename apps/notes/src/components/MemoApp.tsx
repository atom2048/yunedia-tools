import { useEffect, useMemo, useRef, useState } from "react";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { countText } from "@yunedia/core-text";
import { localeTag, type Locale } from "@yunedia/i18n";
import { clear, getAll, put, remove } from "../lib/idb";
import { downloadText, safeFileName } from "../lib/download";

export interface Note {
  id: string;
  title: string;
  body: string;
  createdAt: number;
  updatedAt: number;
}

const dict = {
  en: {
    loading: "Loading…",
    newNote: "New note",
    searchPlaceholder: "Search notes…",
    untitled: "Untitled",
    titlePlaceholder: "Title",
    bodyPlaceholder: "Write in Markdown…",
    preview: "Preview",
    edit: "Edit",
    saving: "Saving…",
    saved: "Saved",
    characters: "characters",
    words: "words",
    lines: "lines",
    exportMd: "Export .md",
    exportAll: "Export all (JSON)",
    importJson: "Import JSON",
    deleteNote: "Delete note",
    deleteAll: "Delete all data",
    empty: "No notes yet. Create your first note to get started.",
    noResults: "No notes match your search.",
    selectNote: "Select a note from the list, or create a new one.",
    confirmDelete: "Delete this note? This cannot be undone.",
    confirmDeleteAll: "Delete all notes stored on this device? This cannot be undone.",
    importError: "Import failed: the file does not contain valid memo data.",
    imported: "Notes imported.",
    storageError: "Storage is unavailable in this browser, so changes cannot be saved.",
  },
  ja: {
    loading: "読み込み中…",
    newNote: "新規メモ",
    searchPlaceholder: "メモを検索…",
    untitled: "無題",
    titlePlaceholder: "タイトル",
    bodyPlaceholder: "Markdownで書く…",
    preview: "プレビュー",
    edit: "編集",
    saving: "保存中…",
    saved: "保存済み",
    characters: "文字",
    words: "単語",
    lines: "行",
    exportMd: ".mdで書き出す",
    exportAll: "すべて書き出す (JSON)",
    importJson: "JSONを読み込む",
    deleteNote: "メモを削除",
    deleteAll: "全データを削除",
    empty: "メモはまだありません。最初のメモを作成しましょう。",
    noResults: "検索に一致するメモがありません。",
    selectNote: "一覧からメモを選ぶか、新規作成してください。",
    confirmDelete: "このメモを削除しますか？元に戻せません。",
    confirmDeleteAll: "この端末に保存されたすべてのメモを削除しますか？元に戻せません。",
    importError: "読み込みに失敗しました。有効なメモデータが含まれていません。",
    imported: "メモを読み込みました。",
    storageError: "このブラウザでは保存機能を利用できないため、変更を保存できません。",
  },
  es: {
    loading: "Cargando…",
    newNote: "Nota nueva",
    searchPlaceholder: "Buscar notas…",
    untitled: "Sin título",
    titlePlaceholder: "Título",
    bodyPlaceholder: "Escribe en Markdown…",
    preview: "Vista previa",
    edit: "Editar",
    saving: "Guardando…",
    saved: "Guardado",
    characters: "caracteres",
    words: "palabras",
    lines: "líneas",
    exportMd: "Exportar .md",
    exportAll: "Exportar todo (JSON)",
    importJson: "Importar JSON",
    deleteNote: "Eliminar nota",
    deleteAll: "Eliminar todos los datos",
    empty: "Aún no hay notas. Crea tu primera nota para empezar.",
    noResults: "Ninguna nota coincide con tu búsqueda.",
    selectNote: "Selecciona una nota de la lista o crea una nueva.",
    confirmDelete: "¿Eliminar esta nota? No se puede deshacer.",
    confirmDeleteAll: "¿Eliminar todas las notas guardadas en este dispositivo? No se puede deshacer.",
    importError: "La importación falló: el archivo no contiene datos de notas válidos.",
    imported: "Notas importadas.",
    storageError: "El almacenamiento no está disponible en este navegador, por lo que los cambios no se pueden guardar.",
  },
  fr: {
    loading: "Chargement…",
    newNote: "Nouvelle note",
    searchPlaceholder: "Rechercher des notes…",
    untitled: "Sans titre",
    titlePlaceholder: "Titre",
    bodyPlaceholder: "Écrire en Markdown…",
    preview: "Aperçu",
    edit: "Modifier",
    saving: "Enregistrement…",
    saved: "Enregistré",
    characters: "caractères",
    words: "mots",
    lines: "lignes",
    exportMd: "Exporter en .md",
    exportAll: "Tout exporter (JSON)",
    importJson: "Importer un JSON",
    deleteNote: "Supprimer la note",
    deleteAll: "Supprimer toutes les données",
    empty: "Aucune note pour le moment. Créez votre première note pour commencer.",
    noResults: "Aucune note ne correspond à votre recherche.",
    selectNote: "Sélectionnez une note dans la liste ou créez-en une nouvelle.",
    confirmDelete: "Supprimer cette note ? Cette action est irréversible.",
    confirmDeleteAll: "Supprimer toutes les notes enregistrées sur cet appareil ? Cette action est irréversible.",
    importError: "Échec de l'importation : le fichier ne contient pas de données de notes valides.",
    imported: "Notes importées.",
    storageError: "Le stockage n'est pas disponible dans ce navigateur, les modifications ne peuvent donc pas être enregistrées.",
  },
  de: {
    loading: "Wird geladen…",
    newNote: "Neue Notiz",
    searchPlaceholder: "Notizen suchen…",
    untitled: "Ohne Titel",
    titlePlaceholder: "Titel",
    bodyPlaceholder: "In Markdown schreiben…",
    preview: "Vorschau",
    edit: "Bearbeiten",
    saving: "Wird gespeichert…",
    saved: "Gespeichert",
    characters: "Zeichen",
    words: "Wörter",
    lines: "Zeilen",
    exportMd: "Als .md exportieren",
    exportAll: "Alles exportieren (JSON)",
    importJson: "JSON importieren",
    deleteNote: "Notiz löschen",
    deleteAll: "Alle Daten löschen",
    empty: "Noch keine Notizen. Erstellen Sie Ihre erste Notiz, um loszulegen.",
    noResults: "Keine Notizen entsprechen Ihrer Suche.",
    selectNote: "Wählen Sie eine Notiz aus der Liste oder erstellen Sie eine neue.",
    confirmDelete: "Diese Notiz löschen? Dies kann nicht rückgängig gemacht werden.",
    confirmDeleteAll: "Alle auf diesem Gerät gespeicherten Notizen löschen? Dies kann nicht rückgängig gemacht werden.",
    importError: "Import fehlgeschlagen: Die Datei enthält keine gültigen Notizdaten.",
    imported: "Notizen importiert.",
    storageError: "Speicher ist in diesem Browser nicht verfügbar, daher können Änderungen nicht gespeichert werden.",
  },
  "pt-BR": {
    loading: "Carregando…",
    newNote: "Nova nota",
    searchPlaceholder: "Pesquisar notas…",
    untitled: "Sem título",
    titlePlaceholder: "Título",
    bodyPlaceholder: "Escreva em Markdown…",
    preview: "Visualizar",
    edit: "Editar",
    saving: "Salvando…",
    saved: "Salvo",
    characters: "caracteres",
    words: "palavras",
    lines: "linhas",
    exportMd: "Exportar .md",
    exportAll: "Exportar tudo (JSON)",
    importJson: "Importar JSON",
    deleteNote: "Excluir nota",
    deleteAll: "Excluir todos os dados",
    empty: "Nenhuma nota ainda. Crie sua primeira nota para começar.",
    noResults: "Nenhuma nota corresponde à sua pesquisa.",
    selectNote: "Selecione uma nota da lista ou crie uma nova.",
    confirmDelete: "Excluir esta nota? Isso não pode ser desfeito.",
    confirmDeleteAll: "Excluir todas as notas salvas neste dispositivo? Isso não pode ser desfeito.",
    importError: "Falha na importação: o arquivo não contém dados de notas válidos.",
    imported: "Notas importadas.",
    storageError: "O armazenamento não está disponível neste navegador, portanto as alterações não podem ser salvas.",
  },
  ko: {
    loading: "로딩 중…",
    newNote: "새 메모",
    searchPlaceholder: "메모 검색…",
    untitled: "제목 없음",
    titlePlaceholder: "제목",
    bodyPlaceholder: "Markdown으로 작성…",
    preview: "미리보기",
    edit: "편집",
    saving: "저장 중…",
    saved: "저장됨",
    characters: "자",
    words: "단어",
    lines: "줄",
    exportMd: ".md로 내보내기",
    exportAll: "모두 내보내기 (JSON)",
    importJson: "JSON 가져오기",
    deleteNote: "메모 삭제",
    deleteAll: "모든 데이터 삭제",
    empty: "아직 메모가 없습니다. 첫 메모를 만들어 시작하세요.",
    noResults: "검색과 일치하는 메모가 없습니다.",
    selectNote: "목록에서 메모를 선택하거나 새 메모를 만드세요.",
    confirmDelete: "이 메모를 삭제할까요? 되돌릴 수 없습니다.",
    confirmDeleteAll: "이 기기에 저장된 모든 메모를 삭제할까요? 되돌릴 수 없습니다.",
    importError: "가져오기 실패: 파일에 유효한 메모 데이터가 없습니다.",
    imported: "메모를 가져왔습니다.",
    storageError: "이 브라우저에서는 저장소를 사용할 수 없어 변경 사항을 저장할 수 없습니다.",
  },
  "zh-Hans": {
    loading: "加载中…",
    newNote: "新建备忘录",
    searchPlaceholder: "搜索备忘录…",
    untitled: "无标题",
    titlePlaceholder: "标题",
    bodyPlaceholder: "用 Markdown 书写…",
    preview: "预览",
    edit: "编辑",
    saving: "保存中…",
    saved: "已保存",
    characters: "字符",
    words: "词",
    lines: "行",
    exportMd: "导出 .md",
    exportAll: "导出全部 (JSON)",
    importJson: "导入 JSON",
    deleteNote: "删除备忘录",
    deleteAll: "删除所有数据",
    empty: "还没有备忘录。创建第一条备忘录开始使用吧。",
    noResults: "没有与搜索匹配的备忘录。",
    selectNote: "从列表中选择一条备忘录，或新建一条。",
    confirmDelete: "删除这条备忘录？此操作无法撤销。",
    confirmDeleteAll: "删除此设备上保存的所有备忘录？此操作无法撤销。",
    importError: "导入失败：文件不包含有效的备忘录数据。",
    imported: "备忘录已导入。",
    storageError: "此浏览器无法使用存储，因此无法保存更改。",
  },
  "zh-Hant": {
    loading: "載入中…",
    newNote: "新增備忘錄",
    searchPlaceholder: "搜尋備忘錄…",
    untitled: "無標題",
    titlePlaceholder: "標題",
    bodyPlaceholder: "用 Markdown 書寫…",
    preview: "預覽",
    edit: "編輯",
    saving: "儲存中…",
    saved: "已儲存",
    characters: "字元",
    words: "詞",
    lines: "行",
    exportMd: "匯出 .md",
    exportAll: "匯出全部 (JSON)",
    importJson: "匯入 JSON",
    deleteNote: "刪除備忘錄",
    deleteAll: "刪除所有資料",
    empty: "還沒有備忘錄。建立第一則備忘錄開始使用吧。",
    noResults: "沒有符合搜尋的備忘錄。",
    selectNote: "從清單中選取一則備忘錄，或新增一則。",
    confirmDelete: "刪除這則備忘錄？此操作無法復原。",
    confirmDeleteAll: "刪除此裝置上儲存的所有備忘錄？此操作無法復原。",
    importError: "匯入失敗：檔案不含有效的備忘錄資料。",
    imported: "備忘錄已匯入。",
    storageError: "此瀏覽器無法使用儲存空間，因此無法儲存變更。",
  },
  hi: {
    loading: "लोड हो रहा है…",
    newNote: "नया नोट",
    searchPlaceholder: "नोट खोजें…",
    untitled: "बिना शीर्षक",
    titlePlaceholder: "शीर्षक",
    bodyPlaceholder: "Markdown में लिखें…",
    preview: "पूर्वावलोकन",
    edit: "संपादित करें",
    saving: "सहेजा जा रहा है…",
    saved: "सहेजा गया",
    characters: "अक्षर",
    words: "शब्द",
    lines: "पंक्तियाँ",
    exportMd: ".md निर्यात करें",
    exportAll: "सभी निर्यात करें (JSON)",
    importJson: "JSON आयात करें",
    deleteNote: "नोट हटाएँ",
    deleteAll: "सभी डेटा हटाएँ",
    empty: "अभी कोई नोट नहीं है। शुरू करने के लिए अपना पहला नोट बनाएँ।",
    noResults: "कोई नोट आपकी खोज से मेल नहीं खाता।",
    selectNote: "सूची से कोई नोट चुनें या नया बनाएँ।",
    confirmDelete: "यह नोट हटाएँ? इसे पूर्ववत नहीं किया जा सकता।",
    confirmDeleteAll: "इस डिवाइस पर सहेजे गए सभी नोट हटाएँ? इसे पूर्ववत नहीं किया जा सकता।",
    importError: "आयात विफल: फ़ाइल में मान्य नोट डेटा नहीं है।",
    imported: "नोट आयात किए गए।",
    storageError: "इस ब्राउज़र में संग्रहण उपलब्ध नहीं है, इसलिए परिवर्तन सहेजे नहीं जा सकते।",
  },
  ar: {
    loading: "جارٍ التحميل…",
    newNote: "مذكرة جديدة",
    searchPlaceholder: "بحث في المذكرات…",
    untitled: "بدون عنوان",
    titlePlaceholder: "العنوان",
    bodyPlaceholder: "اكتب بتنسيق Markdown…",
    preview: "معاينة",
    edit: "تحرير",
    saving: "جارٍ الحفظ…",
    saved: "تم الحفظ",
    characters: "حرف",
    words: "كلمة",
    lines: "سطر",
    exportMd: "تصدير .md",
    exportAll: "تصدير الكل (JSON)",
    importJson: "استيراد JSON",
    deleteNote: "حذف المذكرة",
    deleteAll: "حذف جميع البيانات",
    empty: "لا توجد مذكرات بعد. أنشئ مذكرتك الأولى للبدء.",
    noResults: "لا توجد مذكرات تطابق بحثك.",
    selectNote: "اختر مذكرة من القائمة أو أنشئ واحدة جديدة.",
    confirmDelete: "حذف هذه المذكرة؟ لا يمكن التراجع عن هذا.",
    confirmDeleteAll: "حذف جميع المذكرات المحفوظة على هذا الجهاز؟ لا يمكن التراجع عن هذا.",
    importError: "فشل الاستيراد: لا يحتوي الملف على بيانات مذكرات صالحة.",
    imported: "تم استيراد المذكرات.",
    storageError: "التخزين غير متاح في هذا المتصفح، لذلك لا يمكن حفظ التغييرات.",
  },
  id: {
    loading: "Memuat…",
    newNote: "Catatan baru",
    searchPlaceholder: "Cari catatan…",
    untitled: "Tanpa judul",
    titlePlaceholder: "Judul",
    bodyPlaceholder: "Tulis dalam Markdown…",
    preview: "Pratinjau",
    edit: "Edit",
    saving: "Menyimpan…",
    saved: "Tersimpan",
    characters: "karakter",
    words: "kata",
    lines: "baris",
    exportMd: "Ekspor .md",
    exportAll: "Ekspor semua (JSON)",
    importJson: "Impor JSON",
    deleteNote: "Hapus catatan",
    deleteAll: "Hapus semua data",
    empty: "Belum ada catatan. Buat catatan pertama Anda untuk memulai.",
    noResults: "Tidak ada catatan yang cocok dengan pencarian Anda.",
    selectNote: "Pilih catatan dari daftar, atau buat yang baru.",
    confirmDelete: "Hapus catatan ini? Tindakan ini tidak dapat dibatalkan.",
    confirmDeleteAll: "Hapus semua catatan yang tersimpan di perangkat ini? Tindakan ini tidak dapat dibatalkan.",
    importError: "Impor gagal: file tidak berisi data catatan yang valid.",
    imported: "Catatan diimpor.",
    storageError: "Penyimpanan tidak tersedia di browser ini, sehingga perubahan tidak dapat disimpan.",
  },
} as const;

type SaveState = "idle" | "saving" | "saved";

function isNote(value: unknown): value is Note {
  if (typeof value !== "object" || value === null) return false;
  const n = value as Record<string, unknown>;
  return (
    typeof n.id === "string" &&
    typeof n.title === "string" &&
    typeof n.body === "string" &&
    typeof n.createdAt === "number" &&
    typeof n.updatedAt === "number"
  );
}

function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `note-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export default function MemoApp({ locale }: { locale: Locale }) {
  const t = dict[locale] ?? dict.en;
  const tag = localeTag(locale);
  const [loaded, setLoaded] = useState(false);
  const [storageOk, setStorageOk] = useState(true);
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [preview, setPreview] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const saveTimer = useRef<number | null>(null);
  const pendingRef = useRef<Note | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    getAll<Note>("notes")
      .then((all) => {
        if (cancelled) return;
        const sorted = [...all].sort((a, b) => b.updatedAt - a.updatedAt);
        setNotes(sorted);
        setSelectedId(sorted[0]?.id ?? null);
        setLoaded(true);
      })
      .catch(() => {
        if (cancelled) return;
        setStorageOk(false);
        setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const current = useMemo(
    () => notes.find((n) => n.id === selectedId) ?? null,
    [notes, selectedId],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...notes].sort((a, b) => b.updatedAt - a.updatedAt);
    if (!q) return sorted;
    return sorted.filter(
      (n) => n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q),
    );
  }, [notes, query]);

  const counts = useMemo(() => countText(current?.body ?? ""), [current?.body]);

  const previewHtml = useMemo(() => {
    if (!preview || !current) return "";
    return DOMPurify.sanitize(marked.parse(current.body) as string);
  }, [preview, current]);

  async function persist(note: Note) {
    pendingRef.current = null;
    try {
      await put<Note>("notes", note);
      setSaveState("saved");
      setSavedAt(note.updatedAt);
    } catch {
      setStorageOk(false);
    }
  }

  function scheduleSave(note: Note) {
    pendingRef.current = note;
    setSaveState("saving");
    if (saveTimer.current !== null) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      saveTimer.current = null;
      void persist(note);
    }, 500);
  }

  /** Flush a pending debounced save before switching context. */
  function flushSave() {
    if (saveTimer.current !== null) {
      window.clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    if (pendingRef.current) void persist(pendingRef.current);
  }

  function updateCurrent(patch: Partial<Pick<Note, "title" | "body">>) {
    if (!current) return;
    const next: Note = { ...current, ...patch, updatedAt: Date.now() };
    setNotes((prev) => prev.map((n) => (n.id === next.id ? next : n)));
    scheduleSave(next);
  }

  async function createNote() {
    flushSave();
    const now = Date.now();
    const note: Note = { id: newId(), title: "", body: "", createdAt: now, updatedAt: now };
    setNotes((prev) => [note, ...prev]);
    setSelectedId(note.id);
    setPreview(false);
    try {
      await put<Note>("notes", note);
    } catch {
      setStorageOk(false);
    }
  }

  async function deleteCurrent() {
    if (!current) return;
    if (!window.confirm(t.confirmDelete)) return;
    flushSave();
    const id = current.id;
    setNotes((prev) => {
      const next = prev.filter((n) => n.id !== id);
      setSelectedId(next[0]?.id ?? null);
      return next;
    });
    setSaveState("idle");
    try {
      await remove("notes", id);
    } catch {
      setStorageOk(false);
    }
  }

  async function deleteAll() {
    if (!window.confirm(t.confirmDeleteAll)) return;
    flushSave();
    setNotes([]);
    setSelectedId(null);
    setSaveState("idle");
    try {
      await clear("notes");
    } catch {
      setStorageOk(false);
    }
  }

  function exportCurrent() {
    if (!current) return;
    const heading = current.title.trim() ? `# ${current.title.trim()}\n\n` : "";
    downloadText(
      `${safeFileName(current.title, t.untitled)}.md`,
      `${heading}${current.body}`,
      "text/markdown;charset=utf-8",
    );
  }

  function exportAll() {
    downloadText(
      "yunedia-memo-backup.json",
      JSON.stringify(notes, null, 2),
      "application/json;charset=utf-8",
    );
  }

  async function importFile(file: File) {
    setMessage(null);
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!Array.isArray(parsed)) throw new Error("not an array");
      const incoming = parsed.filter(isNote);
      if (incoming.length === 0) throw new Error("no valid notes");
      for (const note of incoming) await put<Note>("notes", note);
      setNotes((prev) => {
        const byId = new Map(prev.map((n) => [n.id, n]));
        for (const note of incoming) byId.set(note.id, note);
        return [...byId.values()].sort((a, b) => b.updatedAt - a.updatedAt);
      });
      setSelectedId(incoming[0]?.id ?? selectedId);
      setMessage(t.imported);
    } catch {
      setMessage(t.importError);
    }
  }

  if (!loaded) return <p className="yt-muted">{t.loading}</p>;

  return (
    <div>
      {!storageOk && <p className="yt-error">{t.storageError}</p>}
      {message && <p className="yt-muted" role="status">{message}</p>}
      <div className="flex flex-col gap-4 md:flex-row">
        <aside className="md:w-72 md:shrink-0">
          <div className="yt-row">
            <button type="button" className="yt-btn yt-btn-primary" onClick={() => void createNote()}>
              {t.newNote}
            </button>
          </div>
          <label className="yt-label" htmlFor="memo-search">
            {t.searchPlaceholder}
          </label>
          <input
            id="memo-search"
            className="yt-input"
            type="search"
            value={query}
            placeholder={t.searchPlaceholder}
            onChange={(e) => setQuery(e.target.value)}
          />
          {notes.length === 0 ? (
            <p className="yt-muted">{t.empty}</p>
          ) : visible.length === 0 ? (
            <p className="yt-muted">{t.noResults}</p>
          ) : (
            <ul className="m-0 list-none p-0">
              {visible.map((note) => (
                <li key={note.id}>
                  <button
                    type="button"
                    className="yt-btn w-full justify-start text-left"
                    aria-current={note.id === selectedId ? "true" : undefined}
                    style={
                      note.id === selectedId
                        ? { borderColor: "var(--yt-accent)", background: "var(--yt-accent-soft)" }
                        : undefined
                    }
                    onClick={() => {
                      flushSave();
                      setSelectedId(note.id);
                      setPreview(false);
                    }}
                  >
                    <span>
                      <span className="block font-semibold">{note.title.trim() || t.untitled}</span>
                      <span className="yt-muted block text-sm">
                        {new Intl.DateTimeFormat(tag, { dateStyle: "medium" }).format(note.updatedAt)}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        <div className="min-w-0 flex-1">
          {current ? (
            <div>
              <label className="yt-label" htmlFor="memo-title">
                {t.titlePlaceholder}
              </label>
              <input
                id="memo-title"
                className="yt-input"
                type="text"
                value={current.title}
                placeholder={t.titlePlaceholder}
                onChange={(e) => updateCurrent({ title: e.target.value })}
              />
              <div className="yt-row">
                <button
                  type="button"
                  className="yt-btn"
                  aria-pressed={preview}
                  onClick={() => setPreview((v) => !v)}
                >
                  {preview ? t.edit : t.preview}
                </button>
                <button type="button" className="yt-btn" onClick={exportCurrent}>
                  {t.exportMd}
                </button>
                <button
                  type="button"
                  className="yt-btn yt-btn-danger"
                  onClick={() => void deleteCurrent()}
                >
                  {t.deleteNote}
                </button>
              </div>
              {preview ? (
                <div
                  className="yt-md-preview"
                  // HTML is sanitized with DOMPurify before insertion.
                  dangerouslySetInnerHTML={{ __html: previewHtml }}
                />
              ) : (
                <>
                  <label className="yt-label" htmlFor="memo-body">
                    Markdown
                  </label>
                  <textarea
                    id="memo-body"
                    className="yt-textarea"
                    rows={16}
                    value={current.body}
                    placeholder={t.bodyPlaceholder}
                    onChange={(e) => updateCurrent({ body: e.target.value })}
                  />
                </>
              )}
              <p className="yt-muted" aria-live="polite">
                {counts.characters} {t.characters} · {counts.words} {t.words} · {counts.lines}{" "}
                {t.lines}
                {saveState === "saving" && <> · {t.saving}</>}
                {saveState === "saved" && savedAt !== null && (
                  <>
                    {" "}
                    · {t.saved}{" "}
                    {new Intl.DateTimeFormat(tag, { timeStyle: "medium" }).format(savedAt)}
                  </>
                )}
              </p>
            </div>
          ) : (
            <p className="yt-muted">{notes.length === 0 ? t.empty : t.selectNote}</p>
          )}
        </div>
      </div>

      <div className="yt-row">
        <button type="button" className="yt-btn" onClick={exportAll} disabled={notes.length === 0}>
          {t.exportAll}
        </button>
        <button
          type="button"
          className="yt-btn"
          onClick={() => fileInputRef.current?.click()}
        >
          {t.importJson}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void importFile(file);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          className="yt-btn yt-btn-danger"
          onClick={() => void deleteAll()}
          disabled={notes.length === 0}
        >
          {t.deleteAll}
        </button>
      </div>
    </div>
  );
}
