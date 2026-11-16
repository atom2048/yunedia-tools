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
  type CreateRoomResult,
  type RoomSession,
  type ServerMessage,
} from "../lib/live";
import { copyText } from "../lib/clipboard";

interface Props {
  locale: Locale;
}

interface LocUpdate {
  lat: number;
  lng: number;
  accuracy: number;
  ts: number;
}

const STR = {
  en: {
    disclosureTitle: "Before you start",
    disclosures: [
      "You are sharing your precise location with everyone who has the room code. Only share it with people you trust.",
      "Location updates travel directly between browsers (peer-to-peer). The server only introduces the devices and never receives or stores your coordinates.",
      "As with any peer-to-peer connection, the other party can see your IP address.",
      "Sharing stops when you press Stop, close the page, or the room expires — whichever comes first.",
    ],
    ttlLabel: "Sharing length",
    ttl15: "15 minutes",
    ttl30: "30 minutes",
    ttl60: "60 minutes",
    startHost: "Start sharing my location",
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
    latitude: "Latitude",
    longitude: "Longitude",
    accuracy: "Accuracy",
    meters: "m",
    lastUpdate: "Last update",
    updatedAgo: "Updated",
    secondsAgo: "seconds ago",
    waitingPosition: "Waiting for the first position fix…",
    waitingHost: "Connected to the room. Waiting for the host's location…",
    stopSharing: "Stop sharing",
    stopViewing: "Stop watching",
    connecting: "Connecting…",
    closed: "The connection has closed.",
    openInMapTool: "Open in the Yunedia map tool",
    openInOsm: "Open in OpenStreetMap",
    errDenied:
      "Location access was not granted, so sharing cannot start. Check the browser's site permissions and try again.",
    errGeo: "Your position could not be determined. Check that location services are on and try again.",
    errUnsupported:
      "This browser does not support location sharing (geolocation / WebRTC is unavailable). Try a current version of Chrome, Edge, Firefox or Safari.",
    errCreate: "The room could not be created. Check your connection and try again.",
    errHostMissing:
      "The host is not connected yet. Ask the host to start sharing first, then try again.",
    errExpired: "This room has expired. Ask the host to create a new one.",
    errGone: "This room no longer exists. Check the code and try again.",
    errRate: "The connection was closed by the server's rate limit. Rejoin to continue.",
    errFailed: "The connection failed. Check your network and try again.",
    errServer: "The server reported an error:",
    note: "Up to 9 viewers can watch at once. A new update is sent whenever your device reports a new position; the time shown is when that position was measured.",
  },
  ja: {
    disclosureTitle: "始める前に",
    disclosures: [
      "ルームコードを知っている全員に、あなたの正確な位置が共有されます。信頼できる相手にだけ共有してください。",
      "位置の更新はブラウザ間を直接流れます（ピアツーピア）。サーバーは端末同士の紹介だけを行い、座標を受け取ったり保存したりすることはありません。",
      "ピアツーピア接続では、相手に自分の IP アドレスが見えます。これはこの方式の性質です。",
      "共有は「停止」を押す、ページを閉じる、ルームが期限切れになる、のいずれか早い時点で止まります。",
    ],
    ttlLabel: "共有時間",
    ttl15: "15分",
    ttl30: "30分",
    ttl60: "60分",
    startHost: "現在地の共有を開始",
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
    latitude: "緯度",
    longitude: "経度",
    accuracy: "精度",
    meters: "m",
    lastUpdate: "最終更新",
    updatedAgo: "更新:",
    secondsAgo: "秒前",
    waitingPosition: "最初の位置情報を待っています…",
    waitingHost: "ルームに接続しました。ホストの位置を待っています…",
    stopSharing: "共有を停止",
    stopViewing: "視聴を停止",
    connecting: "接続中…",
    closed: "接続が切れました。",
    openInMapTool: "Yunedia のマップツールで開く",
    openInOsm: "OpenStreetMap で開く",
    errDenied:
      "位置情報の使用が許可されなかったため、共有を開始できません。ブラウザのサイト権限を確認してから再度お試しください。",
    errGeo: "位置を特定できませんでした。位置情報サービスがオンになっているか確認して再度お試しください。",
    errUnsupported:
      "このブラウザは位置共有（位置情報 / WebRTC）に対応していません。Chrome、Edge、Firefox、Safari の最新版でお試しください。",
    errCreate: "ルームを作成できませんでした。接続を確認して再度お試しください。",
    errHostMissing:
      "ホストがまだ接続していません。ホストに先に共有を開始してもらってから、再度お試しください。",
    errExpired: "このルームは期限切れです。ホストに新しいルームを作成してもらってください。",
    errGone: "このルームは存在しません。コードを確認して再度お試しください。",
    errRate: "サーバーのレート制限により接続が切られました。再参加して続けてください。",
    errFailed: "接続に失敗しました。ネットワークを確認して再度お試しください。",
    errServer: "サーバーからエラーが返されました:",
    note: "同時に視聴できるのは最大9人です。更新は端末が新しい位置を検出するたびに送られます。表示される時刻は、その位置が測定された時刻です。",
  },
  es: {
    disclosureTitle: "Antes de empezar",
    disclosures: [
      "Estás compartiendo tu ubicación precisa con todas las personas que tengan el código de la sala. Compártela solo con personas de confianza.",
      "Las actualizaciones de ubicación viajan directamente entre navegadores (de igual a igual). El servidor solo presenta los dispositivos entre sí y nunca recibe ni almacena tus coordenadas.",
      "Como en cualquier conexión entre pares, la otra persona puede ver tu dirección IP.",
      "El uso compartido se detiene cuando pulsas Detener, cierras la página o la sala vence, lo que ocurra primero.",
    ],
    ttlLabel: "Duración del uso compartido",
    ttl15: "15 minutos",
    ttl30: "30 minutos",
    ttl60: "60 minutos",
    startHost: "Empezar a compartir mi ubicación",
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
    latitude: "Latitud",
    longitude: "Longitud",
    accuracy: "Precisión",
    meters: "m",
    lastUpdate: "Última actualización",
    updatedAgo: "Actualizado hace",
    secondsAgo: "segundos",
    waitingPosition: "Esperando la primera fijación de posición…",
    waitingHost: "Conectado a la sala. Esperando la ubicación del anfitrión…",
    stopSharing: "Dejar de compartir",
    stopViewing: "Dejar de ver",
    connecting: "Conectando…",
    closed: "La conexión se ha cerrado.",
    openInMapTool: "Abrir en la herramienta de mapas de Yunedia",
    openInOsm: "Abrir en OpenStreetMap",
    errDenied: "No se concedió acceso a la ubicación, por lo que no se puede empezar a compartir. Comprueba los permisos del sitio en el navegador e inténtalo de nuevo.",
    errGeo: "No se pudo determinar tu posición. Comprueba que los servicios de ubicación estén activados e inténtalo de nuevo.",
    errUnsupported: "Este navegador no admite compartir la ubicación (geolocalización / WebRTC no disponible). Prueba con una versión actual de Chrome, Edge, Firefox o Safari.",
    errCreate: "No se pudo crear la sala. Comprueba tu conexión e inténtalo de nuevo.",
    errHostMissing: "El anfitrión aún no está conectado. Pídele que empiece a compartir primero y vuelve a intentarlo.",
    errExpired: "Esta sala ha vencido. Pide al anfitrión que cree una nueva.",
    errGone: "Esta sala ya no existe. Comprueba el código e inténtalo de nuevo.",
    errRate: "El límite de velocidad del servidor cerró la conexión. Vuelve a unirte para continuar.",
    errFailed: "La conexión falló. Comprueba tu red e inténtalo de nuevo.",
    errServer: "El servidor informó de un error:",
    note: "Pueden ver hasta 9 espectadores a la vez. Se envía una nueva actualización cada vez que tu dispositivo detecta una nueva posición; la hora mostrada es el momento en que se midió esa posición.",
  },
  fr: {
    disclosureTitle: "Avant de commencer",
    disclosures: [
      "Vous partagez votre position précise avec toutes les personnes disposant du code de la salle. Ne la partagez qu'avec des personnes de confiance.",
      "Les mises à jour de position transitent directement entre navigateurs (pair à pair). Le serveur ne fait que présenter les appareils entre eux et ne reçoit ni ne stocke jamais vos coordonnées.",
      "Comme pour toute connexion pair à pair, l'autre personne peut voir votre adresse IP.",
      "Le partage s'arrête lorsque vous appuyez sur Arrêter, fermez la page ou lorsque la salle expire, selon ce qui se produit en premier.",
    ],
    ttlLabel: "Durée du partage",
    ttl15: "15 minutes",
    ttl30: "30 minutes",
    ttl60: "60 minutes",
    startHost: "Commencer à partager ma position",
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
    latitude: "Latitude",
    longitude: "Longitude",
    accuracy: "Précision",
    meters: "m",
    lastUpdate: "Dernière mise à jour",
    updatedAgo: "Mis à jour il y a",
    secondsAgo: "secondes",
    waitingPosition: "En attente du premier relevé de position…",
    waitingHost: "Connecté à la salle. En attente de la position de l'hôte…",
    stopSharing: "Arrêter le partage",
    stopViewing: "Arrêter de regarder",
    connecting: "Connexion…",
    closed: "La connexion est fermée.",
    openInMapTool: "Ouvrir dans l'outil cartographique Yunedia",
    openInOsm: "Ouvrir dans OpenStreetMap",
    errDenied: "L'accès à la position n'a pas été accordé, le partage ne peut donc pas commencer. Vérifiez les autorisations du site dans le navigateur et réessayez.",
    errGeo: "Votre position n'a pas pu être déterminée. Vérifiez que les services de localisation sont activés et réessayez.",
    errUnsupported: "Ce navigateur ne prend pas en charge le partage de position (géolocalisation / WebRTC indisponible). Essayez une version récente de Chrome, Edge, Firefox ou Safari.",
    errCreate: "La salle n'a pas pu être créée. Vérifiez votre connexion et réessayez.",
    errHostMissing: "L'hôte n'est pas encore connecté. Demandez-lui de commencer le partage d'abord, puis réessayez.",
    errExpired: "Cette salle a expiré. Demandez à l'hôte d'en créer une nouvelle.",
    errGone: "Cette salle n'existe plus. Vérifiez le code et réessayez.",
    errRate: "La connexion a été fermée par la limite de débit du serveur. Rejoignez la salle pour continuer.",
    errFailed: "La connexion a échoué. Vérifiez votre réseau et réessayez.",
    errServer: "Le serveur a signalé une erreur :",
    note: "Jusqu'à 9 spectateurs peuvent regarder en même temps. Une nouvelle mise à jour est envoyée chaque fois que votre appareil signale une nouvelle position ; l'heure affichée est celle à laquelle cette position a été mesurée.",
  },
  de: {
    disclosureTitle: "Bevor Sie beginnen",
    disclosures: [
      "Sie teilen Ihren genauen Standort mit allen, die den Raumcode kennen. Teilen Sie ihn nur mit Personen, denen Sie vertrauen.",
      "Standortaktualisierungen werden direkt zwischen den Browsern übertragen (Peer-to-Peer). Der Server bringt die Geräte nur zusammen und empfängt oder speichert Ihre Koordinaten niemals.",
      "Wie bei jeder Peer-to-Peer-Verbindung kann die andere Seite Ihre IP-Adresse sehen.",
      "Das Teilen endet, sobald Sie auf „Beenden“ drücken, die Seite schließen oder der Raum abläuft — je nachdem, was zuerst eintritt.",
    ],
    ttlLabel: "Dauer des Teilens",
    ttl15: "15 Minuten",
    ttl30: "30 Minuten",
    ttl60: "60 Minuten",
    startHost: "Meinen Standort teilen",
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
    latitude: "Breitengrad",
    longitude: "Längengrad",
    accuracy: "Genauigkeit",
    meters: "m",
    lastUpdate: "Letzte Aktualisierung",
    updatedAgo: "Aktualisiert vor",
    secondsAgo: "Sekunden",
    waitingPosition: "Warten auf die erste Positionsbestimmung…",
    waitingHost: "Mit dem Raum verbunden. Warten auf den Standort des Hosts…",
    stopSharing: "Teilen beenden",
    stopViewing: "Zusehen beenden",
    connecting: "Verbindung wird aufgebaut…",
    closed: "Die Verbindung wurde geschlossen.",
    openInMapTool: "Im Yunedia-Kartentool öffnen",
    openInOsm: "In OpenStreetMap öffnen",
    errDenied: "Der Standortzugriff wurde nicht erlaubt, daher kann das Teilen nicht starten. Prüfen Sie die Website-Berechtigungen des Browsers und versuchen Sie es erneut.",
    errGeo: "Ihre Position konnte nicht bestimmt werden. Prüfen Sie, ob die Standortdienste eingeschaltet sind, und versuchen Sie es erneut.",
    errUnsupported: "Dieser Browser unterstützt das Teilen des Standorts nicht (Geolokalisierung / WebRTC nicht verfügbar). Versuchen Sie es mit einer aktuellen Version von Chrome, Edge, Firefox oder Safari.",
    errCreate: "Der Raum konnte nicht erstellt werden. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.",
    errHostMissing: "Der Host ist noch nicht verbunden. Bitten Sie den Host, zuerst mit dem Teilen zu beginnen, und versuchen Sie es dann erneut.",
    errExpired: "Dieser Raum ist abgelaufen. Bitten Sie den Host, einen neuen zu erstellen.",
    errGone: "Dieser Raum existiert nicht mehr. Prüfen Sie den Code und versuchen Sie es erneut.",
    errRate: "Die Verbindung wurde durch das Ratenlimit des Servers geschlossen. Treten Sie erneut bei, um fortzufahren.",
    errFailed: "Die Verbindung ist fehlgeschlagen. Prüfen Sie Ihr Netzwerk und versuchen Sie es erneut.",
    errServer: "Der Server hat einen Fehler gemeldet:",
    note: "Bis zu 9 Zuschauer können gleichzeitig zusehen. Eine neue Aktualisierung wird gesendet, sobald Ihr Gerät eine neue Position meldet; die angezeigte Zeit ist der Zeitpunkt, zu dem diese Position gemessen wurde.",
  },
  "pt-BR": {
    disclosureTitle: "Antes de começar",
    disclosures: [
      "Você está compartilhando sua localização precisa com todos que têm o código da sala. Compartilhe apenas com pessoas de confiança.",
      "As atualizações de localização trafegam diretamente entre os navegadores (ponto a ponto). O servidor apenas apresenta os dispositivos entre si e nunca recebe nem armazena suas coordenadas.",
      "Como em qualquer conexão ponto a ponto, a outra pessoa pode ver seu endereço IP.",
      "O compartilhamento para quando você pressiona Parar, fecha a página ou a sala expira — o que acontecer primeiro.",
    ],
    ttlLabel: "Duração do compartilhamento",
    ttl15: "15 minutos",
    ttl30: "30 minutos",
    ttl60: "60 minutos",
    startHost: "Começar a compartilhar minha localização",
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
    latitude: "Latitude",
    longitude: "Longitude",
    accuracy: "Precisão",
    meters: "m",
    lastUpdate: "Última atualização",
    updatedAgo: "Atualizado há",
    secondsAgo: "segundos",
    waitingPosition: "Aguardando a primeira fixação de posição…",
    waitingHost: "Conectado à sala. Aguardando a localização do anfitrião…",
    stopSharing: "Parar de compartilhar",
    stopViewing: "Parar de assistir",
    connecting: "Conectando…",
    closed: "A conexão foi encerrada.",
    openInMapTool: "Abrir na ferramenta de mapas da Yunedia",
    openInOsm: "Abrir no OpenStreetMap",
    errDenied: "O acesso à localização não foi concedido, portanto o compartilhamento não pode começar. Verifique as permissões do site no navegador e tente novamente.",
    errGeo: "Sua posição não pôde ser determinada. Verifique se os serviços de localização estão ativados e tente novamente.",
    errUnsupported: "Este navegador não oferece suporte ao compartilhamento de localização (geolocalização / WebRTC indisponível). Tente uma versão atual do Chrome, Edge, Firefox ou Safari.",
    errCreate: "Não foi possível criar a sala. Verifique sua conexão e tente novamente.",
    errHostMissing: "O anfitrião ainda não está conectado. Peça a ele que comece a compartilhar primeiro e tente novamente.",
    errExpired: "Esta sala expirou. Peça ao anfitrião que crie uma nova.",
    errGone: "Esta sala não existe mais. Verifique o código e tente novamente.",
    errRate: "A conexão foi encerrada pelo limite de taxa do servidor. Entre novamente para continuar.",
    errFailed: "A conexão falhou. Verifique sua rede e tente novamente.",
    errServer: "O servidor relatou um erro:",
    note: "Até 9 espectadores podem assistir ao mesmo tempo. Uma nova atualização é enviada sempre que seu dispositivo detecta uma nova posição; o horário exibido é o momento em que essa posição foi medida.",
  },
  ko: {
    disclosureTitle: "시작하기 전에",
    disclosures: [
      "방 코드를 가진 모든 사람에게 정확한 위치가 공유됩니다. 신뢰할 수 있는 상대에게만 공유하세요.",
      "위치 업데이트는 브라우저 사이를 직접 이동합니다(P2P). 서버는 기기들을 서로 소개만 할 뿐, 좌표를 받거나 저장하지 않습니다.",
      "모든 P2P 연결과 마찬가지로, 상대방이 내 IP 주소를 볼 수 있습니다.",
      "공유는 중지 버튼을 누르거나, 페이지를 닫거나, 방이 만료되는 시점 중 가장 빠른 시점에 중단됩니다.",
    ],
    ttlLabel: "공유 시간",
    ttl15: "15분",
    ttl30: "30분",
    ttl60: "60분",
    startHost: "내 위치 공유 시작",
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
    latitude: "위도",
    longitude: "경도",
    accuracy: "정확도",
    meters: "m",
    lastUpdate: "마지막 업데이트",
    updatedAgo: "업데이트:",
    secondsAgo: "초 전",
    waitingPosition: "첫 위치 정보를 기다리는 중…",
    waitingHost: "방에 연결되었습니다. 호스트의 위치를 기다리는 중…",
    stopSharing: "공유 중지",
    stopViewing: "시청 중지",
    connecting: "연결 중…",
    closed: "연결이 종료되었습니다.",
    openInMapTool: "Yunedia 지도 도구에서 열기",
    openInOsm: "OpenStreetMap에서 열기",
    errDenied: "위치 접근이 허용되지 않아 공유를 시작할 수 없습니다. 브라우저의 사이트 권한을 확인하고 다시 시도하세요.",
    errGeo: "위치를 확인할 수 없었습니다. 위치 서비스가 켜져 있는지 확인하고 다시 시도하세요.",
    errUnsupported: "이 브라우저는 위치 공유(위치 정보 / WebRTC)를 지원하지 않습니다. Chrome, Edge, Firefox, Safari의 최신 버전으로 시도하세요.",
    errCreate: "방을 만들 수 없었습니다. 연결을 확인하고 다시 시도하세요.",
    errHostMissing: "호스트가 아직 연결되지 않았습니다. 호스트에게 먼저 공유를 시작해 달라고 한 뒤 다시 시도하세요.",
    errExpired: "이 방은 만료되었습니다. 호스트에게 새 방을 만들어 달라고 하세요.",
    errGone: "이 방은 더 이상 존재하지 않습니다. 코드를 확인하고 다시 시도하세요.",
    errRate: "서버의 속도 제한으로 연결이 종료되었습니다. 다시 참여해서 계속하세요.",
    errFailed: "연결에 실패했습니다. 네트워크를 확인하고 다시 시도하세요.",
    errServer: "서버에서 오류가 보고되었습니다:",
    note: "동시에 최대 9명까지 시청할 수 있습니다. 기기가 새 위치를 감지할 때마다 새 업데이트가 전송됩니다. 표시되는 시각은 그 위치가 측정된 시각입니다.",
  },
  "zh-Hans": {
    disclosureTitle: "开始前须知",
    disclosures: [
      "你正在与所有拥有房间代码的人共享你的精确位置。只应分享给信任的人。",
      "位置更新在浏览器之间直接传输（点对点）。服务器只负责介绍设备，永远不会接收或存储你的坐标。",
      "与任何点对点连接一样，对方可以看到你的 IP 地址。",
      "按下停止、关闭页面或房间过期时（以最先发生者为准），共享即停止。",
    ],
    ttlLabel: "共享时长",
    ttl15: "15 分钟",
    ttl30: "30 分钟",
    ttl60: "60 分钟",
    startHost: "开始共享我的位置",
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
    latitude: "纬度",
    longitude: "经度",
    accuracy: "精度",
    meters: "m",
    lastUpdate: "最后更新",
    updatedAgo: "更新于",
    secondsAgo: "秒前",
    waitingPosition: "正在等待首次定位…",
    waitingHost: "已连接到房间。正在等待主持人的位置…",
    stopSharing: "停止共享",
    stopViewing: "停止观看",
    connecting: "正在连接…",
    closed: "连接已关闭。",
    openInMapTool: "在 Yunedia 地图工具中打开",
    openInOsm: "在 OpenStreetMap 中打开",
    errDenied: "未获得位置访问权限，因此无法开始共享。请检查浏览器的站点权限后重试。",
    errGeo: "无法确定你的位置。请确认位置服务已开启后重试。",
    errUnsupported: "此浏览器不支持位置共享（地理定位 / WebRTC 不可用）。请尝试最新版本的 Chrome、Edge、Firefox 或 Safari。",
    errCreate: "无法创建房间。请检查你的连接后重试。",
    errHostMissing: "主持人尚未连接。请让主持人先开始共享，然后再试一次。",
    errExpired: "此房间已过期。请让主持人创建一个新房间。",
    errGone: "此房间已不存在。请检查代码后重试。",
    errRate: "连接被服务器的速率限制关闭。请重新加入以继续。",
    errFailed: "连接失败。请检查你的网络后重试。",
    errServer: "服务器报告了错误：",
    note: "最多可同时有 9 名观看者。每当设备检测到新位置时就会发送一次更新；显示的时间是该位置被测量的时间。",
  },
  "zh-Hant": {
    disclosureTitle: "開始前須知",
    disclosures: [
      "你正在與所有擁有房間代碼的人共享你的精確位置。只應分享給信任的人。",
      "位置更新在瀏覽器之間以點對點方式流動；伺服器從不接收或儲存座標。",
      "與任何點對點連線一樣，對方可以看到你的 IP 位址。",
      "按下停止、關閉頁面或房間過期時（以最先發生者為準），共享即停止。",
    ],
    ttlLabel: "共享時長",
    ttl15: "15 分鐘",
    ttl30: "30 分鐘",
    ttl60: "60 分鐘",
    startHost: "開始共享我的位置",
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
    latitude: "緯度",
    longitude: "經度",
    accuracy: "精度",
    meters: "m",
    lastUpdate: "最後更新",
    updatedAgo: "更新於",
    secondsAgo: "秒前",
    waitingPosition: "正在等待首次定位…",
    waitingHost: "已連線到房間。正在等待主持人的位置…",
    stopSharing: "停止共享",
    stopViewing: "停止觀看",
    connecting: "正在連線…",
    closed: "連線已關閉。",
    openInMapTool: "在 Yunedia 地圖工具中開啟",
    openInOsm: "在 OpenStreetMap 中開啟",
    errDenied: "未獲得位置存取權限，因此無法開始共享。請檢查瀏覽器的網站權限後重試。",
    errGeo: "無法確定你的位置。請確認定位服務已開啟後重試。",
    errUnsupported: "此瀏覽器不支援位置共享（地理定位 / WebRTC 不可用）。請嘗試最新版本的 Chrome、Edge、Firefox 或 Safari。",
    errCreate: "無法建立房間。請檢查你的連線後重試。",
    errHostMissing: "主持人尚未連線。請讓主持人先開始共享，然後再試一次。",
    errExpired: "此房間已過期。請讓主持人建立一個新房間。",
    errGone: "此房間已不存在。請檢查代碼後重試。",
    errRate: "連線被伺服器的速率限制關閉。請重新加入以繼續。",
    errFailed: "連線失敗。請檢查你的網路後重試。",
    errServer: "伺服器回報了錯誤：",
    note: "最多可同時有 9 名觀看者。每當裝置偵測到新位置時就會傳送一次更新；顯示的時間是該位置被測量的時間。",
  },
  hi: {
    disclosureTitle: "शुरू करने से पहले",
    disclosures: [
      "आप अपना सटीक स्थान रूम कोड वाले हर व्यक्ति के साथ साझा कर रहे हैं। केवल भरोसेमंद लोगों के साथ साझा करें।",
      "स्थान अपडेट ब्राउज़रों के बीच सीधे जाते हैं (पीयर-टू-पीयर)। सर्वर केवल डिवाइसों का परिचय कराता है और आपके निर्देशांक कभी प्राप्त या संग्रहीत नहीं करता।",
      "किसी भी पीयर-टू-पीयर कनेक्शन की तरह, दूसरा पक्ष आपका IP पता देख सकता है।",
      "साझा करना तब रुकता है जब आप रोकें दबाते हैं, पेज बंद करते हैं, या रूम समाप्त होता है — जो भी पहले हो।",
    ],
    ttlLabel: "साझा करने की अवधि",
    ttl15: "15 मिनट",
    ttl30: "30 मिनट",
    ttl60: "60 मिनट",
    startHost: "मेरा स्थान साझा करना शुरू करें",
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
    latitude: "अक्षांश",
    longitude: "देशांतर",
    accuracy: "सटीकता",
    meters: "m",
    lastUpdate: "अंतिम अपडेट",
    updatedAgo: "अपडेट हुआ",
    secondsAgo: "सेकंड पहले",
    waitingPosition: "पहली स्थिति निर्धारण की प्रतीक्षा है…",
    waitingHost: "रूम से कनेक्ट हो गया। होस्ट के स्थान की प्रतीक्षा है…",
    stopSharing: "साझा करना बंद करें",
    stopViewing: "देखना बंद करें",
    connecting: "कनेक्ट हो रहा है…",
    closed: "कनेक्शन बंद हो गया है।",
    openInMapTool: "Yunedia मैप टूल में खोलें",
    openInOsm: "OpenStreetMap में खोलें",
    errDenied: "स्थान एक्सेस की अनुमति नहीं मिली, इसलिए साझा करना शुरू नहीं हो सकता। ब्राउज़र की साइट अनुमतियाँ जांचें और फिर से प्रयास करें।",
    errGeo: "आपकी स्थिति निर्धारित नहीं हो सकी। जांचें कि स्थान सेवाएँ चालू हैं और फिर से प्रयास करें।",
    errUnsupported: "यह ब्राउज़र स्थान साझा करना (जियोलोकेशन / WebRTC) समर्थित नहीं करता। Chrome, Edge, Firefox या Safari के वर्तमान संस्करण का प्रयास करें।",
    errCreate: "रूम नहीं बनाया जा सका। अपना कनेक्शन जांचें और फिर से प्रयास करें।",
    errHostMissing: "होस्ट अभी कनेक्ट नहीं है। होस्ट से पहले साझा करना शुरू करने को कहें, फिर फिर से प्रयास करें।",
    errExpired: "इस रूम की समय-सीमा समाप्त हो गई है। होस्ट से नया रूम बनाने को कहें।",
    errGone: "यह रूम अब मौजूद नहीं है। कोड जांचें और फिर से प्रयास करें।",
    errRate: "सर्वर की दर सीमा के कारण कनेक्शन बंद कर दिया गया। जारी रखने के लिए फिर से जुड़ें।",
    errFailed: "कनेक्शन विफल रहा। अपना नेटवर्क जांचें और फिर से प्रयास करें।",
    errServer: "सर्वर ने त्रुटि बताई:",
    note: "एक बार में अधिकतम 9 दर्शक देख सकते हैं। जब भी आपका डिवाइस नई स्थिति बताता है, नया अपडेट भेजा जाता है; दिखाया गया समय वह है जब वह स्थिति मापी गई थी।",
  },
  ar: {
    disclosureTitle: "قبل أن تبدأ",
    disclosures: [
      "أنت تشارك موقعك الدقيق مع كل من لديه رمز الغرفة. شاركه فقط مع أشخاص تثق بهم.",
      "تنتقل تحديثات الموقع مباشرة بين المتصفحات (نظير إلى نظير). الخادم يعرّف الأجهزة ببعضها فقط ولا يتلقى إحداثياتك أو يخزّنها أبدًا.",
      "كما في أي اتصال نظير إلى نظير، يمكن للطرف الآخر رؤية عنوان IP الخاص بك.",
      "تتوقف المشاركة عندما تضغط إيقاف، أو تغلق الصفحة، أو تنتهي الغرفة — أيها يحدث أولًا.",
    ],
    ttlLabel: "مدة المشاركة",
    ttl15: "15 دقيقة",
    ttl30: "30 دقيقة",
    ttl60: "60 دقيقة",
    startHost: "بدء مشاركة موقعي",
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
    latitude: "خط العرض",
    longitude: "خط الطول",
    accuracy: "الدقة",
    meters: "م",
    lastUpdate: "آخر تحديث",
    updatedAgo: "حُدّث قبل",
    secondsAgo: "ثانية",
    waitingPosition: "في انتظار أول تحديد للموقع…",
    waitingHost: "متصل بالغرفة. في انتظار موقع المضيف…",
    stopSharing: "إيقاف المشاركة",
    stopViewing: "إيقاف المشاهدة",
    connecting: "جارٍ الاتصال…",
    closed: "أُغلق الاتصال.",
    openInMapTool: "الفتح في أداة خرائط Yunedia",
    openInOsm: "الفتح في OpenStreetMap",
    errDenied: "لم يُمنح إذن الوصول إلى الموقع، لذا لا يمكن بدء المشاركة. تحقق من أذونات الموقع في المتصفح وحاول مرة أخرى.",
    errGeo: "تعذّر تحديد موقعك. تحقق من تشغيل خدمات الموقع وحاول مرة أخرى.",
    errUnsupported: "هذا المتصفح لا يدعم مشاركة الموقع (تحديد الموقع الجغرافي / WebRTC غير متاح). جرّب إصدارًا حديثًا من Chrome أو Edge أو Firefox أو Safari.",
    errCreate: "تعذّر إنشاء الغرفة. تحقق من اتصالك وحاول مرة أخرى.",
    errHostMissing: "المضيف غير متصل بعد. اطلب من المضيف بدء المشاركة أولًا، ثم حاول مرة أخرى.",
    errExpired: "انتهت هذه الغرفة. اطلب من المضيف إنشاء غرفة جديدة.",
    errGone: "لم تعد هذه الغرفة موجودة. تحقق من الرمز وحاول مرة أخرى.",
    errRate: "أغلق حدّ معدّل الخادم الاتصال. أعد الانضمام للمتابعة.",
    errFailed: "فشل الاتصال. تحقق من شبكتك وحاول مرة أخرى.",
    errServer: "أبلغ الخادم عن خطأ:",
    note: "يمكن لما يصل إلى 9 مشاهدين المشاهدة في وقت واحد. يُرسل تحديث جديد كلما أبلغ جهازك عن موقع جديد؛ والوقت المعروض هو وقت قياس ذلك الموقع.",
  },
  id: {
    disclosureTitle: "Sebelum memulai",
    disclosures: [
      "Anda membagikan lokasi persis Anda kepada semua orang yang memiliki kode ruangan. Bagikan hanya kepada orang yang Anda percayai.",
      "Pembaruan lokasi berpindah langsung di antara browser (peer-to-peer). Server hanya memperkenalkan perangkat satu sama lain dan tidak pernah menerima atau menyimpan koordinat Anda.",
      "Seperti koneksi peer-to-peer lainnya, pihak lain dapat melihat alamat IP Anda.",
      "Berbagi berhenti saat Anda menekan Berhenti, menutup halaman, atau ruangan berakhir — mana yang lebih dulu.",
    ],
    ttlLabel: "Durasi berbagi",
    ttl15: "15 menit",
    ttl30: "30 menit",
    ttl60: "60 menit",
    startHost: "Mulai bagikan lokasi saya",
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
    latitude: "Lintang",
    longitude: "Bujur",
    accuracy: "Akurasi",
    meters: "m",
    lastUpdate: "Pembaruan terakhir",
    updatedAgo: "Diperbarui",
    secondsAgo: "detik yang lalu",
    waitingPosition: "Menunggu penetapan posisi pertama…",
    waitingHost: "Terhubung ke ruangan. Menunggu lokasi host…",
    stopSharing: "Berhenti berbagi",
    stopViewing: "Berhenti menonton",
    connecting: "Menghubungkan…",
    closed: "Koneksi telah ditutup.",
    openInMapTool: "Buka di alat peta Yunedia",
    openInOsm: "Buka di OpenStreetMap",
    errDenied: "Akses lokasi tidak diberikan, sehingga berbagi tidak dapat dimulai. Periksa izin situs di browser dan coba lagi.",
    errGeo: "Posisi Anda tidak dapat ditentukan. Periksa apakah layanan lokasi aktif dan coba lagi.",
    errUnsupported: "Browser ini tidak mendukung berbagi lokasi (geolokasi / WebRTC tidak tersedia). Coba versi terbaru Chrome, Edge, Firefox, atau Safari.",
    errCreate: "Ruangan tidak dapat dibuat. Periksa koneksi Anda dan coba lagi.",
    errHostMissing: "Host belum terhubung. Minta host untuk mulai berbagi terlebih dahulu, lalu coba lagi.",
    errExpired: "Ruangan ini telah berakhir. Minta host membuat yang baru.",
    errGone: "Ruangan ini sudah tidak ada. Periksa kodenya dan coba lagi.",
    errRate: "Koneksi ditutup oleh batas laju server. Bergabunglah kembali untuk melanjutkan.",
    errFailed: "Koneksi gagal. Periksa jaringan Anda dan coba lagi.",
    errServer: "Server melaporkan kesalahan:",
    note: "Hingga 9 penonton dapat menonton sekaligus. Pembaruan baru dikirim setiap kali perangkat Anda melaporkan posisi baru; waktu yang ditampilkan adalah saat posisi itu diukur.",
  },
} as const;

