import type { Locale } from "@yunedia/i18n";

/**
 * Body copy for the schedule pages (how-to, notes, FAQ and the event
 * view page header), keyed by locale. `notes` entries are HTML and may
 * contain <strong> emphasis. Lookups fall back to English.
 */
export interface SchedulePageStrings {
  howto: string[];
  notes: string[];
  faq: { q: string; a: string }[];
  viewTitle: string;
  viewDescription: string;
  viewNotes: string;
}

export const PAGE_STRINGS: { en: SchedulePageStrings } & Partial<
  Record<Locale, SchedulePageStrings>
> = {
  "en": {
    "howto": [
      "Enter an event title and, if you like, your name as the organizer.",
      "Add the candidate dates and times (up to 50). Times are entered in your own time zone.",
      "Press “Create event” and send the share link to everyone you want to invite.",
      "Each person opens the link, enters their name, and marks every candidate as yes, maybe or no. Everyone's answers appear in one grid on the event page."
    ],
    "notes": [
      "This tool uses the link itself as the invitation, so no account is needed. In return, <strong>anyone who has the link can view the event and respond to it</strong>. The link contains a random, unguessable ID, but if a recipient forwards the link, that person can view and respond too.",
      "<strong>Respondents' names and answers are visible to everyone who has the link.</strong> If you do not want to use your real name, use a nickname your group will recognize.",
      "Unlike most Yunedia tools, events and responses are stored on a server (Cloudflare) so the coordination can work. <strong>Each event and all of its responses are automatically deleted 90 days after creation.</strong> The data is not used for any other purpose."
    ],
    "faq": [
      {
        "q": "Do I need an account?",
        "a": "No. Creating an event and responding both work without an account. Names are not verified; treat them as display names within your group."
      },
      {
        "q": "How do I change my answers?",
        "a": "On the event page, enter the same name you used before and your previous answers load into the editor. Change them and save to overwrite."
      },
      {
        "q": "Which time zone are the times shown in?",
        "a": "The organizer enters candidate times in their own time zone, and each visitor sees them converted to theirs. The event page states which time zone is being used for display."
      },
      {
        "q": "Can I delete an event early?",
        "a": "There is currently no manual delete for organizers. Events are deleted automatically 90 days after creation. If you never share the link, in practice nobody can reach the event."
      }
    ],
    "viewTitle": "Event responses – Yunedia Tools",
    "viewDescription": "See everyone's availability for a shared event and add your own response.",
    "viewNotes": "This page opens only for people who have the link. Respondents' names and answers are visible to everyone with the link. The event and its responses are stored on a server (Cloudflare) and are automatically deleted 90 days after creation. No account is needed, and names are unverified display names."
  },
  "ja": {
    "howto": [
      "イベント名と、必要なら主催者名を入力する。",
      "候補日時を追加する（最大50件）。時刻はあなたのタイムゾーンで入力する。",
      "「イベントを作成」を押すと共有リンクが発行されるので、招待したい人全員に送る。",
      "回答者はリンクを開き、名前と候補ごとの都合（参加できる・未定・参加できない）を保存する。全員の回答はイベントページの一覧で確認できる。"
    ],
    "notes": [
      "このツールはリンクがそのまま参加権限になる仕組みで、アカウント登録は不要。その代わり、<strong>リンクを知っている人は誰でもイベントを閲覧し、回答できる</strong>。リンクは推測できないランダムなIDを含んでいるが、受け取った人が他の人に転送すれば、その人も閲覧・回答できるようになる。",
      "<strong>回答者の名前と回答は、リンクを知っている全員に表示される。</strong>本名を使いたくない場合は、グループ内で分かるニックネームを使ってほしい。",
      "イベントと回答は、調整を成立させるためにサーバー（Cloudflare）に保存される、Yunedia Tools では例外的なツール。<strong>作成から90日後にイベントとすべての回答は自動で削除される</strong>。それ以外の目的でデータを使うことはない。"
    ],
    "faq": [
      {
        "q": "アカウントは必要？",
        "a": "不要。イベントの作成も回答もアカウントなしで行える。回答者の本人確認は行わないため、名前はグループ内での表示名として扱ってほしい。"
      },
      {
        "q": "回答を変更したい",
        "a": "イベントページで同じ名前を入力すると、以前の回答が読み込まれる。変更して保存すれば上書きされる。"
      },
      {
        "q": "時刻はどのタイムゾーンで表示される？",
        "a": "主催者は自分のタイムゾーンで候補を入力し、見る人は各自のタイムゾーンに変換されて表示される。ページ上に現在の表示タイムゾーンが明示される。"
      },
      {
        "q": "イベントを早めに削除できる？",
        "a": "現在、主催者による手動削除の機能はない。イベントは作成から90日後に自動で削除される。リンクを共有しなければ、実質的に誰もアクセスできない。"
      }
    ],
    "viewTitle": "イベントの回答状況 – Yunedia Tools",
    "viewDescription": "共有されたイベントの候補日時に対する全員の回答を確認し、自分の都合を追加できるページ。",
    "viewNotes": "このページはリンクを知っている人だけが開ける。回答者の名前と回答はリンクを知っている全員に表示される。イベントと回答はサーバー（Cloudflare）に保存され、作成から90日後に自動で削除される。アカウントは不要で、名前は本人確認されない表示名として扱われる。"
  },
  "es": {
    "faq": [
      {
        "a": "No. Tanto crear un evento como responder funcionan sin una cuenta. Los nombres no se verifican; trátalos como nombres visibles dentro de tu grupo.",
        "q": "¿Necesito una cuenta?"
      },
      {
        "a": "En la página del evento, introduce el mismo nombre que usaste antes y tus respuestas anteriores se cargarán en el editor. Cámbialas y guarda para sobrescribirlas.",
        "q": "¿Cómo cambio mis respuestas?"
      },
      {
        "a": "La persona organizadora introduce las horas candidatas en su propia zona horaria, y cada visitante las ve convertidas a la suya. La página del evento indica qué zona horaria se está utilizando para la visualización.",
        "q": "¿En qué zona horaria se muestran las horas?"
      },
      {
        "a": "Actualmente no existe una eliminación manual para los organizadores. Los eventos se eliminan automáticamente 90 días después de su creación. Si nunca compartes el enlace, en la práctica nadie podrá acceder al evento.",
        "q": "¿Puedo eliminar un evento antes de tiempo?"
      }
    ],
    "howto": [
      "Introduce un título para el evento y, si quieres, tu nombre como organizador.",
      "Añade las fechas y horas candidatas (hasta 50). Las horas se introducen en tu propia zona horaria.",
      "Pulsa «Crear evento» y envía el enlace para compartir a todas las personas que quieras invitar.",
      "Cada persona abre el enlace, introduce su nombre y marca cada propuesta como sí, tal vez o no. Las respuestas de todos aparecen en una sola tabla en la página del evento."
    ],
    "notes": [
      "Esta herramienta utiliza el propio enlace como invitación, por lo que no se necesita una cuenta. A cambio, <strong>cualquier persona que tenga el enlace puede ver el evento y responder a él</strong>. El enlace contiene un ID aleatorio e imposible de adivinar, pero si un destinatario lo reenvía, esa otra persona también podrá ver el evento y responder.",
      "<strong>Los nombres y las respuestas de quienes responden son visibles para todas las personas que tengan el enlace.</strong> Si no quieres usar tu nombre real, utiliza un apodo que tu grupo reconozca.",
      "A diferencia de la mayoría de las herramientas de Yunedia Tools, los eventos y las respuestas se almacenan en un servidor (Cloudflare) para que la coordinación funcione. <strong>Cada evento y todas sus respuestas se eliminan automáticamente 90 días después de su creación.</strong> Los datos no se utilizan para ningún otro fin."
    ],
    "viewDescription": "Consulta la disponibilidad de todos para un evento compartido y añade tu propia respuesta.",
    "viewNotes": "Esta página solo se abre para las personas que tienen el enlace. Los nombres y las respuestas de quienes responden son visibles para todas las personas que tengan el enlace. El evento y sus respuestas se almacenan en un servidor (Cloudflare) y se eliminan automáticamente 90 días después de su creación. No se necesita una cuenta y los nombres son nombres visibles sin verificar.",
    "viewTitle": "Respuestas al evento – Yunedia Tools"
  },
  "fr": {
    "faq": [
      {
        "a": "Non. La création d'un événement et la réponse fonctionnent toutes deux sans compte. Les noms ne sont pas vérifiés ; considérez-les comme des noms d'affichage au sein de votre groupe.",
        "q": "Ai-je besoin d'un compte ?"
      },
      {
        "a": "Sur la page de l'événement, saisissez le même nom que précédemment et vos réponses précédentes se chargeront dans l'éditeur. Modifiez-les et enregistrez pour les remplacer.",
        "q": "Comment modifier mes réponses ?"
      },
      {
        "a": "L'organisateur saisit les heures candidates dans son propre fuseau horaire, et chaque visiteur les voit converties dans le sien. La page de l'événement indique le fuseau horaire utilisé pour l'affichage.",
        "q": "Dans quel fuseau horaire les heures sont-elles affichées ?"
      },
      {
        "a": "Il n'existe actuellement aucune suppression manuelle pour les organisateurs. Les événements sont supprimés automatiquement 90 jours après leur création. Si vous ne partagez jamais le lien, en pratique, personne ne pourra accéder à l'événement.",
        "q": "Puis-je supprimer un événement plus tôt ?"
      }
    ],
    "howto": [
      "Saisissez un titre d'événement et, si vous le souhaitez, votre nom en tant qu'organisateur.",
      "Ajoutez les dates et heures candidates (jusqu'à 50). Les heures sont saisies dans votre propre fuseau horaire.",
      "Appuyez sur « Créer l'événement » et envoyez le lien de partage à toutes les personnes que vous souhaitez inviter.",
      "Chaque personne ouvre le lien, saisit son nom et indique pour chaque proposition oui, peut-être ou non. Les réponses de tout le monde apparaissent dans un seul tableau sur la page de l'événement."
    ],
    "notes": [
      "Cet outil utilise le lien lui-même comme invitation, aucun compte n'est donc nécessaire. En contrepartie, <strong>toute personne disposant du lien peut consulter l'événement et y répondre</strong>. Le lien contient un identifiant aléatoire impossible à deviner, mais si un destinataire le transfère, cette autre personne pourra également consulter l'événement et y répondre.",
      "<strong>Les noms et les réponses des participants sont visibles par toutes les personnes disposant du lien.</strong> Si vous ne souhaitez pas utiliser votre vrai nom, utilisez un pseudonyme que votre groupe reconnaîtra.",
      "Contrairement à la plupart des outils Yunedia Tools, les événements et les réponses sont stockés sur un serveur (Cloudflare) pour permettre la coordination. <strong>Chaque événement et toutes ses réponses sont automatiquement supprimés 90 jours après leur création.</strong> Les données ne sont utilisées à aucune autre fin."
    ],
    "viewDescription": "Consultez les disponibilités de tout le monde pour un événement partagé et ajoutez votre propre réponse.",
    "viewNotes": "Cette page ne s'ouvre que pour les personnes disposant du lien. Les noms et les réponses des participants sont visibles par toutes les personnes disposant du lien. L'événement et ses réponses sont stockés sur un serveur (Cloudflare) et sont automatiquement supprimés 90 jours après leur création. Aucun compte n'est nécessaire et les noms sont des noms d'affichage non vérifiés.",
    "viewTitle": "Réponses à l'événement – Yunedia Tools"
  },
  "de": {
    "faq": [
      {
        "a": "Nein. Sowohl das Erstellen eines Events als auch das Antworten funktionieren ohne Konto. Namen werden nicht überprüft; betrachten Sie sie als Anzeigenamen innerhalb Ihrer Gruppe.",
        "q": "Brauche ich ein Konto?"
      },
      {
        "a": "Geben Sie auf der Eventseite denselben Namen ein, den Sie zuvor verwendet haben, und Ihre bisherigen Antworten werden in den Editor geladen. Ändern Sie sie und speichern Sie, um sie zu überschreiben.",
        "q": "Wie ändere ich meine Antworten?"
      },
      {
        "a": "Der Organisator gibt die vorgeschlagenen Uhrzeiten in seiner eigenen Zeitzone ein, und jeder Besucher sieht sie in seine eigene Zeitzone umgerechnet. Auf der Eventseite steht, welche Zeitzone für die Anzeige verwendet wird.",
        "q": "In welcher Zeitzone werden die Uhrzeiten angezeigt?"
      },
      {
        "a": "Derzeit gibt es für Organisatoren keine manuelle Löschung. Events werden 90 Tage nach der Erstellung automatisch gelöscht. Wenn Sie den Link nie teilen, kann in der Praxis niemand auf das Event zugreifen.",
        "q": "Kann ich ein Event vorzeitig löschen?"
      }
    ],
    "howto": [
      "Geben Sie einen Titel für das Event ein und, wenn Sie möchten, Ihren Namen als Organisator.",
      "Fügen Sie die vorgeschlagenen Termine und Uhrzeiten hinzu (bis zu 50). Die Uhrzeiten werden in Ihrer eigenen Zeitzone eingegeben.",
      "Drücken Sie auf „Event erstellen“ und senden Sie den Freigabelink an alle, die Sie einladen möchten.",
      "Jede Person öffnet den Link, gibt ihren Namen ein und markiert jeden Vorschlag mit Ja, Vielleicht oder Nein. Die Antworten aller erscheinen in einer gemeinsamen Übersicht auf der Eventseite."
    ],
    "notes": [
      "Dieses Tool nutzt den Link selbst als Einladung, daher ist kein Konto erforderlich. Im Gegenzug kann <strong>jede Person, die den Link hat, das Event ansehen und darauf antworten</strong>. Der Link enthält eine zufällige, nicht erratbare ID, aber wenn ein Empfänger den Link weiterleitet, kann auch diese Person das Event ansehen und antworten.",
      "<strong>Die Namen und Antworten der Teilnehmenden sind für alle sichtbar, die den Link haben.</strong> Wenn Sie Ihren echten Namen nicht verwenden möchten, nutzen Sie einen Spitznamen, an dem Ihre Gruppe Sie erkennt.",
      "Anders als die meisten Yunedia Tools werden Events und Antworten auf einem Server (Cloudflare) gespeichert, damit die Abstimmung funktioniert. <strong>Jedes Event und alle zugehörigen Antworten werden 90 Tage nach der Erstellung automatisch gelöscht.</strong> Die Daten werden für keinen anderen Zweck verwendet."
    ],
    "viewDescription": "Sehen Sie sich die Verfügbarkeit aller für ein geteiltes Event an und fügen Sie Ihre eigene Antwort hinzu.",
    "viewNotes": "Diese Seite öffnet sich nur für Personen, die den Link haben. Die Namen und Antworten der Teilnehmenden sind für alle mit dem Link sichtbar. Das Event und seine Antworten werden auf einem Server (Cloudflare) gespeichert und 90 Tage nach der Erstellung automatisch gelöscht. Es ist kein Konto erforderlich, und die Namen sind nicht überprüfte Anzeigenamen.",
    "viewTitle": "Antworten zum Event – Yunedia Tools"
  },
  "pt-BR": {
    "faq": [
      {
        "a": "Não. Criar um evento e responder funcionam sem uma conta. Os nomes não são verificados; trate-os como nomes de exibição dentro do seu grupo.",
        "q": "Preciso de uma conta?"
      },
      {
        "a": "Na página do evento, digite o mesmo nome usado antes e suas respostas anteriores serão carregadas no editor. Altere-as e salve para substituí-las.",
        "q": "Como altero minhas respostas?"
      },
      {
        "a": "O organizador insere os horários candidatos em seu próprio fuso horário, e cada visitante os vê convertidos para o seu. A página do evento indica qual fuso horário está sendo usado para a exibição.",
        "q": "Em qual fuso horário os horários são exibidos?"
      },
      {
        "a": "Atualmente, não há exclusão manual para organizadores. Os eventos são excluídos automaticamente 90 dias após a criação. Se você nunca compartilhar o link, na prática ninguém conseguirá acessar o evento.",
        "q": "Posso excluir um evento antes do prazo?"
      }
    ],
    "howto": [
      "Digite um título para o evento e, se quiser, seu nome como organizador.",
      "Adicione as datas e horários candidatos (até 50). Os horários são inseridos no seu próprio fuso horário.",
      "Pressione “Criar evento” e envie o link de compartilhamento para todas as pessoas que você quer convidar.",
      "Cada pessoa abre o link, digita seu nome e marca cada candidato como sim, talvez ou não. As respostas de todos aparecem em uma única grade na página do evento."
    ],
    "notes": [
      "Esta ferramenta usa o próprio link como convite, por isso nenhuma conta é necessária. Em troca, <strong>qualquer pessoa que tenha o link pode ver o evento e responder a ele</strong>. O link contém um ID aleatório e impossível de adivinhar, mas se um destinatário encaminhar o link, essa pessoa também poderá ver e responder.",
      "<strong>Os nomes e as respostas de quem responde ficam visíveis para todas as pessoas que têm o link.</strong> Se você não quiser usar seu nome real, use um apelido que seu grupo reconheça.",
      "Diferentemente da maioria das ferramentas do Yunedia Tools, os eventos e as respostas são armazenados em um servidor (Cloudflare) para que a coordenação funcione. <strong>Cada evento e todas as suas respostas são excluídos automaticamente 90 dias após a criação.</strong> Os dados não são usados para nenhuma outra finalidade."
    ],
    "viewDescription": "Veja a disponibilidade de todos para um evento compartilhado e adicione sua própria resposta.",
    "viewNotes": "Esta página só abre para pessoas que têm o link. Os nomes e as respostas de quem responde ficam visíveis para todas as pessoas com o link. O evento e suas respostas são armazenados em um servidor (Cloudflare) e são excluídos automaticamente 90 dias após a criação. Nenhuma conta é necessária e os nomes são nomes de exibição não verificados.",
    "viewTitle": "Respostas ao evento – Yunedia Tools"
  },
  "ko": {
    "faq": [
      {
        "a": "아니요. 이벤트 만들기와 응답 모두 계정 없이 가능합니다. 이름은 확인되지 않으므로, 그룹 내 표시 이름으로 취급하세요.",
        "q": "계정이 필요한가요?"
      },
      {
        "a": "이벤트 페이지에서 이전에 사용한 것과 같은 이름을 입력하면 이전 답변이 편집기에 불러와집니다. 변경한 뒤 저장하면 덮어씁니다.",
        "q": "답변을 어떻게 변경하나요?"
      },
      {
        "a": "주최자는 본인의 시간대로 후보 시간을 입력하고, 각 방문자는 본인의 시간대로 변환된 시간을 봅니다. 이벤트 페이지에는 표시에 사용 중인 시간대가 명시되어 있습니다.",
        "q": "시간은 어떤 시간대로 표시되나요?"
      },
      {
        "a": "현재 주최자가 직접 삭제하는 기능은 없습니다. 이벤트는 생성 후 90일이 지나면 자동으로 삭제됩니다. 링크를 공유하지 않으면, 실제로는 아무도 이벤트에 접근할 수 없습니다.",
        "q": "이벤트를 일찍 삭제할 수 있나요?"
      }
    ],
    "howto": [
      "이벤트 제목을 입력하고, 원하시면 주최자로서 본인의 이름도 입력하세요.",
      "후보 날짜와 시간을 추가하세요(최대 50개). 시간은 본인의 시간대 기준으로 입력합니다.",
      "“이벤트 만들기”를 누르고 초대하고 싶은 모든 사람에게 공유 링크를 보내세요.",
      "각 사람은 링크를 열어 이름을 입력한 뒤, 각 후보에 대해 가능, 미정 또는 불가능으로 표시합니다. 모든 사람의 답변이 이벤트 페이지의 하나의 표에 나타납니다."
    ],
    "notes": [
      "이 도구는 링크 자체를 초대장으로 사용하므로 계정이 필요하지 않습니다. 대신 <strong>링크를 가진 누구나 이벤트를 보고 응답할 수 있습니다</strong>. 링크에는 추측할 수 없는 무작위 ID가 포함되어 있지만, 받은 사람이 링크를 전달하면 그 사람도 보고 응답할 수 있습니다.",
      "<strong>응답자의 이름과 답변은 링크를 가진 모든 사람에게 보입니다.</strong> 실명을 사용하고 싶지 않다면, 그룹 사람들이 알아볼 수 있는 별명을 사용하세요.",
      "대부분의 Yunedia Tools와 달리, 일정 조율이 가능하도록 이벤트와 응답은 서버 (Cloudflare)에 저장됩니다. <strong>각 이벤트와 그 모든 응답은 생성 후 90일이 지나면 자동으로 삭제됩니다.</strong> 데이터는 다른 어떤 목적으로도 사용되지 않습니다."
    ],
    "viewDescription": "공유된 이벤트에 대한 모두의 가능 여부를 확인하고 본인의 응답을 추가하세요.",
    "viewNotes": "이 페이지는 링크를 가진 사람에게만 열립니다. 응답자의 이름과 답변은 링크를 가진 모든 사람에게 보입니다. 이벤트와 그 응답은 서버 (Cloudflare)에 저장되며 생성 후 90일이 지나면 자동으로 삭제됩니다. 계정이 필요하지 않으며, 이름은 확인되지 않은 표시 이름입니다.",
    "viewTitle": "이벤트 응답 – Yunedia Tools"
  },
  "zh-Hans": {
    "faq": [
      {
        "a": "不需要。创建活动和回应都无需帐户。姓名未经验证；请将它们视为群组内的显示名称。",
        "q": "我需要帐户吗？"
      },
      {
        "a": "在活动页面上，输入您之前使用的相同姓名，您之前的回答就会加载到编辑器中。更改后保存即可覆盖。",
        "q": "如何更改我的回答？"
      },
      {
        "a": "组织者按自己的时区输入候选时间，每位访客看到的都是转换为其时区的时间。活动页面会注明当前用于显示的时区。",
        "q": "时间以哪个时区显示？"
      },
      {
        "a": "目前组织者无法手动删除。活动会在创建 90 天后自动删除。如果您从未分享链接，实际上没有人能够访问该活动。",
        "q": "我可以提前删除活动吗？"
      }
    ],
    "howto": [
      "输入活动标题，如果愿意，也可以输入您作为组织者的姓名。",
      "添加候选日期和时间（最多 50 个）。时间按您自己的时区输入。",
      "点击“创建活动”，然后将分享链接发送给您想邀请的所有人。",
      "每个人打开链接，输入自己的姓名，并将每个候选项标记为可以、可能或不可以。所有人的回答都会显示在活动页面的一个表格中。"
    ],
    "notes": [
      "此工具将链接本身用作邀请，因此无需帐户。作为代价，<strong>任何拥有链接的人都可以查看活动并作出回应</strong>。链接包含一个随机且无法猜测的 ID，但如果收件人转发链接，收到转发的人也可以查看并回应。",
      "<strong>回应者的姓名和回答对所有拥有链接的人可见。</strong>如果您不想使用真实姓名，请使用您的群组能够认出的昵称。",
      "与大多数 Yunedia Tools 不同，活动和回应存储在服务器 (Cloudflare) 上，以便协调工作能够进行。<strong>每个活动及其所有回应都会在创建 90 天后自动删除。</strong>这些数据不会用于任何其他目的。"
    ],
    "viewDescription": "查看共享活动中所有人的空闲情况，并添加您自己的回复。",
    "viewNotes": "此页面仅对拥有链接的人开放。回应者的姓名和回答对所有拥有链接的人可见。活动及其回应存储在服务器 (Cloudflare) 上，并会在创建 90 天后自动删除。无需帐户，姓名是未经验证的显示名称。",
    "viewTitle": "活动回复 – Yunedia Tools"
  },
  "zh-Hant": {
    "faq": [
      {
        "a": "不需要。建立活動和回應都無需帳戶。姓名未經驗證；請將它們視為群組內的顯示名稱。",
        "q": "我需要帳戶嗎？"
      },
      {
        "a": "在活動頁面上，輸入您之前使用的相同姓名，您之前的回答就會載入到編輯器中。更改後儲存即可覆寫。",
        "q": "如何更改我的回答？"
      },
      {
        "a": "主辦人按自己的時區輸入候選時間，每位訪客看到的都是轉換為其時區的時間。活動頁面會註明目前用於顯示的時區。",
        "q": "時間以哪個時區顯示？"
      },
      {
        "a": "目前主辦人無法手動刪除。活動會在建立 90 天後自動刪除。如果您從未分享連結，實際上沒有人能夠存取該活動。",
        "q": "我可以提前刪除活動嗎？"
      }
    ],
    "howto": [
      "輸入活動標題，如果願意，也可以輸入您作為主辦人的姓名。",
      "新增候選日期和時間（最多 50 個）。時間按您自己的時區輸入。",
      "按下「建立活動」，然後將分享連結傳送給您想邀請的所有人。",
      "每個人開啟連結，輸入自己的姓名，並將每個候選項標記為可以、可能或不可以。所有人的回答都會顯示在活動頁面的一個表格中。"
    ],
    "notes": [
      "此工具將連結本身用作邀請，因此無需帳戶。作為代價，<strong>任何擁有連結的人都可以查看活動並作出回應</strong>。連結包含一個隨機且無法猜測的 ID，但如果收件人轉發連結，收到轉發的人也可以查看並回應。",
      "<strong>回應者的姓名和回答對所有擁有連結的人可見。</strong>如果您不想使用真實姓名，請使用您的群組能夠認出的暱稱。",
      "與大多數 Yunedia Tools 不同，活動和回應儲存在伺服器 (Cloudflare) 上，以便協調工作能夠進行。<strong>每個活動及其所有回應都會在建立 90 天後自動刪除。</strong>這些資料不會用於任何其他目的。"
    ],
    "viewDescription": "查看共享活動中所有人的空閒情況，並新增您自己的回覆。",
    "viewNotes": "此頁面僅對擁有連結的人開放。回應者的姓名和回答對所有擁有連結的人可見。活動及其回應儲存在伺服器 (Cloudflare) 上，並會在建立 90 天後自動刪除。無需帳戶，姓名是未經驗證的顯示名稱。",
    "viewTitle": "活動回覆 – Yunedia Tools"
  },
  "hi": {
    "faq": [
      {
        "a": "नहीं। इवेंट बनाना और उत्तर देना दोनों बिना खाते के काम करते हैं। नाम सत्यापित नहीं किए जाते; उन्हें अपने समूह के भीतर प्रदर्शन नाम के रूप में मानें।",
        "q": "क्या मुझे खाते की आवश्यकता है?"
      },
      {
        "a": "इवेंट पृष्ठ पर, वही नाम दर्ज करें जो आपने पहले उपयोग किया था, और आपके पिछले उत्तर संपादक में लोड हो जाएंगे। उन्हें बदलें और अधिलेखित करने के लिए सहेजें।",
        "q": "मैं अपने उत्तर कैसे बदलूँ?"
      },
      {
        "a": "आयोजक संभावित समय अपने समय क्षेत्र में दर्ज करता है, और प्रत्येक आगंतुक उन्हें अपने समय क्षेत्र में परिवर्तित देखता है। इवेंट पृष्ठ बताता है कि प्रदर्शन के लिए किस समय क्षेत्र का उपयोग किया जा रहा है।",
        "q": "समय किस समय क्षेत्र में दिखाए जाते हैं?"
      },
      {
        "a": "वर्तमान में आयोजकों के लिए मैन्युअल रूप से हटाने का कोई विकल्प नहीं है। इवेंट बनाए जाने के 90 दिन बाद स्वचालित रूप से हटा दिए जाते हैं। यदि आप लिंक कभी साझा नहीं करते, तो व्यावहारिक रूप से कोई भी इवेंट तक नहीं पहुँच सकता।",
        "q": "क्या मैं किसी इवेंट को जल्दी हटा सकता हूँ?"
      }
    ],
    "howto": [
      "इवेंट का शीर्षक दर्ज करें और, यदि आप चाहें, तो आयोजक के रूप में अपना नाम दर्ज करें।",
      "संभावित तिथियाँ और समय जोड़ें (अधिकतम 50)। समय आपके अपने समय क्षेत्र में दर्ज किए जाते हैं।",
      "“इवेंट बनाएं” दबाएं और शेयर लिंक उन सभी लोगों को भेजें जिन्हें आप आमंत्रित करना चाहते हैं।",
      "प्रत्येक व्यक्ति लिंक खोलता है, अपना नाम दर्ज करता है, और प्रत्येक विकल्प को हाँ, शायद या नहीं के रूप में चिह्नित करता है। सभी के उत्तर इवेंट पृष्ठ पर एक ही ग्रिड में दिखाई देते हैं।"
    ],
    "notes": [
      "यह टूल लिंक को ही आमंत्रण के रूप में उपयोग करता है, इसलिए किसी खाते की आवश्यकता नहीं है। बदले में, <strong>जिसके पास भी लिंक है, वह इवेंट देख सकता है और उसका उत्तर दे सकता है</strong>। लिंक में एक यादृच्छिक, अनुमान न लगाया जा सकने वाला ID होता है, लेकिन यदि कोई प्राप्तकर्ता लिंक आगे भेजता है, तो वह व्यक्ति भी देख सकता है और उत्तर दे सकता है।",
      "<strong>उत्तर देने वालों के नाम और उत्तर उन सभी को दिखाई देते हैं जिनके पास लिंक है।</strong> यदि आप अपना असली नाम उपयोग नहीं करना चाहते, तो ऐसा उपनाम उपयोग करें जिसे आपका समूह पहचान सके।",
      "अधिकांश Yunedia Tools के विपरीत, समन्वय संभव बनाने के लिए इवेंट और उत्तर एक सर्वर (Cloudflare) पर संग्रहीत किए जाते हैं। <strong>प्रत्येक इवेंट और उसके सभी उत्तर बनाए जाने के 90 दिन बाद स्वचालित रूप से हटा दिए जाते हैं।</strong> डेटा का उपयोग किसी अन्य उद्देश्य के लिए नहीं किया जाता।"
    ],
    "viewDescription": "एक साझा इवेंट के लिए सभी की उपलब्धता देखें और अपनी प्रतिक्रिया जोड़ें।",
    "viewNotes": "यह पृष्ठ केवल उन लोगों के लिए खुलता है जिनके पास लिंक है। उत्तर देने वालों के नाम और उत्तर लिंक वाले सभी लोगों को दिखाई देते हैं। इवेंट और उसके उत्तर एक सर्वर (Cloudflare) पर संग्रहीत किए जाते हैं और बनाए जाने के 90 दिन बाद स्वचालित रूप से हटा दिए जाते हैं। किसी खाते की आवश्यकता नहीं है, और नाम असत्यापित प्रदर्शन नाम हैं।",
    "viewTitle": "इवेंट की प्रतिक्रियाएँ – Yunedia Tools"
  },
  "ar": {
    "faq": [
      {
        "a": "لا. يعمل إنشاء حدث والرد عليه دون حساب. لا يتم التحقق من الأسماء؛ تعامل معها كأسماء عرض داخل مجموعتك.",
        "q": "هل أحتاج إلى حساب؟"
      },
      {
        "a": "في صفحة الحدث، أدخل الاسم نفسه الذي استخدمته من قبل وستُحمَّل إجاباتك السابقة في المحرر. غيّرها واحفظ لتستبدلها.",
        "q": "كيف أغيّر إجاباتي؟"
      },
      {
        "a": "يدخل المنظّم الأوقات المقترحة حسب منطقته الزمنية الخاصة، ويراها كل زائر محوّلة إلى منطقته الزمنية. توضح صفحة الحدث المنطقة الزمنية المستخدمة للعرض.",
        "q": "بأي منطقة زمنية تُعرض الأوقات؟"
      },
      {
        "a": "لا يوجد حاليًا حذف يدوي للمنظّمين. تُحذف الأحداث تلقائيًا بعد 90 يومًا من إنشائها. إذا لم تشارك الرابط أبدًا، فلن يتمكن أحد عمليًا من الوصول إلى الحدث.",
        "q": "هل يمكنني حذف حدث مبكرًا؟"
      }
    ],
    "howto": [
      "أدخل عنوانًا للحدث، وإذا أردت، اسمك بصفتك المنظّم.",
      "أضف التواريخ والأوقات المقترحة (حتى 50). تُدخَل الأوقات حسب منطقتك الزمنية الخاصة.",
      "اضغط على «إنشاء الحدث» وأرسل رابط المشاركة إلى كل من تريد دعوته.",
      "يفتح كل شخص الرابط، ويدخل اسمه، ويحدد كل مقترح بنعم أو ربما أو لا. تظهر إجابات الجميع في جدول واحد في صفحة الحدث."
    ],
    "notes": [
      "تستخدم هذه الأداة الرابط نفسه كدعوة، لذا لا حاجة إلى حساب. في المقابل، <strong>يمكن لأي شخص لديه الرابط عرض الحدث والرد عليه</strong>. يحتوي الرابط على معرّف عشوائي لا يمكن تخمينه، ولكن إذا أعاد أحد المستلمين توجيه الرابط، فيمكن لذلك الشخص أيضًا العرض والرد.",
      "<strong>تكون أسماء المستجيبين وإجاباتهم مرئية لكل من لديه الرابط.</strong> إذا كنت لا تريد استخدام اسمك الحقيقي، فاستخدم اسمًا مستعارًا تتعرف عليه مجموعتك.",
      "على عكس معظم أدوات Yunedia Tools، تُخزَّن الأحداث والردود على خادم (Cloudflare) حتى تتم عملية التنسيق. <strong>يُحذف كل حدث وجميع ردوده تلقائيًا بعد 90 يومًا من إنشائه.</strong> لا تُستخدم البيانات لأي غرض آخر."
    ],
    "viewDescription": "اطّلع على مدى توفر الجميع لحدث مشترك وأضف ردك الخاص.",
    "viewNotes": "لا تفتح هذه الصفحة إلا للأشخاص الذين لديهم الرابط. تكون أسماء المستجيبين وإجاباتهم مرئية لكل من لديه الرابط. يُخزَّن الحدث وردوده على خادم (Cloudflare) ويُحذفان تلقائيًا بعد 90 يومًا من الإنشاء. لا حاجة إلى حساب، والأسماء هي أسماء عرض غير موثّقة.",
    "viewTitle": "ردود الحدث – Yunedia Tools"
  },
  "id": {
    "faq": [
      {
        "a": "Tidak. Membuat acara dan menanggapi keduanya dapat dilakukan tanpa akun. Nama tidak diverifikasi; anggaplah sebagai nama tampilan di dalam grup Anda.",
        "q": "Apakah saya perlu akun?"
      },
      {
        "a": "Di halaman acara, masukkan nama yang sama seperti yang Anda gunakan sebelumnya dan jawaban Anda sebelumnya akan dimuat ke editor. Ubah dan simpan untuk menimpanya.",
        "q": "Bagaimana cara mengubah jawaban saya?"
      },
      {
        "a": "Penyelenggara memasukkan waktu kandidat dalam zona waktunya sendiri, dan setiap pengunjung melihatnya dikonversi ke zona waktunya. Halaman acara menyatakan zona waktu mana yang digunakan untuk tampilan.",
        "q": "Di zona waktu mana waktu ditampilkan?"
      },
      {
        "a": "Saat ini tidak ada penghapusan manual untuk penyelenggara. Acara dihapus otomatis 90 hari setelah dibuat. Jika Anda tidak pernah membagikan tautan, pada praktiknya tidak ada yang dapat menjangkau acara tersebut.",
        "q": "Bisakah saya menghapus acara lebih awal?"
      }
    ],
    "howto": [
      "Masukkan judul acara dan, jika mau, nama Anda sebagai penyelenggara.",
      "Tambahkan tanggal dan waktu kandidat (hingga 50). Waktu dimasukkan dalam zona waktu Anda sendiri.",
      "Tekan “Buat acara” dan kirim tautan berbagi kepada semua orang yang ingin Anda undang.",
      "Setiap orang membuka tautan, memasukkan namanya, dan menandai setiap kandidat sebagai ya, mungkin, atau tidak. Jawaban semua orang muncul dalam satu tabel di halaman acara."
    ],
    "notes": [
      "Alat ini menggunakan tautan itu sendiri sebagai undangan, jadi tidak perlu akun. Sebagai gantinya, <strong>siapa pun yang memiliki tautan dapat melihat acara dan menanggapinya</strong>. Tautan berisi ID acak yang tidak dapat ditebak, tetapi jika penerima meneruskan tautan tersebut, orang itu juga dapat melihat dan menanggapi.",
      "<strong>Nama dan jawaban responden terlihat oleh semua orang yang memiliki tautan.</strong> Jika Anda tidak ingin menggunakan nama asli, gunakan nama panggilan yang akan dikenali oleh grup Anda.",
      "Tidak seperti kebanyakan alat Yunedia Tools, acara dan tanggapan disimpan di server (Cloudflare) agar koordinasi dapat berjalan. <strong>Setiap acara dan semua tanggapannya akan dihapus otomatis 90 hari setelah dibuat.</strong> Data tidak digunakan untuk tujuan lain apa pun."
    ],
    "viewDescription": "Lihat ketersediaan semua orang untuk acara bersama dan tambahkan tanggapan Anda sendiri.",
    "viewNotes": "Halaman ini hanya terbuka bagi orang yang memiliki tautan. Nama dan jawaban responden terlihat oleh semua orang yang memiliki tautan. Acara dan tanggapannya disimpan di server (Cloudflare) dan dihapus otomatis 90 hari setelah dibuat. Tidak perlu akun, dan nama adalah nama tampilan yang tidak diverifikasi.",
    "viewTitle": "Tanggapan acara – Yunedia Tools"
  }
};
