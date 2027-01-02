// État du voyage. Les clés « mtm-v2-… » ne changent pas de nom : les gens y perdraient leur progression. Celle de l'ancienne version est seulement lue.
import {compterEtape} from './compteur.js?v=d985d7f27c';
import {estType} from './regles.js?v=d985d7f27c';
const CLE='mtm-v2-voyage';
const vide=()=>({v:1,type:null,origine:null,test:null,vus:[],labo:null,histoire:[]});
/** Date du jour, AAAA-MM-JJ, à l’heure de la personne. */
export const jour=()=>new Date().toLocaleDateString('sv');
export const moment=()=>jour()+' '+new Date().toTimeString().slice(0,5);
const JOURNAL='mtm-v2-journal';
export const lireJournal=()=>{try{const o=JSON.parse(localStorage.getItem(JOURNAL)||'null');return o&&Array.isArray(o.l)&&Number.isInteger(o.n)?o:{n:0,l:[]}}catch(e){return {n:0,l:[]}}};
/** Note un moment du parcours, dans l’ordre, sur cet appareil. Le même fait répété à la suite n’est noté qu’une fois. */
export function consigner(quoi){const j=lireJournal(),d=j.l[j.l.length-1];compterEtape(quoi);if(d&&d.q===quoi)return;j.n++;j.l.push({n:j.n,t:moment(),q:quoi});j.l=j.l.slice(-400);try{localStorage.setItem(JOURNAL,JSON.stringify(j))}catch(e){}}
const ORIGINES=['choisi','test','v1'];
export function lire(){
  try{const o=JSON.parse(localStorage.getItem(CLE)||'null');
    if(o&&o.v===1)return {v:1,type:estType(o.type)?o.type:null,origine:ORIGINES.includes(o.origine)?o.origine:estType(o.type)?'choisi':null,test:estType(o.test)?o.test:null,vus:(Array.isArray(o.vus)?o.vus:[]).filter(estType),labo:estType(o.labo)?o.labo:null,histoire:Array.isArray(o.histoire)?o.histoire:[]}}catch(e){}
  return vide();
}
export function ecrire(maj){const o=Object.assign(lire(),maj);try{localStorage.setItem(CLE,JSON.stringify(o))}catch(e){}return o}
const JEUX='mtm-v2-jeux';
const jeux=()=>{try{const o=JSON.parse(localStorage.getItem(JEUX)||'{}');return o&&typeof o==='object'?o:{}}catch(e){return {}}};
/** Le jeu débutant est passé de 30 à 20 questions : une partie d'avant garde ses réponses, sans les questions retirées.
 *  L'ancien record est ramené au minimum certain, car on ne sait pas où étaient les erreurs. */
