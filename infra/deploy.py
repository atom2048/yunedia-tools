#!/usr/bin/env python3
"""Deploy a Yunedia Tools app to Cloudflare Workers Static Assets via the API.

Implements the Workers Static Assets Direct Upload flow
(developers.cloudflare.com/workers/static-assets/direct-upload):

  1. POST /accounts/<id>/workers/scripts/<name>/assets-upload-session
     with a manifest {"/path": {hash, size}} where
     hash = sha256(base64(content) + extension).hexdigest()[:32]
  2. POST /accounts/<id>/workers/assets/upload?base64=true per bucket,
     authenticated with the session JWT, multipart parts named by hash
  3. PUT  /accounts/<id>/workers/scripts/<name> with metadata carrying the
     completion JWT and a generated host-routing module
  4. POST /accounts/<id>/workers/scripts/<name>/subdomain {enabled: true}

The API token is never read here. Requests that need it carry a surrogate
placed by dynamic_credentials (custom.cloudflare connection). The upload
JWTs are short-lived Cloudflare-issued tokens handled in memory only.

Usage:
  deploy.py --name yunedia-tools-time --dist apps/time/dist \
      --prefixes clock,timer,stopwatch,calendar
  deploy.py --name yunedia-tools-portal --dist apps/portal/dist

Staging (--staging): the same dist, routing module and headers are
deployed to a separate script named <name>-staging and only its
workers.dev subdomain is enabled. No custom domain is attached and
the production script is never touched, so a staging deploy is not
visible on any production hostname. Flow: staging deploy -> smoke
(scripts/smoke-staging.mjs) -> production deploy -> production audit.
"""
import argparse
import base64
import hashlib
import json
import mimetypes
import os
import re
import secrets
import shutil
import subprocess
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request
import uuid

sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request, read_json_response

ACCOUNT_ID = "bcfe08aa0c948734fe28c1b99e977b43"
BASE = "https://api.cloudflare.com/client/v4"
PROVIDER = "custom.cloudflare"
HOSTS = ["api.cloudflare.com"]
COMPAT_DATE = "2025-01-01"

# Opt-in (--assets-first) replacement for run_worker_first=true, from
# the Phase V-2 design (docs/phase-v2-design.md; Option B of
# docs/delivery-audit-v.md, confirmed by docs/phase-v1-findings.md).
# Semantics (developers.cloudflare.com/workers/static-assets/binding):
# the Worker runs first only where a non-negative pattern matches and
# no negative (!-prefixed) pattern does; negatives take precedence and
# order is insignificant. Requests on negative-pattern paths are
# served directly by Static Assets (free, uncounted) and, per the
# billing doc, keep serving even after the daily free limit is hit.
# Every bypassed class below is a root-level static file whose bytes
# do not depend on the Worker's prefix rewrite (verified against all
# 17 dists in the V-2 design): HTML/document paths stay Worker-first
# under "/*", so the per-app CSP, the prefix rewrite, /sw.js,
# /manifest.webmanifest and the dev app's POST /__speed-upload are
# untouched. The five app-invariant headers for bypassed responses
# come from a zone Response Header Transform Rule (design only in
# docs/phase-v2-design.md; the rule is NOT created by this script).
ASSETS_FIRST_RUN_WORKER_FIRST = [
    "/*",
    "!/_astro/*",
    "!/ffmpeg/*",
    "!/favicon.svg",
    "!/og.png",
    "!/robots.txt",
    "!/sitemap.xml",
    "!/search-index.json",
    "!/speed-payload.bin",
]


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise RuntimeError("redirect refused, verify the endpoint")


def request(method, url, *, token=None, surrogate=False, data=None, content_type=None):
    req = urllib.request.Request(url, data=data, method=method)
    if content_type:
        req.add_header("Content-Type", content_type)
    if surrogate:
        add_surrogate_to_request(req, PROVIDER, allowed_hosts=HOSTS)
    elif token:
        req.add_header("Authorization", f"Bearer {token}")
    opener = urllib.request.build_opener(NoRedirect())
    try:
        with opener.open(req, timeout=120) as resp:
            return resp.status, read_json_response(resp)
    except urllib.error.HTTPError as e:
        try:
            return e.code, read_json_response(e)
        except Exception:
            return e.code, {"success": False, "errors": [{"message": f"HTTP {e.code}"}]}


