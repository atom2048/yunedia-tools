#!/usr/bin/env python3
"""Transactional Assets-first migration for Yunedia Tools apps (Phase V-3).

Implements the 12-step procedure mandated after the 2026-11-18 finance
incident (per-rule PUT rejected with error 10405, failure masked by a
shell pipe, assets briefly served without security headers):

  1. Snapshot the current transform ruleset and the target app's live
     delivery behaviour.
  2. Diff preview: only the target app's hostnames may be added.
  3. Save the pre-change configuration and the rollback path.
  4. Update the ruleset (whole-ruleset PUT; the per-rule PUT endpoint
     is rejected for this API token).
  5. Judge success by the API envelope (success/errors), never by the
     HTTP status or a piped exit code alone.
  6. GET the ruleset back and verify the expression.
  7. Verify nothing else in the ruleset changed (headers, action,
     rule count) and that the ruleset version did not move under us
     between snapshot and update (concurrent-change guard).
  8. Deploy to staging with --assets-first.
  9. Smoke + header checks on staging.
 10. Deploy to production with --assets-first.
 11. Verify production (header matrix, smoke, app probes). On any
     failure, roll the app back to Worker-first automatically.
 12. Write a JSON record of the run under infra/migration-runs/.

Usage:
  python3 infra/migrate_assets_first.py <app> [--dry-run]
  python3 infra/migrate_assets_first.py <app> --rollback-only

Re-running for an already-migrated app is a no-op success (idempotent).
Exits non-zero on the first failed step and runs no later steps.
"""
import json
import re
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
CF = ["python3", str(REPO.parent / "custom-connectors/custom.cloudflare/bin/cf.py")]
ZONE = "96015ab5e625d07d8f2c9c5c88b737e9"
RULESET = "d4c5fae6b01745efbd650f6778f4baf2"
RUNS_DIR = REPO / "infra" / "migration-runs"

INVARIANT_HEADERS = {
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "DENY",
    "Permissions-Policy": "camera=(self), microphone=(self), geolocation=(self), payment=(), usb=(), interest-cohort=()",
}

# app -> deployment shape. hosts are the app's production hostnames
# (without the yunedia.com suffix is NOT used; full hosts listed).
APPS = {
    "portal":   dict(hosts=["tools.yunedia.com"], prefixes=None, flags=[],
                     staging_paths=["/", "/categories/time/", "/workspace/"],
                     prod_paths=["/", "/categories/time/"]),
    "time":     dict(hosts=["clock.yunedia.com", "timer.yunedia.com", "stopwatch.yunedia.com", "calendar.yunedia.com"],
                     prefixes="clock,timer,stopwatch,calendar", flags=[],
                     staging_paths=["/clock/", "/timer/"], prod_paths=["/"]),
    "notes":    dict(hosts=["memo.yunedia.com", "list.yunedia.com", "count.yunedia.com"],
                     prefixes="memo,list,count", flags=[],
                     staging_paths=["/memo/", "/list/"], prod_paths=["/"]),
    "qr-text":  dict(hosts=["qr.yunedia.com", "text.yunedia.com", "translate.yunedia.com"],
                     prefixes="qr,text,translate", flags=[],
                     staging_paths=["/qr/", "/text/"], prod_paths=["/"]),
    "calc":     dict(hosts=["calc.yunedia.com"], prefixes=None, flags=[],
                     staging_paths=["/", "/percentage/"], prod_paths=["/", "/percentage/"]),
    "dev":      dict(hosts=["speed.yunedia.com", "seo.yunedia.com"],
                     prefixes="speed,seo", flags=["--speed-upload"],
                     staging_paths=["/speed/", "/seo/"], prod_paths=["/"]),
    "media":    dict(hosts=["pdf.yunedia.com", "image.yunedia.com", "closet.yunedia.com"],
                     prefixes="pdf,image,closet", flags=[],
                     staging_paths=["/pdf/", "/image/"], prod_paths=["/"]),
    "visual":   dict(hosts=["color.yunedia.com", "paint.yunedia.com"],
                     prefixes="color,paint", flags=[],
                     staging_paths=["/color/", "/paint/"], prod_paths=["/"]),
    "study":    dict(hosts=["study.yunedia.com"], prefixes=None, flags=[],
                     staging_paths=["/flashcards/"], prod_paths=["/flashcards/"]),
    "fun":      dict(hosts=["random.yunedia.com", "games.yunedia.com", "fortune.yunedia.com"],
                     prefixes="random,games,fortune", flags=[],
                     staging_paths=["/random/", "/games/"], prod_paths=["/"]),
    "sensors":  dict(hosts=["audio.yunedia.com", "sound.yunedia.com", "compass.yunedia.com", "measure.yunedia.com", "steps.yunedia.com", "score.yunedia.com", "vision.yunedia.com", "health.yunedia.com"],
                     prefixes="audio,sound,compass,measure,steps,score,vision,health", flags=[],
                     staging_paths=["/audio/", "/sound/"], prod_paths=["/"]),
    "finance":  dict(hosts=["finance.yunedia.com"], prefixes=None, flags=[],
                     staging_paths=["/", "/ja/"], prod_paths=["/", "/ja/"]),
    "ai":       dict(hosts=["ai.yunedia.com"], prefixes=None, flags=[],
                     staging_paths=["/image-classification/"], prod_paths=["/image-classification/"]),
    "schedule": dict(hosts=["schedule.yunedia.com"], prefixes=None, flags=[],
                     staging_paths=["/", "/ja/"], prod_paths=["/", "/ja/"]),
    "share":    dict(hosts=["file.yunedia.com", "chat.yunedia.com", "camera.yunedia.com", "location.yunedia.com"],
                     prefixes="file,chat,camera,location", flags=[],
                     staging_paths=["/file/", "/chat/"], prod_paths=["/"]),
    "map":      dict(hosts=["map.yunedia.com"], prefixes=None, flags=[],
                     staging_paths=["/", "/ja/"], prod_paths=["/", "/ja/"]),
    "video":    dict(hosts=["video.yunedia.com"], prefixes=None, flags=[],
                     staging_paths=["/"], prod_paths=["/"]),
}


