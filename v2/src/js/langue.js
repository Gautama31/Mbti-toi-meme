// Traduction de l'affichage. Le site pense et enregistre en français ; seul ce qui s'affiche est traduit, phrase par phrase.
const TOK=/(?<![A-Za-zÀ-ÿ])(?:[EI][NS][FT][JP]|[SNFT][ie]|[SNFT]|[ie]|\d+(?:[.,]\d+)?)(?![A-Za-zÀ-ÿ’'])/g;
const LETTRES=/[A-Za-zÀ-ÿ]{2}/,HORS=new Set(['SCRIPT','STYLE','svg','TEXTAREA','NOSCRIPT']),ATTR=['aria-label','placeholder'];
const norme=t=>t.replace(/[\u200b\u2060]/g,'').replace(/[\s\u00a0\u202f]+/g,' ').trim();
/** Clé d'une phrase : codes de fonctions, types et nombres deviennent {0}, {1}… */
export function cle(t){const j=[];return {k:norme(t).replace(TOK,x=>{j.push(x);return '{'+(j.length-1)+'}'}),j}}
export const empreinte=k=>{let a=2166136261,b=5381;for(let i=0;i<k.length;i++){const c=k.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c}return (a>>>0).toString(36)+(b>>>0).toString(36)};
// Numéro de balise en lettres (a, b… z, ba…) : un chiffre serait pris pour un nombre de la phrase.
const num=n=>{let s='';do{s=String.fromCharCode(97+n%26)+s;n=Math.floor(n/26)}while(n);return s},rang=s=>[...s].reduce((n,c)=>n*26+c.charCodeAt(0)-97,0);
const nu=t=>!LETTRES.test(norme(t).replace(TOK,''));
const nuCle=k=>nu(k.replace(/<\/?[xy][a-z]+\/?>|\{\d+\}/g,' '));
/** Une phrase = le contenu d'un élément qui porte du texte en direct. Les balises internes deviennent <x1>…</x1>, ou <x1/> si leur contenu ne change pas ou se traduit à part (data-m). */
export function lire(el){const T=[],f=n=>{let s='';n.childNodes.forEach(c=>{if(c.nodeType===3)s+=c.data;else if(c.nodeType===1){T.push(c);const i='x'+num(T.length-1);s+=HORS.has(c.tagName)||c.tagName==='SELECT'||'tel' in c.dataset||'m' in c.dataset||nu(c.textContent)?'<'+i+'/>':'<'+i+'>'+f(c)+'</'+i+'>'}});return s};return {s:f(el),T}}
const simple=el=>[...el.childNodes].some(c=>c.nodeType===3&&norme(c.data));
/** Appelle fait(élément, attribut ou null, clé) pour chaque phrase. */
export function parcourir(el,fait){
  if(el.nodeType!==1||'tel' in el.dataset)return;
  if(el.tagName==='svg'){if(el.classList.contains('schema')){attrs(el,fait);el.querySelectorAll('text').forEach(t=>{if(!nu(t.textContent))fait(t,null)});el.querySelectorAll('text.r').forEach(couper);el.querySelectorAll('[aria-label]').forEach(c=>attrs(c,fait))}return}
  if(HORS.has(el.tagName))return;
  attrs(el,fait);
  if(simple(el)){el.querySelectorAll('[aria-label],[placeholder]').forEach(c=>{if(!c.closest('svg'))attrs(c,fait)});const plus=[...el.querySelectorAll('[data-m]')].filter(c=>{for(let a=c.parentElement;a!==el;a=a.parentElement)if('m' in a.dataset)return false;return true});fait(el,null);plus.forEach(c=>parcourir(c,fait))}
  else [...el.children].forEach(c=>parcourir(c,fait));
}
/** Nom de place trop long pour sa case, dans le schéma du laboratoire : sur deux lignes. */
function couper(t){const m=t.textContent.split(' ');if(t.children.length||m.length<2||!t.getComputedTextLength||t.getComputedTextLength()<=74)return;
  const x=t.getAttribute('x'),k=Math.ceil(m.length/2);t.replaceChildren(...[m.slice(0,k),m.slice(k)].map((p,i)=>{const s=document.createElementNS('http://www.w3.org/2000/svg','tspan');s.setAttribute('x',x);s.setAttribute('dy',i?9.5:-5);s.textContent=p.join(' ');return s}))}
const attrs=(el,fait)=>{for(const a of ATTR)if(el.hasAttribute(a))fait(el,a);if(el.tagName==='META'&&el.name==='description')fait(el,'content')};
let D={},rate=new Set(),dit=new Set();
export const manques=()=>[...rate];
function trouver(t){
  const {k,j}=cle(t);if(nuCle(k))return null;
  let r=D[empreinte(k)];
  if(r==null&&/^[a-zà-ÿ]/.test(k)){const m=D[empreinte(k[0].toUpperCase()+k.slice(1))];if(m!=null)r=m[0].toLowerCase()+m.slice(1)}
  if(r==null){if(!dit.has(norme(t)))rate.add(k);return null}
  // Pluriel russe : {0|функция|функции|функций}
  r=r.replace(/\{(\d+)\|([^|}]*)\|([^|}]*)\|([^}]*)\}/g,(_,n,a,b,c)=>{const q=+j[n],d=q%10,h=q%100;return d===1&&h!==11?a:d>1&&d<5&&(h<11||h>14)?b:c});
  r=r.replace(/\{(\d+)\}/g,(_,n)=>j[n]==null?'':j[n]);dit.add(norme(r.replace(/<\/?[xy][a-z]+\/?>/g,'')));return r}
