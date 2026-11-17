import { localeTag, type Locale } from "@yunedia/i18n";
import { Button } from "@yunedia/ui/react";
import { lt, type LocalizedText } from "@yunedia/tool-registry/localized";
import { iconSvgMarkup } from "@yunedia/ui/icons";
import { toolIcon } from "@yunedia/ui/tool-icons";
import { useEffect, useRef, useState } from "react";
import FavoriteToggle, { readFavoriteIds } from "./FavoriteToggle";

export interface WorkspaceTool {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  category: string;
  /** Canonical URL of the tool on its own subdomain. */
  url: string;
  available: boolean;
  status: string;
}

export interface WorkspaceCategory {
  id: string;
  name: LocalizedText;
}

interface Props {
  tools: WorkspaceTool[];
  categories: WorkspaceCategory[];
  locale: Locale;
  inProgressLabel: string;
  notStartedLabel: string;
}

interface RecentEntry {
  id: string;
  /** Epoch milliseconds of the click. */
  at: number;
}

interface TodoItem {
  id: string;
  text: string;
  done: boolean;
}

const FAVORITES_KEY = "yt-workspace-favorites";
const RECENT_KEY = "yt-workspace-recent";
const MEMO_KEY = "yt-workspace-memo";
const TODOS_KEY = "yt-workspace-todos";
const RECENT_MAX = 8;

interface WorkspaceStrings {
  favorites: string;
  recentlyUsed: string;
  memo: string;
  todos: string;
  allTools: string;
  jsRequired: string;
  noFavorites: string;
  noRecent: string;
  memoPlaceholder: string;
  saved: string;
  clear: string;
  confirmClear: string;
  todoPlaceholder: string;
  add: string;
  remaining: (n: number) => string;
  deleteItem: string;
  addFavorite: string;
  removeFavorite: string;
}

