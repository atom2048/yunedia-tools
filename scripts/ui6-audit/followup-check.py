#!/usr/bin/env python3
"""Follow-up verification for the four sources the main state check could
not group correctly:
  1. apps/video/src/components/video-processor-strings.ts (per-locale consts)
  2. packages/i18n/src/index.ts (per-locale consts, pattern B rows only)
  3. apps/portal/src/i18n/content.ts (WorkflowStudio/portal content; pattern A)
  4. visual overlay leaves (dict == 'visual') vs apps/visual dist
Regroups by (file, keypath) across dict instances; checks per-locale
coverage, en-identity, and literal presence in the owning app's dist.
"""
import json, os, re, collections

ROOT = '/home/hatch/workspace/yunedia-tools'
rows = [json.loads(l) for l in open('/home/hatch/workspace/.tmp/ui6-i18n-audit/strings.jsonl')]
LOCALES = ["en","ja","es","fr","de","pt-BR","ko","zh-Hans","zh-Hant","hi","ar","id"]

_corpus = {}
def corpus(app):
    if app in _corpus: return _corpus[app]
    d = os.path.join(ROOT, 'apps', app, 'dist')
    parts = []
    for dp, _, fns in os.walk(d):
        for fn in fns:
            if fn.endswith(('.js', '.html', '.json', '.mjs')):
                try:
                    with open(os.path.join(dp, fn), encoding='utf8', errors='ignore') as f:
                        parts.append(f.read())
                except OSError: pass
    c = '\n'.join(parts); _corpus[app] = c; return c

def present(value, corp):
    if not value.strip(): return True
    cands = [value, json.dumps(value, ensure_ascii=False)[1:-1],
             json.dumps(value, ensure_ascii=True)[1:-1],
             value.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')]
    first = value.split('\n')[0]
    if len(first) >= 6: cands.append(first)
    return any(c in corp for c in cands if c)

def check(label, sel_rows, app):
    groups = collections.defaultdict(lambda: collections.defaultdict(set))
    for r in sel_rows:
        groups[r['keypath']][r['locale']].add(r['value'])
    corp = corpus(app)
    n_keys = len(groups); checked = 0
    miss_loc = []; miss_dist = []; ident = []
    for kp, per in groups.items():
        en_vals = per.get('en', set())
        for loc in LOCALES:
            vals = per.get(loc)
            if not vals:
                if en_vals: miss_loc.append((kp, loc))
                continue
            for v in vals:
                checked += 1
                if not present(v, corp): miss_dist.append((kp, loc, v[:70]))
                if loc != 'en' and v in en_vals and len(v.strip()) >= 4 and re.search(r'[A-Za-z]{3,}', v):
                    ident.append((kp, loc, v[:70]))
    print(f"== {label}: keys={n_keys} values_checked={checked} missing_locale={len(miss_loc)} missing_dist={len(miss_dist)} identical_en={len(ident)}")
    for x in miss_loc[:15]: print('   missLoc', x)
    for x in miss_dist[:25]: print('   missDist', x)
    for x in ident[:25]: print('   ident', x)
    return {'label': label, 'keys': n_keys, 'checked': checked,
            'missing_locale': miss_loc, 'missing_dist': miss_dist, 'identical': ident}

results = []
results.append(check('video-processor-strings.ts',
                     [r for r in rows if r['file'] == 'apps/video/src/components/video-processor-strings.ts'], 'video'))
results.append(check('packages/i18n (pattern B)',
                     [r for r in rows if r['file'] == 'packages/i18n/src/index.ts' and r['dict'].startswith('B@')], 'portal'))
results.append(check('packages/i18n in share dist',
                     [r for r in rows if r['file'] == 'packages/i18n/src/index.ts' and r['dict'].startswith('B@')], 'share'))
results.append(check('portal content.ts',
                     [r for r in rows if r['file'] == 'apps/portal/src/i18n/content.ts'], 'portal'))
results.append(check('visual overlay leaves',
                     [r for r in rows if r['dict'] == 'visual'], 'visual'))
json.dump(results, open('/home/hatch/workspace/.tmp/ui6-i18n-audit/followup-results.json', 'w'), ensure_ascii=False, indent=1)
