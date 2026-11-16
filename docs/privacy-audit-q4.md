# プライバシー完全性監査（Phase Q4）

調査日: 2026-11-16
対象: 全16アプリ（`apps/*/src`、`packages/*/src`）、`infra/live-worker.js`（読み取りのみ）、プライバシーダッシュボード（`apps/portal/src/components/PrivacyData.tsx` と `apps/portal/src/i18n/content.ts` の `privacyDataContent`）
方法: `localStorage` / `sessionStorage` / `indexedDB` / `caches` / `document.cookie` / `fetch(` / `WebSocket` の全使用箇所を grep し、各実装ファイルとライブラリのデフォルト動作（tesseract.js、Transformers.js）まで読んで照合した。Phase L レッドチーム監査のネットワーク分類と Phase A の状態保持監査（`docs/audit-state-persistence.md`、実装前のスナップショット）を現行コードで再検証した。

## 結論サマリ

- 保存項目は **82件**（クライアント側79件＋サーバー側3件）を棚卸しした。内訳は §3〜§5 の表のとおり。
- ダッシュボードの実測一覧（キー列挙方式）自体は正確で、ポータルオリジンの全キーが表示されていた。不正確だったのは**説明文と「すべて削除」の範囲**で、Medium 2件・Low 3件を同フェーズで修正した。
- プラットフォームの保存ポリシー（AGENTS.md）に反する保存は新たに見つからなかった。JWT・ハッシュ・パスワード生成、健康・視力結果、共有ファイル実体は現行どおり保存されていない（§6）。

## 1. 発見事項と対応

### F1（Medium）「すべて削除」が共有Cookie 2件を残していた → 修正済み

ダッシュボードの「このオリジンのデータをすべて削除」は localStorage / sessionStorage / IndexedDB / Cache Storage だけを対象にし、`yunedia-tools-prefs`（言語・テーマ、1年）と `yunedia-tools-recents`（最近使ったツール、30日）は残っていた。ページ内にその旨の記載もなかった。両 Cookie は `Domain=.yunedia.com; Path=/` で設定されるため、ポータルオリジンから失効させることが技術的に可能だった。

対応（`PrivacyData.tsx`）:
- 全削除時に両 Cookie を失効させる処理を追加（Domain 付き・ホスト限定の両形式で `Max-Age=0` を設定）。
- 在庫情報に Cookie の有無を含め、Cookie だけが残っている場合も削除ボタンを有効化。
- ボタン直下に範囲注記（`clearScopeNote`、12言語）を追加し、削除対象（このオリジンの全ストレージ＋共有 Cookie 2件）と削除できないもの（他サブドメインのデータ、ブラウザが DB 一覧を許可しない場合の IndexedDB）を明記した。

### F2（Medium）Guard のレート制限カウンタが分類表に未記載だった → 修正済み

`infra/live-worker.js` の Guard Durable Object は、日程調整イベントと共有ルームの作成回数を数えるため、**IPアドレスにソルト付き SHA-256 を適用した値（先頭16桁）をキーとするカウンタ**をサーバー側に保持する。IPアドレスそのものは保存・記録されないが、ハッシュ化された識別子によるサーバー側の状態であることに変わりはなく、ダッシュボードの分類表（「サーバーに保持されるのは日程調整と共有ルームだけ」という構成）に載っていなかった。Q3 で日次パージ（新しい UTC 日の最初のチェック時に前日以前の `count:` キーを全削除）が入り、保持は「現在の UTC 日の分だけ」に限定されている。

対応: 分類表に行を追加（12言語）。保存場所（DO、ソルト付きハッシュキー、生 IP は保存・記録しない）と保持（当日分のみ、翌日開始時に削除）、目的（作成回数の上限）まで明記した。なお `GUARD_IP_SALT` シークレット自体の運用状態はリポジトリからは検証できない（§8）。