class StepError(Exception):
    pass


def run(cmd, timeout=600):
    out = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
    return out.returncode, out.stdout, out.stderr


def cf(method, path, body=None):
    args = CF + [method, path]
    if body is not None:
        args += ["--json", json.dumps(body)]
    rc, stdout, stderr = run(args, timeout=120)
    try:
        data = json.loads(stdout)
    except json.JSONDecodeError:
        raise StepError(f"Cloudflare API returned non-JSON for {method} {path}: {stdout[:200]} {stderr[:200]}")
    if not data.get("success"):
        raise StepError(f"Cloudflare API {method} {path} failed: {data.get('errors')}")
    return data["result"]


def get_ruleset():
    return cf("GET", f"/zones/{ZONE}/rulesets/{RULESET}")


def rule_hosts(ruleset):
    expr = ruleset["rules"][0]["expression"]
    return re.findall(r'"([^"]+)"', expr), expr


def head(url):
    req = urllib.request.Request(url, method="HEAD")
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return resp.status, {k.lower(): v for k, v in resp.headers.items()}, resp.headers.get_all
    except urllib.error.HTTPError as e:
        return e.code, {k.lower(): v for k, v in e.headers.items()}, e.headers.get_all


def header_counts(url):
    """Return (status, {header: count}) counting duplicates via raw fetch.

    Parses with splitlines() because subprocess text mode translates
    CRLF to LF; splitting on "\\r\\n" would silently parse nothing
    (found in testing, 2026-11-18: it made Worker-first apps look
    assets-first). Blocks are separated by empty lines; the proxy's
    CONNECT block precedes the real response block.
    """
    rc, stdout, _ = run(["curl", "-sI", url], timeout=60)
    if rc != 0:
        raise StepError(f"curl failed for {url}")
    blocks, current = [], []
    for line in stdout.splitlines():
        if line.strip() == "":
            if current:
                blocks.append(current)
                current = []
        else:
            current.append(line)
    if current:
        blocks.append(current)
    block = blocks[-1]
    status = int(re.search(r"HTTP/[\d.]+ (\d+)", block[0]).group(1))
    counts = {}
    for line in block[1:]:
        if ":" in line:
            name = line.split(":", 1)[0].strip().lower()
            counts[name] = counts.get(name, 0) + 1
    return status, counts


def header_counts_retry(url, attempts=4, gap=20):
    """header_counts with a bounded retry window for 5xx responses.

    Added 2026-11-18 after the notes/ai migrations: a single probe
    taken seconds after a deploy can hit the documented deploy-
    propagation transient (bare 500, self-recovering within a minute;
    see Issue #5 / Track A4) and trigger an unnecessary rollback.
    Only persistent 5xx (all attempts inside the ~60s window) is
    treated as a failure; header mismatches are never retried.
    Returns (status, counts, tries).
    """
    status, counts = header_counts(url)
    tries = 1
    while status >= 500 and tries < attempts:
        time.sleep(gap)
        status, counts = header_counts(url)
        tries += 1
    return status, counts, tries


