// « Ton avis m'intéresse » : le lien pour écrire à l'auteur, dans Mon voyage et au bas du portrait.
// L'adresse est assemblée ici, pour ne pas être lue telle quelle par les robots. L'objet du message est en anglais pour tout le monde et porte le type, rien d'autre ; chacun écrit ensuite dans sa langue.
import {compter} from './compteur.js?v=31d6077480';
const A=['mbtitoimeme','gmail.com'].join('@');
const lien=o=>'mailto:'+A+'?subject='+encodeURIComponent(o);
const bas=o=>'<a class="sec" data-ecrire href="'+lien(o)+'">Donner mon avis</a><p class="small adresse" data-tel dir="ltr">'+A+'</p>';
export const avis=t=>'<div class="card" id="avis"><h2>Ton avis m’intéresse</h2><p>Qu’est-ce qui t’a parlé, qu’est-ce qui sonne faux, qu’est-ce qui manque ? Écris-moi, même deux lignes. C’est comme ça que le site s’améliore : la rubrique « Et au travail ? » est née d’un commentaire.</p><p>Je lis tout.</p>'+bas('Feedback on MBTI Toi-même'+(t?' ('+t+')':''))+'</div>';
export const avisPortrait=t=>'<section class="card" id="avis"><h2>Ce portrait te ressemble, ou pas du tout ?</h2><p>Dis-moi ce qui sonne juste et ce qui sonne faux, même en deux lignes. Je lis tout.</p>'+bas('My '+t+' portrait')+'</section>';
document.addEventListener('click',e=>{if(e.target.closest('[data-ecrire]'))compter('ecrire',1)});