const STR: Record<string, WorkspaceStrings> = {
  en: {
    favorites: "Favorites",
    recentlyUsed: "Recently used",
    memo: "Quick memo",
    todos: "To-do list",
    allTools: "All tools",
    jsRequired:
      "This section needs JavaScript and browser storage. Enable them to use your personal workspace.",
    noFavorites: "No favorites yet. Tap the star on any tool below to pin it here.",
    noRecent: "Nothing here yet. Tools you open from this page will appear here.",
    memoPlaceholder: "Write a quick note…",
    saved: "Saved",
    clear: "Clear",
    confirmClear: "Click again to confirm",
    todoPlaceholder: "Add a task…",
    add: "Add",
    remaining: (n: number) => (n === 1 ? "1 item remaining" : `${n} items remaining`),
    deleteItem: "Delete",
    addFavorite: "Add to favorites",
    removeFavorite: "Remove from favorites",
  },
  ja: {
    favorites: "お気に入り",
    recentlyUsed: "最近使ったツール",
    memo: "クイックメモ",
    todos: "ToDoリスト",
    allTools: "すべてのツール",
    jsRequired:
      "このセクションを使うには、JavaScriptとブラウザのストレージを有効にしてください。",
    noFavorites: "お気に入りはまだありません。下のツールの星マークを押すとここに追加されます。",
    noRecent: "まだありません。このページから開いたツールがここに表示されます。",
    memoPlaceholder: "ちょっとしたメモを書く…",
    saved: "保存しました",
    clear: "クリア",
    confirmClear: "もう一度押すと消去します",
    todoPlaceholder: "タスクを追加…",
    add: "追加",
    remaining: (n: number) => `残り ${n} 件`,
    deleteItem: "削除",
    addFavorite: "お気に入りに追加",
    removeFavorite: "お気に入りから外す",
  },
  es: {
    favorites: "Favoritos",
    recentlyUsed: "Usadas recientemente",
    memo: "Nota rápida",
    todos: "Lista de tareas",
    allTools: "Todas las herramientas",
    jsRequired:
      "Esta sección necesita JavaScript y el almacenamiento del navegador. Actívalos para usar tu espacio de trabajo personal.",
    noFavorites: "Aún no hay favoritos. Toca la estrella de cualquier herramienta de abajo para fijarla aquí.",
    noRecent: "Aún no hay nada aquí. Las herramientas que abras desde esta página aparecerán aquí.",
    memoPlaceholder: "Escribe una nota rápida…",
    saved: "Guardado",
    clear: "Borrar",
    confirmClear: "Haz clic de nuevo para confirmar",
    todoPlaceholder: "Añadir una tarea…",
    add: "Añadir",
    remaining: (n: number) => (n === 1 ? "Queda 1 tarea" : `Quedan ${n} tareas`),
    deleteItem: "Eliminar",
    addFavorite: "Añadir a favoritos",
    removeFavorite: "Quitar de favoritos",
  },
  fr: {
    favorites: "Favoris",
    recentlyUsed: "Utilisés récemment",
    memo: "Mémo rapide",
    todos: "Liste de tâches",
    allTools: "Tous les outils",
    jsRequired:
      "Cette section nécessite JavaScript et le stockage du navigateur. Activez-les pour utiliser votre espace de travail personnel.",
    noFavorites: "Aucun favori pour le moment. Touchez l'étoile d'un outil ci-dessous pour l'épingler ici.",
    noRecent: "Rien ici pour le moment. Les outils que vous ouvrez depuis cette page apparaîtront ici.",
    memoPlaceholder: "Écrivez une note rapide…",
    saved: "Enregistré",
    clear: "Effacer",
    confirmClear: "Cliquez à nouveau pour confirmer",
    todoPlaceholder: "Ajouter une tâche…",
    add: "Ajouter",
    remaining: (n: number) => (n === 1 ? "1 tâche restante" : `${n} tâches restantes`),
    deleteItem: "Supprimer",
    addFavorite: "Ajouter aux favoris",
    removeFavorite: "Retirer des favoris",
  },
  de: {
    favorites: "Favoriten",
    recentlyUsed: "Zuletzt verwendet",
    memo: "Kurznotiz",
    todos: "Aufgabenliste",
    allTools: "Alle Tools",
    jsRequired:
      "Dieser Bereich benötigt JavaScript und Browser-Speicher. Aktivieren Sie beides, um Ihren persönlichen Arbeitsbereich zu nutzen.",
    noFavorites: "Noch keine Favoriten. Tippen Sie auf den Stern bei einem Tool unten, um es hier anzuheften.",
    noRecent: "Noch nichts hier. Tools, die Sie von dieser Seite öffnen, erscheinen hier.",
    memoPlaceholder: "Eine kurze Notiz schreiben…",
    saved: "Gespeichert",
    clear: "Leeren",
    confirmClear: "Zum Bestätigen erneut klicken",
    todoPlaceholder: "Aufgabe hinzufügen…",
    add: "Hinzufügen",
    remaining: (n: number) => (n === 1 ? "1 Aufgabe übrig" : `${n} Aufgaben übrig`),
    deleteItem: "Löschen",
    addFavorite: "Zu Favoriten hinzufügen",
    removeFavorite: "Aus Favoriten entfernen",
  },
  "pt-BR": {
    favorites: "Favoritos",
    recentlyUsed: "Usadas recentemente",
    memo: "Nota rápida",
    todos: "Lista de tarefas",
    allTools: "Todas as ferramentas",
    jsRequired:
      "Esta seção precisa de JavaScript e do armazenamento do navegador. Ative-os para usar seu espaço de trabalho pessoal.",
    noFavorites: "Nenhum favorito ainda. Toque na estrela de qualquer ferramenta abaixo para fixá-la aqui.",
    noRecent: "Nada aqui ainda. As ferramentas que você abrir a partir desta página aparecerão aqui.",
    memoPlaceholder: "Escreva uma nota rápida…",
    saved: "Salvo",
    clear: "Limpar",
    confirmClear: "Clique novamente para confirmar",
    todoPlaceholder: "Adicionar uma tarefa…",
    add: "Adicionar",
    remaining: (n: number) => (n === 1 ? "1 tarefa restante" : `${n} tarefas restantes`),
    deleteItem: "Excluir",
    addFavorite: "Adicionar aos favoritos",
    removeFavorite: "Remover dos favoritos",
  },
  ko: {
    favorites: "즐겨찾기",
    recentlyUsed: "최근 사용한 도구",
    memo: "빠른 메모",
    todos: "할 일 목록",
    allTools: "모든 도구",
    jsRequired:
      "이 섹션을 사용하려면 JavaScript와 브라우저 저장 공간이 필요합니다. 개인 워크스페이스를 사용하려면 활성화해 주세요.",
    noFavorites: "아직 즐겨찾기가 없습니다. 아래 도구의 별표를 누르면 여기에 고정됩니다.",
    noRecent: "아직 아무것도 없습니다. 이 페이지에서 연 도구가 여기에 표시됩니다.",
    memoPlaceholder: "빠른 메모를 입력하세요…",
    saved: "저장됨",
    clear: "지우기",
    confirmClear: "한 번 더 누르면 지워집니다",
    todoPlaceholder: "작업 추가…",
    add: "추가",
    remaining: (n: number) => `${n}개 남음`,
    deleteItem: "삭제",
    addFavorite: "즐겨찾기에 추가",
    removeFavorite: "즐겨찾기에서 제거",
  },
  "zh-Hans": {
    favorites: "收藏",
    recentlyUsed: "最近使用",
    memo: "快速备忘录",
    todos: "待办列表",
    allTools: "全部工具",
    jsRequired: "此区域需要 JavaScript 和浏览器存储。启用它们以使用您的个人工作区。",
    noFavorites: "暂无收藏。点击下方任意工具的星标即可将其固定到此处。",
    noRecent: "这里暂无内容。您从本页打开的工具会显示在这里。",
    memoPlaceholder: "写一条快速笔记…",
    saved: "已保存",
    clear: "清除",
    confirmClear: "再次点击确认",
    todoPlaceholder: "添加任务…",
    add: "添加",
    remaining: (n: number) => `还剩 ${n} 项`,
    deleteItem: "删除",
    addFavorite: "添加到收藏",
    removeFavorite: "从收藏中移除",
  },
  "zh-Hant": {
    favorites: "收藏",
    recentlyUsed: "最近使用",
    memo: "快速備忘錄",
    todos: "待辦清單",
    allTools: "全部工具",
    jsRequired: "此區域需要 JavaScript 和瀏覽器儲存空間。啟用它們以使用您的個人工作區。",
    noFavorites: "暫無收藏。點擊下方任意工具的星號即可將其固定到此處。",
    noRecent: "這裡暫無內容。您從本頁開啟的工具會顯示在這裡。",
    memoPlaceholder: "寫一條快速筆記…",
    saved: "已儲存",
    clear: "清除",
    confirmClear: "再次點擊確認",
    todoPlaceholder: "新增任務…",
    add: "新增",
    remaining: (n: number) => `還剩 ${n} 項`,
    deleteItem: "刪除",
    addFavorite: "加入收藏",
    removeFavorite: "從收藏中移除",
  },
  hi: {
    favorites: "पसंदीदा",
    recentlyUsed: "हाल में उपयोग किए गए",
    memo: "त्वरित मेमो",
    todos: "कार्य सूची",
    allTools: "सभी टूल",
    jsRequired:
      "इस अनुभाग के लिए JavaScript और ब्राउज़र संग्रहण आवश्यक है। अपने व्यक्तिगत कार्यक्षेत्र का उपयोग करने के लिए उन्हें सक्षम करें।",
    noFavorites: "अभी कोई पसंदीदा नहीं है। यहाँ पिन करने के लिए नीचे किसी भी टूल के तारे पर टैप करें।",
    noRecent: "अभी यहाँ कुछ नहीं है। इस पृष्ठ से खोले गए टूल यहाँ दिखाई देंगे।",
    memoPlaceholder: "एक त्वरित नोट लिखें…",
    saved: "सहेजा गया",
    clear: "साफ़ करें",
    confirmClear: "पुष्टि करने के लिए फिर से क्लिक करें",
    todoPlaceholder: "एक कार्य जोड़ें…",
    add: "जोड़ें",
    remaining: (n: number) => (n === 1 ? "1 कार्य शेष" : `${n} कार्य शेष`),
    deleteItem: "हटाएँ",
    addFavorite: "पसंदीदा में जोड़ें",
    removeFavorite: "पसंदीदा से हटाएँ",
  },
  ar: {
    favorites: "المفضلة",
    recentlyUsed: "المستخدمة مؤخرًا",
    memo: "مذكرة سريعة",
    todos: "قائمة المهام",
    allTools: "كل الأدوات",
    jsRequired: "يحتاج هذا القسم إلى JavaScript وتخزين المتصفح. فعّلهما لاستخدام مساحة عملك الشخصية.",
    noFavorites: "لا توجد عناصر مفضلة بعد. اضغط على النجمة بجانب أي أداة أدناه لتثبيتها هنا.",
    noRecent: "لا شيء هنا بعد. ستظهر هنا الأدوات التي تفتحها من هذه الصفحة.",
    memoPlaceholder: "اكتب ملاحظة سريعة…",
    saved: "تم الحفظ",
    clear: "مسح",
    confirmClear: "انقر مرة أخرى للتأكيد",
    todoPlaceholder: "أضف مهمة…",
    add: "إضافة",
    remaining: (n: number) => (n === 1 ? "تبقّت مهمة واحدة" : `تبقّى ${n} مهام`),
    deleteItem: "حذف",
    addFavorite: "إضافة إلى المفضلة",
    removeFavorite: "إزالة من المفضلة",
  },
  id: {
    favorites: "Favorit",
    recentlyUsed: "Terakhir digunakan",
    memo: "Memo cepat",
    todos: "Daftar tugas",
    allTools: "Semua alat",
    jsRequired:
      "Bagian ini memerlukan JavaScript dan penyimpanan browser. Aktifkan keduanya untuk menggunakan ruang kerja pribadi Anda.",
    noFavorites: "Belum ada favorit. Ketuk bintang pada alat mana pun di bawah untuk menyematkannya di sini.",
    noRecent: "Belum ada apa-apa di sini. Alat yang Anda buka dari halaman ini akan muncul di sini.",
    memoPlaceholder: "Tulis catatan cepat…",
    saved: "Tersimpan",
    clear: "Bersihkan",
    confirmClear: "Klik lagi untuk mengonfirmasi",
    todoPlaceholder: "Tambah tugas…",
    add: "Tambah",
    remaining: (n: number) => `${n} tugas tersisa`,
    deleteItem: "Hapus",
    addFavorite: "Tambahkan ke favorit",
    removeFavorite: "Hapus dari favorit",
  },
};

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: the in-memory state still works this session.
  }
}

