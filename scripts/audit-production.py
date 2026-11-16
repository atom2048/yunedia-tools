#!/usr/bin/env python3
"""Production audit (curl-based): fetch every published sitemap, then check
every English URL plus samples of locale URLs for status/title/canonical/hreflang
and the six required security headers (red-team finding C1)."""
import re, subprocess, concurrent.futures, json

SITEMAPS = ["tools","clock","memo","qr","calc","dev","pdf","color","study","random","audio","finance","ai","schedule","file","map","video"]

# First DNS label -> owning app (multi-subdomain apps serve one build).
SUBDOMAIN_APP = {
    "tools": "portal",
    "clock": "time", "timer": "time", "stopwatch": "time", "calendar": "time",
    "memo": "notes", "list": "notes", "count": "notes",
    "qr": "qr-text", "text": "qr-text", "translate": "qr-text",
    "calc": "calc",
    "speed": "dev", "seo": "dev", "dev": "dev",
    "pdf": "media", "image": "media", "closet": "media",
    "color": "visual", "paint": "visual",
    "study": "study",
    "random": "fun", "games": "fun", "fortune": "fun",
    "audio": "sensors", "sound": "sensors", "compass": "sensors",
    "measure": "sensors", "steps": "sensors", "score": "sensors",
    "vision": "sensors", "health": "sensors",
    "finance": "finance", "ai": "ai", "schedule": "schedule",
    "file": "share", "chat": "share", "camera": "share", "location": "share",
    "map": "map",
    "video": "video",
}
# Apps whose connect-src may keep the bare https: scheme (Q3 profiles).
BROAD_CONNECT_APPS = {"portal", "ai", "qr-text", "dev"}

def curl(url, timeout=30):
    try:
        out = subprocess.run(["curl","-s","-L","-m",str(timeout),"-w","\n%{http_code}",url],
                             capture_output=True, text=True, timeout=timeout+10)
        body, _, code = out.stdout.rpartition("\n")
        return int(code or 0), body
    except Exception:
        return -1, ""

# Security headers required on every page (red-team finding C1: production
# once served none of them). Asserted on every checked page so the platform
# cannot silently regress to header-less responses again.
REQUIRED_HEADERS = ["content-security-policy", "strict-transport-security",
                    "x-content-type-options", "referrer-policy",
                    "x-frame-options", "permissions-policy"]

def curl_headers(url, timeout=30):
    try:
        out = subprocess.run(["curl","-s","-I","-L","-m",str(timeout),url],
                             capture_output=True, text=True, timeout=timeout+10)
        # With -L the header block repeats per redirect; keep the last one.
        blocks = [b for b in out.stdout.split("\r\n\r\n") if b.strip()]
        last = blocks[-1] if blocks else ""
        headers = {}
        for line in last.splitlines()[1:]:
            if ":" in line:
                k, _, v = line.partition(":")
                headers[k.strip().lower()] = v.strip()
        return headers
    except Exception:
        return {}

urls, seen = [], set()
for sub in SITEMAPS:
    st, body = curl(f"https://{sub}.yunedia.com/sitemap.xml")
    locs = re.findall(r"<loc>([^<]+)</loc>", body)
    new = [u for u in locs if u not in seen]
    seen.update(new); urls.extend(new)
    print(f"sitemap {sub}: {st}, {len(locs)} urls ({len(new)} new)", flush=True)

en_urls = [u for u in urls if not re.search(r"\.com/(ja|es|fr|de|pt-BR|ko|zh-Hans|zh-Hant|hi|ar|id)(/|$)", u)]
locale_sample = [u for u in urls if re.search(r"\.com/(es|ar|ko|de)(/|$)", u)][::5]
print(f"total published URLs: {len(urls)}; checking {len(en_urls)} en + {len(locale_sample)} locale samples", flush=True)

def check(u):
    st, body = curl(u)
    issues = []
    if st != 200: issues.append(f"HTTP {st}")
    if "<title>" not in body: issues.append("no title")
    if 'rel="canonical"' not in body: issues.append("no canonical")
    n = body.count("hreflang=")
    if n < 12: issues.append(f"hreflang x{n}")
    # Asset check (regression guard for the 2026-11-16 incident, where the
    # host-routing worker prefixed /_astro/* paths and every multi-subdomain
    # app served unstyled, non-interactive pages on its custom domains):
    # the page's own stylesheet must load from the page's origin.
    m = re.search(r'href="(/_astro/[^"]+\.css)"', body)
    if not m:
        issues.append("no css link")
    else:
        from urllib.parse import urlparse
        origin = f"{urlparse(u).scheme}://{urlparse(u).netloc}"
        ast, _ = curl(origin + m.group(1))
        if ast != 200: issues.append(f"css asset HTTP {ast}")
    # Security header check (red-team finding C1): all six headers must be
    # present on every sampled page; the CSP must keep frame-ancestors and
    # X-Content-Type-Options must be exactly nosniff.
    headers = curl_headers(u)
    for h in REQUIRED_HEADERS:
        if h not in headers: issues.append(f"missing header {h}")
    csp = headers.get("content-security-policy", "")
    if csp and "frame-ancestors" not in csp: issues.append("csp lacks frame-ancestors")
    xcto = headers.get("x-content-type-options")
    if xcto is not None and xcto.lower() != "nosniff": issues.append(f"x-content-type-options={xcto}")
    # CSP effectiveness assertions (Phase Q3, docs/security-audit-q3.md):
    # script-src must be hash-based (no 'unsafe-inline'), frame-src must
    # be explicit, and a bare https:/wss: connect-src is allowed only on
    # the apps whose tools fetch arbitrary or CDN-redirected URLs by
    # design (portal, ai, qr-text, dev). The share app must keep the
    # OpenStreetMap embed origin in frame-src (location sharing).
    if csp:
        directives = {}
        for part in csp.split(";"):
            tokens = part.strip().split()
            if tokens: directives[tokens[0]] = tokens[1:]
        script_src = directives.get("script-src", [])
        if "'unsafe-inline'" in script_src: issues.append("csp script-src has unsafe-inline")
        if "frame-src" not in directives: issues.append("csp lacks frame-src")
        from urllib.parse import urlparse as _up
        label = _up(u).hostname.split(".")[0]
        app = SUBDOMAIN_APP.get(label, label)
        connect_src = directives.get("connect-src", [])
        if app not in BROAD_CONNECT_APPS and ("https:" in connect_src or "wss:" in connect_src):
            issues.append(f"csp connect-src too broad for app {app}")
        if app == "share" and "https://www.openstreetmap.org" not in directives.get("frame-src", []):
            issues.append("csp frame-src lacks openstreetmap embed (share)")
    return u, issues

bad = []
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
    for u, issues in ex.map(check, en_urls + locale_sample):
        if issues: bad.append((u, issues))
print(f"\nchecked {len(en_urls)+len(locale_sample)} pages; problems: {len(bad)}")
for u, i in bad[:40]: print(" ", u, i)
json.dump({"total": len(urls), "en": len(en_urls), "checked": len(en_urls)+len(locale_sample), "bad": bad}, open("/tmp/prod-audit.json","w"))
