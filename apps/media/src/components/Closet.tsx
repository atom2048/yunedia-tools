import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { ErrorState } from "@yunedia/ui/react";
import { formatBytes } from "../lib/files";
import {
  downscalePhoto,
  getAllCloset,
  putCloset,
  removeCloset,
  type ClosetCategory,
  type ClosetItem,
  type ClosetOutfit,
  type ClosetSeason,
} from "../lib/closet-db";

const CATEGORIES: ClosetCategory[] = [
  "tops",
  "bottoms",
  "outerwear",
  "dresses",
  "shoes",
  "bags",
  "accessories",
  "other",
];

const SEASONS: ClosetSeason[] = ["spring", "summer", "autumn", "winter"];

const STR = {
  en: {
    loading: "Loading your closet…",
    loadError:
      "Your closet could not be loaded. IndexedDB may be unavailable in this browser or blocked in this context.",
    addTitle: "Add an item",
    editTitle: "Edit item",
    name: "Name",
    namePlaceholder: "e.g. Navy crew-neck sweater",
    category: "Category",
    color: "Colour",
    colorPlaceholder: "e.g. navy, white with stripes",
    seasons: "Seasons",
    brand: "Brand (optional)",
    note: "Note (optional)",
    photo: "Photo (optional)",
    photoProcessing: "Processing photo…",
    photoReady: (stored: string, original: string) =>
      `Photo ready: stored as ${stored} (original ${original}).`,
    photoError: "That file could not be read as an image.",
    photoKept: "Current photo will be kept unless you choose a new one.",
    removePhoto: "Remove photo",
    nameRequired: "Give the item a name first.",
    saveError: "The item could not be saved. Storage may be full or unavailable.",
    add: "Add item",
    save: "Save changes",
    cancelEdit: "Cancel editing",
    itemsTitle: "Items",
    totalCount: (n: number) => `${n} item${n === 1 ? "" : "s"} in total`,
    search: "Search",
    searchPlaceholder: "Search name, brand or colour…",
    allCategories: "All categories",
    allSeasons: "All seasons",
    noItems: "No items yet. Add your first piece of clothing with the form above.",
    noMatches: "No items match the current filters.",
    noPhoto: "No photo",
    detailClose: "Close",
    edit: "Edit",
    delete: "Delete",
    confirmDelete: "Really delete?",
    deleteError: "The item could not be deleted.",
    outfitsTitle: "Outfits",
    outfitName: "Outfit name",
    outfitNamePlaceholder: "e.g. Office look",
    createOutfit: "Create outfit",
    outfitPickHint: "Tick the items for this outfit in the grid above, then save.",
    outfitSave: "Save outfit",
    outfitCancel: "Cancel",
    outfitNeedsName: "Give the outfit a name first.",
    outfitNeedsItems: "Pick at least one item for the outfit.",
    outfitSaveError: "The outfit could not be saved.",
    noOutfits: "No outfits yet. Combine items into a set with “Create outfit”.",
    outfitItems: (n: number) => `${n} item${n === 1 ? "" : "s"}`,
    deleteOutfit: "Delete outfit",
    confirmDeleteOutfit: "Really delete?",
    categories: {
      tops: "Tops",
      bottoms: "Bottoms",
      outerwear: "Outerwear",
      dresses: "Dresses & one-pieces",
      shoes: "Shoes",
      bags: "Bags",
      accessories: "Accessories",
      other: "Other",
    } as Record<ClosetCategory, string>,
    seasonNames: {
      spring: "Spring",
      summer: "Summer",
      autumn: "Autumn",
      winter: "Winter",
    } as Record<ClosetSeason, string>,
  },
  ja: {
    loading: "クローゼットを読み込んでいます…",
    loadError:
      "クローゼットを読み込めませんでした。このブラウザでは IndexedDB が使えないか、ブロックされている可能性があります。",
    addTitle: "アイテムを追加",
    editTitle: "アイテムを編集",
    name: "名前",
    namePlaceholder: "例：ネイビーのクルーネックセーター",
    category: "カテゴリ",
    color: "色",
    colorPlaceholder: "例：ネイビー、白地にストライプ",
    seasons: "季節",
    brand: "ブランド（任意）",
    note: "メモ（任意）",
    photo: "写真（任意）",
    photoProcessing: "写真を処理しています…",
    photoReady: (stored: string, original: string) =>
      `写真の準備ができました：${stored} で保存されます（元のサイズ ${original}）。`,
    photoError: "そのファイルを画像として読み込めませんでした。",
    photoKept: "新しい写真を選ばない限り、現在の写真が保持されます。",
    removePhoto: "写真を削除",
    nameRequired: "先にアイテムの名前を入力してください。",
    saveError: "アイテムを保存できませんでした。ストレージの空き容量がないか、利用できない状態です。",
    add: "アイテムを追加",
    save: "変更を保存",
    cancelEdit: "編集をやめる",
    itemsTitle: "アイテム一覧",
    totalCount: (n: number) => `全${n}点`,
    search: "検索",
    searchPlaceholder: "名前・ブランド・色で検索…",
    allCategories: "すべてのカテゴリ",
    allSeasons: "すべての季節",
    noItems: "まだアイテムがありません。上のフォームから最初の1点を登録してください。",
    noMatches: "現在の絞り込みに一致するアイテムがありません。",
    noPhoto: "写真なし",
    detailClose: "閉じる",
    edit: "編集",
    delete: "削除",
    confirmDelete: "本当に削除しますか？",
    deleteError: "アイテムを削除できませんでした。",
    outfitsTitle: "アウトフィット",
    outfitName: "アウトフィット名",
    outfitNamePlaceholder: "例：オフィスコーデ",
    createOutfit: "アウトフィットを作成",
    outfitPickHint: "上の一覧でアイテムにチェックを入れてから保存してください。",
    outfitSave: "アウトフィットを保存",
    outfitCancel: "キャンセル",
    outfitNeedsName: "先にアウトフィット名を入力してください。",
    outfitNeedsItems: "アイテムを1点以上選んでください。",
    outfitSaveError: "アウトフィットを保存できませんでした。",
    noOutfits: "まだアウトフィットがありません。「アウトフィットを作成」からアイテムを組み合わせてください。",
    outfitItems: (n: number) => `${n}点`,
    deleteOutfit: "アウトフィットを削除",
    confirmDeleteOutfit: "本当に削除しますか？",
    categories: {
      tops: "トップス",
      bottoms: "ボトムス",
      outerwear: "アウター",
      dresses: "ワンピース・ドレス",
      shoes: "靴",
      bags: "バッグ",
      accessories: "アクセサリー",
      other: "その他",
    } as Record<ClosetCategory, string>,
    seasonNames: {
      spring: "春",
      summer: "夏",
      autumn: "秋",
      winter: "冬",
    } as Record<ClosetSeason, string>,
  },
  es: {
    loading: "Cargando tu armario…",
    loadError:
      "No se pudo cargar tu armario. Es posible que IndexedDB no esté disponible en este navegador o esté bloqueado en este contexto.",
    addTitle: "Añadir una prenda",
    editTitle: "Editar prenda",
    name: "Nombre",
    namePlaceholder: "p. ej., jersey azul marino de cuello redondo",
    category: "Categoría",
    color: "Color",
    colorPlaceholder: "p. ej., azul marino, blanco con rayas",
    seasons: "Temporadas",
    brand: "Marca (opcional)",
    note: "Nota (opcional)",
    photo: "Foto (opcional)",
    photoProcessing: "Procesando la foto…",
    photoReady: (stored: string, original: string) =>
      `Foto lista: se guardará como ${stored} (original ${original}).`,
    photoError: "Ese archivo no se pudo leer como imagen.",
    photoKept: "La foto actual se conservará a menos que elijas una nueva.",
    removePhoto: "Quitar foto",
    nameRequired: "Primero ponle un nombre a la prenda.",
    saveError: "No se pudo guardar la prenda. Es posible que el almacenamiento esté lleno o no esté disponible.",
    add: "Añadir prenda",
    save: "Guardar cambios",
    cancelEdit: "Cancelar edición",
    itemsTitle: "Prendas",
    totalCount: (n: number) => `${n} prenda${n === 1 ? "" : "s"} en total`,
    search: "Buscar",
    searchPlaceholder: "Buscar por nombre, marca o color…",
    allCategories: "Todas las categorías",
    allSeasons: "Todas las temporadas",
    noItems: "Aún no hay prendas. Añade tu primera prenda con el formulario de arriba.",
    noMatches: "Ninguna prenda coincide con los filtros actuales.",
    noPhoto: "Sin foto",
    detailClose: "Cerrar",
    edit: "Editar",
    delete: "Eliminar",
    confirmDelete: "¿Eliminar de verdad?",
    deleteError: "No se pudo eliminar la prenda.",
    outfitsTitle: "Conjuntos",
    outfitName: "Nombre del conjunto",
    outfitNamePlaceholder: "p. ej., Look de oficina",
    createOutfit: "Crear conjunto",
    outfitPickHint: "Marca las prendas para este conjunto en la cuadrícula de arriba y luego guarda.",
    outfitSave: "Guardar conjunto",
    outfitCancel: "Cancelar",
    outfitNeedsName: "Primero ponle un nombre al conjunto.",
    outfitNeedsItems: "Elige al menos una prenda para el conjunto.",
    outfitSaveError: "No se pudo guardar el conjunto.",
    noOutfits: "Aún no hay conjuntos. Combina prendas en un conjunto con “Crear conjunto”.",
    outfitItems: (n: number) => `${n} prenda${n === 1 ? "" : "s"}`,
    deleteOutfit: "Eliminar conjunto",
    confirmDeleteOutfit: "¿Eliminar de verdad?",
    categories: {
      tops: "Parte superior",
      bottoms: "Parte inferior",
      outerwear: "Prendas de abrigo",
      dresses: "Vestidos y monos",
      shoes: "Calzado",
      bags: "Bolsos",
      accessories: "Accesorios",
      other: "Otro",
    } as Record<ClosetCategory, string>,
    seasonNames: {
      spring: "Primavera",
      summer: "Verano",
      autumn: "Otoño",
      winter: "Invierno",
    } as Record<ClosetSeason, string>,
  },
  fr: {
    loading: "Chargement de votre garde-robe…",
    loadError:
      "Votre garde-robe n'a pas pu être chargée. IndexedDB est peut-être indisponible dans ce navigateur ou bloqué dans ce contexte.",
    addTitle: "Ajouter un vêtement",
    editTitle: "Modifier le vêtement",
    name: "Nom",
    namePlaceholder: "ex. : pull bleu marine à col rond",
    category: "Catégorie",
    color: "Couleur",
    colorPlaceholder: "ex. : bleu marine, blanc à rayures",
    seasons: "Saisons",
    brand: "Marque (facultatif)",
    note: "Note (facultatif)",
    photo: "Photo (facultatif)",
    photoProcessing: "Traitement de la photo…",
    photoReady: (stored: string, original: string) =>
      `Photo prête : enregistrée sous ${stored} (original ${original}).`,
    photoError: "Ce fichier n'a pas pu être lu comme une image.",
    photoKept: "La photo actuelle sera conservée sauf si vous en choisissez une nouvelle.",
    removePhoto: "Supprimer la photo",
    nameRequired: "Donnez d'abord un nom au vêtement.",
    saveError: "Le vêtement n'a pas pu être enregistré. Le stockage est peut-être plein ou indisponible.",
    add: "Ajouter le vêtement",
    save: "Enregistrer les modifications",
    cancelEdit: "Annuler la modification",
    itemsTitle: "Vêtements",
    totalCount: (n: number) => `${n} vêtement${n === 1 ? "" : "s"} au total`,
    search: "Rechercher",
    searchPlaceholder: "Rechercher par nom, marque ou couleur…",
    allCategories: "Toutes les catégories",
    allSeasons: "Toutes les saisons",
    noItems: "Aucun vêtement pour le moment. Ajoutez votre première pièce avec le formulaire ci-dessus.",
    noMatches: "Aucun vêtement ne correspond aux filtres actuels.",
    noPhoto: "Pas de photo",
    detailClose: "Fermer",
    edit: "Modifier",
    delete: "Supprimer",
    confirmDelete: "Vraiment supprimer ?",
    deleteError: "Le vêtement n'a pas pu être supprimé.",
    outfitsTitle: "Tenues",
    outfitName: "Nom de la tenue",
    outfitNamePlaceholder: "ex. : Tenue de bureau",
    createOutfit: "Créer une tenue",
    outfitPickHint: "Cochez les vêtements de cette tenue dans la grille ci-dessus, puis enregistrez.",
    outfitSave: "Enregistrer la tenue",
    outfitCancel: "Annuler",
    outfitNeedsName: "Donnez d'abord un nom à la tenue.",
    outfitNeedsItems: "Choisissez au moins un vêtement pour la tenue.",
    outfitSaveError: "La tenue n'a pas pu être enregistrée.",
    noOutfits: "Aucune tenue pour le moment. Combinez des vêtements en un ensemble avec “Créer une tenue”.",
    outfitItems: (n: number) => `${n} vêtement${n === 1 ? "" : "s"}`,
    deleteOutfit: "Supprimer la tenue",
    confirmDeleteOutfit: "Vraiment supprimer ?",
    categories: {
      tops: "Hauts",
      bottoms: "Bas",
      outerwear: "Vêtements d'extérieur",
      dresses: "Robes et combinaisons",
      shoes: "Chaussures",
      bags: "Sacs",
      accessories: "Accessoires",
      other: "Autre",
    } as Record<ClosetCategory, string>,
    seasonNames: {
      spring: "Printemps",
      summer: "Été",
      autumn: "Automne",
      winter: "Hiver",
    } as Record<ClosetSeason, string>,
  },
  de: {
    loading: "Dein Kleiderschrank wird geladen…",
    loadError:
      "Dein Kleiderschrank konnte nicht geladen werden. IndexedDB ist in diesem Browser möglicherweise nicht verfügbar oder in diesem Kontext blockiert.",
    addTitle: "Kleidungsstück hinzufügen",
    editTitle: "Kleidungsstück bearbeiten",
    name: "Name",
    namePlaceholder: "z. B. Marineblauer Pullover mit Rundhalsausschnitt",
    category: "Kategorie",
    color: "Farbe",
    colorPlaceholder: "z. B. marineblau, weiß mit Streifen",
    seasons: "Jahreszeiten",
    brand: "Marke (optional)",
    note: "Notiz (optional)",
    photo: "Foto (optional)",
    photoProcessing: "Foto wird verarbeitet…",
    photoReady: (stored: string, original: string) =>
      `Foto bereit: gespeichert als ${stored} (Original ${original}).`,
    photoError: "Diese Datei konnte nicht als Bild gelesen werden.",
    photoKept: "Das aktuelle Foto bleibt erhalten, sofern du kein neues auswählst.",
    removePhoto: "Foto entfernen",
    nameRequired: "Gib dem Kleidungsstück zuerst einen Namen.",
    saveError: "Das Kleidungsstück konnte nicht gespeichert werden. Der Speicher ist möglicherweise voll oder nicht verfügbar.",
    add: "Kleidungsstück hinzufügen",
    save: "Änderungen speichern",
    cancelEdit: "Bearbeitung abbrechen",
    itemsTitle: "Kleidungsstücke",
    totalCount: (n: number) => `${n} Kleidungsstück${n === 1 ? "" : "e"} insgesamt`,
    search: "Suchen",
    searchPlaceholder: "Nach Name, Marke oder Farbe suchen…",
    allCategories: "Alle Kategorien",
    allSeasons: "Alle Jahreszeiten",
    noItems: "Noch keine Kleidungsstücke. Füge oben im Formular dein erstes Kleidungsstück hinzu.",
    noMatches: "Keine Kleidungsstücke entsprechen den aktuellen Filtern.",
    noPhoto: "Kein Foto",
    detailClose: "Schließen",
    edit: "Bearbeiten",
    delete: "Löschen",
    confirmDelete: "Wirklich löschen?",
    deleteError: "Das Kleidungsstück konnte nicht gelöscht werden.",
    outfitsTitle: "Outfits",
    outfitName: "Outfitname",
    outfitNamePlaceholder: "z. B. Büro-Look",
    createOutfit: "Outfit erstellen",
    outfitPickHint: "Wähle die Kleidungsstücke für dieses Outfit in der Übersicht oben aus und speichere dann.",
    outfitSave: "Outfit speichern",
    outfitCancel: "Abbrechen",
    outfitNeedsName: "Gib dem Outfit zuerst einen Namen.",
    outfitNeedsItems: "Wähle mindestens ein Kleidungsstück für das Outfit aus.",
    outfitSaveError: "Das Outfit konnte nicht gespeichert werden.",
    noOutfits: "Noch keine Outfits. Stelle Kleidungsstücke mit „Outfit erstellen“ zu einem Set zusammen.",
    outfitItems: (n: number) => `${n} Kleidungsstück${n === 1 ? "" : "e"}`,
    deleteOutfit: "Outfit löschen",
    confirmDeleteOutfit: "Wirklich löschen?",
    categories: {
      tops: "Oberteile",
      bottoms: "Unterteile",
      outerwear: "Oberbekleidung",
      dresses: "Kleider & Einteiler",
      shoes: "Schuhe",
      bags: "Taschen",
      accessories: "Accessoires",
      other: "Sonstiges",
    } as Record<ClosetCategory, string>,
    seasonNames: {
      spring: "Frühling",
      summer: "Sommer",
      autumn: "Herbst",
      winter: "Winter",
    } as Record<ClosetSeason, string>,
  },
  "pt-BR": {
    loading: "Carregando seu guarda-roupa…",
    loadError:
      "Seu guarda-roupa não pôde ser carregado. O IndexedDB pode estar indisponível neste navegador ou bloqueado neste contexto.",
    addTitle: "Adicionar uma peça",
    editTitle: "Editar peça",
    name: "Nome",
    namePlaceholder: "ex.: suéter azul-marinho de gola redonda",
    category: "Categoria",
    color: "Cor",
    colorPlaceholder: "ex.: azul-marinho, branco com listras",
    seasons: "Estações",
    brand: "Marca (opcional)",
    note: "Observação (opcional)",
    photo: "Foto (opcional)",
    photoProcessing: "Processando a foto…",
    photoReady: (stored: string, original: string) =>
      `Foto pronta: salva como ${stored} (original ${original}).`,
    photoError: "Esse arquivo não pôde ser lido como imagem.",
    photoKept: "A foto atual será mantida, a menos que você escolha uma nova.",
    removePhoto: "Remover foto",
    nameRequired: "Primeiro, dê um nome à peça.",
    saveError: "A peça não pôde ser salva. O armazenamento pode estar cheio ou indisponível.",
    add: "Adicionar peça",
    save: "Salvar alterações",
    cancelEdit: "Cancelar edição",
    itemsTitle: "Peças",
    totalCount: (n: number) => `${n} peça${n === 1 ? "" : "s"} no total`,
    search: "Pesquisar",
    searchPlaceholder: "Pesquisar por nome, marca ou cor…",
    allCategories: "Todas as categorias",
    allSeasons: "Todas as estações",
    noItems: "Nenhuma peça ainda. Adicione sua primeira peça de roupa usando o formulário acima.",
    noMatches: "Nenhuma peça corresponde aos filtros atuais.",
    noPhoto: "Sem foto",
    detailClose: "Fechar",
    edit: "Editar",
    delete: "Excluir",
    confirmDelete: "Excluir mesmo?",
    deleteError: "A peça não pôde ser excluída.",
    outfitsTitle: "Looks",
    outfitName: "Nome do look",
    outfitNamePlaceholder: "ex.: Look de escritório",
    createOutfit: "Criar look",
    outfitPickHint: "Marque as peças deste look na grade acima e depois salve.",
    outfitSave: "Salvar look",
    outfitCancel: "Cancelar",
    outfitNeedsName: "Primeiro, dê um nome ao look.",
    outfitNeedsItems: "Escolha pelo menos uma peça para o look.",
    outfitSaveError: "O look não pôde ser salvo.",
    noOutfits: "Nenhum look ainda. Combine peças em um conjunto com “Criar look”.",
    outfitItems: (n: number) => `${n} peça${n === 1 ? "" : "s"}`,
    deleteOutfit: "Excluir look",
    confirmDeleteOutfit: "Excluir mesmo?",
    categories: {
      tops: "Partes de cima",
      bottoms: "Partes de baixo",
      outerwear: "Casacos e jaquetas",
      dresses: "Vestidos e macacões",
      shoes: "Sapatos",
      bags: "Bolsas",
      accessories: "Acessórios",
      other: "Outros",
    } as Record<ClosetCategory, string>,
    seasonNames: {
      spring: "Primavera",
      summer: "Verão",
      autumn: "Outono",
      winter: "Inverno",
    } as Record<ClosetSeason, string>,
  },
  ko: {
    loading: "옷장을 불러오는 중…",
    loadError:
      "옷장을 불러올 수 없습니다. 이 브라우저에서 IndexedDB를 사용할 수 없거나 이 컨텍스트에서 차단되었을 수 있습니다.",
    addTitle: "아이템 추가",
    editTitle: "아이템 편집",
    name: "이름",
    namePlaceholder: "예: 네이비 크루넥 스웨터",
    category: "카테고리",
    color: "색상",
    colorPlaceholder: "예: 네이비, 줄무늬 흰색",
    seasons: "계절",
    brand: "브랜드 (선택 사항)",
    note: "메모 (선택 사항)",
    photo: "사진 (선택 사항)",
    photoProcessing: "사진 처리 중…",
    photoReady: (stored: string, original: string) =>
      `사진 준비 완료: ${stored}로 저장됩니다 (원본 ${original}).`,
    photoError: "해당 파일을 이미지로 읽을 수 없습니다.",
    photoKept: "새 사진을 선택하지 않으면 현재 사진이 유지됩니다.",
    removePhoto: "사진 삭제",
    nameRequired: "먼저 아이템 이름을 입력하세요.",
    saveError: "아이템을 저장할 수 없습니다. 저장 공간이 부족하거나 사용할 수 없는 상태일 수 있습니다.",
    add: "아이템 추가",
    save: "변경 사항 저장",
    cancelEdit: "편집 취소",
    itemsTitle: "아이템",
    totalCount: (n: number) => `총 ${n}개`,
    search: "검색",
    searchPlaceholder: "이름, 브랜드 또는 색상으로 검색…",
    allCategories: "모든 카테고리",
    allSeasons: "모든 계절",
    noItems: "아직 아이템이 없습니다. 위 양식으로 첫 번째 옷을 추가하세요.",
    noMatches: "현재 필터와 일치하는 아이템이 없습니다.",
    noPhoto: "사진 없음",
    detailClose: "닫기",
    edit: "편집",
    delete: "삭제",
    confirmDelete: "정말 삭제하시겠습니까?",
    deleteError: "아이템을 삭제할 수 없습니다.",
    outfitsTitle: "코디",
    outfitName: "코디 이름",
    outfitNamePlaceholder: "예: 오피스 룩",
    createOutfit: "코디 만들기",
    outfitPickHint: "위 그리드에서 이 코디에 넣을 아이템을 선택한 뒤 저장하세요.",
    outfitSave: "코디 저장",
    outfitCancel: "취소",
    outfitNeedsName: "먼저 코디 이름을 입력하세요.",
    outfitNeedsItems: "코디에 넣을 아이템을 하나 이상 선택하세요.",
    outfitSaveError: "코디를 저장할 수 없습니다.",
    noOutfits: "아직 코디가 없습니다. “코디 만들기”로 아이템을 조합해 세트를 만드세요.",
    outfitItems: (n: number) => `${n}개`,
    deleteOutfit: "코디 삭제",
    confirmDeleteOutfit: "정말 삭제하시겠습니까?",
    categories: {
      tops: "상의",
      bottoms: "하의",
      outerwear: "아우터",
      dresses: "원피스·드레스",
      shoes: "신발",
      bags: "가방",
      accessories: "액세서리",
      other: "기타",
    } as Record<ClosetCategory, string>,
    seasonNames: {
      spring: "봄",
      summer: "여름",
      autumn: "가을",
      winter: "겨울",
    } as Record<ClosetSeason, string>,
  },
  "zh-Hans": {
    loading: "正在加载你的衣橱…",
    loadError:
      "无法加载你的衣橱。此浏览器中的 IndexedDB 可能不可用，或在此上下文中被阻止。",
    addTitle: "添加单品",
    editTitle: "编辑单品",
    name: "名称",
    namePlaceholder: "例如：藏青色圆领毛衣",
    category: "类别",
    color: "颜色",
    colorPlaceholder: "例如：藏青色、白色条纹",
    seasons: "季节",
    brand: "品牌（可选）",
    note: "备注（可选）",
    photo: "照片（可选）",
    photoProcessing: "正在处理照片…",
    photoReady: (stored: string, original: string) =>
      `照片已就绪：将保存为 ${stored}（原图 ${original}）。`,
    photoError: "无法将该文件读取为图片。",
    photoKept: "除非你选择新照片，否则将保留当前照片。",
    removePhoto: "删除照片",
    nameRequired: "请先为单品命名。",
    saveError: "无法保存该单品。存储空间可能已满或不可用。",
    add: "添加单品",
    save: "保存更改",
    cancelEdit: "取消编辑",
    itemsTitle: "单品",
    totalCount: (n: number) => `共 ${n} 件`,
    search: "搜索",
    searchPlaceholder: "按名称、品牌或颜色搜索…",
    allCategories: "所有类别",
    allSeasons: "所有季节",
    noItems: "还没有单品。使用上方表单添加你的第一件衣服。",
    noMatches: "没有单品符合当前筛选条件。",
    noPhoto: "无照片",
    detailClose: "关闭",
    edit: "编辑",
    delete: "删除",
    confirmDelete: "确定要删除吗？",
    deleteError: "无法删除该单品。",
    outfitsTitle: "搭配",
    outfitName: "搭配名称",
    outfitNamePlaceholder: "例如：通勤造型",
    createOutfit: "创建搭配",
    outfitPickHint: "在上方网格中勾选此搭配的单品，然后保存。",
    outfitSave: "保存搭配",
    outfitCancel: "取消",
    outfitNeedsName: "请先为搭配命名。",
    outfitNeedsItems: "请至少为搭配选择一件单品。",
    outfitSaveError: "无法保存该搭配。",
    noOutfits: "还没有搭配。使用“创建搭配”将单品组合成一套。",
    outfitItems: (n: number) => `${n} 件`,
    deleteOutfit: "删除搭配",
    confirmDeleteOutfit: "确定要删除吗？",
    categories: {
      tops: "上衣",
      bottoms: "下装",
      outerwear: "外套",
      dresses: "连衣裙",
      shoes: "鞋子",
      bags: "包包",
      accessories: "配饰",
      other: "其他",
    } as Record<ClosetCategory, string>,
    seasonNames: {
      spring: "春季",
      summer: "夏季",
      autumn: "秋季",
      winter: "冬季",
    } as Record<ClosetSeason, string>,
  },
  "zh-Hant": {
    loading: "正在載入你的衣櫥…",
    loadError:
      "無法載入你的衣櫥。此瀏覽器中的 IndexedDB 可能無法使用，或在此內容中遭到封鎖。",
    addTitle: "新增單品",
    editTitle: "編輯單品",
    name: "名稱",
    namePlaceholder: "例如：藏青色圓領毛衣",
    category: "類別",
    color: "顏色",
    colorPlaceholder: "例如：藏青色、白色條紋",
    seasons: "季節",
    brand: "品牌（選填）",
    note: "備註（選填）",
    photo: "照片（選填）",
    photoProcessing: "正在處理照片…",
    photoReady: (stored: string, original: string) =>
      `照片已就緒：將儲存為 ${stored}（原圖 ${original}）。`,
    photoError: "無法將該檔案讀取為圖片。",
    photoKept: "除非你選擇新照片，否則將保留目前照片。",
    removePhoto: "刪除照片",
    nameRequired: "請先為單品命名。",
    saveError: "無法儲存該單品。儲存空間可能已滿或無法使用。",
    add: "新增單品",
    save: "儲存變更",
    cancelEdit: "取消編輯",
    itemsTitle: "單品",
    totalCount: (n: number) => `共 ${n} 件`,
    search: "搜尋",
    searchPlaceholder: "依名稱、品牌或顏色搜尋…",
    allCategories: "所有類別",
    allSeasons: "所有季節",
    noItems: "還沒有單品。使用上方表單新增你的第一件衣服。",
    noMatches: "沒有單品符合目前的篩選條件。",
    noPhoto: "無照片",
    detailClose: "關閉",
    edit: "編輯",
    delete: "刪除",
    confirmDelete: "確定要刪除嗎？",
    deleteError: "無法刪除該單品。",
    outfitsTitle: "穿搭",
    outfitName: "穿搭名稱",
    outfitNamePlaceholder: "例如：上班造型",
    createOutfit: "建立穿搭",
    outfitPickHint: "在上方格線中勾選此穿搭的單品，然後儲存。",
    outfitSave: "儲存穿搭",
    outfitCancel: "取消",
    outfitNeedsName: "請先為穿搭命名。",
    outfitNeedsItems: "請至少為穿搭選擇一件單品。",
    outfitSaveError: "無法儲存該穿搭。",
    noOutfits: "還沒有穿搭。使用「建立穿搭」將單品組合成一套。",
    outfitItems: (n: number) => `${n} 件`,
    deleteOutfit: "刪除穿搭",
    confirmDeleteOutfit: "確定要刪除嗎？",
    categories: {
      tops: "上衣",
      bottoms: "下裝",
      outerwear: "外套",
      dresses: "連身裙",
      shoes: "鞋子",
      bags: "包包",
      accessories: "配件",
      other: "其他",
    } as Record<ClosetCategory, string>,
    seasonNames: {
      spring: "春季",
      summer: "夏季",
      autumn: "秋季",
      winter: "冬季",
    } as Record<ClosetSeason, string>,
  },
  hi: {
    loading: "आपकी अलमारी लोड हो रही है…",
    loadError:
      "आपकी अलमारी लोड नहीं हो सकी। इस ब्राउज़र में IndexedDB उपलब्ध नहीं हो सकता है या इस संदर्भ में अवरुद्ध हो सकता है।",
    addTitle: "एक आइटम जोड़ें",
    editTitle: "आइटम संपादित करें",
    name: "नाम",
    namePlaceholder: "जैसे: नेवी क्रू-नेक स्वेटर",
    category: "श्रेणी",
    color: "रंग",
    colorPlaceholder: "जैसे: नेवी, धारियों वाला सफ़ेद",
    seasons: "मौसम",
    brand: "ब्रांड (वैकल्पिक)",
    note: "नोट (वैकल्पिक)",
    photo: "फ़ोटो (वैकल्पिक)",
    photoProcessing: "फ़ोटो संसाधित हो रही है…",
    photoReady: (stored: string, original: string) =>
      `फ़ोटो तैयार है: ${stored} के रूप में सहेजी जाएगी (मूल ${original})।`,
    photoError: "उस फ़ाइल को छवि के रूप में नहीं पढ़ा जा सका।",
    photoKept: "जब तक आप नई फ़ोटो नहीं चुनते, वर्तमान फ़ोटो बनी रहेगी।",
    removePhoto: "फ़ोटो हटाएँ",
    nameRequired: "पहले आइटम को नाम दें।",
    saveError: "आइटम सहेजा नहीं जा सका। संग्रहण भरा हो सकता है या उपलब्ध नहीं हो सकता है।",
    add: "आइटम जोड़ें",
    save: "बदलाव सहेजें",
    cancelEdit: "संपादन रद्द करें",
    itemsTitle: "आइटम",
    totalCount: (n: number) => `कुल ${n} आइटम`,
    search: "खोजें",
    searchPlaceholder: "नाम, ब्रांड या रंग से खोजें…",
    allCategories: "सभी श्रेणियाँ",
    allSeasons: "सभी मौसम",
    noItems: "अभी कोई आइटम नहीं है। ऊपर दिए गए फ़ॉर्म से अपना पहला कपड़ा जोड़ें।",
    noMatches: "कोई आइटम वर्तमान फ़िल्टर से मेल नहीं खाता।",
    noPhoto: "कोई फ़ोटो नहीं",
    detailClose: "बंद करें",
    edit: "संपादित करें",
    delete: "हटाएँ",
    confirmDelete: "क्या सच में हटाएँ?",
    deleteError: "आइटम हटाया नहीं जा सका।",
    outfitsTitle: "आउटफ़िट",
    outfitName: "आउटफ़िट का नाम",
    outfitNamePlaceholder: "जैसे: ऑफ़िस लुक",
    createOutfit: "आउटफ़िट बनाएँ",
    outfitPickHint: "ऊपर दिए गए ग्रिड में इस आउटफ़िट के आइटम चुनें, फिर सहेजें।",
    outfitSave: "आउटफ़िट सहेजें",
    outfitCancel: "रद्द करें",
    outfitNeedsName: "पहले आउटफ़िट को नाम दें।",
    outfitNeedsItems: "आउटफ़िट के लिए कम से कम एक आइटम चुनें।",
    outfitSaveError: "आउटफ़िट सहेजा नहीं जा सका।",
    noOutfits: "अभी कोई आउटफ़िट नहीं है। “आउटफ़िट बनाएँ” से आइटमों को एक सेट में जोड़ें।",
    outfitItems: (n: number) => `${n} आइटम`,
    deleteOutfit: "आउटफ़िट हटाएँ",
    confirmDeleteOutfit: "क्या सच में हटाएँ?",
    categories: {
      tops: "टॉप",
      bottoms: "बॉटम",
      outerwear: "बाहरी कपड़े",
      dresses: "ड्रेस और वन-पीस",
      shoes: "जूते",
      bags: "बैग",
      accessories: "एक्सेसरीज़",
      other: "अन्य",
    } as Record<ClosetCategory, string>,
    seasonNames: {
      spring: "वसंत",
      summer: "गर्मी",
      autumn: "शरद ऋतु",
      winter: "सर्दी",
    } as Record<ClosetSeason, string>,
  },
  ar: {
    loading: "جارٍ تحميل خزانتك…",
    loadError:
      "تعذّر تحميل خزانتك. قد يكون IndexedDB غير متاح في هذا المتصفح أو محظورًا في هذا السياق.",
    addTitle: "إضافة قطعة",
    editTitle: "تعديل القطعة",
    name: "الاسم",
    namePlaceholder: "مثال: سترة كحلية برقبة دائرية",
    category: "الفئة",
    color: "اللون",
    colorPlaceholder: "مثال: كحلي، أبيض مخطط",
    seasons: "المواسم",
    brand: "العلامة التجارية (اختياري)",
    note: "ملاحظة (اختياري)",
    photo: "صورة (اختياري)",
    photoProcessing: "جارٍ معالجة الصورة…",
    photoReady: (stored: string, original: string) =>
      `الصورة جاهزة: ستُحفظ بحجم ${stored} (الأصلية ${original}).`,
    photoError: "تعذّرت قراءة ذلك الملف كصورة.",
    photoKept: "ستبقى الصورة الحالية ما لم تختر صورة جديدة.",
    removePhoto: "إزالة الصورة",
    nameRequired: "امنح القطعة اسمًا أولًا.",
    saveError: "تعذّر حفظ القطعة. قد تكون مساحة التخزين ممتلئة أو غير متاحة.",
    add: "إضافة قطعة",
    save: "حفظ التغييرات",
    cancelEdit: "إلغاء التعديل",
    itemsTitle: "القطع",
    totalCount: (n: number) => `${n} قطعة في المجموع`,
    search: "بحث",
    searchPlaceholder: "ابحث بالاسم أو العلامة التجارية أو اللون…",
    allCategories: "جميع الفئات",
    allSeasons: "جميع المواسم",
    noItems: "لا توجد قطع بعد. أضف أول قطعة ملابس باستخدام النموذج أعلاه.",
    noMatches: "لا توجد قطع تطابق عوامل التصفية الحالية.",
    noPhoto: "لا توجد صورة",
    detailClose: "إغلاق",
    edit: "تعديل",
    delete: "حذف",
    confirmDelete: "حذف حقًا؟",
    deleteError: "تعذّر حذف القطعة.",
    outfitsTitle: "الإطلالات",
    outfitName: "اسم الإطلالة",
    outfitNamePlaceholder: "مثال: إطلالة المكتب",
    createOutfit: "إنشاء إطلالة",
    outfitPickHint: "حدّد قطع هذه الإطلالة في الشبكة أعلاه، ثم احفظ.",
    outfitSave: "حفظ الإطلالة",
    outfitCancel: "إلغاء",
    outfitNeedsName: "امنح الإطلالة اسمًا أولًا.",
    outfitNeedsItems: "اختر قطعة واحدة على الأقل للإطلالة.",
    outfitSaveError: "تعذّر حفظ الإطلالة.",
    noOutfits: "لا توجد إطلالات بعد. ادمج القطع في مجموعة باستخدام “إنشاء إطلالة”.",
    outfitItems: (n: number) => `${n} قطعة`,
    deleteOutfit: "حذف الإطلالة",
    confirmDeleteOutfit: "حذف حقًا؟",
    categories: {
      tops: "قطع علوية",
      bottoms: "قطع سفلية",
      outerwear: "ملابس خارجية",
      dresses: "فساتين وقطع واحدة",
      shoes: "أحذية",
      bags: "حقائب",
      accessories: "إكسسوارات",
      other: "أخرى",
    } as Record<ClosetCategory, string>,
    seasonNames: {
      spring: "الربيع",
      summer: "الصيف",
      autumn: "الخريف",
      winter: "الشتاء",
    } as Record<ClosetSeason, string>,
  },
  id: {
    loading: "Memuat lemari pakaian Anda…",
    loadError:
      "Lemari pakaian Anda tidak dapat dimuat. IndexedDB mungkin tidak tersedia di browser ini atau diblokir dalam konteks ini.",
    addTitle: "Tambahkan item",
    editTitle: "Ubah item",
    name: "Nama",
    namePlaceholder: "mis. sweter kerah bulat biru navy",
    category: "Kategori",
    color: "Warna",
    colorPlaceholder: "mis. biru navy, putih bergaris",
    seasons: "Musim",
    brand: "Merek (opsional)",
    note: "Catatan (opsional)",
    photo: "Foto (opsional)",
    photoProcessing: "Memproses foto…",
    photoReady: (stored: string, original: string) =>
      `Foto siap: disimpan sebagai ${stored} (asli ${original}).`,
    photoError: "File tersebut tidak dapat dibaca sebagai gambar.",
    photoKept: "Foto saat ini akan tetap disimpan kecuali Anda memilih foto baru.",
    removePhoto: "Hapus foto",
    nameRequired: "Beri nama item terlebih dahulu.",
    saveError: "Item tidak dapat disimpan. Penyimpanan mungkin penuh atau tidak tersedia.",
    add: "Tambahkan item",
    save: "Simpan perubahan",
    cancelEdit: "Batalkan pengeditan",
    itemsTitle: "Item",
    totalCount: (n: number) => `Total ${n} item`,
    search: "Cari",
    searchPlaceholder: "Cari nama, merek, atau warna…",
    allCategories: "Semua kategori",
    allSeasons: "Semua musim",
    noItems: "Belum ada item. Tambahkan pakaian pertama Anda dengan formulir di atas.",
    noMatches: "Tidak ada item yang cocok dengan filter saat ini.",
    noPhoto: "Tidak ada foto",
    detailClose: "Tutup",
    edit: "Edit",
    delete: "Hapus",
    confirmDelete: "Benar-benar hapus?",
    deleteError: "Item tidak dapat dihapus.",
    outfitsTitle: "Setelan",
    outfitName: "Nama setelan",
    outfitNamePlaceholder: "mis. Tampilan kantor",
    createOutfit: "Buat setelan",
    outfitPickHint: "Centang item untuk setelan ini di kisi di atas, lalu simpan.",
    outfitSave: "Simpan setelan",
    outfitCancel: "Batal",
    outfitNeedsName: "Beri nama setelan terlebih dahulu.",
    outfitNeedsItems: "Pilih setidaknya satu item untuk setelan.",
    outfitSaveError: "Setelan tidak dapat disimpan.",
    noOutfits: "Belum ada setelan. Gabungkan item menjadi satu set dengan “Buat setelan”.",
    outfitItems: (n: number) => `${n} item`,
    deleteOutfit: "Hapus setelan",
    confirmDeleteOutfit: "Benar-benar hapus?",
    categories: {
      tops: "Atasan",
      bottoms: "Bawahan",
      outerwear: "Pakaian luar",
      dresses: "Gaun & terusan",
      shoes: "Sepatu",
      bags: "Tas",
      accessories: "Aksesori",
      other: "Lainnya",
    } as Record<ClosetCategory, string>,
    seasonNames: {
      spring: "Musim semi",
      summer: "Musim panas",
      autumn: "Musim gugur",
      winter: "Musim dingin",
    } as Record<ClosetSeason, string>,
  },
} as const;

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
}

