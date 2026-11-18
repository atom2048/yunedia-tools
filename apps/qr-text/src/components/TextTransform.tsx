import { useState } from "react";
import { usePersistentState } from "@yunedia/state/react";
import {
  convertCase,
  convertWidth,
  dedupeLines,
  removeEmptyLines,
  removeWhitespace,
  replaceLiteral,
  replaceRegex,
  sortLines,
} from "@yunedia/core-text";
import { createTranslator, type Locale } from "@yunedia/i18n";
import { getTool, lt, toolUrl } from "@yunedia/tool-registry";
import { HANDOFF_LIMIT, encodeHandoff } from "@yunedia/ui/handoff";

type Op =
  | "replace-literal"
  | "replace-regex"
  | "remove-whitespace"
  | "dedupe-lines"
  | "remove-empty-lines"
  | "sort-lines"
  | "convert-case"
  | "convert-width";

const dict = {
  en: {
    input: "Input",
    inputPlaceholder: "Text to transform",
    operation: "Operation",
    opReplaceLiteral: "Replace (literal)",
    opReplaceRegex: "Replace (regular expression)",
    opRemoveWhitespace: "Remove whitespace",
    opDedupe: "Remove duplicate lines",
    opRemoveEmpty: "Remove empty lines",
    opSort: "Sort lines",
    opCase: "Convert case",
    opWidth: "Convert width (full / half)",
    find: "Find",
    replaceWith: "Replace with",
    pattern: "Pattern",
    flags: "Flags",
    wsAll: "Remove all whitespace",
    wsTrimLines: "Trim each line",
    wsCollapse: "Collapse repeated spaces and blank lines",
    sortAsc: "Ascending (A → Z)",
    sortDesc: "Descending (Z → A)",
    caseUpper: "UPPERCASE",
    caseLower: "lowercase",
    caseTitle: "Title Case",
    caseSentence: "Sentence case",
    widthHalf: "To half-width",
    widthFull: "To full-width",
    apply: "Apply",
    output: "Output",
    copyOutput: "Copy output",
    copied: "Copied",
    useAsInput: "Use output as input",
    clear: "Clear both",
    done: (chars: number) => `Done. Output: ${chars} characters.`,
    replaced: (n: number) => `${n} replacement${n === 1 ? "" : "s"} made.`,
    removedLines: (n: number) => `${n} line${n === 1 ? "" : "s"} removed.`,
    failed: "The operation failed",
  },
  ja: {
    input: "入力",
    inputPlaceholder: "変換するテキスト",
    operation: "操作",
    opReplaceLiteral: "置換（通常）",
    opReplaceRegex: "置換（正規表現）",
    opRemoveWhitespace: "空白を除去",
    opDedupe: "重複行を削除",
    opRemoveEmpty: "空行を削除",
    opSort: "行を並べ替え",
    opCase: "大文字・小文字変換",
    opWidth: "全角・半角変換",
    find: "検索文字列",
    replaceWith: "置換文字列",
    pattern: "パターン",
    flags: "フラグ",
    wsAll: "すべての空白を削除",
    wsTrimLines: "各行の前後の空白を削除",
    wsCollapse: "連続する空白と空行を圧縮",
    sortAsc: "昇順（A → Z）",
    sortDesc: "降順（Z → A）",
    caseUpper: "すべて大文字",
    caseLower: "すべて小文字",
    caseTitle: "単語の先頭を大文字",
    caseSentence: "文の先頭を大文字",
    widthHalf: "半角に変換",
    widthFull: "全角に変換",
    apply: "実行",
    output: "出力",
    copyOutput: "出力をコピー",
    copied: "コピーしました",
    useAsInput: "出力を入力にする",
    clear: "両方クリア",
    done: (chars: number) => `完了。出力は${chars}文字です。`,
    replaced: (n: number) => `${n}件置換しました。`,
    removedLines: (n: number) => `${n}行削除しました。`,
    failed: "処理に失敗しました",
  },
  es: {
    input: "Entrada",
    inputPlaceholder: "Texto a transformar",
    operation: "Operación",
    opReplaceLiteral: "Reemplazar (literal)",
    opReplaceRegex: "Reemplazar (expresión regular)",
    opRemoveWhitespace: "Eliminar espacios en blanco",
    opDedupe: "Eliminar líneas duplicadas",
    opRemoveEmpty: "Eliminar líneas vacías",
    opSort: "Ordenar líneas",
    opCase: "Convertir mayúsculas/minúsculas",
    opWidth: "Convertir ancho (completo / medio)",
    find: "Buscar",
    replaceWith: "Reemplazar con",
    pattern: "Patrón",
    flags: "Opciones",
    wsAll: "Eliminar todos los espacios en blanco",
    wsTrimLines: "Recortar cada línea",
    wsCollapse: "Contraer espacios repetidos y líneas vacías",
    sortAsc: "Ascendente (A → Z)",
    sortDesc: "Descendente (Z → A)",
    caseUpper: "MAYÚSCULAS",
    caseLower: "minúsculas",
    caseTitle: "Mayúscula En Cada Palabra",
    caseSentence: "Mayúscula inicial de oración",
    widthHalf: "A medio ancho",
    widthFull: "A ancho completo",
    apply: "Aplicar",
    output: "Salida",
    copyOutput: "Copiar salida",
    copied: "Copiado",
    useAsInput: "Usar salida como entrada",
    clear: "Borrar todo",
    done: (chars: number) => `Listo. Salida: ${chars} ${chars === 1 ? "carácter" : "caracteres"}.`,
    replaced: (n: number) => `${n} reemplazo${n === 1 ? "" : "s"} realizado${n === 1 ? "" : "s"}.`,
    removedLines: (n: number) => `${n} línea${n === 1 ? "" : "s"} eliminada${n === 1 ? "" : "s"}.`,
    failed: "La operación falló",
  },
  fr: {
    input: "Entrée",
    inputPlaceholder: "Texte à transformer",
    operation: "Opération",
    opReplaceLiteral: "Remplacer (littéral)",
    opReplaceRegex: "Remplacer (expression régulière)",
    opRemoveWhitespace: "Supprimer les espaces",
    opDedupe: "Supprimer les lignes en double",
    opRemoveEmpty: "Supprimer les lignes vides",
    opSort: "Trier les lignes",
    opCase: "Convertir la casse",
    opWidth: "Convertir la largeur (pleine / demi)",
    find: "Rechercher",
    replaceWith: "Remplacer par",
    pattern: "Motif",
    flags: "Options",
    wsAll: "Supprimer tous les espaces",
    wsTrimLines: "Rogner chaque ligne",
    wsCollapse: "Réduire les espaces répétés et les lignes vides",
    sortAsc: "Croissant (A → Z)",
    sortDesc: "Décroissant (Z → A)",
    caseUpper: "MAJUSCULES",
    caseLower: "minuscules",
    caseTitle: "Casse Titre",
    caseSentence: "Casse de phrase",
    widthHalf: "En demi-largeur",
    widthFull: "En pleine largeur",
    apply: "Appliquer",
    output: "Sortie",
    copyOutput: "Copier la sortie",
    copied: "Copié",
    useAsInput: "Utiliser la sortie comme entrée",
    clear: "Tout effacer",
    done: (chars: number) => `Terminé. Sortie : ${chars} caractère${chars === 1 ? "" : "s"}.`,
    replaced: (n: number) => `${n} remplacement${n === 1 ? "" : "s"} effectué${n === 1 ? "" : "s"}.`,
    removedLines: (n: number) => `${n} ligne${n === 1 ? "" : "s"} supprimée${n === 1 ? "" : "s"}.`,
    failed: "L'opération a échoué",
  },
  de: {
    input: "Eingabe",
    inputPlaceholder: "Zu transformierender Text",
    operation: "Vorgang",
    opReplaceLiteral: "Ersetzen (wörtlich)",
    opReplaceRegex: "Ersetzen (regulärer Ausdruck)",
    opRemoveWhitespace: "Leerzeichen entfernen",
    opDedupe: "Doppelte Zeilen entfernen",
    opRemoveEmpty: "Leere Zeilen entfernen",
    opSort: "Zeilen sortieren",
    opCase: "Groß-/Kleinschreibung konvertieren",
    opWidth: "Breite konvertieren (voll / halb)",
    find: "Suchen",
    replaceWith: "Ersetzen durch",
    pattern: "Muster",
    flags: "Flags",
    wsAll: "Alle Leerzeichen entfernen",
    wsTrimLines: "Jede Zeile kürzen",
    wsCollapse: "Wiederholte Leerzeichen und Leerzeilen zusammenfassen",
    sortAsc: "Aufsteigend (A → Z)",
    sortDesc: "Absteigend (Z → A)",
    caseUpper: "GROSSBUCHSTABEN",
    caseLower: "kleinbuchstaben",
    caseTitle: "Titel-Schreibweise",
    caseSentence: "Satzschreibweise",
    widthHalf: "In halbe Breite",
    widthFull: "In volle Breite",
    apply: "Anwenden",
    output: "Ausgabe",
    copyOutput: "Ausgabe kopieren",
    copied: "Kopiert",
    useAsInput: "Ausgabe als Eingabe verwenden",
    clear: "Beide löschen",
    done: (chars: number) => `Fertig. Ausgabe: ${chars} Zeichen.`,
    replaced: (n: number) => `${n} Ersetzung${n === 1 ? "" : "en"} vorgenommen.`,
    removedLines: (n: number) => `${n} Zeile${n === 1 ? "" : "n"} entfernt.`,
    failed: "Der Vorgang ist fehlgeschlagen",
  },
  "pt-BR": {
    input: "Entrada",
    inputPlaceholder: "Texto a transformar",
    operation: "Operação",
    opReplaceLiteral: "Substituir (literal)",
    opReplaceRegex: "Substituir (expressão regular)",
    opRemoveWhitespace: "Remover espaços em branco",
    opDedupe: "Remover linhas duplicadas",
    opRemoveEmpty: "Remover linhas vazias",
    opSort: "Ordenar linhas",
    opCase: "Converter maiúsculas/minúsculas",
    opWidth: "Converter largura (total / meia)",
    find: "Localizar",
    replaceWith: "Substituir por",
    pattern: "Padrão",
    flags: "Sinalizadores",
    wsAll: "Remover todos os espaços em branco",
    wsTrimLines: "Aparar cada linha",
    wsCollapse: "Recolher espaços repetidos e linhas em branco",
    sortAsc: "Crescente (A → Z)",
    sortDesc: "Decrescente (Z → A)",
    caseUpper: "MAIÚSCULAS",
    caseLower: "minúsculas",
    caseTitle: "Capitalização De Título",
    caseSentence: "Capitalização de frase",
    widthHalf: "Para meia largura",
    widthFull: "Para largura total",
    apply: "Aplicar",
    output: "Saída",
    copyOutput: "Copiar saída",
    copied: "Copiado",
    useAsInput: "Usar saída como entrada",
    clear: "Limpar ambos",
    done: (chars: number) => `Concluído. Saída: ${chars} ${chars === 1 ? "caractere" : "caracteres"}.`,
    replaced: (n: number) => `${n} ${n === 1 ? "substituição feita" : "substituições feitas"}.`,
    removedLines: (n: number) => `${n} ${n === 1 ? "linha removida" : "linhas removidas"}.`,
    failed: "A operação falhou",
  },
  ko: {
    input: "입력",
    inputPlaceholder: "변환할 텍스트",
    operation: "작업",
    opReplaceLiteral: "바꾸기 (일반)",
    opReplaceRegex: "바꾸기 (정규식)",
    opRemoveWhitespace: "공백 제거",
    opDedupe: "중복 줄 제거",
    opRemoveEmpty: "빈 줄 제거",
    opSort: "줄 정렬",
    opCase: "대소문자 변환",
    opWidth: "전각·반각 변환",
    find: "찾기",
    replaceWith: "바꿀 내용",
    pattern: "패턴",
    flags: "플래그",
    wsAll: "모든 공백 제거",
    wsTrimLines: "각 줄 앞뒤 공백 제거",
    wsCollapse: "연속 공백과 빈 줄 압축",
    sortAsc: "오름차순 (A → Z)",
    sortDesc: "내림차순 (Z → A)",
    caseUpper: "모두 대문자",
    caseLower: "모두 소문자",
    caseTitle: "단어 첫 글자 대문자",
    caseSentence: "문장 첫 글자 대문자",
    widthHalf: "반각으로 변환",
    widthFull: "전각으로 변환",
    apply: "적용",
    output: "출력",
    copyOutput: "출력 복사",
    copied: "복사됨",
    useAsInput: "출력을 입력으로 사용",
    clear: "모두 지우기",
    done: (chars: number) => `완료. 출력: ${chars}자.`,
    replaced: (n: number) => `${n}건 바꿨습니다.`,
    removedLines: (n: number) => `${n}줄 제거했습니다.`,
    failed: "작업에 실패했습니다",
  },
  "zh-Hans": {
    input: "输入",
    inputPlaceholder: "要转换的文本",
    operation: "操作",
    opReplaceLiteral: "替换（字面）",
    opReplaceRegex: "替换（正则表达式）",
    opRemoveWhitespace: "删除空白",
    opDedupe: "删除重复行",
    opRemoveEmpty: "删除空行",
    opSort: "排序行",
    opCase: "转换大小写",
    opWidth: "转换宽度（全角 / 半角）",
    find: "查找",
    replaceWith: "替换为",
    pattern: "模式",
    flags: "标志",
    wsAll: "删除所有空白",
    wsTrimLines: "修剪每一行",
    wsCollapse: "合并重复空格和空行",
    sortAsc: "升序（A → Z）",
    sortDesc: "降序（Z → A）",
    caseUpper: "全部大写",
    caseLower: "全部小写",
    caseTitle: "标题大小写",
    caseSentence: "句首大写",
    widthHalf: "转为半角",
    widthFull: "转为全角",
    apply: "应用",
    output: "输出",
    copyOutput: "复制输出",
    copied: "已复制",
    useAsInput: "将输出用作输入",
    clear: "全部清除",
    done: (chars: number) => `完成。输出：${chars} 个字符。`,
    replaced: (n: number) => `已替换 ${n} 处。`,
    removedLines: (n: number) => `已删除 ${n} 行。`,
    failed: "操作失败",
  },
  "zh-Hant": {
    input: "輸入",
    inputPlaceholder: "要轉換的文字",
    operation: "操作",
    opReplaceLiteral: "取代（字面）",
    opReplaceRegex: "取代（正規表示式）",
    opRemoveWhitespace: "移除空白",
    opDedupe: "移除重複行",
    opRemoveEmpty: "移除空行",
    opSort: "排序行",
    opCase: "轉換大小寫",
    opWidth: "轉換寬度（全形 / 半形）",
    find: "尋找",
    replaceWith: "取代為",
    pattern: "模式",
    flags: "旗標",
    wsAll: "移除所有空白",
    wsTrimLines: "修剪每一行",
    wsCollapse: "合併重複空格和空行",
    sortAsc: "遞增（A → Z）",
    sortDesc: "遞減（Z → A）",
    caseUpper: "全部大寫",
    caseLower: "全部小寫",
    caseTitle: "標題大小寫",
    caseSentence: "句首大寫",
    widthHalf: "轉為半形",
    widthFull: "轉為全形",
    apply: "套用",
    output: "輸出",
    copyOutput: "複製輸出",
    copied: "已複製",
    useAsInput: "將輸出用作輸入",
    clear: "全部清除",
    done: (chars: number) => `完成。輸出：${chars} 個字元。`,
    replaced: (n: number) => `已取代 ${n} 處。`,
    removedLines: (n: number) => `已刪除 ${n} 行。`,
    failed: "操作失敗",
  },
  hi: {
    input: "इनपुट",
    inputPlaceholder: "बदलने के लिए टेक्स्ट",
    operation: "ऑपरेशन",
    opReplaceLiteral: "बदलें (शाब्दिक)",
    opReplaceRegex: "बदलें (रेगुलर एक्सप्रेशन)",
    opRemoveWhitespace: "व्हाइटस्पेस हटाएँ",
    opDedupe: "डुप्लिकेट पंक्तियाँ हटाएँ",
    opRemoveEmpty: "खाली पंक्तियाँ हटाएँ",
    opSort: "पंक्तियाँ क्रमबद्ध करें",
    opCase: "केस बदलें",
    opWidth: "चौड़ाई बदलें (पूर्ण / आधी)",
    find: "खोजें",
    replaceWith: "इससे बदलें",
    pattern: "पैटर्न",
    flags: "फ़्लैग",
    wsAll: "सभी व्हाइटस्पेस हटाएँ",
    wsTrimLines: "प्रत्येक पंक्ति को ट्रिम करें",
    wsCollapse: "दोहराए गए स्पेस और खाली पंक्तियों को समेटें",
    sortAsc: "आरोही (A → Z)",
    sortDesc: "अवरोही (Z → A)",
    caseUpper: "बड़े अक्षर",
    caseLower: "छोटे अक्षर",
    caseTitle: "शीर्षक केस",
    caseSentence: "वाक्य केस",
    widthHalf: "आधी चौड़ाई में",
    widthFull: "पूर्ण चौड़ाई में",
    apply: "लागू करें",
    output: "आउटपुट",
    copyOutput: "आउटपुट कॉपी करें",
    copied: "कॉपी किया गया",
    useAsInput: "आउटपुट को इनपुट के रूप में उपयोग करें",
    clear: "दोनों साफ़ करें",
    done: (chars: number) => `हो गया। आउटपुट: ${chars} वर्ण।`,
    replaced: (n: number) => `${n} प्रतिस्थापन किए गए।`,
    removedLines: (n: number) => `${n} पंक्तियाँ हटाई गईं।`,
    failed: "ऑपरेशन विफल रहा",
  },
  ar: {
    input: "الإدخال",
    inputPlaceholder: "النص المراد تحويله",
    operation: "العملية",
    opReplaceLiteral: "استبدال (حرفي)",
    opReplaceRegex: "استبدال (تعبير نمطي)",
    opRemoveWhitespace: "إزالة المسافات البيضاء",
    opDedupe: "إزالة الأسطر المكررة",
    opRemoveEmpty: "إزالة الأسطر الفارغة",
    opSort: "فرز الأسطر",
    opCase: "تحويل حالة الأحرف",
    opWidth: "تحويل العرض (كامل / نصف)",
    find: "بحث",
    replaceWith: "استبدال بـ",
    pattern: "النمط",
    flags: "الأعلام",
    wsAll: "إزالة جميع المسافات البيضاء",
    wsTrimLines: "قص كل سطر",
    wsCollapse: "طي المسافات المتكررة والأسطر الفارغة",
    sortAsc: "تصاعدي (A → Z)",
    sortDesc: "تنازلي (Z → A)",
    caseUpper: "أحرف كبيرة",
    caseLower: "أحرف صغيرة",
    caseTitle: "حالة العنوان",
    caseSentence: "حالة الجملة",
    widthHalf: "إلى نصف العرض",
    widthFull: "إلى العرض الكامل",
    apply: "تطبيق",
    output: "الإخراج",
    copyOutput: "نسخ الإخراج",
    copied: "تم النسخ",
    useAsInput: "استخدام الإخراج كإدخال",
    clear: "مسح الكل",
    done: (chars: number) => `تم. الإخراج: ${chars} حرف.`,
    replaced: (n: number) => n === 1 ? "تم إجراء استبدال واحد." : n === 2 ? "تم إجراء استبدالين." : `تم إجراء ${n} استبدالات.`,
    removedLines: (n: number) => n === 1 ? "تمت إزالة سطر واحد." : n === 2 ? "تمت إزالة سطرين." : `تمت إزالة ${n} أسطر.`,
    failed: "فشلت العملية",
  },
  id: {
    input: "Masukan",
    inputPlaceholder: "Teks yang akan diubah",
    operation: "Operasi",
    opReplaceLiteral: "Ganti (literal)",
    opReplaceRegex: "Ganti (ekspresi reguler)",
    opRemoveWhitespace: "Hapus spasi kosong",
    opDedupe: "Hapus baris duplikat",
    opRemoveEmpty: "Hapus baris kosong",
    opSort: "Urutkan baris",
    opCase: "Ubah huruf besar/kecil",
    opWidth: "Ubah lebar (penuh / setengah)",
    find: "Cari",
    replaceWith: "Ganti dengan",
    pattern: "Pola",
    flags: "Flag",
    wsAll: "Hapus semua spasi kosong",
    wsTrimLines: "Pangkas setiap baris",
    wsCollapse: "Ciutkan spasi berulang dan baris kosong",
    sortAsc: "Naik (A → Z)",
    sortDesc: "Turun (Z → A)",
    caseUpper: "HURUF BESAR",
    caseLower: "huruf kecil",
    caseTitle: "Huruf Kapital Judul",
    caseSentence: "Huruf kapital kalimat",
    widthHalf: "Ke lebar setengah",
    widthFull: "Ke lebar penuh",
    apply: "Terapkan",
    output: "Keluaran",
    copyOutput: "Salin keluaran",
    copied: "Disalin",
    useAsInput: "Gunakan keluaran sebagai masukan",
    clear: "Bersihkan keduanya",
    done: (chars: number) => `Selesai. Keluaran: ${chars} karakter.`,
    replaced: (n: number) => `${n} penggantian dilakukan.`,
    removedLines: (n: number) => `${n} baris dihapus.`,
    failed: "Operasi gagal",
  },
} as const;