### F3（Medium-Low）外部送信先がダッシュボードに棚卸しされていなかった → 修正済み

Phase L 監査はネットワーク呼び出しを「8ファイル、全て分類済み・開示済み」と結論づけたが、その開示はツール個別のページと監査ドキュメント内にとどまり、プライバシーダッシュボードの分類表には送信先の行が1つもなかった。また Phase L 以降の変化で分類自体にもドリフトがあった（§4）。分類表に次の4行を追加した（12言語）。

- 外部の検索サービスへ送られるクエリ（Crossref の DOI 検索、OSM Nominatim の地名検索、OSM タイル）
- オンデバイスツールがダウンロードするモデル・エンジンのファイル（Hugging Face、jsDelivr、staticimgly.com）
- 音声認識（Web Speech API。Chrome/Edge では音声がブラウザ提供元のサーバーへ送られる）
- HTTP チェックと SEO ツールが取得するページ（利用者が指定したアドレスへブラウザが直接接続）

### F4（Low）OCR 言語データのキャッシュ DB `keyval-store` がどこにも名前で出ていなかった → 修正済み

tesseract.js はダウンロードした言語データを **IndexedDB の `keyval-store`（ストア `keyval`、idb-keyval のデフォルト）** にキャッシュする（ライブラリのソースで確認）。これは画像 OCR（image オリジン）と Studio の OCR ステップ（ポータルオリジン）で作られるが、ダッシュボードの説明文はモデルキャッシュとして Cache Storage の `transformers-cache` しか挙げていなかった。ポータルオリジンでは実測一覧に DB 名として表示されるものの、それが何かは説明がなかった。

対応: 「ダウンロード済みのAIモデルファイル」行に OCR 言語データの保存先を追記し、他オリジン一覧に image-ocr の項目（言語データの場所と、認識結果・画像は保存されないこと）を追加した（12言語）。

### F5（Low）歩数計の日次キーが無制限に蓄積していた → 修正済み

歩数計は `yt-steps-YYYY-MM-DD` という日次キーで歩数を保存し、過去日のキーが一切掃除されなかった（Phase A 監査の実装対象リスト16番に挙がったまま未実施だった）。1件あたり数十バイトとはいえ無制限の蓄積であり、健康関連データの保持としても望ましくない。

対応: `apps/sensors/src/lib/step-keys.ts` を新設し、マウント時に保持期間（30日）を超えた日次キーを削除するようにした。純粋関数として切り出し、単体テスト5件を追加（apps/sensors に vitest を導入）。ダッシュボードの他オリジン一覧にも step-counter の項目を追加した（12言語）。

### F6（Low）ワークスペースの「最近開いたツール」一覧が説明文に無かった → 修正済み

ポータルの Workspace は `yt-workspace-recent`（ツールIDと時刻、上限8件）を保存するが、ダッシュボードのグループ名と分類行は「お気に入り、メモ、ToDo、保存済みワークフロー」までで、この一覧に触れていなかった。実測一覧にはキーとして表示されていたため実害は小さいが、説明の完全性として両方に追記した（12言語）。

### F7（Info）保存済みワークフローに件数上限がない → 記録のみ

`yt-workspace-workflows` のローカル保存には件数上限がない（インポート時は1ファイル50件までに検証される）。保存されるのはステップ定義のみで入力・結果は含まれず、肥大化は利用者自身の操作に比例し、ブラウザの localStorage 容量（書込失敗時は握りつぶしてメモリ動作に degrade）で事実上制限される。ポリシー違反ではないため記録のみとし、上限を設ける場合は UI 側の保存操作に 50 件キャップを足すのが提案になる。

### F8（Info）全削除の IndexedDB 削除は一覧取得可能性に依存する → 注記で対応

