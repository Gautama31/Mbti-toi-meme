// Présent sur toutes les pages : pastilles de langue, bouton de reprise, Mon voyage.
import {consigner,lire,effacer,lireJeu,lireTest,lireConte} from './voyage.js?v=efd22583dc';
import {monterChoix} from './choix-type.js?v=efd22583dc';
const $=s=>document.querySelector(s);
const note=$('#note-langue');let t;
document.querySelectorAll('.lch[data-l]').forEach(b=>b.addEventListener('click',()=>{
  if(b.dataset.l==='fr')return;
  note.textContent='La V2 commence en français. '+b.dataset.n+' arrivera plus tard.';note.hidden=false;
  clearTimeout(t);t=setTimeout(()=>{note.hidden=true},3500);
}));
const rep=$('#reprise');
if(rep){const s=lire(),x=s.type||s.labo;if(x){rep.hidden=false;rep.textContent='Reprendre au laboratoire : '+x;rep.href+='?type='+x}}
document.querySelectorAll('.fonctions details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)consigner('Fiche de fonction lue : '+d.id)}));
const mt=$('#mon-type');
// Page « Se découvrir » : chaque carte dit où on en est et sur quel type elle porte.
const etats=()=>{const s=lire(),t=lireTest(),n=t?t.order.length:0,cv=t&&t.cv&&t.cv.i>=6&&t.cv.t===s.type;
  const E={test:s.test?'Dernier résultat : '+s.test:n?'En cours, '+n+(n>1?' scènes jouées':' scène jouée'):'',portrait:s.type?'Rempli avec '+s.type:'Choisis un type ou fais le test',contre:s.type?(cv?'Faite pour ':'À faire pour ')+s.type:'Choisis un type ou fais le test'};
  document.querySelectorAll('[data-etat]').forEach(e=>{e.textContent=E[e.dataset.etat]||''})};
if(mt){monterChoix(mt,etats);etats()}
const mv=$('#mon-voyage');
if(mv){
  mv.innerHTML='<div id="mv-type"></div><div id="mv-reste" class="pilev"></div>';
  const reste=$('#mv-reste');
  const vue=()=>{
    const s=lire(),j=lireJeu('debutant'),t=lireTest();
    let h='<div class="card"><div class="ligne"><b>Types observés au laboratoire</b><b>'+s.vus.length+' / 16</b></div><div class="jauge" role="img" aria-label="'+s.vus.length+' types observés sur 16"><i style="width:'+s.vus.length/16*100+'%"></i></div>'+(s.vus.length?'<p class="small">'+s.vus.join(' · ')+'</p>':'')+'<a class="sec" href="'+mv.dataset.lab+'">Ouvrir le laboratoire</a></div>';
    const j2=lireJeu('intermediaire'),j3=lireJeu('confirme'),nb=x=>Number.isInteger(x)?x:0;
    const lus=lireConte().lus.length;h+='<div class="card"><div class="ligne"><b>Le conte</b><b>'+lus+' / 6</b></div><a class="sec" href="'+mv.dataset.conte+'">'+(lus&&lus<6?'Reprendre le conte':'Lire le conte')+'</a></div>';
    h+='<div class="card"><h2>Mes jeux</h2>'+[['Débutant',j?j.fini?nb(j.meilleur)+' / '+(nb(j.sur)||16):'Commencé':'À découvrir'],['Intermédiaire',j2?j2.fini?nb(j2.meilleur)+' / 32':'Commencé':'À découvrir'],['Confirmé',j3&&Array.isArray(j3.trouves)?j3.trouves.length+' types sur 16':'À découvrir']].map(([n,x])=>'<div class="ligne"><span>'+n+'</span><b>'+x+'</b></div>').join('')+'<a class="sec" href="'+mv.dataset.jeu+'">Jouer</a></div>';
    if(s.type||s.vus.length||j||j2||j3||t||lus)h+='<button class="link" data-a="effacer">Effacer mon voyage</button>';
    reste.innerHTML=h;
  };
  const monter=()=>monterChoix($('#mv-type'),vue);
  reste.addEventListener('click',e=>{const b=e.target.closest('[data-a=effacer]');if(!b)return;
    if(!b.dataset.sur){b.dataset.sur=1;b.textContent='Toucher encore pour tout effacer (V2 seulement)';return}
    effacer();location.reload()});
  monter();vue();
  const dos=$('#dossier');if(dos){$('#mv-type').after(dos);if(location.hash==='#dossier')dos.scrollIntoView()}
}
