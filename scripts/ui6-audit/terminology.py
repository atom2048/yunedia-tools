#!/usr/bin/env python3
"""Terminology consistency: for 10 core terms, collect every translation
used for the exact English UI label across the shared dict and all
component tables. A locale/term with >1 distinct translation is a
variant case; locations are listed per variant.
"""
import json, collections, re

rows = [json.loads(l) for l in open('/home/hatch/workspace/.tmp/ui6-i18n-audit/strings.jsonl')]
groups = collections.defaultdict(dict)
for r in rows:
    groups[(r['file'], r['dict'], r['keypath'])][r['locale']] = r['value']

TERMS = ["save", "download", "copy", "delete", "clear", "start", "stop", "reset", "settings", "workspace"]
LOCALES = ["ja","es","fr","de","pt-BR","ko","zh-Hans","zh-Hant","hi","ar","id"]

# term -> locale -> value -> [files]
usage = {t: collections.defaultdict(lambda: collections.defaultdict(list)) for t in TERMS}
for (file, dct, kp), per in groups.items():
    en = per.get('en')
    if en is None: continue
    e = en.strip().lower().rstrip('…').rstrip('.')
    for t in TERMS:
        if e == t:
            for loc in LOCALES:
                v = per.get(loc)
                if v is not None:
                    usage[t][loc][v.strip()].append(f"{file} :: {kp}")
            break

print("=== exact-label translations per term/locale ===")
summary = {}
for t in TERMS:
    print(f"\n## {t}")
    var_locales = []
    for loc in LOCALES:
        vals = usage[t][loc]
        if not vals:
            print(f"  {loc:8} (no exact-label use)")
            continue
        flag = "  <-- VARIANTS" if len(vals) > 1 else ""
        if len(vals) > 1: var_locales.append(loc)
        print(f"  {loc:8} {len(vals)} variant(s){flag}")
        for v, files in sorted(vals.items(), key=lambda kv: -len(kv[1])):
            print(f"      {v!r}  x{len(files)}  e.g. {files[0]}")
    summary[t] = var_locales
print("\n=== variant summary (locales with >1 translation for the same English label) ===")
for t, locs in summary.items():
    print(f"  {t}: {locs if locs else 'consistent everywhere'}")
json.dump({t: {loc: {v: fs for v, fs in usage[t][loc].items()} for loc in LOCALES} for t in TERMS},
          open('/home/hatch/workspace/.tmp/ui6-i18n-audit/terminology.json', 'w'), ensure_ascii=False, indent=1)
