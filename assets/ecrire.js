// « Ton avis m'intéresse » : le lien pour écrire à l'auteur, dans Mon voyage et au bas du portrait.
// L'adresse est assemblée ici, pour ne pas être lue telle quelle par les robots. L'objet du message porte le type, rien d'autre.
import {compter} from './compteur.js?v=122b888a50';
const A=['mbtitoimeme','gmail.com'].join('@');
const lien=t=>'mailto:'+A+'?subject='+encodeURIComponent('MBTI Toi-même'+(t?' · '+t:''));
const bas=t=>'<a class="sec" data-ecrire href="'+lien(t)+'">Donner mon avis</a><p class="small adresse" data-tel dir="ltr">'+A+'</p>';
export const avis=t=>'<div class="card" id="avis"><h2>Ton avis m’intéresse</h2><p>Qu’est-ce qui t’a parlé, qu’est-ce qui sonne faux, qu’est-ce qui manque ? Écris-moi, même deux lignes. C’est comme ça que le site s’améliore : la partie sur le travail est née d’un commentaire.</p><p>Je lis tout.</p>'+bas(t)+'</div>';
export const avisPortrait=t=>'<section class="card" id="avis"><h2>Ce portrait te ressemble, ou pas du tout ?</h2><p>Dis-moi ce qui sonne juste et ce qui sonne faux, même en deux lignes. Je lis tout.</p>'+bas(t)+'</section>';
document.addEventListener('click',e=>{if(e.target.closest('[data-ecrire]'))compter('ecrire',1)});