def asset_hash(content: bytes, ext: str) -> str:
    digest = hashlib.sha256(base64.b64encode(content) + ext.encode()).hexdigest()
    return digest[:32]


def build_manifest(dist: str):
    manifest = {}
    files = {}
    for root, _dirs, names in os.walk(dist):
        for name in names:
            full = os.path.join(root, name)
            rel = "/" + os.path.relpath(full, dist).replace(os.sep, "/")
            content = open(full, "rb").read()
            ext = os.path.splitext(name)[1].lstrip(".")
            h = asset_hash(content, ext)
            manifest[rel] = {"hash": h, "size": len(content)}
            files[h] = (full, content)
    return manifest, files


def multipart(parts):
    """parts: list of (name, filename, content_type, bytes)."""
    boundary = "----ytdeploy" + uuid.uuid4().hex
    body = b""
    for name, filename, ctype, data in parts:
        body += f"--{boundary}\r\n".encode()
        disp = f'Content-Disposition: form-data; name="{name}"'
        if filename:
            disp += f'; filename="{filename}"'
        body += (disp + "\r\n").encode()
        if ctype:
            body += f"Content-Type: {ctype}\r\n".encode()
        body += b"\r\n" + data + b"\r\n"
    body += f"--{boundary}--\r\n".encode()
    return body, f"multipart/form-data; boundary={boundary}"


