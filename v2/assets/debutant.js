// Jeu débutant : les questions du conte à la suite, avec le contexte et les deux choix expliqués à chaque fois.
import {F,sig,signer,titreF} from './signes-ui.js?v=efd22583dc';
import {lireJeu,ecrireJeu,moment,consigner} from './voyage.js?v=efd22583dc';
const D=JSON.parse(document.getElementById('jeu').textContent),el=document.getElementById('partie');
const Q=D.manches.flatMap((m,k)=>m.items.map((x,j)=>({...x,m,k,j,id:m.id+j})));
const ins=x=>signer(x.replace(/ ([?!:;»])/g,'\u00a0$1').replace(/« /g,'«\u00a0'));
const fam=k=>k==='e'||k==='i'?'n':k==='r'||'SN'.includes(k[0])?'p':'j';
const def=(q,k)=>q.d?q.d[k]:D.definitions[k];
let P=lireJeu('debutant');
const ids=new Set(Q.map(q=>q.id));
if(!P||!P.rep||!Array.isArray(P.file)||!P.file.length||!P.file.every(i=>ids.has(i))||!(P.i>=0&&P.i<=P.file.length)||P.sur!==Q.length)P=null;
const neuf=(file)=>({file:file||Q.map(q=>q.id),i:0,rep:{},sur:Q.length,meilleur:P&&P.meilleur||0,fini:!!(P&&P.fini),parties:P&&P.parties||[]});
let accueil=!P||P.i>=P.file.length&&P.fini;
if(!P)P=neuf();
const save=()=>ecrireJeu('debutant',P);
const cur=()=>Q.find(q=>q.id===P.file[P.i]);
const complet=()=>P.file.length===Q.length;
const bons=()=>P.file.filter(i=>{const q=Q.find(x=>x.id===i);return P.rep[i]===q.a}).length;

