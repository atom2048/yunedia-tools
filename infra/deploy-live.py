#!/usr/bin/env python3
"""Deploy the yunedia-tools-live Worker (Phase 6: Durable Objects, no assets).

Uploads infra/live-worker.js with DO bindings and a SQLite migration, then
enables the workers.dev subdomain for staging. Production is served by
attaching the live.yunedia.com Custom Domain to the same service.

The API token is never read here; requests carry a surrogate placed by
dynamic_credentials (custom.cloudflare connection).

Usage: deploy-live.py
"""
import json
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
NAME = "yunedia-tools-live"
MODULE_PATH = "infra/live-worker.js"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise RuntimeError("redirect refused, verify the endpoint")


def request(method, url, *, data=None, content_type=None):
    req = urllib.request.Request(url, data=data, method=method)
    if content_type:
        req.add_header("Content-Type", content_type)
    add_surrogate_to_request(req, PROVIDER, allowed_hosts=HOSTS)
    opener = urllib.request.build_opener(NoRedirect())
    try:
        with opener.open(req, timeout=120) as resp:
            return resp.status, read_json_response(resp)
    except urllib.error.HTTPError as e:
        try:
            return e.code, read_json_response(e)
        except Exception:
            return e.code, {"success": False, "errors": [{"message": f"HTTP {e.code}"}]}


def multipart(parts):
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


def main() -> int:
    module = open(MODULE_PATH, "rb").read()
    meta = {
        "main_module": "main.js",
        "compatibility_date": COMPAT_DATE,
        "bindings": [
            {"type": "durable_object_namespace", "name": "SCHEDULE", "class_name": "ScheduleEvent"},
            {"type": "durable_object_namespace", "name": "ROOM", "class_name": "Room"},
            {"type": "durable_object_namespace", "name": "GUARD", "class_name": "Guard"},
        ],
        "migrations": {"tag": "v1", "new_sqlite_classes": ["ScheduleEvent", "Room", "Guard"]},
    }
    def upload(meta_obj):
        body, ctype = multipart([
            ("metadata", None, "application/json", json.dumps(meta_obj).encode()),
            ("main.js", "main.js", "application/javascript+module", module),
        ])
        return request(
            "PUT", f"{BASE}/accounts/{ACCOUNT_ID}/workers/scripts/{NAME}",
            data=body, content_type=ctype,
        )

    status, out = upload(meta)
    print(f"upload script: HTTP {status} success={out.get('success')}")
    if not out.get("success"):
        errors = out.get("errors") or []
        # Error 10074: the v1 new-sqlite-class migration is already applied and
        # cannot be re-applied. Retry without the migrations field.
        if any(e.get("code") == 10074 for e in errors):
            meta.pop("migrations", None)
            status, out = upload(meta)
            print(f"upload script (no migration): HTTP {status} success={out.get('success')}")
        if not out.get("success"):
            print(json.dumps(out.get("errors"), ensure_ascii=False))
            return 1

    status, out = request(
        "POST", f"{BASE}/accounts/{ACCOUNT_ID}/workers/scripts/{NAME}/subdomain",
        data=json.dumps({"enabled": True, "previews_enabled": False}).encode(),
        content_type="application/json",
    )
    print(f"enable subdomain: HTTP {status} success={out.get('success')}")
    if not out.get("success"):
        print(json.dumps(out.get("errors"), ensure_ascii=False))
        return 1
    print(f"URL: https://{NAME}.quest-live.workers.dev/")
    return 0


if __name__ == "__main__":
    sys.exit(main())