`clearAll` は在庫取得時点の DB 一覧を使って削除するため、`indexedDB.databases()` が使えないブラウザ（在庫が null の場合）は IndexedDB を削除できない。従来は一覧表示不可の注記だけだったが、F1 の範囲注記に「一部のデータベースが残ることがある。確実に消すにはブラウザのサイトデータを消去すること」を含めた。挙動自体は変更していない。

## 2. ダッシュボードとの照合結果

| 観点 | 照合結果 |
|---|---|
| ポータルオリジンのキー列挙 | 全キーが動的に列挙され、グループ分け（`yt-state:` / `yt-workspace-` / `yt-search-misses` / その他）も現行キーと一致。`yt-workspace-workflows` と `yt-search-misses` は Phase J 時点の実装で既に列挙対象だった |
| エクスポート | localStorage 全キーを JSON 化する実装で、列挙と一致 |
| 個別削除 | local/session のキー単位、IDB の DB 単位、Cache のキャッシュ単位で実装どおり動作する構造 |
| 全削除の範囲 | F1・F8 のとおり修正・注記 |
| サーバー側データの分類 | 日程調整（90日）、共有ルーム（TTL、チャット直近100件）は live worker の実装と一致。Guard カウンタが欠落していた（F2） |
| Cookie の説明 | prefs（1年・2設定のみ）と recents（30日・ID最大8件）の記述は BaseLayout の実装（Max-Age 31536000 / 2592000、Domain=.yunedia.com、Path=/、SameSite=Lax、Secure）と一致 |
| 他オリジンの注記 | memo / flashcards / closet / asset-tracker / map / audio-recorder / paint / image-tools / ai-transcription の DB 名は実装と一致。image-ocr と step-counter が欠落していた（F4・F5） |

## 3. 保存項目の完全棚卸し（クライアント側）

凡例: 種別 LS=localStorage、SS=sessionStorage、IDB=IndexedDB、Cache=Cache Storage。クラスは「ユーザー内容」「設定」「入力（フォーム系）」「キャッシュ」の4分類。`@yunedia/state` 経由の保存はバージョン付き封筒（`{v, t, data}`）で、キーは `yt-state:<tool>:<name>`。SS の項目はタブを閉じると消える。全オリジン共通で BaseLayout が `yt-theme`（テーマのフォールバック）を LS に書く。

### 3.1 共有 Cookie（全オリジン共通、Domain=.yunedia.com）

| 項目 | クラス | 内容・保持 |
|---|---|---|
| `yunedia-tools-prefs` | 設定 | 言語とテーマのみ。Max-Age 1年、Path=/、SameSite=Lax、Secure（https時）。明示的に選択したときだけ設定される |
| `yunedia-tools-recents` | 設定 | 最近使ったツール ID（最大8件、新しい順）。Max-Age 30日。同属性。入力内容は含まない |

### 3.2 ポータル（tools.yunedia.com）

| 項目 | 種別 | クラス | 内容 |
|---|---|---|---|
| `yt-workspace-favorites` | LS | 設定 | お気に入りツール ID 一覧 |
| `yt-workspace-recent` | LS | 設定 | Workspace で最近開いたツール（ID＋時刻、上限8件） |
| `yt-workspace-memo` | LS | ユーザー内容 | Workspace メモ本文。Studio の `memo.save` ステップ（`packages/engine/src/memo.ts`）も同じキーに書く |
| `yt-workspace-todos` | LS | ユーザー内容 | Workspace の ToDo 一覧 |
| `yt-workspace-workflows` | LS | ユーザー内容 | 保存済みワークフロー定義（ステップ構成のみ。入力・結果は含まない。F7参照） |
| `yt-search-misses` | LS | 入力 | 結果ゼロだった検索文字列（上限50件、重複除去、新しい順）。送信されない |
| `yt-theme` | LS | 設定 | テーマのフォールバック（Cookie と二重化） |
| `keyval-store`（ストア `keyval`） | IDB | キャッシュ | tesseract.js の OCR 言語データ（Studio の OCR ステップ実行時） |
| `transformers-cache` | Cache | キャッシュ | Studio がモデル系ステップを実行した際の Transformers.js モデル |

