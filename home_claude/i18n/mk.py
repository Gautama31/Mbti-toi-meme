import json,sys
cat=json.load(open('/home/claude/i18n/catalog.json',encoding='utf8'))
keys=[k for k,_ in cat]
out={}
import glob,re
for L in ['en','es','ru','zh','ar','it','pt','ko']:
    d={}
    for f in sorted(glob.glob(f'/home/claude/i18n/{L}_*.tsv')):
        for line in open(f,encoding='utf8'):
            line=line.rstrip('\n')
            if '\t' not in line: continue
            i,t=line.split('\t',1)
            if i.startswith('K:'):   # keyed extra entries
                d[i[2:]]=t
            else: d[keys[int(i)]]=t
    d.pop('undefined',None)
    out[L]=d
json.dump(out,open('/home/claude/i18n/i18n.json','w',encoding='utf8'),ensure_ascii=False)
print({L:len(v) for L,v in out.items()})