# Security headers attached by the generated routing worker to every
# response (red-team finding C1). This is the delivery mechanism that
# actually works with the Direct Upload flow: an uploaded `_headers`
# asset is served as a plain file and its rules are never applied
# (verified live 2026-11-16 — `GET /_headers` returned the file itself
# and responses carried none of the headers). The `_headers` files stay
# in each app's public/ for direct asset serving, but this worker is
# the enforcement point, which is why every app now deploys with
# run_worker_first=true.
#
# CSP shape since the Phase Q3 audit (docs/security-audit-q3.md):
# the policy is built PER APP from the profile table below plus a scan
# of the dist being deployed:
#
# - script-src carries NO 'unsafe-inline'. The old comment claimed
#   per-page hashes were impractical across ~3,000 pages; the Q3
#   inventory disproved that — the per-page variance is the JSON-LD
#   block (a data block, not governed by script-src), and every app
#   ships only ~15 distinct executable inline scripts (Astro loaders,
#   the prefs bootstrap, the per-locale recents script, the SW
#   registration). deploy.py hashes the inline scripts it finds in
#   dist and embeds the hashes. If the scan ever finds an inline event
#   handler attribute or a javascript: URL, that app falls back to
#   'unsafe-inline' with a loud deploy-log warning (fail toward
#   working pages, never silently).
# - style-src keeps 'unsafe-inline': style ATTRIBUTES (thousands per
#   app, from React inline styles) cannot be hashed; only <style>
#   elements could, and CSS injection without script execution is a
#   much weaker primitive (external beacons stay blocked by img-src /
#   font-src / connect-src). Documented residual in the Q3 report.
# - 'wasm-unsafe-eval' only on the apps that compile WebAssembly
#   (transformers/onnxruntime, tesseract, zxing): ai, qr-text,
#   portal, media. JS eval stays off everywhere.
# - https://cdn.jsdelivr.net in script-src ONLY for media and portal:
#   tesseract.js (v5.1.1, installed package inspected) loads its
#   worker script and core by importScripts() from that CDN inside a
#   blob worker that inherits this CSP — the uniform Phase L policy
#   blocked it and silently broke OCR. The proper end-state is
#   self-hosting the tesseract assets; until then this origin is the
#   documented price of a working OCR (Q3 finding H1).
# - connect-src is per app (see profiles): the old uniform https:/wss:
#   existed for the dev tools; most apps need nothing cross-origin.
#   ai / qr-text / portal keep https: because Hugging Face file
#   downloads redirect across HF CDN hosts that cannot be enumerated
#   reliably (huggingface.co -> cdn-lfs.huggingface.co /
#   cas-bridge.xethub.hf.co), and portal also runs tesseract language
#   downloads. dev keeps https: by design (user-supplied URLs).
# - frame-src is explicit ('self' everywhere; the share app also
#   allows the OpenStreetMap embed it renders for location sharing —
#   the Phase L policy had no frame-src, so the embed fell back to
#   default-src 'self' and broke, Q3 finding H2).
# - img-src tile.openstreetmap.org only on the map app (Leaflet is
#   bundled; the share app's map is an iframe, governed by frame-src).
# - If a future build ever renders the AdSlot (AdSense enabled), the
#   dist scan detects the googlesyndication marker and adds the loader
#   origin to script-src and live.yunedia.com to connect-src for that
#   deploy, so enabling ads cannot silently break on CSP.
# - The same scan-driven rule covers the analytics collector: a build
#   made with PUBLIC_ANALYTICS_ENABLED carries the
#   collect.yunedia.com endpoint in every page, and the scan adds that
#   origin to connect-src for that deploy. Without it, apps whose
#   profile is 'self'-only (calc, time) or a fixed CDN list (media)
#   served a CSP that silently blocked every beacon — the collector
#   received nothing from real browsers while the pipeline itself was
#   healthy (diagnosed 2026-11-22, Phase 1 zero-event investigation).
# - No advertising origins otherwise: AdSense is disabled today.
# - worker-src/child-src blob:: pdf.js, tesseract, transformers.
APP_CSP_PROFILES = {
    # Portal runs the Workflow Studio: transformers (HF https:) and
    # tesseract (jsdelivr worker + language data) both execute here.
    "portal": {
        "connect": "'self' https:",
        "script_origins": ["https://cdn.jsdelivr.net"],
        "wasm": True,
    },
    "ai": {"connect": "'self' https:", "wasm": True},
    "qr-text": {"connect": "'self' https:", "wasm": True},
    # HTTP checker / SEO tools fetch arbitrary user-supplied URLs.
    "dev": {"connect": "'self' https:"},
    "media": {
        "connect": "'self' https://cdn.jsdelivr.net https://staticimgly.com",
        "script_origins": ["https://cdn.jsdelivr.net"],
        "wasm": True,
    },
    "map": {
        "connect": "'self' https://nominatim.openstreetmap.org",
        "img": ["https://tile.openstreetmap.org"],
    },
    # ffmpeg.wasm is fully self-hosted (core under /ffmpeg/), so the
    # video app needs wasm compilation but no external origins. The
    # core wasm ships split into parts (Static Assets 25 MiB per-file
    # limit) and is reassembled into a blob: URL the core fetches from
    # inside its worker, hence blob: in connect-src.
    "video": {"connect": "'self' blob:", "wasm": True},
    "schedule": {
        "connect": "'self' https://live.yunedia.com https://yunedia-tools-live.quest-live.workers.dev",
    },
    "share": {
        "connect": (
            "'self' https://live.yunedia.com wss://live.yunedia.com "
            "https://yunedia-tools-live.quest-live.workers.dev "
            "wss://yunedia-tools-live.quest-live.workers.dev"
        ),
        "frame": ["https://www.openstreetmap.org"],
    },
    "study": {"connect": "'self' https://api.crossref.org"},
}
DEFAULT_CSP_PROFILE = {"connect": "'self'"}

_SCRIPT_TAG_RE = re.compile(rb"<script([^>]*)>(.*?)</script\s*>", re.S | re.I)
_HANDLER_ATTR_RE = re.compile(rb"\son[a-z]+\s*=", re.I)
_JS_URL_RE = re.compile(rb"href\s*=\s*[\"']javascript:", re.I)
_EXECUTABLE_SCRIPT_TYPES = {"", "module", "text/javascript", "application/javascript", "importmap"}


