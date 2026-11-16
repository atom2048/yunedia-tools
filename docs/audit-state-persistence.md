# 状態保持の棚卸し監査（Phase A）

調査日: 2026-11-16
調査方法: 全16アプリのソース（`apps/*/src`、`packages/`）を対象に `localStorage` / `sessionStorage` / `indexedDB` の使用箇所を grep し、各実装ファイルを読んで保存内容・保存タイミングを確認した。推測は入れていない。Tool Registry（`packages/tool-registry/src/index.ts`）の `storage` 宣言との照合も行った。

## 全体サマリ（確定事実）

- **sessionStorage を使っているツールは1つもない**（コード全体で使用箇所ゼロ）。
- **共通の状態保存パッケージは存在しない。** IndexedDB ラッパーはアプリごとに手書きコピーが6系統ある（notes / sensors / study / map / finance / media の各 `src/lib/idb.ts` 系）。localStorage のキー接頭辞は `yt-` で概ね統一されているが、保存 JSON に**スキーマバージョン項目を持つツールはない**（各所で try/catch と型チェックのみで読み込む）。
- 保存タイミングは2系統のみ。(1) localStorage 系は state 変更のたびに useEffect で書き込む write-through。(2) IndexedDB 系は追加・編集・削除の操作ごとに put/remove する（メモのみデバウンス保存）。
- **言語切替で失われるものは、原則としてリロードで失われるものと同一**である。言語切替は同一オリジン内の別パスへの通常遷移であり、localStorage / IndexedDB の保存済みデータは同じオリジンに残るため復元される。失われるのは保存されていないメモリ上の React state のみ。
- **サブドメインをまたいで共有される保存は設定Cookie（`yunedia-tools-prefs`）だけ**で、各ツールの作業データは自オリジンのストレージに閉じている。
- Service Worker / Cache Storage の使用箇所はアプリコード内にない（オフライン対応・モデルキャッシュ管理は未実装）。

## Registry宣言と実装の不一致（要修正）

| ツール | Registry宣言 | 実装の実態 |
|---|---|---|
| stopwatch | localStorage | **保存処理なし**（Stopwatch.tsx にストレージ呼び出しなし） |
| interval-timer | localStorage | **保存処理なし**（IntervalTimer.tsx 同上） |
| markdown-preview | localStorage | **保存処理なし**（MarkdownPreview.tsx 同上） |
| mermaid-editor | localStorage | **保存処理なし**（MermaidEditor.tsx 同上） |
| calculator | none | 実際は localStorage に履歴保存（`yt-calc-history`） |
| clock | none | 実際は localStorage にワールドクロックの都市一覧を保存（`yt-world-clock`） |
| measure | none | 実際は localStorage に較正値を保存（`yt-measure-pxmm`） |

## アプリ別一覧

凡例: 保存方式の「なし」はメモリ上のみ（useState/useRef）。推奨の根拠は GOAL の保存ポリシー（機密・ファイル・センサー情報は無断永続化禁止）に基づく。

### apps/portal（tools.yunedia.com）

実装ファイル: `apps/portal/src/components/Workspace.tsx`（workspace）、`ToolSearch.tsx`（検索、状態保存なし）

| ツール | 現在の保存方式 | 保存キー | リロードで失われるもの | 推奨 |
|---|---|---|---|---|
| workspace（お気に入り） | localStorage（切替操作のたびに保存） | `yt-workspace-favorites` | なし | local（現行維持） |
| workspace（最近使った） | localStorage（ツールクリック時に記録、上限8件） | `yt-workspace-recent` | なし | local（現行維持） |
| workspace（メモ） | localStorage（入力のたびに保存） | `yt-workspace-memo` | なし | local（現行維持） |
| workspace（ToDo） | localStorage（操作のたびに保存） | `yt-workspace-todos` | なし | local（現行維持） |

### apps/time（clock / timer / stopwatch / calendar / schedule サブドメイン）