function newId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
  }
}

export default function Workspace({
  tools,
  categories,
  locale,
  inProgressLabel,
  notStartedLabel,
}: Props) {
  const s = STR[locale] ?? STR.en;
  const [ready, setReady] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recent, setRecent] = useState<RecentEntry[]>([]);
  const [memo, setMemo] = useState("");
  const [memoSaved, setMemoSaved] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [todoText, setTodoText] = useState("");
  const confirmTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const byId = new Map(tools.map((tool) => [tool.id, tool]));

  useEffect(() => {
    const storedFavorites = readJson<unknown>(FAVORITES_KEY);
    if (Array.isArray(storedFavorites)) {
      setFavorites(storedFavorites.filter((id): id is string => typeof id === "string"));
    }
    const storedRecent = readJson<unknown>(RECENT_KEY);
    if (Array.isArray(storedRecent)) {
      setRecent(
        storedRecent
          .filter(
            (entry): entry is RecentEntry =>
              typeof entry === "object" &&
              entry !== null &&
              typeof (entry as RecentEntry).id === "string" &&
              typeof (entry as RecentEntry).at === "number",
          )
          .slice(0, RECENT_MAX),
      );
    }
    try {
      setMemo(localStorage.getItem(MEMO_KEY) ?? "");
    } catch {
      // Storage blocked: memo starts empty.
    }
    const storedTodos = readJson<unknown>(TODOS_KEY);
    if (Array.isArray(storedTodos)) {
      setTodos(
        storedTodos.filter(
          (item): item is TodoItem =>
            typeof item === "object" &&
            item !== null &&
            typeof (item as TodoItem).id === "string" &&
            typeof (item as TodoItem).text === "string" &&
            typeof (item as TodoItem).done === "boolean",
        ),
      );
    }
    setReady(true);
  }, []);

  const recordUse = (id: string) => {
    setRecent((prev) => {
      const next = [{ id, at: Date.now() }, ...prev.filter((entry) => entry.id !== id)].slice(
        0,
        RECENT_MAX,
      );
      writeJson(RECENT_KEY, next);
      return next;
    });
  };

  const onMemoChange = (value: string) => {
    setMemo(value);
    try {
      localStorage.setItem(MEMO_KEY, value);
      setMemoSaved(true);
    } catch {
      setMemoSaved(false);
    }
  };

  const onClearMemo = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      if (confirmTimer.current) clearTimeout(confirmTimer.current);
      confirmTimer.current = setTimeout(() => setConfirmClear(false), 3000);
      return;
    }
    if (confirmTimer.current) clearTimeout(confirmTimer.current);
    setConfirmClear(false);
    onMemoChange("");
  };

  const addTodo = () => {
    const text = todoText.trim();
    if (!text) return;
    const next = [...todos, { id: newId(), text, done: false }];
    setTodos(next);
    writeJson(TODOS_KEY, next);
    setTodoText("");
  };

  const toggleTodo = (id: string) => {
    const next = todos.map((item) => (item.id === id ? { ...item, done: !item.done } : item));
    setTodos(next);
    writeJson(TODOS_KEY, next);
  };

  const deleteTodo = (id: string) => {
    const next = todos.filter((item) => item.id !== id);
    setTodos(next);
    writeJson(TODOS_KEY, next);
  };

  const categoryName = (id: string) => {
    const cat = categories.find((c) => c.id === id);
    return cat ? lt(cat.name, locale) : id;
  };

  // Card structure mirrors ToolCard.astro / MyYunedia (UI-3/UI-4):
  // wrapper div, stretched-link anchor, favourite toggle as a
  // sibling control. The toggle owns the storage write (the same
  // store this page reads); onToggle re-reads it so the sections
  // above stay consistent in the same tab.
  const renderCard = (tool: WorkspaceTool, extra?: string) => {
    const name = lt(tool.name, locale);
    const desc = lt(tool.description, locale);
    const icon = (
      <span
        className="yt-tool-card-icon"
        aria-hidden="true"
        dangerouslySetInnerHTML={{
          __html: iconSvgMarkup(toolIcon(tool.id, tool.category), 22),
        }}
      />
    );
    const toggle = (
      <FavoriteToggle
        toolId={tool.id}
        toolName={name}
        addLabel={s.addFavorite}
        removeLabel={s.removeFavorite}
        onToggle={() => setFavorites(readFavoriteIds())}
      />
    );
    if (tool.available) {
      return (
        <div key={tool.id} className="yt-card yt-tool-card yt-tool-card-wrap">
          <a
            className="yt-tool-card-link"
            href={tool.url}
            onClick={() => recordUse(tool.id)}
          >
            {icon}
            <h3 className="yt-tool-card-name">{name}</h3>
            <p>{desc}</p>
            {extra ? <p className="yt-muted">{extra}</p> : null}
            <span className="yt-tool-card-cat">{categoryName(tool.category)}</span>
          </a>
          {toggle}
        </div>
      );
    }
    return (
      <div key={tool.id} className="yt-card yt-tool-card yt-tool-card-wrap">
        <div className="yt-tool-card-body" aria-disabled="true">
          {icon}
          <h3 className="yt-tool-card-name">{name}</h3>
          <p>{desc}</p>
          <p className="yt-tool-card-status">
            {tool.status === "IN_PROGRESS" ? inProgressLabel : notStartedLabel}
          </p>
          {extra ? <p className="yt-muted">{extra}</p> : null}
          <span className="yt-tool-card-cat">{categoryName(tool.category)}</span>
        </div>
        {toggle}
      </div>
    );
  };

  const favoriteTools = favorites
    .map((id) => byId.get(id))
    .filter((tool): tool is WorkspaceTool => tool !== undefined);
  const recentTools = recent
    .map((entry) => ({ entry, tool: byId.get(entry.id) }))
    .filter((pair): pair is { entry: RecentEntry; tool: WorkspaceTool } => pair.tool !== undefined);
  const remaining = todos.filter((item) => !item.done).length;
  const timeFormat = new Intl.DateTimeFormat(localeTag(locale), {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div>
      <section className="yt-section">
        <h2>{s.favorites}</h2>
        {!ready ? (
          <p className="yt-muted">{s.jsRequired}</p>
        ) : favoriteTools.length === 0 ? (
          <p className="yt-muted">{s.noFavorites}</p>
        ) : (
          <div className="yt-grid">{favoriteTools.map((tool) => renderCard(tool))}</div>
        )}
      </section>

      <section className="yt-section">
        <h2>{s.recentlyUsed}</h2>
        {!ready ? (
          <p className="yt-muted">{s.jsRequired}</p>
        ) : recentTools.length === 0 ? (
          <p className="yt-muted">{s.noRecent}</p>
        ) : (
          <div className="yt-grid">
            {recentTools.map(({ entry, tool }) =>
              renderCard(tool, timeFormat.format(new Date(entry.at))),
            )}
          </div>
        )}
      </section>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "24px",
        }}
      >
        <section className="yt-section">
          <h2>{s.memo}</h2>
          {!ready ? (
            <p className="yt-muted">{s.jsRequired}</p>
          ) : (
            <>
              <textarea
                className="yt-textarea"
                value={memo}
                onChange={(event) => onMemoChange(event.target.value)}
                placeholder={s.memoPlaceholder}
                aria-label={s.memo}
              />
              <div className="yt-row">
                <span className="yt-muted" role="status">
                  {memoSaved ? s.saved : ""}
                </span>
                <Button
                  variant={confirmClear ? "danger" : "secondary"}
                  onClick={onClearMemo}
                >
                  {confirmClear ? s.confirmClear : s.clear}
                </Button>
              </div>
            </>
          )}
        </section>

        <section className="yt-section">
          <h2>{s.todos}</h2>
          {!ready ? (
            <p className="yt-muted">{s.jsRequired}</p>
          ) : (
            <>
              <div className="yt-row" style={{ flexWrap: "nowrap" }}>
                <input
                  className="yt-input"
                  type="text"
                  value={todoText}
                  onChange={(event) => setTodoText(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addTodo();
                    }
                  }}
                  placeholder={s.todoPlaceholder}
                  aria-label={s.todoPlaceholder}
                />
                <Button variant="primary" onClick={addTodo}>
                  {s.add}
                </Button>
              </div>
              <p className="yt-muted">{s.remaining(remaining)}</p>
              {todos.length > 0 && (
                <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                  {todos.map((item) => (
                    <li
                      key={item.id}
                      className="yt-row"
                      style={{ justifyContent: "space-between", flexWrap: "nowrap" }}
                    >
                      <label style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                        <input
                          type="checkbox"
                          checked={item.done}
                          onChange={() => toggleTodo(item.id)}
                        />
                        <span
                          style={
                            item.done
                              ? { textDecoration: "line-through", color: "var(--yt-text-soft)" }
                              : undefined
                          }
                        >
                          {item.text}
                        </span>
                      </label>
                      <Button
                        aria-label={`${s.deleteItem}: ${item.text}`}
                        onClick={() => deleteTodo(item.id)}
                      >
                        {s.deleteItem}
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </section>
      </div>

      <section className="yt-section">
        <h2>{s.allTools}</h2>
        {categories.map((cat) => {
          const catTools = tools.filter((tool) => tool.category === cat.id);
          if (catTools.length === 0) return null;
          return (
            <section key={cat.id} className="yt-section">
              <h3>{lt(cat.name, locale)}</h3>
              <div className="yt-grid">{catTools.map((tool) => renderCard(tool))}</div>
            </section>
          );
        })}
      </section>
    </div>
  );
}
