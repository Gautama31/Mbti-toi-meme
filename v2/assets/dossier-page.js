// Mon voyage : créer le dossier sur l’appareil, le télécharger ou le copier.
import {neuf} from './moteur.js?v=bc230b94f1';
import {dossier} from './dossier.js?v=bc230b94f1';
import {lire,lireTest,lireJeu,lireConte,lireJournal,jour} from './voyage.js?v=bc230b94f1';
const $=i=>document.getElementById(i),dl=$('dos-dl'),cp=$('dos-cp'),msg=$('dos-msg'),txt=$('dos-txt');
const u=new URL('./dossier-donnees.json',import.meta.url);u.search=new URL(import.meta.url).search;
try{
  const R=await (await fetch(u)).json();
  R.site=await (await fetch(String(u).replace('dossier-donnees.json','dossier-site.md'))).text();
  const creer=()=>dossier(Object.assign(neuf(),lireTest()||{}),lire(),{debutant:lireJeu('debutant'),intermediaire:lireJeu('intermediaire'),confirme:lireJeu('confirme')},lireConte(),R,lireJournal());
  const t=lireTest(),s=lire(),n=t?t.order.length:0;
  $('dos-etat').textContent=n?'Il contient '+n+(n>1?' scènes':' scène')+' du test'+(s.type?' et ton type, '+s.type:'')+', plus tout ce que le site explique.':'Tu n’as pas encore fait le test : le dossier sera plus utile après. '+(s.type?'Il contient déjà ton type, '+s.type+'.':'');
  dl.disabled=cp.disabled=false;
  dl.onclick=()=>{const b=new Blob([creer()],{type:'text/markdown;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='mbti-toi-meme-dossier-'+jour()+'.md';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);msg.textContent='Dossier créé. Cherche-le dans tes téléchargements.'};
  cp.onclick=async()=>{const x=creer();try{await navigator.clipboard.writeText(x);msg.textContent='Copié. Il est long : si ton IA refuse le texte, donne-lui plutôt le fichier.'}catch(e){txt.value=x;txt.closest('details').open=true;txt.focus();txt.select();msg.textContent='La copie automatique est bloquée ici : le texte est sélectionné, copie-le à la main.'}};
  txt.closest('details').addEventListener('toggle',e=>{if(e.target.open)txt.value=creer()});
}catch(e){msg.textContent='Le dossier n’a pas pu se préparer. Recharge la page pour réessayer.'}