| ツール | 現在の保存方式 | 保存キー | リロードで失われるもの | 推奨 |
|---|---|---|---|---|
| timer（MultiTimer） | localStorage（変更のたびに保存）。TimerItem に絶対終了時刻 `endAt` を含むため、**実行中タイマーはリロード後も正確に再計算される** | `yt-timers` | 追加フォームの入力途中の値のみ | local（現行維持・完成度高） |
| pomodoro | localStorage（変更のたびに保存）だが保存対象は**設定と当日の完了セッション数のみ**（`Persisted` 型: date/sessions/focusMin/shortMin/longMin/cycles/autoStart） | `yt-pomodoro` | **進行中セッションの全状態**（phase / status / endAt / remaining / サイクル位置）。復帰時は focus の初期状態に戻る | local（endAt・phase・status を追加保存し復帰時に再計算） |
| stopwatch | **なし**（running / elapsed / laps は useState、開始時刻と累積は useRef） | — | **経過時間・実行状態・ラップ全件** | local（開始時刻・累積・ラップを保存し復帰時に再計算） |
| interval-timer | **なし**（設定も進行状態も useState のみ） | — | 設定（prepare/work/rest/rounds）と進行状態の全て | local（設定＋endAt ベースの進行状態） |
| clock（ClockTool） | localStorage（変更のたびに保存）。保存対象はワールドクロックの都市一覧のみ | `yt-world-clock` | 表示モード（Digital/Analog/World のタブ選択） | local（現行維持。タブ選択は保存不要でも可） |
| timezone-converter | なし（ClockTool と同一オリジンだが入力はメモリのみ） | — | 変換元の日時・都市の入力 | session |
| calendar | なし | — | 表示中の年月・選択日（軽微） | 保存不要 |
| date-difference / business-days / age-calculator | なし | — | 入力した日付 | session（軽微。優先度低） |

### apps/notes（memo / list / count サブドメイン）

| ツール | 現在の保存方式 | 保存キー | リロードで失われるもの | 推奨 |
|---|---|---|---|---|
| memo | **IndexedDB**（DB `yunedia-notes`、ストア `notes`）。入力はデバウンス（saveTimer）で自動保存 | IndexedDB: `yunedia-notes` / `notes` | なし（デバウンス未 flush 分が切り替え直前に残る場合のみ。切替時の flush 処理あり） | IndexedDB（現行維持） |
| list | **IndexedDB**（同 DB、ストア `lists`）。追加・編集・削除の操作ごとに put/remove | IndexedDB: `yunedia-notes` / `lists` | なし | IndexedDB（現行維持） |
| counter | localStorage（変更のたびに保存）。カウンター定義と値の全体を保存 | `yt-counters` | なし | local（現行維持） |

### apps/qr-text（qr / text / translate サブドメイン）

全ツールにストレージ呼び出しなし（grep で確認）。

| ツール | 現在の保存方式 | 保存キー | リロードで失われるもの | 推奨 |
|---|---|---|---|---|
| qr-generator | なし | — | 入力テキスト、色・サイズ等の生成設定 | local（設定のみ）＋ session（入力文） |
| qr-scanner | なし | — | スキャン結果。カメラ映像そのものは当然保存されない | **保存禁止**（読み取り結果に URL や機密が含まれうるため履歴化しない。結果コピーは現行どおり手動） |
| text-counter | なし | — | 入力した文章全て | session（文章は機密でありうるため local には残さない） |
| text-transform | なし | — | 入力した文章全て | session |
| text-compare | なし | — | 比較対象の文章2件全て | session |
| translate | なし | — | 入力文と翻訳結果（モデルファイル自体はライブラリがブラウザ側に取得するもので、アプリ側の保存処理はない） | session（入力文） |

### apps/calc（calc サブドメイン）

| ツール | 現在の保存方式 | 保存キー | リロードで失われるもの | 推奨 |
|---|---|---|---|---|
| calculator | localStorage（計算実行のたびに履歴を保存） | `yt-calc-history` | 現在入力中の式・表示値 | local（履歴は現行維持）＋ session（入力中の式） |
| scientific-calculator | **なし**（Calculator とは別コンポーネントで履歴保存もない） | — | 計算履歴と入力中の式の全て | local（履歴）＋ session（入力中の式）。calculator と保存形式の統一が望ましい |
| percentage / discount / tax-calculator / split-bill / unit-converter / compound-interest / mortgage / fire-simulator | なし（全て入力はメモリのみ） | — | 入力した数値・条件の全て（住宅ローンや FIRE 試算は再入力コストが大きい） | session（fire-simulator / mortgage は local も候補） |

### apps/dev（dev / speed / seo サブドメイン）

