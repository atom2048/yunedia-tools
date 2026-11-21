/**
 * Yunedia Tools — Tool Registry.
 *
 * Single source of truth for every tool. The portal, category listings,
 * related-tool links, sitemap data and the implementation matrix are all
 * generated from this file. One entry per canonical tool page.
 */

import { categoriesI18n, descriptionsI18n, namesI18n } from "./i18n-extra.js";
import { keywordsI18n } from "./keywords-i18n.js";
import type { LocalizedText } from "./localized.js";

export { lt, type LocalizedText } from "./localized.js";

export type ToolStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "IMPLEMENTED"
  | "VERIFIED"
  | "DEPLOYED"
  | "BLOCKED";

export type RuntimeKind = "client" | "api" | "hybrid";
export type StorageKind = "none" | "localStorage" | "sessionStorage" | "indexedDB" | "server";
export type DataClass = "public" | "user-content" | "sensitive";

export interface ToolDef {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  category: string;
  /** Subdomain label under yunedia.com, e.g. "clock". "tools" is the portal. */
  subdomain: string;
  /** Canonical path on that subdomain. "/" is the subdomain root. */
  path: string;
  languages: string[];
  runtime: RuntimeKind;
  /** Browser permissions the tool may request, e.g. ["camera"]. */
  permissions: string[];
  storage: StorageKind;
  dataClass: DataClass;
  related: string[];
  /** Search keywords, synonyms and alternate names used by the portal
   * search and the command palette. Factual terms only. en/ja live in
   * keywordsMap; the other locales are overlaid from keywords-i18n.ts
   * for the tools covered there (Phase G6). */
  keywords?: LocalizedText;
  /** Whether ads may be shown on this tool's page. */
  ads: boolean;
  status: ToolStatus;
  /** Free-form test state, mirrored in docs/IMPLEMENTATION_STATUS.md. */
  testStatus: string;
}

export interface CategoryDef {
  id: string;
  name: LocalizedText;
  phase: number;
}

const categoryDefs: CategoryDef[] = [
  { id: "time", name: { en: "Time & Productivity", ja: "時間・生産性" }, phase: 2 },
  { id: "qr-text", name: { en: "QR & Text", ja: "QR・テキスト" }, phase: 2 },
  { id: "pdf-image", name: { en: "PDF & Image", ja: "PDF・画像" }, phase: 3 },
  { id: "dev", name: { en: "Developer Tools", ja: "開発者ツール" }, phase: 3 },
  { id: "ai", name: { en: "AI Tools", ja: "AIツール" }, phase: 5 },
  { id: "audio-sensors", name: { en: "Audio & Sensors", ja: "音声・センサー" }, phase: 4 },
  { id: "study", name: { en: "Study & Science", ja: "学習・科学" }, phase: 4 },
  { id: "finance", name: { en: "Finance & Calculators", ja: "金融・計算" }, phase: 2 },
  { id: "fun", name: { en: "Random & Entertainment", ja: "ランダム・娯楽" }, phase: 4 },
  { id: "sharing", name: { en: "Sharing & Information", ja: "共有・情報" }, phase: 6 },
  { id: "video", name: { en: "Video Tools", ja: "動画ツール" }, phase: 7 },
];

export const categories: CategoryDef[] = categoryDefs.map((c) => ({
  ...c,
  name: { ...c.name, ...(categoriesI18n[c.id] ?? {}) },
}));

type Row = [
  id: string,
  category: string,
  subdomain: string,
  path: string,
  en: string,
  ja: string,
  runtime: RuntimeKind,
  storage: StorageKind,
  ads: boolean,
  status: ToolStatus,
];

const C = "client" as const;
const N = "none" as const;
const LS = "localStorage" as const;
const SS = "sessionStorage" as const;
const IDB = "indexedDB" as const;
const BL = "BLOCKED" as const;

/**
 * Compact registry rows. Descriptions for the Phase 2 batch live in
 * `descriptions` below; other tools get a factual one-line description
 * generated from their name until their phase starts, when a full
 * bilingual description is written before implementation.
 */
