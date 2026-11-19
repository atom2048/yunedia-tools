#!/usr/bin/env python3
"""SEO census: full-coverage structural check of every published URL.

Where audit-production.py samples production pages and
check-all-urls.py verifies that every sitemap URL answers 200, this
script checks the *content structure* of all 3,588 published URLs:
title / meta description presence, length and per-locale duplicates,
canonical correctness, hreflang completeness and reciprocity,
robots noindex leakage into the sitemap, JSON-LD coverage, H1 count,
and internal-link reachability (orphan detection) from <main>
content links.

It runs against the local dists (apps/*/dist), which are what
production serves (Workers Static Assets direct upload; the
post-deploy production audits verify dist == production). Each dist
HTML file is mapped to its URL through its own canonical link, so
the mapping cannot drift from what the page declares. The URL list
itself is fetched from the production sitemaps (the same list
check-all-urls.py uses), so "published" always means the live
sitemap set.

Results are written as JSON to /tmp/seo-census.json (path
overridable via SEO_CENSUS_JSON) and a summary is printed. Exit
code is 1 when any hard problem is found (missing page, canonical
mismatch, broken hreflang, noindex in sitemap, missing title or
description). Length bands and duplicates are reported as data,
not failures: whether a long title is a defect is an editorial
call, recorded in docs/growth/INDEXING_AUDIT.md.
"""
import json
import os
import re
import subprocess
import sys
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import urljoin

ROOT = Path(__file__).resolve().parent.parent
SITEMAPS = ["tools", "clock", "memo", "qr", "calc", "dev", "pdf", "color",
            "study", "random", "audio", "finance", "ai", "schedule", "file",
            "map", "video"]
LOCALES = ["en", "ja", "es", "fr", "de", "pt-BR", "ko", "zh-Hans",
           "zh-Hant", "hi", "ar", "id"]
LOCALE_TAGS = {"en": "en-US", "ja": "ja-JP", "es": "es-ES", "fr": "fr-FR",
               "de": "de-DE", "pt-BR": "pt-BR", "ko": "ko-KR",
               "zh-Hans": "zh-CN", "zh-Hant": "zh-TW", "hi": "hi-IN",
               "ar": "ar", "id": "id-ID"}
JSON_OUT = os.environ.get("SEO_CENSUS_JSON", "/tmp/seo-census.json")
UA = "yunedia-tools-link-check/1.0"


def fetch_sitemap_urls():
    urls = []
    for name in SITEMAPS:
        out = subprocess.run(
            ["curl", "-s", "-m", "30", "-A", UA,
             f"https://{name}.yunedia.com/sitemap.xml"],
            capture_output=True, text=True, timeout=40)
        urls += re.findall(r"<loc>([^<]+)</loc>", out.stdout)
    return sorted(set(urls))


def locale_of(url):
    path = url.split(".yunedia.com", 1)[1]
    seg = [s for s in path.split("/") if s]
    return seg[0] if seg and seg[0] in LOCALES[1:] else "en"


def with_locale(url, locale):
    """Return the same page's URL in another locale."""
    host, _, path = url.partition(".yunedia.com")
    segs = [s for s in path.split("/") if s]
    if segs and segs[0] in LOCALES[1:]:
        segs = segs[1:]
    if locale != "en":
        segs = [locale] + segs
    tail = "/".join(segs)
    return f"{host}.yunedia.com/" + (f"{tail}/" if tail else "")


