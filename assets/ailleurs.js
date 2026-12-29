// Les sites où aller voir ailleurs : Personality Database, 16Personalities et Sakinorva. Les mêmes liens dans « Mon portrait » et « Mon voyage ».
import {PDB} from './noms.js?v=782adc7184';
import {compter} from './compteur.js?v=782adc7184';
const FR=document.documentElement.lang==='fr',a=(u,g,t)=>'<a class="sec" target="_blank" rel="noopener" data-ailleurs="'+g+'" href="'+u+'">'+t+'</a>';
/** Les gens et les personnages qui partagent un type. */
export const partagent=t=>'<p>Des célébrités et des personnages typés par les internautes, à prendre avec curiosité et recul. Ces sites n’utilisent pas toujours le même modèle qu’ici.</p>'+
  a('https://www.personality-database.com/profile?personality='+PDB[t],'pdb','Voir sur Personality Database ↗')+a('https://www.16personalities.com/'+(FR?'fr/la-personnalite-'+t.toLowerCase():t.toLowerCase()+'-personality'),'16p','Voir sur 16Personalities ↗');
/** Le test qui note chacune des huit fonctions. */
export const sakinorva=()=>'<p>Le test de Sakinorva mesure le niveau de chacune de tes 8 fonctions. Il est long : 256 questions.</p>'+a('https://sakinorva.net/test/function_bunya'+(FR?'?lang=fr':''),'sakinorva','Faire le test de Sakinorva ↗');
document.addEventListener('click',e=>{const l=e.target.closest('[data-ailleurs]');if(l)compter('lien-'+l.dataset.ailleurs,1)});