const rows: Row[] = [
  // ---- Time & Productivity (apps/time) ----
  ["clock", "time", "clock", "/", "Clock", "時計", C, LS, false, "DEPLOYED"],
  ["timezone-converter", "time", "clock", "/timezone-converter", "Time Zone Converter", "タイムゾーン変換", C, N, true, "DEPLOYED"],
  ["timer", "time", "timer", "/", "Timer", "タイマー", C, LS, false, "DEPLOYED"],
  ["pomodoro", "time", "timer", "/pomodoro", "Pomodoro Timer", "ポモドーロタイマー", C, LS, false, "DEPLOYED"],
  ["interval-timer", "time", "timer", "/interval", "Interval Timer", "インターバルタイマー", C, LS, false, "DEPLOYED"],
  ["stopwatch", "time", "stopwatch", "/", "Stopwatch", "ストップウォッチ", C, LS, false, "DEPLOYED"],
  ["calendar", "time", "calendar", "/", "Calendar", "カレンダー", C, N, true, "DEPLOYED"],
  ["date-difference", "time", "calendar", "/date-difference", "Date Difference Calculator", "日付差分計算", C, N, true, "DEPLOYED"],
  ["business-days", "time", "calendar", "/business-days", "Business Days Calculator", "営業日計算", C, N, true, "DEPLOYED"],
  ["age-calculator", "time", "calendar", "/age", "Age Calculator", "年齢計算", C, N, true, "DEPLOYED"],
  ["schedule", "time", "schedule", "/", "Schedule Coordinator", "日程調整", "hybrid", "server", false, "DEPLOYED"],
  ["memo", "time", "memo", "/", "Memo", "メモ", C, IDB, false, "DEPLOYED"],
  ["list", "time", "list", "/", "Checklist & ToDo", "チェックリスト・ToDo", C, IDB, true, "DEPLOYED"],
  ["counter", "time", "count", "/", "Counter", "カウンター", C, LS, true, "DEPLOYED"],
  // ---- QR & Text (apps/qr-text) ----
  ["qr-generator", "qr-text", "qr", "/", "QR Code Generator", "QRコード生成", C, SS, true, "DEPLOYED"],
  ["qr-wifi", "qr-text", "qr", "/wifi", "Wi-Fi QR Code Generator", "Wi-Fi QRコード生成", C, SS, false, "DEPLOYED"],
  ["qr-scanner", "qr-text", "qr", "/scan", "QR Code Scanner Online", "QRコード読み取り", C, N, false, "DEPLOYED"],
  ["text-counter", "qr-text", "text", "/", "Character Counter", "文字数カウント", C, SS, true, "DEPLOYED"],
  ["text-transform", "qr-text", "text", "/transform", "Text Transform Tools", "テキスト変換", C, SS, true, "DEPLOYED"],
  ["text-compare", "qr-text", "text", "/compare", "Text Compare (Diff)", "文章比較", C, SS, true, "DEPLOYED"],
  ["translate", "qr-text", "translate", "/", "On-device Translator", "端末内翻訳", C, SS, false, "DEPLOYED"],
  ["paint", "pdf-image", "paint", "/", "Paint", "ペイント", C, IDB, true, "DEPLOYED"],
  // ---- PDF & Image (Phase 3) ----
  ["pdf-tools", "pdf-image", "pdf", "/", "PDF Tools", "PDFツール", C, N, false, "DEPLOYED"],
  ["image-tools", "pdf-image", "image", "/", "Image Tools", "画像ツール", C, IDB, false, "DEPLOYED"],
  ["image-ocr", "pdf-image", "image", "/ocr", "Image OCR", "画像OCR", C, N, false, "DEPLOYED"],
  ["background-remove", "pdf-image", "image", "/background-remove", "Background Remover", "背景除去", C, N, false, "DEPLOYED"],
  ["document-scan", "pdf-image", "image", "/scan", "Document Scan", "ドキュメントスキャン", C, N, false, "DEPLOYED"],
  ["table-to-csv", "pdf-image", "image", "/table", "Table Image to CSV", "表画像→CSV", C, N, false, "DEPLOYED"],
  ["bulk-rename", "pdf-image", "image", "/bulk-rename", "Bulk Rename", "一括リネーム", C, N, false, "DEPLOYED"],
  ["color-picker", "pdf-image", "color", "/", "Color Picker & Converter", "カラーピッカー・変換", C, LS, true, "DEPLOYED"],
  ["palette-generator", "pdf-image", "color", "/palette", "Palette Generator", "パレット生成", C, N, true, "DEPLOYED"],
  ["gradient-generator", "pdf-image", "color", "/gradient", "Gradient Generator", "グラデーション生成", C, N, true, "DEPLOYED"],
  ["contrast-checker", "pdf-image", "color", "/contrast", "Contrast Checker", "コントラスト比計算", C, N, true, "DEPLOYED"],
  ["closet", "pdf-image", "closet", "/", "Closet Manager", "クローゼット管理", C, IDB, false, "DEPLOYED"],
  // ---- Developer Tools (Phase 3) ----
  ["json-formatter", "dev", "dev", "/json", "JSON Formatter & Validator", "JSON整形・検証", C, SS, true, "DEPLOYED"],
  ["json-schema", "dev", "dev", "/json-schema", "JSON Schema Validator", "JSONスキーマ検証", C, SS, true, "DEPLOYED"],
  ["data-convert", "dev", "dev", "/convert", "JSON / CSV / YAML Converter", "JSON/CSV/YAML変換", C, SS, true, "DEPLOYED"],
  ["url-encode", "dev", "dev", "/url-encode", "URL Encoder / Decoder", "URLエンコード", C, SS, true, "DEPLOYED"],
  ["html-entities", "dev", "dev", "/html-entities", "HTML Entities Converter", "HTMLエンティティ変換", C, SS, true, "DEPLOYED"],
  ["minify", "dev", "dev", "/minify", "JavaScript / CSS Minifier", "JS/CSS圧縮", C, SS, true, "DEPLOYED"],
  ["excel-to-html", "dev", "dev", "/excel-to-html", "Excel to HTML", "Excel→HTML変換", C, N, false, "DEPLOYED"],
  ["csv-workbench", "dev", "dev", "/csv", "CSV Workbench", "CSVワークベンチ", C, N, false, "DEPLOYED"],
  ["unicode", "dev", "dev", "/unicode", "Unicode Converter", "Unicode変換", C, SS, true, "DEPLOYED"],
  ["base64", "dev", "dev", "/base64", "Base64 Encoder / Decoder", "Base64変換", C, SS, true, "DEPLOYED"],
  ["uuid", "dev", "dev", "/uuid", "UUID Generator", "UUID生成", C, N, true, "DEPLOYED"],
  ["hash", "dev", "dev", "/hash", "Hash Calculator", "ハッシュ計算", C, N, false, "DEPLOYED"],
  ["password-generator", "dev", "dev", "/password", "Password Generator", "パスワード生成", C, N, false, "DEPLOYED"],
  ["jwt", "dev", "dev", "/jwt", "JWT Decoder", "JWTデコード", C, N, false, "DEPLOYED"],
  ["regex-tester", "dev", "dev", "/regex", "Regex Tester", "正規表現テスター", C, SS, true, "DEPLOYED"],
  ["cron-parser", "dev", "dev", "/cron", "Cron Expression Parser", "Cron式解析", C, SS, true, "DEPLOYED"],
  ["markdown-preview", "dev", "dev", "/markdown", "Markdown Preview", "Markdownプレビュー", C, LS, true, "DEPLOYED"],
  ["mermaid-editor", "dev", "dev", "/mermaid", "Mermaid Editor", "Mermaidエディター", C, LS, true, "DEPLOYED"],
  ["browser-info", "dev", "dev", "/browser-info", "Browser Information", "ブラウザ情報", C, N, true, "DEPLOYED"],
  ["http-check", "dev", "dev", "/http", "HTTP Request Checker", "HTTPリクエスト確認", C, N, false, "DEPLOYED"],
  ["ui-reference", "dev", "dev", "/reference", "HTML / CSS / React UI Reference", "UIリファレンス", C, N, true, "DEPLOYED"],
  ["speed-test", "dev", "speed", "/", "Internet Speed Test", "通信速度測定", C, N, true, "DEPLOYED"],
  ["seo-tools", "dev", "seo", "/", "SEO Tools", "SEOツール", C, SS, true, "DEPLOYED"],
  // ---- AI Tools (Phase 5) ----
  ["token-counter", "ai", "ai", "/token-counter", "LLM Token Counter", "LLMトークン計算", C, N, true, "DEPLOYED"],
  ["api-cost", "ai", "ai", "/api-cost", "API Cost Calculator", "API料金計算", C, N, true, "DEPLOYED"],
  ["model-compare", "ai", "ai", "/models", "AI Model Comparison", "モデル比較", C, N, true, "DEPLOYED"],
  ["vram-calculator", "ai", "ai", "/vram", "VRAM Calculator", "VRAM計算", C, N, true, "DEPLOYED"],
  ["prompt-diff", "ai", "ai", "/prompt-diff", "Prompt Diff", "プロンプト差分比較", C, N, true, "DEPLOYED"],
  ["image-classification", "ai", "ai", "/image-classification", "Image Classification", "画像分類", C, N, false, "DEPLOYED"],
  ["summarize", "ai", "ai", "/summarize", "Text Summarizer", "文章要約", C, N, false, "DEPLOYED"],
  ["ai-transcription", "ai", "ai", "/speech-to-text", "Speech to Text (On-device)", "音声文字起こし（Whisper）", C, N, false, "DEPLOYED"],
  ["text-similarity", "ai", "ai", "/similarity", "Text Similarity", "文章類似度", C, N, true, "DEPLOYED"],
  ["semantic-search", "ai", "ai", "/semantic-search", "Semantic Search (On-device)", "端末内セマンティック検索", C, N, false, "DEPLOYED"],
  // ---- Audio & Sensors (Phase 4) ----
  ["audio-recorder", "audio-sensors", "audio", "/", "Audio Recorder", "録音", C, IDB, false, "DEPLOYED"],
  ["text-to-speech", "audio-sensors", "audio", "/text-to-speech", "Text to Speech", "読み上げ", C, N, true, "DEPLOYED"],
  ["audio-transcription", "audio-sensors", "audio", "/transcription", "Audio Transcription", "音声文字起こし", C, N, false, "DEPLOYED"],
  ["audio-editor", "audio-sensors", "audio", "/editor", "Audio Editor", "音声編集", C, N, false, "DEPLOYED"],
  ["volume-meter", "audio-sensors", "sound", "/", "Volume Meter (Relative)", "相対音量測定", C, N, false, "DEPLOYED"],
  ["frequency-analyzer", "audio-sensors", "sound", "/frequency", "Frequency Analyzer", "周波数分析", C, N, false, "DEPLOYED"],
  ["tone-generator", "audio-sensors", "sound", "/tone-generator", "Tone Generator", "トーン生成", C, N, true, "DEPLOYED"],
  ["metronome", "audio-sensors", "sound", "/metronome", "Metronome", "メトロノーム", C, LS, true, "DEPLOYED"],
  ["sound-effects", "audio-sensors", "sound", "/sound-effects", "Sound Effects", "効果音", C, N, true, "DEPLOYED"],
  ["compass", "audio-sensors", "compass", "/", "Compass", "コンパス", C, N, false, "DEPLOYED"],
  ["measure", "audio-sensors", "measure", "/", "Screen Ruler & Measure", "画面定規・計測", C, LS, true, "DEPLOYED"],
  ["step-counter", "audio-sensors", "steps", "/", "Step Counter (Estimate)", "歩数推定", C, LS, false, "DEPLOYED"],
  ["scoreboard", "audio-sensors", "score", "/", "Scoreboard", "スコアボード", C, LS, true, "DEPLOYED"],
  ["vision-check", "audio-sensors", "vision", "/", "Vision Check (Reference Only)", "視覚チェック（参考用）", C, N, false, "DEPLOYED"],
  ["health-calculators", "audio-sensors", "health", "/", "Health Calculators (Adults)", "健康計算（成人向け）", C, N, false, "DEPLOYED"],
  ["bmi-calculator", "audio-sensors", "health", "/bmi", "BMI Calculator", "BMI計算", C, N, false, "DEPLOYED"],
  // ---- Study & Science (Phase 4) ----
  ["gpa-calculator", "study", "study", "/gpa", "GPA Calculator", "GPA計算", C, LS, true, "DEPLOYED"],
  ["credit-manager", "study", "study", "/credits", "Credit Manager", "単位管理", C, IDB, true, "DEPLOYED"],
  ["latex-editor", "study", "study", "/latex", "LaTeX Equation Editor", "LaTeX数式エディター", C, LS, true, "DEPLOYED"],
  ["flashcards", "study", "study", "/flashcards", "Flashcards", "暗記カード", C, IDB, true, "DEPLOYED"],
  ["math-problems", "study", "study", "/math-problems", "Math Problem Generator", "算数問題生成", C, N, true, "DEPLOYED"],
  ["arithmetic-practice", "study", "study", "/arithmetic", "Arithmetic Practice", "四則演算練習", C, N, true, "DEPLOYED"],
  ["bibliography", "study", "study", "/bibliography", "APA, MLA & Chicago Bibliography Generator", "参考文献生成", C, N, true, "DEPLOYED"],
  ["doi-lookup", "study", "study", "/doi", "DOI Lookup", "DOI検索", C, N, true, "DEPLOYED"],
  ["circuit-calculator", "study", "study", "/circuit", "Circuit Calculator (Ohm's Law)", "回路計算・オームの法則", C, N, true, "DEPLOYED"],
  ["statistics", "study", "study", "/statistics", "Statistics Calculator", "統計計算", C, N, true, "DEPLOYED"],
  ["matrix", "study", "study", "/matrix", "Matrix Calculator", "行列計算", C, N, true, "DEPLOYED"],
  ["base-converter", "study", "study", "/base-converter", "Number Base Converter", "進数変換", C, N, true, "DEPLOYED"],
  ["truth-table", "study", "study", "/truth-table", "Truth Table Generator", "真理値表", C, N, true, "DEPLOYED"],
  ["set-operations", "study", "study", "/sets", "Set Operations", "集合演算", C, N, true, "DEPLOYED"],
  ["probability", "study", "study", "/probability", "Probability Calculator", "確率計算", C, N, true, "DEPLOYED"],
  ["function-graph", "study", "study", "/graph", "Function Graph", "関数グラフ", C, N, true, "DEPLOYED"],
  // ---- Finance & Calculators (apps/calc) ----
  ["calculator", "finance", "calc", "/", "Calculator", "電卓", C, LS, true, "DEPLOYED"],
  ["scientific-calculator", "finance", "calc", "/scientific", "Scientific Calculator", "関数電卓", C, SS, true, "DEPLOYED"],
  ["percentage", "finance", "calc", "/percentage", "Percentage Calculator", "割合計算", C, SS, true, "DEPLOYED"],
  ["discount", "finance", "calc", "/discount", "Discount Calculator", "割引計算", C, SS, true, "DEPLOYED"],
  ["tax-calculator", "finance", "calc", "/tax", "Tax Calculator", "税率計算", C, SS, true, "DEPLOYED"],
  ["split-bill", "finance", "calc", "/split", "Split Bill Calculator", "割り勘計算", C, SS, true, "DEPLOYED"],
  ["unit-converter", "finance", "calc", "/unit-converter", "Unit Converter", "単位換算", C, SS, true, "DEPLOYED"],
  ["compound-interest", "finance", "calc", "/compound-interest", "Compound Interest Calculator", "複利計算", C, SS, true, "DEPLOYED"],
  ["mortgage", "finance", "calc", "/mortgage", "Mortgage Calculator", "住宅ローン計算", C, SS, true, "DEPLOYED"],
  ["fire-simulator", "finance", "calc", "/fire", "FIRE Simulator", "FIREシミュレーション", C, SS, true, "DEPLOYED"],
  ["asset-tracker", "finance", "finance", "/", "Asset Tracker (Manual)", "資産管理（手動）", C, IDB, false, "DEPLOYED"],
  ["market-charts", "finance", "finance", "/markets", "Market Reference Charts", "市場参考チャート", "api", N, true, BL],
  ["real-estate-stats", "finance", "finance", "/real-estate", "Real Estate Open Statistics", "不動産公開統計", "api", N, true, BL],
  // ---- Random & Entertainment (Phase 4) ----
  ["random-number", "fun", "random", "/", "Random Number Generator", "乱数生成", C, N, true, "DEPLOYED"],
  ["dice", "fun", "random", "/dice", "Dice Roller", "サイコロ", C, N, true, "DEPLOYED"],
  ["coin-flip", "fun", "random", "/coin", "Coin Flip", "コイントス", C, N, true, "DEPLOYED"],
  ["roulette", "fun", "random", "/roulette", "Roulette", "ルーレット", C, N, true, "DEPLOYED"],
  ["lunch-picker", "fun", "random", "/lunch", "Lunch Picker", "ランチ抽選", C, LS, true, "DEPLOYED"],
  ["team-splitter", "fun", "random", "/teams", "Team Splitter", "チーム分け", C, N, true, "DEPLOYED"],
  ["order-picker", "fun", "random", "/order", "Order Picker", "順番決定", C, N, true, "DEPLOYED"],
  ["math-game", "fun", "games", "/", "Math Game", "算数ゲーム", C, LS, false, "DEPLOYED"],
  ["memory-game", "fun", "games", "/memory", "Memory Game", "記憶ゲーム", C, LS, false, "DEPLOYED"],
  ["puzzle-game", "fun", "games", "/puzzle", "Puzzle Game", "パズル", C, LS, false, "DEPLOYED"],
  ["card-game", "fun", "games", "/card", "Original Card Game", "オリジナルカードゲーム", C, LS, false, "DEPLOYED"],
  ["fortune", "fun", "fortune", "/", "Fortune (Entertainment)", "占い（娯楽）", C, N, true, "DEPLOYED"],
  // ---- Sharing & Information (Phase 6) ----
  ["file-share", "sharing", "file", "/", "File Transfer (WebRTC)", "ファイル転送", "hybrid", N, false, "DEPLOYED"],
  ["chat", "sharing", "chat", "/", "Invite Chat", "招待制チャット", "hybrid", "server", false, "DEPLOYED"],
  ["camera-share", "sharing", "camera", "/", "Camera Sharing (Time-limited)", "カメラ共有（期限付き）", "hybrid", N, false, "DEPLOYED"],
  ["location-share", "sharing", "location", "/", "Location Sharing (Time-limited)", "位置共有（期限付き）", "hybrid", N, false, "DEPLOYED"],
  ["map", "sharing", "map", "/", "Map & Saved Places", "地図・地点保存", "hybrid", IDB, false, "DEPLOYED"],
  ["live-directory", "sharing", "live", "/", "Live Stream Directory", "ライブ配信一覧", "api", N, true, BL],
  ["trend", "sharing", "trend", "/", "Trend Information", "トレンド情報", "api", N, true, BL],
  ["workspace", "sharing", "tools", "/workspace", "Workspace", "ワークスペース", C, LS, false, "DEPLOYED"],
  // ---- Video Tools (Phase O1, apps/video) ----
  ["video-tools", "video", "video", "/", "Video Tools", "動画ツール", C, N, false, "DEPLOYED"],
  ["video-stills", "video", "video", "/stills", "Video Frame Extractor", "動画フレーム抽出", C, N, false, "DEPLOYED"],
  ["video-contact-sheet", "video", "video", "/contact-sheet", "Video Contact Sheet", "動画コンタクトシート", C, N, false, "DEPLOYED"],
  ["subtitle-editor", "video", "video", "/subtitles", "Subtitle Editor & Converter", "字幕エディター・変換", C, SS, false, "DEPLOYED"],
  ["video-trim", "video", "video", "/trim", "Video Trimmer", "動画トリミング", C, N, false, "DEPLOYED"],
  ["video-resize", "video", "video", "/resize", "Video Resizer", "動画リサイズ", C, N, false, "DEPLOYED"],
  ["video-rotate", "video", "video", "/rotate", "Video Rotate & Flip", "動画回転・反転", C, N, false, "DEPLOYED"],
  ["video-compress", "video", "video", "/compress", "Video Compressor", "動画圧縮", C, N, false, "DEPLOYED"],
  ["video-extract-audio", "video", "video", "/extract-audio", "Extract Audio from Video", "動画から音声抽出", C, N, false, "DEPLOYED"],
  ["video-convert", "video", "video", "/convert", "Video Converter", "動画形式変換", C, N, false, "DEPLOYED"],
  ["video-join", "video", "video", "/join", "Video Joiner", "動画結合", C, N, false, "DEPLOYED"],
  ["video-gif", "video", "video", "/gif", "Video to GIF", "動画からGIF変換", C, N, false, "DEPLOYED"],
];

