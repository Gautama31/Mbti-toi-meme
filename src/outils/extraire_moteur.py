#!/usr/bin/env python3
"""Recopie le moteur de typage de la V1, mot pour mot, dans js/moteur.js.
Usage : python3 extraire_moteur.py /chemin/src.html"""
import sys, re
from pathlib import Path
L = Path(sys.argv[1]).read_text('utf-8').split('\n')
def pos(debut, d=0):
    for i in range(d, len(L)):
        if L[i].startswith(debut): return i
    raise SystemExit('introuvable : '+debut)
def bloc(a, b, inclus=False):
    i = pos(a); j = pos(b, i+1); return L[i:j+(1 if inclus else 0)]
o = []
o += bloc('const CTX = ', 'const CTXF')
o += bloc('const SW = [', 'const SORT = [')
o += bloc('function perm(', 'const KEY')
o += bloc('const famOf', 'const FAMN') + bloc('const typeOf', 'const PRET')
o += bloc('function prePairs', 'function getScene') + bloc('function getScene', '/* ---------- vues')
o += bloc('const FTXT', 'const STEPN') + bloc('function stats()', 'const MNAME')
o += bloc('const GRIP={', 'window.__ce') + bloc('function ceNext', 'function ceCard')
o += bloc('const CVF=', 'function cvBtn') + bloc('function cvType', 'function cvCard')
txt = '\n'.join(o)
Path(__file__).resolve().parents[1].joinpath('js/moteur.js').write_text(f'''// FICHIER GÉNÉRÉ par outils/extraire_moteur.py : moteur de typage de la V1, recopié sans modification.
// Ne pas modifier à la main. Tout changement de calcul doit être validé par Cyril.
import {{TYPES,pile,famille as famCls}} from './regles.js';
const P=Object.fromEntries(TYPES.map(t=>[t,pile(t)])),T=P;
let st={{}};
export const neuf=()=>({{sw:{{}},si:0,ans:{{}},order:[],cur:null,edit:false,fin:null,draft:null,pre:null,auto:true,cv:null,v:'intro'}});
export const poser=x=>{{st=x}};
{txt}
export {{SW,CTX,CVS,CVF,CVN,CVV,SC,OSC,GSC,AXSC,PREQ,perm,compute,next,label,missing,getScene,prePairs,pairHas,gripKs,typeOf,stats,cvInit,cvInfo,cvScore,ceState,FAMS,ORIENT,ORDS,WIN,MAXQ,PRIOR,CAP,CVW,axOf,axMd,flipJP,fmt}};
''', 'utf-8')
