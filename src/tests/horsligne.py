#!/usr/bin/env python3
"""Mode hors connexion : on coupe vraiment le serveur, on le ralentit, on change de version. Usage : python3 src/tests/horsligne.py"""
import http.server, threading, functools, shutil, tempfile, time, sys, re, json
from pathlib import Path
from playwright.sync_api import sync_playwright
RACINE=Path(__file__).resolve().parents[2]; n=ko=0
sys.dont_write_bytecode=True; sys.path.insert(0,str(RACINE/'src')); from referencement import pages_du_site
def ok(nom,c):
    global n,ko; n+=1
    if not c: ko+=1; print('ÉCHEC',nom,flush=True)
T=Path(tempfile.mkdtemp())
for x in RACINE.iterdir():
    if x.name in ('index.html','sw.js','manifest.webmanifest','og.png') or x.is_dir() and x.name in 'assets fonts icons comprendre jeu se-decouvrir mon-voyage en es it pt ru zh ko ar'.split(): (shutil.copytree if x.is_dir() else shutil.copy)(x,T/x.name)
etat={'lent':0}
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.0'
    def log_message(s,*a): pass
    def end_headers(s): s.send_header('Cache-Control','no-store'); super().end_headers()
    def do_GET(s):
        if etat['lent'] and s.path!='/sw.js': time.sleep(etat['lent'])
        try: super().do_GET()
        except (BrokenPipeError,ConnectionResetError): pass
