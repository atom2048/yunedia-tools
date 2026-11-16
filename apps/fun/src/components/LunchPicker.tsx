import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { pick } from "../lib/random";

const STR = {
  en: {
    addLabel: "Add a candidate",
    addPlaceholder: "e.g. Ramen shop",
    add: "Add",
    candidates: "Candidates",
    pick: "Pick today's lunch",
    picking: "Picking…",
    result: "Today's lunch",
    remove: "Remove",
    clear: "Clear all",
    empty: "No candidates yet. Add the places you are choosing between, then pick.",
    needOne: "Add at least one candidate first.",
    savedNote: "Candidates are saved in this browser's localStorage.",
  },
  ja: {
    addLabel: "候補を追加",
    addPlaceholder: "例：ラーメン屋",
    add: "追加",
    candidates: "候補",
    pick: "今日のランチを決める",
    picking: "選んでいます…",
    result: "今日のランチ",
    remove: "削除",
    clear: "すべて削除",
    empty: "候補がまだありません。迷っているお店を追加してから抽選してください。",
    needOne: "まず候補を1つ以上追加してください。",
    savedNote: "候補はこのブラウザの localStorage に保存されます。",
  },
  es: {
    addLabel: "Añadir un candidato",
    addPlaceholder: "Ej.: un local de ramen",
    add: "Añadir",
    candidates: "Candidatos",
    pick: "Elegir el almuerzo de hoy",
    picking: "Eligiendo…",
    result: "Almuerzo de hoy",
    remove: "Eliminar",
    clear: "Borrar todo",
    empty: "Aún no hay candidatos. Añade los lugares entre los que dudas y luego elige.",
    needOne: "Añade primero al menos un candidato.",
    savedNote: "Los candidatos se guardan en el localStorage de este navegador.",
  },
  fr: {
    addLabel: "Ajouter un candidat",
    addPlaceholder: "ex. : restaurant de ramen",
    add: "Ajouter",
    candidates: "Candidats",
    pick: "Choisir le déjeuner du jour",
    picking: "Choix en cours…",
    result: "Déjeuner du jour",
    remove: "Retirer",
    clear: "Tout effacer",
    empty: "Aucun candidat pour le moment. Ajoutez les endroits entre lesquels vous hésitez, puis lancez le choix.",
    needOne: "Ajoutez d'abord au moins un candidat.",
    savedNote: "Les candidats sont enregistrés dans le localStorage de ce navigateur.",
  },
  de: {
    addLabel: "Kandidaten hinzufügen",
    addPlaceholder: "z. B. Ramen-Restaurant",
    add: "Hinzufügen",
    candidates: "Kandidaten",
    pick: "Heutiges Mittagessen wählen",
    picking: "Wählt…",
    result: "Heutiges Mittagessen",
    remove: "Entfernen",
    clear: "Alle löschen",
    empty: "Noch keine Kandidaten. Füge die Orte hinzu, zwischen denen du dich nicht entscheiden kannst, und wähle dann.",
    needOne: "Füge zuerst mindestens einen Kandidaten hinzu.",
    savedNote: "Die Kandidaten werden im localStorage dieses Browsers gespeichert.",
  },
  "pt-BR": {
    addLabel: "Adicionar um candidato",
    addPlaceholder: "ex.: loja de ramen",
    add: "Adicionar",
    candidates: "Candidatos",
    pick: "Escolher o almoço de hoje",
    picking: "Escolhendo…",
    result: "Almoço de hoje",
    remove: "Remover",
    clear: "Limpar tudo",
    empty: "Nenhum candidato ainda. Adicione os lugares entre os quais você está em dúvida e depois escolha.",
    needOne: "Adicione pelo menos um candidato primeiro.",
    savedNote: "Os candidatos são salvos no localStorage deste navegador.",
  },
  ko: {
    addLabel: "후보 추가",
    addPlaceholder: "예: 라멘 가게",
    add: "추가",
    candidates: "후보",
    pick: "오늘의 점심 정하기",
    picking: "고르는 중…",
    result: "오늘의 점심",
    remove: "삭제",
    clear: "모두 삭제",
    empty: "후보가 아직 없습니다. 고민 중인 가게를 추가한 뒤 뽑아 보세요.",
    needOne: "먼저 후보를 하나 이상 추가하세요.",
    savedNote: "후보는 이 브라우저의 localStorage에 저장됩니다.",
  },
  "zh-Hans": {
    addLabel: "添加候选",
    addPlaceholder: "例如：拉面店",
    add: "添加",
    candidates: "候选",
    pick: "决定今天的午餐",
    picking: "选择中…",
    result: "今天的午餐",
    remove: "删除",
    clear: "全部删除",
    empty: "还没有候选。添加你正在犹豫的餐厅，然后开始抽选。",
    needOne: "请先添加至少一个候选。",
    savedNote: "候选保存在此浏览器的 localStorage 中。",
  },
  "zh-Hant": {
    addLabel: "新增候選",
    addPlaceholder: "例如：拉麵店",
    add: "新增",
    candidates: "候選",
    pick: "決定今天的午餐",
    picking: "選擇中…",
    result: "今天的午餐",
    remove: "刪除",
    clear: "全部刪除",
    empty: "還沒有候選。新增你正在猶豫的餐廳，然後開始抽選。",
    needOne: "請先新增至少一個候選。",
    savedNote: "候選保存在此瀏覽器的 localStorage 中。",
  },
  hi: {
    addLabel: "उम्मीदवार जोड़ें",
    addPlaceholder: "उदा. रामेन की दुकान",
    add: "जोड़ें",
    candidates: "उम्मीदवार",
    pick: "आज का लंच तय करें",
    picking: "चुन रहे हैं…",
    result: "आज का लंच",
    remove: "हटाएँ",
    clear: "सब हटाएँ",
    empty: "अभी कोई उम्मीदवार नहीं। जिन जगहों में आप असमंजस में हैं उन्हें जोड़ें, फिर चुनें।",
    needOne: "पहले कम से कम एक उम्मीदवार जोड़ें।",
    savedNote: "उम्मीदवार इस ब्राउज़र के localStorage में सहेजे जाते हैं।",
  },
  ar: {
    addLabel: "إضافة مرشح",
    addPlaceholder: "مثال: مطعم رامن",
    add: "إضافة",
    candidates: "المرشحون",
    pick: "اختيار غداء اليوم",
    picking: "جارٍ الاختيار…",
    result: "غداء اليوم",
    remove: "إزالة",
    clear: "مسح الكل",
    empty: "لا مرشحين بعد. أضف الأماكن التي تحتار بينها ثم اختر.",
    needOne: "أضف مرشحًا واحدًا على الأقل أولًا.",
    savedNote: "تُحفظ المرشحون في localStorage في هذا المتصفح.",
  },
  id: {
    addLabel: "Tambah kandidat",
    addPlaceholder: "cth. kedai ramen",
    add: "Tambah",
    candidates: "Kandidat",
    pick: "Pilih makan siang hari ini",
    picking: "Memilih…",
    result: "Makan siang hari ini",
    remove: "Hapus",
    clear: "Hapus semua",
    empty: "Belum ada kandidat. Tambahkan tempat yang membuatmu ragu, lalu pilih.",
    needOne: "Tambahkan setidaknya satu kandidat terlebih dahulu.",
    savedNote: "Kandidat disimpan di localStorage browser ini.",
  },
} as const;