/** Full bilingual descriptions for the implemented batches. */
const descriptions: Record<string, LocalizedText> = {
  schedule: {
    en: "Coordinate a meeting time: create an event with candidate times, share the link, and see everyone's availability in one grid. Events expire automatically.",
    ja: "候補日時を出してリンクを共有し、全員の都合を一覧で確認できる日程調整。イベントは自動で期限切れになる。",
  },
  "file-share": {
    en: "Send a file directly between two browsers over WebRTC with a one-time room code. The file never passes through or is stored on a server.",
    ja: "ワンタイムのルームコードで、2つのブラウザ間をWebRTCで直接ファイル転送する。ファイルがサーバーを経由したり保存されたりすることはない。",
  },
  chat: {
    en: "A temporary invite-only chat room. No account needed; messages are relayed by the server and deleted when the room expires (24 hours at most).",
    ja: "招待制の一時チャットルーム。アカウント不要。メッセージはサーバーが中継し、ルームの期限切れ（最長24時間）で削除される。",
  },
  "camera-share": {
    en: "Share your camera with a few invited viewers over a time-limited link. Video flows peer-to-peer; the server only introduces the devices.",
    ja: "時間制限つきリンクで、招待した少人数にカメラ映像を共有する。映像はピアツーピアで流れ、サーバーは端末同士の紹介だけを行う。",
  },
  "location-share": {
    en: "Share your live location with invited viewers over a time-limited link. Location updates flow peer-to-peer; stop any time, and sharing expires automatically.",
    ja: "時間制限つきリンクで、招待した相手に現在地を共有する。位置の更新はピアツーピアで流れ、いつでも停止でき、自動でも期限切れになる。",
  },
  map: {
    en: "A map with place search and your saved places. Saved places stay in your browser; search uses OpenStreetMap data.",
    ja: "場所の検索と保存ができる地図。保存した場所はブラウザ内に残り、検索にはOpenStreetMapのデータを使う。",
  },
  "token-counter": {
    en: "Count tokens with the real BPE tokenizer for OpenAI models (exact), plus clearly labeled estimates for Claude, Gemini and other models.",
    ja: "OpenAIモデルは実際のBPEトークナイザで正確に数え、Claude・Gemini等は推定であることを明示して表示する。",
  },
  "api-cost": {
    en: "Estimate LLM API costs from input and output token counts, using a dated price table taken from official pricing pages.",
    ja: "入出力トークン数からLLM APIの費用を試算する。価格表は公式料金ページから取得した日付入りのデータを使う。",
  },
  "model-compare": {
    en: "Compare major LLM API models by provider, input/output price and cached-input price, with sources and the date the data was checked.",
    ja: "主要LLMのAPI価格（入力・出力・キャッシュ）を出典と確認日つきで比較する。",
  },
  "vram-calculator": {
    en: "Estimate the VRAM needed to run an LLM: model weights by quantization plus KV cache for your context length and batch size.",
    ja: "LLMの実行に必要なVRAMを、量子化別の重みと、文脈長・バッチサイズに応じたKVキャッシュから見積もる。",
  },
  "prompt-diff": {
    en: "Compare two prompts or texts and see word-level and character-level differences highlighted, entirely in your browser.",
    ja: "2つのプロンプトやテキストを比較し、単語・文字レベルの差分をハイライト表示する。ブラウザ内で完結する。",
  },
  "image-classification": {
    en: "Classify an image with an on-device vision model (top-5 labels with scores). The image never leaves your device; the model downloads on first use.",
    ja: "端末上の画像認識モデルで画像を分類する（上位5ラベルとスコア）。画像は端末外に出ず、初回のみモデルをダウンロードする。",
  },
  summarize: {
    en: "An extractive summarizer: it scores sentences by word frequency and position, then picks the key ones. No AI model, no upload, works offline.",
    ja: "抽出型の要約ツール。単語の頻度と位置で文を採点し、重要文を抜き出す。AIモデルもアップロードもなく、オフラインで動く。",
  },
  "ai-transcription": {
    en: "Transcribe speech from a file or microphone with an on-device Whisper model. Audio never leaves your device; the model downloads on first use.",
    ja: "端末上のWhisperモデルで、ファイルやマイクの音声を文字起こしする。音声は端末外に出ず、初回のみモデルをダウンロードする。",
  },
  "text-similarity": {
    en: "Measure how similar two texts are with TF-IDF cosine similarity, Jaccard similarity and edit distance, computed locally.",
    ja: "TF-IDFコサイン類似度、Jaccard類似度、編集距離で2つのテキストの近さを測る。ローカルで計算する。",
  },
  "semantic-search": {
    en: "Search your own documents by meaning with on-device embeddings: paste several texts, ask a question, get them ranked.",
    ja: "端末上の埋め込みモデルで、貼った文書群を意味で検索する。質問に近い順に並べ替える。",
  },
  translate: {
    en: "Translate between major languages with on-device OPUS-MT models. Text never leaves your device; the model for a language pair downloads on first use.",
    ja: "端末上のOPUS-MTモデルで主要言語間を翻訳する。テキストは端末外に出ず、言語ペアのモデルは初回のみダウンロードする。",
  },
  closet: {
    en: "Manage your wardrobe on your device: item photos, categories, seasons and outfit sets. Photos are stored only in your browser.",
    ja: "服の写真・カテゴリ・季節・アウトフィットのセットを端末で管理する。写真はブラウザ内にのみ保存される。",
  },
  "speed-test": {
    en: "Measure your connection to this site: latency, jitter, download and upload speed. Results are approximate and depend on your route to Cloudflare.",
    ja: "このサイトへの接続で、遅延・ジッター・ダウンロード・アップロード速度を測る。結果はCloudflareまでの経路に依存する概算。",
  },
  "seo-tools": {
    en: "Check a page's title, description, Open Graph tags and keyword density from its HTML, plus a search-result preview. Analysis runs locally.",
    ja: "HTMLからタイトル・説明文・OGタグ・キーワード密度をチェックし、検索結果プレビューも表示する。解析はローカルで行う。",
  },
  workspace: {
    en: "Your personal dashboard on Yunedia Tools: favorite tools, recently used tools, a quick memo and a to-do list, all stored in this browser.",
    ja: "Yunedia Toolsの個人ダッシュボード。お気に入り、最近使ったツール、クイックメモ、ToDoをこのブラウザに保存する。",
  },
  "gpa-calculator": {
    en: "Calculate your GPA from course grades and credits, with support for common letter-grade scales. Your entries stay in your browser.",
    ja: "科目の成績と単位数からGPAを計算する。一般的なレターグレード換算に対応し、入力はブラウザ内に保存される。",
  },
  "credit-manager": {
    en: "Track earned and planned credits by category against your graduation requirements. Data is stored only on your device.",
    ja: "卒業要件に対して取得済み・履修予定の単位を区分ごとに管理する。データは端末内にのみ保存される。",
  },
  "latex-editor": {
    en: "Write LaTeX math and see it rendered live with KaTeX. Rendering happens entirely in your browser.",
    ja: "LaTeX数式を書くとKaTeXでリアルタイムに描画される。処理はすべてブラウザ内で完結する。",
  },
  flashcards: {
    en: "Create flashcard decks and study with flip cards and shuffle. Decks are stored only on your device.",
    ja: "単語カードのデッキを作り、めくりとシャッフルで学習できる。デッキは端末内にのみ保存される。",
  },
  "math-problems": {
    en: "Generate printable-style math problem sets (fractions, equations, quadratics and more) with an answer key.",
    ja: "計算問題セット（分数・方程式・二次関数など）を解答つきで自動生成する。",
  },
  "arithmetic-practice": {
    en: "Timed arithmetic drills for addition, subtraction, multiplication and division, with score tracking for the session.",
    ja: "四則演算のタイムアタック練習。セッション内のスコアを表示する。",
  },
  bibliography: {
    en: "Build your bibliography or works-cited list in APA, MLA or Chicago style — enter the book, journal or website details and get the formatted reference.",
    ja: "書籍・論文・Webサイトの情報を入力すると、APA・MLA・シカゴ式の参考文献形式に整える。",
  },
  "doi-lookup": {
    en: "Look up a DOI in the public Crossref database and get the title, authors, journal and a formatted citation.",
    ja: "DOIをCrossrefの公開データベースで検索し、タイトル・著者・誌名と引用形式を表示する。",
  },
  "circuit-calculator": {
    en: "Ohm's law, resistor series/parallel, voltage dividers, RC time constants and LED resistor calculations for electronics work.",
    ja: "オームの法則、抵抗の直列・並列、分圧、RC時定数、LED抵抗の計算ができる電子工作向けツール。",
  },
  statistics: {
    en: "Descriptive statistics (mean, median, variance, quartiles) and linear regression with correlation, computed in your browser.",
    ja: "平均・中央値・分散・四分位数などの記述統計と、相関つきの線形回帰をブラウザで計算する。",
  },
  matrix: {
    en: "Matrix addition, multiplication, transpose, determinant and inverse for matrices up to 5 by 5.",
    ja: "最大5×5の行列の加減算・乗算・転置・行列式・逆行列を計算する。",
  },
  "base-converter": {
    en: "Convert integers between bases 2 and 36 with full precision, including values too large for floating point.",
    ja: "2進数から36進数までの整数変換を、浮動小数点では扱えない大きな値でも正確に行う。",
  },
  "truth-table": {
    en: "Generate a truth table for any propositional formula with AND, OR, NOT, XOR, implication and equivalence.",
    ja: "AND・OR・NOT・XOR・含意・同値を含む命題論理式の真理値表を生成する。",
  },
  "set-operations": {
    en: "Compute union, intersection, difference and symmetric difference of two sets, with subset checks.",
    ja: "2つの集合の和集合・積集合・差集合・対称差を計算し、部分集合かどうかも判定する。",
  },
  probability: {
    en: "Permutations, combinations, binomial probabilities, normal distribution values and dice-sum distributions.",
    ja: "順列・組み合わせ、二項分布、正規分布、サイコロの合計の分布を計算する。",
  },
  "function-graph": {
    en: "Plot up to three math functions on one graph with zoom and a value table. Drawn locally on a canvas.",
    ja: "最大3つの関数を1つのグラフに描画する。ズームと値表つきで、描画はローカルのキャンバスで行う。",
  },
  "random-number": {
    en: "Generate random integers or decimals in any range using the Web Crypto API, with no-duplicate and sort options.",
    ja: "Web Crypto APIで任意の範囲の乱数（整数・小数）を生成する。重複なしと並べ替えにも対応。",
  },
  dice: {
    en: "Roll up to ten dice with any number of sides and see each die plus the total. Uses cryptographic randomness.",
    ja: "好きな面数のサイコロを最大10個振り、各目と合計を表示する。暗号論的乱数を使用。",
  },
  "coin-flip": {
    en: "Flip a coin with a running heads/tails count for the session. Uses cryptographic randomness.",
    ja: "コイン投げをし、セッション内の表・裏の回数を数える。暗号論的乱数を使用。",
  },
  roulette: {
    en: "Spin a wheel of your own entries to pick one at random. Entries are yours to edit and stay in the browser.",
    ja: "自分で項目を入れたルーレットを回して1つをランダムに選ぶ。項目はブラウザ内で編集できる。",
  },
  "lunch-picker": {
    en: "Save your lunch candidates and let the wheel of randomness pick today's lunch for you.",
    ja: "ランチ候補を保存しておき、ランダムに今日のランチを決める。",
  },
  "team-splitter": {
    en: "Split a list of names into balanced random teams. Uses cryptographic randomness.",
    ja: "名前のリストをランダムにバランスよくチーム分けする。暗号論的乱数を使用。",
  },
  "order-picker": {
    en: "Shuffle a list into a random order for presentations, seating or play order.",
    ja: "発表順・席順・プレイ順などを決めるため、リストをランダムな順番に並べ替える。",
  },
  "math-game": {
    en: "A 60-second arithmetic challenge: solve as many problems as you can and beat your best score.",
    ja: "60秒の計算チャレンジ。できるだけ多く解いて自己ベストを目指す。",
  },
  "memory-game": {
    en: "The classic card-matching memory game with move and time tracking and difficulty levels.",
    ja: "定番の神経衰弱ゲーム。手数と時間の記録、難易度選択つき。",
  },
  "puzzle-game": {
    en: "A sliding tile puzzle (3x3 to 5x5) with a move counter. Guaranteed solvable shuffles.",
    ja: "3×3から5×5のスライディングパズル。手数表示つきで、必ず解ける配置から始まる。",
  },
  "card-game": {
    en: "Play Higher or Lower against the deck: guess whether the next card beats the current one and build a streak.",
    ja: "次のカードが今のカードより大きいか小さいかを当てるハイ＆ロー。連続正解の記録に挑戦できる。",
  },
  fortune: {
    en: "A daily fortune in the omikuji tradition: one draw per day, the same result all day, with lucky color and item.",
    ja: "おみくじ式の今日の運勢。1日1回、その日はいつ開いても同じ結果で、ラッキーカラーとアイテムつき。",
  },
  "audio-recorder": {
    en: "Record audio from your microphone and save it on your device. Recordings never leave your browser unless you download them.",
    ja: "マイクから音声を録音し、端末に保存する。録音がブラウザ外に出ることはない（ダウンロード時を除く）。",
  },
  "text-to-speech": {
    en: "Read text aloud with your browser's built-in voices, with speed and pitch control. No text is sent to a server.",
    ja: "ブラウザ内蔵の音声でテキストを読み上げる。速度とピッチの調整ができ、テキストはサーバーに送信されない。",
  },
  "audio-transcription": {
    en: "Transcribe speech from your microphone with the browser's speech recognition where supported. Support varies by browser.",
    ja: "対応ブラウザでは、マイクの音声をブラウザの音声認識で文字起こしする。対応状況はブラウザにより異なる。",
  },
  "audio-editor": {
    en: "Edit audio in your browser: trim, join files, fade in/out, detect and trim silence, and peak-normalize (peak normalization, not loudness/LUFS normalization), then export WAV. Recordings saved by the Audio Recorder open directly. Nothing is uploaded.",
    ja: "ブラウザで音声を編集する。トリミング、ファイル結合、フェードイン/アウト、無音検出と切り取り、ピークノーマライズ（ラウドネス/LUFSノーマライズではない）を行い、WAVで書き出す。「録音」で保存した録音も直接開ける。アップロードは一切しない。",
  },
  "volume-meter": {
    en: "A live microphone level meter in decibels relative to full scale (dBFS). This is not a calibrated sound-pressure (dB SPL) measurement.",
    ja: "マイク入力の音量をフルスケール比のデシベル（dBFS）で表示する。音圧レベル（dB SPL）の校正済み測定ではない。",
  },
  "frequency-analyzer": {
    en: "See the frequency spectrum of microphone input or an audio file, with the dominant frequency and nearest musical note.",
    ja: "マイク入力や音声ファイルの周波数スペクトルを表示し、主成分の周波数と最も近い音名を示す。",
  },
  "tone-generator": {
    en: "Generate tones from 20 Hz to 20 kHz with sine, square, triangle and sawtooth waveforms. Watch your hearing: start quietly.",
    ja: "20Hzから20kHzのトーンを、サイン・矩形・三角・のこぎり波で再生する。聴覚保護のため小さい音量から始めること。",
  },
  metronome: {
    en: "An accurate Web Audio metronome with tempo, beats per bar and subdivision settings. Your settings are remembered.",
    ja: "Web Audioで正確に刻むメトロノーム。テンポ・拍子・分割の設定を保存する。",
  },
  "sound-effects": {
    en: "Play synthesized sound effects (beeps, chimes, alarms and more) generated live with Web Audio. No audio files needed.",
    ja: "Web Audioでその場で合成する効果音集（ビープ・チャイム・アラームなど）。音声ファイルは不要。",
  },
  compass: {
    en: "A compass using your device's orientation sensor, with degrees and cardinal direction. Phones may need a permission tap and calibration.",
    ja: "端末の方位センサーを使うコンパス。度数と方位を表示し、端末によっては許可とキャリブレーションが必要。",
  },
  measure: {
    en: "An on-screen ruler you can calibrate with a real card, plus a pixel ruler for measuring anything on the page.",
    ja: "実物のカードで校正できる画面上の定規と、ページ上の長さを測るピクセル定規。",
  },
  "step-counter": {
    en: "Count steps with your phone's motion sensor while this page is open. Counting stops when the page closes.",
    ja: "このページを開いている間、端末のモーションセンサーで歩数を数える。ページを閉じると停止する。",
  },
  scoreboard: {
    en: "A scoreboard for games and matches: add players, tap to add points, and keep totals on your device.",
    ja: "ゲームや試合用のスコアボード。プレイヤーを追加し、タップで得点を加える。記録は端末内に保存される。",
  },
  "vision-check": {
    en: "Reference-only vision checks: a color-vision plate test and a visual acuity chart. These are not a medical diagnosis.",
    ja: "参考用の視覚チェック（色覚プレートと視力表）。医学的診断ではない。",
  },
  "health-calculators": {
    en: "General health calculators for adults: BMI, basal metabolic rate, daily calorie needs and estimated body fat. General information only, not medical advice.",
    ja: "成人向けの一般的な健康計算（BMI・基礎代謝・必要カロリー・推定体脂肪率）。一般情報であり、医療アドバイスではない。",
  },
  "bmi-calculator": {
    en: "Calculate your body mass index (BMI) from height and weight in metric or imperial units, see the WHO category for adults, and the weight range that corresponds to a BMI of 18.5–24.9 for your height. General information only, not medical advice; nothing you enter is stored or sent anywhere.",
    ja: "身長と体重から体格指数（BMI）を計算する（メートル法とヤード・ポンド法に対応）。成人のWHO区分と、あなたの身長でBMI 18.5〜24.9に対応する体重の範囲も表示する。一般情報のみを目的とし、医療アドバイスではない。入力した内容が保存されたり送信されたりすることはない。",
  },
  "compound-interest": {
    en: "Compound interest with monthly contributions: see the balance grow year by year with a breakdown of principal and interest.",
    ja: "毎月の積立つき複利計算。年ごとの残高推移と、元本と利息の内訳を表示する。",
  },
  mortgage: {
    en: "Mortgage payments and a full amortization schedule, with an option for extra monthly payments. Calculation only, no product recommendations.",
    ja: "住宅ローンの毎月返済額と返済予定表を計算する。繰上返済の試算にも対応。計算のみで、商品の推奨はしない。",
  },
  "fire-simulator": {
    en: "Project when your assets could reach your FIRE number (annual spending times 25) from savings and returns. A plain projection, not financial advice.",
    ja: "貯蓄と運用利回りから、FIREナンバー（年間支出の25倍）への到達時期を試算する。単純な投影であり、金融アドバイスではない。",
  },
  "asset-tracker": {
    en: "Track your assets manually: accounts and holdings with amounts, totals and allocation. Stored only on your device, no market data.",
    ja: "口座や保有資産を金額で手入力し、合計と配分を管理する。端末内にのみ保存され、市場データは使わない。",
  },
  "real-estate-stats": {
    en: "Planned: official Japanese real-estate transaction statistics. Not yet available because the official data API requires operator registration.",
    ja: "提供予定：日本の不動産取引の公的統計。公的データAPIの利用登録が運営側に必要なため、まだ利用できない。",
  },
  "pdf-tools": {
    en: "Merge, split, rotate, extract and organize PDF pages (reorder or delete pages with thumbnails, edit the title, author and other document information), convert PDFs to images and images to PDF. Files are processed locally in your browser and never uploaded.",
    ja: "PDFの結合・分割・回転・ページ抽出と整理（サムネイルで並べ替え・削除、タイトルや作成者などの文書情報の編集）、PDFから画像への変換、画像からPDFへの変換ができる。ファイルはブラウザ内で処理され、アップロードされない。",
  },
  "table-to-csv": {
    en: "Turn a photo or screenshot of a table into CSV: on-device OCR reads the words and their positions, rebuilds the grid as a layout estimate you can edit cell by cell, and exports CSV. The image never leaves your device.",
    ja: "表の写真やスクリーンショットをCSVに変換する。端末上のOCRが単語とその位置を読み取り、レイアウト推定として表を再構成する。各セルは編集でき、CSVで書き出せる。画像が端末外に出ることはない。",
  },
  "bulk-rename": {
    en: "Rename many files at once with a prefix or suffix, find-and-replace, and sequential numbering. Preview every new name first, then download a ZIP with the renamed copies and a mapping CSV. Files are never uploaded; the originals are not modified.",
    ja: "接頭辞・接尾辞、検索と置換、連番を使って、複数のファイル名を一括で変更する。新しい名前をすべてプレビューで確認してから、変更後のコピーと対応表CSVをZIPでダウンロードできる。ファイルはアップロードされず、元のファイルは変更されない。",
  },
  "image-tools": {
    en: "Resize, rotate, flip, filter and convert images (PNG, JPEG, WebP) with quality control. Processing happens entirely in your browser.",
    ja: "画像のリサイズ、回転、反転、フィルター、形式変換（PNG・JPEG・WebP）が画質調整つきでできる。処理はすべてブラウザ内で完結する。",
  },
  "image-ocr": {
    en: "Extract text from one or more images with on-device OCR (English and Japanese), keeping each image's text separate and editable, with a combined download. The images never leave your device; only the OCR engine is downloaded on first use.",
    ja: "端末上のOCRで1枚以上の画像からテキストを抽出する（英語・日本語対応）。画像ごとのテキストは分かれたまま編集でき、まとめてダウンロードもできる。画像が端末外に出ることはなく、初回のみOCRエンジンをダウンロードする。",
  },
  "background-remove": {
    en: "Remove the background from a photo with an on-device AI model and download a transparent PNG. The image is processed locally and never uploaded.",
    ja: "端末上のAIモデルで写真の背景を取り除き、透明PNGで保存できる。画像はローカルで処理され、アップロードされない。",
  },
  "document-scan": {
    en: "Turn a photo of a document into a flat, straightened scan: drag the corners to the page edges, correct the perspective, enhance it, and save it as an image or a multi-page PDF. Everything runs in your browser; photos are never uploaded.",
    ja: "文書の写真を、傾きを直したフラットなスキャンに変換する。四隅をページの端に合わせ、遠近を補正して画質を整え、画像や複数ページのPDFとして保存できる。処理はすべてブラウザ内で行われ、写真がアップロードされることはない。",
  },
  "color-picker": {
    en: "Pick a color and convert between HEX, RGB, HSL and HSV, with a history of your recent colors kept on your device.",
    ja: "色を選んでHEX・RGB・HSL・HSVの間で変換できる。最近使った色の履歴は端末内に保存される。",
  },
  "palette-generator": {
    en: "Generate harmonious color palettes (complementary, analogous, triadic, shades and more) from any base color, with CSS export.",
    ja: "ベースカラーから調和する配色（補色・類似色・三色配色・明暗展開など）を生成する。CSS形式で書き出せる。",
  },
  "gradient-generator": {
    en: "Design linear and radial CSS gradients with up to four color stops, preview them live and copy the CSS.",
    ja: "最大4色のカラーストップで線形・円形のCSSグラデーションを作り、プレビューしてCSSをコピーできる。",
  },
  "contrast-checker": {
    en: "Check text/background color contrast against WCAG AA and AAA, and automatically adjust a color until it passes.",
    ja: "文字色と背景色のコントラスト比をWCAGのAA・AAA基準で判定し、合格する色へ自動調整もできる。",
  },
  paint: {
    en: "A simple drawing app with pen, shapes and an eraser. Your drawings stay on your device and can be saved as PNG.",
    ja: "ペン・図形・消しゴムを備えたシンプルなお絵描きツール。描いた絵は端末内にあり、PNGで保存できる。",
  },
  "json-formatter": {
    en: "Format, minify, sort and validate JSON in your browser, with precise parse error reporting. Nothing is sent to a server.",
    ja: "JSONの整形・圧縮・キー並べ替え・検証をブラウザで行う。構文エラーの位置も表示され、サーバーへは送信されない。",
  },
  "json-schema": {
    en: "Validate JSON data against a JSON Schema with Ajv, listing every violation with its path. Runs entirely in your browser.",
    ja: "JSON SchemaでJSONデータを検証し、違反箇所をパスつきで一覧表示する（Ajv使用）。ブラウザ内で完結する。",
  },
  "data-convert": {
    en: "Convert between JSON, CSV and YAML formats in both directions, entirely in your browser.",
    ja: "JSON・CSV・YAMLの形式変換を双方向に行う。ブラウザ内で完結する。",
  },
  "url-encode": {
    en: "URL-encode and decode text with encodeURIComponent or encodeURI semantics, with clear errors for malformed input.",
    ja: "encodeURIComponent / encodeURI の方式でURLエンコードとデコードを行う。不正な入力には分かりやすいエラーを表示する。",
  },
  "html-entities": {
    en: "Encode text as HTML entities (minimal, named or numeric) and decode entities back to text.",
    ja: "テキストをHTMLエンティティに変換（最小・名前付き・数値の3方式）と、エンティティからテキストへの復元を行う。",
  },
  minify: {
    en: "Minify JavaScript, CSS, HTML and JSON in your browser and see exactly how much space you save.",
    ja: "JavaScript・CSS・HTML・JSONをブラウザで圧縮し、削減量を表示する。",
  },
  "csv-workbench": {
    en: "Open a CSV file into an editable table: remove duplicate rows, drop or rename columns, fix cells, then download as CSV (with spreadsheet formula-injection protection) or JSON. Everything runs locally in your browser.",
    ja: "CSVファイルを編集可能な表として開く。重複行の削除、列の削除・名前変更、セルの修正ができ、CSV（表計算ソフトの数式インジェクション対策付き）またはJSONでダウンロードできる。処理はすべてブラウザ内で完結する。",
  },
  "excel-to-html": {
    en: "Open an Excel or CSV file and convert a sheet to an HTML table. The file is read locally and never uploaded.",
    ja: "ExcelやCSVファイルを開き、シートをHTMLテーブルに変換する。ファイルはローカルで読み込まれ、アップロードされない。",
  },
  unicode: {
    en: "Escape and unescape Unicode sequences and inspect every character's code point, UTF-8 bytes and UTF-16 units.",
    ja: "Unicodeエスケープの変換と、各文字のコードポイント・UTF-8バイト・UTF-16ユニットの確認ができる。",
  },
  base64: {
    en: "Encode and decode Base64 for text (UTF-8 safe) and files, with URL-safe output. Everything runs locally.",
    ja: "テキスト（UTF-8対応）とファイルのBase64変換を行う。URL-safe出力にも対応し、すべてローカルで処理する。",
  },
  uuid: {
    en: "Generate UUID v4 and v7 values in bulk, and validate existing UUIDs to see their version and variant.",
    ja: "UUID v4・v7をまとめて生成できる。既存UUIDの検証（バージョンとバリアント表示）も可能。",
  },
  hash: {
    en: "Compute SHA-1, SHA-256, SHA-384 and SHA-512 hashes of text or files with the Web Crypto API. Data never leaves your device.",
    ja: "Web Crypto APIでテキストやファイルのSHA-1・SHA-256・SHA-384・SHA-512ハッシュを計算する。データは端末外に出ない。",
  },
  "password-generator": {
    en: "Generate strong random passwords with the Web Crypto API: choose the length and character sets, exclude ambiguous characters, and create up to 50 at once. Passwords are never stored or sent anywhere.",
    ja: "Web Crypto APIで強力なランダムパスワードを生成する。長さと文字種の選択、紛らわしい文字の除外、最大50件の一括生成に対応。パスワードは保存も送信もされない。",
  },
  jwt: {
    en: "Decode a JSON Web Token to inspect its header and claims. Decoding is not verification: the signature is not checked.",
    ja: "JWTをデコードしてヘッダーとクレームを表示する。デコードは検証ではなく、署名は確認されない。",
  },
  "regex-tester": {
    en: "Test regular expressions with live match highlighting and capture group details, with input limits for safety.",
    ja: "正規表現をリアルタイムにテストし、マッチのハイライトとキャプチャグループを表示する。安全のため入力上限がある。",
  },
  "cron-parser": {
    en: "Parse a cron expression, see each field explained and preview the next run times in your local time zone.",
    ja: "cron式を解析し、各フィールドの意味と次回実行時刻（ローカル時間）を表示する。",
  },
  "markdown-preview": {
    en: "Write Markdown and preview the sanitized HTML side by side, then copy the HTML. Runs entirely in your browser.",
    ja: "Markdownを書きながらサニタイズ済みHTMLを横にプレビューし、HTMLをコピーできる。ブラウザ内で完結する。",
  },
  "mermaid-editor": {
    en: "Write Mermaid diagrams and render them live as SVG, with error messages that point at the problem.",
    ja: "Mermaid記法で図を書くとSVGとしてリアルタイムに描画される。エラー箇所も表示される。",
  },
  "browser-info": {
    en: "See what your browser reports about itself: user agent, platform, screen, language, time zone and more. Read locally, never sent anywhere.",
    ja: "ブラウザが報告する情報（ユーザーエージェント、画面、言語、タイムゾーンなど）を表示する。ローカルで読み取るだけで送信されない。",
  },
  "http-check": {
    en: "Fetch a URL from your browser and inspect the status and headers. Subject to CORS: targets that do not allow cross-origin reads cannot be inspected.",
    ja: "ブラウザからURLへアクセスし、ステータスとヘッダーを確認する。CORSの制約を受け、許可されていないサイトは確認できない。",
  },
  "ui-reference": {
    en: "A searchable reference of common HTML elements and CSS properties with short, accurate descriptions in English and Japanese.",
    ja: "よく使うHTML要素とCSSプロパティを検索できるリファレンス。英日両言語の簡潔で正確な説明つき。",
  },
  clock: {
    en: "A precise clock with digital and analog displays, a world clock and a distraction-free full-screen mode. Everything runs in your browser.",
    ja: "デジタル・アナログ表示、世界時計、全画面モードを備えた時計。すべてブラウザ内で動作する。",
  },
  "timezone-converter": {
    en: "Convert a date and time between time zones around the world, with daylight saving time handled correctly.",
    ja: "世界各地のタイムゾーン間で日時を変換する。夏時間も正しく処理する。",
  },
  timer: {
    en: "A countdown timer with multiple simultaneous timers. Remaining time is computed from the absolute end time, so it stays accurate in background tabs.",
    ja: "複数のタイマーを同時に使えるカウントダウンタイマー。絶対終了時刻から残り時間を計算するため、バックグラウンドでも正確に動作する。",
  },
  pomodoro: {
    en: "A Pomodoro timer with configurable focus and break lengths and a session history kept only on your device.",
    ja: "集中と休憩の長さを設定できるポモドーロタイマー。セッション履歴は端末内にのみ保存される。",
  },
  "interval-timer": {
    en: "An interval timer for workouts and study, with configurable work and rest rounds and audible cues.",
    ja: "運動や勉強向けのインターバルタイマー。作業と休憩のラウンドを設定でき、音で知らせる。",
  },
  stopwatch: {
    en: "A stopwatch with lap times, fastest and slowest lap highlights, and CSV export. Runs entirely in your browser.",
    ja: "ラップ記録、最速・最遅ラップの表示、CSV出力に対応したストップウォッチ。ブラウザ内で完結する。",
  },
  calendar: {
    en: "A clean monthly calendar with week numbers and holidays awareness, plus quick links to date calculators.",
    ja: "週番号つきの月間カレンダーと、日付計算ツールへのリンクを備える。",
  },
  "date-difference": {
    en: "Calculate the exact number of days, weeks, months and years between two dates.",
    ja: "2つの日付の間の日数・週数・月数・年数を正確に計算する。",
  },
  "business-days": {
    en: "Count business days between two dates, or add business days to a date. Weekends are excluded and holidays can be toggled.",
    ja: "2つの日付間の営業日数を数えたり、日付に営業日を加算したりできる。週末を除外し、祝日も切り替えできる。",
  },
  "age-calculator": {
    en: "Calculate an exact age in years, months and days from a date of birth, plus the day of the week you were born.",
    ja: "生年月日から正確な年齢（年・月・日）を計算し、生まれた曜日も表示する。",
  },
  memo: {
    en: "A fast memo app with Markdown support, search and automatic saving. Notes never leave your device.",
    ja: "Markdown対応、検索、自動保存を備えたメモ。ノートは端末の外に出ない。",
  },
  list: {
    en: "Checklists, to-dos and shopping lists with progress tracking, stored only on your device.",
    ja: "進捗管理つきのチェックリスト、ToDo、買い物リスト。端末内にのみ保存される。",
  },
  counter: {
    en: "Multiple named counters with history, totals and CSV export. Useful for counting anything, anywhere.",
    ja: "名前つきの複数カウンター。履歴、集計、CSV出力に対応する。",
  },
  "qr-generator": {
    en: "Generate QR codes for URLs, text, Wi-Fi credentials and contacts. Download as PNG or SVG. Generated locally, nothing is uploaded.",
    ja: "URL、テキスト、Wi-Fi情報、連絡先のQRコードを生成し、PNG/SVGでダウンロードできる。生成は端末内で行われ、アップロードはしない。",
  },
  "qr-wifi": {
    en: "Create a QR code that joins your Wi-Fi network when scanned: enter the network name and password, download or print the code, and guests connect with a camera tap instead of typing the password. Generated entirely in your browser; the password is never stored or sent anywhere.",
    ja: "スキャンするとWi-Fiに接続できるQRコードを作成する。ネットワーク名とパスワードを入力してコードをダウンロード・印刷すれば、ゲストはパスワードを入力せずカメラをかざすだけで接続できる。生成はすべてブラウザ内で行われ、パスワードが保存されたり送信されたりすることはない。",
  },
  "qr-scanner": {
    en: "Scan QR codes online with your camera or from an image file — no app to install. The decoded content is shown as text and is never auto-opened or sent anywhere.",
    ja: "カメラや画像ファイルからQRコードを読み取る。内容はテキストとして表示するだけで、自動で開いたり送信したりしない。",
  },
  "text-counter": {
    en: "Count characters, words, lines, sentences and bytes in real time, including a report-length mode used for essays and assignments.",
    ja: "文字数、単語数、行数、文数、バイト数をリアルタイムで数える。レポート文字数計算モードつき。",
  },
  "text-transform": {
    en: "Transform text in your browser: replace, remove whitespace, delete duplicate lines, sort lines and convert case and width.",
    ja: "置換、空白除去、重複行削除、行の並べ替え、大文字小文字や全角半角の変換をブラウザ内で行う。",
  },
  "text-compare": {
    en: "Compare two texts side by side and highlight the differences line by line and character by character.",
    ja: "2つの文章を比較し、行単位・文字単位で差分をハイライト表示する。",
  },
  calculator: {
    en: "A fast everyday calculator with keyboard support and a calculation history.",
    ja: "キーボード対応と計算履歴を備えた日常用の電卓。",
  },
  "scientific-calculator": {
    en: "A scientific calculator with trigonometric, logarithmic, power and constant functions, evaluated locally with decimal precision.",
    ja: "三角関数、対数、累乗、定数に対応した関数電卓。端末内で高精度に計算する。",
  },
  percentage: {
    en: "Calculate percentages, percentage change, ratios and proportions with the formula shown for every result.",
    ja: "割合、増減率、比率を計算する。すべての結果に計算式を表示する。",
  },
  discount: {
    en: "Enter the original price and the discount percentage to see the final price, the amount you save and the effective percentage off — including stacked discounts.",
    ja: "割引後の価格、割引額、実質割引率を計算する。重ね割引にも対応する。",
  },
  "tax-calculator": {
    en: "Add or remove tax at any rate, with a breakdown of the net price, tax amount and total.",
    ja: "任意の税率で税込・税抜を計算し、本体価格、税額、合計の内訳を表示する。",
  },
  "split-bill": {
    en: "Split a bill fairly among any number of people, with per-person amounts rounded sensibly and any remainder shown.",
    ja: "合計金額を人数で割り、1人あたりの金額と端数を明示して割り勘する。",
  },
  "unit-converter": {
    en: "Convert length, weight, temperature, area, volume, speed, time and data units with exact conversion factors.",
    ja: "長さ、重さ、温度、面積、体積、速さ、時間、データ量の単位を正確な換算係数で変換する。",
  },
  "video-tools": {
    en: "The video toolbox: trim, resize, rotate, compress, convert and join videos, extract audio, stills and GIFs, and edit subtitles. Everything runs locally in your browser with ffmpeg.wasm; files are never uploaded.",
    ja: "動画ツールの入口。トリミング、リサイズ、回転、圧縮、形式変換、結合、音声・静止画・GIFの抽出、字幕編集ができる。処理は ffmpeg.wasm でブラウザ内完結し、ファイルがアップロードされることはない。",
  },
  "video-stills": {
    en: "Capture still images from a video at any timestamp, every N seconds, or N evenly spaced frames, and download them as PNG or JPEG (singly or as a ZIP). Runs entirely in your browser; the video is never uploaded.",
    ja: "動画の任意の時刻、N秒ごと、または均等間隔のN枚の静止画を切り出し、PNG・JPEGで保存できる（個別またはZIP一括）。処理はブラウザ内完結で、動画がアップロードされることはない。",
  },
  "video-contact-sheet": {
    en: "Build a contact sheet (thumbnail grid) from a video: frames sampled across the whole duration composed into one PNG image. Runs entirely in your browser; the video is never uploaded.",
    ja: "動画全体からフレームを抜き出し、1枚のPNGに並べたコンタクトシート（サムネイル一覧）を作る。処理はブラウザ内完結で、動画がアップロードされることはない。",
  },
  "subtitle-editor": {
    en: "Edit and convert subtitle files: parse SRT and WebVTT, shift all cues by an offset, edit each cue's timing and text with validation, and export as SRT, WebVTT or a plain-text transcript. Your draft is kept only in this browser tab's session storage.",
    ja: "字幕ファイルを編集・変換する。SRTとWebVTTを読み込み、全体の時刻ずらし、各キューの時刻とテキストの編集（検証付き）ができ、SRT・WebVTT・テキスト書き起こしで書き出せる。下書きはこのタブのセッションストレージにのみ保存される。",
  },
  "video-trim": {
    en: "Cut a segment out of a video by start and end time. Accurate mode re-encodes for frame-exact cuts; fast mode stream-copies and cuts at keyframes. Powered by ffmpeg.wasm on your device; the file is never uploaded.",
    ja: "開始・終了時刻を指定して動画の一部を切り出す。高精度モードは再エンコードでフレーム単位に切り、高速モードはストリームコピーでキーフレームに合わせる。ffmpeg.wasm で端末上処理し、ファイルがアップロードされることはない。",
  },
  "video-resize": {
    en: "Resize a video to 1080p, 720p, 480p or 360p, or to custom dimensions with the aspect ratio kept. The video is re-encoded on your device with ffmpeg.wasm and never uploaded.",
    ja: "動画を1080p・720p・480p・360p、またはアスペクト比を保ったカスタムサイズにリサイズする。ffmpeg.wasm で端末上再エンコードし、ファイルがアップロードされることはない。",
  },
  "video-rotate": {
    en: "Rotate a video 90 degrees clockwise or counter-clockwise, turn it 180 degrees, or flip it horizontally or vertically. Re-encoded on your device with ffmpeg.wasm; the file is never uploaded.",
    ja: "動画を時計回り・反時計回りに90度回転、180度回転、左右・上下反転する。ffmpeg.wasm で端末上再エンコードし、ファイルがアップロードされることはない。",
  },
  "video-compress": {
    en: "Make a video file smaller by re-encoding it at a lower quality setting (CRF presets). The quality/size trade-off is stated up front; processing runs on your device with ffmpeg.wasm and the file is never uploaded.",
    ja: "画質設定（CRFプリセット）を下げて再エンコードし、動画ファイルのサイズを小さくする。画質とサイズのトレードオフは事前に明示する。ffmpeg.wasm で端末上処理し、ファイルがアップロードされることはない。",
  },
  "video-extract-audio": {
    en: "Extract the audio track from a video as MP3, M4A or WAV. Runs on your device with ffmpeg.wasm; the video is never uploaded.",
    ja: "動画から音声トラックを取り出し、MP3・M4A・WAVで保存する。ffmpeg.wasm で端末上処理し、動画がアップロードされることはない。",
  },
  "video-convert": {
    en: "Convert a video between MP4 and WebM. The video is re-encoded on your device with ffmpeg.wasm and never uploaded.",
    ja: "動画をMP4とWebMの間で形式変換する。ffmpeg.wasm で端末上再エンコードし、ファイルがアップロードされることはない。",
  },
  "video-join": {
    en: "Join several video files into one, in order. The files must share the same container and codecs, because joining stream-copies without re-encoding. Runs on your device with ffmpeg.wasm; files are never uploaded.",
    ja: "複数の動画ファイルを順番に1本へ結合する。再エンコードせずストリームコピーするため、ファイル同士のコンテナとコーデックが一致している必要がある。ffmpeg.wasm で端末上処理し、ファイルがアップロードされることはない。",
  },
  "video-gif": {
    en: "Turn a video segment into an animated GIF with a choice of frame rate and width, using a generated palette for better colors. Runs on your device with ffmpeg.wasm; the file is never uploaded. GIFs grow large quickly; keep segments short.",
    ja: "動画の一部をアニメーションGIFに変換する。フレームレートと幅を選べ、パレット生成で発色を良くする。ffmpeg.wasm で端末上処理し、ファイルがアップロードされることはない。GIFはすぐに大きくなるため、区間は短く保つこと。",
  },
};