### 3.3 アプリ別（その1）

| 項目 | 種別 | クラス | 内容 |
|---|---|---|---|
| `yt-timers` | LS | ユーザー内容 | 複数タイマーの定義と絶対終了時刻（time） |
| `yt-pomodoro` | LS | 設定 | ポモドーロ設定と当日の完了セッション数（time） |
| `yt-state:pomodoro:session` | LS | ユーザー内容 | 進行中セッション（endAt 方式で復元）（time） |
| `yt-state:stopwatch:main` | LS | ユーザー内容 | ストップウォッチの開始時刻・累積・ラップ（time） |
| `yt-state:interval-timer:main` | LS | ユーザー内容 | インターバルタイマーの設定と進行状態（time） |
| `yt-world-clock` | LS | 設定 | ワールドクロックの都市一覧（time） |
| `yt-state:clock:keep-screen-on` | LS | 設定 | 時計の画面オン維持フラグ（time） |
| `yt-offline-v1` | Cache | キャッシュ | time アプリの SW（オフライン用ページ・資産） |
| `yt-counters` | LS | ユーザー内容 | カウンター定義と値（notes） |
| `yunedia-notes`（notes / lists） | IDB | ユーザー内容 | メモ本文、チェックリスト（notes） |
| `yt-offline-v1` | Cache | キャッシュ | notes アプリの SW |
| `yt-state:qr-generator:*`（9項目） | SS | 入力 | QR 生成の入力・設定。**Wi-Fi パスワードは対象外**（メモリのみ）で AGENTS.md の規則どおり（qr-text） |
| `yt-state:text-counter:text`、`yt-state:text-transform:*`（5）、`yt-state:text-compare:*`（2） | SS | 入力 | テキスト系ツールの入力文（qr-text） |
| `yt-state:translate:input` | SS | 入力 | 翻訳の入力文。モデルは `transformers-cache`（Cache）に別途（qr-text） |
| `yt-offline-v1` | Cache | キャッシュ | qr-text アプリの SW |
| `yt-calc-history` | LS | ユーザー内容 | 電卓の計算履歴（calc） |
| `yt-state:calculator:expr`、`yt-state:scientific-calculator:expr` | SS | 入力 | 入力中の数式（calc） |
| `yt-state:unit-converter:*`（4）、`yt-state:percentage:*`（6） | SS | 入力 | 単位変換・割合計算の入力（calc） |
| `yt-state:discount:*`（3）、`yt-state:tax-calculator:*`（2）、`yt-state:split-bill:*`（2） | SS | 入力 | 割引・税・割り勘の入力（calc） |
| `yt-state:compound-interest:*`（4）、`yt-state:mortgage:*`（4）、`yt-state:fire-simulator:*`（5） | SS | 入力 | 複利・住宅ローン・FIRE 試算の入力（calc） |
| `yt-offline-v1` | Cache | キャッシュ | calc アプリの SW |
| `yt-state:base64:input`、`yt-state:url-encode:input`、`yt-state:html-entities:input`、`yt-state:unicode:input`、`yt-state:minify:input` | SS | 入力 | エンコード系ツールの入力（dev） |
| `yt-state:json-formatter:input`、`yt-state:json-schema:*`（2）、`yt-state:data-convert:input` | SS | 入力 | JSON 系ツールの入力（dev） |
| `yt-state:regex-tester:*`（2）、`yt-state:cron-parser:input`、`yt-state:seo-tools:*`（4） | SS | 入力 | 正規表現・cron・SEO ツールの入力（dev） |
| `yt-state:markdown-preview:input` | LS | ユーザー内容 | Markdown 下書き（dev） |
| `yt-state:mermaid-editor:input` | LS | ユーザー内容 | 図の定義（dev） |
| `yt-metronome` | LS | 設定 | メトロノーム設定（sensors） |
| `yt-measure-pxmm` | LS | 設定 | 画面較正値 px/mm。vision-check は読み取りのみで結果は保存しない（sensors） |
| `yt-scoreboard` | LS | ユーザー内容 | スコアボードの選手とスコア（sensors） |
| `yt-steps-YYYY-MM-DD` | LS | ユーザー内容 | 日次歩数（当日分を復元）。**30日超は自動削除**（F5で追加）（sensors） |
| `yunedia-sensors`（recordings） | IDB | ユーザー内容 | 録音ツールで利用者が明示保存した録音のみ（sensors） |
| `yt-lunch-candidates` | LS | ユーザー内容 | ランチ候補一覧（fun） |
| `yt-mathgame-best`、`yt-memorygame-best`、`yt-puzzlegame-best`、`yt-cardgame-best` | LS | 設定 | 各ゲームのベストスコア（fun） |