function a20(j){
  if(!j||j.sur!==30||!Array.isArray(j.file)||!j.rep)return j;
  const chg={lanternes2:'lanternes3',lanternes3:null,lanternes4:'lanternes2'},nv=k=>k in chg?chg[k]:/[45]$/.test(k)?null:k;
  const tri=o=>Object.fromEntries(Object.entries(o||{}).map(([k,v])=>[nv(k),v]).filter(([k])=>k)),plein=j.file.length===30,rep=tri(j.rep);
  const file=plein?['gestes','lanternes','balances','attitudes','huit'].flatMap(m=>[0,1,2,3].map(k=>m+k)):j.file.map(nv).filter(Boolean);
  const reste=file.findIndex(k=>!rep[k]),i=plein?(reste<0?file.length:reste):j.file.slice(0,j.i).map(nv).filter(Boolean).length;
  return Object.assign({},j,{sur:20,file,rep,conte:tri(j.conte),i,meilleur:Math.max(0,(j.meilleur||0)-10),fini:!!j.fini||plein&&reste<0});
}
export const lireJeu=n=>{const j=jeux()[n];return j&&typeof j==='object'?n==='debutant'?a20(j):j:null};
export function ecrireJeu(n,v){try{localStorage.setItem(JEUX,JSON.stringify(Object.assign(jeux(),{[n]:v})))}catch(e){}}
/** Le jeu « Et l'auteur ? » : les types essayés, dans l'ordre, et s'il est démasqué. */
export const lireAuteur=()=>{const o=lireJeu('auteur')||{};return {essais:(Array.isArray(o.essais)?o.essais:[]).filter((t,i,l)=>estType(t)&&l.indexOf(t)===i),trouve:!!o.trouve,compte:[1,2].includes(o.compte)?o.compte:o.trouve?2:(o.essais||[]).length?1:0}};
export const bilanAuteur=A=>{const n=A.essais.length;return A.trouve?n>15?'Ah ouais, quand même ! 16 essais pour 16 types. Au moins, tu as lu toutes les phrases.':n<2?'Démasqué du premier coup. Il demande une revanche.':'Démasqué en '+n+' essais. '+(n<5?'Il pensait mieux se cacher.':n<8?'Il commençait à se sentir tranquille.':n<11?'Il avait déjà enlevé sa fausse moustache.':n<14?'Dis, tu as bien parcouru le site avant de jouer ?':'Il a failli se dénoncer tout seul, par pitié.'):!n?'Pas encore cherché. Il fait semblant de ne pas être vexé.':n<2?'Une piste, et il court toujours.':n+' pistes, et il court toujours.'};
/** Où en est chaque jeu : questions faites, total, partie finie. Les réponses du conte comptent dans le jeu débutant. */
export function avancement(){
  const a=lireJeu('debutant'),b=lireJeu('intermediaire'),c=lireJeu('confirme'),ct=Object.keys(lireConte().rep),T=20,e=a&&a.sur===T&&a.rep&&Array.isArray(a.file)?a:null;
  const finA=!!e&&!!e.fini&&(e.file.length<T||e.i>=e.file.length),nA=finA?T:new Set([...(e?Object.keys(e.rep):[]),...ct.filter(k=>!(e&&Array.isArray(e.ignore)&&e.ignore.includes(k)))]).size;
  const okB=b&&Array.isArray(b.ordre)&&Number.isInteger(b.i),finB=!!okB&&b.i>=b.ordre.length;
  const nB=okB?b.ordre.filter((k,i)=>i<b.i||(b.vu||{})[k]||((b.essais||{})[k]||[]).length&&i<=b.i).length:0;
  const nC=c&&Array.isArray(c.histo)?new Set(c.histo.map(x=>x.id)).size:0;
  return {debutant:{n:nA,sur:T,fini:finA,commence:!!e||nA>0},intermediaire:{n:finB?32:nB,sur:32,fini:finB,commence:!!okB},confirme:{n:nC,sur:16,fini:nC>=16,commence:nC>0}};
}
export function effacer(){try{localStorage.removeItem(CLE);localStorage.removeItem(JEUX);localStorage.removeItem(TEST);localStorage.removeItem(CONTE);localStorage.removeItem(JOURNAL)}catch(e){}}
/** Le type retenu. origine : 'choisi' par la personne, proposé par le 'test', ou repris de la 'v1'. */
export function retenir(t,origine){const s=lire(),n=estType(t)?t:null;if(s.type!==n)consigner('Type retenu modifié (détail en section 10.8)');return ecrire({type:n,origine:n?origine:null,histoire:s.type===n&&s.origine===(n?origine:null)?s.histoire:s.histoire.concat({t:n,o:n?origine:null,le:jour()}).slice(-40)})}
const TEST='mtm-v2-test',CONTE='mtm-v2-conte';
export const lireConte=()=>{try{const o=JSON.parse(localStorage.getItem(CONTE)||'null');return o&&Array.isArray(o.lus)&&o.rep?o:{lus:[],rep:{}}}catch(e){return {lus:[],rep:{}}}};
export function ecrireConte(x){try{localStorage.setItem(CONTE,JSON.stringify(x))}catch(e){}}
export const lireTest=()=>{try{const o=JSON.parse(localStorage.getItem(TEST)||'null');return o&&typeof o==='object'&&o.ans&&Array.isArray(o.order)&&o.sw?o:null}catch(e){return null}};
export function ecrireTest(x){try{localStorage.setItem(TEST,JSON.stringify(x))}catch(e){}}
/** Type trouvé sur la version actuelle du site, en lecture seule. Copié seulement si la personne le demande. */
export function typeV1(){
  try{const o=JSON.parse(localStorage.getItem('mbti-toi-meme-v1')||'null');
    return o?[o.fin,o.rev].find(t=>typeof t==='string'&&estType(t))||null:null}catch(e){return null}
}
