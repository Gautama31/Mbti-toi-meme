// Un bouton de type : le code, et dessous son nom d’après Keirsey.
import {NOMS} from './noms.js?v=94aaddf7cc';
export const nom=t=>NOMS[t];
export const etiquette=t=>'<span class="ty"><b>'+t+'</b><small>'+NOMS[t]+'</small></span>';