### 3.4 アプリ別（その2）

| 項目 | 種別 | クラス | 内容 |
|---|---|---|---|
| `yunedia-closet`（items / outfits） | IDB | ユーザー内容 | クローゼット品目と写真（利用者の明示操作による保存）（media） |
| `yunedia-tools-state`（blobs、`yt-state:image-tools:work-blob` / `work-meta`） | IDB | ユーザー内容 | 画像ツールで利用者が明示保存した作業画像とメタ情報（media） |
| `keyval-store`（ストア `keyval`） | IDB | キャッシュ | OCR 言語データ（media、F4） |
| `yt-recent-colors` | LS | 設定 | 最近使った色（visual） |
| `yt-state:paint:settings` | LS | 設定 | ペイントのツール・色・太さ（visual） |
| `yunedia-tools-state`（blobs、`yt-state:paint:canvas` / `history`） | IDB | ユーザー内容 | ペイントのキャンバスと履歴（上限あり）（visual） |
| `yt-offline-v1` | Cache | キャッシュ | visual アプリの SW |
| `yt-gpa-calculator` | LS | ユーザー内容 | GPA の評価尺度と科目行（study） |
| `yt-latex-editor` | LS | ユーザー内容 | LaTeX ソース（study） |
| `yunedia-study`（flashcardDecks / flashcardCards / creditCategories / creditCourses） | IDB | ユーザー内容 | 単語帳デッキとカード、SRS 進捗、単位管理（study） |
| `yt-offline-v1` | Cache | キャッシュ | study アプリの SW |
| `yunedia-finance`（assets） | IDB | ユーザー内容 | 資産記録（端末内のみ）（finance） |
| `yt-finance-currency` | LS | 設定 | 表示通貨（finance） |
| `yunedia-map`（places） | IDB | ユーザー内容 | 保存地点（利用者の明示操作）（map） |
| `transformers-cache` | Cache | キャッシュ | AI ツールのモデルファイル。ai アプリのモデル管理 UI（`model-run.ts`）から存在確認・削除が可能（ai） |
| `yt-schedule-name` | LS | 設定 | 日程調整の回答者名のみ（schedule）。イベント本体はサーバー側（§5） |

### 3.5 保存が存在しないことを確認した範囲

- share アプリ（file / chat / camera / location）: クライアント側ストレージ呼び出しなし。受け取ったファイル・映像・位置情報は保存されない。
- schedule の作成フォーム下書き、map の表示位置・検索文字列: 保存なし。
- health 計算（BMI 等）の身体データ、vision-check の結果、speech-to-text の音声と結果テキスト、audio 文字起こし（ai / sensors）の音声: 保存なし。
- JWT デコーダ、ハッシュ、パスワード生成: ストレージ呼び出し自体がない。
- Studio の実行履歴・バッチ結果・Undo 履歴、エンジンのステップキャッシュ（上限32件の Map）: **メモリ上のみ**で永続化されないことをコードで確認した。

