import { useState } from "react";
import { usePersistentState } from "@yunedia/state/react";
import type { Locale } from "@yunedia/i18n";

const dict = {
  en: {
    modePaste: "Paste HTML",
    modeFetch: "Fetch URL",
    inputMode: "Input mode",
    htmlLabel: "Page HTML",
    htmlPlaceholder: "<!doctype html>\n<html>…</html>",
    fetchUrlLabel: "URL to fetch",
    pageUrlLabel: "Page URL (for resolving relative links)",
    keywordLabel: "Keyword (optional)",
    keywordPlaceholder: "e.g. speed test",
    analyze: "Analyze",
    fetchAndAnalyze: "Fetch and analyze",
    fetching: "Fetching…",
    invalidUrl: "Enter a valid http(s) URL.",
    emptyHtml: "Paste the page's HTML first.",
    fetchFailed:
      "The page could not be fetched from your browser. Most sites block cross-origin reads (CORS), so the browser never receives the HTML. Copy the page source instead (for example via View Source) and use the Paste HTML mode.",
    checklist: "Checklist",
    checksPassed: "checks passed",
    statusPass: "Pass",
    statusWarn: "Check",
    statusFail: "Fail",
    serpTitle: "Search result preview (mock)",
    serpNoUrl: "(no page URL given)",
    serpNoTitle: "(no title)",
    serpNoDescription: "(no meta description)",
    keywordResult: "Keyword",
    occurrences: "occurrences",
    density: "density",
    checkTitle: "Title tag",
    checkDescription: "Meta description",
    checkH1: "H1 heading",
    checkH2: "H2 headings",
    checkImages: "Image alt attributes",
    checkCanonical: "Canonical link",
    checkRobots: "Meta robots",
    checkOg: "Open Graph tags",
    checkTwitter: "Twitter card",
    checkViewport: "Viewport meta",
    checkLang: "HTML lang attribute",
    checkJsonLd: "JSON-LD structured data",
    checkWords: "Body word count",
    checkLinks: "Links (internal / external)",
    missing: "Missing",
    chars: "characters",
    present: "Present",
    notSet: "Not set",
    imagesValue: "images, missing alt:",
    internal: "internal",
    external: "external",
    unresolved: "relative (no base URL)",
    wordsUnit: "words",
    note: "This is a mechanical checklist of common on-page items, not an official score and not a ranking guarantee. Search engines use many more signals, and a perfect checklist does not ensure any position.",
  },
  ja: {
    modePaste: "HTMLを貼り付け",
    modeFetch: "URLから取得",
    inputMode: "入力モード",
    htmlLabel: "ページのHTML",
    htmlPlaceholder: "<!doctype html>\n<html>…</html>",
    fetchUrlLabel: "取得するURL",
    pageUrlLabel: "ページURL（相対リンクの解決用）",
    keywordLabel: "キーワード（任意）",
    keywordPlaceholder: "例：通信速度",
    analyze: "解析する",
    fetchAndAnalyze: "取得して解析",
    fetching: "取得中…",
    invalidUrl: "有効なhttp(s) URLを入力してください。",
    emptyHtml: "先にページのHTMLを貼り付けてください。",
    fetchFailed:
      "ブラウザからページを取得できませんでした。多くのサイトはクロスオリジン読み取り（CORS）をブロックするため、ブラウザにHTMLが届きません。ページのソースを表示してコピーし、「HTMLを貼り付け」モードを使ってください。",
    checklist: "チェックリスト",
    checksPassed: "項目が合格",
    statusPass: "合格",
    statusWarn: "要確認",
    statusFail: "不合格",
    serpTitle: "検索結果プレビュー（モック）",
    serpNoUrl: "（ページURL未入力）",
    serpNoTitle: "（タイトルなし）",
    serpNoDescription: "（メタディスクリプションなし）",
    keywordResult: "キーワード",
    occurrences: "回出現",
    density: "密度",
    checkTitle: "タイトルタグ",
    checkDescription: "メタディスクリプション",
    checkH1: "H1見出し",
    checkH2: "H2見出し",
    checkImages: "画像のalt属性",
    checkCanonical: "canonicalリンク",
    checkRobots: "meta robots",
    checkOg: "Open Graphタグ",
    checkTwitter: "Twitterカード",
    checkViewport: "viewportメタ",
    checkLang: "htmlのlang属性",
    checkJsonLd: "JSON-LD構造化データ",
    checkWords: "本文の単語数",
    checkLinks: "リンク（内部 / 外部）",
    missing: "なし",
    chars: "文字",
    present: "あり",
    notSet: "未設定",
    imagesValue: "枚の画像、alt欠落:",
    internal: "内部",
    external: "外部",
    unresolved: "相対（基準URLなし）",
    wordsUnit: "単語",
    note: "これは代表的なオンページ項目の機械的なチェックリストであり、公式スコアでもなければ順位を保証するものでもありません。検索エンジンははるかに多くのシグナルを使っており、全項目合格でも順位は保証されません。",
  },
  "es": {
    modePaste: "Pegar HTML",
    modeFetch: "Obtener URL",
    inputMode: "Modo de entrada",
    htmlLabel: "HTML de la página",
    htmlPlaceholder: "<!doctype html>\n<html>…</html>",
    fetchUrlLabel: "URL a obtener",
    pageUrlLabel: "URL de la página (para resolver enlaces relativos)",
    keywordLabel: "Palabra clave (opcional)",
    keywordPlaceholder: "p. ej., prueba de velocidad",
    analyze: "Analizar",
    fetchAndAnalyze: "Obtener y analizar",
    fetching: "Obteniendo…",
    invalidUrl: "Introduce una URL http(s) válida.",
    emptyHtml: "Primero pega el HTML de la página.",
    fetchFailed: "La página no pudo obtenerse desde tu navegador. La mayoría de los sitios bloquean las lecturas de origen cruzado (CORS), por lo que el navegador nunca recibe el HTML. Copia el código fuente de la página (por ejemplo, con Ver código fuente) y usa el modo Pegar HTML.",
    checklist: "Lista de comprobación",
    checksPassed: "comprobaciones superadas",
    statusPass: "Correcto",
    statusWarn: "Revisar",
    statusFail: "Incorrecto",
    serpTitle: "Vista previa del resultado de búsqueda (simulada)",
    serpNoUrl: "(sin URL de página)",
    serpNoTitle: "(sin título)",
    serpNoDescription: "(sin meta description)",
    keywordResult: "Palabra clave",
    occurrences: "apariciones",
    density: "densidad",
    checkTitle: "Etiqueta title",
    checkDescription: "Meta description",
    checkH1: "Encabezado H1",
    checkH2: "Encabezados H2",
    checkImages: "Atributos alt de imágenes",
    checkCanonical: "Enlace canonical",
    checkRobots: "Meta robots",
    checkOg: "Etiquetas Open Graph",
    checkTwitter: "Twitter card",
    checkViewport: "Meta viewport",
    checkLang: "Atributo lang de HTML",
    checkJsonLd: "Datos estructurados JSON-LD",
    checkWords: "Número de palabras del cuerpo",
    checkLinks: "Enlaces (internos / externos)",
    missing: "Falta",
    chars: "caracteres",
    present: "Presente",
    notSet: "No definido",
    imagesValue: "imágenes, sin alt:",
    internal: "internos",
    external: "externos",
    unresolved: "relativos (sin URL base)",
    wordsUnit: "palabras",
    note: "Esta es una lista de comprobación mecánica de elementos habituales en la página, no una puntuación oficial ni una garantía de posicionamiento. Los motores de búsqueda usan muchas más señales, y una lista perfecta no asegura ninguna posición.",
  },
  "fr": {
    modePaste: "Coller le HTML",
    modeFetch: "Récupérer l'URL",
    inputMode: "Mode de saisie",
    htmlLabel: "HTML de la page",
    htmlPlaceholder: "<!doctype html>\n<html>…</html>",
    fetchUrlLabel: "URL à récupérer",
    pageUrlLabel: "URL de la page (pour résoudre les liens relatifs)",
    keywordLabel: "Mot-clé (facultatif)",
    keywordPlaceholder: "ex. test de vitesse",
    analyze: "Analyser",
    fetchAndAnalyze: "Récupérer et analyser",
    fetching: "Récupération…",
    invalidUrl: "Saisissez une URL http(s) valide.",
    emptyHtml: "Collez d'abord le HTML de la page.",
    fetchFailed: "La page n'a pas pu être récupérée depuis votre navigateur. La plupart des sites bloquent les lectures cross-origin (CORS), donc le navigateur ne reçoit jamais le HTML. Copiez le code source de la page (par exemple via Afficher la source) et utilisez le mode Coller le HTML.",
    checklist: "Liste de contrôle",
    checksPassed: "contrôles réussis",
    statusPass: "Réussi",
    statusWarn: "À vérifier",
    statusFail: "Échoué",
    serpTitle: "Aperçu du résultat de recherche (maquette)",
    serpNoUrl: "(aucune URL de page)",
    serpNoTitle: "(aucun titre)",
    serpNoDescription: "(aucune meta description)",
    keywordResult: "Mot-clé",
    occurrences: "occurrences",
    density: "densité",
    checkTitle: "Balise title",
    checkDescription: "Meta description",
    checkH1: "Titre H1",
    checkH2: "Titres H2",
    checkImages: "Attributs alt des images",
    checkCanonical: "Lien canonical",
    checkRobots: "Meta robots",
    checkOg: "Balises Open Graph",
    checkTwitter: "Twitter card",
    checkViewport: "Meta viewport",
    checkLang: "Attribut lang de HTML",
    checkJsonLd: "Données structurées JSON-LD",
    checkWords: "Nombre de mots du corps",
    checkLinks: "Liens (internes / externes)",
    missing: "Manquant",
    chars: "caractères",
    present: "Présent",
    notSet: "Non défini",
    imagesValue: "images, alt manquant :",
    internal: "internes",
    external: "externes",
    unresolved: "relatifs (sans URL de base)",
    wordsUnit: "mots",
    note: "Il s'agit d'une liste de contrôle mécanique des éléments courants d'une page, et non d'un score officiel ni d'une garantie de classement. Les moteurs de recherche utilisent bien plus de signaux, et une liste parfaite ne garantit aucune position.",
  },
  "de": {
    modePaste: "HTML einfügen",
    modeFetch: "URL abrufen",
    inputMode: "Eingabemodus",
    htmlLabel: "Seiten-HTML",
    htmlPlaceholder: "<!doctype html>\n<html>…</html>",
    fetchUrlLabel: "Abzurufende URL",
    pageUrlLabel: "Seiten-URL (zum Auflösen relativer Links)",
    keywordLabel: "Keyword (optional)",
    keywordPlaceholder: "z. B. Geschwindigkeitstest",
    analyze: "Analysieren",
    fetchAndAnalyze: "Abrufen und analysieren",
    fetching: "Wird abgerufen…",
    invalidUrl: "Geben Sie eine gültige http(s)-URL ein.",
    emptyHtml: "Fügen Sie zuerst das HTML der Seite ein.",
    fetchFailed: "Die Seite konnte von Ihrem Browser nicht abgerufen werden. Die meisten Websites blockieren ursprungsübergreifende Lesezugriffe (CORS), sodass der Browser das HTML nie erhält. Kopieren Sie stattdessen den Seitenquelltext (z. B. über „Quelltext anzeigen“) und verwenden Sie den Modus „HTML einfügen“.",
    checklist: "Checkliste",
    checksPassed: "Prüfungen bestanden",
    statusPass: "Bestanden",
    statusWarn: "Prüfen",
    statusFail: "Nicht bestanden",
    serpTitle: "Vorschau des Suchergebnisses (Mock)",
    serpNoUrl: "(keine Seiten-URL angegeben)",
    serpNoTitle: "(kein Titel)",
    serpNoDescription: "(keine Meta Description)",
    keywordResult: "Keyword",
    occurrences: "Vorkommen",
    density: "Dichte",
    checkTitle: "Title-Tag",
    checkDescription: "Meta Description",
    checkH1: "H1-Überschrift",
    checkH2: "H2-Überschriften",
    checkImages: "Alt-Attribute von Bildern",
    checkCanonical: "Canonical-Link",
    checkRobots: "Meta Robots",
    checkOg: "Open Graph-Tags",
    checkTwitter: "Twitter Card",
    checkViewport: "Viewport-Meta",
    checkLang: "HTML-lang-Attribut",
    checkJsonLd: "JSON-LD strukturierte Daten",
    checkWords: "Wortanzahl im Textkörper",
    checkLinks: "Links (intern / extern)",
    missing: "Fehlt",
    chars: "Zeichen",
    present: "Vorhanden",
    notSet: "Nicht gesetzt",
    imagesValue: "Bilder, fehlendes Alt:",
    internal: "intern",
    external: "extern",
    unresolved: "relativ (keine Basis-URL)",
    wordsUnit: "Wörter",
    note: "Dies ist eine mechanische Checkliste gängiger On-Page-Elemente, kein offizieller Score und keine Ranking-Garantie. Suchmaschinen verwenden weitaus mehr Signale, und eine perfekte Checkliste sichert keine Position.",
  },
  "pt-BR": {
    modePaste: "Colar HTML",
    modeFetch: "Buscar URL",
    inputMode: "Modo de entrada",
    htmlLabel: "HTML da página",
    htmlPlaceholder: "<!doctype html>\n<html>…</html>",
    fetchUrlLabel: "URL a buscar",
    pageUrlLabel: "URL da página (para resolver links relativos)",
    keywordLabel: "Palavra-chave (opcional)",
    keywordPlaceholder: "ex.: teste de velocidade",
    analyze: "Analisar",
    fetchAndAnalyze: "Buscar e analisar",
    fetching: "Buscando…",
    invalidUrl: "Insira uma URL http(s) válida.",
    emptyHtml: "Cole primeiro o HTML da página.",
    fetchFailed: "A página não pôde ser buscada pelo seu navegador. A maioria dos sites bloqueia leituras de origem cruzada (CORS), então o navegador nunca recebe o HTML. Copie o código-fonte da página (por exemplo, em Exibir código-fonte) e use o modo Colar HTML.",
    checklist: "Checklist",
    checksPassed: "verificações aprovadas",
    statusPass: "Aprovado",
    statusWarn: "Verificar",
    statusFail: "Reprovado",
    serpTitle: "Prévia do resultado de busca (simulação)",
    serpNoUrl: "(sem URL da página)",
    serpNoTitle: "(sem título)",
    serpNoDescription: "(sem meta description)",
    keywordResult: "Palavra-chave",
    occurrences: "ocorrências",
    density: "densidade",
    checkTitle: "Tag title",
    checkDescription: "Meta description",
    checkH1: "Título H1",
    checkH2: "Títulos H2",
    checkImages: "Atributos alt das imagens",
    checkCanonical: "Link canonical",
    checkRobots: "Meta robots",
    checkOg: "Tags Open Graph",
    checkTwitter: "Twitter card",
    checkViewport: "Meta viewport",
    checkLang: "Atributo lang do HTML",
    checkJsonLd: "Dados estruturados JSON-LD",
    checkWords: "Contagem de palavras do corpo",
    checkLinks: "Links (internos / externos)",
    missing: "Ausente",
    chars: "caracteres",
    present: "Presente",
    notSet: "Não definido",
    imagesValue: "imagens, sem alt:",
    internal: "internos",
    external: "externos",
    unresolved: "relativos (sem URL base)",
    wordsUnit: "palavras",
    note: "Este é um checklist mecânico de itens comuns na página, não uma pontuação oficial nem uma garantia de posicionamento. Os mecanismos de busca usam muitos outros sinais, e um checklist perfeito não garante nenhuma posição.",
  },
  "ko": {
    modePaste: "HTML 붙여넣기",
    modeFetch: "URL 가져오기",
    inputMode: "입력 모드",
    htmlLabel: "페이지 HTML",
    htmlPlaceholder: "<!doctype html>\n<html>…</html>",
    fetchUrlLabel: "가져올 URL",
    pageUrlLabel: "페이지 URL (상대 링크 해석용)",
    keywordLabel: "키워드 (선택 사항)",
    keywordPlaceholder: "예: 속도 테스트",
    analyze: "분석",
    fetchAndAnalyze: "가져와서 분석",
    fetching: "가져오는 중…",
    invalidUrl: "유효한 http(s) URL을 입력하세요.",
    emptyHtml: "먼저 페이지의 HTML을 붙여넣으세요.",
    fetchFailed: "브라우저에서 페이지를 가져올 수 없었습니다. 대부분의 사이트는 교차 출처 읽기(CORS)를 차단하므로 브라우저가 HTML을 받지 못합니다. 페이지 소스를 복사(예: 소스 보기)하여 HTML 붙여넣기 모드를 사용하세요.",
    checklist: "체크리스트",
    checksPassed: "개 항목 통과",
    statusPass: "통과",
    statusWarn: "확인 필요",
    statusFail: "실패",
    serpTitle: "검색 결과 미리보기 (모의)",
    serpNoUrl: "(페이지 URL 없음)",
    serpNoTitle: "(제목 없음)",
    serpNoDescription: "(메타 설명 없음)",
    keywordResult: "키워드",
    occurrences: "회 출현",
    density: "밀도",
    checkTitle: "타이틀 태그",
    checkDescription: "메타 설명",
    checkH1: "H1 제목",
    checkH2: "H2 제목",
    checkImages: "이미지 alt 속성",
    checkCanonical: "canonical 링크",
    checkRobots: "메타 robots",
    checkOg: "Open Graph 태그",
    checkTwitter: "Twitter 카드",
    checkViewport: "viewport 메타",
    checkLang: "HTML lang 속성",
    checkJsonLd: "JSON-LD 구조화 데이터",
    checkWords: "본문 단어 수",
    checkLinks: "링크 (내부 / 외부)",
    missing: "없음",
    chars: "자",
    present: "있음",
    notSet: "설정 안 됨",
    imagesValue: "개 이미지, alt 누락:",
    internal: "내부",
    external: "외부",
    unresolved: "상대 (기준 URL 없음)",
    wordsUnit: "단어",
    note: "이것은 일반적인 온페이지 항목에 대한 기계적 체크리스트이며, 공식 점수가 아니고 순위 보장도 아닙니다. 검색 엔진은 훨씬 더 많은 신호를 사용하며, 모든 항목을 통과해도 어떤 순위도 보장되지 않습니다.",
  },
  "zh-Hans": {
    modePaste: "粘贴 HTML",
    modeFetch: "通过 URL 获取",
    inputMode: "输入模式",
    htmlLabel: "页面 HTML",
    htmlPlaceholder: "<!doctype html>\n<html>…</html>",
    fetchUrlLabel: "要获取的 URL",
    pageUrlLabel: "页面 URL（用于解析相对链接）",
    keywordLabel: "关键词（可选）",
    keywordPlaceholder: "例如：测速",
    analyze: "分析",
    fetchAndAnalyze: "获取并分析",
    fetching: "获取中…",
    invalidUrl: "请输入有效的 http(s) URL。",
    emptyHtml: "请先粘贴页面的 HTML。",
    fetchFailed: "无法从浏览器获取该页面。大多数网站会阻止跨源读取（CORS），因此浏览器无法收到 HTML。请改为复制页面源代码（例如通过“查看源代码”），并使用“粘贴 HTML”模式。",
    checklist: "检查清单",
    checksPassed: "项检查通过",
    statusPass: "通过",
    statusWarn: "需检查",
    statusFail: "未通过",
    serpTitle: "搜索结果预览（模拟）",
    serpNoUrl: "（未提供页面 URL）",
    serpNoTitle: "（无标题）",
    serpNoDescription: "（无 meta 描述）",
    keywordResult: "关键词",
    occurrences: "次出现",
    density: "密度",
    checkTitle: "标题标签",
    checkDescription: "Meta 描述",
    checkH1: "H1 标题",
    checkH2: "H2 标题",
    checkImages: "图片 alt 属性",
    checkCanonical: "Canonical 链接",
    checkRobots: "Meta robots",
    checkOg: "Open Graph 标签",
    checkTwitter: "Twitter 卡片",
    checkViewport: "Viewport meta",
    checkLang: "HTML lang 属性",
    checkJsonLd: "JSON-LD 结构化数据",
    checkWords: "正文字数",
    checkLinks: "链接（内部 / 外部）",
    missing: "缺失",
    chars: "个字符",
    present: "存在",
    notSet: "未设置",
    imagesValue: "张图片，缺少 alt：",
    internal: "内部",
    external: "外部",
    unresolved: "相对链接（无基准 URL）",
    wordsUnit: "个词",
    note: "这是一份针对常见页面元素的机械检查清单，不是官方评分，也不保证排名。搜索引擎会使用多得多的信号，即使清单全部通过，也不能确保任何排名位置。",
  },
  "zh-Hant": {
    modePaste: "貼上 HTML",
    modeFetch: "透過 URL 取得",
    inputMode: "輸入模式",
    htmlLabel: "頁面 HTML",
    htmlPlaceholder: "<!doctype html>\n<html>…</html>",
    fetchUrlLabel: "要取得的 URL",
    pageUrlLabel: "頁面 URL（用於解析相對連結）",
    keywordLabel: "關鍵字（可選）",
    keywordPlaceholder: "例如：測速",
    analyze: "分析",
    fetchAndAnalyze: "取得並分析",
    fetching: "取得中…",
    invalidUrl: "請輸入有效的 http(s) URL。",
    emptyHtml: "請先貼上頁面的 HTML。",
    fetchFailed: "無法從瀏覽器取得該頁面。大多數網站會阻止跨來源讀取（CORS），因此瀏覽器無法收到 HTML。請改為複製頁面原始碼（例如透過「檢視原始碼」），並使用「貼上 HTML」模式。",
    checklist: "檢查清單",
    checksPassed: "項檢查通過",
    statusPass: "通過",
    statusWarn: "需檢查",
    statusFail: "未通過",
    serpTitle: "搜尋結果預覽（模擬）",
    serpNoUrl: "（未提供頁面 URL）",
    serpNoTitle: "（無標題）",
    serpNoDescription: "（無 meta 描述）",
    keywordResult: "關鍵字",
    occurrences: "次出現",
    density: "密度",
    checkTitle: "標題標籤",
    checkDescription: "Meta 描述",
    checkH1: "H1 標題",
    checkH2: "H2 標題",
    checkImages: "圖片 alt 屬性",
    checkCanonical: "Canonical 連結",
    checkRobots: "Meta robots",
    checkOg: "Open Graph 標籤",
    checkTwitter: "Twitter 卡片",
    checkViewport: "Viewport meta",
    checkLang: "HTML lang 屬性",
    checkJsonLd: "JSON-LD 結構化資料",
    checkWords: "內文字數",
    checkLinks: "連結（內部 / 外部）",
    missing: "缺失",
    chars: "個字元",
    present: "存在",
    notSet: "未設定",
    imagesValue: "張圖片，缺少 alt：",
    internal: "內部",
    external: "外部",
    unresolved: "相對連結（無基準 URL）",
    wordsUnit: "個詞",
    note: "這是一份針對常見頁面元素的機械檢查清單，不是官方評分，也不保證排名。搜尋引擎會使用多得多的訊號，即使清單全部通過，也不能確保任何排名位置。",
  },
  "hi": {
    modePaste: "HTML चिपकाएँ",
    modeFetch: "URL प्राप्त करें",
    inputMode: "इनपुट मोड",
    htmlLabel: "पेज HTML",
    htmlPlaceholder: "<!doctype html>\n<html>…</html>",
    fetchUrlLabel: "प्राप्त करने का URL",
    pageUrlLabel: "पेज URL (सापेक्ष लिंक हल करने के लिए)",
    keywordLabel: "कीवर्ड (वैकल्पिक)",
    keywordPlaceholder: "उदा. स्पीड टेस्ट",
    analyze: "विश्लेषण करें",
    fetchAndAnalyze: "प्राप्त करें और विश्लेषण करें",
    fetching: "प्राप्त किया जा रहा है…",
    invalidUrl: "मान्य http(s) URL दर्ज करें।",
    emptyHtml: "पहले पेज का HTML चिपकाएँ।",
    fetchFailed: "आपके ब्राउज़र से पेज प्राप्त नहीं किया जा सका। अधिकांश साइटें क्रॉस-ऑरिजिन रीड (CORS) ब्लॉक करती हैं, इसलिए ब्राउज़र को HTML कभी नहीं मिलता। इसके बजाय पेज स्रोत कॉपी करें (उदाहरण के लिए View Source से) और HTML चिपकाएँ मोड का उपयोग करें।",
    checklist: "चेकलिस्ट",
    checksPassed: "जाँचें उत्तीर्ण",
    statusPass: "उत्तीर्ण",
    statusWarn: "जाँचें",
    statusFail: "अनुत्तीर्ण",
    serpTitle: "खोज परिणाम पूर्वावलोकन (मॉक)",
    serpNoUrl: "(कोई पेज URL नहीं दिया गया)",
    serpNoTitle: "(कोई शीर्षक नहीं)",
    serpNoDescription: "(कोई meta description नहीं)",
    keywordResult: "कीवर्ड",
    occurrences: "बार आया",
    density: "घनत्व",
    checkTitle: "Title टैग",
    checkDescription: "Meta description",
    checkH1: "H1 शीर्षक",
    checkH2: "H2 शीर्षक",
    checkImages: "इमेज alt विशेषताएँ",
    checkCanonical: "Canonical लिंक",
    checkRobots: "Meta robots",
    checkOg: "Open Graph टैग",
    checkTwitter: "Twitter card",
    checkViewport: "Viewport meta",
    checkLang: "HTML lang विशेषता",
    checkJsonLd: "JSON-LD संरचित डेटा",
    checkWords: "मुख्य पाठ शब्द संख्या",
    checkLinks: "लिंक (आंतरिक / बाहरी)",
    missing: "अनुपस्थित",
    chars: "वर्ण",
    present: "मौजूद",
    notSet: "सेट नहीं",
    imagesValue: "इमेज, alt अनुपस्थित:",
    internal: "आंतरिक",
    external: "बाहरी",
    unresolved: "सापेक्ष (कोई आधार URL नहीं)",
    wordsUnit: "शब्द",
    note: "यह सामान्य ऑन-पेज आइटमों की एक यांत्रिक चेकलिस्ट है, कोई आधिकारिक स्कोर नहीं है और रैंकिंग की गारंटी भी नहीं है। खोज इंजन कई और संकेतों का उपयोग करते हैं, और पूर्ण चेकलिस्ट भी किसी स्थिति की गारंटी नहीं देती।",
  },
  "ar": {
    modePaste: "لصق HTML",
    modeFetch: "جلب URL",
    inputMode: "وضع الإدخال",
    htmlLabel: "HTML الصفحة",
    htmlPlaceholder: "<!doctype html>\n<html>…</html>",
    fetchUrlLabel: "URL المراد جلبه",
    pageUrlLabel: "URL الصفحة (لحل الروابط النسبية)",
    keywordLabel: "الكلمة المفتاحية (اختياري)",
    keywordPlaceholder: "مثال: اختبار السرعة",
    analyze: "تحليل",
    fetchAndAnalyze: "جلب وتحليل",
    fetching: "جارٍ الجلب…",
    invalidUrl: "أدخل URL صالحًا بصيغة http(s).",
    emptyHtml: "الصق HTML الصفحة أولًا.",
    fetchFailed: "تعذّر جلب الصفحة من متصفحك. تحظر معظم المواقع القراءات عبر المصادر (CORS)، لذا لا يصل HTML إلى المتصفح أبدًا. انسخ مصدر الصفحة بدلًا من ذلك (على سبيل المثال عبر عرض المصدر) واستخدم وضع لصق HTML.",
    checklist: "قائمة التحقق",
    checksPassed: "فحصًا ناجحًا",
    statusPass: "ناجح",
    statusWarn: "تحقق",
    statusFail: "فاشل",
    serpTitle: "معاينة نتيجة البحث (نموذج)",
    serpNoUrl: "(لم يُقدَّم URL للصفحة)",
    serpNoTitle: "(بدون عنوان)",
    serpNoDescription: "(بدون meta description)",
    keywordResult: "الكلمة المفتاحية",
    occurrences: "مرات ظهور",
    density: "الكثافة",
    checkTitle: "وسم العنوان",
    checkDescription: "Meta description",
    checkH1: "عنوان H1",
    checkH2: "عناوين H2",
    checkImages: "سمات alt للصور",
    checkCanonical: "رابط Canonical",
    checkRobots: "Meta robots",
    checkOg: "وسوم Open Graph",
    checkTwitter: "بطاقة Twitter",
    checkViewport: "Meta viewport",
    checkLang: "سمة lang في HTML",
    checkJsonLd: "البيانات المنظمة JSON-LD",
    checkWords: "عدد كلمات النص",
    checkLinks: "الروابط (داخلية / خارجية)",
    missing: "مفقود",
    chars: "حرفًا",
    present: "موجود",
    notSet: "غير مُعيَّن",
    imagesValue: "صور، alt مفقود:",
    internal: "داخلية",
    external: "خارجية",
    unresolved: "نسبية (بدون URL أساسي)",
    wordsUnit: "كلمة",
    note: "هذه قائمة تحقق آلية للعناصر الشائعة داخل الصفحة، وليست درجة رسمية ولا ضمانًا للترتيب. تستخدم محركات البحث إشارات أكثر بكثير، وقائمة تحقق كاملة لا تضمن أي مركز.",
  },
  "id": {
    modePaste: "Tempel HTML",
    modeFetch: "Ambil URL",
    inputMode: "Mode masukan",
    htmlLabel: "HTML halaman",
    htmlPlaceholder: "<!doctype html>\n<html>…</html>",
    fetchUrlLabel: "URL yang akan diambil",
    pageUrlLabel: "URL halaman (untuk menyelesaikan tautan relatif)",
    keywordLabel: "Kata kunci (opsional)",
    keywordPlaceholder: "mis. tes kecepatan",
    analyze: "Analisis",
    fetchAndAnalyze: "Ambil dan analisis",
    fetching: "Mengambil…",
    invalidUrl: "Masukkan URL http(s) yang valid.",
    emptyHtml: "Tempel HTML halaman terlebih dahulu.",
    fetchFailed: "Halaman tidak dapat diambil dari browser Anda. Sebagian besar situs memblokir pembacaan lintas origin (CORS), sehingga browser tidak pernah menerima HTML. Salin sumber halaman sebagai gantinya (misalnya melalui Lihat Sumber) dan gunakan mode Tempel HTML.",
    checklist: "Daftar periksa",
    checksPassed: "pemeriksaan lulus",
    statusPass: "Lulus",
    statusWarn: "Periksa",
    statusFail: "Gagal",
    serpTitle: "Pratinjau hasil pencarian (mock)",
    serpNoUrl: "(tidak ada URL halaman)",
    serpNoTitle: "(tidak ada judul)",
    serpNoDescription: "(tidak ada meta description)",
    keywordResult: "Kata kunci",
    occurrences: "kemunculan",
    density: "kepadatan",
    checkTitle: "Tag title",
    checkDescription: "Meta description",
    checkH1: "Heading H1",
    checkH2: "Heading H2",
    checkImages: "Atribut alt gambar",
    checkCanonical: "Tautan canonical",
    checkRobots: "Meta robots",
    checkOg: "Tag Open Graph",
    checkTwitter: "Twitter card",
    checkViewport: "Meta viewport",
    checkLang: "Atribut lang HTML",
    checkJsonLd: "Data terstruktur JSON-LD",
    checkWords: "Jumlah kata isi",
    checkLinks: "Tautan (internal / eksternal)",
    missing: "Tidak ada",
    chars: "karakter",
    present: "Ada",
    notSet: "Tidak diatur",
    imagesValue: "gambar, alt hilang:",
    internal: "internal",
    external: "eksternal",
    unresolved: "relatif (tanpa URL dasar)",
    wordsUnit: "kata",
    note: "Ini adalah daftar periksa mekanis untuk item umum di halaman, bukan skor resmi dan bukan jaminan peringkat. Mesin pencari menggunakan jauh lebih banyak sinyal, dan daftar periksa yang sempurna tidak menjamin posisi apa pun.",
  },
} as const;

