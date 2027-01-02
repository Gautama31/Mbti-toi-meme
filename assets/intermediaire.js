// Niveau intermédiaire : les 32 scènes de la V1, par séries de 8, avec des indices gradués.
import {FONCTIONS,famille} from './regles.js?v=8905818f93';
import {F,sig,signer,titreF,motA} from './signes-ui.js?v=8905818f93';
import {enchainer} from './auto.js?v=8905818f93';
import {lireJeu,ecrireJeu,moment,consigner} from './voyage.js?v=8905818f93';
const D=JSON.parse(document.getElementById('jeu').textContent),el=document.getElementById('partie'),S=D.scenes,N=S.length,PAS=8;
const ins=x=>x.replace(/ ([?!:;»])/g,'\u00a0$1').replace(/« /g,'«\u00a0');
/** Ordre mélangé, sans deux fonctions de même mode à la suite. */
function melange(){
  for(let t=0;t<200;t++){const r=[...S.keys()].sort(()=>Math.random()-.5),o=[];
    while(r.length){const k=r.findIndex(x=>!o.length||S[x].f[0]!==S[o[o.length-1]].f[0]);if(k<0)break;o.push(r.splice(k,1)[0])}
    if(o.length===N)return o}
  return [...S.keys()]}
let P=lireJeu('intermediaire');
if(!P||!Array.isArray(P.ordre)||P.ordre.length!==N||new Set(P.ordre).size!==N||!P.ordre.every(k=>S[k])||!P.essais||!(P.i>=0&&P.i<=N))P=null;
const neuf=()=>({ordre:melange(),i:0,essais:{},vu:{},pause:0,meilleur:P&&P.meilleur||0,fini:!!(P&&P.fini),parties:P&&P.parties||[]});
let accueil=!P||P.i>=N;if(!P)P=neuf();
const save=()=>ecrireJeu('intermediaire',P);
const reussi=k=>P.essais[k]&&P.essais[k][0]===S[k].f;
const nb=(a,b)=>P.ordre.slice(a,b).filter(reussi).length;
function indice(g,f,n){
  const m={S:'Sensation (S)',N:'iNtuition (N)',F:'Feeling (F)',T:'Thinking (T)'};
  if(famille(g)!==famille(f))return 'Indice : ici, il s’agit plutôt '+(famille(f)==='p'?'d’une prise d’information (perception)':'d’une prise de décision (jugement)')+'.';
  if(g[0]!==f[0])return n>1?'Indice : c’est du côté '+(f[0]==='N'?'de l’':f[0]==='S'?'de la ':'du ')+m[f[0]]+'.':'Bonne famille, mais pas le bon mode : '+(famille(f)==='p'?'S ou N ?':'F ou T ?');
  return 'Le bon mode ! Regarde maintenant l’attitude : extravertie (e), vers l’extérieur, ou introvertie (i), vers l’intérieur ?'}
function vAccueil(){return '<div class="card"><h2>Quelle fonction est à l’œuvre ?</h2><p>32 petites scènes de tous les jours, par séries de 8. Si tu te trompes, un indice te rapproche de la réponse.</p><p>Ces scènes forcent un peu le trait : dans la vraie vie, un seul geste ne suffit jamais à reconnaître une fonction.</p>'+(P.fini?'<p class="small">Ton meilleur score : '+P.meilleur+' sur '+N+' du premier coup.</p>':'')+'<button class="cta" data-a="neuf">'+(P.fini?'Une nouvelle série':'Commencer')+'</button></div><a class="sec" href="'+D.liens.debutant+'">Revoir les bases avec le niveau 1</a>'}
function vScene(){
  const k=P.ordre[P.i],q=S[k],e=P.essais[k]||[],ok=e.includes(q.f),fin=ok||P.vu[k],der=e[e.length-1];
  return '<div class="avance"><div class="ligne"><b>Série '+(Math.floor(P.i/PAS)+1)+' sur '+N/PAS+'</b><span>'+(P.i%PAS+1)+' / '+PAS+'</span></div><div class="jauge"><i style="width:'+(P.i%PAS+(fin?1:0))/PAS*100+'%"></i></div></div>'+
  '<blockquote id="q" tabindex="-1">'+ins(q.t)+'</blockquote>'+[['p','Prise d’information (perception)'],['j','Prise de décision (jugement)']].map(([c,n])=>'<p class="k">'+n+'</p><div class="grille">'+FONCTIONS.filter(f=>famille(f)===c).map(f=>'<button class="'+c+(fin&&f===q.f?' bon':e.includes(f)?' rate':'')+'" data-a="rep" data-v="'+f+'" aria-label="'+f+', '+motA(D.noms[f])+'"'+(fin||e.includes(f)?' disabled':'')+'>'+sig(f,17)+' '+f+'</button>').join('')+'</div>').join('')+
  '<div role="status">'+(fin?'<div class="retour"><b>'+(ok?e.length===1?'Oui, du premier coup !':'Oui, c’est ça.':'C’était celle-ci.')+'</b>'+titreF(q.f,D.noms[q.f])+'<p>'+ins(q.x)+'</p>'+(ok&&e.length===1?'':'<details class="indices"><summary>Relire la définition de '+F(q.f)+'</summary><p>'+ins(D.definitions[q.f])+'</p></details>')+'</div>':der?'<div class="retour"><b>Pas tout à fait.</b><p>'+indice(der,q.f,e.length)+'</p></div>':'')+'</div>'+
  (fin?'<button class="cta" id="suite" data-a="suite">Continuer</button>':der?'<button class="link" data-a="voir">Voir la réponse</button>':'')}
