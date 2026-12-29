"""Dictionnaires de traduction. Sources, dans i18n/ : liste.json (phrases françaises numérotées), {langue}.txt (« numéro|traduction »),
et v1.json (traductions déjà validées sur la première version du site). Clé d'une phrase : voir js/langue.js."""
import json, re
from pathlib import Path
I = Path(__file__).resolve().parent/'i18n'
LG = ['en','es','it','pt','ru','zh','ko','ar']
TOK = re.compile(r"(?<![A-Za-zÀ-ÿ])(?:[EI][NS][FT][JP]|[SNFT][ie]|[SNFT]|[ie]|\d+(?:[.,]\d+)?)(?![A-Za-zÀ-ÿ’'])")
def norme(t): return re.sub(r'[\s\u00a0\u202f]+',' ',re.sub('[\u200b\u2060]','',t)).strip()
def cle(t):
    n=[-1]
    def f(m): n[0]+=1; return '{%d}'%n[0]
    return TOK.sub(f,norme(t))
def num(n):
    s=''
    while True:
        s=chr(97+n%26)+s; n//=26
        if not n: return s
def bal(t): return re.sub(r'<(/?)([xy])(\d+)(/?)>',lambda m:f'<{m[1]}{m[2]}{num(int(m[3])-1)}{m[4]}>',t)
def empreinte(k):
    a,b=2166136261,5381; e=k.encode('utf-16-le'); M=0xffffffff
    for i in range(0,len(e),2):
        c=e[i]|e[i+1]<<8; a=((a^c)*16777619)&M; b=((b*33)&M)^c
    def b36(n):
        s=''
        while True:
            s='0123456789abcdefghijklmnopqrstuvwxyz'[n%36]+s; n//=36
            if not n: return s
    return b36(a)+b36(b)
FONCT = {'Ne':284,'Ni':309,'Se':310,'Si':311,'Fe':312,'Fi':313,'Te':314,'Ti':316}
ART = {'Fe':244,'Ni':245,'Ne':693,'Fi':694,'Te':696,'Ti':697,'Si':698,'Se':699}
PROPRES = [140,188,192,194,196,198,199,201,202,*range(206,209),*range(210,214),*range(215,219),*range(220,224)]
def dico(l):
    """Clé française → traduction, pour une langue."""
    L = json.loads((I/'liste.json').read_text('utf-8')); D = dict(json.loads((I/'v1.json').read_text('utf-8'))[l])
    X, P, F = {}, {}, {} # « =phrase française|traduction » remplace une traduction existante
    for z in (I/f'{l}.txt').read_text('utf-8').splitlines():
        if '|' not in z: continue
        if z[0]=='=': k,t=z[1:].split('|',1); F[k]=t; continue
        n,t = z.split('|',1)
        if n[0]=='P': P[n]=t
        else: X[int(n)]=t
    V = '، ' if l=='ar' else '、' if l=='zh' else ', '
    for i in PROPRES: X.setdefault(i,L[i] if i==140 or l in ('es','it','ru','ar') else L[i].replace('« ','“').replace(' »','”'))
    for f,i in ART.items(): X.setdefault(i,X[FONCT[f]])
    X.setdefault(695,X[179].split()[0] if l=='en' else X[179])
    esp = '' if l=='zh' else ' '
    for i,f in ((467,'Se'),(468,'Ni'),(469,'Fe'),(470,'Ti')):
        t=P['P467'].replace('{N}',X[ART[f]]+esp+'<x1/>'); X[i]=t; X[i+384]=t.replace('<x1/>','({0})')
    for i,(e,n) in ((637,('Se','Si')),(638,('Ne','Ni')),(639,('Fe','Fi')),(640,('Te','Ti'))): X[i]=P['P637'].replace('{E}',X[FONCT[e]]+esp+'<x1/>').replace('{I}',X[FONCT[n]]+esp+'<x2/>')
    for i,m in ((766,149),(767,145),(768,157),(769,153)): X[i]=P['P766'].replace('{M}',X[m]+esp+'({0})')
    base=X[801]
    for i,n in ((801,1),(802,2),(574,3),(803,4),(804,5),(805,6)): X[i]=base+' '+' · '.join(f'<x{k+1}/>' for k in range(n))
    plus=lambda t:re.sub(r'<(/?)x(\d+)(/?)>',lambda m:f'<{m[1]}x{int(m[2])+1}{m[3]}>',t)
    for i,j in zip(range(654,670),(605,607,608,609,613,612,621,622,632,633,634,635,637,638,639,640)): X[i]='<x1>'+P['P654']+'</x1> '+plus(X[j])
    X[736]=X[651].replace('<x1/>','<x1/>'+V+'<x2/>'); X[806]=X[651].replace('<x1/>','<x1/>'+V+'<x2/>'+V+'<x3/>')
    X[761]=X[724].replace('<x2/>','<x3/>').replace('<x1/>','<x1/>'+V+'<x2/>')
    for i,j in ((730,687),(731,719),(764,727)): X.setdefault(i,X[j])
    for i,j in ((84,110),(90,124),(94,101)): X[i]=X[j]+'<x1/>'
    for i,j in ((843,632),(845,633),(847,634),(849,635)): X[i]=X[j].replace('<x1/>','{0}')
    for i,m in ((516,'décide ({p}), ta secondaire nourrit tes choix en prenant l’information ({f}).'),(572,'prend l’information ({p}), ta secondaire décide et passe à l’action ({f}).')): D['Ton « parent », qui complète la primaire. Ta primaire '+m]=X[i].replace('<x1/>','({p})').replace('<x2/>','({f})')
    manque=[i for i in range(len(L)) if i not in X and i not in SAUTE]
    D.update(F); E = {bal(k):bal(v) for k,v in D.items()}
    for i,t in X.items(): E[bal(L[i]) if i!=241 else 'Voir avec un type <xa/>']=bal(t)
    # Une phrase entre guillemets sert aussi sans ses guillemets.
    for k,v in list(E.items()):
        if k.startswith('« ') and k.endswith(' »') and k.count('«')==1: E.setdefault(k[2:-2],re.sub(r'^[«“"「]\s*|\s*[»”"」]$','',v))
        # « (Ni) » dans un texte simple devient une pastille dans la page.
        if '({' in k and '<' not in k:
            n=[-1]; ordre={}
            def f(m):
                n[0]+=1
                if m[1]: ordre[m[2]]=('p',sum(1 for z in ordre.values() if z[0]=='p')); return '<x'+num(ordre[m[2]][1])+'/>'
                ordre[m[2]]=('n',sum(1 for z in ordre.values() if z[0]=='n')); return '{%d}'%ordre[m[2]][1]
            k2=re.sub(r'(\()?\{(\d+)\}(?(1)\))',f,k)
            v2=re.sub(r'([(（]?)\{(\d+)\}([)）]?)',lambda m:'<x'+num(ordre[m[2]][1])+'/>' if ordre.get(m[2],('',0))[0]=='p' and m[1] else '{%d}'%ordre[m[2]][1] if ordre.get(m[2],('',0))[0]=='n' else m[0],v)
            if not re.search(r'[(（]\{',v2) and v2.count('<x')==k2.count('<x'): E.setdefault(k2,v2)
    return E,manque
