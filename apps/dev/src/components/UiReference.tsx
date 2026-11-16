import { useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";

const dict = {
  en: {
    search: "Search",
    searchPlaceholder: "Search by name or description…",
    htmlTab: "HTML elements",
    cssTab: "CSS properties",
    name: "Name",
    syntax: "Syntax / values",
    description: "Description",
    noResults: "No entries match your search.",
    count: "entries",
    refType: "Reference type",
  },
  ja: {
    search: "検索",
    searchPlaceholder: "名前や説明で検索…",
    htmlTab: "HTML要素",
    cssTab: "CSSプロパティ",
    name: "名前",
    syntax: "構文・値",
    description: "説明",
    noResults: "検索に一致する項目がありません。",
    count: "件",
    refType: "リファレンスの種類",
  },
  es: {
    search: "Buscar",
    searchPlaceholder: "Buscar por nombre o descripción…",
    htmlTab: "Elementos HTML",
    cssTab: "Propiedades CSS",
    name: "Nombre",
    syntax: "Sintaxis / valores",
    description: "Descripción",
    noResults: "Ninguna entrada coincide con tu búsqueda.",
    count: "entradas",
    refType: "Tipo de referencia",
  },
  fr: {
    search: "Rechercher",
    searchPlaceholder: "Rechercher par nom ou description…",
    htmlTab: "Éléments HTML",
    cssTab: "Propriétés CSS",
    name: "Nom",
    syntax: "Syntaxe / valeurs",
    description: "Description",
    noResults: "Aucune entrée ne correspond à votre recherche.",
    count: "entrées",
    refType: "Type de référence",
  },
  de: {
    search: "Suche",
    searchPlaceholder: "Nach Name oder Beschreibung suchen…",
    htmlTab: "HTML-Elemente",
    cssTab: "CSS-Eigenschaften",
    name: "Name",
    syntax: "Syntax / Werte",
    description: "Beschreibung",
    noResults: "Keine Einträge entsprechen Ihrer Suche.",
    count: "Einträge",
    refType: "Referenztyp",
  },
  "pt-BR": {
    search: "Pesquisar",
    searchPlaceholder: "Pesquisar por nome ou descrição…",
    htmlTab: "Elementos HTML",
    cssTab: "Propriedades CSS",
    name: "Nome",
    syntax: "Sintaxe / valores",
    description: "Descrição",
    noResults: "Nenhuma entrada corresponde à sua pesquisa.",
    count: "entradas",
    refType: "Tipo de referência",
  },
  ko: {
    search: "검색",
    searchPlaceholder: "이름이나 설명으로 검색…",
    htmlTab: "HTML 요소",
    cssTab: "CSS 속성",
    name: "이름",
    syntax: "구문 / 값",
    description: "설명",
    noResults: "검색과 일치하는 항목이 없습니다.",
    count: "개",
    refType: "참조 유형",
  },
  "zh-Hans": {
    search: "搜索",
    searchPlaceholder: "按名称或说明搜索…",
    htmlTab: "HTML 元素",
    cssTab: "CSS 属性",
    name: "名称",
    syntax: "语法 / 值",
    description: "说明",
    noResults: "没有条目与您的搜索匹配。",
    count: "条",
    refType: "参考类型",
  },
  "zh-Hant": {
    search: "搜尋",
    searchPlaceholder: "按名稱或說明搜尋…",
    htmlTab: "HTML 元素",
    cssTab: "CSS 屬性",
    name: "名稱",
    syntax: "語法 / 值",
    description: "說明",
    noResults: "沒有條目與您的搜尋相符。",
    count: "筆",
    refType: "參考類型",
  },
  hi: {
    search: "खोजें",
    searchPlaceholder: "नाम या विवरण से खोजें…",
    htmlTab: "HTML तत्व",
    cssTab: "CSS गुण",
    name: "नाम",
    syntax: "सिंटैक्स / मान",
    description: "विवरण",
    noResults: "कोई प्रविष्टि आपकी खोज से मेल नहीं खाती।",
    count: "प्रविष्टियाँ",
    refType: "संदर्भ प्रकार",
  },
  ar: {
    search: "بحث",
    searchPlaceholder: "ابحث بالاسم أو الوصف…",
    htmlTab: "عناصر HTML",
    cssTab: "خصائص CSS",
    name: "الاسم",
    syntax: "البنية / القيم",
    description: "الوصف",
    noResults: "لا توجد إدخالات مطابقة لبحثك.",
    count: "إدخالات",
    refType: "نوع المرجع",
  },
  id: {
    search: "Cari",
    searchPlaceholder: "Cari berdasarkan nama atau deskripsi…",
    htmlTab: "Elemen HTML",
    cssTab: "Properti CSS",
    name: "Nama",
    syntax: "Sintaks / nilai",
    description: "Deskripsi",
    noResults: "Tidak ada entri yang cocok dengan pencarian Anda.",
    count: "entri",
    refType: "Jenis referensi",
  },
} as const;

type LocalizedText = Record<Locale, string>;

interface HtmlEntry {
  name: string;
  desc: LocalizedText;
}

interface CssEntry {
  name: string;
  syntax: string;
  desc: LocalizedText;
}

const HTML_ENTRIES: HtmlEntry[] = [
  { name: "html", desc: { en: "Root element of an HTML document.", ja: "HTML文書のルート要素。", es: "Elemento raíz de un documento HTML.", fr: "Élément racine d'un document HTML.", de: "Wurzelelement eines HTML-Dokuments.", "pt-BR": "Elemento raiz de um documento HTML.", ko: "HTML 문서의 루트 요소.", "zh-Hans": "HTML 文档的根元素。", "zh-Hant": "HTML 文件的根元素。", hi: "HTML दस्तावेज़ का रूट तत्व।", ar: "العنصر الجذر لمستند HTML.", id: "Elemen akar dari dokumen HTML." } },
  { name: "head", desc: { en: "Container for document metadata not shown on the page.", ja: "ページに表示されない文書のメタデータを入れる。", es: "Contenedor de los metadatos del documento que no se muestran en la página.", fr: "Conteneur des métadonnées du document, non affichées sur la page.", de: "Container für Dokument-Metadaten, die nicht auf der Seite angezeigt werden.", "pt-BR": "Contêiner para metadados do documento que não são exibidos na página.", ko: "페이지에 표시되지 않는 문서 메타데이터를 담는 요소.", "zh-Hans": "存放不在页面上显示的文档元数据的容器。", "zh-Hant": "存放不在頁面上顯示的文件中繼資料的容器。", hi: "दस्तावेज़ मेटाडेटा का कंटेनर जो पेज पर नहीं दिखता।", ar: "حاوية لبيانات المستند الوصفية التي لا تظهر على الصفحة.", id: "Wadah untuk metadata dokumen yang tidak ditampilkan di halaman." } },
  { name: "title", desc: { en: "Document title shown in the browser tab and search results.", ja: "ブラウザのタブや検索結果に表示される文書タイトル。", es: "Título del documento que se muestra en la pestaña del navegador y en los resultados de búsqueda.", fr: "Titre du document affiché dans l'onglet du navigateur et les résultats de recherche.", de: "Dokumenttitel, der im Browser-Tab und in Suchergebnissen angezeigt wird.", "pt-BR": "Título do documento exibido na guia do navegador e nos resultados de pesquisa.", ko: "브라우저 탭과 검색 결과에 표시되는 문서 제목.", "zh-Hans": "显示在浏览器选项卡和搜索结果中的文档标题。", "zh-Hant": "顯示在瀏覽器分頁和搜尋結果中的文件標題。", hi: "दस्तावेज़ का शीर्षक जो ब्राउज़र टैब और खोज परिणामों में दिखता है।", ar: "عنوان المستند الذي يظهر في علامة تبويب المتصفح ونتائج البحث.", id: "Judul dokumen yang ditampilkan di tab browser dan hasil pencarian." } },
  { name: "meta", desc: { en: "Metadata such as charset, viewport and description.", ja: "文字コード、ビューポート、説明文などのメタデータ。", es: "Metadatos como el juego de caracteres, la ventana gráfica y la descripción.", fr: "Métadonnées telles que le jeu de caractères, le viewport et la description.", de: "Metadaten wie Zeichensatz, Viewport und Beschreibung.", "pt-BR": "Metadados como charset, viewport e descrição.", ko: "문자 인코딩, 뷰포트, 설명 등의 메타데이터.", "zh-Hans": "字符集、视口和说明等元数据。", "zh-Hant": "字元集、視口和說明等中繼資料。", hi: "मेटाडेटा जैसे charset, व्यूपोर्ट और विवरण।", ar: "بيانات وصفية مثل مجموعة الأحرف وإطار العرض والوصف.", id: "Metadata seperti charset, viewport, dan deskripsi." } },
  { name: "link", desc: { en: "Links an external resource such as a stylesheet.", ja: "スタイルシートなど外部リソースを関連付ける。", es: "Vincula un recurso externo, como una hoja de estilos.", fr: "Lie une ressource externe telle qu'une feuille de style.", de: "Verknüpft eine externe Ressource wie ein Stylesheet.", "pt-BR": "Vincula um recurso externo, como uma folha de estilo.", ko: "스타일시트 같은 외부 리소스를 연결한다.", "zh-Hans": "链接样式表等外部资源。", "zh-Hant": "連結樣式表等外部資源。", hi: "स्टाइलशीट जैसे बाहरी संसाधन को जोड़ता है।", ar: "يربط موردًا خارجيًا مثل ورقة الأنماط.", id: "Menautkan sumber daya eksternal seperti stylesheet." } },
  { name: "style", desc: { en: "Embeds CSS inside the document.", ja: "文書内にCSSを埋め込む。", es: "Incrusta CSS dentro del documento.", fr: "Intègre du CSS dans le document.", de: "Bettet CSS in das Dokument ein.", "pt-BR": "Incorpora CSS dentro do documento.", ko: "문서 안에 CSS를 삽입한다.", "zh-Hans": "在文档内嵌入 CSS。", "zh-Hant": "在文件內嵌入 CSS。", hi: "दस्तावेज़ के अंदर CSS एम्बेड करता है।", ar: "يضمّن CSS داخل المستند.", id: "Menyematkan CSS di dalam dokumen." } },
  { name: "script", desc: { en: "Embeds or loads executable JavaScript.", ja: "JavaScriptを埋め込む、または読み込む。", es: "Incrusta o carga JavaScript ejecutable.", fr: "Intègre ou charge du JavaScript exécutable.", de: "Bettet ausführbares JavaScript ein oder lädt es.", "pt-BR": "Incorpora ou carrega JavaScript executável.", ko: "실행 가능한 JavaScript를 삽입하거나 불러온다.", "zh-Hans": "嵌入或加载可执行的 JavaScript。", "zh-Hant": "嵌入或載入可執行的 JavaScript。", hi: "निष्पादन योग्य JavaScript एम्बेड या लोड करता है।", ar: "يضمّن JavaScript قابلًا للتنفيذ أو يحمّله.", id: "Menyematkan atau memuat JavaScript yang dapat dieksekusi." } },
  { name: "body", desc: { en: "The visible content of the document.", ja: "文書の表示される本体。", es: "El contenido visible del documento.", fr: "Le contenu visible du document.", de: "Der sichtbare Inhalt des Dokuments.", "pt-BR": "O conteúdo visível do documento.", ko: "문서의 표시되는 본문.", "zh-Hans": "文档中可见的内容。", "zh-Hant": "文件中可見的內容。", hi: "दस्तावेज़ की दृश्यमान सामग्री।", ar: "المحتوى المرئي للمستند.", id: "Konten dokumen yang terlihat." } },
  { name: "header", desc: { en: "Introductory content or navigation for a page or section.", ja: "ページやセクションの導入部やナビゲーション。", es: "Contenido introductorio o navegación de una página o sección.", fr: "Contenu d'introduction ou navigation d'une page ou d'une section.", de: "Einleitender Inhalt oder Navigation für eine Seite oder einen Abschnitt.", "pt-BR": "Conteúdo introdutório ou navegação de uma página ou seção.", ko: "페이지나 섹션의 도입부 또는 내비게이션.", "zh-Hans": "页面或章节的介绍性内容或导航。", "zh-Hant": "頁面或章節的介紹性內容或導覽。", hi: "किसी पेज या अनुभाग की परिचयात्मक सामग्री या नेविगेशन।", ar: "محتوى تمهيدي أو تنقل لصفحة أو قسم.", id: "Konten pengantar atau navigasi untuk halaman atau bagian." } },
  { name: "nav", desc: { en: "A section of navigation links.", ja: "ナビゲーションリンクのまとまり。", es: "Una sección de enlaces de navegación.", fr: "Une section de liens de navigation.", de: "Ein Abschnitt mit Navigationslinks.", "pt-BR": "Uma seção de links de navegação.", ko: "내비게이션 링크들의 모음.", "zh-Hans": "一组导航链接。", "zh-Hant": "一組導覽連結。", hi: "नेविगेशन लिंक का एक अनुभाग।", ar: "قسم من روابط التنقل.", id: "Bagian berisi tautan navigasi." } },
  { name: "main", desc: { en: "The dominant content of the document; one per page.", ja: "文書の主要コンテンツ。1ページに1つ。", es: "El contenido principal del documento; uno por página.", fr: "Le contenu principal du document ; un seul par page.", de: "Der Hauptinhalt des Dokuments; einer pro Seite.", "pt-BR": "O conteúdo principal do documento; um por página.", ko: "문서의 주요 콘텐츠. 페이지당 하나.", "zh-Hans": "文档的主要内容；每页只有一个。", "zh-Hant": "文件的主要內容；每頁只有一個。", hi: "दस्तावेज़ की मुख्य सामग्री; प्रति पेज एक।", ar: "المحتوى الرئيسي للمستند؛ واحد في كل صفحة.", id: "Konten utama dokumen; satu per halaman." } },
  { name: "section", desc: { en: "A thematic grouping of content, usually with a heading.", ja: "見出しを伴うテーマ単位のまとまり。", es: "Una agrupación temática de contenido, normalmente con un encabezado.", fr: "Un regroupement thématique de contenu, généralement avec un titre.", de: "Eine thematische Gruppierung von Inhalten, meist mit Überschrift.", "pt-BR": "Um agrupamento temático de conteúdo, geralmente com um título.", ko: "보통 제목을 동반하는 주제별 콘텐츠 그룹.", "zh-Hans": "按主题分组的内容，通常带有标题。", "zh-Hant": "按主題分組的內容，通常帶有標題。", hi: "सामग्री का विषयगत समूह, आमतौर पर शीर्षक के साथ।", ar: "تجميع موضوعي للمحتوى، عادةً مع عنوان.", id: "Pengelompokan konten bertema, biasanya dengan judul." } },
  { name: "article", desc: { en: "Self-contained content that can stand alone, like a blog post.", ja: "記事など単独で成立するコンテンツ。", es: "Contenido autónomo que puede existir por sí solo, como una entrada de blog.", fr: "Contenu autonome pouvant exister seul, comme un article de blog.", de: "Eigenständiger Inhalt, der für sich stehen kann, wie ein Blogbeitrag.", "pt-BR": "Conteúdo independente que pode existir sozinho, como um post de blog.", ko: "블로그 글처럼 단독으로 성립하는 콘텐츠.", "zh-Hans": "可独立存在的内容，例如博客文章。", "zh-Hant": "可獨立存在的內容，例如部落格文章。", hi: "स्वतंत्र सामग्री जो अकेले खड़ी हो सकती है, जैसे ब्लॉग पोस्ट।", ar: "محتوى قائم بذاته يمكن أن يوجد بمفرده، مثل مقال مدونة.", id: "Konten mandiri yang dapat berdiri sendiri, seperti postingan blog." } },
  { name: "aside", desc: { en: "Content tangentially related to the main content, like a sidebar.", ja: "サイドバーなど本文に間接的に関係する内容。", es: "Contenido relacionado tangencialmente con el contenido principal, como una barra lateral.", fr: "Contenu indirectement lié au contenu principal, comme une barre latérale.", de: "Inhalt, der nur indirekt mit dem Hauptinhalt zusammenhängt, wie eine Seitenleiste.", "pt-BR": "Conteúdo relacionado indiretamente ao conteúdo principal, como uma barra lateral.", ko: "사이드바처럼 본문과 간접적으로 관련된 내용.", "zh-Hans": "与主要内容间接相关的内容，例如侧边栏。", "zh-Hant": "與主要內容間接相關的內容，例如側邊欄。", hi: "मुख्य सामग्री से अप्रत्यक्ष रूप से जुड़ी सामग्री, जैसे साइडबार।", ar: "محتوى ذو صلة غير مباشرة بالمحتوى الرئيسي، مثل الشريط الجانبي.", id: "Konten yang berhubungan secara tidak langsung dengan konten utama, seperti sidebar." } },
  { name: "footer", desc: { en: "Footer for a page or section, often with copyright info.", ja: "ページやセクションのフッター。", es: "Pie de página de una página o sección, a menudo con información de derechos de autor.", fr: "Pied de page d'une page ou d'une section, souvent avec les informations de copyright.", de: "Fußbereich einer Seite oder eines Abschnitts, oft mit Copyright-Angaben.", "pt-BR": "Rodapé de uma página ou seção, geralmente com informações de direitos autorais.", ko: "페이지나 섹션의 푸터. 주로 저작권 정보 포함.", "zh-Hans": "页面或章节的页脚，通常包含版权信息。", "zh-Hant": "頁面或章節的頁尾，通常包含版權資訊。", hi: "किसी पेज या अनुभाग का फ़ुटर, अक्सर कॉपीराइट जानकारी के साथ।", ar: "تذييل لصفحة أو قسم، غالبًا مع معلومات حقوق النشر.", id: "Footer untuk halaman atau bagian, sering berisi info hak cipta." } },
  { name: "h1–h6", desc: { en: "Headings, level 1 (most important) through level 6.", ja: "見出し。レベル1が最重要でレベル6まで。", es: "Encabezados, del nivel 1 (el más importante) al nivel 6.", fr: "Titres, du niveau 1 (le plus important) au niveau 6.", de: "Überschriften, Ebene 1 (wichtigste) bis Ebene 6.", "pt-BR": "Títulos, do nível 1 (mais importante) ao nível 6.", ko: "제목. 레벨 1이 가장 중요하고 레벨 6까지.", "zh-Hans": "标题，级别 1（最重要）到级别 6。", "zh-Hant": "標題，層級 1（最重要）到層級 6。", hi: "शीर्षक, स्तर 1 (सबसे महत्वपूर्ण) से स्तर 6 तक।", ar: "العناوين، من المستوى 1 (الأهم) إلى المستوى 6.", id: "Judul, level 1 (paling penting) hingga level 6." } },
  { name: "p", desc: { en: "A paragraph of text.", ja: "テキストの段落。", es: "Un párrafo de texto.", fr: "Un paragraphe de texte.", de: "Ein Textabsatz.", "pt-BR": "Um parágrafo de texto.", ko: "텍스트 단락.", "zh-Hans": "一段文本。", "zh-Hant": "一段文字。", hi: "टेक्स्ट का एक पैराग्राफ़।", ar: "فقرة من النص.", id: "Sebuah paragraf teks." } },
  { name: "a", desc: { en: "A hyperlink to another page, file or anchor.", ja: "他ページやアンカーへのハイパーリンク。", es: "Un hipervínculo a otra página, archivo o ancla.", fr: "Un lien hypertexte vers une autre page, un fichier ou une ancre.", de: "Ein Hyperlink zu einer anderen Seite, Datei oder einem Anker.", "pt-BR": "Um hiperlink para outra página, arquivo ou âncora.", ko: "다른 페이지, 파일 또는 앵커로의 하이퍼링크.", "zh-Hans": "指向另一个页面、文件或锚点的超链接。", "zh-Hant": "指向另一個頁面、檔案或錨點的超連結。", hi: "किसी अन्य पेज, फ़ाइल या एंकर का हाइपरलिंक।", ar: "ارتباط تشعبي إلى صفحة أو ملف أو مرساة أخرى.", id: "Hiperlink ke halaman, file, atau jangkar lain." } },
  { name: "strong", desc: { en: "Important text, typically rendered bold.", ja: "重要なテキスト。通常は太字で表示。", es: "Texto importante, que suele mostrarse en negrita.", fr: "Texte important, généralement affiché en gras.", de: "Wichtiger Text, typischerweise fett dargestellt.", "pt-BR": "Texto importante, geralmente exibido em negrito.", ko: "중요한 텍스트. 보통 굵게 표시된다.", "zh-Hans": "重要的文本，通常以粗体显示。", "zh-Hant": "重要的文字，通常以粗體顯示。", hi: "महत्वपूर्ण टेक्स्ट, आमतौर पर बोल्ड में दिखता है।", ar: "نص مهم، يظهر عادةً بخط عريض.", id: "Teks penting, biasanya ditampilkan tebal." } },
  { name: "em", desc: { en: "Emphasized text, typically rendered italic.", ja: "強調するテキスト。通常は斜体で表示。", es: "Texto enfatizado, que suele mostrarse en cursiva.", fr: "Texte mis en valeur, généralement affiché en italique.", de: "Hervorgehobener Text, typischerweise kursiv dargestellt.", "pt-BR": "Texto enfatizado, geralmente exibido em itálico.", ko: "강조하는 텍스트. 보통 기울임꼴로 표시된다.", "zh-Hans": "强调的文本，通常以斜体显示。", "zh-Hant": "強調的文字，通常以斜體顯示。", hi: "ज़ोर दिया गया टेक्स्ट, आमतौर पर इटैलिक में दिखता है।", ar: "نص مؤكَّد، يظهر عادةً بخط مائل.", id: "Teks yang ditekankan, biasanya ditampilkan miring." } },
  { name: "small", desc: { en: "Side comments and small print.", ja: "注記などの小さな文字。", es: "Comentarios secundarios y letra pequeña.", fr: "Commentaires secondaires et petits caractères.", de: "Nebenbemerkungen und Kleingedrucktes.", "pt-BR": "Comentários secundários e letras miúdas.", ko: "주석 등의 작은 글자.", "zh-Hans": "旁注和细则小字。", "zh-Hant": "旁註和細則小字。", hi: "पार्श्व टिप्पणियाँ और छोटा प्रिंट।", ar: "تعليقات جانبية ونص صغير.", id: "Komentar sampingan dan tulisan kecil." } },
  { name: "code", desc: { en: "A short fragment of computer code, in monospace.", ja: "短いコード片。等幅フォントで表示。", es: "Un fragmento corto de código, en fuente monoespaciada.", fr: "Un court fragment de code, en police à chasse fixe.", de: "Ein kurzes Codefragment, in Monospace-Schrift.", "pt-BR": "Um pequeno fragmento de código, em fonte monoespaçada.", ko: "짧은 코드 조각. 고정폭 글꼴로 표시된다.", "zh-Hans": "一小段计算机代码，以等宽字体显示。", "zh-Hant": "一小段電腦程式碼，以等寬字型顯示。", hi: "कंप्यूटर कोड का एक छोटा टुकड़ा, मोनोस्पेस में।", ar: "مقطع قصير من التعليمات البرمجية، بخط أحادي المسافة.", id: "Potongan pendek kode komputer, dalam font monospace." } },
  { name: "pre", desc: { en: "Preformatted text; whitespace and line breaks are preserved.", ja: "整形済みテキスト。空白や改行がそのまま保持される。", es: "Texto preformateado; se conservan los espacios y los saltos de línea.", fr: "Texte préformaté ; les espaces et les sauts de ligne sont conservés.", de: "Vorformatierter Text; Leerzeichen und Zeilenumbrüche bleiben erhalten.", "pt-BR": "Texto pré-formatado; espaços e quebras de linha são preservados.", ko: "미리 서식이 지정된 텍스트. 공백과 줄바꿈이 그대로 유지된다.", "zh-Hans": "预格式化文本；空白和换行会被保留。", "zh-Hant": "預先格式化的文字；空白和換行會被保留。", hi: "पूर्व-स्वरूपित टेक्स्ट; रिक्त स्थान और पंक्ति विराम सुरक्षित रहते हैं।", ar: "نص منسق مسبقًا؛ تُحفظ المسافات وفواصل الأسطر.", id: "Teks terformat sebelumnya; spasi dan jeda baris dipertahankan." } },
  { name: "blockquote", desc: { en: "A section quoted from another source.", ja: "他からの引用ブロック。", es: "Una sección citada de otra fuente.", fr: "Une section citée d'une autre source.", de: "Ein aus einer anderen Quelle zitierter Abschnitt.", "pt-BR": "Uma seção citada de outra fonte.", ko: "다른 출처에서 인용한 블록.", "zh-Hans": "引用自其他来源的内容块。", "zh-Hant": "引用自其他來源的內容區塊。", hi: "किसी अन्य स्रोत से उद्धृत अनुभाग।", ar: "قسم مقتبس من مصدر آخر.", id: "Bagian yang dikutip dari sumber lain." } },
  { name: "hr", desc: { en: "A thematic break, rendered as a horizontal rule.", ja: "話題の区切り。水平線として表示。", es: "Un corte temático, representado como una línea horizontal.", fr: "Une rupture thématique, affichée comme une ligne horizontale.", de: "Ein thematischer Umbruch, als horizontale Linie dargestellt.", "pt-BR": "Uma quebra temática, exibida como uma linha horizontal.", ko: "주제의 구분. 수평선으로 표시된다.", "zh-Hans": "主题分隔，以水平线显示。", "zh-Hant": "主題分隔，以水平線顯示。", hi: "विषयगत विराम, क्षैतिज रेखा के रूप में दिखता है।", ar: "فاصل موضوعي، يظهر كخط أفقي.", id: "Pemisah tema, ditampilkan sebagai garis horizontal." } },
  { name: "br", desc: { en: "A single line break.", ja: "改行。", es: "Un único salto de línea.", fr: "Un simple saut de ligne.", de: "Ein einzelner Zeilenumbruch.", "pt-BR": "Uma única quebra de linha.", ko: "줄바꿈.", "zh-Hans": "换行。", "zh-Hant": "換行。", hi: "एकल पंक्ति विराम।", ar: "فاصل سطر واحد.", id: "Satu jeda baris." } },
  { name: "ul", desc: { en: "An unordered (bulleted) list.", ja: "順序なしリスト（箇条書き）。", es: "Una lista desordenada (con viñetas).", fr: "Une liste non ordonnée (à puces).", de: "Eine ungeordnete Liste (mit Aufzählungszeichen).", "pt-BR": "Uma lista não ordenada (com marcadores).", ko: "순서 없는 목록(글머리 기호).", "zh-Hans": "无序列表（项目符号）。", "zh-Hant": "無序清單（項目符號）。", hi: "एक अव्यवस्थित (बुलेट वाली) सूची।", ar: "قائمة غير مرتبة (بنقاط).", id: "Daftar tidak berurutan (berpoin)." } },
  { name: "ol", desc: { en: "An ordered (numbered) list.", ja: "順序付きリスト（番号付き）。", es: "Una lista ordenada (numerada).", fr: "Une liste ordonnée (numérotée).", de: "Eine geordnete Liste (nummeriert).", "pt-BR": "Uma lista ordenada (numerada).", ko: "순서 있는 목록(번호 매김).", "zh-Hans": "有序列表（编号）。", "zh-Hant": "有序清單（編號）。", hi: "एक व्यवस्थित (संख्या वाली) सूची।", ar: "قائمة مرتبة (مرقمة).", id: "Daftar berurutan (bernomor)." } },
  { name: "li", desc: { en: "A list item inside ul, ol or menu.", ja: "リストの項目。", es: "Un elemento de lista dentro de ul, ol o menu.", fr: "Un élément de liste dans ul, ol ou menu.", de: "Ein Listeneintrag innerhalb von ul, ol oder menu.", "pt-BR": "Um item de lista dentro de ul, ol ou menu.", ko: "ul, ol, menu 안의 목록 항목.", "zh-Hans": "ul、ol 或 menu 中的列表项。", "zh-Hant": "ul、ol 或 menu 中的清單項目。", hi: "ul, ol या menu के अंदर का सूची आइटम।", ar: "عنصر قائمة داخل ul أو ol أو menu.", id: "Item daftar di dalam ul, ol, atau menu." } },
  { name: "dl", desc: { en: "A description list of terms and descriptions.", ja: "用語と説明のリスト。", es: "Una lista de descripción de términos y descripciones.", fr: "Une liste de description de termes et de descriptions.", de: "Eine Beschreibungsliste aus Begriffen und Beschreibungen.", "pt-BR": "Uma lista de descrição de termos e descrições.", ko: "용어와 설명으로 이루어진 설명 목록.", "zh-Hans": "由术语和说明组成的描述列表。", "zh-Hant": "由術語和說明組成的描述清單。", hi: "शब्दों और विवरणों की एक विवरण सूची।", ar: "قائمة وصف بالمصطلحات والأوصاف.", id: "Daftar deskripsi berisi istilah dan deskripsi." } },
  { name: "dt", desc: { en: "A term inside a description list.", ja: "説明リストの用語。", es: "Un término dentro de una lista de descripción.", fr: "Un terme dans une liste de description.", de: "Ein Begriff innerhalb einer Beschreibungsliste.", "pt-BR": "Um termo dentro de uma lista de descrição.", ko: "설명 목록 안의 용어.", "zh-Hans": "描述列表中的术语。", "zh-Hant": "描述清單中的術語。", hi: "विवरण सूची के अंदर का शब्द।", ar: "مصطلح داخل قائمة وصف.", id: "Istilah di dalam daftar deskripsi." } },
  { name: "dd", desc: { en: "A description inside a description list.", ja: "説明リストの説明文。", es: "Una descripción dentro de una lista de descripción.", fr: "Une description dans une liste de description.", de: "Eine Beschreibung innerhalb einer Beschreibungsliste.", "pt-BR": "Uma descrição dentro de uma lista de descrição.", ko: "설명 목록 안의 설명문.", "zh-Hans": "描述列表中的说明。", "zh-Hant": "描述清單中的說明。", hi: "विवरण सूची के अंदर का विवरण।", ar: "وصف داخل قائمة وصف.", id: "Deskripsi di dalam daftar deskripsi." } },
  { name: "table", desc: { en: "Tabular data arranged in rows and columns.", ja: "行と列からなる表データ。", es: "Datos tabulares organizados en filas y columnas.", fr: "Données tabulaires disposées en lignes et en colonnes.", de: "Tabellarische Daten in Zeilen und Spalten.", "pt-BR": "Dados tabulares organizados em linhas e colunas.", ko: "행과 열로 이루어진 표 데이터.", "zh-Hans": "按行和列排列的表格数据。", "zh-Hant": "按列和欄排列的表格資料。", hi: "पंक्तियों और स्तंभों में व्यवस्थित सारणीबद्ध डेटा।", ar: "بيانات جدولية مرتبة في صفوف وأعمدة.", id: "Data tabular yang tersusun dalam baris dan kolom." } },
  { name: "thead", desc: { en: "Groups the header rows of a table.", ja: "表のヘッダー行のグループ。", es: "Agrupa las filas de encabezado de una tabla.", fr: "Regroupe les lignes d'en-tête d'un tableau.", de: "Gruppiert die Kopfzeilen einer Tabelle.", "pt-BR": "Agrupa as linhas de cabeçalho de uma tabela.", ko: "표의 헤더 행 그룹.", "zh-Hans": "对表格的表头行进行分组。", "zh-Hant": "對表格的表頭列進行分組。", hi: "तालिका की हेडर पंक्तियों को समूहित करता है।", ar: "يجمّع صفوف ترويسة الجدول.", id: "Mengelompokkan baris header sebuah tabel." } },
  { name: "tbody", desc: { en: "Groups the body rows of a table.", ja: "表の本体行のグループ。", es: "Agrupa las filas del cuerpo de una tabla.", fr: "Regroupe les lignes du corps d'un tableau.", de: "Gruppiert die Hauptzeilen einer Tabelle.", "pt-BR": "Agrupa as linhas do corpo de uma tabela.", ko: "표의 본문 행 그룹.", "zh-Hans": "对表格的主体行进行分组。", "zh-Hant": "對表格的主體列進行分組。", hi: "तालिका की मुख्य पंक्तियों को समूहित करता है।", ar: "يجمّع صفوف متن الجدول.", id: "Mengelompokkan baris isi sebuah tabel." } },
  { name: "tr", desc: { en: "A row of cells in a table.", ja: "表の1行。", es: "Una fila de celdas en una tabla.", fr: "Une ligne de cellules dans un tableau.", de: "Eine Zeile von Zellen in einer Tabelle.", "pt-BR": "Uma linha de células em uma tabela.", ko: "표의 한 행.", "zh-Hans": "表格中的一行单元格。", "zh-Hant": "表格中的一列儲存格。", hi: "तालिका में सेल की एक पंक्ति।", ar: "صف من الخلايا في جدول.", id: "Satu baris sel dalam tabel." } },
  { name: "th", desc: { en: "A header cell in a table.", ja: "表の見出しセル。", es: "Una celda de encabezado en una tabla.", fr: "Une cellule d'en-tête dans un tableau.", de: "Eine Kopfzelle in einer Tabelle.", "pt-BR": "Uma célula de cabeçalho em uma tabela.", ko: "표의 제목 셀.", "zh-Hans": "表格中的表头单元格。", "zh-Hant": "表格中的標題儲存格。", hi: "तालिका में एक हेडर सेल।", ar: "خلية ترويسة في جدول.", id: "Sel header dalam tabel." } },
  { name: "td", desc: { en: "A data cell in a table.", ja: "表のデータセル。", es: "Una celda de datos en una tabla.", fr: "Une cellule de données dans un tableau.", de: "Eine Datenzelle in einer Tabelle.", "pt-BR": "Uma célula de dados em uma tabela.", ko: "표의 데이터 셀.", "zh-Hans": "表格中的数据单元格。", "zh-Hant": "表格中的資料儲存格。", hi: "तालिका में एक डेटा सेल।", ar: "خلية بيانات في جدول.", id: "Sel data dalam tabel." } },
  { name: "caption", desc: { en: "A title for a table.", ja: "表のタイトル。", es: "Un título para una tabla.", fr: "Un titre pour un tableau.", de: "Ein Titel für eine Tabelle.", "pt-BR": "Um título para uma tabela.", ko: "표의 제목.", "zh-Hans": "表格的标题。", "zh-Hant": "表格的標題。", hi: "तालिका के लिए एक शीर्षक।", ar: "عنوان لجدول.", id: "Judul untuk sebuah tabel." } },
  { name: "form", desc: { en: "A section of controls submitted to a server or handled by script.", ja: "送信や処理の対象となる入力コントロールのまとまり。", es: "Una sección de controles que se envía a un servidor o se procesa con un script.", fr: "Une section de contrôles envoyés à un serveur ou traités par un script.", de: "Ein Abschnitt mit Steuerelementen, die an einen Server gesendet oder per Skript verarbeitet werden.", "pt-BR": "Uma seção de controles enviados a um servidor ou processados por script.", ko: "서버로 전송되거나 스크립트로 처리되는 입력 컨트롤의 모음.", "zh-Hans": "一组提交到服务器或由脚本处理的控件。", "zh-Hant": "一組提交到伺服器或由指令碼處理的控制項。", hi: "सर्वर को भेजे जाने वाले या स्क्रिप्ट द्वारा संभाले जाने वाले नियंत्रणों का एक अनुभाग।", ar: "قسم من عناصر التحكم التي تُرسل إلى خادم أو يعالجها نص برمجي.", id: "Bagian berisi kontrol yang dikirim ke server atau ditangani oleh skrip." } },
  { name: "input", desc: { en: "A typed data field: text, number, checkbox, file and more.", ja: "テキスト、数値、チェックボックス、ファイルなどの入力欄。", es: "Un campo de datos con tipo: texto, número, casilla, archivo y más.", fr: "Un champ de données typé : texte, nombre, case à cocher, fichier, etc.", de: "Ein typisiertes Datenfeld: Text, Zahl, Checkbox, Datei und mehr.", "pt-BR": "Um campo de dados tipado: texto, número, caixa de seleção, arquivo e mais.", ko: "텍스트, 숫자, 체크박스, 파일 등의 입력 필드.", "zh-Hans": "带类型的数据字段：文本、数字、复选框、文件等。", "zh-Hant": "帶類型的資料欄位：文字、數字、核取方塊、檔案等。", hi: "एक टाइप किया गया डेटा फ़ील्ड: टेक्स्ट, संख्या, चेकबॉक्स, फ़ाइल और अधिक।", ar: "حقل بيانات بأنواع: نص ورقم وخانة اختيار وملف والمزيد.", id: "Kolom data bertipe: teks, angka, kotak centang, file, dan lainnya." } },
  { name: "button", desc: { en: "A clickable button.", ja: "クリックできるボタン。", es: "Un botón en el que se puede hacer clic.", fr: "Un bouton cliquable.", de: "Eine klickbare Schaltfläche.", "pt-BR": "Um botão clicável.", ko: "클릭할 수 있는 버튼.", "zh-Hans": "可点击的按钮。", "zh-Hant": "可點擊的按鈕。", hi: "एक क्लिक करने योग्य बटन।", ar: "زر قابل للنقر.", id: "Tombol yang dapat diklik." } },
  { name: "select", desc: { en: "A drop-down list of options.", ja: "選択肢のドロップダウンリスト。", es: "Una lista desplegable de opciones.", fr: "Une liste déroulante d'options.", de: "Eine Dropdown-Liste mit Optionen.", "pt-BR": "Uma lista suspensa de opções.", ko: "옵션 드롭다운 목록.", "zh-Hans": "选项的下拉列表。", "zh-Hant": "選項的下拉式清單。", hi: "विकल्पों की एक ड्रॉप-डाउन सूची।", ar: "قائمة منسدلة بالخيارات.", id: "Daftar tarik-turun berisi opsi." } },
  { name: "option", desc: { en: "An option inside a select element.", ja: "select内の選択肢。", es: "Una opción dentro de un elemento select.", fr: "Une option dans un élément select.", de: "Eine Option innerhalb eines select-Elements.", "pt-BR": "Uma opção dentro de um elemento select.", ko: "select 요소 안의 옵션.", "zh-Hans": "select 元素中的一个选项。", "zh-Hant": "select 元素中的一個選項。", hi: "select तत्व के अंदर का एक विकल्प।", ar: "خيار داخل عنصر select.", id: "Sebuah opsi di dalam elemen select." } },
  { name: "textarea", desc: { en: "A multi-line text input.", ja: "複数行のテキスト入力欄。", es: "Una entrada de texto de varias líneas.", fr: "Un champ de texte multiligne.", de: "Ein mehrzeiliges Texteingabefeld.", "pt-BR": "Uma entrada de texto de várias linhas.", ko: "여러 줄 텍스트 입력란.", "zh-Hans": "多行文本输入框。", "zh-Hant": "多行文字輸入框。", hi: "एक बहु-पंक्ति टेक्स्ट इनपुट।", ar: "إدخال نص متعدد الأسطر.", id: "Input teks multi-baris." } },
  { name: "label", desc: { en: "A caption bound to a form control.", ja: "フォームコントロールに結びついたラベル。", es: "Un texto asociado a un control de formulario.", fr: "Une étiquette associée à un contrôle de formulaire.", de: "Eine Beschriftung, die mit einem Formularelement verknüpft ist.", "pt-BR": "Um rótulo vinculado a um controle de formulário.", ko: "폼 컨트롤에 연결된 라벨.", "zh-Hans": "与表单控件绑定的标签。", "zh-Hant": "與表單控制項綁定的標籤。", hi: "फ़ॉर्म नियंत्रण से जुड़ा एक कैप्शन।", ar: "تسمية مرتبطة بعنصر تحكم في نموذج.", id: "Label yang terikat pada kontrol formulir." } },
  { name: "fieldset", desc: { en: "Groups related form controls.", ja: "関連するフォームコントロールをまとめる。", es: "Agrupa controles de formulario relacionados.", fr: "Regroupe des contrôles de formulaire liés.", de: "Gruppiert zusammengehörige Formularelemente.", "pt-BR": "Agrupa controles de formulário relacionados.", ko: "관련된 폼 컨트롤을 그룹화한다.", "zh-Hans": "对相关的表单控件进行分组。", "zh-Hant": "將相關的表單控制項分組。", hi: "संबंधित फ़ॉर्म नियंत्रणों को समूहित करता है।", ar: "يجمّع عناصر تحكم النموذج ذات الصلة.", id: "Mengelompokkan kontrol formulir yang terkait." } },
  { name: "legend", desc: { en: "A caption for a fieldset.", ja: "fieldsetの見出し。", es: "Un título para un fieldset.", fr: "Une légende pour un fieldset.", de: "Eine Beschriftung für ein fieldset.", "pt-BR": "Um título para um fieldset.", ko: "fieldset의 제목.", "zh-Hans": "fieldset 的标题。", "zh-Hant": "fieldset 的標題。", hi: "fieldset के लिए एक कैप्शन।", ar: "تسمية لمجموعة fieldset.", id: "Keterangan untuk sebuah fieldset." } },
  { name: "img", desc: { en: "Embeds an image; alt text describes it for accessibility.", ja: "画像を埋め込む。altは代替テキスト。", es: "Incrusta una imagen; el texto alternativo la describe para accesibilidad.", fr: "Intègre une image ; le texte alt la décrit pour l'accessibilité.", de: "Bettet ein Bild ein; der Alt-Text beschreibt es für Barrierefreiheit.", "pt-BR": "Incorpora uma imagem; o texto alt a descreve para acessibilidade.", ko: "이미지를 삽입한다. alt는 접근성을 위한 대체 텍스트.", "zh-Hans": "嵌入图像；alt 文本为无障碍而描述它。", "zh-Hant": "嵌入影像；alt 文字為無障礙而描述它。", hi: "एक छवि एम्बेड करता है; alt टेक्स्ट पहुँच के लिए उसका वर्णन करता है।", ar: "يضمّن صورة؛ ويصفها النص البديل لإمكانية الوصول.", id: "Menyematkan gambar; teks alt menjelaskannya untuk aksesibilitas." } },
  { name: "picture", desc: { en: "Container for multiple image sources chosen by the browser.", ja: "ブラウザが選ぶ複数画像ソースの入れ物。", es: "Contenedor de varias fuentes de imagen entre las que elige el navegador.", fr: "Conteneur de plusieurs sources d'image parmi lesquelles le navigateur choisit.", de: "Container für mehrere Bildquellen, aus denen der Browser wählt.", "pt-BR": "Contêiner para várias fontes de imagem escolhidas pelo navegador.", ko: "브라우저가 선택하는 여러 이미지 소스의 컨테이너.", "zh-Hans": "容纳多个图像源的容器，由浏览器选择。", "zh-Hant": "容納多個影像來源的容器，由瀏覽器選擇。", hi: "ब्राउज़र द्वारा चुने गए कई छवि स्रोतों का कंटेनर।", ar: "حاوية لمصادر صور متعددة يختار المتصفح من بينها.", id: "Wadah untuk beberapa sumber gambar yang dipilih oleh browser." } },
  { name: "figure", desc: { en: "Self-contained media with an optional caption.", ja: "キャプション付きの独立したメディア。", es: "Contenido multimedia autónomo con un pie opcional.", fr: "Média autonome avec une légende facultative.", de: "Eigenständiges Medium mit optionaler Beschriftung.", "pt-BR": "Mídia independente com uma legenda opcional.", ko: "캡션을 붙일 수 있는 독립적인 미디어.", "zh-Hans": "带有可选标题的独立媒体内容。", "zh-Hant": "帶有可選標題的獨立媒體內容。", hi: "वैकल्पिक कैप्शन के साथ स्वतंत्र मीडिया।", ar: "وسائط قائمة بذاتها مع تسمية توضيحية اختيارية.", id: "Media mandiri dengan keterangan opsional." } },
  { name: "figcaption", desc: { en: "A caption for a figure.", ja: "figureのキャプション。", es: "Un pie para un figure.", fr: "Une légende pour un figure.", de: "Eine Beschriftung für ein figure.", "pt-BR": "Uma legenda para um figure.", ko: "figure의 캡션.", "zh-Hans": "figure 的标题。", "zh-Hant": "figure 的標題。", hi: "figure के लिए एक कैप्शन।", ar: "تسمية توضيحية لعنصر figure.", id: "Keterangan untuk sebuah figure." } },
  { name: "video", desc: { en: "Embeds a media player for video.", ja: "動画プレイヤーを埋め込む。", es: "Incrusta un reproductor multimedia para vídeo.", fr: "Intègre un lecteur multimédia pour la vidéo.", de: "Bettet einen Mediaplayer für Video ein.", "pt-BR": "Incorpora um player de mídia para vídeo.", ko: "동영상 플레이어를 삽입한다.", "zh-Hans": "嵌入视频媒体播放器。", "zh-Hant": "嵌入影片媒體播放器。", hi: "वीडियो के लिए एक मीडिया प्लेयर एम्बेड करता है।", ar: "يضمّن مشغل وسائط للفيديو.", id: "Menyematkan pemutar media untuk video." } },
  { name: "audio", desc: { en: "Embeds a media player for audio.", ja: "音声プレイヤーを埋め込む。", es: "Incrusta un reproductor multimedia para audio.", fr: "Intègre un lecteur multimédia pour l'audio.", de: "Bettet einen Mediaplayer für Audio ein.", "pt-BR": "Incorpora um player de mídia para áudio.", ko: "오디오 플레이어를 삽입한다.", "zh-Hans": "嵌入音频媒体播放器。", "zh-Hant": "嵌入音訊媒體播放器。", hi: "ऑडियो के लिए एक मीडिया प्लेयर एम्बेड करता है।", ar: "يضمّن مشغل وسائط للصوت.", id: "Menyematkan pemutar media untuk audio." } },
  { name: "source", desc: { en: "Specifies a media resource for picture, video or audio.", ja: "picture・video・audioのメディアリソースを指定。", es: "Especifica un recurso multimedia para picture, video o audio.", fr: "Spécifie une ressource média pour picture, video ou audio.", de: "Gibt eine Medienressource für picture, video oder audio an.", "pt-BR": "Especifica um recurso de mídia para picture, video ou audio.", ko: "picture, video, audio의 미디어 리소스를 지정한다.", "zh-Hans": "为 picture、video 或 audio 指定媒体资源。", "zh-Hant": "為 picture、video 或 audio 指定媒體資源。", hi: "picture, video या audio के लिए मीडिया संसाधन निर्दिष्ट करता है।", ar: "يحدد مورد وسائط لـ picture أو video أو audio.", id: "Menentukan sumber daya media untuk picture, video, atau audio." } },
  { name: "iframe", desc: { en: "Embeds another HTML page inside this one.", ja: "別のHTMLページを埋め込む。", es: "Incrusta otra página HTML dentro de esta.", fr: "Intègre une autre page HTML dans celle-ci.", de: "Bettet eine andere HTML-Seite in diese ein.", "pt-BR": "Incorpora outra página HTML dentro desta.", ko: "다른 HTML 페이지를 이 페이지 안에 삽입한다.", "zh-Hans": "在此页面中嵌入另一个 HTML 页面。", "zh-Hant": "在此頁面中嵌入另一個 HTML 頁面。", hi: "इस पेज के अंदर एक और HTML पेज एम्बेड करता है।", ar: "يضمّن صفحة HTML أخرى داخل هذه الصفحة.", id: "Menyematkan halaman HTML lain di dalam halaman ini." } },
  { name: "canvas", desc: { en: "A bitmap area drawable with JavaScript.", ja: "JavaScriptで描画できるビットマップ領域。", es: "Un área de mapa de bits dibujable con JavaScript.", fr: "Une zone bitmap dessinable avec JavaScript.", de: "Ein Bitmap-Bereich, der mit JavaScript gezeichnet werden kann.", "pt-BR": "Uma área de bitmap desenhável com JavaScript.", ko: "JavaScript로 그릴 수 있는 비트맵 영역.", "zh-Hans": "可用 JavaScript 绘制的位图区域。", "zh-Hant": "可用 JavaScript 繪製的點陣圖區域。", hi: "JavaScript से बनाया जा सकने वाला बिटमैप क्षेत्र।", ar: "منطقة نقطية يمكن الرسم عليها باستخدام JavaScript.", id: "Area bitmap yang dapat digambar dengan JavaScript." } },
  { name: "svg", desc: { en: "Embeds scalable vector graphics.", ja: "ベクターグラフィックスを埋め込む。", es: "Incrusta gráficos vectoriales escalables.", fr: "Intègre des graphiques vectoriels redimensionnables.", de: "Bettet skalierbare Vektorgrafiken ein.", "pt-BR": "Incorpora gráficos vetoriais escaláveis.", ko: "확대/축소 가능한 벡터 그래픽을 삽입한다.", "zh-Hans": "嵌入可缩放的矢量图形。", "zh-Hant": "嵌入可縮放的向量圖形。", hi: "स्केलेबल वेक्टर ग्राफ़िक्स एम्बेड करता है।", ar: "يضمّن رسومات متجهة قابلة للتحجيم.", id: "Menyematkan grafik vektor yang dapat diskalakan." } },
  { name: "div", desc: { en: "A generic block-level container with no meaning of its own.", ja: "意味を持たない汎用のブロックレベル入れ物。", es: "Un contenedor genérico de bloque sin significado propio.", fr: "Un conteneur générique de type bloc, sans signification propre.", de: "Ein generischer Block-Container ohne eigene Bedeutung.", "pt-BR": "Um contêiner genérico em bloco sem significado próprio.", ko: "의미가 없는 범용 블록 레벨 컨테이너.", "zh-Hans": "没有自身含义的通用块级容器。", "zh-Hant": "沒有自身含義的通用區塊層級容器。", hi: "एक सामान्य ब्लॉक-स्तरीय कंटेनर जिसका अपना कोई अर्थ नहीं है।", ar: "حاوية عامة على مستوى الكتلة بلا معنى خاص بها.", id: "Wadah tingkat blok generik tanpa makna sendiri." } },
  { name: "span", desc: { en: "A generic inline container with no meaning of its own.", ja: "意味を持たない汎用のインライン入れ物。", es: "Un contenedor genérico en línea sin significado propio.", fr: "Un conteneur générique en ligne, sans signification propre.", de: "Ein generischer Inline-Container ohne eigene Bedeutung.", "pt-BR": "Um contêiner genérico em linha sem significado próprio.", ko: "의미가 없는 범용 인라인 컨테이너.", "zh-Hans": "没有自身含义的通用行内容器。", "zh-Hant": "沒有自身含義的通用行內容器。", hi: "एक सामान्य इनलाइन कंटेनर जिसका अपना कोई अर्थ नहीं है।", ar: "حاوية عامة مضمنة بلا معنى خاص بها.", id: "Wadah sebaris generik tanpa makna sendiri." } },
  { name: "details", desc: { en: "A disclosure widget the user can open and close.", ja: "開閉できる開示ウィジェット。", es: "Un widget de divulgación que el usuario puede abrir y cerrar.", fr: "Un widget de divulgation que l'utilisateur peut ouvrir et fermer.", de: "Ein Aufklapp-Widget, das der Nutzer öffnen und schließen kann.", "pt-BR": "Um widget de divulgação que o usuário pode abrir e fechar.", ko: "사용자가 열고 닫을 수 있는 공개 위젯.", "zh-Hans": "用户可打开和关闭的披露小部件。", "zh-Hant": "使用者可開啟和關閉的揭露小工具。", hi: "एक प्रकटीकरण विजेट जिसे उपयोगकर्ता खोल और बंद कर सकता है।", ar: "عنصر إفصاح يمكن للمستخدم فتحه وإغلاقه.", id: "Widget pengungkapan yang dapat dibuka dan ditutup pengguna." } },
  { name: "summary", desc: { en: "The visible heading of a details element.", ja: "detailsの見出し部分。", es: "El encabezado visible de un elemento details.", fr: "Le titre visible d'un élément details.", de: "Die sichtbare Überschrift eines details-Elements.", "pt-BR": "O título visível de um elemento details.", ko: "details 요소의 보이는 제목 부분.", "zh-Hans": "details 元素的可见标题。", "zh-Hant": "details 元素的可見標題。", hi: "details तत्व का दृश्यमान शीर्षक।", ar: "العنوان المرئي لعنصر details.", id: "Judul yang terlihat dari elemen details." } },
  { name: "dialog", desc: { en: "A dialog box, modal or non-modal.", ja: "モーダルなどのダイアログボックス。", es: "Un cuadro de diálogo, modal o no modal.", fr: "Une boîte de dialogue, modale ou non.", de: "Ein Dialogfeld, modal oder nicht modal.", "pt-BR": "Uma caixa de diálogo, modal ou não modal.", ko: "모달 또는 비모달 대화 상자.", "zh-Hans": "对话框，可以是模态或非模态的。", "zh-Hant": "對話方塊，可以是強制回應或非強制回應的。", hi: "एक डायलॉग बॉक्स, मोडल या गैर-मोडल।", ar: "مربع حوار، مشروط أو غير مشروط.", id: "Kotak dialog, modal atau non-modal." } },
  { name: "template", desc: { en: "Markup held inert until cloned by script.", ja: "スクリプトで複製するまで無効なマークアップ。", es: "Marcado que permanece inerte hasta que un script lo clona.", fr: "Balisage inerte jusqu'à ce qu'un script le clone.", de: "Markup, das inaktiv bleibt, bis es per Skript geklont wird.", "pt-BR": "Marcação mantida inerte até ser clonada por script.", ko: "스크립트가 복제하기 전까지 비활성 상태인 마크업.", "zh-Hans": "在被脚本克隆之前保持惰性的标记。", "zh-Hant": "在被指令碼複製之前保持惰性的標記。", hi: "स्क्रिप्ट द्वारा क्लोन किए जाने तक निष्क्रिय रखा गया मार्कअप।", ar: "ترميز يبقى خاملًا حتى يستنسخه نص برمجي.", id: "Markup yang tetap tidak aktif sampai dikloning oleh skrip." } },
];

const CSS_ENTRIES: CssEntry[] = [
  { name: "display", syntax: "block | inline | flex | grid | none", desc: { en: "How an element is laid out and rendered.", ja: "要素のレイアウトと表示方法。", es: "Cómo se dispone y se representa un elemento.", fr: "Comment un élément est disposé et affiché.", de: "Wie ein Element angeordnet und dargestellt wird.", "pt-BR": "Como um elemento é disposto e renderizado.", ko: "요소가 어떻게 배치되고 렌더링되는지.", "zh-Hans": "元素如何布局和呈现。", "zh-Hant": "元素如何配置和呈現。", hi: "कोई तत्व कैसे रखा और दिखाया जाता है।", ar: "كيف يتم تخطيط العنصر وعرضه.", id: "Bagaimana elemen ditata dan dirender." } },
  { name: "position", syntax: "static | relative | absolute | fixed | sticky", desc: { en: "Positioning scheme of an element.", ja: "要素の配置方式。", es: "Esquema de posicionamiento de un elemento.", fr: "Schéma de positionnement d'un élément.", de: "Positionierungsschema eines Elements.", "pt-BR": "Esquema de posicionamento de um elemento.", ko: "요소의 배치 방식.", "zh-Hans": "元素的定位方式。", "zh-Hant": "元素的定位方式。", hi: "किसी तत्व की स्थिति निर्धारण योजना।", ar: "مخطط تموضع العنصر.", id: "Skema penempatan sebuah elemen." } },
  { name: "top / right / bottom / left", syntax: "<length> | <percentage> | auto", desc: { en: "Offsets for positioned elements.", ja: "配置要素のオフセット。", es: "Desplazamientos para elementos posicionados.", fr: "Décalages pour les éléments positionnés.", de: "Versätze für positionierte Elemente.", "pt-BR": "Deslocamentos para elementos posicionados.", ko: "위치가 지정된 요소의 오프셋.", "zh-Hans": "定位元素的偏移量。", "zh-Hant": "定位元素的偏移量。", hi: "स्थित तत्वों के लिए ऑफ़सेट।", ar: "إزاحات للعناصر المموضعة.", id: "Offset untuk elemen yang diposisikan." } },
  { name: "inset", syntax: "<length> (1–4 values)", desc: { en: "Shorthand for top/right/bottom/left.", ja: "top/right/bottom/leftの省略記法。", es: "Abreviatura de top/right/bottom/left.", fr: "Raccourci pour top/right/bottom/left.", de: "Kurzschreibweise für top/right/bottom/left.", "pt-BR": "Atalho para top/right/bottom/left.", ko: "top/right/bottom/left의 단축 속성.", "zh-Hans": "top/right/bottom/left 的简写。", "zh-Hant": "top/right/bottom/left 的簡寫。", hi: "top/right/bottom/left का संक्षिप्त रूप।", ar: "اختصار لـ top/right/bottom/left.", id: "Singkatan untuk top/right/bottom/left." } },
  { name: "width", syntax: "<length> | <percentage> | auto", desc: { en: "Width of an element.", ja: "要素の幅。", es: "Ancho de un elemento.", fr: "Largeur d'un élément.", de: "Breite eines Elements.", "pt-BR": "Largura de um elemento.", ko: "요소의 너비.", "zh-Hans": "元素的宽度。", "zh-Hant": "元素的寬度。", hi: "किसी तत्व की चौड़ाई।", ar: "عرض العنصر.", id: "Lebar sebuah elemen." } },
  { name: "height", syntax: "<length> | <percentage> | auto", desc: { en: "Height of an element.", ja: "要素の高さ。", es: "Alto de un elemento.", fr: "Hauteur d'un élément.", de: "Höhe eines Elements.", "pt-BR": "Altura de um elemento.", ko: "요소의 높이.", "zh-Hans": "元素的高度。", "zh-Hant": "元素的高度。", hi: "किसी तत्व की ऊँचाई।", ar: "ارتفاع العنصر.", id: "Tinggi sebuah elemen." } },
  { name: "min-width / max-width", syntax: "<length> | <percentage> | none", desc: { en: "Minimum and maximum width constraints.", ja: "幅の最小値と最大値。", es: "Restricciones de ancho mínimo y máximo.", fr: "Contraintes de largeur minimale et maximale.", de: "Minimale und maximale Breitenbeschränkungen.", "pt-BR": "Restrições de largura mínima e máxima.", ko: "너비의 최소값과 최대값 제약.", "zh-Hans": "宽度的最小值和最大值约束。", "zh-Hant": "寬度的最小值和最大值限制。", hi: "चौड़ाई की न्यूनतम और अधिकतम सीमाएँ।", ar: "قيود الحد الأدنى والأقصى للعرض.", id: "Batasan lebar minimum dan maksimum." } },
  { name: "min-height / max-height", syntax: "<length> | <percentage> | none", desc: { en: "Minimum and maximum height constraints.", ja: "高さの最小値と最大値。", es: "Restricciones de alto mínimo y máximo.", fr: "Contraintes de hauteur minimale et maximale.", de: "Minimale und maximale Höhenbeschränkungen.", "pt-BR": "Restrições de altura mínima e máxima.", ko: "높이의 최소값과 최대값 제약.", "zh-Hans": "高度的最小值和最大值约束。", "zh-Hant": "高度的最小值和最大值限制。", hi: "ऊँचाई की न्यूनतम और अधिकतम सीमाएँ।", ar: "قيود الحد الأدنى والأقصى للارتفاع.", id: "Batasan tinggi minimum dan maksimum." } },
  { name: "margin", syntax: "<length> (1–4 values) | auto", desc: { en: "Space outside an element's border.", ja: "要素の境界の外側の余白。", es: "Espacio fuera del borde de un elemento.", fr: "Espace à l'extérieur de la bordure d'un élément.", de: "Abstand außerhalb des Rahmens eines Elements.", "pt-BR": "Espaço fora da borda de um elemento.", ko: "요소 테두리 바깥쪽의 여백.", "zh-Hans": "元素边框外侧的空间。", "zh-Hant": "元素邊框外側的空間。", hi: "किसी तत्व की सीमा के बाहर का स्थान।", ar: "المسافة خارج حدود العنصر.", id: "Ruang di luar batas sebuah elemen." } },
  { name: "padding", syntax: "<length> (1–4 values)", desc: { en: "Space between an element's border and its content.", ja: "要素の境界と内容の間の余白。", es: "Espacio entre el borde de un elemento y su contenido.", fr: "Espace entre la bordure d'un élément et son contenu.", de: "Abstand zwischen Rahmen und Inhalt eines Elements.", "pt-BR": "Espaço entre a borda de um elemento e seu conteúdo.", ko: "요소의 테두리와 내용 사이의 여백.", "zh-Hans": "元素边框与内容之间的空间。", "zh-Hant": "元素邊框與內容之間的空間。", hi: "किसी तत्व की सीमा और उसकी सामग्री के बीच का स्थान।", ar: "المسافة بين حدود العنصر ومحتواه.", id: "Ruang antara batas elemen dan isinya." } },
  { name: "border", syntax: "<width> <style> <color>", desc: { en: "Shorthand for border width, style and color.", ja: "境界線の幅・スタイル・色の省略記法。", es: "Abreviatura del ancho, el estilo y el color del borde.", fr: "Raccourci pour la largeur, le style et la couleur de la bordure.", de: "Kurzschreibweise für Rahmenbreite, -stil und -farbe.", "pt-BR": "Atalho para largura, estilo e cor da borda.", ko: "테두리 너비, 스타일, 색상의 단축 속성.", "zh-Hans": "边框宽度、样式和颜色的简写。", "zh-Hant": "邊框寬度、樣式和顏色的簡寫。", hi: "बॉर्डर की चौड़ाई, शैली और रंग का संक्षिप्त रूप।", ar: "اختصار لعرض الحدود ونمطها ولونها.", id: "Singkatan untuk lebar, gaya, dan warna batas." } },
  { name: "border-radius", syntax: "<length> (1–4 values)", desc: { en: "Rounding of an element's corners.", ja: "要素の角の丸み。", es: "Redondeo de las esquinas de un elemento.", fr: "Arrondi des coins d'un élément.", de: "Abrundung der Ecken eines Elements.", "pt-BR": "Arredondamento dos cantos de um elemento.", ko: "요소 모서리의 둥글기.", "zh-Hans": "元素边角的圆角。", "zh-Hant": "元素邊角的圓角。", hi: "किसी तत्व के कोनों की गोलाई।", ar: "تدوير زوايا العنصر.", id: "Pembulatan sudut sebuah elemen." } },
  { name: "box-sizing", syntax: "content-box | border-box", desc: { en: "Whether width/height include padding and border.", ja: "幅・高さにpaddingとborderを含むか。", es: "Si el ancho/alto incluyen el relleno y el borde.", fr: "Si la largeur/hauteur incluent le padding et la bordure.", de: "Ob Breite/Höhe Padding und Rahmen einschließen.", "pt-BR": "Se largura/altura incluem padding e borda.", ko: "너비/높이에 padding과 테두리를 포함하는지 여부.", "zh-Hans": "宽度/高度是否包含内边距和边框。", "zh-Hant": "寬度/高度是否包含內距和邊框。", hi: "क्या चौड़ाई/ऊँचाई में पैडिंग और बॉर्डर शामिल हैं।", ar: "ما إذا كان العرض/الارتفاع يشمل الحشو والحدود.", id: "Apakah lebar/tinggi mencakup padding dan batas." } },
  { name: "background", syntax: "<color> <image> <position> / <size> …", desc: { en: "Shorthand for all background properties.", ja: "背景プロパティの省略記法。", es: "Abreviatura de todas las propiedades de fondo.", fr: "Raccourci pour toutes les propriétés d'arrière-plan.", de: "Kurzschreibweise für alle Hintergrund-Eigenschaften.", "pt-BR": "Atalho para todas as propriedades de fundo.", ko: "모든 배경 속성의 단축 속성.", "zh-Hans": "所有背景属性的简写。", "zh-Hant": "所有背景屬性的簡寫。", hi: "सभी पृष्ठभूमि गुणों का संक्षिप्त रूप।", ar: "اختصار لجميع خصائص الخلفية.", id: "Singkatan untuk semua properti latar belakang." } },
  { name: "background-color", syntax: "<color>", desc: { en: "Background color of an element.", ja: "要素の背景色。", es: "Color de fondo de un elemento.", fr: "Couleur d'arrière-plan d'un élément.", de: "Hintergrundfarbe eines Elements.", "pt-BR": "Cor de fundo de um elemento.", ko: "요소의 배경색.", "zh-Hans": "元素的背景颜色。", "zh-Hant": "元素的背景顏色。", hi: "किसी तत्व का पृष्ठभूमि रंग।", ar: "لون خلفية العنصر.", id: "Warna latar belakang sebuah elemen." } },
  { name: "color", syntax: "<color>", desc: { en: "Foreground text color.", ja: "文字の色。", es: "Color del texto en primer plano.", fr: "Couleur du texte au premier plan.", de: "Textfarbe im Vordergrund.", "pt-BR": "Cor do texto em primeiro plano.", ko: "전경 텍스트 색상.", "zh-Hans": "前景文本颜色。", "zh-Hant": "前景文字顏色。", hi: "अग्रभूमि टेक्स्ट का रंग।", ar: "لون نص المقدمة.", id: "Warna teks latar depan." } },
  { name: "font-family", syntax: "<family-name>, …", desc: { en: "Font for text, as a priority list.", ja: "フォントの優先リスト。", es: "Fuente para el texto, como lista de prioridades.", fr: "Police pour le texte, sous forme de liste de priorités.", de: "Schriftart für Text, als Prioritätenliste.", "pt-BR": "Fonte para o texto, como lista de prioridades.", ko: "우선순위 목록으로 지정하는 텍스트 글꼴.", "zh-Hans": "文本字体，以优先级列表形式给出。", "zh-Hant": "文字字型，以優先清單形式給出。", hi: "टेक्स्ट के लिए फ़ॉन्ट, प्राथमिकता सूची के रूप में।", ar: "خط النص، كقائمة أولويات.", id: "Font untuk teks, sebagai daftar prioritas." } },
  { name: "font-size", syntax: "<length> | <percentage>", desc: { en: "Size of the font.", ja: "フォントの大きさ。", es: "Tamaño de la fuente.", fr: "Taille de la police.", de: "Größe der Schrift.", "pt-BR": "Tamanho da fonte.", ko: "글꼴 크기.", "zh-Hans": "字体大小。", "zh-Hant": "字型大小。", hi: "फ़ॉन्ट का आकार।", ar: "حجم الخط.", id: "Ukuran font." } },
  { name: "font-weight", syntax: "normal | bold | 100–900", desc: { en: "Thickness of the font strokes.", ja: "フォントの太さ。", es: "Grosor de los trazos de la fuente.", fr: "Épaisseur des traits de la police.", de: "Stärke der Schriftstriche.", "pt-BR": "Espessura dos traços da fonte.", ko: "글꼴 획의 굵기.", "zh-Hans": "字体笔画的粗细。", "zh-Hant": "字型筆劃的粗細。", hi: "फ़ॉन्ट स्ट्रोक की मोटाई।", ar: "سُمك ضربات الخط.", id: "Ketebalan goresan font." } },
  { name: "line-height", syntax: "normal | <number> | <length>", desc: { en: "Height of a line box.", ja: "行の高さ。", es: "Altura de una caja de línea.", fr: "Hauteur d'une boîte de ligne.", de: "Höhe einer Zeilenbox.", "pt-BR": "Altura de uma caixa de linha.", ko: "줄 상자의 높이.", "zh-Hans": "行框的高度。", "zh-Hant": "行框的高度。", hi: "एक पंक्ति बॉक्स की ऊँचाई।", ar: "ارتفاع مربع السطر.", id: "Tinggi kotak baris." } },
  { name: "letter-spacing", syntax: "normal | <length>", desc: { en: "Spacing between characters.", ja: "文字の間隔。", es: "Espaciado entre caracteres.", fr: "Espacement entre les caractères.", de: "Abstand zwischen den Zeichen.", "pt-BR": "Espaçamento entre caracteres.", ko: "문자 사이의 간격.", "zh-Hans": "字符之间的间距。", "zh-Hant": "字元之間的間距。", hi: "वर्णों के बीच का अंतर।", ar: "التباعد بين الأحرف.", id: "Jarak antar karakter." } },
  { name: "text-align", syntax: "left | right | center | justify", desc: { en: "Horizontal alignment of text.", ja: "テキストの水平方向の配置。", es: "Alineación horizontal del texto.", fr: "Alignement horizontal du texte.", de: "Horizontale Ausrichtung von Text.", "pt-BR": "Alinhamento horizontal do texto.", ko: "텍스트의 가로 정렬.", "zh-Hans": "文本的水平对齐。", "zh-Hant": "文字的水平對齊。", hi: "टेक्स्ट का क्षैतिज संरेखण।", ar: "المحاذاة الأفقية للنص.", id: "Perataan horizontal teks." } },
  { name: "text-decoration", syntax: "none | underline | line-through …", desc: { en: "Underline, overline or strikethrough on text.", ja: "下線・上線・取り消し線。", es: "Subrayado, línea superior o tachado en el texto.", fr: "Soulignement, surlignement ou texte barré.", de: "Unterstreichung, Überstreichung oder Durchstreichung von Text.", "pt-BR": "Sublinhado, linha superior ou tachado no texto.", ko: "텍스트의 밑줄, 윗줄 또는 취소선.", "zh-Hans": "文本的下划线、上划线或删除线。", "zh-Hant": "文字的底線、頂線或刪除線。", hi: "टेक्स्ट पर रेखांकन, ऊपर रेखा या काटी हुई रेखा।", ar: "تسطير أو خط علوي أو خط يتوسط النص.", id: "Garis bawah, garis atas, atau coretan pada teks." } },
  { name: "text-overflow", syntax: "clip | ellipsis", desc: { en: "How overflowing text is signaled.", ja: "あふれたテキストの示し方。", es: "Cómo se indica el texto que se desborda.", fr: "Comment le texte qui déborde est signalé.", de: "Wie überlaufender Text angezeigt wird.", "pt-BR": "Como o texto que transborda é sinalizado.", ko: "넘친 텍스트를 표시하는 방법.", "zh-Hans": "如何标示溢出的文本。", "zh-Hant": "如何標示溢出的文字。", hi: "अतिप्रवाहित टेक्स्ट को कैसे दर्शाया जाता है।", ar: "كيف يتم الإشارة إلى النص الفائض.", id: "Bagaimana teks yang meluap ditandai." } },
  { name: "white-space", syntax: "normal | nowrap | pre | pre-wrap", desc: { en: "How whitespace and line breaks are handled.", ja: "空白と改行の扱い。", es: "Cómo se tratan los espacios en blanco y los saltos de línea.", fr: "Comment les espaces et les sauts de ligne sont traités.", de: "Wie Leerzeichen und Zeilenumbrüche behandelt werden.", "pt-BR": "Como espaços em branco e quebras de linha são tratados.", ko: "공백과 줄바꿈을 처리하는 방법.", "zh-Hans": "如何处理空白和换行。", "zh-Hant": "如何處理空白和換行。", hi: "रिक्त स्थान और पंक्ति विराम कैसे संभाले जाते हैं।", ar: "كيف يتم التعامل مع المسافات البيضاء وفواصل الأسطر.", id: "Bagaimana spasi dan jeda baris ditangani." } },
  { name: "word-break", syntax: "normal | break-all | keep-all", desc: { en: "Where line breaks may occur in text.", ja: "テキストの改行位置の規則。", es: "Dónde pueden producirse saltos de línea en el texto.", fr: "Où les sauts de ligne peuvent se produire dans le texte.", de: "Wo Zeilenumbrüche im Text auftreten dürfen.", "pt-BR": "Onde podem ocorrer quebras de linha no texto.", ko: "텍스트에서 줄바꿈이 일어날 수 있는 위치.", "zh-Hans": "文本中可换行的位置。", "zh-Hant": "文字中可換行的位置。", hi: "टेक्स्ट में पंक्ति विराम कहाँ हो सकते हैं।", ar: "أين يمكن أن تحدث فواصل الأسطر في النص.", id: "Di mana jeda baris boleh terjadi dalam teks." } },
  { name: "vertical-align", syntax: "baseline | middle | top | bottom …", desc: { en: "Vertical alignment of inline or table-cell boxes.", ja: "インライン要素や表セルの縦方向配置。", es: "Alineación vertical de cajas en línea o de celdas de tabla.", fr: "Alignement vertical des boîtes en ligne ou des cellules de tableau.", de: "Vertikale Ausrichtung von Inline- oder Tabellenzellen-Boxen.", "pt-BR": "Alinhamento vertical de caixas em linha ou de células de tabela.", ko: "인라인 상자나 표 셀의 세로 정렬.", "zh-Hans": "行内框或表格单元格的垂直对齐。", "zh-Hant": "行內框或表格儲存格的垂直對齊。", hi: "इनलाइन या तालिका-सेल बॉक्स का ऊर्ध्वाधर संरेखण।", ar: "المحاذاة العمودية للمربعات المضمنة أو خلايا الجدول.", id: "Perataan vertikal kotak sebaris atau sel tabel." } },
  { name: "flex", syntax: "<grow> <shrink> <basis>", desc: { en: "Shorthand for flex-grow, flex-shrink and flex-basis.", ja: "flex-grow/shrink/basisの省略記法。", es: "Abreviatura de flex-grow, flex-shrink y flex-basis.", fr: "Raccourci pour flex-grow, flex-shrink et flex-basis.", de: "Kurzschreibweise für flex-grow, flex-shrink und flex-basis.", "pt-BR": "Atalho para flex-grow, flex-shrink e flex-basis.", ko: "flex-grow, flex-shrink, flex-basis의 단축 속성.", "zh-Hans": "flex-grow、flex-shrink 和 flex-basis 的简写。", "zh-Hant": "flex-grow、flex-shrink 和 flex-basis 的簡寫。", hi: "flex-grow, flex-shrink और flex-basis का संक्षिप्त रूप।", ar: "اختصار لـ flex-grow وflex-shrink وflex-basis.", id: "Singkatan untuk flex-grow, flex-shrink, dan flex-basis." } },
  { name: "flex-direction", syntax: "row | row-reverse | column | column-reverse", desc: { en: "Direction of the flex container's main axis.", ja: "フレックスコンテナの主軸方向。", es: "Dirección del eje principal del contenedor flex.", fr: "Direction de l'axe principal du conteneur flex.", de: "Richtung der Hauptachse des Flex-Containers.", "pt-BR": "Direção do eixo principal do contêiner flex.", ko: "플렉스 컨테이너 주축의 방향.", "zh-Hans": "弹性容器主轴的方向。", "zh-Hant": "彈性容器主軸的方向。", hi: "फ़्लेक्स कंटेनर की मुख्य धुरी की दिशा।", ar: "اتجاه المحور الرئيسي لحاوية flex.", id: "Arah sumbu utama kontainer flex." } },
  { name: "flex-wrap", syntax: "nowrap | wrap | wrap-reverse", desc: { en: "Whether flex items wrap onto multiple lines.", ja: "フレックス項目を折り返すか。", es: "Si los elementos flex se ajustan a varias líneas.", fr: "Si les éléments flex passent à la ligne sur plusieurs lignes.", de: "Ob Flex-Elemente auf mehrere Zeilen umbrechen.", "pt-BR": "Se os itens flex quebram para várias linhas.", ko: "플렉스 항목이 여러 줄로 줄바꿈되는지 여부.", "zh-Hans": "弹性项目是否换行到多行。", "zh-Hant": "彈性項目是否換行到多列。", hi: "क्या फ़्लेक्स आइटम कई पंक्तियों में लिपटते हैं।", ar: "ما إذا كانت عناصر flex تلتف على أسطر متعددة.", id: "Apakah item flex membungkus ke beberapa baris." } },
  { name: "justify-content", syntax: "flex-start | center | space-between …", desc: { en: "Alignment along the main axis.", ja: "主軸方向の配置。", es: "Alineación a lo largo del eje principal.", fr: "Alignement le long de l'axe principal.", de: "Ausrichtung entlang der Hauptachse.", "pt-BR": "Alinhamento ao longo do eixo principal.", ko: "주축 방향 정렬.", "zh-Hans": "沿主轴的对齐。", "zh-Hant": "沿主軸的對齊。", hi: "मुख्य धुरी के साथ संरेखण।", ar: "المحاذاة على طول المحور الرئيسي.", id: "Perataan di sepanjang sumbu utama." } },
  { name: "align-items", syntax: "stretch | center | flex-start …", desc: { en: "Alignment of items along the cross axis.", ja: "交差軸方向の項目配置。", es: "Alineación de los elementos a lo largo del eje transversal.", fr: "Alignement des éléments le long de l'axe transversal.", de: "Ausrichtung der Elemente entlang der Querachse.", "pt-BR": "Alinhamento dos itens ao longo do eixo transversal.", ko: "교차축 방향 항목 정렬.", "zh-Hans": "沿交叉轴的项目对齐。", "zh-Hant": "沿交叉軸的項目對齊。", hi: "क्रॉस धुरी के साथ आइटम का संरेखण।", ar: "محاذاة العناصر على طول المحور المتقاطع.", id: "Perataan item di sepanjang sumbu silang." } },
  { name: "align-content", syntax: "stretch | center | space-between …", desc: { en: "Alignment of wrapped lines along the cross axis.", ja: "複数行の交差軸方向の配置。", es: "Alineación de las líneas ajustadas a lo largo del eje transversal.", fr: "Alignement des lignes renvoyées le long de l'axe transversal.", de: "Ausrichtung umgebrochener Zeilen entlang der Querachse.", "pt-BR": "Alinhamento das linhas quebradas ao longo do eixo transversal.", ko: "교차축 방향으로 줄바꿈된 줄들의 정렬.", "zh-Hans": "沿交叉轴对齐换行后的行。", "zh-Hant": "沿交叉軸對齊換行後的列。", hi: "क्रॉस धुरी के साथ लिपटी हुई पंक्तियों का संरेखण।", ar: "محاذاة الأسطر الملتفة على طول المحور المتقاطع.", id: "Perataan baris yang dibungkus di sepanjang sumbu silang." } },
  { name: "gap", syntax: "<length> (row column)", desc: { en: "Space between flex or grid items.", ja: "フレックスやグリッド項目の間隔。", es: "Espacio entre elementos flex o de cuadrícula.", fr: "Espace entre les éléments flex ou de grille.", de: "Abstand zwischen Flex- oder Grid-Elementen.", "pt-BR": "Espaço entre itens flex ou de grade.", ko: "플렉스나 그리드 항목 사이의 간격.", "zh-Hans": "弹性或网格项目之间的间距。", "zh-Hant": "彈性或網格項目之間的間距。", hi: "फ़्लेक्स या ग्रिड आइटम के बीच का स्थान।", ar: "المسافة بين عناصر flex أو الشبكة.", id: "Jarak antara item flex atau grid." } },
  { name: "order", syntax: "<integer>", desc: { en: "Visual order of a flex or grid item.", ja: "フレックスやグリッド項目の表示順。", es: "Orden visual de un elemento flex o de cuadrícula.", fr: "Ordre visuel d'un élément flex ou de grille.", de: "Visuelle Reihenfolge eines Flex- oder Grid-Elements.", "pt-BR": "Ordem visual de um item flex ou de grade.", ko: "플렉스나 그리드 항목의 시각적 순서.", "zh-Hans": "弹性或网格项目的视觉顺序。", "zh-Hant": "彈性或網格項目的視覺順序。", hi: "किसी फ़्लेक्स या ग्रिड आइटम का दृश्य क्रम।", ar: "الترتيب المرئي لعنصر flex أو شبكة.", id: "Urutan visual item flex atau grid." } },
  { name: "grid-template-columns", syntax: "<track list> e.g. 1fr 2fr", desc: { en: "Column tracks of a grid.", ja: "グリッドの列トラック。", es: "Pistas de columna de una cuadrícula.", fr: "Pistes de colonnes d'une grille.", de: "Spaltenspuren eines Grids.", "pt-BR": "Trilhas de coluna de uma grade.", ko: "그리드의 열 트랙.", "zh-Hans": "网格的列轨道。", "zh-Hant": "網格的欄軌道。", hi: "ग्रिड के स्तंभ ट्रैक।", ar: "مسارات أعمدة الشبكة.", id: "Jalur kolom sebuah grid." } },
  { name: "grid-template-rows", syntax: "<track list> e.g. auto 1fr", desc: { en: "Row tracks of a grid.", ja: "グリッドの行トラック。", es: "Pistas de fila de una cuadrícula.", fr: "Pistes de lignes d'une grille.", de: "Zeilenspuren eines Grids.", "pt-BR": "Trilhas de linha de uma grade.", ko: "그리드의 행 트랙.", "zh-Hans": "网格的行轨道。", "zh-Hant": "網格的列軌道。", hi: "ग्रिड के पंक्ति ट्रैक।", ar: "مسارات صفوف الشبكة.", id: "Jalur baris sebuah grid." } },
  { name: "grid-column", syntax: "<start> / <end>", desc: { en: "Grid lines an item spans horizontally.", ja: "項目が横方向に占めるグリッド線。", es: "Líneas de cuadrícula que un elemento abarca horizontalmente.", fr: "Lignes de grille qu'un élément couvre horizontalement.", de: "Grid-Linien, die ein Element horizontal überspannt.", "pt-BR": "Linhas de grade que um item abrange horizontalmente.", ko: "항목이 가로로 차지하는 그리드 선.", "zh-Hans": "项目在水平方向跨越的网格线。", "zh-Hant": "項目在水平方向跨越的網格線。", hi: "ग्रिड रेखाएँ जिन्हें कोई आइटम क्षैतिज रूप से फैलाता है।", ar: "خطوط الشبكة التي يمتد عليها العنصر أفقيًا.", id: "Garis grid yang direntangkan item secara horizontal." } },
  { name: "grid-row", syntax: "<start> / <end>", desc: { en: "Grid lines an item spans vertically.", ja: "項目が縦方向に占めるグリッド線。", es: "Líneas de cuadrícula que un elemento abarca verticalmente.", fr: "Lignes de grille qu'un élément couvre verticalement.", de: "Grid-Linien, die ein Element vertikal überspannt.", "pt-BR": "Linhas de grade que um item abrange verticalmente.", ko: "항목이 세로로 차지하는 그리드 선.", "zh-Hans": "项目在垂直方向跨越的网格线。", "zh-Hant": "項目在垂直方向跨越的網格線。", hi: "ग्रिड रेखाएँ जिन्हें कोई आइटम ऊर्ध्वाधर रूप से फैलाता है।", ar: "خطوط الشبكة التي يمتد عليها العنصر عموديًا.", id: "Garis grid yang direntangkan item secara vertikal." } },
  { name: "place-items", syntax: "<align-items> <justify-items>", desc: { en: "Shorthand for aligning grid items both ways.", ja: "グリッド項目の両方向配置の省略記法。", es: "Abreviatura para alinear elementos de cuadrícula en ambas direcciones.", fr: "Raccourci pour aligner les éléments de grille dans les deux sens.", de: "Kurzschreibweise zum Ausrichten von Grid-Elementen in beide Richtungen.", "pt-BR": "Atalho para alinhar itens de grade nos dois sentidos.", ko: "그리드 항목을 양방향으로 정렬하는 단축 속성.", "zh-Hans": "双向对齐网格项目的简写。", "zh-Hant": "雙向對齊網格項目的簡寫。", hi: "ग्रिड आइटम को दोनों दिशाओं में संरेखित करने का संक्षिप्त रूप।", ar: "اختصار لمحاذاة عناصر الشبكة في كلا الاتجاهين.", id: "Singkatan untuk meratakan item grid ke dua arah." } },
  { name: "float", syntax: "left | right | none", desc: { en: "Wraps text and inline content around the element.", ja: "要素の周りにテキストなどを回り込ませる。", es: "Hace que el texto y el contenido en línea rodeen el elemento.", fr: "Fait s'enrouler le texte et le contenu en ligne autour de l'élément.", de: "Lässt Text und Inline-Inhalte um das Element fließen.", "pt-BR": "Faz o texto e o conteúdo em linha contornarem o elemento.", ko: "텍스트와 인라인 콘텐츠가 요소 주변으로 감싸지게 한다.", "zh-Hans": "使文本和行内内容环绕元素。", "zh-Hant": "使文字和行內內容環繞元素。", hi: "टेक्स्ट और इनलाइन सामग्री को तत्व के चारों ओर लपेटता है।", ar: "يلف النص والمحتوى المضمن حول العنصر.", id: "Membungkus teks dan konten sebaris di sekitar elemen." } },
  { name: "clear", syntax: "left | right | both | none", desc: { en: "Moves the element below floated elements.", ja: "浮動要素の下に要素を移動させる。", es: "Mueve el elemento debajo de los elementos flotantes.", fr: "Place l'élément sous les éléments flottants.", de: "Verschiebt das Element unter gefloatete Elemente.", "pt-BR": "Move o elemento para baixo dos elementos flutuantes.", ko: "부동 요소 아래로 요소를 이동시킨다.", "zh-Hans": "将元素移到浮动元素下方。", "zh-Hant": "將元素移到浮動元素下方。", hi: "तत्व को तैरते तत्वों के नीचे ले जाता है।", ar: "ينقل العنصر أسفل العناصر العائمة.", id: "Memindahkan elemen ke bawah elemen yang melayang." } },
  { name: "overflow", syntax: "visible | hidden | scroll | auto", desc: { en: "Behavior when content overflows the box.", ja: "内容がはみ出したときの挙動。", es: "Comportamiento cuando el contenido se desborda de la caja.", fr: "Comportement lorsque le contenu déborde de la boîte.", de: "Verhalten, wenn Inhalte über die Box hinausragen.", "pt-BR": "Comportamento quando o conteúdo transborda da caixa.", ko: "내용이 상자를 넘쳤을 때의 동작.", "zh-Hans": "内容溢出盒子时的行为。", "zh-Hant": "內容溢出方塊時的行為。", hi: "सामग्री के बॉक्स से बाहर निकलने पर व्यवहार।", ar: "السلوك عندما يفيض المحتوى عن المربع.", id: "Perilaku saat konten meluap dari kotak." } },
  { name: "visibility", syntax: "visible | hidden | collapse", desc: { en: "Whether the element is visible (space is kept).", ja: "要素を表示するか（場所は残る）。", es: "Si el elemento es visible (se conserva el espacio).", fr: "Si l'élément est visible (l'espace est conservé).", de: "Ob das Element sichtbar ist (Platz bleibt erhalten).", "pt-BR": "Se o elemento está visível (o espaço é mantido).", ko: "요소가 보이는지 여부(공간은 유지됨).", "zh-Hans": "元素是否可见（保留空间）。", "zh-Hant": "元素是否可見（保留空間）。", hi: "क्या तत्व दृश्यमान है (स्थान बना रहता है)।", ar: "ما إذا كان العنصر مرئيًا (تُحفظ المساحة).", id: "Apakah elemen terlihat (ruang tetap dipertahankan)." } },
  { name: "opacity", syntax: "<number 0–1> | <percentage>", desc: { en: "Transparency of an element.", ja: "要素の不透明度。", es: "Transparencia de un elemento.", fr: "Transparence d'un élément.", de: "Transparenz eines Elements.", "pt-BR": "Transparência de um elemento.", ko: "요소의 투명도.", "zh-Hans": "元素的透明度。", "zh-Hant": "元素的透明度。", hi: "किसी तत्व की पारदर्शिता।", ar: "شفافية العنصر.", id: "Transparansi sebuah elemen." } },
  { name: "z-index", syntax: "auto | <integer>", desc: { en: "Stacking order of positioned elements.", ja: "配置要素の重なり順。", es: "Orden de apilamiento de los elementos posicionados.", fr: "Ordre d'empilement des éléments positionnés.", de: "Stapelreihenfolge positionierter Elemente.", "pt-BR": "Ordem de empilhamento de elementos posicionados.", ko: "위치가 지정된 요소의 쌓임 순서.", "zh-Hans": "定位元素的堆叠顺序。", "zh-Hant": "定位元素的堆疊順序。", hi: "स्थित तत्वों का स्टैकिंग क्रम।", ar: "ترتيب تكديس العناصر المموضعة.", id: "Urutan penumpukan elemen yang diposisikan." } },
  { name: "box-shadow", syntax: "<x> <y> <blur> <spread> <color>", desc: { en: "Shadow cast by an element's box.", ja: "要素の箱が落とす影。", es: "Sombra proyectada por la caja de un elemento.", fr: "Ombre portée par la boîte d'un élément.", de: "Schatten, den die Box eines Elements wirft.", "pt-BR": "Sombra projetada pela caixa de um elemento.", ko: "요소의 상자가 드리우는 그림자.", "zh-Hans": "元素盒子投射的阴影。", "zh-Hant": "元素方塊投射的陰影。", hi: "किसी तत्व के बॉक्स द्वारा डाली गई छाया।", ar: "الظل الذي يلقيه مربع العنصر.", id: "Bayangan yang dihasilkan kotak sebuah elemen." } },
  { name: "cursor", syntax: "pointer | default | text | wait …", desc: { en: "Mouse cursor shown over the element.", ja: "要素上に表示するマウスカーソル。", es: "Cursor del ratón que se muestra sobre el elemento.", fr: "Curseur de souris affiché au-dessus de l'élément.", de: "Mauszeiger, der über dem Element angezeigt wird.", "pt-BR": "Cursor do mouse exibido sobre o elemento.", ko: "요소 위에 표시되는 마우스 커서.", "zh-Hans": "在元素上显示的鼠标光标。", "zh-Hant": "在元素上顯示的滑鼠游標。", hi: "तत्व के ऊपर दिखाया गया माउस कर्सर।", ar: "مؤشر الفأرة الذي يظهر فوق العنصر.", id: "Kursor mouse yang ditampilkan di atas elemen." } },
  { name: "pointer-events", syntax: "auto | none", desc: { en: "Whether the element receives pointer events.", ja: "ポインターイベントを受けるか。", es: "Si el elemento recibe eventos de puntero.", fr: "Si l'élément reçoit les événements de pointeur.", de: "Ob das Element Pointer-Ereignisse erhält.", "pt-BR": "Se o elemento recebe eventos de ponteiro.", ko: "요소가 포인터 이벤트를 받는지 여부.", "zh-Hans": "元素是否接收指针事件。", "zh-Hant": "元素是否接收指標事件。", hi: "क्या तत्व पॉइंटर इवेंट प्राप्त करता है।", ar: "ما إذا كان العنصر يتلقى أحداث المؤشر.", id: "Apakah elemen menerima peristiwa penunjuk." } },
  { name: "user-select", syntax: "auto | none | text | all", desc: { en: "Whether the user can select the text.", ja: "テキストを選択できるか。", es: "Si el usuario puede seleccionar el texto.", fr: "Si l'utilisateur peut sélectionner le texte.", de: "Ob der Nutzer den Text auswählen kann.", "pt-BR": "Se o usuário pode selecionar o texto.", ko: "사용자가 텍스트를 선택할 수 있는지 여부.", "zh-Hans": "用户是否可以选择文本。", "zh-Hant": "使用者是否可以選擇文字。", hi: "क्या उपयोगकर्ता टेक्स्ट का चयन कर सकता है।", ar: "ما إذا كان بإمكان المستخدم تحديد النص.", id: "Apakah pengguna dapat memilih teks." } },
  { name: "transition", syntax: "<property> <duration> <timing>", desc: { en: "Animated transitions between property values.", ja: "プロパティ値の変化をアニメーション化。", es: "Transiciones animadas entre valores de propiedades.", fr: "Transitions animées entre les valeurs des propriétés.", de: "Animierte Übergänge zwischen Eigenschaftswerten.", "pt-BR": "Transições animadas entre valores de propriedades.", ko: "속성 값 사이의 애니메이션 전환.", "zh-Hans": "属性值之间的动画过渡。", "zh-Hant": "屬性值之間的動畫轉場。", hi: "गुण मानों के बीच एनिमेटेड संक्रमण।", ar: "انتقالات متحركة بين قيم الخصائص.", id: "Transisi animasi antar nilai properti." } },
  { name: "transform", syntax: "translate() | rotate() | scale() …", desc: { en: "Moves, rotates or scales an element visually.", ja: "要素を移動・回転・拡大縮小して見せる。", es: "Mueve, rota o escala un elemento visualmente.", fr: "Déplace, fait pivoter ou met à l'échelle un élément visuellement.", de: "Verschiebt, dreht oder skaliert ein Element visuell.", "pt-BR": "Move, gira ou dimensiona um elemento visualmente.", ko: "요소를 시각적으로 이동·회전·확대/축소한다.", "zh-Hans": "在视觉上移动、旋转或缩放元素。", "zh-Hant": "在視覺上移動、旋轉或縮放元素。", hi: "किसी तत्व को दृश्य रूप से स्थानांतरित, घुमाता या स्केल करता है।", ar: "ينقل العنصر أو يديره أو يغيّر حجمه بصريًا.", id: "Memindahkan, memutar, atau menskalakan elemen secara visual." } },
  { name: "animation", syntax: "<name> <duration> <timing> …", desc: { en: "Shorthand for keyframe animations.", ja: "キーフレームアニメーションの省略記法。", es: "Abreviatura de las animaciones de fotogramas clave.", fr: "Raccourci pour les animations par images clés.", de: "Kurzschreibweise für Keyframe-Animationen.", "pt-BR": "Atalho para animações de quadros-chave.", ko: "키프레임 애니메이션의 단축 속성.", "zh-Hans": "关键帧动画的简写。", "zh-Hant": "關鍵影格動畫的簡寫。", hi: "कीफ़्रेम एनिमेशन का संक्षिप्त रूप।", ar: "اختصار لرسوم keyframe المتحركة.", id: "Singkatan untuk animasi keyframe." } },
  { name: "list-style", syntax: "<type> <position> <image>", desc: { en: "Marker style of list items.", ja: "リストマーカーのスタイル。", es: "Estilo del marcador de los elementos de lista.", fr: "Style du marqueur des éléments de liste.", de: "Marker-Stil von Listeneinträgen.", "pt-BR": "Estilo do marcador dos itens de lista.", ko: "목록 항목 마커의 스타일.", "zh-Hans": "列表项标记的样式。", "zh-Hant": "清單項目標記的樣式。", hi: "सूची आइटम की मार्कर शैली।", ar: "نمط علامة عناصر القائمة.", id: "Gaya penanda item daftar." } },
  { name: "object-fit", syntax: "fill | contain | cover | none", desc: { en: "How replaced content fits its box.", ja: "置換コンテンツの箱への収め方。", es: "Cómo se ajusta el contenido reemplazado a su caja.", fr: "Comment le contenu remplacé s'adapte à sa boîte.", de: "Wie ersetzte Inhalte in ihre Box eingepasst werden.", "pt-BR": "Como o conteúdo substituído se encaixa em sua caixa.", ko: "대체 콘텐츠가 상자에 맞춰지는 방식.", "zh-Hans": "替换内容如何适应其盒子。", "zh-Hant": "替換內容如何適應其方塊。", hi: "प्रतिस्थापित सामग्री अपने बॉक्स में कैसे फिट होती है।", ar: "كيف يتناسب المحتوى المستبدل مع مربعه.", id: "Bagaimana konten yang diganti menyesuaikan kotaknya." } },
  { name: "aspect-ratio", syntax: "<ratio> e.g. 16 / 9 | auto", desc: { en: "Preferred width-to-height ratio of a box.", ja: "箱の望ましい縦横比。", es: "Relación de aspecto preferida de una caja.", fr: "Rapport largeur/hauteur préféré d'une boîte.", de: "Bevorzugtes Breiten-Höhen-Verhältnis einer Box.", "pt-BR": "Proporção largura-altura preferida de uma caixa.", ko: "상자의 선호 너비 대 높이 비율.", "zh-Hans": "盒子首选的宽高比。", "zh-Hant": "方塊偏好的寬高比。", hi: "किसी बॉक्स का पसंदीदा चौड़ाई-से-ऊँचाई अनुपात।", ar: "نسبة العرض إلى الارتفاع المفضلة للمربع.", id: "Rasio lebar-terhadap-tinggi yang disukai sebuah kotak." } },
];

export default function UiReference({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [tab, setTab] = useState<"html" | "css">("html");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const raw = query.trim();
  const matchesDesc = (desc: LocalizedText) =>
    Object.values(desc).some((d) => d.toLowerCase().includes(q) || d.includes(raw));
  const htmlResults = useMemo(
    () =>
      HTML_ENTRIES.filter(
        (e) => q === "" || e.name.toLowerCase().includes(q) || matchesDesc(e.desc),
      ),
    [q, query],
  );
  const cssResults = useMemo(
    () =>
      CSS_ENTRIES.filter(
        (e) =>
          q === "" ||
          e.name.toLowerCase().includes(q) ||
          e.syntax.toLowerCase().includes(q) ||
          matchesDesc(e.desc),
      ),
    [q, query],
  );

  return (
    <div>
      <div className="yt-row" style={{ flexWrap: "wrap", alignItems: "end" }}>
        <div style={{ flex: "1 1 260px" }}>
          <label className="yt-label" htmlFor="ref-search">
            {s.search}
          </label>
          <input
            id="ref-search"
            className="yt-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={s.searchPlaceholder}
          />
        </div>
        <div className="yt-segmented" role="tablist" aria-label={s.refType}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "html"}
            onClick={() => setTab("html")}
          >
            {s.htmlTab}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "css"}
            onClick={() => setTab("css")}
          >
            {s.cssTab}
          </button>
        </div>
      </div>
      {tab === "html" ? (
        <div>
          <p className="yt-muted">
            {htmlResults.length} {s.count}
          </p>
          {htmlResults.length === 0 ? (
            <p className="yt-muted">{s.noResults}</p>
          ) : (
            <table className="yt-table">
              <thead>
                <tr>
                  <th>{s.name}</th>
                  <th>{s.description}</th>
                </tr>
              </thead>
              <tbody>
                {htmlResults.map((e) => (
                  <tr key={e.name}>
                    <td>
                      <code>&lt;{e.name}&gt;</code>
                    </td>
                    <td>{e.desc[locale] ?? e.desc.en}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <div>
          <p className="yt-muted">
            {cssResults.length} {s.count}
          </p>
          {cssResults.length === 0 ? (
            <p className="yt-muted">{s.noResults}</p>
          ) : (
            <table className="yt-table">
              <thead>
                <tr>
                  <th>{s.name}</th>
                  <th>{s.syntax}</th>
                  <th>{s.description}</th>
                </tr>
              </thead>
              <tbody>
                {cssResults.map((e) => (
                  <tr key={e.name}>
                    <td>
                      <code>{e.name}</code>
                    </td>
                    <td>
                      <code>{e.syntax}</code>
                    </td>
                    <td>{e.desc[locale] ?? e.desc.en}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
