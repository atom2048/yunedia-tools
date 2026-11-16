import { useEffect, useRef, useState } from "react";
import { createTranslator, localeTag, type Locale } from "@yunedia/i18n";
import {
  CLOSE,
  PeerManager,
  codeFromUrl,
  connectRoomWithReconnect,
  createRoom,
  expiryDate,
  roomLink,
  sanitizeCode,
  type RoomSession,
  type ServerMessage,
} from "../lib/live";
import { copyText } from "../lib/clipboard";

interface Props {
  locale: Locale;
}

const STR = {
  en: {
    disclosureTitle: "Before you start",
    disclosures: [
      "Video flows directly between browsers (peer-to-peer). This service never records or stores it — but anyone watching could record it on their own side, so share only with people you trust.",
      "As with any peer-to-peer connection, the other party can see your IP address.",
      "The camera starts only when you press the start button, and its tracks are stopped as soon as you stop sharing or leave the page.",
      "Anyone with the room code can watch while you are sharing. When you disconnect, the room ends after a short grace period.",
    ],
    ttlLabel: "Sharing length",
    ttl15: "15 minutes",
    ttl30: "30 minutes",
    ttl60: "60 minutes",
    startHost: "Start camera & create room",
    starting: "Starting…",
    orWatch: "or watch with a code",
    codeLabel: "Room code",
    codePlaceholder: "e.g. AB3DE7GHJK",
    watch: "Watch",
    yourCode: "Room code",
    copyLink: "Copy share link",
    copied: "Copied",
    expires: "Expires",
    viewers: "viewers watching",
    waitingViewers: "Waiting for viewers…",
    stopSharing: "Stop sharing",
    stopViewing: "Stop watching",
    connecting: "Connecting…",
    waitingHost: "Connected to the room. Waiting for the video…",
    watching: "Watching live video.",
    hostWatching: "Viewers are watching your camera.",
    closed: "The connection has closed.",
    errDenied:
      "Camera access was not granted, so sharing cannot start. Check the browser's site permissions and try again.",
    errUnsupported:
      "This browser does not support camera sharing (getUserMedia / WebRTC is unavailable). Try a current version of Chrome, Edge, Firefox or Safari.",
    errCreate: "The room could not be created. Check your connection and try again.",
    errHostMissing:
      "The host is not connected yet. Ask the host to start sharing first, then try again.",
    errExpired: "This room has expired. Ask the host to create a new one.",
    errGone: "This room no longer exists. Check the code and try again.",
    errRate: "The connection was closed by the server's rate limit. Rejoin to continue.",
    errFailed: "The connection failed. Check your network and try again.",
    errServer: "The server reported an error:",
    note: "Up to 4 viewers can watch at once. The host sends a separate stream to each viewer, so a fast upload connection helps with several viewers.",
  },
  ja: {
    disclosureTitle: "始める前に",
    disclosures: [
      "映像はブラウザ間を直接流れます（ピアツーピア）。このサービスが映像を記録・保存することはありませんが、視聴者は自分の側で録画できるため、信頼できる相手にだけ共有してください。",
      "ピアツーピア接続では、相手に自分の IP アドレスが見えます。これはこの方式の性質です。",
      "カメラは開始ボタンを押したときにのみ起動し、共有を停止したりページを離れたりするとトラックはすぐに停止します。",
      "共有中は、ルームコードを知っている人なら誰でも視聴できます。切断すると、短い猶予期間の後にルームは終了します。",
    ],
    ttlLabel: "共有時間",
    ttl15: "15分",
    ttl30: "30分",
    ttl60: "60分",
    startHost: "カメラを開始してルームを作成",
    starting: "開始中…",
    orWatch: "またはコードで視聴",
    codeLabel: "ルームコード",
    codePlaceholder: "例: AB3DE7GHJK",
    watch: "視聴する",
    yourCode: "ルームコード",
    copyLink: "共有リンクをコピー",
    copied: "コピー済み",
    expires: "有効期限",
    viewers: "人が視聴中",
    waitingViewers: "視聴者を待っています…",
    stopSharing: "共有を停止",
    stopViewing: "視聴を停止",
    connecting: "接続中…",
    waitingHost: "ルームに接続しました。映像を待っています…",
    watching: "ライブ映像を視聴中です。",
    hostWatching: "視聴者があなたのカメラを見ています。",
    closed: "接続が切れました。",
    errDenied:
      "カメラの使用が許可されなかったため、共有を開始できません。ブラウザのサイト権限を確認してから再度お試しください。",
    errUnsupported:
      "このブラウザはカメラ共有（getUserMedia / WebRTC）に対応していません。Chrome、Edge、Firefox、Safari の最新版でお試しください。",
    errCreate: "ルームを作成できませんでした。接続を確認して再度お試しください。",
    errHostMissing:
      "ホストがまだ接続していません。ホストに先に共有を開始してもらってから、再度お試しください。",
    errExpired: "このルームは期限切れです。ホストに新しいルームを作成してもらってください。",
    errGone: "このルームは存在しません。コードを確認して再度お試しください。",
    errRate: "サーバーのレート制限により接続が切られました。再参加して続けてください。",
    errFailed: "接続に失敗しました。ネットワークを確認して再度お試しください。",
    errServer: "サーバーからエラーが返されました:",
    note: "同時に視聴できるのは最大4人です。ホストは視聴者ごとに別々のストリームを送るため、視聴者が多い場合は速い上り回線が有利です。",
  },
  es: {
    disclosureTitle: "Antes de empezar",
    disclosures: [
      "El vídeo fluye directamente entre navegadores (de igual a igual). Este servicio nunca lo graba ni lo almacena, pero cualquiera que lo vea podría grabarlo por su cuenta, así que compártelo solo con personas de confianza.",
      "Como en cualquier conexión entre pares, la otra persona puede ver tu dirección IP.",
      "La cámara se inicia solo cuando pulsas el botón de inicio, y sus pistas se detienen en cuanto dejas de compartir o sales de la página.",
      "Cualquiera que tenga el código de la sala puede ver mientras compartes. Cuando te desconectas, la sala termina tras un breve periodo de gracia.",
    ],
    ttlLabel: "Duración del uso compartido",
    ttl15: "15 minutos",
    ttl30: "30 minutos",
    ttl60: "60 minutos",
    startHost: "Iniciar la cámara y crear la sala",
    starting: "Iniciando…",
    orWatch: "o mira con un código",
    codeLabel: "Código de sala",
    codePlaceholder: "ej.: AB3DE7GHJK",
    watch: "Ver",
    yourCode: "Código de sala",
    copyLink: "Copiar enlace para compartir",
    copied: "Copiado",
    expires: "Vence",
    viewers: "espectadores viendo",
    waitingViewers: "Esperando espectadores…",
    stopSharing: "Dejar de compartir",
    stopViewing: "Dejar de ver",
    connecting: "Conectando…",
    waitingHost: "Conectado a la sala. Esperando el vídeo…",
    watching: "Viendo el vídeo en directo.",
    hostWatching: "Los espectadores están viendo tu cámara.",
    closed: "La conexión se ha cerrado.",
    errDenied: "No se concedió acceso a la cámara, por lo que no se puede empezar a compartir. Comprueba los permisos del sitio en el navegador e inténtalo de nuevo.",
    errUnsupported: "Este navegador no admite compartir la cámara (getUserMedia / WebRTC no está disponible). Prueba con una versión actual de Chrome, Edge, Firefox o Safari.",
    errCreate: "No se pudo crear la sala. Comprueba tu conexión e inténtalo de nuevo.",
    errHostMissing: "El anfitrión aún no está conectado. Pídele que empiece a compartir primero y vuelve a intentarlo.",
    errExpired: "Esta sala ha vencido. Pide al anfitrión que cree una nueva.",
    errGone: "Esta sala ya no existe. Comprueba el código e inténtalo de nuevo.",
    errRate: "El límite de velocidad del servidor cerró la conexión. Vuelve a unirte para continuar.",
    errFailed: "La conexión falló. Comprueba tu red e inténtalo de nuevo.",
    errServer: "El servidor informó de un error:",
    note: "Pueden ver hasta 4 espectadores a la vez. El anfitrión envía un flujo independiente a cada espectador, por lo que una conexión de subida rápida ayuda cuando hay varios espectadores.",
  },
  fr: {
    disclosureTitle: "Avant de commencer",
    disclosures: [
      "La vidéo transite directement entre navigateurs (pair à pair). Ce service ne l'enregistre ni ne la stocke jamais — mais les spectateurs pourraient l'enregistrer de leur côté, alors ne partagez qu'avec des personnes de confiance.",
      "Comme pour toute connexion pair à pair, l'autre personne peut voir votre adresse IP.",
      "La caméra ne démarre que lorsque vous appuyez sur le bouton de démarrage, et ses pistes s'arrêtent dès que vous cessez le partage ou quittez la page.",
      "Toute personne disposant du code de la salle peut regarder pendant que vous partagez. Lorsque vous vous déconnectez, la salle se termine après un court délai de grâce.",
    ],
    ttlLabel: "Durée du partage",
    ttl15: "15 minutes",
    ttl30: "30 minutes",
    ttl60: "60 minutes",
    startHost: "Démarrer la caméra et créer la salle",
    starting: "Démarrage…",
    orWatch: "ou regardez avec un code",
    codeLabel: "Code de la salle",
    codePlaceholder: "ex. : AB3DE7GHJK",
    watch: "Regarder",
    yourCode: "Code de la salle",
    copyLink: "Copier le lien de partage",
    copied: "Copié",
    expires: "Expire",
    viewers: "spectateurs en train de regarder",
    waitingViewers: "En attente de spectateurs…",
    stopSharing: "Arrêter le partage",
    stopViewing: "Arrêter de regarder",
    connecting: "Connexion…",
    waitingHost: "Connecté à la salle. En attente de la vidéo…",
    watching: "Vous regardez la vidéo en direct.",
    hostWatching: "Des spectateurs regardent votre caméra.",
    closed: "La connexion est fermée.",
    errDenied: "L'accès à la caméra n'a pas été accordé, le partage ne peut donc pas commencer. Vérifiez les autorisations du site dans le navigateur et réessayez.",
    errUnsupported: "Ce navigateur ne prend pas en charge le partage de caméra (getUserMedia / WebRTC indisponible). Essayez une version récente de Chrome, Edge, Firefox ou Safari.",
    errCreate: "La salle n'a pas pu être créée. Vérifiez votre connexion et réessayez.",
    errHostMissing: "L'hôte n'est pas encore connecté. Demandez-lui de commencer le partage d'abord, puis réessayez.",
    errExpired: "Cette salle a expiré. Demandez à l'hôte d'en créer une nouvelle.",
    errGone: "Cette salle n'existe plus. Vérifiez le code et réessayez.",
    errRate: "La connexion a été fermée par la limite de débit du serveur. Rejoignez la salle pour continuer.",
    errFailed: "La connexion a échoué. Vérifiez votre réseau et réessayez.",
    errServer: "Le serveur a signalé une erreur :",
    note: "Jusqu'à 4 spectateurs peuvent regarder en même temps. L'hôte envoie un flux distinct à chaque spectateur, donc une connexion montante rapide aide avec plusieurs spectateurs.",
  },
  de: {
    disclosureTitle: "Bevor Sie beginnen",
    disclosures: [
      "Das Video wird direkt zwischen den Browsern übertragen (Peer-to-Peer). Dieser Dienst zeichnet es niemals auf und speichert es nicht — Zuschauer könnten es jedoch auf ihrer Seite aufnehmen. Teilen Sie daher nur mit Personen, denen Sie vertrauen.",
      "Wie bei jeder Peer-to-Peer-Verbindung kann die andere Seite Ihre IP-Adresse sehen.",
      "Die Kamera startet nur, wenn Sie die Start-Schaltfläche drücken, und ihre Spuren werden gestoppt, sobald Sie das Teilen beenden oder die Seite verlassen.",
      "Jeder mit dem Raumcode kann zusehen, während Sie teilen. Wenn Sie die Verbindung trennen, endet der Raum nach einer kurzen Nachfrist.",
    ],
    ttlLabel: "Dauer des Teilens",
    ttl15: "15 Minuten",
    ttl30: "30 Minuten",
    ttl60: "60 Minuten",
    startHost: "Kamera starten & Raum erstellen",
    starting: "Wird gestartet…",
    orWatch: "oder mit einem Code zusehen",
    codeLabel: "Raumcode",
    codePlaceholder: "z. B. AB3DE7GHJK",
    watch: "Zusehen",
    yourCode: "Raumcode",
    copyLink: "Link zum Teilen kopieren",
    copied: "Kopiert",
    expires: "Läuft ab",
    viewers: "Zuschauer sehen zu",
    waitingViewers: "Warten auf Zuschauer…",
    stopSharing: "Teilen beenden",
    stopViewing: "Zusehen beenden",
    connecting: "Verbindung wird aufgebaut…",
    waitingHost: "Mit dem Raum verbunden. Warten auf das Video…",
    watching: "Sie sehen das Live-Video.",
    hostWatching: "Zuschauer sehen Ihre Kamera.",
    closed: "Die Verbindung wurde geschlossen.",
    errDenied: "Der Kamerazugriff wurde nicht erlaubt, daher kann das Teilen nicht starten. Prüfen Sie die Website-Berechtigungen des Browsers und versuchen Sie es erneut.",
    errUnsupported: "Dieser Browser unterstützt das Teilen der Kamera nicht (getUserMedia / WebRTC nicht verfügbar). Versuchen Sie es mit einer aktuellen Version von Chrome, Edge, Firefox oder Safari.",
    errCreate: "Der Raum konnte nicht erstellt werden. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.",
    errHostMissing: "Der Host ist noch nicht verbunden. Bitten Sie den Host, zuerst mit dem Teilen zu beginnen, und versuchen Sie es dann erneut.",
    errExpired: "Dieser Raum ist abgelaufen. Bitten Sie den Host, einen neuen zu erstellen.",
    errGone: "Dieser Raum existiert nicht mehr. Prüfen Sie den Code und versuchen Sie es erneut.",
    errRate: "Die Verbindung wurde durch das Ratenlimit des Servers geschlossen. Treten Sie erneut bei, um fortzufahren.",
    errFailed: "Die Verbindung ist fehlgeschlagen. Prüfen Sie Ihr Netzwerk und versuchen Sie es erneut.",
    errServer: "Der Server hat einen Fehler gemeldet:",
    note: "Bis zu 4 Zuschauer können gleichzeitig zusehen. Der Host sendet an jeden Zuschauer einen eigenen Stream, daher hilft eine schnelle Upload-Verbindung bei mehreren Zuschauern.",
  },
  "pt-BR": {
    disclosureTitle: "Antes de começar",
    disclosures: [
      "O vídeo trafega diretamente entre os navegadores (ponto a ponto). Este serviço nunca o grava nem o armazena — mas quem assiste poderia gravar do seu lado, então compartilhe apenas com pessoas de confiança.",
      "Como em qualquer conexão ponto a ponto, a outra pessoa pode ver seu endereço IP.",
      "A câmera só inicia quando você pressiona o botão de início, e suas faixas são interrompidas assim que você para de compartilhar ou sai da página.",
      "Qualquer pessoa com o código da sala pode assistir enquanto você compartilha. Quando você se desconecta, a sala termina após um curto período de tolerância.",
    ],
    ttlLabel: "Duração do compartilhamento",
    ttl15: "15 minutos",
    ttl30: "30 minutos",
    ttl60: "60 minutos",
    startHost: "Iniciar a câmera e criar a sala",
    starting: "Iniciando…",
    orWatch: "ou assista com um código",
    codeLabel: "Código da sala",
    codePlaceholder: "ex.: AB3DE7GHJK",
    watch: "Assistir",
    yourCode: "Código da sala",
    copyLink: "Copiar link de compartilhamento",
    copied: "Copiado",
    expires: "Expira",
    viewers: "espectadores assistindo",
    waitingViewers: "Aguardando espectadores…",
    stopSharing: "Parar de compartilhar",
    stopViewing: "Parar de assistir",
    connecting: "Conectando…",
    waitingHost: "Conectado à sala. Aguardando o vídeo…",
    watching: "Assistindo ao vídeo ao vivo.",
    hostWatching: "Espectadores estão vendo sua câmera.",
    closed: "A conexão foi encerrada.",
    errDenied: "O acesso à câmera não foi concedido, portanto o compartilhamento não pode começar. Verifique as permissões do site no navegador e tente novamente.",
    errUnsupported: "Este navegador não oferece suporte ao compartilhamento de câmera (getUserMedia / WebRTC indisponível). Tente uma versão atual do Chrome, Edge, Firefox ou Safari.",
    errCreate: "Não foi possível criar a sala. Verifique sua conexão e tente novamente.",
    errHostMissing: "O anfitrião ainda não está conectado. Peça a ele que comece a compartilhar primeiro e tente novamente.",
    errExpired: "Esta sala expirou. Peça ao anfitrião que crie uma nova.",
    errGone: "Esta sala não existe mais. Verifique o código e tente novamente.",
    errRate: "A conexão foi encerrada pelo limite de taxa do servidor. Entre novamente para continuar.",
    errFailed: "A conexão falhou. Verifique sua rede e tente novamente.",
    errServer: "O servidor relatou um erro:",
    note: "Até 4 espectadores podem assistir ao mesmo tempo. O anfitrião envia um fluxo separado para cada espectador, portanto uma conexão de upload rápida ajuda com vários espectadores.",
  },
  ko: {
    disclosureTitle: "시작하기 전에",
    disclosures: [
      "영상은 브라우저 사이를 직접 흐릅니다(P2P). 이 서비스는 영상을 녹화하거나 저장하지 않지만, 시청자가 자기 측에서 녹화할 수는 있으므로 신뢰할 수 있는 상대에게만 공유하세요.",
      "모든 P2P 연결과 마찬가지로, 상대방이 내 IP 주소를 볼 수 있습니다.",
      "카메라는 시작 버튼을 눌렀을 때만 켜지며, 공유를 중지하거나 페이지를 떠나면 트랙이 즉시 중지됩니다.",
      "공유하는 동안에는 방 코드를 가진 누구나 시청할 수 있습니다. 연결을 끊으면 짧은 유예 기간 후 방이 종료됩니다.",
    ],
    ttlLabel: "공유 시간",
    ttl15: "15분",
    ttl30: "30분",
    ttl60: "60분",
    startHost: "카메라 시작하고 방 만들기",
    starting: "시작 중…",
    orWatch: "또는 코드로 시청",
    codeLabel: "방 코드",
    codePlaceholder: "예: AB3DE7GHJK",
    watch: "시청하기",
    yourCode: "방 코드",
    copyLink: "공유 링크 복사",
    copied: "복사됨",
    expires: "만료",
    viewers: "명이 시청 중",
    waitingViewers: "시청자를 기다리는 중…",
    stopSharing: "공유 중지",
    stopViewing: "시청 중지",
    connecting: "연결 중…",
    waitingHost: "방에 연결되었습니다. 영상을 기다리는 중…",
    watching: "라이브 영상을 시청 중입니다.",
    hostWatching: "시청자가 내 카메라를 보고 있습니다.",
    closed: "연결이 종료되었습니다.",
    errDenied: "카메라 접근이 허용되지 않아 공유를 시작할 수 없습니다. 브라우저의 사이트 권한을 확인하고 다시 시도하세요.",
    errUnsupported: "이 브라우저는 카메라 공유(getUserMedia / WebRTC)를 지원하지 않습니다. Chrome, Edge, Firefox, Safari의 최신 버전으로 시도하세요.",
    errCreate: "방을 만들 수 없었습니다. 연결을 확인하고 다시 시도하세요.",
    errHostMissing: "호스트가 아직 연결되지 않았습니다. 호스트에게 먼저 공유를 시작해 달라고 한 뒤 다시 시도하세요.",
    errExpired: "이 방은 만료되었습니다. 호스트에게 새 방을 만들어 달라고 하세요.",
    errGone: "이 방은 더 이상 존재하지 않습니다. 코드를 확인하고 다시 시도하세요.",
    errRate: "서버의 속도 제한으로 연결이 종료되었습니다. 다시 참여해서 계속하세요.",
    errFailed: "연결에 실패했습니다. 네트워크를 확인하고 다시 시도하세요.",
    errServer: "서버에서 오류가 보고되었습니다:",
    note: "동시에 최대 4명까지 시청할 수 있습니다. 호스트는 시청자마다 별도의 스트림을 보내므로, 시청자가 많을 때는 빠른 업로드 연결이 유리합니다.",
  },
  "zh-Hans": {
    disclosureTitle: "开始前须知",
    disclosures: [
      "视频在浏览器之间直接传输（点对点）。本服务从不录制或存储视频，但观看者可以在自己一侧录制，因此只应分享给信任的人。",
      "与任何点对点连接一样，对方可以看到你的 IP 地址。",
      "只有按下开始按钮时摄像头才会启动；一旦停止共享或离开页面，其轨道会立即停止。",
      "共享期间，任何拥有房间代码的人都可以观看。当你断开连接后，房间会在短暂的宽限期后结束。",
    ],
    ttlLabel: "共享时长",
    ttl15: "15 分钟",
    ttl30: "30 分钟",
    ttl60: "60 分钟",
    startHost: "启动摄像头并创建房间",
    starting: "正在启动…",
    orWatch: "或使用代码观看",
    codeLabel: "房间代码",
    codePlaceholder: "例如 AB3DE7GHJK",
    watch: "观看",
    yourCode: "房间代码",
    copyLink: "复制共享链接",
    copied: "已复制",
    expires: "到期时间",
    viewers: "人正在观看",
    waitingViewers: "正在等待观看者…",
    stopSharing: "停止共享",
    stopViewing: "停止观看",
    connecting: "正在连接…",
    waitingHost: "已连接到房间。正在等待视频…",
    watching: "正在观看直播视频。",
    hostWatching: "观看者正在看你的摄像头。",
    closed: "连接已关闭。",
    errDenied: "未获得摄像头访问权限，因此无法开始共享。请检查浏览器的站点权限后重试。",
    errUnsupported: "此浏览器不支持摄像头共享（getUserMedia / WebRTC 不可用）。请尝试最新版本的 Chrome、Edge、Firefox 或 Safari。",
    errCreate: "无法创建房间。请检查你的连接后重试。",
    errHostMissing: "主持人尚未连接。请让主持人先开始共享，然后再试一次。",
    errExpired: "此房间已过期。请让主持人创建一个新房间。",
    errGone: "此房间已不存在。请检查代码后重试。",
    errRate: "连接被服务器的速率限制关闭。请重新加入以继续。",
    errFailed: "连接失败。请检查你的网络后重试。",
    errServer: "服务器报告了错误：",
    note: "最多可同时有 4 名观看者。主持人会向每位观看者分别发送一路流，因此观看者较多时，较快的上行连接会更有帮助。",
  },
  "zh-Hant": {
    disclosureTitle: "開始前須知",
    disclosures: [
      "影片在瀏覽器之間直接傳輸（點對點）。本服務從不錄製或儲存影片，但觀看者可以在自己一側錄製，因此只應分享給信任的人。",
      "與任何點對點連線一樣，對方可以看到你的 IP 位址。",
      "只有按下開始按鈕時攝影機才會啟動；一旦停止共享或離開頁面，其軌道會立即停止。",
      "共享期間，任何擁有房間代碼的人都可以觀看。當你中斷連線後，房間會在短暫的寬限期後結束。",
    ],
    ttlLabel: "共享時長",
    ttl15: "15 分鐘",
    ttl30: "30 分鐘",
    ttl60: "60 分鐘",
    startHost: "啟動攝影機並建立房間",
    starting: "正在啟動…",
    orWatch: "或使用代碼觀看",
    codeLabel: "房間代碼",
    codePlaceholder: "例如 AB3DE7GHJK",
    watch: "觀看",
    yourCode: "房間代碼",
    copyLink: "複製共享連結",
    copied: "已複製",
    expires: "到期時間",
    viewers: "人正在觀看",
    waitingViewers: "正在等待觀看者…",
    stopSharing: "停止共享",
    stopViewing: "停止觀看",
    connecting: "正在連線…",
    waitingHost: "已連線到房間。正在等待影片…",
    watching: "正在觀看直播影片。",
    hostWatching: "觀看者正在看你的攝影機。",
    closed: "連線已關閉。",
    errDenied: "未獲得攝影機存取權限，因此無法開始共享。請檢查瀏覽器的網站權限後重試。",
    errUnsupported: "此瀏覽器不支援攝影機共享（getUserMedia / WebRTC 不可用）。請嘗試最新版本的 Chrome、Edge、Firefox 或 Safari。",
    errCreate: "無法建立房間。請檢查你的連線後重試。",
    errHostMissing: "主持人尚未連線。請讓主持人先開始共享，然後再試一次。",
    errExpired: "此房間已過期。請讓主持人建立一個新房間。",
    errGone: "此房間已不存在。請檢查代碼後重試。",
    errRate: "連線被伺服器的速率限制關閉。請重新加入以繼續。",
    errFailed: "連線失敗。請檢查你的網路後重試。",
    errServer: "伺服器回報了錯誤：",
    note: "最多可同時有 4 名觀看者。主持人會向每位觀看者分別傳送一路串流，因此觀看者較多時，較快的上行連線會更有幫助。",
  },
  hi: {
    disclosureTitle: "शुरू करने से पहले",
    disclosures: [
      "वीडियो ब्राउज़रों के बीच सीधे प्रवाहित होता है (पीयर-टू-पीयर)। यह सेवा इसे कभी रिकॉर्ड या संग्रहीत नहीं करती — लेकिन देखने वाले अपने पक्ष से रिकॉर्ड कर सकते हैं, इसलिए केवल भरोसेमंद लोगों के साथ साझा करें।",
      "किसी भी पीयर-टू-पीयर कनेक्शन की तरह, दूसरा पक्ष आपका IP पता देख सकता है।",
      "कैमरा केवल तभी शुरू होता है जब आप प्रारंभ बटन दबाते हैं, और जैसे ही आप साझा करना बंद करते हैं या पेज छोड़ते हैं, उसके ट्रैक रुक जाते हैं।",
      "जब आप साझा कर रहे हों, रूम कोड वाला कोई भी व्यक्ति देख सकता है। डिस्कनेक्ट करने पर रूम थोड़ी छूट अवधि के बाद समाप्त हो जाता है।",
    ],
    ttlLabel: "साझा करने की अवधि",
    ttl15: "15 मिनट",
    ttl30: "30 मिनट",
    ttl60: "60 मिनट",
    startHost: "कैमरा शुरू करें और रूम बनाएं",
    starting: "शुरू हो रहा है…",
    orWatch: "या कोड से देखें",
    codeLabel: "रूम कोड",
    codePlaceholder: "जैसे AB3DE7GHJK",
    watch: "देखें",
    yourCode: "रूम कोड",
    copyLink: "शेयर लिंक कॉपी करें",
    copied: "कॉपी हो गया",
    expires: "समाप्ति",
    viewers: "दर्शक देख रहे हैं",
    waitingViewers: "दर्शकों की प्रतीक्षा है…",
    stopSharing: "साझा करना बंद करें",
    stopViewing: "देखना बंद करें",
    connecting: "कनेक्ट हो रहा है…",
    waitingHost: "रूम से कनेक्ट हो गया। वीडियो की प्रतीक्षा है…",
    watching: "लाइव वीडियो देख रहे हैं।",
    hostWatching: "दर्शक आपका कैमरा देख रहे हैं।",
    closed: "कनेक्शन बंद हो गया है।",
    errDenied: "कैमरा एक्सेस की अनुमति नहीं मिली, इसलिए साझा करना शुरू नहीं हो सकता। ब्राउज़र की साइट अनुमतियाँ जांचें और फिर से प्रयास करें।",
    errUnsupported: "यह ब्राउज़र कैमरा साझा करना (getUserMedia / WebRTC) समर्थित नहीं करता। Chrome, Edge, Firefox या Safari के वर्तमान संस्करण का प्रयास करें।",
    errCreate: "रूम नहीं बनाया जा सका। अपना कनेक्शन जांचें और फिर से प्रयास करें।",
    errHostMissing: "होस्ट अभी कनेक्ट नहीं है। होस्ट से पहले साझा करना शुरू करने को कहें, फिर फिर से प्रयास करें।",
    errExpired: "इस रूम की समय-सीमा समाप्त हो गई है। होस्ट से नया रूम बनाने को कहें।",
    errGone: "यह रूम अब मौजूद नहीं है। कोड जांचें और फिर से प्रयास करें।",
    errRate: "सर्वर की दर सीमा के कारण कनेक्शन बंद कर दिया गया। जारी रखने के लिए फिर से जुड़ें।",
    errFailed: "कनेक्शन विफल रहा। अपना नेटवर्क जांचें और फिर से प्रयास करें।",
    errServer: "सर्वर ने त्रुटि बताई:",
    note: "एक बार में अधिकतम 4 दर्शक देख सकते हैं। होस्ट प्रत्येक दर्शक को अलग स्ट्रीम भेजता है, इसलिए कई दर्शकों के साथ तेज़ अपलोड कनेक्शन मदद करता है।",
  },
  ar: {
    disclosureTitle: "قبل أن تبدأ",
    disclosures: [
      "يتدفق الفيديو مباشرة بين المتصفحات (نظير إلى نظير). لا تسجّله هذه الخدمة ولا تخزّنه أبدًا — لكن يمكن للمشاهدين تسجيله من جانبهم، لذا شارك فقط مع أشخاص تثق بهم.",
      "كما في أي اتصال نظير إلى نظير، يمكن للطرف الآخر رؤية عنوان IP الخاص بك.",
      "لا تعمل الكاميرا إلا عند الضغط على زر البدء، وتتوقف مساراتها فور توقفك عن المشاركة أو مغادرة الصفحة.",
      "يمكن لأي شخص لديه رمز الغرفة المشاهدة أثناء مشاركتك. وعند قطع اتصالك، تنتهي الغرفة بعد فترة سماح قصيرة.",
    ],
    ttlLabel: "مدة المشاركة",
    ttl15: "15 دقيقة",
    ttl30: "30 دقيقة",
    ttl60: "60 دقيقة",
    startHost: "بدء الكاميرا وإنشاء غرفة",
    starting: "جارٍ البدء…",
    orWatch: "أو شاهد برمز",
    codeLabel: "رمز الغرفة",
    codePlaceholder: "مثال: AB3DE7GHJK",
    watch: "مشاهدة",
    yourCode: "رمز الغرفة",
    copyLink: "نسخ رابط المشاركة",
    copied: "تم النسخ",
    expires: "ينتهي",
    viewers: "مشاهدون يشاهدون",
    waitingViewers: "في انتظار المشاهدين…",
    stopSharing: "إيقاف المشاركة",
    stopViewing: "إيقاف المشاهدة",
    connecting: "جارٍ الاتصال…",
    waitingHost: "متصل بالغرفة. في انتظار الفيديو…",
    watching: "تشاهد الفيديو المباشر.",
    hostWatching: "المشاهدون يشاهدون الكاميرا الخاصة بك.",
    closed: "أُغلق الاتصال.",
    errDenied: "لم يُمنح إذن الوصول إلى الكاميرا، لذا لا يمكن بدء المشاركة. تحقق من أذونات الموقع في المتصفح وحاول مرة أخرى.",
    errUnsupported: "هذا المتصفح لا يدعم مشاركة الكاميرا (getUserMedia / WebRTC غير متاح). جرّب إصدارًا حديثًا من Chrome أو Edge أو Firefox أو Safari.",
    errCreate: "تعذّر إنشاء الغرفة. تحقق من اتصالك وحاول مرة أخرى.",
    errHostMissing: "المضيف غير متصل بعد. اطلب من المضيف بدء المشاركة أولًا، ثم حاول مرة أخرى.",
    errExpired: "انتهت هذه الغرفة. اطلب من المضيف إنشاء غرفة جديدة.",
    errGone: "لم تعد هذه الغرفة موجودة. تحقق من الرمز وحاول مرة أخرى.",
    errRate: "أغلق حدّ معدّل الخادم الاتصال. أعد الانضمام للمتابعة.",
    errFailed: "فشل الاتصال. تحقق من شبكتك وحاول مرة أخرى.",
    errServer: "أبلغ الخادم عن خطأ:",
    note: "يمكن لما يصل إلى 4 مشاهدين المشاهدة في وقت واحد. يرسل المضيف بثًا منفصلًا إلى كل مشاهد، لذا يساعد اتصال رفع سريع عند وجود عدة مشاهدين.",
  },
  id: {
    disclosureTitle: "Sebelum memulai",
    disclosures: [
      "Video mengalir langsung di antara browser (peer-to-peer). Layanan ini tidak pernah merekam atau menyimpannya — tetapi penonton dapat merekam dari sisi mereka, jadi bagikan hanya kepada orang yang Anda percayai.",
      "Seperti koneksi peer-to-peer lainnya, pihak lain dapat melihat alamat IP Anda.",
      "Kamera hanya menyala saat Anda menekan tombol mulai, dan track-nya berhenti segera setelah Anda berhenti berbagi atau meninggalkan halaman.",
      "Siapa pun yang memiliki kode ruangan dapat menonton selama Anda berbagi. Saat Anda memutus koneksi, ruangan berakhir setelah masa tenggang singkat.",
    ],
    ttlLabel: "Durasi berbagi",
    ttl15: "15 menit",
    ttl30: "30 menit",
    ttl60: "60 menit",
    startHost: "Mulai kamera & buat ruangan",
    starting: "Memulai…",
    orWatch: "atau tonton dengan kode",
    codeLabel: "Kode ruangan",
    codePlaceholder: "mis. AB3DE7GHJK",
    watch: "Tonton",
    yourCode: "Kode ruangan",
    copyLink: "Salin tautan berbagi",
    copied: "Disalin",
    expires: "Berakhir",
    viewers: "penonton sedang menonton",
    waitingViewers: "Menunggu penonton…",
    stopSharing: "Berhenti berbagi",
    stopViewing: "Berhenti menonton",
    connecting: "Menghubungkan…",
    waitingHost: "Terhubung ke ruangan. Menunggu video…",
    watching: "Menonton video langsung.",
    hostWatching: "Penonton sedang melihat kamera Anda.",
    closed: "Koneksi telah ditutup.",
    errDenied: "Akses kamera tidak diberikan, sehingga berbagi tidak dapat dimulai. Periksa izin situs di browser dan coba lagi.",
    errUnsupported: "Browser ini tidak mendukung berbagi kamera (getUserMedia / WebRTC tidak tersedia). Coba versi terbaru Chrome, Edge, Firefox, atau Safari.",
    errCreate: "Ruangan tidak dapat dibuat. Periksa koneksi Anda dan coba lagi.",
    errHostMissing: "Host belum terhubung. Minta host untuk mulai berbagi terlebih dahulu, lalu coba lagi.",
    errExpired: "Ruangan ini telah berakhir. Minta host membuat yang baru.",
    errGone: "Ruangan ini sudah tidak ada. Periksa kodenya dan coba lagi.",
    errRate: "Koneksi ditutup oleh batas laju server. Bergabunglah kembali untuk melanjutkan.",
    errFailed: "Koneksi gagal. Periksa jaringan Anda dan coba lagi.",
    errServer: "Server melaporkan kesalahan:",
    note: "Hingga 4 penonton dapat menonton sekaligus. Host mengirim stream terpisah ke setiap penonton, jadi koneksi unggah yang cepat membantu saat penonton banyak.",
  },
} as const;

