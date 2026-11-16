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
"""
import argparse
import base64
import hashlib
import json
import mimetypes
import os
import sys
import urllib.error
import urllib.request
import uuid

sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request, read_json_response

ACCOUNT_ID = "bcfe08aa0c948734fe28c1b99e977b43"
BASE = "https://api.cloudflare.com/client/v4"
PROVIDER = "custom.cloudflare"
HOSTS = ["api.cloudflare.com"]
COMPAT_DATE = "2025-01-01"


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
# CSP rationale (evidence in the codebase, kept minimal):
# - script-src/style-src 'unsafe-inline': Astro emits inline bootstrap
#   and hydration scripts plus a critical-CSS <style> block per page.
# - script-src 'wasm-unsafe-eval': on-device AI (@huggingface/
#   transformers / onnxruntime) compiles WebAssembly; JS eval stays off.
# - img-src tile.openstreetmap.org: map tiles only; Leaflet is bundled.
# - connect-src https:/wss:: the dev HTTP checker and SEO tools fetch
#   arbitrary user-supplied URLs by design; the same directive covers
#   live.yunedia.com (API + WebSocket rooms), Hugging Face model
#   downloads, Nominatim geocoding and the Crossref DOI lookup.
#   Script execution stays locked to 'self', the main XSS barrier.
# - worker-src/child-src blob:: pdf.js, tesseract, transformers.
# - No advertising origins: AdSense is disabled platform-wide.
SECURITY_HEADERS = {
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "DENY",
    "Permissions-Policy": "camera=(self), microphone=(self), geolocation=(self), payment=(), usb=(), interest-cohort=()",
    "Content-Security-Policy": (
        "default-src 'self'; base-uri 'self'; object-src 'none'; "
        "frame-ancestors 'none'; form-action 'self'; "
        "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; "
        "style-src 'self' 'unsafe-inline'; "
        "img-src 'self' data: blob: https://tile.openstreetmap.org; "
        "font-src 'self' data:; "
        "connect-src 'self' https: wss:; "
        "worker-src 'self' blob:; child-src 'self' blob:; "
        "media-src 'self' blob: data:; manifest-src 'self'"
    ),
}


def worker_module(prefixes, speed_upload=False):
    mapping = json.dumps({p: p for p in prefixes})
    headers_js = (
        "const SECURITY_HEADERS = " + json.dumps(SECURITY_HEADERS) + ";\n"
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


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--name", required=True)
    ap.add_argument("--dist", required=True)
    ap.add_argument("--prefixes", default="")
    ap.add_argument("--speed-upload", action="store_true",
                    help="add the POST /__speed-upload sink used by the speed test")
    args = ap.parse_args()
    prefixes = [p for p in args.prefixes.split(",") if p]

    manifest, files = build_manifest(args.dist)
    print(f"manifest: {len(manifest)} files")

    # Ensure the script exists (bare upload), then start the upload session.
    module = worker_module(prefixes, speed_upload=args.speed_upload)
    meta = {"main_module": "main.js", "compatibility_date": COMPAT_DATE}
    body, ctype = multipart([
        ("metadata", None, "application/json", json.dumps(meta).encode()),
        ("main.js", "main.js", "application/javascript+module", module.encode()),
    ])
    status, out = request(
        "PUT", f"{BASE}/accounts/{ACCOUNT_ID}/workers/scripts/{args.name}",
        surrogate=True, data=body, content_type=ctype,
    )
    print(f"create script: HTTP {status} success={out.get('success')}")
    if not out.get("success"):
        print(json.dumps(out.get("errors"), ensure_ascii=False))
        return 1

    status, out = request(
        "POST",
        f"{BASE}/accounts/{ACCOUNT_ID}/workers/scripts/{args.name}/assets-upload-session",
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
    for i, bucket in enumerate(buckets):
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
                # Always run the worker first: it attaches the security
                # headers (SECURITY_HEADERS above) to every response.
                # Uploaded _headers files are not applied by the Direct
                # Upload flow, so the worker is the enforcement point.
                "run_worker_first": True,
            },
        },
    }
    body, ctype = multipart([
        ("metadata", None, "application/json", json.dumps(meta).encode()),
        ("main.js", "main.js", "application/javascript+module", module.encode()),
    ])
    status, out = request(
        "PUT", f"{BASE}/accounts/{ACCOUNT_ID}/workers/scripts/{args.name}",
        surrogate=True, data=body, content_type=ctype,
    )
    print(f"deploy script: HTTP {status} success={out.get('success')}")
    if not out.get("success"):
        print(json.dumps(out.get("errors"), ensure_ascii=False))
        return 1

    status, out = request(
        "POST",
        f"{BASE}/accounts/{ACCOUNT_ID}/workers/scripts/{args.name}/subdomain",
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
        print(f"URL: https://{args.name}.{sub}.workers.dev/")
    else:
        print("workers.dev account subdomain not set; URL unknown")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