class Sv(http.server.ThreadingHTTPServer): daemon_threads=True; allow_reuse_address=True
def allumer(port=0): s=Sv(('127.0.0.1',port),functools.partial(H,directory=str(T))); threading.Thread(target=s.serve_forever,daemon=True).start(); return s
def eteindre(s): s.shutdown(); s.server_close()
s=allumer(); port=s.server_port; U=f'http://127.0.0.1:{port}'
P=pages_du_site(); LG='en es it pt ru zh ko ar'.split(); fr=[u for u in P if u.split('/')[0] not in LG]
CLES='async()=>(await caches.keys()).sort()'
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':367,'height':780},has_touch=True); g=c.new_page(); err=[]; g.on('pageerror',lambda e:err.append(str(e)))
    c.route(re.compile('goatcounter|zgo.at'),lambda r:r.abort())
    def attendre(js,arg=None,delai=60):
        fin=time.time()+delai
        while time.time()<fin:
            if g.evaluate(js,arg): return
            time.sleep(.2)
        raise SystemExit('ÉCHEC attente dépassée : '+js[:90])
    complet=lambda l:attendre("async l=>{for(const k of await caches.keys())if(k.startsWith('mtm-'+l+'-')&&await(await caches.open(k)).match('/complet'))return true;return false}",l)
    # Une ancienne copie de la V1 traîne : elle doit partir.
    g.goto(U+'/mon-voyage/'); g.evaluate("async()=>{await(await caches.open('mbti-v1')).put('/x',new Response('vieux'))}")
    complet('fr'); g.wait_for_selector('#hors-ligne:not([hidden])',timeout=9000); ok('annonce dans Mon voyage','hors connexion' in g.inner_text('#hors-ligne'))
    ok('copie de la V1 retirée',not any(k.startswith('mbti-') for k in g.evaluate(CLES)))
    poids=g.evaluate("async()=>{let t=0;for(const k of await caches.keys()){const c=await caches.open(k);for(const r of await c.keys())t+=(await(await c.match(r)).arrayBuffer()).byteLength}return t}"); print('poids du français :',round(poids/1e6,2),'Mo')
    # Emporter ses réponses d'un navigateur à une application vide (iPhone, autre appareil)
    CL="()=>Object.fromEntries(['voyage','jeux','test','conte','journal'].map(k=>[k,localStorage.getItem('mtm-v2-'+k)]))"
    IPH='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
    def nouveau(appli=False,presse=True):
        x=b.new_context(viewport={'width':367,'height':780},user_agent=IPH,service_workers='block'); x.route(re.compile('goatcounter|zgo.at'),lambda r:r.abort())
        if presse: x.grant_permissions(['clipboard-read','clipboard-write'],origin=U)
        if appli: x.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})")
        y=x.new_page(); y.on('pageerror',lambda e:err.append('transfert '+str(e))); return y
    n1=nouveau(); n1.goto(U+'/mon-voyage/'); n1.click('[data-t=copier]'); ok('rien à copier','pas encore de réponses' in n1.inner_text('#reprendre [role=status]'))
    n1.goto(U+'/jeu/debutant/'); n1.click('[data-a=neuf]'); n1.click('.choixr[data-v=r]'); n1.click('#suite'); n1.click('.choixr[data-v=c]'); n1.goto(U+'/jeu/intermediaire/'); n1.click('[data-a=neuf]'); n1.click('[data-a=rep] >> nth=0')
    n1.goto(U+'/comprendre/conte/familles/'); n1.wait_for_selector('.cps a.lu'); n1.locator('.mini').nth(0).locator('[data-v=r]').click(); n1.goto(U+'/se-decouvrir/test/'); n1.wait_for_timeout(300)
    for _ in range(4):
        z=n1.locator('main button:visible').first
        if z.count(): z.click(); n1.wait_for_timeout(80)
    n1.goto(U+'/mon-voyage/'); n1.click('[data-c=prendre][data-v=INFP]'); n1.goto(U+'/'); n1.click('#installer'); ok('iPhone : on prévient','ne passent pas toutes seules' in n1.inner_text('#aide-installer')); n1.click('#aide-installer a'); n1.wait_for_selector('#reprendre'); n1.click('[data-t=copier]'); n1.wait_for_selector('#reprendre [role=status]:not([hidden])'); ok('copié','Copié.' in n1.inner_text('#reprendre [role=status]'))
    code=n1.evaluate('navigator.clipboard.readText()'); avant1=n1.evaluate(CL); ok('texte court et propre',code.startswith('MBTI Toi-même MTM1.') and len(code)<60000)
    n2=nouveau(appli=True); n2.goto(U+'/'); ok('application vide : on propose',n2.locator('#app-reprendre').count()==1); n2.evaluate('t=>navigator.clipboard.writeText(t)',code); n2.click('#app-reprendre a'); n2.wait_for_selector('#reprendre'); n2.click('[data-t=reprendre]'); n2.wait_for_function("document.querySelector('#reprendre [role=status]')&&document.querySelector('#reprendre [role=status]').textContent.includes('fait')",timeout=9000)
    apres=n2.evaluate(CL); J=lambda x:json.loads(x) if x else None
    ok('type, jeux, test et conte identiques',all(J(apres[k])==J(avant1[k]) for k in ('voyage','jeux','test','conte'))); ok('journal gardé',J(apres['journal'])['l'][:len(J(avant1['journal'])['l'])]==J(avant1['journal'])['l'])
    ok('type repris',n2.inner_text('.montype .big')=='INFP'); n2.goto(U+'/'); ok('proposition retirée',n2.locator('#app-reprendre').count()==0); n2.goto(U+'/se-decouvrir/portrait/'); ok('portrait repris','INFP' in n2.inner_text('main')); n2.goto(U+'/jeu/debutant/'); n1.goto(U+'/jeu/debutant/'); ok('partie reprise au même endroit',n2.inner_text('#partie')==n1.inner_text('#partie') and '/ 20' in n2.inner_text('.avance'))
    # Presse-papiers refusé : on colle à la main ; réponses déjà là : on demande avant de remplacer
    n3=nouveau(presse=False); n3.goto(U+'/mon-voyage/'); n3.click('[data-c=prendre][data-v=ESTJ]'); n3.goto(U+'/mon-voyage/'); n3.click('[data-t=reprendre]'); n3.fill('#colle','bonjour'); n3.click('[data-t=valider]'); ok('mauvais texte refusé','ne contient pas' in n3.inner_text('#reprendre [role=status]'))
    n3.fill('#colle',code[:-9]+code[-7:]); n3.click('[data-t=valider]'); ok('texte abîmé refusé','ne contient pas' in n3.inner_text('#reprendre [role=status]')); n3.fill('#colle','  '+code[:50]+'\n'+code[50:]+' '); n3.click('[data-t=valider]'); ok('remplacement confirmé d’abord','a déjà des réponses' in n3.inner_text('#reprendre [role=status]') and 'ESTJ' in n3.evaluate("localStorage.getItem('mtm-v2-voyage')"))
    n3.click('[data-t=valider]'); n3.wait_for_function("(document.querySelector('.montype .big')||{}).innerText==='INFP'",timeout=9000); ok('remplacé après accord',True)
    # Un texte piégé ne peut pas glisser de code dans la page
    n4=nouveau(); n4.goto(U+'/mon-voyage/'); piege=n4.evaluate("()=>{const p='<img src=x onerror=window.pirate=1>',o={voyage:{v:1,type:p,vus:[p],histoire:[{t:p}]},jeux:{debutant:{meilleur:p,fini:true,file:[p],rep:{},i:1,sur:20},intermediaire:{meilleur:p},confirme:{ok:p,n:p,vus:[],trouves:[p]}},conte:{lus:[p],rep:{[p]:p}},autre:{a:1}};const b=new TextEncoder().encode(JSON.stringify(o));return 'MTM1.'+btoa(String.fromCharCode(...b)).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'')+'.'+b.length}")
    n4.click('[data-t=reprendre]'); n4.fill('#colle',piege); n4.click('[data-t=valider]'); n4.wait_for_timeout(900)
    for u in ('mon-voyage/','jeu/','jeu/debutant/','jeu/intermediaire/','jeu/confirme/','','se-decouvrir/portrait/'): n4.goto(U+'/'+u); n4.wait_for_timeout(120); ok('texte piégé sans effet '+u,not n4.evaluate("window.pirate||document.querySelectorAll('img[onerror]').length||localStorage.getItem('mtm-v2-autre')"))
    for x in (n1,n2,n3,n4): x.context.close()
    if err: print(err[:4])
    err.clear()
    # Un script qui n'arrive pas : la page se recharge une seule fois, sans boucle
    x=b.new_context(service_workers='block'); y=x.new_page(); vu={'n':0,'pages':0}
    def panne(r):
        vu['n']+=1; r.abort() if vu['n']<=vu['max'] else r.continue_()
    x.route(re.compile('goatcounter|zgo.at'),lambda r:r.abort()); x.route(re.compile(r'/regles\.js'),panne); y.on('request',lambda r:vu.update(pages=vu['pages']+1) if r.is_navigation_request() else None)
    vu['max']=1; y.goto(U+'/comprendre/laboratoire/?type=INFJ'); y.wait_for_selector('.eq strong',timeout=9000); ok('script perdu : la page se répare',vu['pages']==2)
    y.evaluate('sessionStorage.clear()'); vu.update(n=0,pages=0,max=99); y.goto(U+'/comprendre/laboratoire/?type=INFJ'); y.wait_for_timeout(2500); ok('pas de rechargement en boucle',vu['pages']==2); x.close()
    # Avion : serveur éteint, toutes les pages en français
    eteindre(s)
    for u in fr:
        r=g.goto(U+'/'+u); g.wait_for_timeout(120); ok('avion /'+u,r.status==200 and r.from_service_worker and g.locator('h1').count()>=1 and len(g.inner_text('main'))>80)
    g.goto(U+'/index.html'); ok('avion index.html',g.locator('h1').count()==1)
    ok('police hors connexion',g.evaluate("async()=>(await document.fonts.load('700 16px Nunito')).length>0&&document.fonts.check('700 16px Nunito')"))
    ok('dessins et style',g.evaluate("getComputedStyle(document.body).backgroundColor")=='rgb(245, 239, 228)')
    # On se sert vraiment du site en avion
    g.goto(U+'/jeu/debutant/'); g.click('[data-a=neuf]'); g.click('.choixr[data-v=r]'); ok('avion : jeu 1',"c’est ça" in g.inner_text('.retour')); g.reload(); ok('avion : réponse gardée',g.locator('.retour').count()==1 or '2 /' in g.inner_text('.avance') or g.locator('[data-a=neuf],[data-a=suivre]').count()>0)
    g.goto(U+'/jeu/intermediaire/'); g.click('[data-a=neuf]'); g.click('[data-a=rep] >> nth=0'); ok('avion : jeu 2',g.locator('.retour').count()==1)
    g.goto(U+'/jeu/confirme/'); g.click('[data-a=porte] >> nth=0'); g.click('[data-a=tout]'); ok('avion : jeu 3',g.locator('.bulle').count()>3)
    g.goto(U+'/comprendre/laboratoire/?type=INFJ'); ok('avion : laboratoire',g.inner_text('.eq strong')=='INFJ' and g.locator('#travail .metiers div').count()==4)
    g.goto(U+'/comprendre/fonctions/'); g.click('#etats [data-v=Fe]'); ok('avion : états',g.locator('.etats li').count()==4)
    g.evaluate("localStorage.setItem('mtm-v2-voyage',JSON.stringify({v:1,type:'INFJ',origine:'choisi',vus:[],histoire:[]}))"); g.goto(U+'/mon-voyage/'); g.click('#mv-portrait a'); g.wait_for_selector('#travail'); ok('avion : du voyage au portrait','INFJ' in g.inner_text('main'))
    d=g.evaluate("async()=>{const v=new URL(document.querySelector('link[rel=stylesheet]').href).search;const m=await import('/assets/dossier.js'+v);const a=await fetch('/assets/dossier-donnees.json'+v),b=await fetch('/assets/dossier-site.md'+v);return !!m.dossier&&a.ok&&b.ok}"); ok('avion : dossier pour IA',d)
    # Langue jamais ouverte : un message clair, pas une page cassée
    r=g.goto(U+'/ko/'); ok('langue absente : message','연결 없음' in g.inner_text('body') and r.status==503)
    ok('aucune erreur en avion',not err); 
    if err: print(err[:3])
    # Réseau revenu : chaque langue se garde toute seule, puis marche en avion
    s=allumer(port)
    for l in LG: g.goto(U+f'/{l}/'); complet(l)
    eteindre(s)
    for l in LG:
        for u in ('','jeu/debutant/','comprendre/laboratoire/','se-decouvrir/portrait/','mon-voyage/'):
            r=g.goto(U+f'/{l}/{u}'); g.wait_for_timeout(120); x=g.inner_text('main'); ok(f'avion {l}/{u}',r.status==200 and len(x)>80 and not re.search('Jouer|Mon portrait|laboratoire',x))
    ok('avion : le français reste',g.goto(U+'/').status==200)
    # Réseau très lent : la copie s'affiche sans attendre le serveur
    s=allumer(port); etat['lent']=25; t=time.time(); g.goto(U+'/comprendre/',wait_until='domcontentloaded'); t=time.time()-t; ok('réseau lent : copie en quelques secondes',3<t<9 and g.locator('h1').count()==1); print('réseau lent : page affichée en',round(t,1),'s'); etat['lent']=0
    # Nouvelle version publiée : visible tout de suite en ligne, puis gardée pour l'avion
    f=T/'index.html'; anc=re.search(r'style\.css\?v=(\w+)',f.read_text())[1]; avant=g.evaluate(CLES)
    for q in list(T.rglob('*.html'))+list((T/'assets').glob('*.js'))+[T/'sw.js']: q.write_text(q.read_text('utf-8').replace(anc,'nouvelle1'),'utf-8')
    f.write_text(re.sub(r'<h1[^>]*>.*?</h1>','<h1>Version suivante</h1>',f.read_text('utf-8'),count=1,flags=re.S),'utf-8'); q=T/'sw.js'; q.write_text(re.sub(r"const V='\w+'","const V='suite00001'",q.read_text('utf-8')),'utf-8')
    g.goto(U+'/'); ok('en ligne : toujours à jour',g.inner_text('h1')=='Version suivante')
    attendre("async()=>{const k=(await caches.keys()).filter(x=>x.startsWith('mtm-'));return k.length===9&&k.every(x=>x.endsWith('suite00001'))}",None,90); ok('anciennes copies remplacées',not set(avant)&set(g.evaluate(CLES)))
    eteindre(s); g.goto(U+'/'); g.wait_for_timeout(150); ok('avion : nouvelle version',g.inner_text('h1')=='Version suivante'); r=g.goto(U+'/ar/jeu/'); ok('avion : autre langue mise à jour',r.status==200)
    # Mise à jour coupée en route : l'ancienne copie doit rester entière
    s=allumer(port); etat['lent']=0
    for q in list(T.rglob('*.html'))+list((T/'assets').glob('*.js'))+[T/'sw.js']: q.write_text(q.read_text('utf-8').replace('nouvelle1','nouvelle2'),'utf-8')
    q=T/'sw.js'; q.write_text(q.read_text('utf-8').replace('suite00001','suite00002'),'utf-8'); (T/'assets/labo.js').rename(T/'assets/labo.perdu')
    g.goto(U+'/'); g.wait_for_timeout(5000); eteindre(s); err.clear()
    r=g.goto(U+'/comprendre/laboratoire/?type=INFJ'); g.wait_for_selector('.eq strong',timeout=8000); ok('mise à jour ratée : l’ancienne copie marche',g.inner_text('.eq strong')=='INFJ' and not err)
    b.close()
shutil.rmtree(T,ignore_errors=True); print(f'{n-ko}/{n} contrôles réussis'); sys.exit(1 if ko else 0)
