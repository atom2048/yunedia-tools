import { useEffect, useMemo, useState } from "react";
import { type Locale } from "@yunedia/i18n";
import { getAll, put, remove } from "../lib/idb";

export type ListKind = "checklist" | "todo" | "shopping";

export interface ListItem {
  id: string;
  text: string;
  done: boolean;
}

export interface TodoList {
  id: string;
  name: string;
  kind: ListKind;
  items: ListItem[];
  createdAt: number;
}

const dict = {
  en: {
    loading: "Loading…",
    newListName: "New list name",
    kind: "Type",
    kinds: { checklist: "Checklist", todo: "ToDo", shopping: "Shopping list" },
    createList: "Create list",
    selectList: "Your lists",
    rename: "List name",
    deleteList: "Delete list",
    confirmDeleteList: "Delete this list and all its items? This cannot be undone.",
    addItemPlaceholder: "Add an item…",
    addItem: "Add item",
    clearCompleted: "Clear completed",
    deleteItem: "Delete item",
    moveUp: "Move up",
    moveDown: "Move down",
    progress: (done: number, total: number) => `${done} of ${total} done`,
    emptyLists: "No lists yet. Create your first list above.",
    emptyItems: "No items yet. Add the first item below.",
    selectPrompt: "Select a list, or create a new one.",
    storageError: "Storage is unavailable in this browser, so changes cannot be saved.",
  },
  ja: {
    loading: "読み込み中…",
    newListName: "新しいリスト名",
    kind: "種類",
    kinds: { checklist: "チェックリスト", todo: "ToDo", shopping: "買い物リスト" },
    createList: "リストを作成",
    selectList: "リスト一覧",
    rename: "リスト名",
    deleteList: "リストを削除",
    confirmDeleteList: "このリストとすべての項目を削除しますか？元に戻せません。",
    addItemPlaceholder: "項目を追加…",
    addItem: "項目を追加",
    clearCompleted: "完了済みを消す",
    deleteItem: "項目を削除",
    moveUp: "上へ",
    moveDown: "下へ",
    progress: (done: number, total: number) => `${total}件中${done}件完了`,
    emptyLists: "リストはまだありません。上から最初のリストを作成しましょう。",
    emptyItems: "項目はまだありません。下から最初の項目を追加しましょう。",
    selectPrompt: "リストを選ぶか、新規作成してください。",
    storageError: "このブラウザでは保存機能を利用できないため、変更を保存できません。",
  },
  es: {
    loading: "Cargando…",
    newListName: "Nombre de la nueva lista",
    kind: "Tipo",
    kinds: { checklist: "Lista de verificación", todo: "Tareas", shopping: "Lista de compras" },
    createList: "Crear lista",
    selectList: "Tus listas",
    rename: "Nombre de la lista",
    deleteList: "Eliminar lista",
    confirmDeleteList: "¿Eliminar esta lista y todos sus elementos? No se puede deshacer.",
    addItemPlaceholder: "Añadir un elemento…",
    addItem: "Añadir elemento",
    clearCompleted: "Borrar completados",
    deleteItem: "Eliminar elemento",
    moveUp: "Subir",
    moveDown: "Bajar",
    progress: (done: number, total: number) => `${done} de ${total} completados`,
    emptyLists: "Aún no hay listas. Crea tu primera lista arriba.",
    emptyItems: "Aún no hay elementos. Añade el primero abajo.",
    selectPrompt: "Selecciona una lista o crea una nueva.",
    storageError: "El almacenamiento no está disponible en este navegador, por lo que los cambios no se pueden guardar.",
  },
  fr: {
    loading: "Chargement…",
    newListName: "Nom de la nouvelle liste",
    kind: "Type",
    kinds: { checklist: "Liste de contrôle", todo: "À faire", shopping: "Liste de courses" },
    createList: "Créer la liste",
    selectList: "Vos listes",
    rename: "Nom de la liste",
    deleteList: "Supprimer la liste",
    confirmDeleteList: "Supprimer cette liste et tous ses éléments ? Cette action est irréversible.",
    addItemPlaceholder: "Ajouter un élément…",
    addItem: "Ajouter",
    clearCompleted: "Effacer les terminés",
    deleteItem: "Supprimer l'élément",
    moveUp: "Monter",
    moveDown: "Descendre",
    progress: (done: number, total: number) => `${done} sur ${total} terminés`,
    emptyLists: "Aucune liste pour le moment. Créez votre première liste ci-dessus.",
    emptyItems: "Aucun élément pour le moment. Ajoutez le premier ci-dessous.",
    selectPrompt: "Sélectionnez une liste ou créez-en une nouvelle.",
    storageError: "Le stockage n'est pas disponible dans ce navigateur, les modifications ne peuvent donc pas être enregistrées.",
  },
  de: {
    loading: "Wird geladen…",
    newListName: "Name der neuen Liste",
    kind: "Typ",
    kinds: { checklist: "Checkliste", todo: "ToDo", shopping: "Einkaufsliste" },
    createList: "Liste erstellen",
    selectList: "Ihre Listen",
    rename: "Listenname",
    deleteList: "Liste löschen",
    confirmDeleteList: "Diese Liste und alle ihre Einträge löschen? Dies kann nicht rückgängig gemacht werden.",
    addItemPlaceholder: "Eintrag hinzufügen…",
    addItem: "Eintrag hinzufügen",
    clearCompleted: "Erledigte löschen",
    deleteItem: "Eintrag löschen",
    moveUp: "Nach oben",
    moveDown: "Nach unten",
    progress: (done: number, total: number) => `${done} von ${total} erledigt`,
    emptyLists: "Noch keine Listen. Erstellen Sie oben Ihre erste Liste.",
    emptyItems: "Noch keine Einträge. Fügen Sie unten den ersten hinzu.",
    selectPrompt: "Wählen Sie eine Liste oder erstellen Sie eine neue.",
    storageError: "Speicher ist in diesem Browser nicht verfügbar, daher können Änderungen nicht gespeichert werden.",
  },
  "pt-BR": {
    loading: "Carregando…",
    newListName: "Nome da nova lista",
    kind: "Tipo",
    kinds: { checklist: "Lista de verificação", todo: "Tarefas", shopping: "Lista de compras" },
    createList: "Criar lista",
    selectList: "Suas listas",
    rename: "Nome da lista",
    deleteList: "Excluir lista",
    confirmDeleteList: "Excluir esta lista e todos os seus itens? Isso não pode ser desfeito.",
    addItemPlaceholder: "Adicionar um item…",
    addItem: "Adicionar item",
    clearCompleted: "Limpar concluídos",
    deleteItem: "Excluir item",
    moveUp: "Mover para cima",
    moveDown: "Mover para baixo",
    progress: (done: number, total: number) => `${done} de ${total} concluídos`,
    emptyLists: "Nenhuma lista ainda. Crie sua primeira lista acima.",
    emptyItems: "Nenhum item ainda. Adicione o primeiro abaixo.",
    selectPrompt: "Selecione uma lista ou crie uma nova.",
    storageError: "O armazenamento não está disponível neste navegador, portanto as alterações não podem ser salvas.",
  },
  ko: {
    loading: "로딩 중…",
    newListName: "새 목록 이름",
    kind: "종류",
    kinds: { checklist: "체크리스트", todo: "할 일", shopping: "쇼핑 목록" },
    createList: "목록 만들기",
    selectList: "내 목록",
    rename: "목록 이름",
    deleteList: "목록 삭제",
    confirmDeleteList: "이 목록과 모든 항목을 삭제할까요? 되돌릴 수 없습니다.",
    addItemPlaceholder: "항목 추가…",
    addItem: "항목 추가",
    clearCompleted: "완료 항목 지우기",
    deleteItem: "항목 삭제",
    moveUp: "위로",
    moveDown: "아래로",
    progress: (done: number, total: number) => `${total}개 중 ${done}개 완료`,
    emptyLists: "아직 목록이 없습니다. 위에서 첫 목록을 만드세요.",
    emptyItems: "아직 항목이 없습니다. 아래에서 첫 항목을 추가하세요.",
    selectPrompt: "목록을 선택하거나 새 목록을 만드세요.",
    storageError: "이 브라우저에서는 저장소를 사용할 수 없어 변경 사항을 저장할 수 없습니다.",
  },
  "zh-Hans": {
    loading: "加载中…",
    newListName: "新列表名称",
    kind: "类型",
    kinds: { checklist: "清单", todo: "待办事项", shopping: "购物清单" },
    createList: "创建列表",
    selectList: "你的列表",
    rename: "列表名称",
    deleteList: "删除列表",
    confirmDeleteList: "删除此列表及其所有项目？此操作无法撤销。",
    addItemPlaceholder: "添加项目…",
    addItem: "添加项目",
    clearCompleted: "清除已完成",
    deleteItem: "删除项目",
    moveUp: "上移",
    moveDown: "下移",
    progress: (done: number, total: number) => `已完成 ${done}/${total}`,
    emptyLists: "还没有列表。在上方创建第一个列表。",
    emptyItems: "还没有项目。在下方添加第一个项目。",
    selectPrompt: "选择一个列表，或新建一个。",
    storageError: "此浏览器无法使用存储，因此无法保存更改。",
  },
  "zh-Hant": {
    loading: "載入中…",
    newListName: "新清單名稱",
    kind: "類型",
    kinds: { checklist: "核對清單", todo: "待辦事項", shopping: "購物清單" },
    createList: "建立清單",
    selectList: "你的清單",
    rename: "清單名稱",
    deleteList: "刪除清單",
    confirmDeleteList: "刪除此清單及其所有項目？此操作無法復原。",
    addItemPlaceholder: "新增項目…",
    addItem: "新增項目",
    clearCompleted: "清除已完成",
    deleteItem: "刪除項目",
    moveUp: "上移",
    moveDown: "下移",
    progress: (done: number, total: number) => `已完成 ${done}/${total}`,
    emptyLists: "還沒有清單。在上方建立第一份清單。",
    emptyItems: "還沒有項目。在下方新增第一個項目。",
    selectPrompt: "選取一份清單，或新增一份。",
    storageError: "此瀏覽器無法使用儲存空間，因此無法儲存變更。",
  },
  hi: {
    loading: "लोड हो रहा है…",
    newListName: "नई सूची का नाम",
    kind: "प्रकार",
    kinds: { checklist: "चेकलिस्ट", todo: "कार्य सूची", shopping: "खरीदारी सूची" },
    createList: "सूची बनाएँ",
    selectList: "आपकी सूचियाँ",
    rename: "सूची का नाम",
    deleteList: "सूची हटाएँ",
    confirmDeleteList: "यह सूची और इसके सभी आइटम हटाएँ? इसे पूर्ववत नहीं किया जा सकता।",
    addItemPlaceholder: "आइटम जोड़ें…",
    addItem: "आइटम जोड़ें",
    clearCompleted: "पूर्ण आइटम हटाएँ",
    deleteItem: "आइटम हटाएँ",
    moveUp: "ऊपर ले जाएँ",
    moveDown: "नीचे ले जाएँ",
    progress: (done: number, total: number) => `${total} में से ${done} पूर्ण`,
    emptyLists: "अभी कोई सूची नहीं है। ऊपर अपनी पहली सूची बनाएँ।",
    emptyItems: "अभी कोई आइटम नहीं है। नीचे पहला आइटम जोड़ें।",
    selectPrompt: "कोई सूची चुनें या नई बनाएँ।",
    storageError: "इस ब्राउज़र में संग्रहण उपलब्ध नहीं है, इसलिए परिवर्तन सहेजे नहीं जा सकते।",
  },
  ar: {
    loading: "جارٍ التحميل…",
    newListName: "اسم القائمة الجديدة",
    kind: "النوع",
    kinds: { checklist: "قائمة تحقق", todo: "مهام", shopping: "قائمة تسوق" },
    createList: "إنشاء قائمة",
    selectList: "قوائمك",
    rename: "اسم القائمة",
    deleteList: "حذف القائمة",
    confirmDeleteList: "حذف هذه القائمة وجميع عناصرها؟ لا يمكن التراجع عن هذا.",
    addItemPlaceholder: "أضف عنصرًا…",
    addItem: "إضافة عنصر",
    clearCompleted: "مسح المكتملة",
    deleteItem: "حذف العنصر",
    moveUp: "نقل لأعلى",
    moveDown: "نقل لأسفل",
    progress: (done: number, total: number) => `اكتمل ${done} من ${total}`,
    emptyLists: "لا توجد قوائم بعد. أنشئ قائمتك الأولى أعلاه.",
    emptyItems: "لا توجد عناصر بعد. أضف العنصر الأول أدناه.",
    selectPrompt: "اختر قائمة أو أنشئ واحدة جديدة.",
    storageError: "التخزين غير متاح في هذا المتصفح، لذلك لا يمكن حفظ التغييرات.",
  },
  id: {
    loading: "Memuat…",
    newListName: "Nama daftar baru",
    kind: "Jenis",
    kinds: { checklist: "Daftar periksa", todo: "Tugas", shopping: "Daftar belanja" },
    createList: "Buat daftar",
    selectList: "Daftar Anda",
    rename: "Nama daftar",
    deleteList: "Hapus daftar",
    confirmDeleteList: "Hapus daftar ini beserta semua itemnya? Tindakan ini tidak dapat dibatalkan.",
    addItemPlaceholder: "Tambahkan item…",
    addItem: "Tambah item",
    clearCompleted: "Hapus yang selesai",
    deleteItem: "Hapus item",
    moveUp: "Pindah ke atas",
    moveDown: "Pindah ke bawah",
    progress: (done: number, total: number) => `${done} dari ${total} selesai`,
    emptyLists: "Belum ada daftar. Buat daftar pertama Anda di atas.",
    emptyItems: "Belum ada item. Tambahkan item pertama di bawah.",
    selectPrompt: "Pilih daftar, atau buat yang baru.",
    storageError: "Penyimpanan tidak tersedia di browser ini, sehingga perubahan tidak dapat disimpan.",
  },
} as const;

