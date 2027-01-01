"""Annexe A du dossier pour une IA : tout le contenu du site, tiré des pages fabriquées. Une page modifiée se retrouve donc d'elle-même dans le dossier."""
import re
from html.parser import HTMLParser
VIDES = {'br','img','path','circle','input','meta','link'}
class Md(HTMLParser):
    """HTML du site vers Markdown. Les boutons, menus, dessins et questions de jeu sont laissés de côté (les questions sont reprises à part)."""
    def __init__(s): super().__init__(); s.o=[]; s.saut=0; s.pile=[]; s.dt=False
    def ignore(s,t,a):
        c=(a.get('class') or '').split()
        return t in ('svg','script','nav','button','select','label','noscript') or any(x in c for x in ('mini','actions','deja','fb','exf','lien','link','cta','sec','barre-ex')) or 'data-pile' in a or a.get('id') in ('decode','rz')
    def handle_starttag(s,t,at):
        a=dict(at)
        if t in VIDES:
            if t=='br' and not s.saut: s.o.append('\n')
            return
        s.pile.append('fn' if t=='b' and 'fn' in (a.get('class') or '').split() else t)
        if s.saut or s.ignore(t,a): s.saut+=1; return
        c=(a.get('class') or '').split()
        s.o.append({'h1':'','h2':'\n\n#### ','h3':'\n\n##### ','p':'\n\n','li':'\n- ','blockquote':'\n\n> ','dt':'\n- **','tr':'\n- ','summary':'\n\n','div':'\n\n','b':'**' if 'fn' not in c else '','th':'','td':' · '}.get(t,' ' if t=='span' else ''))
        if t=='h1': s.o.append('\x01')
    def handle_endtag(s,t):
        if t in VIDES: return
        if t=='b' and s.pile and s.pile[-1]=='fn': t='fn'
        if t not in s.pile: return
        while s.pile:
            x=s.pile.pop()
            if s.saut: s.saut-=1
            elif x==t: s.o.append({'dt':'** : ','b':'**\x02','h1':'\x01','h2':'\n','h3':'\n'}.get(t,''))
            if x==t: break
    def handle_data(s,d):
        if not s.saut: s.o.append(d.replace('\n',' '))
def texte(h):
    m=Md(); m.feed(h); t=''.join(m.o); t=re.sub('\x01.*?\x01','',t,flags=re.S)
    t=t.replace('**\x02 ','** ').replace('\x02',' '); t=re.sub(r'\*\*\s*\*\*','',t); t=t.replace('\u00a0',' ')
    t=re.sub(r'[ \t]+',' ',t); t=re.sub(r' ([,.)])',r'\1',t); t=re.sub(r' *\n *','\n',t); t=re.sub(r'\n-\n+(#+ )',r'\n\n\1',t); t=re.sub(r'\n-\n+','\n- ',t); return re.sub(r'\n{3,}','\n\n',t).strip()
