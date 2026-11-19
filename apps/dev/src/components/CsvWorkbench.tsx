import { useRef, useState } from "react";
import { createTranslator, type Locale } from "@yunedia/i18n";
import { getTool, lt, toolUrl } from "@yunedia/tool-registry";
import { HANDOFF_LIMIT, encodeHandoff } from "@yunedia/ui/handoff";
import { useToolTracker } from "@yunedia/ui/analytics/react";
import {
  dedupeRows,
  dropColumn,
  renameHeader,
  setCell,
  tableFromCsv,
  tableToCsv,
  tableToJson,
  type CsvTable,
} from "../lib/csv-workbench";
import { useUnsavedGuard } from "../lib/unsaved-guard";

/** Preview cap: only the first this many rows are rendered as inputs. */
const DISPLAY_CAP = 100;

const dict = {
  en: {
    chooseFile: "CSV file",
    orPaste: "…or paste CSV here",
    loadPasted: "Load pasted CSV",
    empty: "Choose a CSV file (or paste CSV text) to edit it here.",
    error: "Could not parse this CSV. Check that it is a valid CSV with a header row.",
    rowsShown: "Showing the first {shown} of {total} rows. The preview is capped at 100 rows; downloads always include every row.",
    dedupe: "Remove duplicate rows",
    dedupeDone: "{count} duplicate rows removed.",
    dedupeNone: "No duplicate rows found.",
    dropColumn: "Drop",
    downloadCsv: "Download CSV",
    downloadJson: "Download JSON",
    fileLoaded: "{name} — {rows} rows × {cols} columns",
  },
  ja: {
    chooseFile: "CSVファイル",
    orPaste: "…またはCSVをここに貼り付け",
    loadPasted: "貼り付けたCSVを読み込む",
    empty: "CSVファイルを選ぶ（またはCSVテキストを貼り付ける）と、ここで編集できます。",
    error: "このCSVを解析できませんでした。有効なCSVで、ヘッダー行があるか確認してください。",
    rowsShown: "全{total}行のうち最初の{shown}行を表示しています。プレビューの上限は100行で、ダウンロードには常に行全体が含まれます。",
    dedupe: "重複行を削除",
    dedupeDone: "重複行を{count}行削除しました。",
    dedupeNone: "重複行は見つかりませんでした。",
    dropColumn: "列を削除",
    downloadCsv: "CSVをダウンロード",
    downloadJson: "JSONをダウンロード",
    fileLoaded: "{name} — {rows}行 × {cols}列",
  },
  es: {
    chooseFile: "Archivo CSV",
    orPaste: "…o pega el CSV aquí",
    loadPasted: "Cargar el CSV pegado",
    empty: "Elige un archivo CSV (o pega texto CSV) para editarlo aquí.",
    error: "No se pudo analizar este CSV. Comprueba que sea un CSV válido con una fila de encabezado.",
    rowsShown: "Mostrando las primeras {shown} de {total} filas. La vista previa está limitada a 100 filas; las descargas siempre incluyen todas las filas.",
    dedupe: "Eliminar filas duplicadas",
    dedupeDone: "Se eliminaron {count} filas duplicadas.",
    dedupeNone: "No se encontraron filas duplicadas.",
    dropColumn: "Eliminar columna",
    downloadCsv: "Descargar CSV",
    downloadJson: "Descargar JSON",
    fileLoaded: "{name} — {rows} filas × {cols} columnas",
  },
  fr: {
    chooseFile: "Fichier CSV",
    orPaste: "…ou collez le CSV ici",
    loadPasted: "Charger le CSV collé",
    empty: "Choisissez un fichier CSV (ou collez du texte CSV) pour le modifier ici.",
    error: "Impossible d'analyser ce CSV. Vérifiez qu'il s'agit d'un CSV valide avec une ligne d'en-tête.",
    rowsShown: "Affichage des {shown} premières lignes sur {total}. L'aperçu est limité à 100 lignes ; les téléchargements incluent toujours toutes les lignes.",
    dedupe: "Supprimer les lignes en double",
    dedupeDone: "{count} lignes en double supprimées.",
    dedupeNone: "Aucune ligne en double trouvée.",
    dropColumn: "Supprimer la colonne",
    downloadCsv: "Télécharger le CSV",
    downloadJson: "Télécharger le JSON",
    fileLoaded: "{name} — {rows} lignes × {cols} colonnes",
  },
  de: {
    chooseFile: "CSV-Datei",
    orPaste: "…oder CSV hier einfügen",
    loadPasted: "Eingefügte CSV laden",
    empty: "Wählen Sie eine CSV-Datei (oder fügen Sie CSV-Text ein), um sie hier zu bearbeiten.",
    error: "Diese CSV konnte nicht analysiert werden. Prüfen Sie, ob es sich um eine gültige CSV mit Kopfzeile handelt.",
    rowsShown: "Es werden die ersten {shown} von {total} Zeilen angezeigt. Die Vorschau ist auf 100 Zeilen begrenzt; Downloads enthalten immer alle Zeilen.",
    dedupe: "Doppelte Zeilen entfernen",
    dedupeDone: "{count} doppelte Zeilen entfernt.",
    dedupeNone: "Keine doppelten Zeilen gefunden.",
    dropColumn: "Spalte löschen",
    downloadCsv: "CSV herunterladen",
    downloadJson: "JSON herunterladen",
    fileLoaded: "{name} — {rows} Zeilen × {cols} Spalten",
  },
  "pt-BR": {
    chooseFile: "Arquivo CSV",
    orPaste: "…ou cole o CSV aqui",
    loadPasted: "Carregar o CSV colado",
    empty: "Escolha um arquivo CSV (ou cole texto CSV) para editá-lo aqui.",
    error: "Não foi possível analisar este CSV. Verifique se é um CSV válido com uma linha de cabeçalho.",
    rowsShown: "Mostrando as primeiras {shown} de {total} linhas. A visualização é limitada a 100 linhas; os downloads sempre incluem todas as linhas.",
    dedupe: "Remover linhas duplicadas",
    dedupeDone: "{count} linhas duplicadas removidas.",
    dedupeNone: "Nenhuma linha duplicada encontrada.",
    dropColumn: "Excluir coluna",
    downloadCsv: "Baixar CSV",
    downloadJson: "Baixar JSON",
    fileLoaded: "{name} — {rows} linhas × {cols} colunas",
  },
  ko: {
    chooseFile: "CSV 파일",
    orPaste: "…또는 여기에 CSV 붙여넣기",
    loadPasted: "붙여넣은 CSV 불러오기",
    empty: "CSV 파일을 선택하거나 CSV 텍스트를 붙여넣으면 여기에서 편집할 수 있습니다.",
    error: "이 CSV를 분석할 수 없습니다. 헤더 행이 있는 유효한 CSV인지 확인하세요.",
    rowsShown: "전체 {total}행 중 처음 {shown}행을 표시하고 있습니다. 미리보기는 100행까지이며, 다운로드에는 항상 모든 행이 포함됩니다.",
    dedupe: "중복 행 제거",
    dedupeDone: "중복 행 {count}개가 제거되었습니다.",
    dedupeNone: "중복 행이 없습니다.",
    dropColumn: "열 삭제",
    downloadCsv: "CSV 다운로드",
    downloadJson: "JSON 다운로드",
    fileLoaded: "{name} — {rows}행 × {cols}열",
  },
  "zh-Hans": {
    chooseFile: "CSV 文件",
    orPaste: "…或在此粘贴 CSV",
    loadPasted: "加载粘贴的 CSV",
    empty: "选择 CSV 文件（或粘贴 CSV 文本）即可在此编辑。",
    error: "无法解析此 CSV。请确认它是带有标题行的有效 CSV。",
    rowsShown: "显示全部 {total} 行中的前 {shown} 行。预览上限为 100 行；下载始终包含所有行。",
    dedupe: "删除重复行",
    dedupeDone: "已删除 {count} 行重复行。",
    dedupeNone: "未找到重复行。",
    dropColumn: "删除列",
    downloadCsv: "下载 CSV",
    downloadJson: "下载 JSON",
    fileLoaded: "{name} — {rows} 行 × {cols} 列",
  },
  "zh-Hant": {
    chooseFile: "CSV 檔案",
    orPaste: "…或在此貼上 CSV",
    loadPasted: "載入貼上的 CSV",
    empty: "選擇 CSV 檔案（或貼上 CSV 文字）即可在此編輯。",
    error: "無法解析此 CSV。請確認它是帶有標題列的有效 CSV。",
    rowsShown: "顯示全部 {total} 列中的前 {shown} 列。預覽上限為 100 列；下載始終包含所有列。",
    dedupe: "刪除重複列",
    dedupeDone: "已刪除 {count} 列重複列。",
    dedupeNone: "未找到重複列。",
    dropColumn: "刪除欄",
    downloadCsv: "下載 CSV",
    downloadJson: "下載 JSON",
    fileLoaded: "{name} — {rows} 列 × {cols} 欄",
  },
  hi: {
    chooseFile: "CSV फ़ाइल",
    orPaste: "…या CSV यहाँ चिपकाएँ",
    loadPasted: "चिपकाई गई CSV लोड करें",
    empty: "CSV फ़ाइल चुनें (या CSV टेक्स्ट चिपकाएँ) ताकि उसे यहाँ संपादित किया जा सके।",
    error: "इस CSV को पार्स नहीं किया जा सका। जाँचें कि यह हेडर पंक्ति वाली एक मान्य CSV है।",
    rowsShown: "कुल {total} पंक्तियों में से पहली {shown} पंक्तियाँ दिखाई जा रही हैं। पूर्वावलोकन 100 पंक्तियों तक सीमित है; डाउनलोड में हमेशा हर पंक्ति शामिल होती है।",
    dedupe: "डुप्लिकेट पंक्तियाँ हटाएँ",
    dedupeDone: "{count} डुप्लिकेट पंक्तियाँ हटाई गईं।",
    dedupeNone: "कोई डुप्लिकेट पंक्ति नहीं मिली।",
    dropColumn: "कॉलम हटाएँ",
    downloadCsv: "CSV डाउनलोड करें",
    downloadJson: "JSON डाउनलोड करें",
    fileLoaded: "{name} — {rows} पंक्तियाँ × {cols} कॉलम",
  },
  ar: {
    chooseFile: "ملف CSV",
    orPaste: "…أو الصق CSV هنا",
    loadPasted: "تحميل CSV الملصق",
    empty: "اختر ملف CSV (أو الصق نص CSV) لتحريره هنا.",
    error: "تعذر تحليل ملف CSV هذا. تحقق من أنه ملف CSV صالح يحتوي على صف رأس.",
    rowsShown: "عرض أول {shown} من {total} صفًا. المعاينة محدودة بـ 100 صف؛ وتتضمن التنزيلات دائمًا كل صف.",
    dedupe: "إزالة الصفوف المكررة",
    dedupeDone: "تمت إزالة {count} من الصفوف المكررة.",
    dedupeNone: "لم يتم العثور على صفوف مكررة.",
    dropColumn: "حذف العمود",
    downloadCsv: "تنزيل CSV",
    downloadJson: "تنزيل JSON",
    fileLoaded: "{name} — {rows} صفًا × {cols} عمودًا",
  },
  id: {
    chooseFile: "File CSV",
    orPaste: "…atau tempel CSV di sini",
    loadPasted: "Muat CSV yang ditempel",
    empty: "Pilih file CSV (atau tempel teks CSV) untuk mengeditnya di sini.",
    error: "Tidak dapat mengurai CSV ini. Periksa apakah ini CSV yang valid dengan baris header.",
    rowsShown: "Menampilkan {shown} baris pertama dari {total} baris. Pratinjau dibatasi hingga 100 baris; unduhan selalu mencakup setiap baris.",
    dedupe: "Hapus baris duplikat",
    dedupeDone: "{count} baris duplikat dihapus.",
    dedupeNone: "Tidak ada baris duplikat ditemukan.",
    dropColumn: "Hapus kolom",
    downloadCsv: "Unduh CSV",
    downloadJson: "Unduh JSON",
    fileLoaded: "{name} — {rows} baris × {cols} kolom",
  },
} as const;