def scan_dist_for_csp(dist: str):
    """Inventory a built dist for the CSP builder.

    Returns {"hashes": [...], "needs_inline": bool, "has_adsense": bool,
    "has_analytics": bool, "html_files": int}. Hashes are sha256 of the exact inline-script
    bodies served (JSON-LD and other non-JS script types are skipped —
    script-src does not govern them). needs_inline is the fail-safe
    tripwire: an inline event-handler attribute or javascript: URL
    anywhere in the app's HTML cannot be covered by hashes.
    """
    hashes: list[str] = []
    seen: set[str] = set()
    needs_inline = False
    has_adsense = False
    has_analytics = False
    html_files = 0
    for root, _dirs, names in os.walk(dist):
        for name in names:
            if not name.endswith(".html"):
                continue
            html_files += 1
            data = open(os.path.join(root, name), "rb").read()
            if b"pagead2.googlesyndication.com" in data:
                has_adsense = True
            if b"collect.yunedia.com" in data:
                has_analytics = True
            if _HANDLER_ATTR_RE.search(data) or _JS_URL_RE.search(data):
                needs_inline = True
            for match in _SCRIPT_TAG_RE.finditer(data):
                attrs = match.group(1).decode("utf-8", "replace")
                if re.search(r"\bsrc\s*=", attrs, re.I):
                    continue
                type_match = re.search(r"\btype\s*=\s*[\"']([^\"']*)[\"']", attrs, re.I)
                type_value = type_match.group(1).strip().lower() if type_match else ""
                if type_value not in _EXECUTABLE_SCRIPT_TYPES:
                    continue
                body = match.group(2)
                if not body.strip():
                    continue
                token = "'sha256-" + base64.b64encode(hashlib.sha256(body).digest()).decode() + "'"
                if token not in seen:
                    seen.add(token)
                    hashes.append(token)
    return {
        "hashes": hashes,
        "needs_inline": needs_inline,
        "has_adsense": has_adsense,
        "has_analytics": has_analytics,
        "html_files": html_files,
    }


def build_csp(app_slug: str, scan) -> str:
    profile = APP_CSP_PROFILES.get(app_slug, DEFAULT_CSP_PROFILE)
    script_parts = ["'self'"]
    if profile.get("wasm"):
        script_parts.append("'wasm-unsafe-eval'")
    script_parts += profile.get("script_origins", [])
    if scan["has_adsense"] and "https://pagead2.googlesyndication.com" not in script_parts:
        script_parts.append("https://pagead2.googlesyndication.com")
    if scan["needs_inline"]:
        script_parts.append("'unsafe-inline'")
    else:
        script_parts += scan["hashes"]
    connect = profile["connect"]
    # Token test, not substring: a host-specific origin such as
    # https://cdn.jsdelivr.net must not count as the broad https:
    # scheme (it does as a substring, which silently skipped the
    # collector origin for media until the 2026-11-22 fix).
    broad_https = "https:" in connect.split()
    if scan["has_adsense"] and not broad_https and "live.yunedia.com" not in connect:
        connect += " https://live.yunedia.com"
    if scan.get("has_analytics") and not broad_https and "collect.yunedia.com" not in connect:
        connect += " https://collect.yunedia.com"
    img = "'self' data: blob:"
    if profile.get("img"):
        img += " " + " ".join(profile["img"])
    frame = "'self'"
    if profile.get("frame"):
        frame += " " + " ".join(profile["frame"])
    return (
        "default-src 'self'; base-uri 'self'; object-src 'none'; "
        "frame-ancestors 'none'; form-action 'self'; "
        f"script-src {' '.join(script_parts)}; "
        "style-src 'self' 'unsafe-inline'; "
        f"img-src {img}; "
        "font-src 'self' data:; "
        f"connect-src {connect}; "
        "worker-src 'self' blob:; child-src 'self' blob:; "
        "media-src 'self' blob: data:; manifest-src 'self'; "
        f"frame-src {frame}"
    )


