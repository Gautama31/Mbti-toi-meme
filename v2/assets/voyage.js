// État du voyage V2. Clé propre à la V2 : la V1 n'est jamais modifiée.
import {estType} from './regles.js?v=daada94e57';
const CLE='mtm-v2-voyage';
const vide=()=>({v:1,type:null,vus:[],labo:null});
export function lire(){
  try{const o=JSON.parse(localStorage.getItem(CLE)||'null');
    if(o&&o.v===1)return {v:1,type:estType(o.type)?o.type:null,vus:(Array.isArray(o.vus)?o.vus:[]).filter(estType),labo:estType(o.labo)?o.labo:null}}catch(e){}
  return vide();
}
export function ecrire(maj){const o=Object.assign(lire(),maj);try{localStorage.setItem(CLE,JSON.stringify(o))}catch(e){}return o}
const JEUX='mtm-v2-jeux';
const jeux=()=>{try{const o=JSON.parse(localStorage.getItem(JEUX)||'{}');return o&&typeof o==='object'?o:{}}catch(e){return {}}};
export const lireJeu=n=>{const j=jeux()[n];return j&&typeof j==='object'?j:null};
export function ecrireJeu(n,v){try{localStorage.setItem(JEUX,JSON.stringify(Object.assign(jeux(),{[n]:v})))}catch(e){}}
export function effacer(){try{localStorage.removeItem(CLE);localStorage.removeItem(JEUX)}catch(e){}}
/** Type trouvé sur la version actuelle du site, en lecture seule. Copié seulement si la personne le demande. */
export function typeV1(){
  try{const o=JSON.parse(localStorage.getItem('mbti-toi-meme-v1')||'null');
    return o?[o.fin,o.rev].find(t=>typeof t==='string'&&estType(t))||null:null}catch(e){return null}
}