function vueAccueil(){
  return '<div class="card"><h2>Deux gestes, tout le temps</h2><div class="famh p"><b>Prise d’information</b><span>La perception : ce qu’on remarque, ce dont on se souvient, ce qu’on imagine.</span></div><div class="famh j"><b>Prise de décision</b><span>Le jugement : ce qu’on pèse, ce qu’on tranche.</span></div><p>Les phrases du jeu sont celles d’un voyageur. Son histoire est dans le conte, et tout s’y éclaire.</p><a class="sec" href="'+D.liens.conte+'">Lire d’abord le conte</a></div><div class="card"><h2>Ce que tu vas reconnaître</h2><ol class="plan">'+D.manches.map(m=>'<li><b>'+m.nom+'</b></li>').join('')+'</ol>'+
  '<p>30 questions, toujours expliquées. Tu peux t’arrêter quand tu veux, la partie t’attendra.</p>'+(P.meilleur?'<p class="small">Ton meilleur score : '+P.meilleur+' sur '+Q.length+' du premier coup.</p>':'')+'<button class="cta" data-a="neuf">'+(P.meilleur?'Rejouer':'Commencer')+'</button></div>';
}
function vueQuestion(){
  const q=cur(),m=q.m,r=P.rep[q.id],juste=r===q.a,huit=!q.t;
  const nomO=q.outil?D.choix[q.outil][0]:'';
  return '<div class="avance"><div class="ligne"><b>'+m.nom+'</b><span>'+(P.i+1)+' / '+P.file.length+'</span></div><div class="jauge"><i style="width:'+(P.i+(r?1:0))/P.file.length*100+'%"></i></div></div>'+
  '<div class="contexte"><p>'+ins(m.contexte)+'</p>'+(q.outil?'<p>Ici, la fonction est déjà connue : <b class="'+fam(q.outil)+'">'+nomO+'</b>.</p>':'')+(m.note?'<p class="small">'+ins(m.note)+'</p>':'')+'</div>'+
  (r?'':'<a class="lien" href="'+D.liens.conte+{gestes:'familles',lanternes:'quatre-fonctions',balances:'quatre-fonctions',attitudes:'attitudes',huit:'huit-fonctions'}[m.id]+'/">Un doute ? Voir cette étape dans le conte</a>')+(huit?'':'<blockquote>'+ins('« '+q.t+' »')+'</blockquote>')+'<h2 id="q" tabindex="-1">'+ins(q.q||m.question)+'</h2>'+
  '<div class="rep">'+q.o.map((k,n)=>{const c=huit?['Description '+(n+1),def(q,k)]:D.choix[k];
    const et=r?(k===q.a?' juste':k===r?' faux':' reste'):'';
    return '<button class="choixr '+(huit?fam(q.outil):fam(k))+et+'" data-a="rep" data-v="'+k+'"'+(r?' disabled':'')+'><b>'+c[0]+(r&&k===q.a?' <span class="ok">Bonne réponse</span>':r&&k===r?' <span class="ko">Ton choix</span>':'')+'</b>'+(r&&huit?titreF(k,D.noms[k]):'')+'<span>'+ins(c[1])+'</span></button>'}).join('')+'</div>'+
  '<div role="status">'+(r?'<div class="retour '+(juste?'oui':'non')+'"><b>'+(juste?'Oui, c’est ça.':'Pas tout à fait.')+'</b><p>'+ins(huit?explique(q):q.x)+'</p></div>':'')+'</div>'+
  (r?'<button class="cta" id="suite" data-a="suite">'+(P.i+1<P.file.length?'Continuer':'Voir mon résultat')+'</button>':'');
}
function explique(q){const e=q.o.find(k=>k[1]==='e'),i=q.o.find(k=>k[1]==='i');return D.noms[e]+' ('+e+') : regarde ce qui se présente dehors. '+D.noms[i]+' ('+i+') : s’appuie sur des repères intérieurs.'}
function vueFin(){
  const n=bons(),t=P.file.length,err=P.file.filter(i=>P.rep[i]!==Q.find(q=>q.id===i).a);
  const mot=!err.length?'Tu as les bases bien en main.':n>=t*.7?'Les bases sont là. Revois tranquillement ce qui a coincé.':'C’est normal au début : ces notions s’apprennent en les pratiquant.';
  return '<div class="card"><h2 id="q" tabindex="-1">'+n+' sur '+t+' du premier coup</h2><p>'+mot+'</p>'+(complet()?'<div class="bilan">'+D.manches.map(m=>{const l=Q.filter(q=>q.m===m),b=l.filter(q=>P.rep[q.id]===q.a).length;return '<div class="ligne"><span>'+m.nom+'</span><b>'+b+' / '+l.length+'</b></div>'}).join('')+'</div>':'')+
  (err.length?'<button class="cta" data-a="erreurs">Revoir '+(err.length>1?'mes '+err.length+' erreurs':'mon erreur')+'</button>':'')+'<button class="'+(err.length?'sec':'cta')+'" data-a="neuf">Rejouer depuis le début</button></div>'+
  '<div class="card"><b>Et après ?</b><p>Au niveau intermédiaire, tu reconnais les huit fonctions dans des scènes de tous les jours.</p><a class="sec" href="'+D.liens.suite+'">Passer au niveau 2</a><a class="sec" href="'+D.liens.fonctions+'">Relire les 8 fonctions</a><a class="sec" href="'+D.liens.jouer+'">Voir les niveaux</a></div>';
}
function rendre(f){el.innerHTML=accueil?vueAccueil():P.i>=P.file.length?vueFin():vueQuestion();const n=f&&document.getElementById(f);if(n)n.focus({preventScroll:f!=='suite'})}
el.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='rep'){const q=cur();if(P.rep[q.id])return;P.rep[q.id]=b.dataset.v;P.le=moment();save();rendre('suite');document.getElementById('suite').scrollIntoView({block:'nearest'});return}
  if(a==='suite'){P.i++;if(P.i>=P.file.length&&complet()){P.fini=true;consigner('Jeu débutant : partie terminée');(P.parties=P.parties||[]).push({le:moment(),ok:bons(),sur:Q.length});P.parties=P.parties.slice(-20);P.meilleur=Math.max(P.meilleur,bons())}}
  if(a==='neuf'){accueil=false;consigner('Jeu débutant : partie commencée');P=neuf()}
  if(a==='erreurs')P=neuf(P.file.filter(i=>P.rep[i]!==Q.find(q=>q.id===i).a));
  save();rendre('q');el.scrollIntoView({block:'start'});
});
rendre();