export default function TextTransform({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [input, setInput] = usePersistentState("text-transform", "input", "", { backend: "session" });
  const [output, setOutput] = useState("");
  const [op, setOp] = usePersistentState<Op>("text-transform", "op", "replace-literal", { backend: "session" });
  const [find, setFind] = usePersistentState("text-transform", "find", "", { backend: "session" });
  const [replaceWith, setReplaceWith] = usePersistentState("text-transform", "replaceWith", "", { backend: "session" });
  const [pattern, setPattern] = usePersistentState("text-transform", "pattern", "", { backend: "session" });
  const [flags, setFlags] = usePersistentState("text-transform", "flags", "g", { backend: "session" });
  const [wsMode, setWsMode] = usePersistentState<"all" | "trim-lines" | "collapse">("text-transform", "wsMode", "all", { backend: "session" });
  const [sortOrder, setSortOrder] = usePersistentState<"asc" | "desc">("text-transform", "sortOrder", "asc", { backend: "session" });
  const [caseMode, setCaseMode] = usePersistentState<"upper" | "lower" | "title" | "sentence">("text-transform", "caseMode", "upper", { backend: "session" });
  const [widthMode, setWidthMode] = usePersistentState<"half" | "full">("text-transform", "widthMode", "half", { backend: "session" });
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const apply = () => {
    setError(null);
    try {
      let extra: string | null = null;
      switch (op) {
        case "replace-literal": {
          const r = replaceLiteral(input, find, replaceWith);
          setOutput(r.result);
          extra = s.replaced(r.count);
          break;
        }
        case "replace-regex": {
          const r = replaceRegex(input, pattern, flags, replaceWith);
          setOutput(r.result);
          extra = s.replaced(r.count);
          break;
        }
        case "remove-whitespace":
          setOutput(removeWhitespace(input, wsMode));
          break;
        case "dedupe-lines": {
          const r = dedupeLines(input);
          setOutput(r.result);
          extra = s.removedLines(r.removed);
          break;
        }
        case "remove-empty-lines": {
          const before = input === "" ? 0 : input.split(/\r\n|\r|\n/).length;
          const result = removeEmptyLines(input);
          setOutput(result);
          extra = s.removedLines(before - (result === "" ? 0 : result.split("\n").length));
          break;
        }
        case "sort-lines":
          setOutput(sortLines(input, sortOrder, locale));
          break;
        case "convert-case":
          setOutput(convertCase(input, caseMode));
          break;
        case "convert-width":
          setOutput(convertWidth(input, widthMode));
          break;
      }
      setFeedback(extra);
    } catch (err) {
      setError(`${s.failed}: ${err instanceof Error ? err.message : String(err)}`);
      setFeedback(null);
    }
  };

  // "Next action" handoff link: the transformed text rides in the URL
  // fragment (#h=), which never reaches a server. With no output yet, or
  // over the limit, the link is disabled (over-limit says why in title).
  const t = createTranslator(locale);
  const counterTool = getTool("text-counter")!;
  const outputFrag = output === "" ? null : encodeHandoff(output);
  const tooLargeNote = t("handoff.tooLarge").replace(
    "{limit}",
    HANDOFF_LIMIT.toLocaleString("en-US"),
  );

  const copyOutput = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable; the output stays selectable.
    }
  };

  return (
    <div className="yt-editor">
      <div className="yt-editor-toolbar">
        <div>
          <label className="yt-label" htmlFor="tt-op">{s.operation}</label>
          <select id="tt-op" className="yt-select" value={op} onChange={(e) => setOp(e.target.value as Op)}>
            <option value="replace-literal">{s.opReplaceLiteral}</option>
            <option value="replace-regex">{s.opReplaceRegex}</option>
            <option value="remove-whitespace">{s.opRemoveWhitespace}</option>
            <option value="dedupe-lines">{s.opDedupe}</option>
            <option value="remove-empty-lines">{s.opRemoveEmpty}</option>
            <option value="sort-lines">{s.opSort}</option>
            <option value="convert-case">{s.opCase}</option>
            <option value="convert-width">{s.opWidth}</option>
          </select>
        </div>

        {op === "replace-literal" && (
          <>
            <div>
              <label className="yt-label" htmlFor="tt-find">{s.find}</label>
              <input id="tt-find" className="yt-input" type="text" value={find} onChange={(e) => setFind(e.target.value)} />
            </div>
            <div>
              <label className="yt-label" htmlFor="tt-rep">{s.replaceWith}</label>
              <input id="tt-rep" className="yt-input" type="text" value={replaceWith} onChange={(e) => setReplaceWith(e.target.value)} />
            </div>
          </>
        )}
        {op === "replace-regex" && (
          <>
            <div>
              <label className="yt-label" htmlFor="tt-pattern">{s.pattern}</label>
              <input id="tt-pattern" className="yt-input" type="text" value={pattern} onChange={(e) => setPattern(e.target.value)} />
            </div>
            <div>
              <label className="yt-label" htmlFor="tt-flags">{s.flags}</label>
              <input id="tt-flags" className="yt-input w-24" type="text" value={flags} onChange={(e) => setFlags(e.target.value)} />
            </div>
            <div>
              <label className="yt-label" htmlFor="tt-rep2">{s.replaceWith}</label>
              <input id="tt-rep2" className="yt-input" type="text" value={replaceWith} onChange={(e) => setReplaceWith(e.target.value)} />
            </div>
          </>
        )}
        {op === "remove-whitespace" && (
          <div>
            <label className="yt-label" htmlFor="tt-ws">{s.opRemoveWhitespace}</label>
            <select id="tt-ws" className="yt-select" value={wsMode} onChange={(e) => setWsMode(e.target.value as typeof wsMode)}>
              <option value="all">{s.wsAll}</option>
              <option value="trim-lines">{s.wsTrimLines}</option>
              <option value="collapse">{s.wsCollapse}</option>
            </select>
          </div>
        )}
        {op === "sort-lines" && (
          <div>
            <label className="yt-label" htmlFor="tt-sort">{s.opSort}</label>
            <select id="tt-sort" className="yt-select" value={sortOrder} onChange={(e) => setSortOrder(e.target.value as typeof sortOrder)}>
              <option value="asc">{s.sortAsc}</option>
              <option value="desc">{s.sortDesc}</option>
            </select>
          </div>
        )}
        {op === "convert-case" && (
          <div>
            <label className="yt-label" htmlFor="tt-case">{s.opCase}</label>
            <select id="tt-case" className="yt-select" value={caseMode} onChange={(e) => setCaseMode(e.target.value as typeof caseMode)}>
              <option value="upper">{s.caseUpper}</option>
              <option value="lower">{s.caseLower}</option>
              <option value="title">{s.caseTitle}</option>
              <option value="sentence">{s.caseSentence}</option>
            </select>
          </div>
        )}
        {op === "convert-width" && (
          <div>
            <label className="yt-label" htmlFor="tt-width">{s.opWidth}</label>
            <select id="tt-width" className="yt-select" value={widthMode} onChange={(e) => setWidthMode(e.target.value as typeof widthMode)}>
              <option value="half">{s.widthHalf}</option>
              <option value="full">{s.widthFull}</option>
            </select>
          </div>
        )}
      </div>

      <div className="yt-editor-panes">
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="tt-input">{s.input}</label>
          <textarea
            id="tt-input"
            className="yt-textarea"
            rows={8}
            value={input}
            placeholder={s.inputPlaceholder}
            onChange={(e) => setInput(e.target.value)}
          />
        </div>
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="tt-output">{s.output}</label>
          <textarea id="tt-output" className="yt-textarea" rows={8} readOnly value={output} />
        </div>
      </div>

      <div className="yt-row">
        <button type="button" className="yt-btn yt-btn-primary" onClick={apply}>
          {s.apply}
        </button>
        {feedback && <span className="yt-muted" role="status">{feedback}</span>}
      </div>
      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}

      <div className="yt-row">
        <button type="button" className="yt-btn" onClick={() => void copyOutput()}>
          {copied ? s.copied : s.copyOutput}
        </button>
        <button
          type="button"
          className="yt-btn"
          onClick={() => {
            setInput(output);
          }}
        >
          {s.useAsInput}
        </button>
        <button
          type="button"
          className="yt-btn yt-btn-danger"
          onClick={() => {
            setInput("");
            setOutput("");
            setFeedback(null);
            setError(null);
          }}
        >
          {s.clear}
        </button>
      </div>

      <div className="yt-row">
        <span className="yt-muted">{t("handoff.next")}</span>
        {outputFrag ? (
          <a className="yt-btn" href={`${toolUrl(counterTool, locale)}${outputFrag}`}>
            {lt(counterTool.name, locale)}
          </a>
        ) : (
          <button
            type="button"
            className="yt-btn"
            disabled
            title={output.length > HANDOFF_LIMIT ? tooLargeNote : undefined}
          >
            {lt(counterTool.name, locale)}
          </button>
        )}
      </div>
    </div>
  );
}
