import { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import type { Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";

const dict = {
  en: {
    file: "Spreadsheet file (.xlsx, .xls, .csv)",
    sheet: "Sheet",
    copyHtml: "Copy HTML",
    errorPrefix: "Could not read the file:",
    rowsShown: "Showing the first {shown} of {total} rows. The preview is capped at 500 rows; the copied HTML is capped the same way.",
    empty: "Choose a file to preview its contents here.",
    rowCount: "rows",
  },
  ja: {
    file: "表計算ファイル（.xlsx / .xls / .csv）",
    sheet: "シート",
    copyHtml: "HTMLをコピー",
    errorPrefix: "ファイルを読み込めませんでした:",
    rowsShown: "全{total}行のうち最初の{shown}行を表示しています。プレビューは500行までで、コピーされるHTMLも同じ上限です。",
    empty: "ファイルを選ぶと内容がここに表示されます。",
    rowCount: "行",
  },
  es: {
    file: "Archivo de hoja de cálculo (.xlsx, .xls, .csv)",
    sheet: "Hoja",
    copyHtml: "Copiar HTML",
    errorPrefix: "No se pudo leer el archivo:",
    rowsShown: "Mostrando las primeras {shown} de {total} filas. La vista previa está limitada a 500 filas; el HTML copiado tiene el mismo límite.",
    empty: "Elige un archivo para ver su contenido aquí.",
    rowCount: "filas",
  },
  fr: {
    file: "Fichier tableur (.xlsx, .xls, .csv)",
    sheet: "Feuille",
    copyHtml: "Copier le HTML",
    errorPrefix: "Impossible de lire le fichier :",
    rowsShown: "Affichage des {shown} premières lignes sur {total}. L'aperçu est limité à 500 lignes ; le HTML copié est soumis à la même limite.",
    empty: "Choisissez un fichier pour en afficher le contenu ici.",
    rowCount: "lignes",
  },
  de: {
    file: "Tabellendatei (.xlsx, .xls, .csv)",
    sheet: "Blatt",
    copyHtml: "HTML kopieren",
    errorPrefix: "Die Datei konnte nicht gelesen werden:",
    rowsShown: "Es werden die ersten {shown} von {total} Zeilen angezeigt. Die Vorschau ist auf 500 Zeilen begrenzt; für das kopierte HTML gilt dieselbe Grenze.",
    empty: "Wählen Sie eine Datei, um ihren Inhalt hier als Vorschau zu sehen.",
    rowCount: "Zeilen",
  },
  "pt-BR": {
    file: "Arquivo de planilha (.xlsx, .xls, .csv)",
    sheet: "Planilha",
    copyHtml: "Copiar HTML",
    errorPrefix: "Não foi possível ler o arquivo:",
    rowsShown: "Mostrando as primeiras {shown} de {total} linhas. A visualização é limitada a 500 linhas; o HTML copiado tem o mesmo limite.",
    empty: "Escolha um arquivo para visualizar o conteúdo aqui.",
    rowCount: "linhas",
  },
  ko: {
    file: "스프레드시트 파일 (.xlsx, .xls, .csv)",
    sheet: "시트",
    copyHtml: "HTML 복사",
    errorPrefix: "파일을 읽을 수 없습니다:",
    rowsShown: "전체 {total}행 중 처음 {shown}행을 표시하고 있습니다. 미리 보기는 500행까지로 제한되며, 복사되는 HTML도 같은 제한을 받습니다.",
    empty: "파일을 선택하면 내용이 여기에 표시됩니다.",
    rowCount: "행",
  },
  "zh-Hans": {
    file: "电子表格文件（.xlsx、.xls、.csv）",
    sheet: "工作表",
    copyHtml: "复制 HTML",
    errorPrefix: "无法读取该文件：",
    rowsShown: "正在显示共 {total} 行中的前 {shown} 行。预览上限为 500 行；复制的 HTML 也有相同的上限。",
    empty: "选择一个文件，在此处预览其内容。",
    rowCount: "行",
  },
  "zh-Hant": {
    file: "試算表檔案（.xlsx、.xls、.csv）",
    sheet: "工作表",
    copyHtml: "複製 HTML",
    errorPrefix: "無法讀取該檔案：",
    rowsShown: "正在顯示共 {total} 行中的前 {shown} 行。預覽上限為 500 行；複製的 HTML 也有相同的上限。",
    empty: "選擇一個檔案，在此處預覽其內容。",
    rowCount: "行",
  },
  hi: {
    file: "स्प्रेडशीट फ़ाइल (.xlsx, .xls, .csv)",
    sheet: "शीट",
    copyHtml: "HTML कॉपी करें",
    errorPrefix: "फ़ाइल पढ़ी नहीं जा सकी:",
    rowsShown: "कुल {total} पंक्तियों में से पहली {shown} पंक्तियाँ दिखाई जा रही हैं। पूर्वावलोकन 500 पंक्तियों तक सीमित है; कॉपी किए गए HTML पर भी यही सीमा लागू होती है।",
    empty: "यहाँ सामग्री का पूर्वावलोकन करने के लिए फ़ाइल चुनें।",
    rowCount: "पंक्तियाँ",
  },
  ar: {
    file: "ملف جدول بيانات (.xlsx، .xls، .csv)",
    sheet: "الورقة",
    copyHtml: "نسخ HTML",
    errorPrefix: "تعذّرت قراءة الملف:",
    rowsShown: "يتم عرض أول {shown} من أصل {total} صف. تقتصر المعاينة على 500 صف؛ وينطبق الحد نفسه على HTML المنسوخ.",
    empty: "اختر ملفًا لمعاينة محتواه هنا.",
    rowCount: "صفوف",
  },
  id: {
    file: "File spreadsheet (.xlsx, .xls, .csv)",
    sheet: "Lembar",
    copyHtml: "Salin HTML",
    errorPrefix: "Tidak dapat membaca file:",
    rowsShown: "Menampilkan {shown} baris pertama dari {total} baris. Pratinjau dibatasi hingga 500 baris; HTML yang disalin juga dibatasi sama.",
    empty: "Pilih file untuk melihat pratinjau isinya di sini.",
    rowCount: "baris",
  },
} as const;

const MAX_ROWS = 500;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function rowsToHtml(rows: string[][]): string {
  const body = rows
    .map(
      (row) =>
        `  <tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`,
    )
    .join("\n");
  return `<table>\n${body}\n</table>`;
}

export default function ExcelToHtml({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [workbook, setWorkbook] = useState<XLSX.WorkBook | null>(null);
  const [sheetName, setSheetName] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const rows = useMemo<string[][]>(() => {
    if (!workbook || !sheetName) return [];
    const ws = workbook.Sheets[sheetName];
    if (!ws) return [];
    const raw = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, defval: "" });
    return raw.map((row) => (Array.isArray(row) ? row.map((c) => String(c ?? "")) : [String(row ?? "")]));
  }, [workbook, sheetName]);

  const shownRows = rows.slice(0, MAX_ROWS);
  const truncated = rows.length > MAX_ROWS;

  const onFile = async (file: File) => {
    setError(null);
    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: "array" });
      setWorkbook(wb);
      setSheetName(wb.SheetNames[0] ?? "");
    } catch (e) {
      setWorkbook(null);
      setError(`${s.errorPrefix} ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  return (
    <div>
      <label className="yt-label" htmlFor="xls-file">
        {s.file}
      </label>
      <input
        id="xls-file"
        className="yt-input"
        type="file"
        accept=".xlsx,.xls,.csv"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void onFile(file);
        }}
      />
      {workbook && workbook.SheetNames.length > 1 && (
        <div>
          <label className="yt-label" htmlFor="xls-sheet">
            {s.sheet}
          </label>
          <select
            id="xls-sheet"
            className="yt-select"
            value={sheetName}
            onChange={(e) => setSheetName(e.target.value)}
          >
            {workbook.SheetNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      )}
      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}
      {workbook ? (
        <div>
          <p className="yt-muted">
            {rows.length} {s.rowCount}
          </p>
          <div style={{ overflowX: "auto" }}>
            <table className="yt-table">
              <tbody>
                {shownRows.map((row, i) => (
                  <tr key={i}>
                    {row.map((cell, j) => (
                      <td key={j}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {truncated && (
            <p className="yt-muted">
              {s.rowsShown
                .replace("{shown}", String(shownRows.length))
                .replace("{total}", String(rows.length))}
            </p>
          )}
          <div className="yt-row">
            <CopyButton
              locale={locale}
              label={s.copyHtml}
              getText={() => rowsToHtml(shownRows)}
            />
          </div>
        </div>
      ) : (
        <p className="yt-muted">{s.empty}</p>
      )}
    </div>
  );
}