/**
 * Search keywords per tool: synonyms, alternate names and common task
 * words in English and Japanese. Kept factual (what the tool does), never
 * popularity claims. Consumed by the portal search, the command palette
 * and the generated search index. The other ten locales for the tools
 * covered there are overlaid from keywords-i18n.ts (Phase G6).
 */
const keywordsMap: Record<string, LocalizedText> = {
  clock: { en: "time, world clock, analog, digital, fullscreen, now", ja: "時刻, 世界時計, アナログ, デジタル, 全画面, 現在時刻" },
  "timezone-converter": { en: "time zone, utc, gmt, dst, convert time, world time", ja: "タイムゾーン, 時差, UTC, サマータイム, 時刻変換" },
  timer: { en: "countdown, kitchen timer, alarm, minutes, seconds", ja: "カウントダウン, キッチンタイマー, アラーム, 分, 秒" },
  pomodoro: { en: "focus, study timer, 25 minutes, work, break, productivity", ja: "集中, 勉強, 25分, 作業, 休憩, ポモドーロテクニック" },
  "interval-timer": { en: "workout, tabata, hiit, rounds, exercise, training", ja: "筋トレ, 運動, トレーニング, ラウンド, タバタ" },
  stopwatch: { en: "lap, split, timing, chronometer, race", ja: "ラップ, 計測, スプリット, 競技" },
  calendar: { en: "month, dates, week number, schedule, holidays", ja: "月間, 日付, 週番号, 予定, 祝日" },
  "date-difference": { en: "days between, date calculator, duration, how many days", ja: "日数計算, 何日, 期間, 日付計算" },
  "business-days": { en: "working days, weekdays, business day calculator, add days", ja: "営業日, 平日, 勤務日, 日数加算" },
  "age-calculator": { en: "age, birthday, date of birth, how old", ja: "年齢, 誕生日, 生年月日, 何歳" },
  schedule: { en: "meeting, availability, poll, coordinate, event, doodle", ja: "日程調整, 候補日, 出欠, 会議, イベント" },
  memo: { en: "notes, notepad, markdown notes, write, notebook", ja: "ノート, メモ帳, 備忘録, Markdownメモ" },
  list: { en: "todo, checklist, task list, shopping list, to-do", ja: "ToDo, チェックリスト, タスク, 買い物リスト, やること" },
  counter: { en: "tally, count, clicker, number counter", ja: "数える, カウント, タリー, かぞえる" },
  "qr-generator": { en: "qr code, create qr, wifi qr, barcode, make qr code", ja: "QRコード作成, QR生成, Wi-Fi QR, バーコード" },
  "qr-wifi": { en: "wifi qr code, wi-fi qr, wifi password qr, guest wifi, connect wifi qr", ja: "Wi-Fi QRコード, WiFi QR, ゲストWi-Fi, Wi-Fi接続 QR" },
  "qr-scanner": { en: "qr code reader, scan qr, read qr, decode qr, camera scan", ja: "QRコード読み取り, QRスキャン, QRリーダー, 読み取り, スキャナー" },
  "text-counter": { en: "character count, word count, letter count, count characters, 字数", ja: "文字数, 単語数, 字数カウント, レポート文字数, 文字数え" },
  "text-transform": { en: "replace, case converter, uppercase, lowercase, remove duplicates, sort lines", ja: "置換, 大文字小文字変換, 重複削除, 行ソート, 全角半角" },
  "text-compare": { en: "diff, compare text, difference, text difference", ja: "差分, diff, 比較, テキスト比較, 違い" },
  translate: { en: "translation, translator, english japanese, language, on-device translation", ja: "翻訳, 英語, 日本語, 言語, 機械翻訳" },
  paint: { en: "draw, drawing, sketch, canvas, doodle", ja: "お絵かき, 描く, スケッチ, キャンバス, 落書き" },
  "pdf-tools": { en: "pdf, merge pdf, split pdf, rotate pdf, pdf to image, image to pdf", ja: "PDF, PDF結合, PDF分割, PDF回転, PDF変換" },
  "image-tools": { en: "resize, compress, crop, convert image, png jpg webp, image editor", ja: "画像リサイズ, 画像圧縮, トリミング, 画像変換, 画像編集" },
  "image-ocr": { en: "ocr, text recognition, image to text, extract text", ja: "OCR, 文字認識, 画像からテキスト, 文字起こし" },
  "table-to-csv": { en: "table to csv, image to csv, ocr table, extract table from image, spreadsheet from photo", ja: "表をCSVに, 画像からCSV, OCR表, 表抽出, 写真から表" },
  "bulk-rename": { en: "bulk rename, rename multiple files, batch rename, file renamer, sequential numbering", ja: "一括リネーム, ファイル名変更, まとめて名前変更, 連番リネーム" },
  "background-remove": { en: "remove background, transparent png, cutout, background eraser", ja: "背景除去, 背景透過, 切り抜き, 透過PNG" },
  "document-scan": { en: "scan document, document scanner, photo to pdf, perspective correction, scan to pdf, cam scanner alternative", ja: "ドキュメントスキャン, スキャナー, 書類スキャン, 写真をPDF, 台形補正, スキャン" },
  "color-picker": { en: "color, hex, rgb, hsl, pick color, color converter", ja: "色, カラーコード, HEX, RGB, 色変換" },
  "palette-generator": { en: "color palette, color scheme, complementary, analogous, swatches", ja: "カラーパレット, 配色, カラースキーム, 色の組み合わせ" },
  "gradient-generator": { en: "gradient, css gradient, linear gradient, background", ja: "グラデーション, CSSグラデーション, 背景" },
  "contrast-checker": { en: "contrast ratio, wcag, accessibility, color contrast", ja: "コントラスト比, WCAG, アクセシビリティ, 色のコントラスト" },
  closet: { en: "wardrobe, clothes, outfit, fashion, clothing manager", ja: "クローゼット, 服管理, コーディネート, ファッション" },
  "json-formatter": { en: "json, format json, beautify, validate json, pretty print, json lint", ja: "JSON整形, JSON検証, フォーマッター, JSONチェック" },
  "json-schema": { en: "json schema, schema validation, validate json schema", ja: "JSONスキーマ, スキーマ検証" },
  "data-convert": { en: "json csv yaml, convert, json to csv, csv to json, yaml converter", ja: "JSON CSV変換, YAML変換, データ変換" },
  "url-encode": { en: "url encode, url decode, percent encoding, encodeURIComponent", ja: "URLエンコード, URLデコード, パーセントエンコーディング" },
  "html-entities": { en: "html entities, escape html, encode html, unescape", ja: "HTMLエンティティ, HTMLエスケープ, 特殊文字変換" },
  minify: { en: "minify, minifier, compress js, compress css, uglify", ja: "圧縮, ミニファイ, JS圧縮, CSS圧縮" },
  "excel-to-html": { en: "excel, spreadsheet, xlsx to html, table converter", ja: "Excel, スプレッドシート, 表変換, HTMLテーブル" },
  "csv-workbench": { en: "csv editor, edit csv online, dedupe csv, remove duplicate rows, csv to json, rename column", ja: "CSV編集, CSVエディタ, 重複行削除, CSVからJSON, 列名変更" },
  unicode: { en: "unicode, code point, escape sequence, character code", ja: "Unicode, 文字コード, コードポイント, エスケープ" },
  base64: { en: "base64, encode, decode, base64 converter", ja: "Base64, エンコード, デコード, 変換" },
  uuid: { en: "uuid, guid, unique id, generate uuid, v4", ja: "UUID, GUID, 一意ID, 生成" },
  hash: { en: "hash, sha256, sha512, md5, checksum, digest", ja: "ハッシュ, SHA-256, MD5, チェックサム" },
  "password-generator": { en: "password, password generator, random password, strong password, secure password", ja: "パスワード, パスワード生成, ランダムパスワード, 強力なパスワード" },
  jwt: { en: "jwt, json web token, decode token, token decoder", ja: "JWT, トークン, デコード, JSON Web Token" },
  "regex-tester": { en: "regex, regular expression, test regex, regexp, pattern match", ja: "正規表現, regex, パターンマッチ, テスター" },
  "cron-parser": { en: "cron, crontab, schedule expression, cron schedule", ja: "Cron, cron式, クーロン, スケジュール式" },
  "markdown-preview": { en: "markdown, preview, md, markdown editor, render", ja: "Markdown, マークダウン, プレビュー, MD" },
  "mermaid-editor": { en: "mermaid, diagram, flowchart, sequence diagram", ja: "Mermaid, 図, フローチャート, シーケンス図" },
  "browser-info": { en: "browser, user agent, screen size, my browser, device info", ja: "ブラウザ情報, ユーザーエージェント, 画面サイズ, 環境確認" },
  "http-check": { en: "http, request, headers, fetch, api test, rest client", ja: "HTTP, リクエスト, ヘッダー, API確認" },
  "ui-reference": { en: "html, css, react, reference, cheat sheet, ui components", ja: "HTML, CSS, React, リファレンス, チートシート" },
  "speed-test": { en: "internet speed, bandwidth, download speed, upload speed, ping, speedtest", ja: "通信速度, 回線速度, スピードテスト, ダウンロード速度, ping" },
  "seo-tools": { en: "seo, meta tags, open graph, title check, keyword density", ja: "SEO, メタタグ, OGタグ, タイトルチェック" },
  "token-counter": { en: "tokens, llm, gpt, claude, token count, tokenizer", ja: "トークン数, LLM, トークナイザ, トークン計算" },
  "api-cost": { en: "api pricing, llm cost, openai price, cost estimate", ja: "API料金, LLM費用, コスト試算, 料金計算" },
  "model-compare": { en: "llm models, compare models, ai models, pricing comparison", ja: "モデル比較, LLM比較, AIモデル, 料金比較" },
  "vram-calculator": { en: "vram, gpu memory, llm inference, quantization, kv cache", ja: "VRAM, GPUメモリ, 量子化, LLM推論" },
  "prompt-diff": { en: "prompt, diff prompts, compare prompts", ja: "プロンプト, プロンプト比較, 差分" },
  "image-classification": { en: "image recognition, classify image, ai vision, object detection labels", ja: "画像分類, 画像認識, AI判定, ラベル" },
  summarize: { en: "summarize, summary, tldr, text summary, extractive", ja: "要約, まとめ, サマリー, 文章要約" },
  "ai-transcription": { en: "speech to text, whisper, transcribe audio, transcription ai", ja: "音声文字起こし, Whisper, 文字起こし, 音声認識" },
  "text-similarity": { en: "similarity, cosine similarity, compare similarity, plagiarism check", ja: "類似度, 文章類似度, コサイン類似度, 似ている" },
  "semantic-search": { en: "semantic search, embeddings, meaning search, vector search", ja: "セマンティック検索, 埋め込み, 意味検索, ベクトル検索" },
  "audio-recorder": { en: "record audio, voice recorder, microphone recording, voice memo", ja: "録音, ボイスレコーダー, 音声メモ, マイク録音" },
  "text-to-speech": { en: "tts, text to speech, read aloud, speech synthesis, voice", ja: "読み上げ, TTS, 音声合成, テキスト読み上げ" },
  "audio-transcription": { en: "transcribe, audio to text, speech recognition, dictation", ja: "文字起こし, 音声テキスト変換, 音声認識" },
  "audio-editor": { en: "audio editor, trim audio, join audio, merge audio, fade in, fade out, peak normalization, silence detection, wav export, waveform", ja: "音声編集, トリミング, 音声結合, フェード, ピークノーマライズ, 無音検出, WAV書き出し, 波形" },
  "volume-meter": { en: "volume, decibel, sound level, noise meter, loudness", ja: "音量, 騒音, 音量測定, レベルメーター" },
  "frequency-analyzer": { en: "frequency, spectrum, fft, audio analyzer, waveform", ja: "周波数, スペクトラム, FFT, 波形" },
  "tone-generator": { en: "tone, frequency generator, sine wave, hz, sound generator", ja: "トーン, 周波数発生, サイン波, Hz" },
  metronome: { en: "metronome, bpm, tempo, rhythm, beat", ja: "メトロノーム, BPM, テンポ, 拍子" },
  "sound-effects": { en: "sound effects, se, play sounds, sfx", ja: "効果音, SE, サウンド" },
  compass: { en: "compass, direction, north, heading, azimuth", ja: "コンパス, 方位, 方角, 北" },
  measure: { en: "ruler, measure, screen ruler, pixel, size", ja: "定規, ものさし, 計測, 画面定規, サイズ測定" },
  "step-counter": { en: "steps, pedometer, walking, step count", ja: "歩数, 歩数計, 万歩計, ウォーキング" },
  scoreboard: { en: "score, scoreboard, points, game score, tally score", ja: "スコア, 得点, 点数, スコアボード" },
  "vision-check": { en: "vision, eye test, eyesight, visual acuity, check eyes", ja: "視力, 視覚, 眼, チェック" },
  "health-calculators": { en: "bmi, bmr, tdee, body fat, calorie calculator, health", ja: "BMI, 基礎代謝, カロリー計算, 健康, 体脂肪" },
  "bmi-calculator": { en: "bmi, body mass index, bmi calculator, healthy weight range", ja: "BMI, 体格指数, 肥満度, 適正体重" },
  "gpa-calculator": { en: "gpa, grade point average, grades, university", ja: "GPA, 成績, 評価平均, 大学" },
  "credit-manager": { en: "credits, university credits, graduation requirements, courses", ja: "単位, 単位管理, 卒業要件, 履修" },
  "latex-editor": { en: "latex, math equation, katex, formula editor, tex", ja: "LaTeX, 数式, KaTeX, 数式エディター" },
  flashcards: { en: "flashcards, study cards, memorize, deck, anki alternative", ja: "暗記カード, 単語カード, フラッシュカード, 暗記" },
  "math-problems": { en: "math problems, worksheet, practice problems, generate questions", ja: "計算問題, 問題生成, ドリル, 算数問題" },
  "arithmetic-practice": { en: "arithmetic, drill, addition subtraction multiplication division, practice", ja: "四則演算, 計算練習, ドリル, 足し算引き算" },
  bibliography: { en: "bibliography, citation, references, apa, mla, chicago", ja: "参考文献, 引用, 文献リスト, APA" },
  "doi-lookup": { en: "doi, crossref, paper lookup, citation lookup", ja: "DOI, 論文検索, Crossref, 引用" },
  "circuit-calculator": { en: "ohms law, resistor, voltage divider, electronics, circuit", ja: "オームの法則, 抵抗, 分圧, 電子回路, 回路計算" },
  statistics: { en: "statistics, mean, median, variance, standard deviation, regression", ja: "統計, 平均, 中央値, 分散, 標準偏差, 回帰" },
  matrix: { en: "matrix, determinant, inverse matrix, linear algebra", ja: "行列, 行列式, 逆行列, 線形代数" },
  "base-converter": { en: "binary, hexadecimal, base conversion, radix, bin hex dec", ja: "進数変換, 2進数, 16進数, 10進数, 基数変換" },
  "truth-table": { en: "truth table, logic, propositional logic, boolean", ja: "真理値表, 論理, 命題論理, ブール" },
  "set-operations": { en: "sets, union, intersection, set theory, venn", ja: "集合, 和集合, 積集合, 集合演算" },
  probability: { en: "probability, combinations, permutations, binomial, normal distribution", ja: "確率, 組み合わせ, 順列, 二項分布, 正規分布" },
  "function-graph": { en: "graph, plot function, function plotter, math graph", ja: "グラフ, 関数グラフ, 描画, プロット" },
  calculator: { en: "calculator, calculate, math, arithmetic, calc", ja: "電卓, 計算機, 計算, カリキュレーター" },
  "scientific-calculator": { en: "scientific calculator, trigonometry, logarithm, sin cos tan, functions", ja: "関数電卓, 三角関数, 対数, 科学計算" },
  percentage: { en: "percent, percentage, ratio, percent change, proportion", ja: "パーセント, 割合, 百分率, 増減率, 比率" },
  discount: { en: "discount, sale price, percent off, bargain, price cut", ja: "割引, 値引き, セール価格, 何パーセント引き" },
  "tax-calculator": { en: "tax, consumption tax, vat, sales tax, tax included", ja: "消費税, 税金計算, 税込, 税抜, 税率" },
  "split-bill": { en: "split bill, split check, divide bill, warikan, sharing cost", ja: "割り勘, 割り勘計算, 精算, 分割" },
  "unit-converter": { en: "unit conversion, convert units, length weight temperature, metric imperial", ja: "単位換算, 単位変換, 長さ, 重さ, 温度変換" },
  "compound-interest": { en: "compound interest, interest calculator, savings, investment growth", ja: "複利, 金利計算, 積立, 利息" },
  mortgage: { en: "mortgage, home loan, loan payment, housing loan", ja: "住宅ローン, ローン計算, 返済額, 借入" },
  "fire-simulator": { en: "fire, financial independence, retire early, retirement simulation", ja: "FIRE, 資産形成, リタイア, 老後資金, シミュレーション" },
  "asset-tracker": { en: "assets, portfolio, net worth, asset management, savings tracker", ja: "資産管理, 資産, ポートフォリオ, 貯蓄" },
  "market-charts": { en: "market, charts, reference prices, indices", ja: "市場, チャート, 指数, 参考価格" },
  "real-estate-stats": { en: "real estate, land prices, statistics, japan property data", ja: "不動産, 地価, 統計, 不動産価格" },
  "random-number": { en: "random, random number, rng, lottery numbers, random generator", ja: "乱数, ランダム, 抽選番号, ランダム生成" },
  dice: { en: "dice, roll dice, die, d6, board game", ja: "サイコロ, ダイス, さいころ, 振る" },
  "coin-flip": { en: "coin flip, heads or tails, coin toss, decision", ja: "コイントス, コイン投げ, 表裏, 硬貨" },
  roulette: { en: "roulette, wheel, spin, random picker wheel, decision wheel", ja: "ルーレット, 抽選, ホイール, くじ" },
  "lunch-picker": { en: "lunch, what to eat, food picker, decide lunch", ja: "ランチ, 昼食, ごはん決め, ランチ抽選" },
  "team-splitter": { en: "teams, split into groups, random teams, group maker", ja: "チーム分け, グループ分け, 班分け" },
  "order-picker": { en: "order, shuffle, random order, presentation order, sequence", ja: "順番, 順序決定, シャッフル, 発表順" },
  "math-game": { en: "math game, arithmetic game, brain training, quiz", ja: "算数ゲーム, 計算ゲーム, 脳トレ, クイズ" },
  "memory-game": { en: "memory game, card matching, concentration, pairs", ja: "記憶ゲーム, 神経衰弱, カード合わせ, メモリー" },
  "puzzle-game": { en: "puzzle, sliding puzzle, 15 puzzle, tile puzzle", ja: "パズル, スライディングパズル, 15パズル" },
  "card-game": { en: "card game, higher or lower, hi-lo, playing cards", ja: "カードゲーム, ハイ＆ロー, トランプ" },
  fortune: { en: "fortune, omikuji, daily fortune, lucky, horoscope fun", ja: "占い, おみくじ, 今日の運勢, ラッキー" },
  "file-share": { en: "send file, file transfer, share file, webrtc, p2p file", ja: "ファイル送信, ファイル転送, ファイル共有, 送る" },
  chat: { en: "chat, temporary chat, invite chat, chat room, messages", ja: "チャット, 一時チャット, チャットルーム, メッセージ" },
  "camera-share": { en: "camera share, share camera, video sharing, webcam share", ja: "カメラ共有, 映像共有, Webカメラ" },
  "location-share": { en: "location share, share location, live location, gps sharing", ja: "位置共有, 現在地共有, 位置情報, GPS" },
  map: { en: "map, places, search places, saved places, openstreetmap", ja: "地図, マップ, 場所検索, 地点保存" },
  "live-directory": { en: "live streams, streaming directory, live broadcasts", ja: "ライブ配信, 配信一覧, ストリーミング" },
  trend: { en: "trends, trending, popular topics, trend info", ja: "トレンド, 話題, 流行" },
  workspace: { en: "workspace, dashboard, favorites, my tools, personal", ja: "ワークスペース, ダッシュボード, お気に入り, マイページ" },
  "video-tools": { en: "video, movie, mp4, webm, edit video, video editor", ja: "動画, ムービー, 動画編集, ビデオ編集" },
  "video-stills": { en: "video to image, frame capture, screenshot, snapshot, thumbnail, extract frames", ja: "動画から画像, フレーム抽出, スクリーンショット, サムネイル, 静止画" },
  "video-contact-sheet": { en: "contact sheet, thumbnail grid, storyboard, video preview sheet", ja: "コンタクトシート, サムネイル一覧, 絵コンテ, プレビューシート" },
  "subtitle-editor": { en: "subtitle, srt, vtt, webvtt, captions, subtitle converter, time shift", ja: "字幕, SRT, VTT, キャプション, 字幕変換, 時刻ずらし" },
  "video-trim": { en: "trim video, cut video, video cutter, clip", ja: "動画トリミング, 動画カット, 切り取り, クリップ" },
  "video-resize": { en: "resize video, video scale, 720p, 480p, change resolution", ja: "動画リサイズ, 解像度変更, サイズ変更" },
  "video-rotate": { en: "rotate video, flip video, transpose, vertical video", ja: "動画回転, 反転, 縦動画, 横動画" },
  "video-compress": { en: "compress video, reduce video size, shrink video, crf", ja: "動画圧縮, サイズ削減, 軽量化" },
  "video-extract-audio": { en: "extract audio, video to mp3, video to audio, rip audio", ja: "音声抽出, 動画からmp3, 動画を音声に" },
  "video-convert": { en: "convert video, mp4 to webm, webm to mp4, video converter", ja: "動画変換, MP4変換, WebM変換, 形式変換" },
  "video-join": { en: "join videos, merge videos, concatenate, combine videos", ja: "動画結合, 動画マージ, 連結" },
  "video-gif": { en: "video to gif, gif maker, animated gif", ja: "動画からGIF, GIF作成, GIF変換" },
};

