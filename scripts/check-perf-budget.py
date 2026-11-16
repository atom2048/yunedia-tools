#!/usr/bin/env python3
"""性能リグレッションガード: ビルド成果物 (dist) の2指標が予算内に収まって
いるかを検査し、超過したら終了コード 1 で失敗する。

根拠 (docs/PERFORMANCE.md の 2026-11-16 ベースライン計測に基づく):

1. ポータルホーム HTML (apps/portal/dist/index.html の raw バイト数)
   - 悪化時実測: 927,373 B。原因は ToolSearch / HomePersonal の island
     props に 124 ツール x 12 言語の全データを二重に埋め込んでいたこと。
   - 修正後実測: 57,404 B (検索データは /search-index.json の遅延取得に統一)。
   - 予算 150,000 B: 修正後の約 2.6 倍。コンテンツ追加の余地を残しつつ、
     props 埋め込み型の再発 (数百 KB 級) は確実に検出できる水準。

2. トークンカウンターページの初期 JS (apps/ai/dist/token-counter/index.html
   が component-url / renderer-url で直接参照するチャンクと、その静的
   import の推移的閉包の合計 raw バイト数。PERFORMANCE.md §4 の計測方式と
   同一。動的 import() は初回表示に含まれないため数えない)
   - 悪化時実測: 3,141 KiB。原因は gpt-tokenizer の cl100k_base と
     o200k_base の両エンコーディングを静的 import していたこと。
   - 修正後実測: 232,638 B (選択中エンコーディングのみ動的 import)。
   - 予算 400,000 B: 修正後の約 1.7 倍。React ランタイム (約 211 KiB) を
     含む初期 JS の通常変動を許容しつつ、エンコーディング再混入
     (単体で 950 KiB〜2 MiB 級) は確実に検出できる水準。

使い方: pnpm install 後、portal と ai をビルドしてから実行する。
  pnpm --filter @yunedia/app-portal --filter @yunedia/app-ai build
  python3 scripts/check-perf-budget.py
"""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

PORTAL_HTML = os.path.join(ROOT, "apps/portal/dist/index.html")
PORTAL_BUDGET = 150_000

AI_DIST = os.path.join(ROOT, "apps/ai/dist")
TOKEN_COUNTER_HTML = os.path.join(AI_DIST, "token-counter/index.html")
TOKEN_COUNTER_BUDGET = 400_000

# 静的 import の参照: `... from "./x.js"` と裸の `import "./x.js"`。
# 動的 import("./x.js") は `import(` の形になるため一致しない。
STATIC_IMPORT_RE = re.compile(r"""(?:from\s*|import\s*)["'](\.[^"']+)["']""")
ISLAND_REF_RE = re.compile(r"""(?:component-url|renderer-url)="([^"]+)""")


def measure_portal_html():
    if not os.path.isfile(PORTAL_HTML):
        sys.exit(f"ERROR: {PORTAL_HTML} not found; build the portal app first")
    return os.path.getsize(PORTAL_HTML)


def measure_token_counter_js():
    if not os.path.isfile(TOKEN_COUNTER_HTML):
        sys.exit(f"ERROR: {TOKEN_COUNTER_HTML} not found; build the ai app first")
    with open(TOKEN_COUNTER_HTML, encoding="utf-8") as f:
        html = f.read()
    refs = set(ISLAND_REF_RE.findall(html))
    refs.update(re.findall(r'<script[^>]+src="([^"]+\.js)"', html))
    refs.update(re.findall(r'rel="modulepreload"[^>]+href="([^"]+\.js)"', html))
    if not refs:
        sys.exit("ERROR: no JS references found in token-counter/index.html")

    # サイト絶対パス (/_astro/x.js) を dist 内のファイルへ解決し、
    # 静的 import を推移的に辿って一意なファイル集合の合計を取る。
    files, queue = set(), []
    for ref in refs:
        path = os.path.normpath(os.path.join(AI_DIST, ref.lstrip("/")))
        if os.path.isfile(path):
            queue.append(path)
    while queue:
        path = queue.pop()
        if path in files:
            continue
        files.add(path)
        with open(path, encoding="utf-8", errors="replace") as f:
            code = f.read()
        for rel in STATIC_IMPORT_RE.findall(code):
            nxt = os.path.normpath(os.path.join(os.path.dirname(path), rel))
            if os.path.isfile(nxt) and nxt not in files:
                queue.append(nxt)
    return sum(os.path.getsize(p) for p in files), len(files)