全ツールにストレージ呼び出しなし（grep で確認）。全エディターが入力をリロードで失う。

| ツール | 現在の保存方式 | 保存キー | リロードで失われるもの | 推奨 |
|---|---|---|---|---|
| json-formatter | なし | — | 入力 JSON 全て | session |
| json-schema | なし | — | 入力 JSON 全て | session |
| data-convert | なし | — | 入力データ全て（機密データを含みうる） | session |
| markdown-preview | なし（Registry は LS と宣言しているが実装なし） | — | 入力 Markdown 全て | local（下書き性が高い） |
| mermaid-editor | なし（同上） | — | 入力した図の定義全て | local |
| base64 / url-encode / html-entities / unicode / minify / excel-to-html | なし | — | 入力テキスト全て | session |
| hash | なし | — | 入力テキスト | session（入力はパスワード等でありうるため local 禁止） |
| jwt | **なし（現行が正しい）**。トークン入力は `useState` のみ（JwtTool.tsx） | — | デコード結果（再入力で復旧可能） | **保存禁止**（JWT は認証情報そのもの。永続化・session 含め一切保存しない） |
| regex-tester | なし | — | パターンとテスト文字列 | session |
| cron-parser | なし | — | 入力した cron 式 | session |
| uuid | なし | — | 生成結果（再生成可能） | 保存不要 |
| browser-info | なし | — | なし（表示のみ） | 保存不要 |
| http-check | なし | — | 入力 URL と結果 | session（URL のみ。結果は保存不要） |
| ui-reference | なし | — | なし（参照表示のみ） | 保存不要 |
| speed-test | なし | — | 計測結果 | 保存不要（履歴化するなら local で数値のみ） |
| seo-tools | なし | — | 入力したタイトル・説明文等 | session |

### apps/media（pdf / image / closet サブドメイン）

| ツール | 現在の保存方式 | 保存キー | リロードで失われるもの | 推奨 |
|---|---|---|---|---|
| pdf-tools | **なし**（読み込んだ PDF の Blob・ページ操作状態はメモリのみ） | — | 読み込んだファイルと結合・分割・回転等の作業状態の全て | IndexedDB（作業状態。ただしファイル Blob の保存は明示操作時のみとし、離脱警告を付ける） |
| image-tools | **なし**（画像 Blob・編集パラメータはメモリのみ） | — | 読み込んだ画像とリサイズ・回転・フィルタ等の編集状態の全て | IndexedDB（同上。編集パラメータは session でも可） |
| image-ocr | **なし** | — | 読み込んだ画像と OCR 結果テキスト | session（結果テキストのみ。画像は保存しない） |
| background-remove | **なし** | — | 読み込んだ画像と処理結果 | **保存禁止**（人物写真を含みうる。結果はダウンロードで完結させる） |
| closet | **IndexedDB**（DB `yunedia-closet`、ストア `items` / `outfits`、写真 Blob を含む）。追加・削除の操作ごとに保存 | IndexedDB: `yunedia-closet` | なし | IndexedDB（現行維持。写真保存はツールの目的そのもので、ユーザーの明示操作によるもの） |

### apps/visual（color / paint サブドメイン）

| ツール | 現在の保存方式 | 保存キー | リロードで失われるもの | 推奨 |
|---|---|---|---|---|
| paint | **なし**。描画は canvas、Undo/Redo 履歴は data URL 文字列のスタック（`stackRef`、メモリのみ）。レイヤー機能自体がない（単一キャンバス） | — | **キャンバス内容と Undo/Redo 履歴の全て**。ツール・色・太さの選択も初期値に戻る | IndexedDB（キャンバス画像＋履歴）。設定（色・太さ）は local |
| color-picker | localStorage（変更のたびに保存）。最近使った色の履歴 | `yt-recent-colors` | 現在選択中の色そのもの | local（現行維持＋選択色も保存） |
| palette-generator / gradient-generator / contrast-checker | なし | — | 生成・入力した色の組み合わせ | session（contrast-checker の入力色は local でも可） |

### apps/sensors（audio / sound / compass / measure / steps / score / vision / health サブドメイン）

