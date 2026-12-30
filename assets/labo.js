// Le laboratoire : construire un type par ses fonctions, ou partir d'un type, puis observer comment il réagit.
import {FONCTIONS,TYPES,pile,typeDe,secondaires,famille,estType,jumeau,inverse,ombre,typesAvec,memes} from './regles.js?v=9047bb4cc4';
import {etiquette,nom} from './types-ui.js?v=9047bb4cc4';
import {travail,ecouterTravail} from './travail.js?v=9047bb4cc4';
import {F,sig,signer,titreF,mot,motA} from './signes-ui.js?v=9047bb4cc4';
import {consigner,lire,ecrire,retenir,typeV1} from './voyage.js?v=9047bb4cc4';
const R=JSON.parse(document.getElementById('referentiel').textContent);
import {SIGNES as SIG} from './signes.js?v=9047bb4cc4';
const el=document.getElementById('labo');
const q=new URLSearchParams(location.search),s0=lire();
const demande=(q.get('type')||'').toUpperCase();
// Ordre voulu : lien partagé, puis type de la personne, puis dernier type observé, puis exemple.
let T=estType(demande)?demande:s0.type||s0.labo||'ENFP';
const dep=q.get('f');if(!estType(demande)&&FONCTIONS.includes(dep))T=typeDe(dep,secondaires(dep)[0]);
let sens=0,doigt=null,mode=q.get('par')==='fonctions'?'fonctions':'type',place=0,etat='naturel',autre=null;
const ins=x=>signer(x.replace(/ ([?!:;»])/g,'\u00a0$1').replace(/« /g,'«\u00a0'));
const p=x=>'<p>'+ins(x)+'</p>';
const maj=x=>x[0].toUpperCase()+x.slice(1);