function confusions(){const c={};P.ordre.slice(0,P.i).forEach(k=>{const e=P.essais[k];if(e&&e[0]!==S[k].f){const p=[S[k].f,e[0]].sort().join(' et ');c[p]=(c[p]||0)+1}});return Object.entries(c).sort((a,b)=>b[1]-a[1]).filter(x=>x[1]>1).slice(0,2)}
const cf=()=>{const c=confusions();return c.length?'<p>Tu confonds surtout '+c.map(([p])=>p.split(' et ').map(F).join(' et ')).join(', puis ')+'. Compare-les tranquillement.</p><a class="sec" href="'+D.liens.fonctions+'">Relire les 8 fonctions</a>':''};
function vPause(){const s=P.i/PAS;return '<div class="card"><h2 id="q" tabindex="-1">Série '+s+' terminée</h2><p>'+nb(P.i-PAS,P.i)+' sur '+PAS+' du premier coup.</p>'+cf()+'<button class="cta" data-a="reprendre">Série '+(s+1)+'</button></div><a class="link" href="'+D.liens.jouer+'">M’arrêter là pour l’instant</a>'}
function vFin(){const n=nb(0,N);return '<div class="card"><h2 id="q" tabindex="-1">'+n+' sur '+N+' du premier coup</h2><p>'+(n>=26?'Très bel œil : tu reconnais les fonctions dans la vie de tous les jours.':n>=16?'Bonne base. L’attitude (i ou e) est souvent ce qui se travaille le plus.':'Un bon début : refais une série, les images vont s’installer.')+'</p>'+cf()+'<button class="cta" data-a="neuf">Rejouer dans un autre ordre</button><a class="sec" href="'+D.liens.suite+'">Passer au niveau 3</a></div>'}
function rendre(f){el.innerHTML=accueil?vAccueil():P.i>=N?vFin():P.pause?vPause():vScene();const n=f&&document.getElementById(f);if(n)n.focus({preventScroll:f!=='suite'})}
el.addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b)return;const a=b.dataset.a,k=P.ordre[P.i];
  if(a==='rep'){const q=S[k],t=P.essais[k]||(P.essais[k]=[]);if(P.vu[k]||t.includes(q.f))return;t.push(b.dataset.v);P.le=moment();if(t.length>=4&&!t.includes(q.f))P.vu[k]=1;save();const f=P.vu[k]||t.includes(q.f);rendre(f?'suite':null);el.querySelector('.retour').scrollIntoView({block:'nearest'});if(f){const s=document.getElementById('suite');if(t.includes(q.f))enchainer(s,el.querySelector('.retour p').innerText);(s.nextElementSibling||s).scrollIntoView({block:'nearest'})}return}
  if(a==='voir'){P.vu[k]=1;save();rendre('suite');return}
  if(a==='suite'){P.i++;P.pause=P.i<N&&P.i%PAS===0?1:0;if(P.i>=N){P.fini=true;consigner('Jeu intermédiaire : partie terminée');(P.parties=P.parties||[]).push({le:moment(),ok:nb(0,N),sur:N});P.parties=P.parties.slice(-20);P.meilleur=Math.max(P.meilleur,nb(0,N))}}
  if(a==='reprendre')P.pause=0;if(a==='neuf'){accueil=false;consigner('Jeu intermédiaire : partie commencée');P=neuf()}
  save();rendre('q');el.scrollIntoView({block:'start'})});
rendre();
