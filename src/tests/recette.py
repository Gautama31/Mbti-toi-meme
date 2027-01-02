#!/usr/bin/env python3
"""Recette V2 : règles, liens, laboratoire, isolation. Usage : python3 src/tests/recette.py [dossier_captures]"""
import re, sys, json, threading, functools, http.server
from pathlib import Path
from playwright.sync_api import sync_playwright
V2=Path(__file__).resolve().parents[2]; RACINE=V2; CAP=Path(sys.argv[1]) if len(sys.argv)>1 else None
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(RACINE))); threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_port}'; L='/comprendre/laboratoire/'; ko=[]; n=0
norm=lambda s:s.replace('\u00a0',' ')
def ok(nom,c):
    global n; n+=1
    if not c: ko.append(nom); print('ÉCHEC',nom)
sys.path.insert(0,str(V2/'src')); from referencement import pages_du_site, CACHEES; PAGES=['/'+x for x in pages_du_site()]
V1='{"v":"cc","rev":"INFJ","fin":null,"lang":"fr"}'
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':390,'height':844}); g=c.new_page(); err=[]
    g.route('**/*',lambda r:r.continue_() if r.request.url.startswith(U) else r.abort())
    g.on('pageerror',lambda e:err.append(str(e))); g.on('response',lambda r:err.append(f'{r.status} {r.url}') if r.status>=400 else None)
    g.goto(U+'/')
    piles=json.loads((V2/'src/referentiel/piles_v1.json').read_text())
    r=g.evaluate("async()=>{const m=await import('/assets/regles.js');return Object.fromEntries(m.TYPES.map(t=>[t,m.pile(t)]))}")
    ok('16 piles identiques à la V1',r==piles)
    liens=set()
    for u in PAGES:
        g.goto(U+u); ok('visible de Google '+u,('noindex' in g.get_attribute('meta[name=robots]','content'))==any(u.endswith(z) for z in CACHEES)); ok('compteur '+u,g.locator('script[data-goatcounter]').count()==1); ok('adresse officielle '+u,g.get_attribute('link[rel=canonical]','href')=='https://mbtitoimeme.com'+u); ok('neuf versions '+u,g.locator('link[hreflang]').count()==(0 if any(u.endswith(z) for z in CACHEES) else 10)); ok('9 langues '+u,g.locator('.lch').count()==9); ok('un h1 '+u,g.locator('h1').count()==1)
        liens|=set(g.evaluate("[...document.querySelectorAll('main a,nav a,header a')].filter(a=>a.origin===location.origin).map(a=>a.pathname)"))
        for w in (320,360,366,390,768,1280):
            g.set_viewport_size({'width':w,'height':844}); ok(f'débordement {w} {u}',g.evaluate('document.documentElement.scrollWidth<=innerWidth')); ok(f'langues à l’écran {w} {u}',g.evaluate("(()=>{const l=[...document.querySelectorAll('.lch')],f=innerWidth-15;return l.every((b,i)=>{const r=b.getBoundingClientRect();const rtl=document.dir==='rtl',v=i&&l[i-1].getBoundingClientRect();return r.right<=f&&r.left>=15&&b.scrollWidth<=b.clientWidth+1&&(!i||(rtl?r.right<=v.left:r.left>=v.right))})})()")); ok(f'texte coupé {w} {u}',g.evaluate("[...document.querySelectorAll('main *:not(svg *),.nav *:not(svg *)')].filter(e=>e.offsetParent&&!e.closest('svg')).every(e=>{const r=e.getBoundingClientRect(),q=e.parentElement.getBoundingClientRect();return r.width===0||r.right<=q.right+1.5&&r.left>=q.left-1.5})"))
            if CAP and w in(390,1280): g.screenshot(path=str(CAP/(u.strip('/').replace('/','_')+f'_{w}.png')),full_page=True)
        g.set_viewport_size({'width':390,'height':844})
    for l in liens: ok('lien '+l,l.startswith('/') and (RACINE/l.strip('/')/'index.html').exists())
    for z in('','debutant/','intermediaire/','confirme/'): g.goto(U+'/v2/jouer/'+z); g.wait_for_url(U+'/jeu/'+z); ok('redirection '+z,g.locator('h1').count()==1)
    g.goto(U+'/v2/voyage/'); g.wait_for_url(U+'/comprendre/conte/'); ok('ancien voyage vers le conte',not any('/voyage/' in l for l in liens if 'mon-voyage' not in l))
    # Anciennes adresses : liens déjà partagés, Google, applications installées
    for vieux,neuf in (('/v2/','/'),('/v2/en/','/en/'),('/v2/comprendre/laboratoire/?type=INFJ','/comprendre/laboratoire/?type=INFJ'),('/v2/ar/jeu/confirme/','/ar/jeu/confirme/'),('/jeu/en/','/en/jeu/confirme/'),('/jeu/ar/','/ar/jeu/confirme/'),('/jeu-d0a71e/','/jeu/'),('/?lang=es','/es/'),('/jeu/?lang=ru','/ru/jeu/')): g.goto(U+vieux); g.wait_for_url(U+neuf); ok('ancienne adresse '+vieux,True)
    g.evaluate("localStorage.clear();localStorage.setItem('mbti-toi-meme-v1','{\"lang\":\"ko\"}')"); g.goto(U+'/'); g.wait_for_url(U+'/ko/'); g.goto(U+'/'); g.wait_for_timeout(200); ok('langue de l’ancienne version reprise une seule fois',g.evaluate('location.pathname')=='/'); g.evaluate('localStorage.clear()')
    g.evaluate("window.goatcounter={count:x=>(window.gc=window.gc||[]).push(x)}"); g.click('.nav a >> nth=0'); g.goto(U+'/se-decouvrir/test/'); g.evaluate("window.gc=[];window.goatcounter={count:x=>window.gc.push(x)}"); g.click('[data-a=sw]'); g.click('[data-a=rsw]'); gc=g.evaluate("window.gc"); ok(f'étapes comptées {gc}',{'test-debut','echauffement-1'}<=({x['path'] for x in gc}) and all(set(x)=={'path','title','event'} and x['event'] for x in gc)); g.evaluate('localStorage.clear()')
    ok('plus aucun lien vers jouer',not any('/jouer/' in l for l in liens))
    ok('Se développer désactivé',not any('se-developper' in l for l in liens) and not (V2/'se-developper').exists()); g.goto(U+'/'); ok('quatre portes, quatre onglets',g.locator('.univers a').count()==4 and g.locator('.nav a').count()==4)
    T=lambda:g.inner_text('.eq strong')
    g.goto(U+L); ok('exemple par défaut',T()=='ENFP')
    g.click('[data-a=mode][data-v=type]')
    for t,pl in piles.items():
        g.click(f'.grille [data-a=type][data-v={t}]'); ok('type '+t,T()==t and g.evaluate("[...document.querySelectorAll('.noeud .f')].map(e=>e.textContent)")==pl)
        for e in('exces','stress','ombre','naturel'):
            g.click(f'[data-a=etat][data-v={e}]'); x=g.inner_text('.obs'); ok(f'texte {t} {e}',len(x)>300 and 'undefined' not in x)
        ok(f'première fonction {t}',g.get_attribute('.noeud.on','data-v')=='0')
        for q in range(8): g.click(f'.noeud[data-v="{q}"]'); ok(f'place {t} {q}',pl[q] in g.inner_text('.detail h3'))
    g.click('[data-a=mode][data-v=fonctions]')
    for t,pl in piles.items():
        g.click(f'[data-a=f1][data-v={pl[0]}]'); ok('2 parents',g.locator('[data-a=f2]').count()==2); g.click(f'[data-a=f2][data-v={pl[1]}]'); ok('par fonctions '+t,T()==t)
    g.goto(U+L+'?type=INTJ'); ok('lien partagé',T()=='INTJ'); g.click('[data-a=mien]')
    g.goto(U+L+'?type=ESFP'); ok('lien prioritaire',T()=='ESFP'); g.goto(U+L); ok('mon type par défaut',T()=='INTJ')
    g.goto(U+L+'?type=<b>x'); ok('type invalide ignoré',T()=='INTJ')
    g.goto(U+'/'); ok('reprise',g.is_visible('#reprise') and 'INTJ' in g.inner_text('#reprise'))
    g.goto(U+'/mon-voyage/'); ok('portrait depuis le voyage',g.get_attribute('#mv-portrait a','href')=='/se-decouvrir/portrait/' and g.inner_text('#mv-portrait').strip().endswith('INTJ')); ok('voyage',('INTJ' in g.inner_text('#mon-voyage')) and '16 / 16' in g.inner_text('#mon-voyage'))
    g.click('[data-a=effacer]');g.click('[data-a=effacer]'); g.wait_for_load_state(); ok('effacé',g.evaluate("localStorage.getItem('mtm-v2-voyage')") is None)
    # Moteur : 200 parcours enregistrés sur la V1, mêmes conclusions et mêmes scènes suivantes
    e=json.loads((V2/'src/tests/etalon_v1.json').read_text()); g.goto(U+'/')
    r=g.evaluate("""async L=>{const m=await import('/assets/moteur.js');let k=0;for(const {st,att} of L){m.poser(Object.assign(m.neuf(),st));const h=m.compute(),n=m.next(h);if(JSON.stringify({step:h.step,hi:h.hi,lo:h.lo,c:h.cands.map(x=>x.t),n:n?n[0]:null,why:n?n[1]:null,s:m.stats()})===JSON.stringify(att))k++}return k}""",e)
    ok(f'moteur identique à la V1 ({r}/200)',r==200)
    # Un calcul indépendant, à partir du seul texte des dossiers, doit retrouver les 200 conclusions
    sys.path.insert(0,str(V2/'src/tests')); from reconstruire import reconstruire
    ds=g.evaluate("""async L=>{const m=await import('/assets/moteur.js'),d=await import('/assets/dossier.js'),R=await (await fetch('/assets/dossier-donnees.json')).json();R.site=await (await fetch('/assets/dossier-site.md')).text();const V={type:null,origine:null,test:null,vus:[],labo:null,histoire:[]};return L.map(x=>d.dossier(Object.assign(m.neuf(),x.st),V,{},{lus:[],rep:{}},R))}""",e)
    ok('calcul refait depuis les dossiers',all(reconstruire(t)==((a:=x['att'])['step'],a['hi'] if a['step']>2 else None,a['lo'] if a['step']>2 else None) for x,t in zip(e,ds))); ok('dossiers sans trou',not any(m in t for t in ds for m in('undefined','NaN','[object')))
    # Parcours complexes tirés au hasard (toujours les mêmes) : le dossier seul doit suffire à tout refaire, et chaque cas délicat doit être couvert
    SIM="""async N=>{const m=await import('/assets/moteur.js'),d=await import('/assets/dossier.js'),r=await import('/assets/regles.js'),R=await (await fetch('/assets/dossier-donnees.json')).json();R.site='## Annexe A. (coupée pour le test)';
     let g=1;const al=()=>{g=(g*1103515245+12345)%2147483648;return g/2147483648},pick=a=>a[Math.floor(al()*a.length)],out=[];
     for(let n=0;n<N;n++){const p=r.pile(pick(r.TYPES)),bruit=[0,.15,.35,1][n%4],st=m.neuf();m.poser(st);
      const rang=k=>{k=k.replace(/^[xg]:/,'');const i=k.includes('-')?p.slice(0,4).findIndex(f=>k.split('-').includes(f)):p.findIndex(f=>k.length===2?f===k:f[0]===k);return i<0?9:i};
      if(n%5)m.SW.forEach((c,i)=>{st.sw[i]=al()<bruit?pick(['y','n','d']):rang(c.k)<2?'y':'n'});st.si=16;if(n%7===0)st.pre=pick(r.TYPES);
      let cvFait=false;for(let t=0;t<60;t++){const h=m.compute(),c0=st.cv?JSON.stringify(st.cv):null,nx=m.next(h);if(c0)st.cv=JSON.parse(c0);
       if(!nx){if(cvFait||h.step<3||n%6===5)break;const T=m.typeOf(h.hi,h.lo),mode=n%4;st.cv={t:T,v:m.CVV,a:{},i:m.CVS.length,at:st.order.length};m.CVS.forEach((q,i)=>{st.cv.a[q.id]=mode===0?'C':mode===1?'A':mode===2?(i%2?'C':'A'):pick(['C','A','both','none','dep','early'])});cvFait=true;continue}
       const id=nx[0],pp=m.prePairs(h),pair=m.SC[id]?undefined:m.PREQ[id]&&pp[id]?pp[id].slice():h.pair?h.pair.slice():undefined,s=m.getScene(id,pair),z=al();let sel=[];
       if(z<bruit*.25)sel=[];else if(z<bruit*.45&&s.ch.length>1)sel=[0,1];else if(al()<bruit)sel=[Math.floor(al()*s.ch.length)];else sel=[s.ch.map((c,i)=>[rang(c.k),i]).sort((a,b)=>a[0]-b[0])[0][1]];
       if(id[0]==='x'&&n%3===0)sel=pick([[],[],[0,1],[1]]);
       st.ans[id]={sel,chip:sel.length?null:'none',text:'',pair};const k=st.order.indexOf(id);if(k>=0)st.order.splice(k,1);st.order.push(id)}
      const c0=st.cv?JSON.stringify(st.cv):null,h=m.compute(),V={type:n%2?pick(r.TYPES):null,origine:n%2?'choisi':null,test:null,vus:[],labo:null,histoire:[]},avant=JSON.stringify(st),md=d.dossier(st,V,{},{lus:[],rep:{}},R),pur=JSON.stringify(st)===avant;
      let neutre=true;const xs=st.order.filter(i=>i[0]==='x');if(xs.length&&xs.every(i=>st.ans[i].sel.length!==1)){const s2=JSON.parse(avant);s2.order=s2.order.filter(i=>i[0]!=='x');xs.forEach(i=>delete s2.ans[i]);m.poser(s2);const h2=m.compute();neutre=h2.hi===h.hi&&h2.lo===h.lo&&h2.step===h.step}
      out.push({md,pur,neutre,step:h.step,hi:h.step>2?h.hi:null,lo:h.step>2?h.lo:null,n:st.order.length,type:h.step===4?m.typeOf(h.hi,h.lo):null,sel:st.order.map(i=>st.ans[i].sel.length)})}
     return out}"""
    S9=g.evaluate(SIM,600); faux=[i for i,z in enumerate(S9) if reconstruire(z['md'])!=(z['step'],z['hi'],z['lo'])]; ok(f'600 parcours complexes refaits depuis le dossier seul ({len(faux)} faux) {faux[:5]}',not faux)
    cas={'réponses multiples':lambda z:2 in z['sel'],'réponses neutres':lambda z:0 in z['sel'],'égalité départagée':lambda z:'par une règle de départage (R8)' in z['md'],'avance de l’échauffement':lambda z:'(échauffement, R2)' in z['md'],'avance de cohérence':lambda z:'(cohérence, R7)' in z['md'],'correction de structure':lambda z:'correction de structure (R9)' in z['md'],
     'toutes les scènes jouées':lambda z:'toutes les scènes prévues ont été jouées' in z['md'],'contre-validation favorable':lambda z:'- Verdict : va dans le sens' in z['md'],'contre-validation en tension':lambda z:'- Verdict : tension' in z['md'],'contre-validation sans signal':lambda z:'- Verdict : non concluant' in z['md'],
     'ordre rouvert':lambda z:'[R11 :' in z['md'] and 'Réouverture de l’ordre : oui' in z['md'],'famille rouverte par les axes':lambda z:'[R12 :' in z['md'] and 'non conforme (choisi' in z['md'],'axe sans réponse':lambda z:'sans réponse exploitable. Aucun effet' in z['md'],'axe double':lambda z:'réponse double. Aucun effet' in z['md'],'type changé par la personne':lambda z:'différente du moteur' in z['md'],'plafond de scènes':lambda z:z['n']>=28}
    nb={k:sum(f(z) for z in S9) for k,f in cas.items()}; print('Cas couverts :',nb)
    for k,v in nb.items(): ok(f'cas couvert : {k} ({v})',v>=3)
    ok('axes sans réponse : jamais défavorables',all(z['neutre'] for z in S9)); ok('créer le dossier ne change pas le parcours',all(z['pur'] for z in S9))
    der=[z for z in S9 if z['type'] and 'Hypothèse à ce moment' in z['md']]; ko9=[i for i,z in enumerate(der) if re.findall(r'Hypothèse à ce moment : (\w{4})',z['md'].split('### 10.3')[0])[-1]!=z['type']]; ok(f'le déroulé finit sur la bonne hypothèse ({len(ko9)} faux sur {len(der)})',not ko9 and len(der)>300)
    ok('dossiers complexes sans trou',not any(m in z['md'] for z in S9 for m in('undefined','NaN','[object','null')))
    for z in S9[:60]:
        c9=z['md'].split('### 10.4')[1].split('### 10.5')[0] if '### 10.5' in z['md'] else z['md'].split('### 10.4')[1].split('### 10.6')[0]; ok('couverture des huit fonctions',len(re.findall(r'(?m)^\| (?:Ne|Ni|Se|Si|Fe|Fi|Te|Ti) \|',c9))==8)
        n9=re.findall(r'(?m)^### (1\.\d+)',z['md']); ok('numérotation 1.x continue',n9==[f'1.{i+1}' for i in range(len(n9))])
    # Se découvrir : choisir, tester, garder, changer
    DE='/se-decouvrir/'; ty=lambda:g.evaluate("(JSON.parse(localStorage.getItem('mtm-v2-voyage'))||{}).type")
    g.evaluate('localStorage.clear()'); g.goto(U+DE); ok('aucun type',g.locator('#mon-type .types button').count()==16)
    if CAP: g.screenshot(path=str(CAP/'dec0.png'),full_page=True)
    g.click('[data-c=prendre][data-v=INTP]'); ok('type choisi',ty()=='INTP' and 'INTP' in g.inner_text('[data-etat=portrait]'))
    if CAP: g.screenshot(path=str(CAP/'dec1.png'),full_page=True)
    g.goto(U+DE+'portrait/'); ok('portrait du type choisi','L’INTP' in g.inner_text('#portrait') and g.locator('.pli').count()==12)
    vues=[]
    def jouer(cible):
        pl=piles[cible]
        for _ in range(40):
            if g.locator('.revele').count(): return True
            if g.locator('[data-a=halte]').count():
                vues.append(cible); g.reload(); ok('pause gardée au rechargement',g.locator('[data-a=halte]').count()==1 and g.locator('[data-a=pick]').count()==0)
                g.click('[data-a=prec]'); g.click('[data-a=valid]'); ok('pause après correction',g.locator('[data-a=halte]').count()==1)
                if CAP: g.screenshot(path=str(CAP/'pause.png'),full_page=True)
                g.click('[data-a=halte]'); ok('scène après la pause',g.is_visible('.scene'))
            v=g.evaluate("""async pl=>{const L=await import(document.querySelector('script[src*="test.js"]').src.replace('test.js','labyrinthe.js'));const s=L.scene();const n=k=>k===pl[0]?5:k===pl[1]?3:k===pl[0][0]?4:k===pl[1][0]?2:0;return s.ch.map((c,i)=>[n(c.k),i]).sort((a,b)=>b[0]-a[0])[0][1]}""",pl)
            g.click(f'[data-a=pick][data-v="{v}"]'); g.click('[data-a=valid]')
        return False
    g.goto(U+DE+'test/'); ok('deux étapes',g.locator('.niveaux li').count()==2 and 'INTP' in g.inner_text('#test'))
    if CAP: g.screenshot(path=str(CAP/'t0.png'),full_page=True)
    g.click('[data-a=sw]')
    for k in range(16):
        ok(f'échauffement {k+1}',f'{k+1} / 16' in g.inner_text('.avance'))
        if k==1 and CAP: g.screenshot(path=str(CAP/'t1.png'))
        g.click('[data-a=rsw][data-v=d]')
    g.click('[data-a=jouer]'); g.wait_for_selector('.scene')
    if CAP: g.screenshot(path=str(CAP/'t2.png'))
    g.reload(); ok('scène reprise',g.is_visible('.scene'))
    ok('INFJ trouvé',jouer('INFJ') and g.inner_text('.revele strong')=='INFJ'); ok('le type change',ty()=='INFJ' and 'Garder plutôt INTP' in g.inner_text('#test'))
    if CAP: g.screenshot(path=str(CAP/'t3.png'),full_page=True)
    g.click('[data-a=type]'); ok('choix gardé',ty()=='INTP'); g.reload(); ok('choix toujours gardé',ty()=='INTP' and 'Prendre le résultat du test' in g.inner_text('#test')); g.click('[data-a=type]'); ok('résultat repris',ty()=='INFJ')
    for w in (320,390,1280):
        g.set_viewport_size({'width':w,'height':844})
        for u in ('','test/','portrait/','contre-validation/'):
            g.goto(U+DE+u); g.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); ok(f'largeur {w} {u}',g.evaluate('document.documentElement.scrollWidth<=innerWidth')); x=g.inner_text('main'); ok(f'texte {u}','undefined' not in x and '{' not in x and 'NaN' not in x)
            if CAP and w==390: g.screenshot(path=str(CAP/('d_'+(u.strip('/') or 'accueil')+'.png')),full_page=True)
    g.set_viewport_size({'width':390,'height':844})
    g.goto(U+DE); ok('lien vers le laboratoire',g.locator('.liste a').last.get_attribute('href')=='/comprendre/laboratoire/')
    g.goto(U+DE+'contre-validation/')
    for k in range(6): g.click('.choixr[data-v=A]')
    ok('tension sans changer le type','Une tension' in g.inner_text('#contre') and ty()=='INFJ')
    if CAP: g.screenshot(path=str(CAP/'cv.png'),full_page=True)
    ok('scènes proposées',g.locator('a[href$="#scenes"]').count()==1); g.click('a[href$="#scenes"]'); g.wait_for_selector('.scene'); ok('INFJ rejoué',jouer('ENFJ')); ok('une seule pause',vues==['INFJ']); ok('nouvel ordre',ty()=='ENFJ' and g.inner_text('.revele strong')=='ENFJ')
    for _ in range(3): g.reload(); ok('résultat stable',ty()=='ENFJ')
    g.click('[data-a=cn]'); ok('réponses',g.locator('.liste-rep .card').count()>=15); g.click('[data-a=edit] >> nth=0'); g.click('[data-a=pick] >> nth=0'); g.click('[data-a=valid]'); ok('modifier',g.is_visible('.liste-rep'))
    for t in piles:
        g.goto(U+DE); g.click('[data-c=ouvrir]'); g.click(f'[data-c=prendre][data-v={t}]'); g.goto(U+DE+'portrait/'); g.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); x=g.inner_text('#portrait'); ok('portrait '+t,('’'+t in x) and len(x)>5000 and 'undefined' not in x and all(json.loads((V2/'src/referentiel/fr.json').read_text())['fonctions'][q]['essence'] in x for q in piles[t]))
    g.evaluate('localStorage.clear()'); g.goto(U+DE+'test/'); g.click('[data-a=jouer]'); ok('type direct',jouer('ISTP') and ty()=='ISTP'); g.click('[data-a=raz]'); g.click('[data-a=raz]'); ok('recommencer garde le type',ty()=='ISTP' and g.locator('.niveaux').count()==1)
    g.evaluate('localStorage.clear()')
    # Jeu débutant : 20 questions, une erreur volontaire, reprise, révision
    J=json.loads((V2/'src/referentiel/fr.json').read_text())['jeux']['debutant']; it=[x for m in J['manches'] for x in m['items']]; D='/jeu/debutant/'
    g.goto(U+'/jeu/'); ok('4 niveaux',g.locator('.niveaux li').count()==4 and g.locator('.niveaux .bt').count()==3); g.click('.niveaux a >> nth=0'); g.click('[data-a=neuf]')
    for k,x in enumerate(it):
        ok(f'question {k+1}',g.locator('.contexte').count()==1 and g.locator('.choixr').count()==2 and f'{k+1} / 20' in g.inner_text('.avance'))
        if CAP and k in(0,6,8,19): g.screenshot(path=str(CAP/f'q{k}.png'))
        v=x['a'] if k!=5 else [o for o in x['o'] if o!=x['a']][0]
        g.click(f'.choixr[data-v={v}]'); ok(f'retour {k+1}',('Oui' if k!=5 else 'Pas tout') in g.inner_text('.retour') and g.locator('.choixr.juste').get_attribute('data-v')==x['a'])
        if CAP and k in(5,19): g.screenshot(path=str(CAP/f'r{k}.png'))
        if k==8: g.reload(); ok('reprise du jeu','9 / 20' in g.inner_text('.avance') and g.is_visible('.retour'))
        ok(f'largeur {k+1}',g.evaluate('document.documentElement.scrollWidth<=innerWidth')); g.click('#suite')
    ok('score','19 sur 20' in g.inner_text('#partie'))
    if CAP: g.screenshot(path=str(CAP/'fin.png'),full_page=True)
    g.click('[data-a=erreurs]'); ok('révision','1 / 1' in g.inner_text('.avance')); g.click(f".choixr[data-v={it[5]['a']}]"); g.click('#suite'); ok('fin révision','1 sur 1' in g.inner_text('#partie'))
    g.goto(U+'/mon-voyage/'); ok('score au voyage','20 / 20' in g.inner_text('#mon-voyage') and 'débutant 19 / 20' in g.inner_text('#mon-voyage'))
    # Le conte et les noms
    ty=json.loads((V2/'src/referentiel/fr.json').read_text())['noms_types']; CT='/comprendre/conte/'
    g.goto(U+'/comprendre/'); g.click('main a[href$="/conte/"]'); q=0
    for k in range(6):
        ok(f'chapitre {k}',g.locator('.image svg').count()==1 and g.locator('.cps a').count()==6 and 'None' not in g.inner_text('main'))
        g.wait_for_function(f"(JSON.parse(localStorage.getItem('mtm-v2-conte')||'{{}}').lus||[]).length==={k+1}",timeout=8000) # la page a fini de se charger
        for m in g.locator('.mini').all():
            q+=1; r=m.get_attribute('data-r'); f=[b.get_attribute('data-v') for b in m.locator('[data-v]').all() if b.get_attribute('data-v')!=r][0]
            m.locator(f'[data-v={f}]').click(); ok('conte erreur','Pas tout' in m.inner_text()); m.locator(f'[data-v={r}]').click(); ok('conte juste','Oui.' in m.inner_text())
        if CAP: g.evaluate("document.querySelectorAll('.outil').forEach(d=>d.open=true)"); g.screenshot(path=str(CAP/f'c{k}.png'),full_page=True)
        if k==1: g.reload(); ok('conte repris',g.locator('.mini .juste').count()==4)
        g.wait_for_function(f"(JSON.parse(localStorage.getItem('mtm-v2-conte')||'{{}}').lus||[]).length==={k+1}",timeout=5000) # la page a fini de se charger
        if k<5: g.click('text=Tourner la page')
    ok('16 questions du conte',q==16); g.wait_for_function("JSON.parse(localStorage.getItem('mtm-v2-conte')).lus.length===6",timeout=5000); g.goto(U+'/mon-voyage/'); ok('conte au voyage','6 / 6' in g.inner_text('#mon-voyage'))
    g.goto(U+'/se-decouvrir/'); ok('portrait en vedette si un type',g.locator('.vedette').count()==(1 if g.evaluate("JSON.parse(localStorage.getItem('mtm-v2')||'{}').type||document.querySelector('#mon-type .big')?1:0") else 0)); x=g.inner_text('#mon-type'); ok('noms des types',all(v in x for v in ty.values())); g.click('.lien'); ok('inspirations','David Keirsey' in g.inner_text('main') and 'John Beebe' in g.inner_text('main'))
    g.evaluate('localStorage.clear()')
    # Icônes : chaque code de fonction visible dans le portrait et le conte porte la sienne
    g.goto(U+CT+'huit-fonctions/'); m=g.locator('.mini').first; ok('nom caché avant',not m.locator('.revf').first.is_visible()); m.locator('[data-v=Se]').click(); ok('révélation Se et Si',m.locator('.revf').count()==2 and all(z.is_visible() for z in m.locator('.revf').all()) and 'Sensation extravertie' in m.locator('.juste').inner_text() and 'correspond à la Sensation extravertie (Se)' in m.inner_text())
    if CAP: m.screenshot(path=str(CAP/'rev.png'))
    g.evaluate('localStorage.clear()')
    # Le conte en premier : l'invitation suit la lecture
    g.evaluate('localStorage.clear()'); g.goto(U+'/'); ok('accueil vers le conte',g.inner_text('#debut')=='Commencer par le conte' and 'bases des fonctions cognitives' in g.inner_text('#debut-note'))
    if CAP: g.screenshot(path=str(CAP/'ac0.png'),full_page=True)
    # Le type de l'auteur : chaque réponse a sa phrase, et Mon voyage suit l'enquête
    AU=json.loads((Path(__file__).resolve().parents[1]/'referentiel/auteur.json').read_text('utf-8')); gard=g.evaluate("localStorage.getItem('mtm-v2-jeux')"); g.evaluate("localStorage.removeItem('mtm-v2-jeux')"); g.goto(U+'/mon-voyage/'); ok('auteur pas cherché','Pas encore cherché' in g.inner_text('#mv-auteur')); g.goto(U+'/jeu/'); esp9=lambda z:' '.join(z.split())
    ok('seize types pour l’auteur',g.locator('#auteur-jeu button').count()==16 and set(AU['phrases'])==set(x.inner_text().split()[0] for x in g.locator('#auteur-jeu button').all()))
    for z in [t for t in AU['phrases'] if t!=AU['reponse']]:
        g.click(f'#auteur-jeu [data-v={z}]'); ok('auteur, '+z,AU['phrases'][z] in esp9(g.inner_text('#auteur-mot')) and g.is_disabled(f'#auteur-jeu [data-v={z}]'))
    g.reload(); g.click('#auteur-jeu [data-v=INFJ]'); ok('auteur démasqué','Démasqué !' in esp9(g.inner_text('#auteur-mot')) and '16 essais' in g.inner_text('#auteur-mot')); g.goto(U+'/mon-voyage/'); ok('auteur au voyage','16 essais pour 16 types' in g.inner_text('#mv-auteur') and g.get_attribute('#mv-auteur a','href')=='/jeu/#auteur')
    g.goto(U+'/jeu/'); g.click('#auteur-jeu [data-a=zero]'); ok('auteur remis à zéro',g.locator('#auteur-jeu .rate, #auteur-jeu .bon, #auteur-jeu [data-v]:disabled, #auteur-jeu [data-a=zero]').count()==0 and not g.inner_text('#auteur-mot').strip()); g.goto(U+'/mon-voyage/'); ok('voyage remis à zéro','Pas encore cherché' in g.inner_text('#mv-auteur'))
    g.evaluate("v=>v?localStorage.setItem('mtm-v2-jeux',v):localStorage.removeItem('mtm-v2-jeux')",gard)
    g.goto(U+'/jeu/'); ok('invitation au niveau 1',g.is_visible('[data-invite]'))
    if CAP: g.screenshot(path=str(CAP/'ac1.png'),full_page=True)
    g.goto(U+'/'); g.click('#debut'); ok('prologue annoncé','bases des fonctions cognitives' in g.inner_text('main')); g.wait_for_function("(JSON.parse(localStorage.getItem('mtm-v2-conte')||'{}').lus||[]).length===1"); g.click('text=Tourner la page'); g.wait_for_url('**/familles/'); g.wait_for_function("(JSON.parse(localStorage.getItem('mtm-v2-conte')||'{}').lus||[]).length===2")
    g.goto(U+'/'); ok('reprendre le conte',g.inner_text('#debut')=='Reprendre le conte' and 'Chapitres lus : 2 sur 6' in g.inner_text('#debut-note')); g.goto(U+'/jeu/'); g.wait_for_function("document.querySelector('[data-invite]').innerText.includes('Reprendre')"); ok('reprise au niveau 1','Reprendre le conte, 2 / 6' in g.inner_text('[data-invite]'))
    g.evaluate("localStorage.setItem('mtm-v2-conte',JSON.stringify({lus:['a','b','c','d','e','f'],rep:{}}))"); g.goto(U+'/jeu/'); ok('conte toujours accessible au niveau 1',g.inner_text('[data-invite]').strip()=='Relire le conte'); g.goto(U+'/jeu/debutant/'); ok('plus d’invitation au jeu','le conte' not in g.inner_text('#partie').lower())
    CB=lambda:g.inner_text('#debut')=='Relire le conte' and g.get_attribute('#debut','href').endswith('/comprendre/conte/')
    g.goto(U+'/'); ok('conte lu : bouton du conte gardé',CB()); ok('puis le test',g.inner_text('#reprise')=='Trouver mon type' and '/test/' in g.get_attribute('#reprise','href'))
    g.goto(U+'/se-decouvrir/portrait/?type=INFJ'); g.evaluate("localStorage.setItem('mtm-v2-voyage',JSON.stringify({v:1,type:'INFJ',origine:'choisi',vus:[],histoire:[]}))"); g.goto(U+'/'); ok('type connu : conte et portrait séparés',CB() and g.inner_text('#reprise')=='Voir mon portrait : INFJ' and '/portrait/' in g.get_attribute('#reprise','href')); ok('slogan',g.inner_text('.slogan')=='Joue, comprends, découvre-toi et les autres.')
    if CAP: g.screenshot(path=str(CAP/'ac2.png'))
    g.evaluate('localStorage.clear()')
    # Avancement affiché sur les niveaux
    AV=lambda:(g.goto(U+'/jeu/'),[x.inner_text() for x in g.locator('.avc').all()],[x.inner_text() for x in g.locator('.bt').all()])[1:]
    ok('avancement vide',AV()==(['0 / 20','0 / 32','0 / 16'],['Commencer ici','Jouer','Jouer']))
    g.goto(U+CT+'familles/'); g.click('.mini >> nth=0 >> [data-v=r]'); g.click('.mini >> nth=2 >> [data-v=c]'); ok('avancement avec le conte',AV()[0][0]=='2 / 20')
    g.goto(U+'/jeu/debutant/'); g.click('[data-a=suivre]'); g.click('.choixr >> nth=0'); ok('avancement en cours',AV()==(['3 / 20','0 / 32','0 / 16'],['Continuer','Jouer','Jouer']))
    g.goto(U+'/jeu/intermediaire/'); g.click('[data-a=neuf]'); g.click('[data-a=rep] >> nth=0'); g.goto(U+'/jeu/confirme/'); g.click('[data-a=porte] >> nth=0'); g.click('[data-a=tout]'); g.click('[data-a=type] >> nth=0'); ok('avancement des trois',AV()==(['3 / 20','1 / 32','1 / 16'],['Continuer','Continuer','Continuer']))
    if CAP: g.screenshot(path=str(CAP/'av.png'),full_page=True)
    g.evaluate('localStorage.clear()')
    # Conte et jeu débutant partagent 16 questions : une réponse donnée d'un côté se voit de l'autre
    D='/jeu/debutant/'; g.goto(U+CT+'familles/'); g.click('.mini >> nth=0 >> [data-v=c]'); g.click('.mini >> nth=0 >> [data-v=r]'); g.click('.mini >> nth=1 >> [data-v=c]'); ok('pas de mention à tort',not g.is_visible('.deja >> nth=0'))
    g.goto(U+D); ok('conte annoncé','Tu as déjà répondu à 2 de ces questions' in g.inner_text('#partie') and 'il t’en reste 18' in g.inner_text('#partie') and '2 sur 4 déjà faites' in g.inner_text('#partie'))
    if CAP: g.screenshot(path=str(CAP/'l0.png'),full_page=True)
    g.click('[data-a=suivre]'); vu9=0
    for k in range(18):
        t9=norm(g.inner_text('blockquote')) if g.locator('blockquote').count() else ''; ok('question du conte non reposée','lumière est douce' not in t9 and 'cette table' not in t9)
        if k==0:
            ok('compte du conte','Tes 2 réponses du conte sont déjà comptées' in g.inner_text('.avance'))
            if CAP: g.screenshot(path=str(CAP/'l1.png'))
        i9=next(x for x in it if (x.get('t') or x['q']) in (t9 or norm(g.inner_text('#q')))); g.click(f".choixr[data-v={i9['a']}]"); g.click('#suite')
    ok('score avec le conte','19 sur 20' in g.inner_text('#partie') and 'Avec tes 2 réponses du conte' in g.inner_text('#partie'))
    g.goto(U+CT+'familles/'); ok('jeu visible dans le conte',[d.is_visible() for d in g.locator('.deja').all()]==[False,False,True,True] and g.locator('.mini .juste').count()==4)
    if CAP: g.screenshot(path=str(CAP/'l2.png'),full_page=True)
    g.click('#rz'); ok('effacer dans le conte',g.locator('.mini .juste').count()==0 and not g.locator('.deja >> nth=2').is_visible())
    g.goto(U+D); g.click('[data-a=neuf]'); ok('tout refaire','1 / 20' in g.inner_text('.avance')); g.evaluate('localStorage.clear()')
    g.goto(U+D); g.click('[data-a=neuf]'); g.click('.choixr[data-v=r]'); g.click('#suite'); g.goto(U+CT+'familles/'); ok('partie en cours visible',g.locator('.deja').first.is_visible()); g.evaluate('localStorage.clear()')
    # Fondamentaux, positions, quatre lettres
    g.goto(U+'/comprendre/'); ok('plus rien en préparation dans Comprendre',g.locator('.liste em').count()==0 and g.locator('.liste a').count()==7)
    REF=json.loads((V2/'src/referentiel/piles_v1.json').read_text())
    for z in ('fondamentaux','positions','quatre-lettres'):
        g.goto(U+f'/comprendre/{z}/'); x=g.inner_text('main'); ok(z+' sans tiret long ni trou','—' not in x and 'None' not in x and 'undefined' not in x)
        for w in (320,367): g.set_viewport_size({'width':w,'height':844}); ok(f'{z} largeur {w}',g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        if z=='positions': ok('apparition et évolution',g.locator('.pos details').count()==8 and g.locator('.ages li').count()==6 and g.locator('.mani').count()==4); g.evaluate("document.querySelectorAll('.pos details').forEach((d,i)=>d.open=i%3===0)"); ok('positions dépliées',g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        if CAP: g.screenshot(path=str(CAP/f'n-{z}.png'),full_page=True)
    PIL=g.evaluate("async()=>{const m=await import(document.querySelector('script[src*=\"exemple.js\"]').src.replace('exemple.js','regles.js'));return Object.fromEntries(m.TYPES.map(t=>[t,m.pile(t)]))}")
    for t9,p9 in PIL.items():
        g.goto(U+'/comprendre/quatre-lettres/'); g.select_option('#ex-type',t9); x=[' '.join(z.split()) for z in g.locator('#decode li').all_inner_texts()]
        ok('décodage '+t9,p9[0] in x[2].split(', et ')[0] and p9[1] in x[2].split(', et ')[1] and re.findall('[NSFT][ei]',x[3])==p9[:4] and re.findall(r'\(([NSFT][ei])\)',x[1])==([p9[0],p9[1]] if t9[0]=='E' else [p9[1],p9[0]]))
        g.goto(U+'/comprendre/positions/'); g.select_option('#ex-type',t9); ok('positions '+t9,g.locator('.exf .revf b').all_inner_texts()==p9 and g.get_attribute('#ex-labo','href').endswith('type='+t9))
    # La phrase de chaque place dépend de la fonction et de la place
    PH={k:v['phrases'] for k,v in json.loads((Path(__file__).resolve().parents[1]/'referentiel/fr.json').read_text('utf-8'))['fonctions'].items()}; esp=lambda z:' '.join(z.split())
    ok('64 phrases différentes',len({z for v in PH.values() for z in v})==64)
    g.goto(U+'/comprendre/positions/')
    for t9 in ('INFP','ESTJ'): g.select_option('#ex-type',t9); ok('phrases des places '+t9,[esp(z) for z in g.locator('[data-voix] .qj').all_inner_texts()]==[PH[f][i] for i,f in enumerate(PIL[t9])])
    ok('exemple sans effet sur le type',g.evaluate("JSON.parse(localStorage.getItem('mtm-v2-voyage')||'{}').type||null") is None)
    g.goto(U+'/se-decouvrir/test/'); x=g.inner_text('main'); ok('état d’esprit avant le test',all(z in x for z in ('Avant de commencer','trouve ton réflexe premier','ni ce que tu as fait la dernière fois','pas le moi du travail','des tendances et des préférences, jamais des capacités')))
    if CAP: g.set_viewport_size({'width':367,'height':844}); g.screenshot(path=str(CAP/'intro.png'),full_page=True)
    # Une seule entrée pour les types et le laboratoire
    for z in ('','comprendre/'): g.goto(U+'/'+z); ok('une seule porte vers les types '+z,g.locator('main .liste a[href*="laboratoire"]').count()==1 and 'Le laboratoire des 16 types' in g.inner_text('main'))
    g.click('main .liste a[href*="laboratoire"]'); g.wait_for_selector('.grille.types button'); ok('les 16 types d’abord',g.locator('.paillasse .grille.types button').count()==16 and g.get_attribute('[data-a=mode][data-v=type]','aria-pressed')=='true')
    # Au travail : seize contenus, et le même métier vu par les seize types
    vt=set()
    for t in piles:
        g.goto(U+DE+'portrait/'); g.evaluate("t=>localStorage.setItem('mtm-v2-voyage',JSON.stringify({v:1,type:t,origine:'choisi',vus:[],histoire:[]}))",t); g.reload(); g.click('#travail summary'); x=g.inner_text('#travail')
        ok('travail '+t,f'comment un {t} l’exercerait' in x and g.locator('#travail .metiers div').count()==4 and g.locator('#travail li').count()==5 and [z[-4:-2] for z in g.locator('#travail li').all_inner_texts()]==[PIL[t][i] for i in (0,1,2,3,0)] and [b.strip()[-2:] for b in g.locator('#travail .questions dt .fn').all_inner_texts()]==[piles[t][0],piles[t][1],piles[t][3]] and g.locator('.questions div').count()==4 and 'undefined' not in x); vt.add(x)
    ok('seize contenus différents',len(vt)==16); ok('comparaison repliée',not g.is_visible('#autres')); g.click('[data-w=comparer]'); vp=set()
    for z in piles: g.click(f'#autres [data-v={z}]'); vp.add(g.inner_text('.exprof')); ok('enseignant '+z,f'comment un {z} l’exercerait' in g.inner_text('#prof'))
    ok('seize enseignants',len(vp)==16)
    # Un bouton toujours présent : passer avant de répondre, continuer après
    g.evaluate('localStorage.clear()'); g.goto(U+'/jeu/debutant/'); g.click('[data-a=neuf]'); q1=g.inner_text('blockquote'); ok('bouton dès l’arrivée',g.is_visible('#passer') and not g.locator('#suite').count()); g.click('#passer'); ok('question passée',g.inner_text('blockquote')!=q1)
    IT={x['m']+str(j):x['a'] for m in json.loads((V2/'src/referentiel/fr.json').read_text())['jeux']['debutant']['manches'] for j,x in enumerate([{**y,'m':m['id']} for y in m['items']])}
    for z in range(20):
        d=g.evaluate("()=>{const p=JSON.parse(localStorage.getItem('mtm-v2-jeux')).debutant;return p.file[p.i]}")
        if z==19: ok('la question passée revient à la fin',d=='gestes0' and g.inner_text('blockquote')==q1 and not g.locator('#passer').count() and g.locator('#partie > .cta:disabled').count()==1)
        g.click(f'.choixr[data-v={IT[d]}]'); ok('un seul bouton après réponse',g.is_visible('#suite') and not g.locator('#passer').count()); g.click('#suite')
    ok('partie complète malgré le passage','20 sur 20' in g.inner_text('#partie'))
    # Passage automatique : seulement si la réponse est trouvée, et annulé par un toucher
    g.evaluate('localStorage.clear()'); g.goto(U+'/jeu/debutant/'); g.click('[data-a=neuf]'); av=lambda:g.inner_text('.avance .ligne span')
    g.click('.choixr[data-v=r]'); ok('annonce du passage',g.is_visible('.rester') and g.locator('#suite.auto').count()==1); g.wait_for_function("document.querySelector('.avance .ligne span').innerText.startsWith('2')",timeout=9000); ok('trouvé : question suivante',av()=='2 / 20')
    g.click('.choixr[data-v=r]'); ok('raté : rien d’annoncé',g.locator('.rester').count()==0); g.wait_for_timeout(7600); ok('raté : on reste',av()=='2 / 20'); g.click('#suite')
    g.click('.choixr[data-v=c]'); g.click('h1'); ok('toucher annule',g.locator('.rester').count()==0); g.wait_for_timeout(7600); ok('annulé : on reste',av()=='3 / 20'); g.click('#suite'); ok('bouton toujours utile',av()=='4 / 20')
    J2={x['t']:x['f'] for x in json.loads((V2/'src/referentiel/fr.json').read_text())['jeux']['intermediaire']}; pl9=lambda x:x.replace('\u00a0',' ').strip()
    g.goto(U+'/jeu/intermediaire/'); g.click('[data-a=neuf]'); t9=pl9(g.inner_text('blockquote')); g.click(f'[data-a=rep][data-v={J2[t9]}]'); g.wait_for_function("t=>document.querySelector('blockquote').innerText.replace(/\\u00a0/g,' ').trim()!==t",arg=t9,timeout=9000); ok('niveau 2 : scène suivante',av()=='2 / 8')
    g.click('[data-a=rep] >> nth=0') if J2[pl9(g.inner_text('blockquote'))]!='Ne' else g.click('[data-a=rep] >> nth=1'); g.click('[data-a=voir]'); ok('niveau 2 : réponse demandée, on reste',g.locator('.rester').count()==0); g.evaluate('localStorage.clear()')
    # Le travail au laboratoire, et une fonction dans tous ses états
    g.evaluate('localStorage.clear()')
    for t in piles:
        g.goto(U+L+'?type='+t); x=g.inner_text('#travail'); ok('travail au laboratoire '+t,f'dans la peau d’un {t}.' in x and g.locator('#travail .metiers div').count()==4 and g.locator('#travail .questions').count()==0 and 'undefined' not in x)
    ok('après les réactions',g.evaluate("document.querySelector('#reactions').nextElementSibling.id")=='travail'); g.click('[data-w=comparer]'); g.click('#autres [data-v=ISFJ]'); ok('enseignant au laboratoire','un ISFJ l’exercerait' in g.inner_text('#prof') and g.inner_text('.eq strong')==t)
    g.evaluate("localStorage.setItem('mtm-v2-voyage',JSON.stringify({v:1,type:'INFJ',origine:'choisi',vus:[],histoire:[]}))"); g.goto(U+L+'?type=INFJ'); x=g.inner_text('#travail'); ok('mon type au laboratoire','dans la peau' not in x and 'à ta façon' in x and 'Voir mon portrait' in x); g.goto(U+'/comprendre/fonctions/'); ok('états : ma primaire d’abord',g.get_attribute('#etats [aria-pressed=true]','data-v')=='Ni' and g.locator('.etats .moi').count()==1)
    RF=json.loads((V2/'src/referentiel/fr.json').read_text())['fonctions']
    for f in RF:
        g.click(f'#etats [data-v={f}]'); x=g.inner_text('.etats').replace('\u00a0',' '); ok('états '+f,all(p['manifestation'] in x for p in RF[f]['places']) and g.evaluate("[...document.querySelectorAll('.etats li')].map(l=>[...l.querySelectorAll('.chez a')].map(a=>a.innerText).sort().join())")==[','.join(sorted(t for t in piles if piles[t][i]==f)) for i in range(4)])
    g.evaluate('localStorage.clear()')
    # Consigne et passage d'une fonction à la suivante
    g.goto(U+L+'?type=INFJ'); ok('consigne du schéma','Touche une fonction du schéma' in g.inner_text('.consigne'))
    ok('pas de précédente au début',g.locator('.precedente').count()==0)
    for f in ('Fe','Ti','Se','Ne','Fi','Te','Si'): ok('suivante '+f,g.inner_text('.suivante').strip().endswith(f)); g.click('.suivante'); ok('affiche '+f,g.inner_text('.detail h3').strip().startswith(f))
    ok('pas de suivante à la fin',g.locator('.suivante').count()==0); g.click('.precedente'); ok('revient à Te',g.inner_text('.detail h3').strip().startswith('Te'))
    GL="([a,b])=>{const d=document.querySelector('.detail'),t=x=>new Touch({identifier:1,target:d,clientX:x,clientY:300});d.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[t(a)]}));d.dispatchEvent(new TouchEvent('touchend',{bubbles:true,changedTouches:[t(b)]}))}"
    g.evaluate(GL,[300,100]); ok('glisser vers la suivante',g.inner_text('.detail h3').strip().startswith('Si')); g.evaluate(GL,[100,300]); ok('glisser vers la précédente',g.inner_text('.detail h3').strip().startswith('Te')); g.evaluate(GL,[100,130]); ok('petit geste sans effet',g.inner_text('.detail h3').strip().startswith('Te'))
    g.click('.noeud >> nth=2'); ok('toucher une fonction',g.inner_text('.detail h3').strip().startswith('Ti'))
    # Fonction encore jeune ou mûrie, et types aux mêmes fonctions
    tx=set()
    for t in piles:
        g.goto(U+L+'?type='+t); m=g.evaluate("[...document.querySelectorAll('#memes [data-v]')].map(b=>b.dataset.v)"); ok('mêmes fonctions '+t,sorted(m)==sorted(x for x in piles if x!=t and set(piles[x][:4])==set(piles[t][:4])) and len(m)==3)
        for i in range(8):
            g.locator('.noeud').nth(i).dispatch_event('click'); d=[x.replace('\u00a0',' ') for x in g.locator('.detail .mur dd').all_inner_texts()]; w=RF[g.inner_text('.detail h3').strip()[:2]]; ok(f'maturité {t} {i}',d==([w['places'][i]['jeune'],w['places'][i]['mur']] if i<4 else [w['ombre'][i-4]['subie'],w['ombre'][i-4]['outil']])); tx|=set(d)
    ok('128 textes de maturité et d’ombre',len(tx)==128)
    g.click('#memes [data-v]'); ok('ouvre le type voisin',g.inner_text('.eq strong')!=t)
    # Liens vers les autres sites
    LK="()=>[...document.querySelectorAll('[data-ailleurs]')].map(a=>a.dataset.ailleurs+' '+a.href)"
    g.evaluate("localStorage.clear()"); g.goto(U+'/mon-voyage/'); ok('sans type, vers le test',g.get_attribute('#mv-portrait a','href')=='/se-decouvrir/test/'); ok('écrire sans type',g.get_attribute('#avis [data-ecrire]','href')=='mailto:mbtitoimeme@gmail.com?subject=Feedback%20on%20MBTI%20Toi-m%C3%AAme'); ok('ailleurs sans type',g.evaluate(LK)==['sakinorva https://sakinorva.net/test/function_bunya?lang=fr'])
    g.evaluate("localStorage.setItem('mtm-v2-voyage',JSON.stringify({v:1,type:'INFJ',origine:'choisi',vus:[],histoire:[]}))"); v9=[]
    for z in ('mon-voyage/','se-decouvrir/portrait/'): g.goto(U+'/'+z); v9.append(g.evaluate(LK))
    ok('écrire depuis le portrait',g.get_attribute('#avis [data-ecrire]','href')in ['mailto:mbtitoimeme@gmail.com?subject=My%20'+z+'%20portrait' for z in piles]); ok('ordre du portrait',g.evaluate("[...document.querySelectorAll('.pli')].map(x=>x.id).join()")=='hypothese,lumiere,ombre,travail,enfance,exces,stress,alternative,chiffres,contre,partagent,ia' and g.locator('#ombre .mur').count()==4); ok('maturité au portrait',g.locator('#lumiere .mur').count()==4 and g.locator('#lumiere .lien').get_attribute('href')=='/comprendre/inspirations/'); ok('mêmes trois liens au voyage et au portrait',v9[0]==v9[1] and len(v9[0])==3 and v9[0][1].endswith('/fr/la-personnalite-infj'))
    g.goto(U+'/en/mon-voyage/'); ok('liens en anglais',g.evaluate(LK)[1:]==['16p https://www.16personalities.com/infj-personality','sakinorva https://sakinorva.net/test/function_bunya']); g.evaluate("localStorage.clear()")
    # Installation de l'application, sources
    M=json.loads((V2/'manifest.webmanifest').read_text()); ok('fiche de l’application',M['scope']=='/'==M['start_url']==M['id'] and all((RACINE/i['src'].strip('/')).exists() for i in M['icons']))
    g.set_viewport_size({'width':367,'height':844}); g.goto(U+'/comprendre/'); ok('bouton télécharger partout','Télécharger l’application' in g.inner_text('#installer') and g.locator('header #installer').count()==1 and g.get_attribute('link[rel=manifest]','href')=='/manifest.webmanifest')
    for z in ('','comprendre/','comprendre/positions/','comprendre/conte/familles/','jeu/debutant/'):
        g.goto(U+'/'+z)
        for w in (320,350,367,390,1280):
            g.set_viewport_size({'width':w,'height':844}); r9=g.evaluate("(()=>{const R=e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect()},T=R(document.querySelector('.marque a')),B=document.querySelector('#installer').getBoundingClientRect(),L=document.querySelector('.lch').getBoundingClientRect(),f=document.querySelector('.fil a'),n=innerWidth>=880?document.querySelector('.nav').getBoundingClientRect().top+6:f?R(f).top:document.querySelector('main>*').getBoundingClientRect().top,m=document.querySelector('.marque').getBoundingClientRect();return {haut:T.top-L.bottom,bas:n-T.bottom,ligne:T.height<30&&T.right<B.left-6&&B.right<=m.right+1&&Math.abs((T.top+T.bottom)/2-(B.top+B.bottom)/2)<1.5&&document.documentElement.scrollWidth<=innerWidth}})()")
            ok(f'en-tête centré {z} {w} {r9}',r9['ligne'] and abs(r9['haut']-r9['bas'])<=3)
        if CAP: g.set_viewport_size({'width':367,'height':844}); g.screenshot(path=str(CAP/f"b-{z.replace('/','_')}.png"))
    g.goto(U+'/comprendre/')
    g.set_viewport_size({'width':367,'height':844})
    g.click('#installer'); ok('aide sans invite','internet' in g.inner_text('#aide-installer'))
    if CAP: g.screenshot(path=str(CAP/'inst.png'))
    g.click('#installer'); ok('aide refermée',not g.is_visible('#aide-installer'))
    g.evaluate("()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=()=>{window.vu=1};e.userChoice=Promise.resolve({});dispatchEvent(e)}"); g.click('#installer'); ok('invite du navigateur',g.evaluate('window.vu===1') and not g.is_visible('#aide-installer'))
    g.evaluate("dispatchEvent(new Event('appinstalled'))"); ok('bouton retiré une fois installée',not g.is_visible('#installer')); ok('police servie par le site','googleapis' not in g.content())
    g.goto(U+'/comprendre/inspirations/'); x=g.inner_text('main'); ok('toutes les sources citées',all(n in x for n in ('Jung','Myers','Harold Grant','John Beebe','Naomi Quenk','David Keirsey')))
    if CAP: g.screenshot(path=str(CAP/'insp.png'),full_page=True)
    # Aucune mention de version, nulle part sauf dans l'adresse
    ver=re.compile(r'\bV ?[12]\b|version actuelle du site|en test\b')
    for p9 in [V2/x/'index.html' for x in pages_du_site()]:
        h9=re.sub(r'(?s)<script(?! type="application/json").*?</script>|<svg.*?</svg>','',p9.read_text()); h9=re.sub(r'(?:href|src|data-[a-z]+)="[^"]*"|url=[^"]*','',h9); ok('sans version '+str(p9.relative_to(V2)),not ver.search(h9))
    ok('fiche sans version',not re.search('V2',(V2/'manifest.webmanifest').read_text()))
    for p9 in (V2/'assets').glob('*.js'):
        c9=re.sub(r'(?s)/\*.*?\*/|(?m:^\s*//.*$)','',p9.read_text()); ok('textes sans version '+p9.name,not re.search(r'\bV[12]\b|version actuelle du site',c9))
    g.goto(U+'/mon-voyage/'); g.wait_for_selector('#dos-dl:not([disabled])'); ok('dossier sans version du site',not re.search(r'\bV[12]\b',g.input_value('#dos-txt')))
    # Jeu commencé d'abord, conte fait ensuite : tout doit compter, sans relancer la partie
    CT9='/comprendre/conte/'; g.evaluate('localStorage.clear()'); g.goto(U+'/jeu/debutant/'); g.click('[data-a=neuf]')
    for k in range(2): g.click('.choixr >> nth=0'); g.click('#suite')
    def conte9():
        for z in ('familles','quatre-fonctions','attitudes','huit-fonctions'):
            g.goto(U+CT9+z+'/')
            for m in g.locator('.mini').all(): m.locator(f"[data-v={m.get_attribute('data-r')}]").click()
    conte9(); g.goto(U+'/jeu/'); ok('jeu puis conte : 16 sur 20',g.locator('.avc').first.inner_text()=='16 / 20')
    g.goto(U+'/mon-voyage/'); ok('jeu puis conte : Mon voyage','16 / 20' in g.inner_text('#mon-voyage'))
    g.goto(U+'/jeu/debutant/'); vu=[]
    for k in range(4): vu.append(g.locator('.choixr').count()); g.click('.choixr >> nth=0'); g.click('#suite')
    ok('il ne restait que 4 questions',vu==[2]*4 and 'sur 20' in g.inner_text('#partie')); g.goto(U+'/jeu/'); ok('20 sur 20',g.locator('.avc').first.inner_text()=='20 / 20')
    # partie enregistrée avec l'ancien défaut
    g.evaluate("()=>{const f=[];['gestes','lanternes','balances','attitudes','huit'].forEach(m=>{for(let k=0;k<4;k++)f.push(m+k)});localStorage.setItem('mtm-v2-jeux',JSON.stringify({debutant:{file:f,i:2,rep:{gestes0:'r',gestes1:'c'},conte:{},sur:20,meilleur:0,fini:false,parties:[],refaire:true}}))}")
    g.goto(U+'/jeu/'); ok('ancienne partie débloquée',g.locator('.avc').first.inner_text()=='16 / 20')
    g.evaluate("localStorage.removeItem('mtm-v2-jeux')"); g.goto(U+'/jeu/debutant/'); g.click('[data-a=neuf]'); g.click('.choixr >> nth=0'); g.goto(U+'/jeu/'); ok('tout refaire repart de zéro',g.locator('.avc').first.inner_text()=='1 / 20')
    g.evaluate('localStorage.clear()'); g.goto(U+'/jeu/'); g.goto(U+CT9+'familles/'); g.click('.mini >> nth=0 >> [data-v=r]'); g.go_back(); g.wait_for_timeout(400); ok('retour en arrière à jour',g.locator('.avc').first.inner_text()=='1 / 20'); g.evaluate('localStorage.clear()')
    # Parties commencées quand le jeu avait 30 questions
    ok('4 questions par famille',all(len(m['items'])==4 for m in J['manches']) and len(it)==20)
    ids30=[m['id']+str(k) for m in J['manches'] for k in range(6)]; bon={m['id']+str(k):x['a'] for m in J['manches'] for k,x in enumerate(m['items'])}; bon.update(lanternes2='S',lanternes3='S',lanternes4='N')
    met=lambda o:(g.goto(U+'/'),g.evaluate("o=>localStorage.setItem('mtm-v2-jeux',JSON.stringify({debutant:o}))",o))
    base=dict(file=ids30,conte={},sur=30,parties=[])
    met(dict(base,i=7,rep={k:bon.get(k,'r') for k in ids30[:7]},meilleur=0,fini=False)); ok('ancienne partie en cours',AV()[0][0]=='5 / 20'); g.goto(U+D); ok('reprise convertie','6 / 20' in g.inner_text('.avance') and 'relais de poste' in g.inner_text('blockquote') and not g.is_visible('.retour'))
    met(dict(base,i=30,rep={k:bon.get(k,'r') for k in ids30},meilleur=24,fini=True)); ok('ancienne partie finie',AV()[0][0]=='20 / 20'); g.goto(U+D); ok('record recalculé','20 sur 20' in g.inner_text('#partie'))
    met(dict(base,i=28,rep={k:bon.get(k,'r') for k in ids30[:28]},meilleur=0,fini=False)); ok('plus rien à répondre',AV()[0][0]=='20 / 20')
    met(dict(base,file=['gestes4'],i=0,rep={},meilleur=29,fini=True)); g.goto(U+D); ok('révision vidée',g.is_visible('[data-a=neuf]') or g.is_visible('.avance'))
    g.evaluate('localStorage.clear()')
    # Intermédiaire : 32 scènes, indices, pauses
    Z=json.loads((V2/'src/referentiel/fr.json').read_text())['jeux']; sol={x['t']:x['f'] for x in Z['intermediaire']}; norm=lambda s:s.replace('\u00a0',' ')
    g.goto(U+'/jeu/intermediaire/'); g.click('[data-a=neuf]'); opp={'S':'F','N':'T','F':'S','T':'N'}
    for k in range(32):
        f=sol[norm(g.inner_text('blockquote'))]; ok(f'largeur inter {k}',g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        if k in(0,3):
            g.click(f'[data-a=rep][data-v={opp[f[0]]}e]'); ok('indice famille','perception' in g.inner_text('.retour') or 'jugement' in g.inner_text('.retour'))
            g.click(f"[data-a=rep][data-v={f[0]+('i' if f[1]=='e' else 'e')}]"); ok('indice attitude','attitude' in g.inner_text('.retour'))
            if CAP and k==0: g.screenshot(path=str(CAP/'i0.png'))
        if k==5: g.click(f"[data-a=rep][data-v={opp[f[0]]}i]"); g.click('[data-a=voir]')
        else: g.click(f'[data-a=rep][data-v={f}]')
        ok(f'réponse inter {k}',f in g.inner_text('.retour'))
        if CAP and k==1: g.screenshot(path=str(CAP/'i1.png'))
        if k==10: g.reload(); ok('reprise inter',g.is_visible('#suite'))
        g.click('#suite')
        if k in(7,15,23): ok('pause','terminée' in g.inner_text('#partie')); g.click('[data-a=reprendre]')
    ok('score inter','29 sur 32' in g.inner_text('#partie'))
    # Confirmé : toutes les conversations, indices, élisions, score, vitesse
    # Les 16 objets du voyage : un par type, tous différents, montrés au laboratoire
    ob=set()
    for t8 in PIL:
        g.goto(U+'/comprendre/laboratoire/?type='+t8); ob.add(g.evaluate("document.querySelector('.droite .objet').innerHTML"))
    ok('un objet par type',len(ob)==16)
    g.goto(U+'/jeu/confirme/'); CO={norm(c['title']):c for c in Z['confirme']['conversations']}; vus=set()
    if CAP: g.screenshot(path=str(CAP/'s0.png'),full_page=True)
    g.click('[data-a=porte][data-v="0"]')
    for k in range(16):
        c=CO[norm(g.inner_text('.telh b'))]; vus.add(c['id']); ok('personnage nommé',c['name'] in g.inner_text('.contexte'))
        if k==0:
            g.wait_for_function("document.querySelectorAll('.bulle').length>=1"); g.click('[data-a=pause]'); nb=g.locator('.bulle').count(); g.wait_for_timeout(3500); ok('pause sms',g.locator('.bulle').count()==nb); g.click('[data-a=pause]'); g.click('[data-a=vitesse]'); ok('vitesse','Rapide' in g.inner_text('[data-a=vitesse]')); g.wait_for_function(f"document.querySelectorAll('.bulle').length>={nb+2}",timeout=9000)
            if CAP: g.screenshot(path=str(CAP/'s1.png'))
        g.click('[data-a=tout]'); q=g.inner_text('#deviner h2'); ok('élision '+c['name'],('d’'+c['name'] in q)==(c['name'] in('Adrien','Inès')))
        if k in(1,2):
            faux=[t for t in piles if t!=c['type']][:3]
            for t in faux: g.click(f'[data-a=type][data-v={t}]'); ok('indice sms',g.is_visible('.retour') and c['type'] not in g.inner_text('.retour'))
            if CAP and k==1: g.wait_for_timeout(500); g.screenshot(path=str(CAP/'s2.png'))
        if k==3: t=[t for t in piles if t!=c['type']][0]; g.click(f'[data-a=type][data-v={t}]'); g.click('[data-a=voir]')
        else: g.click(f"[data-a=type][data-v={c['type']}]")
        ok('révélé '+c['type'],g.locator('.note').count()==sum(len(m[2].split('+')) for m in c['msgs'] if len(m)>2) and c['type'] in g.inner_text('#resultat') and g.locator('.cari').count()==1); ok('largeur sms',g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        if CAP and k==0: g.wait_for_timeout(500); g.screenshot(path=str(CAP/'s3.png'),full_page=True)
        g.click('[data-a=encore]')
    ok('16 conversations sans répétition',len(vus)==16); g.click('[data-a=portes]'); ok('score sms','13 trouvés du premier coup sur 16' in g.inner_text('#partie'))
    g.click('summary'); g.click('[data-a=lire][data-v=ISTP]'); ok('flemme, rien de résolu',g.locator('.note').count()==0 and g.locator('#resultat').count()==0 and g.inner_text('.barrec .k')=='Flemme' and 'ISTP' not in g.inner_text('#partie')); g.click('[data-a=tout]'); fx=[]
    for z in ('INFP','ENFP','ISFP','ESFP','INTJ'): g.click(f'#deviner [data-v={z}]'); fx.append(' '.join(g.inner_text('#deviner .retour').split()))
    ok('flemme, rappels',fx==['Ah oui, quand même ! Même quand tu choisis le type, tu as du mal.','Non, mais on te rappelle que c’est toi qui as choisi.','ISTP, on t’a dit.','ISTP !','ISTP !'] and g.locator('[data-a=voir]').count()==0)
    g.click('#deviner [data-v=ISTP]'); ok('lecture',g.locator('.note').count()>=7 and ' '.join(g.inner_text('#resultat h2').split()).startswith('Ah, quand même !')); g.click('[data-a=portes]'); ok('hors score','sur 16 ·' in g.inner_text('#partie'))
    g.goto(U+'/mon-voyage/'); ok('jeux au voyage','intermédiaire 29 / 32' in g.inner_text('#mon-voyage') and '16 / 16' in g.inner_text('#mon-voyage'))
    g.evaluate('localStorage.clear()')
    # Dossier IA : parcours complet, puis chaque réponse enregistrée doit se retrouver dans le fichier téléchargé
    import re as _re
    ls=lambda k:json.loads(g.evaluate(f"localStorage.getItem('{k}')") or 'null')
    def telecharger(nom):
        g.goto(U+'/mon-voyage/'); g.wait_for_selector('#dos-dl:not([disabled])')
        with g.expect_download() as d: g.click('#dos-dl')
        ok('nom du fichier',_re.fullmatch(r'mbti-toi-meme-dossier-\d{4}-\d\d-\d\d\.md',d.value.suggested_filename)); f=Path(d.value.path()).read_text('utf-8')
        if CAP: (CAP/nom).write_text(f,'utf-8')
        for m in('undefined','NaN','[object','null'): ok(f'{nom} sans {m}',m not in f)
        for k in range(12): ok(f'{nom} section {k}',f'\n## {k}. ' in f)
        return f
    # Tout le contenu du site est dans le dossier : chaque paragraphe des pages, et chaque texte du référentiel
    def plat(t): return ' '.join(re.sub(r'<svg.*?</svg>|<script.*?</script>|<[^>]+>','',t,flags=re.S).replace('**','').replace('\u00a0',' ').replace('&amp;','&').split()).replace(' )',')').replace('( ','(')
    tout9=plat(telecharger('dossier_site.md')); manque=[]
    for z in ('comprendre/fondamentaux','comprendre/quatre-lettres','comprendre/positions','comprendre/inspirations','comprendre/fonctions','comprendre/conte','comprendre/conte/familles','comprendre/conte/quatre-fonctions','comprendre/conte/attitudes','comprendre/conte/huit-fonctions','comprendre/conte/epilogue'):
        h9=(V2/z/'index.html').read_text(); h9=re.sub(r'(?s)<button.*?</button>|<a class="(?:cta|sec|link|lien)[^>]*>.*?</a>','',h9[h9.index('<main'):h9.index('</main>')])
        n9=0
        for x9 in re.findall(r'(?s)<(?:p|dd|blockquote)\b[^>]*>(.*?)</(?:p|dd|blockquote)>',h9)+re.findall(r'(?s)<li><b[^>]*>.*?</b><span>(.*?)</span></li>',h9):
            x9=plat(x9)
            if len(x9)<20 or x9.startswith(('Tu y as déjà','Quatre modes, chacun','Pour chaque')): continue
            n9+=1
            if x9 not in tout9: manque.append((z,x9))
        ok('page lue '+z,n9>1)
    F9=json.loads((V2/'src/referentiel/fr.json').read_text())
    def textes(o,ch=''):
        if isinstance(o,str): yield ch,o
        elif isinstance(o,dict):
            for k9,v9 in o.items(): yield from textes(v9,ch+'/'+k9)
        elif isinstance(o,list):
            for v9 in o: yield from textes(v9,ch)
    ok('dossier sans développement personnel',not re.search('développement personnel|se développer »|trois modes',tout9,re.I) and 'Deux modes de continuation' in tout9 and 'tu n’es pas thérapeute' in tout9)
    for ch,x9 in [y for k9 in ('fonctions','types','jeux','conte','positions') for y in textes(F9[k9],k9)]:
        if len(x9)<35 or '/toi' in ch: continue
        if plat(x9).rstrip('.') not in tout9: manque.append((ch,x9))
    print('MANQUE',len(manque),manque[:25]) if manque else None
    ok('tout le site est dans le dossier',not manque)
    vide=telecharger('dossier_vide.md'); ok('dossier vide honnête','_Aucune scène jouée pour l’instant._' in vide and 'Type retenu aujourd’hui : aucun' in vide and vide.count('_Pas joué._')==3)
    g.goto(U+DE); g.click('[data-c=prendre][data-v=INTP]')
    typ=telecharger('dossier_type.md'); ok('dossier type seul','**INTP** (Architecte), choisi par la personne' in typ and 'Alternatives à examiner pour INTP' in typ and '### 1.9 Annexe' in typ and '### 1.10 Annexe' in typ)
    g.goto(U+DE+'test/'); g.click('[data-a=sw]')
    for k in range(16): g.click(f"[data-a=rsw][data-v={'ynd'[k%3]}]")
    g.click('[data-a=jouer]'); g.click('[data-a=chip][data-v=dep]'); g.fill('#txt','Selon la fatigue | et le <lieu>'); g.click('[data-a=valid]'); g.click('[data-a=chip][data-v=none]'); g.click('[data-a=valid]'); g.click('[data-a=chip][data-v=free]'); g.fill('#txt','Mes mots à moi'); g.click('[data-a=valid]')
    ok('INFJ dossier',jouer('INFJ')); g.goto(U+DE+'contre-validation/')
    for k in range(6): g.click('.choixr[data-v=C]' if k%3 else '.chip[data-v=dep]')
    g.goto(U+CT); g.goto(U+CT+'familles/'); g.click('.mini >> nth=0 >> [data-v=c]'); g.goto(U+'/jeu/debutant/'); g.click('[data-a=neuf]'); ok('rappel du conte','déjà vu cette question dans le conte' in g.inner_text('.avance')); g.click('.choixr[data-v=c]'); g.click('#suite'); g.click('.choixr[data-v=c]')
    g.goto(U+'/jeu/intermediaire/'); g.click('[data-a=neuf]'); fi=sol[norm(g.inner_text('blockquote'))]; g.click(f"[data-a=rep][data-v={fi[0]+('i' if fi[1]=='e' else 'e')}]"); g.click(f'[data-a=rep][data-v={fi}]')
    g.goto(U+'/jeu/confirme/'); g.click('[data-a=porte][data-v="1"]'); g.click('[data-a=tout]'); co=CO[norm(g.inner_text('.telh b'))]; g.click(f"[data-a=type][data-v={[t for t in('INFJ','INFP') if t!=co['type']][0]}]"); g.click(f"[data-a=type][data-v={co['type']}]")
    g.goto(U+L+'?type=ESTP'); g.click('[data-a=mode][data-v=type]'); g.click('.grille [data-v=ISFP]'); g.goto(U+DE+'portrait/'); g.click('[data-c=ouvrir]'); g.click('[data-c=prendre][data-v=INFP]')
    avant=g.evaluate('JSON.stringify(localStorage)'); f=telecharger('dossier_complet.md'); ok('le dossier ne modifie rien',g.evaluate('JSON.stringify(localStorage)')==avant); T9=ls('mtm-v2-test'); V9=ls('mtm-v2-voyage')
    sc=g.evaluate("""async()=>{const m=await import('/assets/moteur.js');const s=JSON.parse(localStorage.getItem('mtm-v2-test'));return {sw:m.SW.map(c=>c.t),sc:s.order.map(id=>{const a=s.ans[id],x=m.getScene(id,a.pair);return {t:x.title,q:x.text,o:x.ch.map((c,i)=>[a.sel.includes(i),c.t]),chip:a.chip,txt:a.text}}),cv:m.CVS.map(c=>c.title)}}""")
    rep={'y':'C’est moi','n':'Pas moi','d':'Ça dépend'}
    for i,t in enumerate(sc['sw']): ok(f'dossier échauffement {i}',f"« {t} » → {rep[T9['sw'][str(i)]]}" in f)
    blocs=_re.split(r'\n#### ',f.split('### 8.2')[1].split('### 8.3')[0])[1:]; ok('toutes les scènes',len(blocs)==len(sc['sc'])>=15)
    for b9,x9 in zip(blocs,sc['sc']):
        ok('scène '+x9['t'],x9['t'] in b9 and x9['q'] in b9 and all(('- [x] ' if c else '- [ ] ') in [l for l in b9.split('\n') if l.endswith(t)][0] for c,t in x9['o']) and (not x9['txt'] or x9['txt'] in b9))
    ok('contre-validation',all(t in f.split('### 8.3')[1].split('### 8.4')[0] for t in sc['cv']) and f.count('Réponse : « Ça dépend »')==3)
    ok('conte dossier','Chapitres ouverts : Le voyageur aux huit outils ; Un soir, une auberge (2 sur 6)' in f and 'Il choisit (attendu : Il recueille)' in f)
    ok('débutant dossier','Dernière partie, 2 réponse(s)' in f and 'Prise de décision (attendu : Prise d’information)' in f and 'Prise de décision (juste)' in f)
    ok('intermédiaire dossier',f'fonction attendue : {fi} (trouvée ensuite)' in f); ok('sms dossier',co['title'] in f and f"type du personnage : {co['type']}" in f)
    ok('laboratoire dossier','ISFP' in f.split('### 8.6')[1].split('## 9.')[0]); h9=f.split('### 10.8')[1].split('## 11.')[0]; ok('historique du type',all(x in h9 for x in('INTP, choisi par la personne','INFJ, proposé par le test','INFP, choisi par la personne')) and h9.index('INTP')<h9.rindex('INFP, choisi'))
    ok('hypothèses distinctes','calculée par le moteur : INFJ' in f and 'retenue par la personne : INFP, choisi par la personne ; différente du moteur' in f)
    ch=f.split('### 8.7')[1].split('## 9.')[0]; ev=_re.findall(r'- (E\d{3}) · (\d{4}-\d\d-\d\d \d\d:\d\d) · (.*)',ch); q9=[z[2] for z in ev]
    ok('chronologie numérotée',[int(z[0][1:]) for z in ev]==list(range(1,len(ev)+1)) and [z[1] for z in ev]==sorted(z[1] for z in ev))
    att=['Type retenu modifié','Échauffement : première phrase','Échauffement terminé','Labyrinthe : première scène','Labyrinthe : fin des scènes','Contre-validation : première scène','Contre-validation terminée','Conte : « Le voyageur','Jeu débutant : partie commencée','Jeu intermédiaire : partie commencée','Jeu confirmé','Laboratoire : ISFP','Type retenu modifié']; k9=0
    for z in q9:
        if k9<len(att) and z.startswith(att[k9]): k9+=1
    ok(f'chronologie dans l’ordre ({k9})',k9==len(att)); ok('rien appris avant le test','aucune activité de découverte du modèle enregistrée' in ch)
    ok('consignes nouvelles',all(t in f for t in('### 1.4 Rouvrir','### 1.5 Lire une réponse','**La confrontation**','### 1.9 Annexe : contre-épreuve par axes','### 9.4 Contre-épreuve par axes','**R15')))
    ok('format 3.3',all(t in f for t in('| Format du dossier | 3.3 |','### Tenir l’état des hypothèses','Seule la section 11 s’enrichit','Déroulé des décisions','**Où en est chaque activité**','Erreurs repérées dans le dossier')) and not _re.search('Niveau [123]\\*\\*|discordan|confortée|Verdict : cohérent|Parties terminées :',f))
    ok('type caché avant la section 10',not _re.search(r'INFP\*\*|retenu.{0,40}(INFP|INFJ|INTP)',f.split('\n## 9.')[0])); ok('jamais proposées','Jamais proposées dans ses scènes : ' in f)
    g.goto(U+'/comprendre/fonctions/'); g.click('#Ni summary'); g.wait_for_timeout(200); g.goto(U+'/mon-voyage/'); ok('fiche notée','Fiche de fonction ouverte : Ni' in g.evaluate("localStorage.getItem('mtm-v2-journal')")); g.wait_for_selector('#dos-dl:not([disabled])')
    g.click('#dossier summary'); g.wait_for_timeout(200); ok('lecture à l’écran',len(g.input_value('#dos-txt'))>20000)
    if CAP: g.screenshot(path=str(CAP/'mv.png'),full_page=True)
    g.evaluate('localStorage.clear()')
    # Isolation : la clé V1 est lue sur demande et reste identique
    g.evaluate("v=>localStorage.setItem('mbti-toi-meme-v1',v)",V1); g.goto(U+L); ok('V1 proposée, pas imposée',T()=='ENFP'); g.click('[data-a=v1]'); g.goto(U+L); ok('résultat V1 repris',T()=='INFJ')
    ok('clé V1 intacte',g.evaluate("localStorage.getItem('mbti-toi-meme-v1')")==V1); ok('clés',set(g.evaluate('Object.keys(localStorage)'))<={'mbti-toi-meme-v1','mtm-v2-voyage','mtm-v2-jeux','mtm-v2-test','mtm-v2-conte','mtm-v2-journal','mtm-v2-langue'})
    ok('mode hors connexion en place',g.evaluate("async()=>(await navigator.serviceWorker.getRegistrations()).length")==1)
    g.click('[data-a=etat][data-v=ombre]'); ok('apprivoiser','La première à rencontrer ici, c’est Ne. Elle est au premier plan chez ENFP et ENTP' in ' '.join(g.inner_text('#reactions').split()))
    g.evaluate("document.querySelector('.clin').scrollIntoView({block:'center'})"); g.wait_for_timeout(200); y=g.locator('.colle').bounding_box()['y']; ok('boutons toujours visibles',-1<=y<=2)
    if CAP: g.screenshot(path=str(CAP/'ombre_bas.png'))
    g.click('[data-a=etat][data-v=stress]'); g.wait_for_timeout(200); ok('retour au début du texte',0<=g.locator('#reactions').bounding_box()['y']<=20)
    g.click('[data-a=etat][data-v=ombre]')
    if CAP: g.screenshot(path=str(CAP/'ombre_haut.png'))
    g.goto(U+'/'); ok('langue courante',g.get_attribute('.lch[data-l=fr]','aria-current')=='true')
    g.goto(U+L); g.focus('.noeud[data-v="2"]'); g.keyboard.press('Enter'); ok('clavier','Ti' in g.inner_text('.detail h3') and g.evaluate("document.activeElement.dataset.v")=='2')
    ok('sans erreur '+str(err[:3]),not err); b.close()
print(f'{n-len(ko)}/{n} contrôles réussis'); sys.exit(bool(ko))
