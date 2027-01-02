#!/usr/bin/env python3
"""Fabrique les pages des autres langues, après construire.py. Usage : python3 src/traduire.py [en es …]
Chaque page est d'abord fabriquée en français dans /{langue}/, puis traduite avec le même code que dans le navigateur (js/langue.js)."""
import ast, json, os, re, subprocess, sys, tempfile, functools, threading, http.server
from pathlib import Path
from playwright.sync_api import sync_playwright
import dictionnaire as d
SRC = Path(__file__).resolve().parent; V2 = SRC.parent; A = V2/'assets'; assert (V2/'CNAME').exists()
langues = [l for l in d.LG if (SRC/'i18n'/f'{l}.txt').exists() and (len(sys.argv)<2 or l in sys.argv[1:])]
CLES = set(json.loads((SRC/'i18n/cles.json').read_text('utf-8'))) if (SRC/'i18n/cles.json').exists() else None
version = re.search(r'style\.css\?v=(\w+)',(V2/'index.html').read_text('utf-8'))[1]
EN = json.loads((SRC/'i18n/dossier-en.json').read_text('utf-8')); ANNEXE = json.loads((Path(tempfile.gettempdir())/'mtm-annexe.json').read_text('utf-8'))
PERSONNE = [json.loads((SRC/'i18n/liste.json').read_text('utf-8'))[i] for i in range(900,906)]
def dossier_en():
    """assets/dossier-en.js : le même code que dossier.js, avec le cadre et les consignes à l'IA en anglais. Les textes du site et la section 0 passent par T()."""
    js=(A/'dossier.js').read_text('utf-8'); o=[]; i=0; oublis=[]
    for a,b,x in d.litteraux(js):
        o.append(js[i:a]); i=b
        if d.cle(x) in PERSONNE: o.append('T('+js[a:b]+')')
        elif x in EN['js']: o.append(json.dumps(EN['js'][x],ensure_ascii=False))
        else:
            if re.search(r'[à-ÿ’«]| (de|la|le|les|un|une|du|des|en) ',x) and re.search('[a-zà-ÿ]',x) and x not in ('français','Labyrinthe : première scène'): oublis.append(x)
            o.append(js[a:b])
    js=''.join(o)+js[i:]; assert not oublis,oublis
    js=js.replace("const LANGUE=()=>'français';","const LANGUE=()=>({en:'English',es:'Spanish',it:'Italian',pt:'Brazilian Portuguese',ru:'Russian',zh:'Chinese',ko:'Korean',ar:'Arabic'})[document.documentElement.lang];")
    js=js.replace('T(missing(h))','SUITE(missing(h))')
    js=js.replace('const PILES=','''const SUITE=x=>{const m=x.match(/\\b[SNFT][ie]?(?: ou |, puis )[SNFT][ie]?\\b/g)||[],q=m.map(y=>y.replace(' ou ',' or ')).join(', then ');return /^Une question/.test(x)?'A question is settled at 3 answers with a lead of 2, or 4 answers (7 scenes at most): '+q+'.':/^Même/.test(x)?'Same rule for the attitude: '+q+'. In the model, the two functions have opposite attitudes.':/^Laquelle/.test(x)?'Which of '+q+' comes first: it will be the primary function. First to 3.':'The clues converge.'};
const PILES=''',1)
    return js