const relatedMap: Record<string, string[]> = {
  clock: ["timezone-converter", "timer", "stopwatch"],
  "timezone-converter": ["clock", "calendar", "date-difference"],
  timer: ["pomodoro", "interval-timer", "stopwatch", "clock"],
  pomodoro: ["timer", "interval-timer", "stopwatch"],
  "interval-timer": ["timer", "pomodoro", "stopwatch"],
  stopwatch: ["timer", "clock", "counter"],
  calendar: ["date-difference", "business-days", "age-calculator"],
  "date-difference": ["calendar", "business-days", "age-calculator"],
  "business-days": ["calendar", "date-difference", "age-calculator"],
  "age-calculator": ["date-difference", "calendar", "business-days"],
  memo: ["list", "text-counter", "counter"],
  list: ["memo", "counter"],
  counter: ["stopwatch", "list", "memo"],
  "qr-generator": ["qr-wifi", "qr-scanner", "text-counter"],
  "qr-wifi": ["qr-generator", "qr-scanner"],
  "qr-scanner": ["qr-generator"],
  "text-counter": ["text-transform", "text-compare", "memo"],
  "text-transform": ["text-counter", "text-compare"],
  "text-compare": ["text-counter", "text-transform"],
  calculator: ["scientific-calculator", "percentage", "unit-converter"],
  "scientific-calculator": ["calculator", "percentage"],
  percentage: ["discount", "tax-calculator", "calculator"],
  discount: ["percentage", "tax-calculator", "split-bill"],
  "tax-calculator": ["discount", "percentage", "split-bill"],
  "split-bill": ["discount", "tax-calculator", "percentage"],
  "unit-converter": ["calculator", "percentage"],
  "document-scan": ["image-tools", "pdf-tools", "image-ocr"],
  // G3/G4: the media tools previously had no related entries at all,
  // so their pages rendered no next-step links — including the
  // PDF -> OCR path. Entries follow the work, not the category dump.
  "pdf-tools": ["image-ocr", "image-tools", "document-scan"],
  "image-tools": ["image-ocr", "background-remove", "pdf-tools"],
  "background-remove": ["image-tools", "image-ocr", "pdf-tools"],
  "image-ocr": ["document-scan", "image-tools", "table-to-csv"],
  "json-formatter": ["data-convert", "json-schema", "minify"],
  "table-to-csv": ["image-ocr", "document-scan", "excel-to-html"],
  "bulk-rename": ["image-tools", "pdf-tools"],
  "csv-workbench": ["data-convert", "excel-to-html"],
  "data-convert": ["csv-workbench", "excel-to-html", "json-formatter"],
  "password-generator": ["uuid", "hash", "jwt"],
  "video-tools": ["video-trim", "video-stills", "video-gif", "subtitle-editor"],
  "video-stills": ["video-contact-sheet", "video-gif", "image-tools"],
  "video-contact-sheet": ["video-stills", "video-gif", "image-tools"],
  "subtitle-editor": ["video-trim", "ai-transcription", "text-counter"],
  "video-trim": ["video-compress", "video-gif", "subtitle-editor"],
  "video-resize": ["video-compress", "video-convert", "video-rotate"],
  "video-rotate": ["video-resize", "video-trim", "video-convert"],
  "video-compress": ["video-resize", "video-convert", "video-trim"],
  "video-extract-audio": ["audio-recorder", "audio-transcription", "video-convert"],
  "audio-editor": ["audio-recorder", "audio-transcription", "frequency-analyzer"],
  "audio-recorder": ["audio-editor", "audio-transcription", "text-to-speech"],
  "health-calculators": ["bmi-calculator"],
  "bmi-calculator": ["health-calculators"],
  "audio-transcription": ["audio-editor", "ai-transcription", "audio-recorder"],
  "video-convert": ["video-compress", "video-resize", "video-extract-audio"],
  "video-join": ["video-trim", "video-convert", "video-compress"],
  "video-gif": ["video-trim", "video-stills", "video-resize"],
  // Study: bibliography previously had no related entry, so its page
  // rendered no next-step links (SEO_PRIORITY_20 X4). Its
  // citation-workflow neighbours are the DOI lookup and the
  // LaTeX editor.
  bibliography: ["doi-lookup", "latex-editor"],
};

