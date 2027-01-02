#!/usr/bin/env python3
"""Fabrique les pages françaises du site, à la racine du dépôt.
Usage : bash src/publier.sh (ou construire.py, puis traduire.py, puis referencement.py)"""
import json, re, hashlib, html, os
from pathlib import Path
SRC = Path(__file__).resolve().parent
V2 = SRC.parent
assert (V2/'CNAME').exists(), 'Le site se fabrique à la racine du dépôt'
# Langue fabriquée : LANGUE=en python3 construire.py. Sans rien : le français, puis traduire.py fabrique les autres.
LG = os.environ.get('LANGUE','fr')
A0 = '/assets/'
B = '/' + ('' if LG=='fr' else LG+'/')
SORTIE = V2 if LG=='fr' else V2/LG
R = json.loads((SRC/'referentiel/fr.json').read_text('utf-8'))
# Au travail : chaque phrase est écrite une seule fois dans travail.json, chaque type pioche dedans.
TV = json.loads((SRC/'referentiel/travail.json').read_text('utf-8'))
TQ = TV['questions']
R['travail'] = {'grandir':TQ['grandir'],'conclusion':TQ['conclusion'],'intro':TV['intro'],'note':TV['note'],'exemple':TV['exemple'],'types':{t:{'prof':TV['prof'][t],**{k:[TV[k][i] for i in x[k]] for k in ('porte','coute','metiers')},'questions':list(zip(TQ['titres'],(TQ['primaire'][x['porte'][0][:2]],TQ['secondaire'][x['porte'][1][:2]],TQ['inferieure'][x['coute'][0]],TQ['facon'])))} for t,x in TV['types'].items()}}
SIG = json.loads((SRC/'images/signes.json').read_text('utf-8'))
E = html.escape
LANGUES = [('fr','FR','Français'),('en','EN','English'),('es','ES','Español'),('it','IT','Italiano'),('pt','PT','Português'),('ru','RU','Русский'),('zh','中文','中文'),('ko','한국어','한국어'),('ar','عربي','العربية')]
ICO = {
 'jeu':'<path d="M4 9.5C4 7 6 5.500 8.500 5.500h7C18 5.500 20 7 20 9.500l1 6c.3 2.500-2.700 3.700-4.200 1.800L15.500 15.500h-7L7.200 17.300C5.700 19.200 2.700 18 3 15.500z"/><path d="M8.500 8.800v3.400M6.800 10.500h3.400M15.500 9.300v.01M17 11.700v.01"/>',
 'comprendre':'<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
 'se-decouvrir':'<path d="M12 2.500v2.200M8 7.500l1.500-2.800h5L16 7.500zM8 7.500h8v9.500H8zM8 17l1.500 3.500h5L16 17"/><path d="M12 10c1.600 1.500 1.600 3.700 0 4.500-1.600-.8-1.600-3 0-4.500z"/>',
 'se-developper':'<path d="M12 21v-9M12 14c0-4 2.500-6.500 8-6.500 0 4.500-3 6.500-8 6.500zM12 11.500C12 8 9.500 5 4 5c0 4.500 3 6.500 8 6.500zM7.500 21h9"/>',
 'mon-voyage':'<path d="M9 4L3 6.500v13.500l6-2.500 6 2.500 6-2.500V4l-6 2.500zM9 4v13.500M15 6.500V20"/>'}
ico = lambda k: f'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">{ICO[k]}</svg>'
# Mettre True pour rallumer l’univers « Se développer » (menu, accueil et page). Au rallumage, remettre aussi le 3e mode, « Développement personnel », en 1.6 et dans le modèle d’entrée de js/dossier.js. Désactivé tant qu’il n’a pas de contenu propre.
SE_DEVELOPPER = False
UNIVERS = [('jeu','Jouer','Observer et deviner','j'),('comprendre','Comprendre','Explorer le modèle','p'),('se-decouvrir','Se découvrir','Chercher son type','p'),('se-developper','Se développer','Trouver son équilibre','j')]
if not SE_DEVELOPPER: UNIVERS = [u for u in UNIVERS if u[0] != 'se-developper']
PORTES = UNIVERS if SE_DEVELOPPER else UNIVERS+[('mon-voyage','Mon voyage','Mon type et mon dossier','j')]
version = hashlib.sha1(b''.join(p.read_bytes() for p in sorted(SRC.rglob('*')) if p.is_file() and '__pycache__' not in str(p))).hexdigest()[:10]

def image(nom, alt=''):
    s = (SRC/f'images/{nom}.svg').read_text('utf-8')
    return f'<div class="image">{s}</div>'

def tete(img, h):
    return f'<div class="tete">{image(img)}<div>{h}</div></div>'

def liste(items):
    o = []
    for titre, texte, lien in items:
        t = f'<span class="tx"><b>{titre}</b><span>{texte}</span></span>'
        o.append(f'<li><a href="{B}{lien}">{t}<span class="fl" aria-hidden="true">→</span></a></li>' if lien else f'<li><div>{t}<em>En préparation</em></div></li>')
    return '<ul class="liste">'+''.join(o)+'</ul>'

