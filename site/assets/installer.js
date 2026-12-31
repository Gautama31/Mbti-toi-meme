// Bouton « Télécharger l'application », présent sur toutes les pages. Il disparaît quand on est déjà dans l'application.
import {compter} from './compteur.js?v=de6c8e2f3d';
import {dejaRepondu} from './transfert.js?v=de6c8e2f3d';
const b=document.getElementById('installer'),aide=document.getElementById('aide-installer');
const dedans=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if(dedans())b.hidden=true;
const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1;
const TXT=ios?'Touche le bouton Partager de ton navigateur, puis « Sur l’écran d’accueil ».':/Android/.test(ua)?'Ouvre le menu de ton navigateur (les trois points), puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».':'Cherche l’icône d’installation dans la barre d’adresse, ou « Installer » dans le menu du navigateur.';
b.addEventListener('click',async()=>{
  compter('installer-clic',1);
  const p=window.invite;
  if(p){window.invite=null;aide.hidden=true;b.setAttribute('aria-expanded','false');p.prompt();try{await p.userChoice}catch(e){}return}
  aide.hidden=!aide.hidden;b.setAttribute('aria-expanded',String(!aide.hidden));
  if(!aide.hidden)aide.textContent=TXT.replace(/« /g,'«\u00a0').replace(/ »/g,'\u00a0»')+' Elle marche ensuite aussi sans internet.';
  if(!aide.hidden&&ios&&dejaRepondu())aide.insertAdjacentHTML('beforeend','<span class="apart"><span data-m>Sur iPhone et iPad, tes réponses ne passent pas toutes seules dans l’application.</span> <a data-m href="'+(document.documentElement.dataset.base||'/')+'mon-voyage/#reprendre">Copier mes réponses</a></span>');
});
addEventListener('appinstalled',()=>{compter('app-installee',1);b.hidden=true;aide.hidden=true});
