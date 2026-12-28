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
    g.click('[data-a=effacer]');g.click('[data-a=effacer]'); ok('effacé',g.evaluate("localStorage.getItem('mtm-v2-voyage')") is None)
    # Jeu débutant : 16 questions, une erreur volontaire, reprise, révision
    J=json.loads((V2/'src/referentiel/fr.json').read_text())['jeux']['debutant']; it=[x for m in J['manches'] for x in m['items']]; D='/v2/jouer/debutant/'
    g.goto(U+'/v2/jouer/'); ok('4 niveaux',g.locator('.niveaux li').count()==4 and g.locator('.niveaux a').count()==1); g.click('.niveaux a'); g.click('[data-a=neuf]')
    for k,x in enumerate(it):
        ok(f'question {k+1}',g.locator('.contexte').count()==1 and g.locator('.choixr').count()==2 and f'{k+1} / 16' in g.inner_text('.avance'))
        if CAP and k in(0,6,8,12): g.screenshot(path=str(CAP/f'q{k}.png'))
        v=x['a'] if k!=5 else [o for o in x['o'] if o!=x['a']][0]
        g.click(f'.choixr[data-v={v}]'); ok(f'retour {k+1}',('Oui' if k!=5 else 'Pas tout') in g.inner_text('.retour') and g.locator('.choixr.juste').get_attribute('data-v')==x['a'])
        if CAP and k in(5,12): g.screenshot(path=str(CAP/f'r{k}.png'))
        if k==8: g.reload(); ok('reprise du jeu','9 / 16' in g.inner_text('.avance') and g.is_visible('.retour'))
        ok(f'largeur {k+1}',g.evaluate('document.documentElement.scrollWidth<=innerWidth')); g.click('#suite')
    ok('score','15 sur 16' in g.inner_text('#partie'))
    if CAP: g.screenshot(path=str(CAP/'fin.png'),full_page=True)
    g.click('[data-a=erreurs]'); ok('révision','1 / 1' in g.inner_text('.avance')); g.click(f".choixr[data-v={it[5]['a']}]"); g.click('#suite'); ok('fin révision','1 sur 1' in g.inner_text('#partie'))
    g.goto(U+'/v2/mon-voyage/'); ok('score au voyage','15 / 16' in g.inner_text('#mon-voyage'))
    # Isolation : la clé V1 est lue sur demande et reste identique
    g.evaluate("v=>localStorage.setItem('mbti-toi-meme-v1',v)",V1); g.goto(U+L); ok('V1 proposée, pas imposée',T()=='ENFP'); g.click('[data-a=v1]'); g.goto(U+L); ok('résultat V1 repris',T()=='INFJ')
    ok('clé V1 intacte',g.evaluate("localStorage.getItem('mbti-toi-meme-v1')")==V1); ok('clés',set(g.evaluate('Object.keys(localStorage)'))<={'mbti-toi-meme-v1','mtm-v2-voyage','mtm-v2-jeux'})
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
