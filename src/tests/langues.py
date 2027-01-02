#!/usr/bin/env python3
"""Recette des langues : parcours complets, rien en français, rien qui dépasse. Usage : python3 src/tests/langues.py [en …] [--cap dossier]"""
import sys, json, re, threading, functools, http.server
from pathlib import Path
from playwright.sync_api import sync_playwright
V2=Path(__file__).resolve().parents[2]; sys.path.insert(0,str(V2/'src')); import dictionnaire as d
a=sys.argv[1:]; CAP=Path(a[a.index('--cap')+1]) if '--cap' in a else None; LGS=[x for x in a if x in d.LG] or [l for l in d.LG if (V2/l/'index.html').exists()]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(V2))); threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_port}'; rates=[]; n=0
def ok(nom,c):
    global n; n+=1
    if not c: rates.append(nom); print('ÉCHEC',nom)
nettoie=lambda v:re.sub(r'\{+\d+\}+','#',d.cle(re.sub(r'</?[xy][a-z]+/?>','',v)))
fr=json.loads((V2/'src/referentiel/fr.json').read_text('utf-8')); TY=list(fr['noms_types'])
with sync_playwright() as p:
    b=p.chromium.launch()
    for l in LGS:
        D,_=d.dico(l); dits={nettoie(v) for v in D.values()}|{nettoie(x) for v in D.values() for x in re.split(r'</?x[a-z]+/?>',v)}
        c=b.new_context(viewport={'width':367,'height':844}); g=c.new_page(); err=[]; rate={}
        g.route('**/*',lambda r:r.continue_() if r.request.url.startswith(U) else r.abort()); g.on('pageerror',lambda e:err.append(str(e))); g.on('response',lambda r:err.append(f'{r.status} {r.url}') if r.status>=400 else None)
        B=f'{U}/{l}/'
        def bilan(ou):
            for k in g.evaluate("window.__manques?__manques():['langue.js absent']"):
                if nettoie(k) in dits or all(not re.search(r'[A-Za-zÀ-ÿ]{2}',re.sub(r'\{\d+\}','',x)) or nettoie(x) in dits for x in re.split(r'</?[xy][a-z]+/?>',k)): continue
                rate.setdefault(k,ou)
        def va(z): g.goto(B+z); g.wait_for_timeout(30)
        def cap(nom):
            if CAP: g.screenshot(path=str(CAP/f'{l}-{nom}.png'),full_page=True)
        pages=[str(f.parent.relative_to(V2/l)) for f in sorted((V2/l).rglob('index.html'))]; pages=['' if x=='.' else x+'/' for x in pages]; ok(f'{l} 23 pages',len(pages)==23)
        for z in pages:
            for w in (320,367,1280):
                g.set_viewport_size({'width':w,'height':844}); va(z); ok(f'{l} largeur {w} {z}',g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
            g.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); g.wait_for_timeout(20); bilan(z)
            ok(f'{l} liens {z}',g.evaluate("l=>[...document.querySelectorAll('main a[href^=\"/\"],.nav a,.marque a')].every(a=>a.pathname.startsWith('/'+l+'/'))",l)); ok(f'{l} langue {z}',g.evaluate("[document.documentElement.lang,document.documentElement.dir||'ltr'].join()")==l+(',rtl' if l=='ar' else ',ltr'))
        g.set_viewport_size({'width':367,'height':844})
        for z,nom in (('','accueil'),('comprendre/','comprendre'),('comprendre/fondamentaux/','fond'),('comprendre/positions/','pos'),('comprendre/conte/familles/','conte'),('comprendre/quatre-lettres/','lettres')): va(z); cap(nom)
        va('comprendre/fonctions/')
        for z in ('Ne','Ni','Se','Si','Fe','Fi','Te','Ti'): g.click(f'#etats button[data-v={z}]'); g.wait_for_timeout(20); bilan('états '+z)
        # Tous les types : portrait, laboratoire, exemples
        for t in TY:
            va('se-decouvrir/'); g.click(f'[data-c=prendre][data-v={t}]') if g.locator(f'[data-c=prendre][data-v={t}]').count() else (g.click('[data-c=ouvrir]'),g.click(f'[data-c=prendre][data-v={t}]')); bilan('choix')
            va('se-decouvrir/portrait/'); g.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); g.wait_for_timeout(20); bilan('portrait '+t)
            if t=='INFJ': cap('portrait')
            va('comprendre/laboratoire/?type='+t)
            for z in range(4):
                g.locator('[data-a=etat]').nth(z).click(); bilan('labo '+t)
                for y in range(8): g.locator('.noeud').nth(y).dispatch_event('click')
                bilan('labo '+t)
            g.click('[data-a=mode][data-v=type]'); g.select_option('select[data-a=autre]',TY[(TY.index(t)+5)%16] if TY[(TY.index(t)+5)%16]!=t else TY[0]); bilan('labo '+t); ok(f'{l} schéma lisible {t}',g.evaluate("[...document.querySelectorAll('.schema text.r')].every(t=>t.getBBox().width<=80)")); ok(f'{l} labo largeur {t}',g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
            if t=='INFJ': cap('labo')
            for z in ('comprendre/positions/','comprendre/quatre-lettres/'): va(z); g.select_option('#ex-type',t); g.wait_for_timeout(10); bilan(z+t)
        va(''); bilan('accueil type')
        # Test au hasard, plusieurs fois, puis contre-validation
        pauses=0
        for tour in range(5):
            va('se-decouvrir/test/')
            if tour:
                g.click('[data-a=raz]'); bilan('raz'); g.click('[data-a=raz]')
            else: cap('test')
            g.click('[data-a=sw]')
            for k in range(16): g.click(f"[data-a=rsw][data-v={'ynd'[(k*7+tour)%3]}]")
            bilan('intro'); g.click('[data-a=jouer]')
            for k in range(70):
                if g.locator('[data-a=halte]').count(): g.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); bilan('pause'); pauses+=1; ok(f'{l} pause largeur',g.evaluate('document.documentElement.scrollWidth<=innerWidth')); cap('pause'); g.click('[data-a=halte]')
                if not g.locator('[data-a=pick]').count(): break
                m=g.locator('[data-a=pick]').count(); r=(k*13+tour*5)%17; bilan('scène'); 
                if k==0: cap('scene')
                if r==3: g.click('[data-a=chip][data-v=dep]'); g.fill('#txt','abc'); bilan('scène dep'); g.click('[data-a=valid]')
                elif r==4: g.click('[data-a=chip][data-v=none]'); g.click('[data-a=valid]')
                elif r==5: g.click('[data-a=chip][data-v=free]'); g.fill('#txt','xyz'); g.click('[data-a=valid]')
                else:
                    g.locator('[data-a=pick]').nth((k*k+tour)%m).click()
                    if r==6: g.locator('[data-a=pick]').nth((k*k+tour+1)%m).click()
                    bilan('scène choisie'); g.click('[data-a=valid]')
                if k==4: g.click('[data-a=auto]'); bilan('auto'); g.click('[data-a=auto]'); g.click('[data-a=prec]'); bilan('prec'); g.click('[data-a=cn]') if g.locator('[data-a=cn]').count() else None; bilan('carnet'); g.click('[data-a=jouer]') if g.locator('[data-a=jouer]').count() else None
            bilan('résultat'); ok(f'{l} test fini {tour}',g.locator('.revele').count()==1)
            if tour==0: cap('resultat')
            g.click('[data-a=cn]'); g.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); bilan('mes réponses'); va('se-decouvrir/test/'); bilan('reprise')
            va('se-decouvrir/contre-validation/')
            for k in range(6):
                bilan('contre'); 
                if tour==4: g.locator('.chip').nth(k%3).click()
                else: g.click(f".choixr[data-v={'CA'[tour%2] if tour<2 else 'CA'[k%2]}]")
            bilan('contre fin'); 
            if tour==1: cap('contre')
            va('se-decouvrir/portrait/'); g.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); g.wait_for_timeout(20); bilan('portrait après test'); va('se-decouvrir/'); bilan('se découvrir')
            va('se-decouvrir/test/'); bilan('intro après')
        ok(f'{l} pause vue ({pauses})',pauses>0)
        # Changer de langue garde la page, le type et les réponses
        va('se-decouvrir/portrait/'); av=g.evaluate("JSON.stringify([localStorage['mtm-v2-voyage'],Object.keys(localStorage).sort()])"); aut='es' if l!='es' else 'it'; g.click(f'.lch[data-l={aut}]'); g.wait_for_timeout(50); ok(f'{l} change de langue',g.url.endswith(f'/{aut}/se-decouvrir/portrait/') and g.evaluate("JSON.stringify([localStorage['mtm-v2-voyage'],Object.keys(localStorage).sort()])")==av); g.click('.lch[data-l=fr]'); ok(f'{l} retour au français',g.url.endswith('/se-decouvrir/portrait/') and 'Mon portrait' in g.inner_text('h1'))
        for w in (320,367):
            g.set_viewport_size({'width':w,'height':844}); va(''); ok(f'{l} menu lisible {w}',g.evaluate("(()=>{const r=[...document.querySelectorAll('.nav a')].map(a=>a.getBoundingClientRect());return r.every(x=>x.left>=-1&&x.right<=innerWidth+1&&x.height<80)})()")); ok(f'{l} en-tête {w}',g.evaluate("[...document.querySelectorAll('.haut a,.haut button')].every(a=>{const r=a.getBoundingClientRect();return !r.width||r.left>=-1&&r.right<=innerWidth+1})"))
        # Le conte et les jeux
        for z in ('familles','quatre-fonctions','attitudes','huit-fonctions'):
            va(f'comprendre/conte/{z}/')
            for m in g.locator('.mini').all()[:2 if z=='familles' else 9]:
                for x in m.locator('[data-v]').all(): x.click(); bilan('conte')
        va(''); bilan('accueil conte'); va('jeu/'); bilan('jeu'); va('jeu/debutant/'); bilan('débutant'); g.locator('[data-a=suivre],[data-a=neuf]').first.click()
        for tour in range(2):
            for k in range(22):
                if not g.locator('.choixr').count(): break
                bilan('débutant'); g.locator('.choixr').nth((k+tour)%2).click(); bilan('débutant réponse')
                if k==1 and not tour: cap('debutant')
                g.click('#suite')
            bilan('débutant fin'); g.click('[data-a=neuf]') if not tour else None
        va('jeu/debutant/'); bilan('débutant accueil'); va('jeu/intermediaire/'); bilan('inter'); g.click('[data-a=neuf]')
        for k in range(32):
            sol=None
            for y in range(3 if k%3==0 else 1):
                if g.locator('#suite').count(): break
                g.locator('[data-a=rep]:not([disabled])').nth((k*3+y)%5).click(); bilan('inter')
            if not g.locator('#suite').count(): g.click('[data-a=voir]')
            bilan('inter vu'); 
            if k==0: cap('inter')
            g.click('#suite'); bilan('inter suite')
            if g.locator('[data-a=reprendre]').count(): bilan('pause'); g.click('[data-a=reprendre]')
        bilan('inter fin'); va('jeu/confirme/'); bilan('sms')
        for t in TY:
            va('jeu/confirme/'); g.click('summary'); g.click(f'[data-a=lire][data-v={t}]'); g.click('[data-a=tout]'); g.click(f'#deviner [data-v={t}]'); bilan('sms '+t); ok(f'{l} sms largeur {t}',g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
            if t=='INFJ': cap('sms')
        for k in range(14):
            va('jeu/confirme/'); g.click(f'[data-a=porte][data-v="{k%7}"]'); bilan('sms joué')
            if k==0: g.click('[data-a=pause]'); bilan('pause'); g.click('[data-a=pause]'); [ (g.click('[data-a=vitesse]'),bilan('vitesse')) for _ in range(3)]
            g.click('[data-a=tout]')
            for y in range(4):
                z=g.locator('[data-a=type]:not([disabled])')
                if not z.count(): break
                z.nth((k*5+y)%z.count()).click(); bilan('sms indice')
            if g.locator('[data-a=voir]').count(): g.click('[data-a=voir]')
            bilan('sms résultat')
        va('jeu/'); bilan('jeu fin'); va('mon-voyage/'); g.wait_for_selector('#dos-dl:not([disabled])'); g.click('#installer'); g.wait_for_timeout(20); bilan('mon voyage'); cap('voyage')
        g.evaluate("document.getElementById('dos-txt').closest('details').open=true"); g.wait_for_timeout(100); txt=g.input_value('#dos-txt')
        frt=g.evaluate("""async()=>{const v='?v='+document.querySelector('link[rel=stylesheet]').href.split('?v=')[1],A='/assets/',[d,m,y]=await Promise.all(['dossier','moteur','voyage'].map(x=>import(A+x+'.js'+v))),R=await(await fetch(A+'dossier-donnees.json')).json();R.site=await(await fetch(A+'dossier-site.md')).text();return d.dossier(Object.assign(m.neuf(),y.lireTest()||{}),y.lire(),{debutant:y.lireJeu('debutant'),intermediaire:y.lireJeu('intermediaire'),confirme:y.lireJeu('confirme')},y.lireConte(),R,y.lireJournal())}""")
        LF=frt.split('\n'); LT=txt.split('\n'); ok(f'{l} dossier, même nombre de lignes ({len(LF)}, {len(LT)})',len(LF)==len(LT))
        mots=lambda x:len(re.findall(r'\b[a-zà-ÿ]{3,}\b',x)); mem=[x for x,y in zip(LF,LT) if x==y and mots(x)>1 and 'Ich verwende' not in x and 'Beebe' not in x and 'Evolving' not in x and 'Naomi' not in x and x!='```markdown']
        ok(f'{l} dossier sans français ({len(mem)})',not mem); [print('    dossier |',x[:200]) for x in mem[:12]]
        ok(f'{l} dossier, même hypothèse',re.search(r'moteur : (\w{4})\*\*',frt)[1]==re.search(r'engine: (\w{4})\*\*',txt)[1]); ok(f'{l} dossier, mêmes nombres',re.findall(r'\d+',''.join(LF[LF.index('### 10.2 Détail des questions'):]).split('## Annexe A')[0])==re.findall(r'\d+',''.join(LT[LT.index('### 10.2 Detail of the questions'):]).split('## Appendix A')[0]))
        if CAP: (CAP/f'dossier-{l}.md').write_text(txt,'utf-8')
        g.click('[data-a=effacer]'); bilan('effacer')
        ok(f'{l} sans erreur {err[:3]}',not err); ok(f'{l} rien en français ({len(rate)})',not rate)
        json.dump(rate,open(f"/tmp/v2t/lg/{l}.json","w"),ensure_ascii=False,indent=0) if Path("/tmp/v2t/lg").exists() else None
        for k,ou in list(rate.items())[:150]: print('   ',ou,'|',k[:160])
        c.close(); print(l,'fini')
    b.close()
print(f'{n-len(rates)}/{n} contrôles réussis'); sys.exit(bool(rates))
