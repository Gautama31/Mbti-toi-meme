// Page « Trouver mon type » : échauffement, labyrinthe, résultat, réponses modifiables.
import * as M from './moteur.js?v=b5df75017a';
import * as L from './labyrinthe.js?v=b5df75017a';
import {pile,famille,estType} from './regles.js?v=b5df75017a';
import {sig,mot,F} from './signes-ui.js?v=b5df75017a';
import {nom} from './types-ui.js?v=b5df75017a';
import {compter} from './compteur.js?v=b5df75017a';
import {moment,consigner,lire,retenir} from './voyage.js?v=b5df75017a';
const el=document.getElementById('test'),B=el.dataset.base;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const ins=x=>esc(x).replace(/ ([?!:;»])/g,'\u00a0$1').replace(/« /g,'«\u00a0');
const SW=M.SW,NSW=SW.length;let st=L.charger(),mt=null,sur=false;
if(location.hash==='#scenes'&&st.v!=='sc'){L.avancer();L.garder()}
history.replaceState(null,'',location.pathname);
if(st.v==='sc'&&(!st.cur||!L.scene())){L.avancer();L.garder()}
const auto=d=>st.auto!==false&&!st.edit&&st.v==='sc'&&d&&d.sel.length>0&&!d.chip;
const fait=()=>Object.keys(st.sw).length;

function vIntro(){
  const v=lire(),n=st.order.length,sw=st.si>=NSW,fini=v.test&&n;
  return '<h1>Trouver mon type</h1><p class="lead">Un test pour t’aider à te reconnaître, jamais pour te coller une étiquette.</p>'+
  '<div class="famh p"><b>Avant de commencer</b><span>On se sert tous des huit fonctions. Ici, rien n’est binaire : il ne s’agit pas de dire oui ou non, ni de te ranger dans une case. On cherche ton <strong>réflexe premier</strong>, ce vers quoi tu vas spontanément. Ce sont des tendances et des préférences, jamais des capacités.</span></div>'+
  '<div class="card avantrep"><h2>🧘 Avant de répondre : trouve ton réflexe premier</h2><p>Pour chaque scène, ne cherche pas ce que tu ferais aujourd’hui, ni ce que tu as fait la dernière fois. Demande-toi plutôt :</p><ul><li>D’habitude, le plus souvent, vers quoi je vais naturellement ?</li><li>Sans effort, sans regard extérieur : pas le moi du travail, ni celui qu’on attend de moi.</li><li>Pas ce que j’admire ou que j’aimerais être, mais ce qui me vient tout seul.</li></ul></div>'+
  (v.type&&!n?'<p class="small">Tu as indiqué <b>'+v.type+'</b>. Le test ne part pas de là : il ajoute seulement, si besoin, une ou deux scènes pour comparer.</p>':'')+
  '<ol class="niveaux un"><li class="'+(sw?'':'ouvert')+'"><div><span class="niv">1 · Environ 1 minute</span><b>L’échauffement</b><span class="d">16 phrases, au premier ressenti. Elles comptent très peu dans le résultat.</span><button class="'+(sw||n?'sec':'cta')+'" data-a="sw">'+(sw?fait()?'Refaire l’échauffement':'Faire l’échauffement':st.si?'Reprendre, phrase '+(st.si+1):'Commencer par l’échauffement')+'</button></div></li>'+
  '<li class="'+(sw||n?'ouvert':'')+'"><div><span class="niv">2 · Environ 5 minutes</span><b>Le labyrinthe</b><span class="d">Des scènes de la vie, une par écran. Une quinzaine si tes réponses sont nettes, un peu plus si tu hésites.</span><button class="'+(sw||n?'cta':'sec')+'" data-a="jouer">'+(fini?'Voir mon résultat':n?'Reprendre le labyrinthe':sw?'Entrer dans le labyrinthe':'Passer l’échauffement')+'</button></div></li></ol>'+
  (n||fait()?'<div class="actions">'+(n?'<button class="sec" data-a="cn">Revoir mes réponses</button>':'')+bRaz()+'</div>':'')+
  '<p class="small">Tes réponses restent sur cet appareil. Ce test est encore à l’épreuve : tes retours aident à l’améliorer.</p>';
}
const bRaz=()=>'<button class="link" data-a="raz">'+(sur?'Toucher encore pour effacer mes réponses':'Recommencer à zéro')+'</button>';
const barre=(g,d,p)=>'<div class="avance"><div class="ligne"><b>'+g+'</b><span>'+d+'</span></div><div class="jauge"><i style="width:'+p+'%"></i></div></div>';
function vSw(){
  const i=st.si;return barre('Échauffement',(i+1)+' / '+NSW,i/NSW*100)+'<h1 class="moyen">D’habitude, ça te ressemble ?</h1><div class="carte" id="carte"><p>'+ins(SW[i].t)+'</p></div>'+
  '<div class="trois"><button class="sec non" data-a="rsw" data-v="n">Pas moi</button><button class="sec" data-a="rsw" data-v="d">Ça dépend</button><button class="sec oui" data-a="rsw" data-v="y">C’est moi</button></div>'+
  '<p class="small centre">Tu peux aussi glisser la carte : à droite pour oui, à gauche pour non.</p><div class="ligne">'+(i?'<button class="link" data-a="swprec">← Phrase précédente</button>':'<span></span>')+'<button class="link" data-a="swpasse">Passer l’échauffement</button></div>';
}
const ETAPE={1:'Tes deux préférences',2:'Leur attitude',3:'Laquelle vient en premier',4:'Dernières vérifications'};
/** Une seule fois par test : les deux premières fonctions sont trouvées, on va chercher laquelle vient en premier. */
const pause=()=>{if(st.v!=='sc'||st.edit||st.halte||!st.order.length)return null;const h=M.compute();
  return h.step===3&&h.pair&&!st.order.some(id=>{const c=M.getScene(id,st.ans[id].pair);return c&&c.st==='ord'})?h.pair:null};
