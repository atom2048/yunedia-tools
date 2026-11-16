import { useEffect, useMemo, useState } from "react";
import { localeTag, type Locale } from "@yunedia/i18n";
import { downloadText } from "../lib/download";

export interface CounterEntry {
  at: number;
  value: number;
}

export interface Counter {
  id: string;
  name: string;
  value: number;
  step: number;
  history: CounterEntry[];
}

export interface CounterState {
  counters: Counter[];
}

const STORAGE_KEY = "yt-counters";
const HISTORY_LIMIT = 200;

const dict = {
  en: {
    total: "Total",
    addCounter: "Add counter",
    defaultName: (n: number) => `Counter ${n}`,
    nameLabel: "Counter name",
    step: "Step",
    reset: "Reset",
    delete: "Delete counter",
    history: "History",
    exportCsv: "Export CSV",
    empty: "No counters. Add one to start counting.",
    noHistory: "No changes recorded yet.",
    storageError: "localStorage is unavailable in this browser, so counters cannot be saved.",
  },
  ja: {
    total: "合計",
    addCounter: "カウンターを追加",
    defaultName: (n: number) => `カウンター ${n}`,
    nameLabel: "カウンター名",
    step: "ステップ",
    reset: "リセット",
    delete: "カウンターを削除",
    history: "履歴",
    exportCsv: "CSVで書き出す",
    empty: "カウンターがありません。追加して数え始めましょう。",
    noHistory: "まだ変更が記録されていません。",
    storageError: "このブラウザではlocalStorageを利用できないため、カウンターを保存できません。",
  },
  es: {
    total: "Total",
    addCounter: "Añadir contador",
    defaultName: (n: number) => `Contador ${n}`,
    nameLabel: "Nombre del contador",
    step: "Paso",
    reset: "Restablecer",
    delete: "Eliminar contador",
    history: "Historial",
    exportCsv: "Exportar CSV",
    empty: "No hay contadores. Añade uno para empezar a contar.",
    noHistory: "Aún no se han registrado cambios.",
    storageError: "localStorage no está disponible en este navegador, por lo que los contadores no se pueden guardar.",
  },
  fr: {
    total: "Total",
    addCounter: "Ajouter un compteur",
    defaultName: (n: number) => `Compteur ${n}`,
    nameLabel: "Nom du compteur",
    step: "Pas",
    reset: "Réinitialiser",
    delete: "Supprimer le compteur",
    history: "Historique",
    exportCsv: "Exporter en CSV",
    empty: "Aucun compteur. Ajoutez-en un pour commencer à compter.",
    noHistory: "Aucun changement enregistré pour le moment.",
    storageError: "localStorage n'est pas disponible dans ce navigateur, les compteurs ne peuvent donc pas être enregistrés.",
  },
  de: {
    total: "Gesamt",
    addCounter: "Zähler hinzufügen",
    defaultName: (n: number) => `Zähler ${n}`,
    nameLabel: "Zählername",
    step: "Schritt",
    reset: "Zurücksetzen",
    delete: "Zähler löschen",
    history: "Verlauf",
    exportCsv: "Als CSV exportieren",
    empty: "Keine Zähler vorhanden. Fügen Sie einen hinzu, um zu zählen.",
    noHistory: "Noch keine Änderungen aufgezeichnet.",
    storageError: "localStorage ist in diesem Browser nicht verfügbar, daher können Zähler nicht gespeichert werden.",
  },
  "pt-BR": {
    total: "Total",
    addCounter: "Adicionar contador",
    defaultName: (n: number) => `Contador ${n}`,
    nameLabel: "Nome do contador",
    step: "Passo",
    reset: "Zerar",
    delete: "Excluir contador",
    history: "Histórico",
    exportCsv: "Exportar CSV",
    empty: "Nenhum contador. Adicione um para começar a contar.",
    noHistory: "Nenhuma alteração registrada ainda.",
    storageError: "O localStorage não está disponível neste navegador, portanto os contadores não podem ser salvos.",
  },
  ko: {
    total: "합계",
    addCounter: "카운터 추가",
    defaultName: (n: number) => `카운터 ${n}`,
    nameLabel: "카운터 이름",
    step: "단계",
    reset: "초기화",
    delete: "카운터 삭제",
    history: "기록",
    exportCsv: "CSV로 내보내기",
    empty: "카운터가 없습니다. 추가해서 세어 보세요.",
    noHistory: "아직 기록된 변경이 없습니다.",
    storageError: "이 브라우저에서는 localStorage를 사용할 수 없어 카운터를 저장할 수 없습니다.",
  },
  "zh-Hans": {
    total: "总计",
    addCounter: "添加计数器",
    defaultName: (n: number) => `计数器 ${n}`,
    nameLabel: "计数器名称",
    step: "步长",
    reset: "重置",
    delete: "删除计数器",
    history: "历史记录",
    exportCsv: "导出 CSV",
    empty: "没有计数器。添加一个开始计数。",
    noHistory: "尚无变更记录。",
    storageError: "此浏览器无法使用 localStorage，因此无法保存计数器。",
  },
  "zh-Hant": {
    total: "總計",
    addCounter: "新增計數器",
    defaultName: (n: number) => `計數器 ${n}`,
    nameLabel: "計數器名稱",
    step: "步進",
    reset: "重設",
    delete: "刪除計數器",
    history: "歷史記錄",
    exportCsv: "匯出 CSV",
    empty: "沒有計數器。新增一個開始計數。",
    noHistory: "尚無變更記錄。",
    storageError: "此瀏覽器無法使用 localStorage，因此無法儲存計數器。",
  },
  hi: {
    total: "कुल",
    addCounter: "काउंटर जोड़ें",
    defaultName: (n: number) => `काउंटर ${n}`,
    nameLabel: "काउंटर का नाम",
    step: "चरण",
    reset: "रीसेट",
    delete: "काउंटर हटाएँ",
    history: "इतिहास",
    exportCsv: "CSV निर्यात करें",
    empty: "कोई काउंटर नहीं है। गिनती शुरू करने के लिए एक जोड़ें।",
    noHistory: "अभी कोई परिवर्तन दर्ज नहीं है।",
    storageError: "इस ब्राउज़र में localStorage उपलब्ध नहीं है, इसलिए काउंटर सहेजे नहीं जा सकते।",
  },
  ar: {
    total: "المجموع",
    addCounter: "إضافة عدّاد",
    defaultName: (n: number) => `عدّاد ${n}`,
    nameLabel: "اسم العدّاد",
    step: "الخطوة",
    reset: "إعادة تعيين",
    delete: "حذف العدّاد",
    history: "السجل",
    exportCsv: "تصدير CSV",
    empty: "لا توجد عدّادات. أضف واحدًا لبدء العد.",
    noHistory: "لا توجد تغييرات مسجلة بعد.",
    storageError: "localStorage غير متاح في هذا المتصفح، لذلك لا يمكن حفظ العدّادات.",
  },
  id: {
    total: "Total",
    addCounter: "Tambah penghitung",
    defaultName: (n: number) => `Penghitung ${n}`,
    nameLabel: "Nama penghitung",
    step: "Langkah",
    reset: "Atur ulang",
    delete: "Hapus penghitung",
    history: "Riwayat",
    exportCsv: "Ekspor CSV",
    empty: "Tidak ada penghitung. Tambahkan satu untuk mulai menghitung.",
    noHistory: "Belum ada perubahan yang tercatat.",
    storageError: "localStorage tidak tersedia di browser ini, sehingga penghitung tidak dapat disimpan.",
  },
} as const;

