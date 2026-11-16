import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { Locale } from "@yunedia/i18n";
import type {
  LayerGroup as LeafletLayerGroup,
  Map as LeafletMap,
  Marker as LeafletMarker,
} from "leaflet";
import { getAll, put, remove } from "../lib/idb";

type LeafletModule = typeof import("leaflet");

interface SavedPlace {
  id: string;
  name: string;
  lat: number;
  lng: number;
  note: string;
  createdAt: number;
}

interface NominatimItem {
  display_name: string;
  lat: string;
  lon: string;
}

interface SelectedPoint {
  lat: number;
  lng: number;
  label: string;
  variant: "point" | "you";
}

const STR = {
  en: {
    searchPlaceholder: "Search for a place, address or landmark…",
    search: "Search",
    searching: "Searching…",
    myLocation: "My location",
    mapLoading: "Loading map…",
    mapFailed:
      "The map could not be loaded. Check your connection and reload the page.",
    searchResults: "Search results",
    noResults:
      "No places matched your search. Try a more specific name or a different spelling.",
    searchFailed:
      "Search failed. The search service could not be reached; wait a moment and try again.",
    selectedPoint: "Selected point",
    nameLabel: "Name",
    noteLabel: "Note (optional)",
    savePlace: "Save this place",
    saved: "Saved.",
    saveFailed: "Saving failed: browser storage is unavailable.",
    savedPlaces: "Saved places",
    noSavedPlaces:
      "No saved places yet. Search for a place or click the map, then save the point.",
    deleteBtn: "Delete",
    cancel: "Cancel",
    confirmDelete: "Delete “{name}”?",
    deleted: "Deleted.",
    youAreHere: "You are here",
    geoDenied:
      "Location permission was denied. You can still search or click the map.",
    geoUnavailable: "Your location could not be determined on this device or browser.",
    geoUnsupported: "This browser does not support geolocation.",
    legend:
      "Blue marker: selected point · Amber markers: saved places · Green marker: your location",
  },
  ja: {
    searchPlaceholder: "場所・住所・目印を検索…",
    search: "検索",
    searching: "検索中…",
    myLocation: "現在地",
    mapLoading: "地図を読み込み中…",
    mapFailed: "地図を読み込めませんでした。接続を確認してページを再読み込みしてください。",
    searchResults: "検索結果",
    noResults:
      "該当する場所が見つかりませんでした。より具体的な名前や別の表記で試してください。",
    searchFailed:
      "検索に失敗しました。検索サービスに接続できませんでした。少し待って再試行してください。",
    selectedPoint: "選択中の地点",
    nameLabel: "名前",
    noteLabel: "メモ（任意）",
    savePlace: "この場所を保存",
    saved: "保存しました。",
    saveFailed: "保存に失敗しました。ブラウザのストレージを利用できません。",
    savedPlaces: "保存した場所",
    noSavedPlaces:
      "保存した場所はまだありません。場所を検索するか地図をクリックして、地点を保存してください。",
    deleteBtn: "削除",
    cancel: "キャンセル",
    confirmDelete: "「{name}」を削除しますか？",
    deleted: "削除しました。",
    youAreHere: "現在地",
    geoDenied: "位置情報の許可が得られませんでした。検索や地図のクリックは引き続き使えます。",
    geoUnavailable: "この端末・ブラウザでは現在地を取得できませんでした。",
    geoUnsupported: "このブラウザは位置情報に対応していません。",
    legend: "青いマーカー：選択中の地点／オレンジのマーカー：保存した場所／緑のマーカー：現在地",
  },
  es: {
    searchPlaceholder: "Busca un lugar, una dirección o un punto de referencia…",
    search: "Buscar",
    searching: "Buscando…",
    myLocation: "Mi ubicación",
    mapLoading: "Cargando el mapa…",
    mapFailed:
      "No se pudo cargar el mapa. Comprueba tu conexión y vuelve a cargar la página.",
    searchResults: "Resultados de la búsqueda",
    noResults:
      "Ningún lugar coincide con tu búsqueda. Prueba con un nombre más específico o una ortografía diferente.",
    searchFailed:
      "La búsqueda falló. No se pudo contactar con el servicio de búsqueda; espera un momento e inténtalo de nuevo.",
    selectedPoint: "Punto seleccionado",
    nameLabel: "Nombre",
    noteLabel: "Nota (opcional)",
    savePlace: "Guardar este lugar",
    saved: "Guardado.",
    saveFailed: "No se pudo guardar: el almacenamiento del navegador no está disponible.",
    savedPlaces: "Lugares guardados",
    noSavedPlaces:
      "Aún no hay lugares guardados. Busca un lugar o haz clic en el mapa y guarda el punto.",
    deleteBtn: "Eliminar",
    cancel: "Cancelar",
    confirmDelete: "¿Eliminar «{name}»?",
    deleted: "Eliminado.",
    youAreHere: "Estás aquí",
    geoDenied:
      "Se denegó el permiso de ubicación. Aún puedes buscar o hacer clic en el mapa.",
    geoUnavailable: "No se pudo determinar tu ubicación en este dispositivo o navegador.",
    geoUnsupported: "Este navegador no admite la geolocalización.",
    legend:
      "Marcador azul: punto seleccionado · Marcadores ámbar: lugares guardados · Marcador verde: tu ubicación",
  },
  fr: {
    searchPlaceholder: "Rechercher un lieu, une adresse ou un point d'intérêt…",
    search: "Rechercher",
    searching: "Recherche…",
    myLocation: "Ma position",
    mapLoading: "Chargement de la carte…",
    mapFailed:
      "La carte n'a pas pu être chargée. Vérifiez votre connexion et rechargez la page.",
    searchResults: "Résultats de la recherche",
    noResults:
      "Aucun lieu ne correspond à votre recherche. Essayez un nom plus précis ou une autre orthographe.",
    searchFailed:
      "La recherche a échoué. Le service de recherche est injoignable ; attendez un moment et réessayez.",
    selectedPoint: "Point sélectionné",
    nameLabel: "Nom",
    noteLabel: "Note (facultatif)",
    savePlace: "Enregistrer ce lieu",
    saved: "Enregistré.",
    saveFailed: "Échec de l'enregistrement : le stockage du navigateur est indisponible.",
    savedPlaces: "Lieux enregistrés",
    noSavedPlaces:
      "Aucun lieu enregistré pour le moment. Recherchez un lieu ou cliquez sur la carte, puis enregistrez le point.",
    deleteBtn: "Supprimer",
    cancel: "Annuler",
    confirmDelete: "Supprimer « {name} » ?",
    deleted: "Supprimé.",
    youAreHere: "Vous êtes ici",
    geoDenied:
      "L'autorisation de localisation a été refusée. Vous pouvez toujours effectuer une recherche ou cliquer sur la carte.",
    geoUnavailable: "Votre position n'a pas pu être déterminée sur cet appareil ou ce navigateur.",
    geoUnsupported: "Ce navigateur ne prend pas en charge la géolocalisation.",
    legend:
      "Marqueur bleu : point sélectionné · Marqueurs orange : lieux enregistrés · Marqueur vert : votre position",
  },
  de: {
    searchPlaceholder: "Ort, Adresse oder Sehenswürdigkeit suchen…",
    search: "Suchen",
    searching: "Suche läuft…",
    myLocation: "Mein Standort",
    mapLoading: "Karte wird geladen…",
    mapFailed:
      "Die Karte konnte nicht geladen werden. Prüfen Sie Ihre Verbindung und laden Sie die Seite neu.",
    searchResults: "Suchergebnisse",
    noResults:
      "Keine Orte entsprechen Ihrer Suche. Versuchen Sie einen genaueren Namen oder eine andere Schreibweise.",
    searchFailed:
      "Die Suche ist fehlgeschlagen. Der Suchdienst war nicht erreichbar; warten Sie einen Moment und versuchen Sie es erneut.",
    selectedPoint: "Ausgewählter Punkt",
    nameLabel: "Name",
    noteLabel: "Notiz (optional)",
    savePlace: "Diesen Ort speichern",
    saved: "Gespeichert.",
    saveFailed: "Speichern fehlgeschlagen: Der Browser-Speicher ist nicht verfügbar.",
    savedPlaces: "Gespeicherte Orte",
    noSavedPlaces:
      "Noch keine gespeicherten Orte. Suchen Sie einen Ort oder klicken Sie auf die Karte und speichern Sie den Punkt.",
    deleteBtn: "Löschen",
    cancel: "Abbrechen",
    confirmDelete: "„{name}“ löschen?",
    deleted: "Gelöscht.",
    youAreHere: "Sie sind hier",
    geoDenied:
      "Die Standortberechtigung wurde verweigert. Sie können weiterhin suchen oder auf die Karte klicken.",
    geoUnavailable: "Ihr Standort konnte auf diesem Gerät oder Browser nicht ermittelt werden.",
    geoUnsupported: "Dieser Browser unterstützt keine Standortbestimmung.",
    legend:
      "Blauer Marker: ausgewählter Punkt · Orange Marker: gespeicherte Orte · Grüner Marker: Ihr Standort",
  },
  "pt-BR": {
    searchPlaceholder: "Pesquise um lugar, endereço ou ponto de referência…",
    search: "Pesquisar",
    searching: "Pesquisando…",
    myLocation: "Minha localização",
    mapLoading: "Carregando o mapa…",
    mapFailed:
      "Não foi possível carregar o mapa. Verifique sua conexão e recarregue a página.",
    searchResults: "Resultados da pesquisa",
    noResults:
      "Nenhum lugar corresponde à sua pesquisa. Tente um nome mais específico ou outra grafia.",
    searchFailed:
      "A pesquisa falhou. Não foi possível acessar o serviço de pesquisa; aguarde um momento e tente novamente.",
    selectedPoint: "Ponto selecionado",
    nameLabel: "Nome",
    noteLabel: "Nota (opcional)",
    savePlace: "Salvar este lugar",
    saved: "Salvo.",
    saveFailed: "Falha ao salvar: o armazenamento do navegador está indisponível.",
    savedPlaces: "Lugares salvos",
    noSavedPlaces:
      "Nenhum lugar salvo ainda. Pesquise um lugar ou clique no mapa e salve o ponto.",
    deleteBtn: "Excluir",
    cancel: "Cancelar",
    confirmDelete: "Excluir “{name}”?",
    deleted: "Excluído.",
    youAreHere: "Você está aqui",
    geoDenied:
      "A permissão de localização foi negada. Você ainda pode pesquisar ou clicar no mapa.",
    geoUnavailable: "Sua localização não pôde ser determinada neste dispositivo ou navegador.",
    geoUnsupported: "Este navegador não oferece suporte à geolocalização.",
    legend:
      "Marcador azul: ponto selecionado · Marcadores âmbar: lugares salvos · Marcador verde: sua localização",
  },
  ko: {
    searchPlaceholder: "장소, 주소 또는 랜드마크 검색…",
    search: "검색",
    searching: "검색 중…",
    myLocation: "내 위치",
    mapLoading: "지도를 불러오는 중…",
    mapFailed: "지도를 불러오지 못했습니다. 연결을 확인하고 페이지를 새로고침하세요.",
    searchResults: "검색 결과",
    noResults:
      "검색과 일치하는 장소가 없습니다. 더 구체적인 이름이나 다른 표기로 시도해 보세요.",
    searchFailed:
      "검색에 실패했습니다. 검색 서비스에 연결할 수 없습니다. 잠시 후 다시 시도하세요.",
    selectedPoint: "선택한 지점",
    nameLabel: "이름",
    noteLabel: "메모(선택 사항)",
    savePlace: "이 장소 저장",
    saved: "저장했습니다.",
    saveFailed: "저장에 실패했습니다. 브라우저 저장소를 사용할 수 없습니다.",
    savedPlaces: "저장한 장소",
    noSavedPlaces:
      "아직 저장한 장소가 없습니다. 장소를 검색하거나 지도를 클릭한 뒤 지점을 저장하세요.",
    deleteBtn: "삭제",
    cancel: "취소",
    confirmDelete: "“{name}”을(를) 삭제할까요?",
    deleted: "삭제했습니다.",
    youAreHere: "현재 위치",
    geoDenied: "위치 권한이 거부되었습니다. 검색이나 지도 클릭은 계속 사용할 수 있습니다.",
    geoUnavailable: "이 기기 또는 브라우저에서 현재 위치를 확인할 수 없었습니다.",
    geoUnsupported: "이 브라우저는 위치 정보를 지원하지 않습니다.",
    legend: "파란색 마커: 선택한 지점 · 주황색 마커: 저장한 장소 · 초록색 마커: 내 위치",
  },
  "zh-Hans": {
    searchPlaceholder: "搜索地点、地址或地标…",
    search: "搜索",
    searching: "搜索中…",
    myLocation: "我的位置",
    mapLoading: "正在加载地图…",
    mapFailed: "地图加载失败。请检查网络连接并重新加载页面。",
    searchResults: "搜索结果",
    noResults: "没有找到与搜索匹配的地点。请尝试更具体的名称或其他拼写。",
    searchFailed: "搜索失败。无法连接到搜索服务，请稍等片刻后重试。",
    selectedPoint: "已选地点",
    nameLabel: "名称",
    noteLabel: "备注（可选）",
    savePlace: "保存此地点",
    saved: "已保存。",
    saveFailed: "保存失败：浏览器存储不可用。",
    savedPlaces: "已保存的地点",
    noSavedPlaces: "尚未保存任何地点。搜索一个地点或点击地图，然后保存该点。",
    deleteBtn: "删除",
    cancel: "取消",
    confirmDelete: "要删除“{name}”吗？",
    deleted: "已删除。",
    youAreHere: "你在这里",
    geoDenied: "位置权限被拒绝。你仍可以搜索或点击地图。",
    geoUnavailable: "无法在此设备或浏览器上确定你的位置。",
    geoUnsupported: "此浏览器不支持地理定位。",
    legend: "蓝色标记：已选地点 · 琥珀色标记：已保存的地点 · 绿色标记：你的位置",
  },
  "zh-Hant": {
    searchPlaceholder: "搜尋地點、地址或地標…",
    search: "搜尋",
    searching: "搜尋中…",
    myLocation: "我的位置",
    mapLoading: "正在載入地圖…",
    mapFailed: "地圖載入失敗。請檢查網路連線並重新載入頁面。",
    searchResults: "搜尋結果",
    noResults: "沒有符合搜尋的地點。請嘗試更具體的名稱或其他拼法。",
    searchFailed: "搜尋失敗。無法連線到搜尋服務，請稍候片刻後再試一次。",
    selectedPoint: "已選地點",
    nameLabel: "名稱",
    noteLabel: "備註（可選）",
    savePlace: "儲存此地點",
    saved: "已儲存。",
    saveFailed: "儲存失敗：瀏覽器儲存空間無法使用。",
    savedPlaces: "已儲存的地點",
    noSavedPlaces: "尚未儲存任何地點。搜尋一個地點或點按地圖，然後儲存該點。",
    deleteBtn: "刪除",
    cancel: "取消",
    confirmDelete: "要刪除「{name}」嗎？",
    deleted: "已刪除。",
    youAreHere: "你在這裡",
    geoDenied: "位置權限遭到拒絕。你仍可搜尋或點按地圖。",
    geoUnavailable: "無法在此裝置或瀏覽器上判斷你的位置。",
    geoUnsupported: "此瀏覽器不支援地理定位。",
    legend: "藍色標記：已選地點 · 琥珀色標記：已儲存的地點 · 綠色標記：你的位置",
  },
  hi: {
    searchPlaceholder: "कोई स्थान, पता या प्रमुख स्थल खोजें…",
    search: "खोजें",
    searching: "खोजा जा रहा है…",
    myLocation: "मेरा स्थान",
    mapLoading: "मानचित्र लोड हो रहा है…",
    mapFailed: "मानचित्र लोड नहीं हो सका। अपना कनेक्शन जांचें और पेज फिर से लोड करें।",
    searchResults: "खोज परिणाम",
    noResults: "आपकी खोज से कोई स्थान मेल नहीं खाता। अधिक विशिष्ट नाम या अलग वर्तनी आज़माएं।",
    searchFailed:
      "खोज विफल रही। खोज सेवा तक नहीं पहुंचा जा सका; थोड़ी देर प्रतीक्षा करके फिर से प्रयास करें।",
    selectedPoint: "चुना गया बिंदु",
    nameLabel: "नाम",
    noteLabel: "नोट (वैकल्पिक)",
    savePlace: "यह स्थान सहेजें",
    saved: "सहेजा गया।",
    saveFailed: "सहेजना विफल रहा: ब्राउज़र संग्रहण उपलब्ध नहीं है।",
    savedPlaces: "सहेजे गए स्थान",
    noSavedPlaces:
      "अभी तक कोई स्थान सहेजा नहीं गया है। कोई स्थान खोजें या मानचित्र पर क्लिक करें, फिर बिंदु सहेजें।",
    deleteBtn: "हटाएं",
    cancel: "रद्द करें",
    confirmDelete: "क्या “{name}” हटाएं?",
    deleted: "हटा दिया गया।",
    youAreHere: "आप यहां हैं",
    geoDenied:
      "स्थान की अनुमति अस्वीकार कर दी गई। आप फिर भी खोज सकते हैं या मानचित्र पर क्लिक कर सकते हैं।",
    geoUnavailable: "इस डिवाइस या ब्राउज़र पर आपका स्थान निर्धारित नहीं किया जा सका।",
    geoUnsupported: "यह ब्राउज़र जियोलोकेशन का समर्थन नहीं करता।",
    legend:
      "नीला मार्कर: चुना गया बिंदु · एम्बर मार्कर: सहेजे गए स्थान · हरा मार्कर: आपका स्थान",
  },
  ar: {
    searchPlaceholder: "ابحث عن مكان أو عنوان أو معلم…",
    search: "بحث",
    searching: "جارٍ البحث…",
    myLocation: "موقعي",
    mapLoading: "جارٍ تحميل الخريطة…",
    mapFailed: "تعذّر تحميل الخريطة. تحقق من اتصالك وأعد تحميل الصفحة.",
    searchResults: "نتائج البحث",
    noResults: "لم تطابق أي أماكن بحثك. جرّب اسمًا أكثر تحديدًا أو إملاءً مختلفًا.",
    searchFailed: "فشل البحث. تعذّر الوصول إلى خدمة البحث؛ انتظر لحظة وحاول مرة أخرى.",
    selectedPoint: "النقطة المحددة",
    nameLabel: "الاسم",
    noteLabel: "ملاحظة (اختياري)",
    savePlace: "حفظ هذا المكان",
    saved: "تم الحفظ.",
    saveFailed: "فشل الحفظ: تخزين المتصفح غير متاح.",
    savedPlaces: "الأماكن المحفوظة",
    noSavedPlaces: "لا توجد أماكن محفوظة بعد. ابحث عن مكان أو انقر على الخريطة، ثم احفظ النقطة.",
    deleteBtn: "حذف",
    cancel: "إلغاء",
    confirmDelete: "حذف «{name}»؟",
    deleted: "تم الحذف.",
    youAreHere: "أنت هنا",
    geoDenied: "تم رفض إذن الموقع. ما زال بإمكانك البحث أو النقر على الخريطة.",
    geoUnavailable: "تعذّر تحديد موقعك على هذا الجهاز أو المتصفح.",
    geoUnsupported: "هذا المتصفح لا يدعم تحديد الموقع الجغرافي.",
    legend:
      "العلامة الزرقاء: النقطة المحددة · العلامات الكهرمانية: الأماكن المحفوظة · العلامة الخضراء: موقعك",
  },
  id: {
    searchPlaceholder: "Cari tempat, alamat, atau landmark…",
    search: "Cari",
    searching: "Mencari…",
    myLocation: "Lokasi saya",
    mapLoading: "Memuat peta…",
    mapFailed: "Peta tidak dapat dimuat. Periksa koneksi Anda dan muat ulang halaman.",
    searchResults: "Hasil pencarian",
    noResults:
      "Tidak ada tempat yang cocok dengan pencarian Anda. Coba nama yang lebih spesifik atau ejaan yang berbeda.",
    searchFailed:
      "Pencarian gagal. Layanan pencarian tidak dapat dijangkau; tunggu sebentar dan coba lagi.",
    selectedPoint: "Titik terpilih",
    nameLabel: "Nama",
    noteLabel: "Catatan (opsional)",
    savePlace: "Simpan tempat ini",
    saved: "Tersimpan.",
    saveFailed: "Gagal menyimpan: penyimpanan browser tidak tersedia.",
    savedPlaces: "Tempat tersimpan",
    noSavedPlaces:
      "Belum ada tempat tersimpan. Cari tempat atau klik peta, lalu simpan titiknya.",
    deleteBtn: "Hapus",
    cancel: "Batal",
    confirmDelete: "Hapus “{name}”?",
    deleted: "Terhapus.",
    youAreHere: "Anda di sini",
    geoDenied: "Izin lokasi ditolak. Anda tetap dapat mencari atau mengklik peta.",
    geoUnavailable: "Lokasi Anda tidak dapat ditentukan di perangkat atau browser ini.",
    geoUnsupported: "Browser ini tidak mendukung geolokasi.",
    legend:
      "Penanda biru: titik terpilih · Penanda oranye: tempat tersimpan · Penanda hijau: lokasi Anda",
  },
} as const;