const vPause=([a,b])=>'<div class="card halte"><p class="niv">Point d’étape</p><h1 class="moyen" id="q" tabindex="-1">Tes deux premières fonctions se dessinent</h1><ul><li>Trouver les deux</li><li aria-current="step">Voir laquelle passe devant</li></ul>'+
  '<p>Les prochaines questions vont ressembler aux précédentes, mais le but change. On ne cherche plus ce qui te ressemble : on cherche ce qui vient en premier, même quand rien ne t’est demandé.</p><p>Les deux réponses te parleront peut-être. C’est normal : choisis celle qui arrive avant l’autre.</p>'+
  '<button class="cta" data-a="halte">Départager</button><details class="indices"><summary>Voir lesquelles</summary><p class="small">'+F(a)+' et '+F(b)+'. Les connaître peut influencer tes réponses.</p></details></div>'+
  '<div class="ligne"><button class="link" data-a="prec">← Changer ma dernière réponse</button></div>';
function vSc(){
  const d=st.draft||{sel:[],chip:null,text:''},s=L.scene(),h=M.compute(),n=st.edit?st.order.indexOf(s.id)+1:st.order.length+1,au=auto(d);
  const ordre=M.perm(s.ch.length,s.id+(s.st==='ord'?s.ch.map(c=>c.k).join(''):'v1')),can=d.sel.length||d.chip==='none'||d.chip==='dep'||(d.chip&&d.text.trim());
  return (st.edit?'<p class="niv">Tu modifies ta réponse à la scène '+n+'</p>':barre('Étape '+h.step+' sur 4 · '+mot(ETAPE[h.step]),'Scène '+n,[0,8,38,66,92][h.step]))+
  '<p class="k">'+mot(M.CTX[s.ctx])+(s.st==='axis'||s.st==='grip'?' · '+mot('Vérification'):'')+'</p><h1 class="moyen" id="q" tabindex="-1">'+ins(s.title)+'</h1><p class="scene">'+ins(s.text)+'</p>'+
  '<div class="rep" role="group" aria-label="Réponses">'+ordre.map(i=>'<button class="choixr n" data-a="pick" data-v="'+i+'" aria-pressed="'+d.sel.includes(i)+'"><span>'+ins(s.ch[i].t)+'</span></button>').join('')+'</div>'+
  '<p class="small">'+(au?(d.sel.length>1?'Plusieurs réponses : chacune compte un peu. ':'')+'La suite arrive toute seule. Une autre réponse te parle aussi ? Touche-la vite.':d.sel.length>1?'Plusieurs réponses : chacune compte un peu.':'D’habitude, le plus souvent. Pas la dernière fois, ni l’idéal. Tu peux en choisir plusieurs.')+'</p>'+
  '<div class="chips">'+[['dep','Ça dépend'],['none','Aucune'],['free','Le dire autrement']].map(([v,t])=>'<button class="chip" data-a="chip" data-v="'+v+'" aria-pressed="'+(d.chip===v)+'">'+t+'</button>').join('')+'</div>'+
  (d.chip==='dep'||d.chip==='free'?'<label class="libre"><span>'+(d.chip==='dep'?'De quoi ça dépend ? (facultatif)':'Avec tes mots')+'</span><textarea id="txt">'+esc(d.text)+'</textarea><span class="small">Gardé avec tes réponses, sur cet appareil. Ça ne change pas le calcul.</span></label>':'')+
  '<button class="cta'+(au?' auto':'')+'" data-a="valid"'+(can?'':' disabled')+'><span>'+(st.edit?'Enregistrer':au?'Suivante':'Valider')+'</span></button>'+
  '<div class="ligne"><button class="link" data-a="'+(st.edit?'cn':'prec')+'"'+(!st.edit&&!st.order.length?' hidden':'')+'>'+(st.edit?'Annuler':'← Changer ma dernière réponse')+'</button>'+(st.edit?'':'<button class="link" data-a="auto" role="switch" aria-checked="'+(st.auto!==false)+'">Suite auto : '+(st.auto!==false?'oui':'non')+'</button>')+'</div>'+
  (st.edit?'':'<details class="indices"><summary>Où en est l’hypothèse ?</summary><p class="small">À regarder plutôt à la fin : la connaître peut influencer tes réponses.</p><p><b>'+M.label(h).map(x=>mot(ins(x))).join(' : ')+'</b></p><p class="small">'+ins(st.why||'')+'</p></details>');
}
function vFin(){
  const v=lire(),r=v.test,h=M.compute();
  if(!r)return '<h1>Pas encore de conclusion</h1><p class="lead">Plutôt que d’inventer un résultat, voici ce qui reste ouvert.</p><div class="card"><p>'+ins(M.missing(h))+'</p><button class="cta" data-a="cn">Revoir mes réponses</button></div>';
  const p=pile(r),mien=v.type,plus=L.suivant(h);
  return '<div class="revele"><p>Ton hypothèse, aujourd’hui</p><strong>'+r+'</strong><em>'+nom(r)+'</em><div>'+p.slice(0,2).map((f,i)=>'<span class="'+famille(f)+'">'+sig(f,i?38:52)+'<b>'+f+'</b><small>'+(i?'Parent':'Héros')+'</small></span>').join('')+'</div></div>'+
  (h.step===3?'<p>L’ordre de tes deux fonctions reste ouvert : '+M.typeOf(h.lo,h.hi)+' est aussi possible.</p>':'')+
  (st.avant&&mien===r?'<div class="contexte"><p>Tu avais <b>'+st.avant+'</b> en tête, le test propose <b>'+r+'</b>. Ton portrait suit maintenant '+r+'.</p><button class="sec" data-a="type" data-v="'+st.avant+'">Garder plutôt '+st.avant+'</button></div>'
   :mien&&mien!==r?'<div class="contexte"><p>Tu as gardé <b>'+mien+'</b>. Ton portrait suit ton choix.</p><button class="sec" data-a="type" data-v="'+r+'">Prendre le résultat du test : '+r+'</button></div>':'')+
  '<p>Une hypothèse, pas une étiquette : tu gardes le dernier mot.</p><div class="actions"><a class="cta" href="'+B+'portrait/">Découvrir mon portrait'+(mien?' : '+mien:'')+'</a><a class="sec" href="'+B+'contre-validation/">Contre-valider en 6 questions</a></div>'+
  (plus?'<button class="link" data-a="jouer">Affiner avec une autre scène</button>':'')+'<button class="link" data-a="cn">Revoir ou modifier mes réponses</button>'+bRaz();
}
function texte(id){const a=st.ans[id],s=M.getScene(id,a.pair),tel=x=>'<span data-tel>'+ins(x)+'</span>',o=a.sel.map(i=>s.ch[i]&&s.ch[i].t).filter(Boolean).map(ins);
  if(a.chip==='dep')o.push('Ça dépend'+(a.text?' : '+tel(a.text):''));if(a.chip==='none')o.push('Aucune');if(a.chip==='free')o.push('«\u00a0'+tel(a.text)+'\u00a0»');return o.map((x,i)=>'<span class="rp">'+x+'</span>').join('<br>')}