type Phase = "entry" | "hosting" | "viewing";

export default function LocationShare({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  const t = createTranslator(locale);
  // Capability probe: the server cannot know which APIs the browser
  // has, so probing during render makes the first client render differ
  // from the server render and hydration fails (React error #418).
  // Probe in an effect instead; null means "not probed yet" and the
  // component renders nothing until the probe lands.
  const [supported, setSupported] = useState<boolean | null>(null);
  useEffect(() => {
    setSupported(typeof RTCPeerConnection !== "undefined" && !!navigator.geolocation);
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
  const [position, setPosition] = useState<LocUpdate | null>(null);
  const [statusText, setStatusText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [nowTs, setNowTs] = useState(() => Date.now());

  const wsRef = useRef<WebSocket | null>(null);
  const sessionRef = useRef<RoomSession | null>(null);
  const expiresAtRef = useRef<number | string | null>(null);
  const pmRef = useRef<PeerManager | null>(null);
  const joinedRef = useRef(false);
  const closingRef = useRef(false);
  const watchIdRef = useRef<number | null>(null);
  const channelsRef = useRef<Map<string, RTCDataChannel>>(new Map());
  const lastPosRef = useRef<LocUpdate | null>(null);
  const connectedPeersRef = useRef<Set<string>>(new Set());
  const renderedRef = useRef<{ lat: number; lng: number } | null>(null);

  const errorForClose = (closeCode: number, role: "host" | "guest"): string => {
    if (closeCode === CLOSE.EXPIRED) return s.errExpired;
    if (closeCode === CLOSE.GONE) return s.errGone;
    if (closeCode === CLOSE.RATE_LIMIT) return s.errRate;
    if (!joinedRef.current && role === "guest") return s.errHostMissing;
    return s.errFailed;
  };

  const broadcast = (update: LocUpdate) => {
    const payload = JSON.stringify(update);
    for (const channel of channelsRef.current.values()) {
      if (channel.readyState === "open") {
        try {
          channel.send(payload);
        } catch {
          // A closing channel is dropped on the next state change.
        }
      }
    }
  };

  const applyPosition = (update: LocUpdate, isOwn: boolean) => {
    lastPosRef.current = update;
    setPosition(update);
    if (isOwn) broadcast(update);
  };

  const teardown = () => {
    closingRef.current = true;
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    pmRef.current?.closeAll();
    pmRef.current = null;
    sessionRef.current?.close();
    sessionRef.current = null;
    wsRef.current = null;
    channelsRef.current = new Map();
    connectedPeersRef.current = new Set();
    joinedRef.current = false;
    lastPosRef.current = null;
    renderedRef.current = null;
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
        // The geolocation watch keeps running, and the host re-sends its
        // last fix on each new channel, so viewers catch up immediately.
        pm?.closeAll();
        pm = new PeerManager(ws, role, {
          dataChannels: role === "guest" ? ["loc"] : [],
          callbacks: {
            onDataChannel: (_peerId, channel) => {
              channel.onmessage = (ev) => {
                try {
                  const update = JSON.parse(String(ev.data)) as LocUpdate;
                  if (
                    typeof update.lat === "number" &&
                    typeof update.lng === "number"
                  ) {
                    applyPosition(
                      {
                        lat: update.lat,
                        lng: update.lng,
                        accuracy: update.accuracy ?? 0,
                        ts: update.ts ?? Date.now(),
                      },
                      false,
                    );
                  }
                } catch {
                  // Not a position update; ignore.
                }
              };
            },
            onIncomingDataChannel: (peerId, channel) => {
              if (role !== "host") return;
              channelsRef.current.set(peerId, channel);
              channel.onopen = () => {
                if (lastPosRef.current && channel.readyState === "open") {
                  try {
                    channel.send(JSON.stringify(lastPosRef.current));
                  } catch {
                    // Channel closed mid-send; the next update will reach them.
                  }
                }
              };
              channel.onclose = () => {
                if (channelsRef.current.get(peerId) === channel) {
                  channelsRef.current.delete(peerId);
                }
              };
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
            // Drop channels/peers from the previous socket that are not
            // in this session's peer list, and rebuild the viewer count
            // from the new connections' state events.
            const alive = new Set(msg.peers);
            for (const id of [...channelsRef.current.keys()]) {
              if (!alive.has(id)) channelsRef.current.delete(id);
            }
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
            channelsRef.current.delete(msg.id);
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
    // Ask for the position first, so a denied permission never creates a room.
    let firstFix: GeolocationPosition;
    try {
      firstFix = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 15000,
        });
      });
    } catch (err) {
      const geoErr = err as GeolocationPositionError;
      setError(geoErr.code === geoErr.PERMISSION_DENIED ? s.errDenied : s.errGeo);
      setBusy(false);
      return;
    }
    let room: CreateRoomResult;
    try {
      room = await createRoom("location", ttl);
    } catch {
      setError(s.errCreate);
      setBusy(false);
      return;
    }
    setCode(room.code);
    setExpiresAt(room.expiresAt);
    expiresAtRef.current = room.expiresAt;
    setPhase("hosting");
    setStatusText("");
    openSocket(room.code, "host");
    const toUpdate = (pos: GeolocationPosition): LocUpdate => ({
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
      accuracy: pos.coords.accuracy,
      // The fix's own timestamp, so viewers see the true age of the position.
      ts: pos.timestamp,
    });
    applyPosition(toUpdate(firstFix), true);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => applyPosition(toUpdate(pos), true),
      (geoErr) => {
        setError(geoErr.code === geoErr.PERMISSION_DENIED ? s.errDenied : s.errGeo);
      },
      { enableHighAccuracy: true, maximumAge: 5000 },
    );
    setBusy(false);
  };

  const startViewer = (rawCode: string) => {
    const roomCode = sanitizeCode(rawCode);
    if (!roomCode) return;
    setError(null);
    setCode(roomCode);
    setExpiresAt(null);
    expiresAtRef.current = null;
    setPosition(null);
    renderedRef.current = null;
    setPhase("viewing");
    setStatusText(s.connecting);
    openSocket(roomCode, "guest");
  };

  const stop = () => {
    teardown();
    setPhase("entry");
    setViewerCount(0);
    setPosition(null);
    setStatusText("");
    setError(null);
  };

  // Arriving with ?code= connects as a viewer straight away.
  useEffect(() => {
    const initial = codeFromUrl();
    if (initial) startViewer(initial);
    return () => teardown();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tick once per second so "updated Xs ago" stays current.
  useEffect(() => {
    if (phase === "entry") return;
    const t = window.setInterval(() => setNowTs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [phase]);

  const copyLink = async () => {
    if (await copyText(roomLink(code))) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const expiry = expiresAt !== null ? expiryDate(expiresAt) : null;

  // Persistent socket-state badge: rendered in the header row for both
  // phases, independent of whether a position has arrived, so a dropped
  // connection can never be hidden behind the last known position.
  const connLabel =
    conn === "connecting"
      ? t("live.connecting")
      : conn === "connected"
        ? t("live.connected")
        : conn === "reconnecting"
          ? t("live.reconnecting")
          : t("live.disconnected");

  // Only reload the map embed when the marker actually moved (~50 m), so
  // the iframe does not flicker on every update.
  let embedSrc: string | null = null;
  if (position) {
    const last = renderedRef.current;
    if (
      !last ||
      Math.abs(last.lat - position.lat) > 0.0005 ||
      Math.abs(last.lng - position.lng) > 0.0005
    ) {
      renderedRef.current = { lat: position.lat, lng: position.lng };
    }
    // Non-null in practice: either a previous render stored a point, or
    // the block above just stored the current position.
    const r = renderedRef.current ?? { lat: position.lat, lng: position.lng };
    embedSrc =
      `https://www.openstreetmap.org/export/embed.html?bbox=` +
      `${(r.lng - 0.01).toFixed(6)},${(r.lat - 0.01).toFixed(6)},` +
      `${(r.lng + 0.01).toFixed(6)},${(r.lat + 0.01).toFixed(6)}` +
      `&layer=mapnik&marker=${r.lat.toFixed(6)},${r.lng.toFixed(6)}`;
  }
  const agoSeconds = position
    ? Math.max(0, Math.round((nowTs - position.ts) / 1000))
    : null;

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
            <label htmlFor="loc-ttl" style={{ display: "block", marginBottom: "6px" }}>
              {s.ttlLabel}
            </label>
            <div className="yt-row">
              <select
                id="loc-ttl"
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
            <label htmlFor="loc-code" style={{ display: "block", marginBottom: "6px" }}>
              {s.orWatch} — {s.codeLabel}
            </label>
            <div className="yt-row">
              <input
                id="loc-code"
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

      {(phase === "hosting" || phase === "viewing") && (
        <div style={{ display: "grid", gap: "12px" }}>
          <div className="yt-row" style={{ flexWrap: "wrap", gap: "16px" }}>
            <span>
              {s.yourCode}: <strong style={{ letterSpacing: "0.08em" }}>{code}</strong>
            </span>
            {phase === "hosting" && (
              <button type="button" className="yt-btn" onClick={() => void copyLink()}>
                {copied ? s.copied : s.copyLink}
              </button>
            )}
            {expiry && (
              <span className="yt-muted">
                {s.expires}: {expiry.toLocaleTimeString(localeTag(locale))}
              </span>
            )}
            {phase === "hosting" && (
              <span className="yt-muted">
                {viewerCount} {s.viewers}
              </span>
            )}
            <span className="yt-muted" aria-live="polite">
              {connLabel}
            </span>
            <button
              type="button"
              className="yt-btn yt-btn-danger"
              onClick={stop}
            >
              {phase === "hosting" ? s.stopSharing : s.stopViewing}
            </button>
          </div>
          {error && (
            <p className="yt-error" role="alert">{error}</p>
          )}
          {position ? (
            <>
              <p style={{ margin: 0 }} aria-live="polite">
                {s.latitude}: {position.lat.toFixed(6)} · {s.longitude}:{" "}
                {position.lng.toFixed(6)} · {s.accuracy}: ±
                {Math.round(position.accuracy)} {s.meters}
                <br />
                <span className="yt-muted">
                  {s.lastUpdate}:{" "}
                  {new Date(position.ts).toLocaleTimeString(
                    localeTag(locale),
                  )}{" "}
                  · {s.updatedAgo} {agoSeconds} {s.secondsAgo}
                </span>
              </p>
              {embedSrc && (
                <iframe
                  title="OpenStreetMap"
                  src={embedSrc}
                  style={{
                    width: "100%",
                    height: "340px",
                    border: "1px solid #ccc",
                    borderRadius: "8px",
                  }}
                  loading="lazy"
                />
              )}
              <div className="yt-row" style={{ flexWrap: "wrap" }}>
                <a className="yt-btn" href="https://map.yunedia.com/">
                  {s.openInMapTool}
                </a>
                <a
                  className="yt-btn"
                  href={`https://www.openstreetmap.org/?mlat=${position.lat.toFixed(6)}&mlon=${position.lng.toFixed(6)}#map=16/${position.lat.toFixed(6)}/${position.lng.toFixed(6)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {s.openInOsm}
                </a>
              </div>
            </>
          ) : (
            <p className="yt-muted" aria-live="polite" style={{ margin: 0 }}>
              {statusText ||
                (phase === "hosting" ? s.waitingPosition : s.waitingHost)}
            </p>
          )}
        </div>
      )}
      <p className="yt-muted" style={{ marginTop: "14px" }}>{s.note}</p>
    </div>
  );
}