| ツール | 現在の保存方式 | 保存キー | リロードで失われるもの | 推奨 |
|---|---|---|---|---|
| audio-recorder | **IndexedDB**（DB `yunedia-sensors`、ストア `recordings`、Blob 保存）。ただし保存されるのは**ユーザーが保存操作をした完成済み録音のみ**。録音中の音声はメモリのみ | IndexedDB: `yunedia-sensors` / `recordings` | **録音中・未保存の録音の全て** | IndexedDB（現行の明示保存を維持）。未保存録音がある状態での離脱警告を追加 |
| audio-transcription | なし | — | 録音・音声ファイルと文字起こし結果の全て | **保存禁止**（音声）。結果テキストのみ session は可 |
| text-to-speech | なし | — | 入力した読み上げ文 | session |
| volume-meter / frequency-analyzer / tone-generator / sound-effects / compass | なし | — | 計測値・設定（トーン生成の周波数等は軽微）。センサー・マイクの生データは保存されていない | 保存不要（tone-generator の設定のみ local 可） |
| metronome | localStorage（変更のたびに保存）。BPM 等の設定 | `yt-metronome` | 実行状態（再生中かどうか。軽微） | local（現行維持） |
| measure | localStorage。画面較正値（px/mm）のみ | `yt-measure-pxmm` | 計測途中の値（軽微） | local（現行維持） |
| vision-check | localStorage から較正値を**読み取りのみ**（measure と `yt-measure-pxmm` を共有） | `yt-measure-pxmm`（読取） | 検査の進行・結果 | **保存禁止**（視力検査結果は健康情報。保存しない） |
| step-counter | localStorage（歩数が変わるたびに保存）。**日付ごとのキー**で当日分のみ保持 | `yt-steps-YYYY-MM-DD`（日次） | 「計測中かどうか」の状態（歩数そのものは復元される） | local（現行維持。過去日のキーが残り続ける点は容量面で要整理） |
| scoreboard | localStorage（変更のたびに保存）。選手とスコア全体 | `yt-scoreboard` | なし | local（現行維持） |
| health-calculators | **なし**（身長・体重等の入力はメモリのみ） | — | 入力した身体データと計算結果の全て | **保存禁止**（身体データは健康情報。現行の保存なしが正しい） |

### apps/study（study サブドメイン）

| ツール | 現在の保存方式 | 保存キー | リロードで失われるもの | 推奨 |
|---|---|---|---|---|
| credit-manager | **IndexedDB**（DB `yunedia-study`、ストア `creditCategories` / `creditCourses`）。操作ごとに put/remove | IndexedDB: `yunedia-study` | なし | IndexedDB（現行維持） |
| flashcards | **IndexedDB**（同 DB、ストア `flashcardDecks` / `flashcardCards`）。操作ごとに put/remove | IndexedDB: `yunedia-study` | 学習セッションの進行（現在のカード位置・正誤の途中経過） | IndexedDB（現行維持）＋ session（学習セッション進行） |
| gpa-calculator | localStorage（変更のたびに保存）。評価尺度と科目行 | `yt-gpa-calculator` | なし | local（現行維持） |
| latex-editor | localStorage（入力のたびに保存）。TeX ソース | `yt-latex-editor` | 表示モード等の軽微な UI 状態のみ | local（現行維持） |
| statistics / matrix / base-converter / truth-table / set-operations / probability / function-graph / circuit-calculator / math-problems / arithmetic-practice / bibliography / doi-lookup | なし（全て入力はメモリのみ） | — | 入力した数式・データ・検索条件の全て（statistics・matrix は再入力コストが大きい） | session（statistics / matrix / bibliography は local も候補） |

### apps/finance（finance サブドメイン）

| ツール | 現在の保存方式 | 保存キー | リロードで失われるもの | 推奨 |
|---|---|---|---|---|
| asset-tracker | **IndexedDB**（DB `yunedia-finance`、ストア `assets`）。資産エントリを追加・編集・削除の操作ごとに保存。表示通貨のみ localStorage | IndexedDB: `yunedia-finance` / `assets`、`yt-finance-currency` | なし | IndexedDB（現行維持）。ただし資産データは機微な財務情報が端末内に永続保存される構造であり、削除導線の明示が前提（ツールの目的上、ユーザー自身が手入力する設計） |

### apps/ai（ai サブドメイン）

全ツールにストレージ呼び出しなし（grep で確認）。モデルファイルは各ライブラリが実行時に取得するもので、アプリ側にキャッシュ管理・削除機能はない。