type Phase = "entry" | "hosting" | "viewing";

export default function CameraShare({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  const t = createTranslator(locale);
  // Capability probe: the server cannot know which APIs the browser
  // has, so probing during render makes the first client render differ
  // from the server render and hydration fails (React error #418).
  // Probe in an effect instead; null means "not probed yet" and the
  // component renders nothing until the probe lands.
  const [supported, setSupported] = useState<boolean | null>(null);
  useEffect(() => {
    setSupported(typeof RTCPeerConnection !== "undefined" && !!navigator.mediaDevices?.getUserMedia);
  }, []);
  const [phase, setPhase] = useState<Phase>("entry");
  const [busy, setBusy] = useState(false);
  const [ttl, setTtl] = useState(30);
  const [joinCode, setJoinCode] = useState(() => codeFromUrl());
  const [code, setCode] = useState("");
  const [expiresAt, setExpiresAt] = useState<number | string | null>(null);
  const [viewerCount, setViewerCount] = useState(0);
  const [conn, setConn] = useState<
    "connecting" | "connected" | "reconnecting" | "closed"
  >("connecting");
  const [watching, setWatching] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const sessionRef = useRef<RoomSession | null>(null);
  const expiresAtRef = useRef<number | string | null>(null);
  const pmRef = useRef<PeerManager | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const joinedRef = useRef(false);
  const closingRef = useRef(false);
  const connectedPeersRef = useRef<Set<string>>(new Set());
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);

  const errorForClose = (closeCode: number, role: "host" | "guest"): string => {
    if (closeCode === CLOSE.EXPIRED) return s.errExpired;
    if (closeCode === CLOSE.GONE) return s.errGone;
    if (closeCode === CLOSE.RATE_LIMIT) return s.errRate;
    if (!joinedRef.current && role === "guest") return s.errHostMissing;
    return s.errFailed;
  };

  const teardown = () => {
    closingRef.current = true;
    pmRef.current?.closeAll();
    pmRef.current = null;
    sessionRef.current?.close();
    sessionRef.current = null;
    wsRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    joinedRef.current = false;
    connectedPeersRef.current = new Set();
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
  };

  const openSocket = (roomCode: string, role: "host" | "guest") => {
    joinedRef.current = false;
    closingRef.current = false;
    setConn("connecting");
    // The PeerManager is (re)built for every socket in onSocket below;
    // messages can only arrive after the socket opens, which is after
    // onSocket has run, so the handler can rely on `pm` being set.
    let pm: PeerManager | null = null;
    const session = connectRoomWithReconnect({
      code: roomCode,
      role,
      name: role,
      expiresAt: expiresAtRef.current,
      onSocket: (ws) => {
        wsRef.current = ws;
        // A fresh socket means fresh peer connections: drop the old ones.
        // The camera stream itself is untouched, so the host's tracks are
        // simply re-added to the new connections by `configure`.
        pm?.closeAll();
        pm = new PeerManager(ws, role, {
          configure: (_peerId, pc) => {
            if (role === "host") {
              streamRef.current?.getTracks().forEach((track) => {
                if (streamRef.current) pc.addTrack(track, streamRef.current);
              });
            } else {
              pc.addTransceiver("video", { direction: "recvonly" });
            }
          },
          callbacks: {
            onTrack: (_peerId, ev) => {
              const stream = ev.streams[0] ?? new MediaStream([ev.track]);
              if (remoteVideoRef.current) {
                remoteVideoRef.current.srcObject = stream;
              }
              setWatching(true);
              setStatusText(s.watching);
            },
            onConnectionState: (peerId, state) => {
              if (state === "connected") connectedPeersRef.current.add(peerId);
              if (state === "disconnected" || state === "failed" || state === "closed") {
                connectedPeersRef.current.delete(peerId);
              }
              setViewerCount(connectedPeersRef.current.size);
            },
          },
        });
        pmRef.current = pm;
      },
      onMessage: (msg: ServerMessage) => {
        if (!pm) return;
        switch (msg.type) {
          case "joined": {
            joinedRef.current = true;
            pm.setSelfId(msg.id);
            // Rebuild the viewer set from the new session's events.
            connectedPeersRef.current = new Set();
            setViewerCount(0);
            if (role === "guest") {
              for (const peerId of msg.peers) void pm.handlePeerJoined(peerId);
              setStatusText(s.waitingHost);
            }
            break;
          }
          case "peer-joined": {
            if (role === "guest") void pm.handlePeerJoined(msg.id);
            break;
          }
          case "peer-left": {
            pm.handlePeerLeft(msg.id);
            connectedPeersRef.current.delete(msg.id);
            setViewerCount(connectedPeersRef.current.size);
            break;
          }
          case "signal": {
            void pm.handleSignal(msg.from, msg.data);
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
        if (state === "reconnecting") setConn("reconnecting");
        else if (state === "connected") setConn("connected");
        else if (state === "closed") setConn("closed");
      },
      onFinalClose: (closeCode) => {
        setStatusText(s.closed);
        // Do not leave a frozen last frame looking like a live feed.
        setWatching(false);
        if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
        if (!joinedRef.current || closeCode === CLOSE.EXPIRED || closeCode === CLOSE.GONE) {
          setError(errorForClose(closeCode, role));
        }
      },
    });
    sessionRef.current = session;
    wsRef.current = session.socket;
  };

  const startHost = async () => {
    setError(null);
    setBusy(true);
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true });
    } catch {
      setError(s.errDenied);
      setBusy(false);
      return;
    }
    streamRef.current = stream;
    try {
      const room = await createRoom("camera", ttl);
      setCode(room.code);
      setExpiresAt(room.expiresAt);
      expiresAtRef.current = room.expiresAt;
      setPhase("hosting");
      setStatusText(s.waitingViewers);
      openSocket(room.code, "host");
    } catch {
      stream.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setError(s.errCreate);
    } finally {
      setBusy(false);
    }
  };

  const startViewer = (rawCode: string) => {
    const roomCode = sanitizeCode(rawCode);
    if (!roomCode) return;
    setError(null);
    setCode(roomCode);
    setExpiresAt(null);
    expiresAtRef.current = null;
    setWatching(false);
    setPhase("viewing");
    setStatusText(s.connecting);
    openSocket(roomCode, "guest");
  };

  const stop = () => {
    teardown();
    setPhase("entry");
    setViewerCount(0);
    setWatching(false);
    setStatusText("");
    setError(null);
  };

  // Local preview once the hosting view is on screen.
  useEffect(() => {
    if (phase === "hosting" && localVideoRef.current && streamRef.current) {
      localVideoRef.current.srcObject = streamRef.current;
    }
  }, [phase]);

  // Arriving with ?code= connects as a viewer straight away.
  useEffect(() => {
    const initial = codeFromUrl();
    if (initial) startViewer(initial);
    return () => teardown();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copyLink = async () => {
    if (await copyText(roomLink(code))) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const expiry = expiresAt !== null ? expiryDate(expiresAt) : null;

  // Persistent socket-state badge: shown in both phases, independent of
  // the tool-specific status line below it.
  const connLabel =
    conn === "connecting"
      ? t("live.connecting")
      : conn === "connected"
        ? t("live.connected")
        : conn === "reconnecting"
          ? t("live.reconnecting")
          : t("live.disconnected");

  if (supported === null) return null;
  if (!supported) {
    return (
      <div className="yt-tool-panel">
        <p className="yt-error" role="alert">{s.errUnsupported}</p>
      </div>
    );
  }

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

      {phase === "entry" && (
        <div style={{ display: "grid", gap: "18px" }}>
          <div>
            <label htmlFor="cam-ttl" style={{ display: "block", marginBottom: "6px" }}>
              {s.ttlLabel}
            </label>
            <div className="yt-row">
              <select
                id="cam-ttl"
                value={ttl}
                onChange={(e) => setTtl(Number(e.target.value))}
              >
                <option value={15}>{s.ttl15}</option>
                <option value={30}>{s.ttl30}</option>
                <option value={60}>{s.ttl60}</option>
              </select>
              <button
                type="button"
                className="yt-btn yt-btn-primary"
                disabled={busy}
                onClick={() => void startHost()}
              >
                {busy ? s.starting : s.startHost}
              </button>
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              startViewer(joinCode);
            }}
          >
            <label htmlFor="cam-code" style={{ display: "block", marginBottom: "6px" }}>
              {s.orWatch} — {s.codeLabel}
            </label>
            <div className="yt-row">
              <input
                id="cam-code"
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(sanitizeCode(e.target.value))}
                placeholder={s.codePlaceholder}
                autoComplete="off"
                style={{ textTransform: "uppercase" }}
              />
              <button type="submit" className="yt-btn" disabled={!joinCode}>
                {s.watch}
              </button>
            </div>
          </form>
          {error && (
            <p className="yt-error" role="alert">{error}</p>
          )}
        </div>
      )}

      {phase === "hosting" && (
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
                {s.expires}: {expiry.toLocaleTimeString(localeTag(locale))}
              </span>
            )}
            <span className="yt-muted">
              {viewerCount} {s.viewers}
            </span>
            <span className="yt-muted" aria-live="polite">
              {connLabel}
            </span>
            <button type="button" className="yt-btn yt-btn-danger" onClick={stop}>
              {s.stopSharing}
            </button>
          </div>
          <p aria-live="polite" className="yt-muted" style={{ margin: 0 }}>
            {viewerCount > 0 ? s.hostWatching : statusText}
          </p>
          {error && (
            <p className="yt-error" role="alert">{error}</p>
          )}
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            style={{ width: "100%", maxWidth: "720px", borderRadius: "8px", background: "#000" }}
          />
        </div>
      )}

      {phase === "viewing" && (
        <div style={{ display: "grid", gap: "12px" }}>
          <div className="yt-row" style={{ flexWrap: "wrap", gap: "16px" }}>
            <span>
              {s.yourCode}: <strong style={{ letterSpacing: "0.08em" }}>{code}</strong>
            </span>
            <span className="yt-muted" aria-live="polite">{statusText}</span>
            <span className="yt-muted" aria-live="polite">
              {connLabel}
            </span>
            <button type="button" className="yt-btn yt-btn-danger" onClick={stop}>
              {s.stopViewing}
            </button>
          </div>
          {error && (
            <p className="yt-error" role="alert">{error}</p>
          )}
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            style={{
              width: "100%",
              maxWidth: "880px",
              borderRadius: "8px",
              background: "#000",
              display: watching ? "block" : "none",
            }}
          />
        </div>
      )}
      <p className="yt-muted" style={{ marginTop: "14px" }}>{s.note}</p>
    </div>
  );
}