## 4. 外部送信の棚卸し（Phase L 分類との照合）

Phase L の分類は「fetch 等の呼び出しは8ファイル、全て分類済み」だった。現行コードで数え直すと、アプリ側の呼び出しファイルは増えていないが、**ライブラリ内部のダウンロード**（Transformers.js / tesseract.js / @imgly/background-removal）が分類の外にあったのが今回のドリフトである。全送信先は次のとおりで、F3 でダッシュボードにも掲載した。

| 送信先 | 呼び出し元 | 送られるもの | 備考 |
|---|---|---|---|
| `live.yunedia.com`（自社） | schedule API、share（WS 含む） | 日程調整イベントと回答、ルーム作成、チャット本文（中継）、WebRTC シグナリング（SDP/ICE） | 設計どおり。ファイル・映像・位置は P2P でサーバーを経由しない |
| `live.yunedia.com/api/region`（自社） | AdSlot | なし（地域判定のみ） | 広告が無効な現行ビルドでは AdSlot 自体が描画されず**リクエストも発生しない** |
| `api.crossref.org` | DOI 検索（study） | 入力した DOI | 利用者が検索を実行したときのみ |
| `nominatim.openstreetmap.org` | 地図の地名検索（map） | 検索文字列 | 同上 |
| `tile.openstreetmap.org` | 地図表示（map）、位置共有の埋め込み地図（share） | 表示範囲のタイル座標 | 地図を開くと発生 |
| `huggingface.co`（＋配布 CDN） | Transformers.js（ai、qr-text 翻訳、ポータル Studio） | モデルファイルのダウンロード要求のみ（入力は送られない） | 初回のみ。キャッシュ先は `transformers-cache` |
| `cdn.jsdelivr.net` | tesseract.js（media OCR、ポータル Studio OCR） | エンジンと OCR 言語データのダウンロード要求 | 初回のみ。キャッシュ先は `keyval-store`（IDB） |
| `staticimgly.com` | @imgly/background-removal（media） | 背景除去アセットのダウンロード要求 | 初回のみ |
| 利用者が入力した URL | HTTP チェック、SEO 取得（dev） | そのアドレスへの直接リクエスト | ブラウザが直接接続し、相手サイトからは通常の訪問と区別できない |
| ブラウザ提供元の音声認識サービス | speech-to-text（sensors、Web Speech API） | マイク音声（Chrome では Google へ） | ツールページに事前明示あり。当サイトは結果テキストのみ受け取る |
| 自オリジン | 速度テスト（dev）、ポータル検索インデックス取得 | テスト用ランダムデータ（アップロード測定）、検索インデックス | 第三者なし |
| （なし） | 解析ビーコン | — | Cloudflare Web Analytics 等のビーコンは現行コードのどこにも読み込まれていない。AdSense タグも無効時は描画されない |

## 5. サーバー側データ（live worker）の照合

| 項目 | 保存先 | 内容 | 保持 |
|---|---|---|---|
| 日程調整イベント | ScheduleEvent DO | タイトル、時間枠、回答者名と回答 | 作成から90日で DO のアラームにより自動削除。ID は26文字 base32（約130bit） |
| 共有ルーム | Room DO | ルームメタ情報、チャット履歴（直近100件を DO ストレージに保持） | TTL: file 30分固定、camera / location 15〜60分、chat 15分〜24時間。失効時に削除。ファイル・映像・位置は WebRTC の P2P でサーバーに保存されない |
| レート制限カウンタ | Guard DO | 日次カウンタ。キーはソルト付き SHA-256（IP）の先頭16桁と全体カウンタ。生 IP は保存・記録されない | 現在の UTC 日の分のみ。翌日の最初のチェック時に前日以前をパージ（Q3）。上限は全体 2000 / 5000、IP 単位 50 / 50（日次） |

