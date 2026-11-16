import { useEffect, useRef, useState } from "react";
import { localeTag, type Locale } from "@yunedia/i18n";
import { ApiError, fetchEvent, respondToEvent, type ScheduleEvent } from "../lib/api";

const NAME_STORAGE_KEY = "yt-schedule-name";
const MAX_NAME = 30;

const STR = {
  en: {
    loading: "Loading the event…",
    notFoundTitle: "Event not found",
    notFoundBody:
      "This event does not exist, or it has expired and been deleted. Check that the link is complete, or ask the organizer for a new one.",
    noIdBody: "This link is missing the event ID. Ask the organizer for the complete link.",
    loadError: "The event could not be loaded. Please try again in a moment.",
    organizerLabel: "Organizer",
    expiresLabel: "Responses close and the event is deleted on",
    timesNote: "Times are shown in your time zone",
    yes: "Yes",
    maybe: "Maybe",
    no: "No",
    unanswered: "No answer",
    summary: "Yes (maybe)",
    noResponses: "No responses yet. Add yours below to be the first.",
    respondents: "Responses",
    yourResponse: "Your response",
    nameLabel: "Your name",
    namePlaceholder: "Shown to everyone with the link",
    editorDisclosure:
      "Your name and answers are visible to everyone who has this link. Saving with the same name updates your previous answers.",
    save: "Save my response",
    saving: "Saving…",
    saved: "Saved",
    errNameRequired: "Enter your name to save your response.",
    errInvalid: "Your response could not be saved. Check your name and answers and try again.",
    errTooMany: "This event has reached the maximum number of responses.",
    errGone: "This event no longer exists. It may have expired and been deleted.",
    errGeneric: "Something went wrong. Please try again in a moment.",
    slotColumn: "Candidate time",
  },
  ja: {
    loading: "イベントを読み込み中…",
    notFoundTitle: "イベントが見つかりません",
    notFoundBody:
      "このイベントは存在しないか、期限切れで削除されています。リンクが完全なものか確認するか、主催者に新しいリンクを依頼してください。",
    noIdBody: "このリンクにはイベントIDが含まれていません。主催者に完全なリンクを依頼してください。",
    loadError: "イベントを読み込めませんでした。しばらくしてからもう一度お試しください。",
    organizerLabel: "主催者",
    expiresLabel: "回答の締切とイベントの削除日：",
    timesNote: "時刻はあなたのタイムゾーンで表示されています",
    yes: "参加できる",
    maybe: "未定",
    no: "参加できない",
    unanswered: "未回答",
    summary: "○の数（△の数）",
    noResponses: "まだ回答がありません。下から最初の回答を追加してください。",
    respondents: "回答状況",
    yourResponse: "あなたの回答",
    nameLabel: "あなたの名前",
    namePlaceholder: "リンクを知っている全員に表示される",
    editorDisclosure:
      "あなたの名前と回答は、このリンクを知っている全員に表示されます。同じ名前で保存すると、以前の回答が更新されます。",
    save: "回答を保存",
    saving: "保存中…",
    saved: "保存しました",
    errNameRequired: "回答を保存するには名前を入力してください。",
    errInvalid: "回答を保存できませんでした。名前と回答を確認して、もう一度お試しください。",
    errTooMany: "このイベントは回答数の上限に達しています。",
    errGone: "このイベントはもう存在しません。期限切れで削除された可能性があります。",
    errGeneric: "問題が発生しました。しばらくしてからもう一度お試しください。",
    slotColumn: "候補日時",
  },
  "es": {
    "editorDisclosure": "Tu nombre y tus respuestas son visibles para todos los que tengan este enlace. Guardar con el mismo nombre actualiza tus respuestas anteriores.",
    "errGeneric": "Algo salió mal. Inténtalo de nuevo en un momento.",
    "errGone": "Este evento ya no existe. Es posible que haya caducado y haya sido eliminado.",
    "errInvalid": "No se pudo guardar tu respuesta. Comprueba tu nombre y tus respuestas e inténtalo de nuevo.",
    "errNameRequired": "Introduce tu nombre para guardar tu respuesta.",
    "errTooMany": "Este evento ha alcanzado el número máximo de respuestas.",
    "expiresLabel": "Las respuestas se cierran y el evento se elimina el",
    "loadError": "No se pudo cargar el evento. Inténtalo de nuevo en un momento.",
    "loading": "Cargando el evento…",
    "maybe": "Quizás",
    "nameLabel": "Tu nombre",
    "namePlaceholder": "Visible para todos los que tengan el enlace",
    "no": "No",
    "noIdBody": "A este enlace le falta el ID del evento. Pide al organizador el enlace completo.",
    "noResponses": "Aún no hay respuestas. Añade la tuya abajo para ser el primero.",
    "notFoundBody": "Este evento no existe o ha caducado y ha sido eliminado. Comprueba que el enlace esté completo o pide uno nuevo al organizador.",
    "notFoundTitle": "Evento no encontrado",
    "organizerLabel": "Organizador",
    "respondents": "Respuestas",
    "save": "Guardar mi respuesta",
    "saved": "Guardado",
    "saving": "Guardando…",
    "slotColumn": "Hora propuesta",
    "summary": "Sí (quizás)",
    "timesNote": "Las horas se muestran en tu zona horaria",
    "unanswered": "Sin respuesta",
    "yes": "Sí",
    "yourResponse": "Tu respuesta"
  },
  "fr": {
    "editorDisclosure": "Votre nom et vos réponses sont visibles par tous ceux qui ont ce lien. Enregistrer avec le même nom met à jour vos réponses précédentes.",
    "errGeneric": "Une erreur s’est produite. Réessayez dans un instant.",
    "errGone": "Cet événement n’existe plus. Il a peut-être expiré et a été supprimé.",
    "errInvalid": "Votre réponse n’a pas pu être enregistrée. Vérifiez votre nom et vos réponses, puis réessayez.",
    "errNameRequired": "Saisissez votre nom pour enregistrer votre réponse.",
    "errTooMany": "Cet événement a atteint le nombre maximal de réponses.",
    "expiresLabel": "Les réponses ferment et l’événement est supprimé le",
    "loadError": "L’événement n’a pas pu être chargé. Réessayez dans un instant.",
    "loading": "Chargement de l’événement…",
    "maybe": "Peut-être",
    "nameLabel": "Votre nom",
    "namePlaceholder": "Visible par tous ceux qui ont le lien",
    "no": "Non",
    "noIdBody": "L’ID de l’événement manque dans ce lien. Demandez le lien complet à l’organisateur.",
    "noResponses": "Aucune réponse pour le moment. Ajoutez la vôtre ci-dessous pour être le premier.",
    "notFoundBody": "Cet événement n’existe pas, ou il a expiré et a été supprimé. Vérifiez que le lien est complet ou demandez-en un nouveau à l’organisateur.",
    "notFoundTitle": "Événement introuvable",
    "organizerLabel": "Organisateur",
    "respondents": "Réponses",
    "save": "Enregistrer ma réponse",
    "saved": "Enregistré",
    "saving": "Enregistrement…",
    "slotColumn": "Créneau proposé",
    "summary": "Oui (peut-être)",
    "timesNote": "Les horaires sont affichés dans votre fuseau horaire",
    "unanswered": "Sans réponse",
    "yes": "Oui",
    "yourResponse": "Votre réponse"
  },
  "de": {
    "editorDisclosure": "Dein Name und deine Antworten sind für alle sichtbar, die diesen Link haben. Speichern mit demselben Namen aktualisiert deine bisherigen Antworten.",
    "errGeneric": "Etwas ist schiefgelaufen. Bitte versuche es gleich erneut.",
    "errGone": "Diese Veranstaltung existiert nicht mehr. Sie ist möglicherweise abgelaufen und wurde gelöscht.",
    "errInvalid": "Deine Antwort konnte nicht gespeichert werden. Prüfe deinen Namen und deine Antworten und versuche es erneut.",
    "errNameRequired": "Gib deinen Namen ein, um deine Antwort zu speichern.",
    "errTooMany": "Diese Veranstaltung hat die maximale Anzahl an Antworten erreicht.",
    "expiresLabel": "Antworten schließen und die Veranstaltung wird gelöscht am",
    "loadError": "Die Veranstaltung konnte nicht geladen werden. Bitte versuche es gleich erneut.",
    "loading": "Veranstaltung wird geladen…",
    "maybe": "Vielleicht",
    "nameLabel": "Dein Name",
    "namePlaceholder": "Für alle mit dem Link sichtbar",
    "no": "Nein",
    "noIdBody": "Diesem Link fehlt die Veranstaltungs-ID. Bitte den Organisator um den vollständigen Link.",
    "noResponses": "Noch keine Antworten. Füge unten deine hinzu und sei der Erste.",
    "notFoundBody": "Diese Veranstaltung existiert nicht oder ist abgelaufen und wurde gelöscht. Prüfe, ob der Link vollständig ist, oder bitte den Organisator um einen neuen.",
    "notFoundTitle": "Veranstaltung nicht gefunden",
    "organizerLabel": "Organisator",
    "respondents": "Antworten",
    "save": "Meine Antwort speichern",
    "saved": "Gespeichert",
    "saving": "Wird gespeichert…",
    "slotColumn": "Vorgeschlagene Zeit",
    "summary": "Ja (vielleicht)",
    "timesNote": "Zeiten werden in deiner Zeitzone angezeigt",
    "unanswered": "Keine Antwort",
    "yes": "Ja",
    "yourResponse": "Deine Antwort"
  },
  "pt-BR": {
    "editorDisclosure": "Seu nome e suas respostas são visíveis para todos que têm este link. Salvar com o mesmo nome atualiza suas respostas anteriores.",
    "errGeneric": "Algo deu errado. Tente novamente em instantes.",
    "errGone": "Este evento não existe mais. Ele pode ter expirado e sido excluído.",
    "errInvalid": "Sua resposta não pôde ser salva. Verifique seu nome e suas respostas e tente novamente.",
    "errNameRequired": "Digite seu nome para salvar sua resposta.",
    "errTooMany": "Este evento atingiu o número máximo de respostas.",
    "expiresLabel": "As respostas encerram e o evento será excluído em",
    "loadError": "Não foi possível carregar o evento. Tente novamente em instantes.",
    "loading": "Carregando o evento…",
    "maybe": "Talvez",
    "nameLabel": "Seu nome",
    "namePlaceholder": "Visível para todos com o link",
    "no": "Não",
    "noIdBody": "Este link está sem o ID do evento. Peça o link completo ao organizador.",
    "noResponses": "Ainda não há respostas. Adicione a sua abaixo para ser o primeiro.",
    "notFoundBody": "Este evento não existe ou expirou e foi excluído. Verifique se o link está completo ou peça um novo ao organizador.",
    "notFoundTitle": "Evento não encontrado",
    "organizerLabel": "Organizador",
    "respondents": "Respostas",
    "save": "Salvar minha resposta",
    "saved": "Salvo",
    "saving": "Salvando…",
    "slotColumn": "Horário candidato",
    "summary": "Sim (talvez)",
    "timesNote": "Os horários são exibidos no seu fuso horário",
    "unanswered": "Sem resposta",
    "yes": "Sim",
    "yourResponse": "Sua resposta"
  },
  "ko": {
    "editorDisclosure": "이름과 응답은 이 링크를 가진 모든 사람에게 공개됩니다. 같은 이름으로 저장하면 이전 응답이 업데이트됩니다.",
    "errGeneric": "문제가 발생했습니다. 잠시 후 다시 시도해 주세요.",
    "errGone": "이 이벤트는 더 이상 존재하지 않습니다. 만료되어 삭제되었을 수 있습니다.",
    "errInvalid": "응답을 저장할 수 없습니다. 이름과 응답을 확인하고 다시 시도하세요.",
    "errNameRequired": "응답을 저장하려면 이름을 입력하세요.",
    "errTooMany": "이 이벤트는 최대 응답 수에 도달했습니다.",
    "expiresLabel": "응답 마감 및 이벤트 삭제 일시:",
    "loadError": "이벤트를 불러올 수 없습니다. 잠시 후 다시 시도해 주세요.",
    "loading": "이벤트를 불러오는 중…",
    "maybe": "미정",
    "nameLabel": "이름",
    "namePlaceholder": "링크를 가진 모든 사람에게 표시됨",
    "no": "불가능",
    "noIdBody": "이 링크에 이벤트 ID가 없습니다. 주최자에게 전체 링크를 요청하세요.",
    "noResponses": "아직 응답이 없습니다. 아래에서 첫 번째로 응답해 보세요.",
    "notFoundBody": "이 이벤트가 존재하지 않거나, 만료되어 삭제되었습니다. 링크가 완전한지 확인하거나 주최자에게 새 링크를 요청하세요.",
    "notFoundTitle": "이벤트를 찾을 수 없음",
    "organizerLabel": "주최자",
    "respondents": "응답",
    "save": "내 응답 저장",
    "saved": "저장됨",
    "saving": "저장 중…",
    "slotColumn": "후보 시간",
    "summary": "가능 (미정)",
    "timesNote": "시간은 사용자의 시간대로 표시됩니다",
    "unanswered": "미응답",
    "yes": "가능",
    "yourResponse": "내 응답"
  },
  "zh-Hans": {
    "editorDisclosure": "您的姓名和回复对所有拥有此链接的人可见。使用相同姓名保存将更新您之前的回复。",
    "errGeneric": "出现问题。请稍后再试。",
    "errGone": "此活动已不存在。可能已过期并被删除。",
    "errInvalid": "无法保存您的回复。请检查姓名和回复后重试。",
    "errNameRequired": "请输入姓名以保存您的回复。",
    "errTooMany": "此活动已达到最大回复数量。",
    "expiresLabel": "回复截止且活动将于以下日期删除：",
    "loadError": "无法加载活动。请稍后再试。",
    "loading": "正在加载活动…",
    "maybe": "可能",
    "nameLabel": "您的姓名",
    "namePlaceholder": "对所有拥有链接的人可见",
    "no": "不可以",
    "noIdBody": "此链接缺少活动 ID。请向组织者索取完整链接。",
    "noResponses": "尚无回复。在下方添加您的回复，成为第一个。",
    "notFoundBody": "此活动不存在，或已过期并被删除。请确认链接完整，或向组织者索取新链接。",
    "notFoundTitle": "未找到活动",
    "organizerLabel": "组织者",
    "respondents": "回复",
    "save": "保存我的回复",
    "saved": "已保存",
    "saving": "正在保存…",
    "slotColumn": "候选时间",
    "summary": "可以（可能）",
    "timesNote": "时间按您的时区显示",
    "unanswered": "未回复",
    "yes": "可以",
    "yourResponse": "您的回复"
  },
  "zh-Hant": {
    "editorDisclosure": "您的姓名和回覆對所有擁有此連結的人可見。使用相同姓名儲存將更新您先前的回覆。",
    "errGeneric": "發生問題。請稍後再試。",
    "errGone": "此活動已不存在。可能已過期並被刪除。",
    "errInvalid": "無法儲存您的回覆。請檢查姓名和回覆後再試一次。",
    "errNameRequired": "請輸入姓名以儲存您的回覆。",
    "errTooMany": "此活動已達到最大回覆數量。",
    "expiresLabel": "回覆截止且活動將於以下日期刪除：",
    "loadError": "無法載入活動。請稍後再試。",
    "loading": "正在載入活動…",
    "maybe": "可能",
    "nameLabel": "您的姓名",
    "namePlaceholder": "對所有擁有連結的人可見",
    "no": "不可以",
    "noIdBody": "此連結缺少活動 ID。請向主辦人索取完整連結。",
    "noResponses": "尚無回覆。在下方新增您的回覆，成為第一個。",
    "notFoundBody": "此活動不存在，或已過期並被刪除。請確認連結完整，或向主辦人索取新連結。",
    "notFoundTitle": "找不到活動",
    "organizerLabel": "主辦人",
    "respondents": "回覆",
    "save": "儲存我的回覆",
    "saved": "已儲存",
    "saving": "正在儲存…",
    "slotColumn": "候選時間",
    "summary": "可以（可能）",
    "timesNote": "時間依您的時區顯示",
    "unanswered": "未回覆",
    "yes": "可以",
    "yourResponse": "您的回覆"
  },
  "hi": {
    "editorDisclosure": "आपका नाम और आपके जवाब इस लिंक वाले सभी लोगों को दिखाई देते हैं। उसी नाम से सहेजने पर आपके पिछले जवाब अपडेट हो जाएंगे।",
    "errGeneric": "कुछ गलत हो गया। कृपया थोड़ी देर बाद फिर से प्रयास करें।",
    "errGone": "यह इवेंट अब मौजूद नहीं है। हो सकता है कि इसकी समय-सीमा समाप्त हो गई हो और इसे हटा दिया गया हो।",
    "errInvalid": "आपकी प्रतिक्रिया सहेजी नहीं जा सकी। अपना नाम और जवाब जांचें और फिर से प्रयास करें।",
    "errNameRequired": "अपनी प्रतिक्रिया सहेजने के लिए अपना नाम दर्ज करें।",
    "errTooMany": "इस इवेंट में प्रतिक्रियाओं की अधिकतम संख्या पूरी हो गई है।",
    "expiresLabel": "प्रतिक्रियाएं बंद हो जाएंगी और इवेंट इस तारीख को हटा दिया जाएगा",
    "loadError": "इवेंट लोड नहीं हो सका। कृपया थोड़ी देर बाद फिर से प्रयास करें।",
    "loading": "इवेंट लोड हो रहा है…",
    "maybe": "शायद",
    "nameLabel": "आपका नाम",
    "namePlaceholder": "लिंक वाले सभी लोगों को दिखाई देगा",
    "no": "नहीं",
    "noIdBody": "इस लिंक में इवेंट ID गायब है। आयोजक से पूरा लिंक मांगें।",
    "noResponses": "अभी तक कोई प्रतिक्रिया नहीं है। सबसे पहले बनने के लिए नीचे अपनी प्रतिक्रिया जोड़ें।",
    "notFoundBody": "यह इवेंट मौजूद नहीं है, या इसकी समय-सीमा समाप्त हो गई है और इसे हटा दिया गया है। जांचें कि लिंक पूरा है, या आयोजक से नया लिंक मांगें।",
    "notFoundTitle": "इवेंट नहीं मिला",
    "organizerLabel": "आयोजक",
    "respondents": "प्रतिक्रियाएं",
    "save": "मेरी प्रतिक्रिया सहेजें",
    "saved": "सहेजा गया",
    "saving": "सहेजा जा रहा है…",
    "slotColumn": "प्रस्तावित समय",
    "summary": "हां (शायद)",
    "timesNote": "समय आपके समय क्षेत्र में दिखाए गए हैं",
    "unanswered": "कोई जवाब नहीं",
    "yes": "हां",
    "yourResponse": "आपकी प्रतिक्रिया"
  },
  "ar": {
    "editorDisclosure": "اسمك وردودك مرئية لكل من لديه هذا الرابط. الحفظ بنفس الاسم يحدّث ردودك السابقة.",
    "errGeneric": "حدث خطأ ما. يرجى المحاولة مرة أخرى بعد قليل.",
    "errGone": "لم يعد هذا الحدث موجودًا. ربما انتهت صلاحيته وتم حذفه.",
    "errInvalid": "تعذّر حفظ ردك. تحقق من اسمك وردودك وحاول مرة أخرى.",
    "errNameRequired": "أدخل اسمك لحفظ ردك.",
    "errTooMany": "وصل هذا الحدث إلى الحد الأقصى لعدد الردود.",
    "expiresLabel": "تُغلق الردود ويُحذف الحدث في",
    "loadError": "تعذّر تحميل الحدث. يرجى المحاولة مرة أخرى بعد قليل.",
    "loading": "جارٍ تحميل الحدث…",
    "maybe": "ربما",
    "nameLabel": "اسمك",
    "namePlaceholder": "يظهر لكل من لديه الرابط",
    "no": "لا",
    "noIdBody": "ينقص هذا الرابط معرّف الحدث. اطلب الرابط الكامل من المنظم.",
    "noResponses": "لا توجد ردود بعد. أضف ردك أدناه لتكون الأول.",
    "notFoundBody": "هذا الحدث غير موجود، أو انتهت صلاحيته وتم حذفه. تحقق من اكتمال الرابط، أو اطلب رابطًا جديدًا من المنظم.",
    "notFoundTitle": "الحدث غير موجود",
    "organizerLabel": "المنظم",
    "respondents": "الردود",
    "save": "حفظ ردي",
    "saved": "تم الحفظ",
    "saving": "جارٍ الحفظ…",
    "slotColumn": "الوقت المقترح",
    "summary": "نعم (ربما)",
    "timesNote": "تُعرض الأوقات حسب منطقتك الزمنية",
    "unanswered": "بدون رد",
    "yes": "نعم",
    "yourResponse": "ردك"
  },
  "id": {
    "editorDisclosure": "Nama dan jawaban Anda terlihat oleh semua orang yang memiliki tautan ini. Menyimpan dengan nama yang sama akan memperbarui jawaban Anda sebelumnya.",
    "errGeneric": "Terjadi kesalahan. Silakan coba lagi sebentar lagi.",
    "errGone": "Acara ini sudah tidak ada. Mungkin telah kedaluwarsa dan dihapus.",
    "errInvalid": "Tanggapan Anda tidak dapat disimpan. Periksa nama dan jawaban Anda, lalu coba lagi.",
    "errNameRequired": "Masukkan nama Anda untuk menyimpan tanggapan.",
    "errTooMany": "Acara ini telah mencapai jumlah tanggapan maksimum.",
    "expiresLabel": "Tanggapan ditutup dan acara dihapus pada",
    "loadError": "Acara tidak dapat dimuat. Silakan coba lagi sebentar lagi.",
    "loading": "Memuat acara…",
    "maybe": "Mungkin",
    "nameLabel": "Nama Anda",
    "namePlaceholder": "Terlihat oleh semua orang yang memiliki tautan",
    "no": "Tidak",
    "noIdBody": "Tautan ini tidak memiliki ID acara. Minta tautan lengkap kepada penyelenggara.",
    "noResponses": "Belum ada tanggapan. Tambahkan tanggapan Anda di bawah untuk menjadi yang pertama.",
    "notFoundBody": "Acara ini tidak ada, atau telah kedaluwarsa dan dihapus. Periksa apakah tautan sudah lengkap, atau minta tautan baru kepada penyelenggara.",
    "notFoundTitle": "Acara tidak ditemukan",
    "organizerLabel": "Penyelenggara",
    "respondents": "Tanggapan",
    "save": "Simpan tanggapan saya",
    "saved": "Tersimpan",
    "saving": "Menyimpan…",
    "slotColumn": "Waktu kandidat",
    "summary": "Ya (mungkin)",
    "timesNote": "Waktu ditampilkan dalam zona waktu Anda",
    "unanswered": "Belum menjawab",
    "yes": "Ya",
    "yourResponse": "Tanggapan Anda"
  }
} as const;