def security_headers(app_slug: str, scan):
    return {
        "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "X-Frame-Options": "DENY",
        "Permissions-Policy": "camera=(self), microphone=(self), geolocation=(self), payment=(), usb=(), interest-cohort=()",
        "Content-Security-Policy": build_csp(app_slug, scan),
    }


def validate_module(module: str) -> bool:
    """Syntax-check the generated worker module with node --check.

    A syntax slip here breaks every page of the app, so a failed check
    aborts the deploy. When node is unavailable the check is skipped
    with a warning (the module template is static apart from the JSON
    blobs embedded in it, which json.dumps guarantees are valid).
    """
    node = shutil.which("node")
    if node is None:
        print("WARNING: node not found; generated module not syntax-checked")
        return True
    with tempfile.NamedTemporaryFile("w", suffix=".mjs", delete=False) as tmp:
        tmp.write(module)
        tmp_path = tmp.name
    try:
        result = subprocess.run([node, "--check", tmp_path], capture_output=True, text=True)
        if result.returncode != 0:
            print("generated worker module failed node --check:")
            print(result.stderr[:2000])
            return False
        return True
    finally:
        os.unlink(tmp_path)


def worker_module(prefixes, headers, speed_upload=False):
    mapping = json.dumps({p: p for p in prefixes})
    headers_js = (
        "const SECURITY_HEADERS = " + json.dumps(headers) + ";\n"
        "function secure(response) {\n"
        "  const headers = new Headers(response.headers);\n"
        "  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {\n"
        "    headers.set(name, value);\n"
        "  }\n"
        "  return new Response(response.body, {\n"
        "    status: response.status,\n"
        "    statusText: response.statusText,\n"
        "    headers,\n"
        "  });\n"
        "}\n"
    )
    upload_branch = ""
    if speed_upload:
        upload_branch = (
            "    if (request.method === 'POST' && url.pathname === '/__speed-upload') {\n"
            "      // Speed-test upload sink: drain the body and acknowledge it.\n"
            "      // Nothing is stored or logged.\n"
            "      await request.arrayBuffer();\n"
            "      return new Response(null, { status: 204 });\n"
            "    }\n"
        )
    return (
        "const PREFIXES = " + mapping + ";\n"
        + headers_js +
        "async function handle(request, env) {\n"
        "    const url = new URL(request.url);\n"
        + upload_branch +
        "    if (url.hostname.endsWith('.yunedia.com')) {\n"
        "      const label = url.hostname.split('.')[0];\n"
        "      const prefix = PREFIXES[label];\n"
        "      if (url.pathname === '/sitemap.xml' || url.pathname === '/robots.txt' || url.pathname === '/sw.js' || url.pathname === '/manifest.webmanifest') {\n"
        "        // App-root files shared by every subdomain of a multi-subdomain app.\n"
        "        return env.ASSETS.fetch(request);\n"
        "      }\n"
        "      if (prefix && url.pathname !== '/' + prefix && !url.pathname.startsWith('/' + prefix + '/')) {\n"
        "        const original = new Request(request);\n"
        "        url.pathname = '/' + prefix + (url.pathname === '/' ? '/' : url.pathname);\n"
        "        const res = await env.ASSETS.fetch(new Request(url, request));\n"
        "        if (res.status === 404) {\n"
        "          // Shared build assets (/_astro/*, favicons, public files) live at the app root, not under the subdomain prefix.\n"
        "          const fallback = await env.ASSETS.fetch(original);\n"
        "          if (fallback.status !== 404) return fallback;\n"
        "        }\n"
        "        return res;\n"
        "      }\n"
        "    }\n"
        "    return env.ASSETS.fetch(request);\n"
        "}\n"
        "export default {\n"
        "  async fetch(request, env) {\n"
        "    return secure(await handle(request, env));\n"
        "  }\n"
        "};\n"
    )


