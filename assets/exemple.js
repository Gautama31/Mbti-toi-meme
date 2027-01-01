// Pages « Les 8 positions » et « Les quatre lettres » : on déroule un type en exemple, sans toucher au type enregistré.
import {pile,famille} from './regles.js?v=7d3169f38b';
import {F,titreF,mot} from './signes-ui.js?v=7d3169f38b';
import {lire} from './voyage.js?v=7d3169f38b';
const N=JSON.parse(document.getElementById('noms').textContent),sel=document.getElementById('ex-type'),lab=document.getElementById('ex-labo'),dec=document.getElementById('decode');
const pl=document.getElementById('places'),M=pl&&JSON.parse(pl.textContent),vx=document.getElementById('voix'),V=vx&&JSON.parse(vx.textContent);
const moi=lire().type;if(moi)sel.value=moi;
const rang=t=>'<div class="pilette">'+pile(t).slice(0,4).map(f=>F(f)).join('<span aria-hidden="true">›</span>')+'</div>';
function decoder(t){
  const [a,b]=pile(t),per=famille(a)==='p'?a:b,jug=per===a?b:a,J=t[3]==='J',dehors=J?jug:per,dedans=J?per:jug;
  const n=f=>mot((famille(f)==="p"?(f[0]==="N"?"l’":"la "):"le ")+N[f])+' ('+F(f)+')';
  return '<ol class="decodeur"><li><b>'+t[1]+' et '+t[2]+'</b> : ses deux premières fonctions sont '+mot(({S:'la Sensation',N:'l’iNtuition'})[t[1]])+' et '+mot(({T:'le Thinking',F:'le Feeling'})[t[2]])+'.</li>'+
  '<li><b>'+t[3]+'</b> : c’est '+mot(J?'le jugement':'la perception')+' qui se tourne vers le dehors, donc '+n(dehors)+'. L’autre se tourne vers le dedans : '+n(dedans)+'.</li>'+
  '<li><b>'+t[0]+'</b> : la principale est celle qui va vers '+mot(t[0]==='E'?'le dehors':'le dedans')+'. C’est '+F(a)+', et '+F(b)+' vient l’aider.</li>'+
  '<li>Les deux suivantes sont leurs miroirs :'+rang(t)+'</li></ol>';
}
function rendre(){const t=sel.value,p=pile(t);
  document.querySelectorAll('[data-pos]').forEach(e=>{const f=p[+e.dataset.pos];e.innerHTML='<span class="small">Chez '+t+(t===moi?', ton type':'')+'</span>'+titreF(f,N[f])+(M&&M[f][+e.dataset.pos]?'<span class="mani">'+M[f][+e.dataset.pos].replace(/ ([?!:;»])/g,'\u00a0$1')+'</span>':'')});
  // La phrase dépend de la fonction ET de sa place : elle change avec le type choisi.
  if(V)document.querySelectorAll('[data-voix]').forEach(e=>{const i=+e.dataset.voix;e.innerHTML='<span class="small">À cette place :</span><span class="qj">'+V[p[i]][i].replace(/« /g,'«\u00a0').replace(/ ([?!:;»])/g,'\u00a0$1')+'</span>'});
  if(dec)dec.innerHTML=decoder(t);
  lab.href=lab.href.split('?')[0]+'?type='+t}
document.querySelectorAll('[data-pile]').forEach(e=>e.innerHTML='<b>'+e.dataset.pile+'</b>'+rang(e.dataset.pile));
sel.addEventListener('change',rendre);rendre();
