import { useRef, useState } from "react";
import { localePath, localeTag, type Locale } from "@yunedia/i18n";
import { ApiError, createEvent } from "../lib/api";
import { copyText } from "../lib/clipboard";

const MAX_SLOTS = 50;
const MAX_TITLE = 100;
const MAX_NAME = 30;

const STR = {
  en: {
    titleLabel: "Event title",
    titlePlaceholder: "Team dinner, project kickoff…",
    organizerLabel: "Your name (optional)",
    organizerPlaceholder: "Shown as the organizer on the event page",
    slotsLabel: "Candidate dates and times",
    slotsHint: "Times are entered in your local time zone and shown to each visitor in theirs.",
    addSlot: "Add a time",
    removeSlot: "Remove",
    create: "Create event",
    creating: "Creating…",
    createdHeading: "Your event is ready",
    shareHint: "Share this link with everyone you want to invite. Anyone with the link can view the event and respond.",
    copyLink: "Copy link",
    copied: "Copied",
    copyFailed: "Copy failed",
    openEvent: "Open the event page",
    expiresLabel: "This event and its responses are automatically deleted on",
    errTitleRequired: "Enter an event title.",
    errSlotRequired: "Fill in every candidate time, or remove the empty rows.",
    errInvalid: "The event could not be created. Check the title and times and try again.",
    errDailyLimit: "The daily limit for new events has been reached. Please try again tomorrow.",
    errGeneric: "Something went wrong. Please try again in a moment.",
  },
  ja: {
    titleLabel: "イベント名",
    titlePlaceholder: "飲み会、キックオフ…",
    organizerLabel: "主催者名（任意）",
    organizerPlaceholder: "イベントページに主催者として表示される",
    slotsLabel: "候補日時",
    slotsHint: "時刻はあなたのタイムゾーンで入力し、見る人それぞれのタイムゾーンで表示される。",
    addSlot: "候補を追加",
    removeSlot: "削除",
    create: "イベントを作成",
    creating: "作成中…",
    createdHeading: "イベントを作成しました",
    shareHint: "このリンクを招待したい人全員に共有してください。リンクを知っている人は誰でもイベントの閲覧と回答ができます。",
    copyLink: "リンクをコピー",
    copied: "コピーしました",
    copyFailed: "コピーに失敗しました",
    openEvent: "イベントページを開く",
    expiresLabel: "このイベントと回答は次の日付に自動で削除されます：",
    errTitleRequired: "イベント名を入力してください。",
    errSlotRequired: "すべての候補日時を入力するか、空の行を削除してください。",
    errInvalid: "イベントを作成できませんでした。タイトルと日時を確認して、もう一度お試しください。",
    errDailyLimit: "本日のイベント作成上限に達しました。明日もう一度お試しください。",
    errGeneric: "問題が発生しました。しばらくしてからもう一度お試しください。",
  },
  "es": {
    "addSlot": "Añadir una hora",
    "copied": "Copiado",
    "copyFailed": "Error al copiar",
    "copyLink": "Copiar enlace",
    "create": "Crear evento",
    "createdHeading": "Tu evento está listo",
    "creating": "Creando…",
    "errDailyLimit": "Se ha alcanzado el límite diario de nuevos eventos. Inténtalo de nuevo mañana.",
    "errGeneric": "Algo salió mal. Inténtalo de nuevo en un momento.",
    "errInvalid": "No se pudo crear el evento. Revisa el título y las horas e inténtalo de nuevo.",
    "errSlotRequired": "Completa todas las horas candidatas o elimina las filas vacías.",
    "errTitleRequired": "Introduce un título para el evento.",
    "expiresLabel": "Este evento y sus respuestas se eliminarán automáticamente el",
    "openEvent": "Abrir la página del evento",
    "organizerLabel": "Tu nombre (opcional)",
    "organizerPlaceholder": "Se mostrará como organizador en la página del evento",
    "removeSlot": "Eliminar",
    "shareHint": "Comparte este enlace con todas las personas que quieras invitar. Cualquiera que tenga el enlace puede ver el evento y responder.",
    "slotsHint": "Las horas se introducen en tu zona horaria local y se muestran a cada visitante en la suya.",
    "slotsLabel": "Fechas y horas candidatas",
    "titleLabel": "Título del evento",
    "titlePlaceholder": "Cena del equipo, inicio del proyecto…"
  },
  "fr": {
    "addSlot": "Ajouter un horaire",
    "copied": "Copié",
    "copyFailed": "Échec de la copie",
    "copyLink": "Copier le lien",
    "create": "Créer l'événement",
    "createdHeading": "Votre événement est prêt",
    "creating": "Création…",
    "errDailyLimit": "La limite quotidienne de nouveaux événements a été atteinte. Veuillez réessayer demain.",
    "errGeneric": "Une erreur s'est produite. Veuillez réessayer dans un instant.",
    "errInvalid": "Impossible de créer l'événement. Vérifiez le titre et les heures, puis réessayez.",
    "errSlotRequired": "Renseignez toutes les heures proposées ou supprimez les lignes vides.",
    "errTitleRequired": "Saisissez un titre d'événement.",
    "expiresLabel": "Cet événement et ses réponses seront automatiquement supprimés le",
    "openEvent": "Ouvrir la page de l'événement",
    "organizerLabel": "Votre nom (facultatif)",
    "organizerPlaceholder": "Affiché comme organisateur sur la page de l'événement",
    "removeSlot": "Supprimer",
    "shareHint": "Partagez ce lien avec toutes les personnes que vous souhaitez inviter. Toute personne disposant du lien peut voir l'événement et y répondre.",
    "slotsHint": "Les heures sont saisies dans votre fuseau horaire local et affichées à chaque visiteur dans le sien.",
    "slotsLabel": "Dates et heures proposées",
    "titleLabel": "Titre de l'événement",
    "titlePlaceholder": "Dîner d'équipe, lancement de projet…"
  },
  "de": {
    "addSlot": "Zeit hinzufügen",
    "copied": "Kopiert",
    "copyFailed": "Kopieren fehlgeschlagen",
    "copyLink": "Link kopieren",
    "create": "Veranstaltung erstellen",
    "createdHeading": "Deine Veranstaltung ist bereit",
    "creating": "Wird erstellt…",
    "errDailyLimit": "Das Tageslimit für neue Veranstaltungen wurde erreicht. Bitte versuche es morgen erneut.",
    "errGeneric": "Etwas ist schiefgelaufen. Bitte versuche es in einem Moment erneut.",
    "errInvalid": "Die Veranstaltung konnte nicht erstellt werden. Überprüfe Titel und Zeiten und versuche es erneut.",
    "errSlotRequired": "Fülle alle Terminvorschläge aus oder entferne die leeren Zeilen.",
    "errTitleRequired": "Gib einen Titel für die Veranstaltung ein.",
    "expiresLabel": "Diese Veranstaltung und ihre Antworten werden automatisch gelöscht am",
    "openEvent": "Veranstaltungsseite öffnen",
    "organizerLabel": "Dein Name (optional)",
    "organizerPlaceholder": "Wird auf der Veranstaltungsseite als Organisator angezeigt",
    "removeSlot": "Entfernen",
    "shareHint": "Teile diesen Link mit allen, die du einladen möchtest. Jeder mit dem Link kann die Veranstaltung ansehen und antworten.",
    "slotsHint": "Die Zeiten werden in deiner lokalen Zeitzone eingegeben und jedem Besucher in seiner eigenen angezeigt.",
    "slotsLabel": "Terminvorschläge",
    "titleLabel": "Titel der Veranstaltung",
    "titlePlaceholder": "Teamessen, Projekt-Kickoff…"
  },
  "pt-BR": {
    "addSlot": "Adicionar um horário",
    "copied": "Copiado",
    "copyFailed": "Falha ao copiar",
    "copyLink": "Copiar link",
    "create": "Criar evento",
    "createdHeading": "Seu evento está pronto",
    "creating": "Criando…",
    "errDailyLimit": "O limite diário de novos eventos foi atingido. Tente novamente amanhã.",
    "errGeneric": "Algo deu errado. Tente novamente em instantes.",
    "errInvalid": "Não foi possível criar o evento. Verifique o título e os horários e tente novamente.",
    "errSlotRequired": "Preencha todos os horários candidatos ou remova as linhas vazias.",
    "errTitleRequired": "Digite um título para o evento.",
    "expiresLabel": "Este evento e suas respostas serão excluídos automaticamente em",
    "openEvent": "Abrir a página do evento",
    "organizerLabel": "Seu nome (opcional)",
    "organizerPlaceholder": "Exibido como organizador na página do evento",
    "removeSlot": "Remover",
    "shareHint": "Compartilhe este link com todas as pessoas que você quer convidar. Qualquer pessoa com o link pode ver o evento e responder.",
    "slotsHint": "Os horários são inseridos no seu fuso horário local e exibidos para cada visitante no fuso dele.",
    "slotsLabel": "Datas e horários candidatos",
    "titleLabel": "Título do evento",
    "titlePlaceholder": "Jantar da equipe, início do projeto…"
  },
  "ko": {
    "addSlot": "시간 추가",
    "copied": "복사됨",
    "copyFailed": "복사 실패",
    "copyLink": "링크 복사",
    "create": "이벤트 만들기",
    "createdHeading": "이벤트가 준비되었습니다",
    "creating": "만드는 중…",
    "errDailyLimit": "새 이벤트의 일일 한도에 도달했습니다. 내일 다시 시도해 주세요.",
    "errGeneric": "문제가 발생했습니다. 잠시 후 다시 시도해 주세요.",
    "errInvalid": "이벤트를 만들 수 없습니다. 제목과 시간을 확인한 후 다시 시도하세요.",
    "errSlotRequired": "모든 후보 시간을 입력하거나 빈 행을 삭제하세요.",
    "errTitleRequired": "이벤트 제목을 입력하세요.",
    "expiresLabel": "이 이벤트와 응답은 다음 날짜에 자동으로 삭제됩니다:",
    "openEvent": "이벤트 페이지 열기",
    "organizerLabel": "이름 (선택 사항)",
    "organizerPlaceholder": "이벤트 페이지에 주최자로 표시됩니다",
    "removeSlot": "삭제",
    "shareHint": "초대하려는 모든 사람과 이 링크를 공유하세요. 링크가 있는 사람은 누구나 이벤트를 보고 응답할 수 있습니다.",
    "slotsHint": "시간은 현지 시간대로 입력되며, 각 방문자에게는 해당 방문자의 시간대로 표시됩니다.",
    "slotsLabel": "후보 날짜와 시간",
    "titleLabel": "이벤트 제목",
    "titlePlaceholder": "팀 회식, 프로젝트 킥오프…"
  },
  "zh-Hans": {
    "addSlot": "添加时间",
    "copied": "已复制",
    "copyFailed": "复制失败",
    "copyLink": "复制链接",
    "create": "创建活动",
    "createdHeading": "您的活动已准备就绪",
    "creating": "正在创建…",
    "errDailyLimit": "已达到每日新建活动上限。请明天再试。",
    "errGeneric": "出了点问题。请稍后再试。",
    "errInvalid": "无法创建活动。请检查标题和时间后重试。",
    "errSlotRequired": "请填写所有候选时间，或删除空行。",
    "errTitleRequired": "请输入活动标题。",
    "expiresLabel": "此活动及其回复将于以下日期自动删除：",
    "openEvent": "打开活动页面",
    "organizerLabel": "您的姓名（可选）",
    "organizerPlaceholder": "将作为组织者显示在活动页面上",
    "removeSlot": "删除",
    "shareHint": "将此链接分享给您想邀请的所有人。任何拥有链接的人都可以查看活动并回复。",
    "slotsHint": "时间按您的本地时区输入，并按每位访客各自的时区显示。",
    "slotsLabel": "候选日期和时间",
    "titleLabel": "活动标题",
    "titlePlaceholder": "团队聚餐、项目启动会…"
  },
  "zh-Hant": {
    "addSlot": "新增時間",
    "copied": "已複製",
    "copyFailed": "複製失敗",
    "copyLink": "複製連結",
    "create": "建立活動",
    "createdHeading": "您的活動已準備就緒",
    "creating": "正在建立…",
    "errDailyLimit": "已達到每日新建活動上限。請明天再試。",
    "errGeneric": "發生錯誤。請稍後再試。",
    "errInvalid": "無法建立活動。請檢查標題和時間後再試一次。",
    "errSlotRequired": "請填寫所有候選時間，或移除空白列。",
    "errTitleRequired": "請輸入活動標題。",
    "expiresLabel": "此活動及其回覆將於以下日期自動刪除：",
    "openEvent": "開啟活動頁面",
    "organizerLabel": "您的姓名（選填）",
    "organizerPlaceholder": "將作為主辦人顯示在活動頁面上",
    "removeSlot": "移除",
    "shareHint": "將此連結分享給您想邀請的所有人。任何擁有連結的人都可以查看活動並回覆。",
    "slotsHint": "時間依您的本地時區輸入，並依每位訪客各自的時區顯示。",
    "slotsLabel": "候選日期和時間",
    "titleLabel": "活動標題",
    "titlePlaceholder": "團隊聚餐、專案啟動會…"
  },
  "hi": {
    "addSlot": "समय जोड़ें",
    "copied": "कॉपी किया गया",
    "copyFailed": "कॉपी विफल",
    "copyLink": "लिंक कॉपी करें",
    "create": "इवेंट बनाएँ",
    "createdHeading": "आपका इवेंट तैयार है",
    "creating": "बनाया जा रहा है…",
    "errDailyLimit": "नए इवेंट की दैनिक सीमा पूरी हो गई है। कृपया कल फिर से कोशिश करें।",
    "errGeneric": "कुछ गड़बड़ हो गई। कृपया थोड़ी देर बाद फिर से कोशिश करें।",
    "errInvalid": "इवेंट नहीं बनाया जा सका। शीर्षक और समय जाँचकर फिर से कोशिश करें।",
    "errSlotRequired": "सभी संभावित समय भरें, या खाली पंक्तियाँ हटाएँ।",
    "errTitleRequired": "इवेंट का शीर्षक दर्ज करें।",
    "expiresLabel": "यह इवेंट और इसके जवाब इस तारीख को अपने आप हट जाएंगे:",
    "openEvent": "इवेंट पेज खोलें",
    "organizerLabel": "आपका नाम (वैकल्पिक)",
    "organizerPlaceholder": "इवेंट पेज पर आयोजक के रूप में दिखाया जाएगा",
    "removeSlot": "हटाएँ",
    "shareHint": "यह लिंक उन सभी लोगों के साथ साझा करें जिन्हें आप आमंत्रित करना चाहते हैं। लिंक वाला कोई भी व्यक्ति इवेंट देख सकता है और जवाब दे सकता है।",
    "slotsHint": "समय आपके स्थानीय समय क्षेत्र में दर्ज किए जाते हैं और प्रत्येक विज़िटर को उनके अपने समय क्षेत्र में दिखाए जाते हैं।",
    "slotsLabel": "संभावित तारीखें और समय",
    "titleLabel": "इवेंट का शीर्षक",
    "titlePlaceholder": "टीम डिनर, प्रोजेक्ट किकऑफ़…"
  },
  "ar": {
    "addSlot": "إضافة وقت",
    "copied": "تم النسخ",
    "copyFailed": "فشل النسخ",
    "copyLink": "نسخ الرابط",
    "create": "إنشاء الحدث",
    "createdHeading": "حدثك جاهز",
    "creating": "جارٍ الإنشاء…",
    "errDailyLimit": "تم الوصول إلى الحد اليومي للأحداث الجديدة. يرجى المحاولة مرة أخرى غدًا.",
    "errGeneric": "حدث خطأ ما. يرجى المحاولة مرة أخرى بعد قليل.",
    "errInvalid": "تعذر إنشاء الحدث. تحقق من العنوان والأوقات وحاول مرة أخرى.",
    "errSlotRequired": "املأ جميع الأوقات المقترحة، أو احذف الصفوف الفارغة.",
    "errTitleRequired": "أدخل عنوان الحدث.",
    "expiresLabel": "سيتم حذف هذا الحدث وردوده تلقائيًا في",
    "openEvent": "فتح صفحة الحدث",
    "organizerLabel": "اسمك (اختياري)",
    "organizerPlaceholder": "يظهر كمنظّم في صفحة الحدث",
    "removeSlot": "إزالة",
    "shareHint": "شارك هذا الرابط مع كل من تريد دعوته. يمكن لأي شخص لديه الرابط عرض الحدث والرد عليه.",
    "slotsHint": "تُدخل الأوقات حسب منطقتك الزمنية المحلية وتظهر لكل زائر حسب منطقته الزمنية.",
    "slotsLabel": "التواريخ والأوقات المقترحة",
    "titleLabel": "عنوان الحدث",
    "titlePlaceholder": "عشاء الفريق، انطلاق المشروع…"
  },
  "id": {
    "addSlot": "Tambah waktu",
    "copied": "Disalin",
    "copyFailed": "Gagal menyalin",
    "copyLink": "Salin tautan",
    "create": "Buat acara",
    "createdHeading": "Acara Anda sudah siap",
    "creating": "Membuat…",
    "errDailyLimit": "Batas harian untuk acara baru telah tercapai. Silakan coba lagi besok.",
    "errGeneric": "Terjadi kesalahan. Silakan coba lagi sebentar lagi.",
    "errInvalid": "Acara tidak dapat dibuat. Periksa judul dan waktu lalu coba lagi.",
    "errSlotRequired": "Isi semua waktu kandidat, atau hapus baris yang kosong.",
    "errTitleRequired": "Masukkan judul acara.",
    "expiresLabel": "Acara ini dan tanggapannya akan dihapus secara otomatis pada",
    "openEvent": "Buka halaman acara",
    "organizerLabel": "Nama Anda (opsional)",
    "organizerPlaceholder": "Ditampilkan sebagai penyelenggara di halaman acara",
    "removeSlot": "Hapus",
    "shareHint": "Bagikan tautan ini kepada semua orang yang ingin Anda undang. Siapa pun yang memiliki tautan dapat melihat acara dan merespons.",
    "slotsHint": "Waktu dimasukkan dalam zona waktu lokal Anda dan ditampilkan kepada setiap pengunjung dalam zona waktu mereka.",
    "slotsLabel": "Tanggal dan waktu kandidat",
    "titleLabel": "Judul acara",
    "titlePlaceholder": "Makan malam tim, kickoff proyek…"
  }
} as const;