# ---------------------------------------------------------------------------
# IndexNow (Bing/Yandex) — prepared 2026-11-23, DISABLED by default.
#
# Nothing in this section runs unless BOTH conditions hold at deploy
# time: the environment variable INDEXNOW_ENABLED is "1"/"true"/"yes"
# AND INDEXNOW_KEY is set. There is no key in the repository and this
# script never registers anything: the operator generates a key once
# (generate_indexnow_key()), stores it in the environment, and the
# deploy places the verification file <key>.txt at the dist root so
# it is served at https://<host>/<key>.txt. After a successful
# production deploy, the URLs whose HTML actually changed in that
# deploy (the upload buckets) are submitted, grouped by host.
# Submission failures are reported but never fail the deploy.
# ---------------------------------------------------------------------------
INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow"
INDEXNOW_MAX_URLS = 10000


def indexnow_enabled() -> bool:
    flag = os.environ.get("INDEXNOW_ENABLED", "").strip().lower()
    return flag in ("1", "true", "yes") and bool(os.environ.get("INDEXNOW_KEY"))


def generate_indexnow_key() -> str:
    """A fresh IndexNow key (32 hex chars, within the allowed charset)."""
    return secrets.token_hex(16)


def indexnow_key_filename(key: str) -> str:
    return f"{key}.txt"


def _sitemap_urls(dist: str):
    """All <loc> URLs from the app's built sitemap.xml (empty if none)."""
    path = os.path.join(dist, "sitemap.xml")
    if not os.path.exists(path):
        return []
    text = open(path, encoding="utf-8").read()
    return re.findall(r"<loc>([^<]+)</loc>", text)


def _url_rel_candidates(url: str):
    """Dist-relative file paths (manifest form, leading '/') that a
    sitemap URL could be served from."""
    p = urllib.parse.urlparse(url).path
    if p in ("", "/"):
        return ["/index.html"]
    if p.endswith("/"):
        return [p + "index.html"]
    return [p + ".html", p + "/index.html"]


def collect_indexnow_urls(dist: str, changed_rel_paths):
    """Sitemap URLs whose backing HTML file is in changed_rel_paths.

    Only URLs the app itself publishes in its sitemap are ever
    submitted, and only when this deploy actually uploaded new bytes
    for them. Capped at the IndexNow per-request limit.
    """
    changed = set(changed_rel_paths)
    urls = []
    for url in _sitemap_urls(dist):
        if any(c in changed for c in _url_rel_candidates(url)):
            urls.append(url)
        if len(urls) >= INDEXNOW_MAX_URLS:
            break
    return urls