const overrides: Partial<Record<string, Partial<ToolDef>>> = {
  "qr-scanner": { permissions: ["camera"] },
  // Phase T audit (2026-11-17): both transcription tools use the
  // microphone — ai-transcription records via getUserMedia, and
  // audio-transcription uses the Web Speech API (SpeechRecognition).
  // Neither declared it; the contract drift checker now scans the app
  // sources for permission APIs so this cannot silently regress.
  "ai-transcription": { permissions: ["microphone"], dataClass: "user-content" },
  "audio-transcription": { permissions: ["microphone"], dataClass: "user-content" },
  "audio-recorder": { permissions: ["microphone"], dataClass: "sensitive" },
  "audio-editor": { dataClass: "user-content" },
  "table-to-csv": { dataClass: "user-content" },
  "bulk-rename": { dataClass: "user-content" },
  "csv-workbench": { dataClass: "user-content" },
  "volume-meter": { permissions: ["microphone"], dataClass: "sensitive" },
  "frequency-analyzer": { permissions: ["microphone"] },
  compass: { permissions: ["deviceorientation"], dataClass: "sensitive" },
  "step-counter": { permissions: ["devicemotion"], dataClass: "sensitive" },
  "camera-share": { permissions: ["camera"], dataClass: "sensitive" },
  "location-share": { permissions: ["geolocation"], dataClass: "sensitive" },
  map: { permissions: ["geolocation"], dataClass: "user-content" },
  jwt: { dataClass: "sensitive" },
  hash: { dataClass: "sensitive" },
  "password-generator": { dataClass: "sensitive" },
  memo: { dataClass: "user-content" },
  list: { dataClass: "user-content" },
  "asset-tracker": { dataClass: "user-content" },
  closet: { dataClass: "user-content" },
  flashcards: { dataClass: "user-content" },
  "credit-manager": { dataClass: "user-content" },
  chat: { dataClass: "user-content" },
  "file-share": { dataClass: "user-content" },
  schedule: { dataClass: "user-content" },
  workspace: { dataClass: "user-content" },
};