function newId(prefix: string): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export default function ListApp({ locale }: { locale: Locale }) {
  const t = dict[locale] ?? dict.en;
  const [loaded, setLoaded] = useState(false);
  const [storageOk, setStorageOk] = useState(true);
  const [lists, setLists] = useState<TodoList[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [newKind, setNewKind] = useState<ListKind>("checklist");
  const [itemText, setItemText] = useState("");

  useEffect(() => {
    let cancelled = false;
    getAll<TodoList>("lists")
      .then((all) => {
        if (cancelled) return;
        const sorted = [...all].sort((a, b) => a.createdAt - b.createdAt);
        setLists(sorted);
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
    () => lists.find((l) => l.id === selectedId) ?? null,
    [lists, selectedId],
  );

  /** Persist a changed list immediately, in state and in IndexedDB. */
  function saveList(next: TodoList) {
    setLists((prev) => prev.map((l) => (l.id === next.id ? next : l)));
    void put<TodoList>("lists", next).catch(() => setStorageOk(false));
  }

  async function createList() {
    const name = newName.trim();
    if (!name) return;
    const list: TodoList = {
      id: newId("list"),
      name,
      kind: newKind,
      items: [],
      createdAt: Date.now(),
    };
    setLists((prev) => [...prev, list]);
    setSelectedId(list.id);
    setNewName("");
    try {
      await put<TodoList>("lists", list);
    } catch {
      setStorageOk(false);
    }
  }

  async function deleteCurrentList() {
    if (!current) return;
    if (!window.confirm(t.confirmDeleteList)) return;
    const id = current.id;
    setLists((prev) => {
      const next = prev.filter((l) => l.id !== id);
      setSelectedId(next[0]?.id ?? null);
      return next;
    });
    try {
      await remove("lists", id);
    } catch {
      setStorageOk(false);
    }
  }

  function commitRename(value: string) {
    if (!current) return;
    const name = value.trim();
    if (!name || name === current.name) return;
    saveList({ ...current, name });
  }

  function addItem() {
    if (!current) return;
    const text = itemText.trim();
    if (!text) return;
    saveList({
      ...current,
      items: [...current.items, { id: newId("item"), text, done: false }],
    });
    setItemText("");
  }

  function toggleItem(itemId: string) {
    if (!current) return;
    saveList({
      ...current,
      items: current.items.map((item) =>
        item.id === itemId ? { ...item, done: !item.done } : item,
      ),
    });
  }

  function deleteItem(itemId: string) {
    if (!current) return;
    saveList({ ...current, items: current.items.filter((item) => item.id !== itemId) });
  }

  function moveItem(itemId: string, delta: -1 | 1) {
    if (!current) return;
    const index = current.items.findIndex((item) => item.id === itemId);
    const target = index + delta;
    if (index < 0 || target < 0 || target >= current.items.length) return;
    const items = [...current.items];
    const [moved] = items.splice(index, 1);
    if (!moved) return;
    items.splice(target, 0, moved);
    saveList({ ...current, items });
  }

  function clearCompleted() {
    if (!current) return;
    saveList({ ...current, items: current.items.filter((item) => !item.done) });
  }

  if (!loaded) return <p className="yt-muted">{t.loading}</p>;

  const doneCount = current ? current.items.filter((i) => i.done).length : 0;
  const totalCount = current ? current.items.length : 0;
  const progressPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  return (
    <div>
      {!storageOk && <p className="yt-error">{t.storageError}</p>}

      <form
        className="yt-row"
        onSubmit={(e) => {
          e.preventDefault();
          void createList();
        }}
      >
        <div>
          <label className="yt-label" htmlFor="list-new-name">
            {t.newListName}
          </label>
          <input
            id="list-new-name"
            className="yt-input"
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
        </div>
        <div>
          <label className="yt-label" htmlFor="list-new-kind">
            {t.kind}
          </label>
          <select
            id="list-new-kind"
            className="yt-select"
            value={newKind}
            onChange={(e) => setNewKind(e.target.value as ListKind)}
          >
            {(Object.keys(t.kinds) as ListKind[]).map((kind) => (
              <option key={kind} value={kind}>
                {t.kinds[kind]}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="yt-btn yt-btn-primary" disabled={!newName.trim()}>
          {t.createList}
        </button>
      </form>

      {lists.length === 0 ? (
        <p className="yt-muted">{t.emptyLists}</p>
      ) : (
        <div>
          <label className="yt-label" htmlFor="list-select">
            {t.selectList}
          </label>
          <select
            id="list-select"
            className="yt-select"
            value={selectedId ?? ""}
            onChange={(e) => setSelectedId(e.target.value)}
          >
            {lists.map((list) => (
              <option key={list.id} value={list.id}>
                {list.name} ({t.kinds[list.kind]})
              </option>
            ))}
          </select>
        </div>
      )}

      {current ? (
        <div>
          <label className="yt-label" htmlFor="list-rename">
            {t.rename}
          </label>
          <input
            key={current.id}
            id="list-rename"
            className="yt-input"
            type="text"
            defaultValue={current.name}
            onBlur={(e) => commitRename(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitRename(e.currentTarget.value);
                e.currentTarget.blur();
              }
            }}
          />
          <p className="yt-muted">
            {t.kinds[current.kind]} · {t.progress(doneCount, totalCount)}
          </p>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={totalCount}
            aria-valuenow={doneCount}
            aria-label={t.progress(doneCount, totalCount)}
            style={{
              height: "10px",
              borderRadius: "999px",
              background: "var(--yt-bg-soft)",
              border: "1px solid var(--yt-border)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${progressPct}%`,
                background: "var(--yt-success)",
                transition: "width 200ms ease",
              }}
            />
          </div>

          {current.items.length === 0 ? (
            <p className="yt-muted">{t.emptyItems}</p>
          ) : (
            <ul className="m-0 list-none p-0">
              {current.items.map((item, index) => (
                <li key={item.id} className="yt-row">
                  <input
                    type="checkbox"
                    checked={item.done}
                    aria-label={item.text}
                    onChange={() => toggleItem(item.id)}
                  />
                  <span
                    className="min-w-0 flex-1"
                    style={item.done ? { textDecoration: "line-through", opacity: 0.6 } : undefined}
                  >
                    {item.text}
                  </span>
                  <button
                    type="button"
                    className="yt-btn"
                    disabled={index === 0}
                    aria-label={`${t.moveUp}: ${item.text}`}
                    onClick={() => moveItem(item.id, -1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="yt-btn"
                    disabled={index === current.items.length - 1}
                    aria-label={`${t.moveDown}: ${item.text}`}
                    onClick={() => moveItem(item.id, 1)}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="yt-btn yt-btn-danger"
                    aria-label={`${t.deleteItem}: ${item.text}`}
                    onClick={() => deleteItem(item.id)}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form
            className="yt-row"
            onSubmit={(e) => {
              e.preventDefault();
              addItem();
            }}
          >
            <input
              className="yt-input"
              type="text"
              value={itemText}
              placeholder={t.addItemPlaceholder}
              aria-label={t.addItemPlaceholder}
              onChange={(e) => setItemText(e.target.value)}
            />
            <button type="submit" className="yt-btn yt-btn-primary" disabled={!itemText.trim()}>
              {t.addItem}
            </button>
          </form>

          <div className="yt-row">
            <button
              type="button"
              className="yt-btn"
              onClick={clearCompleted}
              disabled={doneCount === 0}
            >
              {t.clearCompleted}
            </button>
            <button
              type="button"
              className="yt-btn yt-btn-danger"
              onClick={() => void deleteCurrentList()}
            >
              {t.deleteList}
            </button>
          </div>
        </div>
      ) : (
        lists.length > 0 && <p className="yt-muted">{t.selectPrompt}</p>
      )}
    </div>
  );
}