def submit_indexnow(urls, key: str, *, opener=None):
    """POST the URLs to IndexNow, grouped by host. Returns {host: status}."""
    by_host = {}
    for url in urls:
        by_host.setdefault(urllib.parse.urlparse(url).netloc, []).append(url)
    open_fn = opener or urllib.request.urlopen
    results = {}
    for host, host_urls in sorted(by_host.items()):
        payload = {
            "host": host,
            "key": key,
            "keyLocation": f"https://{host}/{indexnow_key_filename(key)}",
            "urlList": host_urls[:INDEXNOW_MAX_URLS],
        }
        req = urllib.request.Request(
            INDEXNOW_ENDPOINT,
            data=json.dumps(payload).encode(),
            method="POST",
            headers={"Content-Type": "application/json; charset=utf-8"},
        )
        try:
            with open_fn(req, timeout=30) as resp:
                results[host] = resp.status
        except urllib.error.HTTPError as e:
            results[host] = e.code
        except Exception as e:  # never let submission break a deploy
            results[host] = f"error: {e}"
    return results


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--name", required=True)
    ap.add_argument("--dist", required=True)
    ap.add_argument("--prefixes", default="")
    ap.add_argument("--speed-upload", action="store_true",
                    help="add the POST /__speed-upload sink used by the speed test")
    ap.add_argument("--dry-run", action="store_true",
                    help="scan dist, print the CSP that would be deployed, and exit")
    ap.add_argument("--staging", action="store_true",
                    help="deploy to <name>-staging (workers.dev only); "
                         "production script and custom domains are untouched")
    ap.add_argument("--assets-first", action="store_true",
                    help="opt-in (Phase V-2): deploy with the "
                         "run_worker_first pattern array so pure asset "
                         "paths are served directly by Static Assets; "
                         "the default remains run_worker_first=true")
    args = ap.parse_args()
    prefixes = [p for p in args.prefixes.split(",") if p]
    app_slug = args.name.removeprefix("yunedia-tools-")
    # The CSP profile and the generated module key off the production
    # app identity; only the target script name changes for staging,
    # so staging serves byte-identical headers and routing.
    script_name = args.name + "-staging" if args.staging else args.name
    if args.staging:
        print(f"STAGING deploy: target script is {script_name} "
              "(workers.dev only; production is not modified)")

    # Build this app's security headers from its CSP profile plus a
    # scan of the dist being deployed (inline-script hashes, fail-safe
    # tripwires). Done before any network call; an empty dist is a
    # build failure, not a deploy.
    scan = scan_dist_for_csp(args.dist)
    if scan["html_files"] == 0:
        print(f"error: no HTML files under {args.dist}; build the app first")
        return 1
    headers = security_headers(app_slug, scan)
    print(f"csp: app={app_slug} html_files={scan['html_files']} "
          f"inline_script_hashes={len(scan['hashes'])} "
          f"needs_inline_fallback={scan['needs_inline']} adsense={scan['has_adsense']} "
          f"analytics={scan['has_analytics']}")
    if scan["needs_inline"]:
        print("WARNING: inline event handlers or javascript: URLs found in dist; "
              "script-src falls back to 'unsafe-inline' for this deploy")
    print(f"csp: {headers['Content-Security-Policy']}")
    run_worker_first = ASSETS_FIRST_RUN_WORKER_FIRST if args.assets_first else True
    print(f"assets: run_worker_first={json.dumps(run_worker_first)}")
    if args.dry_run:
        return 0

    # IndexNow (opt-in, default off — see the section above main()).
    # The key file must be part of the uploaded assets, so it is
    # placed before the manifest is built. Staging never submits.
    indexnow_key = os.environ.get("INDEXNOW_KEY", "")
    indexnow_active = indexnow_enabled() and not args.staging
    if indexnow_active:
        key_path = os.path.join(args.dist, indexnow_key_filename(indexnow_key))
        with open(key_path, "w", encoding="utf-8") as f:
            f.write(indexnow_key)
        print(f"indexnow: key file placed at /{indexnow_key_filename(indexnow_key)}; "
              "changed URLs will be submitted after the deploy")
    elif os.environ.get("INDEXNOW_ENABLED", "").strip().lower() in ("1", "true", "yes"):
        print("indexnow: INDEXNOW_ENABLED is set but INDEXNOW_KEY is missing "
              "or this is a staging deploy; skipping")

    manifest, files = build_manifest(args.dist)
    print(f"manifest: {len(manifest)} files")

    # Ensure the script exists (bare upload), then start the upload session.
    module = worker_module(prefixes, headers, speed_upload=args.speed_upload)
    if not validate_module(module):
        return 1
    meta = {"main_module": "main.js", "compatibility_date": COMPAT_DATE}
    body, ctype = multipart([
        ("metadata", None, "application/json", json.dumps(meta).encode()),
        ("main.js", "main.js", "application/javascript+module", module.encode()),
    ])
    status, out = request(
        "PUT", f"{BASE}/accounts/{ACCOUNT_ID}/workers/scripts/{script_name}",
        surrogate=True, data=body, content_type=ctype,
    )
    print(f"create script: HTTP {status} success={out.get('success')}")
    if not out.get("success"):
        print(json.dumps(out.get("errors"), ensure_ascii=False))
        return 1

    status, out = request(
        "POST",
        f"{BASE}/accounts/{ACCOUNT_ID}/workers/scripts/{script_name}/assets-upload-session",
        surrogate=True,
        data=json.dumps({"manifest": manifest}).encode(),
        content_type="application/json",
    )
    if not out.get("success"):
        print(f"upload session failed: HTTP {status}")
        print(json.dumps(out.get("errors"), ensure_ascii=False))
        return 1
    result = out["result"]
    upload_jwt = result["jwt"]
    buckets = result.get("buckets") or []
    print(f"upload session ok: {len(buckets)} bucket(s) to upload")

    completion_jwt = upload_jwt
    uploaded_hashes = []
    for i, bucket in enumerate(buckets):
        uploaded_hashes.extend(bucket)
        parts = []
        for h in bucket:
            full, content = files[h]
            mime = mimetypes.guess_type(full)[0] or "application/octet-stream"
            parts.append((h, h, mime, base64.b64encode(content)))
        body, ctype = multipart(parts)
        status, out = request(
            "POST",
            f"{BASE}/accounts/{ACCOUNT_ID}/workers/assets/upload?base64=true",
            token=upload_jwt, data=body, content_type=ctype,
        )
        print(f"bucket {i + 1}/{len(buckets)}: HTTP {status}")
        # Intermediate buckets answer 202 while processing; the final one
        # returns the completion JWT (top level or under result).
        if status not in (200, 201, 202):
            print(json.dumps(out, ensure_ascii=False)[:800])
            return 1
        jwt = out.get("jwt") or (out.get("result") or {}).get("jwt")
        if jwt:
            completion_jwt = jwt
    print("assets uploaded")

    meta = {
        "main_module": "main.js",
        "compatibility_date": COMPAT_DATE,
        "bindings": [{"name": "ASSETS", "type": "assets"}],
        "assets": {
            "jwt": completion_jwt,
            "config": {
                "html_handling": "auto-trailing-slash",
                "not_found_handling": "404-page",
                # Default: always run the worker first — it attaches
                # the security headers (SECURITY_HEADERS above) to
                # every response, and uploaded _headers files are not
                # applied by the Direct Upload flow, so the worker is
                # the enforcement point. With --assets-first, the
                # pattern array runs the worker first for document
                # paths only (Phase V-2 design, docs/phase-v2-design.md).
                "run_worker_first": run_worker_first,
            },
        },
    }
    body, ctype = multipart([
        ("metadata", None, "application/json", json.dumps(meta).encode()),
        ("main.js", "main.js", "application/javascript+module", module.encode()),
    ])
    status, out = request(
        "PUT", f"{BASE}/accounts/{ACCOUNT_ID}/workers/scripts/{script_name}",
        surrogate=True, data=body, content_type=ctype,
    )
    print(f"deploy script: HTTP {status} success={out.get('success')}")
    if not out.get("success"):
        print(json.dumps(out.get("errors"), ensure_ascii=False))
        return 1

    status, out = request(
        "POST",
        f"{BASE}/accounts/{ACCOUNT_ID}/workers/scripts/{script_name}/subdomain",
        surrogate=True,
        data=json.dumps({"enabled": True, "previews_enabled": False}).encode(),
        content_type="application/json",
    )
    print(f"workers.dev subdomain: HTTP {status} success={out.get('success')}")

    status, out = request(
        "GET", f"{BASE}/accounts/{ACCOUNT_ID}/workers/subdomain", surrogate=True
    )
    sub = (out.get("result") or {}).get("subdomain") if out.get("success") else None
    if sub:
        label = "STAGING URL" if args.staging else "URL"
        print(f"{label}: https://{script_name}.{sub}.workers.dev/")
    else:
        print("workers.dev account subdomain not set; URL unknown")

    if indexnow_active:
        changed_rel = {
            "/" + os.path.relpath(files[h][0], args.dist).replace(os.sep, "/")
            for h in uploaded_hashes
            if h in files
        }
        urls = collect_indexnow_urls(args.dist, changed_rel)
        if urls:
            results = submit_indexnow(urls, indexnow_key)
            print(f"indexnow: submitted {len(urls)} changed URL(s): {results}")
        else:
            print("indexnow: no changed page URLs in this deploy; nothing submitted")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
