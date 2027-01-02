// Un bouton de type : le code, et dessous son nom d’après Keirsey.
import {NOMS} from './noms.js?v=3dbf62a2ac';
import {OBJETS} from './objets.js?v=3dbf62a2ac';
export const nom=t=>NOMS[t];
/** L'objet du type, en décor : il n'apporte pas d'information, les lecteurs d'écran le passent. */
export const objet=(t,c='')=>'<svg class="objet '+c+'" viewBox="0 0 48 48" aria-hidden="true">'+OBJETS[t]+'</svg>';
export const etiquette=t=>'<span class="ty"><b>'+t+'</b><small>'+NOMS[t]+'</small></span>';