function vCn(){
  return '<h1>Mes réponses</h1><p class="lead">Change une réponse quand tu veux : tout se recalcule, et ton type avec.</p><button class="cta" data-a="jouer">'+(suite()?'Continuer le labyrinthe':'Voir mon résultat')+'</button><div class="liste-rep">'+
  st.order.filter(id=>st.ans[id]&&M.getScene(id,st.ans[id].pair)).map((id,k)=>{const s=M.getScene(id,st.ans[id].pair);return '<div class="card"><p class="k">Scène '+(k+1)+' · '+mot(M.CTX[s.ctx])+'</p><b>'+ins(s.title)+'</b><p>'+texte(id)+'</p><button class="link" data-a="edit" data-v="'+id+'">Modifier</button></div>'}).join('')+'</div>'+
  (fait()?'<details class="pli"><summary>L’échauffement</summary><div>'+SW.map((c,i)=>st.sw[i]?'<div class="lsw"><p>'+ins(c.t)+'</p><div class="chips">'+[['y','C’est moi'],['n','Pas moi'],['d','Ça dépend']].map(([v,t])=>'<button class="chip" data-a="swset" data-i="'+i+'" data-v="'+v+'" aria-pressed="'+(st.sw[i]===v)+'">'+t+'</button>').join('')+'</div></div>':'').join('')+'</div></details>':'')+bRaz();
}
const suite=()=>!!L.suivant(M.compute());
function rendre(haut){
  clearTimeout(mt);L.garder();
  const pa=pause();el.innerHTML=pa?vPause(pa):({intro:vIntro,sw:vSw,sc:vSc,fin:vFin,cn:vCn}[st.v]||vIntro)();
  document.body.classList.toggle('enjeu',st.v==='sw'||st.v==='sc');
  if(haut)scrollTo(0,0);
  if(auto(st.draft)){const id=st.cur;mt=setTimeout(()=>{if(st.v==='sc'&&st.cur===id&&auto(st.draft)){L.valider();rendre(true)}},1800)}
  if(st.v==='sw')glisser();
}
function agir(a,v,b){
  let haut=true;if(a!=='raz')sur=false;
  if(a==='sw'){if(st.si>=NSW){st.si=0}st.v='sw'}
  else if(a==='rsw'){if(!st.si)consigner('Échauffement : première phrase');st.sw[st.si]=v;st.swLe=moment();st.si++;compter('echauffement-'+st.si,1);if(st.si>=NSW){st.v='intro';consigner('Échauffement terminé')}}
  else if(a==='swprec')st.si=Math.max(0,st.si-1);
  else if(a==='swpasse'){st.si=NSW;st.v='intro'}
  else if(a==='jouer'){if(st.si<NSW)st.si=NSW;const x=lire();if(!st.order.length)consigner('Labyrinthe : première scène');if(!st.order.length)st.pre=x.type&&x.origine!=='test'?x.type:null;L.avancer()}
  else if(a==='pick'){const i=+v,d=st.draft||(st.draft=L.brouillon());d.sel=d.sel.includes(i)?d.sel.filter(x=>x!==i):d.sel.concat(i);if(d.sel.length&&d.chip==='none')d.chip=null;haut=false}
  else if(a==='chip'){const d=st.draft||(st.draft=L.brouillon());d.chip=d.chip===v?null:v;if(d.chip==='none')d.sel=[];haut=false}
  else if(a==='halte'){st.halte=true;compter('pause-departager',1)}
  else if(a==='valid')L.valider();
  else if(a==='prec'){const id=st.order[st.order.length-1];st.cur=id;st.edit=true;st.draft=JSON.parse(JSON.stringify(st.ans[id]));st.retour=1}
  else if(a==='edit'){st.cur=v;st.edit=true;st.draft=JSON.parse(JSON.stringify(st.ans[v]));st.v='sc'}
  else if(a==='cn'){st.edit=false;st.draft=null;st.cur=null;st.v='cn'}
  else if(a==='auto'){st.auto=st.auto===false;haut=false}
  else if(a==='swset'){st.sw[+b.dataset.i]=v;haut=false}
  else if(a==='type'){if(estType(v))retenir(v,v===lire().test?'test':'choisi');haut=false}
  else if(a==='raz'){if(!sur){sur=true;haut=false}else{sur=false;L.vider();st=L.st}}
  if(st.retour&&(a==='valid'||a==='cn')){delete st.retour;L.avancer()}
  rendre(haut);
  if(!haut){const n=el.querySelector('[data-a="'+a+'"]'+(v!=null?'[data-v="'+v+'"]':'')+(b.dataset.i?'[data-i="'+b.dataset.i+'"]':''));if(n)n.focus({preventScroll:true})}
}
function glisser(){
  const c=document.getElementById('carte');let x0=null,dx=0;
  c.onpointerdown=e=>{x0=e.clientX;dx=0;c.setPointerCapture(e.pointerId)};
  c.onpointermove=e=>{if(x0===null)return;dx=e.clientX-x0;c.style.transform='translateX('+dx+'px) rotate('+dx/30+'deg)';c.dataset.vers=dx>50?'oui':dx<-50?'non':''};
  c.onpointerup=()=>{if(x0===null)return;x0=null;if(Math.abs(dx)>80)agir('rsw',dx>0?'y':'n',c);else{c.style.transform='';c.dataset.vers=''}};
  c.onpointercancel=()=>{x0=null;c.style.transform='';c.dataset.vers=''};
}
el.addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(b)agir(b.dataset.a,b.dataset.v,b)});
el.addEventListener('input',e=>{if(e.target.id==='txt'&&st.draft){st.draft.text=e.target.value;L.garder();const b=el.querySelector('[data-a=valid]'),d=st.draft;b.disabled=!(d.sel.length||d.chip==='dep'||d.text.trim())}});
// Retour depuis une autre page (historique) : relire l'état à jour.
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
rendre();
