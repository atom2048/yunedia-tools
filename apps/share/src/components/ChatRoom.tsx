import { useEffect, useRef, useState } from "react";
import { createTranslator, localeTag, type Locale } from "@yunedia/i18n";
import {
  CLOSE,
  codeFromUrl,
  connectRoomWithReconnect,
  createRoom,
  expiryDate,
  roomLink,
  sanitizeCode,
  sendChatMessage,
  type RoomSession,
  type ServerMessage,
} from "../lib/live";
import { copyText } from "../lib/clipboard";

interface Props {
  locale: Locale;
}

const STR = {
  en: {
    disclosureTitle: "Read this before joining",
    disclosures: [
      "Messages are relayed through the server and are NOT end-to-end encrypted. The server can read them, so do not share sensitive information.",
      "There are no accounts. Your display name is just a label inside this room, and anyone with the room code can join and read the conversation.",
      "Messages are stored by the relay server only until the room expires (the last 100 are shown to people who join) and are deleted when the room expires.",
    ],
    nameLabel: "Display name",
    namePlaceholder: "e.g. Alex",
    ttlLabel: "Room lifetime",
    ttl30: "30 minutes",
    ttl120: "2 hours",
    ttl1440: "24 hours",
    create: "Create a room",
    creating: "Creating room…",
    orJoin: "or join with a code",
    codeLabel: "Room code",
    codePlaceholder: "e.g. AB3DE7GHJK",
    join: "Join room",
    needName: "Enter a display name first.",
    yourCode: "Room code",
    copyLink: "Copy invite link",
    copied: "Copied",
    expires: "Expires",
    people: "people in the room",
    connecting: "Connecting…",
    connected: "Connected",
    closed: "Disconnected",
    leave: "Leave room",
    historyDivider: "Messages from before you joined",
    inputPlaceholder: "Type a message (max 2,000 characters)",
    send: "Send",
    empty: "No messages yet. Say hello.",
    you: "You",
    errCreate: "The room could not be created. Check your connection and try again.",
    errExpired: "This room has expired. Create a new room to continue.",
    errGone: "This room does not exist (yet). Check the code and try again.",
    errRate: "You were disconnected for sending messages too fast.",
    errFailed: "The connection failed. Check your network and try again.",
    errServer: "The server reported an error:",
    note: "Rooms hold at most 20 people. Sending is limited to 30 messages per minute per connection; the server closes connections that exceed it.",
  },
  ja: {
    disclosureTitle: "参加前に必ずお読みください",
    disclosures: [
      "メッセージはサーバーが中継し、エンドツーエンド暗号化されていません。サーバー側で内容を読むことができるため、機密情報は共有しないでください。",
      "アカウントはありません。表示名はこのルーム内だけのラベルで、ルームコードを知っている人は誰でも参加して会話を読むことができます。",
      "メッセージは中継サーバーに、ルームの期限が切れるまでの間のみ保持され（参加時には直近100件が表示されます）、ルームの期限切れとともに削除されます。",
    ],
    nameLabel: "表示名",
    namePlaceholder: "例: Alex",
    ttlLabel: "ルームの有効期間",
    ttl30: "30分",
    ttl120: "2時間",
    ttl1440: "24時間",
    create: "ルームを作成",
    creating: "ルームを作成中…",
    orJoin: "またはコードで参加",
    codeLabel: "ルームコード",
    codePlaceholder: "例: AB3DE7GHJK",
    join: "ルームに参加",
    needName: "先に表示名を入力してください。",
    yourCode: "ルームコード",
    copyLink: "招待リンクをコピー",
    copied: "コピー済み",
    expires: "有効期限",
    people: "人が参加中",
    connecting: "接続中…",
    connected: "接続済み",
    closed: "切断されました",
    leave: "ルームを退出",
    historyDivider: "参加前のメッセージ",
    inputPlaceholder: "メッセージを入力（最大2,000文字）",
    send: "送信",
    empty: "まだメッセージはありません。挨拶してみましょう。",
    you: "あなた",
    errCreate: "ルームを作成できませんでした。接続を確認して再度お試しください。",
    errExpired: "このルームは期限切れです。続けるには新しいルームを作成してください。",
    errGone: "このルームは存在しません。コードを確認して再度お試しください。",
    errRate: "メッセージの送信が速すぎるため切断されました。",
    errFailed: "接続に失敗しました。ネットワークを確認して再度お試しください。",
    errServer: "サーバーからエラーが返されました:",
    note: "ルームの上限は20人です。送信は1接続あたり毎分30件までに制限され、超えた接続はサーバーが切断します。",
  },
  es: {
    disclosureTitle: "Lee esto antes de unirte",
    disclosures: [
      "Los mensajes se transmiten a través del servidor y NO están cifrados de extremo a extremo. El servidor puede leerlos, así que no compartas información sensible.",
      "No hay cuentas. Tu nombre visible es solo una etiqueta dentro de esta sala, y cualquiera que tenga el código de la sala puede unirse y leer la conversación.",
      "Los mensajes se almacenan en el servidor de retransmisión solo hasta que la sala vence (los últimos 100 se muestran a quienes se unen) y se eliminan cuando la sala vence.",
    ],
    nameLabel: "Nombre visible",
    namePlaceholder: "ej.: Alex",
    ttlLabel: "Duración de la sala",
    ttl30: "30 minutos",
    ttl120: "2 horas",
    ttl1440: "24 horas",
    create: "Crear una sala",
    creating: "Creando la sala…",
    orJoin: "o únete con un código",
    codeLabel: "Código de sala",
    codePlaceholder: "ej.: AB3DE7GHJK",
    join: "Unirse a la sala",
    needName: "Primero introduce un nombre visible.",
    yourCode: "Código de sala",
    copyLink: "Copiar enlace de invitación",
    copied: "Copiado",
    expires: "Vence",
    people: "personas en la sala",
    connecting: "Conectando…",
    connected: "Conectado",
    closed: "Desconectado",
    leave: "Salir de la sala",
    historyDivider: "Mensajes anteriores a tu llegada",
    inputPlaceholder: "Escribe un mensaje (máx. 2.000 caracteres)",
    send: "Enviar",
    empty: "Aún no hay mensajes. Saluda.",
    you: "Tú",
    errCreate: "No se pudo crear la sala. Comprueba tu conexión e inténtalo de nuevo.",
    errExpired: "Esta sala ha vencido. Crea una nueva para continuar.",
    errGone: "Esta sala no existe (todavía). Comprueba el código e inténtalo de nuevo.",
    errRate: "Te desconectaron por enviar mensajes demasiado rápido.",
    errFailed: "La conexión falló. Comprueba tu red e inténtalo de nuevo.",
    errServer: "El servidor informó de un error:",
    note: "Las salas admiten un máximo de 20 personas. El envío está limitado a 30 mensajes por minuto y por conexión; el servidor cierra las conexiones que lo superan.",
  },
  fr: {
    disclosureTitle: "À lire avant de rejoindre",
    disclosures: [
      "Les messages sont relayés par le serveur et ne sont PAS chiffrés de bout en bout. Le serveur peut les lire, alors ne partagez aucune information sensible.",
      "Il n'y a pas de comptes. Votre nom affiché n'est qu'une étiquette dans cette salle, et toute personne disposant du code de la salle peut la rejoindre et lire la conversation.",
      "Les messages sont stockés par le serveur relais uniquement jusqu'à l'expiration de la salle (les 100 derniers sont affichés aux personnes qui rejoignent) et sont supprimés à l'expiration de la salle.",
    ],
    nameLabel: "Nom affiché",
    namePlaceholder: "ex. : Alex",
    ttlLabel: "Durée de vie de la salle",
    ttl30: "30 minutes",
    ttl120: "2 heures",
    ttl1440: "24 heures",
    create: "Créer une salle",
    creating: "Création de la salle…",
    orJoin: "ou rejoignez avec un code",
    codeLabel: "Code de la salle",
    codePlaceholder: "ex. : AB3DE7GHJK",
    join: "Rejoindre la salle",
    needName: "Saisissez d'abord un nom affiché.",
    yourCode: "Code de la salle",
    copyLink: "Copier le lien d'invitation",
    copied: "Copié",
    expires: "Expire",
    people: "personnes dans la salle",
    connecting: "Connexion…",
    connected: "Connecté",
    closed: "Déconnecté",
    leave: "Quitter la salle",
    historyDivider: "Messages envoyés avant votre arrivée",
    inputPlaceholder: "Saisissez un message (2 000 caractères max.)",
    send: "Envoyer",
    empty: "Aucun message pour le moment. Dites bonjour.",
    you: "Vous",
    errCreate: "La salle n'a pas pu être créée. Vérifiez votre connexion et réessayez.",
    errExpired: "Cette salle a expiré. Créez-en une nouvelle pour continuer.",
    errGone: "Cette salle n'existe pas (encore). Vérifiez le code et réessayez.",
    errRate: "Vous avez été déconnecté pour avoir envoyé des messages trop vite.",
    errFailed: "La connexion a échoué. Vérifiez votre réseau et réessayez.",
    errServer: "Le serveur a signalé une erreur :",
    note: "Les salles accueillent au maximum 20 personnes. L'envoi est limité à 30 messages par minute et par connexion ; le serveur ferme les connexions qui dépassent cette limite.",
  },
  de: {
    disclosureTitle: "Bitte vor dem Beitreten lesen",
    disclosures: [
      "Nachrichten werden über den Server weitergeleitet und sind NICHT Ende-zu-Ende-verschlüsselt. Der Server kann sie lesen — geben Sie daher keine vertraulichen Informationen weiter.",
      "Es gibt keine Konten. Ihr Anzeigename ist nur eine Bezeichnung innerhalb dieses Raums, und jeder mit dem Raumcode kann beitreten und die Unterhaltung lesen.",
      "Nachrichten werden vom Weiterleitungsserver nur bis zum Ablauf des Raums gespeichert (Beitretenden werden die letzten 100 angezeigt) und beim Ablauf des Raums gelöscht.",
    ],
    nameLabel: "Anzeigename",
    namePlaceholder: "z. B. Alex",
    ttlLabel: "Raumdauer",
    ttl30: "30 Minuten",
    ttl120: "2 Stunden",
    ttl1440: "24 Stunden",
    create: "Raum erstellen",
    creating: "Raum wird erstellt…",
    orJoin: "oder mit einem Code beitreten",
    codeLabel: "Raumcode",
    codePlaceholder: "z. B. AB3DE7GHJK",
    join: "Raum beitreten",
    needName: "Geben Sie zuerst einen Anzeigenamen ein.",
    yourCode: "Raumcode",
    copyLink: "Einladungslink kopieren",
    copied: "Kopiert",
    expires: "Läuft ab",
    people: "Personen im Raum",
    connecting: "Verbindung wird aufgebaut…",
    connected: "Verbunden",
    closed: "Getrennt",
    leave: "Raum verlassen",
    historyDivider: "Nachrichten von vor Ihrem Beitritt",
    inputPlaceholder: "Nachricht eingeben (max. 2.000 Zeichen)",
    send: "Senden",
    empty: "Noch keine Nachrichten. Sagen Sie Hallo.",
    you: "Sie",
    errCreate: "Der Raum konnte nicht erstellt werden. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.",
    errExpired: "Dieser Raum ist abgelaufen. Erstellen Sie einen neuen, um fortzufahren.",
    errGone: "Dieser Raum existiert (noch) nicht. Prüfen Sie den Code und versuchen Sie es erneut.",
    errRate: "Sie wurden getrennt, weil Sie Nachrichten zu schnell gesendet haben.",
    errFailed: "Die Verbindung ist fehlgeschlagen. Prüfen Sie Ihr Netzwerk und versuchen Sie es erneut.",
    errServer: "Der Server hat einen Fehler gemeldet:",
    note: "Räume fassen höchstens 20 Personen. Das Senden ist auf 30 Nachrichten pro Minute und Verbindung begrenzt; der Server schließt Verbindungen, die dies überschreiten.",
  },
  "pt-BR": {
    disclosureTitle: "Leia isto antes de entrar",
    disclosures: [
      "As mensagens são retransmitidas pelo servidor e NÃO têm criptografia de ponta a ponta. O servidor pode lê-las, portanto não compartilhe informações sensíveis.",
      "Não há contas. Seu nome de exibição é apenas um rótulo dentro desta sala, e qualquer pessoa com o código da sala pode entrar e ler a conversa.",
      "As mensagens são armazenadas pelo servidor de retransmissão apenas até a sala expirar (as últimas 100 são exibidas para quem entra) e são excluídas quando a sala expira.",
    ],
    nameLabel: "Nome de exibição",
    namePlaceholder: "ex.: Alex",
    ttlLabel: "Duração da sala",
    ttl30: "30 minutos",
    ttl120: "2 horas",
    ttl1440: "24 horas",
    create: "Criar uma sala",
    creating: "Criando a sala…",
    orJoin: "ou entre com um código",
    codeLabel: "Código da sala",
    codePlaceholder: "ex.: AB3DE7GHJK",
    join: "Entrar na sala",
    needName: "Digite primeiro um nome de exibição.",
    yourCode: "Código da sala",
    copyLink: "Copiar link de convite",
    copied: "Copiado",
    expires: "Expira",
    people: "pessoas na sala",
    connecting: "Conectando…",
    connected: "Conectado",
    closed: "Desconectado",
    leave: "Sair da sala",
    historyDivider: "Mensagens de antes da sua entrada",
    inputPlaceholder: "Digite uma mensagem (máx. 2.000 caracteres)",
    send: "Enviar",
    empty: "Ainda não há mensagens. Diga olá.",
    you: "Você",
    errCreate: "Não foi possível criar a sala. Verifique sua conexão e tente novamente.",
    errExpired: "Esta sala expirou. Crie uma nova para continuar.",
    errGone: "Esta sala (ainda) não existe. Verifique o código e tente novamente.",
    errRate: "Você foi desconectado por enviar mensagens rápido demais.",
    errFailed: "A conexão falhou. Verifique sua rede e tente novamente.",
    errServer: "O servidor relatou um erro:",
    note: "As salas comportam no máximo 20 pessoas. O envio é limitado a 30 mensagens por minuto por conexão; o servidor encerra as conexões que excedem esse limite.",
  },
  ko: {
    disclosureTitle: "참여하기 전에 꼭 읽어 주세요",
    disclosures: [
      "메시지는 서버를 통해 중계되며 종단간 암호화가 적용되지 않습니다. 서버에서 내용을 읽을 수 있으므로 민감한 정보는 공유하지 마세요.",
      "계정은 없습니다. 표시 이름은 이 방 안에서만 쓰이는 라벨이며, 방 코드를 가진 누구나 참여해 대화를 읽을 수 있습니다.",
      "메시지는 중계 서버에 방이 만료될 때까지만 저장되며(참여 시 최근 100개가 표시됩니다), 방이 만료되면 삭제됩니다.",
    ],
    nameLabel: "표시 이름",
    namePlaceholder: "예: Alex",
    ttlLabel: "방 유지 시간",
    ttl30: "30분",
    ttl120: "2시간",
    ttl1440: "24시간",
    create: "방 만들기",
    creating: "방 만드는 중…",
    orJoin: "또는 코드로 참여",
    codeLabel: "방 코드",
    codePlaceholder: "예: AB3DE7GHJK",
    join: "방 참여",
    needName: "먼저 표시 이름을 입력하세요.",
    yourCode: "방 코드",
    copyLink: "초대 링크 복사",
    copied: "복사됨",
    expires: "만료",
    people: "명이 참여 중",
    connecting: "연결 중…",
    connected: "연결됨",
    closed: "연결 끊김",
    leave: "방 나가기",
    historyDivider: "참여하기 전의 메시지",
    inputPlaceholder: "메시지 입력 (최대 2,000자)",
    send: "보내기",
    empty: "아직 메시지가 없습니다. 인사해 보세요.",
    you: "나",
    errCreate: "방을 만들 수 없었습니다. 연결을 확인하고 다시 시도하세요.",
    errExpired: "이 방은 만료되었습니다. 계속하려면 새 방을 만드세요.",
    errGone: "이 방은 (아직) 존재하지 않습니다. 코드를 확인하고 다시 시도하세요.",
    errRate: "메시지를 너무 빠르게 보내 연결이 끊겼습니다.",
    errFailed: "연결에 실패했습니다. 네트워크를 확인하고 다시 시도하세요.",
    errServer: "서버에서 오류가 보고되었습니다:",
    note: "방에는 최대 20명까지 참여할 수 있습니다. 전송은 연결당 분당 30개로 제한되며, 이를 초과한 연결은 서버가 종료합니다.",
  },
  "zh-Hans": {
    disclosureTitle: "加入前请先阅读",
    disclosures: [
      "消息经服务器中继，未进行端到端加密。服务器可以读取消息内容，因此请勿分享敏感信息。",
      "没有账户。你的显示名称只是房间内的一个标签，任何拥有房间代码的人都可以加入并阅读对话。",
      "消息仅由中继服务器保存至房间过期为止（加入时会显示最近 100 条），房间过期后即被删除。",
    ],
    nameLabel: "显示名称",
    namePlaceholder: "例如 Alex",
    ttlLabel: "房间有效期",
    ttl30: "30 分钟",
    ttl120: "2 小时",
    ttl1440: "24 小时",
    create: "创建房间",
    creating: "正在创建房间…",
    orJoin: "或使用代码加入",
    codeLabel: "房间代码",
    codePlaceholder: "例如 AB3DE7GHJK",
    join: "加入房间",
    needName: "请先输入显示名称。",
    yourCode: "房间代码",
    copyLink: "复制邀请链接",
    copied: "已复制",
    expires: "到期时间",
    people: "人在房间中",
    connecting: "正在连接…",
    connected: "已连接",
    closed: "已断开",
    leave: "离开房间",
    historyDivider: "你加入之前的消息",
    inputPlaceholder: "输入消息（最多 2,000 个字符）",
    send: "发送",
    empty: "还没有消息。打个招呼吧。",
    you: "你",
    errCreate: "无法创建房间。请检查你的连接后重试。",
    errExpired: "此房间已过期。请创建新房间以继续。",
    errGone: "此房间（尚）不存在。请检查代码后重试。",
    errRate: "由于发送消息过快，你已被断开连接。",
    errFailed: "连接失败。请检查你的网络后重试。",
    errServer: "服务器报告了错误：",
    note: "每个房间最多容纳 20 人。每个连接每分钟最多发送 30 条消息；超出的连接会被服务器关闭。",
  },
  "zh-Hant": {
    disclosureTitle: "加入前請先閱讀",
    disclosures: [
      "訊息經伺服器中繼，未進行端到端加密。伺服器可以讀取訊息內容，因此請勿分享敏感資訊。",
      "沒有帳戶。你的顯示名稱只是房間內的一個標籤，任何擁有房間代碼的人都可以加入並閱讀對話。",
      "訊息僅由中繼伺服器保存至房間過期為止（加入時會顯示最近 100 則），房間過期後即被刪除。",
    ],
    nameLabel: "顯示名稱",
    namePlaceholder: "例如 Alex",
    ttlLabel: "房間有效期",
    ttl30: "30 分鐘",
    ttl120: "2 小時",
    ttl1440: "24 小時",
    create: "建立房間",
    creating: "正在建立房間…",
    orJoin: "或使用代碼加入",
    codeLabel: "房間代碼",
    codePlaceholder: "例如 AB3DE7GHJK",
    join: "加入房間",
    needName: "請先輸入顯示名稱。",
    yourCode: "房間代碼",
    copyLink: "複製邀請連結",
    copied: "已複製",
    expires: "到期時間",
    people: "人在房間中",
    connecting: "正在連線…",
    connected: "已連線",
    closed: "已中斷",
    leave: "離開房間",
    historyDivider: "你加入之前的訊息",
    inputPlaceholder: "輸入訊息（最多 2,000 個字元）",
    send: "傳送",
    empty: "還沒有訊息。打個招呼吧。",
    you: "你",
    errCreate: "無法建立房間。請檢查你的連線後重試。",
    errExpired: "此房間已過期。請建立新房間以繼續。",
    errGone: "此房間（尚）不存在。請檢查代碼後重試。",
    errRate: "由於傳送訊息過快，你已被中斷連線。",
    errFailed: "連線失敗。請檢查你的網路後重試。",
    errServer: "伺服器回報了錯誤：",
    note: "每個房間最多容納 20 人。每個連線每分鐘最多傳送 30 則訊息；超出的連線會被伺服器關閉。",
  },
  hi: {
    disclosureTitle: "जुड़ने से पहले यह पढ़ें",
    disclosures: [
      "संदेश सर्वर के माध्यम से भेजे जाते हैं और एंड-टू-एंड एन्क्रिप्टेड नहीं हैं। सर्वर उन्हें पढ़ सकता है, इसलिए संवेदनशील जानकारी साझा न करें।",
      "कोई खाते नहीं हैं। आपका प्रदर्शन नाम इस रूम के अंदर केवल एक लेबल है, और रूम कोड वाला कोई भी व्यक्ति जुड़कर बातचीत पढ़ सकता है।",
      "संदेश रिले सर्वर पर केवल रूम की समय-सीमा समाप्त होने तक संग्रहीत रहते हैं (जुड़ने वालों को अंतिम 100 दिखाए जाते हैं) और रूम की समय-सीमा समाप्त होने पर हटा दिए जाते हैं।",
    ],
    nameLabel: "प्रदर्शन नाम",
    namePlaceholder: "जैसे Alex",
    ttlLabel: "रूम की अवधि",
    ttl30: "30 मिनट",
    ttl120: "2 घंटे",
    ttl1440: "24 घंटे",
    create: "रूम बनाएं",
    creating: "रूम बनाया जा रहा है…",
    orJoin: "या कोड से जुड़ें",
    codeLabel: "रूम कोड",
    codePlaceholder: "जैसे AB3DE7GHJK",
    join: "रूम में जुड़ें",
    needName: "पहले प्रदर्शन नाम दर्ज करें।",
    yourCode: "रूम कोड",
    copyLink: "आमंत्रण लिंक कॉपी करें",
    copied: "कॉपी हो गया",
    expires: "समाप्ति",
    people: "लोग रूम में हैं",
    connecting: "कनेक्ट हो रहा है…",
    connected: "कनेक्ट हो गया",
    closed: "डिस्कनेक्ट हो गया",
    leave: "रूम छोड़ें",
    historyDivider: "आपके जुड़ने से पहले के संदेश",
    inputPlaceholder: "संदेश लिखें (अधिकतम 2,000 अक्षर)",
    send: "भेजें",
    empty: "अभी कोई संदेश नहीं है। अभिवादन करें।",
    you: "आप",
    errCreate: "रूम नहीं बनाया जा सका। अपना कनेक्शन जांचें और फिर से प्रयास करें।",
    errExpired: "इस रूम की समय-सीमा समाप्त हो गई है। जारी रखने के लिए नया रूम बनाएं।",
    errGone: "यह रूम (अभी) मौजूद नहीं है। कोड जांचें और फिर से प्रयास करें।",
    errRate: "संदेश बहुत तेज़ी से भेजने के कारण आपको डिस्कनेक्ट कर दिया गया।",
    errFailed: "कनेक्शन विफल रहा। अपना नेटवर्क जांचें और फिर से प्रयास करें।",
    errServer: "सर्वर ने त्रुटि बताई:",
    note: "एक रूम में अधिकतम 20 लोग हो सकते हैं। भेजना प्रति कनेक्शन प्रति मिनट 30 संदेशों तक सीमित है; सीमा पार करने वाले कनेक्शन सर्वर बंद कर देता है।",
  },
  ar: {
    disclosureTitle: "اقرأ هذا قبل الانضمام",
    disclosures: [
      "تُرحَّل الرسائل عبر الخادم وليست مشفّرة من الطرف إلى الطرف. يمكن للخادم قراءتها، لذا لا تشارك معلومات حساسة.",
      "لا توجد حسابات. اسم العرض مجرد تصنيف داخل هذه الغرفة، ويمكن لأي شخص لديه رمز الغرفة الانضمام وقراءة المحادثة.",
      "تُحفظ الرسائل لدى خادم الترحيل فقط حتى انتهاء الغرفة (تظهر آخر 100 رسالة للمنضمين) وتُحذف عند انتهاء الغرفة.",
    ],
    nameLabel: "اسم العرض",
    namePlaceholder: "مثال: Alex",
    ttlLabel: "مدة الغرفة",
    ttl30: "30 دقيقة",
    ttl120: "ساعتان",
    ttl1440: "24 ساعة",
    create: "إنشاء غرفة",
    creating: "جارٍ إنشاء الغرفة…",
    orJoin: "أو انضم برمز",
    codeLabel: "رمز الغرفة",
    codePlaceholder: "مثال: AB3DE7GHJK",
    join: "الانضمام إلى الغرفة",
    needName: "أدخل اسم عرض أولًا.",
    yourCode: "رمز الغرفة",
    copyLink: "نسخ رابط الدعوة",
    copied: "تم النسخ",
    expires: "ينتهي",
    people: "أشخاص في الغرفة",
    connecting: "جارٍ الاتصال…",
    connected: "متصل",
    closed: "انقطع الاتصال",
    leave: "مغادرة الغرفة",
    historyDivider: "رسائل من قبل انضمامك",
    inputPlaceholder: "اكتب رسالة (بحد أقصى 2,000 حرف)",
    send: "إرسال",
    empty: "لا توجد رسائل بعد. قل مرحبًا.",
    you: "أنت",
    errCreate: "تعذّر إنشاء الغرفة. تحقق من اتصالك وحاول مرة أخرى.",
    errExpired: "انتهت هذه الغرفة. أنشئ غرفة جديدة للمتابعة.",
    errGone: "هذه الغرفة غير موجودة (بعد). تحقق من الرمز وحاول مرة أخرى.",
    errRate: "انقطع اتصالك بسبب إرسال الرسائل بسرعة كبيرة.",
    errFailed: "فشل الاتصال. تحقق من شبكتك وحاول مرة أخرى.",
    errServer: "أبلغ الخادم عن خطأ:",
    note: "تتسع الغرف لما يصل إلى 20 شخصًا. الإرسال محدود بـ 30 رسالة في الدقيقة لكل اتصال؛ ويغلق الخادم الاتصالات التي تتجاوز ذلك.",
  },
  id: {
    disclosureTitle: "Baca ini sebelum bergabung",
    disclosures: [
      "Pesan diteruskan melalui server dan TIDAK terenkripsi end-to-end. Server dapat membacanya, jadi jangan bagikan informasi sensitif.",
      "Tidak ada akun. Nama tampilan Anda hanyalah label di dalam ruangan ini, dan siapa pun yang memiliki kode ruangan dapat bergabung dan membaca percakapan.",
      "Pesan disimpan oleh server relai hanya sampai ruangan berakhir (100 pesan terakhir ditampilkan kepada orang yang bergabung) dan dihapus saat ruangan berakhir.",
    ],
    nameLabel: "Nama tampilan",
    namePlaceholder: "mis. Alex",
    ttlLabel: "Masa berlaku ruangan",
    ttl30: "30 menit",
    ttl120: "2 jam",
    ttl1440: "24 jam",
    create: "Buat ruangan",
    creating: "Membuat ruangan…",
    orJoin: "atau bergabung dengan kode",
    codeLabel: "Kode ruangan",
    codePlaceholder: "mis. AB3DE7GHJK",
    join: "Gabung ruangan",
    needName: "Masukkan nama tampilan terlebih dahulu.",
    yourCode: "Kode ruangan",
    copyLink: "Salin tautan undangan",
    copied: "Disalin",
    expires: "Berakhir",
    people: "orang di ruangan",
    connecting: "Menghubungkan…",
    connected: "Terhubung",
    closed: "Terputus",
    leave: "Keluar ruangan",
    historyDivider: "Pesan dari sebelum Anda bergabung",
    inputPlaceholder: "Ketik pesan (maks 2.000 karakter)",
    send: "Kirim",
    empty: "Belum ada pesan. Ucapkan halo.",
    you: "Anda",
    errCreate: "Ruangan tidak dapat dibuat. Periksa koneksi Anda dan coba lagi.",
    errExpired: "Ruangan ini telah berakhir. Buat ruangan baru untuk melanjutkan.",
    errGone: "Ruangan ini (belum) ada. Periksa kodenya dan coba lagi.",
    errRate: "Anda diputuskan karena mengirim pesan terlalu cepat.",
    errFailed: "Koneksi gagal. Periksa jaringan Anda dan coba lagi.",
    errServer: "Server melaporkan kesalahan:",
    note: "Ruangan menampung paling banyak 20 orang. Pengiriman dibatasi 30 pesan per menit per koneksi; server menutup koneksi yang melebihinya.",
  },
} as const;

