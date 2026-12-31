// État du test et enchaînement des scènes, autour du moteur de la V1 (moteur.js, inchangé).
import * as M from './moteur.js?v=34075d644e';
import {compter} from './compteur.js?v=34075d644e';
import {moment,consigner,lire,ecrire,retenir,lireTest,ecrireTest} from './voyage.js?v=34075d644e';
export let st;
export function charger(){st=Object.assign(M.neuf(),lireTest()||{});M.poser(st);return st}
export function garder(){ecrireTest(st)}
export function vider(){const auto=st.auto;st=Object.assign(M.neuf(),{auto});M.poser(st);ecrire({test:null});consigner('Test : réponses effacées par la personne');garder()}
/** Le moteur V1 retourne la contre-validation en la lisant : on la remet en place, pour qu'un même calcul donne toujours la même réponse. */
export function suivant(h){const cv=st.cv?JSON.stringify(st.cv):null,n=M.next(h);if(cv)st.cv=JSON.parse(cv);return n}
export const resultat=h=>h.step>=3&&h.hi&&h.lo?M.typeOf(h.hi,h.lo):null;
/** Une conclusion nouvelle change le type retenu. Une conclusion déjà connue laisse le choix de la personne en place. */
function conclure(h){
  const r=resultat(h);if(!r)return;const v=lire();
  if(v.test!==r){st.avant=v.type&&v.type!==r?v.type:null;ecrire({test:r});retenir(r,'test');compter('conclusion-'+r,1)}
}
export function avancer(){
  const h=M.compute(),n=suivant(h);st.edit=false;st.draft=null;
  if(n){st.cur=n[0];st.why=n[1];st.v='sc'}else{st.cur=null;st.v='fin';consigner('Labyrinthe : fin des scènes, résultat affiché');conclure(h)}
}
export function brouillon(){
  const d={sel:[],chip:null,text:''},c=st.cur;if(M.SC[c])return d;
  const h=M.compute(),pp=M.prePairs(h);
  if(M.GSC[c])d.pair=M.gripKs(h);else if(M.PREQ[c]&&pp[c])d.pair=pp[c].slice();else if(h.pair)d.pair=h.pair.slice();
  return d;
}
export function scene(){const d=st.draft||brouillon();return M.getScene(st.cur,d.pair)}
export function valider(){
  const id=st.cur,k=st.order.indexOf(id);st.ans[id]=JSON.parse(JSON.stringify(st.draft));st.ans[id].le=moment();
  if(k<0){st.order.push(id);compter('scene-'+st.order.length,1)}else if(!st.edit){st.order.splice(k,1);st.order.push(id)}
  if(st.edit){consigner('Labyrinthe : une réponse modifiée');st.edit=false;st.draft=null;st.cur=null;st.v='cn';const h=M.compute();if(!suivant(h))conclure(h)}else avancer();
}
