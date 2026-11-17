import { useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { Segmented } from "@yunedia/ui/react";
import { diffChars, diffLines, diffWordsWithSpace, type Change } from "diff";

type Mode = "words" | "chars" | "lines";

const STR = {
  en: {
    original: "Original",
    revised: "Revised",
    mode: "Diff unit",
    words: "Words",
    chars: "Characters",
    lines: "Lines",
    added: "added",
    removed: "removed",
    similarity: "Similarity",
    empty: "Enter text in both fields to see the diff.",
    unitWord: "words",
    unitChar: "characters",
    unitLine: "lines",
    legend: "Green = added, red = removed. Similarity counts the unchanged units over the larger of the two texts.",
  },
  ja: {
    original: "元のテキスト",
    revised: "変更後のテキスト",
    mode: "差分の単位",
    words: "単語",
    chars: "文字",
    lines: "行",
    added: "追加",
    removed: "削除",
    similarity: "類似度",
    empty: "両方の欄にテキストを入力すると差分が表示される。",
    unitWord: "単語",
    unitChar: "文字",
    unitLine: "行",
    legend: "緑＝追加、赤＝削除。類似度は、変わらなかった単位を両テキストの大きい方の単位数で割った割合。",
  },
  es: {
    original: "Original",
    revised: "Revisado",
    mode: "Unidad de comparación",
    words: "Palabras",
    chars: "Caracteres",
    lines: "Líneas",
    added: "añadidos",
    removed: "eliminados",
    similarity: "Similitud",
    empty: "Introduce texto en ambos campos para ver las diferencias.",
    unitWord: "palabras",
    unitChar: "caracteres",
    unitLine: "líneas",
    legend: "Verde = añadido, rojo = eliminado. La similitud cuenta las unidades sin cambios sobre el texto más largo de los dos.",
  },
  fr: {
    original: "Original",
    revised: "Révisé",
    mode: "Unité de comparaison",
    words: "Mots",
    chars: "Caractères",
    lines: "Lignes",
    added: "ajoutés",
    removed: "supprimés",
    similarity: "Similarité",
    empty: "Saisissez du texte dans les deux champs pour voir les différences.",
    unitWord: "mots",
    unitChar: "caractères",
    unitLine: "lignes",
    legend: "Vert = ajouté, rouge = supprimé. La similarité compte les unités inchangées par rapport au plus long des deux textes.",
  },
  de: {
    original: "Original",
    revised: "Überarbeitet",
    mode: "Diff-Einheit",
    words: "Wörter",
    chars: "Zeichen",
    lines: "Zeilen",
    added: "hinzugefügt",
    removed: "entfernt",
    similarity: "Ähnlichkeit",
    empty: "Geben Sie in beide Felder Text ein, um die Unterschiede zu sehen.",
    unitWord: "Wörter",
    unitChar: "Zeichen",
    unitLine: "Zeilen",
    legend: "Grün = hinzugefügt, Rot = entfernt. Die Ähnlichkeit zählt die unveränderten Einheiten im Verhältnis zum längeren der beiden Texte.",
  },
  "pt-BR": {
    original: "Original",
    revised: "Revisado",
    mode: "Unidade de comparação",
    words: "Palavras",
    chars: "Caracteres",
    lines: "Linhas",
    added: "adicionados",
    removed: "removidos",
    similarity: "Semelhança",
    empty: "Digite texto nos dois campos para ver as diferenças.",
    unitWord: "palavras",
    unitChar: "caracteres",
    unitLine: "linhas",
    legend: "Verde = adicionado, vermelho = removido. A semelhança conta as unidades inalteradas em relação ao maior dos dois textos.",
  },
  ko: {
    original: "원본",
    revised: "수정본",
    mode: "비교 단위",
    words: "단어",
    chars: "문자",
    lines: "줄",
    added: "추가됨",
    removed: "삭제됨",
    similarity: "유사도",
    empty: "양쪽 칸에 모두 텍스트를 입력하면 차이점이 표시됩니다.",
    unitWord: "단어",
    unitChar: "문자",
    unitLine: "줄",
    legend: "녹색 = 추가, 빨간색 = 삭제. 유사도는 두 텍스트 중 더 긴 쪽의 단위 수 대비 변경되지 않은 단위의 비율입니다.",
  },
  "zh-Hans": {
    original: "原文",
    revised: "修改后",
    mode: "差异单位",
    words: "单词",
    chars: "字符",
    lines: "行",
    added: "新增",
    removed: "删除",
    similarity: "相似度",
    empty: "在两个输入框中都输入文本即可查看差异。",
    unitWord: "个单词",
    unitChar: "个字符",
    unitLine: "行",
    legend: "绿色 = 新增，红色 = 删除。相似度为未更改的单位数除以两个文本中较长一方的单位数。",
  },
  "zh-Hant": {
    original: "原文",
    revised: "修改後",
    mode: "差異單位",
    words: "單字",
    chars: "字元",
    lines: "行",
    added: "新增",
    removed: "刪除",
    similarity: "相似度",
    empty: "在兩個輸入框中都輸入文字即可查看差異。",
    unitWord: "個單字",
    unitChar: "個字元",
    unitLine: "行",
    legend: "綠色 = 新增，紅色 = 刪除。相似度為未變更的單位數除以兩個文字中較長一方的單位數。",
  },
  hi: {
    original: "मूल",
    revised: "संशोधित",
    mode: "अंतर की इकाई",
    words: "शब्द",
    chars: "वर्ण",
    lines: "पंक्तियाँ",
    added: "जोड़े गए",
    removed: "हटाए गए",
    similarity: "समानता",
    empty: "अंतर देखने के लिए दोनों फ़ील्ड में टेक्स्ट दर्ज करें।",
    unitWord: "शब्द",
    unitChar: "वर्ण",
    unitLine: "पंक्तियाँ",
    legend: "हरा = जोड़ा गया, लाल = हटाया गया। समानता दोनों टेक्स्ट में से बड़े टेक्स्ट की इकाइयों के मुकाबले अपरिवर्तित इकाइयों को गिनती है।",
  },
  ar: {
    original: "الأصلي",
    revised: "المُعدَّل",
    mode: "وحدة المقارنة",
    words: "كلمات",
    chars: "أحرف",
    lines: "أسطر",
    added: "مُضافة",
    removed: "محذوفة",
    similarity: "التشابه",
    empty: "أدخل نصًا في كلا الحقلين لعرض الفروقات.",
    unitWord: "كلمات",
    unitChar: "أحرف",
    unitLine: "أسطر",
    legend: "الأخضر = مُضاف، والأحمر = محذوف. يحسب التشابه الوحدات غير المتغيرة مقارنةً بالنص الأطول من النصين.",
  },
  id: {
    original: "Asli",
    revised: "Revisi",
    mode: "Unit perbandingan",
    words: "Kata",
    chars: "Karakter",
    lines: "Baris",
    added: "ditambahkan",
    removed: "dihapus",
    similarity: "Kemiripan",
    empty: "Masukkan teks di kedua kolom untuk melihat perbedaannya.",
    unitWord: "kata",
    unitChar: "karakter",
    unitLine: "baris",
    legend: "Hijau = ditambahkan, merah = dihapus. Kemiripan menghitung unit yang tidak berubah terhadap teks yang lebih panjang dari keduanya.",
  },
} as const;

function countUnits(mode: Mode, text: string): number {
  if (text === "") return 0;
  if (mode === "chars") return Array.from(text).length;
  if (mode === "lines") return text.split("\n").length;
  return text.split(/\s+/).filter((w) => w !== "").length;
}

export default function PromptDiff({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [original, setOriginal] = useState("");
  const [revised, setRevised] = useState("");
  const [mode, setMode] = useState<Mode>("words");

  const result = useMemo(() => {
    if (original === "" && revised === "") return null;
    const changes: Change[] =
      mode === "words"
        ? diffWordsWithSpace(original, revised)
        : mode === "chars"
          ? diffChars(original, revised)
          : diffLines(original, revised);
    const unit =
      mode === "words" ? s.unitWord : mode === "chars" ? s.unitChar : s.unitLine;
    let added = 0;
    let removed = 0;
    let unchanged = 0;
    for (const c of changes) {
      const n = countUnits(mode, c.value);
      if (c.added) added += n;
      else if (c.removed) removed += n;
      else unchanged += n;
    }
    const denom = Math.max(countUnits(mode, original), countUnits(mode, revised));
    const similarity = denom === 0 ? 100 : Math.round((unchanged / denom) * 1000) / 10;
    return { changes, added, removed, similarity, unit };
  }, [original, revised, mode, s]);

  return (
    <div>
      <div className="yt-editor">
        <div className="yt-editor-toolbar">
          <Segmented<Mode>
            aria-label={s.mode}
            value={mode}
            onChange={setMode}
            options={[
              { value: "words", label: s.words },
              { value: "chars", label: s.chars },
              { value: "lines", label: s.lines },
            ]}
          />
        </div>
        <div className="yt-editor-panes">
          <div className="yt-editor-pane">
            <label className="yt-label" htmlFor="yt-pd-original">
              {s.original}
            </label>
            <textarea
              id="yt-pd-original"
              className="yt-textarea"
              rows={8}
              value={original}
              onChange={(e) => setOriginal(e.target.value)}
            />
          </div>
          <div className="yt-editor-pane">
            <label className="yt-label" htmlFor="yt-pd-revised">
              {s.revised}
            </label>
            <textarea
              id="yt-pd-revised"
              className="yt-textarea"
              rows={8}
              value={revised}
              onChange={(e) => setRevised(e.target.value)}
            />
          </div>
        </div>
      </div>

      {result === null ? (
        <p className="yt-muted">{s.empty}</p>
      ) : (
        <>
          <p style={{ marginTop: "16px" }}>
            <span className="yt-badge" style={{ background: "#dcfce7", color: "#166534" }}>
              +{result.added} {result.unit} {s.added}
            </span>{" "}
            <span className="yt-badge" style={{ background: "#fee2e2", color: "#991b1b" }}>
              −{result.removed} {result.unit} {s.removed}
            </span>{" "}
            <span className="yt-badge">
              {s.similarity}: {result.similarity}%
            </span>
          </p>
          <div
            className="yt-card"
            style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", lineHeight: 1.7 }}
            aria-label="diff"
          >
            {result.changes.map((c, i) => (
              <span
                key={i}
                style={
                  c.added
                    ? { background: "#dcfce7", color: "#166534" }
                    : c.removed
                      ? { background: "#fee2e2", color: "#991b1b", textDecoration: "line-through" }
                      : undefined
                }
              >
                {c.value}
              </span>
            ))}
          </div>
          <p className="yt-muted">{s.legend}</p>
        </>
      )}
    </div>
  );
}