type Dict = { [K in keyof (typeof dict)["en"]]: string };
type Status = "pass" | "warn" | "fail";

interface CheckRow {
  id: string;
  label: string;
  status: Status;
  value: string;
}

interface Analysis {
  checks: CheckRow[];
  passed: number;
  total: number;
  serpTitle: string;
  serpUrl: string;
  serpDescription: string;
  keyword: string;
  keywordCount: number | null;
  keywordDensity: number | null;
}

function analyzeHtml(html: string, pageUrl: string, keyword: string, s: Dict): Analysis {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const checks: CheckRow[] = [];
  const add = (id: string, label: string, status: Status, value: string) =>
    checks.push({ id, label, status, value });

  const title = doc.querySelector("title")?.textContent?.trim() ?? "";
  add(
    "title",
    s.checkTitle,
    title === "" ? "fail" : title.length < 30 || title.length > 60 ? "warn" : "pass",
    title === "" ? s.missing : `"${title}" (${title.length} ${s.chars})`,
  );

  const metaDesc =
    doc.querySelector('meta[name="description"]')?.getAttribute("content")?.trim() ?? "";
  add(
    "description",
    s.checkDescription,
    metaDesc === "" ? "fail" : metaDesc.length < 70 || metaDesc.length > 160 ? "warn" : "pass",
    metaDesc === "" ? s.missing : `${metaDesc.length} ${s.chars}`,
  );

  const h1Count = doc.querySelectorAll("h1").length;
  add("h1", s.checkH1, h1Count === 1 ? "pass" : h1Count === 0 ? "fail" : "warn", String(h1Count));

  const h2Count = doc.querySelectorAll("h2").length;
  add("h2", s.checkH2, h2Count >= 1 ? "pass" : "warn", String(h2Count));

  const images = doc.querySelectorAll("img");
  const missingAlt = [...images].filter((img) => !img.hasAttribute("alt")).length;
  add(
    "images",
    s.checkImages,
    images.length === 0
      ? "warn"
      : missingAlt === 0
        ? "pass"
        : missingAlt === images.length
          ? "fail"
          : "warn",
    `${images.length} ${s.imagesValue} ${missingAlt}`,
  );

  const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? "";
  add("canonical", s.checkCanonical, canonical ? "pass" : "warn", canonical || s.notSet);

  const robots = doc.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "";
  add("robots", s.checkRobots, robots ? "pass" : "warn", robots || s.notSet);

  const ogProps = ["title", "description", "image"] as const;
  const ogPresent = ogProps.filter((p) =>
    doc.querySelector(`meta[property="og:${p}"]`),
  ).length;
  add(
    "og",
    s.checkOg,
    ogPresent === 3 ? "pass" : ogPresent === 0 ? "fail" : "warn",
    `${ogPresent} / 3 (og:title, og:description, og:image)`,
  );

  const twitterCard = doc.querySelector('meta[name="twitter:card"]')?.getAttribute("content") ?? "";
  add("twitter", s.checkTwitter, twitterCard ? "pass" : "warn", twitterCard || s.notSet);

  add(
    "viewport",
    s.checkViewport,
    doc.querySelector('meta[name="viewport"]') ? "pass" : "fail",
    doc.querySelector('meta[name="viewport"]') ? s.present : s.missing,
  );

  const lang = doc.documentElement.getAttribute("lang") ?? "";
  add("lang", s.checkLang, lang ? "pass" : "warn", lang || s.notSet);

  const jsonLdCount = doc.querySelectorAll('script[type="application/ld+json"]').length;
  add("jsonld", s.checkJsonLd, jsonLdCount >= 1 ? "pass" : "warn", String(jsonLdCount));

  // Body text with script/style/noscript/template content removed.
  const bodyClone = doc.body ? (doc.body.cloneNode(true) as HTMLElement) : null;
  bodyClone?.querySelectorAll("script, style, noscript, template").forEach((el) => el.remove());
  const text = (bodyClone?.textContent ?? "").replace(/\s+/g, " ").trim();
  const wordCount = text === "" ? 0 : text.split(" ").length;
  add("words", s.checkWords, wordCount >= 300 ? "pass" : "warn", `${wordCount} ${s.wordsUnit}`);

  // Link counts. Relative links need the page URL as the resolution base.
  let base: URL | null = null;
  if (pageUrl.trim()) {
    try {
      base = new URL(pageUrl.trim());
    } catch {
      base = null;
    }
  }
  let internal = 0;
  let external = 0;
  let unresolved = 0;
  for (const a of doc.querySelectorAll("a[href]")) {
    const href = (a.getAttribute("href") ?? "").trim();
    if (
      href === "" ||
      href.startsWith("#") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      href.startsWith("javascript:")
    ) {
      continue;
    }
    if (base) {
      try {
        const u = new URL(href, base);
        if (u.protocol !== "http:" && u.protocol !== "https:") continue;
        if (u.hostname === base.hostname) internal++;
        else external++;
      } catch {
        unresolved++;
      }
    } else if (/^https?:\/\//i.test(href)) {
      external++;
    } else {
      unresolved++;
    }
  }
  const linkTotal = internal + external + unresolved;
  add(
    "links",
    s.checkLinks,
    linkTotal > 0 ? "pass" : "warn",
    `${s.internal} ${internal} / ${s.external} ${external}` +
      (unresolved > 0 ? ` / ${s.unresolved} ${unresolved}` : ""),
  );

  // Keyword density over the same extracted body text.
  const kw = keyword.trim();
  let keywordCount: number | null = null;
  let keywordDensity: number | null = null;
  if (kw) {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matches = text.match(new RegExp(escaped, "gi"));
    keywordCount = matches ? matches.length : 0;
    keywordDensity = wordCount > 0 ? (keywordCount / wordCount) * 100 : 0;
  }

  return {
    checks,
    passed: checks.filter((c) => c.status === "pass").length,
    total: checks.length,
    serpTitle: title,
    serpUrl: pageUrl.trim(),
    serpDescription: metaDesc || text.slice(0, 160),
    keyword: kw,
    keywordCount,
    keywordDensity,
  };
}