interface Props {
  locale: Locale;
}

export default function Closet({ locale }: Props) {
  const s = STR[locale] ?? STR.en;

  const [items, setItems] = useState<ClosetItem[]>([]);
  const [outfits, setOutfits] = useState<ClosetOutfit[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [photoUrls, setPhotoUrls] = useState<Map<string, string>>(new Map());

  // Item form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fName, setFName] = useState("");
  const [fCategory, setFCategory] = useState<ClosetCategory>("tops");
  const [fColor, setFColor] = useState("");
  const [fSeasons, setFSeasons] = useState<ClosetSeason[]>([]);
  const [fBrand, setFBrand] = useState("");
  const [fNote, setFNote] = useState("");
  const [pendingPhoto, setPendingPhoto] = useState<Blob | null>(null);
  const [pendingPhotoInfo, setPendingPhotoInfo] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [dropPhoto, setDropPhoto] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Browsing state
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterSeason, setFilterSeason] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Outfit creation state
  const [creatingOutfit, setCreatingOutfit] = useState(false);
  const [outfitName, setOutfitName] = useState("");
  const [pickedIds, setPickedIds] = useState<Set<string>>(new Set());
  const [outfitError, setOutfitError] = useState<string | null>(null);
  const [confirmDeleteOutfitId, setConfirmDeleteOutfitId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [loadedItems, loadedOutfits] = await Promise.all([
          getAllCloset<ClosetItem>("items"),
          getAllCloset<ClosetOutfit>("outfits"),
        ]);
        if (cancelled) return;
        loadedItems.sort((a, b) => b.createdAt - a.createdAt);
        loadedOutfits.sort((a, b) => b.createdAt - a.createdAt);
        setItems(loadedItems);
        setOutfits(loadedOutfits);
      } catch {
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Object URLs for stored photos; rebuilt whenever items change and fully
  // revoked on cleanup so blobs are never leaked.
  useEffect(() => {
    const urls = new Map<string, string>();
    for (const item of items) {
      if (item.photoBlob) urls.set(item.id, URL.createObjectURL(item.photoBlob));
    }
    setPhotoUrls(urls);
    return () => {
      for (const url of urls.values()) URL.revokeObjectURL(url);
    };
  }, [items]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<ClosetCategory, number>();
    for (const item of items) counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    return counts;
  }, [items]);

  const visibleItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (filterCategory !== "all" && item.category !== filterCategory) return false;
      if (filterSeason !== "all" && !item.seasons.includes(filterSeason as ClosetSeason)) {
        return false;
      }
      if (q) {
        const haystack = `${item.name} ${item.brand} ${item.color}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [items, filterCategory, filterSeason, search]);

  const selectedItem = items.find((i) => i.id === selectedId) ?? null;
  const editingItem = items.find((i) => i.id === editingId) ?? null;

  const resetForm = () => {
    setEditingId(null);
    setFName("");
    setFCategory("tops");
    setFColor("");
    setFSeasons([]);
    setFBrand("");
    setFNote("");
    setPendingPhoto(null);
    setPendingPhotoInfo(null);
    setDropPhoto(false);
    setFormError(null);
  };

  const startEdit = (item: ClosetItem) => {
    setEditingId(item.id);
    setFName(item.name);
    setFCategory(item.category);
    setFColor(item.color);
    setFSeasons([...item.seasons]);
    setFBrand(item.brand);
    setFNote(item.note);
    setPendingPhoto(null);
    setPendingPhotoInfo(null);
    setDropPhoto(false);
    setFormError(null);
  };

  const onPhotoChosen = async (file: File | null) => {
    if (!file) return;
    setPhotoBusy(true);
    setFormError(null);
    try {
      const blob = await downscalePhoto(file);
      setPendingPhoto(blob);
      setDropPhoto(false);
      setPendingPhotoInfo(s.photoReady(formatBytes(blob.size), formatBytes(file.size)));
    } catch {
      setPendingPhoto(null);
      setPendingPhotoInfo(null);
      setFormError(s.photoError);
    } finally {
      setPhotoBusy(false);
    }
  };

  const toggleSeason = (season: ClosetSeason) => {
    setFSeasons((prev) =>
      prev.includes(season) ? prev.filter((x) => x !== season) : [...prev, season],
    );
  };

  const onSaveItem = async () => {
    if (!fName.trim()) {
      setFormError(s.nameRequired);
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const existing = editingItem;
      const photoBlob = pendingPhoto
        ? pendingPhoto
        : dropPhoto
          ? null
          : (existing?.photoBlob ?? null);
      const record: ClosetItem = {
        id: existing?.id ?? newId(),
        name: fName.trim(),
        category: fCategory,
        color: fColor.trim(),
        seasons: [...fSeasons],
        brand: fBrand.trim(),
        note: fNote.trim(),
        photoBlob,
        createdAt: existing?.createdAt ?? Date.now(),
      };
      await putCloset("items", record);
      setItems((prev) => {
        const next = existing
          ? prev.map((i) => (i.id === record.id ? record : i))
          : [record, ...prev];
        return next;
      });
      resetForm();
    } catch {
      setFormError(s.saveError);
    } finally {
      setSaving(false);
    }
  };

  const onDeleteItem = async (item: ClosetItem) => {
    setActionError(null);
    try {
      await removeCloset("items", item.id);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      if (selectedId === item.id) setSelectedId(null);
      if (editingId === item.id) resetForm();
      setConfirmDeleteId(null);
      // Prune the deleted item from every outfit so sets never point at
      // items that no longer exist.
      const affected = outfits.filter((o) => o.itemIds.includes(item.id));
      if (affected.length > 0) {
        const nextOutfits = outfits.map((o) =>
          o.itemIds.includes(item.id)
            ? { ...o, itemIds: o.itemIds.filter((id) => id !== item.id) }
            : o,
        );
        await Promise.all(
          nextOutfits
            .filter((o) => affected.some((a) => a.id === o.id))
            .map((o) => putCloset("outfits", o)),
        );
        setOutfits(nextOutfits);
      }
    } catch {
      setActionError(s.deleteError);
    }
  };

  const togglePicked = (id: string) => {
    setPickedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const onSaveOutfit = async () => {
    if (!outfitName.trim()) {
      setOutfitError(s.outfitNeedsName);
      return;
    }
    if (pickedIds.size === 0) {
      setOutfitError(s.outfitNeedsItems);
      return;
    }
    setOutfitError(null);
    try {
      const outfit: ClosetOutfit = {
        id: newId(),
        name: outfitName.trim(),
        itemIds: [...pickedIds],
        createdAt: Date.now(),
      };
      await putCloset("outfits", outfit);
      setOutfits((prev) => [outfit, ...prev]);
      setCreatingOutfit(false);
      setOutfitName("");
      setPickedIds(new Set());
    } catch {
      setOutfitError(s.outfitSaveError);
    }
  };

  const onDeleteOutfit = async (outfit: ClosetOutfit) => {
    try {
      await removeCloset("outfits", outfit.id);
      setOutfits((prev) => prev.filter((o) => o.id !== outfit.id));
      setConfirmDeleteOutfitId(null);
    } catch {
      setOutfitError(s.outfitSaveError);
    }
  };

  if (loading) return <p className="yt-muted">{s.loading}</p>;
  if (loadError) return <ErrorState title={s.loadError} />;

  return (
    <div>
      {/* ---------- Add / edit form ---------- */}
      <section aria-label={editingId ? s.editTitle : s.addTitle}>
        <h3 style={{ marginTop: 0 }}>{editingId ? s.editTitle : s.addTitle}</h3>
        <div>
          <label className="yt-label" htmlFor="closet-name">{s.name}</label>
          <input
            id="closet-name"
            className="yt-input"
            type="text"
            value={fName}
            placeholder={s.namePlaceholder}
            onChange={(e) => setFName(e.target.value)}
          />
        </div>
        <div className="yt-row">
          <div style={{ flex: 1, minWidth: "160px" }}>
            <label className="yt-label" htmlFor="closet-category">{s.category}</label>
            <select
              id="closet-category"
              className="yt-select"
              value={fCategory}
              onChange={(e) => setFCategory(e.target.value as ClosetCategory)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{s.categories[c]}</option>
              ))}
            </select>
          </div>
          <div style={{ flex: 1, minWidth: "160px" }}>
            <label className="yt-label" htmlFor="closet-color">{s.color}</label>
            <input
              id="closet-color"
              className="yt-input"
              type="text"
              value={fColor}
              placeholder={s.colorPlaceholder}
              onChange={(e) => setFColor(e.target.value)}
            />
          </div>
          <div style={{ flex: 1, minWidth: "160px" }}>
            <label className="yt-label" htmlFor="closet-brand">{s.brand}</label>
            <input
              id="closet-brand"
              className="yt-input"
              type="text"
              value={fBrand}
              onChange={(e) => setFBrand(e.target.value)}
            />
          </div>
        </div>
        <fieldset style={{ border: "none", padding: 0, margin: "8px 0" }}>
          <legend className="yt-label" style={{ padding: 0 }}>{s.seasons}</legend>
          <div className="yt-row">
            {SEASONS.map((season) => (
              <label key={season} style={{ display: "inline-flex", gap: "6px", alignItems: "center" }}>
                <input
                  type="checkbox"
                  checked={fSeasons.includes(season)}
                  onChange={() => toggleSeason(season)}
                />
                {s.seasonNames[season]}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label className="yt-label" htmlFor="closet-note">{s.note}</label>
          <input
            id="closet-note"
            className="yt-input"
            type="text"
            value={fNote}
            onChange={(e) => setFNote(e.target.value)}
          />
        </div>
        <div style={{ marginTop: "8px" }}>
          <label className="yt-label" htmlFor="closet-photo">{s.photo}</label>
          <input
            id="closet-photo"
            type="file"
            accept="image/*"
            onChange={(e) => {
              void onPhotoChosen(e.target.files?.[0] ?? null);
              e.target.value = "";
            }}
          />
          {photoBusy && <p className="yt-muted">{s.photoProcessing}</p>}
          {pendingPhotoInfo && !photoBusy && <p className="yt-muted">{pendingPhotoInfo}</p>}
          {editingItem?.photoBlob && !pendingPhoto && !dropPhoto && (
            <p className="yt-muted">
              {s.photoKept}{" "}
              <button type="button" className="yt-btn" onClick={() => setDropPhoto(true)}>
                {s.removePhoto}
              </button>
            </p>
          )}
        </div>
        {formError && <p className="yt-error" role="alert">{formError}</p>}
        <div className="yt-row" style={{ marginTop: "10px" }}>
          <button
            type="button"
            className="yt-btn yt-btn-primary"
            disabled={saving || photoBusy}
            onClick={() => void onSaveItem()}
          >
            {editingId ? s.save : s.add}
          </button>
          {editingId && (
            <button type="button" className="yt-btn" onClick={resetForm}>
              {s.cancelEdit}
            </button>
          )}
        </div>
      </section>

      {/* ---------- Filters + summary ---------- */}
      <section aria-label={s.itemsTitle} style={{ marginTop: "28px" }}>
        <h3 style={{ marginBottom: "4px" }}>
          {s.itemsTitle} — {s.totalCount(items.length)}
        </h3>
        <p className="yt-muted" style={{ marginTop: 0 }}>
          {CATEGORIES.filter((c) => (categoryCounts.get(c) ?? 0) > 0)
            .map((c) => `${s.categories[c]}: ${categoryCounts.get(c)}`)
            .join(" · ")}
        </p>
        <div className="yt-row">
          <div style={{ flex: 1, minWidth: "150px" }}>
            <label className="yt-label" htmlFor="closet-filter-category">{s.category}</label>
            <select
              id="closet-filter-category"
              className="yt-select"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="all">{s.allCategories}</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{s.categories[c]}</option>
              ))}
            </select>
          </div>
          <div style={{ flex: 1, minWidth: "150px" }}>
            <label className="yt-label" htmlFor="closet-filter-season">{s.seasons}</label>
            <select
              id="closet-filter-season"
              className="yt-select"
              value={filterSeason}
              onChange={(e) => setFilterSeason(e.target.value)}
            >
              <option value="all">{s.allSeasons}</option>
              {SEASONS.map((season) => (
                <option key={season} value={season}>{s.seasonNames[season]}</option>
              ))}
            </select>
          </div>
          <div style={{ flex: 2, minWidth: "180px" }}>
            <label className="yt-label" htmlFor="closet-search">{s.search}</label>
            <input
              id="closet-search"
              className="yt-input"
              type="search"
              value={search}
              placeholder={s.searchPlaceholder}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {actionError && <p className="yt-error" role="alert">{actionError}</p>}
        {creatingOutfit && <p className="yt-muted">{s.outfitPickHint}</p>}

        {items.length === 0 ? (
          <p className="yt-muted">{s.noItems}</p>
        ) : visibleItems.length === 0 ? (
          <p className="yt-muted">{s.noMatches}</p>
        ) : (
          <div className="yt-thumb-grid">
            {visibleItems.map((item) => {
              const url = photoUrls.get(item.id);
              return (
                <div key={item.id} className="yt-thumb">
                  <button
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      cursor: "pointer",
                      width: "100%",
                    }}
                    aria-label={item.name}
                  >
                    {url ? (
                      <img src={url} alt={item.name} style={{ width: "100%", height: "140px", objectFit: "cover" }} />
                    ) : (
                      <div
                        className="yt-muted"
                        style={{
                          height: "140px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "var(--yt-surface)",
                          borderRadius: "4px",
                        }}
                      >
                        {s.noPhoto}
                      </div>
                    )}
                    <div style={{ marginTop: "6px", fontWeight: 600 }}>{item.name}</div>
                    <div className="yt-muted">{s.categories[item.category]}</div>
                  </button>
                  {creatingOutfit && (
                    <label style={{ display: "inline-flex", gap: "6px", alignItems: "center", marginTop: "6px" }}>
                      <input
                        type="checkbox"
                        checked={pickedIds.has(item.id)}
                        onChange={() => togglePicked(item.id)}
                      />
                      {s.createOutfit}
                    </label>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ---------- Detail panel ---------- */}
      {selectedItem && (
        <section
          aria-label={selectedItem.name}
          style={{
            marginTop: "20px",
            border: "1px solid var(--yt-border)",
            borderRadius: "8px",
            padding: "16px",
            background: "var(--yt-bg-soft)",
          }}
        >
          <div className="yt-row" style={{ alignItems: "flex-start" }}>
            {photoUrls.get(selectedItem.id) ? (
              <img
                src={photoUrls.get(selectedItem.id)}
                alt={selectedItem.name}
                style={{ width: "220px", maxWidth: "100%", borderRadius: "6px" }}
              />
            ) : (
              <div
                className="yt-muted"
                style={{
                  width: "220px",
                  height: "220px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "var(--yt-surface)",
                  borderRadius: "6px",
                }}
              >
                {s.noPhoto}
              </div>
            )}
            <div style={{ flex: 1, minWidth: "200px" }}>
              <h4 style={{ margin: "0 0 6px" }}>{selectedItem.name}</h4>
              <p style={{ margin: "2px 0" }}>{s.categories[selectedItem.category]}</p>
              {selectedItem.color && <p style={{ margin: "2px 0" }}>{s.color}: {selectedItem.color}</p>}
              {selectedItem.seasons.length > 0 && (
                <p style={{ margin: "2px 0" }}>
                  {s.seasons}: {selectedItem.seasons.map((x) => s.seasonNames[x]).join(", ")}
                </p>
              )}
              {selectedItem.brand && <p style={{ margin: "2px 0" }}>{s.brand}: {selectedItem.brand}</p>}
              {selectedItem.note && <p style={{ margin: "2px 0" }}>{s.note}: {selectedItem.note}</p>}
              <div className="yt-row" style={{ marginTop: "10px" }}>
                <button type="button" className="yt-btn" onClick={() => startEdit(selectedItem)}>
                  {s.edit}
                </button>
                {confirmDeleteId === selectedItem.id ? (
                  <button
                    type="button"
                    className="yt-btn yt-btn-primary"
                    onClick={() => void onDeleteItem(selectedItem)}
                  >
                    {s.confirmDelete}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="yt-btn"
                    onClick={() => setConfirmDeleteId(selectedItem.id)}
                  >
                    {s.delete}
                  </button>
                )}
                <button type="button" className="yt-btn" onClick={() => setSelectedId(null)}>
                  {s.detailClose}
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ---------- Outfits ---------- */}
      <section aria-label={s.outfitsTitle} style={{ marginTop: "28px" }}>
        <h3 style={{ marginBottom: "8px" }}>{s.outfitsTitle}</h3>
        {!creatingOutfit ? (
          <button
            type="button"
            className="yt-btn yt-btn-primary"
            disabled={items.length === 0}
            onClick={() => {
              setCreatingOutfit(true);
              setOutfitError(null);
              setPickedIds(new Set());
            }}
          >
            {s.createOutfit}
          </button>
        ) : (
          <div>
            <label className="yt-label" htmlFor="closet-outfit-name">{s.outfitName}</label>
            <input
              id="closet-outfit-name"
              className="yt-input"
              type="text"
              value={outfitName}
              placeholder={s.outfitNamePlaceholder}
              onChange={(e) => setOutfitName(e.target.value)}
            />
            {outfitError && <p className="yt-error" role="alert">{outfitError}</p>}
            <div className="yt-row" style={{ marginTop: "8px" }}>
              <button type="button" className="yt-btn yt-btn-primary" onClick={() => void onSaveOutfit()}>
                {s.outfitSave} ({pickedIds.size})
              </button>
              <button
                type="button"
                className="yt-btn"
                onClick={() => {
                  setCreatingOutfit(false);
                  setOutfitError(null);
                }}
              >
                {s.outfitCancel}
              </button>
            </div>
          </div>
        )}

        {outfits.length === 0 ? (
          <p className="yt-muted">{s.noOutfits}</p>
        ) : (
          <div style={{ marginTop: "12px", display: "grid", gap: "12px" }}>
            {outfits.map((outfit) => (
              <div
                key={outfit.id}
                style={{
                  border: "1px solid var(--yt-border)",
                  borderRadius: "8px",
                  padding: "12px",
                  background: "var(--yt-bg-soft)",
                }}
              >
                <div className="yt-row" style={{ justifyContent: "space-between" }}>
                  <strong>
                    {outfit.name} <span className="yt-muted">({s.outfitItems(outfit.itemIds.length)})</span>
                  </strong>
                  {confirmDeleteOutfitId === outfit.id ? (
                    <button
                      type="button"
                      className="yt-btn yt-btn-primary"
                      onClick={() => void onDeleteOutfit(outfit)}
                    >
                      {s.confirmDeleteOutfit}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="yt-btn"
                      onClick={() => setConfirmDeleteOutfitId(outfit.id)}
                    >
                      {s.deleteOutfit}
                    </button>
                  )}
                </div>
                <div className="yt-row" style={{ marginTop: "8px" }}>
                  {outfit.itemIds.map((id) => {
                    const member = items.find((i) => i.id === id);
                    if (!member) return null;
                    const url = photoUrls.get(id);
                    return url ? (
                      <img
                        key={id}
                        src={url}
                        alt={member.name}
                        title={member.name}
                        style={{ width: "56px", height: "56px", objectFit: "cover", borderRadius: "6px" }}
                      />
                    ) : (
                      <span
                        key={id}
                        className="yt-muted"
                        title={member.name}
                        style={{
                          width: "56px",
                          height: "56px",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "var(--yt-surface)",
                          borderRadius: "6px",
                          fontSize: "0.7rem",
                          textAlign: "center",
                          overflow: "hidden",
                        }}
                      >
                        {member.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
