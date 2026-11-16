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

const CHUNK_BYTES = 65536;
const HIGH_WATER = 1024 * 1024;

const STR = {
  en: {
    disclosureTitle: "Before you start",
    disclosures: [
      "The file travels directly between the two browsers over an encrypted WebRTC connection. It never passes through or is stored on a server.",
      "As with any peer-to-peer connection, the other party can see your IP address.",
      "Anyone who has the room code can join while the host is connected. Share it only with the person you want to send to or receive from.",
      "Keep both browser tabs open until the transfer finishes. The room expires after 30 minutes.",
      "Files up to roughly 1 GB are a practical limit: the receiving browser assembles the file in memory.",
    ],
    create: "Create a room",
    creating: "Creating room…",
    orJoin: "or join with a code",
    codeLabel: "Room code",
    codePlaceholder: "e.g. AB3DE7GHJK",
    join: "Join room",
    yourCode: "Room code",
    shareLink: "Share link",
    copy: "Copy",
    copied: "Copied",
    expires: "Expires",
    statusConnecting: "Connecting…",
    statusWaiting: "Waiting for the other side to connect…",
    statusConnected: "Connected. You can send a file in either direction.",
    statusClosed: "The connection has closed.",
    leave: "Leave room",
    pickFile: "Choose a file to send",
    send: "Send file",
    sending: "Sending",
    sent: "Sent",
    receiving: "Receiving",
    received: "Received — ready to download",
    download: "Download",
    errCreate: "The room could not be created. Check your connection and try again.",
    errHostMissing:
      "The host is not connected yet. Ask the sender to create the room first, then try again.",
    errExpired: "This room has expired. Create a new room to continue.",
    errGone: "This room no longer exists. Check the code, or create a new room.",
    errRate: "The connection was closed for sending too much too fast. Rejoin to continue.",
    errFailed: "The connection failed. Check your network and try again.",
    errServer: "The server reported an error:",
    note: "Sending uses 64 KB chunks with backpressure, so large files do not flood the connection. Progress is counted in bytes actually handed to the connection.",
  },
  ja: {
    disclosureTitle: "始める前に",
    disclosures: [
      "ファイルは暗号化された WebRTC 接続で2つのブラウザ間を直接移動します。サーバーを経由したり、サーバーに保存されたりすることはありません。",
      "ピアツーピア接続では、相手に自分の IP アドレスが見えます。これはこの方式の性質です。",
      "ホストが接続している間は、ルームコードを知っている人なら誰でも参加できます。コードは送受信したい相手だけに共有してください。",
      "転送が終わるまで、両方のブラウザタブを開いたままにしてください。ルームは30分で期限切れになります。",
      "受信側のブラウザはファイルをメモリ上で組み立てるため、実用上の上限はおよそ 1 GB です。",
    ],
    create: "ルームを作成",
    creating: "ルームを作成中…",
    orJoin: "またはコードで参加",
    codeLabel: "ルームコード",
    codePlaceholder: "例: AB3DE7GHJK",
    join: "ルームに参加",
    yourCode: "ルームコード",
    shareLink: "共有リンク",
    copy: "コピー",
    copied: "コピー済み",
    expires: "有効期限",
    statusConnecting: "接続中…",
    statusWaiting: "相手の接続を待っています…",
    statusConnected: "接続しました。どちらの方向にもファイルを送れます。",
    statusClosed: "接続が切れました。",
    leave: "ルームを退出",
    pickFile: "送信するファイルを選択",
    send: "ファイルを送信",
    sending: "送信中",
    sent: "送信完了",
    receiving: "受信中",
    received: "受信完了 — ダウンロードできます",
    download: "ダウンロード",
    errCreate: "ルームを作成できませんでした。接続を確認して再度お試しください。",
    errHostMissing:
      "ホストがまだ接続していません。送信者に先にルームを作成してもらってから、再度お試しください。",
    errExpired: "このルームは期限切れです。続けるには新しいルームを作成してください。",
    errGone: "このルームは存在しません。コードを確認するか、新しいルームを作成してください。",
    errRate: "送信が速すぎるため接続が切られました。再参加して続けてください。",
    errFailed: "接続に失敗しました。ネットワークを確認して再度お試しください。",
    errServer: "サーバーからエラーが返されました:",
    note: "送信は 64 KB のチャンクとバックプレッシャー制御で行うため、大きなファイルでも接続を圧迫しません。進捗は実際に接続へ渡したバイト数で数えます。",
  },
  es: {
    disclosureTitle: "Antes de empezar",
    disclosures: [
      "El archivo viaja directamente entre los dos navegadores mediante una conexión WebRTC cifrada. Nunca pasa por un servidor ni se almacena en él.",
      "Como en cualquier conexión entre pares, la otra persona puede ver tu dirección IP.",
      "Cualquiera que tenga el código de la sala puede unirse mientras el anfitrión esté conectado. Compártelo solo con la persona a la que quieres enviar o de la que quieres recibir.",
      "Mantén abiertas ambas pestañas del navegador hasta que finalice la transferencia. La sala vence después de 30 minutos.",
      "Los archivos de hasta aproximadamente 1 GB son un límite práctico: el navegador receptor arma el archivo en memoria.",
    ],
    create: "Crear una sala",
    creating: "Creando la sala…",
    orJoin: "o únete con un código",
    codeLabel: "Código de sala",
    codePlaceholder: "ej.: AB3DE7GHJK",
    join: "Unirse a la sala",
    yourCode: "Código de sala",
    shareLink: "Enlace para compartir",
    copy: "Copiar",
    copied: "Copiado",
    expires: "Vence",
    statusConnecting: "Conectando…",
    statusWaiting: "Esperando a que se conecte la otra persona…",
    statusConnected: "Conectado. Puedes enviar un archivo en cualquier dirección.",
    statusClosed: "La conexión se ha cerrado.",
    leave: "Salir de la sala",
    pickFile: "Elige un archivo para enviar",
    send: "Enviar archivo",
    sending: "Enviando",
    sent: "Enviado",
    receiving: "Recibiendo",
    received: "Recibido: listo para descargar",
    download: "Descargar",
    errCreate: "No se pudo crear la sala. Comprueba tu conexión e inténtalo de nuevo.",
    errHostMissing: "El anfitrión aún no está conectado. Pide al remitente que cree primero la sala y vuelve a intentarlo.",
    errExpired: "Esta sala ha vencido. Crea una nueva para continuar.",
    errGone: "Esta sala ya no existe. Comprueba el código o crea una nueva.",
    errRate: "La conexión se cerró por enviar demasiado y muy rápido. Vuelve a unirte para continuar.",
    errFailed: "La conexión falló. Comprueba tu red e inténtalo de nuevo.",
    errServer: "El servidor informó de un error:",
    note: "El envío usa fragmentos de 64 KB con contrapresión, para que los archivos grandes no saturen la conexión. El progreso se cuenta en bytes realmente entregados a la conexión.",
  },
  fr: {
    disclosureTitle: "Avant de commencer",
    disclosures: [
      "Le fichier transite directement entre les deux navigateurs via une connexion WebRTC chiffrée. Il ne passe jamais par un serveur et n'y est jamais stocké.",
      "Comme pour toute connexion pair à pair, l'autre personne peut voir votre adresse IP.",
      "Toute personne disposant du code de la salle peut la rejoindre tant que l'hôte est connecté. Ne le partagez qu'avec la personne à qui vous voulez envoyer un fichier ou de qui vous voulez en recevoir un.",
      "Gardez les deux onglets du navigateur ouverts jusqu'à la fin du transfert. La salle expire après 30 minutes.",
      "Les fichiers jusqu'à environ 1 Go constituent une limite pratique : le navigateur destinataire assemble le fichier en mémoire.",
    ],
    create: "Créer une salle",
    creating: "Création de la salle…",
    orJoin: "ou rejoignez avec un code",
    codeLabel: "Code de la salle",
    codePlaceholder: "ex. : AB3DE7GHJK",
    join: "Rejoindre la salle",
    yourCode: "Code de la salle",
    shareLink: "Lien de partage",
    copy: "Copier",
    copied: "Copié",
    expires: "Expire",
    statusConnecting: "Connexion…",
    statusWaiting: "En attente de la connexion de l'autre personne…",
    statusConnected: "Connecté. Vous pouvez envoyer un fichier dans les deux sens.",
    statusClosed: "La connexion est fermée.",
    leave: "Quitter la salle",
    pickFile: "Choisissez un fichier à envoyer",
    send: "Envoyer le fichier",
    sending: "Envoi en cours",
    sent: "Envoyé",
    receiving: "Réception en cours",
    received: "Reçu — prêt à télécharger",
    download: "Télécharger",
    errCreate: "La salle n'a pas pu être créée. Vérifiez votre connexion et réessayez.",
    errHostMissing: "L'hôte n'est pas encore connecté. Demandez à l'expéditeur de créer d'abord la salle, puis réessayez.",
    errExpired: "Cette salle a expiré. Créez-en une nouvelle pour continuer.",
    errGone: "Cette salle n'existe plus. Vérifiez le code ou créez-en une nouvelle.",
    errRate: "La connexion a été fermée car vous envoyiez trop et trop vite. Rejoignez la salle pour continuer.",
    errFailed: "La connexion a échoué. Vérifiez votre réseau et réessayez.",
    errServer: "Le serveur a signalé une erreur :",
    note: "L'envoi utilise des fragments de 64 Ko avec contre-pression, afin que les gros fichiers ne saturent pas la connexion. La progression est comptée en octets réellement remis à la connexion.",
  },
  de: {
    disclosureTitle: "Bevor Sie beginnen",
    disclosures: [
      "Die Datei wird über eine verschlüsselte WebRTC-Verbindung direkt zwischen den beiden Browsern übertragen. Sie läuft niemals über einen Server und wird dort auch nicht gespeichert.",
      "Wie bei jeder Peer-to-Peer-Verbindung kann die andere Seite Ihre IP-Adresse sehen.",
      "Jeder, der den Raumcode kennt, kann beitreten, solange der Host verbunden ist. Geben Sie ihn nur an die Person weiter, an die Sie senden oder von der Sie empfangen möchten.",
      "Lassen Sie beide Browser-Tabs geöffnet, bis die Übertragung abgeschlossen ist. Der Raum läuft nach 30 Minuten ab.",
      "Dateien bis etwa 1 GB sind eine praktische Grenze: Der empfangende Browser setzt die Datei im Arbeitsspeicher zusammen.",
    ],
    create: "Raum erstellen",
    creating: "Raum wird erstellt…",
    orJoin: "oder mit einem Code beitreten",
    codeLabel: "Raumcode",
    codePlaceholder: "z. B. AB3DE7GHJK",
    join: "Raum beitreten",
    yourCode: "Raumcode",
    shareLink: "Link zum Teilen",
    copy: "Kopieren",
    copied: "Kopiert",
    expires: "Läuft ab",
    statusConnecting: "Verbindung wird aufgebaut…",
    statusWaiting: "Warten auf die Verbindung der anderen Seite…",
    statusConnected: "Verbunden. Sie können in beide Richtungen eine Datei senden.",
    statusClosed: "Die Verbindung wurde geschlossen.",
    leave: "Raum verlassen",
    pickFile: "Datei zum Senden auswählen",
    send: "Datei senden",
    sending: "Wird gesendet",
    sent: "Gesendet",
    receiving: "Wird empfangen",
    received: "Empfangen — bereit zum Herunterladen",
    download: "Herunterladen",
    errCreate: "Der Raum konnte nicht erstellt werden. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.",
    errHostMissing: "Der Host ist noch nicht verbunden. Bitten Sie den Absender, zuerst den Raum zu erstellen, und versuchen Sie es dann erneut.",
    errExpired: "Dieser Raum ist abgelaufen. Erstellen Sie einen neuen, um fortzufahren.",
    errGone: "Dieser Raum existiert nicht mehr. Prüfen Sie den Code oder erstellen Sie einen neuen Raum.",
    errRate: "Die Verbindung wurde geschlossen, weil zu viel zu schnell gesendet wurde. Treten Sie erneut bei, um fortzufahren.",
    errFailed: "Die Verbindung ist fehlgeschlagen. Prüfen Sie Ihr Netzwerk und versuchen Sie es erneut.",
    errServer: "Der Server hat einen Fehler gemeldet:",
    note: "Beim Senden werden 64-KB-Blöcke mit Gegendruck (Backpressure) verwendet, damit große Dateien die Verbindung nicht überfluten. Der Fortschritt wird in tatsächlich an die Verbindung übergebenen Bytes gezählt.",
  },
  "pt-BR": {
    disclosureTitle: "Antes de começar",
    disclosures: [
      "O arquivo trafega diretamente entre os dois navegadores por uma conexão WebRTC criptografada. Ele nunca passa por um servidor nem é armazenado nele.",
      "Como em qualquer conexão ponto a ponto, a outra pessoa pode ver seu endereço IP.",
      "Qualquer pessoa com o código da sala pode entrar enquanto o anfitrião estiver conectado. Compartilhe-o apenas com a pessoa para quem você quer enviar ou de quem quer receber.",
      "Mantenha as duas abas do navegador abertas até a transferência terminar. A sala expira após 30 minutos.",
      "Arquivos de até aproximadamente 1 GB são um limite prático: o navegador receptor monta o arquivo na memória.",
    ],
    create: "Criar uma sala",
    creating: "Criando a sala…",
    orJoin: "ou entre com um código",
    codeLabel: "Código da sala",
    codePlaceholder: "ex.: AB3DE7GHJK",
    join: "Entrar na sala",
    yourCode: "Código da sala",
    shareLink: "Link de compartilhamento",
    copy: "Copiar",
    copied: "Copiado",
    expires: "Expira",
    statusConnecting: "Conectando…",
    statusWaiting: "Aguardando a conexão da outra pessoa…",
    statusConnected: "Conectado. Você pode enviar um arquivo em qualquer direção.",
    statusClosed: "A conexão foi encerrada.",
    leave: "Sair da sala",
    pickFile: "Escolha um arquivo para enviar",
    send: "Enviar arquivo",
    sending: "Enviando",
    sent: "Enviado",
    receiving: "Recebendo",
    received: "Recebido — pronto para baixar",
    download: "Baixar",
    errCreate: "Não foi possível criar a sala. Verifique sua conexão e tente novamente.",
    errHostMissing: "O anfitrião ainda não está conectado. Peça ao remetente que crie a sala primeiro e tente novamente.",
    errExpired: "Esta sala expirou. Crie uma nova para continuar.",
    errGone: "Esta sala não existe mais. Verifique o código ou crie uma nova sala.",
    errRate: "A conexão foi encerrada por enviar muito e rápido demais. Entre novamente para continuar.",
    errFailed: "A conexão falhou. Verifique sua rede e tente novamente.",
    errServer: "O servidor relatou um erro:",
    note: "O envio usa blocos de 64 KB com contrapressão, para que arquivos grandes não sobrecarreguem a conexão. O progresso é contado em bytes efetivamente entregues à conexão.",
  },
  ko: {
    disclosureTitle: "시작하기 전에",
    disclosures: [
      "파일은 암호화된 WebRTC 연결을 통해 두 브라우저 사이를 직접 이동합니다. 서버를 거치거나 서버에 저장되는 일은 없습니다.",
      "모든 P2P 연결과 마찬가지로, 상대방이 내 IP 주소를 볼 수 있습니다.",
      "호스트가 연결되어 있는 동안에는 방 코드를 가진 누구나 참여할 수 있습니다. 보내거나 받고 싶은 상대에게만 공유하세요.",
      "전송이 끝날 때까지 양쪽 브라우저 탭을 모두 열어 두세요. 방은 30분 후에 만료됩니다.",
      "수신 측 브라우저가 파일을 메모리에서 조립하므로, 실용적인 한도는 약 1GB입니다.",
    ],
    create: "방 만들기",
    creating: "방 만드는 중…",
    orJoin: "또는 코드로 참여",
    codeLabel: "방 코드",
    codePlaceholder: "예: AB3DE7GHJK",
    join: "방 참여",
    yourCode: "방 코드",
    shareLink: "공유 링크",
    copy: "복사",
    copied: "복사됨",
    expires: "만료",
    statusConnecting: "연결 중…",
    statusWaiting: "상대방의 연결을 기다리는 중…",
    statusConnected: "연결되었습니다. 어느 방향으로든 파일을 보낼 수 있습니다.",
    statusClosed: "연결이 종료되었습니다.",
    leave: "방 나가기",
    pickFile: "보낼 파일 선택",
    send: "파일 보내기",
    sending: "보내는 중",
    sent: "전송 완료",
    receiving: "받는 중",
    received: "수신 완료 — 다운로드할 수 있습니다",
    download: "다운로드",
    errCreate: "방을 만들 수 없었습니다. 연결을 확인하고 다시 시도하세요.",
    errHostMissing: "호스트가 아직 연결되지 않았습니다. 보내는 사람에게 먼저 방을 만들어 달라고 한 뒤 다시 시도하세요.",
    errExpired: "이 방은 만료되었습니다. 계속하려면 새 방을 만드세요.",
    errGone: "이 방은 더 이상 존재하지 않습니다. 코드를 확인하거나 새 방을 만드세요.",
    errRate: "너무 많이, 너무 빠르게 전송하여 연결이 종료되었습니다. 다시 참여해서 계속하세요.",
    errFailed: "연결에 실패했습니다. 네트워크를 확인하고 다시 시도하세요.",
    errServer: "서버에서 오류가 보고되었습니다:",
    note: "전송은 백프레셔가 적용된 64KB 청크를 사용하므로 큰 파일도 연결을 압도하지 않습니다. 진행률은 실제로 연결에 전달된 바이트 수로 계산됩니다.",
  },
  "zh-Hans": {
    disclosureTitle: "开始前须知",
    disclosures: [
      "文件通过加密的 WebRTC 连接在两个浏览器之间直接传输，永远不会经过服务器，也不会存储在服务器上。",
      "与任何点对点连接一样，对方可以看到你的 IP 地址。",
      "只要主持人保持连接，任何拥有房间代码的人都可以加入。只应把代码分享给想要发送或接收文件的对象。",
      "在传输完成之前，请保持两个浏览器标签页都打开。房间将在 30 分钟后过期。",
      "约 1 GB 是实际可行的上限：接收方浏览器会在内存中组装文件。",
    ],
    create: "创建房间",
    creating: "正在创建房间…",
    orJoin: "或使用代码加入",
    codeLabel: "房间代码",
    codePlaceholder: "例如 AB3DE7GHJK",
    join: "加入房间",
    yourCode: "房间代码",
    shareLink: "共享链接",
    copy: "复制",
    copied: "已复制",
    expires: "到期时间",
    statusConnecting: "正在连接…",
    statusWaiting: "正在等待对方连接…",
    statusConnected: "已连接。双方都可以发送文件。",
    statusClosed: "连接已关闭。",
    leave: "离开房间",
    pickFile: "选择要发送的文件",
    send: "发送文件",
    sending: "正在发送",
    sent: "已发送",
    receiving: "正在接收",
    received: "已接收 — 可以下载",
    download: "下载",
    errCreate: "无法创建房间。请检查你的连接后重试。",
    errHostMissing: "主持人尚未连接。请让发送方先创建房间，然后再试一次。",
    errExpired: "此房间已过期。请创建新房间以继续。",
    errGone: "此房间已不存在。请检查代码，或创建新房间。",
    errRate: "由于发送过多过快，连接已被关闭。请重新加入以继续。",
    errFailed: "连接失败。请检查你的网络后重试。",
    errServer: "服务器报告了错误：",
    note: "发送采用带背压控制的 64 KB 分块，因此大文件不会压垮连接。进度按实际交给连接的字节数计算。",
  },
  "zh-Hant": {
    disclosureTitle: "開始前須知",
    disclosures: [
      "檔案透過加密的 WebRTC 連線在兩個瀏覽器之間直接傳輸，永遠不會經過伺服器，也不會儲存在伺服器上。",
      "與任何點對點連線一樣，對方可以看到你的 IP 位址。",
      "只要主持人保持連線，任何擁有房間代碼的人都可以加入。只應把代碼分享給想要傳送或接收檔案的對象。",
      "在傳輸完成之前，請保持兩個瀏覽器分頁都開啟。房間將在 30 分鐘後過期。",
      "約 1 GB 是實際可行的上限：接收方瀏覽器會在記憶體中組裝檔案。",
    ],
    create: "建立房間",
    creating: "正在建立房間…",
    orJoin: "或使用代碼加入",
    codeLabel: "房間代碼",
    codePlaceholder: "例如 AB3DE7GHJK",
    join: "加入房間",
    yourCode: "房間代碼",
    shareLink: "共享連結",
    copy: "複製",
    copied: "已複製",
    expires: "到期時間",
    statusConnecting: "正在連線…",
    statusWaiting: "正在等待對方連線…",
    statusConnected: "已連線。雙方都可以傳送檔案。",
    statusClosed: "連線已關閉。",
    leave: "離開房間",
    pickFile: "選擇要傳送的檔案",
    send: "傳送檔案",
    sending: "正在傳送",
    sent: "已傳送",
    receiving: "正在接收",
    received: "已接收 — 可以下載",
    download: "下載",
    errCreate: "無法建立房間。請檢查你的連線後重試。",
    errHostMissing: "主持人尚未連線。請讓傳送方先建立房間，然後再試一次。",
    errExpired: "此房間已過期。請建立新房間以繼續。",
    errGone: "此房間已不存在。請檢查代碼，或建立新房間。",
    errRate: "由於傳送過多過快，連線已被關閉。請重新加入以繼續。",
    errFailed: "連線失敗。請檢查你的網路後重試。",
    errServer: "伺服器回報了錯誤：",
    note: "傳送採用帶背壓控制的 64 KB 分塊，因此大檔案不會壓垮連線。進度按實際交給連線的位元組數計算。",
  },
  hi: {
    disclosureTitle: "शुरू करने से पहले",
    disclosures: [
      "फ़ाइल एन्क्रिप्टेड WebRTC कनेक्शन से दोनों ब्राउज़रों के बीच सीधे जाती है। यह कभी किसी सर्वर से नहीं गुज़रती और न ही वहाँ संग्रहीत होती है।",
      "किसी भी पीयर-टू-पीयर कनेक्शन की तरह, दूसरा पक्ष आपका IP पता देख सकता है।",
      "जब तक होस्ट कनेक्ट है, रूम कोड वाला कोई भी व्यक्ति जुड़ सकता है। इसे केवल उसी व्यक्ति के साथ साझा करें जिसे आप भेजना चाहते हैं या जिससे प्राप्त करना चाहते हैं।",
      "ट्रांसफ़र पूरा होने तक दोनों ब्राउज़र टैब खुले रखें। रूम 30 मिनट बाद समाप्त हो जाता है।",
      "लगभग 1 GB तक की फ़ाइलें व्यावहारिक सीमा हैं: प्राप्त करने वाला ब्राउज़र फ़ाइल को मेमोरी में जोड़ता है।",
    ],
    create: "रूम बनाएं",
    creating: "रूम बनाया जा रहा है…",
    orJoin: "या कोड से जुड़ें",
    codeLabel: "रूम कोड",
    codePlaceholder: "जैसे AB3DE7GHJK",
    join: "रूम में जुड़ें",
    yourCode: "रूम कोड",
    shareLink: "शेयर लिंक",
    copy: "कॉपी करें",
    copied: "कॉपी हो गया",
    expires: "समाप्ति",
    statusConnecting: "कनेक्ट हो रहा है…",
    statusWaiting: "दूसरे पक्ष के कनेक्ट होने की प्रतीक्षा है…",
    statusConnected: "कनेक्ट हो गया। आप किसी भी दिशा में फ़ाइल भेज सकते हैं।",
    statusClosed: "कनेक्शन बंद हो गया है।",
    leave: "रूम छोड़ें",
    pickFile: "भेजने के लिए फ़ाइल चुनें",
    send: "फ़ाइल भेजें",
    sending: "भेजा जा रहा है",
    sent: "भेज दिया गया",
    receiving: "प्राप्त हो रहा है",
    received: "प्राप्त हो गया — डाउनलोड के लिए तैयार",
    download: "डाउनलोड करें",
    errCreate: "रूम नहीं बनाया जा सका। अपना कनेक्शन जांचें और फिर से प्रयास करें।",
    errHostMissing: "होस्ट अभी कनेक्ट नहीं है। भेजने वाले से पहले रूम बनाने को कहें, फिर फिर से प्रयास करें।",
    errExpired: "इस रूम की समय-सीमा समाप्त हो गई है। जारी रखने के लिए नया रूम बनाएं।",
    errGone: "यह रूम अब मौजूद नहीं है। कोड जांचें या नया रूम बनाएं।",
    errRate: "बहुत अधिक और बहुत तेज़ भेजने के कारण कनेक्शन बंद कर दिया गया। जारी रखने के लिए फिर से जुड़ें।",
    errFailed: "कनेक्शन विफल रहा। अपना नेटवर्क जांचें और फिर से प्रयास करें।",
    errServer: "सर्वर ने त्रुटि बताई:",
    note: "भेजने में बैकप्रेशर के साथ 64 KB के टुकड़े उपयोग होते हैं, ताकि बड़ी फ़ाइलें कनेक्शन पर बोझ न डालें। प्रगति वास्तव में कनेक्शन को सौंपे गए बाइट्स से गिनी जाती है।",
  },
  ar: {
    disclosureTitle: "قبل أن تبدأ",
    disclosures: [
      "ينتقل الملف مباشرة بين المتصفحين عبر اتصال WebRTC مشفّر. لا يمرّ أبدًا عبر خادم ولا يُخزَّن عليه.",
      "كما في أي اتصال نظير إلى نظير، يمكن للطرف الآخر رؤية عنوان IP الخاص بك.",
      "يمكن لأي شخص لديه رمز الغرفة الانضمام ما دام المضيف متصلًا. شاركه فقط مع الشخص الذي تريد الإرسال إليه أو الاستلام منه.",
      "أبقِ علامتي تبويب المتصفح مفتوحتين حتى ينتهي النقل. تنتهي الغرفة بعد 30 دقيقة.",
      "الملفات حتى 1 غيغابايت تقريبًا هي حد عملي: إذ يجمع المتصفح المستقبِل الملف في الذاكرة.",
    ],
    create: "إنشاء غرفة",
    creating: "جارٍ إنشاء الغرفة…",
    orJoin: "أو انضم برمز",
    codeLabel: "رمز الغرفة",
    codePlaceholder: "مثال: AB3DE7GHJK",
    join: "الانضمام إلى الغرفة",
    yourCode: "رمز الغرفة",
    shareLink: "رابط المشاركة",
    copy: "نسخ",
    copied: "تم النسخ",
    expires: "ينتهي",
    statusConnecting: "جارٍ الاتصال…",
    statusWaiting: "في انتظار اتصال الطرف الآخر…",
    statusConnected: "تم الاتصال. يمكنك إرسال ملف في أي اتجاه.",
    statusClosed: "أُغلق الاتصال.",
    leave: "مغادرة الغرفة",
    pickFile: "اختر ملفًا لإرساله",
    send: "إرسال الملف",
    sending: "جارٍ الإرسال",
    sent: "تم الإرسال",
    receiving: "جارٍ الاستلام",
    received: "تم الاستلام — جاهز للتنزيل",
    download: "تنزيل",
    errCreate: "تعذّر إنشاء الغرفة. تحقق من اتصالك وحاول مرة أخرى.",
    errHostMissing: "المضيف غير متصل بعد. اطلب من المُرسل إنشاء الغرفة أولًا، ثم حاول مرة أخرى.",
    errExpired: "انتهت هذه الغرفة. أنشئ غرفة جديدة للمتابعة.",
    errGone: "لم تعد هذه الغرفة موجودة. تحقق من الرمز أو أنشئ غرفة جديدة.",
    errRate: "أُغلق الاتصال بسبب الإرسال الكثير والسريع جدًا. أعد الانضمام للمتابعة.",
    errFailed: "فشل الاتصال. تحقق من شبكتك وحاول مرة أخرى.",
    errServer: "أبلغ الخادم عن خطأ:",
    note: "يستخدم الإرسال أجزاء بحجم 64 كيلوبايت مع التحكم في الضغط العكسي، حتى لا تُغرق الملفات الكبيرة الاتصال. يُحسب التقدم بالبايتات التي سُلّمت فعليًا إلى الاتصال.",
  },
  id: {
    disclosureTitle: "Sebelum memulai",
    disclosures: [
      "File berpindah langsung di antara kedua browser melalui koneksi WebRTC terenkripsi. File tidak pernah melewati atau disimpan di server.",
      "Seperti koneksi peer-to-peer lainnya, pihak lain dapat melihat alamat IP Anda.",
      "Siapa pun yang memiliki kode ruangan dapat bergabung selama host terhubung. Bagikan hanya kepada orang yang ingin Anda kirimi atau yang ingin Anda terima file darinya.",
      "Biarkan kedua tab browser tetap terbuka sampai transfer selesai. Ruangan berakhir setelah 30 menit.",
      "File hingga sekitar 1 GB adalah batas praktis: browser penerima merakit file di memori.",
    ],
    create: "Buat ruangan",
    creating: "Membuat ruangan…",
    orJoin: "atau bergabung dengan kode",
    codeLabel: "Kode ruangan",
    codePlaceholder: "mis. AB3DE7GHJK",
    join: "Gabung ruangan",
    yourCode: "Kode ruangan",
    shareLink: "Tautan berbagi",
    copy: "Salin",
    copied: "Disalin",
    expires: "Berakhir",
    statusConnecting: "Menghubungkan…",
    statusWaiting: "Menunggu pihak lain terhubung…",
    statusConnected: "Terhubung. Anda dapat mengirim file ke arah mana pun.",
    statusClosed: "Koneksi telah ditutup.",
    leave: "Keluar ruangan",
    pickFile: "Pilih file untuk dikirim",
    send: "Kirim file",
    sending: "Mengirim",
    sent: "Terkirim",
    receiving: "Menerima",
    received: "Diterima — siap diunduh",
    download: "Unduh",
    errCreate: "Ruangan tidak dapat dibuat. Periksa koneksi Anda dan coba lagi.",
    errHostMissing: "Host belum terhubung. Minta pengirim membuat ruangan terlebih dahulu, lalu coba lagi.",
    errExpired: "Ruangan ini telah berakhir. Buat ruangan baru untuk melanjutkan.",
    errGone: "Ruangan ini sudah tidak ada. Periksa kodenya, atau buat ruangan baru.",
    errRate: "Koneksi ditutup karena mengirim terlalu banyak dan terlalu cepat. Bergabunglah kembali untuk melanjutkan.",
    errFailed: "Koneksi gagal. Periksa jaringan Anda dan coba lagi.",
    errServer: "Server melaporkan kesalahan:",
    note: "Pengiriman menggunakan potongan 64 KB dengan backpressure, sehingga file besar tidak membanjiri koneksi. Kemajuan dihitung dari byte yang benar-benar diserahkan ke koneksi.",
  },
} as const;

