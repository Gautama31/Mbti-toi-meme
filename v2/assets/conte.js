// Le conte : chapitres lus et petits jeux, gardés sur cet appareil.
import {lireConte,ecrireConte,moment,consigner} from './voyage.js?v=efd22583dc';
const D=lireConte(),ch=document.querySelector('[data-chapitre]').dataset.chapitre;
if(!D.lus.includes(ch)){D.lus.push(ch);D.le=moment();consigner('Conte : « '+document.querySelector('h1').textContent+' » ouvert')}ecrireConte(D);
document.querySelectorAll('.cps a').forEach(a=>{if(D.lus.includes(a.dataset.c))a.classList.add('lu')});
const montrer=q=>{
  const v=D.rep[q.dataset.q],ok=v===q.dataset.r,z=q.querySelector('.fb');
  q.querySelectorAll('[data-v]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.v===v);b.classList.toggle('juste',v===b.dataset.v&&ok);b.classList.toggle('faux',v===b.dataset.v&&!ok)});
  q.classList.toggle('trouve',ok);
  z.hidden=!v;if(v)z.innerHTML=ok?'<b>Oui.</b> '+q.dataset.x:'<b>Pas tout à fait.</b> Regarde bien, puis touche l’autre réponse.';
};
document.querySelectorAll('.mini').forEach(q=>{montrer(q);q.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;D.rep[q.dataset.q]=b.dataset.v;D.le=moment();ecrireConte(D);montrer(q)})});
const rz=document.getElementById('rz');
if(rz)rz.addEventListener('click',()=>{document.querySelectorAll('.mini').forEach(q=>{delete D.rep[q.dataset.q];montrer(q)});ecrireConte(D)});
