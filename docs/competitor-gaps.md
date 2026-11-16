# Competitor Gap Research — Yunedia Tools (Phase K2)

Research date: 2026-11-16. Method: public index pages fetched directly where
possible (marked "fetched"), vendor claims and 2026 reviews via search where a
site's index is JS-rendered or account-gated (marked "search"). This is a
feature inventory only — no competitor text, branding or design is reused.

Our baseline: the 124 registry rows in `packages/tool-registry/src/index.ts`
(120 DEPLOYED, 4 BLOCKED: market-charts, real-estate-stats, live-directory,
trend). Counts below count registry tools, not sub-functions; where one of our
tools bundles several functions (pdf-tools), that is stated.

## 1. Competitor inventories

### onl.jp (operator's reference) — fetched https://onl.jp/
72 single-purpose tools, each on its own subdomain — the closest structural
analog to Yunedia Tools. The index publishes monthly user counts
(2026-10-16 – 2026-11-15), which makes it the best demand signal available for
a Japanese audience. Top of the list:

| Tool | Users/mo | We have it? |
|---|---|---|
| Digital clock | 389,549 | Yes (clock) |
| Timer | 270,560 | Yes |
| QR code reader | 175,718 | Yes (qr-scanner) |
| Stopwatch | 174,063 | Yes |
| Character counter | 149,961 | Yes (text-counter) |
| Analog clock | 107,994 | Partial (clock tool is digital-first) |
| Memo | 71,649 | Yes |
| Counter (tally) | 55,321 | Yes |
| Compass | 44,260 | Yes |
| Volume / dB meter | 42,620 | Yes (volume-meter, relative) |
| Calculator | 9,716 | Yes |
| Hanko (seal) maker | 9,379 | **No** |
| Scoreboard | 8,931 | Yes |
| Calendar | 7,231 | Yes |
| Paint | 6,074 | Yes |
| Anonymous chat | 5,494 | Yes (invite chat) |
| QR code maker | 4,181 | Yes |
| Checklist | 3,600 | Yes |
| Distance measure | 3,483 | Yes (measure) |
| Text diff | 2,976 | Yes |
| FIRE calculator | 2,248 | Yes |
| Pedometer | 1,991 | Yes (step-counter, estimate) |
| Voice recorder | 1,537 | Yes |
| Dice | 1,537 | Yes |
| File transfer | 1,295 | Yes (WebRTC) |
| Calligraphy (毛筆) display | 1,229 | **No** |
| Live-stream directory | 1,202 | BLOCKED in our registry |
| Camera sharing | 534 | Yes |
| Desu/masu style converter | 510 | **No** |
| Image analysis (OCR/labels) | 473 | Yes (image-ocr, image-classification) |
| Map | 468 | Yes |
| Speed test | 420 | Yes |
| Schedule coordinator | 381 | Yes |
| Location sharing | 317 | Yes |
| Browser info | 314 | Yes |
| Text to speech | 277 | Yes |
| Speech-to-text memo | 248 | Yes |
| Color checker | 241 | Yes |
| Closet / outfit manager | 220 | Yes (closet) |
| Trend keywords | 219 | BLOCKED in our registry |
| Lunch roulette | 191 | Yes (lunch-picker + roulette) |
| Character-code viewer | 181 | Yes (unicode) |
| URL encoder | 174 | Yes |
| Trading-card maker | 600 | **No** |
| Stock / FX / crypto charts | 155 / 110 / 132 | BLOCKED (licensed data) |
| Real-estate price lookup | 64 | BLOCKED (licensed data) |
| Split bill | 110 | Yes |
| Bank balance tracker | 96 | Yes (asset-tracker) |
| Fortune telling (四柱推命) | 95 | Partial (fortune is generic) |
| HTML entities | 67 | Yes |
| Mortgage calculator | 66 | Yes |
| JS minifier | 65 | Yes |
| Excel→HTML | 65 | Yes |
| JSON formatter | 621 | Yes |

Takeaway: our catalog already covers almost all of onl.jp's proven demand.
The only onl.jp tools with real usage that we lack entirely are the hanko
maker (9,379/mo), the desu/masu converter (510/mo), calligraphy display
(1,229/mo) and the trading-card maker (600/mo) — all Japan-specific.

### iLovePDF — fetched https://www.ilovepdf.com/
31 PDF tools in 7 groups (Organize, Optimize, Convert to/from PDF, Edit,
Security, "PDF Intelligence"), plus custom Workflows (a Premium feature) and
iLoveIMG for images. Full list: Merge, Split, Compress, PDF→Word,
PDF→PowerPoint, PDF→Excel, Word→PDF, PowerPoint→PDF, Excel→PDF, Edit PDF
(overlay text/images/shapes/draw), PDF→JPG, JPG→PDF, Sign PDF, Watermark,
Rotate, HTML→PDF, Unlock, Protect, Organize (reorder/delete pages), PDF→PDF/A,
Repair, Page numbers, Scan→PDF, OCR PDF, Compare PDF, Redact, Crop,
PDF Forms (create/fill), AI Summarizer, Translate PDF, PDF→Markdown.
Server-side processing; free tier has daily task limits, Premium removes them.

