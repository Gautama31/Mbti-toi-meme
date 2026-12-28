import re,os,shutil,sys,time,html
sys.path.insert(0,'/home/claude/og');from data import APPSEO,GAMESEO,LOC
out='/home/claude/mbti-toi-meme';B='https://mbtitoimeme.com'
LS=['fr','en','es','it','pt','ru','zh','ko','ar']
os.makedirs(out+'/og',exist_ok=True)
for L in LS:
    shutil.copy(f'/home/claude/og/og-app-{L}.png',f'{out}/og/app-{L}.png');shutil.copy(f'/home/claude/og/og-jeu-{L}.png',f'{out}/og/jeu-{L}.png')
E=lambda s:html.escape(s,quote=True)
def setmeta(h,attr,key,val):
    pat=re.compile(r'<meta %s="%s" content="[^"]*">'%(attr,re.escape(key)))
    new='<meta %s="%s" content="%s">'%(attr,key,E(val))
    if pat.search(h): return pat.sub(lambda m:new,h,count=1)
    return h.replace('</head>',new+'\n</head>',1)
def common(h,L,url,img,t,d,title,alts):
    h=re.sub(r'<html lang="[a-z]+"[^>]*>','<html lang="%s"%s>'%(L,' dir="rtl"' if L=='ar' else ''),h,count=1)
    h=re.sub(r'<title>[^<]*</title>','<title>%s</title>'%E(title),h,count=1)
    h=setmeta(h,'name','description',d)
    for k,v in [('og:type','website'),('og:url',url),('og:title',t),('og:description',d),('og:image',img),('og:image:width','1200'),('og:image:height','630'),('og:locale',LOC[L])]:h=setmeta(h,'property',k,v)
    h=setmeta(h,'name','twitter:card','summary_large_image');h=setmeta(h,'name','twitter:image',img)
    h=re.sub(r'<link rel="canonical" href="[^"]*">\n?','',h);h=re.sub(r'<link rel="alternate" hreflang="[^"]*" href="[^"]*">\n?','',h)
    links='<link rel="canonical" href="%s">\n'%url+''.join('<link rel="alternate" hreflang="%s" href="%s">\n'%(k,v) for k,v in alts)
    h=h.replace('</head>',links+'</head>',1)
    if L!='fr': h=re.sub(r'(<head>\n?)',r'\1<script>window.__LANG="%s"</script>\n'%L,h,count=1)
    return h
# --- app ---
fr=open(out+'/index.html',encoding='utf-8').read()
tb=re.search(r"TITLES=\{fr:'MBTI Toi-même · [^}]*\}",fr).group(0)
TIT=dict(re.findall(r"(\w\w):'([^']*)'",tb))
au=lambda L:B+'/'+('' if L=='fr' else L+'/')
alts=[(L,au(L)) for L in LS]+[('x-default',B+'/')]
S0=re.search(r'<div id="app"><div class="pad" style="padding:24px 20px">.*?</div></div>',fr,re.S).group(0)
for L in LS:
    img=B+('/og.png' if L=='fr' else '/og/app-%s.png'%L)
    h=common(fr,L,au(L),img,APPSEO[L][0],APPSEO[L][1],TIT[L],alts)
    if L=='fr': open(out+'/index.html','w',encoding='utf-8').write(h);continue
    h=h.replace('href="manifest.webmanifest"','href="/manifest.webmanifest"').replace('href="icons/','href="/icons/').replace("register('sw.js')","register('/sw.js')")
    h=h.replace(S0,'<div id="app"><div class="pad" style="padding:24px 20px"><h1 style="font-size:28px;margin:0 0 12px">%s</h1><p>%s</p></div></div>'%(E(TIT[L]),E(APPSEO[L][1])))
    os.makedirs(f'{out}/{L}',exist_ok=True);open(f'{out}/{L}/index.html','w',encoding='utf-8').write(h)
# --- jeu ---
import json
jf=open('/home/claude/jeu/index.html',encoding='utf-8').read()
ju=lambda L:B+'/jeu/'+('' if L=='fr' else L+'/')
jalts=[(L,ju(L)) for L in LS]+[('x-default',B+'/jeu/')]
for L in LS:
    dt=json.load(open(f'/home/claude/jeu/i18n_{L}.json'))['ui']['docTitle']
    img=B+('/jeu/og-jeu.png' if L=='fr' else '/og/jeu-%s.png'%L)
    h=common(jf,L,ju(L),img,GAMESEO[L][0],GAMESEO[L][1],dt,jalts)
    d=out+'/jeu'+('' if L=='fr' else '/'+L);os.makedirs(d,exist_ok=True);open(d+'/index.html','w',encoding='utf-8').write(h)
# sitemap
urls=[au(L) for L in LS]+[ju(L) for L in LS]
open(out+'/sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('<url><loc>%s</loc><lastmod>%s</lastmod></url>\n'%(u,time.strftime('%Y-%m-%d')) for u in urls)+'</urlset>\n')
print('pages ok')
