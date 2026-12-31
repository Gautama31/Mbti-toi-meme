#!/usr/bin/env python3
"""Après construire.py et traduire.py : titres et descriptions pour Google, adresses officielles, versions par langue, images de partage,
compteur de visites, plan du site, et renvoi des anciennes adresses. Peut être relancé sans risque."""
import json, re, html, datetime
from pathlib import Path
SRC = Path(__file__).resolve().parent; RACINE = SRC.parent; assert (RACINE/'CNAME').exists()
SITE = 'https://mbtitoimeme.com'; LG = ['fr','en','es','it','pt','ru','zh','ko','ar']
# Pages personnelles : elles ne disent rien à quelqu'un qui arrive de Google.
CACHEES = ('mon-voyage/','se-decouvrir/portrait/','se-decouvrir/contre-validation/')
def pages_du_site():
    """Toutes les vraies pages, toutes langues (chemins « en/jeu/ »). Ne regarde que les dossiers fabriqués."""
    o=[]
    for l in LG:
        b = RACINE if l=='fr' else RACINE/l
        for d in ['']+['comprendre','jeu','se-decouvrir','mon-voyage']:
            for f in ([b/'index.html'] if not d else sorted((b/d).rglob('index.html'))):
                if 'http-equiv="refresh"' in f.read_text('utf-8'): continue
                if l=='fr' and d=='jeu' and f.parent.name in LG: continue # anciennes adresses du jeu
                r = str(f.parent.relative_to(RACINE)); o.append('' if r=='.' else r+'/')
    return o
