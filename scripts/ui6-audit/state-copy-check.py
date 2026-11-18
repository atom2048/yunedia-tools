#!/usr/bin/env python3
"""State-copy coverage: for sampled components (2+ per template class A-I)
plus the shared packages/i18n dict, verify every locale's string values
actually ship in the app's dist (JS/HTML text), and flag values that are
missing from dist or identical to en at runtime (fallback).

A value counts as PRESENT if the raw string, its JSON-escaped form, its
\\uXXXX-escaped form, or its first line appears in the app dist corpus.
"""
import json, os, re, sys, collections

ROOT = '/home/hatch/workspace/yunedia-tools'
rows = [json.loads(l) for l in open('/home/hatch/workspace/.tmp/ui6-i18n-audit/strings.jsonl')]

SAMPLE = {
    'A': [('time', 'apps/time/src/components/Pomodoro.tsx'),
          ('time', 'apps/time/src/components/Stopwatch.tsx')],
    'B': [('calc', 'apps/calc/src/components/TaxCalculator.tsx'),
          ('finance', 'apps/finance/src/components/AssetTracker.tsx')],
    'C': [('dev', 'apps/dev/src/components/JsonFormatter.tsx'),
          ('qr-text', 'apps/qr-text/src/components/TextCompare.tsx')],
    'D': [('media', 'apps/media/src/components/PdfTools.tsx'),
          ('video', 'apps/video/src/components/VideoProcessor.tsx'),
          ('video', 'apps/video/src/components/video-processor-strings.ts')],
    'E': [('visual', 'apps/visual/src/components/Paint.tsx'),
          ('sensors', 'apps/sensors/src/components/VolumeMeter.tsx')],
    'F': [('ai', 'apps/ai/src/components/ImageClassification.tsx'),
          ('ai', 'apps/ai/src/components/Summarize.tsx')],
    'G': [('study', 'apps/study/src/components/Flashcards.tsx'),
          ('study', 'apps/study/src/components/StatisticsCalculator.tsx')],
    'H': [('portal', 'apps/portal/src/components/WorkflowStudio.tsx'),
          ('portal', 'apps/portal/src/components/Workspace.tsx')],
    'I': [('share', 'apps/share/src/components/ChatRoom.tsx'),
          ('share', 'apps/share/src/components/FileShare.tsx')],
    'SHARED': [('portal', 'packages/i18n/src/index.ts'),
               ('share', 'packages/i18n/src/index.ts')],
}

STATE_RE = re.compile(r'(state|status|process|progress|load|done|complete|success|error|fail|empty|unsaved|warn|permission|denied|grant|saved|copied|toast|notif|connect|disconnect|reconnect|wait|ready|sent|received|expired|invalid|busy|pending|working|running|stopped|paused|recording|upload|download(ed)?|creat(ed|ing)|delet(ed|ing)|remov(ed|ing)|add(ed)?|clear(ed)?|reset|no[A-Z]|none)', re.I)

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
                except OSError:
                    pass
    c = '\n'.join(parts)
    _corpus[app] = c
    return c

def present(value, corp):
    if not value.strip(): return True
    cands = [value,
             json.dumps(value, ensure_ascii=False)[1:-1],
             json.dumps(value, ensure_ascii=True)[1:-1],
             value.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')]
    first = value.split('\n')[0]
    if len(first) >= 6: cands.append(first)
    return any(c in corp for c in cands if c)

LOCALES = ["en","ja","es","fr","de","pt-BR","ko","zh-Hans","zh-Hant","hi","ar","id"]
report = {}
problems = []
for cls, items in SAMPLE.items():
    for app, file in items:
        frows = [r for r in rows if r['file'] == file]
        groups = collections.defaultdict(dict)
        for r in frows:
            groups[(r['dict'], r['keypath'])][r['locale']] = r['value']
        corp = corpus(app)
        checked = 0; missing_dist = []; missing_locale = []; en_identical = []
        state_checked = 0; state_problems = []
        for (dct, kp), per in groups.items():
            en = per.get('en')
            if en is None: continue
            is_state = bool(STATE_RE.search(kp) or STATE_RE.search(en))
            for loc in LOCALES:
                v = per.get(loc)
                if v is None:
                    missing_locale.append((kp, loc)); continue
                checked += 1
                if is_state: state_checked += 1
                if not present(v, corp):
                    missing_dist.append((kp, loc, v[:60]))
                    if is_state: state_problems.append(('missing-in-dist', kp, loc, v[:60]))
                if loc != 'en' and v == en and len(v.strip()) >= 4 and re.search(r'[A-Za-z]{3,}', v):
                    en_identical.append((kp, loc, v[:60]))
                    if is_state: state_problems.append(('identical-to-en', kp, loc, v[:60]))
        key = f"{cls}:{file}"
        report[key] = {'app': app, 'groups': len(groups), 'values_checked': checked,
                       'state_values_checked': state_checked,
                       'missing_locale': missing_locale, 'missing_dist': missing_dist,
                       'en_identical': en_identical, 'state_problems': state_problems}
        for kind, kp, loc, v in state_problems:
            problems.append({'class': cls, 'file': file, 'kind': kind, 'keypath': kp, 'locale': loc, 'value': v})

print(json.dumps(report, ensure_ascii=False, indent=1))
print('\n=== STATE problems:', len(problems))
for p in problems: print(p)
json.dump({'report': report, 'state_problems': problems},
          open('/home/hatch/workspace/.tmp/ui6-i18n-audit/state-copy-results.json', 'w'),
          ensure_ascii=False, indent=1)
