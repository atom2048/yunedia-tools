import { useMemo, useState, type ReactNode } from "react";
import { usePersistentState } from "@yunedia/state/react";
import type { Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";

const dict = {
  en: {
    pattern: "Regular expression",
    flags: "Flags",
    text: "Test text",
    preview: "Highlighted preview",
    matches: "Matches",
    match: "Match",
    index: "Index",
    groups: "Groups",
    noMatches: "No matches.",
    patternTooLong: "The pattern is longer than 500 characters. Shorten it to run the test.",
    textTruncated: "The test text was truncated to 20,000 characters.",
    matchCap: "Stopped after 1,000 matches.",
    errorPrefix: "Invalid regular expression:",
  },
  ja: {
    pattern: "正規表現",
    flags: "フラグ",
    text: "テストテキスト",
    preview: "ハイライト表示",
    matches: "マッチ一覧",
    match: "マッチ",
    index: "位置",
    groups: "グループ",
    noMatches: "マッチしませんでした。",
    patternTooLong: "パターンが500文字を超えています。短くしてから実行してください。",
    textTruncated: "テストテキストは20,000文字に切り詰められました。",
    matchCap: "1,000件で停止しました。",
    errorPrefix: "無効な正規表現です:",
  },
  es: {
    pattern: "Expresión regular",
    flags: "Indicadores",
    text: "Texto de prueba",
    preview: "Vista previa resaltada",
    matches: "Coincidencias",
    match: "Coincidencia",
    index: "Índice",
    groups: "Grupos",
    noMatches: "Sin coincidencias.",
    patternTooLong: "El patrón supera los 500 caracteres. Acórtalo para ejecutar la prueba.",
    textTruncated: "El texto de prueba se truncó a 20.000 caracteres.",
    matchCap: "Se detuvo tras 1.000 coincidencias.",
    errorPrefix: "Expresión regular no válida:",
  },
  fr: {
    pattern: "Expression régulière",
    flags: "Indicateurs",
    text: "Texte de test",
    preview: "Aperçu surligné",
    matches: "Correspondances",
    match: "Correspondance",
    index: "Position",
    groups: "Groupes",
    noMatches: "Aucune correspondance.",
    patternTooLong: "Le motif dépasse 500 caractères. Raccourcissez-le pour lancer le test.",
    textTruncated: "Le texte de test a été tronqué à 20 000 caractères.",
    matchCap: "Arrêt après 1 000 correspondances.",
    errorPrefix: "Expression régulière invalide :",
  },
  de: {
    pattern: "Regulärer Ausdruck",
    flags: "Flags",
    text: "Testtext",
    preview: "Hervorgehobene Vorschau",
    matches: "Treffer",
    match: "Treffer",
    index: "Position",
    groups: "Gruppen",
    noMatches: "Keine Treffer.",
    patternTooLong: "Das Muster ist länger als 500 Zeichen. Kürze es, um den Test auszuführen.",
    textTruncated: "Der Testtext wurde auf 20.000 Zeichen gekürzt.",
    matchCap: "Nach 1.000 Treffern gestoppt.",
    errorPrefix: "Ungültiger regulärer Ausdruck:",
  },
  "pt-BR": {
    pattern: "Expressão regular",
    flags: "Sinalizadores",
    text: "Texto de teste",
    preview: "Pré-visualização destacada",
    matches: "Correspondências",
    match: "Correspondência",
    index: "Índice",
    groups: "Grupos",
    noMatches: "Nenhuma correspondência.",
    patternTooLong: "O padrão tem mais de 500 caracteres. Encurte-o para executar o teste.",
    textTruncated: "O texto de teste foi truncado para 20.000 caracteres.",
    matchCap: "Interrompido após 1.000 correspondências.",
    errorPrefix: "Expressão regular inválida:",
  },
  ko: {
    pattern: "정규 표현식",
    flags: "플래그",
    text: "테스트 텍스트",
    preview: "강조 미리보기",
    matches: "일치 목록",
    match: "일치",
    index: "위치",
    groups: "그룹",
    noMatches: "일치하는 항목이 없습니다.",
    patternTooLong: "패턴이 500자를 초과합니다. 짧게 줄인 후 테스트를 실행하세요.",
    textTruncated: "테스트 텍스트가 20,000자로 잘렸습니다.",
    matchCap: "1,000건에서 중지되었습니다.",
    errorPrefix: "잘못된 정규 표현식:",
  },
  "zh-Hans": {
    pattern: "正则表达式",
    flags: "标志",
    text: "测试文本",
    preview: "高亮预览",
    matches: "匹配列表",
    match: "匹配",
    index: "位置",
    groups: "分组",
    noMatches: "无匹配结果。",
    patternTooLong: "模式超过 500 个字符。请缩短后再运行测试。",
    textTruncated: "测试文本已截断为 20,000 个字符。",
    matchCap: "已在 1,000 条匹配处停止。",
    errorPrefix: "无效的正则表达式：",
  },
  "zh-Hant": {
    pattern: "正規表示式",
    flags: "旗標",
    text: "測試文字",
    preview: "反白預覽",
    matches: "符合清單",
    match: "符合",
    index: "位置",
    groups: "群組",
    noMatches: "無符合結果。",
    patternTooLong: "模式超過 500 個字元。請縮短後再執行測試。",
    textTruncated: "測試文字已截斷為 20,000 個字元。",
    matchCap: "已在 1,000 筆符合處停止。",
    errorPrefix: "無效的正規表示式：",
  },
  hi: {
    pattern: "नियमित अभिव्यक्ति",
    flags: "फ़्लैग",
    text: "परीक्षण पाठ",
    preview: "हाइलाइट किया गया पूर्वावलोकन",
    matches: "मिलान",
    match: "मिलान",
    index: "स्थिति",
    groups: "समूह",
    noMatches: "कोई मिलान नहीं।",
    patternTooLong: "पैटर्न 500 वर्णों से अधिक है। परीक्षण चलाने के लिए इसे छोटा करें।",
    textTruncated: "परीक्षण पाठ को 20,000 वर्णों तक काटा गया।",
    matchCap: "1,000 मिलानों के बाद रोका गया।",
    errorPrefix: "अमान्य नियमित अभिव्यक्ति:",
  },
  ar: {
    pattern: "التعبير النمطي",
    flags: "الأعلام",
    text: "نص الاختبار",
    preview: "معاينة مميّزة",
    matches: "التطابقات",
    match: "تطابق",
    index: "الموضع",
    groups: "المجموعات",
    noMatches: "لا توجد تطابقات.",
    patternTooLong: "يتجاوز النمط 500 حرف. اختصره لتشغيل الاختبار.",
    textTruncated: "تم اقتطاع نص الاختبار إلى 20,000 حرف.",
    matchCap: "توقف بعد 1,000 تطابق.",
    errorPrefix: "تعبير نمطي غير صالح:",
  },
  id: {
    pattern: "Ekspresi reguler",
    flags: "Flag",
    text: "Teks uji",
    preview: "Pratinjau tersorot",
    matches: "Kecocokan",
    match: "Kecocokan",
    index: "Indeks",
    groups: "Grup",
    noMatches: "Tidak ada kecocokan.",
    patternTooLong: "Pola melebihi 500 karakter. Persingkat untuk menjalankan pengujian.",
    textTruncated: "Teks uji dipotong menjadi 20.000 karakter.",
    matchCap: "Berhenti setelah 1.000 kecocokan.",
    errorPrefix: "Ekspresi reguler tidak valid:",
  },
} as const;

const MAX_PATTERN = 500;
const MAX_TEXT = 20_000;
const MAX_MATCHES = 1_000;
const FLAG_LIST = ["g", "i", "m", "s", "u", "y"] as const;

interface MatchInfo {
  index: number;
  text: string;
  groups: (string | undefined)[];
  named: Record<string, string | undefined> | undefined;
}

interface EvalResult {
  error?: string;
  patternTooLong?: boolean;
  truncated?: boolean;
  capped?: boolean;
  matches: MatchInfo[];
}

function evaluate(pattern: string, flags: string, text: string): EvalResult {
  if (pattern.length > MAX_PATTERN) return { patternTooLong: true, matches: [] };
  const truncated = text.length > MAX_TEXT;
  const body = truncated ? text.slice(0, MAX_TEXT) : text;
  let regex: RegExp;
  try {
    regex = new RegExp(pattern, flags);
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e), matches: [] };
  }
  const matches: MatchInfo[] = [];
  let capped = false;
  if (flags.includes("g") || flags.includes("y")) {
    let m: RegExpExecArray | null;
    while ((m = regex.exec(body)) !== null) {
      matches.push({ index: m.index, text: m[0], groups: m.slice(1), named: m.groups });
      if (matches.length >= MAX_MATCHES) {
        capped = true;
        break;
      }
      if (m[0] === "") {
        regex.lastIndex += 1;
        if (regex.lastIndex > body.length) break;
      }
    }
  } else {
    const m = regex.exec(body);
    if (m) matches.push({ index: m.index, text: m[0], groups: m.slice(1), named: m.groups });
  }
  return { truncated, capped, matches };
}

