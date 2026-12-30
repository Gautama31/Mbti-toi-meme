// Un bouton de type : le code, et dessous son nom d’après Keirsey.
import {NOMS} from './noms.js?v=a662373419';
export const nom=t=>NOMS[t];
export const etiquette=t=>'<span class="ty"><b>'+t+'</b><small>'+NOMS[t]+'</small></span>';
