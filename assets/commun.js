// Présent sur toutes les pages : pastilles de langue, bouton de reprise, Mon voyage.
import {lireAuteur,bilanAuteur,avancement,consigner,lire,effacer,lireJeu,lireTest,lireConte,lireJournal} from './voyage.js?v=3dbf62a2ac';
import {compter} from './compteur.js?v=3dbf62a2ac';
import {partagent,sakinorva} from './ailleurs.js?v=3dbf62a2ac';
import {avis} from './ecrire.js?v=3dbf62a2ac';
import {quandPret} from './horsligne.js?v=3dbf62a2ac';
import {carteTransfert,ecouterTransfert,dejaRepondu} from './transfert.js?v=3dbf62a2ac';
import {monterChoix} from './choix-type.js?v=3dbf62a2ac';
import {objet} from './types-ui.js?v=3dbf62a2ac';
const $=s=>document.querySelector(s);
// Changer de langue garde la page, ce qu'elle montre (?type=…) et tout le voyage.
document.querySelectorAll('.lch').forEach(b=>b.addEventListener('click',()=>{compter('langue-'+b.dataset.l);b.href=b.href.split(/[?#]/)[0]+location.search+location.hash}));
// Une fois par visite : la langue d'arrivée, et si la personne était déjà venue.
try{if(!sessionStorage.getItem('mtm-arrivee')){sessionStorage.setItem('mtm-arrivee','1');compter('arrivee-'+document.documentElement.lang,1);if(lireJournal().l.length||localStorage.getItem('mbti-toi-meme-v1'))compter('visiteur-de-retour',1)}}catch(e){}
const lusC=lireConte().lus.length,rep=$('#reprise');
if(rep){const s=lire(),d=rep.dataset,x=s.type?['Voir mon portrait : '+s.type,d.portrait]:s.labo?['Reprendre au laboratoire : '+s.labo,rep.href+'?type='+s.labo]:lusC>=6?['Trouver mon type',d.test]:null;
  if(x){rep.hidden=false;rep.textContent=x[0];rep.href=x[1]}}
if(/\/(fondamentaux|positions|quatre-lettres|inspirations|portrait)\/$/.test(location.pathname))consigner('Page « '+document.body.dataset.titre+' » ouverte');
document.querySelectorAll('.fonctions details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)consigner('Fiche de fonction ouverte : '+d.id)}));
// Le conte reste accessible au niveau débutant, même lu.
document.querySelectorAll('[data-invite]').forEach(e=>{if(lusC>=6){e.querySelector('p').hidden=true;e.querySelector('a').textContent='Relire le conte'}else if(lusC)e.querySelector('a').textContent='Reprendre le conte, '+lusC+' / 6'});
// Page Jouer : où on en est, en haut à droite de chaque niveau.
document.querySelectorAll('[data-jeu-etat]').forEach(e=>{const a=avancement()[e.dataset.jeuEtat],b=e.closest('li').querySelector('.bt');
  e.textContent=a.n+' / '+a.sur;e.setAttribute('aria-label',a.n+' sur '+a.sur+(e.dataset.jeuEtat==='confirme'?' conversations jouées':' questions faites'));e.classList.toggle('fini',a.fini);if(a.commence)b.textContent=a.fini?'Rejouer':'Continuer'});
const mt=$('#mon-type');
// Page « Se découvrir » : chaque carte dit où on en est et sur quel type elle porte.
const etats=()=>{const s=lire(),t=lireTest(),n=t?t.order.length:0,cv=t&&t.cv&&t.cv.i>=6&&t.cv.t===s.type;
  const E={test:s.test?'Dernier résultat : '+s.test:n?'En cours, '+n+(n>1?' scènes jouées':' scène jouée'):'',portrait:s.type?'Rempli avec '+s.type:'Choisis un type ou fais le test',contre:s.type?(cv?'Faite pour ':'À faire pour ')+s.type:'Choisis un type ou fais le test'};
  document.querySelectorAll('[data-etat]').forEach(e=>{e.textContent=E[e.dataset.etat]||''});
  // Mon portrait ressort dès qu'un type est choisi, avec l'objet du type.
  const pc=$('[data-etat=portrait]').closest('a');pc.classList.toggle('vedette',!!s.type);pc.querySelector('.objet')?.remove();if(s.type)pc.insertAdjacentHTML('afterbegin',objet(s.type))};
if(mt){monterChoix(mt,etats);etats()}
const mv=$('#mon-voyage');
if(mv){
  mv.innerHTML='<div id="mv-type"></div><div id="mv-portrait"></div><div id="mv-reste" class="pilev"></div>';
  const reste=$('#mv-reste');
  const vue=()=>{
    const s=lire(),j=lireJeu('debutant'),t=lireTest(),av=avancement();
    let h='<div class="card"><div class="ligne"><b>Types observés au laboratoire</b><b>'+s.vus.length+' / 16</b></div><div class="jauge" role="img" aria-label="'+s.vus.length+' types observés sur 16"><i style="width:'+s.vus.length/16*100+'%"></i></div>'+(s.vus.length?'<p class="small">'+s.vus.join(' · ')+'</p>':'')+'<a class="sec" href="'+mv.dataset.lab+'">Ouvrir le laboratoire</a></div>';
    const j2=lireJeu('intermediaire'),j3=lireJeu('confirme'),nb=x=>Number.isInteger(x)?x:0,best=[j&&j.meilleur?'débutant '+nb(j.meilleur)+' / 20':'',j2&&j2.meilleur?'intermédiaire '+nb(j2.meilleur)+' / 32':'',j3&&nb(j3.ok)?'confirmé '+j3.ok+' / '+j3.n:''].filter(Boolean);
    const lus=lireConte().lus.length;h+='<div class="card"><div class="ligne"><b>Le conte</b><b>'+lus+' / 6</b></div><a class="sec" href="'+mv.dataset.conte+'">'+(lus&&lus<6?'Reprendre le conte':'Lire le conte')+'</a></div>';
    h+='<div class="card"><h2>Mes jeux</h2>'+[['Débutant',av.debutant],['Intermédiaire',av.intermediaire],['Confirmé',av.confirme]].map(([n,x])=>[n,x.commence?x.n+' / '+x.sur:'À découvrir']).concat([]).map(([n,x])=>'<div class="ligne"><span>'+n+'</span><b>'+x+'</b></div>').join('')+(best.length?'<p class="small">Du premier coup : '+best.map(x=>'<span class="nw" data-m>'+x+'</span>').join(', ')+'.</p>':'')+'<a class="sec" href="'+mv.dataset.jeu+'">Jouer</a></div>';
    const au=lireAuteur();h+='<div class="card" id="mv-auteur"><h2>As-tu trouvé le type de l’auteur ?</h2><p>'+bilanAuteur(au)+'</p><a class="sec" href="'+mv.dataset.jeu+'#auteur">'+(au.trouve?'Revoir ses aveux':au.essais.length?'Continuer l’enquête':'Mener l’enquête')+'</a></div>';
    h+=carteTransfert();
    h+='<div class="card" id="ailleurs"><h2>Voir ailleurs</h2>'+(s.type?'<b>Ils partagent mon type</b>'+partagent(s.type)+'<b>Mesurer mes 8 fonctions</b>':'')+sakinorva()+'</div>'+avis(s.type);
    if(s.type||s.vus.length||j||j2||j3||au.essais.length||t||lus)h+='<button class="link" data-a="effacer">Effacer mon voyage</button>';
    $('#mv-portrait').innerHTML=s.type?'<a class="cta" href="'+mv.dataset.portrait+'">Voir mon portrait : '+s.type+'</a>':'<a class="cta" href="'+mv.dataset.test+'">Trouver mon type</a>';
    reste.innerHTML=h+'<p class="small pret" id="hors-ligne" hidden>Prêt pour le mode hors connexion : le conte, les jeux, le laboratoire et ton portrait marchent aussi sans internet sur cet appareil.</p>';
    quandPret(()=>{const z=$('#hors-ligne');if(z)z.hidden=false});
  };
  const monter=()=>monterChoix($('#mv-type'),vue);
  reste.addEventListener('click',e=>{const b=e.target.closest('[data-a=effacer]');if(!b)return;
    if(!b.dataset.sur){b.dataset.sur=1;b.textContent='Toucher encore pour tout effacer';return}
    effacer();location.reload()});
  monter();vue();
  const dos=$('#dossier');if(dos){$('#mv-portrait').after(dos);if(location.hash==='#dossier')dos.scrollIntoView()}
  ecouterTransfert(mv);
}

// Application ouverte sans aucune réponse : proposer de reprendre celles du navigateur.
const nd=document.getElementById('debut-note');
if(nd&&(matchMedia('(display-mode: standalone)').matches||navigator.standalone===true)&&!dejaRepondu())nd.insertAdjacentHTML('afterend','<div class="card" id="app-reprendre"><p><b>Tu avais déjà répondu dans ton navigateur ?</b></p><a class="sec" href="'+(document.documentElement.dataset.base||'/')+'mon-voyage/#reprendre">Reprendre mes réponses</a></div>');

// Retour en arrière : le navigateur peut ressortir l’ancienne page telle quelle. On la recharge pour que l’avancement soit à jour.
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
