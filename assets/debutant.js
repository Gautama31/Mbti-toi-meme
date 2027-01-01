// Jeu débutant : les questions du conte à la suite, avec le contexte et les deux choix expliqués à chaque fois.
import {F,sig,signer,titreF} from './signes-ui.js?v=e9c12691e4';
import {enchainer} from './auto.js?v=e9c12691e4';
import {lireConte,lireJeu,ecrireJeu,moment,consigner} from './voyage.js?v=e9c12691e4';
const D=JSON.parse(document.getElementById('jeu').textContent),el=document.getElementById('partie');
const Q=D.manches.flatMap((m,k)=>m.items.map((x,j)=>({...x,m,k,j,id:m.id+j})));
const ins=x=>signer(x.replace(/ ([?!:;»])/g,'\u00a0$1').replace(/« /g,'«\u00a0'));
const fam=k=>k==='e'||k==='i'?'n':k==='r'||'SN'.includes(k[0])?'p':'j';
const def=(q,k)=>q.d?q.d[k]:D.definitions[k];
let P=lireJeu('debutant');
const ids=new Set(Q.map(q=>q.id));
if(!P||!P.rep||!Array.isArray(P.file)||!P.file.length||!P.file.every(i=>ids.has(i))||!(P.i>=0&&P.i<=P.file.length)||P.sur!==Q.length)P=null;
/** Les 16 questions du conte sont aussi dans le jeu : une réponse donnée là-bas compte ici (la première, pas la correction). */
const C=lireConte(),ditConte=id=>{const v=(C.prem||{})[id]||C.rep[id],q=Q.find(x=>x.id===id);return q&&q.o.includes(v)?v:null};
const vusConte=Q.filter(q=>ditConte(q.id)).map(q=>q.id);
/** « Tout refaire » met de côté les réponses du conte déjà données (P.ignore) ; celles données ensuite comptent. */
function reprendre(P){if(P.file.length!==Q.length)return;P.conte=P.conte||{};const non=P.ignore||[];vusConte.forEach(id=>{if(!P.rep[id]&&!non.includes(id)){P.rep[id]=ditConte(id);P.conte[id]=1}});if(P.conte[P.file[P.i]])avancer(P)}
const avancer=P=>{while(P.i<P.file.length&&P.rep[P.file[P.i]])P.i++};
const neuf=(file)=>({file:file||Q.map(q=>q.id),i:0,rep:{},conte:{},sur:Q.length,meilleur:P&&P.meilleur||0,fini:!!(P&&P.fini),parties:P&&P.parties||[]});
let accueil=!P||P.i>=P.file.length&&P.fini;
if(P&&P.i<P.file.length){reprendre(P);if(P.i>=P.file.length&&P.file.length===Q.length)P.fini=true}
if(!P)P=neuf();
const complet=()=>P.file.length===Q.length;
const bons=()=>P.file.filter(i=>{const q=Q.find(x=>x.id===i);return P.rep[i]===q.a}).length;
if(P.fini&&complet()&&P.i>=P.file.length)P.meilleur=Math.max(P.meilleur,bons());
const save=()=>ecrireJeu('debutant',P);
const cur=()=>Q.find(q=>q.id===P.file[P.i]);

