// Page Jouer : « Et l'auteur, c'est quoi son type ? » Les essais restent sur l'appareil, avec les autres jeux.
import {TYPES} from './regles.js?v=d6a7e6d849';
import {etiquette} from './types-ui.js?v=d6a7e6d849';
import {signer} from './signes-ui.js?v=d6a7e6d849';
import {compter} from './compteur.js?v=d6a7e6d849';
import {lireAuteur,ecrireJeu,bilanAuteur} from './voyage.js?v=d6a7e6d849';
const D=JSON.parse(document.getElementById('auteur-donnees').textContent),el=document.getElementById('auteur-jeu');
const ins=x=>signer(x.replace(/ ([?!:;])/g,'\u00a0$1'));
let dernier=null;
function rendre(){
  const A=lireAuteur(),t=A.trouve?D.reponse:dernier||A.essais[A.essais.length-1];
  el.innerHTML='<div class="grille types">'+TYPES.slice().sort().map(z=>{const e=A.essais.includes(z),b=e&&z===D.reponse;return '<button data-v="'+z+'" class="'+(b?'bon':e?'rate':'')+'"'+(A.trouve||e?' disabled':'')+'>'+etiquette(z)+'</button>'}).join('')+'</div>'+
   '<div role="status" id="auteur-mot">'+(t?'<div class="retour '+(A.trouve?'oui':'non')+'"><b>'+(A.trouve?'Démasqué !':t)+'</b><p>'+ins(D.phrases[t])+'</p>'+(A.trouve?'<p class="small">'+bilanAuteur(A)+'</p>':'')+'</div>':'')+'</div>'+(A.essais.length?'<button class="link" data-a="zero">Réinitialiser le jeu</button>':'');
}
// Remettre à zéro efface les essais ici et dans Mon voyage. « compte » reste, pour que la même personne ne soit pas comptée deux fois dans les visites.
el.addEventListener('click',e=>{if(!e.target.closest('[data-a=zero]'))return;ecrireJeu('auteur',{essais:[],trouve:false,compte:lireAuteur().compte});dernier=null;rendre();el.querySelector('button').focus({preventScroll:true});document.getElementById('auteur').scrollIntoView({block:'nearest'})});
el.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b||b.disabled)return;
  const A=lireAuteur(),t=b.dataset.v;if(A.trouve||A.essais.includes(t))return;
  if(!A.compte&&!A.essais.length)compter('auteur-premier-'+t);
  A.essais.push(t);A.trouve=t===D.reponse;if(A.trouve&&A.compte<2)compter('auteur-demasque');
  A.compte=A.trouve?2:A.compte||1;
  ecrireJeu('auteur',A);dernier=t;rendre();
  const m=document.getElementById('auteur-mot');m.tabIndex=-1;m.focus({preventScroll:true});m.scrollIntoView({block:'nearest'});
});
rendre();
if(location.hash==='#auteur')document.getElementById('auteur').scrollIntoView();
