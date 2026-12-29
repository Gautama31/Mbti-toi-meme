#!/usr/bin/env python3
"""Refait le calcul du moteur à partir du SEUL texte d'un dossier (réponses 8, codage 9, règles R1 à R15), sans lire le code du site."""
import re
AUT={'S':'N','N':'S','F':'T','T':'F'}; inv=lambda f:f[0]+('i' if f[1]=='e' else 'e')
def opp(f): return AUT[f[0]]+('i' if f[1]=='e' else 'e')
def typ(a,b):
    p,j=(a,b) if a[0] in 'SN' else (b,a); return ('E' if a[1]=='e' else 'I')+p[0]+j[0]+('J' if j[1]=='e' else 'P')
def reconstruire(md):
    sec=lambda a,b: md.split('\n### '+a)[1].split('\n### '+b)[0] if '\n### '+a in md else ''
    code=dict(re.findall(r'^- (W\d\d) → (\w+)',md,re.M)); rep={w:r for w,r in re.findall(r'^- \*\*(W\d\d)\*\* « .* » → (.*)$',md,re.M)}
    phr={}
    for w,c in code.items(): phr.setdefault(c,[]).append(rep[w])
    lis=lambda t:[x.strip() for x in t.split(',')]
    r4=re.search(r'\*\*R4.*',md)[0]; SN=lis(re.search(r'S/N : (.*?)\.',r4)[1]); FT=lis(re.search(r'F/T : (.*?)\.',r4)[1]); ORD=lis(re.search(r'Ordre : (.*?)\.',r4)[1])
    ATT={m:lis(l) for m,l in re.findall(r'(\w) = ([^;.]*)',re.search(r'Attitude : (.*?)\. Ordre',r4)[1])}
    opt={a:b for a,b in re.findall(r'`(Q\d+\.\w)` = (?:[xg]:)?([\w-]+)',sec('9.2','9.3'))}
    ids=re.findall(r'^- \*\*S\d+ · (\w+)\*\*',sec('9.2','9.3'),re.M); blocs=re.split(r'\n#### S\d+ · ',sec('8.2','8.3'))[1:]
    sc=[(i,[opt[o] for o in re.findall(r'- \[x\] `(Q\d+\.\w)`',b)],{opt[o] for o in re.findall(r'- \[.\] `(Q\d+\.\w)`',b)}) for i,b in zip(ids,blocs)]
    assert len(ids)==len(blocs)
    rang={i:k for k,(i,_,_) in enumerate(sc)}; tout=lambda c,v:bool(phr.get(c)) and all(x==v for x in phr[c])
    def avance(a,b): return (1,0) if tout(a,'C’est moi') and tout(b,'Pas moi') else (0,1) if tout(b,'C’est moi') and tout(a,'Pas moi') else (0,0)
    def question(l,a,b,pa=0,pb=0,cote=lambda k:k,paire=None):
        va,vb,j=pa,pb,0
        for i,sel,prop in sc:
            if i not in l or (paire and prop!=paire): continue
            j+=1
            for k in sel: va+=(cote(k)==a)/len(sel); vb+=(cote(k)==b)/len(sel)
        e,m=abs(va-vb),max(va,vb); g=a if va>vb else b; reste=j<len(l)
        ok=(m>=3 and e>=2) or m>=4 or (va+vb>=6 and e>=1)
        return dict(a=a,b=b,va=va,vb=vb,w=g if ok or (not reste and va!=vb) else None if reste else '=',reste=reste,e=e)
    # contre-validation
    cv=None; t9=sec('9.3','9.4'); m=re.search(r'type testé \((\w\w)\) ; A = inférieure de son type voisin \((\w\w)\)',t9); fin=re.search(r'terminée après (\d+) scène',md)
    if m and fin:
        C=len(re.findall(r'choisie : C',t9)); A=len(re.findall(r'choisie : A',t9)); cv=dict(dom=opp(m[1]),autre=opp(m[2]),tension=A>=3 and A-C>=2,at=int(fin[1]))
    def calcul(bloc):
        moi=lambda c:sum(x=='C’est moi' for x in phr.get(c,[]))
        sn=question(SN,'S','N',*avance('S','N'),cote=lambda k:k[0]); ft=question(FT,'F','T',*avance('F','T'),cote=lambda k:k[0])
        if bloc.get('P',9)<2 and sn['reste']: sn['w']=None
        if bloc.get('J',9)<2 and ft['reste']: ft['w']=None
        if sn['w']=='=': sn['w']='N' if moi('N')>moi('S') else 'S'
        if ft['w']=='=': ft['w']='T' if moi('T')>moi('F') else 'F'
        if not(sn['w'] and ft['w']): return dict(step=1)
        P,J=sn['w'],ft['w']; op=question(ATT[P],P+'i',P+'e',*avance(P+'i',P+'e')); oj=question(ATT[J],J+'i',J+'e',*avance(J+'i',J+'e'))
        if bloc.get('P',9)<2 and not sn['reste'] and op['reste']: op['w']=None
        if bloc.get('J',9)<2 and not ft['reste'] and oj['reste']: oj['w']=None
        if op['w']=='=': op['w']=P+('e' if oj['w'][1]=='i' else 'i') if oj['w'] not in(None,'=') else P+'i'
        if oj['w']=='=': oj['w']=J+(('e' if op['w'][1]=='i' else 'i') if op['w'] else 'e')
        if not(op['w'] and oj['w']): return dict(step=2)
        f1,f2=op['w'],oj['w']
        if f1[1]==f2[1]:
            c=[(op['e'],inv(f1),f2),(oj['e'],f1,inv(f2)),(ft['e']+.25,f1,AUT[J]+inv(f2)[1]),(sn['e']+.25,AUT[P]+inv(f1)[1],f2)]; _,f1,f2=min(c,key=lambda x:x[0])
        g1=(sn['e']+op['e']); g2=(ft['e']+oj['e']); a1,a2=(1,0) if g1>g2+.5 else (0,1) if g2>g1+.5 else (0,0)
        o=question(ORD,f1,f2,a1,a2,paire={f1,f2})
        if cv and cv['tension'] and {cv['dom'],cv['autre']}=={f1,f2} and o['w']==cv['dom']:
            o=question(ORD,f1,f2,a1+2*(cv['autre']==f1),a2+2*(cv['autre']==f2),paire={f1,f2})
            if sum(i in ORD and pr=={f1,f2} and k>=cv['at'] for k,(i,_,pr) in enumerate(sc))<2 and o['reste']: o['w']=None
        if o['w']=='=': o['w']=f1 if max(sn['va'],sn['vb'])>=max(ft['va'],ft['vb']) else f2
        tete=o['w'] or (f1 if o['va']>=o['vb'] else f2); return dict(step=4 if o['w'] else 3,hi=tete,lo=f2 if tete==f1 else f1,f1=f1,f2=f2,P=P,J=J)
    h=calcul({})
    if h['step']>=3:
        bloc={}
        for fam,l,f,pool in(('P',('x1','x3'),h['f1'],SN+ATT[h['P']]),('J',('x2','x4'),h['f2'],FT+ATT[h['J']])):
            x=[(rang[i],s[0]) for i,s,_ in sc if i in l and len(s)==1]
            if x and all(f not in a.split('-') for _,a in x): bloc[fam]=sum(rang[i]>max(k for k,_ in x) for i in pool if i in rang)
        if bloc: h=calcul(bloc)
    return h['step'],h.get('hi'),h.get('lo')