interface Created {
  url: string;
  expiresAt: string;
}

export default function CreateEvent({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [title, setTitle] = useState("");
  const [organizerName, setOrganizerName] = useState("");
  const [slots, setSlots] = useState<string[]>(["", "", ""]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<Created | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showFeedback = (message: string) => {
    setFeedback(message);
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setFeedback(null), 1600);
  };

  const setSlot = (index: number, value: string) => {
    setSlots((prev) => prev.map((v, i) => (i === index ? value : v)));
  };

  const addSlot = () => {
    setSlots((prev) => (prev.length >= MAX_SLOTS ? prev : [...prev, ""]));
  };

  const removeSlot = (index: number) => {
    setSlots((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  const handleCreate = async () => {
    setError(null);
    const trimmedTitle = title.trim();
    if (trimmedTitle === "") {
      setError(s.errTitleRequired);
      return;
    }
    if (slots.length === 0 || slots.some((v) => v.trim() === "")) {
      setError(s.errSlotRequired);
      return;
    }
    const isoSlots: string[] = [];
    for (const value of slots) {
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) {
        setError(s.errSlotRequired);
        return;
      }
      isoSlots.push(date.toISOString());
    }
    setSubmitting(true);
    try {
      const trimmedOrganizer = organizerName.trim();
      const result = await createEvent({
        title: trimmedTitle,
        slots: isoSlots,
        ...(trimmedOrganizer !== "" ? { organizerName: trimmedOrganizer } : {}),
      });
      const url = `${window.location.origin}${localePath(locale, "/view")}?id=${encodeURIComponent(result.id)}`;
      setCreated({ url, expiresAt: result.expiresAt });
    } catch (e) {
      if (e instanceof ApiError && e.status === 400) setError(s.errInvalid);
      else if (e instanceof ApiError && e.status === 429) setError(s.errDailyLimit);
      else setError(s.errGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  const doCopy = async () => {
    if (!created) return;
    const ok = await copyText(created.url);
    showFeedback(ok ? s.copied : s.copyFailed);
  };

  if (created) {
    const expiry = new Intl.DateTimeFormat(localeTag(locale), { dateStyle: "long" }).format(
      new Date(created.expiresAt),
    );
    return (
      <div>
        <p style={{ fontWeight: 600, fontSize: "1.05rem", margin: "0 0 8px" }}>{s.createdHeading}</p>
        <p className="yt-muted" style={{ margin: "0 0 12px" }}>
          {s.shareHint}
        </p>
        <div className="yt-row" style={{ flexWrap: "nowrap" }}>
          <input
            className="yt-input"
            type="text"
            readOnly
            value={created.url}
            aria-label={s.copyLink}
            onFocus={(e) => e.target.select()}
            style={{ fontFamily: "var(--yt-font-mono)", flex: 1 }}
          />
          <button type="button" className="yt-btn yt-btn-primary" onClick={doCopy} style={{ flexShrink: 0 }}>
            {s.copyLink}
          </button>
        </div>
        {feedback && (
          <p role="status" style={{ fontSize: "0.9rem", margin: "6px 0 0" }}>
            {feedback}
          </p>
        )}
        <p style={{ margin: "14px 0 0" }}>
          <a href={created.url}>{s.openEvent}</a>
        </p>
        <p className="yt-muted" style={{ margin: "6px 0 0", fontSize: "0.9rem" }}>
          {s.expiresLabel} {expiry}
        </p>
      </div>
    );
  }

  return (
    <div>
      <label className="yt-label" htmlFor="yt-sc-title">
        {s.titleLabel}
      </label>
      <input
        id="yt-sc-title"
        className="yt-input"
        type="text"
        value={title}
        maxLength={MAX_TITLE}
        placeholder={s.titlePlaceholder}
        autoComplete="off"
        onChange={(e) => setTitle(e.target.value)}
      />

      <label className="yt-label" htmlFor="yt-sc-organizer">
        {s.organizerLabel}
      </label>
      <input
        id="yt-sc-organizer"
        className="yt-input"
        type="text"
        value={organizerName}
        maxLength={MAX_NAME}
        placeholder={s.organizerPlaceholder}
        autoComplete="off"
        onChange={(e) => setOrganizerName(e.target.value)}
      />

      <p className="yt-label" id="yt-sc-slots-label">
        {s.slotsLabel}
      </p>
      <div role="group" aria-labelledby="yt-sc-slots-label">
        {slots.map((value, i) => (
          <div key={i} className="yt-row" style={{ flexWrap: "nowrap", marginTop: i === 0 ? 0 : "8px" }}>
            <input
              className="yt-input"
              type="datetime-local"
              value={value}
              aria-label={`${s.slotsLabel} ${i + 1}`}
              onChange={(e) => setSlot(i, e.target.value)}
              style={{ flex: 1 }}
            />
            <button
              type="button"
              className="yt-btn"
              onClick={() => removeSlot(i)}
              disabled={slots.length <= 1}
              style={{ flexShrink: 0 }}
            >
              {s.removeSlot}
            </button>
          </div>
        ))}
      </div>
      <p className="yt-muted" style={{ margin: "6px 0 0", fontSize: "0.85rem" }}>
        {s.slotsHint}
      </p>
      <div className="yt-row" style={{ marginTop: "10px" }}>
        <button type="button" className="yt-btn" onClick={addSlot} disabled={slots.length >= MAX_SLOTS}>
          {s.addSlot}
        </button>
      </div>

      {error && (
        <p className="yt-error" role="alert" style={{ margin: "12px 0 0" }}>
          {error}
        </p>
      )}

      <div className="yt-row" style={{ marginTop: "16px" }}>
        <button
          type="button"
          className="yt-btn yt-btn-primary"
          onClick={handleCreate}
          disabled={submitting}
        >
          {submitting ? s.creating : s.create}
        </button>
      </div>
    </div>
  );
}