/**
 * "Next steps" handoff (the JsonFormatter/TextCounter pattern): the
 * cleaned table, serialized back to CSV, rides in the URL fragment
 * (#h=) to the JSON/CSV/YAML converter, which detects the format on
 * arrival. Over the fragment limit the link is disabled with an
 * explanation instead of truncating. Nothing reaches a server.
 */
function NextSteps({ locale, table }: { locale: Locale; table: CsvTable }) {
  const tr = createTranslator(locale);
  const csvText = tableToCsv(table);
  const frag = encodeHandoff(csvText);
  const target = getTool("data-convert")!;
  const tooLargeNote = tr("handoff.tooLarge").replace(
    "{limit}",
    HANDOFF_LIMIT.toLocaleString("en-US"),
  );
  return (
    <div className="yt-row">
      <span className="yt-muted">{tr("handoff.next")}</span>
      {frag ? (
        <a className="yt-btn" href={`${toolUrl(target, locale)}${frag}`}>
          {lt(target.name, locale)}
        </a>
      ) : (
        <button type="button" className="yt-btn" disabled title={tooLargeNote}>
          {lt(target.name, locale)}
        </button>
      )}
    </div>
  );
}

function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ""));
}

function downloadText(text: string, name: string, type: string) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export default function CsvWorkbench({ locale }: { locale: Locale }) {
  const t = dict[locale] ?? dict.en;
  const [table, setTable] = useState<CsvTable | null>(null);
  const [fileName, setFileName] = useState("");
  const [paste, setPaste] = useState("");
  const [error, setError] = useState("");
  const [dedupeMsg, setDedupeMsg] = useState("");
  const headerFocusValue = useRef<string | null>(null);
  // The loaded table lives in memory only: warn before losing edits.
  useUnsavedGuard(table !== null);
  // G3 instrumentation (G1 pattern): loading a table is started;
  // producing a download is completed (file tools, METRICS §1.1);
  // a parse failure at intake is failed.
  const tracker = useToolTracker("csv-workbench");

  const loadText = (text: string, name: string) => {
    tracker.started();
    try {
      setTable(tableFromCsv(text));
      setFileName(name);
      setError("");
      setDedupeMsg("");
    } catch {
      setError(t.error);
      tracker.failed();
    }
  };

  const loadFile = async (file: File | undefined) => {
    if (!file) return;
    loadText(await file.text(), file.name);
  };

  const doDedupe = () => {
    if (!table) return;
    const result = dedupeRows(table);
    setTable(result.table);
    setDedupeMsg(
      result.removed > 0 ? fill(t.dedupeDone, { count: result.removed }) : t.dedupeNone,
    );
  };

  const doDropColumn = (index: number) => {
    if (!table) return;
    try {
      setTable(dropColumn(table, index));
      setDedupeMsg("");
    } catch {
      /* dropColumn refuses to drop the last column; the button is disabled then */
    }
  };

  const editHeaderDraft = (index: number, value: string) => {
    if (!table) return;
    // While typing, update the header verbatim (even empty); the
    // name is trimmed and validated when the field loses focus.
    setTable({ ...table, headers: table.headers.map((h, i) => (i === index ? value : h)) });
  };

  const commitHeader = (index: number) => {
    if (!table) return;
    try {
      setTable(renameHeader(table, index, table.headers[index]));
    } catch {
      // renameHeader rejects an empty name: revert to the value the
      // field had when it gained focus.
      const previous = headerFocusValue.current;
      if (previous !== null) {
        setTable({
          ...table,
          headers: table.headers.map((h, i) => (i === index ? previous : h)),
        });
      }
    }
  };

  const baseName = fileName.replace(/\.csv$/i, "") || "data";
  const shown = table ? Math.min(DISPLAY_CAP, table.rows.length) : 0;

  return (
    <div className="yt-editor">
      <div
        className="yt-dropzone"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void loadFile(e.dataTransfer.files?.[0]);
        }}
      >
        <label className="yt-label" htmlFor="csv-file" style={{ marginTop: 0 }}>
          {t.chooseFile}
        </label>
        <input
          id="csv-file"
          className="yt-input"
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => {
            void loadFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>

      <div className="yt-editor-panes">
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="csv-paste">
            {t.orPaste}
          </label>
          <textarea
            id="csv-paste"
            className="yt-textarea"
            rows={5}
            value={paste}
            onChange={(e) => setPaste(e.target.value)}
          />
          <div className="yt-toolbar">
            <button
              type="button"
              className="yt-btn"
              disabled={!paste.trim()}
              onClick={() => loadText(paste, "pasted.csv")}
            >
              {t.loadPasted}
            </button>
          </div>
          {error && (
            <p className="yt-error" role="alert">
              {error}
            </p>
          )}
        </div>
        <div className="yt-editor-pane">
          {!table && <p className="yt-muted">{t.empty}</p>}
          {table && (
            <>
              <p role="status">
                {fill(t.fileLoaded, {
                  name: fileName,
                  rows: table.rows.length,
                  cols: table.headers.length,
                })}
              </p>
              <div className="yt-toolbar">
                <button type="button" className="yt-btn" onClick={doDedupe}>
                  {t.dedupe}
                </button>
                <button
                  type="button"
                  className="yt-btn"
                  onClick={() => {
                    downloadText(tableToCsv(table), `${baseName}.csv`, "text/csv;charset=utf-8");
                    tracker.completed();
                  }}
                >
                  {t.downloadCsv}
                </button>
                <button
                  type="button"
                  className="yt-btn"
                  onClick={() => {
                    downloadText(tableToJson(table), `${baseName}.json`, "application/json;charset=utf-8");
                    tracker.completed();
                  }}
                >
                  {t.downloadJson}
                </button>
              </div>
              <NextSteps locale={locale} table={table} />
              {dedupeMsg && <p aria-live="polite">{dedupeMsg}</p>}
              {table.rows.length > DISPLAY_CAP && (
                <p className="yt-muted">
                  {fill(t.rowsShown, { shown, total: table.rows.length })}
                </p>
              )}
            </>
          )}
        </div>
      </div>

      {table && (
        <>
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead>
                <tr>
                  {table.headers.map((header, c) => (
                    <th key={c} style={{ padding: "2px" }}>
                      <input
                        className="yt-input"
                        type="text"
                        value={header}
                        aria-label={`column ${c + 1}`}
                        onChange={(e) => editHeaderDraft(c, e.target.value)}
                        onFocus={() => {
                          headerFocusValue.current = header;
                        }}
                        onBlur={() => commitHeader(c)}
                        style={{ minWidth: "90px" }}
                      />
                      <button
                        type="button"
                        className="yt-btn"
                        disabled={table.headers.length <= 1}
                        onClick={() => doDropColumn(c)}
                      >
                        {t.dropColumn}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.slice(0, DISPLAY_CAP).map((row, r) => (
                  <tr key={r}>
                    {row.map((cell, c) => (
                      <td key={c} style={{ padding: "2px" }}>
                        <input
                          className="yt-input"
                          type="text"
                          value={cell}
                          aria-label={`${r + 1},${c + 1}`}
                          onChange={(e) =>
                            setTable((prev) => (prev ? setCell(prev, r, c, e.target.value) : prev))
                          }
                          style={{ minWidth: "90px" }}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