function formatCoords(lat: number, lng: number): string {
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

interface Props {
  locale: Locale;
}

export default function MapApp({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<NominatimItem[] | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [selected, setSelected] = useState<SelectedPoint | null>(null);
  const [saveName, setSaveName] = useState("");
  const [saveNote, setSaveNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [places, setPlaces] = useState<SavedPlace[]>([]);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const leafletRef = useRef<LeafletModule | null>(null);
  const tempMarkerRef = useRef<LeafletMarker | null>(null);
  const savedLayerRef = useRef<LeafletLayerGroup | null>(null);
  const placesRef = useRef<SavedPlace[]>([]);
  const stringsRef = useRef(s);
  stringsRef.current = s;

  const pinIcon = useCallback(
    (variant: "point" | "you" | "saved") => {
      const L = leafletRef.current;
      if (!L) return undefined;
      const cls =
        variant === "you"
          ? "yt-map-pin yt-map-pin-you"
          : variant === "saved"
            ? "yt-map-pin yt-map-pin-saved"
            : "yt-map-pin";
      return L.divIcon({
        className: "yt-map-div-icon",
        html: `<span class="${cls}"></span>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });
    },
    [],
  );

  const renderSavedMarkers = useCallback(() => {
    const L = leafletRef.current;
    const layer = savedLayerRef.current;
    if (!L || !layer) return;
    layer.clearLayers();
    for (const place of placesRef.current) {
      const marker = L.marker([place.lat, place.lng], {
        icon: pinIcon("saved"),
        title: place.name,
      });
      marker.on("click", () => {
        mapRef.current?.flyTo([place.lat, place.lng], 15);
      });
      marker.addTo(layer);
    }
  }, [pinIcon]);

  const selectPoint = useCallback(
    (point: SelectedPoint, prefillName: string) => {
      setSelected(point);
      setSaveName(prefillName);
      setSaveNote("");
      setStatus(null);
      const L = leafletRef.current;
      const map = mapRef.current;
      if (L && map) {
        if (tempMarkerRef.current) {
          tempMarkerRef.current.setLatLng([point.lat, point.lng]);
          tempMarkerRef.current.setIcon(
            pinIcon(point.variant) ?? tempMarkerRef.current.getIcon(),
          );
        } else {
          tempMarkerRef.current = L.marker([point.lat, point.lng], {
            icon: pinIcon(point.variant),
          }).addTo(map);
        }
      }
    },
    [pinIcon],
  );

  // Load Leaflet (library + CSS) in the browser only, then build the map.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const L = await import("leaflet");
        try {
          await import("leaflet/dist/leaflet.css");
        } catch {
          // The stylesheet is part of the same build; if it ever failed to
          // load we still prefer a working map over no map at all.
        }
        if (cancelled || !containerRef.current || mapRef.current) return;
        leafletRef.current = L;
        const initial =
          locale === "ja"
            ? { center: [35.6762, 139.6503] as [number, number], zoom: 11 }
            : { center: [30, 10] as [number, number], zoom: 2 };
        const map = L.map(containerRef.current).setView(initial.center, initial.zoom);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);
        savedLayerRef.current = L.layerGroup().addTo(map);
        map.on("click", (e) => {
          const { lat, lng } = e.latlng;
          selectPoint(
            { lat, lng, label: formatCoords(lat, lng), variant: "point" },
            formatCoords(lat, lng),
          );
        });
        mapRef.current = map;
        renderSavedMarkers();
        setMapReady(true);
      } catch {
        if (!cancelled) setMapError(stringsRef.current.mapFailed);
      }
    })();
    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        tempMarkerRef.current = null;
        savedLayerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  // Load saved places from IndexedDB on mount.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const all = await getAll<SavedPlace>("places");
        all.sort((a, b) => b.createdAt - a.createdAt);
        if (cancelled) return;
        placesRef.current = all;
        setPlaces(all);
        renderSavedMarkers();
      } catch {
        // Storage unavailable (e.g. private mode restrictions): the map
        // still works, the saved list simply stays empty.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [renderSavedMarkers]);

  async function onSearch(e: FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q || searching) return;
    setSearching(true);
    setSearchError(null);
    setSearchResults(null);
    try {
      const url =
        "https://nominatim.openstreetmap.org/search?format=json&limit=5" +
        `&accept-language=${locale}` +
        `&q=${encodeURIComponent(q)}`;
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as NominatimItem[];
      setSearchResults(Array.isArray(data) ? data : []);
    } catch {
      setSearchError(s.searchFailed);
    } finally {
      setSearching(false);
    }
  }

  function onResultClick(item: NominatimItem) {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    if (Number.isNaN(lat) || Number.isNaN(lng)) return;
    mapRef.current?.flyTo([lat, lng], 15);
    const shortName = item.display_name.split(",")[0]?.trim() || item.display_name;
    selectPoint({ lat, lng, label: item.display_name, variant: "point" }, shortName);
  }

  function onMyLocation() {
    setStatus(null);
    if (!("geolocation" in navigator)) {
      setStatus(s.geoUnsupported);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        mapRef.current?.flyTo([lat, lng], 15);
        selectPoint({ lat, lng, label: s.youAreHere, variant: "you" }, s.youAreHere);
      },
      (err) => {
        setStatus(
          err.code === err.PERMISSION_DENIED ? s.geoDenied : s.geoUnavailable,
        );
      },
      { timeout: 10000, maximumAge: 60000 },
    );
  }

  async function onSavePlace() {
    if (!selected || saving) return;
    setSaving(true);
    try {
      const place: SavedPlace = {
        id: newId(),
        name: saveName.trim() || formatCoords(selected.lat, selected.lng),
        lat: selected.lat,
        lng: selected.lng,
        note: saveNote.trim(),
        createdAt: Date.now(),
      };
      await put<SavedPlace>("places", place);
      const next = [place, ...placesRef.current];
      placesRef.current = next;
      setPlaces(next);
      renderSavedMarkers();
      setSaveNote("");
      setStatus(s.saved);
    } catch {
      setStatus(s.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  async function onDeletePlace(place: SavedPlace) {
    try {
      await remove("places", place.id);
      const next = placesRef.current.filter((p) => p.id !== place.id);
      placesRef.current = next;
      setPlaces(next);
      renderSavedMarkers();
      setStatus(s.deleted);
    } catch {
      setStatus(s.saveFailed);
    } finally {
      setConfirmDeleteId(null);
    }
  }

  function onSavedPlaceClick(place: SavedPlace) {
    mapRef.current?.flyTo([place.lat, place.lng], 15);
  }

  return (
    <div>
      <form onSubmit={onSearch} className="yt-map-search">
        <input
          className="yt-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={s.searchPlaceholder}
          aria-label={s.search}
        />
        <button className="yt-btn yt-btn-primary" type="submit" disabled={searching}>
          {searching ? s.searching : s.search}
        </button>
        <button className="yt-btn" type="button" onClick={onMyLocation}>
          {s.myLocation}
        </button>
      </form>

      {status && (
        <p role="status" className="yt-muted" style={{ marginTop: 0 }}>
          {status}
        </p>
      )}

      <div className="flex flex-col gap-5 lg:flex-row">
        <div
          ref={containerRef}
          className="yt-surface-frame yt-map-wrap flex-1"
          style={{ height: "70vh", minHeight: "320px" }}
          aria-label={s.mapLoading}
        >
          {!mapReady && !mapError && (
            <p className="yt-muted" style={{ padding: "1rem" }}>
              {s.mapLoading}
            </p>
          )}
          {mapError && (
            <p style={{ padding: "1rem", color: "var(--yt-danger)" }}>{mapError}</p>
          )}
        </div>

        <aside className="w-full shrink-0 lg:w-80">
          <p className="yt-muted" style={{ marginTop: 0, fontSize: "0.85em" }}>
            {s.legend}
          </p>

          {selected && (
            <section style={{ marginBottom: "1.25rem" }}>
              <h3 style={{ marginTop: 0 }}>{s.selectedPoint}</h3>
              <p style={{ margin: "0.25rem 0" }}>{selected.label}</p>
              <p className="yt-muted" style={{ margin: "0.25rem 0" }}>
                {formatCoords(selected.lat, selected.lng)}
              </p>
              <label className="yt-label" htmlFor="yt-map-save-name">
                {s.nameLabel}
              </label>
              <input
                id="yt-map-save-name"
                className="yt-input"
                type="text"
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                maxLength={100}
                style={{ width: "100%", marginBottom: "0.5rem" }}
              />
              <label className="yt-label" htmlFor="yt-map-save-note">
                {s.noteLabel}
              </label>
              <input
                id="yt-map-save-note"
                className="yt-input"
                type="text"
                value={saveNote}
                onChange={(e) => setSaveNote(e.target.value)}
                maxLength={200}
                style={{ width: "100%", marginBottom: "0.5rem" }}
              />
              <button
                className="yt-btn yt-btn-primary"
                type="button"
                onClick={onSavePlace}
                disabled={saving}
              >
                {s.savePlace}
              </button>
            </section>
          )}

          {searchError && (
            <p style={{ color: "var(--yt-danger)" }}>{searchError}</p>
          )}
          {searchResults !== null && (
            <section style={{ marginBottom: "1.25rem" }}>
              <h3 style={{ marginTop: 0 }}>{s.searchResults}</h3>
              {searchResults.length === 0 ? (
                <p className="yt-muted">{s.noResults}</p>
              ) : (
                <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                  {searchResults.map((item, i) => (
                    <li key={`${item.lat}-${item.lon}-${i}`} style={{ marginBottom: "0.5rem" }}>
                      <button
                        className="yt-btn yt-map-result"
                        type="button"
                        onClick={() => onResultClick(item)}
                        style={{ width: "100%", textAlign: "left", whiteSpace: "normal" }}
                      >
                        {item.display_name}
                        <span className="yt-muted" style={{ display: "block", fontSize: "0.85em" }}>
                          {formatCoords(parseFloat(item.lat), parseFloat(item.lon))}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <section>
            <h3 style={{ marginTop: 0 }}>
              {s.savedPlaces}
              {places.length > 0 ? ` (${places.length})` : ""}
            </h3>
            {places.length === 0 ? (
              <p className="yt-muted">{s.noSavedPlaces}</p>
            ) : (
              <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {places.map((place) => (
                  <li key={place.id} className="yt-map-place">
                    <button
                      type="button"
                      className="yt-map-place-main"
                      onClick={() => onSavedPlaceClick(place)}
                    >
                      <strong>{place.name}</strong>
                      <span className="yt-muted" style={{ display: "block", fontSize: "0.85em" }}>
                        {formatCoords(place.lat, place.lng)}
                      </span>
                      {place.note && (
                        <span style={{ display: "block", fontSize: "0.9em" }}>{place.note}</span>
                      )}
                    </button>
                    {confirmDeleteId === place.id ? (
                      <span className="yt-row" style={{ marginTop: "0.5rem" }}>
                        <button
                          className="yt-btn yt-btn-danger"
                          type="button"
                          onClick={() => onDeletePlace(place)}
                        >
                          {s.confirmDelete.replace("{name}", place.name)}
                        </button>
                        <button
                          className="yt-btn"
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          {s.cancel}
                        </button>
                      </span>
                    ) : (
                      <button
                        className="yt-btn"
                        type="button"
                        onClick={() => setConfirmDeleteId(place.id)}
                        style={{ marginTop: "0.5rem" }}
                      >
                        {s.deleteBtn}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
