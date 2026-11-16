import { useEffect, useMemo, useRef, useState } from "react";
import { localeTag, type Locale } from "@yunedia/i18n";
import { getAll, put, remove, replaceAll } from "../lib/idb";
import { downloadText } from "../lib/download";
import CopyButton from "./CopyButton";

export type AssetKind = "cash" | "bank" | "stock" | "fund" | "crypto" | "other";

export interface AssetEntry {
  id: string;
  name: string;
  kind: AssetKind;
  amount: number;
  note: string;
  updatedAt: number;
}

type CurrencyCode = "JPY" | "USD" | "EUR";

const KIND_ORDER: AssetKind[] = ["cash", "bank", "stock", "fund", "crypto", "other"];

const KIND_COLORS: Record<AssetKind, string> = {
  cash: "#16a34a",
  bank: "#2563eb",
  stock: "#7c3aed",
  fund: "#0891b2",
  crypto: "#f59e0b",
  other: "#6b7280",
};

const CURRENCY_KEY = "yt-finance-currency";
const CURRENCIES: CurrencyCode[] = ["JPY", "USD", "EUR"];

const dict = {
  en: {
    loading: "Loading…",
    storageError: "Storage is unavailable in this browser, so changes cannot be saved.",
    currency: "Currency",
    currencyNote:
      "Amounts are plain numbers stored exactly as you type them. Changing the currency only changes the label shown — values are never converted.",
    totalBalance: "Total balance",
    entries: "entries",
    lastUpdated: "Last updated",
    never: "—",
    allocation: "Allocation by type",
    noAllocation: "Add an entry with an amount above zero to see the allocation.",
    kind: "Type",
    amount: "Amount",
    share: "Share",
    addEntry: "Add an entry",
    name: "Name",
    namePlaceholder: "e.g. Main bank account",
    note: "Note (optional)",
    notePlaceholder: "e.g. Savings for tuition",
    add: "Add entry",
    edit: "Edit",
    delete: "Delete",
    confirmDelete: "Confirm delete?",
    cancel: "Cancel",
    save: "Save",
    empty: "No entries yet. Add your first account or holding above.",
    nameRequired: "Enter a name.",
    amountInvalid: "Enter an amount of 0 or more.",
    saveFailed: "Saving failed. Your change was not stored.",
    deleted: "Entry deleted.",
    added: "Entry added.",
    updated: "Entry updated.",
    data: "Back up / restore",
    exportJson: "Export JSON",
    importJson: "Import JSON",
    importReplace:
      "entries are ready to import. Importing replaces ALL current entries on this device.",
    importConfirm: "Replace all entries and import",
    importError: "Import failed: the file does not contain valid asset tracker data.",
    imported: "Entries imported.",
    kinds: {
      cash: "Cash",
      bank: "Bank account",
      stock: "Stocks",
      fund: "Funds / ETFs",
      crypto: "Crypto",
      other: "Other",
    },
  },
  ja: {
    loading: "読み込み中…",
    storageError: "このブラウザでは保存機能を利用できないため、変更を保存できません。",
    currency: "通貨",
    currencyNote:
      "金額は入力した数値のまま保存されます。通貨を変えても表示ラベルが変わるだけで、金額の換算は行われません。",
    totalBalance: "合計残高",
    entries: "件",
    lastUpdated: "最終更新",
    never: "—",
    allocation: "種別ごとの配分",
    noAllocation: "金額が0より大きい項目を追加すると配分が表示されます。",
    kind: "種別",
    amount: "金額",
    share: "割合",
    addEntry: "項目を追加",
    name: "名前",
    namePlaceholder: "例：メインの銀行口座",
    note: "メモ（任意）",
    notePlaceholder: "例：学費用の貯金",
    add: "追加する",
    edit: "編集",
    delete: "削除",
    confirmDelete: "本当に削除しますか？",
    cancel: "キャンセル",
    save: "保存",
    empty: "項目はまだありません。上のフォームから口座や保有資産を追加してください。",
    nameRequired: "名前を入力してください。",
    amountInvalid: "0以上の金額を入力してください。",
    saveFailed: "保存に失敗しました。変更は保存されていません。",
    deleted: "項目を削除しました。",
    added: "項目を追加しました。",
    updated: "項目を更新しました。",
    data: "バックアップ / 復元",
    exportJson: "JSONを書き出す",
    importJson: "JSONを読み込む",
    importReplace:
      "件の項目を読み込む準備ができました。読み込むと、この端末の現在の項目はすべて置き換えられます。",
    importConfirm: "すべて置き換えて読み込む",
    importError: "読み込みに失敗しました。有効な資産管理データが含まれていません。",
    imported: "項目を読み込みました。",
    kinds: {
      cash: "現金",
      bank: "銀行口座",
      stock: "株式",
      fund: "投資信託・ETF",
      crypto: "暗号資産",
      other: "その他",
    },
  },
  es: {
    loading: "Cargando…",
    storageError:
      "El almacenamiento no está disponible en este navegador, por lo que los cambios no se pueden guardar.",
    currency: "Moneda",
    currencyNote:
      "Los importes son números simples que se guardan exactamente como los escribes. Cambiar la moneda solo cambia la etiqueta mostrada: los valores nunca se convierten.",
    totalBalance: "Saldo total",
    entries: "entradas",
    lastUpdated: "Última actualización",
    never: "—",
    allocation: "Distribución por tipo",
    noAllocation: "Añade una entrada con un importe mayor que cero para ver la distribución.",
    kind: "Tipo",
    amount: "Importe",
    share: "Porcentaje",
    addEntry: "Añadir una entrada",
    name: "Nombre",
    namePlaceholder: "p. ej., Cuenta bancaria principal",
    note: "Nota (opcional)",
    notePlaceholder: "p. ej., Ahorros para la matrícula",
    add: "Añadir entrada",
    edit: "Editar",
    delete: "Eliminar",
    confirmDelete: "¿Confirmar eliminación?",
    cancel: "Cancelar",
    save: "Guardar",
    empty: "Aún no hay entradas. Añade tu primera cuenta o activo con el formulario anterior.",
    nameRequired: "Introduce un nombre.",
    amountInvalid: "Introduce un importe de 0 o más.",
    saveFailed: "No se pudo guardar. Tu cambio no se ha guardado.",
    deleted: "Entrada eliminada.",
    added: "Entrada añadida.",
    updated: "Entrada actualizada.",
    data: "Copia de seguridad / restauración",
    exportJson: "Exportar JSON",
    importJson: "Importar JSON",
    importReplace:
      "entradas están listas para importar. Al importar se reemplazarán TODAS las entradas actuales de este dispositivo.",
    importConfirm: "Reemplazar todo e importar",
    importError:
      "La importación falló: el archivo no contiene datos válidos del registro de activos.",
    imported: "Entradas importadas.",
    kinds: {
      cash: "Efectivo",
      bank: "Cuenta bancaria",
      stock: "Acciones",
      fund: "Fondos / ETF",
      crypto: "Criptomonedas",
      other: "Otros",
    },
  },
  fr: {
    loading: "Chargement…",
    storageError:
      "Le stockage n'est pas disponible dans ce navigateur ; les modifications ne peuvent donc pas être enregistrées.",
    currency: "Devise",
    currencyNote:
      "Les montants sont de simples nombres enregistrés exactement tels que vous les saisissez. Changer de devise ne modifie que l'étiquette affichée — les valeurs ne sont jamais converties.",
    totalBalance: "Solde total",
    entries: "entrées",
    lastUpdated: "Dernière mise à jour",
    never: "—",
    allocation: "Répartition par type",
    noAllocation: "Ajoutez une entrée avec un montant supérieur à zéro pour voir la répartition.",
    kind: "Type",
    amount: "Montant",
    share: "Part",
    addEntry: "Ajouter une entrée",
    name: "Nom",
    namePlaceholder: "ex. : Compte bancaire principal",
    note: "Note (facultatif)",
    notePlaceholder: "ex. : Épargne pour les frais de scolarité",
    add: "Ajouter l'entrée",
    edit: "Modifier",
    delete: "Supprimer",
    confirmDelete: "Confirmer la suppression ?",
    cancel: "Annuler",
    save: "Enregistrer",
    empty: "Aucune entrée pour le moment. Ajoutez votre premier compte ou actif ci-dessus.",
    nameRequired: "Saisissez un nom.",
    amountInvalid: "Saisissez un montant de 0 ou plus.",
    saveFailed: "Échec de l'enregistrement. Votre modification n'a pas été enregistrée.",
    deleted: "Entrée supprimée.",
    added: "Entrée ajoutée.",
    updated: "Entrée mise à jour.",
    data: "Sauvegarde / restauration",
    exportJson: "Exporter en JSON",
    importJson: "Importer un JSON",
    importReplace:
      "entrées sont prêtes à être importées. L'importation remplacera TOUTES les entrées actuelles sur cet appareil.",
    importConfirm: "Tout remplacer et importer",
    importError:
      "Échec de l'importation : le fichier ne contient pas de données valides du suivi d'actifs.",
    imported: "Entrées importées.",
    kinds: {
      cash: "Espèces",
      bank: "Compte bancaire",
      stock: "Actions",
      fund: "Fonds / ETF",
      crypto: "Cryptomonnaies",
      other: "Autre",
    },
  },
  de: {
    loading: "Wird geladen…",
    storageError:
      "In diesem Browser ist kein Speicher verfügbar, daher können Änderungen nicht gespeichert werden.",
    currency: "Währung",
    currencyNote:
      "Beträge sind einfache Zahlen und werden genau so gespeichert, wie du sie eingibst. Beim Ändern der Währung ändert sich nur die angezeigte Bezeichnung — Werte werden niemals umgerechnet.",
    totalBalance: "Gesamtguthaben",
    entries: "Einträge",
    lastUpdated: "Zuletzt aktualisiert",
    never: "—",
    allocation: "Verteilung nach Art",
    noAllocation: "Füge einen Eintrag mit einem Betrag über null hinzu, um die Verteilung zu sehen.",
    kind: "Art",
    amount: "Betrag",
    share: "Anteil",
    addEntry: "Eintrag hinzufügen",
    name: "Name",
    namePlaceholder: "z. B. Hauptkonto",
    note: "Notiz (optional)",
    notePlaceholder: "z. B. Ersparnisse für die Studiengebühren",
    add: "Eintrag hinzufügen",
    edit: "Bearbeiten",
    delete: "Löschen",
    confirmDelete: "Wirklich löschen?",
    cancel: "Abbrechen",
    save: "Speichern",
    empty: "Noch keine Einträge. Füge oben dein erstes Konto oder deine erste Anlage hinzu.",
    nameRequired: "Gib einen Namen ein.",
    amountInvalid: "Gib einen Betrag von 0 oder mehr ein.",
    saveFailed: "Speichern fehlgeschlagen. Deine Änderung wurde nicht gespeichert.",
    deleted: "Eintrag gelöscht.",
    added: "Eintrag hinzugefügt.",
    updated: "Eintrag aktualisiert.",
    data: "Sichern / Wiederherstellen",
    exportJson: "JSON exportieren",
    importJson: "JSON importieren",
    importReplace:
      "Einträge können importiert werden. Beim Importieren werden ALLE aktuellen Einträge auf diesem Gerät ersetzt.",
    importConfirm: "Alle ersetzen und importieren",
    importError:
      "Import fehlgeschlagen: Die Datei enthält keine gültigen Daten der Vermögensübersicht.",
    imported: "Einträge importiert.",
    kinds: {
      cash: "Bargeld",
      bank: "Bankkonto",
      stock: "Aktien",
      fund: "Fonds / ETFs",
      crypto: "Krypto",
      other: "Sonstiges",
    },
  },
  "pt-BR": {
    loading: "Carregando…",
    storageError:
      "O armazenamento não está disponível neste navegador, portanto as alterações não podem ser salvas.",
    currency: "Moeda",
    currencyNote:
      "Os valores são números simples, armazenados exatamente como você os digita. Alterar a moeda muda apenas o rótulo exibido — os valores nunca são convertidos.",
    totalBalance: "Saldo total",
    entries: "registros",
    lastUpdated: "Última atualização",
    never: "—",
    allocation: "Distribuição por tipo",
    noAllocation: "Adicione um registro com valor acima de zero para ver a distribuição.",
    kind: "Tipo",
    amount: "Valor",
    share: "Participação",
    addEntry: "Adicionar um registro",
    name: "Nome",
    namePlaceholder: "ex.: Conta bancária principal",
    note: "Observação (opcional)",
    notePlaceholder: "ex.: Poupança para a mensalidade",
    add: "Adicionar registro",
    edit: "Editar",
    delete: "Excluir",
    confirmDelete: "Confirmar exclusão?",
    cancel: "Cancelar",
    save: "Salvar",
    empty: "Nenhum registro ainda. Adicione sua primeira conta ou ativo acima.",
    nameRequired: "Insira um nome.",
    amountInvalid: "Insira um valor de 0 ou mais.",
    saveFailed: "Falha ao salvar. Sua alteração não foi salva.",
    deleted: "Registro excluído.",
    added: "Registro adicionado.",
    updated: "Registro atualizado.",
    data: "Backup / restauração",
    exportJson: "Exportar JSON",
    importJson: "Importar JSON",
    importReplace:
      "registros estão prontos para importação. A importação substituirá TODOS os registros atuais neste dispositivo.",
    importConfirm: "Substituir tudo e importar",
    importError: "Falha na importação: o arquivo não contém dados válidos do controle de ativos.",
    imported: "Registros importados.",
    kinds: {
      cash: "Dinheiro",
      bank: "Conta bancária",
      stock: "Ações",
      fund: "Fundos / ETFs",
      crypto: "Criptomoedas",
      other: "Outros",
    },
  },
  ko: {
    loading: "로딩 중…",
    storageError: "이 브라우저에서는 저장 기능을 사용할 수 없어 변경 사항을 저장할 수 없습니다.",
    currency: "통화",
    currencyNote:
      "금액은 입력한 그대로의 숫자로 저장됩니다. 통화를 변경해도 표시되는 라벨만 바뀔 뿐, 금액이 환산되지는 않습니다.",
    totalBalance: "총 잔액",
    entries: "개 항목",
    lastUpdated: "최종 업데이트",
    never: "—",
    allocation: "종류별 배분",
    noAllocation: "금액이 0보다 큰 항목을 추가하면 배분이 표시됩니다.",
    kind: "종류",
    amount: "금액",
    share: "비율",
    addEntry: "항목 추가",
    name: "이름",
    namePlaceholder: "예: 주거래 은행 계좌",
    note: "메모 (선택 사항)",
    notePlaceholder: "예: 학비 저축",
    add: "항목 추가",
    edit: "편집",
    delete: "삭제",
    confirmDelete: "정말 삭제하시겠습니까?",
    cancel: "취소",
    save: "저장",
    empty: "아직 항목이 없습니다. 위에서 첫 계좌나 보유 자산을 추가하세요.",
    nameRequired: "이름을 입력하세요.",
    amountInvalid: "0 이상의 금액을 입력하세요.",
    saveFailed: "저장에 실패했습니다. 변경 사항이 저장되지 않았습니다.",
    deleted: "항목이 삭제되었습니다.",
    added: "항목이 추가되었습니다.",
    updated: "항목이 업데이트되었습니다.",
    data: "백업 / 복원",
    exportJson: "JSON 내보내기",
    importJson: "JSON 가져오기",
    importReplace:
      "개의 항목을 가져올 준비가 되었습니다. 가져오면 이 기기의 현재 항목이 모두 교체됩니다.",
    importConfirm: "모두 교체하고 가져오기",
    importError: "가져오기에 실패했습니다. 파일에 유효한 자산 관리 데이터가 없습니다.",
    imported: "항목을 가져왔습니다.",
    kinds: {
      cash: "현금",
      bank: "은행 계좌",
      stock: "주식",
      fund: "펀드 / ETF",
      crypto: "암호화폐",
      other: "기타",
    },
  },
  "zh-Hans": {
    loading: "加载中…",
    storageError: "此浏览器无法使用存储功能，因此无法保存更改。",
    currency: "货币",
    currencyNote: "金额是按您输入的原样保存的纯数字。更改货币只会更改显示的标签，金额永远不会被换算。",
    totalBalance: "总余额",
    entries: "条记录",
    lastUpdated: "最后更新",
    never: "—",
    allocation: "按类型分配",
    noAllocation: "添加一条金额大于零的记录，即可查看分配情况。",
    kind: "类型",
    amount: "金额",
    share: "占比",
    addEntry: "添加记录",
    name: "名称",
    namePlaceholder: "例如：主要银行账户",
    note: "备注（可选）",
    notePlaceholder: "例如：学费储蓄",
    add: "添加记录",
    edit: "编辑",
    delete: "删除",
    confirmDelete: "确认删除？",
    cancel: "取消",
    save: "保存",
    empty: "暂无记录。在上方添加您的第一个账户或持有资产。",
    nameRequired: "请输入名称。",
    amountInvalid: "请输入 0 或更大的金额。",
    saveFailed: "保存失败。您的更改未被保存。",
    deleted: "记录已删除。",
    added: "记录已添加。",
    updated: "记录已更新。",
    data: "备份 / 恢复",
    exportJson: "导出 JSON",
    importJson: "导入 JSON",
    importReplace: "条记录已准备好导入。导入将替换此设备上的全部现有记录。",
    importConfirm: "替换全部并导入",
    importError: "导入失败：该文件不包含有效的资产记录数据。",
    imported: "记录已导入。",
    kinds: {
      cash: "现金",
      bank: "银行账户",
      stock: "股票",
      fund: "基金 / ETF",
      crypto: "加密货币",
      other: "其他",
    },
  },
  "zh-Hant": {
    loading: "載入中…",
    storageError: "此瀏覽器無法使用儲存功能，因此無法儲存變更。",
    currency: "貨幣",
    currencyNote: "金額是按您輸入的原樣儲存的純數字。更改貨幣只會更改顯示的標籤，金額永遠不會被換算。",
    totalBalance: "總餘額",
    entries: "筆記錄",
    lastUpdated: "最後更新",
    never: "—",
    allocation: "按類型分配",
    noAllocation: "新增一筆金額大於零的記錄，即可查看分配情形。",
    kind: "類型",
    amount: "金額",
    share: "佔比",
    addEntry: "新增記錄",
    name: "名稱",
    namePlaceholder: "例如：主要銀行帳戶",
    note: "備註（選填）",
    notePlaceholder: "例如：學費儲蓄",
    add: "新增記錄",
    edit: "編輯",
    delete: "刪除",
    confirmDelete: "確認刪除？",
    cancel: "取消",
    save: "儲存",
    empty: "尚無記錄。在上方新增您的第一個帳戶或持有資產。",
    nameRequired: "請輸入名稱。",
    amountInvalid: "請輸入 0 或更大的金額。",
    saveFailed: "儲存失敗。您的變更未被儲存。",
    deleted: "記錄已刪除。",
    added: "記錄已新增。",
    updated: "記錄已更新。",
    data: "備份 / 還原",
    exportJson: "匯出 JSON",
    importJson: "匯入 JSON",
    importReplace: "筆記錄已準備好匯入。匯入將取代此裝置上的全部現有記錄。",
    importConfirm: "全部取代並匯入",
    importError: "匯入失敗：此檔案不包含有效的資產記錄資料。",
    imported: "記錄已匯入。",
    kinds: {
      cash: "現金",
      bank: "銀行帳戶",
      stock: "股票",
      fund: "基金 / ETF",
      crypto: "加密貨幣",
      other: "其他",
    },
  },
  hi: {
    loading: "लोड हो रहा है…",
    storageError: "इस ब्राउज़र में संग्रहण उपलब्ध नहीं है, इसलिए परिवर्तन सहेजे नहीं जा सकते।",
    currency: "मुद्रा",
    currencyNote:
      "राशियाँ साधारण संख्याएँ हैं और ठीक वैसे ही सहेजी जाती हैं जैसे आप उन्हें लिखते हैं। मुद्रा बदलने से केवल दिखाया जाने वाला लेबल बदलता है — मान कभी परिवर्तित नहीं होते।",
    totalBalance: "कुल शेष",
    entries: "प्रविष्टियाँ",
    lastUpdated: "अंतिम अद्यतन",
    never: "—",
    allocation: "प्रकार के अनुसार वितरण",
    noAllocation: "वितरण देखने के लिए शून्य से अधिक राशि वाली प्रविष्टि जोड़ें।",
    kind: "प्रकार",
    amount: "राशि",
    share: "हिस्सा",
    addEntry: "प्रविष्टि जोड़ें",
    name: "नाम",
    namePlaceholder: "उदा. मुख्य बैंक खाता",
    note: "टिप्पणी (वैकल्पिक)",
    notePlaceholder: "उदा. ट्यूशन के लिए बचत",
    add: "प्रविष्टि जोड़ें",
    edit: "संपादित करें",
    delete: "हटाएँ",
    confirmDelete: "हटाना सुनिश्चित करें?",
    cancel: "रद्द करें",
    save: "सहेजें",
    empty: "अभी कोई प्रविष्टि नहीं है। ऊपर अपना पहला खाता या संपत्ति जोड़ें।",
    nameRequired: "नाम दर्ज करें।",
    amountInvalid: "0 या अधिक की राशि दर्ज करें।",
    saveFailed: "सहेजना विफल रहा। आपका परिवर्तन सहेजा नहीं गया।",
    deleted: "प्रविष्टि हटाई गई।",
    added: "प्रविष्टि जोड़ी गई।",
    updated: "प्रविष्टि अद्यतित की गई।",
    data: "बैकअप / पुनर्स्थापना",
    exportJson: "JSON निर्यात करें",
    importJson: "JSON आयात करें",
    importReplace:
      "प्रविष्टियाँ आयात के लिए तैयार हैं। आयात करने से इस डिवाइस की सभी वर्तमान प्रविष्टियाँ बदल जाएँगी।",
    importConfirm: "सभी बदलें और आयात करें",
    importError: "आयात विफल: फ़ाइल में मान्य एसेट ट्रैकर डेटा नहीं है।",
    imported: "प्रविष्टियाँ आयात की गईं।",
    kinds: {
      cash: "नकद",
      bank: "बैंक खाता",
      stock: "शेयर",
      fund: "फंड / ETF",
      crypto: "क्रिप्टो",
      other: "अन्य",
    },
  },
  ar: {
    loading: "جارٍ التحميل…",
    storageError: "التخزين غير متاح في هذا المتصفح، لذا لا يمكن حفظ التغييرات.",
    currency: "العملة",
    currencyNote:
      "المبالغ هي أرقام بسيطة تُحفظ تمامًا كما تكتبها. تغيير العملة يغيّر فقط التسمية المعروضة — ولا تُحوَّل القيم أبدًا.",
    totalBalance: "الرصيد الإجمالي",
    entries: "إدخالات",
    lastUpdated: "آخر تحديث",
    never: "—",
    allocation: "التوزيع حسب النوع",
    noAllocation: "أضف إدخالًا بمبلغ أكبر من الصفر لعرض التوزيع.",
    kind: "النوع",
    amount: "المبلغ",
    share: "الحصة",
    addEntry: "إضافة إدخال",
    name: "الاسم",
    namePlaceholder: "مثال: الحساب البنكي الرئيسي",
    note: "ملاحظة (اختياري)",
    notePlaceholder: "مثال: مدخرات للرسوم الدراسية",
    add: "إضافة الإدخال",
    edit: "تعديل",
    delete: "حذف",
    confirmDelete: "تأكيد الحذف؟",
    cancel: "إلغاء",
    save: "حفظ",
    empty: "لا توجد إدخالات بعد. أضف حسابك أو أصلك الأول أعلاه.",
    nameRequired: "أدخل اسمًا.",
    amountInvalid: "أدخل مبلغًا قدره 0 أو أكثر.",
    saveFailed: "فشل الحفظ. لم يُحفظ تغييرك.",
    deleted: "تم حذف الإدخال.",
    added: "تمت إضافة الإدخال.",
    updated: "تم تحديث الإدخال.",
    data: "النسخ الاحتياطي / الاستعادة",
    exportJson: "تصدير JSON",
    importJson: "استيراد JSON",
    importReplace:
      "إدخالات جاهزة للاستيراد. سيؤدي الاستيراد إلى استبدال جميع الإدخالات الحالية على هذا الجهاز.",
    importConfirm: "استبدال الكل والاستيراد",
    importError: "فشل الاستيراد: لا يحتوي الملف على بيانات صالحة لمتتبع الأصول.",
    imported: "تم استيراد الإدخالات.",
    kinds: {
      cash: "نقد",
      bank: "حساب بنكي",
      stock: "أسهم",
      fund: "صناديق / ETF",
      crypto: "عملات مشفرة",
      other: "أخرى",
    },
  },
  id: {
    loading: "Memuat…",
    storageError: "Penyimpanan tidak tersedia di browser ini, sehingga perubahan tidak dapat disimpan.",
    currency: "Mata uang",
    currencyNote:
      "Jumlah adalah angka biasa yang disimpan persis seperti yang Anda ketik. Mengubah mata uang hanya mengubah label yang ditampilkan — nilai tidak pernah dikonversi.",
    totalBalance: "Total saldo",
    entries: "entri",
    lastUpdated: "Terakhir diperbarui",
    never: "—",
    allocation: "Alokasi berdasarkan jenis",
    noAllocation: "Tambahkan entri dengan jumlah di atas nol untuk melihat alokasi.",
    kind: "Jenis",
    amount: "Jumlah",
    share: "Porsi",
    addEntry: "Tambah entri",
    name: "Nama",
    namePlaceholder: "cth. Rekening bank utama",
    note: "Catatan (opsional)",
    notePlaceholder: "cth. Tabungan untuk biaya kuliah",
    add: "Tambah entri",
    edit: "Ubah",
    delete: "Hapus",
    confirmDelete: "Konfirmasi hapus?",
    cancel: "Batal",
    save: "Simpan",
    empty: "Belum ada entri. Tambahkan akun atau aset pertama Anda di atas.",
    nameRequired: "Masukkan nama.",
    amountInvalid: "Masukkan jumlah 0 atau lebih.",
    saveFailed: "Gagal menyimpan. Perubahan Anda tidak tersimpan.",
    deleted: "Entri dihapus.",
    added: "Entri ditambahkan.",
    updated: "Entri diperbarui.",
    data: "Cadangkan / pulihkan",
    exportJson: "Ekspor JSON",
    importJson: "Impor JSON",
    importReplace:
      "entri siap diimpor. Mengimpor akan mengganti SEMUA entri saat ini di perangkat ini.",
    importConfirm: "Ganti semua dan impor",
    importError: "Impor gagal: file tidak berisi data pelacak aset yang valid.",
    imported: "Entri diimpor.",
    kinds: {
      cash: "Tunai",
      bank: "Rekening bank",
      stock: "Saham",
      fund: "Reksa dana / ETF",
      crypto: "Kripto",
      other: "Lainnya",
    },
  },
} as const;