V1 = json.loads((SRC/'i18n/referencement-v1.json').read_text('utf-8')); T = json.loads((SRC/'i18n/referencement.json').read_text('utf-8'))
# Le mot « gratuit » reste ici et dans les descriptions, jamais dans les titres.
MOTS = {'fr':'test MBTI gratuit, jeux MBTI gratuits, 16 types, fonctions cognitives, Jung','en':'free MBTI test, free MBTI games, 16 types, cognitive functions, Jung','es':'test MBTI gratis, juegos MBTI gratis, 16 tipos, funciones cognitivas, Jung','it':'test MBTI gratuito, giochi MBTI gratuiti, 16 tipi, funzioni cognitive, Jung','pt':'teste MBTI gratuito, jogos MBTI gratuitos, 16 tipos, funções cognitivas, Jung','ru':'бесплатный тест MBTI, бесплатные игры MBTI, 16 типов, когнитивные функции, Юнг','zh':'免费 MBTI 测试, 免费 MBTI 小游戏, 16 种类型, 认知功能, 荣格','ko':'무료 MBTI 테스트, 무료 MBTI 게임, 16가지 유형, 인지 기능, 융','ar':'اختبار MBTI مجاني, ألعاب MBTI مجانية, 16 نمطًا, الوظائف المعرفية, يونغ'}
def adresse(l,c): return '/'+('' if l=='fr' else l+'/')+c
if __name__=='__main__':
    E=lambda x:html.escape(x,quote=True); P=pages_du_site(); plan=[]
    noms=[V1[l]['accueil'][3] for l in LG]
    for u in P:
        l=u.split('/')[0] if u.split('/')[0] in LG[1:] else 'fr'; c=u if l=='fr' else u[len(l)+1:]
        f=RACINE/u/'index.html'; s=f.read_text('utf-8'); s=re.sub(r'(?s)<!--ref-->.*?<!--/ref-->\n?','',s)
        if c=='': titre,desc=V1[l]['accueil'][:2]
        elif c=='jeu/confirme/': titre,desc=V1[l]['devine'][:2]
        elif c in T: titre,desc=T[c][l][0]+' · '+V1[l]['accueil'][3],T[c][l][1]
        else: titre=html.unescape(re.search(r'<title>([^<]*)',s)[1]); desc=html.unescape(re.search(r'<meta name="description" content="([^"]*)"',s)[1])
        if c in CACHEES: ref=['<meta name="robots" content="noindex, follow">',f'<link rel="canonical" href="{SITE}{adresse(l,c)}">']
        else:
            img=V1[l]['devine' if c.startswith('jeu/') else 'accueil'][2]; plan.append((l,c))
            ref=['<meta name="robots" content="index, follow, max-image-preview:large">',f'<link rel="canonical" href="{SITE}{adresse(l,c)}">']
            ref+=[f'<link rel="alternate" hreflang="{x}" href="{SITE}{adresse(x,c)}">' for x in LG]+[f'<link rel="alternate" hreflang="x-default" href="{SITE}{adresse("fr",c)}">']
            ref+=[f'<meta name="keywords" content="{E(MOTS[l])}">','<meta property="og:type" content="website">',f'<meta property="og:site_name" content="{E(V1[l]["accueil"][3])}">',f'<meta property="og:url" content="{SITE}{adresse(l,c)}">',f'<meta property="og:title" content="{E(V1[l]["accueil"][3] if not c else V1[l]["devine"][3] if c=="jeu/confirme/" else titre)}">',f'<meta property="og:description" content="{E(desc)}">',f'<meta property="og:image" content="{SITE}{img}">','<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',f'<meta property="og:locale" content="{V1[l]["accueil"][4]}">','<meta name="twitter:card" content="summary_large_image">']
            if not c: ref.append('<script type="application/ld+json">'+json.dumps({"@context":"https://schema.org","@type":"WebApplication","name":noms[LG.index(l)],"alternateName":[n for n in noms if n!=noms[LG.index(l)]],"url":SITE+adresse(l,c),"image":SITE+img,"description":desc,"applicationCategory":"EducationalApplication","operatingSystem":"Web, Android, iOS","inLanguage":l,"isAccessibleForFree":True,"offers":{"@type":"Offer","price":"0","priceCurrency":"EUR"}},ensure_ascii=False)+'</script>')
        # Anciens liens « ?lang=xx », et langue choisie sur l'ancienne version du site (reprise une seule fois).
        if u in ('','jeu/'): ref.append("<script>(function(){try{var q=new URLSearchParams(location.search).get('lang'),k='mtm-v2-langue';if(!q&&!localStorage.getItem(k))q=JSON.parse(localStorage.getItem('mbti-toi-meme-v1')||'{}').lang;localStorage.setItem(k,'1');if(/^(en|es|it|pt|ru|zh|ko|ar)$/.test(q))location.replace('/'+q+location.pathname)}catch(e){}})()</script>")
        ref.append('<script data-goatcounter="https://gautama31.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>')
        s=re.sub(r'<meta name="robots"[^>]*>\n?','',s); s=re.sub(r'<title>[^<]*</title>',lambda m:'<title>'+E(titre)+'</title>',s,count=1); s=re.sub(r'<meta name="description" content="[^"]*">',lambda m:f'<meta name="description" content="{E(desc)}">',s,count=1)
        assert s.count('<title>')==1; s=s.replace('<title>','<!--ref-->'+'\n'.join(ref)+'<!--/ref-->\n<title>',1); f.write_text(s,'utf-8')
    auj=datetime.date.today().isoformat()
    (RACINE/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+''.join(f'<url><loc>{SITE}{adresse(l,c)}</loc><lastmod>{auj}</lastmod>'+''.join(f'<xhtml:link rel="alternate" hreflang="{x}" href="{SITE}{adresse(x,c)}"/>' for x in LG)+'</url>\n' for l,c in plan)+'</urlset>\n','utf-8')
    # Anciennes adresses : renvoi immédiat, en gardant ?type=… et l'image de partage.
    def renvoi(vieux,u,l='fr',k='accueil'):
        t,desc,img,og,_=V1[l][k]; d=RACINE/vieux; d.mkdir(parents=True,exist_ok=True)
        (d/'index.html').write_text(f'<!DOCTYPE html>\n<html lang="{l}"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url={u}"><link rel="canonical" href="{SITE}{u}"><title>{E(t)}</title><meta property="og:title" content="{E(og)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{SITE}{u}"><meta property="og:image" content="{SITE}{img}"><meta name="twitter:card" content="summary_large_image"><script>location.replace("{u}"+location.search+location.hash)</script></head><body><a href="{u}">{E(og)}</a></body></html>\n','utf-8')
    for l in LG[1:]: renvoi('jeu/'+l,adresse(l,'jeu/confirme/'),l,'devine')
    for u in P: renvoi('v2/'+u,'/'+u,u.split('/')[0] if u.split('/')[0] in LG[1:] else 'fr')
    for a,u in [('jouer/'+c,'/jeu/'+c) for c in ('','debutant/','intermediaire/','confirme/')]+[('voyage/','/comprendre/conte/')]: renvoi('v2/'+a,u)
    print(len(P),'pages,',len(plan),'dans le plan du site')
    import horsligne; horsligne.main()
