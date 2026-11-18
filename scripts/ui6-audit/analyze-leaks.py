#!/usr/bin/env python3
"""English-identical (fallback leak) analysis over extracted string instances.

Exclusion rules (a value identical to en is NOT counted as a leak when):
  E1 it contains no letters at all (numbers, symbols, punctuation, units-only);
  E2 it is a URL / path / email / file name (contains '://', starts with '/'
     or '#', or ends in a known file extension);
  E3 it consists solely of brand tokens (Yunedia / Tools);
  E4 it is an all-caps acronym or unit cluster (no lowercase letters,
     length <= 10);
  E5 it is placeholder-only ({name}, %s, ...) or a single character;
  E6 it is in the explicit unit/format allowlist below.
Classification of surviving identical values:
  STRONG   - >=2 words or >=12 chars, with a lowercase Latin run >=3;
             for non-Latin locales any such value is strong evidence.
  MODERATE - non-Latin locale (ja/ko/zh/hi/ar), single Latin word >=4 chars.
  WEAK     - Latin-script locale (es/fr/de/pt-BR/id), single word <12 chars
             (plausible cognate, e.g. de 'Timer'); counted separately.
"""
import json, re, sys, collections

rows = [json.loads(l) for l in open('/home/hatch/workspace/.tmp/ui6-i18n-audit/strings.jsonl')]
# dedup
seen = set(); uniq = []
for r in rows:
    k = (r['file'], r['dict'], r['keypath'], r['locale'], r['value'])
    if k in seen: continue
    seen.add(k); uniq.append(r)
rows = uniq

groups = collections.defaultdict(dict)
for r in rows:
    groups[(r['file'], r['dict'], r['keypath'])][r['locale']] = r['value']

UNITS = {"px","%","°C","°F","kg","g","mg","cm","mm","m","km","s","ms","min","h","hr",
         "KB","MB","GB","TB","Hz","kHz","MHz","dB","BPM","kcal","cal","BMI","QR","PDF",
         "URL","JSON","CSV","HTML","CSS","SVG","PNG","JPG","JPEG","MP3","MP4","WAV",
         "AI","ID","USB","GPS","UTC","GMT","AM","PM","OK","en-US"}
BRAND = {"yunedia", "tools"}

def excluded(v):
    s = v.strip()
    if len(s) <= 1: return True
    if not re.search(r'[A-Za-zÀ-ɏ一-鿿぀-ヿ가-힯ऀ-ॏ؀-ۿ]', s): return True  # E1
    if '://' in s or s.startswith('/') or s.startswith('#') or re.search(r'\.(png|svg|jpe?g|json|html|css|js|webp|ico|woff2?)$', s): return True  # E2
    toks = re.findall(r"[A-Za-z]+", s.lower())
    if toks and all(t in BRAND for t in toks) and len(s) <= 20: return True  # E3
    if not re.search(r'[a-zà-ɏ]', s) and len(s) <= 10: return True  # E4
    rest = re.sub(r'\{[^}]*\}|%[sdif%]|&[a-z]+;', '', s).strip()
    if not rest: return True  # E5
    if s in UNITS: return True  # E6
    return False

NONLATIN = {"ja", "ko", "zh-Hans", "zh-Hant", "hi", "ar"}

def classify(loc, v):
    s = v.strip()
    words = s.split()
    latin_run = re.search(r'[a-z]{3,}', s)
    if (len(words) >= 2 or len(s) >= 12) and latin_run:
        return "STRONG"
    if loc in NONLATIN and len(s) >= 4 and re.search(r'[A-Za-z]{4,}', s):
        return "MODERATE"
    if loc not in NONLATIN and len(words) == 1 and len(s) < 12:
        return "WEAK"
    if len(words) >= 2 or len(s) >= 12:
        return "STRONG"
    return "WEAK"

LOCALES = ["ja","es","fr","de","pt-BR","ko","zh-Hans","zh-Hant","hi","ar","id"]
per_locale = {l: collections.Counter() for l in LOCALES}
denominator = collections.Counter()
findings = []
for (file, dct, keypath), per in groups.items():
    en = per.get('en')
    if en is None or not en.strip():
        continue
    for loc in LOCALES:
        v = per.get(loc)
        if v is None:
            continue
        denominator[loc] += 1
        if v == en and not excluded(v):
            cls = classify(loc, v)
            per_locale[loc][cls] += 1
            findings.append({"file": file, "dict": dct, "keypath": keypath,
                             "locale": loc, "class": cls, "value": v})
        elif v != en:
            per_locale[loc]["translated"] += 1

print("=== per-locale identical-to-en analysis ===")
print(f"{'locale':8} {'compared':>8} {'STRONG':>7} {'MODERATE':>9} {'WEAK':>6} {'translated':>10}")
for loc in LOCALES:
    c = per_locale[loc]
    print(f"{loc:8} {denominator[loc]:>8} {c['STRONG']:>7} {c['MODERATE']:>9} {c['WEAK']:>6} {c['translated']:>10}")

json.dump(findings, open('/home/hatch/workspace/.tmp/ui6-i18n-audit/leak-findings.json','w'), ensure_ascii=False, indent=1)
print("\ntotal findings:", len(findings))
print("\n=== STRONG by file ===")
sf = collections.Counter(f['file'] for f in findings if f['class']=='STRONG')
for f, n in sf.most_common(30): print(f"{n:5}  {f}")
print("\n=== sample STRONG ===")
for f in [x for x in findings if x['class']=='STRONG'][:40]:
    print(f"{f['locale']:8} {f['file']} :: {f['keypath']} :: {f['value'][:90]!r}")
print("\n=== sample MODERATE ===")
for f in [x for x in findings if x['class']=='MODERATE'][:25]:
    print(f"{f['locale']:8} {f['file']} :: {f['keypath']} :: {f['value'][:90]!r}")
