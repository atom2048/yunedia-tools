/**
 * Portal page body content in all 12 locales.
 *
 * UI chrome strings live in @yunedia/i18n and tool names/descriptions in
 * @yunedia/tool-registry; this module holds the portal's own page bodies
 * (legal pages, home, workspace, tool detail labels). Paragraphs may contain
 * inline HTML (links, emphasis) and are rendered with set:html. Placeholders:
 * "__CONTACT__" is replaced with the localized contact URL, "__TOTAL__" with
 * the total tool count. Lookups always fall back to English via pick().
 */
import type { Locale } from "@yunedia/i18n";

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

export interface LegalContent {
  description: string;
  /** Paragraphs shown before the first heading (may be empty). */
  intro: string[];
  sections: LegalSection[];
}

export function pick<T>(dict: Record<Locale, T>, locale: Locale): T {
  return dict[locale] ?? dict.en;
}

const ADSENSE_URL =
  '<a href="https://policies.google.com/technologies/partner-sites">policies.google.com/technologies/partner-sites</a>';

export const privacyContent: Record<Locale, LegalContent> = {
  en: {
    description:
      "The Yunedia Tools privacy policy. Your input is processed locally in your browser and is not uploaded.",
    intro: [],
    sections: [
      {
        heading: "How your input is processed",
        paragraphs: [
          "Every Yunedia Tools tool processes the text, images and files you enter locally in your browser. Unless a tool explicitly states otherwise, your input is never uploaded to a server. Tools that handle sensitive data, such as JWTs, also run entirely on your device.",
        ],
      },
      {
        heading: "Storage on your device",
        paragraphs: [
          "Some tools store settings, notes or history in your browser's localStorage or IndexedDB so the tools are more convenient to use. This data stays on your device and is not transmitted to us. Each tool provides a way to delete its history or stored data, and clearing the site's data in your browser removes everything.",
        ],
      },
      {
        heading: "No cross-site tracking",
        paragraphs: [
          "We do not track you across sites, we do not fingerprint your device, and we never collect your input for advertising. If aggregate analytics are used at all, they are limited to privacy-friendly, cookieless measurement such as Cloudflare Web Analytics.",
        ],
      },
      {
        heading: "Anonymous usage counts",
        paragraphs: [
          "To learn which tools are useful, this site counts anonymous usage events: which tool was used, whether it completed successfully, the page language, and a coarse device type (mobile, tablet, or desktop). Events are counted per page view using a random number generated in your browser's memory for that view only; it is never stored on your device and cannot identify you. We never collect the text you type, the files you open, QR code contents, passwords, or any account information — your content never leaves your device, and usage events contain none of it. Individual events are folded into daily totals; the per-view random numbers are kept, hashed, for at most 48 hours so that repeat actions within one view are counted once. Our own testing and automated checks are excluded from the counts.",
        ],
      },
      {
        heading: "Advertising",
        paragraphs: [
          "Advertising with Google AdSense is planned for the future, but it is not active yet: no ad tags are loaded on this site today. In regions where consent is required, no ad tags or optional tracking tags will be loaded without a consent mechanism. This policy will be updated before advertising is enabled.",
        ],
      },
      {
        heading: "Advertising and cookies",
        paragraphs: [
          `Some pages may display ads served by Google AdSense. Ads are disabled in the European Economic Area, the United Kingdom and Switzerland. We never share the content you enter into tools with advertising partners, and pages that handle sensitive data never show ads. Where ads are shown, Google may use cookies to personalize them; see how Google uses data from partner sites at ${ADSENSE_URL}.`,
        ],
      },
      {
        heading: "Settings cookie",
        paragraphs: [
          "When you explicitly choose a language or a theme (light, dark, or system), we store that choice in a single first-party cookie named \"yunedia-tools-prefs\", shared across *.yunedia.com so every tool remembers it. It contains only those two settings, is kept for one year, and is never used for tracking or advertising. No cookie is set until you make a choice, and clearing your browser cookies resets the settings.",
        ],
      },
      {
        heading: "Recently used tools cookie",
        paragraphs: [
          "When you follow a link to a tool from any Yunedia Tools page, we store the IDs of up to eight recently used tools in a first-party cookie named \"yunedia-tools-recents\", shared across *.yunedia.com, so the portal can show a \"Recently used\" list. It contains only tool IDs — never your input, your content, or anything that identifies you personally — and it is never used for cross-site tracking or advertising. It is kept for 30 days, and clearing your browser cookies removes it.",
        ],
      },
      {
        heading: "Questions",
        paragraphs: [
          'Privacy questions are accepted through the <a href="__CONTACT__">contact page</a>.',
        ],
      },
    ],
  },
  ja: {
    description:
      "Yunedia Toolsのプライバシーポリシー。入力データはブラウザ内で処理され、端末の外に送信されません。",
    intro: [],
    sections: [
      {
        heading: "入力データの処理",
        paragraphs: [
          "Yunedia Toolsの各ツールは、入力した文章・画像・ファイルなどを、原則としてあなたのブラウザ内でのみ処理します。ツールが明示的に説明している場合を除き、入力内容がサーバーへアップロードされることはありません。JWTやパスワードのような機密性の高い情報を扱うツールも、端末内処理のみで動作します。",
        ],
      },
      {
        heading: "端末内への保存",
        paragraphs: [
          "一部のツールは、設定やメモ、履歴などを、あなたの端末のlocalStorageやIndexedDBに保存します。これらは利便性のためのもので、サーバーには送信されません。各ツールの画面から履歴の削除や保存データの消去ができます。ブラウザのサイトデータを削除することでも、保存内容を完全に消去できます。",
        ],
      },
      {
        heading: "トラッキングについて",
        paragraphs: [
          "サイトをまたぐ追跡、フィンガープリンティング、広告目的での入力内容の収集は行いません。アクセス解析を行う場合は、Cloudflare Web Analyticsのような、Cookieを使わず個人を特定しない集計型の仕組みのみを使用します。",
        ],
      },
      {
        heading: "匿名の利用状況カウントについて",
        paragraphs: [
          "どのツールが役に立っているかを知るため、本サイトは匿名の利用イベントを数えます。対象は「どのツールが使われたか」「正常に完了したか」「ページの言語」「大まかなデバイス種別（モバイル／タブレット／デスクトップ）」だけです。イベントはページ表示ごとに、ブラウザのメモリ上でのみ生成されるランダムな番号で数えます。この番号が端末に保存されることはなく、個人を特定できません。入力した文字列、開いたファイル、QRコードの内容、パスワード、アカウント情報は一切収集しません。コンテンツが端末の外に出ることはなく、利用イベントにも含まれません。個別のイベントは日次合計に集計され、表示ごとの番号はハッシュ化したうえで最大48時間だけ保持します（同じ表示内の繰り返しを1回に数えるため）。運営者自身のテストや自動チェックはカウントから除外されます。",
        ],
      },
      {
        heading: "広告について",
        paragraphs: [
          "将来的にGoogle AdSenseによる広告の導入を計画していますが、現時点では広告は有効化されておらず、広告タグは読み込まれていません。同意が必要な地域では、同意取得の仕組みなしに広告タグや任意のトラッキングタグを読み込むことはありません。広告を有効化する際は、このポリシーを更新して事前にお知らせします。",
        ],
      },
      {
        heading: "広告とCookieについて",
        paragraphs: [
          `一部のページでは、Google AdSenseによる広告が表示される場合があります。広告は、欧州経済領域（EEA）、英国、スイスでは無効化されています。ツールに入力した内容を広告パートナーと共有することは決してありません。また、機密データを扱うページに広告が表示されることもありません。広告が表示される場合、GoogleはパーソナライズのためにCookieを使用することがあります。パートナーサイトから取得したデータのGoogleによる利用については、${ADSENSE_URL}をご覧ください。`,
        ],
      },
      {
        heading: "設定Cookie",
        paragraphs: [
          "言語またはテーマ（ライト／ダーク／システム）を明示的に選択した場合、その選択を「yunedia-tools-prefs」という単一のファーストパーティCookieに保存し、*.yunedia.com全体で共有して全ツールで記憶します。保存されるのはこの2つの設定のみで、保存期間は1年、トラッキングや広告には使用しません。選択するまでCookieは設定されず、ブラウザのCookieを削除すれば設定はリセットされます。",
        ],
      },
      {
        heading: "最近使ったツールのCookie",
        paragraphs: [
          "Yunedia Toolsのページ内のリンクからツールを開くと、最近使ったツール（最大8件）のIDを「yunedia-tools-recents」というファーストパーティCookieに保存し、*.yunedia.com全体で共有します。ポータルで「最近使ったツール」を表示するためのものです。保存されるのはツールIDのみで、入力内容や個人を特定する情報は一切含まれません。サイトをまたぐ追跡や広告には使用しません。保存期間は30日で、ブラウザのCookieを削除すれば消去できます。",
        ],
      },
      {
        heading: "お問い合わせ",
        paragraphs: [
          'プライバシーに関する質問は、<a href="__CONTACT__">お問い合わせページ</a>から受け付けています。',
        ],
      },
    ],
  },
  es: {
    description:
      "La política de privacidad de Yunedia Tools. Los datos que introduces se procesan localmente en tu navegador y no se suben a ningún servidor.",
    intro: [],
    sections: [
      {
        heading: "Cómo se procesan tus datos",
        paragraphs: [
          "Todas las herramientas de Yunedia Tools procesan el texto, las imágenes y los archivos que introduces de forma local en tu navegador. A menos que una herramienta indique explícitamente lo contrario, tus datos nunca se suben a un servidor. Las herramientas que manejan datos sensibles, como los JWT, también funcionan por completo en tu dispositivo.",
        ],
      },
      {
        heading: "Almacenamiento en tu dispositivo",
        paragraphs: [
          "Algunas herramientas guardan ajustes, notas o el historial en el localStorage o IndexedDB de tu navegador para que resulten más cómodas de usar. Estos datos permanecen en tu dispositivo y no se nos transmiten. Cada herramienta ofrece una forma de eliminar su historial o sus datos guardados, y borrar los datos del sitio en tu navegador lo elimina todo.",
        ],
      },
      {
        heading: "Sin seguimiento entre sitios",
        paragraphs: [
          "No te rastreamos entre sitios, no creamos huellas digitales de tu dispositivo y nunca recopilamos tus datos con fines publicitarios. Si se utiliza algún tipo de analítica agregada, se limita a mediciones respetuosas con la privacidad y sin cookies, como Cloudflare Web Analytics.",
        ],
      },
      {
        heading: "Recuentos anónimos de uso",
        paragraphs: [
          "Para saber qué herramientas resultan útiles, este sitio cuenta eventos anónimos de uso: qué herramienta se utilizó, si se completó correctamente, el idioma de la página y un tipo de dispositivo general (móvil, tableta u ordenador). Los eventos se cuentan por cada vista de página mediante un número aleatorio generado en la memoria de tu navegador solo para esa vista; nunca se guarda en tu dispositivo y no puede identificarte. Nunca recopilamos el texto que escribes, los archivos que abres, el contenido de los códigos QR, las contraseñas ni ninguna información de cuenta: tu contenido nunca sale de tu dispositivo y los eventos de uso no contienen nada de ello. Los eventos individuales se agregan en totales diarios; los números aleatorios de cada vista se conservan, con hash aplicado, durante un máximo de 48 horas para que las acciones repetidas dentro de una misma vista se cuenten una sola vez. Nuestras propias pruebas y comprobaciones automáticas se excluyen de los recuentos.",
        ],
      },
      {
        heading: "Publicidad",
        paragraphs: [
          "La publicidad con Google AdSense está prevista para el futuro, pero aún no está activa: hoy no se carga ninguna etiqueta publicitaria en este sitio. En las regiones donde se requiere consentimiento, no se cargará ninguna etiqueta publicitaria ni de seguimiento opcional sin un mecanismo de consentimiento. Esta política se actualizará antes de activar la publicidad.",
        ],
      },
      {
        heading: "Publicidad y cookies",
        paragraphs: [
          `Algunas páginas pueden mostrar anuncios servidos por Google AdSense. Los anuncios están desactivados en el Espacio Económico Europeo, el Reino Unido y Suiza. Nunca compartimos el contenido que introduces en las herramientas con socios publicitarios, y las páginas que manejan datos sensibles nunca muestran anuncios. Cuando se muestran anuncios, Google puede usar cookies para personalizarlos; consulta cómo utiliza Google los datos de los sitios asociados en ${ADSENSE_URL}.`,
        ],
      },
      {
        heading: "Cookie de configuración",
        paragraphs: [
          "Cuando eliges explícitamente un idioma o un tema (claro, oscuro o sistema), guardamos esa elección en una única cookie propia llamada «yunedia-tools-prefs», compartida en *.yunedia.com para que todas las herramientas la recuerden. Contiene solo esos dos ajustes, se conserva durante un año y nunca se usa para rastreo ni publicidad. No se establece ninguna cookie hasta que haces una elección, y borrar las cookies del navegador restablece los ajustes.",
        ],
      },
      {
        heading: "Cookie de herramientas recientes",
        paragraphs: [
          "Cuando sigues un enlace a una herramienta desde cualquier página de Yunedia Tools, guardamos los ID de hasta ocho herramientas usadas recientemente en una cookie propia llamada «yunedia-tools-recents», compartida en *.yunedia.com, para que el portal pueda mostrar una lista de «Usadas recientemente». Contiene solo ID de herramientas (nunca tus datos, tu contenido ni nada que te identifique personalmente) y nunca se usa para rastreo entre sitios ni para publicidad. Se conserva durante 30 días y se elimina al borrar las cookies del navegador.",
        ],
      },
      {
        heading: "Preguntas",
        paragraphs: [
          'Las preguntas sobre privacidad se aceptan a través de la <a href="__CONTACT__">página de contacto</a>.',
        ],
      },
    ],
  },
  fr: {
    description:
      "La politique de confidentialité de Yunedia Tools. Vos données sont traitées localement dans votre navigateur et ne sont pas téléversées.",
    intro: [],
    sections: [
      {
        heading: "Comment vos données sont traitées",
        paragraphs: [
          "Chaque outil Yunedia Tools traite le texte, les images et les fichiers que vous saisissez localement dans votre navigateur. Sauf indication contraire explicite d'un outil, vos données ne sont jamais téléversées vers un serveur. Les outils qui traitent des données sensibles, comme les JWT, fonctionnent eux aussi entièrement sur votre appareil.",
        ],
      },
      {
        heading: "Stockage sur votre appareil",
        paragraphs: [
          "Certains outils enregistrent des réglages, des notes ou un historique dans le localStorage ou IndexedDB de votre navigateur afin d'être plus pratiques à utiliser. Ces données restent sur votre appareil et ne nous sont pas transmises. Chaque outil permet de supprimer son historique ou ses données enregistrées, et effacer les données du site dans votre navigateur supprime tout.",
        ],
      },
      {
        heading: "Aucun suivi intersites",
        paragraphs: [
          "Nous ne vous suivons pas d'un site à l'autre, nous ne prenons pas l'empreinte de votre appareil et nous ne collectons jamais vos données à des fins publicitaires. Si des statistiques agrégées sont utilisées, elles se limitent à des mesures respectueuses de la vie privée et sans cookies, comme Cloudflare Web Analytics.",
        ],
      },
      {
        heading: "Comptages anonymes d’utilisation",
        paragraphs: [
          "Pour savoir quels outils sont utiles, ce site compte des événements d’utilisation anonymes : quel outil a été utilisé, s’il s’est terminé avec succès, la langue de la page et un type d’appareil approximatif (mobile, tablette ou ordinateur de bureau). Les événements sont comptés par affichage de page à l’aide d’un nombre aléatoire généré dans la mémoire de votre navigateur pour cet affichage uniquement ; il n’est jamais enregistré sur votre appareil et ne peut pas vous identifier. Nous ne collectons jamais le texte que vous saisissez, les fichiers que vous ouvrez, le contenu des codes QR, les mots de passe ni aucune information de compte : votre contenu ne quitte jamais votre appareil et les événements d’utilisation n’en contiennent rien. Les événements individuels sont regroupés en totaux quotidiens ; les nombres aléatoires par affichage sont conservés, sous forme hachée, pendant 48 heures au maximum, afin que les actions répétées au sein d’un même affichage ne soient comptées qu’une fois. Nos propres tests et contrôles automatisés sont exclus des comptages.",
        ],
      },
      {
        heading: "Publicité",
        paragraphs: [
          "La publicité via Google AdSense est prévue pour l'avenir, mais elle n'est pas encore active : aucune balise publicitaire n'est chargée sur ce site aujourd'hui. Dans les régions où le consentement est requis, aucune balise publicitaire ou de suivi facultatif ne sera chargée sans mécanisme de consentement. Cette politique sera mise à jour avant l'activation de la publicité.",
        ],
      },
      {
        heading: "Publicité et cookies",
        paragraphs: [
          `Certaines pages peuvent afficher des annonces diffusées par Google AdSense. Les annonces sont désactivées dans l'Espace économique européen, au Royaume-Uni et en Suisse. Nous ne partageons jamais le contenu que vous saisissez dans les outils avec des partenaires publicitaires, et les pages qui traitent des données sensibles n'affichent jamais d'annonces. Lorsque des annonces sont affichées, Google peut utiliser des cookies pour les personnaliser ; consultez la page ${ADSENSE_URL} pour savoir comment Google utilise les données provenant des sites partenaires.`,
        ],
      },
      {
        heading: "Cookie de préférences",
        paragraphs: [
          "Lorsque vous choisissez explicitement une langue ou un thème (clair, sombre ou système), nous enregistrons ce choix dans un unique cookie propriétaire nommé « yunedia-tools-prefs », partagé sur *.yunedia.com afin que chaque outil s’en souvienne. Il ne contient que ces deux réglages, est conservé un an et n’est jamais utilisé à des fins de suivi ou de publicité. Aucun cookie n’est déposé avant votre choix, et effacer les cookies du navigateur réinitialise les réglages.",
        ],
      },
      {
        heading: "Cookie des outils récents",
        paragraphs: [
          "Lorsque vous suivez un lien vers un outil depuis n'importe quelle page de Yunedia Tools, nous enregistrons les identifiants de huit outils récents au maximum dans un cookie propriétaire nommé « yunedia-tools-recents », partagé sur *.yunedia.com, afin que le portail puisse afficher une liste « Utilisés récemment ». Il ne contient que des identifiants d'outils (jamais vos saisies, votre contenu ou quoi que ce soit qui vous identifie personnellement) et n'est jamais utilisé à des fins de suivi intersites ou de publicité. Il est conservé 30 jours, et effacer les cookies du navigateur le supprime.",
        ],
      },
      {
        heading: "Questions",
        paragraphs: [
          'Les questions relatives à la confidentialité sont acceptées via la <a href="__CONTACT__">page de contact</a>.',
        ],
      },
    ],
  },
  de: {
    description:
      "Die Datenschutzerklärung von Yunedia Tools. Ihre Eingaben werden lokal in Ihrem Browser verarbeitet und nicht hochgeladen.",
    intro: [],
    sections: [
      {
        heading: "Wie Ihre Eingaben verarbeitet werden",
        paragraphs: [
          "Jedes Tool von Yunedia Tools verarbeitet die von Ihnen eingegebenen Texte, Bilder und Dateien lokal in Ihrem Browser. Sofern ein Tool nicht ausdrücklich etwas anderes angibt, werden Ihre Eingaben niemals auf einen Server hochgeladen. Auch Tools, die sensible Daten wie JWTs verarbeiten, laufen vollständig auf Ihrem Gerät.",
        ],
      },
      {
        heading: "Speicherung auf Ihrem Gerät",
        paragraphs: [
          "Einige Tools speichern Einstellungen, Notizen oder den Verlauf im localStorage oder in der IndexedDB Ihres Browsers, damit sie bequemer zu nutzen sind. Diese Daten verbleiben auf Ihrem Gerät und werden nicht an uns übermittelt. Jedes Tool bietet eine Möglichkeit, seinen Verlauf oder gespeicherte Daten zu löschen, und das Löschen der Websitedaten in Ihrem Browser entfernt alles.",
        ],
      },
      {
        heading: "Kein seitenübergreifendes Tracking",
        paragraphs: [
          "Wir verfolgen Sie nicht über Websites hinweg, erstellen keinen Fingerabdruck Ihres Geräts und sammeln Ihre Eingaben niemals für Werbezwecke. Falls überhaupt aggregierte Analysen verwendet werden, beschränken sie sich auf datenschutzfreundliche, cookiefreie Messverfahren wie Cloudflare Web Analytics.",
        ],
      },
      {
        heading: "Anonyme Nutzungszählung",
        paragraphs: [
          "Um zu erfahren, welche Tools nützlich sind, zählt diese Website anonyme Nutzungsereignisse: welches Tool verwendet wurde, ob es erfolgreich abgeschlossen wurde, die Sprache der Seite und einen groben Gerätetyp (Mobilgerät, Tablet oder Desktop). Die Ereignisse werden pro Seitenaufruf anhand einer Zufallszahl gezählt, die nur für diesen Aufruf im Speicher Ihres Browsers erzeugt wird; sie wird niemals auf Ihrem Gerät gespeichert und kann Sie nicht identifizieren. Wir sammeln niemals den von Ihnen eingegebenen Text, die von Ihnen geöffneten Dateien, Inhalte von QR-Codes, Passwörter oder Kontoinformationen — Ihre Inhalte verlassen Ihr Gerät nicht, und Nutzungsereignisse enthalten nichts davon. Einzelne Ereignisse werden in Tagessummen zusammengefasst; die Zufallszahlen pro Aufruf werden gehasht für höchstens 48 Stunden aufbewahrt, damit wiederholte Aktionen innerhalb eines Aufrufs nur einmal gezählt werden. Unsere eigenen Tests und automatisierten Prüfungen sind von der Zählung ausgenommen.",
        ],
      },
      {
        heading: "Werbung",
        paragraphs: [
          "Werbung mit Google AdSense ist für die Zukunft geplant, aber noch nicht aktiv: Auf dieser Website werden derzeit keine Werbe-Tags geladen. In Regionen, in denen eine Einwilligung erforderlich ist, werden ohne Einwilligungsmechanismus keine Werbe-Tags oder optionalen Tracking-Tags geladen. Diese Erklärung wird aktualisiert, bevor Werbung aktiviert wird.",
        ],
      },
      {
        heading: "Werbung und Cookies",
        paragraphs: [
          `Einige Seiten können Anzeigen anzeigen, die von Google AdSense ausgeliefert werden. Anzeigen sind im Europäischen Wirtschaftsraum, im Vereinigten Königreich und in der Schweiz deaktiviert. Wir geben die Inhalte, die Sie in Tools eingeben, niemals an Werbepartner weiter, und Seiten, die sensible Daten verarbeiten, zeigen niemals Anzeigen. Wo Anzeigen gezeigt werden, kann Google Cookies verwenden, um sie zu personalisieren; wie Google Daten von Partner-Websites verwendet, erfahren Sie unter ${ADSENSE_URL}.`,
        ],
      },
      {
        heading: "Einstellungs-Cookie",
        paragraphs: [
          "Wenn Sie ausdrücklich eine Sprache oder ein Design (Hell, Dunkel oder System) wählen, speichern wir diese Wahl in einem einzigen Erstanbieter-Cookie namens „yunedia-tools-prefs“, das auf *.yunedia.com geteilt wird, damit sich jedes Tool daran erinnert. Es enthält nur diese beiden Einstellungen, wird ein Jahr aufbewahrt und niemals für Tracking oder Werbung verwendet. Vor Ihrer Wahl wird kein Cookie gesetzt, und das Löschen der Browser-Cookies setzt die Einstellungen zurück.",
        ],
      },
      {
        heading: "Cookie für zuletzt verwendete Tools",
        paragraphs: [
          "Wenn Sie auf einer beliebigen Yunedia Tools-Seite einem Link zu einem Tool folgen, speichern wir die IDs von bis zu acht zuletzt verwendeten Tools in einem Erstanbieter-Cookie namens „yunedia-tools-recents“, das auf *.yunedia.com geteilt wird, damit das Portal eine Liste der zuletzt verwendeten Tools anzeigen kann. Es enthält nur Tool-IDs (niemals Ihre Eingaben, Ihre Inhalte oder Daten, die Sie persönlich identifizieren) und wird niemals für websiteübergreifendes Tracking oder Werbung verwendet. Es wird 30 Tage aufbewahrt, und das Löschen der Browser-Cookies entfernt es.",
        ],
      },
      {
        heading: "Fragen",
        paragraphs: [
          'Fragen zum Datenschutz können Sie über die <a href="__CONTACT__">Kontaktseite</a> stellen.',
        ],
      },
    ],
  },
  "pt-BR": {
    description:
      "A política de privacidade do Yunedia Tools. Seus dados são processados localmente no seu navegador e não são enviados a servidores.",
    intro: [],
    sections: [
      {
        heading: "Como seus dados são processados",
        paragraphs: [
          "Todas as ferramentas do Yunedia Tools processam o texto, as imagens e os arquivos que você insere localmente no seu navegador. A menos que uma ferramenta declare explicitamente o contrário, seus dados nunca são enviados a um servidor. As ferramentas que lidam com dados sensíveis, como JWTs, também funcionam inteiramente no seu dispositivo.",
        ],
      },
      {
        heading: "Armazenamento no seu dispositivo",
        paragraphs: [
          "Algumas ferramentas salvam configurações, notas ou histórico no localStorage ou no IndexedDB do seu navegador para serem mais convenientes de usar. Esses dados permanecem no seu dispositivo e não são transmitidos para nós. Cada ferramenta oferece uma forma de excluir seu histórico ou os dados salvos, e limpar os dados do site no navegador remove tudo.",
        ],
      },
      {
        heading: "Sem rastreamento entre sites",
        paragraphs: [
          "Não rastreamos você entre sites, não criamos impressão digital do seu dispositivo e nunca coletamos seus dados para publicidade. Se alguma análise agregada for usada, ela se limita a medições que respeitam a privacidade e não usam cookies, como o Cloudflare Web Analytics.",
        ],
      },
      {
        heading: "Contagens anônimas de uso",
        paragraphs: [
          "Para saber quais ferramentas são úteis, este site conta eventos anônimos de uso: qual ferramenta foi usada, se ela foi concluída com sucesso, o idioma da página e um tipo geral de dispositivo (celular, tablet ou computador). Os eventos são contados por visualização de página usando um número aleatório gerado na memória do seu navegador apenas para aquela visualização; ele nunca é salvo no seu dispositivo e não pode identificar você. Nunca coletamos o texto que você digita, os arquivos que você abre, o conteúdo de códigos QR, senhas ou qualquer informação de conta — seu conteúdo nunca sai do seu dispositivo, e os eventos de uso não contêm nada disso. Os eventos individuais são agregados em totais diários; os números aleatórios de cada visualização são mantidos, com hash, por no máximo 48 horas, para que ações repetidas dentro de uma mesma visualização sejam contadas uma única vez. Nossos próprios testes e verificações automáticas são excluídos das contagens.",
        ],
      },
      {
        heading: "Publicidade",
        paragraphs: [
          "A publicidade com o Google AdSense está planejada para o futuro, mas ainda não está ativa: nenhuma tag de anúncio é carregada neste site hoje. Nas regiões em que o consentimento é exigido, nenhuma tag de anúncio ou de rastreamento opcional será carregada sem um mecanismo de consentimento. Esta política será atualizada antes de a publicidade ser ativada.",
        ],
      },
      {
        heading: "Publicidade e cookies",
        paragraphs: [
          `Algumas páginas podem exibir anúncios veiculados pelo Google AdSense. Os anúncios estão desativados no Espaço Econômico Europeu, no Reino Unido e na Suíça. Nunca compartilhamos o conteúdo que você insere nas ferramentas com parceiros de publicidade, e as páginas que lidam com dados sensíveis nunca exibem anúncios. Onde os anúncios são exibidos, o Google pode usar cookies para personalizá-los; veja como o Google usa dados de sites parceiros em ${ADSENSE_URL}.`,
        ],
      },
      {
        heading: "Cookie de configurações",
        paragraphs: [
          "Quando você escolhe explicitamente um idioma ou um tema (claro, escuro ou sistema), salvamos essa escolha em um único cookie próprio chamado “yunedia-tools-prefs”, compartilhado em *.yunedia.com para que todas as ferramentas a lembrem. Ele contém apenas essas duas configurações, é mantido por um ano e nunca é usado para rastreamento ou publicidade. Nenhum cookie é definido até você fazer uma escolha, e limpar os cookies do navegador redefine as configurações.",
        ],
      },
      {
        heading: "Cookie de ferramentas recentes",
        paragraphs: [
          "Quando você segue um link para uma ferramenta a partir de qualquer página do Yunedia Tools, salvamos os IDs de até oito ferramentas usadas recentemente em um cookie próprio chamado “yunedia-tools-recents”, compartilhado em *.yunedia.com, para que o portal possa mostrar uma lista de “Usadas recentemente”. Ele contém apenas IDs de ferramentas (nunca seus dados, seu conteúdo ou qualquer coisa que identifique você pessoalmente) e nunca é usado para rastreamento entre sites ou publicidade. É mantido por 30 dias e é removido ao limpar os cookies do navegador.",
        ],
      },
      {
        heading: "Perguntas",
        paragraphs: [
          'Perguntas sobre privacidade são aceitas pela <a href="__CONTACT__">página de contato</a>.',
        ],
      },
    ],
  },
  ko: {
    description:
      "Yunedia Tools 개인정보 처리방침. 입력한 데이터는 브라우저에서 로컬로 처리되며 업로드되지 않습니다.",
    intro: [],
    sections: [
      {
        heading: "입력 데이터 처리 방식",
        paragraphs: [
          "Yunedia Tools의 모든 도구는 입력한 텍스트, 이미지, 파일을 브라우저에서 로컬로 처리합니다. 도구가 명시적으로 달리 안내하지 않는 한, 입력 내용은 서버에 업로드되지 않습니다. JWT와 같은 민감한 데이터를 다루는 도구도 전적으로 사용자의 기기에서 실행됩니다.",
        ],
      },
      {
        heading: "기기에 저장되는 데이터",
        paragraphs: [
          "일부 도구는 사용 편의성을 위해 설정, 메모, 기록을 브라우저의 localStorage나 IndexedDB에 저장합니다. 이 데이터는 기기에만 머물며 당사에 전송되지 않습니다. 각 도구에서 기록이나 저장된 데이터를 삭제할 수 있으며, 브라우저에서 사이트 데이터를 지우면 모든 내용이 제거됩니다.",
        ],
      },
      {
        heading: "사이트 간 추적 없음",
        paragraphs: [
          "당사는 사이트를 넘나들며 사용자를 추적하지 않고, 기기 지문(핑거프린트)을 수집하지 않으며, 광고 목적으로 입력 내용을 수집하지 않습니다. 집계형 분석을 사용하는 경우에도 Cloudflare Web Analytics와 같은 쿠키 없는 개인정보 친화적 측정 방식에만 한정합니다.",
        ],
      },
      {
        heading: "익명 사용 횟수 집계",
        paragraphs: [
          "어떤 도구가 유용한지 파악하기 위해, 이 사이트는 익명의 사용 이벤트를 집계합니다. 집계 대상은 사용된 도구, 정상 완료 여부, 페이지 언어, 대략적인 기기 종류(모바일, 태블릿, 데스크톱)뿐입니다. 이벤트는 페이지 표시ごとに, 해당 표시에만 사용되도록 브라우저 메모리에서 생성되는 무작위 번호로 집계됩니다. 이 번호는 기기에 저장되지 않으며 개인을 식별할 수 없습니다. 입력한 텍스트, 연 파일, QR 코드 내용, 비밀번호, 계정 정보는 절대 수집하지 않습니다. 콘텐츠는 기기를 벗어나지 않으며, 사용 이벤트에도 포함되지 않습니다. 개별 이벤트는 일일 합계로 집계되고, 표시별 무작위 번호는 해시된 상태로 최대 48시간까지만 보관됩니다(같은 표시 내의 반복 동작을 한 번으로 세기 위해서입니다). 운영자의 자체 테스트와 자동 점검은 집계에서 제외됩니다.",
        ],
      },
      {
        heading: "광고에 대하여",
        paragraphs: [
          "Google AdSense를 이용한 광고는 향후 도입할 계획이지만, 아직 활성화되어 있지 않습니다. 현재 이 사이트에서는 광고 태그가 로드되지 않습니다. 동의가 필요한 지역에서는 동의 메커니즘 없이는 광고 태그나 선택적 추적 태그를 로드하지 않습니다. 광고를 활성화하기 전에 본 방침을 업데이트하여 안내하겠습니다.",
        ],
      },
      {
        heading: "광고 및 쿠키",
        paragraphs: [
          `일부 페이지에는 Google AdSense가 제공하는 광고가 표시될 수 있습니다. 광고는 유럽경제지역(EEA), 영국, 스위스에서는 비활성화되어 있습니다. 도구에 입력한 내용을 광고 파트너와 공유하는 일은 결코 없으며, 민감한 데이터를 다루는 페이지에는 광고가 표시되지 않습니다. 광고가 표시되는 경우 Google은 맞춤 광고를 위해 쿠키를 사용할 수 있습니다. Google이 파트너 사이트의 데이터를 사용하는 방식은 ${ADSENSE_URL}에서 확인할 수 있습니다.`,
        ],
      },
      {
        heading: "설정 쿠키",
        paragraphs: [
          "언어 또는 테마(라이트, 다크, 시스템)를 명시적으로 선택하면, 그 선택을 \"yunedia-tools-prefs\"라는 단일 자사 쿠키에 저장하고 *.yunedia.com 전체에서 공유하여 모든 도구가 기억하게 합니다. 이 쿠키에는 이 두 가지 설정만 들어 있으며, 보관 기간은 1년이고 추적이나 광고에는 절대 사용되지 않습니다. 선택하기 전에는 쿠키가 설정되지 않으며, 브라우저 쿠키를 지우면 설정이 초기화됩니다.",
        ],
      },
      {
        heading: "최근 사용한 도구 쿠키",
        paragraphs: [
          "Yunedia Tools 페이지의 링크를 통해 도구를 열면, 최근 사용한 도구(최대 8개)의 ID를 \"yunedia-tools-recents\"라는 자사 쿠키에 저장하고 *.yunedia.com 전체에서 공유하여 포털에 \"최근 사용\" 목록을 표시합니다. 이 쿠키에는 도구 ID만 들어 있으며, 입력 내용이나 콘텐츠, 개인을 식별할 수 있는 정보는 절대 포함되지 않습니다. 사이트 간 추적이나 광고에는 사용되지 않습니다. 보관 기간은 30일이며, 브라우저 쿠키를 지우면 삭제됩니다.",
        ],
      },
      {
        heading: "문의",
        paragraphs: [
          '개인정보 관련 문의는 <a href="__CONTACT__">문의 페이지</a>를 통해 접수합니다.',
        ],
      },
    ],
  },
  "zh-Hans": {
    description:
      "Yunedia Tools 隐私政策。您输入的内容在浏览器中本地处理，不会上传。",
    intro: [],
    sections: [
      {
        heading: "您的输入如何处理",
        paragraphs: [
          "Yunedia Tools 的每个工具都在您的浏览器中本地处理您输入的文本、图片和文件。除非某个工具明确另有说明，您的输入绝不会上传到服务器。处理 JWT 等敏感数据的工具也完全在您的设备上运行。",
        ],
      },
      {
        heading: "在您设备上的存储",
        paragraphs: [
          "某些工具会将设置、笔记或历史记录保存在浏览器的 localStorage 或 IndexedDB 中，以便使用更方便。这些数据只保留在您的设备上，不会传输给我们。每个工具都提供删除其历史记录或已保存数据的方法，在浏览器中清除本站点数据也会删除全部内容。",
        ],
      },
      {
        heading: "不进行跨站跟踪",
        paragraphs: [
          "我们不会跨网站跟踪您，不会对您的设备进行指纹识别，也绝不会出于广告目的收集您的输入。如果使用任何汇总分析，也仅限于 Cloudflare Web Analytics 这类注重隐私、不使用 Cookie 的统计方式。",
        ],
      },
      {
        heading: "匿名使用次数统计",
        paragraphs: [
          "为了了解哪些工具对用户有帮助，本站会统计匿名的使用事件：使用了哪个工具、是否成功完成、页面语言，以及大致的设备类型（手机、平板或桌面电脑）。事件按每次页面浏览计数，使用一个仅为该次浏览在浏览器内存中生成的随机数；它从不保存在您的设备上，也无法识别您的身份。我们绝不收集您输入的文本、打开的文件、二维码内容、密码或任何账户信息——您的内容从不离开您的设备，使用事件中也不包含这些内容。单个事件会被汇总为每日总数；每次浏览的随机数经哈希处理后最多保留 48 小时，以便同一次浏览内的重复操作只计一次。我们自己的测试和自动检查不计入统计。",
        ],
      },
      {
        heading: "广告",
        paragraphs: [
          "我们计划将来引入 Google AdSense 广告，但目前尚未启用：本站目前不加载任何广告标签。在需要用户同意的地区，没有同意机制时不会加载广告标签或可选的跟踪标签。在启用广告之前，我们会更新本政策并提前告知。",
        ],
      },
      {
        heading: "广告与 Cookie",
        paragraphs: [
          `某些页面可能会显示由 Google AdSense 提供的广告。广告在欧洲经济区、英国和瑞士处于禁用状态。我们绝不会将您在工具中输入的内容分享给广告合作伙伴，处理敏感数据的页面也绝不会显示广告。在显示广告时，Google 可能会使用 Cookie 对其进行个性化；Google 如何使用来自合作伙伴网站的数据，请参阅 ${ADSENSE_URL}。`,
        ],
      },
      {
        heading: "设置 Cookie",
        paragraphs: [
          "当您明确选择语言或主题（浅色、深色或跟随系统）时，我们会将该选择保存在名为“yunedia-tools-prefs”的单个第一方 Cookie 中，并在 *.yunedia.com 范围内共享，以便每个工具都能记住。它仅包含这两项设置，保存期限为一年，绝不用于跟踪或广告。在您做出选择之前不会设置任何 Cookie，清除浏览器 Cookie 即可重置这些设置。",
        ],
      },
      {
        heading: "最近使用工具的 Cookie",
        paragraphs: [
          "当您从任何 Yunedia Tools 页面点击链接打开工具时，我们会将最近使用的至多八个工具的 ID 保存在名为“yunedia-tools-recents”的第一方 Cookie 中，并在 *.yunedia.com 范围内共享，以便门户显示“最近使用”列表。它仅包含工具 ID，绝不包含您的输入、内容或任何可识别您个人身份的信息，也绝不用于跨站跟踪或广告。保存期限为 30 天，清除浏览器 Cookie 即可将其删除。",
        ],
      },
      {
        heading: "问题咨询",
        paragraphs: [
          '有关隐私的问题可通过<a href="__CONTACT__">联系页面</a>提交。',
        ],
      },
    ],
  },
  "zh-Hant": {
    description:
      "Yunedia Tools 隱私政策。您輸入的內容在瀏覽器中本機處理，不會上傳。",
    intro: [],
    sections: [
      {
        heading: "您的輸入如何處理",
        paragraphs: [
          "Yunedia Tools 的每個工具都在您的瀏覽器中本機處理您輸入的文字、圖片和檔案。除非某個工具明確另有說明，您的輸入絕不會上傳到伺服器。處理 JWT 等敏感資料的工具也完全在您的裝置上執行。",
        ],
      },
      {
        heading: "在您裝置上的儲存",
        paragraphs: [
          "某些工具會將設定、筆記或歷史記錄保存在瀏覽器的 localStorage 或 IndexedDB 中，以便使用更方便。這些資料只保留在您的裝置上，不會傳輸給我們。每個工具都提供刪除其歷史記錄或已儲存資料的方法，在瀏覽器中清除本站資料也會刪除全部內容。",
        ],
      },
      {
        heading: "不進行跨站追蹤",
        paragraphs: [
          "我們不會跨網站追蹤您，不會對您的裝置進行指紋辨識，也絕不會基於廣告目的收集您的輸入。如果使用任何彙總分析，也僅限於 Cloudflare Web Analytics 這類注重隱私、不使用 Cookie 的統計方式。",
        ],
      },
      {
        heading: "匿名使用次數統計",
        paragraphs: [
          "為了了解哪些工具對使用者有幫助，本站會統計匿名的使用事件：使用了哪個工具、是否成功完成、頁面語言，以及大致的裝置類型（手機、平板或桌上型電腦）。事件按每次頁面瀏覽計數，使用一個僅為該次瀏覽在瀏覽器記憶體中產生的隨機數；它從不保存在您的裝置上，也無法識別您的身分。我們絕不收集您輸入的文字、開啟的檔案、QR 碼內容、密碼或任何帳戶資訊——您的內容從不離開您的裝置，使用事件中也不包含這些內容。單個事件會被彙總為每日總數；每次瀏覽的隨機數經雜湊處理後最多保留 48 小時，以便同一次瀏覽內的重複操作只計一次。我們自己的測試和自動檢查不計入統計。",
        ],
      },
      {
        heading: "廣告",
        paragraphs: [
          "我們計劃將來引入 Google AdSense 廣告，但目前尚未啟用：本站目前不載入任何廣告標籤。在需要使用者同意的地區，沒有同意機制時不會載入廣告標籤或可選的追蹤標籤。在啟用廣告之前，我們會更新本政策並提前告知。",
        ],
      },
      {
        heading: "廣告與 Cookie",
        paragraphs: [
          `某些頁面可能會顯示由 Google AdSense 提供的廣告。廣告在歐洲經濟區、英國和瑞士處於停用狀態。我們絕不會將您在工具中輸入的內容分享給廣告合作夥伴，處理敏感資料的頁面也絕不會顯示廣告。在顯示廣告時，Google 可能會使用 Cookie 對其進行個人化；Google 如何使用來自合作夥伴網站的資料，請參閱 ${ADSENSE_URL}。`,
        ],
      },
      {
        heading: "設定 Cookie",
        paragraphs: [
          "當您明確選擇語言或主題（淺色、深色或跟隨系統）時，我們會將該選擇保存在名為「yunedia-tools-prefs」的單一第一方 Cookie 中，並在 *.yunedia.com 範圍內共用，以便每個工具都能記住。它僅包含這兩項設定，保存期限為一年，絕不用於追蹤或廣告。在您做出選擇之前不會設定任何 Cookie，清除瀏覽器 Cookie 即可重設這些設定。",
        ],
      },
      {
        heading: "最近使用工具的 Cookie",
        paragraphs: [
          "當您從任何 Yunedia Tools 頁面點擊連結開啟工具時，我們會將最近使用的至多八個工具的 ID 保存在名為「yunedia-tools-recents」的第一方 Cookie 中，並在 *.yunedia.com 範圍內共享，以便入口顯示「最近使用」清單。它僅包含工具 ID，絕不包含您的輸入、內容或任何可識別您個人身分的資訊，也絕不用於跨站追蹤或廣告。保存期限為 30 天，清除瀏覽器 Cookie 即可將其刪除。",
        ],
      },
      {
        heading: "問題諮詢",
        paragraphs: [
          '有關隱私的問題可透過<a href="__CONTACT__">聯絡頁面</a>提交。',
        ],
      },
    ],
  },
  hi: {
    description:
      "Yunedia Tools की गोपनीयता नीति। आपकी इनपुट जानकारी आपके ब्राउज़र में स्थानीय रूप से संसाधित होती है और अपलोड नहीं की जाती।",
    intro: [],
    sections: [
      {
        heading: "आपकी इनपुट जानकारी कैसे संसाधित होती है",
        paragraphs: [
          "Yunedia Tools का प्रत्येक टूल आपके द्वारा दर्ज किए गए टेक्स्ट, छवियों और फ़ाइलों को आपके ब्राउज़र में स्थानीय रूप से संसाधित करता है। जब तक कोई टूल स्पष्ट रूप से अन्यथा न कहे, आपकी इनपुट जानकारी कभी किसी सर्वर पर अपलोड नहीं की जाती। JWT जैसी संवेदनशील जानकारी संभालने वाले टूल भी पूरी तरह आपके डिवाइस पर ही चलते हैं।",
        ],
      },
      {
        heading: "आपके डिवाइस पर संग्रहण",
        paragraphs: [
          "कुछ टूल उपयोग को सुविधाजनक बनाने के लिए सेटिंग्स, नोट्स या इतिहास को आपके ब्राउज़र के localStorage या IndexedDB में सहेजते हैं। यह डेटा आपके डिवाइस पर ही रहता है और हमें भेजा नहीं जाता। प्रत्येक टूल अपना इतिहास या सहेजा गया डेटा हटाने का तरीका देता है, और ब्राउज़र में साइट का डेटा साफ़ करने से सब कुछ हट जाता है।",
        ],
      },
      {
        heading: "कोई क्रॉस-साइट ट्रैकिंग नहीं",
        paragraphs: [
          "हम आपको साइटों के पार ट्रैक नहीं करते, आपके डिवाइस की फ़िंगरप्रिंटिंग नहीं करते, और विज्ञापन के लिए आपकी इनपुट जानकारी कभी एकत्र नहीं करते। यदि किसी समेकित विश्लेषण का उपयोग होता भी है, तो वह Cloudflare Web Analytics जैसी गोपनीयता-अनुकूल, कुकी-रहित माप तक ही सीमित रहता है।",
        ],
      },
      {
        heading: "अनाम उपयोग गणना",
        paragraphs: [
          "यह जानने के लिए कि कौन से टूल उपयोगी हैं, यह साइट अनाम उपयोग घटनाओं की गणना करती है: कौन सा टूल उपयोग किया गया, वह सफलतापूर्वक पूरा हुआ या नहीं, पृष्ठ की भाषा, और डिवाइस का सामान्य प्रकार (मोबाइल, टैबलेट या डेस्कटॉप)। घटनाएँ प्रत्येक पृष्ठ दृश्य के लिए गिनी जाती हैं, जिसके लिए केवल उसी दृश्य हेतु आपके ब्राउज़र की मेमोरी में उत्पन्न एक यादृच्छिक संख्या का उपयोग होता है; यह कभी आपके डिवाइस पर संग्रहीत नहीं होती और आपकी पहचान नहीं कर सकती। हम आपके द्वारा टाइप किया गया टेक्स्ट, आपके द्वारा खोली गई फ़ाइलें, QR कोड की सामग्री, पासवर्ड या कोई खाता जानकारी कभी एकत्र नहीं करते — आपकी सामग्री कभी आपके डिवाइस से बाहर नहीं जाती, और उपयोग घटनाओं में इनमें से कुछ भी शामिल नहीं होता। व्यक्तिगत घटनाओं को दैनिक योग में समेकित किया जाता है; प्रति-दृश्य यादृच्छिक संख्याएँ हैश की हुई अवस्था में अधिकतम 48 घंटों तक रखी जाती हैं ताकि एक ही दृश्य में दोहराई गई कार्रवाइयाँ एक बार गिनी जाएँ। हमारी अपनी जाँच और स्वचालित परीक्षण इस गणना से बाहर रखे जाते हैं।",
        ],
      },
      {
        heading: "विज्ञापन",
        paragraphs: [
          "Google AdSense के माध्यम से विज्ञापन भविष्य के लिए योजनाबद्ध है, लेकिन अभी सक्रिय नहीं है: आज इस साइट पर कोई विज्ञापन टैग लोड नहीं होता। जिन क्षेत्रों में सहमति आवश्यक है, वहाँ सहमति तंत्र के बिना कोई विज्ञापन टैग या वैकल्पिक ट्रैकिंग टैग लोड नहीं किया जाएगा। विज्ञापन सक्षम करने से पहले इस नीति को अपडेट किया जाएगा।",
        ],
      },
      {
        heading: "विज्ञापन और कुकीज़",
        paragraphs: [
          `कुछ पृष्ठों पर Google AdSense द्वारा दिए गए विज्ञापन दिख सकते हैं। यूरोपीय आर्थिक क्षेत्र, यूनाइटेड किंगडम और स्विट्ज़रलैंड में विज्ञापन अक्षम हैं। हम टूल में आपके द्वारा दर्ज की गई सामग्री को विज्ञापन भागीदारों के साथ कभी साझा नहीं करते, और संवेदनशील डेटा संभालने वाले पृष्ठ कभी विज्ञापन नहीं दिखाते। जहाँ विज्ञापन दिखाए जाते हैं, वहाँ Google उन्हें वैयक्तिकृत करने के लिए कुकीज़ का उपयोग कर सकता है; Google भागीदार साइटों के डेटा का उपयोग कैसे करता है, यह ${ADSENSE_URL} पर देखें।`,
        ],
      },
      {
        heading: "सेटिंग कुकी",
        paragraphs: [
          "जब आप स्पष्ट रूप से कोई भाषा या थीम (हल्का, गहरा या सिस्टम) चुनते हैं, तो हम उस पसंद को \"yunedia-tools-prefs\" नाम की एक ही प्रथम-पक्ष कुकी में सहेजते हैं, जिसे *.yunedia.com पर साझा किया जाता है ताकि हर टूल उसे याद रखे। इसमें केवल ये दो सेटिंग होती हैं, यह एक वर्ष तक रखी जाती है, और इसका उपयोग कभी ट्रैकिंग या विज्ञापन के लिए नहीं होता। जब तक आप कोई पसंद नहीं चुनते, कोई कुकी सेट नहीं होती, और ब्राउज़र कुकी साफ़ करने से सेटिंग रीसेट हो जाती हैं।",
        ],
      },
      {
        heading: "हाल ही में उपयोग किए गए टूल की कुकी",
        paragraphs: [
          "जब आप किसी भी Yunedia Tools पृष्ठ से किसी टूल का लिंक खोलते हैं, तो हम हाल ही में उपयोग किए गए अधिकतम आठ टूल के ID को \"yunedia-tools-recents\" नाम की प्रथम-पक्ष कुकी में संग्रहीत करते हैं, जो *.yunedia.com पर साझा होती है, ताकि पोर्टल \"हाल ही में उपयोग किए गए\" सूची दिखा सके। इसमें केवल टूल ID होते हैं — कभी भी आपका इनपुट, आपकी सामग्री या आपको व्यक्तिगत रूप से पहचानने वाली कोई चीज़ नहीं — और इसका उपयोग कभी भी क्रॉस-साइट ट्रैकिंग या विज्ञापन के लिए नहीं किया जाता। यह 30 दिनों तक रखी जाती है, और ब्राउज़र कुकी साफ़ करने से यह हट जाती है।",
        ],
      },
      {
        heading: "प्रश्न",
        paragraphs: [
          'गोपनीयता संबंधी प्रश्न <a href="__CONTACT__">संपर्क पृष्ठ</a> के माध्यम से स्वीकार किए जाते हैं।',
        ],
      },
    ],
  },
  ar: {
    description:
      "سياسة الخصوصية في Yunedia Tools. تُعالَج البيانات التي تدخلها محليًا في متصفحك ولا تُرفع إلى أي خادم.",
    intro: [],
    sections: [
      {
        heading: "كيف تُعالَج بياناتك",
        paragraphs: [
          "تعالج كل أداة من أدوات Yunedia Tools النصوص والصور والملفات التي تدخلها محليًا في متصفحك. وما لم تنص أداة صراحةً على خلاف ذلك، فلن تُرفع بياناتك أبدًا إلى خادم. كما تعمل الأدوات التي تتعامل مع بيانات حساسة، مثل JWT، بالكامل على جهازك.",
        ],
      },
      {
        heading: "التخزين على جهازك",
        paragraphs: [
          "تحفظ بعض الأدوات الإعدادات أو الملاحظات أو السجل في localStorage أو IndexedDB في متصفحك لتكون أكثر ملاءمة في الاستخدام. تبقى هذه البيانات على جهازك ولا تُرسَل إلينا. وتوفر كل أداة طريقة لحذف سجلها أو بياناتها المحفوظة، كما أن مسح بيانات الموقع في متصفحك يزيل كل شيء.",
        ],
      },
      {
        heading: "لا تتبّع عبر المواقع",
        paragraphs: [
          "لا نتتبعك عبر المواقع، ولا نأخذ بصمة جهازك، ولا نجمع بياناتك أبدًا لأغراض إعلانية. وإذا استُخدم أي تحليل تجميعي على الإطلاق، فهو مقتصر على قياسات تحترم الخصوصية ولا تستخدم ملفات تعريف الارتباط، مثل Cloudflare Web Analytics.",
        ],
      },
      {
        heading: "عدّ الاستخدام المجهول",
        paragraphs: [
          "لمعرفة الأدوات المفيدة، يعدّ هذا الموقع أحداث استخدام مجهولة المصدر: الأداة التي استُخدمت، وما إذا اكتملت بنجاح، ولغة الصفحة، ونوعًا تقريبيًا للجهاز (هاتف محمول أو جهاز لوحي أو حاسوب مكتبي). تُعدّ الأحداث لكل عرض للصفحة باستخدام رقم عشوائي يُولَّد في ذاكرة متصفحك لهذا العرض فقط؛ ولا يُحفظ أبدًا على جهازك ولا يمكنه التعرّف عليك. لا نجمع أبدًا النص الذي تكتبه أو الملفات التي تفتحها أو محتويات رموز QR أو كلمات المرور أو أي معلومات حساب — فمحتواك لا يغادر جهازك أبدًا، وأحداث الاستخدام لا تتضمن أيًا منه. تُدمج الأحداث الفردية في مجاميع يومية؛ وتُحفظ الأرقام العشوائية الخاصة بكل عرض، بعد تجزئتها، لمدة أقصاها 48 ساعة حتى تُعدّ الإجراءات المتكررة ضمن العرض الواحد مرة واحدة فقط. تُستبعد اختباراتنا الخاصة والفحوصات الآلية من العدّ.",
        ],
      },
      {
        heading: "الإعلانات",
        paragraphs: [
          "الإعلان عبر Google AdSense مخطط له في المستقبل، لكنه غير مفعّل بعد: لا تُحمَّل أي علامات إعلانية على هذا الموقع اليوم. وفي المناطق التي تتطلب الموافقة، لن تُحمَّل أي علامات إعلانية أو علامات تتبع اختيارية دون آلية موافقة. وسيتم تحديث هذه السياسة قبل تفعيل الإعلانات.",
        ],
      },
      {
        heading: "الإعلانات وملفات تعريف الارتباط",
        paragraphs: [
          `قد تعرض بعض الصفحات إعلانات يقدمها Google AdSense. الإعلانات معطّلة في المنطقة الاقتصادية الأوروبية والمملكة المتحدة وسويسرا. لا نشارك أبدًا المحتوى الذي تدخله في الأدوات مع شركاء الإعلان، والصفحات التي تتعامل مع بيانات حساسة لا تعرض إعلانات أبدًا. وحيثما تُعرض الإعلانات، قد يستخدم Google ملفات تعريف الارتباط لتخصيصها؛ راجع كيفية استخدام Google للبيانات من المواقع الشريكة على ${ADSENSE_URL}.`,
        ],
      },
      {
        heading: "ملف تعريف ارتباط للإعدادات",
        paragraphs: [
          "عندما تختار صراحةً لغة أو مظهرًا (فاتح أو داكن أو النظام)، نحفظ هذا الاختيار في ملف تعريف ارتباط واحد خاص بنا باسم \"yunedia-tools-prefs\"، يُشارك عبر *.yunedia.com حتى تتذكره كل أداة. يحتوي فقط على هذين الإعدادين، ويُحتفظ به لمدة عام واحد، ولا يُستخدم أبدًا للتتبع أو الإعلانات. لا يُعيَّن أي ملف تعريف ارتباط حتى تقوم بالاختيار، ومسح ملفات تعريف الارتباط في المتصفح يعيد ضبط الإعدادات.",
        ],
      },
      {
        heading: "ملف تعريف ارتباط الأدوات المستخدمة مؤخرًا",
        paragraphs: [
          "عندما تتبع رابطًا إلى أداة من أي صفحة في Yunedia Tools، نخزّن معرّفات ما يصل إلى ثماني أدوات استخدمتها مؤخرًا في ملف تعريف ارتباط خاص بالطرف الأول يُسمى \"yunedia-tools-recents\"، ويُشارك عبر *.yunedia.com، ليعرض البوابة قائمة «المستخدمة مؤخرًا». يحتوي فقط على معرّفات الأدوات — ولا يحتوي أبدًا على مدخلاتك أو محتواك أو أي شيء يعرّف بك شخصيًا — ولا يُستخدم أبدًا للتتبع عبر المواقع أو للإعلانات. يُحتفظ به لمدة 30 يومًا، ومسح ملفات تعريف الارتباط في المتصفح يزيله.",
        ],
      },
      {
        heading: "الأسئلة",
        paragraphs: [
          'تُقبل الأسئلة المتعلقة بالخصوصية عبر <a href="__CONTACT__">صفحة الاتصال</a>.',
        ],
      },
    ],
  },
  id: {
    description:
      "Kebijakan privasi Yunedia Tools. Masukan Anda diproses secara lokal di browser Anda dan tidak diunggah.",
    intro: [],
    sections: [
      {
        heading: "Cara masukan Anda diproses",
        paragraphs: [
          "Setiap alat Yunedia Tools memproses teks, gambar, dan berkas yang Anda masukkan secara lokal di browser Anda. Kecuali alat menyatakan sebaliknya secara eksplisit, masukan Anda tidak pernah diunggah ke server. Alat yang menangani data sensitif, seperti JWT, juga berjalan sepenuhnya di perangkat Anda.",
        ],
      },
      {
        heading: "Penyimpanan di perangkat Anda",
        paragraphs: [
          "Beberapa alat menyimpan pengaturan, catatan, atau riwayat di localStorage atau IndexedDB browser Anda agar lebih nyaman digunakan. Data ini tetap berada di perangkat Anda dan tidak dikirimkan kepada kami. Setiap alat menyediakan cara untuk menghapus riwayat atau data tersimpannya, dan menghapus data situs di browser akan menghilangkan semuanya.",
        ],
      },
      {
        heading: "Tanpa pelacakan lintas situs",
        paragraphs: [
          "Kami tidak melacak Anda antar situs, tidak membuat sidik jari perangkat Anda, dan tidak pernah mengumpulkan masukan Anda untuk periklanan. Jika analitik agregat digunakan sama sekali, penggunaannya terbatas pada pengukuran yang ramah privasi dan tanpa cookie seperti Cloudflare Web Analytics.",
        ],
      },
      {
        heading: "Penghitungan penggunaan anonim",
        paragraphs: [
          "Untuk mengetahui alat mana yang bermanfaat, situs ini menghitung peristiwa penggunaan anonim: alat apa yang digunakan, apakah alat tersebut selesai dengan berhasil, bahasa halaman, dan jenis perangkat secara umum (ponsel, tablet, atau desktop). Peristiwa dihitung per tampilan halaman menggunakan nomor acak yang dibuat di memori browser Anda hanya untuk tampilan tersebut; nomor itu tidak pernah disimpan di perangkat Anda dan tidak dapat mengidentifikasi Anda. Kami tidak pernah mengumpulkan teks yang Anda ketik, berkas yang Anda buka, isi kode QR, kata sandi, atau informasi akun apa pun — konten Anda tidak pernah meninggalkan perangkat Anda, dan peristiwa penggunaan tidak mengandung satu pun dari hal-hal tersebut. Peristiwa individual digabungkan menjadi total harian; nomor acak per tampilan disimpan dalam bentuk hash selama paling lama 48 jam agar tindakan berulang dalam satu tampilan dihitung satu kali. Pengujian kami sendiri dan pemeriksaan otomatis dikecualikan dari penghitungan.",
        ],
      },
      {
        heading: "Periklanan",
        paragraphs: [
          "Periklanan dengan Google AdSense direncanakan untuk masa mendatang, tetapi belum aktif: saat ini tidak ada tag iklan yang dimuat di situs ini. Di wilayah yang memerlukan persetujuan, tidak ada tag iklan atau tag pelacakan opsional yang akan dimuat tanpa mekanisme persetujuan. Kebijakan ini akan diperbarui sebelum periklanan diaktifkan.",
        ],
      },
      {
        heading: "Periklanan dan cookie",
        paragraphs: [
          `Beberapa halaman mungkin menampilkan iklan yang disajikan oleh Google AdSense. Iklan dinonaktifkan di Wilayah Ekonomi Eropa, Inggris, dan Swiss. Kami tidak pernah membagikan konten yang Anda masukkan ke alat kepada mitra periklanan, dan halaman yang menangani data sensitif tidak pernah menampilkan iklan. Di tempat iklan ditampilkan, Google dapat menggunakan cookie untuk mempersonalisasikannya; lihat cara Google menggunakan data dari situs mitra di ${ADSENSE_URL}.`,
        ],
      },
      {
        heading: "Cookie pengaturan",
        paragraphs: [
          "Saat Anda secara eksplisit memilih bahasa atau tema (terang, gelap, atau sistem), kami menyimpan pilihan itu dalam satu cookie pihak pertama bernama \"yunedia-tools-prefs\", yang dibagikan di *.yunedia.com agar setiap alat mengingatnya. Cookie ini hanya berisi kedua pengaturan tersebut, disimpan selama satu tahun, dan tidak pernah digunakan untuk pelacakan atau iklan. Tidak ada cookie yang disetel hingga Anda membuat pilihan, dan menghapus cookie browser akan mengatur ulang pengaturan.",
        ],
      },
      {
        heading: "Cookie alat yang baru digunakan",
        paragraphs: [
          "Saat Anda mengikuti tautan ke sebuah alat dari halaman Yunedia Tools mana pun, kami menyimpan ID hingga delapan alat yang baru digunakan dalam cookie pihak pertama bernama \"yunedia-tools-recents\", yang dibagikan di *.yunedia.com, agar portal dapat menampilkan daftar \"Baru digunakan\". Cookie ini hanya berisi ID alat (tidak pernah berisi masukan Anda, konten Anda, atau apa pun yang mengidentifikasi Anda secara pribadi) dan tidak pernah digunakan untuk pelacakan lintas situs atau periklanan. Cookie disimpan selama 30 hari, dan menghapus cookie browser akan menghapusnya.",
        ],
      },
      {
        heading: "Pertanyaan",
        paragraphs: [
          'Pertanyaan tentang privasi diterima melalui <a href="__CONTACT__">halaman kontak</a>.',
        ],
      },
    ],
  },
};

export const termsContent: Record<Locale, LegalContent> = {
  en: {
    description:
      "The Yunedia Tools terms of use. The free service is provided as-is; verify calculation results before relying on them.",
    intro: [],
    sections: [
      {
        heading: "The service",
        paragraphs: [
          'Yunedia Tools is a free collection of web tools. The service is provided "as is", without any warranty of accuracy, completeness or fitness for a particular purpose.',
        ],
      },
      {
        heading: "Verify results yourself",
        paragraphs: [
          "Results from calculators, date tools, financial tools and similar utilities are provided for reference. Before relying on a result for an important decision, verify it yourself. We are not responsible for losses caused by relying on a calculation result.",
        ],
      },
      {
        heading: "Acceptable use",
        paragraphs: [
          "Do not use sharing or communication features for illegal activity, harassment, unauthorized access or any other misuse, and do not interfere with the operation of the service.",
        ],
      },
      {
        heading: "Data stored on your device",
        paragraphs: [
          "Notes, history and other content stored only on your device are your responsibility. Data lost because of a device failure or because browser data was cleared cannot be restored. Use each tool's export feature to keep a separate copy of anything important.",
        ],
      },
      {
        heading: "Changes and discontinuation",
        paragraphs: [
          "The service may change without prior notice, and part or all of it may be discontinued when circumstances require it.",
        ],
      },
    ],
  },
  ja: {
    description:
      "Yunedia Toolsの利用規約。無料サービスとして現状のまま提供され、計算結果の確認は利用者の責任で行ってください。",
    intro: [],
    sections: [
      {
        heading: "サービスの提供",
        paragraphs: [
          "Yunedia Toolsは無料で提供されるWebツール集です。サービスは現状のまま提供され、正確性、完全性、特定目的への適合性について保証は行いません。",
        ],
      },
      {
        heading: "計算結果の確認",
        paragraphs: [
          "電卓、日付計算、金融計算などの結果は参考値です。重要な判断に使う前に、必ず利用者自身で結果を検算・確認してください。計算結果を利用したことによる損害について、運営者は責任を負いません。",
        ],
      },
      {
        heading: "禁止事項",
        paragraphs: [
          "共有機能や通信機能を、法令違反、他者への嫌がらせ、不正アクセス、その他の不正な目的で利用してはなりません。サービスの運営を妨害する行為も禁止します。",
        ],
      },
      {
        heading: "端末内に保存されるデータ",
        paragraphs: [
          "メモや履歴など、あなたの端末内にのみ保存されるデータの管理は利用者の責任です。端末の故障やブラウザのデータ消去によって失われたデータの復旧はできません。重要な内容は各ツールのエクスポート機能で別途保存してください。",
        ],
      },
      {
        heading: "サービスの変更・終了",
        paragraphs: [
          "サービスの内容は予告なく変更されることがあります。また、やむを得ない事情により、サービスの一部または全部を終了する場合があります。",
        ],
      },
    ],
  },
  es: {
    description:
      "Los términos de uso de Yunedia Tools. El servicio gratuito se ofrece tal cual; verifica los resultados de los cálculos antes de confiar en ellos.",
    intro: [],
    sections: [
      {
        heading: "El servicio",
        paragraphs: [
          'Yunedia Tools es una colección gratuita de herramientas web. El servicio se ofrece "tal cual", sin ninguna garantía de exactitud, integridad o idoneidad para un fin determinado.',
        ],
      },
      {
        heading: "Verifica los resultados por ti mismo",
        paragraphs: [
          "Los resultados de calculadoras, herramientas de fechas, herramientas financieras y utilidades similares se ofrecen como referencia. Antes de basar una decisión importante en un resultado, verifícalo por ti mismo. No nos hacemos responsables de las pérdidas derivadas de confiar en un resultado de cálculo.",
        ],
      },
      {
        heading: "Uso aceptable",
        paragraphs: [
          "No utilices las funciones de compartición o comunicación para actividades ilegales, acoso, acceso no autorizado ni ningún otro uso indebido, y no interfieras en el funcionamiento del servicio.",
        ],
      },
      {
        heading: "Datos guardados en tu dispositivo",
        paragraphs: [
          "Las notas, el historial y demás contenido guardado únicamente en tu dispositivo son tu responsabilidad. Los datos perdidos por una falla del dispositivo o por borrar los datos del navegador no pueden recuperarse. Utiliza la función de exportación de cada herramienta para guardar una copia separada de lo importante.",
        ],
      },
      {
        heading: "Cambios e interrupción",
        paragraphs: [
          "El servicio puede cambiar sin previo aviso, y parte o la totalidad del mismo puede interrumpirse cuando las circunstancias lo requieran.",
        ],
      },
    ],
  },
  fr: {
    description:
      "Les conditions d'utilisation de Yunedia Tools. Le service gratuit est fourni tel quel ; vérifiez les résultats de calcul avant de vous y fier.",
    intro: [],
    sections: [
      {
        heading: "Le service",
        paragraphs: [
          "Yunedia Tools est une collection gratuite d'outils web. Le service est fourni « tel quel », sans aucune garantie d'exactitude, d'exhaustivité ou d'adéquation à un usage particulier.",
        ],
      },
      {
        heading: "Vérifiez les résultats vous-même",
        paragraphs: [
          "Les résultats des calculatrices, des outils de dates, des outils financiers et des utilitaires similaires sont fournis à titre indicatif. Avant de fonder une décision importante sur un résultat, vérifiez-le vous-même. Nous ne sommes pas responsables des pertes causées par la confiance accordée à un résultat de calcul.",
        ],
      },
      {
        heading: "Utilisation acceptable",
        paragraphs: [
          "N'utilisez pas les fonctions de partage ou de communication pour des activités illégales, du harcèlement, un accès non autorisé ou tout autre usage abusif, et ne perturbez pas le fonctionnement du service.",
        ],
      },
      {
        heading: "Données stockées sur votre appareil",
        paragraphs: [
          "Les notes, l'historique et les autres contenus stockés uniquement sur votre appareil relèvent de votre responsabilité. Les données perdues à cause d'une panne de l'appareil ou de l'effacement des données du navigateur ne peuvent pas être restaurées. Utilisez la fonction d'exportation de chaque outil pour conserver une copie séparée de ce qui est important.",
        ],
      },
      {
        heading: "Modifications et interruption",
        paragraphs: [
          "Le service peut changer sans préavis, et tout ou partie de celui-ci peut être interrompu lorsque les circonstances l'exigent.",
        ],
      },
    ],
  },
  de: {
    description:
      "Die Nutzungsbedingungen von Yunedia Tools. Der kostenlose Dienst wird ohne Gewähr bereitgestellt; prüfen Sie Berechnungsergebnisse, bevor Sie sich auf sie verlassen.",
    intro: [],
    sections: [
      {
        heading: "Der Dienst",
        paragraphs: [
          "Yunedia Tools ist eine kostenlose Sammlung von Web-Tools. Der Dienst wird „wie besehen“ bereitgestellt, ohne jegliche Garantie für Richtigkeit, Vollständigkeit oder Eignung für einen bestimmten Zweck.",
        ],
      },
      {
        heading: "Ergebnisse selbst prüfen",
        paragraphs: [
          "Ergebnisse von Rechnern, Datums-Tools, Finanz-Tools und ähnlichen Hilfsprogrammen dienen als Referenz. Bevor Sie eine wichtige Entscheidung auf ein Ergebnis stützen, prüfen Sie es selbst. Wir haften nicht für Verluste, die durch das Vertrauen auf ein Berechnungsergebnis entstehen.",
        ],
      },
      {
        heading: "Zulässige Nutzung",
        paragraphs: [
          "Nutzen Sie die Teilen- und Kommunikationsfunktionen nicht für illegale Aktivitäten, Belästigung, unbefugten Zugriff oder sonstigen Missbrauch, und beeinträchtigen Sie den Betrieb des Dienstes nicht.",
        ],
      },
      {
        heading: "Auf Ihrem Gerät gespeicherte Daten",
        paragraphs: [
          "Notizen, Verlauf und andere Inhalte, die nur auf Ihrem Gerät gespeichert sind, liegen in Ihrer Verantwortung. Daten, die durch einen Gerätefehler oder durch das Löschen der Browserdaten verloren gehen, können nicht wiederhergestellt werden. Nutzen Sie die Exportfunktion jedes Tools, um Wichtiges separat zu sichern.",
        ],
      },
      {
        heading: "Änderungen und Einstellung",
        paragraphs: [
          "Der Dienst kann sich ohne vorherige Ankündigung ändern, und Teile oder der gesamte Dienst können eingestellt werden, wenn die Umstände es erfordern.",
        ],
      },
    ],
  },
  "pt-BR": {
    description:
      "Os termos de uso do Yunedia Tools. O serviço gratuito é fornecido como está; verifique os resultados dos cálculos antes de confiar neles.",
    intro: [],
    sections: [
      {
        heading: "O serviço",
        paragraphs: [
          'O Yunedia Tools é uma coleção gratuita de ferramentas web. O serviço é fornecido "como está", sem qualquer garantia de exatidão, integridade ou adequação a uma finalidade específica.',
        ],
      },
      {
        heading: "Verifique os resultados você mesmo",
        paragraphs: [
          "Os resultados de calculadoras, ferramentas de datas, ferramentas financeiras e utilitários semelhantes são fornecidos como referência. Antes de tomar uma decisão importante com base em um resultado, verifique-o você mesmo. Não nos responsabilizamos por perdas causadas pela confiança em um resultado de cálculo.",
        ],
      },
      {
        heading: "Uso aceitável",
        paragraphs: [
          "Não use os recursos de compartilhamento ou comunicação para atividades ilegais, assédio, acesso não autorizado ou qualquer outro uso indevido, e não interfira no funcionamento do serviço.",
        ],
      },
      {
        heading: "Dados armazenados no seu dispositivo",
        paragraphs: [
          "Notas, histórico e outros conteúdos armazenados apenas no seu dispositivo são de sua responsabilidade. Os dados perdidos por falha do dispositivo ou pela limpeza dos dados do navegador não podem ser restaurados. Use o recurso de exportação de cada ferramenta para manter uma cópia separada do que for importante.",
        ],
      },
      {
        heading: "Alterações e descontinuação",
        paragraphs: [
          "O serviço pode mudar sem aviso prévio, e parte ou a totalidade dele pode ser descontinuada quando as circunstâncias exigirem.",
        ],
      },
    ],
  },
  ko: {
    description:
      "Yunedia Tools 이용약관. 무료 서비스는 현 상태 그대로 제공되며, 계산 결과는 직접 확인한 후 이용해 주세요.",
    intro: [],
    sections: [
      {
        heading: "서비스 제공",
        paragraphs: [
          "Yunedia Tools는 무료 웹 도구 모음입니다. 서비스는 정확성, 완전성, 특정 목적에 대한 적합성을 보장하지 않고 현 상태 그대로 제공됩니다.",
        ],
      },
      {
        heading: "결과의 직접 확인",
        paragraphs: [
          "계산기, 날짜 도구, 금융 도구 및 유사한 유틸리티의 결과는 참고용으로 제공됩니다. 중요한 결정에 결과를 사용하기 전에 반드시 직접 검증하세요. 계산 결과를 신뢰하여 발생한 손실에 대해서는 책임을 지지 않습니다.",
        ],
      },
      {
        heading: "이용 규칙",
        paragraphs: [
          "공유 기능이나 통신 기능을 불법 행위, 괴롭힘, 무단 접근 또는 기타 부정한 목적으로 사용하지 마세요. 또한 서비스 운영을 방해하지 마세요.",
        ],
      },
      {
        heading: "기기에 저장되는 데이터",
        paragraphs: [
          "메모, 기록 등 사용자의 기기에만 저장되는 콘텐츠의 관리는 사용자 본인의 책임입니다. 기기 고장이나 브라우저 데이터 삭제로 손실된 데이터는 복구할 수 없습니다. 중요한 내용은 각 도구의 내보내기 기능으로 별도 사본을 보관하세요.",
        ],
      },
      {
        heading: "서비스 변경 및 종료",
        paragraphs: [
          "서비스 내용은 사전 통지 없이 변경될 수 있으며, 부득이한 사정이 있는 경우 서비스의 일부 또는 전부가 종료될 수 있습니다.",
        ],
      },
    ],
  },
  "zh-Hans": {
    description:
      "Yunedia Tools 使用条款。免费服务按现状提供；依赖计算结果前请自行核实。",
    intro: [],
    sections: [
      {
        heading: "服务提供",
        paragraphs: [
          "Yunedia Tools 是免费的网络工具集合。本服务按“现状”提供，不对准确性、完整性或特定用途的适用性作任何保证。",
        ],
      },
      {
        heading: "请自行核实结果",
        paragraphs: [
          "计算器、日期工具、金融工具及类似工具的结果仅供参考。在依据结果作出重要决定之前，请自行核实。因依赖计算结果而造成的损失，我们不承担责任。",
        ],
      },
      {
        heading: "可接受的使用",
        paragraphs: [
          "请勿将共享或通信功能用于非法活动、骚扰、未经授权的访问或任何其他滥用行为，也不要干扰本服务的运行。",
        ],
      },
      {
        heading: "保存在您设备上的数据",
        paragraphs: [
          "仅保存在您设备上的笔记、历史记录和其他内容由您自行负责。因设备故障或浏览器数据被清除而丢失的数据无法恢复。请使用每个工具的导出功能，为重要内容另行保存副本。",
        ],
      },
      {
        heading: "变更与终止",
        paragraphs: [
          "本服务可能会在不事先通知的情况下变更，在情况需要时，服务的部分或全部内容可能会终止。",
        ],
      },
    ],
  },
  "zh-Hant": {
    description:
      "Yunedia Tools 使用條款。免費服務按現狀提供；依賴計算結果前請自行核實。",
    intro: [],
    sections: [
      {
        heading: "服務提供",
        paragraphs: [
          "Yunedia Tools 是免費的網路工具集合。本服務按「現狀」提供，不對準確性、完整性或特定用途的適用性作任何保證。",
        ],
      },
      {
        heading: "請自行核實結果",
        paragraphs: [
          "計算器、日期工具、金融工具及類似工具的結果僅供參考。在依據結果作出重要決定之前，請自行核實。因依賴計算結果而造成的損失，我們不承擔責任。",
        ],
      },
      {
        heading: "可接受的使用",
        paragraphs: [
          "請勿將共享或通訊功能用於非法活動、騷擾、未經授權的存取或任何其他濫用行為，也不要干擾本服務的運作。",
        ],
      },
      {
        heading: "保存在您裝置上的資料",
        paragraphs: [
          "僅保存在您裝置上的筆記、歷史記錄和其他內容由您自行負責。因裝置故障或瀏覽器資料被清除而遺失的資料無法復原。請使用每個工具的匯出功能，為重要內容另行保存副本。",
        ],
      },
      {
        heading: "變更與終止",
        paragraphs: [
          "本服務可能會在不事先通知的情況下變更，在情況需要時，服務的部分或全部內容可能會終止。",
        ],
      },
    ],
  },
  hi: {
    description:
      "Yunedia Tools की उपयोग की शर्तें। मुफ़्त सेवा जैसी है वैसी ही दी जाती है; गणना परिणामों पर भरोसा करने से पहले उन्हें सत्यापित करें।",
    intro: [],
    sections: [
      {
        heading: "सेवा",
        paragraphs: [
          'Yunedia Tools वेब टूल का एक मुफ़्त संग्रह है। सेवा "जैसी है वैसी" प्रदान की जाती है, सटीकता, पूर्णता या किसी विशेष उद्देश्य के लिए उपयुक्तता की कोई गारंटी नहीं दी जाती।',
        ],
      },
      {
        heading: "परिणाम स्वयं सत्यापित करें",
        paragraphs: [
          "कैलकुलेटर, दिनांक टूल, वित्तीय टूल और इसी तरह की उपयोगिताओं के परिणाम संदर्भ के लिए दिए जाते हैं। किसी महत्वपूर्ण निर्णय के लिए किसी परिणाम पर भरोसा करने से पहले उसे स्वयं सत्यापित करें। गणना परिणाम पर भरोसा करने से हुए नुकसान के लिए हम ज़िम्मेदार नहीं हैं।",
        ],
      },
      {
        heading: "स्वीकार्य उपयोग",
        paragraphs: [
          "साझाकरण या संचार सुविधाओं का उपयोग अवैध गतिविधि, उत्पीड़न, अनधिकृत पहुँच या किसी अन्य दुरुपयोग के लिए न करें, और सेवा के संचालन में बाधा न डालें।",
        ],
      },
      {
        heading: "आपके डिवाइस पर संग्रहीत डेटा",
        paragraphs: [
          "नोट्स, इतिहास और अन्य सामग्री जो केवल आपके डिवाइस पर संग्रहीत है, आपकी ज़िम्मेदारी है। डिवाइस की खराबी या ब्राउज़र डेटा साफ़ होने से खोया डेटा बहाल नहीं किया जा सकता। महत्वपूर्ण चीज़ों की अलग प्रति रखने के लिए प्रत्येक टूल की निर्यात सुविधा का उपयोग करें।",
        ],
      },
      {
        heading: "परिवर्तन और बंद होना",
        paragraphs: [
          "सेवा बिना पूर्व सूचना के बदल सकती है, और परिस्थितियों की माँग होने पर इसका कुछ भाग या संपूर्ण सेवा बंद की जा सकती है।",
        ],
      },
    ],
  },
  ar: {
    description:
      "شروط استخدام Yunedia Tools. تُقدَّم الخدمة المجانية كما هي؛ تحقق من نتائج الحساب قبل الاعتماد عليها.",
    intro: [],
    sections: [
      {
        heading: "الخدمة",
        paragraphs: [
          "Yunedia Tools مجموعة مجانية من أدوات الويب. تُقدَّم الخدمة «كما هي»، دون أي ضمان للدقة أو الاكتمال أو الملاءمة لغرض معين.",
        ],
      },
      {
        heading: "تحقق من النتائج بنفسك",
        paragraphs: [
          "تُقدَّم نتائج الحاسبات وأدوات التواريخ والأدوات المالية والمرافق المشابهة للاسترشاد بها. قبل الاعتماد على نتيجة في قرار مهم، تحقق منها بنفسك. ولسنا مسؤولين عن الخسائر الناتجة عن الاعتماد على نتيجة حساب.",
        ],
      },
      {
        heading: "الاستخدام المقبول",
        paragraphs: [
          "لا تستخدم ميزات المشاركة أو الاتصال في نشاط غير قانوني أو مضايقة أو وصول غير مصرح به أو أي إساءة استخدام أخرى، ولا تتدخل في تشغيل الخدمة.",
        ],
      },
      {
        heading: "البيانات المخزنة على جهازك",
        paragraphs: [
          "الملاحظات والسجل والمحتويات الأخرى المخزنة على جهازك فقط هي مسؤوليتك. والبيانات المفقودة بسبب عطل في الجهاز أو مسح بيانات المتصفح لا يمكن استعادتها. استخدم ميزة التصدير في كل أداة للاحتفاظ بنسخة منفصلة من الأمور المهمة.",
        ],
      },
      {
        heading: "التغييرات والإيقاف",
        paragraphs: [
          "قد تتغير الخدمة دون إشعار مسبق، وقد يتم إيقاف جزء منها أو كلها عندما تتطلب الظروف ذلك.",
        ],
      },
    ],
  },
  id: {
    description:
      "Ketentuan penggunaan Yunedia Tools. Layanan gratis disediakan apa adanya; verifikasi hasil perhitungan sebelum mengandalkannya.",
    intro: [],
    sections: [
      {
        heading: "Layanan",
        paragraphs: [
          'Yunedia Tools adalah kumpulan alat web gratis. Layanan disediakan "apa adanya", tanpa jaminan apa pun atas ketepatan, kelengkapan, atau kesesuaian untuk tujuan tertentu.',
        ],
      },
      {
        heading: "Verifikasi hasil sendiri",
        paragraphs: [
          "Hasil dari kalkulator, alat tanggal, alat keuangan, dan utilitas serupa disediakan sebagai referensi. Sebelum mengandalkan suatu hasil untuk keputusan penting, verifikasilah sendiri. Kami tidak bertanggung jawab atas kerugian yang disebabkan oleh mengandalkan hasil perhitungan.",
        ],
      },
      {
        heading: "Penggunaan yang dapat diterima",
        paragraphs: [
          "Jangan gunakan fitur berbagi atau komunikasi untuk aktivitas ilegal, pelecehan, akses tanpa izin, atau penyalahgunaan lainnya, dan jangan mengganggu pengoperasian layanan.",
        ],
      },
      {
        heading: "Data yang disimpan di perangkat Anda",
        paragraphs: [
          "Catatan, riwayat, dan konten lain yang hanya disimpan di perangkat Anda adalah tanggung jawab Anda. Data yang hilang karena kerusakan perangkat atau karena data browser dihapus tidak dapat dipulihkan. Gunakan fitur ekspor setiap alat untuk menyimpan salinan terpisah dari hal-hal penting.",
        ],
      },
      {
        heading: "Perubahan dan penghentian",
        paragraphs: [
          "Layanan dapat berubah tanpa pemberitahuan sebelumnya, dan sebagian atau seluruh layanan dapat dihentikan apabila keadaan mengharuskannya.",
        ],
      },
    ],
  },
};

const YUNEDIA_LINK = '<a href="https://yunedia.com">yunedia.com</a>';

export const contactContent: Record<Locale, LegalContent> = {
  en: {
    description:
      "Contact Yunedia Tools. Feedback and bug reports are accepted through the main Yunedia site.",
    intro: [
      "Feedback, bug reports and tool requests for Yunedia Tools are welcome. Including the steps to reproduce a problem and your environment (such as your browser name) helps us respond faster.",
      `At the moment, contact is handled through the main Yunedia site at ${YUNEDIA_LINK}. There is no contact form on this page; please be wary of third-party sites pretending to offer one.`,
      "Privacy questions are accepted through the same route. Because tool input never leaves your device, please include the name of the tool and what you were doing when you report an issue.",
    ],
    sections: [],
  },
  ja: {
    description:
      "Yunedia Toolsへのお問い合わせ。フィードバックや不具合報告はYunedia本体サイトから受け付けています。",
    intro: [
      "Yunedia Toolsへのフィードバック、不具合の報告、ツールのリクエストを歓迎します。再現手順や利用環境（ブラウザ名など）を添えていただけると、対応が早くなります。",
      `現在、お問い合わせはYunedia本体サイト（${YUNEDIA_LINK}）経由で受け付けています。このページには専用フォームは設置していません。フォームを装った外部サイトにはご注意ください。`,
      "プライバシーに関する質問も同じ窓口で受け付けています。なお、ツールに入力した内容は端末の外に送信されないため、報告の際は問題の起きたツール名と操作手順をお知らせください。",
    ],
    sections: [],
  },
  es: {
    description:
      "Contacta con Yunedia Tools. Los comentarios y los informes de errores se aceptan a través del sitio principal de Yunedia.",
    intro: [
      "Los comentarios, los informes de errores y las solicitudes de herramientas para Yunedia Tools son bienvenidos. Incluir los pasos para reproducir un problema y tu entorno (como el nombre de tu navegador) nos ayuda a responder más rápido.",
      `Actualmente, el contacto se gestiona a través del sitio principal de Yunedia, en ${YUNEDIA_LINK}. Esta página no tiene formulario de contacto; ten cuidado con los sitios de terceros que fingen ofrecer uno.`,
      "Las preguntas sobre privacidad se aceptan por la misma vía. Como los datos que introduces en las herramientas nunca salen de tu dispositivo, incluye el nombre de la herramienta y qué estabas haciendo cuando informes de un problema.",
    ],
    sections: [],
  },
  fr: {
    description:
      "Contacter Yunedia Tools. Les retours et les rapports de bogues sont acceptés via le site principal de Yunedia.",
    intro: [
      "Les retours, les rapports de bogues et les demandes d'outils pour Yunedia Tools sont les bienvenus. Indiquer les étapes pour reproduire un problème et votre environnement (comme le nom de votre navigateur) nous aide à répondre plus vite.",
      `Pour le moment, le contact passe par le site principal de Yunedia, à l'adresse ${YUNEDIA_LINK}. Cette page ne comporte aucun formulaire de contact ; méfiez-vous des sites tiers qui prétendent en proposer un.`,
      "Les questions relatives à la confidentialité sont acceptées par la même voie. Comme les données saisies dans les outils ne quittent jamais votre appareil, veuillez indiquer le nom de l'outil et ce que vous faisiez lorsque vous signalez un problème.",
    ],
    sections: [],
  },
  de: {
    description:
      "Kontakt zu Yunedia Tools. Feedback und Fehlerberichte werden über die Haupt-Website von Yunedia entgegengenommen.",
    intro: [
      "Feedback, Fehlerberichte und Tool-Wünsche zu Yunedia Tools sind willkommen. Wenn Sie die Schritte zur Reproduktion eines Problems und Ihre Umgebung (etwa den Namen Ihres Browsers) angeben, können wir schneller reagieren.",
      `Der Kontakt läuft derzeit über die Haupt-Website von Yunedia unter ${YUNEDIA_LINK}. Auf dieser Seite gibt es kein Kontaktformular; seien Sie vorsichtig bei Drittanbieter-Websites, die vorgeben, eines anzubieten.`,
      "Fragen zum Datenschutz werden auf demselben Weg entgegengenommen. Da Tool-Eingaben Ihr Gerät nie verlassen, geben Sie bei einer Meldung bitte den Namen des Tools und Ihre Vorgehensweise an.",
    ],
    sections: [],
  },
  "pt-BR": {
    description:
      "Entre em contato com o Yunedia Tools. Comentários e relatos de erros são aceitos pelo site principal da Yunedia.",
    intro: [
      "Comentários, relatos de erros e pedidos de ferramentas para o Yunedia Tools são bem-vindos. Incluir os passos para reproduzir um problema e o seu ambiente (como o nome do navegador) nos ajuda a responder mais rápido.",
      `No momento, o contato é feito pelo site principal da Yunedia, em ${YUNEDIA_LINK}. Não há formulário de contato nesta página; tenha cuidado com sites de terceiros que fingem oferecer um.`,
      "Perguntas sobre privacidade são aceitas pela mesma via. Como os dados inseridos nas ferramentas nunca saem do seu dispositivo, inclua o nome da ferramenta e o que você estava fazendo ao relatar um problema.",
    ],
    sections: [],
  },
  ko: {
    description:
      "Yunedia Tools 문의. 피드백과 버그 신고는 Yunedia 본 사이트를 통해 접수합니다.",
    intro: [
      "Yunedia Tools에 대한 피드백, 버그 신고, 도구 요청을 환영합니다. 문제를 재현하는 절차와 사용 환경(브라우저 이름 등)을 함께 알려 주시면 더 빠르게 대응할 수 있습니다.",
      `현재 문의는 Yunedia 본 사이트(${YUNEDIA_LINK})를 통해 접수하고 있습니다. 이 페이지에는 전용 문의 양식이 없습니다. 양식을 사칭하는 외부 사이트에 주의하세요.`,
      "개인정보 관련 문의도 같은 경로로 접수합니다. 도구에 입력한 내용은 기기를 벗어나지 않으므로, 신고 시 문제가 발생한 도구 이름과 수행하던 작업을 알려 주세요.",
    ],
    sections: [],
  },
  "zh-Hans": {
    description:
      "联系 Yunedia Tools。反馈和错误报告通过 Yunedia 主站接收。",
    intro: [
      "欢迎提供有关 Yunedia Tools 的反馈、错误报告和工具需求。附上问题重现步骤和您的使用环境（例如浏览器名称），有助于我们更快回复。",
      `目前，联系事宜通过 Yunedia 主站 ${YUNEDIA_LINK} 处理。本页面没有联系表单；请警惕冒充提供表单的第三方网站。`,
      "隐私问题也通过同一渠道接收。由于工具输入永远不会离开您的设备，报告问题时请注明工具名称以及您当时进行的操作。",
    ],
    sections: [],
  },
  "zh-Hant": {
    description:
      "聯絡 Yunedia Tools。意見回饋和錯誤報告透過 Yunedia 主站接收。",
    intro: [
      "歡迎提供有關 Yunedia Tools 的意見回饋、錯誤報告和工具需求。附上問題重現步驟和您的使用環境（例如瀏覽器名稱），有助於我們更快回覆。",
      `目前，聯絡事宜透過 Yunedia 主站 ${YUNEDIA_LINK} 處理。本頁面沒有聯絡表單；請警惕冒充提供表單的第三方網站。`,
      "隱私問題也透過同一渠道接收。由於工具輸入永遠不會離開您的裝置，報告問題時請註明工具名稱以及您當時進行的操作。",
    ],
    sections: [],
  },
  hi: {
    description:
      "Yunedia Tools से संपर्क करें। प्रतिक्रिया और बग रिपोर्ट मुख्य Yunedia साइट के माध्यम से स्वीकार की जाती हैं।",
    intro: [
      "Yunedia Tools के लिए प्रतिक्रिया, बग रिपोर्ट और टूल अनुरोधों का स्वागत है। किसी समस्या को दोहराने के चरण और अपना परिवेश (जैसे आपके ब्राउज़र का नाम) शामिल करने से हमें तेज़ी से जवाब देने में मदद मिलती है।",
      `फ़िलहाल, संपर्क मुख्य Yunedia साइट ${YUNEDIA_LINK} के माध्यम से होता है। इस पृष्ठ पर कोई संपर्क फ़ॉर्म नहीं है; फ़ॉर्म देने का दिखावा करने वाली तृतीय-पक्ष साइटों से सावधान रहें।`,
      "गोपनीयता संबंधी प्रश्न भी उसी माध्यम से स्वीकार किए जाते हैं। चूँकि टूल इनपुट आपके डिवाइस को कभी नहीं छोड़ता, इसलिए किसी समस्या की रिपोर्ट करते समय कृपया टूल का नाम और आप क्या कर रहे थे, यह शामिल करें।",
    ],
    sections: [],
  },
  ar: {
    description:
      "اتصل بـ Yunedia Tools. تُقبل التعليقات وتقارير الأخطاء عبر موقع Yunedia الرئيسي.",
    intro: [
      "نرحب بالتعليقات وتقارير الأخطاء وطلبات الأدوات الخاصة بـ Yunedia Tools. ويساعدنا تضمين خطوات إعادة إنتاج المشكلة وبيئتك (مثل اسم متصفحك) على الرد بشكل أسرع.",
      `حاليًا، يتم التعامل مع الاتصال عبر موقع Yunedia الرئيسي على ${YUNEDIA_LINK}. لا توجد استمارة اتصال في هذه الصفحة؛ احذر من مواقع الطرف الثالث التي تدّعي تقديم واحدة.`,
      "تُقبل الأسئلة المتعلقة بالخصوصية عبر القناة نفسها. وبما أن البيانات المدخلة في الأدوات لا تغادر جهازك أبدًا، يرجى تضمين اسم الأداة وما كنت تفعله عند الإبلاغ عن مشكلة.",
    ],
    sections: [],
  },
  id: {
    description:
      "Hubungi Yunedia Tools. Masukan dan laporan bug diterima melalui situs utama Yunedia.",
    intro: [
      "Masukan, laporan bug, dan permintaan alat untuk Yunedia Tools sangat kami sambut. Menyertakan langkah-langkah untuk mereproduksi masalah dan lingkungan Anda (seperti nama browser) membantu kami merespons lebih cepat.",
      `Saat ini, kontak ditangani melalui situs utama Yunedia di ${YUNEDIA_LINK}. Tidak ada formulir kontak di halaman ini; waspadalah terhadap situs pihak ketiga yang berpura-pura menawarkannya.`,
      "Pertanyaan tentang privasi diterima melalui jalur yang sama. Karena masukan alat tidak pernah meninggalkan perangkat Anda, sertakan nama alat dan apa yang sedang Anda lakukan saat melaporkan masalah.",
    ],
    sections: [],
  },
};

export interface AboutContent {
  description: string;
  intro: string;
  builtHeading: string;
  builtParagraphs: string[];
  categoriesHeading: string;
  projectHeading: string;
  projectParagraph: string;
}

export const aboutContent: Record<Locale, AboutContent> = {
  en: {
    description:
      "Yunedia Tools is a collection of free web tools that run entirely in your browser. No sign-up, and your privacy comes first.",
    intro:
      "Yunedia Tools is a collection of free web tools for everyday tasks, designed to run entirely in your browser. From clocks, timers and QR codes to character counting, PDF and image processing and developer utilities, __TOTAL__ tools are planned and provided across the platform.",
    builtHeading: "How it is built",
    builtParagraphs: [
      "The core principle is local processing. Text, images and files you enter are processed inside your browser whenever possible and are not uploaded to a server. There is no account to create, and every basic feature is free.",
      "Each tool lives on its own subdomain, and this portal (tools.yunedia.com) is where you search for and open them. Every tool page states its real development status; a tool that is still being built is never presented as finished.",
    ],
    categoriesHeading: "Categories",
    projectHeading: "Part of the Yunedia project",
    projectParagraph: `Yunedia Tools is part of the Yunedia project. The main site is ${YUNEDIA_LINK}, home of Yunedia Network, a privacy-focused communication service developed alongside these tools.`,
  },
  ja: {
    description:
      "Yunedia Toolsは、ブラウザ内で処理が完結する無料のWebツール集です。登録不要で、プライバシーを尊重します。",
    intro:
      "Yunedia Toolsは、日常のちょっとした作業をブラウザだけで完結できる、無料のWebツール集です。時計やタイマー、QRコード、文字数カウント、PDFや画像の処理、開発者向けユーティリティまで、現在__TOTAL__件のツールを計画・提供しています。",
    builtHeading: "設計原則",
    builtParagraphs: [
      "最大の特徴は「端末内処理」です。入力した文章、画像、ファイルは、原則としてあなたのブラウザの中だけで処理され、サーバーへ送信されません。アカウント登録も不要で、すべての基本機能は無料です。",
      "各ツールは専用のサブドメインで提供され、このポータル（tools.yunedia.com）から検索して開くことができます。ツールごとの対応状況は各ツールのページに正直に表示しています。開発中のツールを公開済みのように見せることはしません。",
    ],
    categoriesHeading: "カテゴリー",
    projectHeading: "Yunediaプロジェクトについて",
    projectParagraph: `Yunedia Toolsは、Yunediaプロジェクトの一部です。本体サイトは${YUNEDIA_LINK}で、プライバシーを重視したコミュニケーションサービス「Yunedia Network」などと並行して開発されています。`,
  },
  es: {
    description:
      "Yunedia Tools es una colección de herramientas web gratuitas que funcionan por completo en tu navegador. Sin registro, y tu privacidad es lo primero.",
    intro:
      "Yunedia Tools es una colección de herramientas web gratuitas para tareas cotidianas, diseñadas para funcionar por completo en tu navegador. Desde relojes, temporizadores y códigos QR hasta conteo de caracteres, procesamiento de PDF e imágenes y utilidades para desarrolladores, la plataforma planea y ofrece __TOTAL__ herramientas.",
    builtHeading: "Cómo está construido",
    builtParagraphs: [
      "El principio central es el procesamiento local. El texto, las imágenes y los archivos que introduces se procesan dentro de tu navegador siempre que es posible y no se suben a ningún servidor. No hay que crear ninguna cuenta, y todas las funciones básicas son gratuitas.",
      "Cada herramienta vive en su propio subdominio, y este portal (tools.yunedia.com) es donde las buscas y las abres. Cada página de herramienta muestra su estado real de desarrollo; una herramienta que aún se está construyendo nunca se presenta como terminada.",
    ],
    categoriesHeading: "Categorías",
    projectHeading: "Parte del proyecto Yunedia",
    projectParagraph: `Yunedia Tools forma parte del proyecto Yunedia. El sitio principal es ${YUNEDIA_LINK}, sede de Yunedia Network, un servicio de comunicación centrado en la privacidad que se desarrolla junto con estas herramientas.`,
  },
  fr: {
    description:
      "Yunedia Tools est une collection d'outils web gratuits qui fonctionnent entièrement dans votre navigateur. Sans inscription, et votre vie privée d'abord.",
    intro:
      "Yunedia Tools est une collection d'outils web gratuits pour les tâches quotidiennes, conçus pour fonctionner entièrement dans votre navigateur. Des horloges, minuteurs et codes QR au comptage de caractères, au traitement de PDF et d'images et aux utilitaires pour développeurs, __TOTAL__ outils sont prévus et proposés sur la plateforme.",
    builtHeading: "Comment c'est construit",
    builtParagraphs: [
      "Le principe central est le traitement local. Le texte, les images et les fichiers que vous saisissez sont traités dans votre navigateur chaque fois que c'est possible et ne sont pas téléversés vers un serveur. Aucun compte à créer, et toutes les fonctions de base sont gratuites.",
      "Chaque outil vit sur son propre sous-domaine, et ce portail (tools.yunedia.com) est l'endroit où vous les recherchez et les ouvrez. Chaque page d'outil indique son état réel de développement ; un outil encore en construction n'est jamais présenté comme terminé.",
    ],
    categoriesHeading: "Catégories",
    projectHeading: "Un projet Yunedia",
    projectParagraph: `Yunedia Tools fait partie du projet Yunedia. Le site principal est ${YUNEDIA_LINK}, qui héberge Yunedia Network, un service de communication axé sur la vie privée développé en parallèle de ces outils.`,
  },
  de: {
    description:
      "Yunedia Tools ist eine Sammlung kostenloser Web-Tools, die vollständig in Ihrem Browser laufen. Keine Registrierung, und Ihre Privatsphäre steht an erster Stelle.",
    intro:
      "Yunedia Tools ist eine Sammlung kostenloser Web-Tools für alltägliche Aufgaben, die vollständig in Ihrem Browser laufen. Von Uhren, Timern und QR-Codes über Zeichenzählung, PDF- und Bildverarbeitung bis zu Entwickler-Hilfsprogrammen sind plattformweit __TOTAL__ Tools geplant und bereitgestellt.",
    builtHeading: "So ist es gebaut",
    builtParagraphs: [
      "Das Kernprinzip ist die lokale Verarbeitung. Texte, Bilder und Dateien, die Sie eingeben, werden nach Möglichkeit in Ihrem Browser verarbeitet und nicht auf einen Server hochgeladen. Es ist kein Konto nötig, und alle Grundfunktionen sind kostenlos.",
      "Jedes Tool lebt auf einer eigenen Subdomain, und dieses Portal (tools.yunedia.com) ist der Ort, an dem Sie sie suchen und öffnen. Jede Tool-Seite zeigt ihren tatsächlichen Entwicklungsstand; ein Tool, das noch gebaut wird, wird niemals als fertig dargestellt.",
    ],
    categoriesHeading: "Kategorien",
    projectHeading: "Teil des Yunedia-Projekts",
    projectParagraph: `Yunedia Tools ist Teil des Yunedia-Projekts. Die Haupt-Website ist ${YUNEDIA_LINK}, Heimat von Yunedia Network, einem datenschutzorientierten Kommunikationsdienst, der parallel zu diesen Tools entwickelt wird.`,
  },
  "pt-BR": {
    description:
      "O Yunedia Tools é uma coleção de ferramentas web gratuitas que funcionam inteiramente no seu navegador. Sem cadastro, e sua privacidade em primeiro lugar.",
    intro:
      "O Yunedia Tools é uma coleção de ferramentas web gratuitas para tarefas do dia a dia, projetadas para funcionar inteiramente no seu navegador. De relógios, temporizadores e códigos QR a contagem de caracteres, processamento de PDF e imagens e utilitários para desenvolvedores, __TOTAL__ ferramentas estão planejadas e disponíveis em toda a plataforma.",
    builtHeading: "Como é construído",
    builtParagraphs: [
      "O princípio central é o processamento local. Textos, imagens e arquivos que você insere são processados dentro do seu navegador sempre que possível e não são enviados a um servidor. Não há conta para criar, e todos os recursos básicos são gratuitos.",
      "Cada ferramenta fica em seu próprio subdomínio, e este portal (tools.yunedia.com) é onde você as procura e abre. Cada página de ferramenta mostra seu estado real de desenvolvimento; uma ferramenta que ainda está sendo construída nunca é apresentada como concluída.",
    ],
    categoriesHeading: "Categorias",
    projectHeading: "Parte do projeto Yunedia",
    projectParagraph: `O Yunedia Tools faz parte do projeto Yunedia. O site principal é ${YUNEDIA_LINK}, sede da Yunedia Network, um serviço de comunicação focado em privacidade desenvolvido junto com estas ferramentas.`,
  },
  ko: {
    description:
      "Yunedia Tools는 브라우저에서 완전히 실행되는 무료 웹 도구 모음입니다. 가입이 필요 없고, 개인정보를 최우선으로 합니다.",
    intro:
      "Yunedia Tools는 브라우저에서 완전히 실행되도록 설계된 일상 작업용 무료 웹 도구 모음입니다. 시계, 타이머, QR 코드부터 문자 수 세기, PDF 및 이미지 처리, 개발자 유틸리티까지, 플랫폼 전체에서 __TOTAL__개의 도구를 계획하고 제공하고 있습니다.",
    builtHeading: "설계 원칙",
    builtParagraphs: [
      "핵심 원칙은 로컬 처리입니다. 입력한 텍스트, 이미지, 파일은 가능한 한 브라우저 안에서 처리되며 서버에 업로드되지 않습니다. 계정을 만들 필요가 없고, 모든 기본 기능은 무료입니다.",
      "각 도구는 전용 서브도메인에서 제공되며, 이 포털(tools.yunedia.com)에서 검색하고 열 수 있습니다. 각 도구 페이지에는 실제 개발 상태가 표시됩니다. 아직 개발 중인 도구를 완성된 것처럼 보여 주는 일은 없습니다.",
    ],
    categoriesHeading: "카테고리",
    projectHeading: "Yunedia 프로젝트의 일부",
    projectParagraph: `Yunedia Tools는 Yunedia 프로젝트의 일부입니다. 본 사이트는 ${YUNEDIA_LINK}이며, 개인정보를 중시하는 커뮤니케이션 서비스인 Yunedia Network와 함께 개발되고 있습니다.`,
  },
  "zh-Hans": {
    description:
      "Yunedia Tools 是完全在浏览器中运行的免费网络工具集合。无需注册，隐私优先。",
    intro:
      "Yunedia Tools 是为日常任务设计的免费网络工具集合，完全在您的浏览器中运行。从时钟、计时器和二维码，到字数统计、PDF 和图片处理以及开发者工具，全平台共规划并提供 __TOTAL__ 个工具。",
    builtHeading: "构建方式",
    builtParagraphs: [
      "核心原则是本地处理。您输入的文本、图片和文件尽可能在浏览器内处理，不会上传到服务器。无需创建账户，所有基本功能均免费。",
      "每个工具都有自己的子域名，本门户（tools.yunedia.com）是您搜索和打开它们的地方。每个工具页面都会如实标明其真实开发状态；尚在开发中的工具绝不会被呈现为已完成。",
    ],
    categoriesHeading: "分类",
    projectHeading: "Yunedia 项目的一部分",
    projectParagraph: `Yunedia Tools 是 Yunedia 项目的一部分。主站是 ${YUNEDIA_LINK}，也是 Yunedia Network 的所在地——这是一款注重隐私的通信服务，与这些工具同步开发。`,
  },
  "zh-Hant": {
    description:
      "Yunedia Tools 是完全在瀏覽器中執行的免費網路工具集合。無需註冊，隱私優先。",
    intro:
      "Yunedia Tools 是為日常任務設計的免費網路工具集合，完全在您的瀏覽器中執行。從時鐘、計時器和 QR 碼，到字數統計、PDF 和圖片處理以及開發者工具，全平台共規劃並提供 __TOTAL__ 個工具。",
    builtHeading: "建構方式",
    builtParagraphs: [
      "核心原則是本機處理。您輸入的文字、圖片和檔案盡可能在瀏覽器內處理，不會上傳到伺服器。無需建立帳戶，所有基本功能均免費。",
      "每個工具都有自己的子網域，本入口（tools.yunedia.com）是您搜尋和開啟它們的地方。每個工具頁面都會如實標明其真實開發狀態；尚在開發中的工具絕不會被呈現為已完成。",
    ],
    categoriesHeading: "分類",
    projectHeading: "Yunedia 專案的一部分",
    projectParagraph: `Yunedia Tools 是 Yunedia 專案的一部分。主站是 ${YUNEDIA_LINK}，也是 Yunedia Network 的所在地——這是一款注重隱私的通訊服務，與這些工具同步開發。`,
  },
  hi: {
    description:
      "Yunedia Tools पूरी तरह आपके ब्राउज़र में चलने वाले मुफ़्त वेब टूल का संग्रह है। कोई साइन-अप नहीं, और आपकी गोपनीयता सबसे पहले।",
    intro:
      "Yunedia Tools रोज़मर्रा के कामों के लिए मुफ़्त वेब टूल का संग्रह है, जो पूरी तरह आपके ब्राउज़र में चलने के लिए बनाया गया है। घड़ियों, टाइमर और QR कोड से लेकर वर्ण गिनती, PDF और छवि प्रसंस्करण और डेवलपर उपयोगिताओं तक, पूरे प्लेटफ़ॉर्म पर __TOTAL__ टूल योजनाबद्ध और उपलब्ध हैं।",
    builtHeading: "यह कैसे बना है",
    builtParagraphs: [
      "मूल सिद्धांत स्थानीय प्रसंस्करण है। आपके द्वारा दर्ज किया गया टेक्स्ट, छवियाँ और फ़ाइलें जब भी संभव हो आपके ब्राउज़र के भीतर ही संसाधित होती हैं और किसी सर्वर पर अपलोड नहीं की जातीं। कोई खाता बनाने की ज़रूरत नहीं है, और हर बुनियादी सुविधा मुफ़्त है।",
      "प्रत्येक टूल अपने अलग सबडोमेन पर रहता है, और यह पोर्टल (tools.yunedia.com) वह जगह है जहाँ आप उन्हें खोजते और खोलते हैं। प्रत्येक टूल पृष्ठ उसकी वास्तविक विकास स्थिति बताता है; जो टूल अभी बन रहा है, उसे कभी पूर्ण दिखाया नहीं जाता।",
    ],
    categoriesHeading: "श्रेणियाँ",
    projectHeading: "Yunedia परियोजना का हिस्सा",
    projectParagraph: `Yunedia Tools, Yunedia परियोजना का हिस्सा है। मुख्य साइट ${YUNEDIA_LINK} है, जो Yunedia Network का घर है — एक गोपनीयता-केंद्रित संचार सेवा जो इन टूल के साथ-साथ विकसित की जा रही है।`,
  },
  ar: {
    description:
      "Yunedia Tools مجموعة من أدوات الويب المجانية التي تعمل بالكامل في متصفحك. دون تسجيل، وخصوصيتك أولًا.",
    intro:
      "Yunedia Tools مجموعة من أدوات الويب المجانية للمهام اليومية، مصممة للعمل بالكامل في متصفحك. من الساعات والمؤقتات ورموز QR إلى عدّ الأحرف ومعالجة PDF والصور ومرافق المطورين، هناك __TOTAL__ أداة مخططة ومقدمة عبر المنصة.",
    builtHeading: "كيف بُني",
    builtParagraphs: [
      "المبدأ الأساسي هو المعالجة المحلية. فالنصوص والصور والملفات التي تدخلها تُعالَج داخل متصفحك كلما أمكن ذلك ولا تُرفع إلى خادم. لا حاجة لإنشاء حساب، وكل الميزات الأساسية مجانية.",
      "تعيش كل أداة على نطاقها الفرعي الخاص، وهذا البوابة (tools.yunedia.com) هي المكان الذي تبحث فيه عنها وتفتحها. وتصف كل صفحة أداة حالة تطويرها الحقيقية؛ فالأداة التي لا تزال قيد الإنشاء لا تُقدَّم أبدًا على أنها منتهية.",
    ],
    categoriesHeading: "الفئات",
    projectHeading: "جزء من مشروع Yunedia",
    projectParagraph: `Yunedia Tools جزء من مشروع Yunedia. الموقع الرئيسي هو ${YUNEDIA_LINK}، موطن Yunedia Network، خدمة اتصالات تركز على الخصوصية وتُطوَّر إلى جانب هذه الأدوات.`,
  },
  id: {
    description:
      "Yunedia Tools adalah kumpulan alat web gratis yang berjalan sepenuhnya di browser Anda. Tanpa pendaftaran, dan privasi Anda yang utama.",
    intro:
      "Yunedia Tools adalah kumpulan alat web gratis untuk tugas sehari-hari, dirancang untuk berjalan sepenuhnya di browser Anda. Dari jam, pengatur waktu, dan kode QR hingga penghitung karakter, pemrosesan PDF dan gambar, serta utilitas pengembang, ada __TOTAL__ alat yang direncanakan dan disediakan di seluruh platform.",
    builtHeading: "Cara pembuatannya",
    builtParagraphs: [
      "Prinsip intinya adalah pemrosesan lokal. Teks, gambar, dan berkas yang Anda masukkan diproses di dalam browser Anda kapan pun memungkinkan dan tidak diunggah ke server. Tidak ada akun yang perlu dibuat, dan semua fitur dasar gratis.",
      "Setiap alat berada di subdomainnya sendiri, dan portal ini (tools.yunedia.com) adalah tempat Anda mencari dan membukanya. Setiap halaman alat menyatakan status pengembangan sebenarnya; alat yang masih dibangun tidak pernah ditampilkan sebagai selesai.",
    ],
    categoriesHeading: "Kategori",
    projectHeading: "Bagian dari proyek Yunedia",
    projectParagraph: `Yunedia Tools adalah bagian dari proyek Yunedia. Situs utamanya adalah ${YUNEDIA_LINK}, rumah bagi Yunedia Network, layanan komunikasi yang berfokus pada privasi dan dikembangkan bersama alat-alat ini.`,
  },
};

export interface HomeAbout {
  heading: string;
  text: string;
}

export const homeAbout: Record<Locale, HomeAbout> = {
  en: {
    heading: "About this site",
    text: "Yunedia Tools is a collection of free web tools that run entirely in your browser. No sign-up is required, and your input is never sent off your device unless a tool explicitly says so.",
  },
  ja: {
    heading: "このサイトについて",
    text: "Yunedia Toolsは、ブラウザ内で完結する無料のWebツール集です。登録は不要で、入力したデータは原則として端末の外に送信されません。",
  },
  es: {
    heading: "Acerca de este sitio",
    text: "Yunedia Tools es una colección de herramientas web gratuitas que funcionan por completo en tu navegador. No es necesario registrarse, y tus datos nunca salen de tu dispositivo a menos que una herramienta lo indique explícitamente.",
  },
  fr: {
    heading: "À propos de ce site",
    text: "Yunedia Tools est une collection d'outils web gratuits qui fonctionnent entièrement dans votre navigateur. Aucune inscription n'est requise, et vos données ne quittent jamais votre appareil sauf indication explicite d'un outil.",
  },
  de: {
    heading: "Über diese Website",
    text: "Yunedia Tools ist eine Sammlung kostenloser Web-Tools, die vollständig in Ihrem Browser laufen. Keine Registrierung erforderlich, und Ihre Eingaben verlassen Ihr Gerät nicht, sofern ein Tool nicht ausdrücklich etwas anderes sagt.",
  },
  "pt-BR": {
    heading: "Sobre este site",
    text: "O Yunedia Tools é uma coleção de ferramentas web gratuitas que funcionam inteiramente no seu navegador. Não é necessário cadastro, e seus dados nunca saem do seu dispositivo, a menos que uma ferramenta diga isso explicitamente.",
  },
  ko: {
    heading: "이 사이트에 대해",
    text: "Yunedia Tools는 브라우저에서 완전히 실행되는 무료 웹 도구 모음입니다. 가입이 필요 없으며, 도구가 명시적으로 달리 안내하지 않는 한 입력한 데이터는 기기를 벗어나지 않습니다.",
  },
  "zh-Hans": {
    heading: "关于本站",
    text: "Yunedia Tools 是完全在浏览器中运行的免费网络工具集合。无需注册，除非某个工具明确另有说明，否则您输入的内容绝不会离开您的设备。",
  },
  "zh-Hant": {
    heading: "關於本站",
    text: "Yunedia Tools 是完全在瀏覽器中執行的免費網路工具集合。無需註冊，除非某個工具明確另有說明，否則您輸入的內容絕不會離開您的裝置。",
  },
  hi: {
    heading: "इस साइट के बारे में",
    text: "Yunedia Tools पूरी तरह आपके ब्राउज़र में चलने वाले मुफ़्त वेब टूल का संग्रह है। साइन-अप की आवश्यकता नहीं है, और जब तक कोई टूल स्पष्ट रूप से अन्यथा न कहे, आपकी इनपुट जानकारी आपके डिवाइस से बाहर कभी नहीं जाती।",
  },
  ar: {
    heading: "حول هذا الموقع",
    text: "Yunedia Tools مجموعة من أدوات الويب المجانية التي تعمل بالكامل في متصفحك. لا يلزم التسجيل، ولا تغادر بياناتك جهازك أبدًا ما لم تنص أداة صراحةً على خلاف ذلك.",
  },
  id: {
    heading: "Tentang situs ini",
    text: "Yunedia Tools adalah kumpulan alat web gratis yang berjalan sepenuhnya di browser Anda. Tidak perlu mendaftar, dan masukan Anda tidak pernah keluar dari perangkat Anda kecuali suatu alat menyatakannya secara eksplisit.",
  },
};

export interface WorkspacePageContent {
  storageNote: string;
  howHeading: string;
  howItems: string[];
}

export const workspacePageContent: Record<Locale, WorkspacePageContent> = {
  en: {
    storageNote:
      "Your favorites, recently used tools, memo and to-dos are stored only in this browser's storage for tools.yunedia.com. They are never sent to a server and are not shared with other subdomains such as memo.yunedia.com, because browser storage is separated per origin. Clearing this site's browser data deletes them.",
    howHeading: "How it works",
    howItems: [
      "Favorites: tap the star on any tool in the list below to pin it to the Favorites section at the top of this page.",
      "Recently used: tools you open from this page appear here, newest first, up to 8 entries.",
      "Quick memo: whatever you type is saved automatically. Clearing it takes a two-step confirm button.",
      "To-do list: add tasks, check them off and delete them. The number of remaining tasks is shown.",
      "The personal sections need JavaScript. The tool index at the bottom of this page works without it.",
    ],
  },
  ja: {
    storageNote:
      "お気に入り、最近使ったツール、メモ、ToDoは、すべてこのブラウザの tools.yunedia.com 用ストレージにだけ保存されます。サーバーへは送信されず、memo.yunedia.com など他のサブドメインとも共有されません（ブラウザのストレージはオリジンごとに分かれているため）。ブラウザのサイトデータを消去すると、これらのデータも消えます。",
    howHeading: "使い方",
    howItems: [
      "お気に入り： 下のツール一覧で星マークを押すと、このページ上部のお気に入り欄に固定されます。",
      "最近使ったツール： このページから開いたツールが、最大8件まで新しい順に表示されます。",
      "クイックメモ： 入力すると自動で保存されます。消去は2段階の確認ボタンで行います。",
      "ToDoリスト： タスクの追加、完了チェック、削除ができます。残りの件数が表示されます。",
      "個人用セクションの利用にはJavaScriptが必要です。JavaScriptが無効でも、下部のツール一覧はそのまま使えます。",
    ],
  },
  es: {
    storageNote:
      "Tus favoritos, las herramientas usadas recientemente, la nota y las tareas se guardan únicamente en el almacenamiento de este navegador para tools.yunedia.com. Nunca se envían a un servidor ni se comparten con otros subdominios como memo.yunedia.com, porque el almacenamiento del navegador está separado por origen. Borrar los datos del sitio en el navegador los elimina.",
    howHeading: "Cómo funciona",
    howItems: [
      "Favoritos: toca la estrella de cualquier herramienta de la lista inferior para fijarla en la sección Favoritos de la parte superior de esta página.",
      "Usadas recientemente: las herramientas que abres desde esta página aparecen aquí, las más recientes primero, hasta 8 entradas.",
      "Nota rápida: lo que escribas se guarda automáticamente. Borrarla requiere un botón de confirmación en dos pasos.",
      "Lista de tareas: añade tareas, márcalas como completadas y elimínalas. Se muestra el número de tareas restantes.",
      "Las secciones personales necesitan JavaScript. El índice de herramientas al final de esta página funciona sin él.",
    ],
  },
  fr: {
    storageNote:
      "Vos favoris, vos outils récemment utilisés, votre mémo et vos tâches sont stockés uniquement dans le stockage de ce navigateur pour tools.yunedia.com. Ils ne sont jamais envoyés à un serveur ni partagés avec d'autres sous-domaines comme memo.yunedia.com, car le stockage du navigateur est séparé par origine. Effacer les données du site dans le navigateur les supprime.",
    howHeading: "Comment ça marche",
    howItems: [
      "Favoris : touchez l'étoile d'un outil dans la liste ci-dessous pour l'épingler dans la section Favoris en haut de cette page.",
      "Utilisés récemment : les outils que vous ouvrez depuis cette page apparaissent ici, les plus récents d'abord, jusqu'à 8 entrées.",
      "Mémo rapide : ce que vous tapez est enregistré automatiquement. L'effacer demande un bouton de confirmation en deux étapes.",
      "Liste de tâches : ajoutez des tâches, cochez-les et supprimez-les. Le nombre de tâches restantes est affiché.",
      "Les sections personnelles nécessitent JavaScript. L'index des outils en bas de cette page fonctionne sans.",
    ],
  },
  de: {
    storageNote:
      "Ihre Favoriten, zuletzt verwendeten Tools, Notiz und Aufgaben werden nur im Speicher dieses Browsers für tools.yunedia.com abgelegt. Sie werden niemals an einen Server gesendet und nicht mit anderen Subdomains wie memo.yunedia.com geteilt, da der Browser-Speicher pro Origin getrennt ist. Das Löschen der Websitedaten in Ihrem Browser löscht auch diese Daten.",
    howHeading: "So funktioniert es",
    howItems: [
      "Favoriten: Tippen Sie auf den Stern bei einem Tool in der Liste unten, um es oben auf dieser Seite im Bereich Favoriten anzuheften.",
      "Zuletzt verwendet: Tools, die Sie von dieser Seite öffnen, erscheinen hier, neueste zuerst, bis zu 8 Einträge.",
      "Kurznotiz: Alles, was Sie tippen, wird automatisch gespeichert. Das Löschen erfordert eine zweistufige Bestätigungsschaltfläche.",
      "Aufgabenliste: Aufgaben hinzufügen, abhaken und löschen. Die Anzahl der verbleibenden Aufgaben wird angezeigt.",
      "Die persönlichen Bereiche benötigen JavaScript. Das Tool-Verzeichnis am Ende dieser Seite funktioniert auch ohne.",
    ],
  },
  "pt-BR": {
    storageNote:
      "Seus favoritos, ferramentas usadas recentemente, nota e tarefas são salvos apenas no armazenamento deste navegador para tools.yunedia.com. Eles nunca são enviados a um servidor nem compartilhados com outros subdomínios, como memo.yunedia.com, porque o armazenamento do navegador é separado por origem. Limpar os dados do site no navegador os exclui.",
    howHeading: "Como funciona",
    howItems: [
      "Favoritos: toque na estrela de qualquer ferramenta na lista abaixo para fixá-la na seção Favoritos no topo desta página.",
      "Usadas recentemente: as ferramentas que você abre a partir desta página aparecem aqui, as mais recentes primeiro, até 8 entradas.",
      "Nota rápida: o que você digita é salvo automaticamente. Apagar exige um botão de confirmação em duas etapas.",
      "Lista de tarefas: adicione tarefas, marque-as como concluídas e exclua-as. O número de tarefas restantes é exibido.",
      "As seções pessoais precisam de JavaScript. O índice de ferramentas no final desta página funciona sem ele.",
    ],
  },
  ko: {
    storageNote:
      "즐겨찾기, 최근 사용한 도구, 메모, 할 일은 이 브라우저의 tools.yunedia.com용 저장 공간에만 저장됩니다. 서버로 전송되지 않으며, 브라우저 저장 공간은 오리진별로 분리되어 있어 memo.yunedia.com 같은 다른 서브도메인과도 공유되지 않습니다. 브라우저에서 사이트 데이터를 지우면 이 데이터도 삭제됩니다.",
    howHeading: "사용 방법",
    howItems: [
      "즐겨찾기: 아래 도구 목록에서 별표를 누르면 이 페이지 상단의 즐겨찾기 섹션에 고정됩니다.",
      "최근 사용: 이 페이지에서 연 도구가 최신 순으로 최대 8개까지 표시됩니다.",
      "빠른 메모: 입력하면 자동으로 저장됩니다. 지우려면 2단계 확인 버튼을 사용합니다.",
      "할 일 목록: 작업을 추가하고, 완료로 체크하고, 삭제할 수 있습니다. 남은 작업 수가 표시됩니다.",
      "개인 섹션을 사용하려면 JavaScript가 필요합니다. 이 페이지 하단의 도구 목록은 JavaScript 없이도 사용할 수 있습니다.",
    ],
  },
  "zh-Hans": {
    storageNote:
      "您的收藏、最近使用的工具、备忘录和待办事项仅保存在此浏览器为 tools.yunedia.com 保留的存储空间中。它们绝不会发送到服务器，也不会与其他子域名（如 memo.yunedia.com）共享，因为浏览器存储按源隔离。清除本站点在浏览器中的数据即可删除它们。",
    howHeading: "使用方式",
    howItems: [
      "收藏：点击下方工具列表中任意工具的星标，即可将其固定到本页顶部的收藏区域。",
      "最近使用：您从本页打开的工具会显示在这里，最新在前，最多 8 条。",
      "快速备忘录：输入的内容会自动保存。清除时需要两步确认按钮。",
      "待办列表：可添加任务、勾选完成并删除。页面会显示剩余任务数量。",
      "个人区域需要 JavaScript。本页底部的工具索引无需 JavaScript 即可使用。",
    ],
  },
  "zh-Hant": {
    storageNote:
      "您的收藏、最近使用的工具、備忘錄和待辦事項僅保存在此瀏覽器為 tools.yunedia.com 保留的儲存空間中。它們絕不會傳送到伺服器，也不會與其他子網域（如 memo.yunedia.com）共享，因為瀏覽器儲存按來源隔離。清除本站在瀏覽器中的資料即可刪除它們。",
    howHeading: "使用方式",
    howItems: [
      "收藏：點擊下方工具清單中任意工具的星號，即可將其固定到本頁頂部的收藏區域。",
      "最近使用：您從本頁開啟的工具會顯示在這裡，最新在前，最多 8 條。",
      "快速備忘錄：輸入的內容會自動保存。清除時需要兩步確認按鈕。",
      "待辦清單：可新增任務、勾選完成並刪除。頁面會顯示剩餘任務數量。",
      "個人區域需要 JavaScript。本頁底部的工具索引無需 JavaScript 即可使用。",
    ],
  },
  hi: {
    storageNote:
      "आपके पसंदीदा, हाल में उपयोग किए गए टूल, मेमो और कार्य केवल इस ब्राउज़र के tools.yunedia.com के लिए बने संग्रहण में सहेजे जाते हैं। वे कभी किसी सर्वर पर नहीं भेजे जाते और memo.yunedia.com जैसे अन्य सबडोमेन के साथ साझा नहीं होते, क्योंकि ब्राउज़र संग्रहण प्रत्येक ओरिजिन के लिए अलग होता है। ब्राउज़र में इस साइट का डेटा साफ़ करने से वे हट जाते हैं।",
    howHeading: "यह कैसे काम करता है",
    howItems: [
      "पसंदीदा: नीचे दी गई सूची में किसी भी टूल के तारे पर टैप करें, वह इस पृष्ठ के शीर्ष पर पसंदीदा अनुभाग में पिन हो जाएगा।",
      "हाल में उपयोग किए गए: इस पृष्ठ से खोले गए टूल यहाँ दिखाई देते हैं, सबसे नए पहले, अधिकतम 8 प्रविष्टियाँ।",
      "त्वरित मेमो: जो भी आप टाइप करते हैं, वह स्वचालित रूप से सहेजा जाता है। इसे साफ़ करने के लिए दो-चरणीय पुष्टि बटन है।",
      "कार्य सूची: कार्य जोड़ें, उन्हें पूर्ण चिह्नित करें और हटाएँ। शेष कार्यों की संख्या दिखाई जाती है।",
      "व्यक्तिगत अनुभागों के लिए JavaScript आवश्यक है। इस पृष्ठ के नीचे का टूल सूचकांक इसके बिना भी काम करता है।",
    ],
  },
  ar: {
    storageNote:
      "تُحفظ المفضلة والأدوات المستخدمة مؤخرًا والمذكرة والمهام فقط في مساحة تخزين هذا المتصفح الخاصة بـ tools.yunedia.com. ولا تُرسَل أبدًا إلى خادم ولا تُشارَك مع نطاقات فرعية أخرى مثل memo.yunedia.com، لأن تخزين المتصفح منفصل حسب الأصل. ومسح بيانات الموقع في المتصفح يحذفها.",
    howHeading: "كيف يعمل",
    howItems: [
      "المفضلة: اضغط على النجمة بجانب أي أداة في القائمة أدناه لتثبيتها في قسم المفضلة أعلى هذه الصفحة.",
      "المستخدمة مؤخرًا: تظهر هنا الأدوات التي تفتحها من هذه الصفحة، الأحدث أولًا، حتى 8 إدخالات.",
      "المذكرة السريعة: يُحفظ ما تكتبه تلقائيًا. ومسحها يتطلب زر تأكيد من خطوتين.",
      "قائمة المهام: أضف المهام، وعلّم عليها كمكتملة، واحذفها. ويظهر عدد المهام المتبقية.",
      "تحتاج الأقسام الشخصية إلى JavaScript. أما فهرس الأدوات أسفل هذه الصفحة فيعمل بدونه.",
    ],
  },
  id: {
    storageNote:
      "Favorit, alat yang terakhir digunakan, memo, dan daftar tugas Anda hanya disimpan di penyimpanan browser ini untuk tools.yunedia.com. Data tersebut tidak pernah dikirim ke server dan tidak dibagikan ke subdomain lain seperti memo.yunedia.com, karena penyimpanan browser terpisah per origin. Menghapus data situs di browser akan menghapusnya.",
    howHeading: "Cara kerja",
    howItems: [
      "Favorit: ketuk bintang pada alat mana pun di daftar bawah untuk menyematkannya ke bagian Favorit di bagian atas halaman ini.",
      "Terakhir digunakan: alat yang Anda buka dari halaman ini muncul di sini, yang terbaru di depan, hingga 8 entri.",
      "Memo cepat: apa pun yang Anda ketik tersimpan otomatis. Menghapusnya memerlukan tombol konfirmasi dua langkah.",
      "Daftar tugas: tambahkan tugas, centang sebagai selesai, dan hapus. Jumlah tugas yang tersisa ditampilkan.",
      "Bagian pribadi memerlukan JavaScript. Indeks alat di bagian bawah halaman ini tetap berfungsi tanpa JavaScript.",
    ],
  },
};

export interface ToolDetailLabels {
  home: string;
  website: string;
  category: string;
  status: string;
  onHold: string;
  unavailableNotice: string;
  /** Meta description template for /tools/<id> detail pages; {name}
   * is replaced with the tool name and {desc} with the first sentence
   * of the tool's own registry description (SEO_PRIORITY_20 X1: the
   * portal text must be tool-specific, yet must not reuse the tool
   * page's description verbatim — duplicate meta descriptions). */
  metaDescLocal: string;
  /** Same template for tools that are not purely on-device. */
  metaDescOnline: string;
  /** Heading of the per-category detail-page index section. */
  detailsHeading: string;
}

export const toolDetailLabels: Record<Locale, ToolDetailLabels> = {
  en: {
    home: "Home",
    website: "Website",
    category: "Category",
    status: "Status",
    onHold: "On hold",
    unavailableNotice:
      "This tool is currently under development and is not available yet. Once it is released, you will be able to open it from this page.",
    metaDescLocal:
      "About {name}: {desc}. A free Yunedia Tools tool that runs in your browser — nothing you enter is uploaded, and no sign-up is needed.",
    metaDescOnline:
      "About {name}: {desc}. A free tool on Yunedia Tools — no sign-up needed.",
    detailsHeading: "About each tool",
  },
  ja: {
    home: "ホーム",
    website: "公開先",
    category: "カテゴリー",
    status: "状態",
    onHold: "公開見合わせ中",
    unavailableNotice:
      "このツールは現在開発中のため、まだ利用できません。公開され次第、このページから開けるようになります。",
    metaDescLocal:
      "{name}について：{desc}。Yunedia Toolsの無料ツールで、ブラウザ内で処理するため入力内容がアップロードされることはなく、登録も不要です。",
    metaDescOnline:
      "{name}について：{desc}。Yunedia Toolsの無料ツールで、登録は不要です。",
    detailsHeading: "各ツールの詳細",
  },
  es: {
    home: "Inicio",
    website: "Sitio web",
    category: "Categoría",
    status: "Estado",
    onHold: "En pausa",
    unavailableNotice:
      "Esta herramienta está actualmente en desarrollo y aún no está disponible. Cuando se publique, podrás abrirla desde esta página.",
    metaDescLocal:
      "Acerca de {name}: {desc}. Una herramienta gratuita de Yunedia Tools que funciona en tu navegador: nada de lo que ingresas se sube y no necesitas registrarte.",
    metaDescOnline:
      "Acerca de {name}: {desc}. Una herramienta gratuita de Yunedia Tools; no necesitas registrarte.",
    detailsHeading: "Acerca de cada herramienta",
  },
  fr: {
    home: "Accueil",
    website: "Site web",
    category: "Catégorie",
    status: "État",
    onHold: "En attente",
    unavailableNotice:
      "Cet outil est actuellement en développement et n'est pas encore disponible. Dès sa sortie, vous pourrez l'ouvrir depuis cette page.",
    metaDescLocal:
      "À propos de {name} : {desc}. Un outil gratuit de Yunedia Tools qui fonctionne dans votre navigateur : rien de ce que vous saisissez n'est envoyé, et aucune inscription n'est requise.",
    metaDescOnline:
      "À propos de {name} : {desc}. Un outil gratuit de Yunedia Tools, sans inscription.",
    detailsHeading: "À propos de chaque outil",
  },
  de: {
    home: "Startseite",
    website: "Website",
    category: "Kategorie",
    status: "Status",
    onHold: "Zurückgestellt",
    unavailableNotice:
      "Dieses Tool ist derzeit in Entwicklung und noch nicht verfügbar. Sobald es veröffentlicht ist, können Sie es von dieser Seite aus öffnen.",
    metaDescLocal:
      "Über {name}: {desc}. Ein kostenloses Tool von Yunedia Tools, das in Ihrem Browser läuft — Ihre Eingaben werden nicht hochgeladen, und keine Registrierung ist nötig.",
    metaDescOnline:
      "Über {name}: {desc}. Ein kostenloses Tool von Yunedia Tools — keine Registrierung nötig.",
    detailsHeading: "Über jedes Tool",
  },
  "pt-BR": {
    home: "Início",
    website: "Site",
    category: "Categoria",
    status: "Status",
    onHold: "Em espera",
    unavailableNotice:
      "Esta ferramenta está atualmente em desenvolvimento e ainda não está disponível. Quando for lançada, você poderá abri-la a partir desta página.",
    metaDescLocal:
      "Sobre {name}: {desc}. Uma ferramenta gratuita do Yunedia Tools que funciona no seu navegador — nada do que você digita é enviado, e não é preciso se cadastrar.",
    metaDescOnline:
      "Sobre {name}: {desc}. Uma ferramenta gratuita do Yunedia Tools — não é preciso se cadastrar.",
    detailsHeading: "Sobre cada ferramenta",
  },
  ko: {
    home: "홈",
    website: "공개 위치",
    category: "카테고리",
    status: "상태",
    onHold: "공개 보류 중",
    unavailableNotice:
      "이 도구는 현재 개발 중이라 아직 이용할 수 없습니다. 공개되면 이 페이지에서 열 수 있게 됩니다.",
    metaDescLocal:
      "{name} 소개: {desc}. Yunedia Tools의 무료 도구로, 브라우저에서 처리되어 입력 내용이 업로드되지 않으며 가입도 필요 없습니다.",
    metaDescOnline:
      "{name} 소개: {desc}. Yunedia Tools의 무료 도구로, 가입이 필요 없습니다.",
    detailsHeading: "각 도구 소개",
  },
  "zh-Hans": {
    home: "首页",
    website: "网站",
    category: "分类",
    status: "状态",
    onHold: "暂停公开",
    unavailableNotice:
      "此工具目前正在开发中，尚不可用。发布后，您将可以从本页打开它。",
    metaDescLocal:
      "关于{name}：{desc}。Yunedia Tools 的免费工具，在浏览器中处理，您输入的内容不会被上传，也无需注册。",
    metaDescOnline:
      "关于{name}：{desc}。Yunedia Tools 的免费工具，无需注册。",
    detailsHeading: "每个工具的介绍",
  },
  "zh-Hant": {
    home: "首頁",
    website: "網站",
    category: "分類",
    status: "狀態",
    onHold: "暫停公開",
    unavailableNotice:
      "此工具目前正在開發中，尚不可用。發布後，您將可以從本頁開啟它。",
    metaDescLocal:
      "關於{name}：{desc}。Yunedia Tools 的免費工具，在瀏覽器中處理，您輸入的內容不會被上傳，也無需註冊。",
    metaDescOnline:
      "關於{name}：{desc}。Yunedia Tools 的免費工具，無需註冊。",
    detailsHeading: "每個工具的介紹",
  },
  hi: {
    home: "होम",
    website: "वेबसाइट",
    category: "श्रेणी",
    status: "स्थिति",
    onHold: "रुका हुआ",
    unavailableNotice:
      "यह टूल फ़िलहाल विकासाधीन है और अभी उपलब्ध नहीं है। इसके जारी होते ही आप इसे इस पृष्ठ से खोल सकेंगे।",
    metaDescLocal:
      "{name} के बारे में: {desc}। Yunedia Tools का मुफ़्त टूल, जो आपके ब्राउज़र में चलता है — आप जो कुछ भी दर्ज करते हैं वह अपलोड नहीं होता, और साइन-अप की ज़रूरत नहीं है।",
    metaDescOnline:
      "{name} के बारे में: {desc}। Yunedia Tools का मुफ़्त टूल — साइन-अप की ज़रूरत नहीं है।",
    detailsHeading: "प्रत्येक टूल के बारे में",
  },
  ar: {
    home: "الرئيسية",
    website: "الموقع",
    category: "الفئة",
    status: "الحالة",
    onHold: "معلّقة",
    unavailableNotice:
      "هذه الأداة قيد التطوير حاليًا وغير متاحة بعد. بمجرد إصدارها، ستتمكن من فتحها من هذه الصفحة.",
    metaDescLocal:
      "حول {name}: {desc}. أداة مجانية من Yunedia Tools تعمل في متصفحك — لا يُرفع أي شيء تدخله، ولا حاجة إلى التسجيل.",
    metaDescOnline:
      "حول {name}: {desc}. أداة مجانية من Yunedia Tools — لا حاجة إلى التسجيل.",
    detailsHeading: "حول كل أداة",
  },
  id: {
    home: "Beranda",
    website: "Situs web",
    category: "Kategori",
    status: "Status",
    onHold: "Ditunda",
    unavailableNotice:
      "Alat ini sedang dalam pengembangan dan belum tersedia. Setelah dirilis, Anda dapat membukanya dari halaman ini.",
    metaDescLocal:
      "Tentang {name}: {desc}. Alat gratis dari Yunedia Tools yang berjalan di browser Anda — tidak ada yang Anda masukkan yang diunggah, dan tidak perlu mendaftar.",
    metaDescOnline:
      "Tentang {name}: {desc}. Alat gratis dari Yunedia Tools — tidak perlu mendaftar.",
    detailsHeading: "Tentang setiap alat",
  },
};

/**
 * Extra 404 lines for locales other than en/ja (the 404 page keeps its
 * original English and Japanese blocks and adds one line per locale).
 */
export const notFoundLines: Partial<Record<Locale, { text: string; home: string }>> = {
  es: {
    text: "La página que buscas no existe o ha sido movida.",
    home: "Volver a la página principal en español",
  },
  fr: {
    text: "La page que vous cherchez n'existe pas ou a été déplacée.",
    home: "Retour à la page d'accueil en français",
  },
  de: {
    text: "Die gesuchte Seite existiert nicht oder wurde verschoben.",
    home: "Zurück zur deutschen Startseite",
  },
  "pt-BR": {
    text: "A página que você procura não existe ou foi movida.",
    home: "Voltar à página inicial em português",
  },
  ko: {
    text: "찾으시는 페이지가 존재하지 않거나 이동되었습니다.",
    home: "한국어 홈페이지로 돌아가기",
  },
  "zh-Hans": {
    text: "您要查找的页面不存在或已被移动。",
    home: "返回简体中文首页",
  },
  "zh-Hant": {
    text: "您要查找的頁面不存在或已被移動。",
    home: "返回繁體中文首頁",
  },
  hi: {
    text: "जिस पृष्ठ को आप खोज रहे हैं, वह मौजूद नहीं है या स्थानांतरित हो गया है।",
    home: "हिंदी होम पेज पर वापस जाएँ",
  },
  ar: {
    text: "الصفحة التي تبحث عنها غير موجودة أو تم نقلها.",
    home: "العودة إلى الصفحة الرئيسية بالعربية",
  },
  id: {
    text: "Halaman yang Anda cari tidak ada atau telah dipindahkan.",
    home: "Kembali ke halaman utama Bahasa Indonesia",
  },
};

export interface WorkspaceWorkflowStep {
  /** Registry tool id; the page resolves the localized name and URL. */
  tool: string;
  /** What to do in that tool, as part of this workflow. */
  action: string;
}

export interface WorkspaceWorkflow {
  title: string;
  steps: WorkspaceWorkflowStep[];
}

export interface WorkspaceWorkflowsContent {
  heading: string;
  intro: string;
  workflows: WorkspaceWorkflow[];
}

export const workspaceWorkflowsContent: Record<Locale, WorkspaceWorkflowsContent> = {
  en: {
    heading: "Workflows",
    intro:
      "Some jobs are quicker when several tools are combined in order. Text tools can hand your text to the next tool with one click; for files, download the result of each step and open it in the next tool.",
    workflows: [
      {
        title: "Images to PDF",
        steps: [
          { tool: "image-tools", action: "Resize, compress or convert your images" },
          { tool: "pdf-tools", action: "Combine the images into a single PDF" },
        ],
      },
      {
        title: "PDF to text",
        steps: [
          { tool: "pdf-tools", action: "Convert the PDF pages to images" },
          { tool: "image-ocr", action: "Run OCR on the images to extract the text" },
          { tool: "text-counter", action: "Review the extracted text and check its length" },
        ],
      },
      {
        title: "Text cleanup: count, compare, Markdown",
        steps: [
          { tool: "text-counter", action: "Count characters and words" },
          { tool: "text-compare", action: "Compare the original with a revised version" },
          { tool: "markdown-preview", action: "Preview the result as Markdown" },
        ],
      },
      {
        title: "Audio to a memo",
        steps: [
          { tool: "ai-transcription", action: "Transcribe the audio to text" },
          { tool: "memo", action: "Paste the transcript into a memo to keep it" },
        ],
      },
      {
        title: "JSON: format, validate, convert",
        steps: [
          { tool: "json-formatter", action: "Format and validate the JSON" },
          { tool: "json-schema", action: "Check it against a JSON Schema" },
          { tool: "data-convert", action: "Convert it to CSV or YAML" },
        ],
      },
    ],
  },
  ja: {
    heading: "ワークフロー",
    intro:
      "作業によっては、複数のツールを順番に組み合わせるほうが早いことがあります。テキスト系のツールは、ワンクリックで次のツールへ内容を引き継げます。ファイルの場合は、各ステップの結果をダウンロードして次のツールで開いてください。",
    workflows: [
      {
        title: "画像をPDFにする",
        steps: [
          { tool: "image-tools", action: "画像をリサイズ・圧縮・変換する" },
          { tool: "pdf-tools", action: "画像を1つのPDFにまとめる" },
        ],
      },
      {
        title: "PDFからテキストを取り出す",
        steps: [
          { tool: "pdf-tools", action: "PDFのページを画像に変換する" },
          { tool: "image-ocr", action: "画像にOCRをかけてテキストを抽出する" },
          { tool: "text-counter", action: "抽出したテキストを確認し、文字数を数える" },
        ],
      },
      {
        title: "テキスト整形：数える→差分→Markdown",
        steps: [
          { tool: "text-counter", action: "文字数と単語数を数える" },
          { tool: "text-compare", action: "原文と修正版を比較する" },
          { tool: "markdown-preview", action: "結果をMarkdownでプレビューする" },
        ],
      },
      {
        title: "音声をメモにする",
        steps: [
          { tool: "ai-transcription", action: "音声をテキストに文字起こしする" },
          { tool: "memo", action: "文字起こし結果をメモに貼って保存する" },
        ],
      },
      {
        title: "JSON：整形→検証→変換",
        steps: [
          { tool: "json-formatter", action: "JSONを整形して検証する" },
          { tool: "json-schema", action: "JSONスキーマで検証する" },
          { tool: "data-convert", action: "CSVやYAMLに変換する" },
        ],
      },
    ],
  },
  es: {
    heading: "Flujos de trabajo",
    intro:
      "Algunas tareas se hacen más rápido combinando varias herramientas en orden. Las herramientas de texto pueden pasar tu texto a la siguiente con un clic; para archivos, descarga el resultado de cada paso y ábrelo en la siguiente herramienta.",
    workflows: [
      {
        title: "Imágenes a PDF",
        steps: [
          { tool: "image-tools", action: "Redimensiona, comprime o convierte tus imágenes" },
          { tool: "pdf-tools", action: "Combina las imágenes en un solo PDF" },
        ],
      },
      {
        title: "PDF a texto",
        steps: [
          { tool: "pdf-tools", action: "Convierte las páginas del PDF en imágenes" },
          { tool: "image-ocr", action: "Aplica OCR a las imágenes para extraer el texto" },
          { tool: "text-counter", action: "Revisa el texto extraído y comprueba su longitud" },
        ],
      },
      {
        title: "Limpieza de texto: contar, comparar, Markdown",
        steps: [
          { tool: "text-counter", action: "Cuenta caracteres y palabras" },
          { tool: "text-compare", action: "Compara el original con una versión revisada" },
          { tool: "markdown-preview", action: "Previsualiza el resultado como Markdown" },
        ],
      },
      {
        title: "Audio a una nota",
        steps: [
          { tool: "ai-transcription", action: "Transcribe el audio a texto" },
          { tool: "memo", action: "Pega la transcripción en una nota para guardarla" },
        ],
      },
      {
        title: "JSON: formatear, validar, convertir",
        steps: [
          { tool: "json-formatter", action: "Formatea y valida el JSON" },
          { tool: "json-schema", action: "Compruébalo con un esquema JSON" },
          { tool: "data-convert", action: "Conviértelo a CSV o YAML" },
        ],
      },
    ],
  },
  fr: {
    heading: "Enchaînements d'outils",
    intro:
      "Certaines tâches vont plus vite en combinant plusieurs outils dans l'ordre. Les outils de texte peuvent transmettre votre texte à l'outil suivant en un clic ; pour les fichiers, téléchargez le résultat de chaque étape et ouvrez-le dans l'outil suivant.",
    workflows: [
      {
        title: "Images en PDF",
        steps: [
          { tool: "image-tools", action: "Redimensionnez, compressez ou convertissez vos images" },
          { tool: "pdf-tools", action: "Combinez les images en un seul PDF" },
        ],
      },
      {
        title: "PDF en texte",
        steps: [
          { tool: "pdf-tools", action: "Convertissez les pages du PDF en images" },
          { tool: "image-ocr", action: "Lancez l'OCR sur les images pour extraire le texte" },
          { tool: "text-counter", action: "Vérifiez le texte extrait et sa longueur" },
        ],
      },
      {
        title: "Nettoyage de texte : compter, comparer, Markdown",
        steps: [
          { tool: "text-counter", action: "Comptez les caractères et les mots" },
          { tool: "text-compare", action: "Comparez l'original avec une version révisée" },
          { tool: "markdown-preview", action: "Affichez le résultat en Markdown" },
        ],
      },
      {
        title: "Audio en mémo",
        steps: [
          { tool: "ai-transcription", action: "Transcrivez l'audio en texte" },
          { tool: "memo", action: "Collez la transcription dans un mémo pour la conserver" },
        ],
      },
      {
        title: "JSON : formater, valider, convertir",
        steps: [
          { tool: "json-formatter", action: "Formatez et validez le JSON" },
          { tool: "json-schema", action: "Vérifiez-le avec un schéma JSON" },
          { tool: "data-convert", action: "Convertissez-le en CSV ou YAML" },
        ],
      },
    ],
  },
  de: {
    heading: "Arbeitsabläufe",
    intro:
      "Manche Aufgaben gehen schneller, wenn man mehrere Werkzeuge der Reihe nach kombiniert. Textwerkzeuge können Ihren Text mit einem Klick an das nächste Werkzeug weitergeben; bei Dateien laden Sie das Ergebnis jedes Schritts herunter und öffnen es im nächsten Werkzeug.",
    workflows: [
      {
        title: "Bilder zu PDF",
        steps: [
          { tool: "image-tools", action: "Bilder verkleinern, komprimieren oder umwandeln" },
          { tool: "pdf-tools", action: "Die Bilder zu einem einzigen PDF zusammenfügen" },
        ],
      },
      {
        title: "PDF zu Text",
        steps: [
          { tool: "pdf-tools", action: "Die PDF-Seiten in Bilder umwandeln" },
          { tool: "image-ocr", action: "OCR auf den Bildern ausführen und Text extrahieren" },
          { tool: "text-counter", action: "Den extrahierten Text prüfen und seine Länge zählen" },
        ],
      },
      {
        title: "Text bereinigen: zählen, vergleichen, Markdown",
        steps: [
          { tool: "text-counter", action: "Zeichen und Wörter zählen" },
          { tool: "text-compare", action: "Das Original mit einer überarbeiteten Fassung vergleichen" },
          { tool: "markdown-preview", action: "Das Ergebnis als Markdown ansehen" },
        ],
      },
      {
        title: "Audio zu einer Notiz",
        steps: [
          { tool: "ai-transcription", action: "Das Audio in Text transkribieren" },
          { tool: "memo", action: "Das Transkript in eine Notiz einfügen und behalten" },
        ],
      },
      {
        title: "JSON: formatieren, prüfen, umwandeln",
        steps: [
          { tool: "json-formatter", action: "Das JSON formatieren und prüfen" },
          { tool: "json-schema", action: "Gegen ein JSON-Schema prüfen" },
          { tool: "data-convert", action: "In CSV oder YAML umwandeln" },
        ],
      },
    ],
  },
  "pt-BR": {
    heading: "Fluxos de trabalho",
    intro:
      "Algumas tarefas ficam mais rápidas combinando várias ferramentas em ordem. As ferramentas de texto podem passar seu texto para a próxima ferramenta com um clique; para arquivos, baixe o resultado de cada etapa e abra-o na próxima ferramenta.",
    workflows: [
      {
        title: "Imagens para PDF",
        steps: [
          { tool: "image-tools", action: "Redimensione, comprima ou converta suas imagens" },
          { tool: "pdf-tools", action: "Combine as imagens em um único PDF" },
        ],
      },
      {
        title: "PDF para texto",
        steps: [
          { tool: "pdf-tools", action: "Converta as páginas do PDF em imagens" },
          { tool: "image-ocr", action: "Execute OCR nas imagens para extrair o texto" },
          { tool: "text-counter", action: "Revise o texto extraído e verifique seu tamanho" },
        ],
      },
      {
        title: "Limpeza de texto: contar, comparar, Markdown",
        steps: [
          { tool: "text-counter", action: "Conte caracteres e palavras" },
          { tool: "text-compare", action: "Compare o original com uma versão revisada" },
          { tool: "markdown-preview", action: "Visualize o resultado como Markdown" },
        ],
      },
      {
        title: "Áudio para um memorando",
        steps: [
          { tool: "ai-transcription", action: "Transcreva o áudio em texto" },
          { tool: "memo", action: "Cole a transcrição em um memorando para guardá-la" },
        ],
      },
      {
        title: "JSON: formatar, validar, converter",
        steps: [
          { tool: "json-formatter", action: "Formate e valide o JSON" },
          { tool: "json-schema", action: "Verifique-o com um esquema JSON" },
          { tool: "data-convert", action: "Converta-o para CSV ou YAML" },
        ],
      },
    ],
  },
  ko: {
    heading: "워크플로",
    intro:
      "작업에 따라 여러 도구를 순서대로 조합하면 더 빠른 경우가 있습니다. 텍스트 도구는 클릭 한 번으로 다음 도구에 내용을 넘길 수 있고, 파일은 각 단계의 결과를 다운로드해 다음 도구에서 여세요.",
    workflows: [
      {
        title: "이미지를 PDF로",
        steps: [
          { tool: "image-tools", action: "이미지 크기를 조정하거나 압축·변환하기" },
          { tool: "pdf-tools", action: "이미지를 하나의 PDF로 합치기" },
        ],
      },
      {
        title: "PDF에서 텍스트 추출",
        steps: [
          { tool: "pdf-tools", action: "PDF 페이지를 이미지로 변환하기" },
          { tool: "image-ocr", action: "이미지에 OCR을 실행해 텍스트 추출하기" },
          { tool: "text-counter", action: "추출한 텍스트를 확인하고 길이 세기" },
        ],
      },
      {
        title: "텍스트 정리: 세기 → 비교 → Markdown",
        steps: [
          { tool: "text-counter", action: "문자와 단어 수 세기" },
          { tool: "text-compare", action: "원본과 수정본 비교하기" },
          { tool: "markdown-preview", action: "결과를 Markdown으로 미리 보기" },
        ],
      },
      {
        title: "음성을 메모로",
        steps: [
          { tool: "ai-transcription", action: "음성을 텍스트로 변환하기" },
          { tool: "memo", action: "변환 결과를 메모에 붙여 넣어 보관하기" },
        ],
      },
      {
        title: "JSON: 서식 → 검증 → 변환",
        steps: [
          { tool: "json-formatter", action: "JSON 서식 지정과 유효성 검사" },
          { tool: "json-schema", action: "JSON 스키마로 검증하기" },
          { tool: "data-convert", action: "CSV나 YAML로 변환하기" },
        ],
      },
    ],
  },
  "zh-Hans": {
    heading: "工作流程",
    intro:
      "有些任务按顺序组合多个工具会更快。文本工具可以一键把内容传递给下一个工具；对于文件，请下载每个步骤的结果，再在下一个工具中打开。",
    workflows: [
      {
        title: "图片转 PDF",
        steps: [
          { tool: "image-tools", action: "调整大小、压缩或转换图片" },
          { tool: "pdf-tools", action: "将图片合并为一个 PDF" },
        ],
      },
      {
        title: "PDF 转文本",
        steps: [
          { tool: "pdf-tools", action: "将 PDF 页面转换为图片" },
          { tool: "image-ocr", action: "对图片运行 OCR 提取文本" },
          { tool: "text-counter", action: "检查提取的文本并统计长度" },
        ],
      },
      {
        title: "文本整理：统计、对比、Markdown",
        steps: [
          { tool: "text-counter", action: "统计字符数和词语数" },
          { tool: "text-compare", action: "将原文与修订版进行对比" },
          { tool: "markdown-preview", action: "以 Markdown 预览结果" },
        ],
      },
      {
        title: "音频转备忘录",
        steps: [
          { tool: "ai-transcription", action: "将音频转写为文本" },
          { tool: "memo", action: "将转写结果粘贴到备忘录中保存" },
        ],
      },
      {
        title: "JSON：格式化、验证、转换",
        steps: [
          { tool: "json-formatter", action: "格式化并验证 JSON" },
          { tool: "json-schema", action: "用 JSON 模式进行验证" },
          { tool: "data-convert", action: "转换为 CSV 或 YAML" },
        ],
      },
    ],
  },
  "zh-Hant": {
    heading: "工作流程",
    intro:
      "有些工作依序組合多個工具會更快。文字工具可以一鍵把內容傳遞給下一個工具；對於檔案，請下載每個步驟的結果，再在下一個工具中開啟。",
    workflows: [
      {
        title: "圖片轉 PDF",
        steps: [
          { tool: "image-tools", action: "調整大小、壓縮或轉換圖片" },
          { tool: "pdf-tools", action: "將圖片合併為一個 PDF" },
        ],
      },
      {
        title: "PDF 轉文字",
        steps: [
          { tool: "pdf-tools", action: "將 PDF 頁面轉換為圖片" },
          { tool: "image-ocr", action: "對圖片執行 OCR 擷取文字" },
          { tool: "text-counter", action: "檢查擷取的文字並統計長度" },
        ],
      },
      {
        title: "文字整理：統計、比較、Markdown",
        steps: [
          { tool: "text-counter", action: "統計字元數和詞語數" },
          { tool: "text-compare", action: "將原文與修訂版進行比較" },
          { tool: "markdown-preview", action: "以 Markdown 預覽結果" },
        ],
      },
      {
        title: "音訊轉備忘錄",
        steps: [
          { tool: "ai-transcription", action: "將音訊轉錄為文字" },
          { tool: "memo", action: "將轉錄結果貼到備忘錄中保存" },
        ],
      },
      {
        title: "JSON：格式化、驗證、轉換",
        steps: [
          { tool: "json-formatter", action: "格式化並驗證 JSON" },
          { tool: "json-schema", action: "用 JSON 模式進行驗證" },
          { tool: "data-convert", action: "轉換為 CSV 或 YAML" },
        ],
      },
    ],
  },
  hi: {
    heading: "कार्यप्रवाह",
    intro:
      "कुछ काम कई टूल को क्रम से जोड़ने पर तेज़ी से होते हैं। टेक्स्ट टूल एक क्लिक में आपकी सामग्री अगले टूल को दे सकते हैं; फ़ाइलों के लिए, हर चरण का परिणाम डाउनलोड करके अगले टूल में खोलें।",
    workflows: [
      {
        title: "छवियों से PDF",
        steps: [
          { tool: "image-tools", action: "अपनी छवियों का आकार बदलें, संपीड़ित करें या रूपांतरित करें" },
          { tool: "pdf-tools", action: "छवियों को एक ही PDF में जोड़ें" },
        ],
      },
      {
        title: "PDF से टेक्स्ट",
        steps: [
          { tool: "pdf-tools", action: "PDF पृष्ठों को छवियों में बदलें" },
          { tool: "image-ocr", action: "छवियों पर OCR चलाकर टेक्स्ट निकालें" },
          { tool: "text-counter", action: "निकाले गए टेक्स्ट की जाँच करें और उसकी लंबाई गिनें" },
        ],
      },
      {
        title: "टेक्स्ट सफ़ाई: गिनती, तुलना, Markdown",
        steps: [
          { tool: "text-counter", action: "वर्ण और शब्द गिनें" },
          { tool: "text-compare", action: "मूल की तुलना संशोधित संस्करण से करें" },
          { tool: "markdown-preview", action: "परिणाम को Markdown में देखें" },
        ],
      },
      {
        title: "ऑडियो से मेमो",
        steps: [
          { tool: "ai-transcription", action: "ऑडियो को टेक्स्ट में बदलें" },
          { tool: "memo", action: "प्रतिलेख को मेमो में चिपकाकर रखें" },
        ],
      },
      {
        title: "JSON: फ़ॉर्मैट, सत्यापन, रूपांतरण",
        steps: [
          { tool: "json-formatter", action: "JSON को फ़ॉर्मैट और सत्यापित करें" },
          { tool: "json-schema", action: "JSON स्कीमा से जाँचें" },
          { tool: "data-convert", action: "CSV या YAML में बदलें" },
        ],
      },
    ],
  },
  ar: {
    heading: "سير العمل",
    intro:
      "بعض المهام تصبح أسرع عند دمج عدة أدوات بالترتيب. يمكن لأدوات النص تمرير المحتوى إلى الأداة التالية بنقرة واحدة؛ وبالنسبة إلى الملفات، نزّل نتيجة كل خطوة وافتحها في الأداة التالية.",
    workflows: [
      {
        title: "الصور إلى PDF",
        steps: [
          { tool: "image-tools", action: "غيّر حجم صورك أو اضغطها أو حوّلها" },
          { tool: "pdf-tools", action: "ادمج الصور في ملف PDF واحد" },
        ],
      },
      {
        title: "PDF إلى نص",
        steps: [
          { tool: "pdf-tools", action: "حوّل صفحات PDF إلى صور" },
          { tool: "image-ocr", action: "شغّل OCR على الصور لاستخراج النص" },
          { tool: "text-counter", action: "راجع النص المستخرج وتحقق من طوله" },
        ],
      },
      {
        title: "تنظيف النص: العد والمقارنة وMarkdown",
        steps: [
          { tool: "text-counter", action: "عدّ الأحرف والكلمات" },
          { tool: "text-compare", action: "قارن الأصل بنسخة معدّلة" },
          { tool: "markdown-preview", action: "عاين النتيجة بتنسيق Markdown" },
        ],
      },
      {
        title: "الصوت إلى مذكرة",
        steps: [
          { tool: "ai-transcription", action: "حوّل الصوت إلى نص" },
          { tool: "memo", action: "الصق النص المفرّغ في مذكرة لحفظه" },
        ],
      },
      {
        title: "JSON: التنسيق والتحقق والتحويل",
        steps: [
          { tool: "json-formatter", action: "نسّق JSON وتحقق منه" },
          { tool: "json-schema", action: "تحقق منه باستخدام مخطط JSON" },
          { tool: "data-convert", action: "حوّله إلى CSV أو YAML" },
        ],
      },
    ],
  },
  id: {
    heading: "Alur kerja",
    intro:
      "Beberapa pekerjaan lebih cepat jika menggabungkan beberapa alat secara berurutan. Alat teks dapat meneruskan konten Anda ke alat berikutnya dengan satu klik; untuk berkas, unduh hasil setiap langkah dan buka di alat berikutnya.",
    workflows: [
      {
        title: "Gambar ke PDF",
        steps: [
          { tool: "image-tools", action: "Ubah ukuran, kompres, atau konversi gambar Anda" },
          { tool: "pdf-tools", action: "Gabungkan gambar menjadi satu PDF" },
        ],
      },
      {
        title: "PDF ke teks",
        steps: [
          { tool: "pdf-tools", action: "Konversi halaman PDF menjadi gambar" },
          { tool: "image-ocr", action: "Jalankan OCR pada gambar untuk mengekstrak teks" },
          { tool: "text-counter", action: "Periksa teks yang diekstrak dan hitung panjangnya" },
        ],
      },
      {
        title: "Pembersihan teks: hitung, bandingkan, Markdown",
        steps: [
          { tool: "text-counter", action: "Hitung karakter dan kata" },
          { tool: "text-compare", action: "Bandingkan teks asli dengan versi revisi" },
          { tool: "markdown-preview", action: "Pratinjau hasilnya sebagai Markdown" },
        ],
      },
      {
        title: "Audio ke memo",
        steps: [
          { tool: "ai-transcription", action: "Transkripsikan audio menjadi teks" },
          { tool: "memo", action: "Tempelkan transkrip ke memo untuk menyimpannya" },
        ],
      },
      {
        title: "JSON: format, validasi, konversi",
        steps: [
          { tool: "json-formatter", action: "Format dan validasi JSON" },
          { tool: "json-schema", action: "Periksa dengan skema JSON" },
          { tool: "data-convert", action: "Konversi ke CSV atau YAML" },
        ],
      },
    ],
  },
};

export interface StudioContent {
  title: string;
  subtitle: string;
  inputLabel: string;
  inputTextTab: string;
  inputFileTab: string;
  kindText: string;
  kindJson: string;
  dropHint: string;
  unsupportedFile: string;
  noInput: string;
  chainLabel: string;
  emptyChain: string;
  addStep: string;
  runAll: string;
  cancel: string;
  runUpTo: string;
  retry: string;
  remove: string;
  moveUp: string;
  moveDown: string;
  presetsLabel: string;
  presetImagesPdf: string;
  presetPdfText: string;
  presetSummarizeMemo: string;
  presetCountCompare: string;
  presetAudioMemo: string;
  presetJson: string;
  presetLectureMaterials: string;
  presetImageBatchOptimize: string;
  presetPdfFinishing: string;
  presetDataCleaning: string;
  presetAudioOrganize: string;
  presetDocumentDigitize: string;
  presetDevDocs: string;
  presetMultilingualDoc: string;
  presetStudyCards: string;
  presetImagePrivacy: string;
  presetStudyCardsNote: string;
  importImported: string;
  importSkipped: string;
  importDroppedKeys: string;
  importFailed: string;
  save: string;
  load: string;
  deleteLabel: string;
  exportLabel: string;
  importLabel: string;
  workflowName: string;
  savedLabel: string;
  savedHint: string;
  download: string;
  copy: string;
  copied: string;
  statusWaiting: string;
  statusRunning: string;
  statusDone: string;
  statusError: string;
  statusCached: string;
  statusBlocked: string;
  firstPageNote: string;
  convertedNote: string;
  multiImageNote: string;
  incompatibleNote: string;
  incompatibleDetail: string;
  insertBridge: string;
  runWarning: string;
  duplicate: string;
  rerunFromHere: string;
  retryFromHere: string;
  undo: string;
  redo: string;
  summaryLabel: string;
  stepsWord: string;
  totalTime: string;
  limitExceeded: string;
  kindImage: string;
  kindImages: string;
  kindPdf: string;
  kindAudio: string;
  kindHtml: string;
  finalOutput: string;
  chars: string;
  pages: string;
  batchLabel: string;
  batchHint: string;
  runBatch: string;
  batchDownloadZip: string;
  batchRetryFailed: string;
  statusSkipped: string;
  statusCancelled: string;
  batchSummary: string;
}

export const studioContent: Record<Locale, StudioContent> = {
  en: {
    title: "Workflow studio",
    subtitle:
      "Chain steps together and run them in one pass. Everything runs on this device; inputs and results are never uploaded.",
    inputLabel: "Input",
    inputTextTab: "Enter text",
    inputFileTab: "Use a file",
    kindText: "Text",
    kindJson: "JSON data",
    dropHint: "Drop image, PDF or audio files here, or click to choose",
    unsupportedFile: "Unsupported files. Use image, PDF, or audio files.",
    noInput: "Add input first.",
    chainLabel: "Steps",
    emptyChain: "No steps yet. Add a step or pick a preset.",
    addStep: "Add step",
    runAll: "Run all",
    cancel: "Cancel",
    runUpTo: "Run to here",
    retry: "Retry",
    remove: "Remove",
    moveUp: "Move up",
    moveDown: "Move down",
    presetsLabel: "Presets",
    presetImagesPdf: "Images to PDF",
    presetPdfText: "PDF to text (OCR)",
    presetSummarizeMemo: "Summarize and save to memo",
    presetCountCompare: "Count and compare",
    presetAudioMemo: "Audio to memo",
    presetJson: "JSON pipeline",
    presetLectureMaterials: "Organize lecture materials",
    presetImageBatchOptimize: "Optimize images in bulk",
    presetPdfFinishing: "PDF finishing",
    presetDataCleaning: "Clean CSV data",
    presetAudioOrganize: "Transcribe and summarize audio",
    presetDocumentDigitize: "Digitize a document",
    presetDevDocs: "Developer docs to HTML",
    presetMultilingualDoc: "Detect and translate text",
    presetStudyCards: "Make study flashcards",
    presetImagePrivacy: "Strip image metadata",
    presetStudyCardsNote: "How this preset works: run the first step to summarize, copy the summary into the input, rewrite each line as \"term => definition\" (or term, Tab, definition), then run the second step on its own. Lines without a separator are skipped and counted — definitions are never invented.",
    save: "Save",
    load: "Load",
    deleteLabel: "Delete",
    exportLabel: "Export",
    importLabel: "Import",
    importImported: "Imported",
    importSkipped: "Skipped",
    importDroppedKeys: "unknown settings dropped",
    importFailed: "Import failed — nothing was changed.",
    workflowName: "Workflow name",
    savedLabel: "Saved workflows",
    savedHint: "Only the step list is saved in this browser. Inputs and results are never saved.",
    download: "Download",
    copy: "Copy",
    copied: "Copied",
    statusWaiting: "Waiting",
    statusRunning: "Running",
    statusDone: "Done",
    statusError: "Error",
    statusCached: "Cached",
    firstPageNote: "Note: this chain reads only the first page. To read every page of an image set, use the all-pages OCR step instead of the first-image adapter.",
    convertedNote: "The input is converted between text and JSON data automatically for this step.",
    multiImageNote: "Compression is skipped for multiple images (it works on one image at a time). All images are still combined into a single PDF.",
    incompatibleNote: "This step cannot use the previous step's output.",
    finalOutput: "Final result",
    chars: "characters",
    pages: "pages",
    statusBlocked: "Blocked",
    incompatibleDetail: "This step needs {expected}, but it receives {actual}.",
    insertBridge: "Insert the adapter step",
    runWarning: "Fix the incompatible steps before running.",
    duplicate: "Duplicate",
    rerunFromHere: "Re-run from here",
    retryFromHere: "Retry from here",
    undo: "Undo",
    redo: "Redo",
    summaryLabel: "Run summary",
    stepsWord: "steps",
    totalTime: "Total time",
    limitExceeded: "The input ({size}) is larger than this step's limit ({limit}).",
    kindImage: "Image",
    kindImages: "Images",
    kindPdf: "PDF",
    kindAudio: "Audio",
    kindHtml: "HTML",
    batchLabel: "Batch run",
    batchHint: "Multiple files are selected. The same steps run on each file separately, and the results can be downloaded together as one ZIP file.",
    runBatch: "Run for each file",
    batchDownloadZip: "Download all as ZIP",
    batchRetryFailed: "Retry failed files",
    statusSkipped: "Skipped",
    statusCancelled: "Cancelled",
    batchSummary: "{done} of {total} files finished",
  },
  ja: {
    title: "ワークフロースタジオ",
    subtitle:
      "ステップをつないで一括実行できます。処理はすべてこの端末内で行われ、入力や結果がアップロードされることはありません。",
    inputLabel: "入力",
    inputTextTab: "テキストを入力",
    inputFileTab: "ファイルを使う",
    kindText: "テキスト",
    kindJson: "JSONデータ",
    dropHint: "画像・PDF・音声ファイルをここにドロップ、またはクリックして選択",
    unsupportedFile: "対応していないファイルです。画像、PDF、音声ファイルを使ってください。",
    noInput: "先に入力を追加してください。",
    chainLabel: "ステップ",
    emptyChain: "まだステップがありません。ステップを追加するか、プリセットを選んでください。",
    addStep: "ステップを追加",
    runAll: "すべて実行",
    cancel: "キャンセル",
    runUpTo: "ここまで実行",
    retry: "再試行",
    remove: "削除",
    moveUp: "上へ",
    moveDown: "下へ",
    presetsLabel: "プリセット",
    presetImagesPdf: "画像をPDFに",
    presetPdfText: "PDFをテキストに（OCR）",
    presetSummarizeMemo: "要約してメモに保存",
    presetCountCompare: "文字数を数えて比較",
    presetAudioMemo: "音声をメモに",
    presetJson: "JSONパイプライン",
    presetLectureMaterials: "講義資料を整理",
    presetImageBatchOptimize: "画像を一括最適化",
    presetPdfFinishing: "PDF仕上げ",
    presetDataCleaning: "CSVデータを整形",
    presetAudioOrganize: "音声を文字起こしして要約",
    presetDocumentDigitize: "書類をデジタル化",
    presetDevDocs: "開発ドキュメントをHTML化",
    presetMultilingualDoc: "言語を判定して翻訳",
    presetStudyCards: "学習用フラッシュカード作成",
    presetImagePrivacy: "画像のメタデータを削除",
    presetStudyCardsNote: "使い方：まず1番目のステップで要約し、その要約を入力欄にコピーして各行を「用語 => 定義」（または用語＋タブ＋定義）の形に書き直してから、2番目のステップだけを実行する。区切りのない行はスキップされ、件数が表示される。定義が自動で作られることはない。",
    save: "保存",
    load: "読み込む",
    deleteLabel: "削除",
    exportLabel: "エクスポート",
    importLabel: "インポート",
    importImported: "インポート済み",
    importSkipped: "スキップ",
    importDroppedKeys: "不明な設定を破棄",
    importFailed: "インポートに失敗した。変更はない。",
    workflowName: "ワークフロー名",
    savedLabel: "保存済みワークフロー",
    savedHint: "保存されるのはステップの並びだけです。入力や結果は保存されません。",
    download: "ダウンロード",
    copy: "コピー",
    copied: "コピーしました",
    statusWaiting: "待機中",
    statusRunning: "実行中",
    statusDone: "完了",
    statusError: "エラー",
    statusCached: "キャッシュ",
    firstPageNote: "注意：このチェーンは先頭ページだけを読み取ります。画像セットの全ページを読むには、先頭画像アダプターではなく全ページOCRステップを使ってください。",
    convertedNote: "このステップのために、入力はテキストとJSONデータの間で自動変換されます。",
    multiImageNote: "複数の画像では圧縮をスキップします（圧縮は1枚ずつ処理します）。すべての画像は1つのPDFにまとめられます。",
    incompatibleNote: "このステップは前のステップの出力を使えません。",
    finalOutput: "最終結果",
    chars: "文字",
    pages: "ページ",
    statusBlocked: "ブロック",
    incompatibleDetail: "このステップには {expected} が必要ですが、{actual} が渡されます。",
    insertBridge: "アダプターステップを挿入",
    runWarning: "実行する前に、互換性のないステップを修正してください。",
    duplicate: "複製",
    rerunFromHere: "ここから再実行",
    retryFromHere: "ここから再試行",
    undo: "元に戻す",
    redo: "やり直す",
    summaryLabel: "実行サマリー",
    stepsWord: "ステップ",
    totalTime: "合計時間",
    limitExceeded: "入力（{size}）がこのステップの上限（{limit}）を超えています。",
    kindImage: "画像",
    kindImages: "画像セット",
    kindPdf: "PDF",
    kindAudio: "音声",
    kindHtml: "HTML",
    batchLabel: "バッチ実行",
    batchHint: "複数のファイルが選択されています。同じステップをファイルごとに個別に実行し、結果はZIPファイルとしてまとめてダウンロードできます。",
    runBatch: "ファイルごとに実行",
    batchDownloadZip: "すべてZIPでダウンロード",
    batchRetryFailed: "失敗したファイルを再試行",
    statusSkipped: "スキップ",
    statusCancelled: "キャンセル済み",
    batchSummary: "{total}件中{done}件のファイルが完了",
  },
  es: {
    title: "Estudio de flujos",
    subtitle:
      "Encadena pasos y ejecútalos de una vez. Todo se procesa en este dispositivo; las entradas y los resultados nunca se suben.",
    inputLabel: "Entrada",
    inputTextTab: "Escribir texto",
    inputFileTab: "Usar un archivo",
    kindText: "Texto",
    kindJson: "Datos JSON",
    dropHint: "Suelta aquí archivos de imagen, PDF o audio, o haz clic para elegir",
    unsupportedFile: "Archivos no compatibles. Usa archivos de imagen, PDF o audio.",
    noInput: "Primero añade una entrada.",
    chainLabel: "Pasos",
    emptyChain: "Aún no hay pasos. Añade un paso o elige un ajuste predefinido.",
    addStep: "Añadir paso",
    runAll: "Ejecutar todo",
    cancel: "Cancelar",
    runUpTo: "Ejecutar hasta aquí",
    retry: "Reintentar",
    remove: "Quitar",
    moveUp: "Subir",
    moveDown: "Bajar",
    presetsLabel: "Predefinidos",
    presetImagesPdf: "Imágenes a PDF",
    presetPdfText: "PDF a texto (OCR)",
    presetSummarizeMemo: "Resumir y guardar en la nota",
    presetCountCompare: "Contar y comparar",
    presetAudioMemo: "Audio a nota",
    presetJson: "Flujo JSON",
    presetLectureMaterials: "Organizar material de clase",
    presetImageBatchOptimize: "Optimizar imágenes en lote",
    presetPdfFinishing: "Acabado de PDF",
    presetDataCleaning: "Limpiar datos CSV",
    presetAudioOrganize: "Transcribir y resumir audio",
    presetDocumentDigitize: "Digitalizar un documento",
    presetDevDocs: "Documentos de desarrollo a HTML",
    presetMultilingualDoc: "Detectar y traducir texto",
    presetStudyCards: "Crear tarjetas de estudio",
    presetImagePrivacy: "Quitar metadatos de imagen",
    presetStudyCardsNote: "Cómo funciona: ejecuta el primer paso para resumir, copia el resumen en la entrada, reescribe cada línea como «término => definición» (o término, tabulador, definición) y ejecuta solo el segundo paso. Las líneas sin separador se omiten y se cuentan; nunca se inventan definiciones.",
    save: "Guardar",
    load: "Cargar",
    deleteLabel: "Eliminar",
    exportLabel: "Exportar",
    importLabel: "Importar",
    importImported: "Importados",
    importSkipped: "Omitidos",
    importDroppedKeys: "ajustes desconocidos descartados",
    importFailed: "La importación falló; no se cambió nada.",
    workflowName: "Nombre del flujo",
    savedLabel: "Flujos guardados",
    savedHint: "Solo se guarda la lista de pasos en este navegador. Las entradas y los resultados nunca se guardan.",
    download: "Descargar",
    copy: "Copiar",
    copied: "Copiado",
    statusWaiting: "En espera",
    statusRunning: "Ejecutando",
    statusDone: "Listo",
    statusError: "Error",
    statusCached: "En caché",
    firstPageNote: "Nota: esta cadena lee solo la primera página. Para leer todas las páginas de un conjunto de imágenes, usa el paso de OCR de todas las páginas en lugar del adaptador de primera imagen.",
    convertedNote: "La entrada se convierte entre texto y datos JSON automáticamente para este paso.",
    multiImageNote: "La compresión se omite cuando hay varias imágenes (funciona con una imagen a la vez). Todas las imágenes se combinan igualmente en un solo PDF.",
    incompatibleNote: "Este paso no puede usar la salida del paso anterior.",
    finalOutput: "Resultado final",
    chars: "caracteres",
    pages: "páginas",
    statusBlocked: "Bloqueado",
    incompatibleDetail: "Este paso necesita {expected}, pero recibe {actual}.",
    insertBridge: "Insertar el paso adaptador",
    runWarning: "Corrige los pasos incompatibles antes de ejecutar.",
    duplicate: "Duplicar",
    rerunFromHere: "Reejecutar desde aquí",
    retryFromHere: "Reintentar desde aquí",
    undo: "Deshacer",
    redo: "Rehacer",
    summaryLabel: "Resumen de ejecución",
    stepsWord: "pasos",
    totalTime: "Tiempo total",
    limitExceeded: "La entrada ({size}) supera el límite de este paso ({limit}).",
    kindImage: "Imagen",
    kindImages: "Imágenes",
    kindPdf: "PDF",
    kindAudio: "Audio",
    kindHtml: "HTML",
    batchLabel: "Ejecución por lotes",
    batchHint: "Hay varios archivos seleccionados. Los mismos pasos se ejecutan en cada archivo por separado y los resultados se pueden descargar juntos en un archivo ZIP.",
    runBatch: "Ejecutar en cada archivo",
    batchDownloadZip: "Descargar todo como ZIP",
    batchRetryFailed: "Reintentar los archivos con error",
    statusSkipped: "Omitido",
    statusCancelled: "Cancelado",
    batchSummary: "{done} de {total} archivos terminados",
  },
  fr: {
    title: "Studio de workflows",
    subtitle:
      "Enchaînez des étapes et exécutez-les en une fois. Tout se déroule sur cet appareil ; les entrées et les résultats ne sont jamais envoyés.",
    inputLabel: "Entrée",
    inputTextTab: "Saisir du texte",
    inputFileTab: "Utiliser un fichier",
    kindText: "Texte",
    kindJson: "Données JSON",
    dropHint: "Déposez ici des fichiers image, PDF ou audio, ou cliquez pour choisir",
    unsupportedFile: "Fichiers non pris en charge. Utilisez des fichiers image, PDF ou audio.",
    noInput: "Ajoutez d'abord une entrée.",
    chainLabel: "Étapes",
    emptyChain: "Aucune étape pour le moment. Ajoutez une étape ou choisissez un préréglage.",
    addStep: "Ajouter une étape",
    runAll: "Tout exécuter",
    cancel: "Annuler",
    runUpTo: "Exécuter jusqu'ici",
    retry: "Réessayer",
    remove: "Retirer",
    moveUp: "Monter",
    moveDown: "Descendre",
    presetsLabel: "Préréglages",
    presetImagesPdf: "Images vers PDF",
    presetPdfText: "PDF vers texte (OCR)",
    presetSummarizeMemo: "Résumer et enregistrer dans le mémo",
    presetCountCompare: "Compter et comparer",
    presetAudioMemo: "Audio vers mémo",
    presetJson: "Pipeline JSON",
    presetLectureMaterials: "Organiser les documents de cours",
    presetImageBatchOptimize: "Optimiser les images en lot",
    presetPdfFinishing: "Finition PDF",
    presetDataCleaning: "Nettoyer les données CSV",
    presetAudioOrganize: "Transcrire et résumer l'audio",
    presetDocumentDigitize: "Numériser un document",
    presetDevDocs: "Docs développeur en HTML",
    presetMultilingualDoc: "Détecter et traduire le texte",
    presetStudyCards: "Créer des cartes d'étude",
    presetImagePrivacy: "Supprimer les métadonnées d'image",
    presetStudyCardsNote: "Fonctionnement : lancez la première étape pour résumer, copiez le résumé dans l'entrée, réécrivez chaque ligne sous la forme « terme => définition » (ou terme, tabulation, définition), puis lancez la deuxième étape seule. Les lignes sans séparateur sont ignorées et comptées ; aucune définition n'est inventée.",
    save: "Enregistrer",
    load: "Charger",
    deleteLabel: "Supprimer",
    exportLabel: "Exporter",
    importLabel: "Importer",
    importImported: "Importés",
    importSkipped: "Ignorés",
    importDroppedKeys: "paramètres inconnus supprimés",
    importFailed: "Échec de l'import ; rien n'a été modifié.",
    workflowName: "Nom du workflow",
    savedLabel: "Workflows enregistrés",
    savedHint: "Seule la liste des étapes est enregistrée dans ce navigateur. Les entrées et les résultats ne le sont jamais.",
    download: "Télécharger",
    copy: "Copier",
    copied: "Copié",
    statusWaiting: "En attente",
    statusRunning: "En cours",
    statusDone: "Terminé",
    statusError: "Erreur",
    statusCached: "En cache",
    firstPageNote: "Remarque : cette chaîne ne lit que la première page. Pour lire toutes les pages d'un ensemble d'images, utilisez l'étape OCR toutes pages au lieu de l'adaptateur de première image.",
    convertedNote: "L'entrée est convertie automatiquement entre texte et données JSON pour cette étape.",
    multiImageNote: "La compression est ignorée pour plusieurs images (elle traite une image à la fois). Toutes les images sont tout de même combinées en un seul PDF.",
    incompatibleNote: "Cette étape ne peut pas utiliser la sortie de l'étape précédente.",
    finalOutput: "Résultat final",
    chars: "caractères",
    pages: "pages",
    statusBlocked: "Bloqué",
    incompatibleDetail: "Cette étape nécessite {expected}, mais elle reçoit {actual}.",
    insertBridge: "Insérer l'étape d'adaptation",
    runWarning: "Corrigez les étapes incompatibles avant d'exécuter.",
    duplicate: "Dupliquer",
    rerunFromHere: "Réexécuter à partir d'ici",
    retryFromHere: "Réessayer à partir d'ici",
    undo: "Annuler",
    redo: "Rétablir",
    summaryLabel: "Résumé d'exécution",
    stepsWord: "étapes",
    totalTime: "Temps total",
    limitExceeded: "L'entrée ({size}) dépasse la limite de cette étape ({limit}).",
    kindImage: "Image",
    kindImages: "Images",
    kindPdf: "PDF",
    kindAudio: "Audio",
    kindHtml: "HTML",
    batchLabel: "Traitement par lot",
    batchHint: "Plusieurs fichiers sont sélectionnés. Les mêmes étapes s'exécutent sur chaque fichier séparément, et les résultats peuvent être téléchargés ensemble dans un fichier ZIP.",
    runBatch: "Exécuter pour chaque fichier",
    batchDownloadZip: "Tout télécharger en ZIP",
    batchRetryFailed: "Réessayer les fichiers en échec",
    statusSkipped: "Ignoré",
    statusCancelled: "Annulé",
    batchSummary: "{done}/{total} fichiers terminés",
  },
  de: {
    title: "Workflow-Studio",
    subtitle:
      "Verketten Sie Schritte und führen Sie sie in einem Durchgang aus. Alles läuft auf diesem Gerät; Eingaben und Ergebnisse werden nie hochgeladen.",
    inputLabel: "Eingabe",
    inputTextTab: "Text eingeben",
    inputFileTab: "Datei verwenden",
    kindText: "Text",
    kindJson: "JSON-Daten",
    dropHint: "Bild-, PDF- oder Audiodateien hier ablegen oder zum Auswählen klicken",
    unsupportedFile: "Nicht unterstützte Dateien. Verwenden Sie Bild-, PDF- oder Audiodateien.",
    noInput: "Fügen Sie zuerst eine Eingabe hinzu.",
    chainLabel: "Schritte",
    emptyChain: "Noch keine Schritte. Fügen Sie einen Schritt hinzu oder wählen Sie eine Vorlage.",
    addStep: "Schritt hinzufügen",
    runAll: "Alle ausführen",
    cancel: "Abbrechen",
    runUpTo: "Bis hier ausführen",
    retry: "Erneut versuchen",
    remove: "Entfernen",
    moveUp: "Nach oben",
    moveDown: "Nach unten",
    presetsLabel: "Vorlagen",
    presetImagesPdf: "Bilder zu PDF",
    presetPdfText: "PDF zu Text (OCR)",
    presetSummarizeMemo: "Zusammenfassen und in der Notiz speichern",
    presetCountCompare: "Zählen und vergleichen",
    presetAudioMemo: "Audio zur Notiz",
    presetJson: "JSON-Pipeline",
    presetLectureMaterials: "Vorlesungsmaterial organisieren",
    presetImageBatchOptimize: "Bilder stapelweise optimieren",
    presetPdfFinishing: "PDF-Fertigstellung",
    presetDataCleaning: "CSV-Daten bereinigen",
    presetAudioOrganize: "Audio transkribieren und zusammenfassen",
    presetDocumentDigitize: "Dokument digitalisieren",
    presetDevDocs: "Entwickler-Doku zu HTML",
    presetMultilingualDoc: "Sprache erkennen und übersetzen",
    presetStudyCards: "Lernkarteikarten erstellen",
    presetImagePrivacy: "Bildmetadaten entfernen",
    presetStudyCardsNote: "So funktioniert es: Ersten Schritt ausführen, um zusammenzufassen, die Zusammenfassung in die Eingabe kopieren, jede Zeile als „Begriff => Definition“ (oder Begriff, Tab, Definition) umschreiben und dann nur den zweiten Schritt ausführen. Zeilen ohne Trennzeichen werden übersprungen und gezählt – Definitionen werden nie erfunden.",
    save: "Speichern",
    load: "Laden",
    deleteLabel: "Löschen",
    exportLabel: "Exportieren",
    importLabel: "Importieren",
    importImported: "Importiert",
    importSkipped: "Übersprungen",
    importDroppedKeys: "unbekannte Einstellungen verworfen",
    importFailed: "Import fehlgeschlagen – nichts wurde geändert.",
    workflowName: "Workflow-Name",
    savedLabel: "Gespeicherte Workflows",
    savedHint: "Nur die Schrittliste wird in diesem Browser gespeichert. Eingaben und Ergebnisse werden nie gespeichert.",
    download: "Herunterladen",
    copy: "Kopieren",
    copied: "Kopiert",
    statusWaiting: "Wartend",
    statusRunning: "Läuft",
    statusDone: "Fertig",
    statusError: "Fehler",
    statusCached: "Aus Cache",
    firstPageNote: "Hinweis: Diese Kette liest nur die erste Seite. Um alle Seiten eines Bildsatzes zu lesen, verwenden Sie statt des Adapters für das erste Bild den OCR-Schritt für alle Seiten.",
    convertedNote: "Die Eingabe wird für diesen Schritt automatisch zwischen Text und JSON-Daten umgewandelt.",
    multiImageNote: "Bei mehreren Bildern wird die Komprimierung übersprungen (sie verarbeitet jeweils nur ein Bild). Alle Bilder werden trotzdem in einem einzigen PDF zusammengeführt.",
    incompatibleNote: "Dieser Schritt kann die Ausgabe des vorherigen Schritts nicht verwenden.",
    finalOutput: "Endergebnis",
    chars: "Zeichen",
    pages: "Seiten",
    statusBlocked: "Blockiert",
    incompatibleDetail: "Dieser Schritt benötigt {expected}, erhält aber {actual}.",
    insertBridge: "Adapter-Schritt einfügen",
    runWarning: "Korrigieren Sie die inkompatiblen Schritte vor der Ausführung.",
    duplicate: "Duplizieren",
    rerunFromHere: "Ab hier erneut ausführen",
    retryFromHere: "Ab hier wiederholen",
    undo: "Rückgängig",
    redo: "Wiederholen",
    summaryLabel: "Ausführungsübersicht",
    stepsWord: "Schritte",
    totalTime: "Gesamtzeit",
    limitExceeded: "Die Eingabe ({size}) überschreitet das Limit dieses Schritts ({limit}).",
    kindImage: "Bild",
    kindImages: "Bilder",
    kindPdf: "PDF",
    kindAudio: "Audio",
    kindHtml: "HTML",
    batchLabel: "Stapelverarbeitung",
    batchHint: "Mehrere Dateien sind ausgewählt. Dieselben Schritte laufen für jede Datei einzeln, und die Ergebnisse können gemeinsam als ZIP-Datei heruntergeladen werden.",
    runBatch: "Für jede Datei ausführen",
    batchDownloadZip: "Alle als ZIP herunterladen",
    batchRetryFailed: "Fehlgeschlagene Dateien erneut versuchen",
    statusSkipped: "Übersprungen",
    statusCancelled: "Abgebrochen",
    batchSummary: "{done} von {total} Dateien fertig",
  },
  "pt-BR": {
    title: "Estúdio de fluxos",
    subtitle:
      "Encadeie etapas e execute tudo de uma vez. Tudo roda neste dispositivo; entradas e resultados nunca são enviados.",
    inputLabel: "Entrada",
    inputTextTab: "Digitar texto",
    inputFileTab: "Usar um arquivo",
    kindText: "Texto",
    kindJson: "Dados JSON",
    dropHint: "Solte arquivos de imagem, PDF ou áudio aqui, ou clique para escolher",
    unsupportedFile: "Arquivos não compatíveis. Use arquivos de imagem, PDF ou áudio.",
    noInput: "Adicione uma entrada primeiro.",
    chainLabel: "Etapas",
    emptyChain: "Nenhuma etapa ainda. Adicione uma etapa ou escolha um modelo.",
    addStep: "Adicionar etapa",
    runAll: "Executar tudo",
    cancel: "Cancelar",
    runUpTo: "Executar até aqui",
    retry: "Tentar de novo",
    remove: "Remover",
    moveUp: "Mover para cima",
    moveDown: "Mover para baixo",
    presetsLabel: "Modelos",
    presetImagesPdf: "Imagens para PDF",
    presetPdfText: "PDF para texto (OCR)",
    presetSummarizeMemo: "Resumir e salvar na nota",
    presetCountCompare: "Contar e comparar",
    presetAudioMemo: "Áudio para nota",
    presetJson: "Pipeline JSON",
    presetLectureMaterials: "Organizar material de aula",
    presetImageBatchOptimize: "Otimizar imagens em lote",
    presetPdfFinishing: "Acabamento de PDF",
    presetDataCleaning: "Limpar dados CSV",
    presetAudioOrganize: "Transcrever e resumir áudio",
    presetDocumentDigitize: "Digitalizar um documento",
    presetDevDocs: "Docs de desenvolvimento para HTML",
    presetMultilingualDoc: "Detectar e traduzir texto",
    presetStudyCards: "Criar flashcards de estudo",
    presetImagePrivacy: "Remover metadados da imagem",
    presetStudyCardsNote: "Como funciona: execute a primeira etapa para resumir, copie o resumo para a entrada, reescreva cada linha como \"termo => definição\" (ou termo, Tab, definição) e execute apenas a segunda etapa. Linhas sem separador são ignoradas e contadas; definições nunca são inventadas.",
    save: "Salvar",
    load: "Carregar",
    deleteLabel: "Excluir",
    exportLabel: "Exportar",
    importLabel: "Importar",
    importImported: "Importados",
    importSkipped: "Ignorados",
    importDroppedKeys: "configurações desconhecidas descartadas",
    importFailed: "Falha na importação — nada foi alterado.",
    workflowName: "Nome do fluxo",
    savedLabel: "Fluxos salvos",
    savedHint: "Apenas a lista de etapas é salva neste navegador. Entradas e resultados nunca são salvos.",
    download: "Baixar",
    copy: "Copiar",
    copied: "Copiado",
    statusWaiting: "Aguardando",
    statusRunning: "Executando",
    statusDone: "Concluído",
    statusError: "Erro",
    statusCached: "Em cache",
    firstPageNote: "Nota: esta cadeia lê apenas a primeira página. Para ler todas as páginas de um conjunto de imagens, use a etapa de OCR de todas as páginas em vez do adaptador da primeira imagem.",
    convertedNote: "A entrada é convertida entre texto e dados JSON automaticamente para esta etapa.",
    multiImageNote: "A compactação é pulada para várias imagens (ela processa uma imagem por vez). Todas as imagens ainda são combinadas em um único PDF.",
    incompatibleNote: "Esta etapa não pode usar a saída da etapa anterior.",
    finalOutput: "Resultado final",
    chars: "caracteres",
    pages: "páginas",
    statusBlocked: "Bloqueado",
    incompatibleDetail: "Esta etapa precisa de {expected}, mas recebe {actual}.",
    insertBridge: "Inserir a etapa adaptadora",
    runWarning: "Corrija as etapas incompatíveis antes de executar.",
    duplicate: "Duplicar",
    rerunFromHere: "Reexecutar daqui",
    retryFromHere: "Tentar novamente daqui",
    undo: "Desfazer",
    redo: "Refazer",
    summaryLabel: "Resumo da execução",
    stepsWord: "etapas",
    totalTime: "Tempo total",
    limitExceeded: "A entrada ({size}) excede o limite desta etapa ({limit}).",
    kindImage: "Imagem",
    kindImages: "Imagens",
    kindPdf: "PDF",
    kindAudio: "Áudio",
    kindHtml: "HTML",
    batchLabel: "Execução em lote",
    batchHint: "Vários arquivos estão selecionados. As mesmas etapas são executadas em cada arquivo separadamente, e os resultados podem ser baixados juntos em um arquivo ZIP.",
    runBatch: "Executar em cada arquivo",
    batchDownloadZip: "Baixar tudo como ZIP",
    batchRetryFailed: "Tentar novamente os arquivos com falha",
    statusSkipped: "Ignorado",
    statusCancelled: "Cancelado",
    batchSummary: "{done} de {total} arquivos concluídos",
  },
  ko: {
    title: "워크플로 스튜디오",
    subtitle:
      "단계를 연결해 한 번에 실행합니다. 모든 처리는 이 기기에서 이루어지며, 입력과 결과는 업로드되지 않습니다.",
    inputLabel: "입력",
    inputTextTab: "텍스트 입력",
    inputFileTab: "파일 사용",
    kindText: "텍스트",
    kindJson: "JSON 데이터",
    dropHint: "이미지, PDF, 오디오 파일을 여기에 놓거나 클릭해서 선택하세요",
    unsupportedFile: "지원하지 않는 파일입니다. 이미지, PDF, 오디오 파일을 사용하세요.",
    noInput: "먼저 입력을 추가하세요.",
    chainLabel: "단계",
    emptyChain: "아직 단계가 없습니다. 단계를 추가하거나 프리셋을 선택하세요.",
    addStep: "단계 추가",
    runAll: "모두 실행",
    cancel: "취소",
    runUpTo: "여기까지 실행",
    retry: "다시 시도",
    remove: "제거",
    moveUp: "위로",
    moveDown: "아래로",
    presetsLabel: "프리셋",
    presetImagesPdf: "이미지를 PDF로",
    presetPdfText: "PDF를 텍스트로 (OCR)",
    presetSummarizeMemo: "요약해서 메모에 저장",
    presetCountCompare: "세고 비교하기",
    presetAudioMemo: "오디오를 메모로",
    presetJson: "JSON 파이프라인",
    presetLectureMaterials: "강의 자료 정리",
    presetImageBatchOptimize: "이미지 일괄 최적화",
    presetPdfFinishing: "PDF 마무리",
    presetDataCleaning: "CSV 데이터 정리",
    presetAudioOrganize: "오디오 전사 및 요약",
    presetDocumentDigitize: "문서 디지털화",
    presetDevDocs: "개발 문서를 HTML로",
    presetMultilingualDoc: "언어 감지 후 번역",
    presetStudyCards: "학습 플래시카드 만들기",
    presetImagePrivacy: "이미지 메타데이터 제거",
    presetStudyCardsNote: "사용법: 첫 번째 단계를 실행해 요약한 뒤, 그 요약을 입력에 복사하고 각 줄을 \"용어 => 정의\"(또는 용어, 탭, 정의) 형식으로 고쳐 쓰고, 두 번째 단계만 실행하세요. 구분자가 없는 줄은 건너뛰고 개수가 표시되며, 정의가 임의로 만들어지지는 않습니다.",
    save: "저장",
    load: "불러오기",
    deleteLabel: "삭제",
    exportLabel: "내보내기",
    importLabel: "가져오기",
    importImported: "가져옴",
    importSkipped: "건너뜀",
    importDroppedKeys: "알 수 없는 설정 제거됨",
    importFailed: "가져오기에 실패했습니다. 변경된 내용은 없습니다.",
    workflowName: "워크플로 이름",
    savedLabel: "저장된 워크플로",
    savedHint: "이 브라우저에 저장되는 것은 단계 목록뿐입니다. 입력과 결과는 저장되지 않습니다.",
    download: "다운로드",
    copy: "복사",
    copied: "복사됨",
    statusWaiting: "대기 중",
    statusRunning: "실행 중",
    statusDone: "완료",
    statusError: "오류",
    statusCached: "캐시됨",
    firstPageNote: "참고: 이 체인은 첫 페이지만 읽습니다. 이미지 세트의 모든 페이지를 읽으려면 첫 이미지 어댑터 대신 전체 페이지 OCR 단계를 사용하세요.",
    convertedNote: "이 단계를 위해 입력이 텍스트와 JSON 데이터 사이에서 자동 변환됩니다.",
    multiImageNote: "이미지가 여러 장이면 압축을 건너뜁니다(압축은 한 번에 한 장씩 처리합니다). 모든 이미지는 여전히 하나의 PDF로 합쳐집니다.",
    incompatibleNote: "이 단계는 이전 단계의 출력을 사용할 수 없습니다.",
    finalOutput: "최종 결과",
    chars: "자",
    pages: "페이지",
    statusBlocked: "차단됨",
    incompatibleDetail: "이 단계에는 {expected}이(가) 필요하지만 {actual}이(가) 전달됩니다.",
    insertBridge: "어댑터 단계 삽입",
    runWarning: "실행하기 전에 호환되지 않는 단계를 수정하세요.",
    duplicate: "복제",
    rerunFromHere: "여기서부터 다시 실행",
    retryFromHere: "여기서부터 재시도",
    undo: "실행 취소",
    redo: "다시 실행",
    summaryLabel: "실행 요약",
    stepsWord: "단계",
    totalTime: "총 소요 시간",
    limitExceeded: "입력({size})이 이 단계의 제한({limit})을 초과합니다.",
    kindImage: "이미지",
    kindImages: "이미지 세트",
    kindPdf: "PDF",
    kindAudio: "오디오",
    kindHtml: "HTML",
    batchLabel: "일괄 실행",
    batchHint: "여러 파일이 선택되었습니다. 같은 단계를 파일마다 따로 실행하며, 결과를 ZIP 파일 하나로まとめて 다운로드할 수 있습니다.",
    runBatch: "파일마다 실행",
    batchDownloadZip: "전부 ZIP으로 다운로드",
    batchRetryFailed: "실패한 파일만 재시도",
    statusSkipped: "건너뜀",
    statusCancelled: "취소됨",
    batchSummary: "{total}개 중 {done}개 파일 완료",
  },
  "zh-Hans": {
    title: "工作流工作室",
    subtitle: "把步骤串联起来一次运行。所有处理都在本设备上完成，输入和结果不会上传。",
    inputLabel: "输入",
    inputTextTab: "输入文本",
    inputFileTab: "使用文件",
    kindText: "文本",
    kindJson: "JSON 数据",
    dropHint: "将图片、PDF 或音频文件拖到这里，或点击选择",
    unsupportedFile: "不支持的文件。请使用图片、PDF 或音频文件。",
    noInput: "请先添加输入。",
    chainLabel: "步骤",
    emptyChain: "还没有步骤。添加一个步骤或选择预设。",
    addStep: "添加步骤",
    runAll: "全部运行",
    cancel: "取消",
    runUpTo: "运行到这里",
    retry: "重试",
    remove: "移除",
    moveUp: "上移",
    moveDown: "下移",
    presetsLabel: "预设",
    presetImagesPdf: "图片转 PDF",
    presetPdfText: "PDF 转文本（OCR）",
    presetSummarizeMemo: "摘要并保存到备忘",
    presetCountCompare: "计数并比较",
    presetAudioMemo: "音频转备忘",
    presetJson: "JSON 流水线",
    presetLectureMaterials: "整理讲义资料",
    presetImageBatchOptimize: "批量优化图片",
    presetPdfFinishing: "PDF 收尾处理",
    presetDataCleaning: "整理 CSV 数据",
    presetAudioOrganize: "转录并摘要音频",
    presetDocumentDigitize: "文档数字化",
    presetDevDocs: "开发文档转 HTML",
    presetMultilingualDoc: "检测语言并翻译",
    presetStudyCards: "制作学习闪卡",
    presetImagePrivacy: "删除图片元数据",
    presetStudyCardsNote: "用法：先运行第一步生成摘要，把摘要复制到输入中，将每行改写为“术语 => 定义”（或术语、制表符、定义），然后单独运行第二步。没有分隔符的行会被跳过并计数；定义绝不会被编造。",
    save: "保存",
    load: "加载",
    deleteLabel: "删除",
    exportLabel: "导出",
    importLabel: "导入",
    importImported: "已导入",
    importSkipped: "已跳过",
    importDroppedKeys: "已丢弃未知设置",
    importFailed: "导入失败，未做任何更改。",
    workflowName: "工作流名称",
    savedLabel: "已保存的工作流",
    savedHint: "此浏览器只保存步骤列表。输入和结果不会被保存。",
    download: "下载",
    copy: "复制",
    copied: "已复制",
    statusWaiting: "等待中",
    statusRunning: "运行中",
    statusDone: "完成",
    statusError: "错误",
    statusCached: "已缓存",
    firstPageNote: "注意：此链只读取第一页。要读取图片集的全部页面，请使用全页 OCR 步骤，而不是第一张图片适配器。",
    convertedNote: "此步骤的输入会在文本和 JSON 数据之间自动转换。",
    multiImageNote: "多张图片时会跳过压缩（压缩一次只能处理一张图片）。所有图片仍会合并成一个 PDF。",
    incompatibleNote: "此步骤无法使用上一步的输出。",
    finalOutput: "最终结果",
    chars: "字符",
    pages: "页",
    statusBlocked: "已阻塞",
    incompatibleDetail: "此步骤需要 {expected}，但收到的是 {actual}。",
    insertBridge: "插入适配步骤",
    runWarning: "运行前请先修复不兼容的步骤。",
    duplicate: "复制步骤",
    rerunFromHere: "从此处重新运行",
    retryFromHere: "从此处重试",
    undo: "撤销",
    redo: "重做",
    summaryLabel: "运行摘要",
    stepsWord: "个步骤",
    totalTime: "总耗时",
    limitExceeded: "输入（{size}）超过了此步骤的上限（{limit}）。",
    kindImage: "图片",
    kindImages: "图片集",
    kindPdf: "PDF",
    kindAudio: "音频",
    kindHtml: "HTML",
    batchLabel: "批量运行",
    batchHint: "已选择多个文件。将对每个文件分别运行相同的步骤，结果可以打包为一个 ZIP 文件一起下载。",
    runBatch: "逐个文件运行",
    batchDownloadZip: "全部下载为 ZIP",
    batchRetryFailed: "重试失败的文件",
    statusSkipped: "已跳过",
    statusCancelled: "已取消",
    batchSummary: "已完成 {done}/{total} 个文件",
  },
  "zh-Hant": {
    title: "工作流工作室",
    subtitle: "把步驟串聯起來一次執行。所有處理都在本裝置上完成，輸入和結果不會上傳。",
    inputLabel: "輸入",
    inputTextTab: "輸入文字",
    inputFileTab: "使用檔案",
    kindText: "文字",
    kindJson: "JSON 資料",
    dropHint: "將圖片、PDF 或音訊檔案拖到這裡，或點擊選擇",
    unsupportedFile: "不支援的檔案。請使用圖片、PDF 或音訊檔案。",
    noInput: "請先加入輸入。",
    chainLabel: "步驟",
    emptyChain: "還沒有步驟。加入一個步驟或選擇預設。",
    addStep: "加入步驟",
    runAll: "全部執行",
    cancel: "取消",
    runUpTo: "執行到這裡",
    retry: "重試",
    remove: "移除",
    moveUp: "上移",
    moveDown: "下移",
    presetsLabel: "預設",
    presetImagesPdf: "圖片轉 PDF",
    presetPdfText: "PDF 轉文字（OCR）",
    presetSummarizeMemo: "摘要並儲存到備忘",
    presetCountCompare: "計數並比較",
    presetAudioMemo: "音訊轉備忘",
    presetJson: "JSON 流水線",
    presetLectureMaterials: "整理講義資料",
    presetImageBatchOptimize: "批次優化圖片",
    presetPdfFinishing: "PDF 收尾處理",
    presetDataCleaning: "整理 CSV 資料",
    presetAudioOrganize: "轉錄並摘要音訊",
    presetDocumentDigitize: "文件數位化",
    presetDevDocs: "開發文件轉 HTML",
    presetMultilingualDoc: "偵測語言並翻譯",
    presetStudyCards: "製作學習閃卡",
    presetImagePrivacy: "刪除圖片元數據",
    presetStudyCardsNote: "用法：先執行第一步產生摘要，把摘要複製到輸入中，將每行改寫為「術語 => 定義」（或術語、Tab、定義），然後單獨執行第二步。沒有分隔符的行會被跳過並計數；定義絕不會被編造。",
    save: "儲存",
    load: "載入",
    deleteLabel: "刪除",
    exportLabel: "匯出",
    importLabel: "匯入",
    importImported: "已匯入",
    importSkipped: "已跳過",
    importDroppedKeys: "已捨棄未知設定",
    importFailed: "匯入失敗，未做任何變更。",
    workflowName: "工作流名稱",
    savedLabel: "已儲存的工作流",
    savedHint: "此瀏覽器只儲存步驟清單。輸入和結果不會被儲存。",
    download: "下載",
    copy: "複製",
    copied: "已複製",
    statusWaiting: "等待中",
    statusRunning: "執行中",
    statusDone: "完成",
    statusError: "錯誤",
    statusCached: "已快取",
    firstPageNote: "注意：此鏈只讀取第一頁。要讀取圖片集的全部頁面，請使用全頁 OCR 步驟，而不是第一張圖片適配器。",
    convertedNote: "此步驟的輸入會在文字和 JSON 資料之間自動轉換。",
    multiImageNote: "多張圖片時會跳過壓縮（壓縮一次只能處理一張圖片）。所有圖片仍會合併成一個 PDF。",
    incompatibleNote: "此步驟無法使用上一步的輸出。",
    finalOutput: "最終結果",
    chars: "字元",
    pages: "頁",
    statusBlocked: "已阻擋",
    incompatibleDetail: "此步驟需要 {expected}，但收到的是 {actual}。",
    insertBridge: "插入轉接步驟",
    runWarning: "執行前請先修正不相容的步驟。",
    duplicate: "複製步驟",
    rerunFromHere: "從此處重新執行",
    retryFromHere: "從此處重試",
    undo: "復原",
    redo: "重做",
    summaryLabel: "執行摘要",
    stepsWord: "個步驟",
    totalTime: "總耗時",
    limitExceeded: "輸入（{size}）超過了此步驟的上限（{limit}）。",
    kindImage: "圖片",
    kindImages: "圖片集",
    kindPdf: "PDF",
    kindAudio: "音訊",
    kindHtml: "HTML",
    batchLabel: "批次執行",
    batchHint: "已選取多個檔案。將對每個檔案分別執行相同步驟，結果可打包為一個 ZIP 檔案一起下載。",
    runBatch: "逐個檔案執行",
    batchDownloadZip: "全部下載為 ZIP",
    batchRetryFailed: "重試失敗的檔案",
    statusSkipped: "已略過",
    statusCancelled: "已取消",
    batchSummary: "已完成 {done}/{total} 個檔案",
  },
  hi: {
    title: "वर्कफ़्लो स्टूडियो",
    subtitle:
      "चरणों को जोड़कर एक बार में चलाएँ। सब कुछ इसी डिवाइस पर चलता है; इनपुट और परिणाम कभी अपलोड नहीं होते।",
    inputLabel: "इनपुट",
    inputTextTab: "टेक्स्ट लिखें",
    inputFileTab: "फ़ाइल उपयोग करें",
    kindText: "टेक्स्ट",
    kindJson: "JSON डेटा",
    dropHint: "छवि, PDF या ऑडियो फ़ाइलें यहाँ छोड़ें, या चुनने के लिए क्लिक करें",
    unsupportedFile: "असमर्थित फ़ाइलें। छवि, PDF या ऑडियो फ़ाइलें उपयोग करें।",
    noInput: "पहले इनपुट जोड़ें।",
    chainLabel: "चरण",
    emptyChain: "अभी कोई चरण नहीं है। एक चरण जोड़ें या प्रीसेट चुनें।",
    addStep: "चरण जोड़ें",
    runAll: "सभी चलाएँ",
    cancel: "रद्द करें",
    runUpTo: "यहाँ तक चलाएँ",
    retry: "फिर प्रयास करें",
    remove: "हटाएँ",
    moveUp: "ऊपर ले जाएँ",
    moveDown: "नीचे ले जाएँ",
    presetsLabel: "प्रीसेट",
    presetImagesPdf: "छवियाँ PDF में",
    presetPdfText: "PDF से टेक्स्ट (OCR)",
    presetSummarizeMemo: "सारांश बनाकर मेमो में सहेजें",
    presetCountCompare: "गिनें और तुलना करें",
    presetAudioMemo: "ऑडियो से मेमो",
    presetJson: "JSON पाइपलाइन",
    presetLectureMaterials: "व्याख्यान सामग्री व्यवस्थित करें",
    presetImageBatchOptimize: "छवियाँ थोक में अनुकूलित करें",
    presetPdfFinishing: "PDF फ़िनिशिंग",
    presetDataCleaning: "CSV डेटा साफ़ करें",
    presetAudioOrganize: "ऑडियो ट्रांसक्राइब और सारांश",
    presetDocumentDigitize: "दस्तावेज़ डिजिटाइज़ करें",
    presetDevDocs: "डेवलपर दस्तावेज़ से HTML",
    presetMultilingualDoc: "भाषा पहचानकर अनुवाद करें",
    presetStudyCards: "अध्ययन फ़्लैशकार्ड बनाएं",
    presetImagePrivacy: "छवि मेटाडेटा हटाएं",
    presetStudyCardsNote: "तरीका: पहले चरण से सारांश बनाएँ, उसे इनपुट में कॉपी करें, हर पंक्ति को \"शब्द => परिभाषा\" (या शब्द, Tab, परिभाषा) के रूप में फिर से लिखें, फिर केवल दूसरा चरण चलाएँ। बिना विभाजक वाली पंक्तियाँ छोड़ दी जाती हैं और गिनी जाती हैं; परिभाषाएँ कभी गढ़ी नहीं जातीं।",
    save: "सहेजें",
    load: "लोड करें",
    deleteLabel: "मिटाएँ",
    exportLabel: "निर्यात",
    importLabel: "आयात",
    importImported: "आयात किए गए",
    importSkipped: "छोड़े गए",
    importDroppedKeys: "अज्ञात सेटिंग हटाई गईं",
    importFailed: "आयात विफल — कुछ नहीं बदला गया।",
    workflowName: "वर्कफ़्लो नाम",
    savedLabel: "सहेजे गए वर्कफ़्लो",
    savedHint: "इस ब्राउज़र में केवल चरणों की सूची सहेजी जाती है। इनपुट और परिणाम कभी नहीं सहेजे जाते।",
    download: "डाउनलोड",
    copy: "कॉपी",
    copied: "कॉपी हो गया",
    statusWaiting: "प्रतीक्षा में",
    statusRunning: "चल रहा है",
    statusDone: "पूर्ण",
    statusError: "त्रुटि",
    statusCached: "कैश से",
    firstPageNote: "ध्यान दें: यह श्रृंखला केवल पहला पृष्ठ पढ़ती है। किसी छवि सेट के सभी पृष्ठ पढ़ने के लिए पहली छवि अडैप्टर के बजाय सभी-पृष्ठ OCR चरण का उपयोग करें।",
    convertedNote: "इस चरण के लिए इनपुट टेक्स्ट और JSON डेटा के बीच अपने आप बदल जाता है।",
    multiImageNote: "कई छवियों के लिए संपीड़न छोड़ दिया जाता है (यह एक बार में एक ही छवि संसाधित करता है)। सभी छवियाँ फिर भी एक ही PDF में जोड़ दी जाती हैं।",
    incompatibleNote: "यह चरण पिछले चरण के आउटपुट का उपयोग नहीं कर सकता।",
    finalOutput: "अंतिम परिणाम",
    chars: "वर्ण",
    pages: "पृष्ठ",
    statusBlocked: "अवरुद्ध",
    incompatibleDetail: "इस चरण को {expected} चाहिए, लेकिन इसे {actual} मिलता है।",
    insertBridge: "अडैप्टर चरण डालें",
    runWarning: "चलाने से पहले असंगत चरणों को ठीक करें।",
    duplicate: "डुप्लिकेट",
    rerunFromHere: "यहाँ से फिर चलाएँ",
    retryFromHere: "यहाँ से पुनः प्रयास करें",
    undo: "पूर्ववत करें",
    redo: "फिर से करें",
    summaryLabel: "रन सारांश",
    stepsWord: "चरण",
    totalTime: "कुल समय",
    limitExceeded: "इनपुट ({size}) इस चरण की सीमा ({limit}) से बड़ा है।",
    kindImage: "छवि",
    kindImages: "छवियाँ",
    kindPdf: "PDF",
    kindAudio: "ऑडियो",
    kindHtml: "HTML",
    batchLabel: "बैच रन",
    batchHint: "कई फ़ाइलें चुनी गई हैं। हर फ़ाइल पर वही चरण अलग-अलग चलेंगे, और परिणाम एक ZIP फ़ाइल के रूप में एक साथ डाउनलोड किए जा सकते हैं।",
    runBatch: "हर फ़ाइल पर चलाएँ",
    batchDownloadZip: "सभी को ZIP में डाउनलोड करें",
    batchRetryFailed: "विफल फ़ाइलें फिर से आज़माएँ",
    statusSkipped: "छोड़ा गया",
    statusCancelled: "रद्द किया गया",
    batchSummary: "{total} में से {done} फ़ाइलें पूर्ण",
  },
  ar: {
    title: "استوديو سير العمل",
    subtitle:
      "اربط الخطوات وشغّلها دفعة واحدة. كل شيء يعمل على هذا الجهاز؛ لا تُرفع المدخلات والنتائج أبدًا.",
    inputLabel: "الإدخال",
    inputTextTab: "إدخال نص",
    inputFileTab: "استخدام ملف",
    kindText: "نص",
    kindJson: "بيانات JSON",
    dropHint: "أسقط ملفات الصور أو PDF أو الصوت هنا، أو انقر للاختيار",
    unsupportedFile: "ملفات غير مدعومة. استخدم ملفات صور أو PDF أو صوت.",
    noInput: "أضف إدخالًا أولًا.",
    chainLabel: "الخطوات",
    emptyChain: "لا توجد خطوات بعد. أضف خطوة أو اختر إعدادًا مسبقًا.",
    addStep: "إضافة خطوة",
    runAll: "تشغيل الكل",
    cancel: "إلغاء",
    runUpTo: "التشغيل حتى هنا",
    retry: "إعادة المحاولة",
    remove: "إزالة",
    moveUp: "نقل لأعلى",
    moveDown: "نقل لأسفل",
    presetsLabel: "إعدادات مسبقة",
    presetImagesPdf: "الصور إلى PDF",
    presetPdfText: "PDF إلى نص (OCR)",
    presetSummarizeMemo: "التلخيص والحفظ في المذكرة",
    presetCountCompare: "العدّ والمقارنة",
    presetAudioMemo: "الصوت إلى مذكرة",
    presetJson: "مسار JSON",
    presetLectureMaterials: "تنظيم مواد المحاضرات",
    presetImageBatchOptimize: "تحسين الصور دفعة واحدة",
    presetPdfFinishing: "إنهاء PDF",
    presetDataCleaning: "تنظيف بيانات CSV",
    presetAudioOrganize: "تفريغ الصوت وتلخيصه",
    presetDocumentDigitize: "رقمنة مستند",
    presetDevDocs: "مستندات المطور إلى HTML",
    presetMultilingualDoc: "اكتشاف اللغة والترجمة",
    presetStudyCards: "إنشاء بطاقات دراسة",
    presetImagePrivacy: "إزالة بيانات الصورة الوصفية",
    presetStudyCardsNote: "طريقة العمل: شغّل الخطوة الأولى للتلخيص، وانسخ الملخص إلى الإدخال، وأعد كتابة كل سطر بصيغة «مصطلح => تعريف» (أو مصطلح، Tab، تعريف)، ثم شغّل الخطوة الثانية وحدها. يتم تخطي الأسطر التي لا تحتوي على فاصل ويُحسب عددها؛ ولا تُخترع التعريفات أبدًا.",
    save: "حفظ",
    load: "تحميل",
    deleteLabel: "حذف",
    exportLabel: "تصدير",
    importLabel: "استيراد",
    importImported: "تم الاستيراد",
    importSkipped: "تم التخطي",
    importDroppedKeys: "تم تجاهل إعدادات غير معروفة",
    importFailed: "فشل الاستيراد — لم يتغير شيء.",
    workflowName: "اسم سير العمل",
    savedLabel: "سير العمل المحفوظ",
    savedHint: "تُحفظ قائمة الخطوات فقط في هذا المتصفح. لا تُحفظ المدخلات والنتائج أبدًا.",
    download: "تنزيل",
    copy: "نسخ",
    copied: "تم النسخ",
    statusWaiting: "في الانتظار",
    statusRunning: "قيد التشغيل",
    statusDone: "تم",
    statusError: "خطأ",
    statusCached: "من الذاكرة",
    firstPageNote: "ملاحظة: تقرأ هذه السلسلة الصفحة الأولى فقط. لقراءة كل صفحات مجموعة صور، استخدم خطوة OCR لكل الصفحات بدلاً من محوّل الصورة الأولى.",
    convertedNote: "يُحوَّل الإدخال تلقائيًا بين النص وبيانات JSON لهذه الخطوة.",
    multiImageNote: "يُتخطَّى الضغط عند وجود عدة صور (يعالج صورة واحدة في كل مرة). وما تزال جميع الصور تُدمج في ملف PDF واحد.",
    incompatibleNote: "لا يمكن لهذه الخطوة استخدام مخرجات الخطوة السابقة.",
    finalOutput: "النتيجة النهائية",
    chars: "حرفًا",
    pages: "صفحات",
    statusBlocked: "محظور",
    incompatibleDetail: "تحتاج هذه الخطوة إلى {expected}، لكنها تتلقى {actual}.",
    insertBridge: "إدراج خطوة المحوّل",
    runWarning: "أصلح الخطوات غير المتوافقة قبل التشغيل.",
    duplicate: "تكرار",
    rerunFromHere: "إعادة التشغيل من هنا",
    retryFromHere: "إعادة المحاولة من هنا",
    undo: "تراجع",
    redo: "إعادة",
    summaryLabel: "ملخص التشغيل",
    stepsWord: "خطوات",
    totalTime: "الوقت الإجمالي",
    limitExceeded: "الإدخال ({size}) أكبر من حد هذه الخطوة ({limit}).",
    kindImage: "صورة",
    kindImages: "صور",
    kindPdf: "PDF",
    kindAudio: "صوت",
    kindHtml: "HTML",
    batchLabel: "تشغيل جماعي",
    batchHint: "تم تحديد عدة ملفات. ستعمل الخطوات نفسها على كل ملف على حدة، ويمكن تنزيل النتائج معًا في ملف ZIP واحد.",
    runBatch: "التشغيل لكل ملف",
    batchDownloadZip: "تنزيل الكل كملف ZIP",
    batchRetryFailed: "إعادة محاولة الملفات الفاشلة",
    statusSkipped: "تم التخطي",
    statusCancelled: "تم الإلغاء",
    batchSummary: "اكتمل {done} من {total} ملفات",
  },
  id: {
    title: "Studio alur kerja",
    subtitle:
      "Rangkai langkah dan jalankan sekaligus. Semua berjalan di perangkat ini; masukan dan hasil tidak pernah diunggah.",
    inputLabel: "Masukan",
    inputTextTab: "Masukkan teks",
    inputFileTab: "Gunakan berkas",
    kindText: "Teks",
    kindJson: "Data JSON",
    dropHint: "Jatuhkan berkas gambar, PDF, atau audio di sini, atau klik untuk memilih",
    unsupportedFile: "Berkas tidak didukung. Gunakan berkas gambar, PDF, atau audio.",
    noInput: "Tambahkan masukan terlebih dahulu.",
    chainLabel: "Langkah",
    emptyChain: "Belum ada langkah. Tambahkan langkah atau pilih preset.",
    addStep: "Tambah langkah",
    runAll: "Jalankan semua",
    cancel: "Batal",
    runUpTo: "Jalankan sampai sini",
    retry: "Coba lagi",
    remove: "Hapus",
    moveUp: "Naik",
    moveDown: "Turun",
    presetsLabel: "Preset",
    presetImagesPdf: "Gambar ke PDF",
    presetPdfText: "PDF ke teks (OCR)",
    presetSummarizeMemo: "Ringkas dan simpan ke memo",
    presetCountCompare: "Hitung dan bandingkan",
    presetAudioMemo: "Audio ke memo",
    presetJson: "Pipeline JSON",
    presetLectureMaterials: "Atur materi kuliah",
    presetImageBatchOptimize: "Optimalkan gambar massal",
    presetPdfFinishing: "Penyelesaian PDF",
    presetDataCleaning: "Bersihkan data CSV",
    presetAudioOrganize: "Transkripsi dan ringkas audio",
    presetDocumentDigitize: "Digitalisasi dokumen",
    presetDevDocs: "Dokumen dev ke HTML",
    presetMultilingualDoc: "Deteksi bahasa lalu terjemahkan",
    presetStudyCards: "Buat kartu belajar",
    presetImagePrivacy: "Hapus metadata gambar",
    presetStudyCardsNote: "Cara kerja: jalankan langkah pertama untuk meringkas, salin ringkasan ke input, tulis ulang setiap baris sebagai \"istilah => definisi\" (atau istilah, Tab, definisi), lalu jalankan langkah kedua saja. Baris tanpa pemisah dilewati dan dihitung; definisi tidak pernah dikarang.",
    save: "Simpan",
    load: "Muat",
    deleteLabel: "Hapus",
    exportLabel: "Ekspor",
    importLabel: "Impor",
    importImported: "Diimpor",
    importSkipped: "Dilewati",
    importDroppedKeys: "pengaturan tak dikenal dibuang",
    importFailed: "Impor gagal — tidak ada yang berubah.",
    workflowName: "Nama alur kerja",
    savedLabel: "Alur kerja tersimpan",
    savedHint: "Hanya daftar langkah yang disimpan di browser ini. Masukan dan hasil tidak pernah disimpan.",
    download: "Unduh",
    copy: "Salin",
    copied: "Tersalin",
    statusWaiting: "Menunggu",
    statusRunning: "Berjalan",
    statusDone: "Selesai",
    statusError: "Galat",
    statusCached: "Dari cache",
    firstPageNote: "Catatan: rantai ini hanya membaca halaman pertama. Untuk membaca semua halaman dari satu set gambar, gunakan langkah OCR semua halaman, bukan adaptor gambar pertama.",
    convertedNote: "Masukan dikonversi otomatis antara teks dan data JSON untuk langkah ini.",
    multiImageNote: "Kompresi dilewati untuk beberapa gambar (kompresi memproses satu gambar dalam satu waktu). Semua gambar tetap digabungkan menjadi satu PDF.",
    incompatibleNote: "Langkah ini tidak dapat menggunakan keluaran langkah sebelumnya.",
    finalOutput: "Hasil akhir",
    chars: "karakter",
    pages: "halaman",
    statusBlocked: "Terblokir",
    incompatibleDetail: "Langkah ini membutuhkan {expected}, tetapi menerima {actual}.",
    insertBridge: "Sisipkan langkah adaptor",
    runWarning: "Perbaiki langkah yang tidak kompatibel sebelum menjalankan.",
    duplicate: "Duplikat",
    rerunFromHere: "Jalankan ulang dari sini",
    retryFromHere: "Coba lagi dari sini",
    undo: "Urungkan",
    redo: "Ulangi",
    summaryLabel: "Ringkasan eksekusi",
    stepsWord: "langkah",
    totalTime: "Total waktu",
    limitExceeded: "Masukan ({size}) melebihi batas langkah ini ({limit}).",
    kindImage: "Gambar",
    kindImages: "Kumpulan gambar",
    kindPdf: "PDF",
    kindAudio: "Audio",
    kindHtml: "HTML",
    batchLabel: "Jalankan batch",
    batchHint: "Beberapa berkas dipilih. Langkah yang sama dijalankan pada setiap berkas secara terpisah, dan hasilnya dapat diunduh bersama dalam satu berkas ZIP.",
    runBatch: "Jalankan untuk setiap berkas",
    batchDownloadZip: "Unduh semua sebagai ZIP",
    batchRetryFailed: "Coba lagi berkas yang gagal",
    statusSkipped: "Dilewati",
    statusCancelled: "Dibatalkan",
    batchSummary: "{done} dari {total} berkas selesai",
  },
};

export interface PrivacyDataRow {
  category: string;
  where: string;
  retention: string;
}

export interface PrivacyDataOriginNote {
  toolId: string;
  note: string;
}

export interface PrivacyDataContent {
  description: string;
  intro: string[];
  thisDeviceHeading: string;
  loadingLabel: string;
  estimateLabel: string;
  estimateUnavailable: string;
  localHeading: string;
  groupToolState: string;
  groupWorkspace: string;
  groupSearchMisses: string;
  groupOther: string;
  sessionHeading: string;
  sessionNote: string;
  emptyLabel: string;
  emptyAllLabel: string;
  deleteLabel: string;
  confirmDeleteLabel: string;
  exportLabel: string;
  clearAllLabel: string;
  confirmClearAllLabel: string;
  clearedLabel: string;
  clearScopeNote: string;
  indexedDbHeading: string;
  indexedDbNote: string;
  indexedDbUnsupported: string;
  cacheHeading: string;
  cacheNote: string;
  cacheEntriesLabel: string;
  classificationHeading: string;
  classificationIntro: string;
  tableCategory: string;
  tableWhere: string;
  tableRetention: string;
  rows: PrivacyDataRow[];
  neverHeading: string;
  neverItems: string[];
  otherOriginsHeading: string;
  otherOriginsIntro: string;
  otherOrigins: PrivacyDataOriginNote[];
}

export const privacyDataContent: Record<Locale, PrivacyDataContent> = {
  en: {
    description:
      "See and manage the data Yunedia Tools stores in this browser for tools.yunedia.com: what is stored, how much space it takes, and how to export or delete it.",
    intro: [
      "This page measures, live in your browser, what is stored for tools.yunedia.com — the portal's own web address (its origin). The inventory is computed on your device and is never sent to us.",
      "Browser storage is separated per origin, so this page cannot see or delete data that tools saved under their own subdomains (for example memo.yunedia.com). The last section of this page links to the tools that hold that data.",
    ],
    thisDeviceHeading: "Stored for this origin",
    loadingLabel: "Reading this browser's storage…",
    estimateLabel: "Storage used by this origin (browser estimate): {usage} of {quota}",
    estimateUnavailable: "This browser does not report a storage estimate.",
    localHeading: "Local storage",
    groupToolState: "Tool settings and work in progress",
    groupWorkspace: "Workspace data (favorites, recently opened, memo, to-dos, saved workflows)",
    groupSearchMisses: "Searches that returned no results",
    groupOther: "Other entries",
    sessionHeading: "Session storage",
    sessionNote: "Session storage is erased by the browser when the tab closes.",
    emptyLabel: "Nothing stored.",
    emptyAllLabel:
      "Nothing is stored for this origin right now. Tools that save settings or work on tools.yunedia.com will add entries here.",
    deleteLabel: "Delete",
    confirmDeleteLabel: "Click again to confirm",
    exportLabel: "Export local storage as JSON",
    clearAllLabel: "Delete all data for this origin",
    confirmClearAllLabel: "Click again to delete everything",
    clearedLabel: "Deleted. The lists below have been refreshed.",
    clearScopeNote: "\"Delete everything\" removes this origin's local storage, session storage, IndexedDB databases and caches, and also deletes the two shared cookies (\"yunedia-tools-prefs\" and \"yunedia-tools-recents\"), which resets the language, theme and recently used list on every Yunedia Tools subdomain. It cannot delete data stored under other tool subdomains — see the last section of this page. If your browser does not let this page list IndexedDB databases, some databases may remain; clearing the site's data in your browser removes everything.",
    indexedDbHeading: "IndexedDB databases",
    indexedDbNote:
      "Databases held on this origin. Deleting one removes the records stored in it.",
    indexedDbUnsupported:
      "This browser does not let pages list their IndexedDB databases, so they cannot be shown here. Clearing the site's data in your browser still removes them.",
    cacheHeading: "Cached files (Cache Storage)",
    cacheNote:
      "Caches held on this origin — for example the on-device AI model files the Workflow Studio downloads to transcribe audio. Deleting a cache removes only those files; they are downloaded again on next use.",
    cacheEntriesLabel: "{count} files",
    classificationHeading: "What data exists, and where it lives",
    classificationIntro:
      "Yunedia Tools is built so that almost everything stays on your device. The table below lists every category of data the platform creates, where it is kept, and how long it is kept.",
    tableCategory: "Data",
    tableWhere: "Where it is kept",
    tableRetention: "How long it is kept",
    rows: [
      {
        category: "Tool settings and work in progress",
        where:
          "On your device only — in localStorage, sessionStorage or IndexedDB on each tool's own subdomain (for example clock.yunedia.com or calc.yunedia.com)",
        retention:
          "Until you delete it or clear the site's data. Session storage disappears when the tab closes.",
      },
      {
        category:
          "Portal workspace data: favorites, recently opened tools, the workspace memo and to-dos, saved workflow definitions",
        where: "On your device only — in localStorage on tools.yunedia.com",
        retention: "Until you delete it in the list above or clear the site's data.",
      },
      {
        category: "Language and theme settings",
        where:
          "A first-party cookie named \"yunedia-tools-prefs\", shared across *.yunedia.com; the theme is also kept in localStorage as a fallback",
        retention: "The cookie is kept for 1 year and holds only the two settings you picked.",
      },
      {
        category: "Recently used tools",
        where:
          "A first-party cookie named \"yunedia-tools-recents\", shared across *.yunedia.com",
        retention: "Kept for 30 days. It holds only tool IDs (up to 8) — never your input.",
      },
      {
        category: "Searches that returned no results",
        where: "On your device only — in localStorage on tools.yunedia.com (key \"yt-search-misses\")",
        retention:
          "Up to 50 queries, newest first. Never sent anywhere; it exists only so failed searches can be inspected on the device itself.",
      },
      {
        category: "Downloaded AI model files",
        where:
          "In Cache Storage (\"transformers-cache\") on the AI tools' subdomains — and on tools.yunedia.com when the Workflow Studio runs a model OCR language data is likewise cached on your device, in IndexedDB (database \"keyval-store\"), on the image and portal origins.",
        retention:
          "Until you delete the cache (on the AI tools pages, or above for this origin) or clear the site's data.",
      },
      {
        category: "Schedule events you create",
        where:
          "On our server, in a Cloudflare Durable Object: the event title, the time slots, and respondents' names and answers",
        retention: "Automatically deleted 90 days after the event is created.",
      },
      {
        category: "Share rooms: file, camera, location and chat",
        where:
          "Room data is held in a Cloudflare Durable Object. Files, camera video and location move directly between browsers over WebRTC and are not stored on the server; chat messages pass through the server, and only the last 100 are kept in the room",
        retention:
          "File rooms expire after 30 minutes, camera and location rooms after 15–60 minutes, and chat rooms after 15 minutes to 24 hours (chosen when the room is created). Everything in a room is deleted when it expires.",
      },
      {
        category: "Rate-limit counters (abuse prevention)",
        where: "On our server, in a Cloudflare Durable Object: one counter per day, keyed by a salted SHA-256 hash of your IP address. Your raw IP address is never stored or logged.",
        retention: "Counts exist only for the current UTC day and are deleted when the next day begins. They exist only to cap how many schedule events and share rooms can be created, so one automated client cannot exhaust the service for everyone.",
      },
      {
        category: "Queries sent to third-party lookup services",
        where: "Only when you run those tools: the DOI lookup sends the DOI you enter to Crossref (api.crossref.org), and the map's place search sends your search text to OpenStreetMap's Nominatim service; map images load from OpenStreetMap's tile servers (tile.openstreetmap.org).",
        retention: "A query is sent only to answer your lookup, never in the background. Those services are run by third parties, so their own policies govern any logs they keep.",
      },
      {
        category: "Model and engine files downloaded by on-device tools",
        where: "Downloaded directly by your browser from the publisher's CDN when you first use a tool: AI models from Hugging Face, OCR engine and language files from jsDelivr (cdn.jsdelivr.net), and background-removal assets from staticimgly.com.",
        retention: "The downloads carry none of your input. The files are then cached on your device — see the downloaded AI model files row above — until you delete the cache.",
      },
      {
        category: "Speech recognition (speech-to-text on the sensors tools)",
        where: "That tool uses your browser's Web Speech API. In Chrome and Edge, recognition runs on the browser maker's servers, so your audio is sent there (for Chrome, to Google) — not to us.",
        retention: "This site receives only the finished text and never stores or uploads your audio. The tool's own page states this before you start.",
      },
      {
        category: "Pages fetched by the HTTP check and SEO tools",
        where: "When you enter an address in those tools, your browser connects to that address directly, exactly as if you had visited it: the site you name receives your request and sees your IP address.",
        retention: "The result is shown only in your browser; nothing about the fetch is stored by us or sent to us.",
      },
    ],
    neverHeading: "What we never collect",
    neverItems: [
      "Accounts: Yunedia Tools has no sign-up, so we hold no names, email addresses or passwords for it.",
      "Your tool inputs are never uploaded for storage or analysis, and are never used for advertising. The only data held on our server is what you explicitly create in a schedule event or a share room (see the table above).",
      "No cross-site tracking, no device fingerprinting, and no sale or sharing of personal data.",
      "Camera images and location data are never saved anywhere. Recordings exist only when you record and save them yourself in the recorder tool, and they stay on your device.",
    ],
    otherOriginsHeading: "Data stored on other tool subdomains",
    otherOriginsIntro:
      "Each tool subdomain keeps its own storage, which this page cannot read or erase. Open the tool to view or delete its data there, or clear that subdomain's site data in your browser. Every other tool likewise keeps its own settings on its own subdomain.",
    otherOrigins: [
      { toolId: "memo", note: "Memos, checklists and counters, in IndexedDB (database \"yunedia-notes\")." },
      { toolId: "flashcards", note: "Flashcard decks and review progress, in IndexedDB (database \"yunedia-study\")." },
      { toolId: "closet", note: "Closet items and their photos, in IndexedDB (database \"yunedia-closet\")." },
      { toolId: "asset-tracker", note: "Asset records, in IndexedDB (database \"yunedia-finance\")." },
      { toolId: "map", note: "Saved places, in IndexedDB (database \"yunedia-map\")." },
      { toolId: "audio-recorder", note: "Recordings you saved, in IndexedDB (database \"yunedia-sensors\")." },
      { toolId: "paint", note: "Canvas snapshots and history, in IndexedDB." },
      { toolId: "image-tools", note: "Images you explicitly saved, in IndexedDB." },
      { toolId: "ai-transcription", note: "Downloaded AI model files, in Cache Storage — the model section on that page can delete them." },
      { toolId: "image-ocr", note: "Downloaded OCR language data, in IndexedDB (database \"keyval-store\"). Recognition results and images are not saved." },
      { toolId: "step-counter", note: "Estimated daily step counts, in localStorage — one entry per day; entries older than 30 days are removed automatically." },
    ],
  },
  ja: {
    description:
      "Yunedia Toolsがこのブラウザの tools.yunedia.com 用に保存しているデータを確認・管理するページ。何が保存され、どれだけの容量を使い、どう書き出し・削除できるかを示す。",
    intro: [
      "このページは、ポータル自身のWebアドレス（オリジン）である tools.yunedia.com 用に保存されている内容を、あなたのブラウザ内でその場で計測して表示する。この一覧がサーバーへ送信されることはない。",
      "ブラウザのストレージはオリジンごとに分かれているため、ツールが自サブドメイン（例： memo.yunedia.com）に保存したデータはこのページでは見えず、削除もできない。そのデータを保持するツールへのリンクは、このページの最後のセクションにまとめている。",
    ],
    thisDeviceHeading: "このオリジンに保存されているもの",
    loadingLabel: "ブラウザのストレージを読み取り中…",
    estimateLabel: "このオリジンのストレージ使用量（ブラウザの推定）： {quota} 中 {usage}",
    estimateUnavailable: "このブラウザはストレージ使用量の推定を報告しない。",
    localHeading: "ローカルストレージ",
    groupToolState: "ツールの設定と作業中の内容",
    groupWorkspace: "ワークスペースのデータ（お気に入り、最近開いたもの、メモ、ToDo、保存済みワークフロー）",
    groupSearchMisses: "結果が見つからなかった検索",
    groupOther: "その他のエントリ",
    sessionHeading: "セッションストレージ",
    sessionNote: "セッションストレージは、タブを閉じるとブラウザが消去する。",
    emptyLabel: "保存されているものはない。",
    emptyAllLabel:
      "現在、このオリジンには何も保存されていない。tools.yunedia.com 上で設定や作業内容を保存するツールを使うと、ここに表示される。",
    deleteLabel: "削除",
    confirmDeleteLabel: "もう一度押すと削除します",
    exportLabel: "ローカルストレージをJSONで書き出す",
    clearAllLabel: "このオリジンのデータをすべて削除",
    confirmClearAllLabel: "もう一度押すとすべて削除します",
    clearedLabel: "削除した。下の一覧は更新済み。",
    clearScopeNote: "「すべて削除」では、このオリジンのローカルストレージ、セッションストレージ、IndexedDBデータベース、キャッシュに加えて、共有Cookie2件（「yunedia-tools-prefs」と「yunedia-tools-recents」）も削除する。共有Cookieを消すと、すべてのサブドメインで言語・テーマ・最近使ったツールがリセットされる。他のツール用サブドメインに保存されたデータは削除できない（このページの最後のセクションを参照）。ブラウザがIndexedDBデータベースの一覧取得を許可しない場合、一部のデータベースが残ることがある。確実に消すにはブラウザのサイトデータを消去すること。",
    indexedDbHeading: "IndexedDBデータベース",
    indexedDbNote: "このオリジンに保持されているデータベース。削除すると、その中の記録も消える。",
    indexedDbUnsupported:
      "このブラウザではページがIndexedDBデータベースの一覧を取得できないため、ここには表示できない。ブラウザのサイトデータを消去すれば、それらも削除される。",
    cacheHeading: "キャッシュ済みファイル（Cache Storage）",
    cacheNote:
      "このオリジンに保持されているキャッシュ。たとえば、ワークフロースタジオが音声の文字起こしのためにダウンロードするオンデバイスAIのモデルファイル。キャッシュを削除しても消えるのはそのファイルだけで、次回利用時に再ダウンロードされる。",
    cacheEntriesLabel: "{count} ファイル",
    classificationHeading: "どんなデータがあり、どこに保存されるか",
    classificationIntro:
      "Yunedia Toolsは、ほぼすべてのデータをあなたの端末内にとどめる設計になっている。以下の表は、このプラットフォームが作るデータの種類ごとに、保存場所と保持期間をまとめたもの。",
    tableCategory: "データ",
    tableWhere: "保存場所",
    tableRetention: "保持期間",
    rows: [
      {
        category: "ツールの設定と作業中の内容",
        where:
          "あなたの端末内のみ。各ツール自身のサブドメイン（例： clock.yunedia.com、calc.yunedia.com）の localStorage、sessionStorage、IndexedDB",
        retention:
          "あなたが削除するか、ブラウザのサイトデータを消去するまで。セッションストレージはタブを閉じると消える。",
      },
      {
        category:
          "ポータルのワークスペースデータ： お気に入り、最近開いたツール、ワークスペースのメモとToDo、保存したワークフロー定義",
        where: "あなたの端末内のみ。tools.yunedia.com の localStorage",
        retention: "上の一覧で削除するか、ブラウザのサイトデータを消去するまで。",
      },
      {
        category: "言語とテーマの設定",
        where:
          "「yunedia-tools-prefs」というファーストパーティCookie（*.yunedia.com 全体で共有）。テーマは予備として localStorage にも保持される",
        retention: "Cookieの保持期間は1年。保存されるのはあなたが選んだ2つの設定だけ。",
      },
      {
        category: "最近使ったツール",
        where: "「yunedia-tools-recents」というファーストパーティCookie（*.yunedia.com 全体で共有）",
        retention: "保持期間は30日。保存されるのはツールID（最大8件）だけで、入力内容は含まれない。",
      },
      {
        category: "結果が見つからなかった検索",
        where: "あなたの端末内のみ。tools.yunedia.com の localStorage（キー「yt-search-misses」）",
        retention:
          "最大50件、新しい順。どこにも送信されず、見つからなかった検索を端末上で確認するためだけに保持される。",
      },
      {
        category: "ダウンロード済みのAIモデルファイル",
        where:
          "AIツールのサブドメインの Cache Storage（「transformers-cache」）。ワークフロースタジオがモデルを実行した場合は tools.yunedia.com にも作られる OCRの言語データも同様に、画像ツールとポータルのオリジンでIndexedDB（データベース「keyval-store」）にキャッシュされる。",
        retention:
          "AIツールのページ（このオリジン分は上のセクション）でキャッシュを削除するか、ブラウザのサイトデータを消去するまで。",
      },
      {
        category: "あなたが作成した日程調整イベント",
        where:
          "当方のサーバー（Cloudflare Durable Object）： イベント名、候補日時、回答者の名前と回答",
        retention: "イベント作成から90日後に自動で削除される。",
      },
      {
        category: "共有ルーム： ファイル、カメラ、位置情報、チャット",
        where:
          "ルームのデータは Cloudflare Durable Object に保持される。ファイル、カメラ映像、位置情報は WebRTC でブラウザ同士が直接やり取りし、サーバーには保存されない。チャットメッセージはサーバーを中継し、ルーム内に保持されるのは直近100件まで",
        retention:
          "ファイル共有ルームは30分、カメラ・位置情報ルームは15〜60分、チャットルームは15分〜24時間（ルーム作成時に選択）で期限切れになり、ルーム内のデータはすべて削除される。",
      },
      {
        category: "作成回数の制限カウンタ（不正利用防止）",
        where: "当サイトのサーバー（Cloudflare Durable Object）内。IPアドレスにソルト付きSHA-256ハッシュを適用した値をキーに、1日分のカウンタを保持する。IPアドレスそのものが保存・記録されることはない。",
        retention: "カウンタは現在のUTC日の分だけが存在し、翌日になると削除される。日程調整イベントと共有ルームの作成回数を制限し、自動化されたクライアントがサービスを使い切らないようにするためだけに使う。",
      },
      {
        category: "外部の検索サービスへ送られるクエリ",
        where: "対象ツールを使うときだけ送られる。DOI検索は入力したDOIをCrossref（api.crossref.org）へ送り、地図の地名検索は検索文字列をOpenStreetMapのNominatimサービスへ送る。地図画像はOpenStreetMapのタイルサーバー（tile.openstreetmap.org）から読み込む。",
        retention: "クエリは検索への回答のためだけに送られ、裏側で送信されることはない。これらのサービスは第三者が運営しており、ログの扱いは各サービスの方針に従う。",
      },
      {
        category: "オンデバイスツールがダウンロードするモデル・エンジンのファイル",
        where: "ツールを初めて使うとき、ブラウザが発行元のCDNから直接ダウンロードする。AIモデルはHugging Face、OCRのエンジンと言語ファイルはjsDelivr（cdn.jsdelivr.net）、背景除去のアセットはstaticimgly.comから取得する。",
        retention: "ダウンロードにあなたの入力内容は含まれない。ファイルは端末内にキャッシュされ（上の「ダウンロード済みのAIモデルファイル」の行を参照）、キャッシュを削除するまで残る。",
      },
      {
        category: "音声認識（センサー系の音声テキスト化ツール）",
        where: "このツールはブラウザのWeb Speech APIを使う。ChromeとEdgeでは認識はブラウザ提供元のサーバーで行われるため、音声はそちらへ送られる（Chromeの場合はGoogle）。当サイトへは送られない。",
        retention: "当サイトが受け取るのは認識結果のテキストだけで、音声を保存・アップロードすることはない。この点はツール自身のページでも開始前に明示している。",
      },
      {
        category: "HTTPチェックとSEOツールが取得するページ",
        where: "これらのツールにアドレスを入力すると、ブラウザがそのアドレスへ直接接続する。あなたがそのサイトを訪れた場合とまったく同じで、指定したサイトがリクエストを受け取り、あなたのIPアドレスを見る。",
        retention: "結果はブラウザ内にだけ表示され、取得に関する情報が当サイトに保存・送信されることはない。",
      },
    ],
    neverHeading: "決して収集しないもの",
    neverItems: [
      "アカウント： Yunedia Toolsには登録機能がないため、氏名、メールアドレス、パスワードを当方が保持することはない。",
      "ツールへの入力内容が、保存や分析のためにアップロードされることは決してなく、広告にも使われない。当方のサーバーに保持されるのは、あなたが日程調整イベントや共有ルームで明示的に作成したデータだけ（上の表を参照）。",
      "サイトをまたぐ追跡、端末のフィンガープリンティング、個人データの販売や共有は行わない。",
      "カメラ画像と位置情報が保存されることは決してない。録音は、レコーダーツールであなた自身が録音して保存した場合にだけ存在し、端末内にとどまる。",
    ],
    otherOriginsHeading: "他のツール用サブドメインに保存されているデータ",
    otherOriginsIntro:
      "各ツールのサブドメインは独自のストレージを持ち、このページからは読み取りも消去もできない。データの確認や削除はツールを開いて行うか、ブラウザでそのサブドメインのサイトデータを消去すること。その他のツールも同様に、それぞれのサブドメインに自身の設定を保存している。",
    otherOrigins: [
      { toolId: "memo", note: "メモ、チェックリスト、カウンター。IndexedDB（データベース「yunedia-notes」）。" },
      { toolId: "flashcards", note: "暗記カードのデッキと復習の進捗。IndexedDB（データベース「yunedia-study」）。" },
      { toolId: "closet", note: "クローゼットのアイテムとその写真。IndexedDB（データベース「yunedia-closet」）。" },
      { toolId: "asset-tracker", note: "資産の記録。IndexedDB（データベース「yunedia-finance」）。" },
      { toolId: "map", note: "保存した地点。IndexedDB（データベース「yunedia-map」）。" },
      { toolId: "audio-recorder", note: "あなたが保存した録音。IndexedDB（データベース「yunedia-sensors」）。" },
      { toolId: "paint", note: "キャンバスのスナップショットと履歴。IndexedDB。" },
      { toolId: "image-tools", note: "あなたが明示的に保存した画像。IndexedDB。" },
      { toolId: "ai-transcription", note: "ダウンロード済みのAIモデルファイル。Cache Storage。そのページのモデルセクションから削除できる。" },
      { toolId: "image-ocr", note: "ダウンロードしたOCR言語データがIndexedDB（データベース「keyval-store」）に保存される。認識結果と画像は保存されない。" },
      { toolId: "step-counter", note: "推定歩数がlocalStorageに日ごとに保存される。30日より古いエントリは自動で削除される。" },
    ],
  },
  es: {
    description:
      "Consulta y gestiona los datos que Yunedia Tools guarda en este navegador para tools.yunedia.com: qué se almacena, cuánto espacio ocupa y cómo exportarlo o eliminarlo.",
    intro: [
      "Esta página mide, en directo en tu navegador, lo que está guardado para tools.yunedia.com, la dirección web del propio portal (su origen). El inventario se calcula en tu dispositivo y nunca se nos envía.",
      "El almacenamiento del navegador está separado por origen, por lo que esta página no puede ver ni eliminar los datos que las herramientas guardaron en sus propios subdominios (por ejemplo, memo.yunedia.com). La última sección de esta página enlaza a las herramientas que contienen esos datos.",
    ],
    thisDeviceHeading: "Guardado para este origen",
    loadingLabel: "Leyendo el almacenamiento de este navegador…",
    estimateLabel: "Almacenamiento usado por este origen (estimación del navegador): {usage} de {quota}",
    estimateUnavailable: "Este navegador no informa de una estimación de almacenamiento.",
    localHeading: "Almacenamiento local",
    groupToolState: "Ajustes de herramientas y trabajo en curso",
    groupWorkspace: "Datos del espacio de trabajo (favoritos, abiertos recientemente, nota, tareas, flujos guardados)",
    groupSearchMisses: "Búsquedas sin resultados",
    groupOther: "Otras entradas",
    sessionHeading: "Almacenamiento de sesión",
    sessionNote: "El navegador borra el almacenamiento de sesión al cerrar la pestaña.",
    emptyLabel: "No hay nada guardado.",
    emptyAllLabel:
      "Ahora mismo no hay nada guardado para este origen. Las herramientas que guarden ajustes o trabajo en tools.yunedia.com añadirán entradas aquí.",
    deleteLabel: "Eliminar",
    confirmDeleteLabel: "Haz clic de nuevo para confirmar",
    exportLabel: "Exportar el almacenamiento local como JSON",
    clearAllLabel: "Eliminar todos los datos de este origen",
    confirmClearAllLabel: "Haz clic de nuevo para eliminarlo todo",
    clearedLabel: "Eliminado. Las listas siguientes se han actualizado.",
    clearScopeNote: "«Eliminar todo» borra el almacenamiento local, el de sesión, las bases de datos IndexedDB y las cachés de este origen, y también elimina las dos cookies compartidas («yunedia-tools-prefs» y «yunedia-tools-recents»), lo que restablece el idioma, el tema y la lista de herramientas recientes en todos los subdominios de Yunedia Tools. No puede eliminar los datos guardados en otros subdominios de herramientas (consulta la última sección de esta página). Si tu navegador no permite que esta página enumere las bases de datos IndexedDB, algunas pueden permanecer; borrar los datos del sitio en tu navegador lo elimina todo.",
    indexedDbHeading: "Bases de datos IndexedDB",
    indexedDbNote:
      "Bases de datos de este origen. Al eliminar una, se borran los registros que contiene.",
    indexedDbUnsupported:
      "Este navegador no permite que las páginas enumeren sus bases de datos IndexedDB, por lo que no pueden mostrarse aquí. Borrar los datos del sitio en tu navegador las elimina igualmente.",
    cacheHeading: "Archivos en caché (Cache Storage)",
    cacheNote:
      "Cachés de este origen, por ejemplo los archivos de modelos de IA en el dispositivo que el Estudio de flujos descarga para transcribir audio. Eliminar una caché solo borra esos archivos; se descargan de nuevo en el próximo uso.",
    cacheEntriesLabel: "{count} archivos",
    classificationHeading: "Qué datos existen y dónde se guardan",
    classificationIntro:
      "Yunedia Tools está diseñado para que casi todo permanezca en tu dispositivo. La tabla siguiente enumera cada categoría de datos que crea la plataforma, dónde se guarda y durante cuánto tiempo.",
    tableCategory: "Datos",
    tableWhere: "Dónde se guardan",
    tableRetention: "Cuánto tiempo se conservan",
    rows: [
      {
        category: "Ajustes de herramientas y trabajo en curso",
        where:
          "Solo en tu dispositivo: en localStorage, sessionStorage o IndexedDB del subdominio propio de cada herramienta (por ejemplo, clock.yunedia.com o calc.yunedia.com)",
        retention:
          "Hasta que los elimines o borres los datos del sitio. El almacenamiento de sesión desaparece al cerrar la pestaña.",
      },
      {
        category:
          "Datos del espacio de trabajo del portal: favoritos, herramientas abiertas recientemente, la nota y las tareas del espacio de trabajo, definiciones de flujos guardadas",
        where: "Solo en tu dispositivo: en el localStorage de tools.yunedia.com",
        retention: "Hasta que los elimines en la lista anterior o borres los datos del sitio.",
      },
      {
        category: "Ajustes de idioma y tema",
        where:
          "Una cookie de origen propio llamada «yunedia-tools-prefs», compartida en *.yunedia.com; el tema también se guarda en localStorage como respaldo",
        retention: "La cookie se conserva 1 año y contiene solo los dos ajustes que elegiste.",
      },
      {
        category: "Herramientas usadas recientemente",
        where: "Una cookie de origen propio llamada «yunedia-tools-recents», compartida en *.yunedia.com",
        retention: "Se conserva 30 días. Contiene solo ID de herramientas (hasta 8), nunca tus datos de entrada.",
      },
      {
        category: "Búsquedas sin resultados",
        where: "Solo en tu dispositivo: en el localStorage de tools.yunedia.com (clave «yt-search-misses»)",
        retention:
          "Hasta 50 consultas, las más recientes primero. Nunca se envían a ningún sitio; existen solo para poder revisar las búsquedas fallidas en el propio dispositivo.",
      },
      {
        category: "Archivos de modelos de IA descargados",
        where:
          "En Cache Storage («transformers-cache») de los subdominios de las herramientas de IA, y en tools.yunedia.com cuando el Estudio de flujos ejecuta un modelo Los datos de idioma de OCR también se guardan en caché en tu dispositivo, en IndexedDB (base de datos «keyval-store»), en los orígenes de imagen y del portal.",
        retention:
          "Hasta que elimines la caché (en las páginas de las herramientas de IA, o arriba para este origen) o borres los datos del sitio.",
      },
      {
        category: "Eventos de programación que creas",
        where:
          "En nuestro servidor, en un Durable Object de Cloudflare: el título del evento, las franjas horarias y los nombres y respuestas de quienes responden",
        retention: "Se eliminan automáticamente 90 días después de crear el evento.",
      },
      {
        category: "Salas de compartición: archivos, cámara, ubicación y chat",
        where:
          "Los datos de la sala se guardan en un Durable Object de Cloudflare. Los archivos, el vídeo de la cámara y la ubicación se mueven directamente entre navegadores por WebRTC y no se almacenan en el servidor; los mensajes del chat pasan por el servidor y en la sala solo se conservan los últimos 100",
        retention:
          "Las salas de archivos caducan a los 30 minutos, las de cámara y ubicación a los 15–60 minutos, y las de chat entre 15 minutos y 24 horas (se elige al crear la sala). Todo lo que hay en una sala se elimina cuando caduca.",
      },
      {
        category: "Contadores de límite de creación (prevención de abusos)",
        where: "En nuestro servidor, en un Cloudflare Durable Object: un contador por día, indexado por un hash SHA-256 con sal de tu dirección IP. Tu dirección IP sin procesar nunca se almacena ni se registra.",
        retention: "Los conteos existen solo para el día UTC actual y se eliminan cuando comienza el día siguiente. Sirven únicamente para limitar cuántos eventos de programación y salas de compartición se pueden crear, de modo que un cliente automatizado no agote el servicio para todos.",
      },
      {
        category: "Consultas enviadas a servicios de búsqueda de terceros",
        where: "Solo cuando usas esas herramientas: la búsqueda por DOI envía el DOI que introduces a Crossref (api.crossref.org), y la búsqueda de lugares del mapa envía tu texto de búsqueda al servicio Nominatim de OpenStreetMap; las imágenes del mapa se cargan desde los servidores de teselas de OpenStreetMap (tile.openstreetmap.org).",
        retention: "La consulta se envía solo para responder a tu búsqueda, nunca en segundo plano. Esos servicios los gestionan terceros, por lo que sus propias políticas rigen los registros que conserven.",
      },
      {
        category: "Archivos de modelos y motores descargados por las herramientas en el dispositivo",
        where: "Tu navegador los descarga directamente desde el CDN del editor la primera vez que usas una herramienta: modelos de IA desde Hugging Face, el motor y los archivos de idioma de OCR desde jsDelivr (cdn.jsdelivr.net) y los recursos de eliminación de fondo desde staticimgly.com.",
        retention: "Las descargas no contienen nada de lo que introduces. Después, los archivos se guardan en caché en tu dispositivo — consulta la fila de archivos de modelos de IA descargados — hasta que elimines la caché.",
      },
      {
        category: "Reconocimiento de voz (herramienta de voz a texto de sensores)",
        where: "Esa herramienta usa la API Web Speech de tu navegador. En Chrome y Edge, el reconocimiento se ejecuta en los servidores del fabricante del navegador, por lo que tu audio se envía allí (en Chrome, a Google), no a nosotros.",
        retention: "Este sitio recibe solo el texto final y nunca almacena ni sube tu audio. La propia página de la herramienta lo indica antes de empezar.",
      },
      {
        category: "Páginas obtenidas por las herramientas de comprobación HTTP y SEO",
        where: "Cuando introduces una dirección en esas herramientas, tu navegador se conecta a esa dirección directamente, exactamente como si la hubieras visitado: el sitio que indicas recibe tu solicitud y ve tu dirección IP.",
        retention: "El resultado se muestra solo en tu navegador; nosotros no almacenamos ni recibimos nada sobre la obtención.",
      },
    ],
    neverHeading: "Lo que nunca recopilamos",
    neverItems: [
      "Cuentas: Yunedia Tools no tiene registro, así que no guardamos nombres, correos electrónicos ni contraseñas.",
      "Los datos que introduces en las herramientas nunca se suben para almacenarlos o analizarlos, y nunca se usan para publicidad. Los únicos datos en nuestro servidor son los que creas explícitamente en un evento de programación o una sala de compartición (consulta la tabla anterior).",
      "Sin rastreo entre sitios, sin huella digital del dispositivo y sin venta ni cesión de datos personales.",
      "Las imágenes de la cámara y los datos de ubicación nunca se guardan en ningún sitio. Las grabaciones solo existen si tú las grabas y guardas en la herramienta de grabación, y permanecen en tu dispositivo.",
    ],
    otherOriginsHeading: "Datos guardados en otros subdominios de herramientas",
    otherOriginsIntro:
      "Cada subdominio de herramienta tiene su propio almacenamiento, que esta página no puede leer ni borrar. Abre la herramienta para ver o eliminar sus datos allí, o borra los datos del sitio de ese subdominio en tu navegador. El resto de herramientas también guardan sus propios ajustes en su propio subdominio.",
    otherOrigins: [
      { toolId: "memo", note: "Notas, listas de verificación y contadores, en IndexedDB (base de datos «yunedia-notes»)." },
      { toolId: "flashcards", note: "Mazos de tarjetas y progreso de repaso, en IndexedDB (base de datos «yunedia-study»)." },
      { toolId: "closet", note: "Artículos del armario y sus fotos, en IndexedDB (base de datos «yunedia-closet»)." },
      { toolId: "asset-tracker", note: "Registros de activos, en IndexedDB (base de datos «yunedia-finance»)." },
      { toolId: "map", note: "Lugares guardados, en IndexedDB (base de datos «yunedia-map»)." },
      { toolId: "audio-recorder", note: "Grabaciones que guardaste, en IndexedDB (base de datos «yunedia-sensors»)." },
      { toolId: "paint", note: "Copias del lienzo e historial, en IndexedDB." },
      { toolId: "image-tools", note: "Imágenes que guardaste explícitamente, en IndexedDB." },
      { toolId: "ai-transcription", note: "Archivos de modelos de IA descargados, en Cache Storage; la sección de modelos de esa página puede eliminarlos." },
      { toolId: "image-ocr", note: "Datos de idioma de OCR descargados, en IndexedDB (base de datos «keyval-store»). Los resultados del reconocimiento y las imágenes no se guardan." },
      { toolId: "step-counter", note: "Recuentos diarios estimados de pasos, en localStorage: una entrada por día; las entradas de más de 30 días se eliminan automáticamente." },
    ],
  },
  fr: {
    description:
      "Consultez et gérez les données que Yunedia Tools enregistre dans ce navigateur pour tools.yunedia.com : ce qui est stocké, l'espace occupé et comment l'exporter ou le supprimer.",
    intro: [
      "Cette page mesure, en direct dans votre navigateur, ce qui est enregistré pour tools.yunedia.com — l'adresse web du portail lui-même (son origine). L'inventaire est calculé sur votre appareil et ne nous est jamais envoyé.",
      "Le stockage du navigateur est séparé par origine : cette page ne peut donc ni voir ni supprimer les données que les outils ont enregistrées sous leurs propres sous-domaines (par exemple memo.yunedia.com). La dernière section de cette page renvoie vers les outils qui détiennent ces données.",
    ],
    thisDeviceHeading: "Enregistré pour cette origine",
    loadingLabel: "Lecture du stockage de ce navigateur…",
    estimateLabel: "Stockage utilisé par cette origine (estimation du navigateur) : {usage} sur {quota}",
    estimateUnavailable: "Ce navigateur ne fournit pas d'estimation de stockage.",
    localHeading: "Stockage local",
    groupToolState: "Réglages des outils et travail en cours",
    groupWorkspace: "Données de l'espace de travail (favoris, ouverts récemment, mémo, tâches, flux enregistrés)",
    groupSearchMisses: "Recherches sans résultat",
    groupOther: "Autres entrées",
    sessionHeading: "Stockage de session",
    sessionNote: "Le stockage de session est effacé par le navigateur à la fermeture de l'onglet.",
    emptyLabel: "Rien n'est enregistré.",
    emptyAllLabel:
      "Rien n'est enregistré pour cette origine pour le moment. Les outils qui enregistrent des réglages ou du travail sur tools.yunedia.com ajouteront des entrées ici.",
    deleteLabel: "Supprimer",
    confirmDeleteLabel: "Cliquez à nouveau pour confirmer",
    exportLabel: "Exporter le stockage local en JSON",
    clearAllLabel: "Supprimer toutes les données de cette origine",
    confirmClearAllLabel: "Cliquez à nouveau pour tout supprimer",
    clearedLabel: "Supprimé. Les listes ci-dessous ont été actualisées.",
    clearScopeNote: "« Tout supprimer » efface le stockage local, le stockage de session, les bases IndexedDB et les caches de cette origine, et supprime aussi les deux cookies partagés (« yunedia-tools-prefs » et « yunedia-tools-recents »), ce qui réinitialise la langue, le thème et la liste des outils récents sur tous les sous-domaines Yunedia Tools. Cela ne peut pas supprimer les données stockées sur d'autres sous-domaines d'outils — voir la dernière section de cette page. Si votre navigateur ne permet pas à cette page de lister les bases IndexedDB, certaines bases peuvent subsister ; effacer les données du site dans votre navigateur supprime tout.",
    indexedDbHeading: "Bases de données IndexedDB",
    indexedDbNote:
      "Bases de données détenues sur cette origine. En supprimer une efface les enregistrements qu'elle contient.",
    indexedDbUnsupported:
      "Ce navigateur ne permet pas aux pages de lister leurs bases de données IndexedDB ; elles ne peuvent donc pas être affichées ici. Effacer les données du site dans votre navigateur les supprime tout de même.",
    cacheHeading: "Fichiers en cache (Cache Storage)",
    cacheNote:
      "Caches détenus sur cette origine — par exemple les fichiers de modèles d'IA sur l'appareil que le Studio de flux télécharge pour transcrire l'audio. Supprimer un cache ne retire que ces fichiers ; ils sont téléchargés à nouveau lors de la prochaine utilisation.",
    cacheEntriesLabel: "{count} fichiers",
    classificationHeading: "Quelles données existent, et où elles vivent",
    classificationIntro:
      "Yunedia Tools est conçu pour que presque tout reste sur votre appareil. Le tableau ci-dessous liste chaque catégorie de données créée par la plateforme, où elle est conservée et combien de temps.",
    tableCategory: "Données",
    tableWhere: "Où elles sont conservées",
    tableRetention: "Durée de conservation",
    rows: [
      {
        category: "Réglages des outils et travail en cours",
        where:
          "Sur votre appareil uniquement — dans localStorage, sessionStorage ou IndexedDB, sur le sous-domaine propre à chaque outil (par exemple clock.yunedia.com ou calc.yunedia.com)",
        retention:
          "Jusqu'à ce que vous les supprimiez ou effaciez les données du site. Le stockage de session disparaît à la fermeture de l'onglet.",
      },
      {
        category:
          "Données de l'espace de travail du portail : favoris, outils ouverts récemment, mémo et tâches de l'espace de travail, définitions de flux enregistrées",
        where: "Sur votre appareil uniquement — dans le localStorage de tools.yunedia.com",
        retention: "Jusqu'à ce que vous les supprimiez dans la liste ci-dessus ou effaciez les données du site.",
      },
      {
        category: "Réglages de langue et de thème",
        where:
          "Un cookie de première partie nommé « yunedia-tools-prefs », partagé sur *.yunedia.com ; le thème est aussi conservé dans localStorage en secours",
        retention: "Le cookie est conservé 1 an et ne contient que les deux réglages que vous avez choisis.",
      },
      {
        category: "Outils récemment utilisés",
        where: "Un cookie de première partie nommé « yunedia-tools-recents », partagé sur *.yunedia.com",
        retention: "Conservé 30 jours. Il ne contient que des identifiants d'outils (8 au maximum) — jamais vos saisies.",
      },
      {
        category: "Recherches sans résultat",
        where: "Sur votre appareil uniquement — dans le localStorage de tools.yunedia.com (clé « yt-search-misses »)",
        retention:
          "Jusqu'à 50 requêtes, les plus récentes d'abord. Jamais envoyées nulle part ; elles existent uniquement pour pouvoir examiner les recherches infructueuses sur l'appareil lui-même.",
      },
      {
        category: "Fichiers de modèles d'IA téléchargés",
        where:
          "Dans Cache Storage (« transformers-cache ») sur les sous-domaines des outils d'IA — et sur tools.yunedia.com lorsque le Studio de flux exécute un modèle Les données de langue OCR sont également mises en cache sur votre appareil, dans IndexedDB (base « keyval-store »), sur les origines image et portail.",
        retention:
          "Jusqu'à ce que vous supprimiez le cache (sur les pages des outils d'IA, ou ci-dessus pour cette origine) ou effaciez les données du site.",
      },
      {
        category: "Événements de planification que vous créez",
        where:
          "Sur notre serveur, dans un Durable Object de Cloudflare : le titre de l'événement, les créneaux horaires, ainsi que les noms et réponses des participants",
        retention: "Supprimés automatiquement 90 jours après la création de l'événement.",
      },
      {
        category: "Salons de partage : fichiers, caméra, localisation et chat",
        where:
          "Les données du salon sont conservées dans un Durable Object de Cloudflare. Les fichiers, la vidéo de la caméra et la localisation circulent directement entre navigateurs via WebRTC et ne sont pas stockés sur le serveur ; les messages du chat transitent par le serveur et seuls les 100 derniers sont conservés dans le salon",
        retention:
          "Les salons de fichiers expirent après 30 minutes, ceux de caméra et de localisation après 15 à 60 minutes, et ceux de chat après 15 minutes à 24 heures (choisi à la création du salon). Tout le contenu d'un salon est supprimé à son expiration.",
      },
      {
        category: "Compteurs de limitation de création (prévention des abus)",
        where: "Sur notre serveur, dans un Cloudflare Durable Object : un compteur par jour, indexé par un hachage SHA-256 salé de votre adresse IP. Votre adresse IP brute n'est jamais stockée ni journalisée.",
        retention: "Les compteurs n'existent que pour le jour UTC en cours et sont supprimés au début du jour suivant. Ils servent uniquement à plafonner le nombre d'événements de planification et de salons de partage créables, afin qu'un client automatisé ne puisse pas épuiser le service pour tout le monde.",
      },
      {
        category: "Requêtes envoyées à des services de recherche tiers",
        where: "Uniquement lorsque vous utilisez ces outils : la recherche par DOI envoie le DOI saisi à Crossref (api.crossref.org), et la recherche de lieux de la carte envoie votre texte au service Nominatim d'OpenStreetMap ; les images de la carte se chargent depuis les serveurs de tuiles d'OpenStreetMap (tile.openstreetmap.org).",
        retention: "La requête n'est envoyée que pour répondre à votre recherche, jamais en arrière-plan. Ces services sont exploités par des tiers ; leurs propres politiques régissent les journaux qu'ils conservent.",
      },
      {
        category: "Fichiers de modèles et de moteurs téléchargés par les outils sur l'appareil",
        where: "Téléchargés directement par votre navigateur depuis le CDN de l'éditeur lors de la première utilisation d'un outil : modèles d'IA depuis Hugging Face, moteur et fichiers de langue OCR depuis jsDelivr (cdn.jsdelivr.net), et ressources de suppression d'arrière-plan depuis staticimgly.com.",
        retention: "Les téléchargements ne contiennent aucune de vos saisies. Les fichiers sont ensuite mis en cache sur votre appareil — voir la ligne des fichiers de modèles d'IA téléchargés ci-dessus — jusqu'à suppression du cache.",
      },
      {
        category: "Reconnaissance vocale (outil de dictée des capteurs)",
        where: "Cet outil utilise l'API Web Speech de votre navigateur. Dans Chrome et Edge, la reconnaissance s'exécute sur les serveurs du fabricant du navigateur : votre audio y est donc envoyé (pour Chrome, à Google) — pas à nous.",
        retention: "Ce site ne reçoit que le texte final et n'enregistre ni ne téléverse jamais votre audio. La page de l'outil l'indique avant de commencer.",
      },
      {
        category: "Pages récupérées par les outils de vérification HTTP et SEO",
        where: "Lorsque vous saisissez une adresse dans ces outils, votre navigateur s'y connecte directement, exactement comme si vous l'aviez visitée : le site que vous désignez reçoit votre requête et voit votre adresse IP.",
        retention: "Le résultat s'affiche uniquement dans votre navigateur ; rien concernant la récupération n'est stocké chez nous ni ne nous est envoyé.",
      },
    ],
    neverHeading: "Ce que nous ne collectons jamais",
    neverItems: [
      "Comptes : Yunedia Tools n'a pas d'inscription ; nous ne détenons donc ni noms, ni adresses e-mail, ni mots de passe.",
      "Vos saisies dans les outils ne sont jamais envoyées pour stockage ou analyse, et ne sont jamais utilisées pour la publicité. Les seules données sur notre serveur sont celles que vous créez explicitement dans un événement de planification ou un salon de partage (voir le tableau ci-dessus).",
      "Aucun suivi entre sites, aucune empreinte de l'appareil, et aucune vente ni partage de données personnelles.",
      "Les images de la caméra et les données de localisation ne sont jamais enregistrées nulle part. Les enregistrements n'existent que si vous les réalisez et les enregistrez vous-même dans l'outil d'enregistrement, et ils restent sur votre appareil.",
    ],
    otherOriginsHeading: "Données enregistrées sur d'autres sous-domaines d'outils",
    otherOriginsIntro:
      "Chaque sous-domaine d'outil possède son propre stockage, que cette page ne peut ni lire ni effacer. Ouvrez l'outil pour y voir ou supprimer ses données, ou effacez les données de site de ce sous-domaine dans votre navigateur. Tous les autres outils conservent également leurs propres réglages sur leur propre sous-domaine.",
    otherOrigins: [
      { toolId: "memo", note: "Mémos, listes et compteurs, dans IndexedDB (base « yunedia-notes »)." },
      { toolId: "flashcards", note: "Jeux de cartes et progression des révisions, dans IndexedDB (base « yunedia-study »)." },
      { toolId: "closet", note: "Articles du dressing et leurs photos, dans IndexedDB (base « yunedia-closet »)." },
      { toolId: "asset-tracker", note: "Registres d'actifs, dans IndexedDB (base « yunedia-finance »)." },
      { toolId: "map", note: "Lieux enregistrés, dans IndexedDB (base « yunedia-map »)." },
      { toolId: "audio-recorder", note: "Enregistrements que vous avez sauvegardés, dans IndexedDB (base « yunedia-sensors »)." },
      { toolId: "paint", note: "Instantanés du canevas et historique, dans IndexedDB." },
      { toolId: "image-tools", note: "Images que vous avez explicitement enregistrées, dans IndexedDB." },
      { toolId: "ai-transcription", note: "Fichiers de modèles d'IA téléchargés, dans Cache Storage — la section modèle de cette page peut les supprimer." },
      { toolId: "image-ocr", note: "Données de langue OCR téléchargées, dans IndexedDB (base « keyval-store »). Les résultats de reconnaissance et les images ne sont pas enregistrés." },
      { toolId: "step-counter", note: "Nombre de pas quotidien estimé, dans le stockage local : une entrée par jour ; les entrées de plus de 30 jours sont supprimées automatiquement." },
    ],
  },
  de: {
    description:
      "Sehen und verwalten Sie die Daten, die Yunedia Tools in diesem Browser für tools.yunedia.com speichert: was gespeichert ist, wie viel Platz es belegt und wie Sie es exportieren oder löschen.",
    intro: [
      "Diese Seite misst live in Ihrem Browser, was für tools.yunedia.com gespeichert ist — die Webadresse des Portals selbst (sein Origin). Die Übersicht wird auf Ihrem Gerät berechnet und niemals an uns gesendet.",
      "Der Browserspeicher ist pro Origin getrennt. Diese Seite kann daher Daten, die Tools unter ihren eigenen Subdomains gespeichert haben (zum Beispiel memo.yunedia.com), weder sehen noch löschen. Der letzte Abschnitt dieser Seite verlinkt auf die Tools, die diese Daten enthalten.",
    ],
    thisDeviceHeading: "Für diesen Origin gespeichert",
    loadingLabel: "Der Speicher dieses Browsers wird gelesen…",
    estimateLabel: "Von diesem Origin genutzter Speicher (Schätzung des Browsers): {usage} von {quota}",
    estimateUnavailable: "Dieser Browser meldet keine Speicherschätzung.",
    localHeading: "Lokaler Speicher (localStorage)",
    groupToolState: "Tool-Einstellungen und laufende Arbeit",
    groupWorkspace: "Workspace-Daten (Favoriten, zuletzt geöffnet, Memo, Aufgaben, gespeicherte Workflows)",
    groupSearchMisses: "Suchen ohne Treffer",
    groupOther: "Andere Einträge",
    sessionHeading: "Sitzungsspeicher (sessionStorage)",
    sessionNote: "Der Sitzungsspeicher wird vom Browser gelöscht, wenn der Tab geschlossen wird.",
    emptyLabel: "Nichts gespeichert.",
    emptyAllLabel:
      "Für diesen Origin ist derzeit nichts gespeichert. Tools, die auf tools.yunedia.com Einstellungen oder Arbeit speichern, fügen hier Einträge hinzu.",
    deleteLabel: "Löschen",
    confirmDeleteLabel: "Zum Bestätigen erneut klicken",
    exportLabel: "Lokalen Speicher als JSON exportieren",
    clearAllLabel: "Alle Daten für diesen Origin löschen",
    confirmClearAllLabel: "Erneut klicken, um alles zu löschen",
    clearedLabel: "Gelöscht. Die Listen unten wurden aktualisiert.",
    clearScopeNote: "„Alles löschen“ entfernt den Local Storage, Session Storage, die IndexedDB-Datenbanken und Caches dieser Origin und löscht außerdem die beiden gemeinsamen Cookies („yunedia-tools-prefs“ und „yunedia-tools-recents“). Dadurch werden Sprache, Theme und die Liste der zuletzt verwendeten Tools auf allen Yunedia-Tools-Subdomains zurückgesetzt. Daten auf anderen Tool-Subdomains können nicht gelöscht werden — siehe den letzten Abschnitt dieser Seite. Wenn Ihr Browser dieser Seite das Auflisten von IndexedDB-Datenbanken nicht erlaubt, können einzelne Datenbanken zurückbleiben; das Löschen der Website-Daten im Browser entfernt alles.",
    indexedDbHeading: "IndexedDB-Datenbanken",
    indexedDbNote:
      "Datenbanken auf diesem Origin. Beim Löschen einer Datenbank werden auch die darin gespeicherten Datensätze entfernt.",
    indexedDbUnsupported:
      "Dieser Browser erlaubt Seiten nicht, ihre IndexedDB-Datenbanken aufzulisten, daher können sie hier nicht angezeigt werden. Das Löschen der Website-Daten in Ihrem Browser entfernt sie trotzdem.",
    cacheHeading: "Zwischengespeicherte Dateien (Cache Storage)",
    cacheNote:
      "Caches auf diesem Origin — zum Beispiel die On-Device-KI-Modelldateien, die das Workflow-Studio zur Audiotranskription herunterlädt. Beim Löschen eines Caches werden nur diese Dateien entfernt; sie werden bei der nächsten Nutzung erneut heruntergeladen.",
    cacheEntriesLabel: "{count} Dateien",
    classificationHeading: "Welche Daten es gibt und wo sie liegen",
    classificationIntro:
      "Yunedia Tools ist so gebaut, dass fast alles auf Ihrem Gerät bleibt. Die folgende Tabelle listet jede Datenkategorie der Plattform auf, wo sie aufbewahrt wird und wie lange.",
    tableCategory: "Daten",
    tableWhere: "Aufbewahrungsort",
    tableRetention: "Aufbewahrungsdauer",
    rows: [
      {
        category: "Tool-Einstellungen und laufende Arbeit",
        where:
          "Nur auf Ihrem Gerät — in localStorage, sessionStorage oder IndexedDB auf der eigenen Subdomain jedes Tools (zum Beispiel clock.yunedia.com oder calc.yunedia.com)",
        retention:
          "Bis Sie sie löschen oder die Website-Daten löschen. Der Sitzungsspeicher verschwindet, wenn der Tab geschlossen wird.",
      },
      {
        category:
          "Workspace-Daten des Portals: Favoriten, zuletzt geöffnete Tools, Workspace-Memo und Aufgaben, gespeicherte Workflow-Definitionen",
        where: "Nur auf Ihrem Gerät — in localStorage auf tools.yunedia.com",
        retention: "Bis Sie sie in der Liste oben löschen oder die Website-Daten löschen.",
      },
      {
        category: "Sprach- und Theme-Einstellungen",
        where:
          "Ein First-Party-Cookie namens „yunedia-tools-prefs“, geteilt über *.yunedia.com; das Theme wird zusätzlich als Fallback in localStorage gehalten",
        retention: "Das Cookie wird 1 Jahr aufbewahrt und enthält nur die zwei von Ihnen gewählten Einstellungen.",
      },
      {
        category: "Zuletzt verwendete Tools",
        where: "Ein First-Party-Cookie namens „yunedia-tools-recents“, geteilt über *.yunedia.com",
        retention: "30 Tage aufbewahrt. Es enthält nur Tool-IDs (bis zu 8) — niemals Ihre Eingaben.",
      },
      {
        category: "Suchen ohne Treffer",
        where: "Nur auf Ihrem Gerät — in localStorage auf tools.yunedia.com (Schlüssel „yt-search-misses“)",
        retention:
          "Bis zu 50 Suchanfragen, neueste zuerst. Wird nirgendwohin gesendet; es existiert nur, damit fehlgeschlagene Suchen auf dem Gerät selbst geprüft werden können.",
      },
      {
        category: "Heruntergeladene KI-Modelldateien",
        where:
          "In Cache Storage („transformers-cache“) auf den Subdomains der KI-Tools — und auf tools.yunedia.com, wenn das Workflow-Studio ein Modell ausführt OCR-Sprachdaten werden ebenfalls auf Ihrem Gerät zwischengespeichert, in IndexedDB (Datenbank „keyval-store“), auf den Origins für Bild und Portal.",
        retention:
          "Bis Sie den Cache löschen (auf den Seiten der KI-Tools oder oben für diesen Origin) oder die Website-Daten löschen.",
      },
      {
        category: "Von Ihnen erstellte Termin-Events",
        where:
          "Auf unserem Server, in einem Cloudflare Durable Object: der Eventtitel, die Zeitfenster sowie Namen und Antworten der Teilnehmenden",
        retention: "Wird 90 Tage nach Erstellung des Events automatisch gelöscht.",
      },
      {
        category: "Freigaberäume: Datei, Kamera, Standort und Chat",
        where:
          "Die Raumdaten liegen in einem Cloudflare Durable Object. Dateien, Kameravideo und Standort bewegen sich per WebRTC direkt zwischen Browsern und werden nicht auf dem Server gespeichert; Chatnachrichten laufen über den Server, und im Raum werden nur die letzten 100 aufbewahrt",
        retention:
          "Dateiräume laufen nach 30 Minuten ab, Kamera- und Standorträume nach 15–60 Minuten und Chaträume nach 15 Minuten bis 24 Stunden (bei der Erstellung gewählt). Alles in einem Raum wird bei Ablauf gelöscht.",
      },
      {
        category: "Zähler zur Begrenzung von Erstellungen (Missbrauchsschutz)",
        where: "Auf unserem Server, in einem Cloudflare Durable Object: ein Zähler pro Tag, dessen Schlüssel ein gesalzener SHA-256-Hash Ihrer IP-Adresse ist. Ihre IP-Adresse selbst wird niemals gespeichert oder protokolliert.",
        retention: "Die Zähler existieren nur für den aktuellen UTC-Tag und werden gelöscht, sobald der nächste Tag beginnt. Sie dienen ausschließlich dazu, die Zahl erstellbarer Termin-Events und Freigaberäume zu begrenzen, damit ein automatisierter Client den Dienst nicht für alle anderen erschöpfen kann.",
      },
      {
        category: "Anfragen an Suchdienste von Drittanbietern",
        where: "Nur, wenn Sie diese Tools verwenden: Die DOI-Suche sendet die eingegebene DOI an Crossref (api.crossref.org), und die Ortssuche der Karte sendet Ihren Suchtext an den Nominatim-Dienst von OpenStreetMap; Kartenbilder werden von den Kachelservern von OpenStreetMap geladen (tile.openstreetmap.org).",
        retention: "Eine Anfrage wird nur zur Beantwortung Ihrer Suche gesendet, niemals im Hintergrund. Diese Dienste werden von Dritten betrieben; für deren Protokolle gelten deren eigene Richtlinien.",
      },
      {
        category: "Von On-Device-Tools heruntergeladene Modell- und Engine-Dateien",
        where: "Ihr Browser lädt sie bei der ersten Nutzung eines Tools direkt vom CDN des Herausgebers: KI-Modelle von Hugging Face, OCR-Engine und Sprachdateien von jsDelivr (cdn.jsdelivr.net) sowie Assets zur Hintergrundentfernung von staticimgly.com.",
        retention: "Die Downloads enthalten keine Ihrer Eingaben. Die Dateien werden danach auf Ihrem Gerät zwischengespeichert — siehe die Zeile zu heruntergeladenen KI-Modelldateien oben — bis Sie den Cache löschen.",
      },
      {
        category: "Spracherkennung (Sprache-zu-Text in den Sensor-Tools)",
        where: "Dieses Tool nutzt die Web Speech API Ihres Browsers. In Chrome und Edge läuft die Erkennung auf den Servern des Browserherstellers, Ihre Audiodaten werden also dorthin gesendet (bei Chrome an Google) — nicht an uns.",
        retention: "Diese Website erhält nur den fertigen Text und speichert oder überträgt Ihre Audiodaten niemals. Die Seite des Tools weist vor dem Start darauf hin.",
      },
      {
        category: "Von HTTP-Check- und SEO-Tools abgerufene Seiten",
        where: "Wenn Sie in diesen Tools eine Adresse eingeben, verbindet sich Ihr Browser direkt mit dieser Adresse, genau als hätten Sie sie besucht: Die von Ihnen angegebene Website erhält Ihre Anfrage und sieht Ihre IP-Adresse.",
        retention: "Das Ergebnis wird nur in Ihrem Browser angezeigt; über den Abruf wird bei uns nichts gespeichert oder an uns gesendet.",
      },
    ],
    neverHeading: "Was wir niemals erheben",
    neverItems: [
      "Konten: Yunedia Tools hat keine Registrierung, daher liegen bei uns keine Namen, E-Mail-Adressen oder Passwörter.",
      "Ihre Eingaben in Tools werden niemals zur Speicherung oder Analyse hochgeladen und niemals für Werbung verwendet. Die einzigen Daten auf unserem Server sind die, die Sie ausdrücklich in einem Termin-Event oder einem Freigaberaum erstellen (siehe Tabelle oben).",
      "Kein seitenübergreifendes Tracking, kein Geräte-Fingerprinting und kein Verkauf oder Teilen personenbezogener Daten.",
      "Kamerabilder und Standortdaten werden nirgendwo gespeichert. Aufnahmen existieren nur, wenn Sie sie im Recorder-Tool selbst aufnehmen und speichern, und sie bleiben auf Ihrem Gerät.",
    ],
    otherOriginsHeading: "Daten auf anderen Tool-Subdomains",
    otherOriginsIntro:
      "Jede Tool-Subdomain hat ihren eigenen Speicher, den diese Seite weder lesen noch löschen kann. Öffnen Sie das Tool, um seine Daten dort anzusehen oder zu löschen, oder löschen Sie die Website-Daten dieser Subdomain in Ihrem Browser. Jedes andere Tool bewahrt seine Einstellungen ebenfalls auf seiner eigenen Subdomain.",
    otherOrigins: [
      { toolId: "memo", note: "Memos, Checklisten und Zähler, in IndexedDB (Datenbank „yunedia-notes“)." },
      { toolId: "flashcards", note: "Karteikarten-Decks und Lernfortschritt, in IndexedDB (Datenbank „yunedia-study“)." },
      { toolId: "closet", note: "Kleidungsstücke und ihre Fotos, in IndexedDB (Datenbank „yunedia-closet“)." },
      { toolId: "asset-tracker", note: "Vermögensdatensätze, in IndexedDB (Datenbank „yunedia-finance“)." },
      { toolId: "map", note: "Gespeicherte Orte, in IndexedDB (Datenbank „yunedia-map“)." },
      { toolId: "audio-recorder", note: "Von Ihnen gespeicherte Aufnahmen, in IndexedDB (Datenbank „yunedia-sensors“)." },
      { toolId: "paint", note: "Canvas-Schnappschüsse und Verlauf, in IndexedDB." },
      { toolId: "image-tools", note: "Von Ihnen ausdrücklich gespeicherte Bilder, in IndexedDB." },
      { toolId: "ai-transcription", note: "Heruntergeladene KI-Modelldateien, in Cache Storage — der Modellbereich auf dieser Seite kann sie löschen." },
      { toolId: "image-ocr", note: "Heruntergeladene OCR-Sprachdaten, in IndexedDB (Datenbank „keyval-store“). Erkennungsergebnisse und Bilder werden nicht gespeichert." },
      { toolId: "step-counter", note: "Geschätzte tägliche Schrittzahlen, in localStorage — ein Eintrag pro Tag; Einträge, die älter als 30 Tage sind, werden automatisch entfernt." },
    ],
  },
  "pt-BR": {
    description:
      "Veja e gerencie os dados que o Yunedia Tools guarda neste navegador para tools.yunedia.com: o que é armazenado, quanto espaço ocupa e como exportar ou excluir.",
    intro: [
      "Esta página mede, ao vivo no seu navegador, o que está guardado para tools.yunedia.com — o endereço web do próprio portal (sua origem). O inventário é calculado no seu dispositivo e nunca é enviado para nós.",
      "O armazenamento do navegador é separado por origem, então esta página não pode ver nem excluir dados que as ferramentas salvaram em seus próprios subdomínios (por exemplo, memo.yunedia.com). A última seção desta página traz links para as ferramentas que contêm esses dados.",
    ],
    thisDeviceHeading: "Armazenado para esta origem",
    loadingLabel: "Lendo o armazenamento deste navegador…",
    estimateLabel: "Armazenamento usado por esta origem (estimativa do navegador): {usage} de {quota}",
    estimateUnavailable: "Este navegador não informa uma estimativa de armazenamento.",
    localHeading: "Armazenamento local",
    groupToolState: "Configurações das ferramentas e trabalho em andamento",
    groupWorkspace: "Dados do espaço de trabalho (favoritos, abertos recentemente, memorando, tarefas, fluxos salvos)",
    groupSearchMisses: "Pesquisas sem resultados",
    groupOther: "Outras entradas",
    sessionHeading: "Armazenamento de sessão",
    sessionNote: "O armazenamento de sessão é apagado pelo navegador quando a guia é fechada.",
    emptyLabel: "Nada armazenado.",
    emptyAllLabel:
      "Nada está armazenado para esta origem no momento. Ferramentas que salvam configurações ou trabalho em tools.yunedia.com adicionarão entradas aqui.",
    deleteLabel: "Excluir",
    confirmDeleteLabel: "Clique novamente para confirmar",
    exportLabel: "Exportar o armazenamento local como JSON",
    clearAllLabel: "Excluir todos os dados desta origem",
    confirmClearAllLabel: "Clique novamente para excluir tudo",
    clearedLabel: "Excluído. As listas abaixo foram atualizadas.",
    clearScopeNote: "“Excluir tudo” apaga o armazenamento local, o de sessão, os bancos de dados IndexedDB e os caches desta origem, e também exclui os dois cookies compartilhados (“yunedia-tools-prefs” e “yunedia-tools-recents”), o que redefine o idioma, o tema e a lista de ferramentas recentes em todos os subdomínios do Yunedia Tools. Não é possível excluir dados salvos em outros subdomínios de ferramentas — veja a última seção desta página. Se o seu navegador não permitir que esta página liste os bancos de dados IndexedDB, alguns podem permanecer; limpar os dados do site no navegador remove tudo.",
    indexedDbHeading: "Bancos de dados IndexedDB",
    indexedDbNote:
      "Bancos de dados mantidos nesta origem. Excluir um deles remove os registros guardados nele.",
    indexedDbUnsupported:
      "Este navegador não permite que as páginas listem seus bancos de dados IndexedDB, então eles não podem ser exibidos aqui. Limpar os dados do site no navegador ainda os remove.",
    cacheHeading: "Arquivos em cache (Cache Storage)",
    cacheNote:
      "Caches mantidos nesta origem — por exemplo, os arquivos de modelos de IA no dispositivo que o Estúdio de fluxos baixa para transcrever áudio. Excluir um cache remove apenas esses arquivos; eles são baixados novamente no próximo uso.",
    cacheEntriesLabel: "{count} arquivos",
    classificationHeading: "Quais dados existem e onde ficam",
    classificationIntro:
      "O Yunedia Tools foi feito para que quase tudo permaneça no seu dispositivo. A tabela abaixo lista cada categoria de dados que a plataforma cria, onde é guardada e por quanto tempo.",
    tableCategory: "Dados",
    tableWhere: "Onde ficam",
    tableRetention: "Por quanto tempo ficam",
    rows: [
      {
        category: "Configurações das ferramentas e trabalho em andamento",
        where:
          "Somente no seu dispositivo — em localStorage, sessionStorage ou IndexedDB no subdomínio próprio de cada ferramenta (por exemplo, clock.yunedia.com ou calc.yunedia.com)",
        retention:
          "Até você excluir ou limpar os dados do site. O armazenamento de sessão desaparece quando a guia é fechada.",
      },
      {
        category:
          "Dados do espaço de trabalho do portal: favoritos, ferramentas abertas recentemente, o memorando e as tarefas do espaço de trabalho, definições de fluxos salvas",
        where: "Somente no seu dispositivo — no localStorage de tools.yunedia.com",
        retention: "Até você excluir na lista acima ou limpar os dados do site.",
      },
      {
        category: "Configurações de idioma e tema",
        where:
          "Um cookie primário chamado “yunedia-tools-prefs”, compartilhado em *.yunedia.com; o tema também é mantido no localStorage como reserva",
        retention: "O cookie é mantido por 1 ano e contém apenas as duas configurações que você escolheu.",
      },
      {
        category: "Ferramentas usadas recentemente",
        where: "Um cookie primário chamado “yunedia-tools-recents”, compartilhado em *.yunedia.com",
        retention: "Mantido por 30 dias. Contém apenas IDs de ferramentas (até 8) — nunca o que você digitou.",
      },
      {
        category: "Pesquisas sem resultados",
        where: "Somente no seu dispositivo — no localStorage de tools.yunedia.com (chave “yt-search-misses”)",
        retention:
          "Até 50 pesquisas, as mais recentes primeiro. Nunca são enviadas a lugar nenhum; existem apenas para que pesquisas sem resultado possam ser inspecionadas no próprio dispositivo.",
      },
      {
        category: "Arquivos de modelos de IA baixados",
        where:
          "No Cache Storage (“transformers-cache”) dos subdomínios das ferramentas de IA — e em tools.yunedia.com quando o Estúdio de fluxos executa um modelo Os dados de idioma de OCR também são armazenados em cache no seu dispositivo, em IndexedDB (banco de dados “keyval-store”), nas origens de imagem e do portal.",
        retention:
          "Até você excluir o cache (nas páginas das ferramentas de IA, ou acima para esta origem) ou limpar os dados do site.",
      },
      {
        category: "Eventos de agendamento que você cria",
        where:
          "No nosso servidor, em um Durable Object da Cloudflare: o título do evento, os horários e os nomes e respostas de quem responde",
        retention: "Excluídos automaticamente 90 dias após a criação do evento.",
      },
      {
        category: "Salas de compartilhamento: arquivos, câmera, localização e chat",
        where:
          "Os dados da sala ficam em um Durable Object da Cloudflare. Arquivos, vídeo da câmera e localização se movem diretamente entre navegadores via WebRTC e não são armazenados no servidor; as mensagens do chat passam pelo servidor e apenas as últimas 100 são mantidas na sala",
        retention:
          "Salas de arquivos expiram em 30 minutos, salas de câmera e localização em 15–60 minutos e salas de chat entre 15 minutos e 24 horas (escolhido na criação da sala). Tudo na sala é excluído quando ela expira.",
      },
      {
        category: "Contadores de limite de criação (prevenção de abusos)",
        where: "Em nosso servidor, em um Cloudflare Durable Object: um contador por dia, cuja chave é um hash SHA-256 com sal do seu endereço IP. Seu endereço IP bruto nunca é armazenado nem registrado.",
        retention: "As contagens existem apenas para o dia UTC atual e são excluídas quando o dia seguinte começa. Elas servem apenas para limitar quantos eventos de agendamento e salas de compartilhamento podem ser criados, para que um cliente automatizado não esgote o serviço para todos.",
      },
      {
        category: "Consultas enviadas a serviços de busca de terceiros",
        where: "Somente quando você usa essas ferramentas: a busca por DOI envia o DOI inserido à Crossref (api.crossref.org), e a busca de lugares do mapa envia seu texto de busca ao serviço Nominatim do OpenStreetMap; as imagens do mapa são carregadas dos servidores de blocos do OpenStreetMap (tile.openstreetmap.org).",
        retention: "A consulta é enviada apenas para responder à sua busca, nunca em segundo plano. Esses serviços são operados por terceiros, portanto as políticas deles regem os registros que mantêm.",
      },
      {
        category: "Arquivos de modelo e mecanismo baixados pelas ferramentas no dispositivo",
        where: "Baixados diretamente pelo seu navegador do CDN do publicador no primeiro uso de uma ferramenta: modelos de IA do Hugging Face, mecanismo e arquivos de idioma de OCR do jsDelivr (cdn.jsdelivr.net) e recursos de remoção de fundo do staticimgly.com.",
        retention: "Os downloads não contêm nada do que você inseriu. Depois, os arquivos ficam em cache no seu dispositivo — veja a linha de arquivos de modelos de IA baixados acima — até você excluir o cache.",
      },
      {
        category: "Reconhecimento de fala (fala para texto nas ferramentas de sensores)",
        where: "Essa ferramenta usa a Web Speech API do seu navegador. No Chrome e no Edge, o reconhecimento é executado nos servidores do fabricante do navegador, então seu áudio é enviado para lá (no Chrome, para o Google) — não para nós.",
        retention: "Este site recebe apenas o texto final e nunca armazena nem envia seu áudio. A própria página da ferramenta informa isso antes de começar.",
      },
      {
        category: "Páginas buscadas pelas ferramentas de verificação HTTP e SEO",
        where: "Quando você insere um endereço nessas ferramentas, seu navegador se conecta diretamente a esse endereço, exatamente como se você o tivesse visitado: o site indicado recebe sua solicitação e vê seu endereço IP.",
        retention: "O resultado é exibido apenas no seu navegador; nada sobre a busca é armazenado por nós ou enviado a nós.",
      },
    ],
    neverHeading: "O que nunca coletamos",
    neverItems: [
      "Contas: o Yunedia Tools não tem cadastro, então não guardamos nomes, e-mails nem senhas.",
      "O que você digita nas ferramentas nunca é enviado para armazenamento ou análise, e nunca é usado para publicidade. Os únicos dados no nosso servidor são os que você cria explicitamente em um evento de agendamento ou em uma sala de compartilhamento (veja a tabela acima).",
      "Sem rastreamento entre sites, sem impressão digital do dispositivo e sem venda ou compartilhamento de dados pessoais.",
      "Imagens da câmera e dados de localização nunca são salvos em lugar nenhum. Gravações só existem se você as gravar e salvar na ferramenta de gravação, e ficam no seu dispositivo.",
    ],
    otherOriginsHeading: "Dados armazenados em outros subdomínios de ferramentas",
    otherOriginsIntro:
      "Cada subdomínio de ferramenta tem seu próprio armazenamento, que esta página não pode ler nem apagar. Abra a ferramenta para ver ou excluir os dados dela, ou limpe os dados do site daquele subdomínio no navegador. Todas as outras ferramentas também mantêm suas próprias configurações em seu próprio subdomínio.",
    otherOrigins: [
      { toolId: "memo", note: "Memorandos, listas de verificação e contadores, no IndexedDB (banco de dados “yunedia-notes”)." },
      { toolId: "flashcards", note: "Baralhos de flashcards e progresso de revisão, no IndexedDB (banco de dados “yunedia-study”)." },
      { toolId: "closet", note: "Itens do armário e suas fotos, no IndexedDB (banco de dados “yunedia-closet”)." },
      { toolId: "asset-tracker", note: "Registros de ativos, no IndexedDB (banco de dados “yunedia-finance”)." },
      { toolId: "map", note: "Lugares salvos, no IndexedDB (banco de dados “yunedia-map”)." },
      { toolId: "audio-recorder", note: "Gravações que você salvou, no IndexedDB (banco de dados “yunedia-sensors”)." },
      { toolId: "paint", note: "Instantâneos da tela e histórico, no IndexedDB." },
      { toolId: "image-tools", note: "Imagens que você salvou explicitamente, no IndexedDB." },
      { toolId: "ai-transcription", note: "Arquivos de modelos de IA baixados, no Cache Storage — a seção de modelos daquela página pode excluí-los." },
      { toolId: "image-ocr", note: "Dados de idioma de OCR baixados, em IndexedDB (banco de dados “keyval-store”). Os resultados do reconhecimento e as imagens não são salvos." },
      { toolId: "step-counter", note: "Contagens diárias estimadas de passos, em localStorage — uma entrada por dia; entradas com mais de 30 dias são removidas automaticamente." },
    ],
  },
  ko: {
    description:
      "Yunedia Tools가 이 브라우저의 tools.yunedia.com용으로 저장한 데이터를 확인하고 관리합니다. 무엇이 저장되어 있고, 얼마나 공간을 차지하며, 어떻게 내보내거나 삭제할 수 있는지 보여줍니다.",
    intro: [
      "이 페이지는 포털 자체의 웹 주소(오리진)인 tools.yunedia.com용으로 저장된 내용을 사용자의 브라우저에서 실시간으로 측정해 보여줍니다. 이 목록은 기기에서 계산되며 당사에 전송되지 않습니다.",
      "브라우저 저장소는 오리진별로 분리되어 있어, 도구가 자체 서브도메인(예: memo.yunedia.com)에 저장한 데이터는 이 페이지에서 보거나 삭제할 수 없습니다. 이 페이지의 마지막 섹션에 해당 데이터를 보유한 도구로의 링크가 있습니다.",
    ],
    thisDeviceHeading: "이 오리진에 저장된 데이터",
    loadingLabel: "이 브라우저의 저장소를 읽는 중…",
    estimateLabel: "이 오리진이 사용하는 저장 공간(브라우저 추정): {quota} 중 {usage}",
    estimateUnavailable: "이 브라우저는 저장 공간 추정치를 제공하지 않습니다.",
    localHeading: "로컬 저장소",
    groupToolState: "도구 설정 및 작업 중인 내용",
    groupWorkspace: "워크스페이스 데이터(즐겨찾기, 최근 연 항목, 메모, 할 일, 저장된 워크플로)",
    groupSearchMisses: "결과가 없었던 검색",
    groupOther: "기타 항목",
    sessionHeading: "세션 저장소",
    sessionNote: "세션 저장소는 탭을 닫으면 브라우저가 지웁니다.",
    emptyLabel: "저장된 것이 없습니다.",
    emptyAllLabel:
      "현재 이 오리진에 저장된 데이터가 없습니다. tools.yunedia.com에서 설정이나 작업을 저장하는 도구를 사용하면 여기에 항목이 추가됩니다.",
    deleteLabel: "삭제",
    confirmDeleteLabel: "한 번 더 누르면 삭제됩니다",
    exportLabel: "로컬 저장소를 JSON으로 내보내기",
    clearAllLabel: "이 오리진의 데이터 모두 삭제",
    confirmClearAllLabel: "한 번 더 누르면 모두 삭제됩니다",
    clearedLabel: "삭제했습니다. 아래 목록이 새로고침되었습니다.",
    clearScopeNote: "“모두 삭제”는 이 오리진의 로컬 스토리지, 세션 스토리지, IndexedDB 데이터베이스와 캐시를 지우고, 공유 쿠키 2개(“yunedia-tools-prefs”와 “yunedia-tools-recents”)도 삭제합니다. 공유 쿠키를 지우면 모든 Yunedia Tools 서브도메인에서 언어, 테마, 최근 사용한 도구 목록이 초기화됩니다. 다른 도구 서브도메인에 저장된 데이터는 삭제할 수 없습니다(이 페이지의 마지막 섹션 참조). 브라우저가 이 페이지에서 IndexedDB 데이터베이스 목록을 허용하지 않으면 일부 데이터베이스가 남을 수 있습니다. 브라우저에서 사이트 데이터를 지우면 모두 삭제됩니다.",
    indexedDbHeading: "IndexedDB 데이터베이스",
    indexedDbNote: "이 오리진에 있는 데이터베이스입니다. 삭제하면 그 안의 기록도 함께 삭제됩니다.",
    indexedDbUnsupported:
      "이 브라우저는 페이지가 IndexedDB 데이터베이스 목록을 조회하는 것을 허용하지 않아 여기에 표시할 수 없습니다. 브라우저에서 사이트 데이터를 지우면 함께 삭제됩니다.",
    cacheHeading: "캐시된 파일(Cache Storage)",
    cacheNote:
      "이 오리진에 있는 캐시입니다. 예를 들어 워크플로 스튜디오가 오디오 전사를 위해 다운로드하는 온디바이스 AI 모델 파일이 있습니다. 캐시를 삭제하면 해당 파일만 제거되며, 다음 사용 시 다시 다운로드됩니다.",
    cacheEntriesLabel: "파일 {count}개",
    classificationHeading: "어떤 데이터가 있고, 어디에 저장되는가",
    classificationIntro:
      "Yunedia Tools는 거의 모든 데이터가 사용자의 기기에 남도록 설계되었습니다. 아래 표는 플랫폼이 만드는 데이터의 종류별로 보관 장소와 보관 기간을 정리한 것입니다.",
    tableCategory: "데이터",
    tableWhere: "보관 장소",
    tableRetention: "보관 기간",
    rows: [
      {
        category: "도구 설정 및 작업 중인 내용",
        where:
          "사용자의 기기에만 저장됩니다. 각 도구 자체 서브도메인(예: clock.yunedia.com, calc.yunedia.com)의 localStorage, sessionStorage 또는 IndexedDB",
        retention:
          "사용자가 삭제하거나 브라우저의 사이트 데이터를 지울 때까지. 세션 저장소는 탭을 닫으면 사라집니다.",
      },
      {
        category: "포털 워크스페이스 데이터: 즐겨찾기, 최근 연 도구, 워크스페이스 메모와 할 일, 저장된 워크플로 정의",
        where: "사용자의 기기에만 저장됩니다. tools.yunedia.com의 localStorage",
        retention: "위의 목록에서 삭제하거나 브라우저의 사이트 데이터를 지울 때까지.",
      },
      {
        category: "언어 및 테마 설정",
        where:
          "“yunedia-tools-prefs”라는 퍼스트파티 쿠키로 *.yunedia.com 전체에서 공유되며, 테마는 예비로 localStorage에도 보관됩니다",
        retention: "쿠키는 1년간 보관되며, 사용자가 선택한 두 가지 설정만 들어 있습니다.",
      },
      {
        category: "최근 사용한 도구",
        where: "“yunedia-tools-recents”라는 퍼스트파티 쿠키로 *.yunedia.com 전체에서 공유됩니다",
        retention: "30일간 보관됩니다. 도구 ID(최대 8개)만 들어 있으며 입력 내용은 포함되지 않습니다.",
      },
      {
        category: "결과가 없었던 검색",
        where: "사용자의 기기에만 저장됩니다. tools.yunedia.com의 localStorage(키 “yt-search-misses”)",
        retention:
          "최대 50개, 최신순. 어디에도 전송되지 않으며, 실패한 검색을 기기 자체에서 확인할 수 있도록만 존재합니다.",
      },
      {
        category: "다운로드된 AI 모델 파일",
        where:
          "AI 도구 서브도메인의 Cache Storage(“transformers-cache”). 워크플로 스튜디오가 모델을 실행한 경우 tools.yunedia.com에도 생깁니다 OCR 언어 데이터도 마찬가지로 이미지 및 포털 오리진의 IndexedDB(데이터베이스 “keyval-store”)에 기기에 캐시됩니다.",
        retention:
          "AI 도구 페이지에서(또는 이 오리진의 경우 위 섹션에서) 캐시를 삭제하거나 브라우저의 사이트 데이터를 지울 때까지.",
      },
      {
        category: "사용자가 만든 일정 조율 이벤트",
        where: "당사 서버의 Cloudflare Durable Object: 이벤트 제목, 시간대, 응답자의 이름과 답변",
        retention: "이벤트 생성 후 90일이 지나면 자동으로 삭제됩니다.",
      },
      {
        category: "공유 룸: 파일, 카메라, 위치, 채팅",
        where:
          "룸 데이터는 Cloudflare Durable Object에 보관됩니다. 파일, 카메라 영상, 위치는 WebRTC로 브라우저끼리 직접 주고받으며 서버에 저장되지 않습니다. 채팅 메시지는 서버를 경유하고, 룸에는 최근 100개까지만 보관됩니다",
        retention:
          "파일 룸은 30분, 카메라·위치 룸은 15~60분, 채팅 룸은 15분~24시간(룸 생성 시 선택) 후 만료되며, 룸 안의 모든 데이터가 삭제됩니다.",
      },
      {
        category: "생성 제한 카운터(남용 방지)",
        where: "당사 서버의 Cloudflare Durable Object에 있습니다. 하루 단위 카운터이며, 키는 IP 주소에 솔트를 적용한 SHA-256 해시입니다. IP 주소 자체가 저장되거나 기록되는 일은 없습니다.",
        retention: "카운트는 현재 UTC 날짜의 것만 존재하며 다음 날이 시작되면 삭제됩니다. 일정 조율 이벤트와 공유 룸의 생성 횟수를 제한하여 자동화된 클라이언트 하나가 모두의 서비스를 소진하지 못하게 하기 위한 용도로만 사용됩니다.",
      },
      {
        category: "제3자 조회 서비스로 전송되는 쿼리",
        where: "해당 도구를 실행할 때만 전송됩니다. DOI 조회는 입력한 DOI를 Crossref(api.crossref.org)로 보내고, 지도의 장소 검색은 검색어를 OpenStreetMap의 Nominatim 서비스로 보냅니다. 지도 이미지는 OpenStreetMap 타일 서버(tile.openstreetmap.org)에서 불러옵니다.",
        retention: "쿼리는 조회에 답하기 위해서만 전송되며 백그라운드로 전송되는 일은 없습니다. 이 서비스들은 제3자가 운영하므로, 그들이 보관하는 로그에는 각자의 정책이 적용됩니다.",
      },
      {
        category: "온디바이스 도구가 다운로드하는 모델 및 엔진 파일",
        where: "도구를 처음 사용할 때 브라우저가 게시자의 CDN에서 직접 다운로드합니다. AI 모델은 Hugging Face, OCR 엔진과 언어 파일은 jsDelivr(cdn.jsdelivr.net), 배경 제거 에셋은 staticimgly.com에서 가져옵니다.",
        retention: "다운로드에는 입력 내용이 포함되지 않습니다. 파일은 이후 기기에 캐시되며(위의 다운로드된 AI 모델 파일 행 참조), 캐시를 삭제할 때까지 유지됩니다.",
      },
      {
        category: "음성 인식(센서 도구의 음성 텍스트 변환)",
        where: "이 도구는 브라우저의 Web Speech API를 사용합니다. Chrome과 Edge에서는 인식이 브라우저 제작사의 서버에서 수행되므로 음성이 그쪽으로 전송됩니다(Chrome의 경우 Google). 당사로는 전송되지 않습니다.",
        retention: "이 사이트는 완성된 텍스트만 받으며 음성을 저장하거나 업로드하지 않습니다. 도구 자체의 페이지에서도 시작 전에 이 점을 명시합니다.",
      },
      {
        category: "HTTP 검사 및 SEO 도구가 가져오는 페이지",
        where: "이 도구들에 주소를 입력하면 브라우저가 해당 주소에 직접 연결합니다. 직접 방문한 것과 똑같아서, 지정한 사이트가 요청을 받고 IP 주소를 볼 수 있습니다.",
        retention: "결과는 브라우저에만 표시되며, 가져오기에 관한 정보가 당사에 저장되거나 전송되지 않습니다.",
      },
    ],
    neverHeading: "절대 수집하지 않는 것",
    neverItems: [
      "계정: Yunedia Tools에는 가입 기능이 없어 당사가 이름, 이메일 주소, 비밀번호를 보유하지 않습니다.",
      "도구에 입력한 내용은 저장이나 분석을 위해 업로드되지 않으며 광고에도 사용되지 않습니다. 당사 서버에 보관되는 것은 일정 이벤트나 공유 룸에서 사용자가 명시적으로 만든 데이터뿐입니다(위 표 참조).",
      "사이트 간 추적, 기기 지문 수집, 개인 데이터의 판매나 공유를 하지 않습니다.",
      "카메라 이미지와 위치 데이터는 어디에도 저장되지 않습니다. 녹음은 녹음 도구에서 사용자 본인이 녹음하고 저장한 경우에만 존재하며 기기에만 남습니다.",
    ],
    otherOriginsHeading: "다른 도구 서브도메인에 저장된 데이터",
    otherOriginsIntro:
      "각 도구 서브도메인은 자체 저장소를 가지고 있어 이 페이지에서는 읽거나 지울 수 없습니다. 데이터를 확인하거나 삭제하려면 해당 도구를 열거나, 브라우저에서 그 서브도메인의 사이트 데이터를 지우세요. 다른 모든 도구도 각자의 서브도메인에 자체 설정을 보관합니다.",
    otherOrigins: [
      { toolId: "memo", note: "메모, 체크리스트, 카운터. IndexedDB(데이터베이스 “yunedia-notes”)." },
      { toolId: "flashcards", note: "플래시카드 덱과 복습 진도. IndexedDB(데이터베이스 “yunedia-study”)." },
      { toolId: "closet", note: "옷장 아이템과 사진. IndexedDB(데이터베이스 “yunedia-closet”)." },
      { toolId: "asset-tracker", note: "자산 기록. IndexedDB(데이터베이스 “yunedia-finance”)." },
      { toolId: "map", note: "저장한 장소. IndexedDB(데이터베이스 “yunedia-map”)." },
      { toolId: "audio-recorder", note: "사용자가 저장한 녹음. IndexedDB(데이터베이스 “yunedia-sensors”)." },
      { toolId: "paint", note: "캔버스 스냅샷과 기록. IndexedDB." },
      { toolId: "image-tools", note: "사용자가 명시적으로 저장한 이미지. IndexedDB." },
      { toolId: "ai-transcription", note: "다운로드된 AI 모델 파일. Cache Storage — 해당 페이지의 모델 섹션에서 삭제할 수 있습니다." },
      { toolId: "image-ocr", note: "다운로드된 OCR 언어 데이터가 IndexedDB(데이터베이스 “keyval-store”)에 저장됩니다. 인식 결과와 이미지는 저장되지 않습니다." },
      { toolId: "step-counter", note: "추정 일일 걸음 수가 localStorage에 하루 단위로 저장됩니다. 30일이 지난 항목은 자동으로 삭제됩니다." },
    ],
  },
  "zh-Hans": {
    description:
      "查看并管理 Yunedia Tools 在此浏览器中为 tools.yunedia.com 保存的数据：保存了什么、占用多少空间，以及如何导出或删除。",
    intro: [
      "本页会在你的浏览器中实时测量为 tools.yunedia.com（门户自身的网址，即其来源）保存的内容。这份清单在你的设备上计算，绝不会发送给我们。",
      "浏览器存储按来源隔离，因此本页无法查看或删除工具保存在其各自子域名下的数据（例如 memo.yunedia.com）。本页最后一个部分链接到保存这些数据的工具。",
    ],
    thisDeviceHeading: "为此来源保存的数据",
    loadingLabel: "正在读取此浏览器的存储…",
    estimateLabel: "此来源使用的存储空间（浏览器估算）：{usage} / {quota}",
    estimateUnavailable: "此浏览器不提供存储空间估算。",
    localHeading: "本地存储",
    groupToolState: "工具设置和进行中的工作",
    groupWorkspace: "工作区数据（收藏、最近打开、备忘录、待办事项、已保存的工作流）",
    groupSearchMisses: "没有结果的搜索",
    groupOther: "其他条目",
    sessionHeading: "会话存储",
    sessionNote: "会话存储会在标签页关闭时被浏览器清除。",
    emptyLabel: "没有保存任何内容。",
    emptyAllLabel:
      "目前此来源没有保存任何数据。在 tools.yunedia.com 上保存设置或工作的工具会在这里添加条目。",
    deleteLabel: "删除",
    confirmDeleteLabel: "再次点击确认",
    exportLabel: "将本地存储导出为 JSON",
    clearAllLabel: "删除此来源的全部数据",
    confirmClearAllLabel: "再次点击删除全部",
    clearedLabel: "已删除。下方列表已刷新。",
    clearScopeNote: "“删除全部”会清除本来源的本地存储、会话存储、IndexedDB 数据库和缓存，并同时删除两个共享 Cookie（“yunedia-tools-prefs”和“yunedia-tools-recents”），这会重置所有 Yunedia Tools 子域名上的语言、主题和最近使用工具列表。它无法删除其他工具子域名下保存的数据——请参阅本页最后一节。如果浏览器不允许本页列出 IndexedDB 数据库，部分数据库可能残留；在浏览器中清除站点数据可彻底删除。",
    indexedDbHeading: "IndexedDB 数据库",
    indexedDbNote: "此来源上的数据库。删除某个数据库会同时删除其中的记录。",
    indexedDbUnsupported:
      "此浏览器不允许页面列出其 IndexedDB 数据库，因此无法在此显示。在浏览器中清除站点数据仍会删除它们。",
    cacheHeading: "缓存文件（Cache Storage）",
    cacheNote:
      "此来源上的缓存——例如工作流工作室为转录音频而下载的设备端 AI 模型文件。删除缓存只会删除这些文件；下次使用时会重新下载。",
    cacheEntriesLabel: "{count} 个文件",
    classificationHeading: "存在哪些数据，保存在哪里",
    classificationIntro:
      "Yunedia Tools 的设计让几乎所有数据都留在你的设备上。下表列出平台产生的每一类数据、保存位置和保存时长。",
    tableCategory: "数据",
    tableWhere: "保存位置",
    tableRetention: "保存时长",
    rows: [
      {
        category: "工具设置和进行中的工作",
        where:
          "仅保存在你的设备上——位于每个工具自身子域名（例如 clock.yunedia.com 或 calc.yunedia.com）的 localStorage、sessionStorage 或 IndexedDB 中",
        retention: "直到你删除它或清除站点数据。会话存储会在标签页关闭时消失。",
      },
      {
        category: "门户工作区数据：收藏、最近打开的工具、工作区备忘录和待办事项、已保存的工作流定义",
        where: "仅保存在你的设备上——位于 tools.yunedia.com 的 localStorage 中",
        retention: "直到你在上方列表中删除它或清除站点数据。",
      },
      {
        category: "语言和主题设置",
        where:
          "名为“yunedia-tools-prefs”的第一方 Cookie，在 *.yunedia.com 之间共享；主题同时保存在 localStorage 中作为备用",
        retention: "该 Cookie 保存 1 年，且只包含你选择的两项设置。",
      },
      {
        category: "最近使用的工具",
        where: "名为“yunedia-tools-recents”的第一方 Cookie，在 *.yunedia.com 之间共享",
        retention: "保存 30 天。只包含工具 ID（最多 8 个）——绝不包含你的输入内容。",
      },
      {
        category: "没有结果的搜索",
        where: "仅保存在你的设备上——位于 tools.yunedia.com 的 localStorage 中（键“yt-search-misses”）",
        retention:
          "最多 50 条，最新在前。绝不会发送到任何地方；它仅用于在设备本身上查看失败的搜索。",
      },
      {
        category: "已下载的 AI 模型文件",
        where:
          "位于 AI 工具子域名的 Cache Storage（“transformers-cache”）中——当工作流工作室运行模型时，也会出现在 tools.yunedia.com 上 OCR 语言数据同样会缓存在你的设备上，位于图片和门户来源的 IndexedDB（数据库“keyval-store”）中。",
        retention:
          "直到你在 AI 工具页面删除缓存（此来源可在上方删除）或清除站点数据。",
      },
      {
        category: "你创建的日程协调活动",
        where: "在我们的服务器上，位于 Cloudflare Durable Object 中：活动标题、时间段，以及回答者的姓名和回答",
        retention: "在活动创建 90 天后自动删除。",
      },
      {
        category: "共享房间：文件、摄像头、位置和聊天",
        where:
          "房间数据保存在 Cloudflare Durable Object 中。文件、摄像头视频和位置通过 WebRTC 在浏览器之间直接传输，不保存在服务器上；聊天消息经过服务器中转，房间中只保留最近 100 条",
        retention:
          "文件房间在 30 分钟后过期，摄像头和位置房间在 15–60 分钟后过期，聊天房间在 15 分钟到 24 小时后过期（创建房间时选择）。房间过期时，其中的一切都会被删除。",
      },
      {
        category: "创建次数限制计数器（防滥用）",
        where: "位于我们的服务器（Cloudflare Durable Object）中：按天计数，键为你的 IP 地址加盐后的 SHA-256 哈希。你的原始 IP 地址从不被存储或记录。",
        retention: "计数仅保留当前 UTC 日的数据，次日开始时即被删除。其唯一用途是限制可创建的日程协调活动和共享房间数量，防止单个自动化客户端耗尽所有人的服务配额。",
      },
      {
        category: "发送给第三方查询服务的查询",
        where: "仅在你运行这些工具时发送：DOI 查询会把你输入的 DOI 发送给 Crossref（api.crossref.org）；地图的地点搜索会把搜索文本发送给 OpenStreetMap 的 Nominatim 服务；地图图像从 OpenStreetMap 的瓦片服务器（tile.openstreetmap.org）加载。",
        retention: "查询仅为回答你的检索而发送，绝不在后台发送。这些服务由第三方运营，其日志的保留遵循各自的政策。",
      },
      {
        category: "设备端工具下载的模型与引擎文件",
        where: "首次使用工具时由你的浏览器直接从发布者的 CDN 下载：AI 模型来自 Hugging Face，OCR 引擎和语言文件来自 jsDelivr（cdn.jsdelivr.net），背景移除资源来自 staticimgly.com。",
        retention: "下载内容不包含你的任何输入。文件随后会缓存在你的设备上——见上方“已下载的 AI 模型文件”一行——直到你删除缓存。",
      },
      {
        category: "语音识别（传感器工具中的语音转文字）",
        where: "该工具使用浏览器的 Web Speech API。在 Chrome 和 Edge 中，识别在浏览器厂商的服务器上运行，因此你的音频会被发送到那里（Chrome 为 Google），而不是发送给我们。",
        retention: "本网站只接收最终文本，从不存储或上传你的音频。工具自身的页面在开始前也会说明这一点。",
      },
      {
        category: "HTTP 检查和 SEO 工具获取的页面",
        where: "当你在这些工具中输入地址时，你的浏览器会直接连接该地址，就像你亲自访问它一样：你指定的网站会收到你的请求并看到你的 IP 地址。",
        retention: "结果仅显示在你的浏览器中；有关此次获取的任何信息都不会被我们存储或发送给我们。",
      },
    ],
    neverHeading: "我们绝不收集的内容",
    neverItems: [
      "账户：Yunedia Tools 没有注册功能，因此我们不持有你的姓名、电子邮件地址或密码。",
      "你输入到工具中的内容绝不会被上传用于存储或分析，也绝不会用于广告。我们服务器上唯一的数据，是你明确在日程活动或共享房间中创建的内容（见上表）。",
      "不进行跨站跟踪、不采集设备指纹、不出售或分享个人数据。",
      "摄像头图像和位置数据绝不会保存在任何地方。录音仅在你使用录音工具亲自录制并保存时存在，且只留在你的设备上。",
    ],
    otherOriginsHeading: "保存在其他工具子域名上的数据",
    otherOriginsIntro:
      "每个工具子域名都有自己的存储空间，本页无法读取或清除。请打开相应工具在那里查看或删除其数据，或在浏览器中清除该子域名的站点数据。其他每个工具同样在自己的子域名上保存自己的设置。",
    otherOrigins: [
      { toolId: "memo", note: "备忘录、清单和计数器，位于 IndexedDB（数据库“yunedia-notes”）。" },
      { toolId: "flashcards", note: "抽认卡卡组和复习进度，位于 IndexedDB（数据库“yunedia-study”）。" },
      { toolId: "closet", note: "衣橱物品及其照片，位于 IndexedDB（数据库“yunedia-closet”）。" },
      { toolId: "asset-tracker", note: "资产记录，位于 IndexedDB（数据库“yunedia-finance”）。" },
      { toolId: "map", note: "保存的地点，位于 IndexedDB（数据库“yunedia-map”）。" },
      { toolId: "audio-recorder", note: "你保存的录音，位于 IndexedDB（数据库“yunedia-sensors”）。" },
      { toolId: "paint", note: "画布快照和历史记录，位于 IndexedDB。" },
      { toolId: "image-tools", note: "你明确保存的图片，位于 IndexedDB。" },
      { toolId: "ai-transcription", note: "已下载的 AI 模型文件，位于 Cache Storage——该页面的模型部分可以删除它们。" },
      { toolId: "image-ocr", note: "下载的 OCR 语言数据保存在 IndexedDB（数据库“keyval-store”）中。识别结果和图片不会保存。" },
      { toolId: "step-counter", note: "估算的每日步数保存在本地存储中，每天一条；超过 30 天的记录会自动删除。" },
    ],
  },
  "zh-Hant": {
    description:
      "查看並管理 Yunedia Tools 在此瀏覽器中為 tools.yunedia.com 儲存的資料：儲存了什麼、佔用多少空間，以及如何匯出或刪除。",
    intro: [
      "本頁會在你的瀏覽器中即時測量為 tools.yunedia.com（入口網站自身的網址，即其來源）儲存的內容。這份清單在你的裝置上計算，絕不會傳送給我們。",
      "瀏覽器儲存空間依來源隔離，因此本頁無法查看或刪除工具保存在其各自子網域下的資料（例如 memo.yunedia.com）。本頁最後一個部分連結到保存這些資料的工具。",
    ],
    thisDeviceHeading: "為此來源儲存的資料",
    loadingLabel: "正在讀取此瀏覽器的儲存空間…",
    estimateLabel: "此來源使用的儲存空間（瀏覽器估算）：{usage} / {quota}",
    estimateUnavailable: "此瀏覽器不提供儲存空間估算。",
    localHeading: "本機儲存空間",
    groupToolState: "工具設定和進行中的工作",
    groupWorkspace: "工作區資料（收藏、最近開啟、備忘錄、待辦事項、已儲存的工作流程）",
    groupSearchMisses: "沒有結果的搜尋",
    groupOther: "其他條目",
    sessionHeading: "工作階段儲存空間",
    sessionNote: "工作階段儲存空間會在分頁關閉時被瀏覽器清除。",
    emptyLabel: "沒有儲存任何內容。",
    emptyAllLabel:
      "目前此來源沒有儲存任何資料。在 tools.yunedia.com 上儲存設定或工作的工具會在這裡新增條目。",
    deleteLabel: "刪除",
    confirmDeleteLabel: "再次點擊確認",
    exportLabel: "將本機儲存空間匯出為 JSON",
    clearAllLabel: "刪除此來源的全部資料",
    confirmClearAllLabel: "再次點擊刪除全部",
    clearedLabel: "已刪除。下方列表已重新整理。",
    clearScopeNote: "“刪除全部”會清除本來源的本地儲存、會話儲存、IndexedDB 資料庫和快取，並同時刪除兩個共享 Cookie（“yunedia-tools-prefs”和“yunedia-tools-recents”），這會重設所有 Yunedia Tools 子網域上的語言、主題和最近使用工具清單。它無法刪除其他工具子網域下保存的資料——請參閱本頁最後一節。如果瀏覽器不允許本頁列出 IndexedDB 資料庫，部分資料庫可能殘留；在瀏覽器中清除網站資料可徹底刪除。",
    indexedDbHeading: "IndexedDB 資料庫",
    indexedDbNote: "此來源上的資料庫。刪除某個資料庫會同時刪除其中的記錄。",
    indexedDbUnsupported:
      "此瀏覽器不允許頁面列出其 IndexedDB 資料庫，因此無法在此顯示。在瀏覽器中清除網站資料仍會刪除它們。",
    cacheHeading: "快取檔案（Cache Storage）",
    cacheNote:
      "此來源上的快取——例如工作流程工作室為轉錄音訊而下載的裝置端 AI 模型檔案。刪除快取只會刪除這些檔案；下次使用時會重新下載。",
    cacheEntriesLabel: "{count} 個檔案",
    classificationHeading: "存在哪些資料，保存在哪裡",
    classificationIntro:
      "Yunedia Tools 的設計讓幾乎所有資料都留在你的裝置上。下表列出平台產生的每一類資料、保存位置和保存時間。",
    tableCategory: "資料",
    tableWhere: "保存位置",
    tableRetention: "保存時間",
    rows: [
      {
        category: "工具設定和進行中的工作",
        where:
          "僅保存在你的裝置上——位於每個工具自身子網域（例如 clock.yunedia.com 或 calc.yunedia.com）的 localStorage、sessionStorage 或 IndexedDB 中",
        retention: "直到你刪除它或清除網站資料。工作階段儲存空間會在分頁關閉時消失。",
      },
      {
        category: "入口網站工作區資料：收藏、最近開啟的工具、工作區備忘錄和待辦事項、已儲存的工作流程定義",
        where: "僅保存在你的裝置上——位於 tools.yunedia.com 的 localStorage 中",
        retention: "直到你在上方列表中刪除它或清除網站資料。",
      },
      {
        category: "語言和主題設定",
        where:
          "名為「yunedia-tools-prefs」的第一方 Cookie，在 *.yunedia.com 之間共享；主題同時保存在 localStorage 中作為備用",
        retention: "該 Cookie 保存 1 年，且只包含你選擇的兩項設定。",
      },
      {
        category: "最近使用的工具",
        where: "名為「yunedia-tools-recents」的第一方 Cookie，在 *.yunedia.com 之間共享",
        retention: "保存 30 天。只包含工具 ID（最多 8 個）——絕不包含你的輸入內容。",
      },
      {
        category: "沒有結果的搜尋",
        where: "僅保存在你的裝置上——位於 tools.yunedia.com 的 localStorage 中（鍵「yt-search-misses」）",
        retention:
          "最多 50 條，最新在前。絕不會傳送到任何地方；它僅用於在裝置本身上查看失敗的搜尋。",
      },
      {
        category: "已下載的 AI 模型檔案",
        where:
          "位於 AI 工具子網域的 Cache Storage（「transformers-cache」）中——當工作流程工作室執行模型時，也會出現在 tools.yunedia.com 上 OCR 語言資料同樣會快取在你的裝置上，位於圖片和入口網站來源的 IndexedDB（資料庫“keyval-store”）中。",
        retention:
          "直到你在 AI 工具頁面刪除快取（此來源可在上方刪除）或清除網站資料。",
      },
      {
        category: "你建立的日程協調活動",
        where: "在我們的伺服器上，位於 Cloudflare Durable Object 中：活動標題、時段，以及回答者的姓名和回答",
        retention: "在活動建立 90 天後自動刪除。",
      },
      {
        category: "共享房間：檔案、攝影機、位置和聊天",
        where:
          "房間資料保存在 Cloudflare Durable Object 中。檔案、攝影機視訊和位置透過 WebRTC 在瀏覽器之間直接傳輸，不保存在伺服器上；聊天訊息經過伺服器中轉，房間中只保留最近 100 條",
        retention:
          "檔案房間在 30 分鐘後過期，攝影機和位置房間在 15–60 分鐘後過期，聊天房間在 15 分鐘到 24 小時後過期（建立房間時選擇）。房間過期時，其中的一切都會被刪除。",
      },
      {
        category: "建立次數限制計數器（防濫用）",
        where: "位於我們的伺服器（Cloudflare Durable Object）中：按天計數，鍵為你的 IP 位址加鹽後的 SHA-256 雜湊。你的原始 IP 位址從不被儲存或記錄。",
        retention: "計數僅保留目前 UTC 日的資料，次日開始時即被刪除。其唯一用途是限制可建立的日程協調活動和共享房間數量，防止單一自動化用戶端耗盡所有人的服務配額。",
      },
      {
        category: "傳送給第三方查詢服務的查詢",
        where: "僅在你執行這些工具時傳送：DOI 查詢會把你輸入的 DOI 傳送給 Crossref（api.crossref.org）；地圖的地點搜尋會把搜尋文字傳送給 OpenStreetMap 的 Nominatim 服務；地圖圖像從 OpenStreetMap 的瓦片伺服器（tile.openstreetmap.org）載入。",
        retention: "查詢僅為回答你的檢索而傳送，絕不在背景傳送。這些服務由第三方營運，其日誌的保留遵循各自的政策。",
      },
      {
        category: "裝置端工具下載的模型與引擎檔案",
        where: "首次使用工具時由你的瀏覽器直接從發布者的 CDN 下載：AI 模型來自 Hugging Face，OCR 引擎和語言檔案來自 jsDelivr（cdn.jsdelivr.net），背景移除資源來自 staticimgly.com。",
        retention: "下載內容不包含你的任何輸入。檔案隨後會快取在你的裝置上——見上方「已下載的 AI 模型檔案」一行——直到你刪除快取。",
      },
      {
        category: "語音辨識（感測器工具中的語音轉文字）",
        where: "該工具使用瀏覽器的 Web Speech API。在 Chrome 和 Edge 中，辨識在瀏覽器廠商的伺服器上執行，因此你的音訊會被傳送到那裡（Chrome 為 Google），而不是傳送給我們。",
        retention: "本網站只接收最終文字，從不儲存或上傳你的音訊。工具自身的頁面在開始前也會說明這一點。",
      },
      {
        category: "HTTP 檢查和 SEO 工具取得的頁面",
        where: "當你在這些工具中輸入位址時，你的瀏覽器會直接連接該位址，就像你親自造訪它一樣：你指定的網站會收到你的請求並看到你的 IP 位址。",
        retention: "結果僅顯示在你的瀏覽器中；有關此次取得的任何資訊都不會被我們儲存或傳送給我們。",
      },
    ],
    neverHeading: "我們絕不收集的內容",
    neverItems: [
      "帳戶：Yunedia Tools 沒有註冊功能，因此我們不持有你的姓名、電子郵件地址或密碼。",
      "你輸入到工具中的內容絕不會被上傳用於儲存或分析，也絕不會用於廣告。我們伺服器上唯一的資料，是你明確在日程活動或共享房間中建立的內容（見上表）。",
      "不進行跨站追蹤、不採集裝置指紋、不出售或分享個人資料。",
      "攝影機影像和位置資料絕不會保存在任何地方。錄音僅在你使用錄音工具親自錄製並保存時存在，且只留在你的裝置上。",
    ],
    otherOriginsHeading: "保存在其他工具子網域上的資料",
    otherOriginsIntro:
      "每個工具子網域都有自己的儲存空間，本頁無法讀取或清除。請開啟相應工具在那裡查看或刪除其資料，或在瀏覽器中清除該子網域的網站資料。其他每個工具同樣在自己的子網域上保存自己的設定。",
    otherOrigins: [
      { toolId: "memo", note: "備忘錄、清單和計數器，位於 IndexedDB（資料庫「yunedia-notes」）。" },
      { toolId: "flashcards", note: "抽認卡卡組和複習進度，位於 IndexedDB（資料庫「yunedia-study」）。" },
      { toolId: "closet", note: "衣櫥物品及其照片，位於 IndexedDB（資料庫「yunedia-closet」）。" },
      { toolId: "asset-tracker", note: "資產記錄，位於 IndexedDB（資料庫「yunedia-finance」）。" },
      { toolId: "map", note: "保存的地點，位於 IndexedDB（資料庫「yunedia-map」）。" },
      { toolId: "audio-recorder", note: "你保存的錄音，位於 IndexedDB（資料庫「yunedia-sensors」）。" },
      { toolId: "paint", note: "畫布快照和歷史記錄，位於 IndexedDB。" },
      { toolId: "image-tools", note: "你明確保存的圖片，位於 IndexedDB。" },
      { toolId: "ai-transcription", note: "已下載的 AI 模型檔案，位於 Cache Storage——該頁面的模型部分可以刪除它們。" },
      { toolId: "image-ocr", note: "下載的 OCR 語言資料保存在 IndexedDB（資料庫“keyval-store”）中。辨識結果和圖片不會保存。" },
      { toolId: "step-counter", note: "估算的每日步數保存在本地儲存中，每天一筆；超過 30 天的記錄會自動刪除。" },
    ],
  },
  hi: {
    description:
      "देखें और प्रबंधित करें कि Yunedia Tools इस ब्राउज़र में tools.yunedia.com के लिए क्या डेटा सहेजता है: क्या संग्रहीत है, वह कितनी जगह लेता है, और उसे कैसे निर्यात या हटाया जाए।",
    intro: [
      "यह पृष्ठ आपके ब्राउज़र में लाइव मापता है कि tools.yunedia.com — पोर्टल के अपने वेब पते (उसके ऑरिजिन) — के लिए क्या संग्रहीत है। यह सूची आपके डिवाइस पर ही गणना की जाती है और हमें कभी नहीं भेजी जाती।",
      "ब्राउज़र संग्रहण ऑरिजिन के अनुसार अलग होता है, इसलिए यह पृष्ठ उन डेटा को न देख सकता है और न हटा सकता है जो टूल ने अपने उपडोमेन (उदाहरण के लिए memo.yunedia.com) में सहेजे हैं। इस पृष्ठ का अंतिम भाग उन टूल से जोड़ता है जिनके पास वह डेटा है।",
    ],
    thisDeviceHeading: "इस ऑरिजिन के लिए संग्रहीत",
    loadingLabel: "इस ब्राउज़र का संग्रहण पढ़ा जा रहा है…",
    estimateLabel: "इस ऑरिजिन द्वारा उपयोग किया गया संग्रहण (ब्राउज़र अनुमान): {quota} में से {usage}",
    estimateUnavailable: "यह ब्राउज़र संग्रहण का अनुमान नहीं देता।",
    localHeading: "स्थानीय संग्रहण",
    groupToolState: "टूल सेटिंग और चल रहा कार्य",
    groupWorkspace: "कार्यक्षेत्र डेटा (पसंदीदा, हाल ही में खोले गए, मेमो, कार्य-सूची, सहेजे गए वर्कफ़्लो)",
    groupSearchMisses: "बिना परिणाम वाली खोजें",
    groupOther: "अन्य प्रविष्टियाँ",
    sessionHeading: "सत्र संग्रहण",
    sessionNote: "टैब बंद होने पर ब्राउज़र सत्र संग्रहण मिटा देता है।",
    emptyLabel: "कुछ भी संग्रहीत नहीं है।",
    emptyAllLabel:
      "इस समय इस ऑरिजिन के लिए कुछ भी संग्रहीत नहीं है। tools.yunedia.com पर सेटिंग या कार्य सहेजने वाले टूल यहाँ प्रविष्टियाँ जोड़ेंगे।",
    deleteLabel: "हटाएँ",
    confirmDeleteLabel: "पुष्टि करने के लिए फिर से क्लिक करें",
    exportLabel: "स्थानीय संग्रहण को JSON के रूप में निर्यात करें",
    clearAllLabel: "इस ऑरिजिन का सारा डेटा हटाएँ",
    confirmClearAllLabel: "सब कुछ हटाने के लिए फिर से क्लिक करें",
    clearedLabel: "हटा दिया गया। नीचे की सूचियाँ ताज़ा कर दी गई हैं।",
    clearScopeNote: "“सब कुछ हटाएँ” इस ऑरिजिन का लोकल स्टोरेज, सेशन स्टोरेज, IndexedDB डेटाबेस और कैश मिटा देता है, और दो साझा कुकीज़ (“yunedia-tools-prefs” और “yunedia-tools-recents”) भी हटा देता है, जिससे सभी Yunedia Tools उपडोमेन पर भाषा, थीम और हाल ही में उपयोग किए गए टूल की सूची रीसेट हो जाती है। यह अन्य टूल उपडोमेन में सहेजा डेटा नहीं हटा सकता — इस पृष्ठ का अंतिम अनुभाग देखें। यदि आपका ब्राउज़र इस पृष्ठ को IndexedDB डेटाबेस सूचीबद्ध करने नहीं देता, तो कुछ डेटाबेस रह सकते हैं; ब्राउज़र में साइट डेटा साफ़ करने से सब कुछ हट जाता है।",
    indexedDbHeading: "IndexedDB डेटाबेस",
    indexedDbNote: "इस ऑरिजिन पर मौजूद डेटाबेस। किसी एक को हटाने से उसमें संग्रहीत रिकॉर्ड भी हट जाते हैं।",
    indexedDbUnsupported:
      "यह ब्राउज़र पृष्ठों को अपने IndexedDB डेटाबेस सूचीबद्ध करने नहीं देता, इसलिए वे यहाँ नहीं दिखाए जा सकते। ब्राउज़र में साइट डेटा साफ़ करने से वे फिर भी हट जाते हैं।",
    cacheHeading: "कैश की गई फ़ाइलें (Cache Storage)",
    cacheNote:
      "इस ऑरिजिन पर मौजूद कैश — उदाहरण के लिए, ऑन-डिवाइस AI मॉडल फ़ाइलें जो वर्कफ़्लो स्टूडियो ऑडियो ट्रांसक्राइब करने के लिए डाउनलोड करता है। कैश हटाने से केवल वे फ़ाइलें हटती हैं; अगले उपयोग पर वे फिर से डाउनलोड हो जाती हैं।",
    cacheEntriesLabel: "{count} फ़ाइलें",
    classificationHeading: "कौन सा डेटा मौजूद है, और वह कहाँ रहता है",
    classificationIntro:
      "Yunedia Tools इस तरह बनाया गया है कि लगभग सब कुछ आपके डिवाइस पर ही रहता है। नीचे दी गई तालिका प्लेटफ़ॉर्म द्वारा बनाए जाने वाले डेटा की हर श्रेणी, उसे कहाँ रखा जाता है, और कितने समय तक रखा जाता है, यह सूचीबद्ध करती है।",
    tableCategory: "डेटा",
    tableWhere: "कहाँ रखा जाता है",
    tableRetention: "कितने समय तक रखा जाता है",
    rows: [
      {
        category: "टूल सेटिंग और चल रहा कार्य",
        where:
          "केवल आपके डिवाइस पर — प्रत्येक टूल के अपने उपडोमेन (उदाहरण के लिए clock.yunedia.com या calc.yunedia.com) के localStorage, sessionStorage या IndexedDB में",
        retention:
          "जब तक आप उसे हटाएँ नहीं या साइट डेटा साफ़ न करें। टैब बंद होने पर सत्र संग्रहण गायब हो जाता है।",
      },
      {
        category: "पोर्टल कार्यक्षेत्र डेटा: पसंदीदा, हाल ही में खोले गए टूल, कार्यक्षेत्र का मेमो और कार्य-सूची, सहेजी गई वर्कफ़्लो परिभाषाएँ",
        where: "केवल आपके डिवाइस पर — tools.yunedia.com के localStorage में",
        retention: "जब तक आप उसे ऊपर की सूची में हटाएँ नहीं या साइट डेटा साफ़ न करें।",
      },
      {
        category: "भाषा और थीम सेटिंग",
        where:
          "“yunedia-tools-prefs” नाम की प्रथम-पक्ष कुकी, *.yunedia.com पर साझा; थीम विकल्प के रूप में localStorage में भी रखी जाती है",
        retention: "कुकी 1 वर्ष तक रखी जाती है और इसमें केवल आपकी चुनी हुई दो सेटिंग होती हैं।",
      },
      {
        category: "हाल ही में उपयोग किए गए टूल",
        where: "“yunedia-tools-recents” नाम की प्रथम-पक्ष कुकी, *.yunedia.com पर साझा",
        retention: "30 दिनों तक रखी जाती है। इसमें केवल टूल ID (अधिकतम 8) होते हैं — आपका इनपुट कभी नहीं।",
      },
      {
        category: "बिना परिणाम वाली खोजें",
        where: "केवल आपके डिवाइस पर — tools.yunedia.com के localStorage में (कुंजी “yt-search-misses”)",
        retention:
          "अधिकतम 50 खोजें, सबसे नई पहले। कहीं नहीं भेजी जातीं; वे केवल इसलिए मौजूद हैं ताकि विफल खोजों को डिवाइस पर ही देखा जा सके।",
      },
      {
        category: "डाउनलोड की गई AI मॉडल फ़ाइलें",
        where:
          "AI टूल के उपडोमेन पर Cache Storage (“transformers-cache”) में — और जब वर्कफ़्लो स्टूडियो कोई मॉडल चलाता है तो tools.yunedia.com पर भी OCR भाषा डेटा भी इसी तरह आपके डिवाइस पर, इमेज और पोर्टल ऑरिजिन के IndexedDB (डेटाबेस “keyval-store”) में कैश किया जाता है।",
        retention:
          "जब तक आप कैश हटाएँ नहीं (AI टूल पृष्ठों पर, या इस ऑरिजिन के लिए ऊपर) या साइट डेटा साफ़ न करें।",
      },
      {
        category: "आपके द्वारा बनाए गए शेड्यूल इवेंट",
        where:
          "हमारे सर्वर पर, Cloudflare Durable Object में: इवेंट का शीर्षक, समय स्लॉट, और उत्तरदाताओं के नाम व उत्तर",
        retention: "इवेंट बनाए जाने के 90 दिन बाद स्वचालित रूप से हटा दिया जाता है।",
      },
      {
        category: "शेयर रूम: फ़ाइल, कैमरा, स्थान और चैट",
        where:
          "रूम डेटा Cloudflare Durable Object में रखा जाता है। फ़ाइलें, कैमरा वीडियो और स्थान WebRTC के माध्यम से ब्राउज़रों के बीच सीधे चलते हैं और सर्वर पर संग्रहीत नहीं होते; चैट संदेश सर्वर से होकर गुज़रते हैं और रूम में केवल अंतिम 100 रखे जाते हैं",
        retention:
          "फ़ाइल रूम 30 मिनट बाद, कैमरा और स्थान रूम 15–60 मिनट बाद, और चैट रूम 15 मिनट से 24 घंटे बाद (रूम बनाते समय चुना जाता है) समाप्त हो जाते हैं। रूम के समाप्त होने पर उसमें मौजूद सब कुछ हटा दिया जाता है।",
      },
      {
        category: "निर्माण सीमा काउंटर (दुरुपयोग रोकथाम)",
        where: "हमारे सर्वर पर, एक Cloudflare Durable Object में: प्रतिदिन एक काउंटर, जिसकी कुंजी आपके IP पते का नमक-युक्त SHA-256 हैश है। आपका कच्चा IP पता कभी संग्रहीत या लॉग नहीं किया जाता।",
        retention: "काउंट केवल वर्तमान UTC दिन के लिए मौजूद रहते हैं और अगले दिन के शुरू होते ही हटा दिए जाते हैं। इनका उपयोग केवल यह सीमित करने के लिए होता है कि कितने शेड्यूल इवेंट और शेयर रूम बनाए जा सकते हैं, ताकि एक स्वचालित क्लाइंट सभी के लिए सेवा समाप्त न कर दे।",
      },
      {
        category: "तृतीय-पक्ष लुकअप सेवाओं को भेजे गए प्रश्न",
        where: "केवल तब जब आप वे टूल चलाते हैं: DOI लुकअप आपके द्वारा दर्ज किया गया DOI Crossref (api.crossref.org) को भेजता है, और मानचित्र की स्थान खोज आपका खोज पाठ OpenStreetMap की Nominatim सेवा को भेजती है; मानचित्र छवियाँ OpenStreetMap के टाइल सर्वर (tile.openstreetmap.org) से लोड होती हैं।",
        retention: "प्रश्न केवल आपके लुकअप का उत्तर देने के लिए भेजा जाता है, पृष्ठभूमि में कभी नहीं। वे सेवाएँ तृतीय पक्षों द्वारा चलाई जाती हैं, इसलिए उनके लॉग पर उनकी अपनी नीतियाँ लागू होती हैं।",
      },
      {
        category: "डिवाइस पर चलने वाले टूल द्वारा डाउनलोड की गई मॉडल और इंजन फ़ाइलें",
        where: "किसी टूल के पहले उपयोग पर आपका ब्राउज़र उन्हें सीधे प्रकाशक के CDN से डाउनलोड करता है: AI मॉडल Hugging Face से, OCR इंजन और भाषा फ़ाइलें jsDelivr (cdn.jsdelivr.net) से, और पृष्ठभूमि हटाने की सामग्री staticimgly.com से।",
        retention: "डाउनलोड में आपका कोई इनपुट शामिल नहीं होता। फ़ाइलें फिर आपके डिवाइस पर कैश हो जाती हैं — ऊपर दी गई डाउनलोड की गई AI मॉडल फ़ाइलों वाली पंक्ति देखें — जब तक आप कैश न हटाएँ।",
      },
      {
        category: "वाक् पहचान (सेंसर टूल में वाक्-से-पाठ)",
        where: "वह टूल आपके ब्राउज़र के Web Speech API का उपयोग करता है। Chrome और Edge में पहचान ब्राउज़र निर्माता के सर्वर पर चलती है, इसलिए आपका ऑडियो वहाँ भेजा जाता है (Chrome के लिए Google को) — हमें नहीं।",
        retention: "यह साइट केवल तैयार पाठ प्राप्त करती है और आपके ऑडियो को कभी संग्रहीत या अपलोड नहीं करती। टूल का अपना पृष्ठ शुरू करने से पहले यह बताता है।",
      },
      {
        category: "HTTP जाँच और SEO टूल द्वारा लाए गए पृष्ठ",
        where: "जब आप इन टूल में कोई पता दर्ज करते हैं, तो आपका ब्राउज़र सीधे उस पते से जुड़ता है, बिल्कुल वैसे ही जैसे आपने उसे खोला हो: आपके द्वारा बताई गई साइट आपका अनुरोध प्राप्त करती है और आपका IP पता देखती है।",
        retention: "परिणाम केवल आपके ब्राउज़र में दिखाया जाता है; लाने के बारे में कुछ भी हमारे पास संग्रहीत या हमें भेजा नहीं जाता।",
      },
    ],
    neverHeading: "हम कभी क्या एकत्र नहीं करते",
    neverItems: [
      "खाते: Yunedia Tools में साइन-अप नहीं है, इसलिए हम आपके नाम, ईमेल पते या पासवर्ड नहीं रखते।",
      "टूल में आपका इनपुट कभी भी संग्रहण या विश्लेषण के लिए अपलोड नहीं किया जाता, और विज्ञापन के लिए कभी उपयोग नहीं होता। हमारे सर्वर पर एकमात्र डेटा वही है जो आप स्पष्ट रूप से किसी शेड्यूल इवेंट या शेयर रूम में बनाते हैं (ऊपर की तालिका देखें)।",
      "कोई क्रॉस-साइट ट्रैकिंग नहीं, कोई डिवाइस फ़िंगरप्रिंटिंग नहीं, और व्यक्तिगत डेटा की कोई बिक्री या साझाकरण नहीं।",
      "कैमरा छवियाँ और स्थान डेटा कभी कहीं सहेजे नहीं जाते। रिकॉर्डिंग केवल तभी मौजूद होती हैं जब आप रिकॉर्डर टूल में उन्हें स्वयं रिकॉर्ड करके सहेजते हैं, और वे आपके डिवाइस पर ही रहती हैं।",
    ],
    otherOriginsHeading: "अन्य टूल उपडोमेन पर संग्रहीत डेटा",
    otherOriginsIntro:
      "प्रत्येक टूल उपडोमेन का अपना संग्रहण होता है, जिसे यह पृष्ठ न पढ़ सकता है और न मिटा सकता है। वहाँ उसका डेटा देखने या हटाने के लिए टूल खोलें, या अपने ब्राउज़र में उस उपडोमेन का साइट डेटा साफ़ करें। हर अन्य टूल भी अपनी सेटिंग अपने ही उपडोमेन पर रखता है।",
    otherOrigins: [
      { toolId: "memo", note: "मेमो, चेकलिस्ट और काउंटर, IndexedDB में (डेटाबेस “yunedia-notes”)।" },
      { toolId: "flashcards", note: "फ़्लैशकार्ड डेक और समीक्षा प्रगति, IndexedDB में (डेटाबेस “yunedia-study”)।" },
      { toolId: "closet", note: "अलमारी की वस्तुएँ और उनकी तस्वीरें, IndexedDB में (डेटाबेस “yunedia-closet”)।" },
      { toolId: "asset-tracker", note: "संपत्ति रिकॉर्ड, IndexedDB में (डेटाबेस “yunedia-finance”)।" },
      { toolId: "map", note: "सहेजे गए स्थान, IndexedDB में (डेटाबेस “yunedia-map”)।" },
      { toolId: "audio-recorder", note: "आपके द्वारा सहेजी गई रिकॉर्डिंग, IndexedDB में (डेटाबेस “yunedia-sensors”)।" },
      { toolId: "paint", note: "कैनवास स्नैपशॉट और इतिहास, IndexedDB में।" },
      { toolId: "image-tools", note: "आपके द्वारा स्पष्ट रूप से सहेजी गई छवियाँ, IndexedDB में।" },
      { toolId: "ai-transcription", note: "डाउनलोड की गई AI मॉडल फ़ाइलें, Cache Storage में — उस पृष्ठ का मॉडल भाग उन्हें हटा सकता है।" },
      { toolId: "image-ocr", note: "डाउनलोड किया गया OCR भाषा डेटा IndexedDB (डेटाबेस “keyval-store”) में रहता है। पहचान परिणाम और छवियाँ सहेजी नहीं जातीं।" },
      { toolId: "step-counter", note: "अनुमानित दैनिक कदम संख्या localStorage में — प्रतिदिन एक प्रविष्टि; 30 दिन से पुरानी प्रविष्टियाँ स्वचालित रूप से हटा दी जाती हैं।" },
    ],
  },
  ar: {
    description:
      "اعرض وأدر البيانات التي يخزنها Yunedia Tools في هذا المتصفح لصالح tools.yunedia.com: ما الذي يُخزَّن، وكم من المساحة يشغل، وكيف تصدّره أو تحذفه.",
    intro: [
      "تقيس هذه الصفحة، مباشرة في متصفحك، ما هو مخزَّن لصالح tools.yunedia.com — عنوان الويب الخاص بالبوابة نفسها (أصلها). تُحسب القائمة على جهازك ولا تُرسل إلينا أبدًا.",
      "تخزين المتصفح منفصل بحسب الأصل، لذا لا تستطيع هذه الصفحة رؤية أو حذف البيانات التي حفظتها الأدوات ضمن نطاقاتها الفرعية الخاصة (مثل memo.yunedia.com). يربط القسم الأخير من هذه الصفحة بالأدوات التي تحتفظ بتلك البيانات.",
    ],
    thisDeviceHeading: "المخزَّن لهذا الأصل",
    loadingLabel: "جارٍ قراءة تخزين هذا المتصفح…",
    estimateLabel: "التخزين الذي يستخدمه هذا الأصل (تقدير المتصفح): {usage} من {quota}",
    estimateUnavailable: "هذا المتصفح لا يقدم تقديرًا للتخزين.",
    localHeading: "التخزين المحلي",
    groupToolState: "إعدادات الأدوات والعمل الجاري",
    groupWorkspace: "بيانات مساحة العمل (المفضلة والمفتوحة مؤخرًا والمذكرة والمهام وسير العمل المحفوظ)",
    groupSearchMisses: "عمليات بحث بلا نتائج",
    groupOther: "إدخالات أخرى",
    sessionHeading: "تخزين الجلسة",
    sessionNote: "يمحو المتصفح تخزين الجلسة عند إغلاق علامة التبويب.",
    emptyLabel: "لا شيء مخزَّن.",
    emptyAllLabel:
      "لا يوجد شيء مخزَّن لهذا الأصل الآن. الأدوات التي تحفظ الإعدادات أو العمل على tools.yunedia.com ستضيف إدخالات هنا.",
    deleteLabel: "حذف",
    confirmDeleteLabel: "انقر مرة أخرى للتأكيد",
    exportLabel: "تصدير التخزين المحلي كـ JSON",
    clearAllLabel: "حذف كل بيانات هذا الأصل",
    confirmClearAllLabel: "انقر مرة أخرى لحذف كل شيء",
    clearedLabel: "تم الحذف. تم تحديث القوائم أدناه.",
    clearScopeNote: "يحذف «حذف كل شيء» التخزين المحلي وتخزين الجلسة وقواعد بيانات IndexedDB وذاكرات التخزين المؤقت لهذا الأصل، ويحذف أيضًا ملفَّي تعريف الارتباط المشتركين («yunedia-tools-prefs» و«yunedia-tools-recents»)، ما يعيد تعيين اللغة والمظهر وقائمة الأدوات المستخدمة مؤخرًا على جميع النطاقات الفرعية لـ Yunedia Tools. لا يمكنه حذف البيانات المحفوظة على نطاقات فرعية أخرى للأدوات — راجع القسم الأخير من هذه الصفحة. إذا لم يسمح متصفحك لهذه الصفحة بإدراج قواعد بيانات IndexedDB، فقد تبقى بعض القواعد؛ ومسح بيانات الموقع في المتصفح يزيل كل شيء.",
    indexedDbHeading: "قواعد بيانات IndexedDB",
    indexedDbNote: "قواعد البيانات الموجودة على هذا الأصل. حذف إحداها يزيل السجلات المخزنة فيها.",
    indexedDbUnsupported:
      "هذا المتصفح لا يسمح للصفحات بسرد قواعد بيانات IndexedDB الخاصة بها، لذا لا يمكن عرضها هنا. مسح بيانات الموقع في متصفحك يزيلها على أي حال.",
    cacheHeading: "الملفات المخزنة مؤقتًا (Cache Storage)",
    cacheNote:
      "ذواكر التخزين المؤقت على هذا الأصل — على سبيل المثال ملفات نماذج الذكاء الاصطناعي على الجهاز التي ينزّلها استوديو سير العمل لنسخ الصوت. حذف ذاكرة مؤقتة يزيل تلك الملفات فقط؛ وتُنزَّل مجددًا عند الاستخدام التالي.",
    cacheEntriesLabel: "{count} ملف",
    classificationHeading: "ما البيانات الموجودة، وأين تعيش",
    classificationIntro:
      "صُمم Yunedia Tools بحيث يبقى كل شيء تقريبًا على جهازك. يسرد الجدول أدناه كل فئة من البيانات التي تنشئها المنصة، وأين تُحفظ، وكم تبقى.",
    tableCategory: "البيانات",
    tableWhere: "أين تُحفظ",
    tableRetention: "كم تبقى",
    rows: [
      {
        category: "إعدادات الأدوات والعمل الجاري",
        where:
          "على جهازك فقط — في localStorage أو sessionStorage أو IndexedDB على النطاق الفرعي الخاص بكل أداة (مثل clock.yunedia.com أو calc.yunedia.com)",
        retention:
          "حتى تحذفها أو تمسح بيانات الموقع. يختفي تخزين الجلسة عند إغلاق علامة التبويب.",
      },
      {
        category: "بيانات مساحة عمل البوابة: المفضلة والأدوات المفتوحة مؤخرًا ومذكرة مساحة العمل ومهامها وتعريفات سير العمل المحفوظة",
        where: "على جهازك فقط — في localStorage على tools.yunedia.com",
        retention: "حتى تحذفها في القائمة أعلاه أو تمسح بيانات الموقع.",
      },
      {
        category: "إعدادات اللغة والمظهر",
        where:
          "ملف تعريف ارتباط من الطرف الأول باسم «yunedia-tools-prefs»، مشترك عبر *.yunedia.com؛ ويُحفظ المظهر أيضًا في localStorage كاحتياط",
        retention: "يُحفظ ملف تعريف الارتباط لمدة سنة واحدة ولا يحتوي إلا على الإعدادين اللذين اخترتهما.",
      },
      {
        category: "الأدوات المستخدمة مؤخرًا",
        where: "ملف تعريف ارتباط من الطرف الأول باسم «yunedia-tools-recents»، مشترك عبر *.yunedia.com",
        retention: "يُحفظ لمدة 30 يومًا. يحتوي فقط على معرّفات الأدوات (حتى 8) — ولا يحتوي أبدًا على مدخلاتك.",
      },
      {
        category: "عمليات بحث بلا نتائج",
        where: "على جهازك فقط — في localStorage على tools.yunedia.com (المفتاح «yt-search-misses»)",
        retention:
          "حتى 50 عملية بحث، الأحدث أولًا. لا تُرسل إلى أي مكان أبدًا؛ وُضعت فقط لكي يمكن فحص عمليات البحث الفاشلة على الجهاز نفسه.",
      },
      {
        category: "ملفات نماذج الذكاء الاصطناعي المنزَّلة",
        where:
          "في Cache Storage («transformers-cache») على النطاقات الفرعية لأدوات الذكاء الاصطناعي — وعلى tools.yunedia.com عندما يشغّل استوديو سير العمل نموذجًا تُخزَّن بيانات لغة OCR مؤقتًا أيضًا على جهازك، في IndexedDB (قاعدة البيانات «keyval-store»)، على أصلي الصور والبوابة.",
        retention:
          "حتى تحذف ذاكرة التخزين المؤقت (في صفحات أدوات الذكاء الاصطناعي، أو أعلاه لهذا الأصل) أو تمسح بيانات الموقع.",
      },
      {
        category: "أحداث الجدولة التي تنشئها",
        where:
          "على خادمنا، في Cloudflare Durable Object: عنوان الحدث والفترات الزمنية وأسماء المجيبين وإجاباتهم",
        retention: "تُحذف تلقائيًا بعد 90 يومًا من إنشاء الحدث.",
      },
      {
        category: "غرف المشاركة: الملفات والكاميرا والموقع والدردشة",
        where:
          "تُحفظ بيانات الغرفة في Cloudflare Durable Object. تنتقل الملفات وفيديو الكاميرا والموقع مباشرة بين المتصفحات عبر WebRTC ولا تُخزَّن على الخادم؛ تمر رسائل الدردشة عبر الخادم ويُحتفظ فقط بآخر 100 رسالة في الغرفة",
        retention:
          "تنتهي غرف الملفات بعد 30 دقيقة، وغرف الكاميرا والموقع بعد 15–60 دقيقة، وغرف الدردشة بعد 15 دقيقة إلى 24 ساعة (يُختار عند إنشاء الغرفة). يُحذف كل ما في الغرفة عند انتهائها.",
      },
      {
        category: "عدادات حد الإنشاء (منع إساءة الاستخدام)",
        where: "على خادمنا، في Cloudflare Durable Object: عداد واحد لكل يوم، مفتاحه تجزئة SHA-256 مملّحة لعنوان IP الخاص بك. لا يُخزَّن عنوان IP الخام ولا يُسجَّل أبدًا.",
        retention: "توجد العدادات ليوم UTC الحالي فقط وتُحذف عند بدء اليوم التالي. وُضعت فقط لتحديد عدد أحداث الجدولة وغرف المشاركة التي يمكن إنشاؤها، حتى لا يستنفد عميل آلي واحد الخدمة للجميع.",
      },
      {
        category: "استعلامات تُرسل إلى خدمات بحث تابعة لجهات خارجية",
        where: "فقط عند تشغيل تلك الأدوات: يرسل بحث DOI الرقم الذي تدخله إلى Crossref (api.crossref.org)، ويرسل بحث الأماكن في الخريطة نص بحثك إلى خدمة Nominatim من OpenStreetMap؛ وتُحمَّل صور الخريطة من خوادم بلاطات OpenStreetMap (tile.openstreetmap.org).",
        retention: "يُرسل الاستعلام فقط للإجابة عن بحثك، ولا يُرسل في الخلفية أبدًا. تدير تلك الخدمات جهات خارجية، لذا تحكم سياساتها أي سجلات تحتفظ بها.",
      },
      {
        category: "ملفات النماذج والمحركات التي تنزّلها الأدوات على الجهاز",
        where: "ينزّلها متصفحك مباشرة من شبكة CDN الخاصة بالناشر عند أول استخدام للأداة: نماذج الذكاء الاصطناعي من Hugging Face، ومحرك OCR وملفات اللغة من jsDelivr (cdn.jsdelivr.net)، وموارد إزالة الخلفية من staticimgly.com.",
        retention: "لا تحمل التنزيلات أيًا من مدخلاتك. تُخزَّن الملفات بعد ذلك مؤقتًا على جهازك — راجع صف ملفات نماذج الذكاء الاصطناعي المنزَّلة أعلاه — حتى تحذف ذاكرة التخزين المؤقت.",
      },
      {
        category: "التعرف على الكلام (أداة تحويل الكلام إلى نص في أدوات المستشعرات)",
        where: "تستخدم تلك الأداة Web Speech API في متصفحك. في Chrome وEdge، يعمل التعرف على خوادم صانع المتصفح، فيُرسل صوتك إلى هناك (في Chrome، إلى Google) — وليس إلينا.",
        retention: "يتلقى هذا الموقع النص النهائي فقط ولا يخزّن صوتك أو يرفعه أبدًا. تنص صفحة الأداة نفسها على ذلك قبل أن تبدأ.",
      },
      {
        category: "الصفحات التي تجلبها أدوات فحص HTTP وSEO",
        where: "عندما تدخل عنوانًا في تلك الأدوات، يتصل متصفحك بذلك العنوان مباشرة، تمامًا كما لو كنت زرته: يتلقى الموقع الذي تحدده طلبك ويرى عنوان IP الخاص بك.",
        retention: "تظهر النتيجة في متصفحك فقط؛ ولا يُخزَّن لدينا ولا يُرسل إلينا أي شيء عن عملية الجلب.",
      },
    ],
    neverHeading: "ما لا نجمعه أبدًا",
    neverItems: [
      "الحسابات: لا يوجد تسجيل في Yunedia Tools، لذا لا نحتفظ بأسماء أو عناوين بريد إلكتروني أو كلمات مرور.",
      "لا تُرفع مدخلاتك في الأدوات أبدًا للتخزين أو التحليل، ولا تُستخدم أبدًا للإعلانات. البيانات الوحيدة على خادمنا هي ما تنشئه صراحة في حدث جدولة أو غرفة مشاركة (راجع الجدول أعلاه).",
      "لا تتبع عبر المواقع، ولا بصمة للجهاز، ولا بيع أو مشاركة للبيانات الشخصية.",
      "لا تُحفظ صور الكاميرا وبيانات الموقع في أي مكان أبدًا. لا توجد التسجيلات إلا عندما تسجّلها وتحفظها بنفسك في أداة التسجيل، وتبقى على جهازك.",
    ],
    otherOriginsHeading: "بيانات مخزنة على نطاقات فرعية أخرى للأدوات",
    otherOriginsIntro:
      "لكل نطاق فرعي لأداة تخزينه الخاص، الذي لا تستطيع هذه الصفحة قراءته أو مسحه. افتح الأداة لعرض بياناتها أو حذفها هناك، أو امسح بيانات موقع ذلك النطاق الفرعي في متصفحك. وكل أداة أخرى تحتفظ كذلك بإعداداتها على نطاقها الفرعي الخاص.",
    otherOrigins: [
      { toolId: "memo", note: "المذكرات وقوائم التحقق والعدادات، في IndexedDB (قاعدة البيانات «yunedia-notes»)." },
      { toolId: "flashcards", note: "مجموعات البطاقات وتقدم المراجعة، في IndexedDB (قاعدة البيانات «yunedia-study»)." },
      { toolId: "closet", note: "عناصر الخزانة وصورها، في IndexedDB (قاعدة البيانات «yunedia-closet»)." },
      { toolId: "asset-tracker", note: "سجلات الأصول، في IndexedDB (قاعدة البيانات «yunedia-finance»)." },
      { toolId: "map", note: "الأماكن المحفوظة، في IndexedDB (قاعدة البيانات «yunedia-map»)." },
      { toolId: "audio-recorder", note: "التسجيلات التي حفظتها، في IndexedDB (قاعدة البيانات «yunedia-sensors»)." },
      { toolId: "paint", note: "لقطات اللوحة والسجل، في IndexedDB." },
      { toolId: "image-tools", note: "الصور التي حفظتها صراحة، في IndexedDB." },
      { toolId: "ai-transcription", note: "ملفات نماذج الذكاء الاصطناعي المنزَّلة، في Cache Storage — يمكن لقسم النماذج في تلك الصفحة حذفها." },
      { toolId: "image-ocr", note: "بيانات لغة OCR المنزَّلة، في IndexedDB (قاعدة البيانات «keyval-store»). لا تُحفظ نتائج التعرف ولا الصور." },
      { toolId: "step-counter", note: "عدد الخطوات اليومي التقديري، في localStorage — إدخال واحد لكل يوم؛ وتُحذف الإدخالات الأقدم من 30 يومًا تلقائيًا." },
    ],
  },
  id: {
    description:
      "Lihat dan kelola data yang disimpan Yunedia Tools di browser ini untuk tools.yunedia.com: apa yang disimpan, berapa ruang yang dipakai, dan cara mengekspor atau menghapusnya.",
    intro: [
      "Halaman ini mengukur, secara langsung di browser Anda, apa yang tersimpan untuk tools.yunedia.com — alamat web portal itu sendiri (origin-nya). Inventaris ini dihitung di perangkat Anda dan tidak pernah dikirim kepada kami.",
      "Penyimpanan browser dipisahkan per origin, jadi halaman ini tidak dapat melihat atau menghapus data yang disimpan alat di subdomain mereka sendiri (misalnya memo.yunedia.com). Bagian terakhir halaman ini menautkan ke alat yang menyimpan data tersebut.",
    ],
    thisDeviceHeading: "Tersimpan untuk origin ini",
    loadingLabel: "Membaca penyimpanan browser ini…",
    estimateLabel: "Penyimpanan yang digunakan origin ini (perkiraan browser): {usage} dari {quota}",
    estimateUnavailable: "Browser ini tidak melaporkan perkiraan penyimpanan.",
    localHeading: "Penyimpanan lokal",
    groupToolState: "Pengaturan alat dan pekerjaan yang sedang berlangsung",
    groupWorkspace: "Data ruang kerja (favorit, baru dibuka, memo, tugas, alur kerja tersimpan)",
    groupSearchMisses: "Pencarian tanpa hasil",
    groupOther: "Entri lain",
    sessionHeading: "Penyimpanan sesi",
    sessionNote: "Penyimpanan sesi dihapus oleh browser saat tab ditutup.",
    emptyLabel: "Tidak ada yang tersimpan.",
    emptyAllLabel:
      "Saat ini tidak ada yang tersimpan untuk origin ini. Alat yang menyimpan pengaturan atau pekerjaan di tools.yunedia.com akan menambahkan entri di sini.",
    deleteLabel: "Hapus",
    confirmDeleteLabel: "Klik lagi untuk mengonfirmasi",
    exportLabel: "Ekspor penyimpanan lokal sebagai JSON",
    clearAllLabel: "Hapus semua data untuk origin ini",
    confirmClearAllLabel: "Klik lagi untuk menghapus semuanya",
    clearedLabel: "Terhapus. Daftar di bawah telah diperbarui.",
    clearScopeNote: "“Hapus semua” menghapus penyimpanan lokal, penyimpanan sesi, basis data IndexedDB, dan cache asal ini, serta menghapus dua cookie bersama (“yunedia-tools-prefs” dan “yunedia-tools-recents”), yang mengatur ulang bahasa, tema, dan daftar alat yang baru digunakan di semua subdomain Yunedia Tools. Fitur ini tidak dapat menghapus data yang disimpan di subdomain alat lain — lihat bagian terakhir halaman ini. Jika browser Anda tidak mengizinkan halaman ini mencantumkan basis data IndexedDB, beberapa basis data mungkin tersisa; menghapus data situs di browser akan menghapus semuanya.",
    indexedDbHeading: "Database IndexedDB",
    indexedDbNote: "Database yang ada di origin ini. Menghapus satu database akan menghapus catatan di dalamnya.",
    indexedDbUnsupported:
      "Browser ini tidak mengizinkan halaman mencantumkan database IndexedDB-nya, jadi database tersebut tidak dapat ditampilkan di sini. Menghapus data situs di browser Anda tetap akan menghapusnya.",
    cacheHeading: "File dalam cache (Cache Storage)",
    cacheNote:
      "Cache yang ada di origin ini — misalnya file model AI di perangkat yang diunduh Studio Alur Kerja untuk mentranskripsikan audio. Menghapus cache hanya menghapus file-file tersebut; file akan diunduh lagi pada penggunaan berikutnya.",
    cacheEntriesLabel: "{count} file",
    classificationHeading: "Data apa saja yang ada, dan di mana disimpan",
    classificationIntro:
      "Yunedia Tools dirancang agar hampir semuanya tetap berada di perangkat Anda. Tabel di bawah mencantumkan setiap kategori data yang dibuat platform, di mana data itu disimpan, dan berapa lama.",
    tableCategory: "Data",
    tableWhere: "Di mana disimpan",
    tableRetention: "Berapa lama disimpan",
    rows: [
      {
        category: "Pengaturan alat dan pekerjaan yang sedang berlangsung",
        where:
          "Hanya di perangkat Anda — di localStorage, sessionStorage, atau IndexedDB pada subdomain masing-masing alat (misalnya clock.yunedia.com atau calc.yunedia.com)",
        retention:
          "Sampai Anda menghapusnya atau menghapus data situs. Penyimpanan sesi hilang saat tab ditutup.",
      },
      {
        category: "Data ruang kerja portal: favorit, alat yang baru dibuka, memo dan tugas ruang kerja, definisi alur kerja tersimpan",
        where: "Hanya di perangkat Anda — di localStorage pada tools.yunedia.com",
        retention: "Sampai Anda menghapusnya di daftar di atas atau menghapus data situs.",
      },
      {
        category: "Pengaturan bahasa dan tema",
        where:
          "Cookie pihak pertama bernama “yunedia-tools-prefs”, dibagikan di *.yunedia.com; tema juga disimpan di localStorage sebagai cadangan",
        retention: "Cookie disimpan selama 1 tahun dan hanya berisi dua pengaturan yang Anda pilih.",
      },
      {
        category: "Alat yang baru digunakan",
        where: "Cookie pihak pertama bernama “yunedia-tools-recents”, dibagikan di *.yunedia.com",
        retention: "Disimpan selama 30 hari. Isinya hanya ID alat (maksimal 8) — tidak pernah masukan Anda.",
      },
      {
        category: "Pencarian tanpa hasil",
        where: "Hanya di perangkat Anda — di localStorage pada tools.yunedia.com (kunci “yt-search-misses”)",
        retention:
          "Hingga 50 pencarian, yang terbaru di depan. Tidak pernah dikirim ke mana pun; ada hanya agar pencarian yang gagal dapat diperiksa di perangkat itu sendiri.",
      },
      {
        category: "File model AI yang diunduh",
        where:
          "Di Cache Storage (“transformers-cache”) pada subdomain alat AI — dan di tools.yunedia.com saat Studio Alur Kerja menjalankan model Data bahasa OCR juga dicache di perangkat Anda, di IndexedDB (basis data “keyval-store”), pada asal gambar dan portal.",
        retention:
          "Sampai Anda menghapus cache (di halaman alat AI, atau di atas untuk origin ini) atau menghapus data situs.",
      },
      {
        category: "Acara penjadwalan yang Anda buat",
        where:
          "Di server kami, dalam Cloudflare Durable Object: judul acara, slot waktu, serta nama dan jawaban responden",
        retention: "Dihapus otomatis 90 hari setelah acara dibuat.",
      },
      {
        category: "Ruang berbagi: file, kamera, lokasi, dan obrolan",
        where:
          "Data ruang disimpan dalam Cloudflare Durable Object. File, video kamera, dan lokasi berpindah langsung antar browser melalui WebRTC dan tidak disimpan di server; pesan obrolan melewati server dan hanya 100 pesan terakhir yang disimpan di ruang",
        retention:
          "Ruang file berakhir setelah 30 menit, ruang kamera dan lokasi setelah 15–60 menit, dan ruang obrolan setelah 15 menit hingga 24 jam (dipilih saat ruang dibuat). Semua isi ruang dihapus saat ruang berakhir.",
      },
      {
        category: "Penghitung batas pembuatan (pencegahan penyalahgunaan)",
        where: "Di server kami, dalam Cloudflare Durable Object: satu penghitung per hari, dengan kunci berupa hash SHA-256 bergaram dari alamat IP Anda. Alamat IP mentah Anda tidak pernah disimpan atau dicatat.",
        retention: "Penghitung hanya ada untuk hari UTC saat ini dan dihapus saat hari berikutnya dimulai. Fungsinya hanya membatasi berapa banyak acara penjadwalan dan ruang berbagi yang dapat dibuat, agar satu klien otomatis tidak menghabiskan layanan untuk semua orang.",
      },
      {
        category: "Kueri yang dikirim ke layanan pencarian pihak ketiga",
        where: "Hanya saat Anda menjalankan alat tersebut: pencarian DOI mengirim DOI yang Anda masukkan ke Crossref (api.crossref.org), dan pencarian tempat di peta mengirim teks pencarian Anda ke layanan Nominatim milik OpenStreetMap; gambar peta dimuat dari server ubin OpenStreetMap (tile.openstreetmap.org).",
        retention: "Kueri dikirim hanya untuk menjawab pencarian Anda, tidak pernah di latar belakang. Layanan tersebut dijalankan oleh pihak ketiga, jadi kebijakan mereka sendiri yang mengatur log yang mereka simpan.",
      },
      {
        category: "File model dan mesin yang diunduh oleh alat di perangkat",
        where: "Diunduh langsung oleh browser Anda dari CDN penerbit saat pertama kali menggunakan alat: model AI dari Hugging Face, mesin dan file bahasa OCR dari jsDelivr (cdn.jsdelivr.net), dan aset penghapus latar dari staticimgly.com.",
        retention: "Unduhan tidak membawa masukan Anda sama sekali. File kemudian dicache di perangkat Anda — lihat baris file model AI yang diunduh di atas — sampai Anda menghapus cache.",
      },
      {
        category: "Pengenalan ucapan (ucapan ke teks pada alat sensor)",
        where: "Alat itu menggunakan Web Speech API browser Anda. Di Chrome dan Edge, pengenalan berjalan di server pembuat browser, jadi audio Anda dikirim ke sana (untuk Chrome, ke Google) — bukan ke kami.",
        retention: "Situs ini hanya menerima teks yang sudah jadi dan tidak pernah menyimpan atau mengunggah audio Anda. Halaman alat itu sendiri menyatakan hal ini sebelum Anda mulai.",
      },
      {
        category: "Halaman yang diambil oleh alat pemeriksaan HTTP dan SEO",
        where: "Saat Anda memasukkan alamat di alat tersebut, browser Anda terhubung langsung ke alamat itu, persis seperti jika Anda mengunjunginya: situs yang Anda sebutkan menerima permintaan Anda dan melihat alamat IP Anda.",
        retention: "Hasil hanya ditampilkan di browser Anda; tidak ada hal tentang pengambilan itu yang disimpan oleh kami atau dikirimkan kepada kami.",
      },
    ],
    neverHeading: "Yang tidak pernah kami kumpulkan",
    neverItems: [
      "Akun: Yunedia Tools tidak memiliki pendaftaran, jadi kami tidak menyimpan nama, alamat email, atau kata sandi Anda.",
      "Masukan Anda ke alat tidak pernah diunggah untuk penyimpanan atau analisis, dan tidak pernah digunakan untuk iklan. Satu-satunya data di server kami adalah yang Anda buat secara eksplisit dalam acara penjadwalan atau ruang berbagi (lihat tabel di atas).",
      "Tidak ada pelacakan lintas situs, tidak ada sidik jari perangkat, dan tidak ada penjualan atau pembagian data pribadi.",
      "Gambar kamera dan data lokasi tidak pernah disimpan di mana pun. Rekaman hanya ada jika Anda merekam dan menyimpannya sendiri di alat perekam, dan tetap berada di perangkat Anda.",
    ],
    otherOriginsHeading: "Data yang tersimpan di subdomain alat lain",
    otherOriginsIntro:
      "Setiap subdomain alat memiliki penyimpanannya sendiri, yang tidak dapat dibaca atau dihapus oleh halaman ini. Buka alat tersebut untuk melihat atau menghapus datanya di sana, atau hapus data situs subdomain itu di browser Anda. Setiap alat lain juga menyimpan pengaturannya sendiri di subdomain-nya sendiri.",
    otherOrigins: [
      { toolId: "memo", note: "Memo, daftar periksa, dan penghitung, di IndexedDB (database “yunedia-notes”)." },
      { toolId: "flashcards", note: "Dek kartu flash dan kemajuan tinjauan, di IndexedDB (database “yunedia-study”)." },
      { toolId: "closet", note: "Item lemari dan fotonya, di IndexedDB (database “yunedia-closet”)." },
      { toolId: "asset-tracker", note: "Catatan aset, di IndexedDB (database “yunedia-finance”)." },
      { toolId: "map", note: "Tempat tersimpan, di IndexedDB (database “yunedia-map”)." },
      { toolId: "audio-recorder", note: "Rekaman yang Anda simpan, di IndexedDB (database “yunedia-sensors”)." },
      { toolId: "paint", note: "Cuplikan kanvas dan riwayat, di IndexedDB." },
      { toolId: "image-tools", note: "Gambar yang Anda simpan secara eksplisit, di IndexedDB." },
      { toolId: "ai-transcription", note: "File model AI yang diunduh, di Cache Storage — bagian model di halaman itu dapat menghapusnya." },
      { toolId: "image-ocr", note: "Data bahasa OCR yang diunduh, di IndexedDB (basis data “keyval-store”). Hasil pengenalan dan gambar tidak disimpan." },
      { toolId: "step-counter", note: "Perkiraan jumlah langkah harian, di localStorage — satu entri per hari; entri yang lebih lama dari 30 hari dihapus otomatis." },
    ],
  },
};

export interface StatusContent {
  description: string;
  intro: string[];
  generatedNote: string;
  generatedLabel: string;
  gitHeadLabel: string;
  overviewHeading: string;
  toolsLabel: string;
  deployedLabel: string;
  blockedLabel: string;
  publishedUrlsLabel: string;
  localesLabel: string;
  statusHeading: string;
  statusColumn: string;
  countColumn: string;
  statusNotStarted: string;
  statusInProgress: string;
  statusImplemented: string;
  statusVerified: string;
  statusDeployed: string;
  statusBlocked: string;
  budgetsHeading: string;
  budgetsNote: string;
  appColumn: string;
  budgetColumn: string;
  portalHomeHtmlLabel: string;
  tokenCounterLabel: string;
  blockedHeading: string;
  blockedIntro: string;
  reasonLabel: string;
  unblockLabel: string;
  urlsHeading: string;
  siteColumn: string;
  urlsNote: string;
  qualityHeading: string;
  qualityNote: string;
  searchCasesLabel: string;
  searchTop1Label: string;
  searchTop3Label: string;
  i18nDictsLabel: string;
  i18nProblemsLabel: string;
  a11yPagesLabel: string;
  a11yViolationsLabel: string;
  a11yRunLabel: string;
  contractIoLabel: string;
  contractSpecLabel: string;
  contractFaqLabel: string;
  contractOfflineLabel: string;
}

export const statusContent: Record<Locale, StatusContent> = {
  en: {
    description:
      "Live counts from the Yunedia Tools source repository: how many tools exist, how many are deployed, the published URL count, the performance budgets the automated checks enforce, and what is blocked and why.",
    intro: [
      "This page is generated from the source repository every time the portal is built. The numbers below are counts and limits taken from the tool registry, the sitemap rules and the check scripts — not analytics estimates.",
    ],
    generatedNote:
      "Generated at build time from the repository. If a number here disagrees with the live site, the live site is older than the source.",
    generatedLabel: "Generated",
    gitHeadLabel: "Source revision",
    overviewHeading: "Overview",
    toolsLabel: "Tools in the registry",
    deployedLabel: "Deployed",
    blockedLabel: "Blocked",
    publishedUrlsLabel: "Published URLs (all sitemaps, all locales)",
    localesLabel: "Locales",
    statusHeading: "Tools by status",
    statusColumn: "Status",
    countColumn: "Count",
    statusNotStarted: "Not started",
    statusInProgress: "In progress",
    statusImplemented: "Implemented",
    statusVerified: "Verified",
    statusDeployed: "Deployed",
    statusBlocked: "Blocked",
    budgetsHeading: "Performance budgets",
    budgetsNote:
      "These are budgets — the maximum sizes the automated checks allow — not measurements of the current pages. The weekly audit fails when a page exceeds its budget.",
    appColumn: "App",
    budgetColumn: "Initial JS budget",
    portalHomeHtmlLabel: "Portal home page (HTML)",
    tokenCounterLabel: "Token counter page (initial JS)",
    blockedHeading: "Blocked tools",
    blockedIntro:
      "These tools cannot be built yet because of an external dependency. Each entry states the reason and what would unblock it.",
    reasonLabel: "Reason",
    unblockLabel: "Unblocked when",
    urlsHeading: "Published URLs by site",
    siteColumn: "Site",
    urlsNote: "Counted with the same rules the sitemap files use: one URL per tool page (or portal page) in each of the 12 locales.",
    qualityHeading: "Automated quality checks",
    qualityNote: "These checks run against the source code and the built pages — they are not live traffic data. The search and translation checks re-run every time this page is generated; the accessibility audit runs separately on the built pages, and its date is shown with its results.",
    searchCasesLabel: "Search regression cases (curated queries, all locales)",
    searchTop1Label: "Search Top-1 accuracy",
    searchTop3Label: "Search Top-3 accuracy",
    i18nDictsLabel: "Translation dictionaries checked",
    i18nProblemsLabel: "Translation key gaps",
    a11yPagesLabel: "Accessibility audit: pages × themes checked (axe-core)",
    a11yViolationsLabel: "Accessibility audit: WCAG violation nodes",
    a11yRunLabel: "Accessibility audit run",
    contractIoLabel: "Tool contract: tools with declared input/output kinds",
    contractSpecLabel: "Tool contract: spec documents present",
    contractFaqLabel: "Deployed tool pages with an FAQ section",
    contractOfflineLabel: "Tools on offline-capable apps (service worker)",
  },
  ja: {
    description:
      "Yunedia Toolsのソースリポジトリから生成した実数：ツール数、公開済み数、公開URL数、自動チェックが強制する性能予算、そしてブロック中のツールとその理由。",
    intro: [
      "このページはポータルをビルドするたびにソースリポジトリから生成される。以下の数字は、ツールレジストリ、サイトマップの規則、チェックスクリプトから取得した件数と上限値であり、アクセス解析による推定値ではない。",
    ],
    generatedNote:
      "ビルド時にリポジトリから生成。ここの数字と実際のサイトが食い違う場合、サイト側がソースより古い。",
    generatedLabel: "生成日時",
    gitHeadLabel: "ソースのリビジョン",
    overviewHeading: "概要",
    toolsLabel: "レジストリ内のツール数",
    deployedLabel: "公開済み",
    blockedLabel: "ブロック中",
    publishedUrlsLabel: "公開URL数（全サイトマップ・全言語）",
    localesLabel: "言語数",
    statusHeading: "状態別ツール数",
    statusColumn: "状態",
    countColumn: "件数",
    statusNotStarted: "未着手",
    statusInProgress: "作業中",
    statusImplemented: "実装済み",
    statusVerified: "検証済み",
    statusDeployed: "公開済み",
    statusBlocked: "ブロック中",
    budgetsHeading: "性能予算",
    budgetsNote:
      "これは予算、つまり自動チェックが許容する上限値であり、現在のページの実測値ではない。ページが予算を超えると週次監査が失敗する。",
    appColumn: "アプリ",
    budgetColumn: "初期JS予算",
    portalHomeHtmlLabel: "ポータル トップページ（HTML）",
    tokenCounterLabel: "トークンカウンター（初期JS）",
    blockedHeading: "ブロック中のツール",
    blockedIntro:
      "外部の依存条件のため、まだ作れないツール。各項目に理由と解除条件を示す。",
    reasonLabel: "理由",
    unblockLabel: "解除条件",
    urlsHeading: "サイト別 公開URL数",
    siteColumn: "サイト",
    urlsNote: "サイトマップファイルと同じ規則で集計した：ツールページ（またはポータルページ）1件につき12言語分のURL。",
    qualityHeading: "自動品質チェック",
    qualityNote: "これらのチェックはソースコードとビルド済みページに対して実行されるもので、実際のアクセスデータではない。検索と翻訳のチェックはこのページが生成されるたびに再実行される。アクセシビリティ監査はビルド済みページに対して別途実行され、その実施日を結果とともに示す。",
    searchCasesLabel: "検索回帰テストのケース数（精選クエリ・全言語）",
    searchTop1Label: "検索 Top-1 精度",
    searchTop3Label: "検索 Top-3 精度",
    i18nDictsLabel: "検査した翻訳辞書数",
    i18nProblemsLabel: "翻訳キーの欠落",
    a11yPagesLabel: "アクセシビリティ監査：検査したページ×テーマ数（axe-core）",
    a11yViolationsLabel: "アクセシビリティ監査：WCAG違反ノード数",
    a11yRunLabel: "アクセシビリティ監査の実施日時",
    contractIoLabel: "ツール契約：入出力の種類が宣言されたツール",
    contractSpecLabel: "ツール契約：仕様ドキュメントがあるツール",
    contractFaqLabel: "FAQセクションのある公開中ツールページ",
    contractOfflineLabel: "オフライン対応アプリ（サービスワーカー）上のツール",
  },
  es: {
    description:
      "Cifras reales del repositorio de código de Yunedia Tools: cuántas herramientas hay, cuántas están publicadas, el número de URL publicadas, los presupuestos de rendimiento que aplican las comprobaciones automáticas y qué está bloqueado y por qué.",
    intro: [
      "Esta página se genera desde el repositorio de código cada vez que se compila el portal. Las cifras siguientes son recuentos y límites tomados del registro de herramientas, las reglas de los mapas del sitio y los scripts de comprobación, no estimaciones de analítica.",
    ],
    generatedNote:
      "Generado en tiempo de compilación desde el repositorio. Si una cifra no coincide con el sitio en vivo, el sitio es más antiguo que el código.",
    generatedLabel: "Generado",
    gitHeadLabel: "Revisión del código",
    overviewHeading: "Resumen",
    toolsLabel: "Herramientas en el registro",
    deployedLabel: "Publicadas",
    blockedLabel: "Bloqueadas",
    publishedUrlsLabel: "URL publicadas (todos los mapas del sitio, todos los idiomas)",
    localesLabel: "Idiomas",
    statusHeading: "Herramientas por estado",
    statusColumn: "Estado",
    countColumn: "Cantidad",
    statusNotStarted: "Sin empezar",
    statusInProgress: "En curso",
    statusImplemented: "Implementada",
    statusVerified: "Verificada",
    statusDeployed: "Publicada",
    statusBlocked: "Bloqueada",
    budgetsHeading: "Presupuestos de rendimiento",
    budgetsNote:
      "Son presupuestos —los tamaños máximos que permiten las comprobaciones automáticas—, no mediciones de las páginas actuales. La auditoría semanal falla cuando una página supera su presupuesto.",
    appColumn: "Aplicación",
    budgetColumn: "Presupuesto de JS inicial",
    portalHomeHtmlLabel: "Página principal del portal (HTML)",
    tokenCounterLabel: "Contador de tokens (JS inicial)",
    blockedHeading: "Herramientas bloqueadas",
    blockedIntro:
      "Estas herramientas aún no pueden construirse por una dependencia externa. Cada entrada indica el motivo y qué lo desbloquearía.",
    reasonLabel: "Motivo",
    unblockLabel: "Se desbloquea cuando",
    urlsHeading: "URL publicadas por sitio",
    siteColumn: "Sitio",
    urlsNote: "Contadas con las mismas reglas que usan los archivos de mapa del sitio: una URL por página de herramienta (o del portal) en cada uno de los 12 idiomas.",
    qualityHeading: "Comprobaciones de calidad automáticas",
    qualityNote: "Estas comprobaciones se ejecutan sobre el código fuente y las páginas generadas; no son datos de tráfico real. Las comprobaciones de búsqueda y traducción se repiten cada vez que se genera esta página; la auditoría de accesibilidad se ejecuta por separado sobre las páginas generadas y su fecha se muestra con sus resultados.",
    searchCasesLabel: "Casos de regresión de búsqueda (consultas seleccionadas, todos los idiomas)",
    searchTop1Label: "Precisión Top-1 de búsqueda",
    searchTop3Label: "Precisión Top-3 de búsqueda",
    i18nDictsLabel: "Diccionarios de traducción comprobados",
    i18nProblemsLabel: "Claves de traducción faltantes",
    a11yPagesLabel: "Auditoría de accesibilidad: páginas × temas comprobados (axe-core)",
    a11yViolationsLabel: "Auditoría de accesibilidad: nodos de infracción WCAG",
    a11yRunLabel: "Auditoría de accesibilidad realizada",
    contractIoLabel: "Contrato de herramientas: herramientas con tipos de entrada/salida declarados",
    contractSpecLabel: "Contrato de herramientas: documentos de especificación presentes",
    contractFaqLabel: "Páginas de herramientas publicadas con sección de preguntas frecuentes",
    contractOfflineLabel: "Herramientas en aplicaciones con capacidad sin conexión (service worker)",
  },
  fr: {
    description:
      "Chiffres réels issus du dépôt source de Yunedia Tools : nombre d'outils, nombre d'outils publiés, nombre d'URL publiées, budgets de performance appliqués par les contrôles automatiques, et ce qui est bloqué et pourquoi.",
    intro: [
      "Cette page est générée depuis le dépôt source à chaque compilation du portail. Les chiffres ci-dessous sont des comptes et des limites tirés du registre d'outils, des règles des plans de site et des scripts de contrôle — pas des estimations d'audience.",
    ],
    generatedNote:
      "Généré au moment de la compilation depuis le dépôt. Si un chiffre diffère du site en ligne, le site est plus ancien que le code source.",
    generatedLabel: "Généré le",
    gitHeadLabel: "Révision du code",
    overviewHeading: "Aperçu",
    toolsLabel: "Outils dans le registre",
    deployedLabel: "Publiés",
    blockedLabel: "Bloqués",
    publishedUrlsLabel: "URL publiées (tous les plans de site, toutes les langues)",
    localesLabel: "Langues",
    statusHeading: "Outils par statut",
    statusColumn: "Statut",
    countColumn: "Nombre",
    statusNotStarted: "Non commencé",
    statusInProgress: "En cours",
    statusImplemented: "Implémenté",
    statusVerified: "Vérifié",
    statusDeployed: "Publié",
    statusBlocked: "Bloqué",
    budgetsHeading: "Budgets de performance",
    budgetsNote:
      "Ce sont des budgets — les tailles maximales autorisées par les contrôles automatiques — et non des mesures des pages actuelles. L'audit hebdomadaire échoue quand une page dépasse son budget.",
    appColumn: "Application",
    budgetColumn: "Budget JS initial",
    portalHomeHtmlLabel: "Page d'accueil du portail (HTML)",
    tokenCounterLabel: "Compteur de tokens (JS initial)",
    blockedHeading: "Outils bloqués",
    blockedIntro:
      "Ces outils ne peuvent pas encore être construits à cause d'une dépendance externe. Chaque entrée indique la raison et ce qui lèverait le blocage.",
    reasonLabel: "Raison",
    unblockLabel: "Déblocage",
    urlsHeading: "URL publiées par site",
    siteColumn: "Site",
    urlsNote: "Comptées selon les mêmes règles que les fichiers sitemap : une URL par page d'outil (ou du portail) dans chacune des 12 langues.",
    qualityHeading: "Contrôles qualité automatisés",
    qualityNote: "Ces contrôles portent sur le code source et les pages générées — ce ne sont pas des données de trafic réel. Les contrôles de recherche et de traduction sont relancés à chaque génération de cette page ; l'audit d'accessibilité s'exécute séparément sur les pages générées et sa date accompagne ses résultats.",
    searchCasesLabel: "Cas de régression de recherche (requêtes sélectionnées, toutes les langues)",
    searchTop1Label: "Précision Top-1 de la recherche",
    searchTop3Label: "Précision Top-3 de la recherche",
    i18nDictsLabel: "Dictionnaires de traduction vérifiés",
    i18nProblemsLabel: "Clés de traduction manquantes",
    a11yPagesLabel: "Audit d'accessibilité : pages × thèmes vérifiés (axe-core)",
    a11yViolationsLabel: "Audit d'accessibilité : nœuds de violation WCAG",
    a11yRunLabel: "Audit d'accessibilité effectué",
    contractIoLabel: "Contrat d'outils : outils avec types d'entrée/sortie déclarés",
    contractSpecLabel: "Contrat d'outils : documents de spécification présents",
    contractFaqLabel: "Pages d'outils publiées avec section FAQ",
    contractOfflineLabel: "Outils sur des applications compatibles hors ligne (service worker)",
  },
  de: {
    description:
      "Echte Zahlen aus dem Quellcode-Repository von Yunedia Tools: wie viele Tools es gibt, wie viele veröffentlicht sind, die Zahl der veröffentlichten URLs, die Leistungsbudgets der automatischen Prüfungen und was blockiert ist und warum.",
    intro: [
      "Diese Seite wird bei jedem Build des Portals aus dem Quellcode-Repository erzeugt. Die folgenden Zahlen sind Zählwerte und Grenzwerte aus der Tool-Registry, den Sitemap-Regeln und den Prüfskripten — keine Analytics-Schätzungen.",
    ],
    generatedNote:
      "Beim Build aus dem Repository erzeugt. Weicht eine Zahl von der Live-Site ab, ist die Site älter als der Quellcode.",
    generatedLabel: "Erzeugt",
    gitHeadLabel: "Quellcode-Revision",
    overviewHeading: "Überblick",
    toolsLabel: "Tools in der Registry",
    deployedLabel: "Veröffentlicht",
    blockedLabel: "Blockiert",
    publishedUrlsLabel: "Veröffentlichte URLs (alle Sitemaps, alle Sprachen)",
    localesLabel: "Sprachen",
    statusHeading: "Tools nach Status",
    statusColumn: "Status",
    countColumn: "Anzahl",
    statusNotStarted: "Nicht begonnen",
    statusInProgress: "In Arbeit",
    statusImplemented: "Implementiert",
    statusVerified: "Verifiziert",
    statusDeployed: "Veröffentlicht",
    statusBlocked: "Blockiert",
    budgetsHeading: "Leistungsbudgets",
    budgetsNote:
      "Dies sind Budgets — die maximalen Größen, die die automatischen Prüfungen erlauben — keine Messwerte der aktuellen Seiten. Das wöchentliche Audit schlägt fehl, wenn eine Seite ihr Budget überschreitet.",
    appColumn: "App",
    budgetColumn: "Budget für initiales JS",
    portalHomeHtmlLabel: "Portal-Startseite (HTML)",
    tokenCounterLabel: "Tokenzähler (initiales JS)",
    blockedHeading: "Blockierte Tools",
    blockedIntro:
      "Diese Tools können wegen einer externen Abhängigkeit noch nicht gebaut werden. Jeder Eintrag nennt den Grund und die Bedingung zur Freigabe.",
    reasonLabel: "Grund",
    unblockLabel: "Freigabe, wenn",
    urlsHeading: "Veröffentlichte URLs nach Website",
    siteColumn: "Website",
    urlsNote: "Gezählt nach denselben Regeln wie die Sitemap-Dateien: eine URL pro Tool-Seite (oder Portal-Seite) in jeder der 12 Sprachen.",
    qualityHeading: "Automatisierte Qualitätsprüfungen",
    qualityNote: "Diese Prüfungen laufen gegen den Quellcode und die gebauten Seiten — es sind keine echten Zugriffsdaten. Die Such- und Übersetzungsprüfungen werden bei jeder Erzeugung dieser Seite erneut ausgeführt; das Barrierefreiheit-Audit läuft separat auf den gebauten Seiten, und sein Datum steht bei seinen Ergebnissen.",
    searchCasesLabel: "Such-Regressionstestfälle (kuratierte Anfragen, alle Sprachen)",
    searchTop1Label: "Top-1-Genauigkeit der Suche",
    searchTop3Label: "Top-3-Genauigkeit der Suche",
    i18nDictsLabel: "Geprüfte Übersetzungs-Wörterbücher",
    i18nProblemsLabel: "Fehlende Übersetzungsschlüssel",
    a11yPagesLabel: "Barrierefreiheit-Audit: geprüfte Seiten × Designs (axe-core)",
    a11yViolationsLabel: "Barrierefreiheit-Audit: WCAG-Verstoß-Knoten",
    a11yRunLabel: "Barrierefreiheit-Audit ausgeführt",
    contractIoLabel: "Tool-Vertrag: Tools mit deklarierten Ein-/Ausgabetypen",
    contractSpecLabel: "Tool-Vertrag: vorhandene Spezifikationsdokumente",
    contractFaqLabel: "Veröffentlichte Tool-Seiten mit FAQ-Bereich",
    contractOfflineLabel: "Tools in offlinefähigen Apps (Service Worker)",
  },
  "pt-BR": {
    description:
      "Números reais do repositório de código do Yunedia Tools: quantas ferramentas existem, quantas estão publicadas, a contagem de URLs publicadas, os orçamentos de desempenho aplicados pelas verificações automáticas e o que está bloqueado e por quê.",
    intro: [
      "Esta página é gerada a partir do repositório de código a cada build do portal. Os números abaixo são contagens e limites obtidos do registro de ferramentas, das regras dos sitemaps e dos scripts de verificação — não estimativas de analytics.",
    ],
    generatedNote:
      "Gerado em tempo de build a partir do repositório. Se um número diferir do site no ar, o site está mais antigo que o código.",
    generatedLabel: "Gerado em",
    gitHeadLabel: "Revisão do código",
    overviewHeading: "Visão geral",
    toolsLabel: "Ferramentas no registro",
    deployedLabel: "Publicadas",
    blockedLabel: "Bloqueadas",
    publishedUrlsLabel: "URLs publicadas (todos os sitemaps, todos os idiomas)",
    localesLabel: "Idiomas",
    statusHeading: "Ferramentas por status",
    statusColumn: "Status",
    countColumn: "Quantidade",
    statusNotStarted: "Não iniciada",
    statusInProgress: "Em andamento",
    statusImplemented: "Implementada",
    statusVerified: "Verificada",
    statusDeployed: "Publicada",
    statusBlocked: "Bloqueada",
    budgetsHeading: "Orçamentos de desempenho",
    budgetsNote:
      "São orçamentos — os tamanhos máximos permitidos pelas verificações automáticas —, não medições das páginas atuais. A auditoria semanal falha quando uma página excede seu orçamento.",
    appColumn: "Aplicativo",
    budgetColumn: "Orçamento de JS inicial",
    portalHomeHtmlLabel: "Página inicial do portal (HTML)",
    tokenCounterLabel: "Contador de tokens (JS inicial)",
    blockedHeading: "Ferramentas bloqueadas",
    blockedIntro:
      "Estas ferramentas ainda não podem ser construídas por causa de uma dependência externa. Cada item indica o motivo e o que o desbloquearia.",
    reasonLabel: "Motivo",
    unblockLabel: "Desbloqueio quando",
    urlsHeading: "URLs publicadas por site",
    siteColumn: "Site",
    urlsNote: "Contadas com as mesmas regras dos arquivos de sitemap: uma URL por página de ferramenta (ou do portal) em cada um dos 12 idiomas.",
    qualityHeading: "Verificações de qualidade automáticas",
    qualityNote: "Essas verificações são executadas no código-fonte e nas páginas geradas — não são dados reais de tráfego. As verificações de busca e tradução são refeitas a cada geração desta página; a auditoria de acessibilidade é executada separadamente nas páginas geradas e sua data aparece junto aos resultados.",
    searchCasesLabel: "Casos de regressão de busca (consultas selecionadas, todos os idiomas)",
    searchTop1Label: "Precisão Top-1 da busca",
    searchTop3Label: "Precisão Top-3 da busca",
    i18nDictsLabel: "Dicionários de tradução verificados",
    i18nProblemsLabel: "Chaves de tradução ausentes",
    a11yPagesLabel: "Auditoria de acessibilidade: páginas × temas verificados (axe-core)",
    a11yViolationsLabel: "Auditoria de acessibilidade: nós de violação WCAG",
    a11yRunLabel: "Auditoria de acessibilidade executada",
    contractIoLabel: "Contrato de ferramentas: ferramentas com tipos de entrada/saída declarados",
    contractSpecLabel: "Contrato de ferramentas: documentos de especificação presentes",
    contractFaqLabel: "Páginas de ferramentas publicadas com seção de perguntas frequentes",
    contractOfflineLabel: "Ferramentas em apps com capacidade offline (service worker)",
  },
  ko: {
    description:
      "Yunedia Tools 소스 저장소에서 가져온 실제 수치: 도구 수, 배포된 도구 수, 게시된 URL 수, 자동 검사가 적용하는 성능 예산, 그리고 차단된 도구와 그 이유.",
    intro: [
      "이 페이지는 포털을 빌드할 때마다 소스 저장소에서 생성됩니다. 아래 숫자는 도구 레지스트리, 사이트맵 규칙, 검사 스크립트에서 가져온 개수와 한도이며, 애널리틱스 추정치가 아닙니다.",
    ],
    generatedNote:
      "빌드 시점에 저장소에서 생성됩니다. 여기의 숫자가 실제 사이트와 다르면 사이트가 소스보다 오래된 것입니다.",
    generatedLabel: "생성 시각",
    gitHeadLabel: "소스 리비전",
    overviewHeading: "개요",
    toolsLabel: "레지스트리의 도구 수",
    deployedLabel: "배포됨",
    blockedLabel: "차단됨",
    publishedUrlsLabel: "게시된 URL (모든 사이트맵, 모든 언어)",
    localesLabel: "언어 수",
    statusHeading: "상태별 도구 수",
    statusColumn: "상태",
    countColumn: "개수",
    statusNotStarted: "시작 안 함",
    statusInProgress: "진행 중",
    statusImplemented: "구현됨",
    statusVerified: "검증됨",
    statusDeployed: "배포됨",
    statusBlocked: "차단됨",
    budgetsHeading: "성능 예산",
    budgetsNote:
      "이것은 예산, 즉 자동 검사가 허용하는 최대 크기이며 현재 페이지의 측정값이 아닙니다. 페이지가 예산을 초과하면 주간 감사가 실패합니다.",
    appColumn: "앱",
    budgetColumn: "초기 JS 예산",
    portalHomeHtmlLabel: "포털 홈 페이지 (HTML)",
    tokenCounterLabel: "토큰 카운터 (초기 JS)",
    blockedHeading: "차단된 도구",
    blockedIntro:
      "외부 의존성 때문에 아직 만들 수 없는 도구입니다. 각 항목에 이유와 해제 조건이 적혀 있습니다.",
    reasonLabel: "이유",
    unblockLabel: "해제 조건",
    urlsHeading: "사이트별 게시 URL",
    siteColumn: "사이트",
    urlsNote: "사이트맵 파일과 같은 규칙으로 집계했다: 도구 페이지(또는 포털 페이지)당 12개 언어별 URL 1개.",
    qualityHeading: "자동 품질 검사",
    qualityNote: "이 검사는 소스 코드와 빌드된 페이지를 대상으로 실행되며, 실제 트래픽 데이터가 아니다. 검색 및 번역 검사는 이 페이지가 생성될 때마다 다시 실행된다. 접근성 감사는 빌드된 페이지에 대해 별도로 실행되며, 그 날짜가 결과와 함께 표시된다.",
    searchCasesLabel: "검색 회귀 테스트 케이스(선별 쿼리, 전체 언어)",
    searchTop1Label: "검색 Top-1 정확도",
    searchTop3Label: "검색 Top-3 정확도",
    i18nDictsLabel: "검사한 번역 사전 수",
    i18nProblemsLabel: "누락된 번역 키",
    a11yPagesLabel: "접근성 감사: 검사한 페이지 × 테마 수(axe-core)",
    a11yViolationsLabel: "접근성 감사: WCAG 위반 노드",
    a11yRunLabel: "접근성 감사 실행 일시",
    contractIoLabel: "도구 계약: 입출력 종류가 선언된 도구",
    contractSpecLabel: "도구 계약: 사양 문서가 있는 도구",
    contractFaqLabel: "FAQ 섹션이 있는 배포된 도구 페이지",
    contractOfflineLabel: "오프라인 지원 앱(서비스 워커)의 도구",
  },
  "zh-Hans": {
    description:
      "来自 Yunedia Tools 源代码仓库的真实数字：工具总数、已发布数量、已发布 URL 数量、自动检查所执行的性能预算，以及被阻塞的工具及其原因。",
    intro: [
      "本页在每次构建门户时从源代码仓库生成。以下数字是来自工具注册表、站点地图规则和检查脚本的计数与上限，并非分析估算值。",
    ],
    generatedNote:
      "在构建时从仓库生成。如果这里的数字与线上站点不一致，说明站点比源代码旧。",
    generatedLabel: "生成时间",
    gitHeadLabel: "源代码版本",
    overviewHeading: "概览",
    toolsLabel: "注册表中的工具数",
    deployedLabel: "已发布",
    blockedLabel: "已阻塞",
    publishedUrlsLabel: "已发布 URL（所有站点地图、所有语言）",
    localesLabel: "语言数",
    statusHeading: "按状态统计的工具",
    statusColumn: "状态",
    countColumn: "数量",
    statusNotStarted: "未开始",
    statusInProgress: "进行中",
    statusImplemented: "已实现",
    statusVerified: "已验证",
    statusDeployed: "已发布",
    statusBlocked: "已阻塞",
    budgetsHeading: "性能预算",
    budgetsNote:
      "这些是预算——自动检查允许的最大大小——而不是当前页面的测量值。当页面超出预算时，每周审计会失败。",
    appColumn: "应用",
    budgetColumn: "初始 JS 预算",
    portalHomeHtmlLabel: "门户首页 (HTML)",
    tokenCounterLabel: "Token 计数器（初始 JS）",
    blockedHeading: "被阻塞的工具",
    blockedIntro: "这些工具因外部依赖尚无法构建。每项都说明了原因和解除条件。",
    reasonLabel: "原因",
    unblockLabel: "解除条件",
    urlsHeading: "各站点已发布 URL",
    siteColumn: "站点",
    urlsNote: "按与站点地图文件相同的规则统计：每个工具页面（或门户页面）在 12 种语言中各计 1 条 URL。",
    qualityHeading: "自动质量检查",
    qualityNote: "这些检查针对源代码和已构建页面运行，并非真实流量数据。搜索和翻译检查在此页面每次生成时重新运行；无障碍审计则单独针对已构建页面运行，其日期会与结果一同显示。",
    searchCasesLabel: "搜索回归用例（精选查询，全部语言）",
    searchTop1Label: "搜索 Top-1 准确率",
    searchTop3Label: "搜索 Top-3 准确率",
    i18nDictsLabel: "已检查的翻译词典",
    i18nProblemsLabel: "缺失的翻译键",
    a11yPagesLabel: "无障碍审计：已检查页面 × 主题数（axe-core）",
    a11yViolationsLabel: "无障碍审计：WCAG 违规节点",
    a11yRunLabel: "无障碍审计执行时间",
    contractIoLabel: "工具契约：已声明输入/输出类型的工具",
    contractSpecLabel: "工具契约：已有规格文档的工具",
    contractFaqLabel: "带有常见问题部分的已发布工具页面",
    contractOfflineLabel: "位于支持离线的应用（服务工作者）中的工具",
  },
  "zh-Hant": {
    description:
      "來自 Yunedia Tools 原始碼儲存庫的真實數字：工具總數、已發布數量、已發布 URL 數量、自動檢查所執行的效能預算，以及被封鎖的工具及其原因。",
    intro: [
      "本頁在每次建置入口網站時從原始碼儲存庫產生。以下數字是來自工具註冊表、網站地圖規則和檢查指令碼的計數與上限，並非分析估計值。",
    ],
    generatedNote:
      "在建置時從儲存庫產生。如果這裡的數字與線上網站不一致，表示網站比原始碼舊。",
    generatedLabel: "產生時間",
    gitHeadLabel: "原始碼版本",
    overviewHeading: "概覽",
    toolsLabel: "註冊表中的工具數",
    deployedLabel: "已發布",
    blockedLabel: "已封鎖",
    publishedUrlsLabel: "已發布 URL（所有網站地圖、所有語言）",
    localesLabel: "語言數",
    statusHeading: "按狀態統計的工具",
    statusColumn: "狀態",
    countColumn: "數量",
    statusNotStarted: "未開始",
    statusInProgress: "進行中",
    statusImplemented: "已實作",
    statusVerified: "已驗證",
    statusDeployed: "已發布",
    statusBlocked: "已封鎖",
    budgetsHeading: "效能預算",
    budgetsNote:
      "這些是預算——自動檢查允許的最大大小——而不是目前頁面的測量值。當頁面超出預算時，每週稽核會失敗。",
    appColumn: "應用程式",
    budgetColumn: "初始 JS 預算",
    portalHomeHtmlLabel: "入口網站首頁 (HTML)",
    tokenCounterLabel: "Token 計數器（初始 JS）",
    blockedHeading: "被封鎖的工具",
    blockedIntro: "這些工具因外部依賴尚無法建置。每項都說明了原因和解除條件。",
    reasonLabel: "原因",
    unblockLabel: "解除條件",
    urlsHeading: "各網站已發布 URL",
    siteColumn: "網站",
    urlsNote: "按與網站地圖檔案相同的規則統計：每個工具頁面（或入口頁面）在 12 種語言中各計 1 條 URL。",
    qualityHeading: "自動品質檢查",
    qualityNote: "這些檢查針對原始碼和已建置頁面執行，並非真實流量數據。搜尋和翻譯檢查在此頁面每次生成時重新執行；無障礙稽核則單獨針對已建置頁面執行，其日期會與結果一同顯示。",
    searchCasesLabel: "搜尋迴歸案例（精選查詢，全部語言）",
    searchTop1Label: "搜尋 Top-1 準確率",
    searchTop3Label: "搜尋 Top-3 準確率",
    i18nDictsLabel: "已檢查的翻譯詞典",
    i18nProblemsLabel: "缺失的翻譯鍵",
    a11yPagesLabel: "無障礙稽核：已檢查頁面 × 主題數（axe-core）",
    a11yViolationsLabel: "無障礙稽核：WCAG 違規節點",
    a11yRunLabel: "無障礙稽核執行時間",
    contractIoLabel: "工具契約：已宣告輸入/輸出類型的工具",
    contractSpecLabel: "工具契約：已有規格文件的工具",
    contractFaqLabel: "帶有常見問題部分的已發佈工具頁面",
    contractOfflineLabel: "位於支援離線的應用（服務工作者）中的工具",
  },
  hi: {
    description:
      "Yunedia Tools के स्रोत रिपॉज़िटरी से वास्तविक संख्याएँ: कितने टूल हैं, कितने प्रकाशित हैं, प्रकाशित URL की संख्या, स्वचालित जाँचों द्वारा लागू प्रदर्शन बजट, और क्या अवरुद्ध है और क्यों।",
    intro: [
      "यह पृष्ठ पोर्टल के हर बिल्ड पर स्रोत रिपॉज़िटरी से बनाया जाता है। नीचे की संख्याएँ टूल रजिस्ट्री, साइटमैप नियमों और जाँच स्क्रिप्ट से ली गई गिनती और सीमाएँ हैं — एनालिटिक्स अनुमान नहीं।",
    ],
    generatedNote:
      "बिल्ड समय पर रिपॉज़िटरी से बनाया गया। यदि यहाँ की कोई संख्या लाइव साइट से मेल नहीं खाती, तो साइट स्रोत से पुरानी है।",
    generatedLabel: "बनाया गया",
    gitHeadLabel: "स्रोत संशोधन",
    overviewHeading: "अवलोकन",
    toolsLabel: "रजिस्ट्री में टूल",
    deployedLabel: "प्रकाशित",
    blockedLabel: "अवरुद्ध",
    publishedUrlsLabel: "प्रकाशित URL (सभी साइटमैप, सभी भाषाएँ)",
    localesLabel: "भाषाएँ",
    statusHeading: "स्थिति अनुसार टूल",
    statusColumn: "स्थिति",
    countColumn: "संख्या",
    statusNotStarted: "शुरू नहीं हुआ",
    statusInProgress: "प्रगति पर",
    statusImplemented: "लागू किया गया",
    statusVerified: "सत्यापित",
    statusDeployed: "प्रकाशित",
    statusBlocked: "अवरुद्ध",
    budgetsHeading: "प्रदर्शन बजट",
    budgetsNote:
      "ये बजट हैं — स्वचालित जाँचों द्वारा अनुमत अधिकतम आकार — वर्तमान पृष्ठों के माप नहीं। जब कोई पृष्ठ अपने बजट से अधिक हो जाता है तो साप्ताहिक ऑडिट विफल हो जाता है।",
    appColumn: "ऐप",
    budgetColumn: "प्रारंभिक JS बजट",
    portalHomeHtmlLabel: "पोर्टल मुखपृष्ठ (HTML)",
    tokenCounterLabel: "टोकन काउंटर (प्रारंभिक JS)",
    blockedHeading: "अवरुद्ध टूल",
    blockedIntro:
      "ये टूल किसी बाहरी निर्भरता के कारण अभी नहीं बनाए जा सकते। प्रत्येक प्रविष्टि में कारण और अनब्लॉक करने की शर्त दी गई है।",
    reasonLabel: "कारण",
    unblockLabel: "अनब्लॉक जब",
    urlsHeading: "साइट के अनुसार प्रकाशित URL",
    siteColumn: "साइट",
    urlsNote: "उन्हीं नियमों से गिना गया है जो साइटमैप फ़ाइलें उपयोग करती हैं: प्रत्येक टूल पेज (या पोर्टल पेज) के लिए 12 भाषाओं में एक-एक URL।",
    qualityHeading: "स्वचालित गुणवत्ता जाँच",
    qualityNote: "ये जाँचें स्रोत कोड और बनी हुई पेजों पर चलती हैं — ये वास्तविक ट्रैफ़िक डेटा नहीं हैं। खोज और अनुवाद जाँचें इस पेज के बनने पर हर बार फिर से चलती हैं; अभिगम्यता ऑडिट बनी हुई पेजों पर अलग से चलता है और उसकी तारीख़ उसके परिणामों के साथ दिखाई जाती है।",
    searchCasesLabel: "खोज रिग्रेशन मामले (चुनी हुई क्वेरी, सभी भाषाएँ)",
    searchTop1Label: "खोज Top-1 सटीकता",
    searchTop3Label: "खोज Top-3 सटीकता",
    i18nDictsLabel: "जाँचे गए अनुवाद शब्दकोश",
    i18nProblemsLabel: "गायब अनुवाद कुंजियाँ",
    a11yPagesLabel: "अभिगम्यता ऑडिट: जाँचे गए पेज × थीम (axe-core)",
    a11yViolationsLabel: "अभिगम्यता ऑडिट: WCAG उल्लंघन नोड",
    a11yRunLabel: "अभिगम्यता ऑडिट चलाया गया",
    contractIoLabel: "टूल अनुबंध: घोषित इनपुट/आउटपुट प्रकार वाले टूल",
    contractSpecLabel: "टूल अनुबंध: मौजूद विनिर्देश दस्तावेज़",
    contractFaqLabel: "FAQ अनुभाग वाले प्रकाशित टूल पेज",
    contractOfflineLabel: "ऑफ़लाइन-सक्षम ऐप्स (सर्विस वर्कर) पर टूल",
  },
  ar: {
    description:
      "أرقام حقيقية من مستودع شيفرة Yunedia Tools: عدد الأدوات، وعدد المنشور منها، وعدد عناوين URL المنشورة، وميزانيات الأداء التي تفرضها الفحوصات التلقائية، وما هو محظور ولماذا.",
    intro: [
      "تُنشأ هذه الصفحة من مستودع الشيفرة في كل مرة يُبنى فيها البوابة. الأرقام أدناه هي أعداد وحدود مأخوذة من سجل الأدوات وقواعد خرائط الموقع وبرامج الفحص — وليست تقديرات تحليلية.",
    ],
    generatedNote:
      "أُنشئت وقت البناء من المستودع. إذا اختلف رقم هنا عن الموقع الحي، فالموقع أقدم من الشيفرة.",
    generatedLabel: "أُنشئت في",
    gitHeadLabel: "مراجعة الشيفرة",
    overviewHeading: "نظرة عامة",
    toolsLabel: "الأدوات في السجل",
    deployedLabel: "منشورة",
    blockedLabel: "محظورة",
    publishedUrlsLabel: "عناوين URL المنشورة (كل خرائط الموقع، كل اللغات)",
    localesLabel: "اللغات",
    statusHeading: "الأدوات حسب الحالة",
    statusColumn: "الحالة",
    countColumn: "العدد",
    statusNotStarted: "لم تبدأ",
    statusInProgress: "قيد التنفيذ",
    statusImplemented: "منفذة",
    statusVerified: "تم التحقق منها",
    statusDeployed: "منشورة",
    statusBlocked: "محظورة",
    budgetsHeading: "ميزانيات الأداء",
    budgetsNote:
      "هذه ميزانيات — الأحجام القصوى التي تسمح بها الفحوصات التلقائية — وليست قياسات للصفحات الحالية. يفشل التدقيق الأسبوعي عندما تتجاوز صفحة ميزانيتها.",
    appColumn: "التطبيق",
    budgetColumn: "ميزانية JS الأولية",
    portalHomeHtmlLabel: "الصفحة الرئيسية للبوابة (HTML)",
    tokenCounterLabel: "عداد الرموز (JS الأولية)",
    blockedHeading: "الأدوات المحظورة",
    blockedIntro:
      "لا يمكن بناء هذه الأدوات بعد بسبب تبعية خارجية. يذكر كل إدخال السبب وما الذي يرفع الحظر.",
    reasonLabel: "السبب",
    unblockLabel: "يُرفع الحظر عندما",
    urlsHeading: "عناوين URL المنشورة حسب الموقع",
    siteColumn: "الموقع",
    urlsNote: "محسوبة بالقواعد نفسها التي تستخدمها ملفات خريطة الموقع: عنوان URL واحد لكل صفحة أداة (أو صفحة بوابة) في كل لغة من اللغات الـ12.",
    qualityHeading: "فحوصات الجودة الآلية",
    qualityNote: "تعمل هذه الفحوصات على التعليمات البرمجية المصدر والصفحات المبنية — وليست بيانات زيارات حقيقية. يُعاد تشغيل فحصي البحث والترجمة في كل مرة تُنشأ فيها هذه الصفحة؛ أما تدقيق إمكانية الوصول فيعمل بشكل منفصل على الصفحات المبنية، ويظهر تاريخه مع نتائجه.",
    searchCasesLabel: "حالات انحدار البحث (استعلامات مختارة، جميع اللغات)",
    searchTop1Label: "دقة البحث في المرتبة الأولى",
    searchTop3Label: "دقة البحث ضمن أول 3 نتائج",
    i18nDictsLabel: "قواميس الترجمة التي تم فحصها",
    i18nProblemsLabel: "مفاتيح الترجمة المفقودة",
    a11yPagesLabel: "تدقيق إمكانية الوصول: الصفحات × السمات التي تم فحصها (axe-core)",
    a11yViolationsLabel: "تدقيق إمكانية الوصول: عقد مخالفات WCAG",
    a11yRunLabel: "تاريخ إجراء تدقيق إمكانية الوصول",
    contractIoLabel: "عقد الأدوات: أدوات ذات أنواع إدخال/إخراج معلنة",
    contractSpecLabel: "عقد الأدوات: مستندات المواصفات الموجودة",
    contractFaqLabel: "صفحات أدوات منشورة تحتوي على قسم الأسئلة الشائعة",
    contractOfflineLabel: "أدوات في تطبيقات تدعم العمل دون اتصال (عامل الخدمة)",
  },
  id: {
    description:
      "Angka nyata dari repositori kode Yunedia Tools: berapa banyak alat yang ada, berapa yang diterbitkan, jumlah URL yang diterbitkan, anggaran kinerja yang diberlakukan pemeriksaan otomatis, dan apa yang terblokir beserta alasannya.",
    intro: [
      "Halaman ini dibuat dari repositori kode setiap kali portal dibangun. Angka-angka di bawah adalah hitungan dan batas yang diambil dari registri alat, aturan sitemap, dan skrip pemeriksaan — bukan perkiraan analitik.",
    ],
    generatedNote:
      "Dibuat pada waktu build dari repositori. Jika angka di sini berbeda dari situs live, situs tersebut lebih lama dari kodenya.",
    generatedLabel: "Dibuat pada",
    gitHeadLabel: "Revisi kode",
    overviewHeading: "Ringkasan",
    toolsLabel: "Alat dalam registri",
    deployedLabel: "Diterbitkan",
    blockedLabel: "Terblokir",
    publishedUrlsLabel: "URL diterbitkan (semua sitemap, semua bahasa)",
    localesLabel: "Bahasa",
    statusHeading: "Alat menurut status",
    statusColumn: "Status",
    countColumn: "Jumlah",
    statusNotStarted: "Belum dimulai",
    statusInProgress: "Sedang berlangsung",
    statusImplemented: "Diimplementasikan",
    statusVerified: "Terverifikasi",
    statusDeployed: "Diterbitkan",
    statusBlocked: "Terblokir",
    budgetsHeading: "Anggaran kinerja",
    budgetsNote:
      "Ini adalah anggaran — ukuran maksimum yang diizinkan pemeriksaan otomatis — bukan pengukuran halaman saat ini. Audit mingguan gagal ketika halaman melebihi anggarannya.",
    appColumn: "Aplikasi",
    budgetColumn: "Anggaran JS awal",
    portalHomeHtmlLabel: "Halaman utama portal (HTML)",
    tokenCounterLabel: "Penghitung token (JS awal)",
    blockedHeading: "Alat yang terblokir",
    blockedIntro:
      "Alat-alat ini belum dapat dibuat karena dependensi eksternal. Setiap entri menyebutkan alasan dan syarat pembukaannya.",
    reasonLabel: "Alasan",
    unblockLabel: "Terbuka ketika",
    urlsHeading: "URL terbit menurut situs",
    siteColumn: "Situs",
    urlsNote: "Dihitung dengan aturan yang sama seperti file sitemap: satu URL per halaman alat (atau portal) dalam masing-masing dari 12 bahasa.",
    qualityHeading: "Pemeriksaan kualitas otomatis",
    qualityNote: "Pemeriksaan ini berjalan pada kode sumber dan halaman yang dibangun — bukan data lalu lintas nyata. Pemeriksaan pencarian dan terjemahan dijalankan ulang setiap kali halaman ini dibuat; audit aksesibilitas berjalan terpisah pada halaman yang dibangun, dan tanggalnya ditampilkan bersama hasilnya.",
    searchCasesLabel: "Kasus regresi pencarian (kueri pilihan, semua bahasa)",
    searchTop1Label: "Akurasi Top-1 pencarian",
    searchTop3Label: "Akurasi Top-3 pencarian",
    i18nDictsLabel: "Kamus terjemahan yang diperiksa",
    i18nProblemsLabel: "Kunci terjemahan yang hilang",
    a11yPagesLabel: "Audit aksesibilitas: halaman × tema yang diperiksa (axe-core)",
    a11yViolationsLabel: "Audit aksesibilitas: node pelanggaran WCAG",
    a11yRunLabel: "Audit aksesibilitas dijalankan",
    contractIoLabel: "Kontrak alat: alat dengan jenis masukan/keluaran yang dideklarasikan",
    contractSpecLabel: "Kontrak alat: dokumen spesifikasi yang tersedia",
    contractFaqLabel: "Halaman alat terbit dengan bagian FAQ",
    contractOfflineLabel: "Alat di aplikasi yang mendukung offline (service worker)",
  },
};

export interface MyYunediaContent {
  description: string;
  intro: string[];
  favoritesHeading: string;
  recentsHeading: string;
  workflowsHeading: string;
  /** "__COUNT__" is replaced with the workflow's step count. */
  stepsLabel: string;
  openStudioLabel: string;
  inProgressLabel: string;
  notStartedLabel: string;
  emptyNote: string;
  otherSitesHeading: string;
  otherSitesIntro: string;
  otherSites: { toolId: string; note: string }[];
  privacyDataLabel: string;
}

export const myYunediaContent: Record<Locale, MyYunediaContent> = {
  en: {
    description:
      "Your Yunedia dashboard: favorite tools, recently used tools and saved Workflow Studio workflows, read from this browser only. No account, nothing uploaded.",
    intro: [
      "Everything on this page is read from this browser, on this device, when the page opens. There is no account and no server copy: your favorites, recent tools and saved workflows appear here only because they are stored in this portal's own browser storage.",
      "Clearing this site's data in your browser removes everything shown here. Tools on other Yunedia subdomains keep their own data on their own subdomain, which this page cannot see — the last section links to them.",
    ],
    favoritesHeading: "Favorite tools",
    recentsHeading: "Recently used",
    workflowsHeading: "Saved workflows",
    stepsLabel: "__COUNT__ steps",
    openStudioLabel: "Open in Workflow Studio",
    inProgressLabel: "In progress",
    notStartedLabel: "Not started",
    emptyNote:
      "Nothing here yet. Tools you open appear under Recently used, the star in the workspace saves favorites, and workflows saved in the Workflow Studio are listed here — all in this browser only.",
    otherSitesHeading: "Your data on other Yunedia sites",
    otherSitesIntro:
      "Browser storage is separated by site address (origin), so this page cannot read or display what tools saved on their own subdomains. To view or delete that data, open the tool itself, or clear that subdomain's site data in your browser settings.",
    otherSites: [
      { toolId: "memo", note: "Memos, checklists and counters, stored on notes.yunedia.com." },
      { toolId: "flashcards", note: "Flashcard decks and review progress, stored on study.yunedia.com." },
      { toolId: "closet", note: "Closet items and their photos, stored on image.yunedia.com." },
      { toolId: "asset-tracker", note: "Asset records, stored on finance.yunedia.com." },
      { toolId: "map", note: "Saved places, stored on map.yunedia.com." },
      { toolId: "audio-recorder", note: "Recordings you saved, stored on audio.yunedia.com." },
    ],
    privacyDataLabel:
      "Inspect or delete everything stored on this portal (tools.yunedia.com)",
  },
  ja: {
    description:
      "あなたのYunediaダッシュボード：お気に入りツール、最近使ったツール、保存済みのワークフローを、このブラウザからだけ読み取って表示する。アカウント不要、アップロードなし。",
    intro: [
      "このページの内容はすべて、ページを開いたときにこのデバイスのこのブラウザから読み取られる。アカウントもサーバ側のコピーもない。お気に入り、最近使ったツール、保存済みワークフローがここに表示されるのは、それらがこのポータル自身のブラウザストレージに保存されているからである。",
      "ブラウザでこのサイトのデータを消去すると、ここに表示されるものもすべて消える。他のYunediaサブドメインのツールは、それぞれのサブドメインに自分のデータを保持しており、このページからは見えない。最後のセクションにそれらのツールへのリンクがある。",
    ],
    favoritesHeading: "お気に入りのツール",
    recentsHeading: "最近使ったツール",
    workflowsHeading: "保存済みワークフロー",
    stepsLabel: "__COUNT__ステップ",
    openStudioLabel: "ワークフロースタジオで開く",
    inProgressLabel: "作業中",
    notStartedLabel: "未着手",
    emptyNote:
      "まだ何もない。開いたツールは「最近使ったツール」に残り、ワークスペースの星マークでお気に入りを保存でき、ワークフロースタジオで保存したワークフローがここに一覧表示される。すべてこのブラウザ内だけの保存である。",
    otherSitesHeading: "他のYunediaサイトにあるあなたのデータ",
    otherSitesIntro:
      "ブラウザのストレージはサイトのアドレス（オリジン）ごとに分かれているため、このページでは他のサブドメインにツールが保存した内容を読んだり表示したりできない。そのデータを見たり削除したりするには、ツール自体を開くか、ブラウザの設定でそのサブドメインのサイトデータを消去する。",
    otherSites: [
      { toolId: "memo", note: "メモ、チェックリスト、カウンターは notes.yunedia.com に保存される。" },
      { toolId: "flashcards", note: "暗記カードのデッキと復習の進捗は study.yunedia.com に保存される。" },
      { toolId: "closet", note: "クローゼットのアイテムと写真は image.yunedia.com に保存される。" },
      { toolId: "asset-tracker", note: "資産の記録は finance.yunedia.com に保存される。" },
      { toolId: "map", note: "保存した場所は map.yunedia.com に保存される。" },
      { toolId: "audio-recorder", note: "保存した録音は audio.yunedia.com に保存される。" },
    ],
    privacyDataLabel:
      "このポータル（tools.yunedia.com）に保存されたデータをすべて確認・削除する",
  },
  es: {
    description:
      "Tu panel de Yunedia: herramientas favoritas, herramientas recientes y flujos guardados del Workflow Studio, leídos solo de este navegador. Sin cuenta, sin subidas.",
    intro: [
      "Todo lo que aparece en esta página se lee de este navegador, en este dispositivo, al abrir la página. No hay cuenta ni copia en un servidor: tus favoritos, herramientas recientes y flujos guardados aparecen solo porque están guardados en el almacenamiento de este portal.",
      "Si borras los datos de este sitio en tu navegador, desaparece todo lo mostrado aquí. Las herramientas de otros subdominios de Yunedia guardan sus propios datos en su propio subdominio, que esta página no puede ver; la última sección enlaza a ellas.",
    ],
    favoritesHeading: "Herramientas favoritas",
    recentsHeading: "Usadas recientemente",
    workflowsHeading: "Flujos guardados",
    stepsLabel: "__COUNT__ pasos",
    openStudioLabel: "Abrir en Workflow Studio",
    inProgressLabel: "En curso",
    notStartedLabel: "Sin empezar",
    emptyNote:
      "Todavía no hay nada aquí. Las herramientas que abras aparecerán en Usadas recientemente, la estrella del espacio de trabajo guarda favoritos y los flujos guardados en Workflow Studio se listan aquí: todo solo en este navegador.",
    otherSitesHeading: "Tus datos en otros sitios de Yunedia",
    otherSitesIntro:
      "El almacenamiento del navegador está separado por dirección del sitio (origen), así que esta página no puede leer ni mostrar lo que las herramientas guardaron en sus propios subdominios. Para ver o borrar esos datos, abre la propia herramienta o borra los datos de ese subdominio en los ajustes de tu navegador.",
    otherSites: [
      { toolId: "memo", note: "Notas, listas y contadores, guardados en notes.yunedia.com." },
      { toolId: "flashcards", note: "Mazos de tarjetas y progreso de repaso, guardados en study.yunedia.com." },
      { toolId: "closet", note: "Prendas del armario y sus fotos, guardadas en image.yunedia.com." },
      { toolId: "asset-tracker", note: "Registros de activos, guardados en finance.yunedia.com." },
      { toolId: "map", note: "Lugares guardados, en map.yunedia.com." },
      { toolId: "audio-recorder", note: "Grabaciones que guardaste, en audio.yunedia.com." },
    ],
    privacyDataLabel:
      "Revisar o borrar todo lo guardado en este portal (tools.yunedia.com)",
  },
  fr: {
    description:
      "Votre tableau de bord Yunedia : outils favoris, outils récents et flux enregistrés du Workflow Studio, lus depuis ce navigateur uniquement. Aucun compte, aucun envoi.",
    intro: [
      "Tout ce qui apparaît sur cette page est lu depuis ce navigateur, sur cet appareil, à l'ouverture de la page. Il n'y a ni compte ni copie sur un serveur : vos favoris, outils récents et flux enregistrés n'apparaissent que parce qu'ils sont stockés dans le stockage propre à ce portail.",
      "Effacer les données de ce site dans votre navigateur supprime tout ce qui est affiché ici. Les outils des autres sous-domaines Yunedia conservent leurs propres données sur leur propre sous-domaine, que cette page ne peut pas voir ; la dernière section y renvoie.",
    ],
    favoritesHeading: "Outils favoris",
    recentsHeading: "Utilisés récemment",
    workflowsHeading: "Flux enregistrés",
    stepsLabel: "__COUNT__ étapes",
    openStudioLabel: "Ouvrir dans Workflow Studio",
    inProgressLabel: "En cours",
    notStartedLabel: "Non commencé",
    emptyNote:
      "Rien ici pour le moment. Les outils que vous ouvrez apparaissent dans Utilisés récemment, l'étoile de l'espace de travail enregistre les favoris, et les flux enregistrés dans Workflow Studio sont listés ici — le tout dans ce navigateur uniquement.",
    otherSitesHeading: "Vos données sur les autres sites Yunedia",
    otherSitesIntro:
      "Le stockage du navigateur est séparé par adresse de site (origine) : cette page ne peut donc ni lire ni afficher ce que les outils ont enregistré sur leurs propres sous-domaines. Pour voir ou supprimer ces données, ouvrez l'outil lui-même ou effacez les données de ce sous-domaine dans les réglages de votre navigateur.",
    otherSites: [
      { toolId: "memo", note: "Mémos, listes et compteurs, enregistrés sur notes.yunedia.com." },
      { toolId: "flashcards", note: "Decks de cartes et progression de révision, enregistrés sur study.yunedia.com." },
      { toolId: "closet", note: "Articles de garde-robe et leurs photos, enregistrés sur image.yunedia.com." },
      { toolId: "asset-tracker", note: "Registres d'actifs, enregistrés sur finance.yunedia.com." },
      { toolId: "map", note: "Lieux enregistrés, sur map.yunedia.com." },
      { toolId: "audio-recorder", note: "Enregistrements que vous avez sauvegardés, sur audio.yunedia.com." },
    ],
    privacyDataLabel:
      "Inspecter ou supprimer tout ce qui est stocké sur ce portail (tools.yunedia.com)",
  },
  de: {
    description:
      "Dein Yunedia-Dashboard: Lieblingstools, zuletzt verwendete Tools und gespeicherte Workflow-Studio-Abläufe, nur aus diesem Browser gelesen. Kein Konto, keine Uploads.",
    intro: [
      "Alles auf dieser Seite wird beim Öffnen aus diesem Browser auf diesem Gerät gelesen. Es gibt kein Konto und keine Kopie auf einem Server: Deine Favoriten, zuletzt verwendeten Tools und gespeicherten Abläufe erscheinen hier nur, weil sie im eigenen Speicher dieses Portals liegen.",
      "Wenn du die Website-Daten in deinem Browser löschst, verschwindet alles hier Angezeigte. Tools auf anderen Yunedia-Subdomains speichern ihre eigenen Daten auf ihrer eigenen Subdomain, die diese Seite nicht sehen kann — der letzte Abschnitt verlinkt dorthin.",
    ],
    favoritesHeading: "Lieblingstools",
    recentsHeading: "Zuletzt verwendet",
    workflowsHeading: "Gespeicherte Abläufe",
    stepsLabel: "__COUNT__ Schritte",
    openStudioLabel: "Im Workflow Studio öffnen",
    inProgressLabel: "In Arbeit",
    notStartedLabel: "Nicht begonnen",
    emptyNote:
      "Noch nichts hier. Geöffnete Tools erscheinen unter Zuletzt verwendet, der Stern im Workspace speichert Favoriten, und im Workflow Studio gespeicherte Abläufe werden hier aufgelistet — alles nur in diesem Browser.",
    otherSitesHeading: "Deine Daten auf anderen Yunedia-Websites",
    otherSitesIntro:
      "Der Browserspeicher ist nach Website-Adresse (Origin) getrennt, daher kann diese Seite nicht lesen oder anzeigen, was Tools auf ihren eigenen Subdomains gespeichert haben. Um diese Daten zu sehen oder zu löschen, öffne das Tool selbst oder lösche die Website-Daten dieser Subdomain in deinen Browsereinstellungen.",
    otherSites: [
      { toolId: "memo", note: "Notizen, Checklisten und Zähler, gespeichert auf notes.yunedia.com." },
      { toolId: "flashcards", note: "Karteikarten-Decks und Lernfortschritt, gespeichert auf study.yunedia.com." },
      { toolId: "closet", note: "Kleidungsstücke und ihre Fotos, gespeichert auf image.yunedia.com." },
      { toolId: "asset-tracker", note: "Vermögensaufzeichnungen, gespeichert auf finance.yunedia.com." },
      { toolId: "map", note: "Gespeicherte Orte, auf map.yunedia.com." },
      { toolId: "audio-recorder", note: "Von dir gespeicherte Aufnahmen, auf audio.yunedia.com." },
    ],
    privacyDataLabel:
      "Alles auf diesem Portal Gespeicherte ansehen oder löschen (tools.yunedia.com)",
  },
  "pt-BR": {
    description:
      "Seu painel Yunedia: ferramentas favoritas, ferramentas recentes e fluxos salvos do Workflow Studio, lidos apenas deste navegador. Sem conta, sem envios.",
    intro: [
      "Tudo nesta página é lido deste navegador, neste dispositivo, quando a página abre. Não há conta nem cópia em servidor: seus favoritos, ferramentas recentes e fluxos salvos aparecem aqui apenas porque estão guardados no armazenamento do próprio portal.",
      "Limpar os dados deste site no navegador remove tudo o que é mostrado aqui. As ferramentas de outros subdomínios Yunedia guardam seus próprios dados no próprio subdomínio, que esta página não pode ver — a última seção traz os links para elas.",
    ],
    favoritesHeading: "Ferramentas favoritas",
    recentsHeading: "Usadas recentemente",
    workflowsHeading: "Fluxos salvos",
    stepsLabel: "__COUNT__ etapas",
    openStudioLabel: "Abrir no Workflow Studio",
    inProgressLabel: "Em andamento",
    notStartedLabel: "Não iniciado",
    emptyNote:
      "Nada aqui ainda. As ferramentas que você abrir aparecem em Usadas recentemente, a estrela do espaço de trabalho salva favoritos e os fluxos salvos no Workflow Studio são listados aqui — tudo apenas neste navegador.",
    otherSitesHeading: "Seus dados em outros sites Yunedia",
    otherSitesIntro:
      "O armazenamento do navegador é separado por endereço do site (origem), então esta página não pode ler nem exibir o que as ferramentas salvaram nos próprios subdomínios. Para ver ou excluir esses dados, abra a própria ferramenta ou limpe os dados daquele subdomínio nas configurações do navegador.",
    otherSites: [
      { toolId: "memo", note: "Notas, listas de verificação e contadores, salvos em notes.yunedia.com." },
      { toolId: "flashcards", note: "Baralhos de flashcards e progresso de revisão, salvos em study.yunedia.com." },
      { toolId: "closet", note: "Itens do guarda-roupa e suas fotos, salvos em image.yunedia.com." },
      { toolId: "asset-tracker", note: "Registros de ativos, salvos em finance.yunedia.com." },
      { toolId: "map", note: "Lugares salvos, em map.yunedia.com." },
      { toolId: "audio-recorder", note: "Gravações que você salvou, em audio.yunedia.com." },
    ],
    privacyDataLabel:
      "Inspecionar ou excluir tudo o que está salvo neste portal (tools.yunedia.com)",
  },
  ko: {
    description:
      "나의 Yunedia 대시보드: 즐겨찾기 도구, 최근 사용한 도구, 저장한 워크플로 스튜디오 워크플로를 이 브라우저에서만 읽어 표시한다. 계정 없음, 업로드 없음.",
    intro: [
      "이 페이지의 모든 내용은 페이지를 열 때 이 기기의 이 브라우저에서 읽어 온다. 계정도, 서버 측 복사본도 없다. 즐겨찾기, 최근 도구, 저장한 워크플로가 여기에 표시되는 것은 이 포털 자체의 브라우저 저장소에 저장되어 있기 때문이다.",
      "브라우저에서 이 사이트의 데이터를 지우면 여기에 표시된 모든 것이 사라진다. 다른 Yunedia 서브도메인의 도구는 각자의 서브도메인에 자체 데이터를 보관하며, 이 페이지에서는 볼 수 없다. 마지막 섹션에 해당 도구로의 링크가 있다.",
    ],
    favoritesHeading: "즐겨찾기 도구",
    recentsHeading: "최근 사용",
    workflowsHeading: "저장한 워크플로",
    stepsLabel: "__COUNT__단계",
    openStudioLabel: "워크플로 스튜디오에서 열기",
    inProgressLabel: "진행 중",
    notStartedLabel: "시작 전",
    emptyNote:
      "아직 아무것도 없다. 연 도구는 최근 사용에 남고, 워크스페이스의 별표로 즐겨찾기를 저장할 수 있으며, 워크플로 스튜디오에서 저장한 워크플로가 여기에 표시된다. 모두 이 브라우저에만 저장된다.",
    otherSitesHeading: "다른 Yunedia 사이트에 있는 내 데이터",
    otherSitesIntro:
      "브라우저 저장소는 사이트 주소(오리진)별로 분리되어 있어, 이 페이지에서는 다른 서브도메인에 도구가 저장한 내용을 읽거나 표시할 수 없다. 그 데이터를 보거나 삭제하려면 도구 자체를 열거나, 브라우저 설정에서 해당 서브도메인의 사이트 데이터를 지워야 한다.",
    otherSites: [
      { toolId: "memo", note: "메모, 체크리스트, 카운터는 notes.yunedia.com에 저장된다." },
      { toolId: "flashcards", note: "암기 카드 덱과 복습 진도는 study.yunedia.com에 저장된다." },
      { toolId: "closet", note: "옷장 아이템과 사진은 image.yunedia.com에 저장된다." },
      { toolId: "asset-tracker", note: "자산 기록은 finance.yunedia.com에 저장된다." },
      { toolId: "map", note: "저장한 장소는 map.yunedia.com에 저장된다." },
      { toolId: "audio-recorder", note: "저장한 녹음은 audio.yunedia.com에 저장된다." },
    ],
    privacyDataLabel:
      "이 포털(tools.yunedia.com)에 저장된 모든 데이터를 확인하거나 삭제",
  },
  "zh-Hans": {
    description:
      "你的 Yunedia 面板：收藏的工具、最近使用的工具和已保存的工作流，仅从此浏览器读取。无需账户，不上传任何内容。",
    intro: [
      "本页的一切内容都在页面打开时从这台设备上的此浏览器读取。没有账户，也没有服务器副本：你的收藏、最近工具和已保存工作流之所以出现在这里，只是因为它们保存在本门户自己的浏览器存储中。",
      "在浏览器中清除本站数据会删除这里显示的全部内容。其他 Yunedia 子域名上的工具将各自的数据保存在各自的子域名上，本页无法查看——最后一节有指向它们的链接。",
    ],
    favoritesHeading: "收藏的工具",
    recentsHeading: "最近使用",
    workflowsHeading: "已保存的工作流",
    stepsLabel: "__COUNT__ 个步骤",
    openStudioLabel: "在工作流工作室中打开",
    inProgressLabel: "进行中",
    notStartedLabel: "未开始",
    emptyNote:
      "这里还没有内容。你打开的工具会出现在「最近使用」中，工作区里的星标可以保存收藏，在工作流工作室中保存的工作流会列在这里——全部只保存在此浏览器中。",
    otherSitesHeading: "你在其他 Yunedia 网站上的数据",
    otherSitesIntro:
      "浏览器存储按网站地址（源）隔离，因此本页无法读取或显示工具保存在其子域名上的内容。如需查看或删除这些数据，请打开工具本身，或在浏览器设置中清除该子域名的网站数据。",
    otherSites: [
      { toolId: "memo", note: "备忘录、清单和计数器保存在 notes.yunedia.com。" },
      { toolId: "flashcards", note: "闪卡牌组和复习进度保存在 study.yunedia.com。" },
      { toolId: "closet", note: "衣橱物品及其照片保存在 image.yunedia.com。" },
      { toolId: "asset-tracker", note: "资产记录保存在 finance.yunedia.com。" },
      { toolId: "map", note: "保存的地点位于 map.yunedia.com。" },
      { toolId: "audio-recorder", note: "你保存的录音位于 audio.yunedia.com。" },
    ],
    privacyDataLabel:
      "查看或删除本门户（tools.yunedia.com）上保存的全部数据",
  },
  "zh-Hant": {
    description:
      "你的 Yunedia 面板：收藏的工具、最近使用的工具和已儲存的工作流程，僅從此瀏覽器讀取。無需帳戶，不上傳任何內容。",
    intro: [
      "本頁的一切內容都在頁面開啟時從這台裝置上的此瀏覽器讀取。沒有帳戶，也沒有伺服器副本：你的收藏、最近工具和已儲存工作流程之所以出現在這裡，只是因為它們保存在本入口網站自己的瀏覽器儲存空間中。",
      "在瀏覽器中清除本站資料會刪除這裡顯示的全部內容。其他 Yunedia 子網域上的工具將各自的資料保存在各自的子網域上，本頁無法檢視——最後一節有指向它們的連結。",
    ],
    favoritesHeading: "收藏的工具",
    recentsHeading: "最近使用",
    workflowsHeading: "已儲存的工作流程",
    stepsLabel: "__COUNT__ 個步驟",
    openStudioLabel: "在工作流程工作室中開啟",
    inProgressLabel: "進行中",
    notStartedLabel: "未開始",
    emptyNote:
      "這裡還沒有內容。你開啟的工具會出現在「最近使用」中，工作區裡的星號可以保存收藏，在工作流程工作室中儲存的工作流程會列在這裡——全部只保存在此瀏覽器中。",
    otherSitesHeading: "你在其他 Yunedia 網站上的資料",
    otherSitesIntro:
      "瀏覽器儲存空間按網站地址（來源）隔離，因此本頁無法讀取或顯示工具保存在其子網域上的內容。如需檢視或刪除這些資料，請開啟工具本身，或在瀏覽器設定中清除該子網域的網站資料。",
    otherSites: [
      { toolId: "memo", note: "備忘錄、清單和計數器保存在 notes.yunedia.com。" },
      { toolId: "flashcards", note: "閃卡牌組和複習進度保存在 study.yunedia.com。" },
      { toolId: "closet", note: "衣櫥物品及其照片保存在 image.yunedia.com。" },
      { toolId: "asset-tracker", note: "資產記錄保存在 finance.yunedia.com。" },
      { toolId: "map", note: "儲存的地點位於 map.yunedia.com。" },
      { toolId: "audio-recorder", note: "你儲存的錄音位於 audio.yunedia.com。" },
    ],
    privacyDataLabel:
      "檢視或刪除本入口網站（tools.yunedia.com）上儲存的全部資料",
  },
  hi: {
    description:
      "आपका Yunedia डैशबोर्ड: पसंदीदा टूल, हाल में उपयोग किए गए टूल और सहेजे गए Workflow Studio वर्कफ़्लो, केवल इस ब्राउज़र से पढ़े गए। कोई खाता नहीं, कुछ भी अपलोड नहीं।",
    intro: [
      "इस पेज पर सब कुछ पेज खुलने पर इस डिवाइस के इसी ब्राउज़र से पढ़ा जाता है। कोई खाता नहीं है और सर्वर पर कोई कॉपी नहीं है: आपके पसंदीदा, हाल के टूल और सहेजे गए वर्कफ़्लो यहाँ केवल इसलिए दिखते हैं क्योंकि वे इस पोर्टल के अपने ब्राउज़र स्टोरेज में सहेजे गए हैं।",
      "ब्राउज़र में इस साइट का डेटा साफ़ करने से यहाँ दिखने वाला सब कुछ हट जाता है। अन्य Yunedia सबडोमेन पर टूल अपना डेटा अपने सबडोमेन पर रखते हैं, जिसे यह पेज नहीं देख सकता — आखिरी सेक्शन में उनके लिंक दिए गए हैं।",
    ],
    favoritesHeading: "पसंदीदा टूल",
    recentsHeading: "हाल में उपयोग किए गए",
    workflowsHeading: "सहेजे गए वर्कफ़्लो",
    stepsLabel: "__COUNT__ चरण",
    openStudioLabel: "Workflow Studio में खोलें",
    inProgressLabel: "प्रगति पर है",
    notStartedLabel: "शुरू नहीं हुआ",
    emptyNote:
      "यहाँ अभी कुछ नहीं है। आप जो टूल खोलते हैं वे हाल में उपयोग किए गए में दिखते हैं, वर्कस्पेस का तारा पसंदीदा सहेजता है, और Workflow Studio में सहेजे गए वर्कफ़्लो यहाँ सूचीबद्ध होते हैं — सब कुछ केवल इस ब्राउज़र में।",
    otherSitesHeading: "अन्य Yunedia साइटों पर आपका डेटा",
    otherSitesIntro:
      "ब्राउज़र स्टोरेज साइट के पते (ऑरिजिन) के अनुसार अलग-अलग होता है, इसलिए यह पेज यह नहीं पढ़ या दिखा सकता कि टूल ने अपने सबडोमेन पर क्या सहेजा। वह डेटा देखने या हटाने के लिए टूल खुद खोलें, या ब्राउज़र सेटिंग में उस सबडोमेन का साइट डेटा साफ़ करें।",
    otherSites: [
      { toolId: "memo", note: "मेमो, चेकलिस्ट और काउंटर notes.yunedia.com पर सहेजे जाते हैं।" },
      { toolId: "flashcards", note: "फ़्लैशकार्ड डेक और दोहराव की प्रगति study.yunedia.com पर सहेजी जाती है।" },
      { toolId: "closet", note: "अलमारी की वस्तुएँ और उनकी तस्वीरें image.yunedia.com पर सहेजी जाती हैं।" },
      { toolId: "asset-tracker", note: "एसेट रिकॉर्ड finance.yunedia.com पर सहेजे जाते हैं।" },
      { toolId: "map", note: "सहेजे गए स्थान map.yunedia.com पर हैं।" },
      { toolId: "audio-recorder", note: "आपकी सहेजी गई रिकॉर्डिंग audio.yunedia.com पर हैं।" },
    ],
    privacyDataLabel:
      "इस पोर्टल (tools.yunedia.com) पर सहेजा गया सारा डेटा देखें या हटाएँ",
  },
  ar: {
    description:
      "لوحة Yunedia الخاصة بك: الأدوات المفضلة والأدوات المستخدمة مؤخرًا وسير العمل المحفوظ في Workflow Studio، تُقرأ من هذا المتصفح فقط. بلا حساب، وبلا رفع لأي شيء.",
    intro: [
      "كل ما في هذه الصفحة يُقرأ من هذا المتصفح، على هذا الجهاز، عند فتح الصفحة. لا يوجد حساب ولا نسخة على خادم: تظهر مفضلاتك وأدواتك الأخيرة وسير عملك المحفوظ هنا فقط لأنها مخزنة في مساحة تخزين هذا البوابة نفسها في المتصفح.",
      "مسح بيانات هذا الموقع في متصفحك يزيل كل ما يظهر هنا. أما أدوات نطاقات Yunedia الفرعية الأخرى فتُبقي بياناتها على نطاقاتها الفرعية الخاصة، ولا تستطيع هذه الصفحة رؤيتها — والقسم الأخير يربط إليها.",
    ],
    favoritesHeading: "الأدوات المفضلة",
    recentsHeading: "المستخدمة مؤخرًا",
    workflowsHeading: "سير العمل المحفوظ",
    stepsLabel: "__COUNT__ خطوات",
    openStudioLabel: "الفتح في Workflow Studio",
    inProgressLabel: "قيد التنفيذ",
    notStartedLabel: "لم يبدأ",
    emptyNote:
      "لا شيء هنا بعد. الأدوات التي تفتحها تظهر في المستخدمة مؤخرًا، والنجمة في مساحة العمل تحفظ المفضلات، وسير العمل المحفوظ في Workflow Studio يُدرج هنا — وكل ذلك في هذا المتصفح فقط.",
    otherSitesHeading: "بياناتك على مواقع Yunedia الأخرى",
    otherSitesIntro:
      "تخزين المتصفح منفصل بحسب عنوان الموقع (الأصل)، لذا لا تستطيع هذه الصفحة قراءة أو عرض ما حفظته الأدوات على نطاقاتها الفرعية الخاصة. لعرض تلك البيانات أو حذفها، افتح الأداة نفسها، أو امسح بيانات ذلك النطاق الفرعي من إعدادات متصفحك.",
    otherSites: [
      { toolId: "memo", note: "المذكرات وقوائم التحقق والعدادات محفوظة على notes.yunedia.com." },
      { toolId: "flashcards", note: "مجموعات البطاقات وتقدم المراجعة محفوظة على study.yunedia.com." },
      { toolId: "closet", note: "عناصر الخزانة وصورها محفوظة على image.yunedia.com." },
      { toolId: "asset-tracker", note: "سجلات الأصول محفوظة على finance.yunedia.com." },
      { toolId: "map", note: "الأماكن المحفوظة على map.yunedia.com." },
      { toolId: "audio-recorder", note: "التسجيلات التي حفظتها على audio.yunedia.com." },
    ],
    privacyDataLabel:
      "فحص أو حذف كل ما هو مخزن على هذه البوابة (tools.yunedia.com)",
  },
  id: {
    description:
      "Dasbor Yunedia Anda: alat favorit, alat yang baru digunakan, dan alur kerja Workflow Studio yang tersimpan, dibaca hanya dari browser ini. Tanpa akun, tanpa unggahan.",
    intro: [
      "Semua di halaman ini dibaca dari browser ini, di perangkat ini, saat halaman dibuka. Tidak ada akun dan tidak ada salinan di server: favorit, alat terakhir, dan alur kerja tersimpan Anda muncul di sini hanya karena tersimpan di penyimpanan browser milik portal ini sendiri.",
      "Menghapus data situs ini di browser Anda akan menghapus semua yang ditampilkan di sini. Alat di subdomain Yunedia lain menyimpan datanya sendiri di subdomainnya masing-masing, yang tidak dapat dilihat halaman ini — bagian terakhir menautkan ke alat-alat tersebut.",
    ],
    favoritesHeading: "Alat favorit",
    recentsHeading: "Baru digunakan",
    workflowsHeading: "Alur kerja tersimpan",
    stepsLabel: "__COUNT__ langkah",
    openStudioLabel: "Buka di Workflow Studio",
    inProgressLabel: "Sedang berlangsung",
    notStartedLabel: "Belum dimulai",
    emptyNote:
      "Belum ada apa-apa di sini. Alat yang Anda buka muncul di Baru digunakan, bintang di ruang kerja menyimpan favorit, dan alur kerja yang disimpan di Workflow Studio tercantum di sini — semuanya hanya di browser ini.",
    otherSitesHeading: "Data Anda di situs Yunedia lain",
    otherSitesIntro:
      "Penyimpanan browser dipisahkan menurut alamat situs (origin), jadi halaman ini tidak dapat membaca atau menampilkan apa yang disimpan alat di subdomainnya sendiri. Untuk melihat atau menghapus data tersebut, buka alatnya sendiri, atau hapus data situs subdomain tersebut di pengaturan browser Anda.",
    otherSites: [
      { toolId: "memo", note: "Memo, daftar periksa, dan penghitung tersimpan di notes.yunedia.com." },
      { toolId: "flashcards", note: "Dek flashcard dan kemajuan ulasan tersimpan di study.yunedia.com." },
      { toolId: "closet", note: "Item lemari dan fotonya tersimpan di image.yunedia.com." },
      { toolId: "asset-tracker", note: "Catatan aset tersimpan di finance.yunedia.com." },
      { toolId: "map", note: "Tempat tersimpan ada di map.yunedia.com." },
      { toolId: "audio-recorder", note: "Rekaman yang Anda simpan ada di audio.yunedia.com." },
    ],
    privacyDataLabel:
      "Periksa atau hapus semua yang tersimpan di portal ini (tools.yunedia.com)",
  },
};

// ---------------------------------------------------------------------------
// Guides (Phase G7): practical, reproducible guides. Every claim in these
// pages traces to a measured fact recorded in docs/growth/ (the task
// completion audit, the privacy audit, the G3 JSON fix) — no invented
// numbers, no marketing copy that cannot be checked by the reader.
// ---------------------------------------------------------------------------

export type GuideSlug = "verify-no-upload" | "pdf-workflow" | "json-errors";

export const GUIDE_SLUGS: GuideSlug[] = [
  "verify-no-upload",
  "pdf-workflow",
  "json-errors",
];

/** Tools each guide walks the reader through (locale-independent). */
export const GUIDE_TOOLS: Record<GuideSlug, string[]> = {
  "verify-no-upload": ["pdf-tools", "image-tools", "background-remove"],
  "pdf-workflow": [
    "pdf-tools",
    "image-ocr",
    "table-to-csv",
    "csv-workbench",
    "data-convert",
  ],
  "json-errors": ["json-formatter", "data-convert", "json-schema"],
};

/**
 * Publication and last-revision dates per guide (ISO, locale-
 * independent). The guides were written and first published on
 * 2026-11-19 (Phase G7). Update `modified` in the same change as
 * any substantive edit to a guide's content; GuidePage surfaces
 * both in the Article JSON-LD and `modified` as a visible date.
 */
export const GUIDE_DATES: Record<GuideSlug, { published: string; modified: string }> = {
  "verify-no-upload": { published: "2026-11-19", modified: "2026-11-19" },
  "pdf-workflow": { published: "2026-11-19", modified: "2026-11-19" },
  "json-errors": { published: "2026-11-19", modified: "2026-11-19" },
};

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  steps?: string[];
  list?: string[];
}

export interface GuideEntry {
  title: string;
  description: string;
  intro: string;
  sections: GuideSection[];
  toolsHeading: string;
}

export interface GuidesContent {
  title: string;
  description: string;
  intro: string;
  guides: Record<GuideSlug, GuideEntry>;
}

export const guidesContent: Record<Locale, GuidesContent> = {
  en: {
    title: "Guides",
    description:
      "Practical guides for Yunedia Tools: verify for yourself that the file tools upload nothing, turn a paper form into spreadsheet data, and pinpoint the exact character that breaks your JSON.",
    intro:
      "These guides explain how the tools actually work, with steps you can reproduce yourself. Where a guide says a file is not uploaded, it also shows you how to check that claim in your own browser — nothing here asks to be taken on trust.",
    guides: {
      "verify-no-upload": {
        title: "Check for yourself: file tools that upload nothing",
        description:
          "Yunedia Tools processes PDFs and images inside your browser. Do not take that on trust — here is how to watch the network traffic yourself and see that your file never leaves the device.",
        intro:
          "Most online file tools work by uploading your file to a server. The tools here are built the other way: processing runs in your browser tab, and the file never leaves your device. That is a strong claim, so this guide shows how to verify it yourself with the developer tools built into your browser. It takes about two minutes.",
        sections: [
          {
            heading: "What happens when you merge a PDF",
            paragraphs: [
              "When you pick a file, your browser reads it locally and hands it to the processing code running in the page — for PDFs, a library compiled to WebAssembly; for images, the browser's own canvas and codec features. The merged or edited result is generated in memory and offered back to you as a download from a blob URL, an address that exists only inside your tab.",
              "No step in that chain needs a network request, and none is made with your file. The page itself, its scripts and its styles are the only things downloaded — and they arrive before you pick any file.",
            ],
          },
          {
            heading: "The one exception: engines and models download once",
            paragraphs: [
              "A few tools need a large engine or model that would make the page itself too heavy: the OCR engine and its language data, the background-removal assets, and the on-device AI models. On first use, those files are downloaded from public content-delivery networks (jsDelivr, staticimgly.com and Hugging Face) directly to your device.",
              "Direction is what matters: these are downloads of public files to you, never uploads of your files to anyone. The Stored data page publishes the full list of what is fetched and from where, and the check below lets you watch each request happen.",
            ],
          },
          {
            heading: "Verify it in your own browser",
            paragraphs: [],
            steps: [
              "Open the PDF tools, press F12 (or Ctrl+Shift+I) to open developer tools, choose the Network tab, and reload the page.",
              "Pick two PDFs, merge them, and download the result as usual.",
              "Look through the requests recorded since you picked the files: you will see the page's own assets and, on first use of some tools, the engine files described above. Every request is a download, and clicking any of them shows its content — your document's bytes are in none of them.",
              "For a stronger check, use a test file with a distinctive name and a unique sentence inside it, then search the network log for both: nothing matches, because neither was ever sent.",
            ],
          },
          {
            heading: "If you find something unexplained",
            paragraphs: [
              "The same check works for the image tools, the OCR tool and the background remover. The claim is meant to be checkable, so if you ever spot a request you cannot explain, report it through the contact page — an unexplained upload would be a bug, and it would be treated as one.",
            ],
          },
        ],
        toolsHeading: "Try the check with these tools",
      },
      "pdf-workflow": {
        title: "Paper form to spreadsheet: a document workflow that stays on your device",
        description:
          "A practical chain of Yunedia tools: merge a scanned PDF, extract its text with OCR, turn a photographed table into CSV, then clean and convert the data — without uploading a page.",
        intro:
          "A filled-in paper form, a scanned document, a photo of a printed table — turning paper into usable data usually means uploading it to a service. This guide walks a complete chain that runs on your device instead: combine the pages, extract the text, rebuild the table as data, then clean and convert it. Each step hands its result to the next tool directly.",
        sections: [
          {
            heading: "1. Combine and tidy the PDF",
            paragraphs: [
              "Start with the PDF tools. Merge the scanned pages into one document, rotate any sideways pages, and split away pages you do not need. Merging takes two actions — pick the files, then download the combined PDF — and the order you pick the files in is the order of the pages.",
            ],
            steps: [
              "Open the PDF tools and choose Merge.",
              "Add the page files in order and download the combined PDF.",
            ],
          },
          {
            heading: "2. Extract the text",
            paragraphs: [
              "If the document is a scan, its pages are pictures, not text. Convert the page you need to an image with the PDF tools (or straighten a photographed page with the document scanner), then run the image OCR tool on it. Recognition runs on your device; the OCR engine and its language data download once, on first use. Check the result against the original before you use it — handwriting, faint print and skewed photos are where OCR loses accuracy, and a wrong digit is much easier to catch here than inside a spreadsheet.",
            ],
          },
          {
            heading: "3. Turn a table into data",
            paragraphs: [
              "For a printed table, the table-to-CSV tool reads a photo or screenshot, rebuilds the grid as an editable estimate, and exports CSV. Open that CSV in the CSV workbench to remove duplicate rows, drop or rename columns and fix individual cells; exports there are protected against spreadsheet formula injection.",
            ],
          },
          {
            heading: "4. Convert and hand off",
            paragraphs: [
              "From the CSV workbench, the Next steps handoff sends the table straight to the data converter — for example to JSON for a program, or to another tabular format. The handoff travels inside the fragment of the page address, the part of a URL that browsers never send to a server, so the table stays on your device even while it moves between tools.",
            ],
          },
        ],
        toolsHeading: "Tools in this workflow",
      },
      "json-errors": {
        title: "Invalid JSON? Find the exact character that breaks it",
        description:
          "A line and column number turn a broken JSON paste from a guessing game into a ten-second fix. Why modern browsers stopped providing the position, and how this site's formatter computes it instead.",
        intro:
          "Everyone who works with APIs has pasted a long JSON payload, been told it is invalid, and been given no idea where. A position — a line and a column — is the difference between a ten-second fix and reading a thousand lines by eye. This guide explains why that position disappeared from modern browsers, and how the JSON formatter here computes it on its own.",
        sections: [
          {
            heading: "Why the position went missing",
            paragraphs: [
              "JSON.parse has always thrown an error for invalid input, and for years Chrome's error messages included the position. Tools everywhere — this formatter included — read the position out of that message. Current Chrome messages no longer carry one, so every tool that parsed the message silently lost its line and column. The failure was easy to miss: the error still appeared, just without the one part that made it useful.",
            ],
          },
          {
            heading: "How the formatter finds it now",
            paragraphs: [
              "The formatter no longer trusts the browser's message. It scans the pasted text with a strict JSON grammar checker — walking strings and their escapes, numbers, literals and punctuation in order — and reports the first character where the input stops being valid JSON. The position is computed deterministically from your input, so the highlighted line is the line that is actually wrong, in every browser.",
            ],
          },
          {
            heading: "The usual suspects",
            paragraphs: [
              "Most invalid JSON fails for one of a handful of reasons. With a line and column to start from, check for these first:",
            ],
            list: [
              "A trailing comma after the last item of an object or array — valid in JavaScript, not in JSON.",
              "Single quotes around strings or keys — JSON requires double quotes.",
              "Unquoted keys, comments, or values such as NaN and Infinity — all fine in JavaScript, none valid in JSON.",
              "A bracket closed in the wrong order — the reported position is where the structure stops making sense, which is where to look first.",
            ],
          },
          {
            heading: "Fix, format, move on",
            paragraphs: [
              "Paste your JSON into the formatter and run Format. If the input is invalid, the error names the line and column and highlights the line. Fix that spot, format again, then minify for production, or hand the result to the data converter or the JSON Schema checker from the tool's related links.",
            ],
          },
        ],
        toolsHeading: "Tools in this guide",
      },
    },
  },
  ja: {
    title: "使い方ガイド",
    description:
      "Yunedia Toolsの実用ガイド。ファイルツールが本当に何もアップロードしないことを自分で確かめる方法、紙の書類を表データに変える手順、JSONのエラー箇所を正確に特定する方法。",
    intro:
      "このガイドは、ツールの仕組みと再現できる手順を説明する。「ファイルは送信されない」と書くガイドでは、その主張を自分のブラウザで確認する手順も併せて示す。信頼してもらうのではなく、確かめられることを前提に書いている。",
    guides: {
      "verify-no-upload": {
        title: "自分で確かめる:何もアップロードしないファイルツール",
        description:
          "Yunedia ToolsはPDFや画像をブラウザの中で処理する。その主張を鵜呑みにせず、ネットワーク通信を自分で観察して、ファイルが端末の外に出ないことを確認する手順。",
        intro:
          "多くのオンラインファイルツールは、ファイルをサーバーへアップロードして処理する。ここのツールは逆で、処理はブラウザのタブの中で動き、ファイルが端末の外に出ることはない。強い主張なので、このガイドではブラウザ標準の開発者ツールを使って自分で検証する手順を示す。所要時間は2分ほどだ。",
        sections: [
          {
            heading: "PDFを結合するときに起きていること",
            paragraphs: [
              "ファイルを選ぶと、ブラウザはそれをローカルで読み取り、ページ内で動く処理コードへ渡す。PDFならWebAssemblyにコンパイルされたライブラリ、画像ならブラウザ自体のCanvasやコーデック機能が処理する。結合や編集の結果はメモリ上で生成され、タブの中だけに存在するblob URLからのダウンロードとして返される。",
              "この流れのどこにもネットワークリクエストは必要なく、あなたのファイルを含んだリクエストは一切発生しない。ダウンロードされるのはページ自体とそのスクリプトやスタイルだけで、それもファイルを選ぶ前に届いている。",
            ],
          },
          {
            heading: "唯一の例外:エンジンとモデルの初回ダウンロード",
            paragraphs: [
              "一部のツールは、ページ自体を重くしすぎないために、大きなエンジンやモデルを初回利用時にダウンロードする。OCRエンジンと言語データ、背景除去のアセット、端末内AIモデルがそれで、公開CDN（jsDelivr、staticimgly.com、Hugging Face）からあなたの端末へ直接届く。",
              "大事なのは向きだ。これは公開ファイルの「あなたへのダウンロード」であって、あなたのファイルの「誰かへのアップロード」ではない。何がどこから取得されるかは「保存データ」ページに全件公開しており、次の手順で各リクエストを実際に観察できる。",
            ],
          },
          {
            heading: "自分のブラウザで確かめる",
            paragraphs: [],
            steps: [
              "PDFツールを開き、F12（またはCtrl+Shift+I）で開発者ツールを開いて「ネットワーク」タブを選び、ページを再読み込みする。",
              "PDFを2つ選んで結合し、いつも通り結果をダウンロードする。",
              "ファイルを選んだ以降に記録されたリクエストを見ていく。ページ自体のアセットと、一部ツールでは初回にエンジンファイルが並ぶはずだ。どれもダウンロード（GET）で、クリックすれば中身を確認できる。あなたの文書のバイト列を含むものはない。",
              "より強い確認には、特徴的なファイル名と固有の一文を持つテストファイルを使い、ネットワークログで両方を検索する。一致はゼロのはずだ。送信されていないものは記録に現れない。",
            ],
          },
          {
            heading: "説明できないものを見つけたら",
            paragraphs: [
              "同じ確認は画像ツール、OCRツール、背景除去でも行える。この主張は確認可能であることを前提にしているので、説明できないリクエストを見つけたら問い合わせページから知らせてほしい。説明のつかないアップロードがあれば、それはバグとして扱う。",
            ],
          },
        ],
        toolsHeading: "この確認に使えるツール",
      },
      "pdf-workflow": {
        title: "紙の書類を表データに:端末の中で完結するドキュメント作業",
        description:
          "Yunediaのツールを連ねる実用手順。スキャンしたPDFを結合し、OCRでテキストを取り出し、撮影した表をCSVに変え、整えて変換するまでを、1ページもアップロードせずに行う。",
        intro:
          "記入済みの紙の申請書、スキャンした書類、印刷された表の写真。紙をデータ化するには、普通はサービスへアップロードすることになる。このガイドは、その一連の作業を端末の中で完結させる手順を示す。ページを結合し、テキストを取り出し、表をデータとして再構成し、整えて変換する。各ステップは結果を次のツールへ直接渡す。",
        sections: [
          {
            heading: "1. PDFを結合して整える",
            paragraphs: [
              "まずPDFツールから始める。スキャンしたページを1つの文書に結合し、横向きのページを回転させ、不要なページを分割して除く。結合は「ファイルを選ぶ→結合したPDFをダウンロード」の2アクションで、選んだ順序がそのままページ順になる。",
            ],
            steps: [
              "PDFツールを開き「結合」を選ぶ。",
              "ページのファイルを順番に追加し、結合したPDFをダウンロードする。",
            ],
          },
          {
            heading: "2. テキストを取り出す",
            paragraphs: [
              "スキャン文書のページはテキストではなく画像だ。必要なページをPDFツールで画像に変換するか（撮影したページはドキュメントスキャンでまっすぐに補正できる）、画像OCRツールにかける。認識は端末の中で行われ、OCRエンジンと言語データは初回利用時に一度だけダウンロードされる。結果は使う前に原稿と照合してほしい。手書き、薄い印刷、傾いた写真はOCRの精度が落ちる箇所で、誤った数字は表計算の中よりもここで見つける方がはるかに楽だ。",
            ],
          },
          {
            heading: "3. 表をデータに変える",
            paragraphs: [
              "印刷された表には表→CSVツールを使う。写真やスクリーンショットを読み取り、罫線の構造を編集可能な推定として再構成してCSVを書き出す。そのCSVをCSVワークベンチで開けば、重複行の削除、列の削除や改名、セルの修正ができる。書き出しには表計算への数式インジェクション対策も入っている。",
            ],
          },
          {
            heading: "4. 変換して引き渡す",
            paragraphs: [
              "CSVワークベンチの「次のステップ」から、表をデータ変換ツールへ直接渡せる。プログラム向けにJSONへ、あるいは別の表形式へ変換する、といった使い方だ。この引き渡しはページアドレスのフラグメント（サーバーへ送信されることのないURLの部分）を通るので、ツール間を移動する間も表は端末の外に出ない。",
            ],
          },
        ],
        toolsHeading: "この手順で使うツール",
      },
      "json-errors": {
        title: "JSONが壊れている?壊している文字を正確に見つける",
        description:
          "行と列が分かれば、壊れたJSONの修正は当て推量から10秒の作業になる。最近のブラウザが位置情報を返さなくなった理由と、このサイトのフォーマッタが自前で位置を計算する方法。",
        intro:
          "APIを扱う人なら誰でも、長いJSONを貼り付けて「無効です」とだけ言われ、場所の見当もつかなかった経験がある。行と列という位置情報は、10秒で直せるか数千行を目で追うかの分かれ目だ。このガイドでは、その位置情報が最近のブラウザから消えた理由と、ここのJSONフォーマッタが自前で計算する方法を説明する。",
        sections: [
          {
            heading: "位置情報が消えた理由",
            paragraphs: [
              "JSON.parseは無効な入力に対して常にエラーを投げ、Chromeのエラーメッセージには長年「… at position 123」のように位置が含まれていた。あちこちのツールが（このフォーマッタも含め）そのメッセージから位置を読み取っていた。現在のChromeのメッセージには位置が含まれないため、メッセージを解析していたツールはすべて、行と列を静かに失った。気づきにくい壊れ方だった。エラー自体は表示されるのに、役に立つ部分だけが消えていたからだ。",
            ],
          },
          {
            heading: "フォーマッタが位置を見つける方法",
            paragraphs: [
              "このフォーマッタはブラウザのメッセージをもう信用しない。貼り付けられたテキストを厳密なJSON文法チェッカーで走査し、文字列とそのエスケープ、数値、リテラル、句読点を順にたどって、入力が有効なJSONでなくなる最初の文字を報告する。位置は入力から決定的に計算されるので、ハイライトされる行は、どのブラウザでも実際に間違っている行になる。",
            ],
          },
          {
            heading: "よくある原因",
            paragraphs: [
              "無効なJSONの原因は、たいてい少数のパターンに絞られる。行と列を起点に、まず次を確認してほしい。",
            ],
            list: [
              "オブジェクトや配列の最後の要素の後の末尾カンマ — JavaScriptでは有効だがJSONでは無効。",
              "文字列やキーの一重引用符 — JSONは二重引用符が必須。",
              "引用符のないキー、コメント、NaNやInfinityといった値 — どれもJavaScriptでは問題ないがJSONでは無効。",
              "括弧の閉じ順の間違い — 報告される位置は構造が意味をなさなくなる箇所で、最初に見るべき場所だ。",
            ],
          },
          {
            heading: "直して、整えて、次へ",
            paragraphs: [
              "JSONをフォーマッタに貼り付けて「整形」を実行する。入力が無効なら、エラーが行と列を示し、その行がハイライトされる。そこを直してもう一度整形し、本番用に最小化するか、ツールの関連リンクからデータ変換やJSONスキーマチェックへ渡せばよい。",
            ],
          },
        ],
        toolsHeading: "このガイドで使うツール",
      },
    },
  },
  es: {
    title: "Guías",
    description:
      "Guías prácticas de Yunedia Tools: comprueba por ti mismo que las herramientas de archivos no suben nada, convierte un formulario en papel en datos de hoja de cálculo y localiza el carácter exacto que rompe tu JSON.",
    intro:
      "Estas guías explican cómo funcionan realmente las herramientas, con pasos que puedes reproducir. Cuando una guía afirma que un archivo no se sube, también muestra cómo comprobarlo en tu propio navegador: nada de lo aquí escrito pide que lo creas sin verificarlo.",
    guides: {
      "verify-no-upload": {
        title: "Compruébalo tú mismo: herramientas de archivos que no suben nada",
        description:
          "Yunedia Tools procesa PDF e imágenes dentro de tu navegador. No lo creas sin más: aquí tienes cómo observar el tráfico de red y ver que tu archivo nunca sale del dispositivo.",
        intro:
          "La mayoría de las herramientas de archivos en línea funcionan subiendo tu archivo a un servidor. Las de aquí están construidas al revés: el procesamiento se ejecuta en la pestaña de tu navegador y el archivo nunca sale de tu dispositivo. Es una afirmación fuerte, así que esta guía muestra cómo verificarla tú mismo con las herramientas de desarrollo de tu navegador. Lleva unos dos minutos.",
        sections: [
          {
            heading: "Qué ocurre cuando combinas un PDF",
            paragraphs: [
              "Cuando eliges un archivo, tu navegador lo lee localmente y lo entrega al código de procesamiento que se ejecuta en la página: para PDF, una biblioteca compilada a WebAssembly; para imágenes, las funciones de lienzo y códecs del propio navegador. El resultado combinado o editado se genera en memoria y se te ofrece como descarga desde una URL blob, una dirección que solo existe dentro de tu pestaña.",
              "Ningún paso de esa cadena necesita una petición de red, y ninguna se hace con tu archivo. Lo único que se descarga es la propia página, sus scripts y sus estilos, y llegan antes de que elijas ningún archivo.",
            ],
          },
          {
            heading: "La única excepción: los motores y modelos se descargan una vez",
            paragraphs: [
              "Algunas herramientas necesitan un motor o modelo grande que haría la página demasiado pesada: el motor de OCR y sus datos de idioma, los recursos de eliminación de fondo y los modelos de IA en el dispositivo. En el primer uso, esos archivos se descargan desde redes públicas de distribución de contenido (jsDelivr, staticimgly.com y Hugging Face) directamente a tu dispositivo.",
              "Lo importante es la dirección: son descargas de archivos públicos hacia ti, nunca subidas de tus archivos a nadie. La página de datos almacenados publica la lista completa de qué se obtiene y desde dónde, y la comprobación siguiente te permite ver cada petición en el momento en que ocurre.",
            ],
          },
          {
            heading: "Verifícalo en tu propio navegador",
            paragraphs: [],
            steps: [
              "Abre las herramientas de PDF, pulsa F12 (o Ctrl+Mayús+I) para abrir las herramientas de desarrollo, elige la pestaña Red y recarga la página.",
              "Elige dos PDF, combínalos y descarga el resultado como de costumbre.",
              "Revisa las peticiones registradas desde que elegiste los archivos: verás los recursos propios de la página y, en el primer uso de algunas herramientas, los archivos del motor descritos arriba. Toda petición es una descarga, y al hacer clic en cualquiera verás su contenido: los bytes de tu documento no están en ninguna.",
              "Para una comprobación más fuerte, usa un archivo de prueba con un nombre distintivo y una frase única dentro, y busca ambos en el registro de red: no habrá coincidencias, porque ninguno de los dos se envió jamás.",
            ],
          },
          {
            heading: "Si encuentras algo que no se explica",
            paragraphs: [
              "La misma comprobación funciona para las herramientas de imagen, el OCR y el eliminador de fondo. La afirmación está pensada para poder comprobarse, así que si alguna vez ves una petición que no se explica, avísanos desde la página de contacto: una subida inexplicable sería un error, y se trataría como tal.",
            ],
          },
        ],
        toolsHeading: "Prueba la comprobación con estas herramientas",
      },
      "pdf-workflow": {
        title: "Del formulario en papel a la hoja de cálculo: un flujo documental que se queda en tu dispositivo",
        description:
          "Una cadena práctica de herramientas Yunedia: combina un PDF escaneado, extrae su texto con OCR, convierte una tabla fotografiada en CSV y después limpia y convierte los datos, sin subir ni una página.",
        intro:
          "Un formulario en papel rellenado, un documento escaneado, una foto de una tabla impresa: convertir papel en datos útiles suele significar subirlo a un servicio. Esta guía recorre una cadena completa que se ejecuta en tu dispositivo: combinar las páginas, extraer el texto, reconstruir la tabla como datos y, por último, limpiarlos y convertirlos. Cada paso entrega su resultado directamente a la herramienta siguiente.",
        sections: [
          {
            heading: "1. Combina y ordena el PDF",
            paragraphs: [
              "Empieza con las herramientas de PDF. Combina las páginas escaneadas en un solo documento, gira las páginas que estén de lado y separa las que no necesites. Combinar lleva dos acciones —elegir los archivos y descargar el PDF combinado— y el orden en que eliges los archivos es el orden de las páginas.",
            ],
            steps: [
              "Abre las herramientas de PDF y elige Combinar.",
              "Añade los archivos de página en orden y descarga el PDF combinado.",
            ],
          },
          {
            heading: "2. Extrae el texto",
            paragraphs: [
              "Si el documento es un escaneo, sus páginas son imágenes, no texto. Convierte la página que necesitas en imagen con las herramientas de PDF (o endereza una página fotografiada con el escáner de documentos) y pásala por la herramienta de OCR de imágenes. El reconocimiento se ejecuta en tu dispositivo; el motor de OCR y sus datos de idioma se descargan una sola vez, en el primer uso. Compara el resultado con el original antes de usarlo: la escritura a mano, la impresión tenue y las fotos torcidas son donde el OCR pierde precisión, y un dígito equivocado es mucho más fácil de detectar aquí que dentro de una hoja de cálculo.",
            ],
          },
          {
            heading: "3. Convierte una tabla en datos",
            paragraphs: [
              "Para una tabla impresa, la herramienta de tabla a CSV lee una foto o captura, reconstruye la cuadrícula como una estimación editable y exporta CSV. Abre ese CSV en el banco de trabajo CSV para eliminar filas duplicadas, quitar o renombrar columnas y corregir celdas concretas; las exportaciones de ahí están protegidas contra la inyección de fórmulas en hojas de cálculo.",
            ],
          },
          {
            heading: "4. Convierte y entrega",
            paragraphs: [
              "Desde el banco de trabajo CSV, la entrega de «pasos siguientes» envía la tabla directamente al conversor de datos, por ejemplo a JSON para un programa o a otro formato tabular. La entrega viaja dentro del fragmento de la dirección de la página, la parte de una URL que los navegadores nunca envían a un servidor, así que la tabla permanece en tu dispositivo incluso mientras se mueve entre herramientas.",
            ],
          },
        ],
        toolsHeading: "Herramientas de este flujo",
      },
      "json-errors": {
        title: "¿JSON no válido? Encuentra el carácter exacto que lo rompe",
        description:
          "Un número de línea y columna convierte un JSON roto de un juego de adivinanzas en una corrección de diez segundos. Por qué los navegadores modernos dejaron de dar la posición y cómo el formateador de este sitio la calcula por su cuenta.",
        intro:
          "Quien trabaja con API ha pegado alguna vez un JSON largo, ha recibido un «no válido» y ninguna pista de dónde está el problema. Una posición —línea y columna— es la diferencia entre una corrección de diez segundos y leer mil líneas a ojo. Esta guía explica por qué esa posición desapareció de los navegadores modernos y cómo el formateador JSON de aquí la calcula por sí mismo.",
        sections: [
          {
            heading: "Por qué desapareció la posición",
            paragraphs: [
              "JSON.parse siempre ha lanzado un error ante una entrada no válida, y durante años los mensajes de error de Chrome incluían la posición. Herramientas de todas partes —este formateador incluido— leían la posición de ese mensaje. Los mensajes actuales de Chrome ya no la traen, así que toda herramienta que analizaba el mensaje perdió en silencio su línea y su columna. Era un fallo fácil de pasar por alto: el error seguía apareciendo, solo que sin la parte que lo hacía útil.",
            ],
          },
          {
            heading: "Cómo la encuentra ahora el formateador",
            paragraphs: [
              "El formateador ya no confía en el mensaje del navegador. Recorre el texto pegado con un comprobador estricto de gramática JSON —cadenas y sus escapes, números, literales y puntuación, en orden— e informa del primer carácter en el que la entrada deja de ser JSON válido. La posición se calcula de forma determinista a partir de tu entrada, así que la línea resaltada es la línea que está realmente mal, en cualquier navegador.",
            ],
          },
          {
            heading: "Los sospechosos habituales",
            paragraphs: [
              "La mayoría de los JSON no válidos fallan por un puñado de motivos. Con una línea y una columna como punto de partida, comprueba primero estos:",
            ],
            list: [
              "Una coma final tras el último elemento de un objeto o una matriz: válida en JavaScript, no en JSON.",
              "Comillas simples en cadenas o claves: JSON exige comillas dobles.",
              "Claves sin comillas, comentarios o valores como NaN e Infinity: todo vale en JavaScript, nada de eso es JSON válido.",
              "Un corchete cerrado en el orden equivocado: la posición indicada es donde la estructura deja de tener sentido, y es el primer sitio donde mirar.",
            ],
          },
          {
            heading: "Corrige, formatea y sigue",
            paragraphs: [
              "Pega tu JSON en el formateador y ejecuta Formatear. Si la entrada no es válida, el error indica la línea y la columna y resalta la línea. Corrige ese punto, formatea de nuevo y después minimiza para producción, o entrega el resultado al conversor de datos o al comprobador de esquemas JSON desde los enlaces relacionados de la herramienta.",
            ],
          },
        ],
        toolsHeading: "Herramientas de esta guía",
      },
    },
  },
  fr: {
    title: "Guides",
    description:
      "Guides pratiques pour Yunedia Tools : vérifiez vous-même que les outils de fichiers n'envoient rien, transformez un formulaire papier en données de tableur, et repérez le caractère exact qui casse votre JSON.",
    intro:
      "Ces guides expliquent le fonctionnement réel des outils, avec des étapes que vous pouvez reproduire. Quand un guide affirme qu'un fichier n'est pas téléversé, il montre aussi comment le vérifier dans votre propre navigateur — rien ici ne demande d'être cru sur parole.",
    guides: {
      "verify-no-upload": {
        title: "Vérifiez vous-même : des outils de fichiers qui n'envoient rien",
        description:
          "Yunedia Tools traite les PDF et les images dans votre navigateur. Ne le croyez pas sur parole : voici comment observer vous-même le trafic réseau et constater que votre fichier ne quitte jamais l'appareil.",
        intro:
          "La plupart des outils de fichiers en ligne fonctionnent en téléversant votre fichier vers un serveur. Ceux-ci sont construits à l'inverse : le traitement s'exécute dans l'onglet de votre navigateur et le fichier ne quitte jamais votre appareil. C'est une affirmation forte, alors ce guide montre comment la vérifier vous-même avec les outils de développement intégrés à votre navigateur. Cela prend environ deux minutes.",
        sections: [
          {
            heading: "Ce qui se passe quand vous fusionnez un PDF",
            paragraphs: [
              "Quand vous choisissez un fichier, votre navigateur le lit localement et le transmet au code de traitement qui s'exécute dans la page — pour les PDF, une bibliothèque compilée en WebAssembly ; pour les images, les fonctions canvas et codecs du navigateur lui-même. Le résultat fusionné ou modifié est généré en mémoire et vous est proposé en téléchargement depuis une URL blob, une adresse qui n'existe que dans votre onglet.",
              "Aucune étape de cette chaîne n'a besoin d'une requête réseau, et aucune n'est faite avec votre fichier. La page elle-même, ses scripts et ses styles sont les seules choses téléchargées — et ils arrivent avant que vous choisissiez le moindre fichier.",
            ],
          },
          {
            heading: "La seule exception : moteurs et modèles se téléchargent une fois",
            paragraphs: [
              "Quelques outils ont besoin d'un moteur ou d'un modèle volumineux qui rendrait la page elle-même trop lourde : le moteur OCR et ses données de langue, les ressources de suppression d'arrière-plan et les modèles d'IA embarqués. À la première utilisation, ces fichiers sont téléchargés depuis des réseaux publics de diffusion de contenu (jsDelivr, staticimgly.com et Hugging Face) directement vers votre appareil.",
              "C'est le sens qui compte : ce sont des téléchargements de fichiers publics vers vous, jamais des envois de vos fichiers vers qui que ce soit. La page « Données stockées » publie la liste complète de ce qui est récupéré et d'où, et la vérification ci-dessous vous permet de regarder chaque requête se produire.",
            ],
          },
          {
            heading: "Vérifiez-le dans votre propre navigateur",
            paragraphs: [],
            steps: [
              "Ouvrez les outils PDF, appuyez sur F12 (ou Ctrl+Maj+I) pour ouvrir les outils de développement, choisissez l'onglet Réseau et rechargez la page.",
              "Choisissez deux PDF, fusionnez-les et téléchargez le résultat comme d'habitude.",
              "Parcourez les requêtes enregistrées depuis le choix des fichiers : vous verrez les ressources propres à la page et, à la première utilisation de certains outils, les fichiers de moteur décrits ci-dessus. Chaque requête est un téléchargement, et un clic sur chacune affiche son contenu — les octets de votre document ne figurent dans aucune.",
              "Pour une vérification plus forte, utilisez un fichier de test au nom distinctif contenant une phrase unique, puis cherchez les deux dans le journal réseau : aucune correspondance, car ni l'un ni l'autre n'ont jamais été envoyés.",
            ],
          },
          {
            heading: "Si vous trouvez quelque chose d'inexpliqué",
            paragraphs: [
              "La même vérification fonctionne pour les outils d'image, l'outil OCR et la suppression d'arrière-plan. L'affirmation est faite pour être vérifiable : si vous repérez un jour une requête inexpliquée, signalez-la via la page de contact — un envoi inexpliqué serait un bogue, et il serait traité comme tel.",
            ],
          },
        ],
        toolsHeading: "Essayez la vérification avec ces outils",
      },
      "pdf-workflow": {
        title: "Du formulaire papier au tableur : un flux documentaire qui reste sur votre appareil",
        description:
          "Une chaîne pratique d'outils Yunedia : fusionnez un PDF scanné, extrayez son texte par OCR, transformez un tableau photographié en CSV, puis nettoyez et convertissez les données — sans téléverser une seule page.",
        intro:
          "Un formulaire papier rempli, un document scanné, la photo d'un tableau imprimé — transformer du papier en données exploitables signifie d'ordinaire le téléverser vers un service. Ce guide suit une chaîne complète qui s'exécute sur votre appareil : combiner les pages, extraire le texte, reconstruire le tableau en données, puis nettoyer et convertir. Chaque étape transmet son résultat directement à l'outil suivant.",
        sections: [
          {
            heading: "1. Combiner et ranger le PDF",
            paragraphs: [
              "Commencez par les outils PDF. Fusionnez les pages scannées en un seul document, faites pivoter les pages de travers et séparez celles dont vous n'avez pas besoin. La fusion prend deux actions — choisir les fichiers, puis télécharger le PDF combiné — et l'ordre de choix des fichiers est l'ordre des pages.",
            ],
            steps: [
              "Ouvrez les outils PDF et choisissez Fusionner.",
              "Ajoutez les fichiers de pages dans l'ordre et téléchargez le PDF combiné.",
            ],
          },
          {
            heading: "2. Extraire le texte",
            paragraphs: [
              "Si le document est un scan, ses pages sont des images, pas du texte. Convertissez la page voulue en image avec les outils PDF (ou redressez une page photographiée avec le scanner de documents), puis passez-la dans l'outil OCR d'images. La reconnaissance s'exécute sur votre appareil ; le moteur OCR et ses données de langue se téléchargent une seule fois, à la première utilisation. Vérifiez le résultat par rapport à l'original avant de l'utiliser — l'écriture manuscrite, les impressions pâles et les photos de travers sont les points où l'OCR perd en précision, et un chiffre faux est bien plus facile à repérer ici que dans un tableur.",
            ],
          },
          {
            heading: "3. Transformer un tableau en données",
            paragraphs: [
              "Pour un tableau imprimé, l'outil tableau vers CSV lit une photo ou une capture d'écran, reconstruit la grille sous forme d'estimation modifiable et exporte un CSV. Ouvrez ce CSV dans l'atelier CSV pour supprimer les lignes en double, retirer ou renommer des colonnes et corriger des cellules ; les exports y sont protégés contre l'injection de formules dans les tableurs.",
            ],
          },
          {
            heading: "4. Convertir et transmettre",
            paragraphs: [
              "Depuis l'atelier CSV, la transmission « Étapes suivantes » envoie le tableau directement au convertisseur de données — par exemple en JSON pour un programme, ou vers un autre format tabulaire. La transmission voyage dans le fragment de l'adresse de la page, la partie d'une URL que les navigateurs n'envoient jamais à un serveur : le tableau reste donc sur votre appareil même pendant qu'il passe d'un outil à l'autre.",
            ],
          },
        ],
        toolsHeading: "Outils de ce flux",
      },
      "json-errors": {
        title: "JSON invalide ? Trouvez le caractère exact qui le casse",
        description:
          "Un numéro de ligne et de colonne transforme un JSON cassé, autrefois un jeu de devinettes, en une correction de dix secondes. Pourquoi les navigateurs modernes ont cessé de fournir la position, et comment le formateur de ce site la calcule lui-même.",
        intro:
          "Quiconque travaille avec des API a déjà collé un long JSON, reçu un « invalide », et aucune idée de l'endroit du problème. Une position — une ligne et une colonne — fait la différence entre une correction de dix secondes et la lecture d'un millier de lignes à l'œil. Ce guide explique pourquoi cette position a disparu des navigateurs modernes, et comment le formateur JSON d'ici la calcule par lui-même.",
        sections: [
          {
            heading: "Pourquoi la position a disparu",
            paragraphs: [
              "JSON.parse a toujours levé une erreur pour une entrée invalide, et pendant des années les messages d'erreur de Chrome incluaient la position. Des outils partout — ce formateur compris — lisaient la position dans ce message. Les messages actuels de Chrome n'en contiennent plus, donc chaque outil qui analysait le message a perdu silencieusement sa ligne et sa colonne. La panne était facile à manquer : l'erreur s'affichait toujours, juste sans la partie qui la rendait utile.",
            ],
          },
          {
            heading: "Comment le formateur la retrouve",
            paragraphs: [
              "Le formateur ne fait plus confiance au message du navigateur. Il parcourt le texte collé avec un vérificateur strict de grammaire JSON — chaînes et leurs échappements, nombres, littéraux et ponctuation, dans l'ordre — et signale le premier caractère où l'entrée cesse d'être du JSON valide. La position est calculée de façon déterministe à partir de votre entrée : la ligne surlignée est donc celle qui est réellement fausse, dans tous les navigateurs.",
            ],
          },
          {
            heading: "Les suspects habituels",
            paragraphs: [
              "La plupart des JSON invalides échouent pour une poignée de raisons. Avec une ligne et une colonne comme point de départ, vérifiez d'abord celles-ci :",
            ],
            list: [
              "Une virgule finale après le dernier élément d'un objet ou d'un tableau — valide en JavaScript, pas en JSON.",
              "Des apostrophes autour des chaînes ou des clés — JSON exige des guillemets doubles.",
              "Des clés sans guillemets, des commentaires, ou des valeurs comme NaN et Infinity — tout cela passe en JavaScript, rien n'est du JSON valide.",
              "Un crochet fermé dans le mauvais ordre — la position signalée est l'endroit où la structure cesse d'avoir du sens, et c'est le premier endroit à regarder.",
            ],
          },
          {
            heading: "Corriger, formater, continuer",
            paragraphs: [
              "Collez votre JSON dans le formateur et lancez Formater. Si l'entrée est invalide, l'erreur indique la ligne et la colonne et surligne la ligne. Corrigez cet endroit, formatez à nouveau, puis minimisez pour la production, ou transmettez le résultat au convertisseur de données ou au vérificateur de schémas JSON depuis les liens associés de l'outil.",
            ],
          },
        ],
        toolsHeading: "Outils de ce guide",
      },
    },
  },
  de: {
    title: "Anleitungen",
    description:
      "Praktische Anleitungen für Yunedia Tools: Prüfen Sie selbst, dass die Datei-Tools nichts hochladen, verwandeln Sie ein Papierformular in Tabellendaten und finden Sie das genaue Zeichen, das Ihr JSON bricht.",
    intro:
      "Diese Anleitungen erklären, wie die Tools tatsächlich arbeiten — mit Schritten, die Sie selbst nachvollziehen können. Wo eine Anleitung sagt, eine Datei werde nicht hochgeladen, zeigt sie auch, wie Sie das im eigenen Browser prüfen. Nichts hier verlangt, etwas ungeprüft zu glauben.",
    guides: {
      "verify-no-upload": {
        title: "Prüfen Sie es selbst: Datei-Tools, die nichts hochladen",
        description:
          "Yunedia Tools verarbeitet PDFs und Bilder in Ihrem Browser. Glauben Sie das nicht einfach — hier sehen Sie, wie Sie den Netzwerkverkehr selbst beobachten und feststellen, dass Ihre Datei das Gerät nie verlässt.",
        intro:
          "Die meisten Online-Datei-Tools arbeiten, indem sie Ihre Datei auf einen Server hochladen. Die Tools hier sind umgekehrt gebaut: Die Verarbeitung läuft im Browser-Tab, und die Datei verlässt Ihr Gerät nie. Das ist eine starke Behauptung — diese Anleitung zeigt, wie Sie sie mit den Entwicklertools Ihres Browsers selbst überprüfen. Es dauert etwa zwei Minuten.",
        sections: [
          {
            heading: "Was beim Zusammenführen einer PDF passiert",
            paragraphs: [
              "Wenn Sie eine Datei auswählen, liest Ihr Browser sie lokal und übergibt sie an den Verarbeitungscode, der in der Seite läuft — für PDFs eine nach WebAssembly kompilierte Bibliothek, für Bilder die Canvas- und Codec-Funktionen des Browsers selbst. Das zusammengeführte oder bearbeitete Ergebnis entsteht im Speicher und wird Ihnen als Download von einer Blob-URL angeboten, einer Adresse, die nur in Ihrem Tab existiert.",
              "Kein Schritt dieser Kette braucht eine Netzwerkanfrage, und keine wird mit Ihrer Datei gestellt. Heruntergeladen werden nur die Seite selbst, ihre Skripte und ihre Styles — und sie kommen an, bevor Sie irgendeine Datei auswählen.",
            ],
          },
          {
            heading: "Die einzige Ausnahme: Engines und Modelle laden einmal herunter",
            paragraphs: [
              "Einige Tools brauchen eine große Engine oder ein Modell, das die Seite selbst zu schwer machen würde: die OCR-Engine und ihre Sprachdaten, die Assets der Hintergrundentfernung und die KI-Modelle für das Gerät. Beim ersten Gebrauch werden diese Dateien von öffentlichen Content-Delivery-Netzwerken (jsDelivr, staticimgly.com und Hugging Face) direkt auf Ihr Gerät heruntergeladen.",
              "Entscheidend ist die Richtung: Das sind Downloads öffentlicher Dateien zu Ihnen, niemals Uploads Ihrer Dateien an irgendwen. Die Seite „Gespeicherte Daten“ veröffentlicht die vollständige Liste, was von wo geholt wird, und die Prüfung unten lässt Sie jede Anfrage live beobachten.",
            ],
          },
          {
            heading: "Prüfen Sie es im eigenen Browser",
            paragraphs: [],
            steps: [
              "Öffnen Sie die PDF-Tools, drücken Sie F12 (oder Strg+Umschalt+I), um die Entwicklertools zu öffnen, wählen Sie den Tab „Netzwerk“ und laden Sie die Seite neu.",
              "Wählen Sie zwei PDFs, führen Sie sie zusammen und laden Sie das Ergebnis wie gewohnt herunter.",
              "Sehen Sie sich die Anfragen an, die seit der Dateiauswahl aufgezeichnet wurden: Sie sehen die eigenen Assets der Seite und, beim ersten Gebrauch einiger Tools, die oben beschriebenen Engine-Dateien. Jede Anfrage ist ein Download, und ein Klick auf eine beliebige zeigt ihren Inhalt — die Bytes Ihres Dokuments sind in keiner enthalten.",
              "Für eine stärkere Prüfung nutzen Sie eine Testdatei mit auffälligem Namen und einem einzigartigen Satz darin und suchen im Netzwerkprotokoll nach beidem: Nichts wird gefunden, weil nichts davon je gesendet wurde.",
            ],
          },
          {
            heading: "Wenn Sie etwas Unerklärliches finden",
            paragraphs: [
              "Dieselbe Prüfung funktioniert für die Bild-Tools, das OCR-Tool und die Hintergrundentfernung. Die Behauptung ist darauf ausgelegt, überprüfbar zu sein: Wenn Sie je eine Anfrage entdecken, die sich nicht erklären lässt, melden Sie sie über die Kontaktseite — ein unerklärlicher Upload wäre ein Fehler und würde als solcher behandelt.",
            ],
          },
        ],
        toolsHeading: "Prüfen Sie es mit diesen Tools",
      },
      "pdf-workflow": {
        title: "Vom Papierformular zur Tabelle: ein Dokumenten-Workflow, der auf Ihrem Gerät bleibt",
        description:
          "Eine praktische Kette von Yunedia-Tools: eine gescannte PDF zusammenführen, ihren Text per OCR extrahieren, eine fotografierte Tabelle in CSV verwandeln und die Daten dann bereinigen und konvertieren — ohne eine Seite hochzuladen.",
        intro:
          "Ein ausgefülltes Papierformular, ein gescanntes Dokument, ein Foto einer gedruckten Tabelle — Papier in nutzbare Daten zu verwandeln heißt normalerweise, es zu einem Dienst hochzuladen. Diese Anleitung geht eine vollständige Kette durch, die stattdessen auf Ihrem Gerät läuft: Seiten kombinieren, Text extrahieren, die Tabelle als Daten wiederaufbauen und sie dann bereinigen und konvertieren. Jeder Schritt übergibt sein Ergebnis direkt an das nächste Tool.",
        sections: [
          {
            heading: "1. Die PDF kombinieren und ordnen",
            paragraphs: [
              "Beginnen Sie mit den PDF-Tools. Führen Sie die gescannten Seiten zu einem Dokument zusammen, drehen Sie seitliche Seiten und trennen Sie Seiten ab, die Sie nicht brauchen. Das Zusammenführen braucht zwei Aktionen — Dateien auswählen, dann die kombinierte PDF herunterladen — und die Auswahlreihenfolge ist die Seitenreihenfolge.",
            ],
            steps: [
              "Öffnen Sie die PDF-Tools und wählen Sie „Zusammenführen“.",
              "Fügen Sie die Seitendateien in Reihenfolge hinzu und laden Sie die kombinierte PDF herunter.",
            ],
          },
          {
            heading: "2. Den Text extrahieren",
            paragraphs: [
              "Ist das Dokument ein Scan, sind seine Seiten Bilder, kein Text. Wandeln Sie die benötigte Seite mit den PDF-Tools in ein Bild (oder begradigen Sie eine fotografierte Seite mit dem Dokumentenscanner) und lassen Sie das Bild-OCR-Tool darüber laufen. Die Erkennung läuft auf Ihrem Gerät; die OCR-Engine und ihre Sprachdaten laden einmal, beim ersten Gebrauch, herunter. Prüfen Sie das Ergebnis gegen das Original, bevor Sie es verwenden — Handschrift, blasser Druck und schiefe Fotos sind die Stellen, an denen OCR an Genauigkeit verliert, und eine falsche Ziffer fällt hier viel leichter auf als in einer Tabelle.",
            ],
          },
          {
            heading: "3. Eine Tabelle in Daten verwandeln",
            paragraphs: [
              "Für eine gedruckte Tabelle liest das Tool „Tabelle zu CSV“ ein Foto oder einen Screenshot, baut das Raster als bearbeitbare Schätzung wieder auf und exportiert CSV. Öffnen Sie diese CSV in der CSV-Workbench, um doppelte Zeilen zu entfernen, Spalten zu löschen oder umzubenennen und einzelne Zellen zu korrigieren; Exporte dort sind gegen Formel-Injektion in Tabellenkalkulationen geschützt.",
            ],
          },
          {
            heading: "4. Konvertieren und übergeben",
            paragraphs: [
              "Von der CSV-Workbench sendet die Übergabe „Nächste Schritte“ die Tabelle direkt an den Datenkonverter — zum Beispiel nach JSON für ein Programm oder in ein anderes Tabellenformat. Die Übergabe reist im Fragment der Seitenadresse, dem Teil einer URL, den Browser nie an einen Server senden; so bleibt die Tabelle auf Ihrem Gerät, selbst während sie zwischen Tools wechselt.",
            ],
          },
        ],
        toolsHeading: "Tools in diesem Workflow",
      },
      "json-errors": {
        title: "Ungültiges JSON? Finden Sie das genaue Zeichen, das es bricht",
        description:
          "Eine Zeilen- und Spaltenangabe verwandelt ein kaputtes JSON vom Ratespiel in eine Zehn-Sekunden-Korrektur. Warum moderne Browser die Position nicht mehr liefern und wie der Formatierer dieser Seite sie stattdessen selbst berechnet.",
        intro:
          "Wer mit APIs arbeitet, hat schon ein langes JSON eingefügt, ein „ungültig“ erhalten und keinen Hinweis, wo das Problem liegt. Eine Position — Zeile und Spalte — ist der Unterschied zwischen einer Zehn-Sekunden-Korrektur und dem Lesen von tausend Zeilen mit bloßem Auge. Diese Anleitung erklärt, warum diese Position aus modernen Browsern verschwunden ist und wie der JSON-Formatierer hier sie selbst berechnet.",
        sections: [
          {
            heading: "Warum die Position verschwunden ist",
            paragraphs: [
              "JSON.parse hat bei ungültiger Eingabe immer einen Fehler geworfen, und jahrelang enthielten Chromes Fehlermeldungen die Position. Tools überall — dieser Formatierer eingeschlossen — lasen die Position aus dieser Meldung. Aktuelle Chrome-Meldungen enthalten keine mehr, also verlor jedes Tool, das die Meldung auswertete, still seine Zeile und Spalte. Der Ausfall war leicht zu übersehen: Der Fehler erschien weiterhin, nur ohne den Teil, der ihn nützlich machte.",
            ],
          },
          {
            heading: "Wie der Formatierer sie jetzt findet",
            paragraphs: [
              "Der Formatierer vertraut der Browsermeldung nicht mehr. Er durchsucht den eingefügten Text mit einem strengen JSON-Grammatikprüfer — Zeichenketten und ihre Escapes, Zahlen, Literale und Satzzeichen der Reihe nach — und meldet das erste Zeichen, an dem die Eingabe aufhört, gültiges JSON zu sein. Die Position wird deterministisch aus Ihrer Eingabe berechnet, also ist die markierte Zeile die tatsächlich falsche Zeile, in jedem Browser.",
            ],
          },
          {
            heading: "Die üblichen Verdächtigen",
            paragraphs: [
              "Die meisten ungültigen JSONs scheitern an einer Handvoll Gründe. Prüfen Sie mit Zeile und Spalte als Ausgangspunkt zuerst diese:",
            ],
            list: [
              "Ein abschließendes Komma nach dem letzten Element eines Objekts oder Arrays — in JavaScript gültig, in JSON nicht.",
              "Einfache Anführungszeichen um Zeichenketten oder Schlüssel — JSON verlangt doppelte Anführungszeichen.",
              "Schlüssel ohne Anführungszeichen, Kommentare oder Werte wie NaN und Infinity — in JavaScript alles in Ordnung, nichts davon gültiges JSON.",
              "Eine Klammer in falscher Reihenfolge geschlossen — die gemeldete Position ist die Stelle, an der die Struktur keinen Sinn mehr ergibt, und der erste Ort, an dem man nachsehen sollte.",
            ],
          },
          {
            heading: "Korrigieren, formatieren, weiter",
            paragraphs: [
              "Fügen Sie Ihr JSON in den Formatierer ein und führen Sie „Formatieren“ aus. Ist die Eingabe ungültig, nennt der Fehler Zeile und Spalte und markiert die Zeile. Korrigieren Sie diese Stelle, formatieren Sie erneut und minimieren Sie dann für die Produktion — oder übergeben Sie das Ergebnis über die verwandten Links des Tools an den Datenkonverter oder den JSON-Schema-Prüfer.",
            ],
          },
        ],
        toolsHeading: "Tools in dieser Anleitung",
      },
    },
  },
  "pt-BR": {
    title: "Guias",
    description:
      "Guias práticos do Yunedia Tools: verifique você mesmo que as ferramentas de arquivos não enviam nada, transforme um formulário em papel em dados de planilha e encontre o caractere exato que quebra o seu JSON.",
    intro:
      "Estes guias explicam como as ferramentas realmente funcionam, com passos que você pode reproduzir. Quando um guia afirma que um arquivo não é enviado, ele também mostra como verificar isso no seu próprio navegador — nada aqui pede que você acredite sem conferir.",
    guides: {
      "verify-no-upload": {
        title: "Verifique você mesmo: ferramentas de arquivos que não enviam nada",
        description:
          "O Yunedia Tools processa PDFs e imagens dentro do seu navegador. Não acredite apenas na palavra: veja como observar o tráfego de rede e constatar que o seu arquivo nunca sai do dispositivo.",
        intro:
          "A maioria das ferramentas de arquivos on-line funciona enviando o seu arquivo para um servidor. As daqui foram construídas ao contrário: o processamento roda na aba do seu navegador, e o arquivo nunca sai do seu dispositivo. É uma afirmação forte, então este guia mostra como verificá-la você mesmo com as ferramentas de desenvolvedor do navegador. Leva cerca de dois minutos.",
        sections: [
          {
            heading: "O que acontece quando você mescla um PDF",
            paragraphs: [
              "Quando você escolhe um arquivo, o navegador o lê localmente e o entrega ao código de processamento que roda na página — para PDFs, uma biblioteca compilada para WebAssembly; para imagens, os recursos de canvas e codecs do próprio navegador. O resultado mesclado ou editado é gerado na memória e oferecido a você como download a partir de uma URL blob, um endereço que só existe dentro da sua aba.",
              "Nenhuma etapa dessa cadeia precisa de uma requisição de rede, e nenhuma é feita com o seu arquivo. A única coisa baixada é a própria página, seus scripts e estilos — e eles chegam antes de você escolher qualquer arquivo.",
            ],
          },
          {
            heading: "A única exceção: mecanismos e modelos baixam uma vez",
            paragraphs: [
              "Algumas ferramentas precisam de um mecanismo ou modelo grande que deixaria a própria página pesada demais: o mecanismo de OCR e seus dados de idioma, os recursos de remoção de fundo e os modelos de IA no dispositivo. No primeiro uso, esses arquivos são baixados de redes públicas de distribuição de conteúdo (jsDelivr, staticimgly.com e Hugging Face) diretamente para o seu dispositivo.",
              "A direção é o que importa: são downloads de arquivos públicos para você, nunca uploads dos seus arquivos para ninguém. A página de dados armazenados publica a lista completa do que é buscado e de onde, e a verificação abaixo permite acompanhar cada requisição acontecer.",
            ],
          },
          {
            heading: "Verifique no seu próprio navegador",
            paragraphs: [],
            steps: [
              "Abra as ferramentas de PDF, pressione F12 (ou Ctrl+Shift+I) para abrir as ferramentas de desenvolvedor, escolha a aba Rede e recarregue a página.",
              "Escolha dois PDFs, mescle-os e baixe o resultado como de costume.",
              "Examine as requisições registradas desde que você escolheu os arquivos: você verá os recursos da própria página e, no primeiro uso de algumas ferramentas, os arquivos de mecanismo descritos acima. Toda requisição é um download, e clicar em qualquer uma mostra seu conteúdo — os bytes do seu documento não estão em nenhuma delas.",
              "Para uma verificação mais forte, use um arquivo de teste com um nome distinto e uma frase única dentro dele, e pesquise os dois no registro de rede: nada aparece, porque nenhum dos dois foi enviado.",
            ],
          },
          {
            heading: "Se encontrar algo sem explicação",
            paragraphs: [
              "A mesma verificação funciona para as ferramentas de imagem, a ferramenta de OCR e o removedor de fundo. A afirmação foi feita para ser verificável: se você algum dia notar uma requisição que não se explica, avise pela página de contato — um upload inexplicável seria um bug, e seria tratado como um.",
            ],
          },
        ],
        toolsHeading: "Teste a verificação com estas ferramentas",
      },
      "pdf-workflow": {
        title: "Do formulário em papel à planilha: um fluxo de documentos que fica no seu dispositivo",
        description:
          "Uma cadeia prática de ferramentas Yunedia: mescle um PDF escaneado, extraia o texto com OCR, transforme uma tabela fotografada em CSV e depois limpe e converta os dados — sem enviar uma única página.",
        intro:
          "Um formulário em papel preenchido, um documento escaneado, uma foto de uma tabela impressa — transformar papel em dados úteis normalmente significa enviá-lo a um serviço. Este guia percorre uma cadeia completa que roda no seu dispositivo: combinar as páginas, extrair o texto, reconstruir a tabela como dados e, então, limpar e converter. Cada etapa entrega seu resultado diretamente à ferramenta seguinte.",
        sections: [
          {
            heading: "1. Combine e organize o PDF",
            paragraphs: [
              "Comece pelas ferramentas de PDF. Mescle as páginas escaneadas em um único documento, gire as páginas que estiverem de lado e separe as que não precisa. Mesclar leva duas ações — escolher os arquivos e baixar o PDF combinado — e a ordem em que você escolhe os arquivos é a ordem das páginas.",
            ],
            steps: [
              "Abra as ferramentas de PDF e escolha Mesclar.",
              "Adicione os arquivos de página em ordem e baixe o PDF combinado.",
            ],
          },
          {
            heading: "2. Extraia o texto",
            paragraphs: [
              "Se o documento é um escaneamento, suas páginas são imagens, não texto. Converta a página necessária em imagem com as ferramentas de PDF (ou endireite uma página fotografada com o scanner de documentos) e passe-a pela ferramenta de OCR de imagens. O reconhecimento roda no seu dispositivo; o mecanismo de OCR e seus dados de idioma baixam uma única vez, no primeiro uso. Confira o resultado contra o original antes de usá-lo — escrita à mão, impressão fraca e fotos tortas são onde o OCR perde precisão, e um dígito errado é muito mais fácil de detectar aqui do que dentro de uma planilha.",
            ],
          },
          {
            heading: "3. Transforme uma tabela em dados",
            paragraphs: [
              "Para uma tabela impressa, a ferramenta de tabela para CSV lê uma foto ou captura de tela, reconstrói a grade como uma estimativa editável e exporta CSV. Abra esse CSV na bancada de CSV para remover linhas duplicadas, excluir ou renomear colunas e corrigir células individuais; as exportações de lá são protegidas contra injeção de fórmulas em planilhas.",
            ],
          },
          {
            heading: "4. Converta e entregue",
            paragraphs: [
              "Na bancada de CSV, a entrega de «próximos passos» envia a tabela direto ao conversor de dados — por exemplo, para JSON para um programa, ou para outro formato tabular. A entrega viaja dentro do fragmento do endereço da página, a parte de uma URL que os navegadores nunca enviam a um servidor, então a tabela permanece no seu dispositivo mesmo enquanto se move entre ferramentas.",
            ],
          },
        ],
        toolsHeading: "Ferramentas deste fluxo",
      },
      "json-errors": {
        title: "JSON inválido? Encontre o caractere exato que o quebra",
        description:
          "Um número de linha e coluna transforma um JSON quebrado de um jogo de adivinhação em uma correção de dez segundos. Por que os navegadores modernos pararam de fornecer a posição, e como o formatador deste site a calcula sozinho.",
        intro:
          "Quem trabalha com APIs já colou um JSON longo, recebeu um «inválido» e nenhuma ideia de onde está o problema. Uma posição — linha e coluna — é a diferença entre uma correção de dez segundos e ler mil linhas a olho. Este guia explica por que essa posição desapareceu dos navegadores modernos e como o formatador JSON daqui a calcula por conta própria.",
        sections: [
          {
            heading: "Por que a posição sumiu",
            paragraphs: [
              "O JSON.parse sempre lançou um erro para entradas inválidas, e por anos as mensagens de erro do Chrome incluíam a posição. Ferramentas em toda parte — este formatador incluído — liam a posição dessa mensagem. As mensagens atuais do Chrome não a trazem mais, então toda ferramenta que analisava a mensagem perdeu silenciosamente sua linha e coluna. Era uma falha fácil de não perceber: o erro continuava aparecendo, só que sem a parte que o tornava útil.",
            ],
          },
          {
            heading: "Como o formatador a encontra agora",
            paragraphs: [
              "O formatador não confia mais na mensagem do navegador. Ele varre o texto colado com um verificador rigoroso de gramática JSON — percorrendo strings e seus escapes, números, literais e pontuação, em ordem — e aponta o primeiro caractere em que a entrada deixa de ser JSON válido. A posição é calculada de forma determinística a partir da sua entrada, então a linha destacada é a linha que está realmente errada, em qualquer navegador.",
            ],
          },
          {
            heading: "Os suspeitos de sempre",
            paragraphs: [
              "A maioria dos JSONs inválidos falha por um punhado de motivos. Com uma linha e uma coluna como ponto de partida, verifique estes primeiro:",
            ],
            list: [
              "Uma vírgula final após o último item de um objeto ou matriz — válido em JavaScript, não em JSON.",
              "Aspas simples em strings ou chaves — JSON exige aspas duplas.",
              "Chaves sem aspas, comentários ou valores como NaN e Infinity — tudo bem em JavaScript, nada disso é JSON válido.",
              "Um colchete fechado na ordem errada — a posição indicada é onde a estrutura para de fazer sentido, e é o primeiro lugar a olhar.",
            ],
          },
          {
            heading: "Corrija, formate e siga em frente",
            paragraphs: [
              "Cole seu JSON no formatador e execute Formatar. Se a entrada for inválida, o erro indica a linha e a coluna e destaca a linha. Corrija aquele ponto, formate de novo e depois minimize para produção, ou entregue o resultado ao conversor de dados ou ao verificador de esquemas JSON a partir dos links relacionados da ferramenta.",
            ],
          },
        ],
        toolsHeading: "Ferramentas deste guia",
      },
    },
  },
  ko: {
    title: "가이드",
    description:
      "Yunedia Tools 실용 가이드: 파일 도구가 정말 아무것도 업로드하지 않는지 직접 확인하는 방법, 종이 서류를 스프레드시트 데이터로 바꾸는 절차, JSON을 깨뜨리는 정확한 문자를 찾는 방법.",
    intro:
      "이 가이드는 도구가 실제로 어떻게 동작하는지, 직접 재현할 수 있는 절차와 함께 설명합니다. 파일이 업로드되지 않는다고 말하는 가이드에서는 그 주장을 자신의 브라우저에서 확인하는 방법도 함께 제시합니다. 어느 것도 검증 없이 믿어 달라고 요구하지 않습니다.",
    guides: {
      "verify-no-upload": {
        title: "직접 확인하세요: 아무것도 업로드하지 않는 파일 도구",
        description:
          "Yunedia Tools는 PDF와 이미지를 브라우저 안에서 처리합니다. 말만 믿지 마세요. 네트워크 트래픽을 직접 관찰해 파일이 기기를 떠나지 않는 것을 확인하는 방법을 소개합니다.",
        intro:
          "대부분의 온라인 파일 도구는 파일을 서버에 업로드하는 방식으로 동작합니다. 이곳의 도구는 반대로 만들어졌습니다. 처리는 브라우저 탭 안에서 실행되고, 파일은 기기를 떠나지 않습니다. 강한 주장인 만큼, 이 가이드에서는 브라우저에 내장된 개발자 도구로 직접 검증하는 방법을 보여 드립니다. 2분이면 됩니다.",
        sections: [
          {
            heading: "PDF를 병합할 때 일어나는 일",
            paragraphs: [
              "파일을 선택하면 브라우저가 그것을 로컬에서 읽어 페이지 안에서 실행 중인 처리 코드에 넘깁니다. PDF는 WebAssembly로 컴파일된 라이브러리가, 이미지는 브라우저 자체의 캔버스와 코덱 기능이 처리합니다. 병합되거나 편집된 결과는 메모리에서 생성되어, 탭 안에만 존재하는 주소인 blob URL로부터의 다운로드로 제공됩니다.",
              "이 과정의 어느 단계도 네트워크 요청이 필요하지 않으며, 당신의 파일을 담은 요청은 만들어지지 않습니다. 다운로드되는 것은 페이지 자체와 그 스크립트, 스타일뿐이며, 그것도 파일을 선택하기 전에 도착합니다.",
            ],
          },
          {
            heading: "유일한 예외: 엔진과 모델의 최초 다운로드",
            paragraphs: [
              "일부 도구는 페이지 자체를 너무 무겁게 만들 만큼 큰 엔진이나 모델이 필요합니다. OCR 엔진과 그 언어 데이터, 배경 제거 자산, 온디바이스 AI 모델이 그것입니다. 처음 사용할 때 이 파일들은 공개 콘텐츠 전송 네트워크(jsDelivr, staticimgly.com, Hugging Face)에서 당신의 기기로 직접 다운로드됩니다.",
              "중요한 것은 방향입니다. 이것은 공개 파일을 당신에게 내려받는 다운로드이지, 당신의 파일을 누군가에게 올리는 업로드가 아닙니다. 무엇이 어디서 가져와지는지의 전체 목록은 '저장 데이터' 페이지에 공개되어 있으며, 아래 확인 절차로 각 요청이 일어나는 모습을 직접 볼 수 있습니다.",
            ],
          },
          {
            heading: "자신의 브라우저에서 확인하기",
            paragraphs: [],
            steps: [
              "PDF 도구를 열고 F12(또는 Ctrl+Shift+I)를 눌러 개발자 도구를 연 뒤 네트워크 탭을 선택하고 페이지를 새로 고칩니다.",
              "PDF 두 개를 선택해 병합하고 평소처럼 결과를 다운로드합니다.",
              "파일을 선택한 이후 기록된 요청들을 살펴봅니다. 페이지 자체의 자산과, 일부 도구에서는 처음 사용할 때 위에서 설명한 엔진 파일이 보일 것입니다. 모든 요청은 다운로드이며, 어느 것을 클릭해도 그 내용이 표시되는데, 당신의 문서 바이트는 어느 것에도 들어 있지 않습니다.",
              "더 강한 확인을 위해서는 눈에 띄는 파일 이름과 고유한 문장을 담은 테스트 파일을 사용한 뒤, 네트워크 로그에서 둘 다 검색해 보세요. 전송된 적이 없으므로 아무것도 일치하지 않습니다.",
            ],
          },
          {
            heading: "설명할 수 없는 것을 발견하면",
            paragraphs: [
              "같은 확인은 이미지 도구, OCR 도구, 배경 제거에서도 할 수 있습니다. 이 주장은 확인 가능함을 전제로 하므로, 설명할 수 없는 요청을 발견하면 문의 페이지를 통해 알려 주세요. 설명되지 않는 업로드가 있다면 그것은 버그이며, 버그로 취급될 것입니다.",
            ],
          },
        ],
        toolsHeading: "이 확인에 사용할 도구",
      },
      "pdf-workflow": {
        title: "종이 서류에서 스프레드시트로: 기기 안에서 끝나는 문서 작업",
        description:
          "Yunedia 도구를 잇는 실용적인 절차: 스캔한 PDF를 병합하고, OCR로 텍스트를 추출하고, 촬영한 표를 CSV로 바꾸고, 데이터를 정리하고 변환하는 전 과정을 한 페이지도 업로드하지 않고 수행합니다.",
        intro:
          "작성된 종이 신청서, 스캔한 문서, 인쇄된 표의 사진 — 종이를 쓸모 있는 데이터로 바꾸는 일은 대개 서비스에 업로드하는 것을 의미합니다. 이 가이드는 대신 기기 안에서 실행되는 완전한 절차를 안내합니다. 페이지를 합치고, 텍스트를 추출하고, 표를 데이터로 다시 구성한 뒤, 정리하고 변환합니다. 각 단계는 결과를 다음 도구에 직접 넘깁니다.",
        sections: [
          {
            heading: "1. PDF를 합치고 정리하기",
            paragraphs: [
              "PDF 도구에서 시작합니다. 스캔한 페이지들을 하나의 문서로 병합하고, 옆으로 누운 페이지를 회전시키고, 필요 없는 페이지를 분리해 냅니다. 병합은 파일을 선택하고 결합된 PDF를 다운로드하는 두 번의 동작으로 끝나며, 파일을 선택한 순서가 곧 페이지 순서입니다.",
            ],
            steps: [
              "PDF 도구를 열고 병합을 선택합니다.",
              "페이지 파일들을 순서대로 추가하고 결합된 PDF를 다운로드합니다.",
            ],
          },
          {
            heading: "2. 텍스트 추출하기",
            paragraphs: [
              "문서가 스캔본이면 그 페이지는 텍스트가 아니라 이미지입니다. 필요한 페이지를 PDF 도구로 이미지로 변환하거나(촬영한 페이지는 문서 스캐너로 반듯하게 보정할 수 있습니다), 이미지 OCR 도구에 넣습니다. 인식은 기기 안에서 실행되며, OCR 엔진과 언어 데이터는 처음 사용할 때 한 번만 다운로드됩니다. 사용하기 전에 결과를 원본과 대조하세요. 손글씨, 옅은 인쇄, 기울어진 사진은 OCR 정확도가 떨어지는 지점이며, 잘못된 숫자는 스프레드시트 안에서보다 여기서 잡아내는 편이 훨씬 쉽습니다.",
            ],
          },
          {
            heading: "3. 표를 데이터로 바꾸기",
            paragraphs: [
              "인쇄된 표에는 표→CSV 도구를 사용합니다. 사진이나 스크린샷을 읽어 격자를 편집 가능한 추정으로 재구성하고 CSV로 내보냅니다. 그 CSV를 CSV 워크벤치에서 열면 중복 행을 제거하고, 열을 삭제하거나 이름을 바꾸고, 개별 셀을 수정할 수 있습니다. 그곳의 내보내기는 스프레드시트 수식 삽입으로부터 보호됩니다.",
            ],
          },
          {
            heading: "4. 변환하고 넘기기",
            paragraphs: [
              "CSV 워크벤치의 '다음 단계' 전달은 표를 데이터 변환 도구로 바로 보냅니다. 예를 들어 프로그램을 위한 JSON으로, 또는 다른 표 형식으로 변환할 수 있습니다. 이 전달은 페이지 주소의 프래그먼트, 즉 브라우저가 서버로 절대 보내지 않는 URL의 부분을 통해 이동하므로, 표는 도구 사이를 오가는 동안에도 기기 안에 머뭅니다.",
            ],
          },
        ],
        toolsHeading: "이 절차에서 사용하는 도구",
      },
      "json-errors": {
        title: "JSON이 깨졌나요? 깨뜨리는 정확한 문자 찾기",
        description:
          "행과 열 번호가 있으면 깨진 JSON 수정은 추측 게임에서 10초짜리 작업으로 바뀝니다. 최신 브라우저가 위치 제공을 멈춘 이유와, 이 사이트의 포매터가 위치를 직접 계산하는 방법을 설명합니다.",
        intro:
          "API를 다루는 사람이라면 누구나 긴 JSON을 붙여 넣고 '유효하지 않음'이라는 말만 듣고 어디가 문제인지 전혀 알 수 없었던 경험이 있을 것입니다. 행과 열이라는 위치는 10초 만의 수정과 천 줄을 눈으로 읽는 일의 차이입니다. 이 가이드는 그 위치가 최신 브라우저에서 사라진 이유와, 여기의 JSON 포매터가 그것을 직접 계산하는 방법을 설명합니다.",
        sections: [
          {
            heading: "위치가 사라진 이유",
            paragraphs: [
              "JSON.parse는 유효하지 않은 입력에 대해 항상 오류를 던져 왔고, 수년간 Chrome의 오류 메시지에는 위치가 포함되어 있었습니다. 곳곳의 도구가 — 이 포매터도 포함해서 — 그 메시지에서 위치를 읽어 냈습니다. 현재 Chrome의 메시지에는 위치가 더 이상 들어 있지 않아, 메시지를 파싱하던 모든 도구가 조용히 행과 열을 잃었습니다. 놓치기 쉬운 고장이었습니다. 오류 자체는 여전히 표시되되, 그것을 유용하게 만들던 부분만 사라졌기 때문입니다.",
            ],
          },
          {
            heading: "포매터가 위치를 찾는 방법",
            paragraphs: [
              "이 포매터는 더 이상 브라우저의 메시지를 신뢰하지 않습니다. 붙여 넣은 텍스트를 엄격한 JSON 문법 검사기로 스캔해 문자열과 그 이스케이프, 숫자, 리터럴, 구두점을 순서대로 따라가며, 입력이 유효한 JSON이 아니게 되는 첫 문자를 보고합니다. 위치는 입력으로부터 결정적으로 계산되므로, 강조되는 행은 어떤 브라우저에서든 실제로 잘못된 행입니다.",
            ],
          },
          {
            heading: "흔한 원인들",
            paragraphs: [
              "대부분의 유효하지 않은 JSON은 몇 가지 이유로 실패합니다. 행과 열을 출발점으로 삼아, 먼저 이것들을 확인하세요.",
            ],
            list: [
              "객체나 배열의 마지막 항목 뒤에 오는 후행 쉼표 — JavaScript에서는 유효하지만 JSON에서는 아닙니다.",
              "문자열이나 키를 감싸는 작은따옴표 — JSON은 큰따옴표가 필요합니다.",
              "따옴표 없는 키, 주석, NaN이나 Infinity 같은 값 — JavaScript에서는 모두 괜찮지만 JSON에서는 어느 것도 유효하지 않습니다.",
              "잘못된 순서로 닫힌 괄호 — 보고되는 위치는 구조가 의미를 잃는 지점이며, 가장 먼저 살펴볼 곳입니다.",
            ],
          },
          {
            heading: "고치고, 서식 지정하고, 다음으로",
            paragraphs: [
              "JSON을 포매터에 붙여 넣고 서식 지정을 실행하세요. 입력이 유효하지 않으면 오류가 행과 열을 알려 주고 그 행을 강조합니다. 그 지점을 고치고 다시 서식 지정한 뒤, 프로덕션용으로 축소하거나, 도구의 관련 링크에서 데이터 변환 도구나 JSON 스키마 검사기로 결과를 넘기면 됩니다.",
            ],
          },
        ],
        toolsHeading: "이 가이드에서 사용하는 도구",
      },
    },
  },
  "zh-Hans": {
    title: "指南",
    description:
      "Yunedia Tools 实用指南：亲自验证文件工具确实不上传任何内容，把纸质表格变成电子表格数据，并找出破坏 JSON 的确切字符。",
    intro:
      "这些指南讲解工具的实际工作原理，并给出可以自行复现的步骤。当指南说某个文件不会被上传时，它同时会告诉你如何在自己的浏览器里验证这一点——这里的任何内容都不要求你盲目相信。",
    guides: {
      "verify-no-upload": {
        title: "亲自验证：不上传任何内容的文件工具",
        description:
          "Yunedia Tools 在你的浏览器内处理 PDF 和图片。不要只听我们说——这里介绍如何自己观察网络流量，亲眼确认文件从未离开设备。",
        intro:
          "大多数在线文件工具的工作方式是把文件上传到服务器。这里的工具反其道而行：处理过程在你的浏览器标签页中运行，文件从不离开你的设备。这是一个很强的说法，所以本指南会展示如何用浏览器自带的开发者工具亲自验证它。大约需要两分钟。",
        sections: [
          {
            heading: "合并 PDF 时发生了什么",
            paragraphs: [
              "当你选择一个文件时，浏览器会在本地读取它，并将其交给页面中运行的处理代码——PDF 使用编译为 WebAssembly 的库，图片则使用浏览器自身的画布与编解码功能。合并或编辑后的结果在内存中生成，并通过 blob URL 以下载形式提供给你；这个地址只存在于你的标签页内。",
              "这条链路中的任何一步都不需要网络请求，也没有任何一步会携带你的文件。唯一被下载的是页面本身及其脚本和样式，而且它们在你选择任何文件之前就已到达。",
            ],
          },
          {
            heading: "唯一的例外：引擎和模型只下载一次",
            paragraphs: [
              "少数工具需要体积很大的引擎或模型，直接放入页面会让页面本身过重：OCR 引擎及其语言数据、背景移除资源，以及设备端 AI 模型。首次使用时，这些文件会从公共内容分发网络（jsDelivr、staticimgly.com 和 Hugging Face）直接下载到你的设备。",
              "关键在于方向：这是把公共文件下载给你，而不是把你的文件上传给任何人。“已存储数据”页面公布了获取内容的完整清单及其来源，下面的验证方法可以让你亲眼看到每个请求的发生。",
            ],
          },
          {
            heading: "在你自己的浏览器中验证",
            paragraphs: [],
            steps: [
              "打开 PDF 工具，按 F12（或 Ctrl+Shift+I）打开开发者工具，选择“网络”选项卡，然后重新加载页面。",
              "选择两个 PDF，合并它们，并像平常一样下载结果。",
              "查看自你选择文件以来记录的请求：你会看到页面自身的资源，以及某些工具首次使用时的上述引擎文件。每个请求都是下载，点击任意一个都能看到其内容——你的文档字节不在其中任何一个里。",
              "想要更强的验证，可以使用一个文件名醒目、内容里含有一句独特话语的测试文件，然后在网络日志中搜索这两者：不会有任何匹配，因为它们从未被发送出去。",
            ],
          },
          {
            heading: "如果你发现无法解释的请求",
            paragraphs: [
              "同样的验证也适用于图片工具、OCR 工具和背景移除工具。这个说法本就是为了可验证而提出的：如果你发现任何无法解释的请求，请通过联系页面告诉我们——无法解释的上传将是一个缺陷，并会被当作缺陷处理。",
            ],
          },
        ],
        toolsHeading: "用这些工具试试验证",
      },
      "pdf-workflow": {
        title: "从纸质表格到电子表格：全程留在设备上的文档流程",
        description:
          "一条实用的 Yunedia 工具链：合并扫描的 PDF、用 OCR 提取文字、把拍摄的表格变成 CSV，然后清理并转换数据——全程不上传一页。",
        intro:
          "填好的纸质表格、扫描的文档、打印表格的照片——把纸张变成可用数据，通常意味着把它上传到某个服务。本指南走完一条完全在你的设备上运行的链路：合并页面、提取文字、把表格重建为数据，然后清理并转换。每一步都把结果直接交给下一个工具。",
        sections: [
          {
            heading: "1. 合并并整理 PDF",
            paragraphs: [
              "从 PDF 工具开始。把扫描的页面合并成一份文档，旋转横倒的页面，并拆分掉不需要的页面。合并只需要两个动作——选择文件，然后下载合并后的 PDF——你选择文件的顺序就是页面的顺序。",
            ],
            steps: [
              "打开 PDF 工具并选择“合并”。",
              "按顺序添加页面文件，并下载合并后的 PDF。",
            ],
          },
          {
            heading: "2. 提取文字",
            paragraphs: [
              "如果文档是扫描件，它的页面是图片而不是文字。用 PDF 工具把需要的页面转换成图片（拍摄的页面可以用文档扫描工具拉直），然后用图片 OCR 工具处理它。识别在你的设备上运行；OCR 引擎及其语言数据只在首次使用时下载一次。使用结果之前请与原件核对——手写、浅色印刷和倾斜的照片正是 OCR 容易丢精度的地��，错误的数字在这里发现要比在电子表格里容易得多。",
            ],
          },
          {
            heading: "3. 把表格变成数据",
            paragraphs: [
              "对于打印的表格，表格转 CSV 工具会读取照片或截图，把网格重建为可编辑的估计并导出 CSV。在 CSV 工作台中打开该 CSV，可以删除重复行、删除或重命名列、修正单个单元格；那里的导出带有防止电子表格公式注入的保护。",
            ],
          },
          {
            heading: "4. 转换并传递",
            paragraphs: [
              "在 CSV 工作台中，“下一步”传递会把表格直接送到数据转换工具——例如转换成供程序使用的 JSON，或另一种表格格式。这次传递通过页面地址的片段进行，那是 URL 中浏览器永远不会发送给服务器的部分，因此表格即使在工具之间移动，也始终留在你的设备上。",
            ],
          },
        ],
        toolsHeading: "此流程中使用的工具",
      },
      "json-errors": {
        title: "JSON 无效？找出破坏它的确切字符",
        description:
          "有了行号和列号，修复损坏的 JSON 就从猜谜变成了十秒钟的事。为什么现代浏览器不再提供位置，以及本站的格式化工具如何自行计算位置。",
        intro:
          "每个与 API 打交道的人都经历过：粘贴了一大段 JSON，被告知无效，却完全不知道问题在哪。位置——行和列——是十秒修复与逐行阅读上千行之间的差别。本指南解释这个位置为何从现代浏览器中消失，以及这里的 JSON 格式化工具如何自行计算它。",
        sections: [
          {
            heading: "位置为何消失",
            paragraphs: [
              "JSON.parse 对无效输入一直都会抛出错误，而且多年来 Chrome 的错误消息中都带有位置信息。各地工具——包括这个格式化工具——都从那条消息中读取位置。现在的 Chrome 消息不再包含位置，于是所有解析消息的工具都悄无声息地失去了行和列。这个故障很容易被忽略：错误仍然显示，只是少了让它有用的那一部分。",
            ],
          },
          {
            heading: "格式化工具现在如何找到位置",
            paragraphs: [
              "这个格式化工具不再信任浏览器的消息。它用一个严格的 JSON 语法检查器扫描你粘贴的文本——按顺序遍历字符串及其转义、数字、字面量和标点——并报告输入停止成为有效 JSON 的第一个字符。位置由你的输入确定性地计算得出，因此高亮的那一行在任何浏览器中都是真正出错的那一行。",
            ],
          },
          {
            heading: "常见嫌疑",
            paragraphs: [
              "大多数无效 JSON 都败于少数几个原因。有了行和列作为起点，先检查这些：",
            ],
            list: [
              "对象或数组最后一个元素后面的尾随逗号——在 JavaScript 中有效，在 JSON 中无效。",
              "字符串或键使用单引号——JSON 要求双引号。",
              "没有引号的键、注释，或 NaN、Infinity 之类的值——在 JavaScript 中都没问题，但都不是有效的 JSON。",
              "括号以错误顺序闭合——报告的位置正是结构开始失去意义之处，也是应该先看的地方。",
            ],
          },
          {
            heading: "修复、格式化、继续",
            paragraphs: [
              "把你的 JSON 粘贴到格式化工具中并运行格式化。如果输入无效，错误会指出行和列并高亮该行。修好那个位置，再次格式化，然后压缩以供生产使用，或从工具的相关链接把结果交给数据转换工具或 JSON 架构检查器。",
            ],
          },
        ],
        toolsHeading: "本指南中使用的工具",
      },
    },
  },
  "zh-Hant": {
    title: "指南",
    description:
      "Yunedia Tools 實用指南：親自驗證檔案工具確實不上傳任何內容，把紙本表格變成試算表資料，並找出破壞 JSON 的確切字元。",
    intro:
      "這些指南講解工具的實際運作方式，並給出可以自行重現的步驟。當指南說某個檔案不會被上傳時，它同時會告訴你如何在自己的瀏覽器裡驗證這一點——這裡的任何內容都不要求你盲目相信。",
    guides: {
      "verify-no-upload": {
        title: "親自驗證：不上傳任何內容的檔案工具",
        description:
          "Yunedia Tools 在你的瀏覽器內處理 PDF 和圖片。不要只聽我們說——這裡介紹如何自己觀察網路流量，親眼確認檔案從未離開裝置。",
        intro:
          "大多數線上檔案工具的工作方式是把檔案上傳到伺服器。這裡的工具反其道而行：處理過程在你的瀏覽器分頁中執行，檔案從不離開你的裝置。這是一個很強的說法，所以本指南會展示如何用瀏覽器內建的開發者工具親自驗證它。大約需要兩分鐘。",
        sections: [
          {
            heading: "合併 PDF 時發生了什麼",
            paragraphs: [
              "當你選擇一個檔案時，瀏覽器會在本機讀取它，並將其交給頁面中執行的處理程式碼——PDF 使用編譯為 WebAssembly 的函式庫，圖片則使用瀏覽器自身的畫布與編解碼功能。合併或編輯後的結果在記憶體中產生，並透過 blob URL 以下載形式提供給你；這個位址只存在於你的分頁內。",
              "這條鏈路中的任何一步都不需要網路請求，也沒有任何一步會攜帶你的檔案。唯一被下載的是頁面本身及其腳本和樣式，而且它們在你選擇任何檔案之前就已到達。",
            ],
          },
          {
            heading: "唯一的例外：引擎和模型只下載一次",
            paragraphs: [
              "少數工具需要體積很大的引擎或模型，直接放入頁面會讓頁面本身過重：OCR 引擎及其語言資料、背景移除資源，以及裝置端 AI 模型。首次使用時，這些檔案會從公共內容傳遞網路（jsDelivr、staticimgly.com 和 Hugging Face）直接下載到你的裝置。",
              "關鍵在於方向：這是把公共檔案下載給你，而不是把你的檔案上傳給任何人。「已儲存資料」頁面公布了取得內容的完整清單及其來源，下面的驗證方法可以讓你親眼看到每個請求的發生。",
            ],
          },
          {
            heading: "在你自己的瀏覽器中驗證",
            paragraphs: [],
            steps: [
              "開啟 PDF 工具，按 F12（或 Ctrl+Shift+I）開啟開發者工具，選擇「網路」分頁，然後重新載入頁面。",
              "選擇兩個 PDF，合併它們，並像平常一樣下載結果。",
              "查看自你選擇檔案以來記錄的請求：你會看到頁面自身的資源，以及某些工具首次使用時的上述引擎檔案。每個請求都是下載，點擊任意一個都能看到其內容——你的文件位元組不在其中任何一個裡。",
              "想要更強的驗證，可以使用一個檔名醒目、內容裡含有一句獨特話語的測試檔案，然後在網路記錄中搜尋這兩者：不會有任何相符，因為它們從未被送出。",
            ],
          },
          {
            heading: "如果你發現無法解釋的請求",
            paragraphs: [
              "同樣的驗證也適用於圖片工具、OCR 工具和背景移除工具。這個說法本就是為了可驗證而提出的：如果你發現任何無法解釋的請求，請透過聯絡頁面告訴我們——無法解釋的上傳將是一個缺陷，並會被當作缺陷處理。",
            ],
          },
        ],
        toolsHeading: "用這些工具試試驗證",
      },
      "pdf-workflow": {
        title: "從紙本表格到試算表：全程留在裝置上的文件流程",
        description:
          "一條實用的 Yunedia 工具鏈：合併掃描的 PDF、用 OCR 擷取文字、把拍攝的表格變成 CSV，然後清理並轉換資料——全程不上傳一頁。",
        intro:
          "填好的紙本表格、掃描的文件、印刷表格的照片——把紙張變成可用資料，通常意味著把它上傳到某個服務。本指南走完一條完全在你的裝置上執行的鏈路：合併頁面、擷取文字、把表格重建為資料，然後清理並轉換。每一步都把結果直接交給下一個工具。",
        sections: [
          {
            heading: "1. 合併並整理 PDF",
            paragraphs: [
              "從 PDF 工具開始。把掃描的頁面合併成一份文件，旋轉橫倒的頁面，並拆分掉不需要的頁面。合併只需要兩個動作——選擇檔案，然後下載合併後的 PDF——你選擇檔案的順序就是頁面的順序。",
            ],
            steps: [
              "開啟 PDF 工具並選擇「合併」。",
              "按順序加入頁面檔案，並下載合併後的 PDF。",
            ],
          },
          {
            heading: "2. 擷取文字",
            paragraphs: [
              "如果文件是掃描件，它的頁面是圖片而不是文字。用 PDF 工具把需要的頁面轉換成圖片（拍攝的頁面可以用文件掃描工具拉直），然後用圖片 OCR 工具處理它。辨識在你的裝置上執行；OCR 引擎及其語言資料只在首次使用時下載一次。使用結果之前請與原件核對——手寫、淺色印刷和傾斜的照片正是 OCR 容易丟失精確度的地方，錯誤的數字在這裡發現要比在試算表裡容易得多。",
            ],
          },
          {
            heading: "3. 把表格變成資料",
            paragraphs: [
              "對於印刷的表格，表格轉 CSV 工具會讀取照片或截圖，把格線重建為可編輯的估計並匯出 CSV。在 CSV 工作台中開啟該 CSV，可以刪除重複列、刪除或重新命名欄、修正單一儲存格；那裡的匯出帶有防止試算表公式注入的保護。",
            ],
          },
          {
            heading: "4. 轉換並傳遞",
            paragraphs: [
              "在 CSV 工作台中，「下一步」傳遞會把表格直接送到資料轉換工具——例如轉換成供程式使用的 JSON，或另一種表格格式。這次傳遞透過頁面位址的片段進行，那是 URL 中瀏覽器永遠不會傳送給伺服器的部分，因此表格即使在工具之間移動，也始終留在你的裝置上。",
            ],
          },
        ],
        toolsHeading: "此流程中使用的工具",
      },
      "json-errors": {
        title: "JSON 無效？找出破壞它的確切字元",
        description:
          "有了行號和欄號，修復損壞的 JSON 就從猜謎變成了十秒鐘的事。為什麼現代瀏覽器不再提供位置，以及本站的格式化工具如何自行計算位置。",
        intro:
          "每個與 API 打交道的人都經歷過：貼上了一大段 JSON，被告知無效，卻完全不知道問題在哪。位置——行和欄——是十秒修復與逐行閱讀上千行之間的差別。本指南解釋這個位置為何從現代瀏覽器中消失，以及這裡的 JSON 格式化工具如何自行計算它。",
        sections: [
          {
            heading: "位置為何消失",
            paragraphs: [
              "JSON.parse 對無效輸入一直都會拋出錯誤，而且多年來 Chrome 的錯誤訊息中都帶有位置資訊。各地工具——包括這個格式化工具——都從那條訊息中讀取位置。現在的 Chrome 訊息不再包含位置，於是所有解析訊息的工具都悄無聲息地失去了行和欄。這個故障很容易被忽略：錯誤仍然顯示，只是少了讓它有用的那一部分。",
            ],
          },
          {
            heading: "格式化工具現在如何找到位置",
            paragraphs: [
              "這個格式化工具不再信任瀏覽器的訊息。它用一個嚴格的 JSON 文法檢查器掃描你貼上的文字——按順序遍歷字串及其跳脫、數字、字面值和標點——並報告輸入停止成為有效 JSON 的第一個字元。位置由你的輸入確定性地計算得出，因此醒目顯示的那一行在任何瀏覽器中都是真正出錯的那一行。",
            ],
          },
          {
            heading: "常見嫌疑",
            paragraphs: [
              "大多數無效 JSON 都敗於少數幾個原因。有了行和欄作為起點，先檢查這些：",
            ],
            list: [
              "物件或陣列最後一個元素後面的尾隨逗號——在 JavaScript 中有效，在 JSON 中無效。",
              "字串或鍵使用單引號——JSON 要求雙引號。",
              "沒有引號的鍵、註解，或 NaN、Infinity 之類的值——在 JavaScript 中都沒問題，但都不是有效的 JSON。",
              "括號以錯誤順序閉合——報告的位置正是結構開始失去意義之處，也是應該先看的地方。",
            ],
          },
          {
            heading: "修復、格式化、繼續",
            paragraphs: [
              "把你的 JSON 貼到格式化工具中並執行格式化。如果輸入無效，錯誤會指出行和欄並醒目顯示該行。修好那個位置，再次格式化，然後壓縮以供生產使用，或從工具的相關連結把結果交給資料轉換工具或 JSON 架構檢查器。",
            ],
          },
        ],
        toolsHeading: "本指南中使用的工具",
      },
    },
  },
  hi: {
    title: "गाइड",
    description:
      "Yunedia Tools की व्यावहारिक गाइड: स्वयं जांचें कि फ़ाइल टूल सच में कुछ भी अपलोड नहीं करते, काग़ज़ के फ़ॉर्म को स्प्रेडशीट डेटा में बदलें, और अपने JSON को तोड़ने वाला ठीक-ठीक अक्षर खोजें।",
    intro:
      "ये गाइड बताती हैं कि टूल वास्तव में कैसे काम करते हैं, ऐसे चरणों के साथ जिन्हें आप स्वयं दोहरा सकते हैं। जहाँ कोई गाइड कहती है कि फ़ाइल अपलोड नहीं होती, वह यह भी दिखाती है कि अपने ब्राउज़र में उस दावे की जांच कैसे करें — यहाँ कुछ भी बिना परखे विश्वास करने को नहीं कहता।",
    guides: {
      "verify-no-upload": {
        title: "स्वयं जांचें: फ़ाइल टूल जो कुछ भी अपलोड नहीं करते",
        description:
          "Yunedia Tools PDF और छवियों को आपके ब्राउज़र के अंदर ही संसाधित करता है। सिर्फ़ हमारी बात पर भरोसा न करें — यहाँ देखें कि नेटवर्क ट्रैफ़िक को स्वयं कैसे देखें और कैसे पुष्टि करें कि आपकी फ़ाइल डिवाइस से कभी बाहर नहीं जाती।",
        intro:
          "अधिकांश ऑनलाइन फ़ाइल टूल आपकी फ़ाइल को सर्वर पर अपलोड करके काम करते हैं। यहाँ के टूल इसके उलट बने हैं: प्रोसेसिंग आपके ब्राउज़र टैब में चलती है, और फ़ाइल आपके डिवाइस से कभी बाहर नहीं जाती। यह एक मज़बूत दावा है, इसलिए यह गाइड दिखाती है कि ब्राउज़र में बने डेवलपर टूल से इसे स्वयं कैसे सत्यापित करें। इसमें लगभग दो मिनट लगते हैं।",
        sections: [
          {
            heading: "PDF मर्ज करने पर क्या होता है",
            paragraphs: [
              "जब आप कोई फ़ाइल चुनते हैं, तो आपका ब्राउज़र उसे स्थानीय रूप से पढ़ता है और पेज में चल रहे प्रोसेसिंग कोड को सौंप देता है — PDF के लिए WebAssembly में संकलित लाइब्रेरी, और छवियों के लिए ब्राउज़र की अपनी कैनवास और कोडेक सुविधाएँ। मर्ज या संपादित परिणाम मेमोरी में बनता है और blob URL से डाउनलोड के रूप में आपको दिया जाता है — यह पता केवल आपके टैब के अंदर मौजूद होता है।",
              "इस शृंखला के किसी भी चरण को नेटवर्क अनुरोध की ज़रूरत नहीं है, और आपकी फ़ाइल के साथ कोई अनुरोध नहीं किया जाता। डाउनलोड होने वाली एकमात्र चीज़ पेज स्वयं, उसकी स्क्रिप्ट और स्टाइल हैं — और वे आपके कोई फ़ाइल चुनने से पहले ही आ जाती हैं।",
            ],
          },
          {
            heading: "एकमात्र अपवाद: इंजन और मॉडल एक बार डाउनलोड होते हैं",
            paragraphs: [
              "कुछ टूल को एक बड़े इंजन या मॉडल की ज़रूरत होती है जो पेज को ही बहुत भारी बना देगा: OCR इंजन और उसका भाषा डेटा, बैकग्राउंड हटाने की सामग्री, और डिवाइस पर चलने वाले AI मॉडल। पहले उपयोग पर, ये फ़ाइलें सार्वजनिक कंटेंट-डिलीवरी नेटवर्क (jsDelivr, staticimgly.com और Hugging Face) से सीधे आपके डिवाइस पर डाउनलोड होती हैं।",
              "दिशा ही मायने रखती है: ये सार्वजनिक फ़ाइलों के आपकी ओर डाउनलोड हैं, आपकी फ़ाइलों का किसी की ओर अपलोड कभी नहीं। क्या लाया जाता है और कहाँ से, इसकी पूरी सूची 'संग्रहीत डेटा' पेज पर प्रकाशित है, और नीचे दी गई जांच आपको हर अनुरोध को होते हुए देखने देती है।",
            ],
          },
          {
            heading: "अपने ब्राउज़र में सत्यापित करें",
            paragraphs: [],
            steps: [
              "PDF टूल खोलें, डेवलपर टूल खोलने के लिए F12 (या Ctrl+Shift+I) दबाएँ, नेटवर्क टैब चुनें, और पेज को फिर से लोड करें।",
              "दो PDF चुनें, उन्हें मर्ज करें, और परिणाम को हमेशा की तरह डाउनलोड करें।",
              "फ़ाइलें चुनने के बाद से दर्ज अनुरोधों को देखें: आपको पेज की अपनी सामग्री दिखेगी और, कुछ टूल के पहले उपयोग पर, ऊपर बताए गए इंजन फ़ाइलें। हर अनुरोध एक डाउनलोड है, और किसी पर भी क्लिक करने से उसकी सामग्री दिखती है — आपके दस्तावेज़ के बाइट उनमें से किसी में नहीं हैं।",
              "और मज़बूत जांच के लिए, एक अलग नाम वाली और अंदर एक अनोखा वाक्य रखने वाली परीक्षण फ़ाइल इस्तेमाल करें, फिर नेटवर्क लॉग में दोनों को खोजें: कुछ नहीं मिलेगा, क्योंकि दोनों कभी भेजे ही नहीं गए।",
            ],
          },
          {
            heading: "अगर कुछ ऐसा दिखे जिसकी व्याख्या न हो",
            paragraphs: [
              "यही जांच छवि टूल, OCR टूल और बैकग्राउंड रिमूवर के लिए भी काम करती है। यह दावा जांचे जा सकने के लिए ही किया गया है, इसलिए अगर आपको कभी कोई ऐसा अनुरोध दिखे जिसकी व्याख्या न हो, तो संपर्क पेज से हमें बताएँ — बिना व्याख्या का अपलोड एक बग होगा, और उसे बग की तरह ही लिया जाएगा।",
            ],
          },
        ],
        toolsHeading: "इन टूल के साथ जांच आज़माएँ",
      },
      "pdf-workflow": {
        title: "काग़ज़ के फ़ॉर्म से स्प्रेडशीट तक: एक दस्तावेज़ वर्कफ़्लो जो आपके डिवाइस पर ही रहता है",
        description:
          "Yunedia टूल की एक व्यावहारिक शृंखला: स्कैन किया PDF मर्ज करें, OCR से उसका टेक्स्ट निकालें, फ़ोटो खींची गई तालिका को CSV में बदलें, फिर डेटा को साफ़ करके बदलें — एक भी पेज अपलोड किए बिना।",
        intro:
          "भरा हुआ काग़ज़ का फ़ॉर्म, स्कैन किया दस्तावेज़, छपी तालिका की फ़ोटो — काग़ज़ को उपयोगी डेटा में बदलने का आम तौर पर मतलब होता है उसे किसी सेवा पर अपलोड करना। यह गाइड एक पूरी शृंखला से गुज़रती है जो इसके बजाय आपके डिवाइस पर चलती है: पेजों को जोड़ना, टेक्स्ट निकालना, तालिका को डेटा के रूप में फिर से बनाना, फिर उसे साफ़ करना और बदलना। हर चरण अपना परिणाम सीधे अगले टूल को सौंपता है।",
        sections: [
          {
            heading: "1. PDF को जोड़ें और व्यवस्थित करें",
            paragraphs: [
              "PDF टूल से शुरुआत करें। स्कैन किए पेजों को एक दस्तावेज़ में मर्ज करें, आड़े-तिरछे पेजों को घुमाएँ, और जिन पेजों की ज़रूरत नहीं उन्हें अलग कर दें। मर्ज करने में दो क्रियाएँ लगती हैं — फ़ाइलें चुनना, फिर संयुक्त PDF डाउनलोड करना — और जिस क्रम में आप फ़ाइलें चुनते हैं वही पेजों का क्रम होता है।",
            ],
            steps: [
              "PDF टूल खोलें और मर्ज चुनें।",
              "पेज फ़ाइलों को क्रम से जोड़ें और संयुक्त PDF डाउनलोड करें।",
            ],
          },
          {
            heading: "2. टेक्स्ट निकालें",
            paragraphs: [
              "अगर दस्तावेज़ एक स्कैन है, तो उसके पेज टेक्स्ट नहीं, छवियाँ हैं। ज़रूरी पेज को PDF टूल से छवि में बदलें (या फ़ोटो खींचे पेज को दस्तावेज़ स्कैनर से सीधा करें), फिर उसे छवि OCR टूल से गुज़ारें। पहचान आपके डिवाइस पर चलती है; OCR इंजन और उसका भाषा डेटा पहले उपयोग पर केवल एक बार डाउनलोड होता है। परिणाम इस्तेमाल करने से पहले उसे मूल से मिलाकर देखें — हस्तलेख, हल्की छपाई और टेढ़ी फ़ोटो वे जगहें हैं जहाँ OCR की सटीकता घटती है, और ग़लत अंक स्प्रेडशीट के अंदर की तुलना में यहाँ पकड़ना कहीं आसान होता है।",
            ],
          },
          {
            heading: "3. तालिका को डेटा में बदलें",
            paragraphs: [
              "छपी तालिका के लिए, तालिका-से-CSV टूल फ़ोटो या स्क्रीनशॉट को पढ़ता है, ग्रिड को संपादन योग्य अनुमान के रूप में फिर से बनाता है और CSV निर्यात करता है। उस CSV को CSV वर्कबेंच में खोलकर डुप्लिकेट पंक्तियाँ हटाएँ, कॉलम हटाएँ या उनके नाम बदलें और अलग-अलग सेल ठीक करें; वहाँ के निर्यात स्प्रेडशीट फ़ॉर्मूला इंजेक्शन से सुरक्षित होते हैं।",
            ],
          },
          {
            heading: "4. बदलें और सौंपें",
            paragraphs: [
              "CSV वर्कबेंच से, 'अगले चरण' हैंडऑफ़ तालिका को सीधे डेटा कनवर्टर को भेजता है — उदाहरण के लिए किसी प्रोग्राम के लिए JSON में, या किसी अन्य तालिका प्रारूप में। यह हैंडऑफ़ पेज पते के फ़्रैगमेंट के अंदर यात्रा करता है, URL का वह हिस्सा जिसे ब्राउज़र कभी सर्वर को नहीं भेजते, इसलिए तालिका टूल के बीच चलते हुए भी आपके डिवाइस पर ही रहती है।",
            ],
          },
        ],
        toolsHeading: "इस वर्कफ़्लो के टूल",
      },
      "json-errors": {
        title: "JSON अमान्य है? उसे तोड़ने वाला ठीक-ठीक अक्षर खोजें",
        description:
          "लाइन और कॉलम नंबर टूटे हुए JSON को अनुमान के खेल से दस सेकंड के सुधार में बदल देते हैं। आधुनिक ब्राउज़रों ने स्थिति देना क्यों बंद किया, और इस साइट का फ़ॉर्मेटर उसे स्वयं कैसे गणना करता है।",
        intro:
          "API के साथ काम करने वाले हर व्यक्ति ने कभी न कभी लंबा JSON चिपकाया है, 'अमान्य' सुनने को मिला है, और समस्या कहाँ है इसका कोई अंदाज़ा नहीं मिला। एक स्थिति — एक लाइन और एक कॉलम — दस सेकंड के सुधार और हज़ार लाइनें आँख से पढ़ने के बीच का अंतर है। यह गाइड बताती है कि वह स्थिति आधुनिक ब्राउज़रों से क्यों गायब हुई, और यहाँ का JSON फ़ॉर्मेटर उसे स्वयं कैसे गणना करता है।",
        sections: [
          {
            heading: "स्थिति क्यों गायब हुई",
            paragraphs: [
              "JSON.parse अमान्य इनपुट पर हमेशा त्रुटि फेंकता आया है, और वर्षों तक Chrome के त्रुटि संदेशों में स्थिति शामिल रहती थी। हर जगह के टूल — इस फ़ॉर्मेटर समेत — उस संदेश से स्थिति पढ़ते थे। Chrome के मौजूदा संदेशों में स्थिति नहीं होती, इसलिए संदेश को पार्स करने वाले हर टूल ने चुपचाप अपनी लाइन और कॉलम खो दी। यह चूकना आसान विफलता थी: त्रुटि अब भी दिखती थी, बस उसके उस हिस्से के बिना जो उसे उपयोगी बनाता था।",
            ],
          },
          {
            heading: "फ़ॉर्मेटर अब उसे कैसे खोजता है",
            paragraphs: [
              "फ़ॉर्मेटर अब ब्राउज़र के संदेश पर भरोसा नहीं करता। वह चिपकाए गए टेक्स्ट को एक सख़्त JSON व्याकरण जांचकर्ता से स्कैन करता है — स्ट्रिंग और उनके एस्केप, संख्याएँ, लिटरल और विराम चिह्नों को क्रम से चलते हुए — और उस पहले अक्षर की रिपोर्ट करता है जहाँ इनपुट मान्य JSON होना बंद कर देता है। स्थिति आपके इनपुट से निर्धारणात्मक रूप से गणना की जाती है, इसलिए हाइलाइट की गई लाइन हर ब्राउज़र में वास्तव में ग़लत लाइन होती है।",
            ],
          },
          {
            heading: "आम संदिग्ध",
            paragraphs: [
              "अधिकांश अमान्य JSON कुछ गिने-चुने कारणों से विफल होते हैं। लाइन और कॉलम को शुरुआती बिंदु बनाकर, पहले इन्हें जांचें:",
            ],
            list: [
              "किसी ऑब्जेक्ट या ऐरे के अंतिम आइटम के बाद लगा अंतिम कॉमा — JavaScript में मान्य, JSON में नहीं।",
              "स्ट्रिंग या कुंजियों के चारों ओर एकल उद्धरण — JSON को दोहरे उद्धरण चाहिए।",
              "बिना उद्धरण की कुंजियाँ, टिप्पणियाँ, या NaN और Infinity जैसे मान — JavaScript में सब ठीक, JSON में कुछ भी मान्य नहीं।",
              "ग़लत क्रम में बंद हुआ ब्रैकेट — बताई गई स्थिति वही है जहाँ संरचना अर्थ खो देती है, और वही सबसे पहले देखने की जगह है।",
            ],
          },
          {
            heading: "ठीक करें, फ़ॉर्मेट करें, आगे बढ़ें",
            paragraphs: [
              "अपना JSON फ़ॉर्मेटर में चिपकाएँ और फ़ॉर्मेट चलाएँ। अगर इनपुट अमान्य है, तो त्रुटि लाइन और कॉलम बताएगी और उस लाइन को हाइलाइट करेगी। उस जगह को ठीक करें, फिर से फ़ॉर्मेट करें, फिर उत्पादन के लिए छोटा करें, या परिणाम को टूल के संबंधित लिंक से डेटा कनवर्टर या JSON स्कीमा जांचकर्ता को सौंप दें।",
            ],
          },
        ],
        toolsHeading: "इस गाइड के टूल",
      },
    },
  },
  ar: {
    title: "الأدلة",
    description:
      "أدلة عملية لأدوات Yunedia: تحقق بنفسك من أن أدوات الملفات لا ترفع أي شيء، وحوّل نموذجًا ورقيًا إلى بيانات جدول، وحدد الحرف الدقيق الذي يكسر JSON الخاص بك.",
    intro:
      "تشرح هذه الأدلة كيفية عمل الأدوات فعليًا، بخطوات يمكنك إعادة تنفيذها بنفسك. وحيث يقول الدليل إن ملفًا لا يُرفع، فإنه يوضح أيضًا كيف تتحقق من ذلك في متصفحك — لا شيء هنا يطلب منك أن تصدق دون تحقق.",
    guides: {
      "verify-no-upload": {
        title: "تحقق بنفسك: أدوات ملفات لا ترفع أي شيء",
        description:
          "تعالج Yunedia Tools ملفات PDF والصور داخل متصفحك. لا تأخذ ذلك على محمل الثقة — إليك كيفية مراقبة حركة الشبكة بنفسك ورؤية أن ملفك لا يغادر الجهاز أبدًا.",
        intro:
          "تعمل معظم أدوات الملفات عبر الإنترنت عن طريق رفع ملفك إلى خادم. أما الأدوات هنا فمبنية بالعكس: تعمل المعالجة في علامة تبويب المتصفح، ولا يغادر الملف جهازك أبدًا. هذا ادعاء قوي، لذا يوضح هذا الدليل كيفية التحقق منه بنفسك باستخدام أدوات المطور المدمجة في متصفحك. يستغرق الأمر نحو دقيقتين.",
        sections: [
          {
            heading: "ماذا يحدث عند دمج ملف PDF",
            paragraphs: [
              "عندما تختار ملفًا، يقرأه متصفحك محليًا ويسلمه إلى كود المعالجة الذي يعمل في الصفحة — بالنسبة إلى PDF، مكتبة مُجمّعة إلى WebAssembly؛ وبالنسبة إلى الصور، ميزات اللوحة والترميز الخاصة بالمتصفح نفسه. تُنشأ النتيجة المدمجة أو المحررة في الذاكرة وتُقدَّم إليك كتنزيل من عنوان blob، وهو عنوان لا يوجد إلا داخل علامة التبويب الخاصة بك.",
              "لا خطوة في هذه السلسلة تحتاج إلى طلب شبكة، ولا يُجرى أي طلب بملفك. الأشياء الوحيدة التي تُنزَّل هي الصفحة نفسها ونصوصها البرمجية وأنماطها — وتصل قبل أن تختار أي ملف.",
            ],
          },
          {
            heading: "الاستثناء الوحيد: المحركات والنماذج تُنزَّل مرة واحدة",
            paragraphs: [
              "تحتاج بعض الأدوات إلى محرك أو نموذج كبير من شأنه أن يجعل الصفحة نفسها ثقيلة جدًا: محرك OCR وبيانات لغته، وموارد إزالة الخلفية، ونماذج الذكاء الاصطناعي على الجهاز. عند أول استخدام، تُنزَّل هذه الملفات من شبكات توصيل محتوى عامة (jsDelivr وstaticimgly.com وHugging Face) مباشرة إلى جهازك.",
              "الاتجاه هو ما يهم: هذه تنزيلات لملفات عامة إليك، وليست أبدًا رفعًا لملفاتك إلى أي شخص. تنشر صفحة «البيانات المخزنة» القائمة الكاملة لما يُجلب ومن أين، ويتيح لك التحقق أدناه مشاهدة كل طلب وهو يحدث.",
            ],
          },
          {
            heading: "تحقق في متصفحك",
            paragraphs: [],
            steps: [
              "افتح أدوات PDF، واضغط F12 (أو Ctrl+Shift+I) لفتح أدوات المطور، واختر علامة تبويب الشبكة، وأعد تحميل الصفحة.",
              "اختر ملفي PDF وادمجهما ونزّل النتيجة كالمعتاد.",
              "راجع الطلبات المسجلة منذ اخترت الملفات: سترى موارد الصفحة نفسها، وعند أول استخدام لبعض الأدوات، ملفات المحرك الموضحة أعلاه. كل طلب هو تنزيل، والنقر على أي منها يعرض محتواه — بايتات مستندك ليست في أي منها.",
              "لتحقق أقوى، استخدم ملف اختبار باسم مميز وجملة فريدة بداخله، ثم ابحث عن كليهما في سجل الشبكة: لن تجد أي تطابق، لأنهما لم يُرسلا أبدًا.",
            ],
          },
          {
            heading: "إذا وجدت شيئًا لا يمكن تفسيره",
            paragraphs: [
              "يعمل التحقق نفسه مع أدوات الصور وأداة OCR وأداة إزالة الخلفية. الادعاء مقصود أن يكون قابلًا للتحقق، فإذا رأيت يومًا طلبًا لا يمكنك تفسيره، أبلغنا عبر صفحة الاتصال — الرفع غير المفسَّر سيكون خللًا، وسيُعامل على هذا الأساس.",
            ],
          },
        ],
        toolsHeading: "جرّب التحقق بهذه الأدوات",
      },
      "pdf-workflow": {
        title: "من النموذج الورقي إلى جدول البيانات: سير عمل للمستندات يبقى على جهازك",
        description:
          "سلسلة عملية من أدوات Yunedia: ادمج ملف PDF ممسوحًا ضوئيًا، واستخرج نصه بـ OCR، وحوّل جدولًا مصورًا إلى CSV، ثم نظّف البيانات وحوّلها — دون رفع صفحة واحدة.",
        intro:
          "نموذج ورقي معبأ، أو مستند ممسوح ضوئيًا، أو صورة لجدول مطبوع — تحويل الورق إلى بيانات قابلة للاستخدام يعني عادة رفعه إلى خدمة. يأخذك هذا الدليل عبر سلسلة كاملة تعمل على جهازك بدلًا من ذلك: دمج الصفحات، واستخراج النص، وإعادة بناء الجدول كبيانات، ثم تنظيفها وتحويلها. كل خطوة تسلم نتيجتها مباشرة إلى الأداة التالية.",
        sections: [
          {
            heading: "1. دمج ملف PDF وترتيبه",
            paragraphs: [
              "ابدأ بأدوات PDF. ادمج الصفحات الممسوحة ضوئيًا في مستند واحد، وأدر أي صفحات جانبية، وافصل الصفحات التي لا تحتاجها. يستغرق الدمج إجراءين — اختيار الملفات، ثم تنزيل ملف PDF المدمج — وترتيب اختيارك للملفات هو ترتيب الصفحات.",
            ],
            steps: [
              "افتح أدوات PDF واختر الدمج.",
              "أضف ملفات الصفحات بالترتيب ونزّل ملف PDF المدمج.",
            ],
          },
          {
            heading: "2. استخراج النص",
            paragraphs: [
              "إذا كان المستند مسحًا ضوئيًا، فإن صفحاته صور وليست نصًا. حوّل الصفحة التي تحتاجها إلى صورة باستخدام أدوات PDF (أو سوِّ صفحة مصورة باستخدام ماسح المستندات)، ثم مرّرها عبر أداة OCR للصور. يعمل التعرف على جهازك؛ ويُنزَّل محرك OCR وبيانات لغته مرة واحدة عند أول استخدام. قارن النتيجة بالأصل قبل استخدامها — فالكتابة اليدوية والطباعة الباهتة والصور المائلة هي حيث يفقد OCR دقته، ورقم خاطئ يسهل اكتشافه هنا أكثر بكثير مما هو داخل جدول بيانات.",
            ],
          },
          {
            heading: "3. تحويل الجدول إلى بيانات",
            paragraphs: [
              "بالنسبة إلى جدول مطبوع، تقرأ أداة الجدول إلى CSV صورة أو لقطة شاشة، وتعيد بناء الشبكة كتقدير قابل للتحرير، وتصدّر CSV. افتح ذلك الملف في منصة عمل CSV لإزالة الصفوف المكررة، وحذف الأعمدة أو إعادة تسميتها، وإصلاح خلايا فردية؛ والتصديرات هناك محمية من حقن الصيغ في جداول البيانات.",
            ],
          },
          {
            heading: "4. التحويل والتسليم",
            paragraphs: [
              "من منصة عمل CSV، يرسل تسليم «الخطوات التالية» الجدول مباشرة إلى محول البيانات — على سبيل المثال إلى JSON لبرنامج، أو إلى تنسيق جدولي آخر. ينتقل التسليم داخل جزء عنوان الصفحة، وهو جزء URL الذي لا ترسله المتصفحات أبدًا إلى خادم، لذا يبقى الجدول على جهازك حتى أثناء انتقاله بين الأدوات.",
            ],
          },
        ],
        toolsHeading: "أدوات هذا السير",
      },
      "json-errors": {
        title: "JSON غير صالح؟ اعثر على الحرف الدقيق الذي يكسره",
        description:
          "رقم السطر والعمود يحوّل JSON مكسورًا من لعبة تخمين إلى إصلاح يستغرق عشر ثوانٍ. لماذا توقفت المتصفحات الحديثة عن تقديم الموضع، وكيف يحسبه منسق هذا الموقع بنفسه.",
        intro:
          "كل من يعمل مع واجهات برمجة التطبيقات لصق يومًا حمولة JSON طويلة، وقيل له إنها غير صالحة، ولم تكن لديه أي فكرة عن مكان المشكلة. الموضع — سطر وعمود — هو الفرق بين إصلاح في عشر ثوانٍ وقراءة ألف سطر بالعين. يشرح هذا الدليل سبب اختفاء ذلك الموضع من المتصفحات الحديثة، وكيف يحسبه منسق JSON هنا بنفسه.",
        sections: [
          {
            heading: "لماذا اختفى الموضع",
            paragraphs: [
              "لطالما رمى JSON.parse خطأً عند الإدخال غير الصالح، ولأعوام تضمنت رسائل خطأ Chrome الموضع. وكانت الأدوات في كل مكان — بما في ذلك هذا المنسق — تقرأ الموضع من تلك الرسالة. لم تعد رسائل Chrome الحالية تحمل موضعًا، ففقدت كل أداة حللت الرسالة سطرها وعمودها بصمت. كان عطلًا يسهل تفويته: ظل الخطأ يظهر، فقط دون الجزء الذي جعله مفيدًا.",
            ],
          },
          {
            heading: "كيف يجده المنسق الآن",
            paragraphs: [
              "لم يعد المنسق يثق برسالة المتصفح. إنه يمسح النص الملصق بمدقق صارم لقواعد JSON — يمر على السلاسل النصية وتسلسلات الهروب فيها، والأرقام، والقيم الحرفية، وعلامات الترقيم بالترتيب — ويبلغ عن أول حرف يتوقف عنده الإدخال عن كونه JSON صالحًا. يُحسب الموضع حتميًا من إدخالك، لذا فالسطر المظلل هو السطر الخاطئ فعلًا، في كل متصفح.",
            ],
          },
          {
            heading: "المشتبه بهم المعتادون",
            paragraphs: [
              "تفشل معظم ملفات JSON غير الصالحة لعدد قليل من الأسباب. مع سطر وعمود كنقطة انطلاق، تحقق من هذه أولًا:",
            ],
            list: [
              "فاصلة زائدة بعد العنصر الأخير في كائن أو مصفوفة — صالحة في JavaScript، وليست في JSON.",
              "علامات اقتباس مفردة حول السلاسل أو المفاتيح — يتطلب JSON علامات اقتباس مزدوجة.",
              "مفاتيح دون اقتباس، أو تعليقات، أو قيم مثل NaN وInfinity — كلها جيدة في JavaScript، ولا شيء منها JSON صالح.",
              "قوس أُغلق بترتيب خاطئ — الموضع المُبلغ عنه هو حيث تتوقف البنية عن أن تكون منطقية، وهو أول مكان يجب النظر فيه.",
            ],
          },
          {
            heading: "أصلح ونسّق وتابع",
            paragraphs: [
              "الصق JSON في المنسق وشغّل التنسيق. إذا كان الإدخال غير صالح، يذكر الخطأ السطر والعمود ويظلل السطر. أصلح تلك البقعة، ونسّق مجددًا، ثم صغّر للإنتاج، أو سلّم النتيجة إلى محول البيانات أو مدقق مخطط JSON من الروابط ذات الصلة بالأداة.",
            ],
          },
        ],
        toolsHeading: "أدوات هذا الدليل",
      },
    },
  },
  id: {
    title: "Panduan",
    description:
      "Panduan praktis Yunedia Tools: verifikasi sendiri bahwa alat berkas benar-benar tidak mengunggah apa pun, ubah formulir kertas menjadi data spreadsheet, dan temukan karakter persis yang merusak JSON Anda.",
    intro:
      "Panduan ini menjelaskan cara alat benar-benar bekerja, dengan langkah-langkah yang dapat Anda reproduksi sendiri. Ketika sebuah panduan menyatakan berkas tidak diunggah, panduan itu juga menunjukkan cara memeriksanya di browser Anda — tidak ada di sini yang meminta Anda percaya begitu saja.",
    guides: {
      "verify-no-upload": {
        title: "Periksa sendiri: alat berkas yang tidak mengunggah apa pun",
        description:
          "Yunedia Tools memproses PDF dan gambar di dalam browser Anda. Jangan hanya percaya — berikut cara mengamati lalu lintas jaringan sendiri dan melihat bahwa berkas Anda tidak pernah meninggalkan perangkat.",
        intro:
          "Sebagian besar alat berkas daring bekerja dengan mengunggah berkas Anda ke server. Alat di sini dibangun sebaliknya: pemrosesan berjalan di tab browser Anda, dan berkas tidak pernah meninggalkan perangkat Anda. Itu klaim yang kuat, jadi panduan ini menunjukkan cara memverifikasinya sendiri dengan alat pengembang bawaan browser Anda. Butuh waktu sekitar dua menit.",
        sections: [
          {
            heading: "Apa yang terjadi saat Anda menggabungkan PDF",
            paragraphs: [
              "Saat Anda memilih berkas, browser membacanya secara lokal dan menyerahkannya ke kode pemrosesan yang berjalan di halaman — untuk PDF, pustaka yang dikompilasi ke WebAssembly; untuk gambar, fitur kanvas dan codec browser itu sendiri. Hasil yang digabungkan atau diedit dibuat di memori dan ditawarkan kembali kepada Anda sebagai unduhan dari URL blob, alamat yang hanya ada di dalam tab Anda.",
              "Tidak ada langkah dalam rantai itu yang memerlukan permintaan jaringan, dan tidak ada yang dibuat dengan berkas Anda. Satu-satunya yang diunduh adalah halaman itu sendiri, skripnya, dan gayanya — dan semuanya tiba sebelum Anda memilih berkas apa pun.",
            ],
          },
          {
            heading: "Satu-satunya pengecualian: mesin dan model diunduh sekali",
            paragraphs: [
              "Beberapa alat memerlukan mesin atau model besar yang akan membuat halaman itu sendiri terlalu berat: mesin OCR dan data bahasanya, aset penghapus latar, dan model AI di perangkat. Pada penggunaan pertama, berkas-berkas itu diunduh dari jaringan pengiriman konten publik (jsDelivr, staticimgly.com, dan Hugging Face) langsung ke perangkat Anda.",
              "Arahnya yang penting: ini unduhan berkas publik kepada Anda, bukan unggahan berkas Anda kepada siapa pun. Halaman Data tersimpan menerbitkan daftar lengkap tentang apa yang diambil dan dari mana, dan pemeriksaan di bawah ini memungkinkan Anda menyaksikan setiap permintaan terjadi.",
            ],
          },
          {
            heading: "Verifikasi di browser Anda sendiri",
            paragraphs: [],
            steps: [
              "Buka alat PDF, tekan F12 (atau Ctrl+Shift+I) untuk membuka alat pengembang, pilih tab Jaringan, dan muat ulang halaman.",
              "Pilih dua PDF, gabungkan, dan unduh hasilnya seperti biasa.",
              "Lihat permintaan yang tercatat sejak Anda memilih berkas: Anda akan melihat aset halaman itu sendiri dan, pada penggunaan pertama beberapa alat, berkas mesin yang dijelaskan di atas. Setiap permintaan adalah unduhan, dan mengklik salah satunya menunjukkan isinya — byte dokumen Anda tidak ada di satu pun di antaranya.",
              "Untuk pemeriksaan yang lebih kuat, gunakan berkas uji dengan nama yang khas dan kalimat unik di dalamnya, lalu cari keduanya di log jaringan: tidak ada yang cocok, karena keduanya tidak pernah dikirim.",
            ],
          },
          {
            heading: "Jika Anda menemukan sesuatu yang tidak dapat dijelaskan",
            paragraphs: [
              "Pemeriksaan yang sama berlaku untuk alat gambar, alat OCR, dan penghapus latar. Klaim ini dimaksudkan agar dapat diperiksa, jadi jika Anda menemukan permintaan yang tidak dapat dijelaskan, laporkan melalui halaman kontak — unggahan yang tidak dapat dijelaskan akan menjadi bug, dan akan diperlakukan sebagai bug.",
            ],
          },
        ],
        toolsHeading: "Coba pemeriksaan dengan alat ini",
      },
      "pdf-workflow": {
        title: "Formulir kertas menjadi spreadsheet: alur dokumen yang tetap di perangkat Anda",
        description:
          "Rangkaian praktis alat Yunedia: gabungkan PDF hasil pindaian, ekstrak teksnya dengan OCR, ubah tabel yang difoto menjadi CSV, lalu bersihkan dan konversi datanya — tanpa mengunggah satu halaman pun.",
        intro:
          "Formulir kertas yang sudah diisi, dokumen hasil pindaian, foto tabel cetak — mengubah kertas menjadi data yang dapat digunakan biasanya berarti mengunggahnya ke suatu layanan. Panduan ini menelusuri rangkaian lengkap yang berjalan di perangkat Anda sebagai gantinya: menggabungkan halaman, mengekstrak teks, membangun kembali tabel sebagai data, lalu membersihkan dan mengonversinya. Setiap langkah menyerahkan hasilnya langsung ke alat berikutnya.",
        sections: [
          {
            heading: "1. Gabungkan dan rapikan PDF",
            paragraphs: [
              "Mulailah dengan alat PDF. Gabungkan halaman hasil pindaian menjadi satu dokumen, putar halaman yang miring, dan pisahkan halaman yang tidak Anda perlukan. Penggabungan membutuhkan dua tindakan — memilih berkas, lalu mengunduh PDF gabungan — dan urutan Anda memilih berkas adalah urutan halamannya.",
            ],
            steps: [
              "Buka alat PDF dan pilih Gabungkan.",
              "Tambahkan berkas halaman secara berurutan dan unduh PDF gabungannya.",
            ],
          },
          {
            heading: "2. Ekstrak teksnya",
            paragraphs: [
              "Jika dokumennya hasil pindaian, halamannya adalah gambar, bukan teks. Ubah halaman yang Anda perlukan menjadi gambar dengan alat PDF (atau luruskan halaman yang difoto dengan pemindai dokumen), lalu jalankan alat OCR gambar padanya. Pengenalan berjalan di perangkat Anda; mesin OCR dan data bahasanya diunduh sekali, pada penggunaan pertama. Periksa hasilnya terhadap aslinya sebelum menggunakannya — tulisan tangan, cetakan pudar, dan foto miring adalah titik-titik di mana OCR kehilangan akurasi, dan digit yang salah jauh lebih mudah ditangkap di sini daripada di dalam spreadsheet.",
            ],
          },
          {
            heading: "3. Ubah tabel menjadi data",
            paragraphs: [
              "Untuk tabel cetak, alat tabel ke CSV membaca foto atau tangkapan layar, membangun kembali kisi sebagai perkiraan yang dapat diedit, dan mengekspor CSV. Buka CSV itu di meja kerja CSV untuk menghapus baris duplikat, membuang atau mengganti nama kolom, dan memperbaiki sel satu per satu; ekspor di sana terlindungi dari injeksi formula spreadsheet.",
            ],
          },
          {
            heading: "4. Konversi dan serahkan",
            paragraphs: [
              "Dari meja kerja CSV, penyerahan Langkah berikutnya mengirim tabel langsung ke pengonversi data — misalnya ke JSON untuk sebuah program, atau ke format tabular lain. Penyerahan itu berjalan di dalam fragmen alamat halaman, bagian URL yang tidak pernah dikirim browser ke server, sehingga tabel tetap berada di perangkat Anda bahkan saat berpindah antar alat.",
            ],
          },
        ],
        toolsHeading: "Alat dalam alur ini",
      },
      "json-errors": {
        title: "JSON tidak valid? Temukan karakter persis yang merusaknya",
        description:
          "Nomor baris dan kolom mengubah JSON yang rusak dari permainan tebak-tebakan menjadi perbaikan sepuluh detik. Mengapa browser modern berhenti memberikan posisi, dan bagaimana pemformat di situs ini menghitungnya sendiri.",
        intro:
          "Setiap orang yang bekerja dengan API pernah menempelkan muatan JSON yang panjang, diberi tahu bahwa itu tidak valid, dan tidak diberi petunjuk di mana masalahnya. Sebuah posisi — baris dan kolom — adalah perbedaan antara perbaikan sepuluh detik dan membaca seribu baris dengan mata. Panduan ini menjelaskan mengapa posisi itu menghilang dari browser modern, dan bagaimana pemformat JSON di sini menghitungnya sendiri.",
        sections: [
          {
            heading: "Mengapa posisi itu menghilang",
            paragraphs: [
              "JSON.parse selalu melempar kesalahan untuk masukan yang tidak valid, dan selama bertahun-tahun pesan kesalahan Chrome menyertakan posisinya. Alat di mana-mana — termasuk pemformat ini — membaca posisi dari pesan itu. Pesan Chrome saat ini tidak lagi memuatnya, jadi setiap alat yang mem-parsing pesan itu diam-diam kehilangan baris dan kolomnya. Kegagalan ini mudah terlewat: kesalahan tetap muncul, hanya tanpa bagian yang membuatnya berguna.",
            ],
          },
          {
            heading: "Bagaimana pemformat menemukannya sekarang",
            paragraphs: [
              "Pemformat tidak lagi memercayai pesan browser. Ia memindai teks yang ditempelkan dengan pemeriksa tata bahasa JSON yang ketat — menelusuri string dan escape-nya, angka, literal, dan tanda baca secara berurutan — dan melaporkan karakter pertama di mana masukan berhenti menjadi JSON yang valid. Posisi dihitung secara deterministik dari masukan Anda, jadi baris yang disorot adalah baris yang benar-benar salah, di browser mana pun.",
            ],
          },
          {
            heading: "Tersangka yang biasa",
            paragraphs: [
              "Sebagian besar JSON yang tidak valid gagal karena segelintir alasan. Dengan baris dan kolom sebagai titik awal, periksa ini terlebih dahulu:",
            ],
            list: [
              "Koma di akhir setelah item terakhir sebuah objek atau larik — valid di JavaScript, tidak di JSON.",
              "Kutip tunggal di sekitar string atau kunci — JSON memerlukan kutip ganda.",
              "Kunci tanpa kutip, komentar, atau nilai seperti NaN dan Infinity — semuanya baik di JavaScript, tidak satu pun JSON yang valid.",
              "Kurung yang ditutup dengan urutan yang salah — posisi yang dilaporkan adalah tempat struktur berhenti masuk akal, dan itu tempat pertama yang harus dilihat.",
            ],
          },
          {
            heading: "Perbaiki, format, lanjutkan",
            paragraphs: [
              "Tempelkan JSON Anda ke pemformat dan jalankan Format. Jika masukannya tidak valid, kesalahan akan menyebutkan baris dan kolom serta menyorot barisnya. Perbaiki titik itu, format lagi, lalu perkecil untuk produksi, atau serahkan hasilnya ke pengonversi data atau pemeriksa skema JSON dari tautan terkait alat tersebut.",
            ],
          },
        ],
        toolsHeading: "Alat dalam panduan ini",
      },
    },
  },
};