| ツール | 現在の保存方式 | 保存キー | リロードで失われるもの | 推奨 |
|---|---|---|---|---|
| token-counter / text-similarity / prompt-diff / summarize | なし | — | 入力した文章全て（summarize は長文になりうる） | session |
| api-cost / model-compare / vram-calculator | なし | — | 選択したモデル・パラメータ入力 | local（設定のみ。機密性なし） |
| image-classification | なし | — | 読み込んだ画像と分類結果 | **保存禁止**（画像）。結果ラベルのみ session 可 |
| ai-transcription | なし | — | 音声と文字起こし結果の全て | **保存禁止**（音声）。結果テキストのみ session 可 |
| semantic-search | なし | — | 文書コーパスとクエリの全て | session（コーパスは大きい場合は IndexedDB） |

### apps/schedule（schedule サブドメイン）

| ツール | 現在の保存方式 | 保存キー | リロードで失われるもの | 推奨 |
|---|---|---|---|---|
| schedule（作成・回答） | **サーバー保存**（live ワーカーの Durable Objects、イベント ID は26文字の推測困難 ID、90日で自動失効）。クライアント側は回答者名のみ localStorage | `yt-schedule-name`（回答者名のみ） | 作成フォームの入力途中内容（送信前） | local（現行維持）＋ session（作成フォームの下書き） |

### apps/share（file / chat / camera / location サブドメイン）

全ツールにクライアント側ストレージ呼び出しなし（grep で確認）。状態は live ワーカーの Durable Objects（メモリ）と URL クエリのルームコードにのみ存在する。

| ツール | 現在の保存方式 | 保存キー | リロードで失われるもの | 推奨 |
|---|---|---|---|---|
| file-share | なし（ファイルは WebRTC で直接転送され、どこにも保存されない） | — | 接続と転送進捗（再接続が必要） | **保存禁止**（ファイル実体）。再接続導線の改善で対応 |
| chat | なし（クライアント）。履歴はサーバー DO 側に直近100件保持され、ルーム TTL で消える | — | 接続（ルームコードは URL に残るため再入室は可能） | **保存禁止**（クライアント側に会話を永続化しない。現行維持） |
| camera-share | なし | — | 接続（映像は保存されない） | **保存禁止**（映像） |
| location-share | なし | — | 接続（位置情報は保存されない） | **保存禁止**（位置情報） |

### apps/map（map サブドメイン）

| ツール | 現在の保存方式 | 保存キー | リロードで失われるもの | 推奨 |
|---|---|---|---|---|
| map | **IndexedDB**（DB `yunedia-map`、ストア `places`）。保存地点の追加・削除の操作ごとに保存。地点データは端末外に出ない | IndexedDB: `yunedia-map` / `places` | 現在の地図表示位置・検索途中の文字列 | IndexedDB（現行維持。地点保存はユーザーの明示操作による）＋ local（最終表示位置） |

## 保存してはいけない状態の一覧（洗い出し結果）

現状はいずれも保存されておらず、**現行の「保存しない」実装が正しい**もの。今後の状態保持実装で誤って永続化しないよう明記する。

| 対象 | 理由 | 現状 |
|---|---|---|
| JWT デコーダーの入力トークン（dev/jwt） | 認証情報そのもの。local / session 含め一切の永続化禁止 | useState のみで保存なし ✓ |
| ファイル共有のファイル実体（share/file-share） | ユーザーのファイル。端末内コピーも作らない現行設計が正しい | WebRTC 転送のみ ✓ |
| カメラ映像・マイク音声の生データ（share/camera-share、sensors 各計測） | センサーデータ。録音ツールでユーザーが明示保存した完成済み録音（IndexedDB）のみ例外 | 保存なし ✓（録音の明示保存のみ IDB） |
| 位置情報（share/location-share） | リアルタイム共有が目的で、履歴化は目的外 | 保存なし ✓（map の保存地点はユーザーの明示操作によるもので別扱い） |
| 音声文字起こしの音声（sensors/audio-transcription、ai/ai-transcription） | 音声は機密性が高い。結果テキストの session 保存までが上限 | 保存なし ✓ |
| 健康計算の身体データ（sensors/health-calculators）、視力検査結果（vision-check） | 健康情報 | 保存なし ✓ |
| QR スキャン結果（qr-text/qr-scanner） | URL・個人情報を含みうる読み取り結果の履歴化は避ける | 保存なし ✓ |
| ハッシュツールの入力（dev/hash） | パスワードそのものである可能性が高い | 保存なし ✓（session でも残さない判断もありうる） |
| 背景除去の元画像（media/background-remove） | 人物写真を含みうる | 保存なし ✓ |