function schema(pl){
  const X=[38,128,218,308],yL=104,yS=228,H=60,dy=(yL+yS)/2;
  const noeud=(f,i)=>{const sh=i>3,x=X[i%4],y=sh?yS:yL,c=famille(f),on=i===place;
    return '<g class="noeud '+c+(sh?' om':'')+(on?' on':'')+'" role="button" tabindex="0" data-a="place" data-v="'+i+'" aria-pressed="'+on+'" aria-label="'+(i+1)+', '+motA(R.positions[i].nom)+' : '+f+'">'+
    '<rect x="'+(x-39)+'" y="'+(y-32)+'" width="78" height="64" rx="15"/><text class="f" x="'+x+'" y="'+(y+3)+'">'+f+'</text><text class="r" x="'+x+'" y="'+(y+21)+'">'+R.positions[i].nom+'</text>'+
    '<g transform="translate('+(x+20)+' '+(y-28)+') scale(.27)">'+SIG[f]+'</g><circle cx="'+(x-32)+'" cy="'+(y-26)+'" r="8.5"/><text class="n" x="'+(x-32)+'" y="'+(y-22.6)+'">'+(i+1)+'</text></g>'};
  const t=(x,y,m,c='')=>'<text class="lb '+c+'" x="'+x+'" y="'+y+'">'+m+'</text>';
  return '<svg class="schema" viewBox="-4 12 354 252" role="group" aria-label="Pile de '+T+'">'+
   '<path class="arc" d="M38 '+(yL-36)+' C38 24 308 24 308 '+(yL-36)+'"/>'+t(173,28,'1 ↔ 4 miroir')+
   '<path class="tr" d="M79 '+yL+'H87M169 '+yL+'H177"/>'+t(83,yL+47,'contrepoids')+t(173,yL+47,'réponse')+
   '<path class="pt" d="M4 '+(dy+1)+'H342"/>'+t(263,dy-5,'LUMIÈRE','lu')+t(263,dy+14,'OMBRE','lo')+
   X.map(x=>'<path class="pt" d="M'+x+' '+(yL+H/2+6)+'V'+(yS-H/2-6)+'"/>').join('')+pl.map(noeud).join('')+'</svg>';
}
function detail(pl){
  const f=pl[place],P=R.positions[place],D=R.fonctions[f],c=famille(f),lum=place<4,ts=typesAvec(f,place).filter(t=>t!==T);
  return '<div class="detail '+c+'" aria-live="polite"><p class="k">'+(place+1)+' · '+mot(P.nom)+' · '+mot(P.repere)+'</p><h3 class="'+c+'">'+sig(f,24)+' '+f+' <small data-m>'+D.nom+'</small></h3><p class="ess">'+ins(D.essence)+'</p>'+
   (lum?'<p class="court"><span class="small">À cette place :</span> '+mot(ins(D.places[place].court))+'</p>'+p(D.places[place].manifestation)+'<p><span class="reg">'+(place%2?'Vigilance':'Élan')+'</span> <span class="small">: c’est le registre le plus fréquent à cette place</span></p>'+'<dl class="mur"><div><dt>Quand elle est encore jeune</dt><dd>'+ins(D.places[place].jeune)+'</dd></div><div><dt>Quand elle a mûri</dt><dd>'+ins(D.places[place].mur)+'</dd></div></dl>':'<dl class="mur"><div><dt>'+R.apprivoiser.subie+'</dt><dd>'+ins(D.ombre[place-4].subie)+'</dd></div><div><dt>'+R.apprivoiser.outil+'</dt><dd>'+ins(D.ombre[place-4].outil)+'</dd></div></dl><p class="court">'+R.apprivoiser.synthese+'</p>')+
   p(P.texte)+(ts.length?'<p class="small">Même place chez '+ts.map(t=>'<button class="tlien" data-a="type" data-v="'+t+'">'+t+'</button>').join(', ')+'</p>':'')+'<div class="defile">'+(place>0?'<button class="sec precedente" data-a="place" data-v="'+(place-1)+'">Fonction précédente\u00a0: '+pl[place-1]+'</button>':'')+(place<7?'<button class="sec suivante" data-a="place" data-v="'+(place+1)+'">Fonction suivante\u00a0: '+pl[place+1]+'</button>':'')+'</div></div>';
}
const ETATS=[['naturel','Au naturel'],['exces','En excès'],['stress','Sous stress'],['ombre','Son ombre']];
function reaction(pl){
  const X=R.types[T];
  if(etat==='naturel')return '<p class="court">En une phrase : '+mot(ins(X.phrase))+'</p>'+X.portrait.map(p).join('');
  if(etat==='exces')return '<h3>Sa force, quand plus rien ne la tempère</h3>'+p(X.exces.force)+'<h3>La boucle</h3>'+p(X.exces.boucle)+'<h3>La sortie</h3>'+p(X.exces.sortie);
  if(etat==='stress'){const i=pl[3],a=pl[1];return '<h3>Sa fonction inférieure, '+F(i)+', peut prendre le dessus</h3>'+p(maj(R.fonctions[i].debordement))+'<h3>Pour en sortir, s’appuyer sur '+F(a)+'</h3>'+p(maj(R.fonctions[a].appui)+'.')+'<p class="small">Une piste de lecture, pas un diagnostic : le stress a bien d’autres causes que le type.</p>'}
  const n=pl[4],A=R.apprivoiser;return '<h3>'+A.avant+'</h3>'+p(X.ombre.surgit)+'<p class="court">'+ins(X.ombre.phrase)+'</p><h3>'+A.titre+'</h3>'+A.textes.map(p).join('')+'<p>'+ins(A.premiere)+' '+F(n)+'. '+ins(A.modeles)+' '+typesAvec(n,0).map(t=>'<button class="tlien" data-a="type" data-v="'+t+'">'+t+'</button>').join(' et ')+'. '+ins(A.regarde)+'</p><h3>'+A.apres+'</h3><ul>'+X.ombre.atouts.map(a=>'<li>'+ins(a)+'</li>').join('')+'</ul><p class="clin">'+ins(A.clin)+'</p>';
}
function comparer(pl){
  const rel=[['jumeau',jumeau(T),'Même héros'],['inverse',inverse(T),'Son inverse'],['ombre',ombre(T),'Son ombre']];
  const B=autre||rel[0][1],pb=pile(B),r=rel.find(x=>x[1]===B),com=pl.slice(0,4).filter(f=>pb.slice(0,4).includes(f)).length;
  const dit=r?{jumeau:'Les deux commencent par '+F(pl[0])+'. C’est la fonction qui l’accompagne qui change tout le reste.',inverse:'Les quatre mêmes fonctions de lumière, dans l’ordre inverse : le héros de l’un est l’inférieure de l’autre.',ombre:'Les mêmes modes aux mêmes places, avec l’attitude inversée. C’est la pile d’ombre de '+T+'.'}[r[0]]
   :com?'Ils partagent '+com+' de leurs quatre fonctions de lumière.':'Aucune fonction de lumière en commun.';
  return '<div class="rel">'+rel.map(([k,t,n])=>'<button class="opt" data-a="autre" data-v="'+t+'" aria-pressed="'+(t===B)+'"><small>'+n+'</small><b>'+t+'</b><small>'+nom(t)+'</small></button>').join('')+'</div>'+
   '<label class="choix"><span>Ou un autre type</span><select data-a="autre">'+(r?'<option value="" selected>Choisir</option>':'')+TYPES.filter(t=>t!==T).map(t=>'<option'+(t===B&&!r?' selected':'')+'>'+t+'</option>').join('')+'</select></label>'+
   '<p>'+dit+'</p><table><thead><tr><th scope="col">Place</th><th scope="col">'+T+'</th><th scope="col">'+B+'</th></tr></thead><tbody>'+
   pl.map((f,i)=>'<tr'+(i===4?' class="sep"':'')+'><th scope="row">'+(i+1)+' · '+mot(R.positions[i].nom)+'</th><td>'+F(f)+'</td><td'+(pb[i]===f?' class="egal"':'')+'>'+F(pb[i])+'</td></tr>').join('')+
   '</tbody></table><button class="sec" data-a="type" data-v="'+B+'">Observer '+B+' au laboratoire</button>';
}
function meme(){
  return '<div class="card texte" id="memes"><h3>Mêmes fonctions, autre ordre</h3><p>Ces types ont les mêmes quatre fonctions de lumière que '+T+', à d’autres places. Ce qui vient facilement à l’un demande souvent plus d’effort à l’autre.</p><div class="memes">'+memes(T).map(t=>'<button data-a="type" data-v="'+t+'"><span><b>'+t+'</b><small>'+nom(t)+'</small></span><span class="suite">'+pile(t).slice(0,4).map(f=>'<i class="'+famille(f)+'">'+sig(f,20)+f+'</i>').join('')+'</span></button>').join('')+'</div>'+'<p class="small credit">Une partie de cette section s’inspire du guide de C.S. Joseph. Les textes sont de nous.</p><a class="lien" href="'+el.dataset.insp+'">Nos inspirations</a>'+'</div>';
}
function monType(){
  const m=lire().type,v1=typeV1();
  if(m===T)return '<p class="mien">C’est ton type. Le laboratoire s’ouvrira toujours dessus.</p>';
  if(m)return '<div class="deux"><button class="sec" data-a="type" data-v="'+m+'">Revenir à mon type, '+m+'</button><button class="link" data-a="mien">Mon type, c’est plutôt '+T+'</button></div>';
  if(v1)return '<div class="invite"><p>Tu as trouvé <b>'+v1+'</b> lors d’un test précédent.</p><button class="sec" data-a="v1" data-v="'+v1+'">En faire mon type ici</button></div>';
  return '<button class="link" data-a="mien">'+T+', c’est mon type</button>';
}
function rendre(foc){
  const pl=pile(T),[a,b]=pl;
  el.innerHTML='<div class="banc"><div class="card paillasse">'+
   '<div class="eq" aria-live="polite" aria-label="'+a+' plus '+b+' égale '+T+'"><span class="tube '+famille(a)+'">'+sig(a,22)+'<b>'+a+'</b><small>Héros</small></span><i>+</i><span class="tube '+famille(b)+'">'+sig(b,22)+'<b>'+b+'</b><small>Parent</small></span><i>=</i><strong>'+T+'</strong></div><p class="nomt droite">'+nom(T)+'</p>'+
   '<div class="seg" role="group" aria-label="Façon de construire">'+[['type','Explorer un type'],['fonctions','Construire un type']].map(([k,n])=>'<button data-a="mode" data-v="'+k+'" aria-pressed="'+(mode===k)+'">'+n+'</button>').join('')+'</div>'+
   (mode==='type'?'<div class="grille types">'+TYPES.map(t=>'<button data-a="type" data-v="'+t+'" aria-pressed="'+(t===T)+'">'+etiquette(t)+'</button>').join('')+'</div>'
   :'<p class="k">Choisis un héros</p><div class="grille">'+FONCTIONS.map(f=>'<button class="'+famille(f)+'" data-a="f1" data-v="'+f+'" aria-pressed="'+(f===a)+'">'+sig(f,17)+' '+f+'</button>').join('')+'</div><p class="k">puis son parent : deux possibles, pas plus</p><div class="grille g2">'+secondaires(a).map(f=>'<button class="'+famille(f)+'" data-a="f2" data-v="'+f+'" aria-pressed="'+(f===b)+'">'+sig(f,17)+' '+f+' <small>'+typeDe(a,f)+'</small></button>').join('')+'</div>')+
   monType()+'</div></div><div class="obs">'+
   '<section><h2>Comment '+T+' est fait</h2><div class="card" id="pile"><p class="consigne">Touche une fonction du schéma pour voir comment elle s’exprime à sa place.</p>'+schema(pl)+detail(pl)+'</div>'+meme()+'</section>'+
   '<section id="reactions"><h2>Comment '+T+' réagit</h2><p class="lead">Touche une situation pour voir ce qui change.</p><div class="colle"><div class="seg quatre" role="group" aria-label="Situation">'+ETATS.map(([k,n])=>'<button data-a="etat" data-v="'+k+'" aria-pressed="'+(etat===k)+'">'+n+'</button>').join('')+'</div></div><div class="card texte">'+reaction(pl)+'</div></section>'+
   '<section id="travail"><h2>Et au travail ?</h2><div class="card texte">'+travail(R.travail,T,false,lire().type===T)+(lire().type===T?'<a class="sec" href="'+el.dataset.portrait+'#travail">Voir mon portrait : '+T+'</a>':'')+'</div></section>'+
   '<section><h2>Comparer '+T+' avec un autre</h2><div class="card texte">'+comparer(pl)+'</div></section>'+
   '<p class="small">Des tendances dans le cadre du modèle, pas des certitudes sur une personne.</p></div>';
  if(foc){const n=el.querySelector('[data-a="'+foc[0]+'"][data-v="'+foc[1]+'"]');if(n)n.focus({preventScroll:true})}
}
function choisir(t){if(!estType(t))return;T=t;autre=null;consigner('Laboratoire : '+t+' observé');const s=lire();ecrire({labo:t,vus:s.vus.includes(t)?s.vus:s.vus.concat(t)});history.replaceState(null,'','?type='+t)}
function agir(a,v,n){
  const y=n.closest('.obs')&&a==='type';
  if(a==='type')choisir(v);
  else if(a==='f1'){const b=pile(T)[1],c=secondaires(v);choisir(typeDe(v,c.includes(b)?b:c.find(f=>f[0]===b[0])||c[0]))}
  else if(a==='f2')choisir(typeDe(pile(T)[0],v));
  else if(a==='mode')mode=v;else if(a==='place'){sens=Math.sign(+v-place);place=+v}else if(a==='etat')etat=v;
  else if(a==='autre'){if(!estType(v))return;autre=v}
  else if(a==='mien')retenir(T,'choisi');
  else if(a==='v1'){retenir(v,'v1');choisir(v)}
  rendre([a,v]);
  if(a==='etat'){const z=document.getElementById('reactions');if(z.getBoundingClientRect().top<0)z.scrollIntoView()}
  if(a==='place'&&n.closest('.detail')){
    const h=document.documentElement.dir==='rtl'?-1:1;
    if(sens&&!matchMedia('(prefers-reduced-motion:reduce)').matches)el.querySelector('.detail').animate([{opacity:0,transform:'translateX('+sens*h*40+'px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});
    document.getElementById('pile').scrollIntoView({block:'start'});
  }
  if(y)el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
}
el.addEventListener('click',e=>{const n=e.target.closest('button[data-a],g[data-a]');if(n)agir(n.dataset.a,n.dataset.v,n)});
// Glisser le doigt sur le cadre fait défiler les fonctions, comme les deux boutons.
el.addEventListener('touchstart',e=>{const t=e.touches[0];doigt=e.touches.length===1&&e.target.closest('.detail')?[t.clientX,t.clientY]:null},{passive:true});
el.addEventListener('touchend',e=>{
  if(!doigt)return;const t=e.changedTouches[0],x=t.clientX-doigt[0],y=t.clientY-doigt[1];doigt=null;
  if(Math.abs(x)<60||Math.abs(x)<2*Math.abs(y))return;
  const n=el.querySelector((x<0)!==(document.documentElement.dir==='rtl')?'.suivante':'.precedente');if(n)agir('place',n.dataset.v,n);
},{passive:true});
ecouterTravail(el,R.travail);
el.addEventListener('keydown',e=>{const n=e.target.closest('g[data-a]');if(n&&(e.key==='Enter'||e.key===' ')){e.preventDefault();agir(n.dataset.a,n.dataset.v,n)}});
el.addEventListener('change',e=>{if(e.target.matches('select[data-a]'))agir('autre',e.target.value,e.target)});
rendre();