/** Display symbol per mark value, per locale. Missing key = unanswered. */
const SYMBOLS: Partial<Record<Locale, Record<number, string>>> = {
  en: { 2: "✓", 1: "△", 0: "✕" },
  ja: { 2: "○", 1: "△", 0: "✕" },
};

type LoadState =
  | { kind: "loading" }
  | { kind: "notfound"; noId: boolean }
  | { kind: "error" }
  | { kind: "loaded"; event: ScheduleEvent };

export default function EventView({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const symbols = SYMBOLS[locale] ?? SYMBOLS.en!;
  const [state, setState] = useState<LoadState>({ kind: "loading" });
  const [eventId, setEventId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [myMarks, setMyMarks] = useState<Record<number, number>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const loadedForName = useRef<string | null>(null);

  const slotFormatter = new Intl.DateTimeFormat(localeTag(locale), {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const dateFormatter = new Intl.DateTimeFormat(localeTag(locale), { dateStyle: "long" });

  /** Load an existing response's marks into the editor when the name matches. */
  const adoptMarksForName = (candidate: string, event: ScheduleEvent) => {
    const trimmed = candidate.trim();
    if (trimmed === "" || loadedForName.current === trimmed) return;
    const existing = event.responses.find((r) => r.name === trimmed);
    if (!existing) return;
    const next: Record<number, number> = {};
    for (const [key, value] of Object.entries(existing.marks)) {
      const idx = Number(key);
      if (Number.isInteger(idx) && (value === 0 || value === 1 || value === 2)) {
        next[idx] = value;
      }
    }
    setMyMarks(next);
    loadedForName.current = trimmed;
  };

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    if (!id) {
      setState({ kind: "notfound", noId: true });
      return;
    }
    setEventId(id);
    let storedName = "";
    try {
      storedName = localStorage.getItem(NAME_STORAGE_KEY) ?? "";
    } catch {
      // Storage unavailable: the name simply starts empty.
    }
    if (storedName !== "") setName(storedName);
    let cancelled = false;
    fetchEvent(id)
      .then((event) => {
        if (cancelled) return;
        setState({ kind: "loaded", event });
        if (storedName !== "") adoptMarksForName(storedName, event);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        if (e instanceof ApiError && e.status === 404) {
          setState({ kind: "notfound", noId: false });
        } else {
          setState({ kind: "error" });
        }
      });
    return () => {
      cancelled = true;
    };
    // adoptMarksForName is stable enough for this one-shot load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cycleMark = (slotIndex: number) => {
    setSaved(false);
    setSaveError(null);
    setMyMarks((prev) => {
      const next = { ...prev };
      const current = next[slotIndex];
      if (current === undefined) next[slotIndex] = 2;
      else if (current === 2) next[slotIndex] = 1;
      else if (current === 1) next[slotIndex] = 0;
      else delete next[slotIndex];
      return next;
    });
  };

  const markLabel = (value: number | undefined): string => {
    if (value === 2) return s.yes;
    if (value === 1) return s.maybe;
    if (value === 0) return s.no;
    return s.unanswered;
  };

  const handleSave = async () => {
    if (state.kind !== "loaded" || !eventId) return;
    setSaveError(null);
    const trimmed = name.trim();
    if (trimmed === "") {
      setSaveError(s.errNameRequired);
      return;
    }
    const marks: Record<string, number> = {};
    for (const [key, value] of Object.entries(myMarks)) {
      marks[key] = value;
    }
    setSaving(true);
    try {
      await respondToEvent(eventId, trimmed, marks);
      try {
        localStorage.setItem(NAME_STORAGE_KEY, trimmed);
      } catch {
        // Storage unavailable: the name just won't be prefilled next time.
      }
      loadedForName.current = trimmed;
      const fresh = await fetchEvent(eventId);
      setState({ kind: "loaded", event: fresh });
      setSaved(true);
    } catch (e) {
      if (e instanceof ApiError && e.status === 400) setSaveError(s.errInvalid);
      else if (e instanceof ApiError && e.status === 404) setSaveError(s.errGone);
      else if (e instanceof ApiError && e.status === 429) setSaveError(s.errTooMany);
      else setSaveError(s.errGeneric);
    } finally {
      setSaving(false);
    }
  };

  if (state.kind === "loading") {
    return (
      <p className="yt-muted" role="status">
        {s.loading}
      </p>
    );
  }

  if (state.kind === "notfound") {
    return (
      <div>
        <p style={{ fontWeight: 600, fontSize: "1.05rem", margin: "0 0 8px" }}>{s.notFoundTitle}</p>
        <p className="yt-muted" style={{ margin: 0 }}>
          {state.noId ? s.noIdBody : s.notFoundBody}
        </p>
      </div>
    );
  }

  if (state.kind === "error") {
    return (
      <p className="yt-error" role="alert" style={{ margin: 0 }}>
        {s.loadError}
      </p>
    );
  }

  const event = state.event;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const yesCounts = event.slots.map((_, i) =>
    event.responses.reduce((acc, r) => acc + (r.marks[String(i)] === 2 ? 1 : 0), 0),
  );
  const maybeCounts = event.slots.map((_, i) =>
    event.responses.reduce((acc, r) => acc + (r.marks[String(i)] === 1 ? 1 : 0), 0),
  );
  const bestYes = Math.max(0, ...yesCounts);

  return (
    <div>
      <p style={{ fontWeight: 700, fontSize: "1.3rem", margin: "0 0 4px" }}>{event.title}</p>
      {event.organizerName && (
        <p className="yt-muted" style={{ margin: "0 0 2px" }}>
          {s.organizerLabel}: {event.organizerName}
        </p>
      )}
      <p className="yt-muted" style={{ margin: "0 0 2px", fontSize: "0.9rem" }}>
        {s.expiresLabel} {dateFormatter.format(new Date(event.expiresAt))}
      </p>
      <p className="yt-muted" style={{ margin: "0 0 14px", fontSize: "0.9rem" }}>
        {s.timesNote}: {tz}
      </p>

      <p className="yt-label" style={{ marginTop: 0 }}>
        {s.respondents}
      </p>
      {event.responses.length === 0 ? (
        <p className="yt-muted" style={{ margin: "0 0 8px" }}>
          {s.noResponses}
        </p>
      ) : (
        <div style={{ overflowX: "auto", marginBottom: "8px" }}>
          <table className="yt-table">
            <thead>
              <tr>
                <th scope="col">{s.slotColumn}</th>
                {event.responses.map((r) => (
                  <th key={r.name} scope="col" style={{ textAlign: "center" }}>
                    {r.name}
                  </th>
                ))}
                <th scope="col" style={{ textAlign: "center" }}>
                  {s.summary}
                </th>
              </tr>
            </thead>
            <tbody>
              {event.slots.map((slot, i) => {
                const isBest = bestYes > 0 && yesCounts[i] === bestYes;
                return (
                  <tr
                    key={slot + i}
                    style={isBest ? { background: "var(--yt-accent-soft)" } : undefined}
                  >
                    <th scope="row" style={{ fontWeight: 500, whiteSpace: "nowrap" }}>
                      {slotFormatter.format(new Date(slot))}
                    </th>
                    {event.responses.map((r) => {
                      const v = r.marks[String(i)];
                      return (
                        <td
                          key={r.name}
                          style={{ textAlign: "center" }}
                          aria-label={markLabel(v)}
                        >
                          {v === undefined ? (
                            <span className="yt-muted">–</span>
                          ) : (
                            symbols[v]
                          )}
                        </td>
                      );
                    })}
                    <td style={{ textAlign: "center", fontWeight: 600 }}>
                      {yesCounts[i]} ({maybeCounts[i]})
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="yt-muted" style={{ margin: "0 0 4px", fontSize: "0.85rem" }}>
        {symbols[2]} = {s.yes} · {symbols[1]} = {s.maybe} · {symbols[0]} = {s.no} · – ={" "}
        {s.unanswered}
      </p>

      <p className="yt-label">{s.yourResponse}</p>
      <p className="yt-muted" style={{ margin: "0 0 10px", fontSize: "0.9rem" }}>
        {s.editorDisclosure}
      </p>
      <label className="yt-label" htmlFor="yt-sv-name" style={{ marginTop: 0 }}>
        {s.nameLabel}
      </label>
      <input
        id="yt-sv-name"
        className="yt-input"
        type="text"
        value={name}
        maxLength={MAX_NAME}
        placeholder={s.namePlaceholder}
        autoComplete="off"
        onChange={(e) => {
          setName(e.target.value);
          setSaved(false);
        }}
        onBlur={() => adoptMarksForName(name, event)}
        style={{ maxWidth: "320px" }}
      />

      <div style={{ marginTop: "12px" }}>
        {event.slots.map((slot, i) => {
          const value = myMarks[i];
          return (
            <div
              key={slot + i}
              className="yt-row"
              style={{ flexWrap: "nowrap", marginTop: i === 0 ? 0 : "8px" }}
            >
              <span style={{ flex: 1, minWidth: 0 }}>{slotFormatter.format(new Date(slot))}</span>
              <button
                type="button"
                className="yt-btn"
                onClick={() => cycleMark(i)}
                aria-label={`${slotFormatter.format(new Date(slot))}: ${markLabel(value)}`}
                style={{
                  flexShrink: 0,
                  minWidth: "150px",
                  justifyContent: "center",
                  ...(value === 2
                    ? { borderColor: "var(--yt-success)", color: "var(--yt-success)" }
                    : value === 0
                      ? { borderColor: "var(--yt-danger)", color: "var(--yt-danger)" }
                      : {}),
                }}
              >
                {value === undefined ? "–" : symbols[value]} {markLabel(value)}
              </button>
            </div>
          );
        })}
      </div>

      {saveError && (
        <p className="yt-error" role="alert" style={{ margin: "12px 0 0" }}>
          {saveError}
        </p>
      )}

      <div className="yt-row" style={{ marginTop: "16px" }}>
        <button
          type="button"
          className="yt-btn yt-btn-primary"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? s.saving : s.save}
        </button>
        {saved && (
          <span role="status" style={{ fontSize: "0.9rem", color: "var(--yt-success)" }}>
            {s.saved}
          </span>
        )}
      </div>
    </div>
  );
}