def page(chemin, titre, desc, corps, univers=None, fil=(), scripts=()):
    nav = ''.join(f'<li><a href="{B}{k}/"{" aria-current=page" if chemin==k+"/" else " aria-current=true" if univers==k else ""}>{ico(k)}{n}</a></li>' for k,n,*_ in UNIVERS+[('mon-voyage','Mon voyage')])
    lang = ''.join(f'<a class="lch" data-tel data-l="{k}" href="/{"" if k=="fr" else k+"/"}{chemin}" hreflang="{k}" lang="{k}" aria-label="{n}"{" aria-current=true" if k==LG else ""}>{l}</a>' for k,l,n in LANGUES)
    f = '<nav class="fil" aria-label="Fil d’Ariane">'+' <span aria-hidden="true">›</span> '.join([f'<a href="{B}">Accueil</a>']+[f'<a href="{B}{l}">{n}</a>' for n,l in fil])+'</nav>' if chemin else ''
    fr_titre = titre.split(' · ')[0]
    js = ('' if LG=='fr' else f'<script type="module" src="{A0}langue-{LG}.js?v={version}"></script>')+''.join(f'<script type="module" src="{A0}{s}?v={version}"></script>' for s in ('commun.js','installer.js')+tuple(scripts))
    doc = f'''<!DOCTYPE html>
<html lang="{LG}"{" dir=rtl" if LG=="ar" else ""} data-base="{B}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>{titre}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#F5EFE4">
<link rel="icon" href="/icons/icon-32.png"><link rel="apple-touch-icon" href="/icons/icon-180.png"><link rel="manifest" href="{B}manifest.webmanifest">
<script>addEventListener('beforeinstallprompt',function(e){{e.preventDefault();window.invite=e}});addEventListener('error',function(e){{var t=e.target;if(t&&t.tagName==='SCRIPT'&&t.type==='module')try{{var k='mtm-recharge',d=+sessionStorage.getItem(k)||0;if(Date.now()-d>30000){{sessionStorage.setItem(k,Date.now());location.reload()}}}}catch(x){{}}}},true)</script>
<link rel="preload" as="font" type="font/woff2" href="/fonts/nunito-latin.woff2" crossorigin>
<link rel="stylesheet" href="{A0}style.css?v={version}">
</head>
<body data-titre="{fr_titre}">
<a class="saut" href="#contenu">Aller au contenu</a>
<header class="haut"><div class="lchips" role="group" aria-label="Langue">{lang}</div>
<div class="marque"><a href="{B}">MBTI Toi-même</a><button id="installer" aria-expanded="false" aria-controls="aide-installer"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg><span>Télécharger <span class="lg">l’application</span></span></button></div><p id="aide-installer" role="status" hidden></p></header>
<nav class="nav" aria-label="Navigation principale"><ul>{nav}</ul></nav>
<main id="contenu">{f}{corps}</main>
{js}
</body>
</html>
'''
    d = SORTIE/chemin; d.mkdir(parents=True, exist_ok=True)
    (d/'index.html').write_text(doc, 'utf-8'); PAGES.append(chemin)
PAGES = []
LABO = 'comprendre/laboratoire/'
FCT = 'comprendre/fonctions/'
CONTE = 'comprendre/conte/'
INSP = 'comprendre/inspirations/'
i_conte = ('Le conte','Les bases des fonctions cognitives, en six courts chapitres illustrés.',CONTE)
i_labo = ('Le laboratoire des 16 types','Explore chaque type, et vois comment il est fait et comment il réagit.',LABO)
i_fct = ('Les 8 fonctions','Leur définition, et ce que chacune devient selon sa place.',FCT)
i_test = ('Trouver mon type','Un échauffement, puis des scènes de la vie, une par écran.','se-decouvrir/test/')
i_sms = ('Devine le type','Des conversations SMS drôles et caricaturales.','jeu/confirme/')
i_deb = ('Jeu débutant : les outils du voyageur','20 questions pour poser les bases.','jeu/debutant/')
i_scenes = ('Reconnais la fonction','32 petites scènes de tous les jours.','jeu/intermediaire/')

# Dans la page, juste après le bouton : son texte est bon dès l'affichage, sans changer sous les yeux.
DEBUT = '''<script>try{const n=(JSON.parse(localStorage.getItem('mtm-v2-conte')||'{}').lus||[]).length;if(n){const v=n<6?'1':'2';document.querySelectorAll('[data-lu]').forEach(e=>{e.hidden=e.dataset.lu!==v});document.getElementById('nlu').textContent=n}}catch(e){}</script>'''
page('', 'MBTI Toi-même', 'Joue, comprends, découvre-toi et les autres.', tete('road',
 '<h1>Bienvenue, voyageur</h1><p class="slogan">Joue, comprends, découvre-toi et les autres.</p>'
 '<p class="lead">Explore les fonctions cognitives de Jung, pour mieux comprendre ton fonctionnement et celui des autres.</p>'
 f'<div class="actions"><a class="cta" id="debut" href="{B}{CONTE}"><span data-lu="0">Commencer par le conte</span><span data-lu="1" hidden>Reprendre le conte</span><span data-lu="2" hidden>Relire le conte</span></a><p class="small" id="debut-note"><span data-lu="0">Six courts chapitres, environ 10 minutes, pour comprendre les bases des fonctions cognitives.</span><span data-lu="1" hidden>Chapitres lus : <b id="nlu">1</b> sur 6. Il explique les bases des fonctions cognitives.</span><span data-lu="2" hidden>Les bases des fonctions cognitives, en six courts chapitres.</span></p>'+DEBUT+f'<a class="sec" id="reprise" href="{B}{LABO}" data-test="{B}se-decouvrir/test/" data-portrait="{B}se-decouvrir/portrait/" hidden></a></div>')+
 '<h2>Ou choisis ta porte</h2><div class="univers">'+''.join(f'<a class="{c}" href="{B}{k}/">{ico(k)}<b>{n}</b><span>{t}</span></a>' for k,n,t,c in PORTES)+'</div>'
 '<h2>Accès directs</h2>'+liste([i_fct,i_labo,i_test,i_sms]))
