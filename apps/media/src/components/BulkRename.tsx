import { useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { downloadBlob } from "../lib/files";
import { buildZip, type ZipEntryInput } from "../lib/zip";
import { rowsToCsv } from "../lib/csv";
import {
  DEFAULT_RENAME_OPTIONS,
  planRenames,
  type RenameOptions,
} from "../lib/bulk-rename";
import { useUnsavedGuard } from "../lib/unsaved-guard";
import { useFileDrop } from "../lib/use-file-drop";

const STR = {
  en: {
    chooseFiles: "Choose files",
    filesCount: (n: number) => `${n} file${n === 1 ? "" : "s"} selected`,
    prefix: "Prefix",
    suffix: "Suffix",
    find: "Find in names",
    replace: "Replace with",
    numbering: "Add sequential numbers",
    numberStart: "Start at",
    numberPadding: "Digits (zero padding)",
    numberPosition: "Number position",
    posPrefix: "Before the name",
    posSuffix: "After the name",
    preview: "Preview",
    oldName: "Current name",
    newName: "New name",
    collisionNote:
      "If two files would end up with the same new name, later ones get a deterministic \" (2)\", \" (3)\" suffix. Files whose names do not change keep their names and are never suffixed.",
    downloadZip: "Download ZIP (renamed files + mapping CSV)",
    error: "Could not build the ZIP. Try fewer or smaller files.",
    working: "Building ZIP…",
    noFiles: "Choose files to see the preview.",
  },
  ja: {
    chooseFiles: "ファイルを選択",
    filesCount: (n: number) => `${n}件のファイル`,
    prefix: "接頭辞",
    suffix: "接尾辞",
    find: "ファイル名で検索",
    replace: "置換後",
    numbering: "連番を付ける",
    numberStart: "開始番号",
    numberPadding: "桁数（ゼロ埋め）",
    numberPosition: "番号の位置",
    posPrefix: "名前の前",
    posSuffix: "名前の後",
    preview: "プレビュー",
    oldName: "現在の名前",
    newName: "新しい名前",
    collisionNote:
      "新しい名前が重複する場合、後ろのファイルには決定的に「 (2)」「 (3)」の接尾辞が付く。名前が変わらないファイルは元の名前のままで、接尾辞は付かない。",
    downloadZip: "ZIPをダウンロード（リネーム済みファイル＋対応表CSV）",
    error: "ZIPを作成できませんでした。ファイルの数やサイズを減らして試してください。",
    working: "ZIPを作成中…",
    noFiles: "ファイルを選ぶとプレビューが表示されます。",
  },
  es: {
    chooseFiles: "Elige archivos",
    filesCount: (n: number) => `${n} archivo${n === 1 ? "" : "s"} seleccionado${n === 1 ? "" : "s"}`,
    prefix: "Prefijo",
    suffix: "Sufijo",
    find: "Buscar en los nombres",
    replace: "Reemplazar por",
    numbering: "Añadir números secuenciales",
    numberStart: "Empezar en",
    numberPadding: "Dígitos (relleno con ceros)",
    numberPosition: "Posición del número",
    posPrefix: "Antes del nombre",
    posSuffix: "Después del nombre",
    preview: "Vista previa",
    oldName: "Nombre actual",
    newName: "Nombre nuevo",
    collisionNote:
      "Si dos archivos terminaran con el mismo nombre nuevo, los posteriores reciben un sufijo determinista « (2)», « (3)». Los archivos cuyo nombre no cambia conservan su nombre y nunca reciben sufijo.",
    downloadZip: "Descargar ZIP (archivos renombrados + CSV de correspondencia)",
    error: "No se pudo crear el ZIP. Prueba con menos archivos o más pequeños.",
    working: "Creando el ZIP…",
    noFiles: "Elige archivos para ver la vista previa.",
  },
  fr: {
    chooseFiles: "Choisir des fichiers",
    filesCount: (n: number) => `${n} fichier${n === 1 ? "" : "s"} sélectionné${n === 1 ? "" : "s"}`,
    prefix: "Préfixe",
    suffix: "Suffixe",
    find: "Rechercher dans les noms",
    replace: "Remplacer par",
    numbering: "Ajouter des numéros séquentiels",
    numberStart: "Commencer à",
    numberPadding: "Chiffres (remplissage par zéros)",
    numberPosition: "Position du numéro",
    posPrefix: "Avant le nom",
    posSuffix: "Après le nom",
    preview: "Aperçu",
    oldName: "Nom actuel",
    newName: "Nouveau nom",
    collisionNote:
      "Si deux fichiers aboutissaient au même nouveau nom, les suivants reçoivent un suffixe déterministe « (2) », « (3) ». Les fichiers dont le nom ne change pas conservent leur nom et ne reçoivent jamais de suffixe.",
    downloadZip: "Télécharger le ZIP (fichiers renommés + CSV de correspondance)",
    error: "Impossible de créer le ZIP. Essayez avec moins de fichiers ou des fichiers plus petits.",
    working: "Création du ZIP…",
    noFiles: "Choisissez des fichiers pour voir l'aperçu.",
  },
  de: {
    chooseFiles: "Dateien auswählen",
    filesCount: (n: number) => `${n} Datei${n === 1 ? "" : "en"} ausgewählt`,
    prefix: "Präfix",
    suffix: "Suffix",
    find: "In Namen suchen",
    replace: "Ersetzen durch",
    numbering: "Fortlaufende Nummern hinzufügen",
    numberStart: "Beginnen bei",
    numberPadding: "Stellen (Nullauffüllung)",
    numberPosition: "Position der Nummer",
    posPrefix: "Vor dem Namen",
    posSuffix: "Nach dem Namen",
    preview: "Vorschau",
    oldName: "Aktueller Name",
    newName: "Neuer Name",
    collisionNote:
      "Wenn zwei Dateien denselben neuen Namen erhalten würden, bekommen die späteren ein deterministisches Suffix „ (2)“, „ (3)“. Dateien, deren Name sich nicht ändert, behalten ihren Namen und erhalten nie ein Suffix.",
    downloadZip: "ZIP herunterladen (umbenannte Dateien + Zuordnungs-CSV)",
    error: "Das ZIP konnte nicht erstellt werden. Versuchen Sie weniger oder kleinere Dateien.",
    working: "ZIP wird erstellt…",
    noFiles: "Wählen Sie Dateien aus, um die Vorschau zu sehen.",
  },
  "pt-BR": {
    chooseFiles: "Escolher arquivos",
    filesCount: (n: number) => `${n} arquivo${n === 1 ? "" : "s"} selecionado${n === 1 ? "" : "s"}`,
    prefix: "Prefixo",
    suffix: "Sufixo",
    find: "Localizar nos nomes",
    replace: "Substituir por",
    numbering: "Adicionar números sequenciais",
    numberStart: "Começar em",
    numberPadding: "Dígitos (preenchimento com zeros)",
    numberPosition: "Posição do número",
    posPrefix: "Antes do nome",
    posSuffix: "Depois do nome",
    preview: "Pré-visualização",
    oldName: "Nome atual",
    newName: "Novo nome",
    collisionNote:
      "Se dois arquivos terminarem com o mesmo nome novo, os posteriores recebem um sufixo determinístico \" (2)\", \" (3)\". Arquivos cujo nome não muda mantêm seu nome e nunca recebem sufixo.",
    downloadZip: "Baixar ZIP (arquivos renomeados + CSV de mapeamento)",
    error: "Não foi possível criar o ZIP. Tente menos arquivos ou arquivos menores.",
    working: "Criando o ZIP…",
    noFiles: "Escolha arquivos para ver a pré-visualização.",
  },
  ko: {
    chooseFiles: "파일 선택",
    filesCount: (n: number) => `파일 ${n}개 선택됨`,
    prefix: "접두사",
    suffix: "접미사",
    find: "이름에서 찾기",
    replace: "바꿀 내용",
    numbering: "순차 번호 추가",
    numberStart: "시작 번호",
    numberPadding: "자릿수(0 채우기)",
    numberPosition: "번호 위치",
    posPrefix: "이름 앞",
    posSuffix: "이름 뒤",
    preview: "미리보기",
    oldName: "현재 이름",
    newName: "새 이름",
    collisionNote:
      "두 파일의 새 이름이 같아지면 뒤쪽 파일에는 결정적으로 \" (2)\", \" (3)\" 접미사가 붙습니다. 이름이 바뀌지 않는 파일은 이름을 유지하며 접미사가 붙지 않습니다.",
    downloadZip: "ZIP 다운로드(이름 변경된 파일 + 매핑 CSV)",
    error: "ZIP을 만들 수 없습니다. 파일 수를 줄이거나 더 작은 파일로 시도하세요.",
    working: "ZIP 만드는 중…",
    noFiles: "미리보려면 파일을 선택하세요.",
  },
  "zh-Hans": {
    chooseFiles: "选择文件",
    filesCount: (n: number) => `已选择 ${n} 个文件`,
    prefix: "前缀",
    suffix: "后缀",
    find: "在名称中查找",
    replace: "替换为",
    numbering: "添加顺序编号",
    numberStart: "起始编号",
    numberPadding: "位数（补零）",
    numberPosition: "编号位置",
    posPrefix: "名称之前",
    posSuffix: "名称之后",
    preview: "预览",
    oldName: "当前名称",
    newName: "新名称",
    collisionNote:
      "如果两个文件的新名称相同，后面的文件会确定性地获得“ (2)”、“ (3)”后缀。名称未更改的文件保留其名称，永远不会添加后缀。",
    downloadZip: "下载 ZIP（重命名后的文件 + 映射 CSV）",
    error: "无法创建 ZIP。请尝试更少或更小的文件。",
    working: "正在创建 ZIP…",
    noFiles: "选择文件以查看预览。",
  },
  "zh-Hant": {
    chooseFiles: "選擇檔案",
    filesCount: (n: number) => `已選擇 ${n} 個檔案`,
    prefix: "前綴",
    suffix: "後綴",
    find: "在名稱中尋找",
    replace: "取代為",
    numbering: "加入順序編號",
    numberStart: "起始編號",
    numberPadding: "位數（補零）",
    numberPosition: "編號位置",
    posPrefix: "名稱之前",
    posSuffix: "名稱之後",
    preview: "預覽",
    oldName: "目前名稱",
    newName: "新名稱",
    collisionNote:
      "如果兩個檔案的新名稱相同，後面的檔案會確定性地獲得「 (2)」「 (3)」後綴。名稱未更改的檔案保留其名稱，永遠不會加入後綴。",
    downloadZip: "下載 ZIP（重新命名後的檔案 + 對應 CSV）",
    error: "無法建立 ZIP。請嘗試更少或更小的檔案。",
    working: "正在建立 ZIP…",
    noFiles: "選擇檔案以查看預覽。",
  },
  hi: {
    chooseFiles: "फ़ाइलें चुनें",
    filesCount: (n: number) => `${n} फ़ाइलें चुनी गईं`,
    prefix: "उपसर्ग",
    suffix: "प्रत्यय",
    find: "नामों में खोजें",
    replace: "इससे बदलें",
    numbering: "क्रमिक संख्याएँ जोड़ें",
    numberStart: "यहाँ से शुरू करें",
    numberPadding: "अंक (शून्य से भरना)",
    numberPosition: "संख्या की स्थिति",
    posPrefix: "नाम से पहले",
    posSuffix: "नाम के बाद",
    preview: "पूर्वावलोकन",
    oldName: "वर्तमान नाम",
    newName: "नया नाम",
    collisionNote:
      "यदि दो फ़ाइलों का नया नाम एक ही हो जाए, तो बाद वाली फ़ाइलों को निर्धारणात्मक रूप से \" (2)\", \" (3)\" प्रत्यय मिलता है। जिन फ़ाइलों का नाम नहीं बदलता, वे अपना नाम बनाए रखती हैं और उन्हें कभी प्रत्यय नहीं मिलता।",
    downloadZip: "ZIP डाउनलोड करें (नाम बदली गई फ़ाइलें + मैपिंग CSV)",
    error: "ZIP नहीं बनाया जा सका। कम या छोटी फ़ाइलों के साथ प्रयास करें।",
    working: "ZIP बनाया जा रहा है…",
    noFiles: "पूर्वावलोकन देखने के लिए फ़ाइलें चुनें।",
  },
  ar: {
    chooseFiles: "اختر ملفات",
    filesCount: (n: number) => `الملفات المحددة: ${n}`,
    prefix: "بادئة",
    suffix: "لاحقة",
    find: "البحث في الأسماء",
    replace: "الاستبدال بـ",
    numbering: "إضافة أرقام تسلسلية",
    numberStart: "البدء من",
    numberPadding: "الخانات (الحشو بالأصفار)",
    numberPosition: "موضع الرقم",
    posPrefix: "قبل الاسم",
    posSuffix: "بعد الاسم",
    preview: "معاينة",
    oldName: "الاسم الحالي",
    newName: "الاسم الجديد",
    collisionNote:
      "إذا انتهى ملفان بالاسم الجديد نفسه، تحصل الملفات اللاحقة على لاحقة حتمية \" (2)\"، \" (3)\". الملفات التي لا يتغير اسمها تحتفظ باسمها ولا تحصل على لاحقة أبدًا.",
    downloadZip: "تنزيل ZIP (الملفات المعاد تسميتها + CSV التعيين)",
    error: "تعذر إنشاء ملف ZIP. جرّب ملفات أقل أو أصغر.",
    working: "جارٍ إنشاء ZIP…",
    noFiles: "اختر ملفات لعرض المعاينة.",
  },
  id: {
    chooseFiles: "Pilih file",
    filesCount: (n: number) => `${n} file dipilih`,
    prefix: "Awalan",
    suffix: "Akhiran",
    find: "Cari dalam nama",
    replace: "Ganti dengan",
    numbering: "Tambahkan nomor urut",
    numberStart: "Mulai dari",
    numberPadding: "Digit (pengisian nol)",
    numberPosition: "Posisi nomor",
    posPrefix: "Sebelum nama",
    posSuffix: "Setelah nama",
    preview: "Pratinjau",
    oldName: "Nama saat ini",
    newName: "Nama baru",
    collisionNote:
      "Jika dua file berakhir dengan nama baru yang sama, file berikutnya mendapatkan akhiran deterministik \" (2)\", \" (3)\". File yang namanya tidak berubah mempertahankan namanya dan tidak pernah mendapatkan akhiran.",
    downloadZip: "Unduh ZIP (file yang diganti nama + CSV pemetaan)",
    error: "Tidak dapat membuat ZIP. Coba file yang lebih sedikit atau lebih kecil.",
    working: "Membuat ZIP…",
    noFiles: "Pilih file untuk melihat pratinjau.",
  },
} as const;

export default function BulkRename({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [files, setFiles] = useState<File[]>([]);
  const [options, setOptions] = useState<RenameOptions>({ ...DEFAULT_RENAME_OPTIONS });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // File bodies are never persisted: warn before losing the selection.
  useUnsavedGuard(files.length > 0);

  const dropProps = useFileDrop((dropped) => {
    setError("");
    setFiles((prev) => [...prev, ...dropped]);
  });

  const plan = useMemo(
    () => planRenames(files.map((f) => f.name), options),
    [files, options],
  );

  const set = (patch: Partial<RenameOptions>) => setOptions((o) => ({ ...o, ...patch }));

  const download = async () => {
    if (files.length === 0 || busy) return;
    setBusy(true);
    setError("");
    try {
      const entries: ZipEntryInput[] = [];
      for (let i = 0; i < files.length; i++) {
        entries.push({
          name: plan[i].newName,
          data: new Uint8Array(await files[i].arrayBuffer()),
        });
      }
      const mapping = rowsToCsv([
        ["old_name", "new_name"],
        ...files.map((f, i) => [f.name, plan[i].newName]),
      ]);
      entries.push({ name: "rename-map.csv", data: new TextEncoder().encode(mapping) });
      downloadBlob(buildZip(entries), "renamed-files.zip");
    } catch {
      setError(s.error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="yt-dropzone" {...dropProps}>
        <label className="yt-label" htmlFor="rename-input" style={{ marginTop: 0 }}>
          {s.chooseFiles}
        </label>
        <input
          id="rename-input"
          className="yt-input"
          type="file"
          multiple
          onChange={(e) => {
            if (e.target.files) {
              setError("");
              setFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
            }
            e.target.value = "";
          }}
        />
      </div>
      {files.length > 0 && <p className="yt-muted">{s.filesCount(files.length)}</p>}

      <label className="yt-label" htmlFor="rename-prefix">
        {s.prefix}
      </label>
      <input
        id="rename-prefix"
        className="yt-input"
        type="text"
        value={options.prefix}
        onChange={(e) => set({ prefix: e.target.value })}
      />
      <label className="yt-label" htmlFor="rename-suffix">
        {s.suffix}
      </label>
      <input
        id="rename-suffix"
        className="yt-input"
        type="text"
        value={options.suffix}
        onChange={(e) => set({ suffix: e.target.value })}
      />
      <label className="yt-label" htmlFor="rename-find">
        {s.find}
      </label>
      <input
        id="rename-find"
        className="yt-input"
        type="text"
        value={options.find}
        onChange={(e) => set({ find: e.target.value })}
      />
      <label className="yt-label" htmlFor="rename-replace">
        {s.replace}
      </label>
      <input
        id="rename-replace"
        className="yt-input"
        type="text"
        value={options.replace}
        onChange={(e) => set({ replace: e.target.value })}
      />
      <label className="yt-label" htmlFor="rename-numbering">
        <input
          id="rename-numbering"
          type="checkbox"
          checked={options.numbering}
          onChange={(e) => set({ numbering: e.target.checked })}
        />{" "}
        {s.numbering}
      </label>
      {options.numbering && (
        <>
          <label className="yt-label" htmlFor="rename-start">
            {s.numberStart}
          </label>
          <input
            id="rename-start"
            className="yt-input"
            type="number"
            value={options.numberStart}
            onChange={(e) => set({ numberStart: Number(e.target.value) || 0 })}
          />
          <label className="yt-label" htmlFor="rename-padding">
            {s.numberPadding}
          </label>
          <input
            id="rename-padding"
            className="yt-input"
            type="number"
            min={1}
            max={10}
            value={options.numberPadding}
            onChange={(e) => set({ numberPadding: Number(e.target.value) || 1 })}
          />
          <label className="yt-label" htmlFor="rename-position">
            {s.numberPosition}
          </label>
          <select
            id="rename-position"
            className="yt-select"
            value={options.numberPosition}
            onChange={(e) => set({ numberPosition: e.target.value as RenameOptions["numberPosition"] })}
          >
            <option value="prefix">{s.posPrefix}</option>
            <option value="suffix">{s.posSuffix}</option>
          </select>
        </>
      )}

      <p className="yt-muted">{s.collisionNote}</p>
      {error && <p className="yt-error">{error}</p>}

      <h3>{s.preview}</h3>
      {files.length === 0 ? (
        <p className="yt-muted">{s.noFiles}</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>{s.oldName}</th>
                <th>{s.newName}</th>
              </tr>
            </thead>
            <tbody>
              {files.map((f, i) => (
                <tr key={`${f.name}-${i}`}>
                  <td>{f.name}</td>
                  <td>{plan[i].newName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="yt-toolbar">
        <button
          type="button"
          className="yt-btn yt-btn-primary"
          disabled={files.length === 0 || busy}
          onClick={() => void download()}
        >
          {busy ? s.working : s.downloadZip}
        </button>
      </div>
    </div>
  );
}