def first_asset(app):
    astro = REPO / "apps" / app / "dist" / "_astro"
    for f in sorted(astro.iterdir()):
        if f.suffix == ".js":
            return f"/_astro/{f.name}"
    raise StepError(f"no JS asset found in {astro}")


def expect(cond, msg):
    if not cond:
        raise StepError(msg)


def check_header_matrix(app, base, paths_note=""):
    """Full matrix on the primary host; returns list of check strings."""
    spec = APPS[app]
    asset = first_asset(app)
    results = []
    # HTML: full set exactly once
    status, counts, tries = header_counts_retry(base + spec["prod_paths"][0])
    expect(status == 200, f"{base} HTML status {status} after {tries} tries")
    for h in ["content-security-policy"] + [k.lower() for k in INVARIANT_HEADERS]:
        expect(counts.get(h, 0) == 1, f"{base} HTML header {h} count {counts.get(h, 0)}")
    results.append(f"HTML full set x1 (tries={tries})")
    # Asset: invariant 5 exactly once, no CSP
    status, counts, tries = header_counts_retry(base + asset)
    expect(status == 200, f"{base}{asset} status {status} after {tries} tries")
    for k in INVARIANT_HEADERS:
        expect(counts.get(k.lower(), 0) == 1, f"{base}{asset} header {k} count {counts.get(k.lower(), 0)}")
    expect(counts.get("content-security-policy", 0) == 0, f"{base}{asset} unexpectedly has CSP")
    results.append(f"asset invariant-5 x1, CSP 0 (tries={tries})")
    # sw.js / manifest stay Worker-first when present
    dist = REPO / "apps" / app / "dist"
    for extra in ["sw.js", "manifest.webmanifest"]:
        if (dist / extra).exists():
            status, counts, _ = header_counts_retry(base + "/" + extra)
            expect(status == 200 and counts.get("content-security-policy", 0) == 1,
                   f"{base}/{extra} lost Worker headers (status {status})")
            results.append(f"{extra} Worker-first intact")
    # Styled 404 keeps the full set
    status, counts, _ = header_counts_retry(base + "/nonexistent-page-migration-check/")
    expect(status == 404 and counts.get("content-security-policy", 0) == 1,
           f"{base} 404 check failed (status {status})")
    results.append("404 full set")
    return results


def deploy(app, staging, assets_first):
    spec = APPS[app]
    cmd = ["python3", "infra/deploy.py", "--name", f"yunedia-tools-{app}",
           "--dist", f"apps/{app}/dist"]
    if spec["prefixes"]:
        cmd += ["--prefixes", spec["prefixes"]]
    cmd += spec["flags"]
    if staging:
        cmd += ["--staging"]
    if assets_first:
        cmd += ["--assets-first"]
    rc, stdout, stderr = run(cmd, timeout=900)
    tail = "\n".join(stdout.strip().splitlines()[-6:])
    if rc != 0 or "deploy script: HTTP 200 success=True" not in stdout:
        raise StepError(f"deploy.py failed (rc={rc}): {tail} {stderr[-300:]}")
    m = re.search(r"(?:STAGING )?URL: (\S+)", stdout)
    return m.group(1) if m else None


def smoke(base, paths):
    rc, stdout, stderr = run(["node", "scripts/smoke-staging.mjs", base, *paths], timeout=300)
    if rc != 0:
        raise StepError(f"smoke failed against {base} {paths}: {stdout[-400:]} {stderr[-200:]}")
    return stdout.strip().splitlines()[-1]