NIV = [('Débutant','Les outils du voyageur','20 questions pour poser les bases : prise d’information ou de décision, puis les fonctions une à une.','jeu/debutant/'),
 ('Intermédiaire','Reconnais la fonction','32 petites scènes de tous les jours. À toi de trouver laquelle des 8 fonctions est à l’œuvre.','jeu/intermediaire/'),
 ('Confirmé','Devine le type','Des conversations SMS drôles et caricaturales. À toi de démasquer le type du personnage.','jeu/confirme/'),
 ('Expert','Les échanges nuancés','Des personnages plus mûrs, des indices ambigus, et parfois plusieurs réponses défendables.',None)]
def niveaux():
    o = ''
    for i,(n,t,d,l) in enumerate(NIV,1):
        cle = {1:'debutant',2:'intermediaire',3:'confirme'}.get(i)
        dedans = f'<span class="niv teten">Niveau {i} · {n}'+(f'<span class="avc" data-jeu-etat="{cle}"></span>' if cle else '')+f'</span><b>{t}</b><span class="d">{d}</span>'
        if i==1:
            o += f'<li class="ouvert"><div>{dedans}<a class="bt cta" href="{B}{l}">Commencer ici</a><div class="avant" data-invite><p>Tu découvres les fonctions cognitives ? Le conte en explique les bases, en six courts chapitres.</p><a class="sec" href="{B}{CONTE}">Lire d’abord le conte</a></div></div></li>'; continue
        o += f'<li class="{"ouvert" if i==1 else "joue"}"><a href="{B}{l}">{dedans}<span class="bt {"cta" if i==1 else "sec"}">{"Commencer ici" if i==1 else "Jouer"}</span></a></li>' if l else f'<li><div>{dedans}<em>En préparation</em></div></li>'
    return '<ol class="niveaux">'+o+'</ol>'
def univers(k, img, intro, items):
    n = dict((u[0],u[1]) for u in UNIVERS)[k]
    page(k+'/', f'{n} · MBTI Toi-même', intro, tete(img,f'<h1>{n}</h1><p class="lead">{intro}</p>')+liste(items), k)
js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',',':')).replace('</','<\\/')
page('jeu/','Jouer · MBTI Toi-même','Quatre niveaux, du débutant à l’expert.',tete('inn','<h1>Jouer</h1><p class="lead">Quatre niveaux, chacun s’appuie sur le précédent. Si tu débutes, commence par le premier.</p>')+niveaux()+
 # Petit jeu à part : deviner le type de l'auteur. Chaque réponse a sa phrase, dans auteur.json.
 '<section class="card" id="auteur"><h2>Et l’auteur, c’est quoi son type ?</h2><p>Tu as vu son site. À toi de le démasquer.</p><div id="auteur-jeu"><noscript>Le jeu a besoin de JavaScript.</noscript></div></section>'+
 f'<script type="application/json" id="auteur-donnees">{js(json.loads((SRC/"referentiel/auteur.json").read_text("utf-8")))}</script>','jeu',(),['auteur.js'])
univers('comprendre','four','Du conte pour débuter au laboratoire pour creuser. Entre par où tu veux.',[i_conte,('Les fondamentaux','Perception et jugement, avec les mots de Jung.','comprendre/fondamentaux/'),i_fct,('Les quatre lettres','Ce qu’elles disent, et ce qu’elles ne disent pas.','comprendre/quatre-lettres/'),('Les 8 positions','Du héros au démon.','comprendre/positions/'),i_labo,('Nos inspirations','De Jung à Beebe : qui a apporté quoi.',INSP)])
def carte(titre, texte, lien, etat=''):
    return f'<li><a href="{B}{lien}"><span class="tx"><b>{titre}</b><span>{texte}</span>{f'<strong data-etat="{etat}"></strong>' if etat else ''}</span><span class="fl" aria-hidden="true">→</span></a></li>'
DEC = 'se-decouvrir/'
page(DEC,'Se découvrir · MBTI Toi-même','Choisis ton type ou trouve-le avec le test.',tete('eight','<h1>Se découvrir</h1><p class="lead">Une hypothèse à explorer, pas une case. Tu choisis, tu testes, tu changes d’avis : c’est toi qui tranches.</p>')+
 '<div id="mon-type"></div><ul class="liste">'+carte('Trouver mon type','Un échauffement, puis le labyrinthe.',DEC+'test/','test')+carte('Mon portrait','Tes forces, ton ombre, ton travail, ton enfance, le stress.',DEC+'portrait/','portrait')+carte('La contre-validation','Six questions pour mettre ton type à l’épreuve.',DEC+'contre-validation/','contre')+carte('Découvrir un autre type','Le laboratoire des 16 types.',LABO)+'</ul>','se-decouvrir')