function vueAccueil(){
  const repris=!vusConte.length?'':'<div class="card montype">'+'<div class="contexte"><p><b>Tu as déjà répondu à '+vusConte.length+(vusConte.length>1?' de ces questions':' de ces questions')+' dans le conte.</b> '+(vusConte.length>1?'Elles sont comptées':'Elle est comptée')+' : il t’en reste '+(Q.length-vusConte.length)+'.</p></div><button class="cta" data-a="suivre">Répondre aux '+(Q.length-vusConte.length)+' autres</button><button class="sec" data-a="neuf">Tout refaire depuis le début</button>'+'</div>';
  return repris+'<div class="card"><h2>Deux gestes, tout le temps</h2><div class="famh p"><b>Prise d’information</b><span>La perception : ce qu’on remarque, ce dont on se souvient, ce qu’on imagine.</span></div><div class="famh j"><b>Prise de décision</b><span>Le jugement : ce qu’on pèse, ce qu’on tranche.</span></div>'+(C.lus.length>=6?'':'<p>Le conte explique ces bases pas à pas, en suivant un voyageur. Si c’est nouveau pour toi, commence par lui.</p><a class="sec" href="'+D.liens.conte+'">'+(C.lus.length?'Reprendre le conte':'Lire d’abord le conte')+'</a>')+'</div><div class="card"><h2>Ce que tu vas reconnaître</h2><ol class="plan">'+D.manches.map((m,k)=>{const l=Q.filter(q=>q.k===k),n=l.filter(q=>vusConte.includes(q.id)).length;return '<li><b>'+m.nom+'</b>'+(n?' <span class="small">'+n+' sur '+l.length+' déjà faites dans le conte</span>':'')+'</li>'}).join('')+'</ol>'+
  '<p>'+Q.length+' questions, toujours expliquées. Tu peux t’arrêter quand tu veux, la partie t’attendra.</p>'+(P.meilleur?'<p class="small">Ton meilleur score : '+P.meilleur+' sur '+Q.length+' du premier coup.</p>':'')+(vusConte.length?'':'<button class="cta" data-a="neuf">'+(P.meilleur?'Rejouer':'Commencer')+'</button>')+'</div>';
}
function vueQuestion(){
  const q=cur(),m=q.m,r=P.rep[q.id],juste=r===q.a,huit=!q.t;
  const nomO=q.outil?D.choix[q.outil][0]:'';
  return '<div class="avance"><div class="ligne"><b>'+m.nom+'</b><span>'+(P.i+1)+' / '+P.file.length+'</span></div><div class="jauge"><i style="width:'+P.file.filter(i=>P.rep[i]).length/P.file.length*100+'%"></i></div>'+(Object.keys(P.conte||{}).length?'<p class="small">Tes '+Object.keys(P.conte).length+' réponses du conte sont déjà comptées.</p>':vusConte.includes(q.id)?'<p class="small">Tu as déjà vu cette question dans le conte.</p>':'')+'</div>'+
  '<div class="contexte"><p>'+ins(m.contexte)+'</p>'+(q.outil?'<p>Ici, la fonction est déjà connue : <b class="'+fam(q.outil)+'">'+nomO+'</b>.</p>':'')+(m.note?'<p class="small">'+ins(m.note)+'</p>':'')+'</div>'+
  (r?'':'<a class="lien" href="'+D.liens.conte+{gestes:'familles',lanternes:'quatre-fonctions',balances:'quatre-fonctions',attitudes:'attitudes',huit:'huit-fonctions'}[m.id]+'/">Un doute ? Voir cette étape dans le conte</a>')+(huit?'':'<blockquote>'+ins('« '+q.t+' »')+'</blockquote>')+'<h2 id="q" tabindex="-1">'+ins(q.q||m.question)+'</h2>'+
  '<div class="rep">'+q.o.map((k,n)=>{const c=huit?['Description '+(n+1),def(q,k)]:D.choix[k];
    const et=r?(k===q.a?' juste':k===r?' faux':' reste'):'';
    return '<button class="choixr '+(huit?fam(q.outil):fam(k))+et+'" data-a="rep" data-v="'+k+'"'+(r?' disabled':'')+'><b>'+c[0]+(r&&k===q.a?' <span class="ok">Bonne réponse</span>':r&&k===r?' <span class="ko">Ton choix</span>':'')+'</b>'+(r&&huit?titreF(k,D.noms[k]):'')+'<span>'+ins(c[1])+'</span></button>'}).join('')+'</div>'+
  '<div role="status">'+(r?'<div class="retour '+(juste?'oui':'non')+'"><b>'+(juste?'Oui, c’est ça.':'Pas tout à fait.')+'</b><p>'+ins(huit?explique(q):q.x)+'</p></div>':'')+'</div>'+
  (r?'<button class="cta" id="suite" data-a="suite">'+(P.file.some(i=>!P.rep[i])?'Continuer':'Voir mon résultat')+'</button>':P.file.filter(i=>!P.rep[i]).length>1?'<button class="sec" id="passer" data-a="passer">Passer, elle reviendra à la fin</button>':'<button class="cta" disabled>Voir mon résultat</button>');
}
function explique(q){const e=q.o.find(k=>k[1]==='e'),i=q.o.find(k=>k[1]==='i');return D.noms[e]+' ('+e+') : regarde ce qui se présente dehors. '+D.noms[i]+' ('+i+') : s’appuie sur des repères intérieurs.'}
function vueFin(){
  const n=bons(),t=P.file.length,err=P.file.filter(i=>P.rep[i]!==Q.find(q=>q.id===i).a);
  const mot=!err.length?'Tu as les bases bien en main.':n>=t*.7?'Les bases sont là. Revois tranquillement ce qui a coincé.':'C’est normal au début : ces notions s’apprennent en les pratiquant.';
  return '<div class="card"><h2 id="q" tabindex="-1">'+n+' sur '+t+' du premier coup</h2><p>'+mot+'</p>'+(Object.keys(P.conte||{}).length?'<p class="small">Avec tes '+Object.keys(P.conte).length+' réponses du conte.</p>':'')+(complet()?'<div class="bilan">'+D.manches.map(m=>{const l=Q.filter(q=>q.m===m),b=l.filter(q=>P.rep[q.id]===q.a).length;return '<div class="ligne"><span>'+m.nom+'</span><b>'+b+' / '+l.length+'</b></div>'}).join('')+'</div>':'')+
  (err.length?'<button class="cta" data-a="erreurs">Revoir '+(err.length>1?'mes '+err.length+' erreurs':'mon erreur')+'</button>':'')+'<button class="'+(err.length?'sec':'cta')+'" data-a="neuf">Rejouer depuis le début</button></div>'+
  '<div class="card"><b>Et après ?</b><p>Au niveau intermédiaire, tu reconnais les huit fonctions dans des scènes de tous les jours.</p><a class="sec" href="'+D.liens.suite+'">Passer au niveau 2</a><a class="sec" href="'+D.liens.fonctions+'">Relire les 8 fonctions</a><a class="sec" href="'+D.liens.jouer+'">Voir les niveaux</a></div>';
}
function rendre(f){el.innerHTML=accueil?vueAccueil():P.i>=P.file.length?vueFin():vueQuestion();const n=f&&document.getElementById(f);if(n)n.focus({preventScroll:f!=='suite'})}
el.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='rep'){const q=cur();if(P.rep[q.id])return;P.rep[q.id]=b.dataset.v;P.le=moment();save();rendre('suite');const s=document.getElementById('suite');if(P.rep[q.id]===q.a)enchainer(s,el.querySelector('.retour').innerText);(s.nextElementSibling||s).scrollIntoView({block:'nearest'});return}
  if(a==='passer'){P.file.push(...P.file.splice(P.i,1));avancer(P)}
  if(a==='suite'){avancer(P);if(P.i>=P.file.length&&complet()){P.fini=true;consigner('Jeu débutant : partie terminée');(P.parties=P.parties||[]).push({le:moment(),ok:bons(),sur:Q.length});P.parties=P.parties.slice(-20);P.meilleur=Math.max(P.meilleur,bons())}}
  if(a==='suivre'){accueil=false;consigner('Jeu débutant : partie commencée');P=neuf();reprendre(P);avancer(P)}
  if(a==='neuf'){accueil=false;consigner('Jeu débutant : partie commencée');P=neuf();P.ignore=vusConte.slice()}
  if(a==='erreurs')P=neuf(P.file.filter(i=>P.rep[i]!==Q.find(q=>q.id===i).a));
  save();rendre('q');el.scrollIntoView({block:'start'});
});
rendre();
