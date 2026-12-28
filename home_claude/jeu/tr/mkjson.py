import json,sys,importlib.util
L=sys.argv[1]
spec=importlib.util.spec_from_file_location('m',f'/home/claude/jeu/tr/{L}.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
fr=json.load(open('/home/claude/jeu/i18n_fr.json'))
assert set(m.ui)==set(fr['ui']),set(fr['ui'])^set(m.ui)
for k in fr['conv']:
    assert len(m.conv[k][1])==len(fr['conv'][k]['m']),(k,len(m.conv[k][1]),len(fr['conv'][k]['m']))
assert set(m.sur)==set(fr['sur']) and set(m.lab)==set(fr['lab'])
out={'names':getattr(m,'names',{}),'ui':m.ui,'lab':m.lab,'sur':m.sur,'conv':{k:{'title':v[0],'m':v[1]} for k,v in m.conv.items()}}
json.dump(out,open(f'/home/claude/jeu/i18n_{L}.json','w'),ensure_ascii=False)
print(L,'ok')
