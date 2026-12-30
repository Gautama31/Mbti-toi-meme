// « Et au travail ? » : la même partie dans Mon portrait (on parle à la personne) et au laboratoire (on se met dans la peau d'un type).
import {pile} from './regles.js?v=a83b1bf95b';
import {F,signer,mot} from './signes-ui.js?v=a83b1bf95b';
import {etiquette} from './types-ui.js?v=a83b1bf95b';
const ins=x=>signer(x.replace(/ ([?!:;»])/g,'\u00a0$1').replace(/« /g,'«\u00a0')),liste=l=>'<ul>'+l.map(z=>'<li>'+ins(z)+'</li>').join('')+'</ul>';
const prof=(W,t)=>'<p>'+W.exemple.replace('{t}',t)+'</p><p class="exprof">'+W.types[t].prof+'</p>';
/** Ce qui porte, ce qui coûte, des métiers, le même métier vu par chaque type et, dans le portrait, quatre questions. */
export function travail(W,t,portrait,moi=portrait){
  const x=W.types[t];
  return '<p>'+W.intro+'</p>'+(moi?'':'<p class="court">Imagine-toi dans la peau d’un '+t+'.</p>')+'<h3>Ce qui te porte</h3>'+liste(x.porte)+'<h3>Ce qui te coûte, à la longue</h3>'+liste(x.coute)+'<h3>Des métiers souvent plus naturels</h3><dl class="mur metiers">'+x.metiers.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+ins(b)+'</dd></div>').join('')+'</dl>'+
   '<h3>'+(moi?'Le même métier, à ta façon':'Le même métier, à sa façon')+'</h3><div id="prof">'+prof(W,t)+'</div><button class="sec" data-w="comparer" aria-expanded="false">Voir comment un autre type l’exercerait</button><div class="grille types" id="autres" hidden>'+Object.keys(W.types).map(z=>'<button data-w="prof" data-v="'+z+'" aria-pressed="'+(z===t)+'">'+etiquette(z)+'</button>').join('')+'</div>'+
   (portrait?'<h3>Et dans ton travail actuel ?</h3><dl class="mur questions">'+x.questions.map(([a,b],i)=>{const f=pile(t)[[0,1,3][i]];return '<div><dt>'+(f?F(f)+' ':'')+mot(ins(a))+'</dt><dd>'+ins(b)+'</dd>'+(i===2?'<dd class="small">'+W.grandir+'</dd>':'')+'</div>'}).join('')+'</dl><p>'+W.conclusion+'</p>':'')+'<p class="small">'+W.note+'</p>';
}
/** Le bouton qui déplie les seize types, et le texte de l'enseignant qui change. */
export function ecouterTravail(el,W){
  el.addEventListener('click',e=>{
    const c=e.target.closest('[data-w=comparer]'),q=e.target.closest('[data-w=prof]');
    if(c){const g=document.getElementById('autres');g.hidden=!g.hidden;c.setAttribute('aria-expanded',!g.hidden)}
    if(q){const z=document.getElementById('prof');z.innerHTML=prof(W,q.dataset.v);el.querySelectorAll('[data-w=prof]').forEach(b=>b.setAttribute('aria-pressed',b===q));z.scrollIntoView({block:'nearest'})}
  });
}
/** Les deux encarts d'une fonction à sa place, les mêmes au laboratoire et dans le portrait : jeune / mûrie en lumière, non apprivoisée / apprivoisée en ombre. */
export function encarts(R,f,i){const D=R.fonctions[f],A=R.apprivoiser,o=i>3&&D.ombre[i-4],q=(n,x)=>'<div><dt>'+n+'</dt><dd>'+ins(x)+'</dd></div>';
  return '<dl class="mur">'+(o?q(A.subie,o.subie)+q(A.outil,o.outil):q('Quand elle est encore jeune',D.places[i].jeune)+q('Quand elle a mûri',D.places[i].mur))+'</dl>'}
