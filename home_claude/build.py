import json, sys
src, data_path, out = sys.argv[1], sys.argv[2], sys.argv[3]
d = json.load(open(data_path, encoding='utf-8'))['tables']
types = {t['code']: {'nom': t['nom'], 'temp': t['temperament']} for t in d['types']}
piles = {}
for r in sorted(d['piles'], key=lambda r: (r['type'], r['rang'])):
    piles.setdefault(r['type'], []).append(r['fonction'])
fn = {f['code']: {'lib': f['libelle'], 'ess': f['essence'], 'desc': f['description'], 'fam': f['famille']} for f in d['fonctions']}
pos = [{'r': p['rang'], 'nom': p['nom'], 'role': p['role']} for p in sorted(d['positions'], key=lambda p: p['rang'])]
assert len(piles) == 16 and all(len(v) == 8 for v in piles.values())
blob = json.dumps({'types': types, 'piles': piles, 'fn': fn, 'pos': pos}, ensure_ascii=False).replace('</', '<\\/')
import os
i18n = open('/home/claude/i18n/i18n.json', encoding='utf-8').read().replace('</', '<\\/') if os.path.exists('/home/claude/i18n/i18n.json') else 'null'
html = open(src, encoding='utf-8').read().replace('/*__DATA__*/null', blob).replace('/*__I18N__*/null', i18n)
open(out, 'w', encoding='utf-8').write(html)
print(len(html))
