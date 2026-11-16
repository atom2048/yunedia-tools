#!/usr/bin/env python3
"""Full link check: collect every URL published in the production sitemaps
(same sitemap list and fetching method as scripts/audit-production.py) and
verify that each one answers HTTP 200.

Unlike audit-production.py, which samples pages and inspects their content,
this checks the status of *every* published URL (3,456 at the time of
writing). Requests are HEAD
first (falling back to GET when HEAD is refused), at most 8 in parallel, one
retry on transport failure, so the load on Cloudflare stays modest.
Redirects are NOT followed: a sitemap URL is expected to be the canonical
URL and answer 200 directly, so a 3xx is reported as an anomaly.

Results are written as JSON to /tmp/all-urls-check.json (path overridable
via LINK_CHECK_JSON). Exit code is 1 when any URL is not 200.
"""
import re, subprocess, concurrent.futures, json, os, sys, time

SITEMAPS = ["tools","clock","memo","qr","calc","dev","pdf","color","study","random","audio","finance","ai","schedule","file","map","video"]
JSON_OUT = os.environ.get("LINK_CHECK_JSON", "/tmp/all-urls-check.json")
UA = "yunedia-tools-link-check/1.0"
TIMEOUT = 25

def curl_status(url, method):
    """One HTTP request via curl; returns the status code, or 0 when curl
    itself failed (DNS/proxy/timeout)."""
    args = ["curl", "-s", "-o", "/dev/null", "-w", "%{http_code}",
            "-m", str(TIMEOUT), "-A", UA]
    if method == "HEAD":
        args.append("-I")
    args.append(url)
    try:
        out = subprocess.run(args, capture_output=True, text=True, timeout=TIMEOUT + 10)
        return int(out.stdout.strip() or 0)
    except Exception:
        return 0

def fetch_status(url):
    """HEAD first; GET when HEAD is refused (405/501) or fails outright.
    One retry after a short pause when the transport failed (code 0)."""
    for attempt in range(2):
        code = curl_status(url, "HEAD")
        if code in (405, 501) or code == 0:
            get_code = curl_status(url, "GET")
            if get_code != 0:
                code = get_code
        if code != 0:
            return code
        if attempt == 0:
            time.sleep(1)
    return 0

def curl_body(url, timeout=30):
    try:
        out = subprocess.run(["curl", "-s", "-m", str(timeout), "-A", UA, url],
                             capture_output=True, text=True, timeout=timeout + 10)
        return out.stdout
    except Exception:
        return ""

urls, seen = [], set()
for sub in SITEMAPS:
    body = curl_body(f"https://{sub}.yunedia.com/sitemap.xml")
    locs = re.findall(r"<loc>([^<]+)</loc>", body)
    new = [u for u in locs if u not in seen]
    seen.update(new); urls.extend(new)
    print(f"sitemap {sub}: {len(locs)} urls ({len(new)} new)", flush=True)

if not urls:
    print("ERROR: no URLs collected from sitemaps; treating as failure", flush=True)
    sys.exit(1)

print(f"total published URLs: {len(urls)}; checking all of them", flush=True)

bad = []
done = 0
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
    for url, code in zip(urls, ex.map(fetch_status, urls)):
        done += 1
        if code != 200:
            bad.append({"url": url, "status": code})
        if done % 500 == 0:
            print(f"  ... {done}/{len(urls)} checked, {len(bad)} anomalies so far", flush=True)

ok = len(urls) - len(bad)
print(f"\nchecked {len(urls)} URLs; OK: {ok}; anomalies: {len(bad)}")
for b in bad:
    print(f"  HTTP {b['status']}: {b['url']}")

json.dump({"total": len(urls), "ok": ok, "bad": bad}, open(JSON_OUT, "w"), indent=1)
print(f"results written to {JSON_OUT}")
sys.exit(1 if bad else 0)