### Smallpdf — search (index is app-rendered)
~30 tools mirroring iLovePDF: compress, merge, split, convert
(Word/Excel/PPT/JPG both ways), Edit PDF, eSign, protect, unlock, rotate,
page numbers, watermark, OCR (Pro), AI Summarize, "Chat to PDF" AI assistant.
Free tier is the strictest of the PDF suites: ~2 tasks/day, then paywall
(per 2026 reviews: https://toolfinder.online/tools/smallpdf.html and
https://www.ai-tools-hq.com/tools/smallpdf/). Files are processed on their
servers.

### TinyWow — fetched https://tinywow.com/tools (first ~190 of 500+ entries)
The broadest catalog surveyed. Categories: **AI Write** (~60 tools: essay /
paragraph / article writers, paraphraser, grammar fixer, sentence rewriter,
AI humanizer, AI detector, tone-of-voice, and dozens of marketing generators —
business names, slogans, posts, scripts, press releases), **PDF Tools** (~45:
the iLovePDF set plus EPUB⇄PDF, MOBI⇄PDF, AZW3→PDF, PDF→CSV, PDF→TIFF,
PDF page deleter, watermark remover), **Image Tools** (~50: format conversion
matrix PNG/JPG/WebP/SVG/GIF/TIFF/HEIC, background remove/transparent/change,
upscale, unblur, sharpen, colorize, object/person/text removal, collage,
meme maker, image splitter, profile photo maker, add text/border, metadata
viewer), **Video Tools** (~30: MP4⇄MP3/GIF/WebM/MOV/AVI/WAV, compress,
trim, resize, mute, add subtitles, extract audio, video→text, plus
YouTube/Instagram/TikTok/Facebook/Twitter downloaders), **Converters**
(CSV⇄Excel, XML→Excel, JSON→XML, EPUB→MOBI, split CSV/Excel), **Other/Web**
(QR generator, Lorem Ipsum, create ZIP, URL tracer, URL→PDF/JPG/PNG,
detect CMS). All processing is server-side and ad-supported.

### Sejda — search (homepage extract https://www.sejda.com/ + 2026 reviews)
PDF editor that can edit *existing* text in a PDF (rare), plus merge, split
(by pages/bookmarks/size/text), delete pages, crop, PDF→Word/Excel/CSV,
Office→PDF, forms creation, sign, watermarks, grayscale, deskew, OCR,
protect. Free tier: 3 tasks/hour, ≤200 pages / 50 MB
(https://www.anygen.io/showcase/pdf-editor-sejda/index.html). Web version
uploads to their servers; a paid desktop app processes locally.

### PDF24 — fetched categories; tool list via official help
The all-tools page (https://tools.pdf24.org/en/all-tools) is JS-rendered and
returned only its category names: Create, Invoices, Edit, Organize,
Optimize & repair, Security & privacy, View & check, Convert to PDF,
Convert from PDF, Convert images, Desktop. The official help index
(https://help.pdf24.org/en/pdf24-help-guides/) enumerates the groups:
create PDF, merge/split/organize (incl. remove blank pages, page numbers,
change page size), edit/sign/forms (annotate, redact, fill & create forms,
flatten, watermark/stamps/letterhead), convert + OCR, compress/protect,
and a distinctive **e-invoice creator** (ZUGFeRD / XRechnung / Peppol).
The Windows "Creator" desktop app is free and fully local; the web tools are
the same catalog hosted. Exact web tool count could not be verified from the
official site (a third-party test site claims 111; not used here).

### CloudConvert — search
Format-conversion service: 200+ formats (their catalog counts 213: 23
document, 43 image, 28 video, 21 audio, 8 spreadsheet, 11 presentation,
22 ebook, 39 archive, 10 vector, 3 CAD, 5 font —
https://aijet.cc/item/cloudconvert). Free plan ≈10–25 conversions/day.
Server-side; API is a headline feature.

### Convertio — search
300+ formats, 25,600+ conversion pairs across document, image, video,
audio, ebook, archive, font, CAD, vector
(https://converthub.com/blog/best-file-conversion-tools). Free tier:
100 MB/file, ~10 conversions/day. Server-side; adjacent tools include video
compressor, subtitle adder, GIF editor, TTS, video translator.

### Online-Convert — search (index not fetched)
Converter organized by target type: audio, video, image, document, ebook,
archive, hash and web-service converters (per the category comparison at
https://thinkmobiles.com/blog/best-online-video-converters/). Notable for
deep per-format settings (bitrate, resolution, OCR language). Free tier has
file-size and daily limits. Detail level here is lower than for the others
because its index pages were not fetched directly.

### calculator.net — fetched homepage; categories via search
Self-reported "around 200 calculators", all free, no registration
(https://www.calculator.net/). Categories: **Financial** (mortgage, loan,
auto loan, interest, payment, amortization, retirement, investment,
inflation), **Fitness & Health** (BMI, BMR, body fat, calorie, pace,
pregnancy, due date, conception), **Math** (scientific, fraction, percent,
standard deviation, triangle, random number), **Science/engineering**,
**Date & time** (age, date difference), **Conversion** (units, currency with
live rates, IP subnet). English only, ad-supported
(https://www.miryori.org/guides/calculator-net-alternatives).

### RapidTables — fetched https://www.rapidtables.com/tools/
40 tools: alarm clock, bar/line/pie/scatter/table chart makers, battery
charge manager, calendar, call recorder, camera online, click counter,
CPS test, countdown timer, current time, flashlight, grocery list, mic test,
online mirror, notepad, notes, password generator, random number generator,
screen recorder, screenshot, speech to text, stopwatch, text editor,
text to speech, today's date, to-do list, tone generator, rulers (cm/mm and
inch), voice recorder, webcam test. (RapidTables also hosts ~130 calculator
and converter reference pages outside this tools index.) English only.

### Rakko Tools (ラッコツールズ, Japanese) — fetched https://rakko.tools/
228 tools, all free, many processed in-browser. Categories: テキスト
(char counter, list sort, anagram, mojibake 文字化け converter/restorer,
strikethrough text, gyaru-moji), ネットワーク (my-IP, IP geolocation, Whois,
DNS records, MX/mail check, IPv6 check, bulk URL opener), SEO (OGP preview,
heading/meta extractor, WordPress theme detection, llms.txt generator,
keyword frequency), セキュリティ (password generator, SSL checker / cert
viewer / self-signed cert generator / cert converter, htpasswd), プログラミング
(HTML/JS/CSS/SQL formatters, HTML validator, PHP/MySQL syntax checkers),
変換 (video→GIF, MOV⇄MP4 and GIF→MP4 **in the browser**, audio converters,
M4A⇄MP3/WAV, Unicode, binary text), 時間 (shareable countdown timer,
time announcer 時報, repeat timer, time arithmetic, world clock),
デザイン (image color picker, favicon/app-icon maker, Tailwind palette,
CSS gradient), 画像 (resize, compress, color-to-transparent PNG, ASCII art,
font-preview image), ランダム (lottery, team split, bingo machine,
amidakuji あみだくじ, roulette), PDF (webpage→PDF, protect/unlock, watermark,
compress, header/footer, extract images), 計算 (ratio, percent, time
conversion, biorhythm, vision test), 生成 (username generator, password,
anagram, ASCII art, web screenshot), ゲーム (CPS click test, 2048, snake,
gomoku, memory 神経衰弱).

### ToolBox (Japanese) — search extract of https://www.toolboxjp.com/tools
118 tools, registration-free, browser-complete. Categories skew to Japanese
daily life and side-work: お金・投資 (FIRE simulator, **新NISA積立計算**,
mortgage, **手取り take-home pay**, **ふるさと納税** hometown-tax limit),
計算 (incl. **メルカリ利益計算** Mercari profit), 画像・PDF (favicon maker),
生活・副業 (speed test, YouTube SEO), テキスト・Web (password generator,
QR, **Wi-Fi QR**), 学生向け, 仕事・副業, ビジネス・契約書 (contract
document generators), AI文章 (prompt helpers), 冠婚葬祭・文書 (ceremonial
documents), カラー, 開発者, 建設・リフォーム, 飲食店.

## 2. Coverage matrix

● strong · ◐ partial · ○ none/minimal. "PDF suites" = iLovePDF / Smallpdf /
Sejda / PDF24 as a group; "Converters" = CloudConvert / Convertio /
Online-Convert; "JP" = onl.jp / Rakko / ToolBox as a group.

| Category | Yunedia (ours) | PDF suites | TinyWow | Converters | calculator.net | RapidTables | JP |
|---|---|---|---|---|---|---|---|
| PDF | ◐ 2 tools, ~8 functions (merge, split/extract, remove pages, rotate, →images, images→, OCR) | ● ~30 each | ● ~45 | ◐ (format conv. only) | ○ | ○ | ◐ (Rakko 8) |
| Image | ● 8 tools (edit/compress, bg-remove, OCR, color ×4, paint, closet) | ◐ (iLoveIMG) | ● ~50 | ● (format matrix) | ○ | ○ | ◐ |
| Text | ● 6 (counter, transform, diff, translate, summarize, similarity) | ○ | ◐ (AI write) | ○ | ○ | ◐ (editor) | ● |
| Dev | ● 21 | ○ | ○ | ◐ (data conv.) | ○ | ○ | ● (Rakko) |
| Calc / finance | ● 11 finance + date/age set | ○ | ○ | ○ | ● ~200 | ◐ (~130 pages) | ● (JP-specific) |
| Time | ● 14 | ○ | ○ | ○ | ◐ | ● | ● |
| Study / science | ● 16 | ○ | ○ | ○ | ◐ | ○ | ○ |
| Audio | ● 9 (record, TTS, STT ×2 paths, meters, tone, metronome, SFX) | ○ | ◐ (audio conv.) | ● (format conv.) | ○ | ◐ | ◐ |
| Video | ○ **none** | ○ | ● ~30 | ● (format conv.) | ○ | ◐ (screen rec.) | ◐ (Rakko 5) |
| File converters | ○ data formats only (JSON/CSV/YAML, units, base, timezone) | ◐ | ● | ● 200–300+ formats | ◐ | ◐ | ◐ |
| Generators / random | ● 12 fun tools + UUID — but **no password generator** | ○ | ◐ (Lorem, meme) | ○ | ◐ (random no.) | ● | ● |
| Sharing / collab | ● WebRTC file/chat/camera/location, schedule, map, workspace | ○ | ○ | ○ | ○ | ○ | ◐ (onl.jp analogs) |
| AI (on-device) | ● 10 (tokens, cost, VRAM, classification, STT, semantic search…) | ◐ (server AI) | ● (server AI write) | ○ | ○ | ○ | ○ |

## 3. Gaps — tools competitors have that we lack

Feasibility key: **Yes** = fully on-device within our rules (free, no server
cost, no licensed data). **Hard** = possible on-device with real quality or
size caveats. **No** = not pursuable under our rules (reason given).

### PDF (our thinnest flagship category)

| Gap | Offered by | Feasible | Notes / demand signal |
|---|---|---|---|
| Compress PDF | All 4 PDF suites, TinyWow, Rakko | Hard | The #1 PDF task in every suite's ordering. On-device route is pdf.js render → recompress images → pdf-lib rebuild: works, but text becomes rasterized at chosen DPI. Must be labeled honestly (quality/DPI choice), unlike server tools that also strip structure. |
| Page numbers, watermark, header/footer | iLovePDF, PDF24, Sejda, TinyWow, Rakko | **Yes** | pdf-lib overlays; small effort, completes the "finish a document" trio. |
| Edit PDF (add text/image/shapes/draw on pages) | All 4 PDF suites, TinyWow | **Yes** | Overlay editing only — editing *existing* text (Sejda) is **No** (needs full layout engine). Overlay covers the common cases: fill-in annotations, stamps, corrections. |
| Sign PDF (draw/type signature, place it) | All 4 PDF suites, TinyWow | **Yes** | Visual signature placement via pdf-lib. Legally-binding e-sign *request workflows* with audit trails are account services → **No**. |
| Searchable PDF (OCR → text layer) | iLovePDF, PDF24, Sejda | **Yes** | We already ship every step (PDF→images, OCR, images→PDF) in the Phase G engine; this is assembly, not new tech. |
| PDF→Markdown | iLovePDF (new), PDF24 desktop | **Yes** (basic) | Text extraction + heading/list heuristics. Fidelity modest; still the format LLM users ask for. |
| Extract embedded images from PDF | PDF24, TinyWow, Rakko | **Yes** | pdf.js operator list exposes embedded images. |
| Crop PDF margins / page size | iLovePDF, Sejda, PDF24 | **Yes** | pdf-lib CropBox/MediaBox edits. |
| Fill & flatten PDF forms; create fillable forms | iLovePDF, Sejda, PDF24 | **Yes** | pdf-lib has AcroForm support. Creation UI is the bigger half. |
| Compare PDF (visual/text) | iLovePDF, PDF24 | **Yes** (text level) | We have text-compare; a PDF front-end is incremental. |
| Redact PDF | iLovePDF, PDF24, Sejda | Hard | True redaction must remove content streams, not draw black boxes. Rasterize-page redaction is safe but destroys text; content-level is complex. Do not ship overlay-only "redaction" — it leaks. |
| Protect / Unlock PDF (encryption) | All suites, Rakko | **No** (for now) | pdf-lib has no encryption; qpdf-wasm exists but is a heavy download with licensing review needed. |
| PDF→Word / Excel / PPT | All suites, TinyWow | **No** | Layout-faithful Office output needs a server-grade layout engine. A plain-text→DOCX export is possible but is a different, weaker product — would violate our no-dummy rule if presented as equivalent. |
| Word / Office→PDF | All suites, TinyWow | **No** | Needs LibreOffice-class rendering. |
| HTML / URL→PDF | iLovePDF, TinyWow, Rakko | **No** | Needs a server-side browser renderer. (Users can print-to-PDF themselves.) |
| PDF→PDF/A, Repair PDF | iLovePDF | **No** | Archival conformance and damage repair need specialized engines (Ghostscript-class). |
| EPUB/MOBI⇄PDF | TinyWow | Hard | EPUB→PDF is renderable (EPUB is HTML); MOBI parsing is legacy and brittle. Low demand signal. |
| Invoice / e-invoice creator | PDF24 (ZUGFeRD/XRechnung) | **Yes** | A form→PDF invoice generator is pdf-lib + a form. The EU e-invoice XML embedding is niche outside DE/EU business users. |

### Image

| Gap | Offered by | Feasible | Notes |
|---|---|---|---|
| HEIC→JPG/PNG | TinyWow, PDF24 (image converters), AppAndTools, digtools-class sites | **Yes** | heic2any/libheif WASM (~2 MB). Every iPhone photo workflow hits this; our image tools currently can't open HEIC in most browsers. |
| Standalone format matrix (SVG→PNG, PNG→SVG, TIFF, GIF…) | TinyWow, Converters | **Yes** mostly | Canvas covers raster⇄raster and SVG→PNG easily. PNG→SVG needs tracing (potrace WASM) — Hard. TIFF decode via UTIF — Yes. |
| Favicon / app-icon generator | Rakko, ToolBox | **Yes** | Canvas multi-size export + ICO packing. Direct demand from anyone shipping a website. |
| EXIF / metadata viewer & stripper | TinyWow (viewer), AppAndTools | **Yes** | Strip is free via canvas re-encode (already implicit); a viewer needs an EXIF parser (small). Privacy-aligned with our positioning. |
| Meme generator | TinyWow | **Yes** | Canvas text-over-image; small. |
| Collage maker | TinyWow | **Yes** | Canvas grid layouts; small-medium. |
| Image splitter (grid cuts) | TinyWow, AppAndTools | **Yes** | Canvas slicing; small. |
| Profile photo maker (round crop + bg) | TinyWow | **Yes** | Trivial canvas work; could fold into image tools. |
| Add text / watermark to image | TinyWow, AppAndTools | **Yes** | Canvas; small. (Our paint covers freehand, not a dedicated quick tool.) |
| ID photo (証明写真) maker | digtools (JP) | **Yes** | Fixed-size crop + print layout; Japan-specific steady demand. |
| AI upscale / unblur / colorize / object & person removal / watermark removal | TinyWow | **No** | Server GPU models. On-device SR models exist but are multi-hundred-MB and slow; watermark removal also has obvious misuse issues. Out of scope. |
| AI image / art generation | TinyWow | **No** | Server LLM/diffusion cost. |

### Video — an entire category we don't have

| Gap | Offered by | Feasible | Notes |
|---|---|---|---|
| Video→GIF | Rakko (in-browser), TinyWow | **Yes** | ffmpeg.wasm (~30 MB lazy download) or canvas+gif.js for short clips. Rakko proves the in-browser pattern in our own market. |
| Extract audio / MP4→MP3 | TinyWow, Converters | **Yes** | ffmpeg.wasm. |
| Trim video | TinyWow | **Yes** | ffmpeg.wasm stream-copy trim is fast. |
| Compress / resize video | TinyWow, Convertio | Hard | ffmpeg.wasm works but is slow on long files; needs honest time/size guidance. |
| GIF→MP4, WebM⇄MP4, MOV⇄MP4 | Rakko, TinyWow | **Yes** | Same ffmpeg.wasm core as above — one integration unlocks the matrix. |
| Mute video, add subtitles (burn-in) | TinyWow, Convertio | **Yes** | ffmpeg.wasm filters. |
| Video→text (transcribe a video file) | TinyWow | **Yes** | Extract audio (ffmpeg.wasm) → our existing on-device Whisper. Assembly of shipped parts. |
| YouTube / Instagram / TikTok downloaders | TinyWow | **No** | Server fetch + platform ToS problems. |
| YouTube transcript grabber | TinyWow | **No** | Requires fetching YouTube caption endpoints server-side (CORS/ToS). |

### Audio

| Gap | Offered by | Feasible | Notes |
|---|---|---|---|
| Audio format converter (MP3⇄WAV⇄M4A/OGG/FLAC) | Rakko, TinyWow, Converters | **Yes** | WAV via WebAudio; MP3 encode via lamejs; full matrix via the same ffmpeg.wasm as video. |
| Audio trimmer / cutter | Rakko | **Yes** | WebAudio decode + waveform UI; pairs with our recorder. |
| MP3→MP4 (audio + still image → video) | Rakko | **Yes** | ffmpeg.wasm. Niche but real creator demand. |

### Text

| Gap | Offered by | Feasible | Notes |
|---|---|---|---|
| Desu/masu ⇄ dearu style converter | onl.jp (510 users/mo) | **Yes** | Rule-based Japanese conjugation mapping; Japan-only but proven demand on the reference site. Effort is in the rule table, not tech. |
| Mojibake (文字化け) converter / restorer | Rakko | **Yes** | Encoding mis-decode simulation + repair (Shift_JIS/UTF-8/EUC-JP via TextDecoder labels). Very Japanese-developer. |
| Keyword frequency / density | Rakko (キーワード出現率) | **Yes** | Our text-counter counts characters/words but does no frequency ranking. SEO staple; small. |
| Strikethrough / decorated text generator | Rakko | **Yes** | Unicode combining characters; trivial. |
| Anagram generator | Rakko | **Yes** | Trivial for EN; Japanese kana anagram is a known party trick. |
| Lorem Ipsum / dummy text | TinyWow, 2on, digtools | **Yes** | Trivial; dev/design staple we somehow lack. |
| Calligraphy / font-preview text image | onl.jp (1,229/mo), Rakko (明朝体変換) | Hard | Needs bundled Japanese brush/mincho fonts (large, licensing-checked); system-font fallback degrades it. |
| AI writing suite (essay/paraphrase/grammar/humanizer/AI-detector, marketing generators) | TinyWow (~60 tools), Smallpdf/iLovePDF AI | **No** | All are LLM API products — per-call server cost breaks the ¥0 rule. Our on-device summarize is extractive by design and should not be marketed as equivalent. |

### Developer

| Gap | Offered by | Feasible | Notes |
|---|---|---|---|
| Unix timestamp converter | digtools, 2on, internettoolwizard-class sites | **Yes** | A dev staple conspicuously absent from our 21 dev tools. Trivial (Date + Intl). |
| Password generator (+ strength meter) | Rakko, RapidTables, digtools, ToolBox | **Yes** | See Generators — the single most widely offered tool we lack. |
| SQL formatter | Rakko | **Yes** | sql-formatter library; small. |
| Code beautifiers (HTML/CSS/JS format, XML format) | Rakko | **Yes** | We only *minify* JS/CSS. Beautify is the other half of the same workflow. XML formatting is a small addition to data-convert. |
| JSON→XML / CSV→SQL / CSV⇄Excel-file | TinyWow, digtools | **Yes** | Natural extensions of data-convert (Excel file output via SheetJS is the only heavier piece). |
| DNS lookup (DoH), domain→IP | Rakko | **Yes** | Cloudflare 1.1.1.1 DNS-over-HTTPS is a free public API — consistent with our existing api-runtime precedent (DOI lookup via Crossref). Not "on-device" strictly, but zero cost and no user data beyond the queried domain. |
| CIDR / subnet calculator | Rakko, calculator.net | **Yes** | Pure math; small. |
| Punycode converter | Rakko | **Yes** | Built on URL/IDNA primitives; small. |
| htpasswd generator | Rakko | **Yes** | bcrypt/ apr1 via small libs; niche but trivial-ish. |
| Webcam test / mic test / online mirror | RapidTables, digtools | **Yes** | getUserMedia previews; our camera-share exists but there is no simple "does my camera work" page. Small. |
| Screen recorder | RapidTables | **Yes** | getDisplayMedia + MediaRecorder; no server. Pairs with audio-recorder know-how. |
| Whois lookup | Rakko | Hard | No clean free CORS API; RDAP (rdap.org) works for many TLDs. Partial coverage risk. |
| SSL certificate checker / self-signed cert generator | Rakko | **No** / Hard | Live cert inspection needs server fetch (CORS). Generation is possible (forge libs) but niche. |
| PHP / MySQL syntax checkers | Rakko | **No** | Needs language runtimes server-side (or huge WASM builds). |

### Calculators

| Gap | Offered by | Feasible | Notes |
|---|---|---|---|
| General loan calculator (non-mortgage) | calculator.net | **Yes** | Our mortgage tool is property-flavored; a plain loan/payment calculator is the more common search. Small — same amortization core. |
| Fraction calculator | calculator.net, CalculatorSoup-class | **Yes** | School-math staple; small. |
| Ratio / proportion calculator | Rakko | **Yes** | Trivial math; Rakko lists it standalone. |
| Time arithmetic / duration calculator | Rakko (時間計算・時間換算) | **Yes** | Add/subtract hh:mm, duration between times. Fills a hole between our date tools and timers. |
| Salary / hourly-wage converter | calculator.net, ToolBox (手取り is JP-specific) | **Yes** | Country-neutral version is trivial; JP take-home pay needs current tax/social-insurance tables (public rules, but annual maintenance). |
| Inflation calculator | calculator.net | **Yes** (math) | Needs CPI series for realism — a dated, sourced table fits our api-cost pattern; without data it's just compound math. Medium priority. |
| Pregnancy / due-date calculator | calculator.net | **Yes** | Date math (Naegele). Fits health-calculators' adults-only framing with the usual "reference only" labeling. |
| JP-specific: 新NISA projection, ふるさと納税 limit, Mercari profit | ToolBox | **Yes** | Public JP tax rules; NISA overlaps our compound/FIRE tools. Maintenance note: rules change yearly. |
| Currency converter (live rates) | calculator.net, Converters | **No** (live form) | Live FX needs a rate API. A dated-table version (ECB reference rates via free frankfurter API, date displayed) matches our api-cost precedent — possible, but must never present stale rates as live. |
| Construction / concrete etc. | calculator.net | **Yes** | Niche long tail; skip unless demand appears. |

### Time / generators / other

| Gap | Offered by | Feasible | Notes |
|---|---|---|---|
| Password generator | Rakko, RapidTables, digtools, ToolBox | **Yes** | **The standout gap.** Offered by nearly every generalist competitor; we have UUID and hash tools but nothing for the most common generator need. WebCrypto randomness; trivial effort. |
| Alarm clock (time-of-day alarm) | RapidTables | **Yes** | Our timers count down; an "alarm at 07:00" mode is a small addition to clock/timer. |
| Shareable countdown-to-date | Rakko | **Yes** | Countdown page with the target in the URL (Rakko supports URL share/embed). Small; pairs with our schedule tool. |
| World clock (multi-city board) | Rakko | **Yes** | timezone-converter converts; a live multi-city board is a different, popular view. Small (Intl time zones). |
| Hanko (判子) maker | onl.jp (9,379/mo) | **Yes** | Canvas-rendered seal (round/square, name text in seal script style). Japan-specific, proven demand on the reference site, zero tech risk. Font choice is the only care point. |
| Bingo machine | Rakko | **Yes** | Small; streaming/party demand in JP. Could fold into random tools. |
| Amidakuji (ghost leg) | Rakko | **Yes** | Small-medium canvas; very JP group-decision staple next to our team-splitter. |
| Chart makers (bar/line/pie/scatter from pasted data) | RapidTables | **Yes** | SVG/canvas rendering from a table input; medium. Our function-graph plots formulas, not data. |
| CPS / click-speed test | RapidTables, Rakko | **Yes** | Trivial extension of counter; gaming-culture demand. |
| Screen recorder | RapidTables | **Yes** | Listed under Dev above. |
| Trading-card maker | onl.jp (600/mo) | **Yes** | Canvas composite (photo + frame + stats). Fun, small-medium; low strategic value. |
| Username generator | Rakko | **Yes** | Trivial wordlist combinator. Low priority. |
| E-invoice / invoice PDF generator | PDF24 | **Yes** | See PDF section. Business users; medium. |
| Battery manager, flashlight | RapidTables | **Yes** | Trivial APIs; negligible demand. Skip. |

### Explicitly NOT pursuable (summary)

- **Licensed / live data**: stock, FX and crypto charts; real-estate price
  lookups; live-stream directories; trend keywords; live FX rates. (Four of
  these are already BLOCKED in our registry for exactly this reason.)
- **Server GPU / LLM**: AI writing suites, chat-with-PDF, AI summarizers,
  image generation, upscale, colorize, object removal, watermark removal.
- **Server rendering / fetching**: Office→PDF and faithful PDF→Office,
  URL→PDF, web screenshots of arbitrary URLs, social-media downloaders,
  YouTube transcripts.
- **Account-based services**: e-signature request workflows, cloud storage
  integrations, team/business plans.
- **Specialized engines**: PDF encryption/decryption, PDF/A conformance,
  PDF repair, existing-text PDF editing, PHP/MySQL runtime checkers,
  live SSL inspection.

## 4. Our differentiators (verified against the inventories above)

1. **Executable cross-tool Workspace, free.** Our Workspace chains tools
   (e.g. PDF→images→OCR→summarize→memo) through the shared engine and runs
   them in the browser. The nearest competitor equivalent — iLovePDF
   Workflows — is a Premium (paid) feature. TinyWow/PDF suites only chain
   inside their server pipelines.
2. **No accounts, no task caps, no watermarks.** Smallpdf free ≈2 tasks/day;
   Sejda 3 tasks/hour; CloudConvert ≈10–25 conversions/day; Convertio
   ~10/day with 100 MB caps. Yunedia has no counter at all.
3. **Files never leave the device.** The PDF/converter majors process on
   their servers (Sejda says so on its homepage; Smallpdf reviews note the
   same). Our PDF, image, OCR, transcription and AI tools run locally;
   the only server-held data is in the explicitly-shared features
   (schedule/chat rooms with TTLs).
4. **12 languages including Arabic (RTL), fully localized tools** — not
   just a translated landing page. calculator.net and RapidTables are
   English-only; onl.jp and Rakko are Japanese-only; Convertio's 15+
   languages are the exception, and it is a single-purpose converter.
5. **State persistence as a default.** Memos, flashcards (with SRS),
   closet, assets, timers and tool inputs survive reloads via versioned
   on-device storage. Competitor tools are overwhelmingly one-shot:
   upload → process → download → gone.
6. **Offline after first load.** Service workers cover 6 of our apps
   (time, calc, qr-text, notes, study, visual). None of the surveyed web
   competitors offer offline web use (PDF24/Sejda push a paid desktop app
   for that instead).
7. **Privacy dashboard with measured storage inventory** (/privacy-data/):
   users can inspect and delete exactly what is stored per origin. No
   surveyed competitor exposes anything comparable; most run ad/analytics
   stacks (calculator.net and RapidTables carry AdSense; we ship with ads
   disabled and no trackers).
8. **Breadth in one account-free site.** Competitors are deep in one
   vertical (PDF, conversion, calculators). Our 124 tools span all of
   those plus sensors (compass, dB, step estimate), WebRTC sharing and
   on-device AI — categories none of the surveyed generalists combine.
9. **On-device AI as a category**: token counter with real tokenizers,
   dated-price API cost calculator, VRAM calculator, on-device Whisper
   transcription and semantic search. TinyWow's AI is server LLM writing
   (a different product); no surveyed competitor offers local-model tools.

## 5. Top-10 additions (prioritized)

Effort: S ≈ one small tool/panel, M ≈ a new tool with real UI or a WASM
dependency, L ≈ new subsystem.

| # | Addition | Effort | Why this rank |
|---|---|---|---|
| 1 | **Password generator + strength meter** | S | Offered by Rakko, RapidTables, digtools and ToolBox; the most common generator need; we inexplicably lack it. WebCrypto, one panel next to UUID/hash. |
| 2 | **PDF finishing trio: page numbers, watermark, header/footer** | S | Present in every PDF suite and Rakko; pure pdf-lib overlays on the existing pdf-tools; completes the document-finishing workflow our merge/split starts. |
| 3 | **HEIC→JPG/PNG converter** | M | The one image format our tools can't open that ordinary users constantly hit (iPhone photos). libheif WASM is proven; folds into image-tools. |
| 4 | **Searchable PDF (OCR→text layer)** | M | iLovePDF/PDF24 headline feature assembled entirely from steps we already ship in the engine (PDF→images, OCR, PDF rebuild). High perceived value, near-zero new tech risk. |
| 5 | **Compress PDF (honest, DPI-labeled)** | M | The flagship PDF task everywhere. Our version must label the rasterization tradeoff plainly — that honesty is itself a differentiator vs "lossless" marketing. Ranked below #4 only because of the fidelity caveat. |
| 6 | **Unix timestamp converter** | S | Dev staple on every dev-tool collection surveyed; absent from our 21 dev tools. Minutes of math, permanent utility. |
| 7 | **Video toolkit core: video→GIF + extract audio + trim (ffmpeg.wasm)** | L | Opens the only major category we score ○ on. One lazy-loaded WASM core unlocks Rakko/TinyWow's most-used video tools and feeds video→text via our Whisper. |
| 8 | **Edit PDF overlay + Sign PDF** | M | The PDF suites' most-demoed features. Overlay text/images/shapes and drawn-signature placement are pdf-lib-feasible today; clearly label that existing-text editing is not included. |
| 9 | **Favicon & app-icon generator** | S | Rakko and ToolBox both list it; our audience builds websites (the operator included). Canvas multi-size + ICO export, tiny effort. |
| 10 | **General loan calculator + fraction calculator** (one calc pack) | S | calculator.net's two most-linked basics that our finance set skips (we jump straight to mortgages). Same amortization core + school-math fractions. |

Honorable mentions (all S unless noted): hanko maker (proven 9,379/mo on
onl.jp; JP-only), desu/masu converter (M, JP), DNS-over-HTTPS lookup,
subnet calculator, SQL formatter + code beautifiers pack, Lorem Ipsum,
keyword frequency in text-counter, alarm-clock mode, world-clock board,
screen recorder (M), meme generator, EXIF viewer, audio trimmer,
bingo/amidakuji for the JP random shelf, invoice PDF generator (M).

## 6. Sources & confidence

Fetched in full (2026-11-16):
- https://onl.jp/ (72 tools + official monthly user counts)
- https://www.ilovepdf.com/ (31 tools + Workflows/Premium positioning)
- https://tinywow.com/tools (~190 entries read of a 500+ line index)
- https://www.rapidtables.com/tools/ (40 tools)
- https://rakko.tools/ (228 tools, all categories)
- https://www.calculator.net/ (homepage claim of ~200 calculators;
  category detail via search, not a full enumeration)

Partial / search-based:
- https://tools.pdf24.org/en/all-tools — JS-rendered; categories only.
  Tool groups supplemented from the official https://help.pdf24.org/en/pdf24-help-guides/
- Smallpdf — tool list and free-tier limits from its Chrome Web Store
  listing and 2026 reviews (toolfinder.online, ai-tools-hq.com); its own
  index was not fetched.
- Sejda — https://www.sejda.com/ homepage extract via search + AnyGen's
  feature/limits write-up (anygen.io).
- CloudConvert — format counts via https://aijet.cc/item/cloudconvert
  summarizing cloudconvert.com/formats.
- Convertio — format/combination counts via
  https://converthub.com/blog/best-file-conversion-tools.
- Online-Convert — category-level only via
  https://thinkmobiles.com/blog/best-online-video-converters/; its index
  pages were not fetched, so no per-tool claims are made for it.
- ToolBox — category and sample tools from the search extract of
  https://www.toolboxjp.com/tools; full 118-tool list not enumerated.
- calculator.net category composition cross-checked at
  https://www.miryori.org/guides/calculator-net-alternatives (2026-11-09).