JOURNAL = r"""const FIN={'ouverte':'opened','ouvert':'opened','réponse donnée':'answer given','lue sans jouer':'read without playing','choisie sans hasard':'chosen on purpose','toutes les questions répondues':'all questions answered'},NOM={'Page':'Page','Conte':'Tale','Jeu confirmé : conversation':'Advanced game: conversation'},SEUL={'Contre-validation : première scène':'Cross-check: first scene','Contre-validation terminée':'Cross-check completed','Jeu débutant : partie terminée':'Beginner game: game completed','Jeu débutant : partie commencée':'Beginner game: game started','Jeu intermédiaire : partie terminée':'Intermediate game: game completed','Jeu intermédiaire : partie commencée':'Intermediate game: game started','Test : réponses effacées par la personne':'Test: answers erased by the person','Labyrinthe : fin des scènes, résultat affiché':'Maze: end of the scenes, result displayed','Labyrinthe : une réponse modifiée':'Maze: an answer changed','Échauffement : première phrase':'Warm-up: first sentence','Échauffement terminé':'Warm-up completed','Labyrinthe : première scène':'Maze: first scene','Type retenu modifié (détail en section 10.8)':'Type kept changed (detail in section 10.8)'};
export const journalEn=(q,T)=>{if(SEUL[q])return SEUL[q];let m=/^(Page|Conte|Jeu confirmé : conversation)(?: :)? « (.*) »,? (.*)$/.exec(q);if(m&&FIN[m[3]])return NOM[m[1]]+' “'+T(m[2])+'” '+FIN[m[3]];m=/^Fiche de fonction ouverte : (.*)$/.exec(q);if(m)return 'Function sheet opened: '+m[1];m=/^Laboratoire : (.*) observé$/.exec(q);return m?'Lab: '+m[1]+' observed':q};
"""
def annexe_langue(l,D):
    src=(SRC/'dossier_site.py').read_text('utf-8'); arbre=ast.parse(src)
    class V(ast.NodeTransformer):
        def visit_Constant(s,n): return ast.copy_location(ast.Constant(EN['py'][n.value]),n) if isinstance(n.value,str) and n.value in EN['py'] else n
    ns={}; exec(compile(ast.fix_missing_locations(V().visit(arbre)),'dossier_site_en','exec'),ns)
    T=d.Traducteur(D); T.D=D; R,CHAP,U,NT,NE=ANNEXE; R={k:T.tout(v) for k,v in {**R,'travail':{k:v for k,v in R['travail'].items() if k!='exemple'},'apprivoiser':{k:v for k,v in R['apprivoiser'].items() if k in ('textes','clin','subie','outil','synthese')}}.items() if k in ('jeux','conte','fonctions','types','portrait','positions','apprivoiser','travail')}
    R['apprivoiser'].update(premiere='The first to meet here is',modeles='It is in the foreground in',regarde='Notice the moments when',apres='their way of doing things is spot on')
    x=ns['annexe'](R,V2/l,CHAP,lambda c:U[c],{k:T.tr(v) for k,v in NT.items()},NE)
    if l=='en': x=re.sub(r'(?m)^(#### \w{4} · [^(\n]+?) \([^)\n]*\)$',r'\1',x)
    donnees=T.tout(json.loads((A/'dossier-donnees.json').read_text('utf-8')))
    (A/f'dossier-site-{l}.md').write_text(x,'utf-8'); (A/f'dossier-donnees-{l}.json').write_text(json.dumps(donnees,ensure_ascii=False),'utf-8'); return T.rate
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(V2))); threading.Thread(target=srv.serve_forever,daemon=True).start()
bilan = {}
(A/'dossier-en.js').write_text(dossier_en()+JOURNAL,'utf-8')
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(); g.goto(f'http://127.0.0.1:{srv.server_port}/src/css/style.css')
    for l in langues:
        subprocess.run([sys.executable,str(SRC/'construire.py')],env={**os.environ,'LANGUE':l},check=True,stdout=subprocess.DEVNULL)
        D,manque = d.dico(l); assert not manque,(l,manque)
        garde = {k:v for k,v in D.items() if CLES is None or k in CLES}
        H_ = {}; 
        for k,v in garde.items():
            e=d.empreinte(k); assert e not in H_,k; H_[e]=v
        tout = {d.empreinte(k):v for k,v in D.items()}
        pages = sorted((V2/l).rglob('index.html')); rate=set()
        g.evaluate("async([u,D])=>{window.L=await import(u);window.D=D}",[f'/assets/langue.js?v={version}{l}',tout])
        for f in pages:
            h,m = g.evaluate("h=>{const x=new DOMParser().parseFromString(h,'text/html'),m=L.traduireDocument(x,D);return ['<!DOCTYPE html>\\n'+x.documentElement.outerHTML+'\\n',m]}",f.read_text('utf-8'))
            rate|=set(m); f.write_text(h,'utf-8')
        (A/f'langue-{l}.js').write_text(f"import {{suivre}} from './langue.js?v={version}';\nsuivre({json.dumps(H_,ensure_ascii=False,separators=(',',':'))});\n",'utf-8')
        mf = json.loads((V2/'manifest.webmanifest').read_text('utf-8')); B=f'/{l}/'; t=lambda x:D[d.cle(x)]
        mf.update(id=B,start_url=B,scope=B,lang=l,name=t(mf['name']),short_name=t(mf['short_name']),description=t(mf['description']),**({'dir':'rtl'} if l=='ar' else {}))
        (V2/l/'manifest.webmanifest').write_text(json.dumps(mf,ensure_ascii=False,indent=1),'utf-8')
        rd=annexe_langue(l,D); print('   dossier, textes sans traduction :',len(rd),sorted(rd)[:12] if len(sys.argv)<2 or l=='en' else ''); bilan[l]=sorted(rate); print(l,len(pages),'pages,',len(H_),'phrases,',(A/f'langue-{l}.js').stat().st_size//1024,'Ko, non traduites :',len(rate))
    b.close()
if any(bilan.values()): print(json.dumps(bilan,ensure_ascii=False,indent=1)[:6000])