const STATUS_COLOR: Record<Status, string> = {
  pass: "#1a7f37",
  warn: "#b58900",
  fail: "#cf222e",
};

export default function SeoTools({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [mode, setMode] = useState<"paste" | "fetch">("paste");
  const [html, setHtml] = usePersistentState("seo-tools", "input", "", { backend: "session" });
  const [fetchUrl, setFetchUrl] = usePersistentState("seo-tools", "fetch-url", "", { backend: "session" });
  const [pageUrl, setPageUrl] = usePersistentState("seo-tools", "page-url", "", { backend: "session" });
  const [keyword, setKeyword] = usePersistentState("seo-tools", "keyword", "", { backend: "session" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);

  const statusLabel = (status: Status): string =>
    status === "pass" ? s.statusPass : status === "warn" ? s.statusWarn : s.statusFail;

  const onAnalyzePaste = () => {
    if (html.trim() === "") {
      setError(s.emptyHtml);
      setAnalysis(null);
      return;
    }
    setError(null);
    setAnalysis(analyzeHtml(html, pageUrl, keyword, s));
  };

  const onFetchAnalyze = async () => {
    const raw = fetchUrl.trim();
    let url: URL;
    try {
      url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
      if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("scheme");
    } catch {
      setError(s.invalidUrl);
      setAnalysis(null);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(url.toString());
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const fetched = await response.text();
      setHtml(fetched);
      const effectivePageUrl = pageUrl.trim() === "" ? url.toString() : pageUrl;
      if (pageUrl.trim() === "") setPageUrl(url.toString());
      setAnalysis(analyzeHtml(fetched, effectivePageUrl, keyword, s));
    } catch {
      setError(s.fetchFailed);
      setAnalysis(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="yt-segmented" role="tablist" aria-label={s.inputMode}>
        <button
          type="button"
          onClick={() => setMode("paste")}
          aria-pressed={mode === "paste"}
        >
          {s.modePaste}
        </button>
        <button
          type="button"
          onClick={() => setMode("fetch")}
          aria-pressed={mode === "fetch"}
        >
          {s.modeFetch}
        </button>
      </div>

      {mode === "fetch" && (
        <div>
          <label className="yt-label" htmlFor="seo-fetch-url">
            {s.fetchUrlLabel}
          </label>
          <input
            id="seo-fetch-url"
            className="yt-input"
            type="text"
            value={fetchUrl}
            onChange={(e) => setFetchUrl(e.target.value)}
            placeholder="https://example.com/page"
            spellCheck={false}
            style={{ width: "100%" }}
          />
        </div>
      )}

      {mode === "paste" && (
        <div>
          <label className="yt-label" htmlFor="seo-html">
            {s.htmlLabel}
          </label>
          <textarea
            id="seo-html"
            className="yt-textarea yt-code"
            rows={10}
            value={html}
            onChange={(e) => setHtml(e.target.value)}
            placeholder={s.htmlPlaceholder}
            spellCheck={false}
          />
        </div>
      )}

      <div className="yt-row" style={{ flexWrap: "wrap", alignItems: "end" }}>
        <div style={{ flex: "1 1 320px" }}>
          <label className="yt-label" htmlFor="seo-page-url">
            {s.pageUrlLabel}
          </label>
          <input
            id="seo-page-url"
            className="yt-input"
            type="text"
            value={pageUrl}
            onChange={(e) => setPageUrl(e.target.value)}
            placeholder="https://example.com/page"
            spellCheck={false}
            style={{ width: "100%" }}
          />
        </div>
        <div style={{ flex: "1 1 200px" }}>
          <label className="yt-label" htmlFor="seo-keyword">
            {s.keywordLabel}
          </label>
          <input
            id="seo-keyword"
            className="yt-input"
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder={s.keywordPlaceholder}
            style={{ width: "100%" }}
          />
        </div>
        {mode === "paste" ? (
          <button type="button" className="yt-btn yt-btn-primary" onClick={onAnalyzePaste}>
            {s.analyze}
          </button>
        ) : (
          <button
            type="button"
            className="yt-btn yt-btn-primary"
            onClick={onFetchAnalyze}
            disabled={busy}
          >
            {busy ? s.fetching : s.fetchAndAnalyze}
          </button>
        )}
      </div>

      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}

      {analysis && (
        <div>
          <h3>
            {s.checklist}: {analysis.passed} / {analysis.total} {s.checksPassed}
          </h3>
          <table className="yt-table">
            <tbody>
              {analysis.checks.map((check) => (
                <tr key={check.id}>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <span
                      aria-hidden="true"
                      style={{ color: STATUS_COLOR[check.status], marginRight: "0.4em" }}
                    >
                      ●
                    </span>
                    {statusLabel(check.status)}
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>{check.label}</td>
                  <td style={{ wordBreak: "break-word" }}>{check.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="yt-muted">{s.note}</p>

          {analysis.keywordCount !== null && (
            <p role="status">
              {s.keywordResult}: “{analysis.keyword}” — {analysis.keywordCount}{" "}
              {s.occurrences} / {s.density} {analysis.keywordDensity?.toFixed(2)}%
            </p>
          )}

          <h3>{s.serpTitle}</h3>
          <div
            className="yt-card"
            style={{ background: "#fff", maxWidth: "640px", padding: "16px 20px" }}
          >
            <div style={{ color: "#202124", fontSize: "14px", wordBreak: "break-all" }}>
              {analysis.serpUrl || s.serpNoUrl}
            </div>
            <div style={{ color: "#1a0dab", fontSize: "20px", lineHeight: 1.3, margin: "2px 0" }}>
              {analysis.serpTitle || s.serpNoTitle}
            </div>
            <div style={{ color: "#4d5156", fontSize: "14px", lineHeight: 1.5 }}>
              {analysis.serpDescription || s.serpNoDescription}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
