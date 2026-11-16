# PERFORMANCE — 性能ベースライン計測（Phase C）

計測日時: 2026-11-16 14:06–14:20 JST
計測対象: ローカル `apps/*/dist`（本番デプロイ済みビルドと同一）と本番ドメインへの curl 実測
計測者: Muse（Phase C ベースライン計測タスク）

## 計測方法と注意

- バンドル実測: 各アプリの `dist` 内 `.js` / `.css` を全数集計した。gzip 欄は gzip -9 相当の概算（本番の Cloudflare は Brotli を使うため、実際の転送量はこれより小さくなる傾向がある）。
- 本番応答実測: この VM はプロキシ経由でしか本番に到達できないため、TTFB の絶対値は実ユーザーの体感とは異なる。**相対比較の参考値**としてのみ使うこと。
- CWV（LCP / INP / CLS）はこの環境では取得できないため**未測**である。目標値は仕様どおり LCP ≤ 2.5s、INP ≤ 200ms、CLS ≤ 0.1。実測は CrUX（実ユーザーデータ）または Lighthouse CI / 実機ブラウザでの計測が別途必要で、本書に推測の数値は書かない。

## 1. バンドル実測（アプリ別）

| アプリ | JS件数 | JS raw | JS gzip概算 | CSS | 最大チャンク（raw） |
|---|---:|---:|---:|---:|---|
| ai | 16 | 4,178 KiB | 1,771 KiB | 16.5 KiB | TokenCounter 2,931 KiB / transformers.web 874 KiB / client 211 KiB |
| calc | 14 | 392 KiB | 133 KiB | 16.8 KiB | client 211 KiB / index 42 KiB / UnitConverter 20 KiB |
| dev | 88 | 4,951 KiB | 1,464 KiB | 19.8 KiB | cynefin(mermaid) 672 KiB / mermaid.core 618 KiB / main(terser) 504 KiB |
| finance | 3 | 252 KiB | 81 KiB | 17.1 KiB | client 211 KiB / AssetTracker 34 KiB |
| fun | 17 | 322 KiB | 114 KiB | 18.1 KiB | client 211 KiB |
| map | 4 | 393 KiB | 122 KiB | 33.0 KiB | client 211 KiB / leaflet 147 KiB |
| media | 17 | 1,999 KiB | 632 KiB | 20.2 KiB | es(pdf-lib) 428 KiB / ort.webgpu 388 KiB / ort 388 KiB |
| notes | 8 | 334 KiB | 111 KiB | 19.8 KiB | client 211 KiB / MemoApp 88 KiB |
| portal | 8 | 556 KiB | 198 KiB | 18.0 KiB | index 312 KiB / client 211 KiB / Workspace 16 KiB |
| qr-text | 13 | 1,625 KiB | 449 KiB | 20.1 KiB | transformers.web 874 KiB / QrScanner 419 KiB / client 211 KiB |
| schedule | 5 | 266 KiB | 87 KiB | 16.4 KiB | client 211 KiB |
| sensors | 18 | 493 KiB | 184 KiB | 20.1 KiB | client 211 KiB |
| share | 7 | 399 KiB | 134 KiB | 16.9 KiB | client 211 KiB |
| study | 23 | 722 KiB | 236 KiB | 46.4 KiB | LatexEditor(KaTeX) 263 KiB / client 211 KiB |
| time | 18 | 303 KiB | 104 KiB | 18.7 KiB | client 211 KiB |
| visual | 11 | 286 KiB | 94 KiB | 17.6 KiB | client 211 KiB |

全アプリ共通の観察:

- `client.C5RI7xnT.js`（211 KiB raw / 65 KiB gz）は React + ReactDOM のランタイムで、**アイランドのある全ページの初期JSに含まれる**。軽量ツールでも初期JSが約 217 KiB raw（gz 約 68 KiB）から始まる主因。
- CSS は全アプリ 16〜20 KiB に収まっている（例外: map 33 KiB = Leaflet CSS、study 46 KiB = KaTeX CSS を含む）。CSS は問題ではない。
- JS の総量が大きいアプリ（ai / dev / media / qr-text）は、いずれも重いライブラリを抱えるが、その多くは遅延読み込み済みである（次節）。

## 2. 重いチャンクの由来と遅延読み込みの切り分け

### 遅延読み込み済み（初期表示に影響しない）