function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `counter-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function isCounter(value: unknown): value is Counter {
  if (typeof value !== "object" || value === null) return false;
  const c = value as Record<string, unknown>;
  return (
    typeof c.id === "string" &&
    typeof c.name === "string" &&
    typeof c.value === "number" &&
    typeof c.step === "number" &&
    Array.isArray(c.history)
  );
}

function defaultState(locale: Locale): CounterState {
  return {
    counters: [
      {
        id: newId(),
        name: (dict[locale] ?? dict.en).defaultName(1),
        value: 0,
        step: 1,
        history: [{ at: Date.now(), value: 0 }],
      },
    ],
  };
}

function loadState(locale: Locale): CounterState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState(locale);
    const parsed = JSON.parse(raw) as Partial<CounterState>;
    if (!parsed || !Array.isArray(parsed.counters)) return defaultState(locale);
    const counters = parsed.counters.filter(isCounter);
    return { counters };
  } catch {
    return defaultState(locale);
  }
}

function csvEscape(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export default function CounterApp({ locale }: { locale: Locale }) {
  const t = dict[locale] ?? dict.en;
  const tag = localeTag(locale);
  // Saved counters are loaded in an effect after mount, NOT during
  // render: loadState reads localStorage and invents ids/timestamps,
  // so a render-time load makes the first client render differ from
  // the server render (which always starts empty) and hydration fails
  // (React error #418) — for every visitor on a fresh profile too,
  // because the default state itself contains a random id and the
  // current time. Until the load lands the list renders empty,
  // exactly like the server render.
  const [state, setState] = useState<CounterState>({ counters: [] });
  const [loaded, setLoaded] = useState(false);
  const [storageOk, setStorageOk] = useState(true);

  useEffect(() => {
    setState(loadState(locale));
    setLoaded(true);
  }, [locale]);

  useEffect(() => {
    // Do not persist before the saved state has been loaded, or the
    // empty initial state would overwrite it.
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      setStorageOk(false);
    }
  }, [state, loaded]);

  const total = useMemo(
    () => state.counters.reduce((sum, c) => sum + c.value, 0),
    [state.counters],
  );

  /** Set a counter to a new value and record the change in its history. */
  function applyValue(id: string, value: number) {
    setState((prev) => ({
      counters: prev.counters.map((c) =>
        c.id === id
          ? {
              ...c,
              value,
              history: [{ at: Date.now(), value }, ...c.history].slice(0, HISTORY_LIMIT),
            }
          : c,
      ),
    }));
  }

  function updateCounter(id: string, patch: Partial<Pick<Counter, "name" | "step">>) {
    setState((prev) => ({
      counters: prev.counters.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }

  function addCounter() {
    setState((prev) => ({
      counters: [
        ...prev.counters,
        {
          id: newId(),
          name: t.defaultName(prev.counters.length + 1),
          value: 0,
          step: 1,
          history: [{ at: Date.now(), value: 0 }],
        },
      ],
    }));
  }

  function deleteCounter(id: string) {
    setState((prev) => ({ counters: prev.counters.filter((c) => c.id !== id) }));
  }

  function exportCsv() {
    const lines = ["counter,time,value"];
    for (const counter of state.counters) {
      for (const entry of counter.history) {
        lines.push(
          `${csvEscape(counter.name)},${new Date(entry.at).toISOString()},${entry.value}`,
        );
      }
    }
    downloadText("yunedia-counters.csv", lines.join("\n"), "text/csv;charset=utf-8");
  }

  return (
    <div>
      {!storageOk && <p className="yt-error">{t.storageError}</p>}
      <p className="yt-big-display" aria-live="polite">
        {t.total}: {total}
      </p>
      <div className="yt-row">
        <button type="button" className="yt-btn yt-btn-primary" onClick={addCounter}>
          {t.addCounter}
        </button>
        <button
          type="button"
          className="yt-btn"
          onClick={exportCsv}
          disabled={state.counters.length === 0}
        >
          {t.exportCsv}
        </button>
      </div>

      {state.counters.length === 0 ? (
        <p className="yt-muted">{t.empty}</p>
      ) : (
        <div className="yt-grid">
          {state.counters.map((counter) => (
            <article key={counter.id} className="yt-card">
              <label className="yt-label" htmlFor={`counter-name-${counter.id}`}>
                {t.nameLabel}
              </label>
              <input
                id={`counter-name-${counter.id}`}
                className="yt-input"
                type="text"
                defaultValue={counter.name}
                key={`${counter.id}`}
                onBlur={(e) => {
                  const name = e.currentTarget.value.trim();
                  if (name && name !== counter.name) updateCounter(counter.id, { name });
                  if (!name) e.currentTarget.value = counter.name;
                }}
              />
              <p className="yt-big-display" aria-live="polite">
                {counter.value}
              </p>
              <div className="yt-row">
                <button
                  type="button"
                  className="yt-btn yt-btn-primary"
                  onClick={() => applyValue(counter.id, counter.value + counter.step)}
                >
                  +{counter.step}
                </button>
                <button
                  type="button"
                  className="yt-btn"
                  onClick={() => applyValue(counter.id, counter.value - counter.step)}
                >
                  −{counter.step}
                </button>
                <button
                  type="button"
                  className="yt-btn"
                  onClick={() => applyValue(counter.id, 0)}
                >
                  {t.reset}
                </button>
              </div>
              <label className="yt-label" htmlFor={`counter-step-${counter.id}`}>
                {t.step}
              </label>
              <input
                id={`counter-step-${counter.id}`}
                className="yt-input"
                type="number"
                min={1}
                step={1}
                value={counter.step}
                onChange={(e) => {
                  const step = Number.parseInt(e.target.value, 10);
                  if (Number.isFinite(step) && step > 0) updateCounter(counter.id, { step });
                }}
              />
              <details>
                <summary>
                  {t.history} ({counter.history.length})
                </summary>
                {counter.history.length === 0 ? (
                  <p className="yt-muted">{t.noHistory}</p>
                ) : (
                  <ul className="m-0 list-none p-0">
                    {counter.history.map((entry, i) => (
                      <li key={`${entry.at}-${i}`} className="yt-muted">
                        {new Intl.DateTimeFormat(tag, {
                          dateStyle: "medium",
                          timeStyle: "medium",
                        }).format(entry.at)}
                        {" — "}
                        {entry.value}
                      </li>
                    ))}
                  </ul>
                )}
              </details>
              <button
                type="button"
                className="yt-btn yt-btn-danger"
                onClick={() => deleteCounter(counter.id)}
              >
                {t.delete}
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
