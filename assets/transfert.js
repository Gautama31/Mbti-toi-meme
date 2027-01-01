// Emporter ses réponses : l'iPhone sépare l'application du navigateur, et un autre appareil part de zéro.
// Les réponses sont copiées en texte par la personne, puis reprises là-bas. Rien n'est envoyé.
import {consigner} from './voyage.js?v=e9c12691e4';
import {compter} from './compteur.js?v=e9c12691e4';
const CLES=['voyage','jeux','test','conte','journal'],cle=k=>'mtm-v2-'+k,MARQUE='MTM1.';
const brut=()=>{const o={};for(const k of CLES){try{const v=localStorage.getItem(cle(k));if(v)o[k]=JSON.parse(v)}catch(e){}}return o};
/** Y a-t-il déjà quelque chose ici ? Ouvrir une page ne compte pas, répondre ou choisir un type oui. */
export function dejaRepondu(){const o=brut(),v=o.voyage||{},c=o.conte||{};return !!(v.type||(v.vus||[]).length||o.test||Object.keys(o.jeux||{}).length||Object.keys(c.rep||{}).length||(c.lus||[]).length)}
export function empaqueter(){const b=new TextEncoder().encode(JSON.stringify(brut()));let s='';b.forEach(x=>{s+=String.fromCharCode(x)});return 'MBTI Toi-même '+MARQUE+btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')+'.'+b.length}
/** Le texte vient de l'extérieur : seules nos cinq clés passent, et aucun caractère de code ne survit. */
const net=x=>typeof x==='string'?x.replace(/[<>"]/g,c=>({'<':'‹','>':'›','"':'”'})[c]):Array.isArray(x)?x.map(net):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).filter(([k])=>k!=='__proto__').map(([k,v])=>[net(k),net(v)])):x;
export function depaqueter(t){
  try{const m=String(t).replace(/\s+/g,'').match(/MTM1\.([\w-]+)\.(\d+)/);if(!m)return null;
    const b=Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));if(b.length!==+m[2])return null;
    const o=JSON.parse(new TextDecoder().decode(b)),r={};for(const k of CLES)if(o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k]))r[k]=net(o[k]);
    return Object.keys(r).length?r:null}catch(e){return null}
}
export const carteTransfert=()=>'<div class="card" id="reprendre"><h2>Retrouver mes réponses ailleurs</h2><p>Sur Android, si tu installes l’application depuis le navigateur où tu as répondu, tes réponses y sont déjà. Sur iPhone, ou pour changer d’appareil ou de navigateur : copie tes réponses ici, puis ouvre cette page là-bas et reprends-les.</p><button class="sec" data-t="copier">Copier mes réponses</button><button class="sec" data-t="reprendre">Reprendre des réponses copiées</button><div class="libre" hidden><label for="colle">Colle ici tes réponses copiées, puis valide.</label><textarea id="colle" data-tel dir="ltr" autocomplete="off" spellcheck="false"></textarea><button class="cta" data-t="valider">Reprendre ces réponses</button></div><p class="small" role="status" hidden></p></div>';
export function ecouterTransfert(el){
  const $=q=>el.querySelector('#reprendre '+q);let sur=false;
  const dire=t=>{const z=$('[role=status]');z.hidden=!t;z.textContent=t.replace(/« /g,'«\u00a0').replace(/ »/g,'\u00a0»')};
  const zone=v=>{$('.libre').hidden=false;$('textarea').value=v||''};
  const poser=t=>{
    const o=depaqueter(t);if(!o){sur=false;dire('Ce texte ne contient pas de réponses du site. Copie-les à nouveau, puis réessaie.');return}
    if(dejaRepondu()&&!sur){sur=true;zone(t);dire('Cet appareil a déjà des réponses. Touche « Reprendre ces réponses » pour les remplacer.');return}
    try{CLES.forEach(k=>o[k]?localStorage.setItem(cle(k),JSON.stringify(o[k])):localStorage.removeItem(cle(k)))}catch(e){dire('Ce texte ne contient pas de réponses du site. Copie-les à nouveau, puis réessaie.');return}
    consigner('Réponses reprises depuis un autre appareil ou navigateur');compter('reponses-reprises',1);location.hash='repris';location.reload();
  };
  el.addEventListener('click',async e=>{const b=e.target.closest('[data-t]');if(!b)return;const a=b.dataset.t;
    if(a==='copier'){
      if(!dejaRepondu()){dire('Il n’y a pas encore de réponses à copier sur cet appareil.');return}
      const x=empaqueter();compter('reponses-copiees',1);
      try{await navigator.clipboard.writeText(x);dire('Copié. Ouvre maintenant l’application, puis Mon voyage, et touche « Reprendre des réponses copiées ».')}
      catch(e){zone(x);$('textarea').focus();$('textarea').select();dire('La copie automatique est bloquée ici : le texte est sélectionné, copie-le à la main.')}
    }
    if(a==='reprendre'){sur=false;zone('');dire('');$('textarea').focus();try{const t=await navigator.clipboard.readText();if(depaqueter(t)&&!$('textarea').value)poser(t)}catch(e){}}
    if(a==='valider')poser($('textarea').value);
  });
  if(location.hash==='#repris'){dire('C’est fait : tes réponses sont là.');history.replaceState(null,'',location.pathname+location.search)}
  if(location.hash==='#reprendre')el.querySelector('#reprendre').scrollIntoView();
}