| チャンク | 由来 | サイズ | 根拠 |
|---|---|---:|---|
| transformers.web（ai / qr-text） | @huggingface/transformers | 874 KiB raw / 226 KiB gz | `apps/ai/src/lib/transformers.ts` と `apps/qr-text/src/components/Translator.tsx` が動的 `import()` で読み込む |
| ort-wasm-simd-threaded.jsep.wasm（ai / qr-text / media） | onnxruntime-web の WASM 本体 | 約 21〜23 MiB | dist 配置のみ。推論実行時に onnxruntime が取得するもので、HTML からは参照されない |
| es（media） | pdf-lib | 428 KiB raw / 177 KiB gz | `PdfTools.tsx` が処理実行時に動的 `import("pdf-lib")` |
| ort.webgpu / ort bundle（media） | onnxruntime-web（@imgly/background-removal 経由） | 各 388 KiB | `BackgroundRemove.tsx` が動的 `import("@imgly/background-removal")` |
| pdf.worker.min.mjs（media） | pdf.js ワーカー | 1,344 KiB | PDF 描画時のみワーカーとして取得 |
| tesseract.js 関連（media） | tesseract.js | — | `ImageOcr.tsx` が動的 `import("tesseract.js")` |
| mermaid.core + cynefin 等（dev） | mermaid と図種別チャンク | 618 + 672 KiB ほか | `MermaidEditor.tsx` が動的 `import("mermaid")`。図種チャンクは mermaid 自身の遅延機構で分離 |
| main（dev） | terser | 504 KiB raw | `MinifyTool.tsx` が動的 `import("terser")`。MinifyTool アイランドからのみ参照される |
| speed-payload.bin（dev） | 速度測定専用の 5 MiB ペイロード | 5,120 KiB | 測定実行時のみ取得される計測用ファイル |

### 初期バンドルに入っている（改善余地あり）

| チャンク | 由来 | サイズ | 状況 |
|---|---|---:|---|
| TokenCounter（ai） | gpt-tokenizer（cl100k_base + o200k_base の BPE データ） | **2,931 KiB raw / 1,416 KiB gz** | `TokenCounter.tsx` が両エンコーディングを静的 import。トークンカウンターページの初期JSが合計 3,141 KiB raw に達する最大の単一問題 |
| client（全アプリ） | React + ReactDOM | 211 KiB raw / 65 KiB gz | 全アイランドページ共通の初期コスト。時計・電卓のような単機能ツールでも発生する |
| ポータル index チャンク | React DOM + ツールレジストリデータ | 312 KiB raw / 119 KiB gz | ToolSearch / HomePersonal / CommandPalette / Workspace の各アイランドが静的 import するため、ポータルホームの初期モジュールグラフに含まれる |
| QrScanner（qr-text） | @zxing/browser | 419 KiB raw / 111 KiB gz | スキャナーページの初期JS（合計 630 KiB raw）。カメラ起動が前提のツールなので静的 import 自体は合理的だが、ファイル画像スキャンだけの利用でも全量読み込む |
| LatexEditor（study） | KaTeX | 263 KiB raw / 78 KiB gz | LaTeX ページ限定の初期JS。数式描画に必須のため妥当だが、同ページ内では遅延の余地がある |
| leaflet（map） | Leaflet | 147 KiB raw | 地図ページ限定・地図表示に必須。妥当 |

## 3. 本番応答の実測（curl、プロキシ経由・参考値）

2026-11-16 14:1x JST 計測。転送量は圧縮後（Brotli）の実バイト数。

| URL | HTTP | TTFB | 転送量（HTML） |
|---|---:|---:|---:|
| https://tools.yunedia.com/ | 200 | 0.333 s | 138,718 B |
| https://clock.yunedia.com/ | 200 | 0.363 s | 8,584 B |
| https://stopwatch.yunedia.com/ | 200 | 0.347 s | 8,524 B |
| https://calc.yunedia.com/ | 200 | 0.441 s | 8,837 B |
| https://pdf.yunedia.com/ | 200 | 0.303 s | 8,668 B |
| https://image.yunedia.com/ | 200 | 0.368 s | 8,564 B |
| https://dev.yunedia.com/json | 200（307 経由） | 0.411 s | 8,666 B |

補足:

- 通常のツールページの HTML は gzip 後 7.5 KiB 前後（raw 約 23 KiB）で揃っており、TTFB の相対差も小さい。
- ポータルホームだけが突出している（転送量は他ページの約 16 倍）。原因は次節の island props。
- `calculator.yunedia.com` は正規のドメインではない（電卓の正規URLは `calc.yunedia.com`）。`dev.yunedia.com/` ルートはアプリに索引ページがなく 404 が仕様。`/json` のような末尾スラッシュなしURLは 307 でスラッシュ付きへ転送される（1 ホップの余分）。

## 4. 初期表示に必要なリクエスト（dist HTML の静的解析）

各ページの HTML が参照する CSS/JS（アイランドの component-url / renderer-url を含む）と、静的 import で連鎖する共有チャンクを数えた。

| ページ | HTML raw | HTML gz | 初期JS raw | 初期CSS | 内訳 |
|---|---:|---:|---:|---:|---|
| ポータルホーム | **906 KiB** | 265 KiB | 約 530 KiB | 18.0 KiB | client 211 + index 312（静的連鎖）+ アイランド小計 7 KiB |
| clock | 23.3 KiB | 7.6 KiB | 217 KiB | 18.7 KiB | client 211 + ClockTool 6.5 KiB |
| stopwatch | 23.1 KiB | 7.5 KiB | 219 KiB | 18.7 KiB | client 211 + Stopwatch 8.4 KiB |
| calculator | 24.4 KiB | 7.8 KiB | 223 KiB | 16.8 KiB | client 211 + Calculator 12.7 KiB |
| pdf | 23.4 KiB | 7.6 KiB | 272 KiB | 20.2 KiB | client 211 + PdfTools 61 KiB（pdf-lib 等は実行時） |
| image | 22.9 KiB | 7.5 KiB | 231 KiB | 20.2 KiB | client 211 + ImageTools 20 KiB |
| dev /json | 23.6 KiB | 7.6 KiB | 218 KiB | 19.8 KiB | client 211 + JsonFormatter 7 KiB |
| token-counter | 23.7 KiB | 7.7 KiB | **3,141 KiB** | 16.5 KiB | TokenCounter 2,931 + client 211 |
| qr /scan | — | — | **630 KiB** | 20.1 KiB | QrScanner 419 + client 211 |