SAUTE = {826,831,836,841,850,871,872,*range(855,871),*range(873,889),823,824,825,*range(807,823),*range(827,831),832,833,834,835,837,838,839,840,842,844,846,848}

def rang(s):
    n=0
    for c in s: n=n*26+ord(c)-97
    return n
class Traducteur:
    """Même traduction que js/langue.js, pour les textes fabriqués d'avance (dossier). Les phrases inconnues sont notées dans rate."""
    def __init__(s,D): s.D=D; s.rate=set()
    def tr(s,t):
        j=[m[0] for m in TOK.finditer(norme(t))]; k=cle(t)
        if not re.search(r'[A-Za-zÀ-ÿ]{2}',re.sub(r'\{\w+\}|</?\w+>','',k)): return t
        r=s.D.get(k)
        if r is None and re.match('[a-zà-ÿ]',k): m=s.D.get(k[0].upper()+k[1:]); r=m and m[0].lower()+m[1:]
        if r is None: s.rate.add(k); return t
        def pl(m):
            q=float(j[int(m[1])].replace(',','.')); u,h=q%10,q%100; return m[2] if u==1 and h!=11 else m[3] if 1<u<5 and not 10<h<15 else m[4]
        r=re.sub(r'\{(\d+)\|([^|}]*)\|([^|}]*)\|([^}]*)\}',pl,r)
        return re.sub(r'\{(\d+)\}',lambda m:j[int(m[1])] if int(m[1])<len(j) else '',r)
    def tout(s,o,sauf=('id','a','f','type','k','bg')):
        if isinstance(o,str): return s.tr(o)
        if isinstance(o,list): return [s.tout(x) for x in o]
        if isinstance(o,dict): return {k:(v if k in sauf and isinstance(v,str) else s.tout(v)) for k,v in o.items()}
        return o
def litteraux(js):
    """Positions des chaînes d'un fichier JS (hors commentaires et expressions régulières)."""
    o=[];i=0;prev=''
    while i<len(js):
        c=js[i]
        if js[i:i+2]=='/*': i=js.index('*/',i)+2; continue
        if js[i:i+2]=='//': i=js.find('\n',i); continue
        if c=='/' and prev in '(,=:[!&|?{};\n':
            j=i+1;cl=False
            while js[j]!='/' or cl:
                if js[j]=='\\': j+=1
                elif js[j]=='[': cl=True
                elif js[j]==']': cl=False
                j+=1
            i=j+1; prev='/'; continue
        if c in '\'"`':
            j=i+1
            while js[j]!=c: j+=2 if js[j]=='\\' else 1
            o.append((i,j+1,js[i+1:j])); i=j+1; prev=c; continue
        if not c.isspace(): prev=c
        i+=1
    return o
