import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import {
  forecastDue,
  formatCardsCsv,
  gradeSrsCard,
  isSrsDue,
  isSrsLearned,
  parseCardsCsv,
  type SrsGrade,
  type SrsState,
} from "@yunedia/core-study";
import { getAll, newId, put, remove } from "../lib/idb";
import { downloadText, safeFileName } from "../lib/download";

interface Deck {
  id: string;
  name: string;
}

interface Card {
  id: string;
  deckId: string;
  front: string;
  back: string;
  /**
   * SM-2-style scheduling state. Absent on cards saved before SRS existed;
   * those are treated as new (due immediately, never graded) until graded.
   */
  srs?: SrsState;
}

const STR = {
  en: {
    loading: "Loading…",
    loadError:
      "Your saved data could not be loaded. IndexedDB may be unavailable in this browser.",
    decks: "Decks",
    deckName: "Deck name",
    addDeck: "Add deck",
    noDecks: "No decks yet. Create one to start adding cards.",
    cards: "cards",
    study: "Study",
    editCards: "Edit cards",
    deleteDeck: "Delete deck",
    confirmDeleteDeck: "Delete this deck and all of its cards?",
    front: "Front",
    back: "Back",
    addCard: "Add card",
    noCards: "No cards in this deck yet.",
    deleteCard: "Delete",
    confirmDeleteCard: "Delete this card?",
    backToDecks: "Back to decks",
    clickToFlip: "Click the card to flip it",
    shuffle: "Shuffle",
    prev: "Previous",
    next: "Next",
    know: "I know this",
    dontKnow: "Still learning",
    progress: "Progress",
    known: "known",
    resetMarks: "Reset marks",
    emptyDeck: "This deck has no cards. Add cards first.",
    nameRequired: "Enter a name first.",
    cardRequired: "Enter both the front and the back.",
    review: "Review",
    dueToday: "Due today",
    learned: "learned",
    gradeAgain: "Again",
    gradeGood: "Good",
    gradeEasy: "Easy",
    noDue: "No cards are due for review right now.",
    reviewDone: "You have reviewed every card that was due.",
    renameDeck: "Rename",
    save: "Save",
    cancel: "Cancel",
    exportCsv: "Export CSV",
    importCsv: "Import CSV",
    importResult: "Imported {imported} cards ({skipped} skipped).",
    importError: "The selected file could not be read.",
    forecast: "Next 7 days",
  },
  ja: {
    loading: "読み込み中…",
    loadError:
      "保存されたデータを読み込めませんでした。このブラウザではIndexedDBが使えない可能性があります。",
    decks: "デッキ",
    deckName: "デッキ名",
    addDeck: "デッキを追加",
    noDecks: "デッキはまだありません。作成するとカードを追加できます。",
    cards: "枚",
    study: "学習する",
    editCards: "カードを編集",
    deleteDeck: "デッキを削除",
    confirmDeleteDeck: "このデッキとすべてのカードを削除しますか？",
    front: "表面",
    back: "裏面",
    addCard: "カードを追加",
    noCards: "このデッキにはカードがまだありません。",
    deleteCard: "削除",
    confirmDeleteCard: "このカードを削除しますか？",
    backToDecks: "デッキ一覧へ",
    clickToFlip: "カードをクリックすると裏返ります",
    shuffle: "シャッフル",
    prev: "前へ",
    next: "次へ",
    know: "覚えた",
    dontKnow: "まだ",
    progress: "進捗",
    known: "習得済み",
    resetMarks: "マークをリセット",
    emptyDeck: "このデッキにはカードがありません。先にカードを追加してください。",
    nameRequired: "先に名前を入力してください。",
    cardRequired: "表面と裏面の両方を入力してください。",
    review: "復習する",
    dueToday: "今日の復習",
    learned: "学習済み",
    gradeAgain: "もう一度",
    gradeGood: "普通",
    gradeEasy: "簡単",
    noDue: "今は復習期限のカードがありません。",
    reviewDone: "期限のカードをすべて復習しました。",
    renameDeck: "名前を変更",
    save: "保存",
    cancel: "キャンセル",
    exportCsv: "CSVを書き出し",
    importCsv: "CSVを読み込み",
    importResult: "{imported}枚を取り込みました（{skipped}件スキップ）。",
    importError: "選択したファイルを読み込めませんでした。",
    forecast: "今後7日間",
  },
  es: {
    loading: "Cargando…",
    loadError: "No se pudieron cargar tus datos guardados. Es posible que IndexedDB no esté disponible en este navegador.",
    decks: "Mazos",
    deckName: "Nombre del mazo",
    addDeck: "Añadir mazo",
    noDecks: "Aún no hay mazos. Crea uno para empezar a añadir tarjetas.",
    cards: "tarjetas",
    study: "Estudiar",
    editCards: "Editar tarjetas",
    deleteDeck: "Eliminar mazo",
    confirmDeleteDeck: "¿Eliminar este mazo y todas sus tarjetas?",
    front: "Anverso",
    back: "Reverso",
    addCard: "Añadir tarjeta",
    noCards: "Este mazo aún no tiene tarjetas.",
    deleteCard: "Eliminar",
    confirmDeleteCard: "¿Eliminar esta tarjeta?",
    backToDecks: "Volver a los mazos",
    clickToFlip: "Haz clic en la tarjeta para voltearla",
    shuffle: "Mezclar",
    prev: "Anterior",
    next: "Siguiente",
    know: "Ya lo sé",
    dontKnow: "Sigo aprendiendo",
    progress: "Progreso",
    known: "aprendidas",
    resetMarks: "Restablecer marcas",
    emptyDeck: "Este mazo no tiene tarjetas. Añade tarjetas primero.",
    nameRequired: "Introduce primero un nombre.",
    cardRequired: "Introduce el anverso y el reverso.",
    review: "Repasar",
    dueToday: "Para hoy",
    learned: "aprendidas",
    gradeAgain: "Otra vez",
    gradeGood: "Bien",
    gradeEasy: "Fácil",
    noDue: "No hay tarjetas para repasar ahora mismo.",
    reviewDone: "Has repasado todas las tarjetas que tocaban.",
    renameDeck: "Renombrar",
    save: "Guardar",
    cancel: "Cancelar",
    exportCsv: "Exportar CSV",
    importCsv: "Importar CSV",
    importResult: "Se importaron {imported} tarjetas ({skipped} omitidas).",
    importError: "No se pudo leer el archivo seleccionado.",
    forecast: "Próximos 7 días",
  },
  fr: {
    loading: "Chargement…",
    loadError: "Vos données enregistrées n'ont pas pu être chargées. IndexedDB n'est peut-être pas disponible dans ce navigateur.",
    decks: "Paquets",
    deckName: "Nom du paquet",
    addDeck: "Ajouter un paquet",
    noDecks: "Aucun paquet pour le moment. Créez-en un pour commencer à ajouter des cartes.",
    cards: "cartes",
    study: "Étudier",
    editCards: "Modifier les cartes",
    deleteDeck: "Supprimer le paquet",
    confirmDeleteDeck: "Supprimer ce paquet et toutes ses cartes ?",
    front: "Recto",
    back: "Verso",
    addCard: "Ajouter une carte",
    noCards: "Ce paquet ne contient pas encore de cartes.",
    deleteCard: "Supprimer",
    confirmDeleteCard: "Supprimer cette carte ?",
    backToDecks: "Retour aux paquets",
    clickToFlip: "Cliquez sur la carte pour la retourner",
    shuffle: "Mélanger",
    prev: "Précédent",
    next: "Suivant",
    know: "Je sais",
    dontKnow: "Encore en apprentissage",
    progress: "Progression",
    known: "connues",
    resetMarks: "Réinitialiser les marques",
    emptyDeck: "Ce paquet ne contient aucune carte. Ajoutez d'abord des cartes.",
    nameRequired: "Saisissez d'abord un nom.",
    cardRequired: "Saisissez le recto et le verso.",
    review: "Réviser",
    dueToday: "À réviser aujourd'hui",
    learned: "apprises",
    gradeAgain: "Encore",
    gradeGood: "Bien",
    gradeEasy: "Facile",
    noDue: "Aucune carte à réviser pour le moment.",
    reviewDone: "Vous avez révisé toutes les cartes dues.",
    renameDeck: "Renommer",
    save: "Enregistrer",
    cancel: "Annuler",
    exportCsv: "Exporter en CSV",
    importCsv: "Importer un CSV",
    importResult: "{imported} cartes importées ({skipped} ignorées).",
    importError: "Impossible de lire le fichier sélectionné.",
    forecast: "7 prochains jours",
  },
  de: {
    loading: "Wird geladen…",
    loadError: "Deine gespeicherten Daten konnten nicht geladen werden. IndexedDB ist in diesem Browser möglicherweise nicht verfügbar.",
    decks: "Stapel",
    deckName: "Stapelname",
    addDeck: "Stapel hinzufügen",
    noDecks: "Noch keine Stapel. Erstelle einen, um Karten hinzuzufügen.",
    cards: "Karten",
    study: "Lernen",
    editCards: "Karten bearbeiten",
    deleteDeck: "Stapel löschen",
    confirmDeleteDeck: "Diesen Stapel und alle seine Karten löschen?",
    front: "Vorderseite",
    back: "Rückseite",
    addCard: "Karte hinzufügen",
    noCards: "Dieser Stapel enthält noch keine Karten.",
    deleteCard: "Löschen",
    confirmDeleteCard: "Diese Karte löschen?",
    backToDecks: "Zurück zu den Stapeln",
    clickToFlip: "Klicke auf die Karte, um sie umzudrehen",
    shuffle: "Mischen",
    prev: "Zurück",
    next: "Weiter",
    know: "Ich kann das",
    dontKnow: "Noch am Lernen",
    progress: "Fortschritt",
    known: "gewusst",
    resetMarks: "Markierungen zurücksetzen",
    emptyDeck: "Dieser Stapel enthält keine Karten. Füge zuerst Karten hinzu.",
    nameRequired: "Gib zuerst einen Namen ein.",
    cardRequired: "Gib sowohl die Vorder- als auch die Rückseite ein.",
    review: "Wiederholen",
    dueToday: "Heute fällig",
    learned: "gelernt",
    gradeAgain: "Nochmal",
    gradeGood: "Gut",
    gradeEasy: "Leicht",
    noDue: "Aktuell sind keine Karten zur Wiederholung fällig.",
    reviewDone: "Du hast alle fälligen Karten wiederholt.",
    renameDeck: "Umbenennen",
    save: "Speichern",
    cancel: "Abbrechen",
    exportCsv: "CSV exportieren",
    importCsv: "CSV importieren",
    importResult: "{imported} Karten importiert ({skipped} übersprungen).",
    importError: "Die ausgewählte Datei konnte nicht gelesen werden.",
    forecast: "Nächste 7 Tage",
  },
  "pt-BR": {
    loading: "Carregando…",
    loadError: "Seus dados salvos não puderam ser carregados. O IndexedDB pode não estar disponível neste navegador.",
    decks: "Baralhos",
    deckName: "Nome do baralho",
    addDeck: "Adicionar baralho",
    noDecks: "Nenhum baralho ainda. Crie um para começar a adicionar cartões.",
    cards: "cartões",
    study: "Estudar",
    editCards: "Editar cartões",
    deleteDeck: "Excluir baralho",
    confirmDeleteDeck: "Excluir este baralho e todos os seus cartões?",
    front: "Frente",
    back: "Verso",
    addCard: "Adicionar cartão",
    noCards: "Este baralho ainda não tem cartões.",
    deleteCard: "Excluir",
    confirmDeleteCard: "Excluir este cartão?",
    backToDecks: "Voltar aos baralhos",
    clickToFlip: "Clique no cartão para virá-lo",
    shuffle: "Embaralhar",
    prev: "Anterior",
    next: "Próximo",
    know: "Já sei",
    dontKnow: "Ainda aprendendo",
    progress: "Progresso",
    known: "aprendidos",
    resetMarks: "Redefinir marcações",
    emptyDeck: "Este baralho não tem cartões. Adicione cartões primeiro.",
    nameRequired: "Digite um nome primeiro.",
    cardRequired: "Digite a frente e o verso.",
    review: "Revisar",
    dueToday: "Para hoje",
    learned: "aprendidos",
    gradeAgain: "De novo",
    gradeGood: "Bom",
    gradeEasy: "Fácil",
    noDue: "Nenhum cartão para revisar agora.",
    reviewDone: "Você revisou todos os cartões vencidos.",
    renameDeck: "Renomear",
    save: "Salvar",
    cancel: "Cancelar",
    exportCsv: "Exportar CSV",
    importCsv: "Importar CSV",
    importResult: "{imported} cartões importados ({skipped} ignorados).",
    importError: "Não foi possível ler o arquivo selecionado.",
    forecast: "Próximos 7 dias",
  },
  ko: {
    loading: "불러오는 중…",
    loadError: "저장된 데이터를 불러올 수 없습니다. 이 브라우저에서는 IndexedDB를 사용할 수 없을 수 있습니다.",
    decks: "덱",
    deckName: "덱 이름",
    addDeck: "덱 추가",
    noDecks: "아직 덱이 없습니다. 덱을 만들면 카드를 추가할 수 있습니다.",
    cards: "장",
    study: "학습하기",
    editCards: "카드 편집",
    deleteDeck: "덱 삭제",
    confirmDeleteDeck: "이 덱과 모든 카드를 삭제하시겠습니까?",
    front: "앞면",
    back: "뒷면",
    addCard: "카드 추가",
    noCards: "이 덱에는 아직 카드가 없습니다.",
    deleteCard: "삭제",
    confirmDeleteCard: "이 카드를 삭제하시겠습니까?",
    backToDecks: "덱 목록으로",
    clickToFlip: "카드를 클릭하면 뒤집힙니다",
    shuffle: "섞기",
    prev: "이전",
    next: "다음",
    know: "외웠어요",
    dontKnow: "아직 학습 중",
    progress: "진행 상황",
    known: "개 학습 완료",
    resetMarks: "표시 초기화",
    emptyDeck: "이 덱에는 카드가 없습니다. 먼저 카드를 추가하세요.",
    nameRequired: "먼저 이름을 입력하세요.",
    cardRequired: "앞면과 뒷면을 모두 입력하세요.",
    review: "복습하기",
    dueToday: "오늘 복습",
    learned: "개 학습함",
    gradeAgain: "다시",
    gradeGood: "보통",
    gradeEasy: "쉬움",
    noDue: "지금은 복습할 카드가 없습니다.",
    reviewDone: "복습할 카드를 모두 복습했습니다.",
    renameDeck: "이름 변경",
    save: "저장",
    cancel: "취소",
    exportCsv: "CSV 내보내기",
    importCsv: "CSV 가져오기",
    importResult: "{imported}장을 가져왔습니다 ({skipped}건 건너뜀).",
    importError: "선택한 파일을 읽을 수 없습니다.",
    forecast: "향후 7일",
  },
  "zh-Hans": {
    loading: "加载中…",
    loadError: "无法加载您保存的数据。此浏览器可能无法使用 IndexedDB。",
    decks: "牌组",
    deckName: "牌组名称",
    addDeck: "添加牌组",
    noDecks: "暂无牌组。创建一个牌组即可开始添加卡片。",
    cards: "张卡片",
    study: "学习",
    editCards: "编辑卡片",
    deleteDeck: "删除牌组",
    confirmDeleteDeck: "要删除此牌组及其所有卡片吗？",
    front: "正面",
    back: "背面",
    addCard: "添加卡片",
    noCards: "此牌组暂无卡片。",
    deleteCard: "删除",
    confirmDeleteCard: "要删除此卡片吗？",
    backToDecks: "返回牌组列表",
    clickToFlip: "点击卡片即可翻面",
    shuffle: "洗牌",
    prev: "上一张",
    next: "下一张",
    know: "我会了",
    dontKnow: "还在学习",
    progress: "进度",
    known: "已掌握",
    resetMarks: "重置标记",
    emptyDeck: "此牌组没有卡片。请先添加卡片。",
    nameRequired: "请先输入名称。",
    cardRequired: "请输入正面和背面。",
    review: "复习",
    dueToday: "今日待复习",
    learned: "已学习",
    gradeAgain: "再来一次",
    gradeGood: "普通",
    gradeEasy: "简单",
    noDue: "目前没有到期的卡片需要复习。",
    reviewDone: "已复习完所有到期卡片。",
    renameDeck: "重命名",
    save: "保存",
    cancel: "取消",
    exportCsv: "导出 CSV",
    importCsv: "导入 CSV",
    importResult: "已导入 {imported} 张卡片（跳过 {skipped} 张）。",
    importError: "无法读取所选文件。",
    forecast: "未来 7 天",
  },
  "zh-Hant": {
    loading: "載入中…",
    loadError: "無法載入您儲存的資料。此瀏覽器可能無法使用 IndexedDB。",
    decks: "牌組",
    deckName: "牌組名稱",
    addDeck: "新增牌組",
    noDecks: "尚無牌組。建立一個牌組即可開始新增卡片。",
    cards: "張卡片",
    study: "學習",
    editCards: "編輯卡片",
    deleteDeck: "刪除牌組",
    confirmDeleteDeck: "要刪除此牌組及其所有卡片嗎？",
    front: "正面",
    back: "背面",
    addCard: "新增卡片",
    noCards: "此牌組尚無卡片。",
    deleteCard: "刪除",
    confirmDeleteCard: "要刪除此卡片嗎？",
    backToDecks: "返回牌組清單",
    clickToFlip: "點按卡片即可翻面",
    shuffle: "洗牌",
    prev: "上一張",
    next: "下一張",
    know: "我會了",
    dontKnow: "還在學習",
    progress: "進度",
    known: "已掌握",
    resetMarks: "重設標記",
    emptyDeck: "此牌組沒有卡片。請先新增卡片。",
    nameRequired: "請先輸入名稱。",
    cardRequired: "請輸入正面和背面。",
    review: "複習",
    dueToday: "今日待複習",
    learned: "已學習",
    gradeAgain: "再來一次",
    gradeGood: "普通",
    gradeEasy: "簡單",
    noDue: "目前沒有到期的卡片需要複習。",
    reviewDone: "已複習完所有到期卡片。",
    renameDeck: "重新命名",
    save: "儲存",
    cancel: "取消",
    exportCsv: "匯出 CSV",
    importCsv: "匯入 CSV",
    importResult: "已匯入 {imported} 張卡片（跳過 {skipped} 張）。",
    importError: "無法讀取所選檔案。",
    forecast: "未來 7 天",
  },
  hi: {
    loading: "लोड हो रहा है…",
    loadError: "आपका सहेजा गया डेटा लोड नहीं हो सका। इस ब्राउज़र में IndexedDB उपलब्ध नहीं हो सकता है।",
    decks: "डेक",
    deckName: "डेक का नाम",
    addDeck: "डेक जोड़ें",
    noDecks: "अभी तक कोई डेक नहीं है। कार्ड जोड़ना शुरू करने के लिए एक डेक बनाएँ।",
    cards: "कार्ड",
    study: "अध्ययन करें",
    editCards: "कार्ड संपादित करें",
    deleteDeck: "डेक हटाएँ",
    confirmDeleteDeck: "क्या इस डेक और इसके सभी कार्ड हटाने हैं?",
    front: "सामने",
    back: "पीछे",
    addCard: "कार्ड जोड़ें",
    noCards: "इस डेक में अभी तक कोई कार्ड नहीं है।",
    deleteCard: "हटाएँ",
    confirmDeleteCard: "क्या यह कार्ड हटाना है?",
    backToDecks: "डेक पर वापस जाएँ",
    clickToFlip: "कार्ड को पलटने के लिए उस पर क्लिक करें",
    shuffle: "फेंटें",
    prev: "पिछला",
    next: "अगला",
    know: "मुझे आता है",
    dontKnow: "अभी सीख रहा हूँ",
    progress: "प्रगति",
    known: "सीखे हुए",
    resetMarks: "निशान रीसेट करें",
    emptyDeck: "इस डेक में कोई कार्ड नहीं है। पहले कार्ड जोड़ें।",
    nameRequired: "पहले नाम दर्ज करें।",
    cardRequired: "सामने और पीछे दोनों दर्ज करें।",
    review: "दोहराएँ",
    dueToday: "आज के लिए देय",
    learned: "सीखे गए",
    gradeAgain: "फिर से",
    gradeGood: "ठीक है",
    gradeEasy: "आसान",
    noDue: "अभी दोहराने के लिए कोई कार्ड देय नहीं है।",
    reviewDone: "आपने सभी देय कार्ड दोहरा लिए हैं।",
    renameDeck: "नाम बदलें",
    save: "सहेजें",
    cancel: "रद्द करें",
    exportCsv: "CSV निर्यात करें",
    importCsv: "CSV आयात करें",
    importResult: "{imported} कार्ड आयात किए गए ({skipped} छोड़े गए)।",
    importError: "चयनित फ़ाइल पढ़ी नहीं जा सकी।",
    forecast: "अगले 7 दिन",
  },
  ar: {
    loading: "جارٍ التحميل…",
    loadError: "تعذر تحميل بياناتك المحفوظة. قد لا يكون IndexedDB متاحًا في هذا المتصفح.",
    decks: "المجموعات",
    deckName: "اسم المجموعة",
    addDeck: "إضافة مجموعة",
    noDecks: "لا توجد مجموعات بعد. أنشئ واحدة لبدء إضافة البطاقات.",
    cards: "بطاقات",
    study: "دراسة",
    editCards: "تحرير البطاقات",
    deleteDeck: "حذف المجموعة",
    confirmDeleteDeck: "حذف هذه المجموعة وكل بطاقاتها؟",
    front: "الوجه",
    back: "الظهر",
    addCard: "إضافة بطاقة",
    noCards: "لا توجد بطاقات في هذه المجموعة بعد.",
    deleteCard: "حذف",
    confirmDeleteCard: "حذف هذه البطاقة؟",
    backToDecks: "العودة إلى المجموعات",
    clickToFlip: "انقر على البطاقة لقلبها",
    shuffle: "خلط",
    prev: "السابق",
    next: "التالي",
    know: "أعرف هذا",
    dontKnow: "ما زلت أتعلم",
    progress: "التقدم",
    known: "معروفة",
    resetMarks: "إعادة تعيين العلامات",
    emptyDeck: "لا تحتوي هذه المجموعة على بطاقات. أضف بطاقات أولًا.",
    nameRequired: "أدخل اسمًا أولًا.",
    cardRequired: "أدخل الوجه والظهر معًا.",
    review: "مراجعة",
    dueToday: "مستحقة اليوم",
    learned: "تم تعلمها",
    gradeAgain: "مرة أخرى",
    gradeGood: "جيد",
    gradeEasy: "سهل",
    noDue: "لا توجد بطاقات مستحقة للمراجعة الآن.",
    reviewDone: "لقد راجعت كل البطاقات المستحقة.",
    renameDeck: "إعادة تسمية",
    save: "حفظ",
    cancel: "إلغاء",
    exportCsv: "تصدير CSV",
    importCsv: "استيراد CSV",
    importResult: "تم استيراد {imported} بطاقة (تم تخطي {skipped}).",
    importError: "تعذر قراءة الملف المحدد.",
    forecast: "الأيام السبعة القادمة",
  },
  id: {
    loading: "Memuat…",
    loadError: "Data tersimpan Anda tidak dapat dimuat. IndexedDB mungkin tidak tersedia di browser ini.",
    decks: "Dek",
    deckName: "Nama dek",
    addDeck: "Tambah dek",
    noDecks: "Belum ada dek. Buat satu untuk mulai menambahkan kartu.",
    cards: "kartu",
    study: "Belajar",
    editCards: "Edit kartu",
    deleteDeck: "Hapus dek",
    confirmDeleteDeck: "Hapus dek ini dan semua kartunya?",
    front: "Depan",
    back: "Belakang",
    addCard: "Tambah kartu",
    noCards: "Belum ada kartu di dek ini.",
    deleteCard: "Hapus",
    confirmDeleteCard: "Hapus kartu ini?",
    backToDecks: "Kembali ke dek",
    clickToFlip: "Klik kartu untuk membaliknya",
    shuffle: "Acak",
    prev: "Sebelumnya",
    next: "Berikutnya",
    know: "Saya tahu ini",
    dontKnow: "Masih belajar",
    progress: "Kemajuan",
    known: "diketahui",
    resetMarks: "Atur ulang tanda",
    emptyDeck: "Dek ini tidak memiliki kartu. Tambahkan kartu terlebih dahulu.",
    nameRequired: "Masukkan nama terlebih dahulu.",
    cardRequired: "Masukkan sisi depan dan belakang.",
    review: "Tinjau",
    dueToday: "Jatuh tempo hari ini",
    learned: "dipelajari",
    gradeAgain: "Lagi",
    gradeGood: "Baik",
    gradeEasy: "Mudah",
    noDue: "Tidak ada kartu yang perlu ditinjau saat ini.",
    reviewDone: "Anda telah meninjau semua kartu yang jatuh tempo.",
    renameDeck: "Ganti nama",
    save: "Simpan",
    cancel: "Batal",
    exportCsv: "Ekspor CSV",
    importCsv: "Impor CSV",
    importResult: "{imported} kartu diimpor ({skipped} dilewati).",
    importError: "File yang dipilih tidak dapat dibaca.",
    forecast: "7 hari ke depan",
  },
} as const;

