import { useEffect, useState } from "react";
import type { Locale } from "@yunedia/i18n";

interface Props {
  locale: Locale;
}

const STR = {
  en: {
    addPlayer: "Add player",
    namePlaceholder: "Player name",
    step: "Step",
    resetAll: "Reset all scores",
    remove: "Remove",
    empty: "Add the first player to start keeping score.",
    maxPlayers: "Up to 8 players.",
    leader: "Leader",
    note: "Scores are stored only in this browser (localStorage) and are never sent anywhere. Reloading the page keeps the board.",
  },
  ja: {
    addPlayer: "プレイヤーを追加",
    namePlaceholder: "プレイヤー名",
    step: "増減幅",
    resetAll: "全員のスコアをリセット",
    remove: "削除",
    empty: "最初のプレイヤーを追加するとスコア管理が始まります。",
    maxPlayers: "プレイヤーは最大8人です。",
    leader: "トップ",
    note: "スコアはこのブラウザにのみ保存され（localStorage）、どこにも送信されません。ページを再読み込みしてもスコアボードは残ります。",
  },
  "es": {
    addPlayer: "Añadir jugador",
    namePlaceholder: "Nombre del jugador",
    step: "Incremento",
    resetAll: "Reiniciar todas las puntuaciones",
    remove: "Eliminar",
    empty: "Añade el primer jugador para empezar a llevar la puntuación.",
    maxPlayers: "Hasta 8 jugadores.",
    leader: "Líder",
    note: "Las puntuaciones se guardan solo en este navegador (localStorage) y nunca se envían a ningún sitio. Al recargar la página el marcador se mantiene.",
  },
  "fr": {
    addPlayer: "Ajouter un joueur",
    namePlaceholder: "Nom du joueur",
    step: "Pas",
    resetAll: "Réinitialiser tous les scores",
    remove: "Supprimer",
    empty: "Ajoutez le premier joueur pour commencer à compter les points.",
    maxPlayers: "Jusqu'à 8 joueurs.",
    leader: "Meneur",
    note: "Les scores sont conservés uniquement dans ce navigateur (localStorage) et ne sont jamais envoyés nulle part. Recharger la page conserve le tableau.",
  },
  "de": {
    addPlayer: "Spieler hinzufügen",
    namePlaceholder: "Spielername",
    step: "Schrittweite",
    resetAll: "Alle Punkte zurücksetzen",
    remove: "Entfernen",
    empty: "Füge den ersten Spieler hinzu, um mit der Punktezählung zu beginnen.",
    maxPlayers: "Bis zu 8 Spieler.",
    leader: "Führender",
    note: "Punkte werden nur in diesem Browser gespeichert (localStorage) und nirgendwohin gesendet. Beim Neuladen der Seite bleibt die Tafel erhalten.",
  },
  "pt-BR": {
    addPlayer: "Adicionar jogador",
    namePlaceholder: "Nome do jogador",
    step: "Incremento",
    resetAll: "Redefinir todas as pontuações",
    remove: "Remover",
    empty: "Adicione o primeiro jogador para começar a marcar pontos.",
    maxPlayers: "Até 8 jogadores.",
    leader: "Líder",
    note: "As pontuações são salvas apenas neste navegador (localStorage) e nunca são enviadas para lugar algum. Recarregar a página mantém o placar.",
  },
  "ko": {
    addPlayer: "플레이어 추가",
    namePlaceholder: "플레이어 이름",
    step: "증감 단위",
    resetAll: "모든 점수 초기화",
    remove: "삭제",
    empty: "첫 번째 플레이어를 추가하면 점수 기록이 시작됩니다.",
    maxPlayers: "최대 8명까지 가능합니다.",
    leader: "선두",
    note: "점수는 이 브라우저에만 저장되며(localStorage) 어디로도 전송되지 않습니다. 페이지를 새로고침해도 보드가 유지됩니다.",
  },
  "zh-Hans": {
    addPlayer: "添加玩家",
    namePlaceholder: "玩家姓名",
    step: "步进值",
    resetAll: "重置所有分数",
    remove: "删除",
    empty: "添加第一位玩家即可开始记分。",
    maxPlayers: "最多 8 名玩家。",
    leader: "领先者",
    note: "分数仅保存在此浏览器中（localStorage），不会发送到任何地方。重新加载页面后记分板仍会保留。",
  },
  "zh-Hant": {
    addPlayer: "新增玩家",
    namePlaceholder: "玩家姓名",
    step: "步進值",
    resetAll: "重設所有分數",
    remove: "刪除",
    empty: "新增第一位玩家即可開始計分。",
    maxPlayers: "最多 8 名玩家。",
    leader: "領先者",
    note: "分數僅儲存在此瀏覽器中（localStorage），不會傳送到任何地方。重新載入頁面後計分板仍會保留。",
  },
  "hi": {
    addPlayer: "खिलाड़ी जोड़ें",
    namePlaceholder: "खिलाड़ी का नाम",
    step: "चरण",
    resetAll: "सभी स्कोर रीसेट करें",
    remove: "हटाएँ",
    empty: "स्कोर रखना शुरू करने के लिए पहला खिलाड़ी जोड़ें।",
    maxPlayers: "अधिकतम 8 खिलाड़ी।",
    leader: "अग्रणी",
    note: "स्कोर केवल इस ब्राउज़र में संग्रहीत होते हैं (localStorage) और कभी कहीं भेजे नहीं जाते। पेज फिर से लोड करने पर भी बोर्ड बना रहता है।",
  },
  "ar": {
    addPlayer: "إضافة لاعب",
    namePlaceholder: "اسم اللاعب",
    step: "الخطوة",
    resetAll: "إعادة تعيين كل النتائج",
    remove: "إزالة",
    empty: "أضف اللاعب الأول لبدء تسجيل النقاط.",
    maxPlayers: "حتى 8 لاعبين.",
    leader: "المتصدر",
    note: "تُحفظ النتائج في هذا المتصفح فقط (localStorage) ولا تُرسل إلى أي مكان أبدًا. إعادة تحميل الصفحة تُبقي اللوحة كما هي.",
  },
  "id": {
    addPlayer: "Tambah pemain",
    namePlaceholder: "Nama pemain",
    step: "Langkah",
    resetAll: "Atur ulang semua skor",
    remove: "Hapus",
    empty: "Tambahkan pemain pertama untuk mulai mencatat skor.",
    maxPlayers: "Maksimal 8 pemain.",
    leader: "Pemimpin",
    note: "Skor hanya disimpan di browser ini (localStorage) dan tidak pernah dikirim ke mana pun. Memuat ulang halaman tetap mempertahankan papan skor.",
  },
} as const;