RE_CANONICAL = re.compile(r'<link rel="canonical" href="([^"]+)"')
RE_TITLE = re.compile(r"<title>(.*?)</title>", re.S)
RE_DESC = re.compile(r'<meta name="description" content="([^"]*)"')
RE_ROBOTS = re.compile(r'<meta name="robots" content="([^"]*)"')
RE_ALT = re.compile(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"')
RE_JSONLD = re.compile(
    r'<script type="application/ld\+json">(.*?)</script>', re.S)
RE_H1 = re.compile(r"<h1[\s>]")
RE_MAIN = re.compile(r"<main[^>]*>(.*)</main>", re.S)
RE_A = re.compile(r'<a [^>]*?href="([^"]+)"')


def parse_page(html):
    title_m = RE_TITLE.search(html)
    desc_m = RE_DESC.search(html)
    robots_m = RE_ROBOTS.search(html)
    ld_types = []
    for block in RE_JSONLD.findall(html):
        try:
            data = json.loads(block)
            for entry in (data if isinstance(data, list) else [data]):
                if isinstance(entry, dict) and "@type" in entry:
                    ld_types.append(entry["@type"])
        except Exception:
            ld_types.append("__UNPARSEABLE__")
    main_m = RE_MAIN.search(html)
    links = RE_A.findall(main_m.group(1)) if main_m else []
    return {
        "title": title_m.group(1).strip() if title_m else None,
        "description": desc_m.group(1) if desc_m else None,
        "robots": robots_m.group(1) if robots_m else None,
        "alternates": dict(RE_ALT.findall(html)),
        "ld_types": ld_types,
        "h1": len(RE_H1.findall(html)),
        "main_links": links,
    }


def main():
    urls = fetch_sitemap_urls()
    url_set = set(urls)
    print(f"sitemap URLs: {len(urls)}")

    # Map canonical URL -> dist file via each file's own canonical.
    file_of = {}
    dist_pages = {}  # canonical -> parsed page (all dist pages)
    for dist in sorted(ROOT.glob("apps/*/dist")):
        for f in dist.rglob("*.html"):
            html = f.read_text(encoding="utf-8", errors="replace")
            m = RE_CANONICAL.search(html)
            if not m:
                continue
            canon = m.group(1)
            file_of[canon] = str(f.relative_to(ROOT))
            dist_pages[canon] = parse_page(html)
    print(f"dist pages with canonical: {len(dist_pages)}")

    problems = defaultdict(list)
    stats = {
        "title_len": Counter(), "desc_len": Counter(),
        "ld_pages": 0, "ld_types": Counter(), "h1_counts": Counter(),
    }
    titles_by_locale = defaultdict(Counter)
    descs_by_locale = defaultdict(Counter)
    inbound = Counter()
    expected_alt_tags = {LOCALE_TAGS[l] for l in LOCALES} | {"x-default"}

    for url in urls:
        page = dist_pages.get(url)
        if page is None:
            problems["sitemap_url_without_dist_page"].append(url)
            continue
        loc = locale_of(url)
        t, d = page["title"], page["description"]
        if not t:
            problems["missing_title"].append(url)
        if not d:
            problems["missing_description"].append(url)
        if t:
            titles_by_locale[loc][t] += 1
            stats["title_len"][min(len(t) // 10 * 10, 100)] += 1
        if d:
            descs_by_locale[loc][d] += 1
            stats["desc_len"][min(len(d) // 20 * 20, 200)] += 1
        if page["robots"] and "noindex" in page["robots"]:
            problems["noindex_in_sitemap"].append(url)
        # hreflang: complete set, every target published, targets exact.
        alts = page["alternates"]
        if set(alts) != expected_alt_tags:
            problems["hreflang_set_incomplete"].append(
                f"{url} :: got {sorted(alts)}")
        else:
            for l in LOCALES:
                want = with_locale(url, l)
                if alts.get(LOCALE_TAGS[l]) != want:
                    problems["hreflang_target_mismatch"].append(
                        f"{url} :: {l} -> {alts.get(LOCALE_TAGS[l])} "
                        f"(want {want})")
                elif want not in url_set:
                    problems["hreflang_target_not_in_sitemap"].append(
                        f"{url} :: {want}")
            if alts.get("x-default") != with_locale(url, "en"):
                problems["hreflang_xdefault_mismatch"].append(url)
        if page["ld_types"]:
            stats["ld_pages"] += 1
            stats["ld_types"].update(page["ld_types"])
        stats["h1_counts"][page["h1"]] += 1
        if page["h1"] != 1:
            problems["h1_not_exactly_one"].append(f"{url} :: {page['h1']}")
        for href in page["main_links"]:
            target = urljoin(url, href).split("#")[0]
            if not target.endswith("/"):
                target += "/"
            if target in url_set and target != url:
                inbound[target] += 1

    for loc, counter in titles_by_locale.items():
        for title, n in counter.items():
            if n > 1:
                problems["duplicate_title_same_locale"].append(
                    f"[{loc}] x{n} :: {title}")
    for loc, counter in descs_by_locale.items():
        for desc, n in counter.items():
            if n > 1:
                problems["duplicate_description_same_locale"].append(
                    f"[{loc}] x{n} :: {desc[:80]}")

    orphans = [u for u in urls if inbound[u] == 0]
    problems["orphan_no_main_inbound"] = orphans
    not_in_sitemap = sorted(set(dist_pages) - url_set)

    report = {
        "url_count": len(urls),
        "dist_page_count": len(dist_pages),
        "problems": {k: v for k, v in problems.items()},
        "problem_counts": {k: len(v) for k, v in problems.items()},
        "title_len_hist": {str(k): v for k, v in
                           sorted(stats["title_len"].items())},
        "desc_len_hist": {str(k): v for k, v in
                          sorted(stats["desc_len"].items())},
        "ld_pages": stats["ld_pages"],
        "ld_types": dict(stats["ld_types"]),
        "h1_counts": {str(k): v for k, v in stats["h1_counts"].items()},
        "inbound_hist": dict(Counter(
            min(inbound[u], 10) for u in urls)),
        "dist_pages_not_in_sitemap": not_in_sitemap,
    }
    Path(JSON_OUT).write_text(json.dumps(report, ensure_ascii=False,
                                         indent=1), encoding="utf-8")
    print(json.dumps({k: report[k] for k in
                      ("url_count", "dist_page_count", "problem_counts",
                       "title_len_hist", "desc_len_hist", "ld_pages",
                       "ld_types", "h1_counts", "inbound_hist")},
                     ensure_ascii=False, indent=1))
    print(f"dist pages not in sitemap: {len(not_in_sitemap)}")
    print(f"full report: {JSON_OUT}")
    hard = [k for k in problems if k not in (
        "duplicate_title_same_locale", "duplicate_description_same_locale",
        "orphan_no_main_inbound")]
    return 1 if any(problems[k] for k in hard) else 0


if __name__ == "__main__":
    sys.exit(main())