function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `asset-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function isAssetKind(value: unknown): value is AssetKind {
  return (
    value === "cash" ||
    value === "bank" ||
    value === "stock" ||
    value === "fund" ||
    value === "crypto" ||
    value === "other"
  );
}

function isAssetEntry(value: unknown): value is AssetEntry {
  if (typeof value !== "object" || value === null) return false;
  const e = value as Record<string, unknown>;
  return (
    typeof e.id === "string" &&
    e.id.length > 0 &&
    typeof e.name === "string" &&
    isAssetKind(e.kind) &&
    typeof e.amount === "number" &&
    Number.isFinite(e.amount) &&
    typeof e.note === "string" &&
    typeof e.updatedAt === "number" &&
    Number.isFinite(e.updatedAt)
  );
}

/** Parse and strictly validate an import payload; returns null when invalid. */
function parseImport(text: string): AssetEntry[] | null {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  const list: unknown = Array.isArray(data)
    ? data
    : (data as Record<string, unknown> | null)?.entries;
  if (!Array.isArray(list) || list.length === 0) return null;
  if (!list.every(isAssetEntry)) return null;
  return list as AssetEntry[];
}

interface FormState {
  name: string;
  kind: AssetKind;
  amount: string;
  note: string;
}

const EMPTY_FORM: FormState = { name: "", kind: "bank", amount: "", note: "" };

export default function AssetTracker({ locale }: { locale: Locale }) {
  const t = dict[locale] ?? dict.en;
  const [entries, setEntries] = useState<AssetEntry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [storageOk, setStorageOk] = useState(true);
  const [currency, setCurrency] = useState<CurrencyCode>("JPY");
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<FormState>(EMPTY_FORM);
  const [editError, setEditError] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<AssetEntry[] | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CURRENCY_KEY);
      if (saved === "JPY" || saved === "USD" || saved === "EUR") setCurrency(saved);
    } catch {
      // localStorage unavailable: keep the default currency for this session.
    }
    getAll<AssetEntry>("assets")
      .then((rows) => {
        setEntries(rows);
        setLoaded(true);
      })
      .catch(() => {
        setStorageOk(false);
        setLoaded(true);
      });
  }, []);

  const money = useMemo(
    () =>
      new Intl.NumberFormat(localeTag(locale), {
        style: "currency",
        currency,
        maximumFractionDigits: currency === "JPY" ? 0 : 2,
      }),
    [locale, currency],
  );

  const dateFormat = useMemo(
    () =>
      new Intl.DateTimeFormat(localeTag(locale), {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    [locale],
  );

  const total = useMemo(() => entries.reduce((sum, e) => sum + e.amount, 0), [entries]);

  const subtotals = useMemo(() => {
    const map = new Map<AssetKind, number>();
    for (const e of entries) map.set(e.kind, (map.get(e.kind) ?? 0) + e.amount);
    return KIND_ORDER.filter((k) => map.has(k)).map((k) => ({
      kind: k,
      subtotal: map.get(k) as number,
    }));
  }, [entries]);

  const sortedEntries = useMemo(
    () =>
      [...entries].sort((a, b) => {
        const byKind = KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind);
        return byKind !== 0 ? byKind : b.amount - a.amount;
      }),
    [entries],
  );

  const lastUpdated = useMemo(
    () => (entries.length === 0 ? null : Math.max(...entries.map((e) => e.updatedAt))),
    [entries],
  );

  const changeCurrency = (next: CurrencyCode) => {
    setCurrency(next);
    try {
      window.localStorage.setItem(CURRENCY_KEY, next);
    } catch {
      // Preference only; ignore when storage is unavailable.
    }
  };

  const validateForm = (f: FormState): string | null => {
    if (f.name.trim().length === 0) return t.nameRequired;
    const amount = Number(f.amount);
    if (f.amount.trim() === "" || !Number.isFinite(amount) || amount < 0) {
      return t.amountInvalid;
    }
    return null;
  };

  const addEntry = async () => {
    const error = validateForm(form);
    if (error) {
      setFormError(error);
      return;
    }
    const entry: AssetEntry = {
      id: newId(),
      name: form.name.trim(),
      kind: form.kind,
      amount: Number(form.amount),
      note: form.note.trim(),
      updatedAt: Date.now(),
    };
    try {
      await put("assets", entry);
      setEntries((prev) => [...prev, entry]);
      setForm(EMPTY_FORM);
      setFormError(null);
      setMessage(t.added);
    } catch {
      setStorageOk(false);
      setFormError(t.saveFailed);
    }
  };

  const startEdit = (entry: AssetEntry) => {
    setEditingId(entry.id);
    setEditForm({
      name: entry.name,
      kind: entry.kind,
      amount: String(entry.amount),
      note: entry.note,
    });
    setEditError(null);
    setDeleteConfirmId(null);
  };

  const saveEdit = async () => {
    const current = entries.find((e) => e.id === editingId);
    if (!current) return;
    const error = validateForm(editForm);
    if (error) {
      setEditError(error);
      return;
    }
    const next: AssetEntry = {
      ...current,
      name: editForm.name.trim(),
      kind: editForm.kind,
      amount: Number(editForm.amount),
      note: editForm.note.trim(),
      updatedAt: Date.now(),
    };
    try {
      await put("assets", next);
      setEntries((prev) => prev.map((e) => (e.id === next.id ? next : e)));
      setEditingId(null);
      setMessage(t.updated);
    } catch {
      setStorageOk(false);
      setEditError(t.saveFailed);
    }
  };

  const deleteEntry = async (id: string) => {
    try {
      await remove("assets", id);
      setEntries((prev) => prev.filter((e) => e.id !== id));
      setDeleteConfirmId(null);
      if (editingId === id) setEditingId(null);
      setMessage(t.deleted);
    } catch {
      setStorageOk(false);
      setMessage(t.saveFailed);
    }
  };

  const exportJson = () => {
    const payload = {
      app: "yunedia-finance",
      tool: "asset-tracker",
      version: 1,
      exportedAt: new Date().toISOString(),
      currency,
      entries,
    };
    downloadText(
      `asset-tracker-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      "application/json",
    );
  };

  const onImportFile = async (file: File) => {
    setImportError(null);
    setPendingImport(null);
    try {
      const parsed = parseImport(await file.text());
      if (!parsed) {
        setImportError(t.importError);
        return;
      }
      setPendingImport(parsed);
    } catch {
      setImportError(t.importError);
    }
  };

  const confirmImport = async () => {
    if (!pendingImport) return;
    try {
      await replaceAll("assets", pendingImport);
      setEntries(pendingImport);
      setPendingImport(null);
      setEditingId(null);
      setDeleteConfirmId(null);
      setMessage(t.imported);
    } catch {
      setStorageOk(false);
      setImportError(t.saveFailed);
    }
  };

  if (!loaded) return <p className="yt-muted">{t.loading}</p>;

  // Donut geometry: circle r=80, segments drawn with stroke-dasharray.
  const RADIUS = 80;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  const positiveTotal = subtotals.reduce((sum, s) => sum + Math.max(0, s.subtotal), 0);
  let donutOffset = 0;
  const donutSegments = subtotals
    .filter((s) => s.subtotal > 0)
    .map((s) => {
      const fraction = positiveTotal > 0 ? s.subtotal / positiveTotal : 0;
      const segment = {
        kind: s.kind,
        dash: fraction * CIRCUMFERENCE,
        offset: donutOffset,
      };
      donutOffset += fraction * CIRCUMFERENCE;
      return segment;
    });

  const renderFormFields = (
    prefix: string,
    value: FormState,
    onChange: (next: FormState) => void,
  ) => (
    <>
      <div>
        <label className="yt-label" htmlFor={`${prefix}-name`}>
          {t.name}
        </label>
        <input
          id={`${prefix}-name`}
          className="yt-input"
          type="text"
          value={value.name}
          placeholder={t.namePlaceholder}
          onChange={(e) => onChange({ ...value, name: e.target.value })}
        />
      </div>
      <div>
        <label className="yt-label" htmlFor={`${prefix}-kind`}>
          {t.kind}
        </label>
        <select
          id={`${prefix}-kind`}
          className="yt-select"
          value={value.kind}
          onChange={(e) => onChange({ ...value, kind: e.target.value as AssetKind })}
        >
          {KIND_ORDER.map((k) => (
            <option key={k} value={k}>
              {t.kinds[k]}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="yt-label" htmlFor={`${prefix}-amount`}>
          {t.amount}
        </label>
        <input
          id={`${prefix}-amount`}
          className="yt-input"
          type="number"
          min="0"
          step="any"
          inputMode="decimal"
          value={value.amount}
          onChange={(e) => onChange({ ...value, amount: e.target.value })}
        />
      </div>
      <div>
        <label className="yt-label" htmlFor={`${prefix}-note`}>
          {t.note}
        </label>
        <input
          id={`${prefix}-note`}
          className="yt-input"
          type="text"
          value={value.note}
          placeholder={t.notePlaceholder}
          onChange={(e) => onChange({ ...value, note: e.target.value })}
        />
      </div>
    </>
  );

  return (
    <div>
      {!storageOk && <p className="yt-error">{t.storageError}</p>}
      {message && (
        <p className="yt-muted" role="status">
          {message}
        </p>
      )}

      <section className="yt-tool-panel">
        <div className="yt-row" style={{ justifyContent: "space-between" }}>
          <div>
            <div className="yt-muted">{t.totalBalance}</div>
            <div className="yt-big-display">{money.format(total)}</div>
            <div className="yt-muted">
              {entries.length} {t.entries} · {t.lastUpdated}:{" "}
              {lastUpdated === null ? t.never : dateFormat.format(lastUpdated)}
            </div>
            {entries.length > 0 && (
              <div style={{ marginTop: "0.5rem" }}>
                <CopyButton
                  locale={locale}
                  getText={() =>
                    [
                      `${t.totalBalance}: ${money.format(total)}`,
                      ...subtotals.map((x) => `${t.kinds[x.kind]}: ${money.format(x.subtotal)}`),
                    ].join("\n")
                  }
                />
              </div>
            )}
          </div>
          <div>
            <label className="yt-label" htmlFor="asset-currency">
              {t.currency}
            </label>
            <select
              id="asset-currency"
              className="yt-select"
              value={currency}
              onChange={(e) => changeCurrency(e.target.value as CurrencyCode)}
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className="yt-muted">{t.currencyNote}</p>
      </section>

      <section className="yt-tool-panel">
        <h3>{t.allocation}</h3>
        {positiveTotal > 0 ? (
          <div className="yt-row" style={{ alignItems: "flex-start" }}>
            <svg
              width="200"
              height="200"
              viewBox="0 0 200 200"
              role="img"
              aria-label={t.allocation}
            >
              <g transform="rotate(-90 100 100)">
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.kind}
                    cx="100"
                    cy="100"
                    r={RADIUS}
                    fill="none"
                    stroke={KIND_COLORS[seg.kind]}
                    strokeWidth="32"
                    strokeDasharray={`${seg.dash} ${CIRCUMFERENCE - seg.dash}`}
                    strokeDashoffset={-seg.offset}
                  />
                ))}
              </g>
              <text x="100" y="96" textAnchor="middle" fontSize="13" fill="var(--yt-muted)">
                {t.totalBalance}
              </text>
              <text x="100" y="118" textAnchor="middle" fontSize="15" fontWeight="bold" fill="var(--yt-text)">
                {money.format(total)}
              </text>
            </svg>
            <table className="yt-table">
              <thead>
                <tr>
                  <th>{t.kind}</th>
                  <th>{t.amount}</th>
                  <th>{t.share}</th>
                </tr>
              </thead>
              <tbody>
                {subtotals.map((s) => (
                  <tr key={s.kind}>
                    <td>
                      <span
                        aria-hidden="true"
                        style={{
                          display: "inline-block",
                          width: "10px",
                          height: "10px",
                          borderRadius: "2px",
                          background: KIND_COLORS[s.kind],
                          marginRight: "6px",
                        }}
                      />
                      {t.kinds[s.kind]}
                    </td>
                    <td>{money.format(s.subtotal)}</td>
                    <td>
                      {positiveTotal > 0
                        ? `${((Math.max(0, s.subtotal) / positiveTotal) * 100).toFixed(1)}%`
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="yt-muted">{t.noAllocation}</p>
        )}
      </section>

      <section className="yt-tool-panel">
        <h3>{t.addEntry}</h3>
        <div className="yt-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
          {renderFormFields("asset-add", form, setForm)}
        </div>
        {formError && <p className="yt-error">{formError}</p>}
        <div className="yt-row">
          <button type="button" className="yt-btn yt-btn-primary" onClick={() => void addEntry()}>
            {t.add}
          </button>
        </div>
      </section>

      <section>
        {entries.length === 0 ? (
          <p className="yt-muted">{t.empty}</p>
        ) : (
          sortedEntries.map((entry) =>
            editingId === entry.id ? (
              <div key={entry.id} className="yt-tool-panel">
                <div
                  className="yt-grid"
                  style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}
                >
                  {renderFormFields(`asset-edit-${entry.id}`, editForm, setEditForm)}
                </div>
                {editError && <p className="yt-error">{editError}</p>}
                <div className="yt-row">
                  <button
                    type="button"
                    className="yt-btn yt-btn-primary"
                    onClick={() => void saveEdit()}
                  >
                    {t.save}
                  </button>
                  <button type="button" className="yt-btn" onClick={() => setEditingId(null)}>
                    {t.cancel}
                  </button>
                </div>
              </div>
            ) : (
              <div key={entry.id} className="yt-tool-panel">
                <div className="yt-row" style={{ justifyContent: "space-between" }}>
                  <div>
                    <strong>{entry.name}</strong>{" "}
                    <span className="yt-badge">{t.kinds[entry.kind]}</span>
                    <div className="yt-big-display" style={{ fontSize: "1.4rem" }}>
                      {money.format(entry.amount)}
                    </div>
                    {entry.note && <div className="yt-muted">{entry.note}</div>}
                    <div className="yt-muted">
                      {t.lastUpdated}: {dateFormat.format(entry.updatedAt)}
                    </div>
                  </div>
                  <div className="yt-row">
                    <button type="button" className="yt-btn" onClick={() => startEdit(entry)}>
                      {t.edit}
                    </button>
                    {deleteConfirmId === entry.id ? (
                      <>
                        <button
                          type="button"
                          className="yt-btn yt-btn-danger"
                          onClick={() => void deleteEntry(entry.id)}
                        >
                          {t.confirmDelete}
                        </button>
                        <button
                          type="button"
                          className="yt-btn"
                          onClick={() => setDeleteConfirmId(null)}
                        >
                          {t.cancel}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="yt-btn yt-btn-danger"
                        onClick={() => setDeleteConfirmId(entry.id)}
                      >
                        {t.delete}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ),
          )
        )}
      </section>

      <section className="yt-tool-panel">
        <h3>{t.data}</h3>
        <div className="yt-row">
          <button type="button" className="yt-btn" onClick={exportJson}>
            {t.exportJson}
          </button>
          <button type="button" className="yt-btn" onClick={() => fileInputRef.current?.click()}>
            {t.importJson}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void onImportFile(file);
              e.target.value = "";
            }}
          />
        </div>
        {importError && <p className="yt-error">{importError}</p>}
        {pendingImport && (
          <div>
            <p role="alert">
              {pendingImport.length} {t.importReplace}
            </p>
            <div className="yt-row">
              <button
                type="button"
                className="yt-btn yt-btn-danger"
                onClick={() => void confirmImport()}
              >
                {t.importConfirm}
              </button>
              <button type="button" className="yt-btn" onClick={() => setPendingImport(null)}>
                {t.cancel}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