ポータルホーム HTML の内訳: 全 754K 文字中 **664K 文字がアイランド props のシリアライズ**で、ツール全件データ（124 ツール × 12 言語の名前・説明・キーワード等）が ToolSearch 用と HomePersonal 用に **2 重に埋め込まれている**。さらに同じデータは `search-index.json`（354 KiB、パレットが初回オープン時に取得）にも存在し、データの置き場所が 3 系統に分かれている。

## 5. 改善候補リスト

優先度順。効果は本計測の実数に基づく推定。

1. **TokenCounter のエンコーディング遅延化**（効果: 大 / 工数: 小〜中）
   gpt-tokenizer の cl100k / o200k を動的 import にし、選択中のエンコーディングだけを読み込む。token-counter ページの初期JSは 3,141 KiB raw（gz 1,416 KiB）→ 約 250 KiB raw（gz 約 70 KiB）まで下がる見込み。全ページ中で最大の単一改善。
2. **ポータルホームの island props 軽量化**（効果: 大 / 工数: 中）
   アイランドへ全件データを props で渡すのをやめ、現在ロケール分だけの軽量データ（id・名前・URL）に絞るか、既存の `search-index.json` を共有取得に統一する。HTML は raw 906 KiB → 250 KiB 前後、転送量も比例して減る見込み。データの 3 系統（props ×2 + JSON）も 1〜2 系統に集約できる。
3. **ポータル index チャンク（312 KiB）の分離**（効果: 中 / 工数: 中）
   React DOM とレジストリデータが同居している。検索データの取得を search-index.json に寄せれば、ホーム初期JS（約 530 KiB raw）からデータ分を外せる。
4. **軽量ツールの hydration 見直し**（効果: 中 / 工数: 中〜大）
   全ページ共通の React ランタイム 211 KiB raw（gz 65 KiB）が、時計・ストップウォッチ・電卓のような単機能ツールの初期JSの大半を占める。`client:visible` 等での遅延 hydration、あるいは単機能ツールの vanilla 化で、初期JSを gz 約 68 KiB → 数 KiB にできる余地がある。影響範囲が全アプリに及ぶため段階導入が前提。
5. **QrScanner の読み込み分割**（効果: 中 / 工数: 小〜中）
   @zxing/browser（419 KiB）をカメラ起動・ファイル選択のタイミングで動的 import に変えると、スキャナーページの初期JSは 630 → 約 230 KiB raw になる。
6. **末尾スラッシュの内部リンク統一**（効果: 小 / 工数: 小）
   スラッシュなし URL への 307 転送を、内部リンク側でスラッシュ付きに統一して 1 ホップ削減する。主に直接入力・外部リンク経由の体感に効く。

## 6. CWV について（未測）

- 目標: LCP ≤ 2.5s / INP ≤ 200ms / CLS ≤ 0.1（仕様 §5）。
- 本計測では実ブラウザ計測ができないため、LCP / INP / CLS はすべて**未測**である。上の TTFB と転送量は CWV の代替ではない。
- 取得経路の候補: Google Search Console の CrUX レポート（実ユーザーデータ、反映に時間がかかる）、GitHub Actions 上の Lighthouse CI、実機ブラウザでの手動計測。広告枠は予約済み（CLS 対策済み）だが、その検証も実ブラウザ計測が前提になる。

## Phase J1 (2026-11-16): per-app initial-JS budgets

`scripts/check-perf-budget.py` now also measures every app's heaviest
English page (island refs + static-import closure, dynamic imports
excluded) against a per-app budget set at the measured maximum x 1.25.
Baselines: portal 596,899 (workspace studio), qr-text 588,379 (text),
dev 593,038 (json), study 494,204 (latex/KaTeX), notes 315,696, share
301,126, media 300,562, calc 288,203, visual 265,871, sensors 265,653,
ai 263,231, finance 259,512, map 252,285, schedule 251,711, time
241,484, fun 240,946. All within budget at introduction. Raising a
budget requires a note here explaining why.

## Phase O1 (2026-11-16): video app budget added

The new video app (Phase O1) was measured at introduction with the
same method: max initial JS 287,295 B (a ffmpeg-processor page, e.g.
/ar/compress/; the React runtime chunk dominates and the ffmpeg.wasm
engine itself is a lazy dynamic import, so it is not initial JS).
Budget set at the measured maximum x 1.25, rounded: 360,000 B.
