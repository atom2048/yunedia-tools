#!/usr/bin/env python3
"""One-off ops helper for the Phase 7A collector deploy.

Subcommands:
  upload      PUT the worker module (multipart) with its D1 binding
  subdomain   enable workers.dev subdomain for the script
  acct-sub    print the account workers.dev subdomain
  schedules   GET or PUT cron schedules (PUT when a cron arg is given)
  domain      PUT the workers custom domain for collect.yunedia.com
  domains     list workers domains
  script      GET the script record
"""
import json
import os
import sys
import urllib.error
import urllib.request
import uuid as uuidlib

sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request, read_json_response

BASE = "https://api.cloudflare.com/client/v4"
PROVIDER = "custom.cloudflare"
HOSTS = ["api.cloudflare.com"]
ACCT = "bcfe08aa0c948734fe28c1b99e977b43"
ZONE = "96015ab5e625d07d8f2c9c5c88b737e9"
SCRIPT = "yunedia-tools-collect"
DB_ID = "de81ce28-874b-40cd-b57e-1b7e03af389d"
COLLECT_DIR = os.path.dirname(os.path.abspath(__file__))


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise RuntimeError("redirect refused, verify the endpoint")


def call(method, path, body=None, raw=None, content_type="application/json"):
    data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
    req = urllib.request.Request(BASE + path, data=data, method=method)
    if data is not None:
        req.add_header("Content-Type", content_type)
    add_surrogate_to_request(req, PROVIDER, allowed_hosts=HOSTS)
    opener = urllib.request.build_opener(NoRedirect())
    try:
        with opener.open(req, timeout=60) as resp:
            return read_json_response(resp)
    except urllib.error.HTTPError as e:
        try:
            return read_json_response(e)
        except Exception:
            return {"success": False, "errors": [{"message": f"HTTP {e.code}"}]}


def show(out):
    print(json.dumps(out, ensure_ascii=False, indent=2))
    return 0 if out.get("success") else 1


def upload():
    boundary = "----muse7a" + uuidlib.uuid4().hex
    metadata = {
        "main_module": "worker.js",
        "bindings": [{"type": "d1", "name": "DB", "id": DB_ID}],
        "compatibility_date": "2025-06-01",
    }
    parts = []
    def part(name, content, ctype, filename=None):
        disp = f'Content-Disposition: form-data; name="{name}"'
        if filename:
            disp += f'; filename="{filename}"'
        parts.append(f"--{boundary}\r\n{disp}\r\nContent-Type: {ctype}\r\n\r\n".encode() + content + b"\r\n")
    part("metadata", json.dumps(metadata).encode(), "application/json")
    for fname in ("worker.js", "tools.generated.js"):
        with open(f"{COLLECT_DIR}/{fname}", "rb") as fh:
            part(fname, fh.read(), "application/javascript+module", filename=fname)
    body = b"".join(parts) + f"--{boundary}--\r\n".encode()
    return show(call("PUT", f"/accounts/{ACCT}/workers/scripts/{SCRIPT}", raw=body,
                     content_type=f"multipart/form-data; boundary={boundary}"))


def main(argv):
    cmd = argv[1]
    if cmd == "upload":
        return upload()
    if cmd == "subdomain":
        return show(call("POST", f"/accounts/{ACCT}/workers/scripts/{SCRIPT}/subdomain",
                         {"enabled": True, "previews_enabled": False}))
    if cmd == "acct-sub":
        return show(call("GET", f"/accounts/{ACCT}/workers/subdomain"))
    if cmd == "script":
        return show(call("GET", f"/accounts/{ACCT}/workers/scripts/{SCRIPT}"))
    if cmd == "schedules":
        if len(argv) > 2:
            return show(call("PUT", f"/accounts/{ACCT}/workers/scripts/{SCRIPT}/schedules",
                             [{"cron": argv[2]}]))
        return show(call("GET", f"/accounts/{ACCT}/workers/scripts/{SCRIPT}/schedules"))
    if cmd == "domain":
        return show(call("PUT", f"/accounts/{ACCT}/workers/domains",
                         {"hostname": "collect.yunedia.com", "service": SCRIPT,
                          "environment": "production", "zone_id": ZONE}))
    if cmd == "domains":
        return show(call("GET", f"/accounts/{ACCT}/workers/domains"))
    print(__doc__)
    return 2


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
