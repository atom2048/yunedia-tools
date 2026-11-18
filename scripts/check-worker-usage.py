#!/usr/bin/env python3
"""check-worker-usage.py — Phase V-5 Worker usage regression check.

Reads the account billing counter (GraphQL workersInvocationsAdaptive,
the dataset proven in Phase V-3 to match the dashboard counter) for
yesterday (UTC, full day) and today so far, and flags:

  - yesterday's account total above WARN (60,000) or CRITICAL
    (85,000) of the 100,000/day free limit;
  - any single script taking more than 40% of yesterday's total
    (concentration anomaly — the 2026-11-17 outage pattern);
  - today's pace: elapsed-UTC-fraction-adjusted projection above
    CRITICAL.

Runs where the Cloudflare helper is available (the operator VM /
weekly improvement-check cron), NOT in GitHub CI — the API token
never leaves this environment. Exit 1 on CRITICAL, else 0.

Usage: python3 scripts/check-worker-usage.py
"""
import json
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

CF = Path(__file__).resolve().parent.parent.parent / "custom-connectors/custom.cloudflare/bin/cf.py"
ACCOUNT = "bcfe08aa0c948734fe28c1b99e977b43"
WARN, CRITICAL, LIMIT = 60_000, 85_000, 100_000


def day_rows(day):
    q = (
        'query{viewer{accounts(filter:{accountTag:"%s"})'
        '{workersInvocationsAdaptive(limit:100,filter:{datetime_geq:"%sT00:00:00Z",datetime_leq:"%sT23:59:59Z"})'
        "{sum{requests errors}dimensions{scriptName}}}}}"
    ) % (ACCOUNT, day, day)
    out = subprocess.run(
        ["python3", str(CF), "POST", "/graphql", "--json", json.dumps({"query": q})],
        capture_output=True, text=True, timeout=120)
    data = json.loads(out.stdout)
    if not data.get("data"):
        raise RuntimeError(f"GraphQL failed: {out.stdout[:300]}")
    return data["data"]["viewer"]["accounts"][0]["workersInvocationsAdaptive"]


def main():
    now = datetime.now(timezone.utc)
    today = now.strftime("%Y-%m-%d")
    yesterday = (now - timedelta(days=1)).strftime("%Y-%m-%d")
    problems = []

    rows = day_rows(yesterday)
    total = sum(r["sum"]["requests"] for r in rows)
    errors = sum(r["sum"]["errors"] for r in rows)
    print(f"{yesterday} (UTC): account total {total} requests ({total / LIMIT:.0%} of free limit), {errors} errors")
    for r in sorted(rows, key=lambda r: -r["sum"]["requests"])[:5]:
        print(f"  {r['dimensions']['scriptName']}: {r['sum']['requests']}")
    if total >= CRITICAL:
        problems.append(f"CRITICAL: yesterday {total} >= {CRITICAL}")
    elif total >= WARN:
        problems.append(f"WARN: yesterday {total} >= {WARN}")
    for r in rows:
        if total and r["sum"]["requests"] / total > 0.40:
            problems.append(
                f"WARN: {r['dimensions']['scriptName']} concentrated {r['sum']['requests'] / total:.0%} of yesterday")

    rows_t = day_rows(today)
    total_t = sum(r["sum"]["requests"] for r in rows_t)
    frac = (now.hour * 3600 + now.minute * 60 + now.second) / 86400
    projected = total_t / frac if frac > 0.02 else total_t
    print(f"{today} so far: {total_t} requests ({total_t / LIMIT:.0%}), projected full day ~{projected:,.0f}")
    # A linear pace projection overstates front-loaded work days
    # (rollouts/audits cluster in the morning), so pace alone is a
    # WARN; only an actual breach of the threshold today is CRITICAL.
    if total_t >= CRITICAL:
        problems.append(f"CRITICAL: today already {total_t} >= {CRITICAL}")
    elif projected >= CRITICAL:
        problems.append(f"WARN: today's pace projects ~{projected:,.0f} >= {CRITICAL} if sustained")

    for p in problems:
        print(p)
    crit = any(p.startswith("CRITICAL") for p in problems)
    print("worker-usage:", "CRITICAL" if crit else ("warnings" if problems else "ok"))
    return 1 if crit else 0


if __name__ == "__main__":
    sys.exit(main())
