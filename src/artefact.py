#!/usr/bin/env python3
"""Copie du site pour l'artefact Claude (même contenu, adresses relatives). Usage : python3 src/artefact.py /dossier/de/sortie
À lancer après construire.py, traduire.py et referencement.py. Ne modifie rien dans le site.
Dans un artefact : pas d'installation, pas de copie hors connexion, pas de compteur de visites, pas de téléchargement."""
import re, sys, shutil
from pathlib import Path
from referencement import RACINE, LG, pages_du_site
S = Path(sys.argv[1]).resolve(); assert RACINE not in S.parents and S != RACINE
shutil.rmtree(S, ignore_errors=True); S.mkdir(parents=True)
for d in ('assets','fonts'): shutil.copytree(RACINE/d, S/d)
(S/'icons').mkdir()
for i in ('icon-32.png','icon-180.png'): shutil.copy(RACINE/'icons'/i, S/'icons'/i)
CHERCHE = '<meta name="claude:search" content="Site MBTI Toi-même : découvrir son type MBTI par les 8 fonctions cognitives de Jung. Un conte illustré, des jeux pour reconnaître les fonctions et les types, un laboratoire des 16 types, un test par scènes de la vie et un portrait détaillé. En neuf langues : français, anglais, espagnol, italien, portugais, russe, chinois, coréen, arabe.">\n'
def lien(u, haut):
    m = re.match(r'/([^?#]*)([?#].*)?$', u); c, q = m[1], m[2] or ''
    return haut+c+('index.html' if c=='' or c.endswith('/') else '')+q
P = pages_du_site()
for u in P:
    haut = '../'*u.count('/'); s = (RACINE/u/'index.html').read_text('utf-8')
    s = re.sub(r'(?s)<!--ref-->.*?<!--/ref-->\n?', '', s); s = re.sub(r'<link rel="manifest"[^>]*>', '', s)
    s, n = re.subn(r'(?s)<button id="installer".*?</button>', '', s); assert n==1, u
    s = re.sub(r'<p id="aide-installer"[^>]*></p>', '', s); s, n = re.subn(r'<script type="module" src="/assets/installer\.js[^"]*"></script>', '', s); assert n==1, u
    # data-base : le code y ajoute « page/ », puis artefact.js complète.
    s = re.sub(r'data-base="/([^"]*)"', lambda m: f'data-base="{haut or "./"}{m[1]}"', s)
    s = re.sub(r'(\s(?!data-base)[a-z-]+=")(/[^"/][^"]*|/)"', lambda m: m[1]+lien(m[2],haut)+'"', s)
    s = s.replace('</title>', '</title>\n'+(CHERCHE if not u else '')+f'<script src="{haut}assets/artefact.js"></script>', 1)
    f = S/u/'index.html'; f.parent.mkdir(parents=True, exist_ok=True); f.write_text(s, 'utf-8')
(S/'assets/style.css').write_text((S/'assets/style.css').read_text('utf-8').replace('url(/fonts/', 'url(../fonts/')+'\n#dos-dl{display:none}\n', 'utf-8')
c = S/'assets/commun.js'; t = c.read_text('utf-8'); a = '|portrait)\\/$/'; assert t.count(a)==1; t = t.replace(a, '|portrait)\\/(index\\.html)?$/')
a = "import {quandPret} from './horsligne.js"; assert t.count(a)==1
c.write_text(re.sub(r"import \{quandPret\} from '\./horsligne\.js[^']*';", 'const quandPret=()=>{};', t), 'utf-8')
for x in ('horsligne.js','installer.js'): (S/'assets'/x).unlink()
(S/'assets/artefact.js').write_text("""// Seulement dans l'artefact Claude : une adresse de dossier s'ouvre par son fichier index.html.
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href');
  if(/^[^?#]*\\/(?=[?#]|$)/.test(h)&&!/^[a-z]+:|^\\/\\//i.test(h))a.setAttribute('href',h.replace(/^([^?#]*\\/)/,'$1index.html'))},true);
// Langue choisie sur l'ancienne version, reprise une seule fois.
try{const k='mtm-v2-langue',racine=/\\/(index\\.html)?$/.test(location.pathname)&&document.documentElement.dataset.base==='./'&&document.documentElement.lang==='fr';
  if(!localStorage.getItem(k)&&racine){const q=JSON.parse(localStorage.getItem('mbti-toi-meme-v1')||'{}').lang;localStorage.setItem(k,'1');if(/^(en|es|it|pt|ru|zh|ko|ar)$/.test(q))location.replace(q+'/index.html')}}catch(e){}
""", 'utf-8')
reste = [f'{f.relative_to(S)} {m}' for f in S.rglob('index.html') for m in re.findall(r'\s[a-z-]+="/[^"]*"', f.read_text('utf-8'))]; assert not reste, reste[:5]
n = [f for f in S.rglob('*') if f.is_file()]; print(len(n),'fichiers,',sum(f.stat().st_size for f in n)//1024,'Ko')
