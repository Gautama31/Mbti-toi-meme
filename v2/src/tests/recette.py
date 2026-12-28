#!/usr/bin/env python3
"""Recette V2 : règles, liens, laboratoire, isolation. Usage : python3 v2/src/tests/recette.py [dossier_captures]"""
import sys, json, threading, functools, http.server
from pathlib import Path
from playwright.sync_api import sync_playwright
V2=Path(__file__).resolve().parents[2]; RACINE=V2.parent; CAP=Path(sys.argv[1]) if len(sys.argv)>1 else None
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(RACINE))); threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_port}'; L='/v2/comprendre/laboratoire/'; ko=[]; n=0
def ok(nom,c):
    global n; n+=1
    if not c: ko.append(nom); print('ÉCHEC',nom)
PAGES=['/'+str(p.parent.relative_to(RACINE))+'/' for p in V2.rglob('index.html')]
V1='{"v":"cc","rev":"INFJ","fin":null,"lang":"fr"}'
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':390,'height':844}); g=c.new_page(); err=[]
    g.route('**/*',lambda r:r.continue_() if r.request.url.startswith(U) else r.abort())
    g.on('pageerror',lambda e:err.append(str(e))); g.on('response',lambda r:err.append(f'{r.status} {r.url}') if r.status>=400 else None)
    g.goto(U+'/v2/')
    piles=json.loads((V2/'src/referentiel/piles_v1.json').read_text())
    r=g.evaluate("async()=>{const m=await import('/v2/assets/regles.js');return Object.fromEntries(m.TYPES.map(t=>[t,m.pile(t)]))}")
    ok('16 piles identiques à la V1',r==piles)
    liens=set()
    for u in PAGES:
        g.goto(U+u); ok('noindex '+u,'noindex' in (g.get_attribute('meta[name=robots]','content') or '')); ok('9 langues '+u,g.locator('.lch').count()==9); ok('un h1 '+u,g.locator('h1').count()==1)
        liens|=set(g.evaluate("[...document.querySelectorAll('main a,nav a,header a')].map(a=>a.pathname)"))
        for w in (320,390,768,1280):
            g.set_viewport_size({'width':w,'height':844}); ok(f'débordement {w} {u}',g.evaluate('document.documentElement.scrollWidth<=innerWidth')); ok(f'texte coupé {w} {u}',g.evaluate("[...document.querySelectorAll('main *:not(svg *),.nav *:not(svg *)')].filter(e=>e.offsetParent&&!e.closest('svg')).every(e=>{const r=e.getBoundingClientRect(),q=e.parentElement.getBoundingClientRect();return r.right<=q.right+1.5||r.width===0})"))
            if CAP and w in(390,1280): g.screenshot(path=str(CAP/(u.strip('/').replace('/','_')+f'_{w}.png')),full_page=True)
        g.set_viewport_size({'width':390,'height':844})
    for l in liens: ok('lien '+l,l.startswith('/v2/') and (RACINE/l.strip('/')/'index.html').exists())
    T=lambda:g.inner_text('.eq strong')
    g.goto(U+L); ok('exemple par défaut',T()=='ENFP')
    g.click('[data-a=mode][data-v=type]')
    for t,pl in piles.items():
        g.click(f'.grille [data-a=type][data-v={t}]'); ok('type '+t,T()==t and g.evaluate("[...document.querySelectorAll('.noeud .f')].map(e=>e.textContent)")==pl)
        for e in('exces','stress','ombre','naturel'):
            g.click(f'[data-a=etat][data-v={e}]'); x=g.inner_text('.obs'); ok(f'texte {t} {e}',len(x)>300 and 'undefined' not in x)
        for q in range(8): g.click(f'.noeud[data-v="{q}"]'); ok(f'place {t} {q}',pl[q] in g.inner_text('.detail h3'))
    g.click('[data-a=mode][data-v=fonctions]')
    for t,pl in piles.items():
        g.click(f'[data-a=f1][data-v={pl[0]}]'); ok('2 parents',g.locator('[data-a=f2]').count()==2); g.click(f'[data-a=f2][data-v={pl[1]}]'); ok('par fonctions '+t,T()==t)
    g.goto(U+L+'?type=INTJ'); ok('lien partagé',T()=='INTJ'); g.click('[data-a=mien]')
    g.goto(U+L+'?type=ESFP'); ok('lien prioritaire',T()=='ESFP'); g.goto(U+L); ok('mon type par défaut',T()=='INTJ')
    g.goto(U+L+'?type=<b>x'); ok('type invalide ignoré',T()=='INTJ')
    g.goto(U+'/v2/'); ok('reprise',g.is_visible('#reprise') and 'INTJ' in g.inner_text('#reprise'))
    g.goto(U+'/v2/mon-voyage/'); ok('voyage',('INTJ' in g.inner_text('#mon-voyage')) and '16 / 16' in g.inner_text('#mon-voyage'))
    g.click('[data-a=effacer]');g.click('[data-a=effacer]'); g.wait_for_load_state(); ok('effacé',g.evaluate("localStorage.getItem('mtm-v2-voyage')") is None)
    # Moteur : 200 parcours enregistrés sur la V1, mêmes conclusions et mêmes scènes suivantes
    e=json.loads((V2/'src/tests/etalon_v1.json').read_text()); g.goto(U+'/v2/')
    r=g.evaluate("""async L=>{const m=await import('/v2/assets/moteur.js');let k=0;for(const {st,att} of L){m.poser(Object.assign(m.neuf(),st));const h=m.compute(),n=m.next(h);if(JSON.stringify({step:h.step,hi:h.hi,lo:h.lo,c:h.cands.map(x=>x.t),n:n?n[0]:null,why:n?n[1]:null,s:m.stats()})===JSON.stringify(att))k++}return k}""",e)
    ok(f'moteur identique à la V1 ({r}/200)',r==200)
    # Se découvrir : choisir, tester, garder, changer
    DE='/v2/se-decouvrir/'; ty=lambda:g.evaluate("(JSON.parse(localStorage.getItem('mtm-v2-voyage'))||{}).type")
    g.evaluate('localStorage.clear()'); g.goto(U+DE); ok('aucun type',g.locator('#mon-type .types button').count()==16)
    if CAP: g.screenshot(path=str(CAP/'dec0.png'),full_page=True)
    g.click('[data-c=prendre][data-v=INTP]'); ok('type choisi',ty()=='INTP' and 'INTP' in g.inner_text('[data-etat=portrait]'))
    if CAP: g.screenshot(path=str(CAP/'dec1.png'),full_page=True)
    g.goto(U+DE+'portrait/'); ok('portrait du type choisi','L’INTP' in g.inner_text('#portrait') and g.locator('.pli').count()==10)
    def jouer(cible):
        pl=piles[cible]
        for _ in range(40):
            if g.locator('.revele').count(): return True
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
    g.goto(U+DE+'contre-validation/')
    for k in range(6): g.click('.choixr[data-v=A]')
    ok('tension sans changer le type','Une tension' in g.inner_text('#contre') and ty()=='INFJ')
    if CAP: g.screenshot(path=str(CAP/'cv.png'),full_page=True)
    ok('scènes proposées',g.locator('a[href$="#scenes"]').count()==1); g.click('a[href$="#scenes"]'); g.wait_for_selector('.scene'); ok('INFJ rejoué',jouer('ENFJ')); ok('nouvel ordre',ty()=='ENFJ' and g.inner_text('.revele strong')=='ENFJ')
    for _ in range(3): g.reload(); ok('résultat stable',ty()=='ENFJ')
    g.click('[data-a=cn]'); ok('réponses',g.locator('.liste-rep .card').count()>=15); g.click('[data-a=edit] >> nth=0'); g.click('[data-a=pick] >> nth=0'); g.click('[data-a=valid]'); ok('modifier',g.is_visible('.liste-rep'))
    for t in piles:
        g.goto(U+DE); g.click('[data-c=ouvrir]'); g.click(f'[data-c=prendre][data-v={t}]'); g.goto(U+DE+'portrait/'); g.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); x=g.inner_text('#portrait'); ok('portrait '+t,('’'+t in x) and len(x)>5000 and 'undefined' not in x)
    g.evaluate('localStorage.clear()'); g.goto(U+DE+'test/'); g.click('[data-a=jouer]'); ok('type direct',jouer('ISTP') and ty()=='ISTP'); g.click('[data-a=raz]'); g.click('[data-a=raz]'); ok('recommencer garde le type',ty()=='ISTP' and g.locator('.niveaux').count()==1)
    g.evaluate('localStorage.clear()')
    # Jeu débutant : 30 questions, une erreur volontaire, reprise, révision
    J=json.loads((V2/'src/referentiel/fr.json').read_text())['jeux']['debutant']; it=[x for m in J['manches'] for x in m['items']]; D='/v2/jouer/debutant/'
    g.goto(U+'/v2/jouer/'); ok('4 niveaux',g.locator('.niveaux li').count()==4 and g.locator('.niveaux a').count()==3); g.click('.niveaux a >> nth=0'); g.click('[data-a=neuf]')
    for k,x in enumerate(it):
        ok(f'question {k+1}',g.locator('.contexte').count()==1 and g.locator('.choixr').count()==2 and f'{k+1} / 30' in g.inner_text('.avance'))
        if CAP and k in(0,6,8,29): g.screenshot(path=str(CAP/f'q{k}.png'))
        v=x['a'] if k!=5 else [o for o in x['o'] if o!=x['a']][0]
        g.click(f'.choixr[data-v={v}]'); ok(f'retour {k+1}',('Oui' if k!=5 else 'Pas tout') in g.inner_text('.retour') and g.locator('.choixr.juste').get_attribute('data-v')==x['a'])
        if CAP and k in(5,29): g.screenshot(path=str(CAP/f'r{k}.png'))
        if k==8: g.reload(); ok('reprise du jeu','9 / 30' in g.inner_text('.avance') and g.is_visible('.retour'))
        ok(f'largeur {k+1}',g.evaluate('document.documentElement.scrollWidth<=innerWidth')); g.click('#suite')
    ok('score','29 sur 30' in g.inner_text('#partie'))
    if CAP: g.screenshot(path=str(CAP/'fin.png'),full_page=True)
    g.click('[data-a=erreurs]'); ok('révision','1 / 1' in g.inner_text('.avance')); g.click(f".choixr[data-v={it[5]['a']}]"); g.click('#suite'); ok('fin révision','1 sur 1' in g.inner_text('#partie'))
    g.goto(U+'/v2/mon-voyage/'); ok('score au voyage','29 / 30' in g.inner_text('#mon-voyage'))
    # Le conte et les noms
    ty=json.loads((V2/'src/referentiel/fr.json').read_text())['noms_types']; CT='/v2/comprendre/conte/'
    g.goto(U+'/v2/comprendre/'); g.click('main a[href$="/conte/"]'); q=0
    for k in range(6):
        ok(f'chapitre {k}',g.locator('.image svg').count()==1 and g.locator('.cps a').count()==6 and 'None' not in g.inner_text('main'))
        for m in g.locator('.mini').all():
            q+=1; r=m.get_attribute('data-r'); f=[b.get_attribute('data-v') for b in m.locator('[data-v]').all() if b.get_attribute('data-v')!=r][0]
            m.locator(f'[data-v={f}]').click(); ok('conte erreur','Pas tout' in m.inner_text()); m.locator(f'[data-v={r}]').click(); ok('conte juste','Oui.' in m.inner_text())
        if CAP: g.evaluate("document.querySelectorAll('.outil').forEach(d=>d.open=true)"); g.screenshot(path=str(CAP/f'c{k}.png'),full_page=True)
        if k==1: g.reload(); ok('conte repris',g.locator('.mini .juste').count()==4)
        if k<5: g.click('text=Tourner la page')
    ok('16 questions du conte',q==16); g.goto(U+'/v2/mon-voyage/'); ok('conte au voyage','6 / 6' in g.inner_text('#mon-voyage'))
    g.goto(U+'/v2/se-decouvrir/'); x=g.inner_text('#mon-type'); ok('noms des types',all(v in x for v in ty.values())); g.click('.lien'); ok('inspirations','David Keirsey' in g.inner_text('main') and 'John Beebe' in g.inner_text('main'))
    g.evaluate('localStorage.clear()')
    # Intermédiaire : 32 scènes, indices, pauses
    Z=json.loads((V2/'src/referentiel/fr.json').read_text())['jeux']; sol={x['t']:x['f'] for x in Z['intermediaire']}; norm=lambda s:s.replace('\u00a0',' ')
    g.goto(U+'/v2/jouer/intermediaire/'); g.click('[data-a=neuf]'); opp={'S':'F','N':'T','F':'S','T':'N'}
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
    g.goto(U+'/v2/jouer/confirme/'); CO={norm(c['title']):c for c in Z['confirme']['conversations']}; vus=set()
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
    g.click('summary'); g.click('[data-a=lire][data-v=ISTP]'); ok('lecture',g.locator('.note').count()>=7); g.click('[data-a=portes]'); ok('hors score','sur 16 ·' in g.inner_text('#partie'))
    g.goto(U+'/v2/mon-voyage/'); ok('jeux au voyage','29 / 32' in g.inner_text('#mon-voyage') and '13 types' in g.inner_text('#mon-voyage'))
    g.evaluate('localStorage.clear()')
    # Isolation : la clé V1 est lue sur demande et reste identique
    g.evaluate("v=>localStorage.setItem('mbti-toi-meme-v1',v)",V1); g.goto(U+L); ok('V1 proposée, pas imposée',T()=='ENFP'); g.click('[data-a=v1]'); g.goto(U+L); ok('résultat V1 repris',T()=='INFJ')
    ok('clé V1 intacte',g.evaluate("localStorage.getItem('mbti-toi-meme-v1')")==V1); ok('clés',set(g.evaluate('Object.keys(localStorage)'))<={'mbti-toi-meme-v1','mtm-v2-voyage','mtm-v2-jeux','mtm-v2-test','mtm-v2-conte'})
    ok('pas de service worker',g.evaluate("async()=>(await navigator.serviceWorker.getRegistrations()).length")==0)
    g.click('[data-a=etat][data-v=ombre]'); ok('apprivoiser','La première à rencontrer ici, c’est Ne. Elle est au premier plan chez ENFP et ENTP' in ' '.join(g.inner_text('#reactions').split()))
    g.evaluate("document.querySelector('.clin').scrollIntoView({block:'center'})"); g.wait_for_timeout(200); y=g.locator('.colle').bounding_box()['y']; ok('boutons toujours visibles',-1<=y<=2)
    if CAP: g.screenshot(path=str(CAP/'ombre_bas.png'))
    g.click('[data-a=etat][data-v=stress]'); g.wait_for_timeout(200); ok('retour au début du texte',0<=g.locator('#reactions').bounding_box()['y']<=20)
    g.click('[data-a=etat][data-v=ombre]')
    if CAP: g.screenshot(path=str(CAP/'ombre_haut.png'))
    g.goto(U+'/v2/'); g.click('.lch[data-l=en]'); ok('message langue',g.is_visible('#note-langue'))
    g.goto(U+L); g.focus('.noeud[data-v="2"]'); g.keyboard.press('Enter'); ok('clavier','Ti' in g.inner_text('.detail h3') and g.evaluate("document.activeElement.dataset.v")=='2')
    ok('sans erreur '+str(err[:3]),not err); b.close()
print(f'{n-len(ko)}/{n} contrôles réussis'); sys.exit(bool(ko))