def main():
    app = sys.argv[1]
    dry_run = "--dry-run" in sys.argv
    rollback_only = "--rollback-only" in sys.argv
    spec = APPS[app]
    record = {"app": app, "started_at": time.strftime("%Y-%m-%dT%H:%M:%S%z"), "steps": []}

    def done(step, detail=""):
        record["steps"].append({"step": step, "detail": detail})
        print(f"[ok] {step} {detail}")

    try:
        if rollback_only:
            url = deploy(app, staging=False, assets_first=False)
            done("rollback deploy (Worker-first)", url or "")
            print(json.dumps(record, indent=2))
            return 0

        # Step 1: snapshot
        ruleset = get_ruleset()
        hosts_now, expr_now = rule_hosts(ruleset)
        version_now = ruleset.get("version")
        primary = f"https://{spec['hosts'][0]}"
        _, counts = header_counts(primary + first_asset(app))
        live_mode = "assets-first" if counts.get("content-security-policy", 0) == 0 else "worker-first"
        done("1 snapshot", f"ruleset v{version_now}, {len(hosts_now)} hosts, live={live_mode}")

        # Step 2: diff preview / idempotency
        to_add = [h for h in spec["hosts"] if h not in hosts_now]
        if not to_add and live_mode == "assets-first":
            done("2 diff", "already migrated (rule + live config) - no-op")
            print("NO-OP: already migrated")
            return 0
        done("2 diff", f"hosts to add: {to_add or 'none'}; live mode: {live_mode}")

        # Step 3: save pre-change state
        RUNS_DIR.mkdir(parents=True, exist_ok=True)
        stamp = time.strftime("%Y%m%d-%H%M%S")
        snap_path = RUNS_DIR / f"{app}-{stamp}-pre.json"
        snap_path.write_text(json.dumps(
            {"ruleset": ruleset, "live_mode": live_mode, "app": app}, indent=2))
        record["snapshot"] = str(snap_path)
        done("3 pre-change saved", str(snap_path))

        if dry_run:
            print("DRY-RUN: no writes performed")
            return 0

        # Steps 4-7: ruleset update with verification (skip if no hosts to add)
        if to_add:
            fresh = get_ruleset()
            if fresh.get("version") != version_now:
                raise StepError("ruleset version changed since snapshot - concurrent modification, aborting")
            new_hosts = hosts_now + to_add
            new_expr = "http.host in {" + " ".join(f'"{h}"' for h in new_hosts) + "}"
            body = {
                "name": ruleset["name"], "description": ruleset.get("description", ""),
                "kind": "zone", "phase": "http_response_headers_transform",
                "rules": [{
                    "ref": "invariant_headers", "expression": new_expr,
                    "description": ruleset["rules"][0].get("description", ""),
                    "action": "rewrite", "enabled": True,
                    "action_parameters": {"headers": {
                        k: {"operation": "set", "value": v} for k, v in INVARIANT_HEADERS.items()}},
                }],
            }
            cf("PUT", f"/zones/{ZONE}/rulesets/{RULESET}", body)
            done("4-5 ruleset updated", new_expr)
            after = get_ruleset()
            hosts_after, _ = rule_hosts(after)
            expect(hosts_after == new_hosts, f"expression mismatch after PUT: {hosts_after}")
            expect(len(after["rules"]) == 1, "rule count changed")
            got = after["rules"][0]["action_parameters"]["headers"]
            for k, v in INVARIANT_HEADERS.items():
                expect(got[k]["value"] == v and got[k]["operation"] == "set",
                       f"header {k} changed unexpectedly")
            done("6-7 ruleset verified", "expression + headers + rule count unchanged otherwise")
        else:
            done("4-7 ruleset", "no host additions needed")

        # Steps 8-9: staging
        staging_url = deploy(app, staging=True, assets_first=True)
        done("8 staging deploy", staging_url or "")
        s = smoke(staging_url, spec["staging_paths"])
        done("9 staging smoke", s)

        # Step 10: production deploy
        deploy(app, staging=False, assets_first=True)
        done("10 production deploy", primary)

        # Step 11: production verification (rollback on failure).
        # 5xx probes retry inside a bounded window (see
        # header_counts_retry); the smoke gets up to 3 attempts for
        # the same reason. Persistent failure still rolls back.
        try:
            checks = check_header_matrix(app, primary)
            s = None
            for attempt in range(3):
                try:
                    s = smoke(primary, spec["prod_paths"])
                    break
                except StepError:
                    if attempt == 2:
                        raise
                    time.sleep(20)
            checks.append(s)
            # Spot-check secondary hosts: HTML 200 + CSP once
            for host in spec["hosts"][1:]:
                status, counts, _ = header_counts_retry(f"https://{host}/")
                expect(status == 200 and counts.get("content-security-policy", 0) == 1,
                       f"secondary host {host} failed (status {status})")
                checks.append(f"{host} OK")
            done("11 production verified", "; ".join(checks))
        except StepError as e:
            print(f"[fail] production verification: {e}")
            print("[rollback] redeploying Worker-first ...")
            deploy(app, staging=False, assets_first=False)
            record["steps"].append({"step": "rollback", "detail": str(e)})
            raise StepError(f"verification failed, rolled back to Worker-first: {e}")

        record["result"] = "MIGRATED"
        print("MIGRATED", app)
        return 0
    except StepError as e:
        record["result"] = f"FAILED: {e}"
        print(f"FAILED: {e}")
        return 1
    finally:
        RUNS_DIR.mkdir(parents=True, exist_ok=True)
        stamp = time.strftime("%Y%m%d-%H%M%S")
        (RUNS_DIR / f"{app}-{stamp}-run.json").write_text(json.dumps(record, indent=2))


if __name__ == "__main__":
    sys.exit(main())
