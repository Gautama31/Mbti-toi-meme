// Contre-validation de la V1 : six scènes sur la fonction inférieure du type retenu. Elle alerte, elle ne change jamais seule le type.
import * as M from './moteur.js?v=5c5b9439e2';
import * as L from './labyrinthe.js?v=5c5b9439e2';
import {moment,consigner,lire,retenir} from './voyage.js?v=5c5b9439e2';
import {monterChoix} from './choix-type.js?v=5c5b9439e2';
const el=document.getElementById('contre'),B=el.dataset.base;let st=L.charger();
const ins=x=>x.replace(/ ([?!:;»])/g,'\u00a0$1').replace(/« /g,'«\u00a0');
function vue(){
  const t=lire().type;
  if(!t){el.innerHTML='<p class="lead">Elle met un type à l’épreuve : il en faut un.</p><div id="ct"></div><a class="sec" href="'+B+'test/">Trouver mon type avec le test</a>';monterChoix(document.getElementById('ct'),vue);return}
  const c=M.cvInit(t),I=M.cvInfo(t);L.garder();
  if(c.i<M.CVS.length){
    const s=M.CVS[c.i],o=[['C',s.o[I.ic]],['A',s.o[I.ia]]],neu=['both','none','dep'].concat(s.f==='B'?['early']:[]);
    el.innerHTML=(c.i?'':'<p class="lead">Six scènes, environ deux minutes, pour vérifier que '+t+' tient la route. Le test regarde ce qui te coûte le plus.</p>')+
    '<div class="avance"><div class="ligne"><b>'+M.CVF[s.f]+'</b><span>'+(c.i+1)+' / 6</span></div><div class="jauge"><i style="width:'+c.i/6*100+'%"></i></div></div><h2>'+ins(s.title)+'</h2><p class="scene">'+ins(s.text)+'</p>'+
    '<div class="rep">'+M.perm(2,s.id+t).map(k=>o[k]).map(([v,x])=>'<button class="choixr n" data-a="rep" data-v="'+v+'" aria-pressed="'+(c.a[s.id]===v)+'"><span>'+ins(x)+'</span></button>').join('')+'</div>'+
    '<div class="chips">'+neu.map(v=>'<button class="chip" data-a="rep" data-v="'+v+'" aria-pressed="'+(c.a[s.id]===v)+'">'+ins(M.CVN[v])+'</button>').join('')+'</div>'+
    (s.f==='C'?'<p class="small">Sous stress, on peut réagir de bien des façons, et pour bien d’autres raisons. Si rien ne te ressemble, dis-le : c’est une information utile.</p>':s.f==='B'?'<p class="small">Si tu es jeune, ou si rien de tel ne s’est ouvert avec l’âge, choisis « Non applicable ».</p>':'')+
    (c.i?'<button class="link" data-a="prec">← Scène précédente</button>':'');return}
  const r=M.cvScore(c),ok=r.verdict==='ok',tn=r.verdict==='tension',h=M.compute(),reste=st.order.length&&L.resultat(h)&&new Set([L.resultat(h),M.typeOf(h.lo,h.hi)]).has(t)&&L.suivant(h);
  el.innerHTML='<div class="card"><h2>'+(ok?t+' est conforté':tn?'Une tension à regarder':'Pas de signal net')+'</h2><p>'+
   (ok?'Tes réponses désignent '+I.ic+' comme ta fonction inférieure, celle que prévoit '+t+' : le terrain qui te coûte et qui déborde sous stress.':tn?'Tes réponses ressemblent davantage à l’inférieure d’un '+I.alt+' ('+I.ia+'). Ça ne change pas ton type à lui seul : relis l’ordre de tes deux premières fonctions. Laquelle vient vraiment en premier ?':'Tes réponses ne départagent pas nettement '+I.ic+' et '+I.ia+'. Ce n’est pas un échec : l’inférieure est la fonction qu’on observe le moins bien chez soi. Ton choix reste '+t+'.')+'</p>'+
   '<table><thead><tr><th scope="col">Facette</th><th scope="col">'+I.ic+' ('+t+')</th><th scope="col">'+I.ia+' ('+I.alt+')</th></tr></thead><tbody>'+['A','B','C'].map(f=>'<tr><th scope="row">'+M.CVF[f]+'</th><td>'+r.F[f][0]+'</td><td>'+r.F[f][1]+'</td></tr>').join('')+'</tbody></table><p class="small">Les réponses neutres ne comptent pas.</p></div>'+
   '<div class="actions">'+(tn&&reste?'<a class="cta" href="'+B+'test/#scenes">Rejouer deux scènes pour trancher</a>':'<a class="cta" href="'+B+'portrait/">Voir mon portrait</a>')+(tn?'<button class="sec" data-a="alt" data-v="'+I.alt+'">Prendre plutôt '+I.alt+'</button>':'')+'</div><button class="link" data-a="refaire">Refaire la contre-validation</button>';
}
el.addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b)return;const a=b.dataset.a,c=st.cv;
  if(a==='rep'){if(!c.i)consigner('Contre-validation : première scène');c.a[M.CVS[c.i].id]=b.dataset.v;c.i++;if(c.i>=M.CVS.length){c.at=st.order.length;c.le=moment();consigner('Contre-validation terminée')}}
  if(a==='prec')c.i--;if(a==='refaire'){c.a={};c.i=0}
  if(a==='alt')retenir(b.dataset.v,'choisi');
  vue();el.scrollIntoView({block:'start'})});
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
vue();