# ---------------------------------------------------------------------------
# Phase J1 (2.0): per-app initial-JS budgets.
#
# For every app, the initial JS of each English page (the app root page
# plus one directory per tool/subdomain page, locale directories
# excluded) is measured with the same method as the token counter
# (island refs + static-import closure; dynamic imports excluded), and
# the app's maximum must stay within its budget. Baselines were
# measured on the 2026-11-16 dist builds; each budget is the measured
# maximum x 1.25 rounded up to 10,000 B, so normal feature work fits
# but a heavy static dependency landing on a page trips the guard.
# Known heavy pages at baseline: portal /workspace/ 596,899 B (the
# Workflow Studio), qr-text /text/ 588,379 B, dev /json/ 593,038 B,
# study /latex/ 494,204 B (KaTeX). Reducing them is welcome; raising a
# budget requires a PERFORMANCE.md note.
APP_BUDGETS = {
    "portal": 750_000,
    "time": 310_000,
    "notes": 400_000,
    "qr-text": 740_000,
    "calc": 370_000,
    "dev": 750_000,
    "media": 380_000,
    "visual": 340_000,
    "study": 620_000,
    "fun": 310_000,
    "sensors": 340_000,
    "finance": 330_000,
    "ai": 330_000,
    "schedule": 320_000,
    "share": 380_000,
    "map": 320_000,
    "video": 360_000,
}
LOCALE_DIRS = {"es", "ja", "fr", "de", "pt-BR", "ko", "zh-Hans", "zh-Hant", "hi", "ar", "id"}


def measure_initial_js(dist, html_path):
    with open(html_path, encoding="utf-8", errors="replace") as f:
        html = f.read()
    refs = set(ISLAND_REF_RE.findall(html))
    refs.update(re.findall(r'<script[^>]+src="([^"]+\.js)"', html))
    refs.update(re.findall(r'rel="modulepreload"[^>]+href="([^"]+\.js)"', html))
    files, queue = set(), []
    for ref in refs:
        path = os.path.normpath(os.path.join(dist, ref.lstrip("/")))
        if os.path.isfile(path):
            queue.append(path)
    while queue:
        path = queue.pop()
        if path in files:
            continue
        files.add(path)
        with open(path, encoding="utf-8", errors="replace") as f:
            code = f.read()
        for rel in STATIC_IMPORT_RE.findall(code):
            nxt = os.path.normpath(os.path.join(os.path.dirname(path), rel))
            if os.path.isfile(nxt) and nxt not in files:
                queue.append(nxt)
    return sum(os.path.getsize(p) for p in files)


def measure_app_max(app):
    dist = os.path.join(ROOT, "apps", app, "dist")
    if not os.path.isdir(dist):
        return None, None
    pages = []
    root_html = os.path.join(dist, "index.html")
    if os.path.isfile(root_html):
        pages.append(("/", root_html))
    for entry in sorted(os.listdir(dist)):
        if entry in LOCALE_DIRS:
            continue
        hp = os.path.join(dist, entry, "index.html")
        if os.path.isfile(hp):
            pages.append((f"/{entry}/", hp))
    worst, worst_page = 0, ""
    for name, hp in pages:
        value = measure_initial_js(dist, hp)
        if value > worst:
            worst, worst_page = value, name
    return worst, worst_page


def main():
    failures = []

    portal = measure_portal_html()
    status = "OK" if portal <= PORTAL_BUDGET else "OVER BUDGET"
    print(f"portal home HTML: {portal:,} B (budget {PORTAL_BUDGET:,} B) -> {status}")
    if portal > PORTAL_BUDGET:
        failures.append("portal home HTML")

    total, nfiles = measure_token_counter_js()
    status = "OK" if total <= TOKEN_COUNTER_BUDGET else "OVER BUDGET"
    print(f"token-counter initial JS: {total:,} B across {nfiles} chunks "
          f"(budget {TOKEN_COUNTER_BUDGET:,} B) -> {status}")
    if total > TOKEN_COUNTER_BUDGET:
        failures.append("token-counter initial JS")

    for app, budget in APP_BUDGETS.items():
        worst, page = measure_app_max(app)
        if worst is None:
            print(f"{app}: dist missing -> SKIP")
            continue
        status = "OK" if worst <= budget else "OVER BUDGET"
        print(f"{app} max initial JS: {worst:,} B at {page} (budget {budget:,} B) -> {status}")
        if worst > budget:
            failures.append(f"{app} initial JS")

    if failures:
        print(f"\nFAIL: over budget: {', '.join(failures)}")
        return 1
    print("\nPASS: all performance budgets satisfied")
    return 0


if __name__ == "__main__":
    sys.exit(main())