const testStatusMap: Record<string, string> = Object.fromEntries([
  ...[
    "clock","timezone-converter","timer","pomodoro","interval-timer","stopwatch","calendar",
    "date-difference","business-days","age-calculator","memo","list","counter","qr-generator",
    "qr-scanner","text-counter","text-transform","text-compare","calculator",
    "scientific-calculator","percentage","discount","tax-calculator","split-bill","unit-converter",
  ].map((id): [string, string] => [id, "core unit tests pass; app build pass; staging and production HTTP checks pass; browser interaction verified on representative pages (stopwatch, text counter, calculator); deployed 2026-11-16"]),
  ...[
    "json-formatter", "json-schema", "data-convert", "url-encode", "html-entities", "minify",
    "excel-to-html", "unicode", "base64", "uuid", "hash", "jwt", "regex-tester", "cron-parser",
    "markdown-preview", "mermaid-editor", "browser-info", "http-check", "ui-reference",
    "pdf-tools", "image-tools", "image-ocr", "background-remove", "color-picker",
    "palette-generator", "gradient-generator", "contrast-checker", "paint",
  ].map((id): [string, string] => [id, "core unit tests pass (core-color, core-dev); app build pass; staging and production HTTP checks pass; browser verified: JSON formatter, UUID, contrast checker, color picker (incl. hex-typing fix re-check), PDF tools (2-page detection), image resize, OCR exact match, background removal; deployed 2026-11-16"]),
  ...[
    "gpa-calculator","credit-manager","latex-editor","flashcards","math-problems","arithmetic-practice",
    "bibliography","doi-lookup","circuit-calculator","statistics","matrix","base-converter","truth-table",
    "set-operations","probability","function-graph","random-number","dice","coin-flip","roulette",
    "lunch-picker","team-splitter","order-picker","math-game","memory-game","puzzle-game","card-game",
    "fortune","audio-recorder","text-to-speech","audio-transcription","volume-meter","frequency-analyzer",
    "tone-generator","metronome","sound-effects","compass","measure","step-counter","scoreboard",
    "vision-check","health-calculators","compound-interest","mortgage","fire-simulator","asset-tracker",
  ].map((id): [string, string] => [id, "core unit tests pass (core-study 9, core-math 16); app build pass; staging HTTP checks pass; browser verified on representative pages: truth table (A->B = T,T,F,T, contingent), statistics (mean/median 3), dice (total matches), fortune (daily draw), scoreboard (+1), BMI (22.5 at 170cm/65kg), asset tracker (entry adds to total), mortgage (898/mo for 200k at 3.5%/30y); deployed to production 2026-11-16 with 13 new custom domains"]),
  ...[
    "token-counter","api-cost","model-compare","vram-calculator","prompt-diff","summarize","text-similarity",
    "closet","speed-test","seo-tools","workspace",
  ].map((id): [string, string] => [id, "app build pass; staging HTTP checks pass; browser verified: token counter (8 tokens EXACT for the test sentence, Claude switches to ESTIMATE), API cost ($12.00 for 1M+1M tokens on GPT-6.1 Sol), VRAM (Llama 3.1 8B FP16 weights 16.00 GB), prompt diff, extractive summarizer, text similarity (100% identical / low for unrelated), model compare table + sort, speed test (latency/jitter/download/upload all measured, upload endpoint 204), SEO checklist, closet item add, workspace favorites/todo/memo persistence; API prices verified from official pages 2026-11-16; deployed to production 2026-11-16"]),
  ...[
    "image-classification","ai-transcription","semantic-search","translate",
  ].map((id): [string, string] => [id, "app build pass; staging HTTP checks pass; model ids and repo file structures verified via the Hugging Face API 2026-11-16; the Transformers.js integration (same library version, q8, MiniLM) was verified end-to-end in Node with the expected ranking; BROWSER verification of the model-download path is still outstanding because the cloud browser used for checks cannot fetch the large ONNX files from the HF CDN (small files and huggingface.co itself load fine there, and the same files download in seconds from the VM); deployed to production 2026-11-16 at the owner's direction with this verification gap disclosed"]),
  ...[
    "schedule","chat","map",
  ].map((id): [string, string] => [id, "app build pass; live worker API verified end-to-end with curl (schedule create/respond/read, room creation); browser verified: schedule (create event, share link, respond as a second person, grid and summary counts correct, 90-day expiry shown, view page noindex), chat (two tabs: create/join, messages delivered both ways with names and participant count), map (OSM tiles render, Nominatim search returns results, saved place persists across reload); deployed to production 2026-11-16 (incl. live.yunedia.com); production API smoke test passed"]),
  ...[
    "file-share","camera-share","location-share",
  ].map((id): [string, string] => [id, "app build pass; WebSocket signaling verified in the browser (rooms create/join, presence, waiting state on both sides; the same signaling layer carries the fully verified chat tool); camera/location permission-denial paths verified in the browser; the WebRTC media/data path could NOT be verified in the cloud browser because WebRTC itself does not connect there (the official webrtc.github.io data-channel sample, which needs no server, also fails to connect in that browser); client implementation reviewed against the contract; user-side device check outstanding; deployed to production 2026-11-16 at the owner's direction with this verification gap disclosed"]),
  ...[
    "document-scan",
  ].map((id): [string, string] => [id, "app build pass; scan math verified outside the browser with a Node script against the pure helpers in apps/media/src/lib/scan.ts: identity warp reproduces the source pixels exactly, a known trapezoid's corners map to the target rectangle with max error 2.84e-14, Otsu on a bimodal fixture (30/200) returns 30 and separates correctly, auto corner detection lands within 2.2 px of the true corners on synthetic rotated and axis-aligned document photos and returns null on a blank image; deployed to production 2026-11-16 (Phase K3); browser interaction is verified only against synthetic fixtures — real-photo accuracy is unverified and needs a real device (Phase T audit, 2026-11-17)"]),
  ...[
    "password-generator",
  ].map((id): [string, string] => [id, "core unit tests pass (core-dev password suite: charset guarantees, ambiguous exclusion, rejection sampling without modulo bias, entropy values); app build pass; deployed to production 2026-11-16 (Phase K3); a deep Playwright interaction test exists (functional.spec.ts) but the E2E suite has not had a green run yet, so browser verification is outstanding (Phase T audit, 2026-11-17)"]),
  ...[
    "video-tools", "video-stills", "video-contact-sheet", "subtitle-editor",
  ].map((id): [string, string] => [id, "app unit tests pass (apps/video lib suites: subtitle parse/serialize/shift/validate, timecode, frame planning); app build pass; deployed to production 2026-11-16 (Phase O1); the app's ffmpeg.wasm pipeline was exercised in the cloud browser, but per-tool browser interaction coverage is partial — see docs/final-audit-3.0.md"]),
  ...[
    "video-trim", "video-resize", "video-rotate", "video-compress",
    "video-extract-audio", "video-convert", "video-join", "video-gif",
  ].map((id): [string, string] => [id, "app unit tests pass (apps/video lib suites: ffmpeg argument builders are pure and covered); app build pass; deployed to production 2026-11-16 (Phase O1); ffmpeg.wasm execution was verified in the cloud browser on this app and video-trim was verified end to end after its fps-normalization fix; the remaining tools' individual file-in/file-out interactions are not separately browser-verified (Phase T audit, 2026-11-17)"]),
  ...[
    "audio-editor",
  ].map((id): [string, string] => [id, "app unit tests pass (apps/sensors lib suites: audio-dsp peak/fade/silence/join math and the hand-written 16-bit PCM WAV encoder, on synthetic PCM); app build pass; deployed to production 2026-11-17 (Phase O2); a file-loading defect found by the production check was fixed (the FileList is snapshotted before the first await) and the load→edit→export flow was verified in local headless Chromium, which has Web Audio; the cloud browser has no Web Audio API, so production-browser verification there is impossible — a real-device check is the final confirmation"]),
  ...[
    "table-to-csv",
  ].map((id): [string, string] => [id, "app unit tests pass (apps/media lib suite: TSV word clustering into rows and columns with empty cells); app build pass; deployed to production 2026-11-17 (Phase O3); browser verified in production 2026-11-17 (synthetic 3x3 table image, all 9 cells exact)"]),
  ...[
    "bulk-rename",
  ].map((id): [string, string] => [id, "app unit tests pass (apps/media lib suite: rename planning with deterministic collision suffixes); app build pass; deployed to production 2026-11-17 (Phase O3); browser verified in local headless Chromium (downloaded ZIP contents checked); a production-browser check was not separately run"]),
  ...[
    "csv-workbench",
  ].map((id): [string, string] => [id, "app unit tests pass (apps/dev lib suite: CSV table transforms — dedupe, drop/rename column, formula-guarded CSV export); app build pass; deployed to production 2026-11-17 (Phase O3); browser verified in local headless Chromium (dedupe removed exactly 1 duplicate row); a production-browser check was not separately run"]),
  ...[
    "qr-wifi",
  ].map((id): [string, string] => [id, "intent variant of the deployed qr-generator island (same component, Wi-Fi tab preselected on mount, Wi-Fi password still never persisted); app build pass; deployed to production 2026-11-17 (Phase R2); browser verified in production 2026-11-17: Wi-Fi tab selected on load after hydration, SSID/password fields visible without a click, payload generated in the exact WIFI:T:WPA;S:…;P:…;; format, copy-payload / copy-image / download buttons present"]),
  ...[
    "bmi-calculator",
  ].map((id): [string, string] => [id, "app unit tests pass (apps/sensors lib suite: BMI value, WHO category boundaries, healthy weight range, imperial conversion); app build pass; deployed to production 2026-11-17 (Phase R2); browser verified in production 2026-11-17: 170 cm / 70 kg → BMI 24.2 (Normal range), 5 ft 7 in / 154 lb → 24.1 (Normal range), both matching hand calculation"]),
]);

