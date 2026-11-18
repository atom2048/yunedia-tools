import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePersistentState } from "@yunedia/state/react";
import { diffChars, diffLines, type DiffLine } from "@yunedia/core-text";
import { readHandoff } from "@yunedia/ui/handoff";
import type { Locale } from "@yunedia/i18n";

const dict = {
  en: {
    original: "Original",
    revised: "Revised",
    originalPlaceholder: "Original text",
    revisedPlaceholder: "Revised text",
    compare: "Compare",
    swap: "Swap",
    clear: "Clear both",
    added: "added",
    removed: "removed",
    unchanged: "unchanged",
    lines: "lines",
    noDifferences: "No differences. The two texts are identical line by line.",
    empty: "Enter text on both sides to see the differences.",
    failed: "Comparison failed",
    copyResult: "Copy result",
    copied: "Copied",
  },
  ja: {
    original: "元の文章",
    revised: "変更後の文章",
    originalPlaceholder: "元の文章を入力",
    revisedPlaceholder: "変更後の文章を入力",
    compare: "比較する",
    swap: "左右を入れ替え",
    clear: "両方クリア",
    added: "追加",
    removed: "削除",
    unchanged: "変更なし",
    lines: "行",
    noDifferences: "差分はありません。2つの文章は行単位で同一です。",
    empty: "両側に文章を入力すると差分が表示されます。",
    failed: "比較に失敗しました",
    copyResult: "結果をコピー",
    copied: "コピーしました",
  },
  es: {
    original: "Original",
    revised: "Revisado",
    originalPlaceholder: "Texto original",
    revisedPlaceholder: "Texto revisado",
    compare: "Comparar",
    swap: "Intercambiar",
    clear: "Borrar ambos",
    added: "añadidas",
    removed: "eliminadas",
    unchanged: "sin cambios",
    lines: "líneas",
    noDifferences: "Sin diferencias. Los dos textos son idénticos línea por línea.",
    empty: "Introduce texto en ambos lados para ver las diferencias.",
    failed: "La comparación falló",
    copyResult: "Copiar resultado",
    copied: "Copiado",
  },
  fr: {
    original: "Original",
    revised: "Révisé",
    originalPlaceholder: "Texte original",
    revisedPlaceholder: "Texte révisé",
    compare: "Comparer",
    swap: "Inverser",
    clear: "Tout effacer",
    added: "ajoutées",
    removed: "supprimées",
    unchanged: "inchangées",
    lines: "lignes",
    noDifferences: "Aucune différence. Les deux textes sont identiques ligne par ligne.",
    empty: "Saisissez du texte des deux côtés pour voir les différences.",
    failed: "Échec de la comparaison",
    copyResult: "Copier le résultat",
    copied: "Copié",
  },
  de: {
    original: "Original",
    revised: "Überarbeitet",
    originalPlaceholder: "Originaltext",
    revisedPlaceholder: "Überarbeiteter Text",
    compare: "Vergleichen",
    swap: "Tauschen",
    clear: "Beide löschen",
    added: "hinzugefügt",
    removed: "entfernt",
    unchanged: "unverändert",
    lines: "Zeilen",
    noDifferences: "Keine Unterschiede. Die beiden Texte sind Zeile für Zeile identisch.",
    empty: "Geben Sie auf beiden Seiten Text ein, um die Unterschiede zu sehen.",
    failed: "Vergleich fehlgeschlagen",
    copyResult: "Ergebnis kopieren",
    copied: "Kopiert",
  },
  "pt-BR": {
    original: "Original",
    revised: "Revisado",
    originalPlaceholder: "Texto original",
    revisedPlaceholder: "Texto revisado",
    compare: "Comparar",
    swap: "Trocar",
    clear: "Limpar ambos",
    added: "adicionadas",
    removed: "removidas",
    unchanged: "inalteradas",
    lines: "linhas",
    noDifferences: "Sem diferenças. Os dois textos são idênticos linha por linha.",
    empty: "Insira texto nos dois lados para ver as diferenças.",
    failed: "Falha na comparação",
    copyResult: "Copiar resultado",
    copied: "Copiado",
  },
  ko: {
    original: "원본",
    revised: "수정본",
    originalPlaceholder: "원본 텍스트",
    revisedPlaceholder: "수정된 텍스트",
    compare: "비교하기",
    swap: "좌우 바꾸기",
    clear: "둘 다 지우기",
    added: "추가",
    removed: "삭제",
    unchanged: "변경 없음",
    lines: "줄",
    noDifferences: "차이가 없습니다. 두 텍스트는 줄 단위로 동일합니다.",
    empty: "양쪽에 텍스트를 입력하면 차이가 표시됩니다.",
    failed: "비교에 실패했습니다",
    copyResult: "결과 복사",
    copied: "복사됨",
  },
  "zh-Hans": {
    original: "原文",
    revised: "修订版",
    originalPlaceholder: "原文文本",
    revisedPlaceholder: "修订后文本",
    compare: "比较",
    swap: "交换",
    clear: "全部清除",
    added: "新增",
    removed: "删除",
    unchanged: "未更改",
    lines: "行",
    noDifferences: "没有差异。两个文本逐行完全相同。",
    empty: "在两侧输入文本即可查看差异。",
    failed: "比较失败",
    copyResult: "复制结果",
    copied: "已复制",
  },
  "zh-Hant": {
    original: "原文",
    revised: "修訂版",
    originalPlaceholder: "原文文字",
    revisedPlaceholder: "修訂後文字",
    compare: "比較",
    swap: "交換",
    clear: "全部清除",
    added: "新增",
    removed: "刪除",
    unchanged: "未變更",
    lines: "行",
    noDifferences: "沒有差異。兩個文字逐行完全相同。",
    empty: "在兩側輸入文字即可查看差異。",
    failed: "比較失敗",
    copyResult: "複製結果",
    copied: "已複製",
  },
  hi: {
    original: "मूल",
    revised: "संशोधित",
    originalPlaceholder: "मूल पाठ",
    revisedPlaceholder: "संशोधित पाठ",
    compare: "तुलना करें",
    swap: "अदला-बदली करें",
    clear: "दोनों साफ़ करें",
    added: "जोड़ी गई",
    removed: "हटाई गई",
    unchanged: "अपरिवर्तित",
    lines: "पंक्तियाँ",
    noDifferences: "कोई अंतर नहीं है। दोनों पाठ पंक्ति दर पंक्ति समान हैं।",
    empty: "अंतर देखने के लिए दोनों ओर पाठ दर्ज करें।",
    failed: "तुलना विफल रही",
    copyResult: "परिणाम कॉपी करें",
    copied: "कॉपी किया गया",
  },
  ar: {
    original: "الأصلي",
    revised: "المعدَّل",
    originalPlaceholder: "النص الأصلي",
    revisedPlaceholder: "النص المعدَّل",
    compare: "مقارنة",
    swap: "تبديل",
    clear: "مسح الكل",
    added: "مضافة",
    removed: "محذوفة",
    unchanged: "بدون تغيير",
    lines: "أسطر",
    noDifferences: "لا توجد فروقات. النصان متطابقان سطرًا بسطر.",
    empty: "أدخل نصًا في كلا الجانبين لعرض الفروقات.",
    failed: "فشلت المقارنة",
    copyResult: "نسخ النتيجة",
    copied: "تم النسخ",
  },
  id: {
    original: "Asli",
    revised: "Revisi",
    originalPlaceholder: "Teks asli",
    revisedPlaceholder: "Teks revisi",
    compare: "Bandingkan",
    swap: "Tukar",
    clear: "Bersihkan keduanya",
    added: "ditambahkan",
    removed: "dihapus",
    unchanged: "tidak berubah",
    lines: "baris",
    noDifferences: "Tidak ada perbedaan. Kedua teks identik baris demi baris.",
    empty: "Masukkan teks di kedua sisi untuk melihat perbedaannya.",
    failed: "Perbandingan gagal",
    copyResult: "Salin hasil",
    copied: "Disalin",
  },
} as const;