ワーカーはメッセージ内容・ファイル・SDP/ICE・位置情報をログに残さない設計（ファイル冒頭の明記どおり、コード上もログ出力は確認されなかった）。

## 6. ポリシー適合の再確認（保存禁止リスト）

AGENTS.md の「保存してはいけないもの」と現行コードの照合結果は全て適合だった。

- JWT・トークン・パスワード・資格情報ハッシュ: JWT、ハッシュ、パスワード生成の各ツールにストレージ呼び出しなし。
- QR 生成の Wi-Fi パスワード: session 保存の対象フィールドから除外され、メモリのみ（SSID 等は保存される）。
- 共有ファイルの実体・受け取ったファイル: share に保存なし。画像ツールの IDB 保存は「利用者が明示保存した自分の作業画像」のみ。
- カメラ・マイク・位置データ: 保存なし（録音は明示保存した完成品のみ IDB）。
- 健康・身体測定値、視力検査結果: 保存なし（歩数の日次合計だけが例外的に保存されるが、F5 で保持を30日に限定した。較正値 `yt-measure-pxmm` は端末の画面特性であり測定結果ではない）。
- 文字起こしの音声: 保存なし。
- ハンドオフ断片（`#h=`）・URL・ログへの秘密情報: 該当する保存・送信は見つからなかった。

## 7. 変更ファイルと検証

変更:
- `apps/portal/src/components/PrivacyData.tsx`: Cookie 失効処理、Cookie 有無の在庫反映、範囲注記の描画。
- `apps/portal/src/i18n/content.ts`: `clearScopeNote` の追加（インターフェース＋12言語）、分類表に5行追加（Guard、外部検索、ダウンロード、音声認識、利用者指定取得）、モデルファイル行への OCR キャッシュ追記、ワークスペース説明への「最近開いた」追記、他オリジン一覧に image-ocr / step-counter を追加（すべて12言語）。
- `apps/sensors/src/lib/step-keys.ts`（新規）と `step-keys.test.ts`（新規、5件）、`StepCounter.tsx`（マウント時の掃除）、`apps/sensors/package.json`（vitest 導入。lockfile は AGENTS.md の EPERM 回避手順で再生成し、差分は vitest 追加分のみ）。

検証:
- 単体テスト: 401件 → **406件全合格**（新規5件は step-keys）。
- 型チェック: リポジトリ全体の `pnpm -r typecheck` でエラーなし。変更した2コンポーネントは tsc 単体チェックでもエラーなし。
- ビルド: portal（1,609ページ）と sensors（169ページ）が成功。生成済み privacy-data ページ（en / ja）に新しい行と注記が含まれることを dist で確認。`gen-locale-pages.mjs --check` は problems 0。
- チャンク: ポータルの PrivacyData アイランドは 6,041 B → **6,530 B（+489 B）**。分類表の文字列は各ロケールのページ HTML 側に載る。

## 8. 検証できなかったこと

- Cookie 失効の実ブラウザ挙動: 属性（Domain / Path / Max-Age=0）は設定時と一致させたが、このフェーズでは実ブラウザでの削除確認はしていない。次回のブラウザ回帰確認に含めるのが望ましい。
- `GUARD_IP_SALT` シークレットが本番に設定済みかどうか: ワーカーのコードがシークレット優先で読むことは確認したが、デプロイ済みバインディングの有無はリポジトリからは検証できない（Q3 でコーディネーターが設定したとされる）。
- 本番環境の実ストレージ: 本監査はソースコードベースであり、本番のブラウザ実測はしていない（ダッシュボード自体が利用者の端末で実測する設計のため、棚卸しとの照合はコード側で完結する）。
- @imgly/background-removal のアセット保持方式: ダウンロード先（staticimgly.com）は CSP とライブラリから確認したが、ライブラリ内部のキャッシュ方式（HTTP キャッシュか Cache Storage か）は深追いしていない。ダッシュボードの実測一覧では Cache Storage に現れるものは列挙される。