export default function RegexTester({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [pattern, setPattern] = usePersistentState("regex-tester", "pattern", "[A-Za-z]+", { backend: "session" });
  const [flags, setFlags] = useState<Set<string>>(new Set(["g"]));
  const [text, setText] = usePersistentState("regex-tester", "text", "Hello, Yunedia Tools 2026!", { backend: "session" });

  const flagString = FLAG_LIST.filter((f) => flags.has(f)).join("");
  const result = useMemo(
    () => evaluate(pattern, flagString, text),
    [pattern, flagString, text],
  );

  const toggleFlag = (flag: string) => {
    setFlags((prev) => {
      const next = new Set(prev);
      if (next.has(flag)) next.delete(flag);
      else next.add(flag);
      return next;
    });
  };

  // TSV form of the full match list (not just the 100 rows shown), with
  // the same group formatting as the table, for pasting into a sheet.
  const matchesText = (): string =>
    [
      `#\t${s.index}\t${s.match}\t${s.groups}`,
      ...result.matches.map((m, i) => {
        const groups =
          m.groups.length === 0 && !m.named
            ? "—"
            : [
                ...m.groups.map((g, gi) => `$${gi + 1}: ${g ?? "∅"}`),
                ...(m.named
                  ? Object.entries(m.named).map(([k, v]) => `${k}: ${v ?? "∅"}`)
                  : []),
              ].join(", ");
        return `${i + 1}\t${m.index}\t${m.text}\t${groups}`;
      }),
    ].join("\n");

  const preview = useMemo<ReactNode>(() => {
    if (result.matches.length === 0) return text.slice(0, MAX_TEXT);
    const body = text.slice(0, MAX_TEXT);
    const parts: ReactNode[] = [];
    let cursor = 0;
    result.matches.forEach((m, i) => {
      if (m.index < cursor) return;
      if (m.index > cursor) parts.push(body.slice(cursor, m.index));
      parts.push(<mark key={i}>{m.text === "" ? "​" : m.text}</mark>);
      cursor = m.index + m.text.length;
    });
    if (cursor < body.length) parts.push(body.slice(cursor));
    return parts;
  }, [result.matches, text]);

  return (
    <div className="yt-editor">
      <div className="yt-editor-panes">
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="re-pattern">
            {s.pattern}
          </label>
          <div className="yt-row" style={{ flexWrap: "wrap" }}>
            <span aria-hidden="true">/</span>
            <input
              id="re-pattern"
              className="yt-input yt-code"
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              spellCheck={false}
              style={{ flex: "1 1 260px" }}
            />
            <span aria-hidden="true">/{flagString}</span>
          </div>
          <fieldset>
            <legend className="yt-label">{s.flags}</legend>
            <div className="yt-row" style={{ flexWrap: "wrap" }}>
              {FLAG_LIST.map((flag) => (
                <label key={flag}>
                  <input
                    type="checkbox"
                    checked={flags.has(flag)}
                    onChange={() => toggleFlag(flag)}
                  />{" "}
                  {flag}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="yt-label" htmlFor="re-text">
            {s.text}
          </label>
          <textarea
            id="re-text"
            className="yt-textarea yt-code"
            rows={6}
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
          />
          {result.patternTooLong && (
            <p className="yt-error" role="alert">
              {s.patternTooLong}
            </p>
          )}
          {result.error && (
            <p className="yt-error" role="alert">
              {s.errorPrefix} {result.error}
            </p>
          )}
          {result.truncated && <p className="yt-muted">{s.textTruncated}</p>}
          {result.capped && <p className="yt-muted">{s.matchCap}</p>}
        </div>
        <div className="yt-editor-pane">
          {!result.error && !result.patternTooLong && (
            <>
              <h2>
                {s.preview} ({result.matches.length})
              </h2>
              <p style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{preview}</p>
              {result.matches.length === 0 ? (
                <p className="yt-muted">{s.noMatches}</p>
              ) : (
                <div className="yt-toolbar">
                  <CopyButton locale={locale} getText={matchesText} />
                </div>
              )}
            </>
          )}
        </div>
      </div>
      {!result.error && !result.patternTooLong && result.matches.length > 0 && (
        <div style={{ overflowX: "auto" }}>
              <table className="yt-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>{s.index}</th>
                    <th>{s.match}</th>
                    <th>{s.groups}</th>
                  </tr>
                </thead>
                <tbody>
                  {result.matches.slice(0, 100).map((m, i) => (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      <td>{m.index}</td>
                      <td>
                        <code>{m.text}</code>
                      </td>
                      <td>
                        {m.groups.length === 0 && !m.named
                          ? "—"
                          : [
                              ...m.groups.map((g, gi) => `$${gi + 1}: ${g ?? "∅"}`),
                              ...(m.named
                                ? Object.entries(m.named).map(
                                    ([k, v]) => `${k}: ${v ?? "∅"}`,
                                  )
                                : []),
                            ].join(", ")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
        </div>
      )}
    </div>
  );
}
