#!/usr/bin/env python3
"""Compare layout-raw.json element geometry per (page, width, path)
against the en control. Flags:
  CLIP   - locale element has scrollWidth-clientWidth > 1 with
           whiteSpace=nowrap or overflowX=hidden (text cut off)
  WRAP3  - locale element wraps to >=3 lines where en is 1 line
  GROW   - locale element height >= 2.2x en height with more lines
Also lists page-level horizontal overflow per locale/width and the
ar RTL detail records.
"""
import json, collections

recs = json.load(open('/home/hatch/workspace/.tmp/ui6-i18n-audit/layout-raw.json'))
by = {}
for r in recs:
    if 'missing' in r: 
        print('MISSING FILE', r['label'], r['locale'], r['width'], r['missing'])
        continue
    by[(r['label'], r['width'], r['locale'])] = r

flags = []
overflow_pages = []
for (label, width, locale), r in sorted(by.items()):
    if r['docOverflowX'] > 1:
        overflow_pages.append((label, locale, width, r['docOverflowX']))
    if locale == 'en': continue
    en = by.get((label, width, 'en'))
    if not en: continue
    en_els = {e['path']: e for e in en['els']}
    for e in r['els']:
        b = en_els.get(e['path'])
        if not b: continue
        dx = e['sw'] - e['cw']
        if dx > 1 and (e['ws'] == 'nowrap' or e['ox'] == 'hidden'):
            flags.append(('CLIP', label, locale, width, e, dx))
        if e['lines'] and b['lines'] and e['lines'] >= 3 and b['lines'] <= 1:
            flags.append(('WRAP3', label, locale, width, e, f"lines {b['lines']}->{e['lines']}"))
        elif e['lines'] and b['lines'] and e['lines'] > b['lines'] and e['ch'] >= 2.2 * max(1, b['ch']):
            flags.append(('GROW', label, locale, width, e, f"lines {b['lines']}->{e['lines']}, h {b['ch']}->{e['ch']}"))

print(f"total flags: {len(flags)}")
cnt = collections.Counter((f[0], f[2]) for f in flags)
print(cnt)
for kind, label, locale, width, e, note in flags:
    print(f"{kind:6} {label:16} {locale:6} w{width} <{e['tag']}> {e['cls'][:26]:26} {str(note):22} {e['text'][:52]!r}")
print("\n=== page-level doc overflow (scrollWidth - innerWidth > 1) ===")
for x in overflow_pages: print(x)
print("\n=== RTL detail (ar) ===")
for (label, width, locale), r in sorted(by.items()):
    if locale != 'ar' or 'rtlDetail' not in r: continue
    d = r['rtlDetail']
    print(f"-- {label} w{width} dir={r['rtl']['dir']} lang={r['rtl']['lang']} skipLink={d['skipLink']}")
    for x in d['ltrText'][:6]: print('   LTR-text:', x)
    for x in d['arrows'][:6]: print('   arrow:', x)
    for x in d['leftAligned'][:4]: print('   left-aligned:', x)
    for x in d['outOfViewport'][:6]: print('   out-of-viewport:', x)
json.dump([{'kind': k, 'page': l, 'locale': loc, 'width': w,
            'tag': e['tag'], 'cls': e['cls'], 'text': e['text'], 'note': str(n),
            'cw': e['cw'], 'sw': e['sw'], 'ch': e['ch'], 'lines': e['lines']}
           for k, l, loc, w, e, n in flags],
          open('/home/hatch/workspace/.tmp/ui6-i18n-audit/layout-flags.json', 'w'),
          ensure_ascii=False, indent=1)