const STORAGE_KEY = "yt-lunch-candidates";

interface Props {
  locale: Locale;
}

export default function LunchPicker({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  const [candidates, setCandidates] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [input, setInput] = useState("");
  const [display, setDisplay] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setCandidates(parsed.filter((x): x is string => typeof x === "string"));
        }
      }
    } catch {
      // Corrupt storage is ignored; the picker starts empty.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(candidates));
    } catch {
      // Storage full or unavailable: the list still works for this session.
    }
  }, [candidates, loaded]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const add = () => {
    const value = input.trim();
    if (value === "") return;
    setCandidates((c) => [...c, value]);
    setInput("");
    setError(null);
  };

  const doPick = () => {
    if (candidates.length === 0) {
      setError(s.needOne);
      return;
    }
    setError(null);
    const final = pick(candidates);
    setPicking(true);
    // Slot-style cycling: flash random candidates with growing delays,
    // then land on the pre-drawn result.
    let delay = 60;
    const step = () => {
      delay *= 1.35;
      if (delay > 420) {
        setDisplay(final);
        setPicking(false);
        return;
      }
      setDisplay(pick(candidates));
      timerRef.current = setTimeout(step, delay);
    };
    timerRef.current = setTimeout(step, delay);
  };

  return (
    <div>
      <div className="yt-row">
        <div style={{ flex: 1, minWidth: "200px" }}>
          <label className="yt-label" htmlFor="lunch-input">{s.addLabel}</label>
          <input id="lunch-input" className="yt-input" type="text" value={input}
            placeholder={s.addPlaceholder}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") add(); }} />
        </div>
        <button type="button" className="yt-btn" onClick={add}>{s.add}</button>
      </div>
      {candidates.length === 0 ? (
        <p className="yt-muted" style={{ marginTop: "1rem" }}>{s.empty}</p>
      ) : (
        <div style={{ marginTop: "1rem" }}>
          <h3 style={{ margin: "0 0 0.5rem" }}>{s.candidates} ({candidates.length})</h3>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.4rem" }}>
            {candidates.map((c, i) => (
              <li key={i} className="yt-row" style={{ justifyContent: "space-between" }}>
                <span>{c}</span>
                <button type="button" className="yt-btn yt-btn-danger"
                  onClick={() => setCandidates((list) => list.filter((_, j) => j !== i))}>
                  {s.remove}
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="yt-btn" style={{ marginTop: "0.5rem" }}
            onClick={() => setCandidates([])}>
            {s.clear}
          </button>
        </div>
      )}
      {error && <p className="yt-error" role="alert">{error}</p>}
      <div style={{ textAlign: "center", marginTop: "1.25rem" }}>
        <button type="button" className="yt-btn yt-btn-primary" onClick={doPick} disabled={picking}>
          {picking ? s.picking : s.pick}
        </button>
        {display && (
          <p className="yt-big-display" role="status" style={{ marginTop: "0.75rem" }}>
            {!picking && `${s.result}: `}{display}
          </p>
        )}
      </div>
      <p className="yt-muted" style={{ marginTop: "1rem" }}>{s.savedNote}</p>
    </div>
  );
}