type Phase = "entry" | "active";
type ConnStatus = "connecting" | "waiting" | "connected" | "closed";

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export default function FileShare({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  const t = createTranslator(locale);
  const [phase, setPhase] = useState<Phase>("entry");
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const [joinCode, setJoinCode] = useState(() => codeFromUrl());
  const [expiresAt, setExpiresAt] = useState<number | string | null>(null);
  const [status, setStatus] = useState<ConnStatus>("connecting");
  const [conn, setConn] = useState<
    "connecting" | "connected" | "reconnecting" | "closed"
  >("connecting");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [sendState, setSendState] = useState<
    { sent: number; total: number; done: boolean } | null
  >(null);
  const [recvState, setRecvState] = useState<
    { name: string; size: number; received: number } | null
  >(null);
  const [downloadInfo, setDownloadInfo] = useState<
    { name: string; size: number; url: string } | null
  >(null);

  const wsRef = useRef<WebSocket | null>(null);
  const sessionRef = useRef<RoomSession | null>(null);
  const expiresAtRef = useRef<number | string | null>(null);
  const pmRef = useRef<PeerManager | null>(null);
  const channelRef = useRef<RTCDataChannel | null>(null);
  const joinedRef = useRef(false);
  const closingRef = useRef(false);
  const roleRef = useRef<"host" | "guest">("host");
  const sendingRef = useRef(false);
  const recvRef = useRef<{
    name: string;
    size: number;
    mime: string;
    chunks: ArrayBuffer[];
    received: number;
  } | null>(null);
  const downloadUrlRef = useRef<string | null>(null);
  const lastProgressRef = useRef(0);

  const errorForClose = (closeCode: number): string => {
    if (closeCode === CLOSE.EXPIRED) return s.errExpired;
    if (closeCode === CLOSE.GONE) return s.errGone;
    if (closeCode === CLOSE.RATE_LIMIT) return s.errRate;
    if (!joinedRef.current && roleRef.current === "guest") return s.errHostMissing;
    return s.errFailed;
  };

  const attachChannel = (channel: RTCDataChannel) => {
    channelRef.current = channel;
    channel.binaryType = "arraybuffer";
    try {
      channel.bufferedAmountLowThreshold = HIGH_WATER;
    } catch {
      // Older browsers may not allow setting the threshold; sending polls instead.
    }
    channel.onopen = () => setStatus("connected");
    channel.onclose = () => {
      if (channelRef.current !== channel) return;
      // While the room session is (re)connecting, the channel state is
      // transitional; the session state drives what is displayed.
      const st = sessionRef.current?.state;
      if (st !== "reconnecting" && st !== "connecting") setStatus("closed");
    };
    channel.onmessage = (ev) => {
      if (typeof ev.data === "string") {
        let msg: { kind?: string; name?: string; size?: number; mime?: string };
        try {
          msg = JSON.parse(ev.data) as typeof msg;
        } catch {
          return;
        }
        if (msg.kind === "meta") {
          recvRef.current = {
            name: msg.name ?? "download",
            size: msg.size ?? 0,
            mime: msg.mime ?? "application/octet-stream",
            chunks: [],
            received: 0,
          };
          setDownloadInfo(null);
          setRecvState({
            name: recvRef.current.name,
            size: recvRef.current.size,
            received: 0,
          });
        } else if (msg.kind === "done" && recvRef.current) {
          const r = recvRef.current;
          const blob = new Blob(r.chunks, { type: r.mime });
          if (downloadUrlRef.current) URL.revokeObjectURL(downloadUrlRef.current);
          const url = URL.createObjectURL(blob);
          downloadUrlRef.current = url;
          setDownloadInfo({ name: r.name, size: blob.size, url });
          recvRef.current = null;
        }
        return;
      }
      const r = recvRef.current;
      if (!r) return;
      const buf = ev.data as ArrayBuffer;
      r.chunks.push(buf);
      r.received += buf.byteLength;
      const now = performance.now();
      if (now - lastProgressRef.current > 150 || r.received >= r.size) {
        lastProgressRef.current = now;
        setRecvState({ name: r.name, size: r.size, received: r.received });
      }
    };
  };

  const openSocket = (roomCode: string, role: "host" | "guest") => {
    roleRef.current = role;
    joinedRef.current = false;
    closingRef.current = false;
    setStatus("connecting");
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
        // A transfer in flight on the old channel does not resume; the
        // receiver discards the partial file and the sender can re-send.
        pm?.closeAll();
        pm = new PeerManager(ws, role, {
          dataChannels: role === "guest" ? ["file"] : [],
          callbacks: {
            onDataChannel: (_peerId, channel) => attachChannel(channel),
            onIncomingDataChannel: (_peerId, channel) => attachChannel(channel),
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
            if (role === "guest") {
              for (const peerId of msg.peers) {
                void pm.handlePeerJoined(peerId);
              }
            }
            setStatus("waiting");
            break;
          }
          case "peer-joined": {
            if (role === "guest") void pm.handlePeerJoined(msg.id);
            break;
          }
          case "peer-left": {
            pm.handlePeerLeft(msg.id);
            if (channelRef.current?.readyState !== "open") setStatus("waiting");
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
      onReconnected: () => {
        // Until the new data channel opens, show "connecting" rather than
        // the stale "closed" left behind by the old channel.
        setStatus("connecting");
        recvRef.current = null;
        setRecvState(null);
      },
      onFinalClose: (closeCode) => {
        setStatus("closed");
        if (!joinedRef.current || closeCode === CLOSE.EXPIRED || closeCode === CLOSE.GONE) {
          setError(errorForClose(closeCode));
        }
      },
    });
    sessionRef.current = session;
    wsRef.current = session.socket;
  };

  const teardown = () => {
    closingRef.current = true;
    pmRef.current?.closeAll();
    pmRef.current = null;
    sessionRef.current?.close();
    sessionRef.current = null;
    wsRef.current = null;
    channelRef.current = null;
    joinedRef.current = false;
    sendingRef.current = false;
  };

  const startHost = async () => {
    setError(null);
    setBusy(true);
    try {
      const room = await createRoom("file", 30);
      setCode(room.code);
      setExpiresAt(room.expiresAt);
      expiresAtRef.current = room.expiresAt;
      setPhase("active");
      openSocket(room.code, "host");
    } catch {
      setError(s.errCreate);
    } finally {
      setBusy(false);
    }
  };

  const startGuest = (rawCode: string) => {
    const roomCode = sanitizeCode(rawCode);
    if (!roomCode) return;
    setError(null);
    setCode(roomCode);
    setExpiresAt(null);
    expiresAtRef.current = null;
    setPhase("active");
    openSocket(roomCode, "guest");
  };

  const leave = () => {
    teardown();
    setPhase("entry");
    setStatus("connecting");
    setSendState(null);
    setRecvState(null);
    setSelectedFile(null);
    setError(null);
  };

  // Arriving with ?code= connects as a guest straight away.
  useEffect(() => {
    const initial = codeFromUrl();
    if (initial) startGuest(initial);
    return () => {
      teardown();
      if (downloadUrlRef.current) URL.revokeObjectURL(downloadUrlRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sendFile = async () => {
    const channel = channelRef.current;
    const file = selectedFile;
    if (!channel || channel.readyState !== "open" || !file || sendingRef.current) return;
    sendingRef.current = true;
    setSending(true);
    setSendState({ sent: 0, total: file.size, done: false });
    try {
      channel.send(
        JSON.stringify({
          kind: "meta",
          name: file.name,
          size: file.size,
          mime: file.type || "application/octet-stream",
        }),
      );
      let offset = 0;
      while (offset < file.size) {
        while (channel.bufferedAmount > HIGH_WATER) {
          await new Promise((r) => setTimeout(r, 50));
        }
        const slice = file.slice(offset, offset + CHUNK_BYTES);
        const buf = await slice.arrayBuffer();
        channel.send(buf);
        offset += buf.byteLength;
        const now = performance.now();
        if (now - lastProgressRef.current > 150 || offset >= file.size) {
          lastProgressRef.current = now;
          setSendState({ sent: offset, total: file.size, done: false });
        }
      }
      channel.send(JSON.stringify({ kind: "done" }));
      setSendState({ sent: file.size, total: file.size, done: true });
    } catch {
      setError(s.errFailed);
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };

  const copyLink = async () => {
    if (await copyText(roomLink(code))) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const expiry = expiresAt !== null ? expiryDate(expiresAt) : null;
  const connected = status === "connected";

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
            <button
              type="button"
              className="yt-btn yt-btn-primary"
              disabled={busy}
              onClick={() => void startHost()}
            >
              {busy ? s.creating : s.create}
            </button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              startGuest(joinCode);
            }}
          >
            <label htmlFor="fs-code" style={{ display: "block", marginBottom: "6px" }}>
              {s.orJoin} — {s.codeLabel}
            </label>
            <div className="yt-row">
              <input
                id="fs-code"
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
        <div style={{ display: "grid", gap: "14px" }}>
          <div className="yt-row" style={{ flexWrap: "wrap", gap: "16px" }}>
            <span>
              {s.yourCode}: <strong style={{ letterSpacing: "0.08em" }}>{code}</strong>
            </span>
            <button type="button" className="yt-btn" onClick={() => void copyLink()}>
              {copied ? s.copied : `${s.copy} ${s.shareLink}`}
            </button>
            {expiry && (
              <span className="yt-muted">
                {s.expires}: {expiry.toLocaleTimeString(localeTag(locale))}
              </span>
            )}
            <button type="button" className="yt-btn yt-btn-danger" onClick={leave}>
              {s.leave}
            </button>
          </div>
          <p aria-live="polite" className="yt-muted" style={{ margin: 0 }}>
            {conn === "reconnecting"
              ? t("live.reconnecting")
              : conn === "closed"
                ? s.statusClosed
                : status === "connecting"
                  ? s.statusConnecting
                  : status === "waiting"
                    ? s.statusWaiting
                    : status === "connected"
                      ? s.statusConnected
                      : s.statusClosed}
          </p>
          {error && (
            <p className="yt-error" role="alert">{error}</p>
          )}

          <div>
            <label htmlFor="fs-file" style={{ display: "block", marginBottom: "6px" }}>
              {s.pickFile}
            </label>
            <div className="yt-row" style={{ flexWrap: "wrap" }}>
              <input
                id="fs-file"
                type="file"
                onChange={(e) => {
                  setSelectedFile(e.target.files?.[0] ?? null);
                  setSendState(null);
                }}
              />
              <button
                type="button"
                className="yt-btn yt-btn-primary"
                disabled={!connected || !selectedFile || sending}
                onClick={() => void sendFile()}
              >
                {s.send}
              </button>
            </div>
            {selectedFile && (
              <p className="yt-muted" style={{ margin: "6px 0 0" }}>
                {selectedFile.name} · {formatBytes(selectedFile.size)}
              </p>
            )}
            {sendState && (
              <div style={{ marginTop: "8px" }}>
                <progress
                  value={sendState.sent}
                  max={sendState.total || 1}
                  style={{ width: "100%" }}
                />
                <p className="yt-muted" style={{ margin: "4px 0 0" }}>
                  {sendState.done ? s.sent : s.sending}: {formatBytes(sendState.sent)} /{" "}
                  {formatBytes(sendState.total)}
                </p>
              </div>
            )}
          </div>

          {(recvState || downloadInfo) && (
            <div>
              {recvState && !downloadInfo && (
                <>
                  <progress
                    value={recvState.received}
                    max={recvState.size || 1}
                    style={{ width: "100%" }}
                  />
                  <p className="yt-muted" style={{ margin: "4px 0 0" }}>
                    {s.receiving}: {recvState.name} · {formatBytes(recvState.received)} /{" "}
                    {formatBytes(recvState.size)}
                  </p>
                </>
              )}
              {downloadInfo && (
                <p style={{ margin: 0 }}>
                  {s.received}: {downloadInfo.name} · {formatBytes(downloadInfo.size)}{" "}
                  <a
                    className="yt-btn yt-btn-primary"
                    href={downloadInfo.url}
                    download={downloadInfo.name}
                    style={{ marginLeft: "10px" }}
                  >
                    {s.download}
                  </a>
                </p>
              )}
            </div>
          )}
        </div>
      )}
      <p className="yt-muted" style={{ marginTop: "14px" }}>{s.note}</p>
    </div>
  );
}