type Mode =
  | { kind: "decks" }
  | { kind: "edit"; deckId: string }
  | { kind: "study"; deckId: string; review: boolean };

function shuffleArray<T>(input: T[]): T[] {
  const arr = [...input];
  const buf = new Uint32Array(arr.length);
  crypto.getRandomValues(buf);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = (buf[i] as number) % (i + 1);
    [arr[i], arr[j]] = [arr[j] as T, arr[i] as T];
  }
  return arr;
}

export default function Flashcards({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [decks, setDecks] = useState<Deck[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [mode, setMode] = useState<Mode>({ kind: "decks" });

  const [deckName, setDeckName] = useState("");
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  // Deck rename (inline in the deck list) and CSV import feedback.
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [importNote, setImportNote] = useState<{ error: boolean; text: string } | null>(
    null,
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Study session state (in memory only).
  const [order, setOrder] = useState<string[]>([]);
  const [position, setPosition] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [marks, setMarks] = useState<Record<string, boolean>>({});

  const reload = useCallback(async () => {
    const [d, c] = await Promise.all([
      getAll<Deck>("flashcardDecks"),
      getAll<Card>("flashcardCards"),
    ]);
    setDecks(d.sort((a, b) => a.name.localeCompare(b.name)));
    setCards(c);
  }, []);

  useEffect(() => {
    reload()
      .then(() => setLoaded(true))
      .catch(() => {
        setLoadError(true);
        setLoaded(true);
      });
  }, [reload]);

  const cardsOf = useCallback(
    (deckId: string) => cards.filter((c) => c.deckId === deckId),
    [cards],
  );

  /** Cards of the deck whose review is due now (new cards included). */
  const dueCardsOf = useCallback(
    (deckId: string, now: number) =>
      cardsOf(deckId).filter((c) => isSrsDue(c.srs, now)),
    [cardsOf],
  );

  /** Cards of the deck counted as learned (at least one successful recall). */
  const learnedCountOf = useCallback(
    (deckId: string) => cardsOf(deckId).filter((c) => isSrsLearned(c.srs)).length,
    [cardsOf],
  );

  const addDeck = async () => {
    if (deckName.trim() === "") {
      setFormError(s.nameRequired);
      return;
    }
    setFormError(null);
    await put<Deck>("flashcardDecks", { id: newId(), name: deckName.trim() });
    setDeckName("");
    await reload();
  };

  const deleteDeck = async (deck: Deck) => {
    if (!window.confirm(s.confirmDeleteDeck)) return;
    for (const card of cardsOf(deck.id)) {
      await remove("flashcardCards", card.id);
    }
    await remove("flashcardDecks", deck.id);
    await reload();
  };

  const startRenameDeck = (deck: Deck) => {
    setRenamingId(deck.id);
    setRenameValue(deck.name);
    setFormError(null);
  };

  const saveRenameDeck = async (deck: Deck) => {
    const name = renameValue.trim();
    if (name === "") {
      setFormError(s.nameRequired);
      return;
    }
    setFormError(null);
    await put<Deck>("flashcardDecks", { ...deck, name });
    setRenamingId(null);
    await reload();
  };

  const exportDeckCsv = (deck: Deck) => {
    const csv = formatCardsCsv(
      cardsOf(deck.id).map((c) => ({ front: c.front, back: c.back })),
    );
    // Prepend a BOM so Excel opens the UTF-8 file with the right encoding.
    downloadText(
      `${safeFileName(deck.name, "flashcards")}.csv`,
      "\uFEFF" + csv,
      "text/csv;charset=utf-8",
    );
  };

  const importDeckCsv = async (deckId: string, file: File) => {
    try {
      const text = await file.text();
      const { cards: parsed, skipped } = parseCardsCsv(text);
      for (const card of parsed) {
        // Imported cards carry no srs field: they are treated as new.
        await put<Card>("flashcardCards", {
          id: newId(),
          deckId,
          front: card.front,
          back: card.back,
        });
      }
      await reload();
      setImportNote({
        error: false,
        text: s.importResult
          .replace("{imported}", String(parsed.length))
          .replace("{skipped}", String(skipped)),
      });
    } catch {
      setImportNote({ error: true, text: s.importError });
    }
  };

  const addCard = async (deckId: string) => {
    if (front.trim() === "" || back.trim() === "") {
      setFormError(s.cardRequired);
      return;
    }
    setFormError(null);
    await put<Card>("flashcardCards", {
      id: newId(),
      deckId,
      front: front.trim(),
      back: back.trim(),
    });
    setFront("");
    setBack("");
    await reload();
  };

  const deleteCard = async (card: Card) => {
    if (!window.confirm(s.confirmDeleteCard)) return;
    await remove("flashcardCards", card.id);
    await reload();
  };

  const startStudy = (deckId: string) => {
    setOrder(cardsOf(deckId).map((c) => c.id));
    setPosition(0);
    setFlipped(false);
    setMarks({});
    setMode({ kind: "study", deckId, review: false });
  };

  const startReview = (deckId: string) => {
    setOrder(dueCardsOf(deckId, Date.now()).map((c) => c.id));
    setPosition(0);
    setFlipped(false);
    setMarks({});
    setMode({ kind: "study", deckId, review: true });
  };

  /**
   * Grades a card, persists the new SRS state on the card record (all other
   * fields untouched) and advances. In review mode the position may run past
   * the end of the snapshotted due list, which renders the done message;
   * in free study mode it clamps to the last card, as before.
   */
  const applyGrade = async (card: Card, grade: SrsGrade, review: boolean) => {
    const next: Card = { ...card, srs: gradeSrsCard(card.srs, grade, Date.now()) };
    await put<Card>("flashcardCards", next);
    setCards((prev) => prev.map((c) => (c.id === card.id ? next : c)));
    setFlipped(false);
    setPosition((p) =>
      review ? p + 1 : Math.min(p + 1, Math.max(0, order.length - 1)),
    );
  };

  const studyCards = useMemo(() => {
    if (mode.kind !== "study") return [];
    const byId = new Map(cards.map((c) => [c.id, c]));
    return order
      .map((id) => byId.get(id))
      .filter((c): c is Card => Boolean(c));
  }, [mode, order, cards]);

  if (!loaded) return <p className="yt-muted">{s.loading}</p>;
  if (loadError) {
    return (
      <p className="yt-error" role="alert">
        {s.loadError}
      </p>
    );
  }

  if (mode.kind === "study") {
    const deck = decks.find((d) => d.id === mode.deckId);
    const current = studyCards[position];
    const knownCount = studyCards.filter((c) => marks[c.id]).length;
    const finishedReview =
      mode.review && studyCards.length > 0 && position >= studyCards.length;
    return (
      <div>
        <button type="button" className="yt-btn" onClick={() => setMode({ kind: "decks" })}>
          ← {s.backToDecks}
        </button>
        <h3 style={{ marginBottom: "4px" }}>{deck?.name}</h3>
        {finishedReview ? (
          <p className="yt-muted">{s.reviewDone}</p>
        ) : studyCards.length === 0 || !current ? (
          <p className="yt-muted">{mode.review ? s.noDue : s.emptyDeck}</p>
        ) : (
          <>
            <p className="yt-muted" style={{ margin: "4px 0" }}>
              {s.progress}: {position + 1} / {studyCards.length}
              {!mode.review && (
                <>
                  {" "}· {knownCount} {s.known}
                </>
              )}
            </p>
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              aria-label={s.clickToFlip}
              style={{
                display: "block",
                width: "100%",
                minHeight: "180px",
                padding: "24px",
                fontSize: "1.4rem",
                borderRadius: "var(--yt-radius)",
                border: "1px solid var(--yt-border)",
                background: flipped ? "var(--yt-accent-soft)" : "var(--yt-surface)",
                color: "var(--yt-text)",
                cursor: "pointer",
                whiteSpace: "pre-wrap",
              }}
            >
              {flipped ? current.back : current.front}
            </button>
            <p className="yt-muted" style={{ fontSize: "0.85rem" }}>
              {s.clickToFlip} · {flipped ? s.back : s.front}
            </p>
            {mode.review ? (
              <div className="yt-row" style={{ flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="yt-btn"
                  onClick={() => void applyGrade(current, "again", true)}
                >
                  {s.gradeAgain}
                </button>
                <button
                  type="button"
                  className="yt-btn yt-btn-primary"
                  onClick={() => void applyGrade(current, "good", true)}
                >
                  {s.gradeGood}
                </button>
                <button
                  type="button"
                  className="yt-btn"
                  onClick={() => void applyGrade(current, "easy", true)}
                >
                  {s.gradeEasy}
                </button>
              </div>
            ) : (
              <div className="yt-row" style={{ flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="yt-btn"
                  onClick={() => {
                    setPosition((p) => (p - 1 + studyCards.length) % studyCards.length);
                    setFlipped(false);
                  }}
                >
                  {s.prev}
                </button>
                <button
                  type="button"
                  className="yt-btn"
                  onClick={() => {
                    setPosition((p) => (p + 1) % studyCards.length);
                    setFlipped(false);
                  }}
                >
                  {s.next}
                </button>
                <button
                  type="button"
                  className="yt-btn"
                  onClick={() => {
                    setOrder(shuffleArray(studyCards.map((c) => c.id)));
                    setPosition(0);
                    setFlipped(false);
                  }}
                >
                  {s.shuffle}
                </button>
                <button
                  type="button"
                  className="yt-btn yt-btn-primary"
                  onClick={() => {
                    setMarks((m) => ({ ...m, [current.id]: true }));
                    void applyGrade(current, "good", false);
                  }}
                >
                  {s.know}
                </button>
                <button
                  type="button"
                  className="yt-btn"
                  onClick={() => {
                    setMarks((m) => ({ ...m, [current.id]: false }));
                    void applyGrade(current, "again", false);
                  }}
                >
                  {s.dontKnow}
                </button>
                <button type="button" className="yt-btn" onClick={() => setMarks({})}>
                  {s.resetMarks}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  if (mode.kind === "edit") {
    const deck = decks.find((d) => d.id === mode.deckId);
    const deckCards = cardsOf(mode.deckId);
    return (
      <div>
        <button type="button" className="yt-btn" onClick={() => setMode({ kind: "decks" })}>
          ← {s.backToDecks}
        </button>
        <h3 style={{ marginBottom: "8px" }}>{deck?.name}</h3>
        {deckCards.length === 0 ? (
          <p className="yt-muted">{s.noCards}</p>
        ) : (
          <table className="yt-table">
            <thead>
              <tr>
                <th>{s.front}</th>
                <th>{s.back}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {deckCards.map((card) => (
                <tr key={card.id}>
                  <td style={{ whiteSpace: "pre-wrap" }}>{card.front}</td>
                  <td style={{ whiteSpace: "pre-wrap" }}>{card.back}</td>
                  <td>
                    <button
                      type="button"
                      className="yt-btn yt-btn-danger"
                      onClick={() => void deleteCard(card)}
                    >
                      {s.deleteCard}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div style={{ display: "grid", gap: "8px", marginTop: "16px", maxWidth: "560px" }}>
          <div>
            <label className="yt-label" htmlFor="fc-front">
              {s.front}
            </label>
            <textarea
              id="fc-front"
              className="yt-textarea"
              rows={2}
              value={front}
              onChange={(e) => setFront(e.target.value)}
              style={{ width: "100%" }}
            />
          </div>
          <div>
            <label className="yt-label" htmlFor="fc-back">
              {s.back}
            </label>
            <textarea
              id="fc-back"
              className="yt-textarea"
              rows={2}
              value={back}
              onChange={(e) => setBack(e.target.value)}
              style={{ width: "100%" }}
            />
          </div>
          <div>
            <button
              type="button"
              className="yt-btn yt-btn-primary"
              onClick={() => void addCard(mode.deckId)}
            >
              {s.addCard}
            </button>
          </div>
          {formError && (
            <p className="yt-error" role="alert" style={{ margin: 0 }}>
              {formError}
            </p>
          )}
        </div>
        <div className="yt-row" style={{ marginTop: "20px", flexWrap: "wrap" }}>
          <button
            type="button"
            className="yt-btn"
            disabled={deckCards.length === 0}
            onClick={() => {
              if (deck) exportDeckCsv(deck);
            }}
          >
            {s.exportCsv}
          </button>
          <button
            type="button"
            className="yt-btn"
            onClick={() => fileInputRef.current?.click()}
          >
            {s.importCsv}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            style={{ display: "none" }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              // Reset so picking the same file again re-triggers the change.
              e.target.value = "";
              if (file) void importDeckCsv(mode.deckId, file);
            }}
          />
        </div>
        {importNote && (
          <p
            className={importNote.error ? "yt-error" : "yt-muted"}
            role={importNote.error ? "alert" : undefined}
            style={{ marginTop: "8px" }}
          >
            {importNote.text}
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <h3 style={{ marginTop: 0 }}>{s.decks}</h3>
      {decks.length === 0 ? (
        <p className="yt-muted">{s.noDecks}</p>
      ) : (
        <div style={{ display: "grid", gap: "8px" }}>
          {decks.map((deck) => {
            const now = Date.now();
            const deckCards = cardsOf(deck.id);
            const total = deckCards.length;
            const due = dueCardsOf(deck.id, now).length;
            const learned = learnedCountOf(deck.id);
            const forecast = forecastDue(deckCards, now);
            const maxForecast = Math.max(...forecast);
            return (
              <div key={deck.id} className="yt-card">
                <div
                  className="yt-row"
                  style={{ justifyContent: "space-between", flexWrap: "wrap" }}
                >
                  {renamingId === deck.id ? (
                    <span className="yt-row">
                      <input
                        className="yt-input"
                        type="text"
                        aria-label={s.deckName}
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                      />
                      <button
                        type="button"
                        className="yt-btn yt-btn-primary"
                        onClick={() => void saveRenameDeck(deck)}
                      >
                        {s.save}
                      </button>
                      <button
                        type="button"
                        className="yt-btn"
                        onClick={() => setRenamingId(null)}
                      >
                        {s.cancel}
                      </button>
                    </span>
                  ) : (
                    <span>
                      <strong>{deck.name}</strong>{" "}
                      <span className="yt-muted">
                        ({total} {s.cards} · {learned} {s.learned} · {s.dueToday}:{" "}
                        {due})
                      </span>
                    </span>
                  )}
                  <span className="yt-row">
                    <button
                      type="button"
                      className="yt-btn yt-btn-primary"
                      onClick={() => startStudy(deck.id)}
                    >
                      {s.study}
                    </button>
                    <button
                      type="button"
                      className="yt-btn"
                      disabled={due === 0}
                      onClick={() => startReview(deck.id)}
                    >
                      {s.review} ({due})
                    </button>
                    <button
                      type="button"
                      className="yt-btn"
                      onClick={() => {
                        setImportNote(null);
                        setMode({ kind: "edit", deckId: deck.id });
                      }}
                    >
                      {s.editCards}
                    </button>
                    <button
                      type="button"
                      className="yt-btn"
                      onClick={() => startRenameDeck(deck)}
                    >
                      {s.renameDeck}
                    </button>
                    <button
                      type="button"
                      className="yt-btn yt-btn-danger"
                      onClick={() => void deleteDeck(deck)}
                    >
                      {s.deleteDeck}
                    </button>
                  </span>
                </div>
                {total > 0 && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-end",
                      gap: "8px",
                      marginTop: "10px",
                      flexWrap: "wrap",
                    }}
                  >
                    <span className="yt-muted" style={{ fontSize: "0.8rem" }}>
                      {s.forecast}:
                    </span>
                    {forecast.map((count, i) => {
                      const day = new Date(now + i * 86_400_000);
                      return (
                        <span
                          key={i}
                          title={`${day.toLocaleDateString(locale)}: ${count}`}
                          style={{
                            display: "inline-flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: "2px",
                            minWidth: "22px",
                          }}
                        >
                          <span
                            className="yt-muted"
                            style={{ fontSize: "0.72rem" }}
                          >
                            {day.toLocaleDateString(locale, {
                              weekday: "narrow",
                            })}
                          </span>
                          <span
                            aria-hidden="true"
                            style={{
                              display: "block",
                              width: "12px",
                              height: `${
                                4 +
                                (maxForecast > 0
                                  ? Math.round((count / maxForecast) * 14)
                                  : 0)
                              }px`,
                              background:
                                count > 0
                                  ? "var(--yt-accent)"
                                  : "var(--yt-border)",
                              borderRadius: "2px",
                            }}
                          />
                          <span style={{ fontSize: "0.8rem" }}>{count}</span>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      <div className="yt-row" style={{ alignItems: "flex-end", marginTop: "16px" }}>
        <div>
          <label className="yt-label" htmlFor="fc-deck-name">
            {s.deckName}
          </label>
          <input
            id="fc-deck-name"
            className="yt-input"
            type="text"
            value={deckName}
            onChange={(e) => setDeckName(e.target.value)}
          />
        </div>
        <button type="button" className="yt-btn yt-btn-primary" onClick={() => void addDeck()}>
          {s.addDeck}
        </button>
      </div>
      {formError && (
        <p className="yt-error" role="alert" style={{ marginTop: "8px" }}>
          {formError}
        </p>
      )}
    </div>
  );
}