逆に、現在は保存されていないが**警告なしに失われている**ため、離脱警告か明示保存の導線が必要なもの: 録音中の未保存録音（audio-recorder）、PDF・画像の編集中ファイル（pdf-tools / image-tools）、ペイントの描画（paint）。

## 優先度順の実装対象リスト

### P0: 進行状態が消えるのが致命的なもの（時間系・ペイント）

1. **stopwatch**（apps/time）: 保存処理が皆無で、Registry 宣言（LS）とも不一致。開始時刻・累積時間・ラップを localStorage に保存し、復帰時に絶対時刻から再計算する。MultiTimer が同アプリ内で実証済みの方式（`endAt` 絶対時刻方式）をそのまま使える。
2. **pomodoro**（apps/time）: 設定のみ保存され進行中セッションが消える。`endAt` / phase / status / サイクル位置を `yt-pomodoro` の保存対象に追加する。既存の保存キーと読み込み処理があるため改修範囲は小さい。
3. **paint**（apps/visual）: キャンバスと Undo/Redo 履歴が全てメモリのみ。IndexedDB にキャンバス画像（data URL → Blob）と履歴スタックを保存する。履歴は容量上限（件数・総量）を設ける。色・太さ等の設定は localStorage。
4. **interval-timer**（apps/time）: 設定と進行状態の両方が消える。Registry 宣言（LS）とも不一致。設定＋`endAt` 方式で localStorage 保存。

### P1: 入力テキストが消えるもの（メモ・テキスト系は概ね完了、残りはテキスト/開発系）

5. **dev エディター群**: json-formatter / json-schema / data-convert / regex-tester / cron-parser / base64 等の入力を sessionStorage に自動保存する。markdown-preview / mermaid-editor は下書き性が高いため localStorage（Registry 宣言とも一致する）。**jwt と hash の入力は対象外（保存禁止）**。
6. **qr-text テキスト系**: text-counter / text-transform / text-compare / translate の入力文を sessionStorage に保存（文章は機密でありうるため local には残さない）。
7. **ai テキスト系**: token-counter / summarize / text-similarity / prompt-diff の入力を sessionStorage に保存。
8. **study 計算系**: statistics / matrix の入力データを sessionStorage に保存（再入力コストが大きい）。

### P2: 電卓・計算系の入力保持

9. **scientific-calculator**（apps/calc）: 履歴保存すらない。calculator の `yt-calc-history` と形式を統一して履歴＋入力中数式（session）を保存する。
10. **calc 計算機群**: mortgage / fire-simulator の入力条件を sessionStorage（または local）に保存する。再入力コストが大きい割に機密性は低い。
11. **calculator**: 入力中の式を sessionStorage に追加（履歴は既に local 保存済み）。

### P3: ファイル作業系（警告と明示保存の整備）

12. **pdf-tools / image-tools**（apps/media）: 作業状態の IndexedDB 保存（ファイル Blob は明示操作時のみ）と、未保存状態での離脱警告を実装する。
13. **audio-recorder**（apps/sensors）: 未保存録音がある場合の離脱警告を追加する（保存方式自体は現行の明示保存が正しい）。

### P4: 基盤整備

14. **共通状態パッケージの新設**: 現状は IndexedDB ラッパーが6系統に重複し、スキーマバージョン管理が全ツールにない。`packages/` に保存・復元パッケージを作り、バージョン項目・破損時フォールバック・容量制限・削除 API を統一する。新規実装（P0〜P3）はこの基盤の上で行うのが望ましい。
15. **Registry 宣言の是正**: stopwatch / interval-timer / markdown-preview / mermaid-editor / calculator / clock / measure の `storage` 宣言と実装の不一致を解消する（実装を宣言に合わせるか、宣言を実態に合わせるかは P0〜P2 の実装可否とセットで決める）。
16. **step-counter の日次キー整理**: `yt-steps-YYYY-MM-DD` が過去日分残り続ける。保持期間（例: 30日）を決めて古いキーを掃除する処理を追加する。
