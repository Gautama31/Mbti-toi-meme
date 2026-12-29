// Le conte : chapitres lus et petits jeux, gardés sur cet appareil.
import {lireConte,lireJeu,ecrireConte,moment,consigner} from './voyage.js?v=bc230b94f1';
const D=lireConte(),ch=document.querySelector('[data-chapitre]').dataset.chapitre;
if(!D.lus.includes(ch)){D.lus.push(ch);D.le=moment();consigner('Conte : « '+document.querySelector('h1').textContent+' » ouvert')}ecrireConte(D);
document.querySelectorAll('.cps a').forEach(a=>{if(D.lus.includes(a.dataset.c))a.classList.add('lu')});
// Les mêmes questions existent dans le jeu débutant : une réponse donnée là-bas se voit ici.
const J=(lireJeu('debutant')||{}),duJeu=id=>D.rep[id]||(D.oubli||{})[id]||(J.conte||{})[id]?null:(J.rep||{})[id]||null;
const montrer=q=>{
  const jeu=duJeu(q.dataset.q),v=D.rep[q.dataset.q]||jeu,deja=q.querySelector('.deja');deja.hidden=!jeu;
  const ok=v===q.dataset.r,z=q.querySelector('.fb');
  q.querySelectorAll('[data-v]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.v===v);b.classList.toggle('juste',v===b.dataset.v&&ok);b.classList.toggle('faux',v===b.dataset.v&&!ok)});
  q.classList.toggle('trouve',ok);
  z.hidden=!v;if(v)z.innerHTML=ok?'<b>Oui.</b> '+q.dataset.x:'<b>Pas tout à fait.</b> Regarde bien, puis touche l’autre réponse.';
};
document.querySelectorAll('.mini').forEach(q=>{montrer(q);q.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;D.rep[q.dataset.q]=b.dataset.v;(D.prem=D.prem||{})[q.dataset.q]=D.prem[q.dataset.q]||J.rep&&!(J.conte||{})[q.dataset.q]&&J.rep[q.dataset.q]||b.dataset.v;D.le=moment();const fini=[...document.querySelectorAll('.mini')].every(z=>D.rep[z.dataset.q]);ecrireConte(D);montrer(q);if(fini&&!(D.faits||[]).includes(ch)){(D.faits=D.faits||[]).push(ch);ecrireConte(D);consigner('Conte : « '+document.querySelector('h1').textContent+' », toutes les questions répondues')}})});
const rz=document.getElementById('rz');
if(rz)rz.addEventListener('click',()=>{document.querySelectorAll('.mini').forEach(q=>{delete D.rep[q.dataset.q];if(D.prem)delete D.prem[q.dataset.q];(D.oubli=D.oubli||{})[q.dataset.q]=1;montrer(q)});ecrireConte(D)});
