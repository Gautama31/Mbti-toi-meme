// Une fonction nommée porte toujours son icône et sa couleur.
import {SIGNES} from './signes.js?v=2482048cec';
import {famille} from './regles.js?v=2482048cec';
export const sig=(f,z=18)=>'<svg class="sg" viewBox="0 0 48 48" width="'+z+'" height="'+z+'" aria-hidden="true">'+SIGNES[f]+'</svg>';
export const F=(f,z=17)=>'<b class="fn '+famille(f)+'">'+sig(f,z)+f+'</b>';
/** Dans un texte : « (Ni) » et « on l’appelle Si ». Jamais « Si » ou « Se » seuls, qui sont aussi des mots français. */
export const signer=t=>t.replace(/\((Ne|Ni|Se|Si|Fe|Fi|Te|Ti)\)/g,(_,f)=>'<span class="nw">('+F(f)+')</span>').replace(/(appelle )(Ne|Ni|Se|Si|Fe|Fi|Te|Ti)\b/g,(_,a,f)=>a+F(f));
/** Bandeau de révélation : icône, code et nom complet. */
export const titreF=(f,nom)=>'<span class="revf '+famille(f)+'">'+sig(f,34)+'<b>'+f+'</b><span>'+nom+'</span></span>';

/** Un morceau de texte glissé dans une phrase : il se traduit à part, et la phrase garde son ordre dans chaque langue. motA : pareil, dans un attribut. */
export const mot=x=>'<span data-m>'+x+'</span>';
export const motA=x=>'\u2063'+x+'\u2063';