interface DisplayMsg {
  from: string;
  text: string;
  ts: number;
  history: boolean;
  own: boolean;
  /** True once the server's copy (with its authoritative ts) has been seen. */
  confirmed?: boolean;
}

/** Identity of a server-side chat message; the server assigns ts once. */
const msgKey = (from: string, ts: number, text: string): string =>
  `${from}\u0001${ts}\u0001${text}`;

type Phase = "entry" | "room";

export default function ChatRoom({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  const t = createTranslator(locale);
  const [phase, setPhase] = useState<Phase>("entry");
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [ttl, setTtl] = useState(120);
  const [joinCode, setJoinCode] = useState(() => codeFromUrl());
  const [code, setCode] = useState("");
  const [expiresAt, setExpiresAt] = useState<number | string | null>(null);
  const [connected, setConnected] = useState(false);
  const [connState, setConnState] = useState<
    "connecting" | "connected" | "reconnecting" | "closed"
  >("connecting");
  const [reconnectedFlash, setReconnectedFlash] = useState(false);
  const [people, setPeople] = useState(1);
  const [messages, setMessages] = useState<DisplayMsg[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const sessionRef = useRef<RoomSession | null>(null);
  const seenRef = useRef<Set<string>>(new Set());
  const messagesRef = useRef<DisplayMsg[]>([]);
  const expiresAtRef = useRef<number | string | null>(null);
  const reconnectRef = useRef(false);
  const flashTimerRef = useRef(0);
  const joinedRef = useRef(false);
  const closingRef = useRef(false);
  const roleRef = useRef<"host" | "guest">("host");
  const nameRef = useRef("");
  const peersRef = useRef<Set<string>>(new Set());
  const pendingEchoRef = useRef<{ text: string; at: number }[]>([]);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  useEffect(() => {
    return () => {
      closingRef.current = true;
      sessionRef.current?.close();
      sessionRef.current = null;
      wsRef.current = null;
    };
  }, []);

  const errorForClose = (closeCode: number): string => {
    if (closeCode === CLOSE.EXPIRED) return s.errExpired;
    if (closeCode === CLOSE.GONE) return s.errGone;
    if (closeCode === CLOSE.RATE_LIMIT) return s.errRate;
    return s.errFailed;
  };

  const applyMessages = (next: DisplayMsg[]) => {
    messagesRef.current = next;
    setMessages(next);
  };

  const openSocket = (roomCode: string, role: "host" | "guest", displayName: string) => {
    joinedRef.current = false;
    closingRef.current = false;
    roleRef.current = role;
    peersRef.current = new Set();
    nameRef.current = displayName;
    seenRef.current = new Set();
    reconnectRef.current = false;
    applyMessages([]);
    setConnected(false);
    setConnState("connecting");
    setReconnectedFlash(false);
    const session = connectRoomWithReconnect({
      code: roomCode,
      role,
      name: displayName,
      expiresAt: expiresAtRef.current,
      onSocket: (ws) => {
        wsRef.current = ws;
      },
      onMessage: (msg: ServerMessage) => {
        switch (msg.type) {
          case "joined": {
            joinedRef.current = true;
            peersRef.current = new Set(msg.peers.filter((id) => id !== msg.id));
            setPeople(peersRef.current.size + 1);
            setConnected(true);
            setConnState("connected");
            if (reconnectRef.current) {
              reconnectRef.current = false;
              setReconnectedFlash(true);
              window.clearTimeout(flashTimerRef.current);
              flashTimerRef.current = window.setTimeout(
                () => setReconnectedFlash(false),
                3000,
              );
            }
            break;
          }
          case "peer-joined": {
            peersRef.current.add(msg.id);
            setPeople(peersRef.current.size + 1);
            break;
          }
          case "peer-left": {
            peersRef.current.delete(msg.id);
            setPeople(peersRef.current.size + 1);
            break;
          }
          case "history": {
            // The server re-sends the full history on every (re)join, so
            // merge idempotently: a message whose server key was already
            // shown is skipped, and a reconnect never duplicates the log.
            const fresh: DisplayMsg[] = [];
            const next = [...messagesRef.current];
            let changed = false;
            for (const m of msg.messages) {
              const key = msgKey(m.from, m.ts, m.text);
              if (seenRef.current.has(key)) continue;
              seenRef.current.add(key);
              // Our own message sent just before a drop was rendered with
              // a local timestamp; adopt the server's authoritative one
              // instead of showing the message twice.
              if (m.from === nameRef.current) {
                const idx = next.findIndex(
                  (d) =>
                    d.own &&
                    !d.confirmed &&
                    d.text === m.text &&
                    Math.abs(d.ts - m.ts) <= 10000,
                );
                if (idx >= 0) {
                  next[idx] = { ...next[idx], ts: m.ts, confirmed: true };
                  changed = true;
                  continue;
                }
              }
              fresh.push({
                from: m.from,
                text: m.text,
                ts: m.ts,
                history: true,
                own: m.from === nameRef.current,
                confirmed: true,
              });
            }
            if (fresh.length > 0) {
              next.push(...fresh);
              next.sort((a, b) => a.ts - b.ts);
              changed = true;
            }
            if (changed) applyMessages(next);
            break;
          }
          case "chat": {
            const key = msgKey(msg.from, msg.ts, msg.text);
            if (seenRef.current.has(key)) break; // replayed copy
            // If the server echoes our own message back, adopt its
            // timestamp on the local copy instead of appending a second.
            const now = Date.now();
            pendingEchoRef.current = pendingEchoRef.current.filter(
              (p) => now - p.at < 10000,
            );
            const idx = pendingEchoRef.current.findIndex(
              (p) => p.text === msg.text && msg.from === nameRef.current,
            );
            seenRef.current.add(key);
            if (idx >= 0) {
              pendingEchoRef.current.splice(idx, 1);
              const next = [...messagesRef.current];
              const localIdx = next.findIndex(
                (d) => d.own && !d.confirmed && d.text === msg.text,
              );
              if (localIdx >= 0) {
                next[localIdx] = {
                  ...next[localIdx],
                  ts: msg.ts,
                  confirmed: true,
                };
                applyMessages(next);
              }
              break;
            }
            applyMessages([
              ...messagesRef.current,
              {
                from: msg.from,
                text: msg.text,
                ts: msg.ts,
                history: false,
                own: msg.from === nameRef.current,
                confirmed: true,
              },
            ]);
            break;
          }
          case "error": {
            setError(`${s.errServer} ${msg.message}`);
            break;
          }
          default:
            break;
        }
      },
      onStateChange: (state) => {
        if (state === "reconnecting") {
          setConnected(false);
          setConnState("reconnecting");
        } else if (state === "closed") {
          setConnState("closed");
        }
        // "connected" is surfaced via the joined message, which follows.
      },
      onReconnected: () => {
        reconnectRef.current = true;
      },
      onFinalClose: (closeCode) => {
        setConnected(false);
        setConnState("closed");
        if (
          closeCode === CLOSE.EXPIRED ||
          closeCode === CLOSE.GONE ||
          closeCode === CLOSE.RATE_LIMIT
        ) {
          setError(errorForClose(closeCode));
        } else if (!joinedRef.current) {
          // The session died before we ever got in: for a guest that almost
          // always means the code is wrong or the room is already gone.
          setError(roleRef.current === "guest" ? s.errGone : s.errFailed);
        } else if (closeCode !== 1000 && closeCode !== 1001) {
          setError(s.errFailed);
        }
      },
    });
    sessionRef.current = session;
    wsRef.current = session.socket;
  };

  const startHost = async () => {
    const displayName = name.trim();
    if (!displayName) {
      setError(s.needName);
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const room = await createRoom("chat", ttl);
      setCode(room.code);
      setExpiresAt(room.expiresAt);
      expiresAtRef.current = room.expiresAt;
      setMessages([]);
      setPhase("room");
      openSocket(room.code, "host", displayName);
    } catch {
      setError(s.errCreate);
    } finally {
      setBusy(false);
    }
  };

  const startGuest = () => {
    const displayName = name.trim();
    if (!displayName) {
      setError(s.needName);
      return;
    }
    const roomCode = sanitizeCode(joinCode);
    if (!roomCode) return;
    setError(null);
    setCode(roomCode);
    setExpiresAt(null);
    expiresAtRef.current = null;
    setMessages([]);
    setPhase("room");
    openSocket(roomCode, "guest", displayName);
  };

  const leave = () => {
    closingRef.current = true;
    sessionRef.current?.close();
    sessionRef.current = null;
    wsRef.current = null;
    joinedRef.current = false;
    seenRef.current = new Set();
    applyMessages([]);
    setPhase("entry");
    setDraft("");
    setError(null);
    setConnected(false);
    setConnState("connecting");
    setReconnectedFlash(false);
  };

  const send = () => {
    const text = draft.trim();
    const ws = wsRef.current;
    if (!text || !ws || ws.readyState !== WebSocket.OPEN) return;
    applyMessages([
      ...messagesRef.current,
      {
        from: nameRef.current,
        text,
        ts: Date.now(),
        history: false,
        own: true,
        confirmed: false,
      },
    ]);
    pendingEchoRef.current.push({ text, at: Date.now() });
    sendChatMessage(ws, text);
    setDraft("");
  };

  const copyLink = async () => {
    if (await copyText(roomLink(code))) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const expiry = expiresAt !== null ? expiryDate(expiresAt) : null;
  const firstLiveIdx = messages.findIndex((m) => !m.history);

  return (
    <div className="yt-tool-panel">
      <div className="yt-card" style={{ padding: "12px 14px", marginBottom: "16px" }}>
        <strong>{s.disclosureTitle}</strong>
        <ul style={{ margin: "8px 0 0", paddingLeft: "20px" }}>
          {s.disclosures.map((d) => (
            <li key={d} className="yt-muted">{d}</li>
          ))}
        </ul>
      </div>

      {phase === "entry" ? (
        <div style={{ display: "grid", gap: "18px" }}>
          <div>
            <label htmlFor="chat-name" style={{ display: "block", marginBottom: "6px" }}>
              {s.nameLabel}
            </label>
            <input
              id="chat-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={s.namePlaceholder}
              maxLength={30}
              autoComplete="off"
            />
          </div>
          <div>
            <label htmlFor="chat-ttl" style={{ display: "block", marginBottom: "6px" }}>
              {s.ttlLabel}
            </label>
            <div className="yt-row">
              <select
                id="chat-ttl"
                value={ttl}
                onChange={(e) => setTtl(Number(e.target.value))}
              >
                <option value={30}>{s.ttl30}</option>
                <option value={120}>{s.ttl120}</option>
                <option value={1440}>{s.ttl1440}</option>
              </select>
              <button
                type="button"
                className="yt-btn yt-btn-primary"
                disabled={busy}
                onClick={() => void startHost()}
              >
                {busy ? s.creating : s.create}
              </button>
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              startGuest();
            }}
          >
            <label htmlFor="chat-code" style={{ display: "block", marginBottom: "6px" }}>
              {s.orJoin} — {s.codeLabel}
            </label>
            <div className="yt-row">
              <input
                id="chat-code"
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(sanitizeCode(e.target.value))}
                placeholder={s.codePlaceholder}
                autoComplete="off"
                style={{ textTransform: "uppercase" }}
              />
              <button type="submit" className="yt-btn" disabled={!joinCode}>
                {s.join}
              </button>
            </div>
          </form>
          {error && (
            <p className="yt-error" role="alert">{error}</p>
          )}
        </div>
      ) : (
        <div style={{ display: "grid", gap: "12px" }}>
          <div className="yt-row" style={{ flexWrap: "wrap", gap: "16px" }}>
            <span>
              {s.yourCode}: <strong style={{ letterSpacing: "0.08em" }}>{code}</strong>
            </span>
            <button type="button" className="yt-btn" onClick={() => void copyLink()}>
              {copied ? s.copied : s.copyLink}
            </button>
            {expiry && (
              <span className="yt-muted">
                {s.expires}:{" "}
                {expiry.toLocaleString(localeTag(locale))}
              </span>
            )}
            <span className="yt-muted">
              {people} {s.people}
            </span>
            <span className="yt-muted" aria-live="polite">
              {connState === "reconnecting"
                ? t("live.reconnecting")
                : connState === "closed"
                  ? s.closed
                  : connected
                    ? reconnectedFlash
                      ? t("live.reconnected")
                      : s.connected
                    : s.connecting}
            </span>
            <button type="button" className="yt-btn yt-btn-danger" onClick={leave}>
              {s.leave}
            </button>
          </div>
          {error && (
            <p className="yt-error" role="alert">{error}</p>
          )}
          <div
            ref={listRef}
            style={{
              maxHeight: "50vh",
              overflowY: "auto",
              display: "grid",
              gap: "8px",
              padding: "4px 2px",
            }}
          >
            {messages.length === 0 && <p className="yt-muted">{s.empty}</p>}
            {messages.map((m, i) => (
              <div key={`${m.ts}-${i}`}>
                {!m.history && i === firstLiveIdx && firstLiveIdx > 0 && (
                  <p className="yt-muted" style={{ textAlign: "center", margin: "8px 0" }}>
                    — {s.historyDivider} —
                  </p>
                )}
                <div
                  className="yt-card"
                  style={{
                    padding: "8px 12px",
                    opacity: m.history ? 0.75 : 1,
                    marginLeft: m.own ? "12%" : 0,
                    marginRight: m.own ? 0 : "12%",
                  }}
                >
                  <div className="yt-muted" style={{ fontSize: "0.85em" }}>
                    {m.own ? s.you : m.from} ·{" "}
                    {new Date(m.ts).toLocaleTimeString(
                      localeTag(locale),
                    )}
                  </div>
                  <div style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                    {m.text}
                  </div>
                </div>
                {m.history && i === messages.length - 1 && firstLiveIdx === -1 && (
                  <p className="yt-muted" style={{ textAlign: "center", margin: "8px 0" }}>
                    — {s.historyDivider} —
                  </p>
                )}
              </div>
            ))}
          </div>
          <form
            className="yt-row"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={s.inputPlaceholder}
              maxLength={2000}
              disabled={!connected}
              style={{ flex: "1 1 auto" }}
            />
            <button
              type="submit"
              className="yt-btn yt-btn-primary"
              disabled={!connected || !draft.trim()}
            >
              {s.send}
            </button>
          </form>
        </div>
      )}
      <p className="yt-muted" style={{ marginTop: "14px" }}>{s.note}</p>
    </div>
  );
}