/** Traduit un texte simple ; ce qui est entouré de U+2063 se traduit à part. */
export function tr(t){const p=t.split('\u2063');if(p.length<3)return trouver(t)??t;
  const m=p.filter((_,i)=>i%2).map(tr),s=p.map((x,i)=>i%2?'<y'+num((i-1)/2)+'/>':x).join(''),r=nuCle(cle(s).k)?s:trouver(s)??s;return r.replace(/<y([a-z]+)\/>/g,(_,n)=>m[rang(n)])}
function poser(el,T,r){
  const pile=[el];el.replaceChildren();
  r.split(/(<\/?x[a-z]+\/?>)/).forEach(b=>{const m=/^<(\/?)x([a-z]+)(\/?)>$/.exec(b),h=pile[pile.length-1];
    if(!m){if(b)h.append(b);return}
    const c=T[rang(m[2])];if(!c)return;if(m[1]){if(pile.length>1)pile.pop();return}
    h.append(c);if(!m[3]){c.replaceChildren();pile.push(c)}})}
function traduire(el,a){
  if(a){el.setAttribute(a,tr(el.getAttribute(a)));return}
  const {s,T}=lire(el),k=cle(s).k;if(nuCle(k))return;
  const deja=rate.has(k),r=trouver(s);if(r!=null){poser(el,T,r);return}
  // Phrase inconnue d'un bloc : morceau par morceau.
  const morceau=n=>{n.childNodes.forEach(c=>{if(c.nodeType===3){if(!nu(c.data)){const x=trouver(c.data);if(x!=null)c.data=/^\s*/.exec(c.data)[0]+x+/\s*$/.exec(c.data)[0]}}else if(c.nodeType===1&&!('m' in c.dataset)&&!HORS.has(c.tagName)&&!('tel' in c.dataset))morceau(c)})};
  if(T.length){const avant=rate.size;if(!deja)rate.delete(k);morceau(el)}
}
export function traduireDocument(doc,dico){D=dico;rate=new Set();dit=new Set();doc.title=doc.title.split(' · ').map(tr).join(' · ');doc.querySelectorAll('meta[name=description]').forEach(e=>parcourir(e,traduire));parcourir(doc.body,traduire);return manques()}
/** Suit tout ce que les scripts affichent, et le traduit avant que ce soit visible. */
export function suivre(dico){
  D=dico;const init=()=>document.querySelectorAll('[data-init]').forEach(e=>{const n=e.nextElementSibling&&e.nextElementSibling.querySelector('small');if(n&&e.textContent!==[...norme(n.textContent)][0])e.textContent=[...norme(n.textContent)][0]});
  const obs=new MutationObserver(l=>{const v=new Set();
    l.forEach(m=>{if(m.type==='attributes'){v.add(m.target);return}
      const n=m.type==='characterData'?[m.target.parentElement]:[...m.addedNodes].map(x=>x.nodeType===1?x:m.target);
      n.forEach(e=>{if(!e||!e.isConnected)return;while(e.parentElement&&e.parentElement!==document.body&&simple(e.parentElement)&&!('m' in e.dataset))e=e.parentElement;v.add(e)})});
    v.forEach(e=>{if(![...v].some(o=>o!==e&&o.contains(e)))parcourir(e,traduire)});init();obs.takeRecords()});
  init(); // la page elle-même est déjà traduite à la fabrication
  obs.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR});
  window.__manques=manques;window.__tr=tr;
}
