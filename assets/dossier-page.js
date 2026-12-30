// Mon voyage : créer le dossier sur l’appareil, le télécharger ou le copier.
import {compter} from './compteur.js?v=1692447478';
import {neuf} from './moteur.js?v=1692447478';
import {lire,lireTest,lireJeu,lireConte,lireJournal,jour} from './voyage.js?v=1692447478';
const $=i=>document.getElementById(i),dl=$('dos-dl'),cp=$('dos-cp'),msg=$('dos-msg'),txt=$('dos-txt');
// Hors français, le cadre et les consignes à l’IA sont en anglais, les textes du site et de la personne dans sa langue.
const LG=document.documentElement.lang,FR=LG==='fr',suffixe=FR?'':'-'+LG,NOMF={en:'mbti-yourself-file',es:'mbti-dosier',it:'mbti-dossier',pt:'mbti-dossie'};
const u=new URL('./dossier-donnees'+suffixe+'.json',import.meta.url);u.search=new URL(import.meta.url).search;
try{
  const {dossier,parler,journalEn}=await import('./dossier'+(FR?'':'-en')+'.js'+new URL(import.meta.url).search);
  if(!FR)parler(window.__tr,q=>journalEn(q,window.__tr));
  const R=await (await fetch(u)).json();
  R.site=await (await fetch(String(u).replace('dossier-donnees','dossier-site').replace('.json','.md'))).text();
  const creer=()=>dossier(Object.assign(neuf(),lireTest()||{}),lire(),{debutant:lireJeu('debutant'),intermediaire:lireJeu('intermediaire'),confirme:lireJeu('confirme')},lireConte(),R,lireJournal());
  const t=lireTest(),s=lire(),n=t?t.order.length:0;
  $('dos-etat').textContent=n?'Il contient '+n+(n>1?' scènes':' scène')+' du test'+(s.type?' et ton type, '+s.type:'')+', plus tout ce que le site explique.':'Tu n’as pas encore fait le test : le dossier sera plus utile après. '+(s.type?'Il contient déjà ton type, '+s.type+'.':'');
  dl.disabled=cp.disabled=false;
  dl.onclick=()=>{compter('dossier-telecharge',1);const b=new Blob([creer()],{type:'text/markdown;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=(FR?'mbti-toi-meme-dossier':NOMF[LG]||'mbti-'+LG)+'-'+jour()+'.md';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);msg.textContent='Dossier créé. Cherche-le dans tes téléchargements.'};
  cp.onclick=async()=>{compter('dossier-ia-copie',1);const x=creer();try{await navigator.clipboard.writeText(x);msg.textContent='Copié. Il est long : si ton IA refuse le texte, donne-lui plutôt le fichier.'}catch(e){txt.value=x;txt.closest('details').open=true;txt.focus();txt.select();msg.textContent='La copie automatique est bloquée ici : le texte est sélectionné, copie-le à la main.'}};
  txt.closest('details').addEventListener('toggle',e=>{if(e.target.open)txt.value=creer()});
}catch(e){msg.textContent='Le dossier n’a pas pu se préparer. Recharge la page pour réessayer.'}