function CharSegments({ from, to, side }: { from: string; to: string; side: "removed" | "added" }) {
  const segments = diffChars(from, to);
  return (
    <>
      {segments
        .filter((seg) => (side === "removed" ? seg.type !== "added" : seg.type !== "removed"))
        .map((seg, i) =>
          seg.type === "same" ? (
            <span key={i}>{seg.text}</span>
          ) : (
            <span key={i} className={side === "removed" ? "bg-red-500/40" : "bg-green-500/40"}>
              {seg.text}
            </span>
          ),
        )}
    </>
  );
}

export default function TextCompare({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [original, setOriginal] = usePersistentState("text-compare", "original", "", { backend: "session" });
  const [revised, setRevised] = usePersistentState("text-compare", "revised", "", { backend: "session" });
  // A text handed off from another tool (URL fragment) lands in the
  // Original field and wins over the session-saved draft; after taking
  // it in, normal session saving applies.
  useEffect(() => {
    const handed = readHandoff();
    if (handed !== null) setOriginal(handed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [result, setResult] = useState<DiffLine[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const run = useCallback(() => {
    if (original === "" && revised === "") {
      setResult(null);
      setError(null);
      return;
    }
    try {
      setResult(diffLines(original, revised));
      setError(null);
    } catch (err) {
      setResult(null);
      setError(`${s.failed}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }, [original, revised, s]);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(run, 300);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [run]);

  const stats = useMemo(() => {
    if (!result) return null;
    return {
      added: result.filter((l) => l.type === "added").length,
      removed: result.filter((l) => l.type === "removed").length,
      same: result.filter((l) => l.type === "same").length,
    };
  }, [result]);

  const rows = useMemo(() => {
    if (!result) return [];
    const out: ReactNode[] = [];
    for (let i = 0; i < result.length; i += 1) {
      const line = result[i]!;
      const next = result[i + 1];
      if (line.type === "removed" && next?.type === "added") {
        out.push(
          <div key={i} className="bg-red-500/10 px-2 py-0.5">
            <span aria-hidden="true">− </span>
            <CharSegments from={line.text} to={next.text} side="removed" />
          </div>,
          <div key={`${i}-a`} className="bg-green-500/10 px-2 py-0.5">
            <span aria-hidden="true">+ </span>
            <CharSegments from={line.text} to={next.text} side="added" />
          </div>,
        );
        i += 1;
      } else if (line.type === "removed") {
        out.push(
          <div key={i} className="bg-red-500/10 px-2 py-0.5">
            <span aria-hidden="true">− </span>
            {line.text}
          </div>,
        );
      } else if (line.type === "added") {
        out.push(
          <div key={i} className="bg-green-500/10 px-2 py-0.5">
            <span aria-hidden="true">+ </span>
            {line.text}
          </div>,
        );
      } else {
        out.push(
          <div key={i} className="px-2 py-0.5">
            <span aria-hidden="true">{"  "}</span>
            {line.text}
          </div>,
        );
      }
    }
    return out;
  }, [result]);

  const hasDiff = stats !== null && (stats.added > 0 || stats.removed > 0);

  // Plain-text form of the diff, using the same - / + markers as the
  // on-screen result, so it pastes cleanly into documents and chats.
  const copyResult = async () => {
    if (!result) return;
    const text = result
      .map((l) => `${l.type === "removed" ? "- " : l.type === "added" ? "+ " : "  "}${l.text}`)
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable; the result stays selectable.
    }
  };

  return (
    <div className="yt-editor">
      <div className="yt-editor-toolbar">
        <button type="button" className="yt-btn yt-btn-primary" onClick={run}>
          {s.compare}
        </button>
        <button
          type="button"
          className="yt-btn"
          onClick={() => {
            setOriginal(revised);
            setRevised(original);
          }}
        >
          {s.swap}
        </button>
        <button
          type="button"
          className="yt-btn yt-btn-danger"
          onClick={() => {
            setOriginal("");
            setRevised("");
          }}
        >
          {s.clear}
        </button>
        <button
          type="button"
          className="yt-btn"
          onClick={() => void copyResult()}
          disabled={!result || !!error}
        >
          {copied ? s.copied : s.copyResult}
        </button>
      </div>

      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}

      <div className="yt-editor-panes">
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="cmp-a">{s.original}</label>
          <textarea
            id="cmp-a"
            className="yt-textarea"
            rows={10}
            value={original}
            placeholder={s.originalPlaceholder}
            onChange={(e) => setOriginal(e.target.value)}
          />
        </div>
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="cmp-b">{s.revised}</label>
          <textarea
            id="cmp-b"
            className="yt-textarea"
            rows={10}
            value={revised}
            placeholder={s.revisedPlaceholder}
            onChange={(e) => setRevised(e.target.value)}
          />
        </div>
      </div>

      {stats && !error && (
        <p className="yt-muted" role="status">
          {s.added} {stats.added} {s.lines} · {s.removed} {stats.removed} {s.lines} · {s.unchanged} {stats.same} {s.lines}
        </p>
      )}

      <div className="font-mono text-sm break-words whitespace-pre-wrap">
        {result && !error ? (
          hasDiff ? (
            rows
          ) : (
            <p className="font-sans yt-muted">{s.noDifferences}</p>
          )
        ) : !error ? (
          <p className="font-sans yt-muted">{s.empty}</p>
        ) : null}
      </div>
    </div>
  );
}