if SE_DEVELOPPER: univers('se-developper','dawn','Des pistes de réflexion, jamais des consignes.',[('Quand la lumière en fait trop, le stress, l’ombre','Observe-les type par type au laboratoire.',LABO),('Mes ressources naturelles','Ce qui te vient sans effort.',None),('Apprivoiser les fonctions qui coûtent','Des pistes pour avancer à ton rythme.',None)])
DOSSIER = '''<section class="card" id="dossier"><h2>Mon dossier pour une IA</h2><p>Un seul fichier avec tout ton parcours : tes réponses au test, ton type, ta contre-validation, tes jeux, et la méthode du site. Donne-le à Claude, ChatGPT ou une autre IA pour en discuter vraiment.</p><p class="small" id="dos-etat"></p><div class="actions"><button class="cta" id="dos-dl" disabled>Télécharger mon dossier</button><button class="sec" id="dos-cp" disabled>Copier le texte</button></div><p class="small" id="dos-msg" role="status"></p><details class="indices"><summary>Lire ce qu’il contient</summary><textarea id="dos-txt" readonly aria-label="Contenu du dossier"></textarea></details><p class="small">Le fichier est créé sur ton appareil. Rien n’est envoyé : c’est toi qui choisis à qui le donner. Il contient aussi ce que tu as écrit avec tes mots.</p></section>'''
page('mon-voyage/','Mon voyage · MBTI Toi-même','Ton type et ta progression, sur cet appareil.', tete('house','<h1>Mon voyage</h1><p class="lead">Tes réponses restent sur cet appareil. On compte seulement les visites, les étapes franchies et les types trouvés, sans cookie et sans savoir qui tu es.</p>')+f'<div id="mon-voyage" data-lab="{B}{LABO}" data-jeu="{B}jeu/" data-conte="{B}{CONTE}" data-portrait="{B}{DEC}portrait/" data-test="{B}{DEC}test/"></div>'+DOSSIER,'mon-voyage',(),['dossier-page.js'])
fam = lambda f: 'p' if f[0] in 'SN' else 'j'
def fiche(f):
    x = R['fonctions'][f]
    return f'<details id="{f}"><summary><span class="s {fam(f)}"><svg class="sg" viewBox="0 0 48 48" width="24" height="24" aria-hidden="true">{SIG[f]}</svg>{f}</span><span><b>{x["nom"]}</b><span>{E(x["essence"])}</span></span><i class="v"></i></summary><div class="c"><p>{E(x["definition"])}</p><a class="sec" href="{B}{LABO}?f={f}">Voir {f} en héros au laboratoire</a></div></details>'
