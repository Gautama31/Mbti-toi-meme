// Niveau confirmé : « Devine le type », les conversations SMS de la V1.
// En plus : tout afficher, pause, vitesse, indices gradués, élisions.
import {compter} from './compteur.js?v=71f7d5d684';
import {TYPES,pile,famille} from './regles.js?v=71f7d5d684';
import {F,sig,mot,motA} from './signes-ui.js?v=71f7d5d684';
import {etiquette,nom} from './types-ui.js?v=71f7d5d684';
import {lireJeu,ecrireJeu,moment,consigner} from './voyage.js?v=71f7d5d684';
const D=JSON.parse(document.getElementById('jeu').textContent),el=document.getElementById('partie'),CV=D.conversations,B=D.liens;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const ins=x=>esc(x).replace(/ ([?!:;»])/g,'\u00a0$1').replace(/« /g,'«\u00a0');
const de=n=>(/^[AEIOUYÉÈÊÎÔÂH]/i.test(n)&&!/^Y[aeiou]/i.test(n)?'d’':'de ')+mot(n);
const PORTES=[['tous','Au hasard','Les 16 types, aucun indice',()=>true],['NF','NF','Les idéalistes',t=>t[1]==='N'&&t[2]==='F'],['NT','NT','Les rationnels',t=>t[1]==='N'&&t[2]==='T'],['SJ','SJ','Les gardiens',t=>t[1]==='S'&&t[3]==='J'],['SP','SP','Les artisans',t=>t[1]==='S'&&t[3]==='P'],['I','Introvertis','8 types',t=>t[0]==='I'],['E','Extravertis','8 types',t=>t[0]==='E']];
let J=lireJeu('confirme');if(!J||!Array.isArray(J.vus))J={vus:[],ok:0,n:0,trouves:[],vitesse:1};
J.trouves=Array.isArray(J.trouves)?J.trouves:[];J.histo=Array.isArray(J.histo)?J.histo:[];
const save=()=>ecrireJeu('confirme',J),VIT=[['Lent',1.7],['Normal',1],['Rapide',.45]];
let S=null,mt=null;const doux=()=>matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth';
function tirer(p){
  const pool=CV.filter(c=>p[3](c.type));let f=pool.filter(c=>!J.vus.includes(c.id));
  if(!f.length){const der=S&&S.c.id;J.vus=J.vus.filter(id=>!pool.some(c=>c.id===id));f=pool.filter(c=>c.id!==der)}
  S={p,c:f[Math.floor(Math.random()*f.length)],i:0,essais:[],su:false,pause:false};
}
function vAccueil(){
  return '<div class="card"><p>Une conversation défile. Un seul personnage est typé, et il force volontairement le trait. Lis, puis trouve son type.</p><p class="small">'+(J.n?J.ok+(J.ok>1?' trouvés':' trouvé')+' du premier coup sur '+J.n+' · '+J.trouves.length+' types reconnus sur 16':'Aucune partie jouée pour l’instant.')+'</p></div>'+
  '<h2>Par quelle porte entrer ?</h2><div class="portes">'+PORTES.map((p,i)=>'<button class="'+(i?'':'grande')+'" data-a="porte" data-v="'+i+'"><b>'+p[1]+'</b><span>'+p[2]+'</span></button>').join('')+'</div>'+
  '<details class="pli"><summary>Flemme de laisser au hasard</summary><div><p>Choisis un type : sa conversation défile comme les autres. Ça ne compte pas dans le score, puisque tu connais déjà la réponse.</p><div class="grille types">'+TYPES.map(t=>'<button data-a="lire" data-v="'+t+'">'+etiquette(t)+'</button>').join('')+'</div></div></details>';
}
function bulle(m,c,etat){
  if(m[0]==='—')return '<p class="sep2">'+ins(m[1])+'</p>';const moi=m[0]===c.name;let h='<div class="bulle '+(moi?'moi':'')+'"><span class="qui">'+esc(m[0])+'</span><span class="dit">'+ins(m[1])+'</span>';
  if(S.su&&moi&&m[2]){const pl=pile(c.type);h+=m[2].split('+').map(f=>{const i=pl.indexOf(f);if(i===3)etat.inf=true;return '<span class="note '+famille(f)+'"><b>'+sig(f,16)+' '+f+' · '+mot(D.positions[i])+'</b> '+mot(ins(D.etiquettes[f][i]))+'</span>'}).join('');
    if(etat.inf&&!etat.dit){etat.dit=true;h+='<span class="cari">'+mot(ins(D.caricature))+' '+mot(ins(c.surprise))+'</span>'}}
  return h+'</div>';
}
/** « Flemme » : la personne a choisi le type elle-même. À la place des indices, on la taquine, puis on lui répète son type. */
function rappel(){const n=S.essais.length,t=S.c.type;return '<p><b>'+(n<2?'Ah oui, quand même\u00a0! Même quand tu choisis le type, tu as du mal.':n<3?'Non, mais on te rappelle que c’est toi qui as choisi.':n<4?t+', on t’a dit.':t+(document.documentElement.lang==='fr'?'\u00a0!':'!'))+'</b></p>'}
/** Indices de plus en plus précis, sans donner la réponse. */
function indice(g){
  const c=S.c,a=pile(g).slice(0,4),b=pile(c.type).slice(0,4),com=a.filter(f=>b.includes(f)),n=S.essais.length,nom=esc(c.name);
  let h='<b>'+(com.length===4?'Tout près !':com.length>=2||a[0]===b[0]?'Tu chauffes.':'Pas cette fois.')+'</b><p>'+(com.length===4?'Les quatre fonctions '+de(nom)+' sont bien celles d’un '+g+', mais dans un autre ordre.':com.length?g+' partage '+com.length+(com.length>1?' fonctions':' fonction')+' sur quatre avec '+mot(nom)+'.':'Aucune des quatre fonctions d’un '+g+' n’est chez '+mot(nom)+'.')+'</p>';
  if(n>=2&&com.length&&com.length<4)h+='<p>En commun : '+com.map(F).join(' et ')+'.</p>';
  if(n>=2&&com.length===4||n>=3)h+='<p>Son héros est une fonction de '+(famille(b[0])==='p'?'perception':'jugement')+' '+(b[0][1]==='e'?'extravertie':'introvertie')+'.</p>';
  return h+(n===1?'<p class="small">Relis ses messages : ce qui revient le plus trahit souvent son héros.</p>':'');
}
function vChat(){
  const c=S.c,M=c.msgs,n=S.su?M.length:S.i,fini=n>=M.length,etat={},autres=[...new Set(M.map(m=>m[0]).filter(x=>x!==c.name&&x!=='—'))];
  let h='<div class="ligne barrec"><button class="link" data-a="portes">← Changer de porte</button><span class="k">'+(S.lecture?'Flemme':S.p[1])+'</span></div>'+
  '<div class="contexte"><p>'+(S.su?'Le personnage typé est <b data-m>'+esc(c.name)+'</b> : '+c.type+'.':'Le personnage à deviner : <b data-m>'+esc(c.name)+'</b>.')+'</p></div>'+
  '<div class="tel"><div class="telh"><span aria-hidden="true" data-init>'+esc(c.name[0])+'</span><div><b>'+ins(c.title)+'</b><small>'+[c.name,...autres].map(x=>mot(esc(x))).join(', ')+'</small></div></div><div class="msgs" id="msgs">'+M.slice(0,n).map(m=>bulle(m,c,etat)).join('')+
  (fini?'':S.pause?'<p class="sep2">En pause</p>':'<div class="ecrit'+(M[n][0]===c.name?' moi':'')+'" aria-label="écrit"><i></i><i></i><i></i></div>')+'</div></div>';
  if(!fini)h+='<div class="cmd"><button class="sec" data-a="pause">'+(S.pause?'Reprendre':'Pause')+'</button><button class="sec" data-a="tout">Tout afficher</button><button class="sec" data-a="vitesse" aria-label="Vitesse : '+motA(VIT[J.vitesse][0])+'">'+VIT[J.vitesse][0]+'</button></div>';
  if(fini&&!S.su){const cand=TYPES.filter(S.p[3]);h+='<section id="deviner" class="pilev"><h2>Quel est le type '+de(esc(c.name))+' ?</h2>'+(S.essais.length?'<div class="retour" role="status">'+(S.lecture?rappel():indice(S.essais[S.essais.length-1]))+'</div>':'')+'<div class="grille types">'+cand.map(t=>'<button data-a="type" data-v="'+t+'"'+(S.essais.includes(t)?' disabled class="rate"':'')+'>'+etiquette(t)+'</button>').join('')+'</div>'+(S.essais.length&&!S.lecture?'<button class="link" data-a="voir">Voir la réponse</button>':'')+'</section>'}
  if(S.su){const pl=pile(c.type),won=S.essais.includes(c.type);h+='<section class="card" id="resultat"><h2>'+(won?S.lecture&&S.essais.length>4?'Ah, quand même\u00a0! ':'Bravo ! ':'')+mot(esc(c.name))+' est '+c.type+', '+mot(nom(c.type).toLowerCase())+'</h2><div class="pilet">'+pl.slice(0,4).map((f,i)=>'<p class="'+famille(f)+'"><b>'+(i+1)+' · '+sig(f,18)+' '+f+'</b> '+mot(D.positions[i])+' : '+mot(ins(D.etiquettes[f][i]))+'</p>').join('')+'</div><p class="small">Dans la conversation, chaque message '+de(esc(c.name))+' porte sa fonction et sa place. Ces étiquettes sont le corrigé d’une fiction : on ne type pas quelqu’un sur une phrase.</p><button class="sec" data-a="relire">Relire la conversation annotée</button><a class="sec" href="'+B.labo+'?type='+c.type+'">Ouvrir '+c.type+' au laboratoire</a>'+(S.lecture?'<button class="cta" data-a="portes">Choisir un autre type</button>':'<button class="cta" data-a="encore">Une autre conversation'+(S.p[0]==='tous'?'':' ('+mot(S.p[1])+')')+'</button>')+'</section>'}
  return h;
}
function rendre(){
  clearTimeout(mt);el.innerHTML=S?vChat():vAccueil();document.body.classList.toggle('enjeu',!!S);
  if(S&&!S.su&&!S.pause&&S.i<S.c.msgs.length){const m=S.c.msgs[S.i];mt=setTimeout(avancer,(m[0]==='—'?840:Math.min(3120,840+m[1].length*26.4))*VIT[J.vitesse][1])}
}
function avancer(){
  if(!S||S.su)return;S.i=Math.min(S.c.msgs.length,S.i+1);rendre();
  const z=S.i>=S.c.msgs.length?document.getElementById('msgs').lastElementChild:document.querySelector('.cmd');
  // Suivre la conversation seulement si la personne est déjà en bas : pas de défilement forcé pendant une relecture.
  const r=z.getBoundingClientRect();if(r.top>innerHeight-150&&r.top<innerHeight+260)scrollBy({top:r.bottom-innerHeight+96,behavior:doux()});
}
const aller=id=>{const z=document.getElementById(id);if(z)z.scrollIntoView({behavior:doux(),block:'start'})};
function noter(juste){if(S.lecture||S.note)return;S.note=1;compter((juste?'jeu-trouve-':'jeu-rate-')+S.c.type);consigner('Jeu confirmé : conversation « '+S.c.title+' », réponse donnée');J.n++;if(juste)J.ok++;if(!J.vus.includes(S.c.id))J.vus.push(S.c.id)}
el.addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v;
  if(a==='porte'){tirer(PORTES[+v]);rendre();scrollTo(0,0)}
  else if(a==='lire'){compter('jeu-flemme');S={p:PORTES[0],c:CV.find(c=>c.type===v),i:0,essais:[],su:false,pause:false,lecture:true};consigner('Jeu confirmé : conversation « '+S.c.title+' » choisie sans hasard');rendre();scrollTo(0,0)}
  else if(a==='portes'){S=null;rendre();scrollTo(0,0)}
  else if(a==='pause'){S.pause=!S.pause;rendre()}
  else if(a==='vitesse'){J.vitesse=(J.vitesse+1)%3;save();rendre()}
  else if(a==='tout'){S.i=S.c.msgs.length;rendre()}
  else if(a==='type'){noter(v===S.c.type);S.essais.push(v);if(!S.lecture){if(!S.h){S.h={id:S.c.id,le:moment(),porte:S.p[1],essais:[]};J.histo=J.histo.concat(S.h).slice(-200)}S.h.essais.push(v)}if(v===S.c.type){S.su=true;if(S.essais.length===1&&!J.trouves.includes(v))J.trouves.push(v)}save();rendre();aller(S.su?'resultat':'deviner')}
  else if(a==='voir'){S.su=true;save();rendre();aller('resultat')}
  else if(a==='relire')scrollTo({top:0,behavior:doux()});
  else if(a==='encore'){tirer(S.p);rendre();scrollTo(0,0)}
});
if(!(J.vitesse in VIT))J.vitesse=1;
rendre();