def annexe(R, V2, CHAP, url, NT, NE):
    L=[]; ln=L.append; J=R['jeux']; sansn=lambda t:t.replace('\u00a0',' ')
    def lis(p): s=(V2/p/'index.html').read_text('utf-8'); return s[s.index('<main'):s.index('</main>')]
    def bloc(n,titre,corps): ln(f'\n### A.{n} {titre}\n'); ln(corps)
    ln('## Annexe A. Tout le contenu du site\n')
    ln('_Ce que la personne peut lire et jouer sur le site, mot pour mot ou presque. Ce sont les textes du site, pas ses réponses : ne les cite jamais comme si elle les avait dits. Ses réponses sont en section 8. Sers-t’en pour parler avec les mêmes mots que le site, savoir ce qu’elle a pu lire, et retrouver une explication._')
    bloc(1,'Plan du site','- **Jouer** : quatre niveaux. Débutant (A.7), intermédiaire (A.8), confirmé (A.9). Le niveau expert est en préparation. Sous les niveaux, un petit jeu propose de deviner le type de l’auteur du site.\n- **Comprendre** : le conte (A.6), les fondamentaux (A.2), les 8 fonctions (section 4), les quatre lettres (A.3), les 8 positions (A.4), le laboratoire (A.11), les 16 types (A.10), nos inspirations (A.5).\n- **Se découvrir** : trouver son type par le test (sections 8 à 10, banque de scènes en A.13), choisir son type soi-même, lire son portrait (A.10, A.11 et A.12), le mettre à l’épreuve avec la contre-validation.\n- **Mon voyage** : la progression, et ce dossier. Tout reste sur l’appareil de la personne.')
    bloc(2,'Page « Les fondamentaux » : perception et jugement selon Jung',texte(lis('comprendre/fondamentaux')))
    bloc(3,'Page « Les quatre lettres »',texte(lis('comprendre/quatre-lettres'))+'\n\nPour décoder un type : les lettres 2 et 3 donnent les deux premières fonctions ; J tourne le jugement vers le dehors, P tourne la perception vers le dehors, et l’autre va vers le dedans ; E ou I dit laquelle des deux est la principale ; les deux suivantes en sont les miroirs. Les seize piles sont en section 7.')
    bloc(4,'Page « Les 8 positions » : rôle, apparition, évolution, face à la vie',texte(lis('comprendre/positions')))
    ln('\nSur cette page, on choisit un type, et chaque place montre une phrase que sa fonction pourrait dire. Ces phrases sont écrites par le site, à titre d’exemple. Par fonction, de la place 1 à la place 8 :\n'); [ln(f'- {f} : '+' / '.join(f'{i+1}. {t}' for i,t in enumerate(v['phrases']))) for f,v in R['fonctions'].items()]
    bloc(5,'Page « Nos inspirations » : qui a apporté quoi',texte(lis('comprendre/inspirations')))
    ln('\n### A.6 Le conte : Le voyageur aux huit outils\n'); ln('_Les questions posées dans chaque chapitre sont celles du jeu débutant (A.7)._')
    for i,c in enumerate(CHAP):
        h=lis(url(c[0])); t1=re.sub('<[^>]+>','',re.search(r'<h1[^>]*>(.*?)</h1>',h,re.S)[1]); ln(f'\n#### {"Prologue" if i==0 else "Épilogue" if i==5 else "Chapitre "+str(i)} : {t1}\n'); ln(re.sub(r'(?m)^#### ','##### ',texte(h)))
    ln('\nLes choix proposés dans le conte :\n'); [ln(f'- {v[0]} : {v[1]}' if not isinstance(v,str) else f'- {k} : {v}') for k,v in R['conte']['choix'].items()]
    D=J['debutant']; ln('\n### A.7 Jeu débutant : les outils du voyageur\n')
    ln('Les choix proposés, tels qu’ils sont expliqués :\n'); [ln(f'- {v[0]} : {v[1]}') for v in D['choix'].values()]
    for m in D['manches']:
        ln(f'\n#### {m["nom"]}\n'); ln(m['contexte']); ln('Question posée : '+m['question']+'\n') if m.get('question') else None; ln(m.get('note') or '') if m.get('note') else None
        for k,x in enumerate(m['items']):
            opt=lambda o:(x.get('d') or {}).get(o) or (R['fonctions'][o]['definition'] if o in R['fonctions'] else D['choix'][o][0])
            q=x.get('q') or '« '+x['t']+' »'
            ln(f'- {m["id"]}{k} · {q} Réponse : {opt(x["a"])}.'.replace('..','.')+(' '+x['x'] if x.get('x') else ''))
    ln('\n### A.8 Jeu intermédiaire : reconnaître la fonction\n')
    for x in J['intermediaire']: ln(f'- {x["f"]} · {x["t"]} _{x["x"]}_')
    C=J['confirme']; et=C['etiquettes']; ln('\n### A.9 Jeu confirmé : seize conversations SMS\n'); ln('_Conversations volontairement caricaturales. Les fonctions entre crochets sont celles que le message illustre._')
    if isinstance(C.get('caricature'),str): ln('\n'+C['caricature'])
    ln('\nÉtiquettes des fonctions dans ce jeu, selon leur place :'+'\n')
    for k,v in et.items(): ln(f'- {k} : '+' ; '.join(f'{i+1}. {z}' for i,z in enumerate(v)))
    for c in C['conversations']:
        ln(f'\n#### {c["title"]} : {c["name"]} est {c["type"]}\n'); [ln(f'- **{m[0]}** : {m[1]}'+(f' [{m[2]}]' if len(m)>2 else '')) for m in c['msgs']]
        if c.get('surprise'): ln('- _'+c['surprise']+'_')
    ln('\n### A.10 Les seize types : portraits, excès de lumière et ombre\n'); ln('_Noms de David Keirsey, traduits de l’anglais. Le portrait affiché sur le site reprend ces textes en parlant à la personne._')
    for t,x in sorted(R['types'].items()):
        ln(f'\n#### {t} · {NT[t]} ({NE[t]})\n'); [ln(p+'\n') for p in x['portrait']]; ln('En une phrase : '+x['phrase']+'\n'); ln(x['melange']+'\n')
        ln('- Trop de lumière : '+x['exces']['force']); ln('- La boucle : '+x['exces']['boucle']); ln('- La sortie : '+x['exces']['sortie'])
        o=x['ombre']; ln('- Comment l’ombre surgit : '+o['surgit']); ln('- L’ombre en une phrase : '+o['phrase'])
        a=o['atouts']; ln('- Une fois apprivoisée : '+(' '.join(v if isinstance(v,str) else ' : '.join(map(str,v)) for v in (a.values() if isinstance(a,dict) else a)) if not isinstance(a,str) else a))
    P=R['portrait']; ln('\n### A.11 Laboratoire et portrait : ce que chaque fonction devient sous tension\n')
    ln('Au laboratoire, on assemble deux fonctions ou on choisit un type, puis on observe la pile, l’excès de lumière, le stress et l’ombre. Le registre de chaque fonction selon sa place est en section 6.\n')
    for f,x in R['fonctions'].items(): ln(f'- **{f}** quand elle déborde en position inférieure : {x["debordement"]} Pour revenir : {x["appui"]}.'.replace('..','.'))
    ln('\n#### Une fonction, quatre places, en quelques mots\n'); ln('Une fonction ne se vit pas de la même façon selon sa place dans la pile : en 1 et en 3, elle est plutôt dans l’élan ; en 2 et en 4, plutôt dans la vigilance. Et plus elle est bas dans la pile, plus elle demande d’effort.'+'\n'); ln('La place change l’humeur d’une fonction, la fréquence à laquelle elle se montre et l’effort qu’il faut pour la déployer. Mais pas ce dont elle est capable : même inférieure, elle peut s’exprimer pleinement et avoir de beaux moments.'+'\n'); ln('_Le module « Une fonction dans tous ses états » de la page Les 8 fonctions la montre de la place 1 à la place 4._\n'); [ln(f'- {f} : '+' ; '.join(f'{i+1}. {p["court"]}' for i,p in enumerate(x['places']))) for f,x in R['fonctions'].items()]
    ln('\n#### Une même fonction, encore jeune ou mûrie, selon sa place\n'); ln('_Idée inspirée du « Type Grid Companion » de C.S. Joseph (2022), textes du site. « Jeune » et « mûrie » parlent de la fonction, pas de l’âge de la personne._\n'); [ln(f'- {f}, place {i+1}. Encore jeune : {p["jeune"]} Mûrie : {p["mur"]}') for f,x in R['fonctions'].items() for i,p in enumerate(x['places'])]
    ln('\n#### Les fonctions d’ombre, non apprivoisées ou apprivoisées, selon leur place\n'); ln(R['apprivoiser']['synthese']+'\n'); [ln(f'- {f}, place {i+5}. {R["apprivoiser"]["subie"]} : {p["subie"]} {R["apprivoiser"]["outil"]} : {p["outil"]}') for f,x in R['fonctions'].items() for i,p in enumerate(x['ombre'])]
    ln('\nLe laboratoire montre aussi, pour chaque type, les trois autres types qui ont les mêmes quatre fonctions de lumière dans un autre ordre (ENFJ, ISTP et ESTP pour INFJ). Ce rapprochement ne remplace pas les familles SJ, SP, NF et NT.')
    ln('\n#### Les huit places, au laboratoire\n'); [ln(f'- {p["nom"]} ({p["repere"]}) : {p["texte"]}') for p in R['positions']]
    ln('\n#### Apprivoiser son ombre\n'); A=R['apprivoiser']; [ln(p+'\n') for p in A['textes']]; ln(f'{A["premiere"]} la fonction d’anti-héros, en 5e position. {A["modeles"]} les types dont c’est la fonction principale. {A["regarde"]} {A["apres"]}.\n\n{A["clin"]}')
    ln('\n#### Les places, dans le portrait\n'); [ln(f'- {k} : {v}') for k,v in P['lumiere'].items()]; ln('\nDans ces textes, le chiffre est la place, `e` ou `i` l’attitude de la primaire, `p` ou `j` sa famille. {p} est la primaire, {f} la secondaire.')
    ln('\n#### L’enfance comme indice\n'); ln(P['enfance_avant']+'\n'); [ln('- '+f+' : '+' '.join(v)) for f,v in P['enfance'].items()]; ln('\n'+P['enfance_apres'])
    W=R['travail']; ln('\n### A.12 Au travail : des pistes par type\n'); ln(W['intro']+' '+W['note']+' '+W['grandir']+' '+W['conclusion']+'\n'); ln('_Partie du portrait. Ne présente jamais un métier comme réservé ou interdit à un type : pars de ce que la personne vit._')
    for t,x in sorted(W['types'].items()):
        ln(f'\n#### {t}, au travail\n'); ln('- Ce qui porte : '+' '.join(x['porte'])); ln('- Ce qui coûte, à la longue : '+' '.join(x['coute'])); [ln(f'- {a} : {b}') for a,b in x['metiers']]; ln('- Le même métier, enseignant : '+x['prof']); ln('- À se demander : '+' '.join(a+' '+b for a,b in x['questions']))
    return sansn('\n'.join(L)).strip()+'\n'