page(FCT,'Les 8 fonctions · MBTI Toi-même','Quatre modes, deux attitudes : huit fonctions.','<h1>Les 8 fonctions</h1><p class="lead">Quatre modes, chacun tourné vers l’intérieur (i) ou l’extérieur (e). Touche une fonction pour lire sa définition.</p>'
 '<h2>Prise d’information (perception)</h2><div class="fonctions">'+''.join(map(fiche,['Ne','Ni','Se','Si']))+'</div><h2>Prise de décision (jugement)</h2><div class="fonctions">'+''.join(map(fiche,['Fe','Fi','Te','Ti']))+'</div>'
 '<h2>Une fonction dans tous ses états</h2><p>Une fonction ne se vit pas de la même façon selon sa place dans la pile : en 1 et en 3, elle est plutôt dans l’élan ; en 2 et en 4, plutôt dans la vigilance. Et plus elle est bas dans la pile, plus elle demande d’effort.</p><div id="etats" data-labo="'+B+LABO+'"></div><p class="small">La place change l’humeur d’une fonction, la fréquence à laquelle elle se montre et l’effort qu’il faut pour la déployer. Mais pas ce dont elle est capable : même inférieure, elle peut s’exprimer pleinement et avoir de beaux moments.</p>'
 '<script type="application/json" id="places">'+json.dumps({'noms':{k:v['nom'] for k,v in R['fonctions'].items()},'positions':[p['nom'] for p in R['positions'][:4]],'places':{k:[[p['court'],p['manifestation']] for p in v['places']] for k,v in R['fonctions'].items()}},ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+'</script>','comprendre',[('Comprendre','comprendre/')],['etats.js'])
TVL = R['travail']
page(LABO,'Le laboratoire des 16 types · MBTI Toi-même','Explore chaque type, et vois comment il est fait et comment il réagit.','<h1>Le laboratoire des 16 types</h1><p class="lead">Choisis un type pour l’explorer, ou assemble deux fonctions pour en construire un. Dans les deux cas, tu vois comment il est fait.</p><div id="labo" data-insp="'+B+INSP+'" data-portrait="'+B+'se-decouvrir/portrait/"><noscript>Le laboratoire a besoin de JavaScript.</noscript></div>'
 f'<script type="application/json" id="referentiel">{js(dict({k:R[k] for k in ("fonctions","positions","apprivoiser")}, travail={k:TVL[k] if k!="types" else {t:{a:b for a,b in x.items() if a!="questions"} for t,x in TVL["types"].items()} for k in ("intro","note","exemple","types")}, types={t:{k:v for k,v in x.items() if k!="toi"} for t,x in R["types"].items()}))}</script>','comprendre',[('Comprendre','comprendre/')],['labo.js'])

jeu = dict(R['jeux']['debutant'], noms={k:v['nom'] for k,v in R['fonctions'].items()}, definitions={k:v['definition'] for k,v in R['fonctions'].items()}, liens={'fonctions':B+FCT,'jouer':B+'jeu/','conte':B+CONTE,'suite':B+'jeu/intermediaire/'})
page('jeu/debutant/','Jeu débutant · MBTI Toi-même','Les bases des fonctions cognitives en 20 questions.','<p class="niv">Niveau 1 · Débutant</p><h1>Les outils du voyageur</h1><div id="partie"><noscript>Le jeu a besoin de JavaScript.</noscript></div>'
 f'<script type="application/json" id="jeu">{js(jeu)}</script>','jeu',[('Jouer','jeu/')],['debutant.js'])

lj = {'fonctions':B+FCT,'jouer':B+'jeu/','labo':B+LABO}
def jeu_page(ch, niv, titre, desc, donnees, script):
    page('jeu/'+ch,f'{titre} · MBTI Toi-même',desc,f'<p class="niv">{niv}</p><h1>{titre}</h1><div id="partie"><noscript>Le jeu a besoin de JavaScript.</noscript></div><script type="application/json" id="jeu">{js(donnees)}</script>','jeu',[('Jouer','jeu/')],[script])
jeu_page('intermediaire/','Niveau 2 · Intermédiaire','Reconnais la fonction','32 scènes de tous les jours.',{'scenes':R['jeux']['intermediaire'],'noms':{k:v['nom'] for k,v in R['fonctions'].items()},'definitions':{k:v['definition'] for k,v in R['fonctions'].items()},'liens':dict(lj,debutant=B+'jeu/debutant/',suite=B+'jeu/confirme/')},'intermediaire.js')
jeu_page('confirme/','Niveau 3 · Confirmé','Devine le type','Des conversations SMS à décoder.',dict(R['jeux']['confirme'],positions=[p['nom'] for p in R['positions'][:4]],liens=lj),'confirme.js')
fd = [('Se découvrir',DEC)]
page(DEC+'test/','Trouver mon type · MBTI Toi-même','Un échauffement, puis le labyrinthe.',f'<div id="test" class="pilev etroit" data-base="{B}{DEC}"><noscript>Le test a besoin de JavaScript.</noscript></div>','se-decouvrir',fd,['test.js'])
page(DEC+'contre-validation/','La contre-validation · MBTI Toi-même','Mettre ton type à l’épreuve en six questions.',f'<h1>La contre-validation</h1><div id="contre" class="pilev etroit" data-base="{B}{DEC}"></div>','se-decouvrir',fd,['contre.js'])
page(DEC+'portrait/','Mon portrait · MBTI Toi-même','Ton type en détail.',f'<div id="portrait" data-voyage="{B}mon-voyage/" class="pilev etroit" data-base="{B}{DEC}" data-lab="{B}{LABO}"></div>'
 f'<script type="application/json" id="referentiel">{js({k:R[k] for k in ("fonctions","positions","types","apprivoiser","portrait","travail")})}</script>','se-decouvrir',fd,['portrait.js'])

# ---------- Le conte ----------
MAN = {m['id']:[(i,x) for i,x in enumerate(m['items']) if not x.get('nouveau')] for m in R['jeux']['debutant']['manches']}
CH, FN, CO = R['conte']['choix'], R['fonctions'], R['conte']
typo = lambda t: re.sub(r' ([?!:;»])', '\u00a0\\1', E(t, quote=False)).replace('« ','«\u00a0')
sig = lambda f,z=20: f'<svg class="sg" viewBox="0 0 48 48" width="{z}" height="{z}" aria-hidden="true">{SIG[f]}</svg>'
_f = '(Ne|Ni|Se|Si|Fe|Fi|Te|Ti)'
Fx = lambda f,z=17: f'<b class="fn {fam(f)}">{sig(f,z)}{f}</b>'
signer = lambda t: re.sub(r'(appelle )'+_f+r'\b', lambda m: m[1]+Fx(m[2]), re.sub(r'\('+_f+r'\)', lambda m: '<span class="nw">('+Fx(m[1])+')</span>', t))
titref = lambda f: f'<span class="revf {fam(f)}">{sig(f,34)}<b>{f}</b><span>{FN[f]["nom"]}</span></span>'
fam2 = lambda k: 'n' if k in 'ei' else 'p' if k=='r' or k[0] in 'SN' else 'j'
def mini(man, i, x):
    huit = 't' not in x
    e, n = [next(k for k in FN if k[0]==x['outil'] and k[1]==a) for a in 'ei'] if huit else ('','')
    exp = f'{FN[e]["nom"]} ({e}) : regarde ce qui se présente dehors. {FN[n]["nom"]} ({n}) : s’appuie sur des repères intérieurs.' if huit else x['x']
    b = ''.join(f'<button class="choixr {fam2(k)}" data-v="{k}" aria-pressed="false">'+(f'{titref(k)}<span>{typo(FN[k]["definition"])}</span>' if huit else f'<b>{CH[k][0]}</b><span>{typo(CH[k][1])}</span>')+'</button>' for k in x['o'])
    return f'<div class="mini card" data-q="{man}{i}" data-r="{x["a"]}" data-x="{E(signer(exp))}"><p class="deja" hidden>Tu y as déjà répondu dans le jeu débutant</p><p class="dit">'+(signer(typo(CO['questions_huit'][i])) if huit else '«\u00a0'+typo(x['t'])+'\u00a0»')+f'</p><div class="{"rep" if huit else "rep duo"}">{b}</div><p class="fb" role="status" hidden></p></div>'
minis = lambda *ms: ''.join(mini(m,i,x) for m in ms for i,x in MAN[m])
rz = '<button class="link" id="rz">Effacer mes réponses de ce chapitre</button>'
st = lambda t: f'<p class="story">{t}</p>'
famh = lambda c,a,b: f'<div class="famh {c}"><b>{a}</b><span>{b}</span></div>'
def outil(o):
    m=o['m']; return f'<details class="pli outil {fam(m)}"><summary><b>{m}</b> {CH[m][0].split(" · ")[1]} <small>{o["nom"]}</small></summary><div><p>{typo(o["d"])}</p><p class="story">{typo(o["x"])}</p></div></details>'
att = lambda a: '<div class="card">'+''.join(f'<p>{Fx(m+a)} · {typo(CO["attitudes"][a][m])}</p>' for m in 'SNFT')+'</div>'
CHAP = [
 ('prologue','Prologue','Le voyageur aux huit outils','road','Prologue',
  '<p class="lead">Un conte en six courts chapitres, avec de petits jeux, pour comprendre les bases des fonctions cognitives.</p>'+st('Il était une fois un voyageur. Chaque jour, sur la route, il faisait deux gestes, si naturels qu’il n’y pensait jamais.')+st('D’abord, il <b class="p">recueillait</b> : ce qu’il voyait, sentait, devinait. Puis il <b class="j">choisissait</b> : par où passer, à qui se fier, quoi faire.')+
  famh('p','Prise d’information (perception)','Recueillir. Jung parle de fonctions de perception.')+famh('j','Prise de décision (jugement)','Choisir. Jung parle de fonctions de jugement.')+'<p class="small">Ce sont les deux grandes familles du MBTI. Le conte les suit tout du long.</p>'),
 ('familles','Familles','Un soir, une auberge','inn','Chapitre 1 · Les deux familles : perception et jugement',
  st('Ce soir-là, il pousse la porte d’une auberge inconnue. Dans sa tête passent quatre pensées.')+'<h2>À toi de jouer</h2><p>Pour chaque pensée, devine s’il recueille ou s’il choisit.</p>'+minis('gestes')+st('Perception et jugement : deux gestes, souvent dans la même minute.')+rz),
 ('quatre-fonctions','4 fonctions','Deux lanternes, deux balances','four','Chapitre 2 · Les quatre fonctions de base : S, N, F, T',
  st('Pour recueillir, le voyageur avait deux lanternes. Pour choisir, deux balances. Touche chaque outil pour voir comment il s’en sert dans l’auberge.')+famh('p','Deux lanternes','pour recueillir')+''.join(outil(o) for o in CO['outils'][:2])+famh('j','Deux balances','pour choisir')+''.join(outil(o) for o in CO['outils'][2:])+
  '<h2>À toi de jouer</h2><p>Quel outil le voyageur utilise-t-il pour chacune de ces pensées ?</p>'+minis('lanternes','balances')+'<p class="small">Tout le monde se sert des quatre. Le MBTI décrit des préférences, pas des capacités. Le Feeling (F) n’est pas « avoir des émotions », le Thinking (T) n’est pas « ne pas en avoir ».</p>'+rz),
 ('attitudes','Attitudes','La route et la maison','house','Chapitre 3 · Les deux attitudes : extraversion et introversion',
  st('Chacune des quatre fonctions pouvait se tourner de deux façons. Vers <b>la route</b> : ce qui se présente, ce qui se vérifie dehors. Ou vers <b>la maison intérieure</b> : ses repères, ses impressions, ses critères.')+'<p class="small">Jung parle de l’attitude d’une fonction. Dans le MBTI, la petite lettre e ou i s’ajoute à la fonction : Se, Si, Fe, Fi…</p><h2>Extravertie (e), vers la route</h2>'+att('e')+'<h2>Introvertie (i), vers la maison</h2>'+att('i')+
  '<h2>À toi de jouer</h2><p>Pour chacune, l’outil se tourne-t-il vers la route ou vers la maison ?</p>'+minis('attitudes')+'<p class="small">Ce sont des images, pas des règles. L’introversion et l’extraversion au sens de Jung n’ont rien à voir avec être timide ou sociable.</p>'+rz),
 ('huit-fonctions','8 fonctions','Quatre fonctions, deux attitudes','eight','Chapitre 4 · Les huit fonctions cognitives',
  st('Quatre fonctions, chacune extravertie ou introvertie : cela fait huit outils. Le MBTI les appelle les <b>fonctions cognitives</b>.')+'<h2>Le voyageur et ses huit outils</h2><div class="huit">'+''.join(f'<div class="place {fam(f)}"><h3>{Fx(f,24)} <small>{FN[f]["nom"]}</small></h3><p>{typo(t)}</p></div>' for f,t in CO['tale'].items())+'</div>'
  '<h2>À toi de jouer</h2><p>On quitte l’auberge pour la vraie description des fonctions. Les voici deux par deux.</p>'+minis('huit')+f'<p class="small">Pas besoin de les retenir : tu les retrouveras dans les jeux et au laboratoire.</p>'+rz),
 ('epilogue','Épilogue','Les deux outils qui viennent d’abord','dawn','Épilogue · Dominante et auxiliaire',
  st('Le voyageur portait les huit outils. Mais deux lui venaient à la main avant tous les autres, sans qu’il y pense : son outil de cœur, et celui qui l’accompagnait.')+famh('p','Fonction dominante','la primaire, l’outil de cœur')+famh('j','Fonction auxiliaire','la secondaire, qui l’accompagne')+st('Ensemble, elles donnent ton type MBTI en quatre lettres. Toi aussi, tu as les tiennes.'))]
url = lambda k: CONTE if k=='prologue' else CONTE+k+'/'
for i,(k,court,titre,img,sur,corps) in enumerate(CHAP):
    nav = '<nav class="cps" aria-label="Chapitres du conte">'+''.join(f'<a href="{B}{url(c[0])}" data-c="{c[0]}"{" aria-current=page" if c[0]==k else ""}><i></i>{c[1]}</a>' for c in CHAP)+'</nav>'
    fin = f'<a class="cta" href="{B}{url(CHAP[i+1][0])}">Tourner la page</a>' if i<5 else f'<a class="cta" href="{B}{DEC}test/">Trouver mon type</a><a class="sec" href="{B}jeu/debutant/">Jouer avec ce que j’ai appris</a><a class="sec" href="{B}{LABO}?par=fonctions">Voir comment un type se construit</a>'
    if i: fin += f'<a class="link" href="{B}{url(CHAP[i-1][0])}">← Page précédente</a>'
    page(url(k),f'{titre} · Le conte · MBTI Toi-même','Le voyageur aux huit outils.',f'<article class="pilev etroit conte" data-chapitre="{k}">{nav}<p class="niv">{sur}</p><h1 data-fr="{titre}">{titre}</h1>{image(img)}{corps}<div class="pilev">{fin}</div></article>','comprendre',[('Comprendre','comprendre/')]+([('Le conte',CONTE)] if i else []),['conte.js'])

# ---------- Inspirations ----------
NT, NE = R['noms_types'], R['noms_types_en']
TEMP = [('Les idéalistes (NF)',['INFJ','INFP','ENFJ','ENFP']),('Les rationnels (NT)',['INTJ','INTP','ENTJ','ENTP']),('Les gardiens (SJ)',['ISFJ','ISTJ','ESFJ','ESTJ']),('Les artisans (SP)',['ISFP','ISTP','ESFP','ESTP'])]
import comprendre_pages as CP
TY = list(R['noms_types']); NOMS = f'<script type="application/json" id="noms">{js({k:v["nom"] for k,v in R["fonctions"].items()})}</script>'; FILC = [('Comprendre','comprendre/')]
page('comprendre/fondamentaux/','Les fondamentaux · MBTI Toi-même','La perception et le jugement, avec les mots de Jung.',CP.fondamentaux(B),'comprendre',FILC)
page('comprendre/positions/','Les 8 positions · MBTI Toi-même','Du héros au démon : ce que la place change.',CP.positions(B,R['positions'],TY,R['apprivoiser'])+NOMS+f'<script type="application/json" id="places">{js({k:[p["manifestation"] for p in v["places"]] for k,v in R["fonctions"].items()})}</script><script type="application/json" id="voix">{js({k:v["phrases"] for k,v in R["fonctions"].items()})}</script>','comprendre',FILC,['exemple.js'])
page('comprendre/quatre-lettres/','Les quatre lettres · MBTI Toi-même','Ce qu’elles disent, et ce qu’elles ne disent pas.',CP.lettres(B,TY)+NOMS,'comprendre',FILC,['exemple.js'])
page(INSP,'Nos inspirations · MBTI Toi-même','Qui a apporté quoi au modèle.','<article class="pilev etroit"><h1>Nos inspirations</h1><p class="lead">Le modèle utilisé ici s’est construit en plusieurs couches. Voici qui a apporté quoi.</p>'
 '<div class="card"><h2>Carl Gustav Jung</h2><p>Les fonctions : percevoir par la sensation ou l’intuition, juger par la pensée ou le sentiment, chacune tournée vers le dehors ou vers le dedans. Il distingue aussi la fonction qui mène, celle qui l’aide, et l’inférieure.</p><p class="small">« Types psychologiques », 1921.</p><a class="lien" href="'+B+'comprendre/fondamentaux/">Ses mots, dans les fondamentaux</a></div>'
 '<div class="card"><h2>Isabel Briggs Myers et Katharine Briggs</h2><p>Les seize types et leurs quatre lettres, à partir des idées de Jung. On leur doit la dernière, J ou P. La fondation qui prolonge leur travail décrit aussi un développement des fonctions tout au long de la vie.</p><a class="lien" href="'+B+'comprendre/quatre-lettres/">Les quatre lettres</a></div>'
 '<div class="card"><h2>Harold Grant</h2><p>Les âges. Il a proposé un calendrier : la première fonction s’affirme dans l’enfance, puis les autres arrivent chacune à leur tour. On s’en sert comme repère, pas comme une règle.</p></div>'
 '<div class="card"><h2>John Beebe</h2><p>Les places. Cet analyste jungien a donné un rôle à chacune des huit fonctions : le héros, le parent, l’enfant, et jusqu’au démon dans l’ombre. Nos noms de places viennent de lui, avec quelques adaptations.</p><p class="small">« Evolving the eight-function model », 2006.</p><a class="lien" href="'+B+'comprendre/positions/">Les 8 positions</a></div>'
 '<div class="card"><h2>Naomi Quenk</h2><p>Le stress. Cette psychologue a décrit ce qui se passe quand la fatigue nous fait basculer dans notre fonction inférieure, et comment on en revient.</p><p class="small">« Was That Really Me? », 2002.</p></div>'
 '<div class="card" id="keirsey"><h2>David Keirsey</h2><p>Les noms des types. Ce psychologue américain a donné un nom à chacun des seize types, comme l’Architecte pour INTP. On a choisi les siens parce qu’on les trouve plus proches de la façon dont chaque type fonctionne.</p><p>Lui raisonnait en quatre tempéraments. Le lien avec les fonctions, c’est notre lecture.</p>'+
 ''.join(f'<h3>{n}</h3><table><tbody>'+''.join(f'<tr><th scope="row"><a href="{B}{LABO}?type={t}">{t}</a></th><td>{NT[t]}</td><td class="small" lang="en">{NE[t]}</td></tr>' for t in l)+'</tbody></table>' for n,l in TEMP)+'<p class="small">Noms traduits par nos soins depuis l’anglais. D’autres sites emploient d’autres noms : 16Personalities, par exemple, appelle « Architecte » l’INTJ.</p></div>'
 '<div class="card"><h2 data-tel>C.S. Joseph</h2><p>Deux idées. Une fonction peut être encore jeune ou avoir mûri, quelle que soit sa place. Et certains types ont les mêmes quatre fonctions de lumière, dans un autre ordre : son guide les réunit en groupes, et la socionique aussi. On a repris ces idées avec nos mots, pas le reste de son système.</p><p class="small">« Type Grid Companion », 2022.</p><a class="lien" href="'+B+LABO+'">Le laboratoire des 16 types</a></div>'
 '<div class="card"><h2>Et l’auteur de ce site</h2><p>Le conte, les jeux, le test, les conditions d’apparition des huit positions, la lecture en élan et en prudence, et la façon d’apprivoiser son ombre.</p><a class="lien" href="'+B+'jeu/#auteur">Et son type, alors ? À toi de le démasquer</a></div><p class="small">Ces couches sont des grilles de lecture. Elles aident à réfléchir sur soi, elles ne forment pas une théorie validée d’un seul bloc.</p></article>','comprendre',[('Comprendre','comprendre/')])

if LG != 'fr': print(LG,len(PAGES),'pages'); raise SystemExit
A = V2/'assets'; A.mkdir(exist_ok=True)
# Application installable. Le mode hors connexion est fabriqué par horsligne.py.
(V2/'manifest.webmanifest').write_text(json.dumps({'id':B,'name':'MBTI Toi-même','short_name':'MBTI Toi-même','description':'Joue, comprends, découvre-toi et les autres.','start_url':B,'scope':B,'display':'standalone','background_color':'#F5EFE4','theme_color':'#F5EFE4','lang':'fr','icons':[{'src':f'/icons/icon-{n}.png','sizes':f'{n}x{n}','type':'image/png','purpose':u} for n,u in ((192,'any'),(512,'any'),(512,'maskable'))]},ensure_ascii=False,indent=1),'utf-8')
(A/'style.css').write_text((SRC/'css/style.css').read_text('utf-8'),'utf-8')
for p in (SRC/'js').glob('*.js'):
    (A/p.name).write_text(re.sub(r"from '(\./[\w-]+\.js)'", rf"from '\1?v={version}'", p.read_text('utf-8')),'utf-8')
dj = R['jeux']
import dossier_site
(A/'dossier-site.md').write_text(dossier_site.annexe(R,V2,CHAP,url,NT,NE),'utf-8')
import tempfile; (Path(tempfile.gettempdir())/'mtm-annexe.json').write_text(json.dumps([R,CHAP,{c[0]:url(c[0]) for c in CHAP},NT,NE],ensure_ascii=False),'utf-8') # repris par traduire.py
(A/'dossier-donnees.json').write_text(json.dumps({'conditions':[v[0] for v in CP.VIE],'fonctions':R['fonctions'],'debutant':[{'id':m['id'],'nom':m['nom'],'question':m.get('question'),'items':m['items']} for m in dj['debutant']['manches']],'choix':dj['debutant']['choix'],'conte_choix':CO['choix'],'conte_q':CO['questions_huit'],
 'conte':[{'id':c[0],'titre':c[2]} for c in CHAP],'scenes':dj['intermediaire'],'conversations':[{'id':c['id'],'type':c['type'],'name':c['name'],'title':c['title']} for c in dj['confirme']['conversations']]},ensure_ascii=False),'utf-8')
# Les 16 objets du voyage, un par type, dessinés au trait
(A/'objets.js').write_text('export const OBJETS='+json.dumps(json.loads((SRC/'images/objets.json').read_text('utf-8')))+';\n','utf-8')
(A/'signes.js').write_text('export const SIGNES='+json.dumps(SIG)+';\n','utf-8')
(A/'noms.js').write_text('export const NOMS='+json.dumps(R['noms_types'],ensure_ascii=False)+';\nexport const PDB='+json.dumps(R['portrait']['liens']['pdb'])+';\n','utf-8')
if not SE_DEVELOPPER and (V2/'se-developper').is_dir():
    import shutil; shutil.rmtree(V2/'se-developper')
print(len(PAGES),'pages, version',version)