const STORAGE_KEY = "yt-scoreboard";
const PALETTE = [
  "#2563eb", "#dc2626", "#16a34a", "#d97706",
  "#7c3aed", "#db2777", "#0891b2", "#65a30d",
];

interface Player {
  id: string;
  name: string;
  color: string;
  score: number;
}

function loadPlayers(): Player[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Player[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((p) => typeof p?.name === "string" && typeof p?.score === "number")
      .slice(0, 8);
  } catch {
    return [];
  }
}

export default function Scoreboard({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  const [players, setPlayers] = useState<Player[]>(() =>
    typeof window === "undefined" ? [] : loadPlayers(),
  );
  const [name, setName] = useState("");
  const [step, setStep] = useState(1);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(players));
    } catch {
      // ignore
    }
  }, [players]);

  const addPlayer = () => {
    const trimmed = name.trim();
    if (!trimmed || players.length >= 8) return;
    const usedColors = new Set(players.map((p) => p.color));
    const color = PALETTE.find((c) => !usedColors.has(c)) ?? PALETTE[players.length % PALETTE.length] as string;
    setPlayers((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: trimmed,
        color,
        score: 0,
      },
    ]);
    setName("");
  };

  const changeScore = (id: string, delta: number) => {
    setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, score: p.score + delta } : p)));
  };

  const maxScore = players.length > 0 ? Math.max(...players.map((p) => p.score)) : null;

  return (
    <div className="yt-tool-panel">
      <div className="yt-row">
        <input
          type="text"
          className="yt-input"
          value={name}
          placeholder={s.namePlaceholder}
          maxLength={24}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") addPlayer();
          }}
          style={{ flex: "1 1 200px" }}
          aria-label={s.namePlaceholder}
        />
        <button
          type="button"
          className="yt-btn yt-btn-primary"
          onClick={addPlayer}
          disabled={name.trim() === "" || players.length >= 8}
        >
          {s.addPlayer}
        </button>
        <label style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <span className="yt-muted">{s.step}:</span>
          <input
            type="number"
            className="yt-input"
            min={1}
            max={1000}
            value={step}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (Number.isFinite(v)) setStep(Math.min(1000, Math.max(1, Math.floor(v))));
            }}
            style={{ width: "90px" }}
            aria-label={s.step}
          />
        </label>
        <button
          type="button"
          className="yt-btn"
          onClick={() => setPlayers((prev) => prev.map((p) => ({ ...p, score: 0 })))}
          disabled={players.length === 0}
        >
          {s.resetAll}
        </button>
      </div>
      {players.length >= 8 && <p className="yt-muted">{s.maxPlayers}</p>}

      {players.length === 0 ? (
        <p className="yt-muted" style={{ marginTop: "16px" }}>{s.empty}</p>
      ) : (
        <div
          style={{
            display: "grid",
            gap: "12px",
            gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
            marginTop: "16px",
          }}
        >
          {players.map((p) => {
            const isLeader = maxScore !== null && p.score === maxScore && players.length > 1;
            return (
              <div
                key={p.id}
                className="yt-card"
                style={{
                  padding: "14px",
                  borderTop: `6px solid ${p.color}`,
                  outline: isLeader ? "2px solid #d97706" : "none",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                  <strong style={{ fontSize: "1.1rem", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {p.name}
                  </strong>
                  {isLeader && <span aria-label={s.leader} title={s.leader}>👑</span>}
                </div>
                <div
                  className="yt-big-display"
                  style={{ fontVariantNumeric: "tabular-nums", textAlign: "center", margin: "8px 0" }}
                  aria-live="polite"
                >
                  {p.score}
                </div>
                <div style={{ display: "flex", gap: "6px", justifyContent: "center", flexWrap: "wrap" }}>
                  {[1, 5, 10].map((n) => (
                    <button
                      key={n}
                      type="button"
                      className="yt-btn"
                      onClick={() => changeScore(p.id, n * step)}
                      aria-label={`+${n * step}`}
                    >
                      +{n * step}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="yt-btn"
                    onClick={() => changeScore(p.id, -step)}
                    aria-label={`-${step}`}
                  >
                    −{step}
                  </button>
                </div>
                <div style={{ textAlign: "center", marginTop: "8px" }}>
                  <button
                    type="button"
                    className="yt-btn yt-btn-danger"
                    onClick={() => setPlayers((prev) => prev.filter((x) => x.id !== p.id))}
                  >
                    {s.remove}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <p className="yt-muted" style={{ marginTop: "14px" }}>{s.note}</p>
    </div>
  );
}