function buildTool(row: Row): ToolDef {
  const [id, category, subdomain, path, en, ja, runtime, storage, ads, status] = row;
  const desc = descriptions[id] ?? {
    en: `${en} on Yunedia Tools. Free, no sign-up, and processed locally in your browser whenever possible.`,
    ja: `${ja}。Yunedia Toolsの無料ツールで、登録不要。可能な限りブラウザ内で処理する。`,
  };
  // Keywords: the en/ja base (keywordsMap) with the ten-locale
  // overlay (keywordsI18n, Phase G6) merged over it. An overlay
  // entry without a base is unusable (LocalizedText requires en)
  // and ignored.
  const kwBase = keywordsMap[id];
  const keywords: LocalizedText | undefined = kwBase
    ? { ...kwBase, ...(keywordsI18n[id] ?? {}) }
    : undefined;
  const base: ToolDef = {
    id,
    name: { en, ja, ...(namesI18n[id] ?? {}) },
    description: { ...desc, ...(descriptionsI18n[id] ?? {}) },
    category,
    subdomain,
    path,
    languages: ["en", "ja", "es", "fr", "de", "pt-BR", "ko", "zh-Hans", "zh-Hant", "hi", "ar", "id"],
    runtime,
    permissions: [],
    storage,
    dataClass: "public",
    related: relatedMap[id] ?? [],
    ...(keywords ? { keywords } : {}),
    ads,
    status,
    testStatus: testStatusMap[id] ?? "not run",
  };
  return { ...base, ...(overrides[id] ?? {}) };
}

export const tools: ToolDef[] = rows.map(buildTool);

const byId = new Map(tools.map((t) => [t.id, t]));

export function getTool(id: string): ToolDef | undefined {
  return byId.get(id);
}

export function toolsByCategory(categoryId: string): ToolDef[] {
  return tools.filter((t) => t.category === categoryId);
}

export function toolsBySubdomain(subdomain: string): ToolDef[] {
  return tools.filter((t) => t.subdomain === subdomain);
}

export function toolUrl(tool: ToolDef, locale: string = "en"): string {
  const base = `https://${tool.subdomain}.yunedia.com`;
  // Trailing slash: the served canonical form (see localePath in @yunedia/i18n).
  const p = tool.path === "/" || tool.path.endsWith("/") ? tool.path : `${tool.path}/`;
  return locale === "en" ? `${base}${p}` : `${base}/${locale}${p}`;
}

/** Path on the portal that previews a tool before its subdomain launches. */
export function toolPortalPath(tool: ToolDef): string {
  return `/tools/${tool.id}`;
}

export function sitemapPaths(): { subdomain: string; path: string }[] {
  return tools
    .filter((t) => t.status === "DEPLOYED" || t.status === "VERIFIED")
    .map((t) => ({ subdomain: t.subdomain, path: t.path }));
}

export const totalTools = tools.length;
