// Le portrait suit toujours le type retenu : choisi par la personne ou proposé par le test.
import {partagent,sakinorva} from './ailleurs.js?v=782adc7184';
import * as M from './moteur.js?v=782adc7184';
import * as L from './labyrinthe.js?v=782adc7184';
import {pile,famille,typesAvec} from './regles.js?v=782adc7184';
import {F,sig,signer,titreF,mot} from './signes-ui.js?v=782adc7184';
import {lire,retenir} from './voyage.js?v=782adc7184';
import {etiquette} from './types-ui.js?v=782adc7184';
import {monterChoix} from './choix-type.js?v=782adc7184';
const R=JSON.parse(document.getElementById('referentiel').textContent),el=document.getElementById('portrait'),B=el.dataset.base,LAB=el.dataset.lab;
const ins=x=>signer(x.replace(/ ([?!:;»])/g,'\u00a0$1').replace(/« /g,'«\u00a0')),p=x=>'<p>'+ins(x)+'</p>',maj=x=>x[0].toUpperCase()+x.slice(1);
const st=L.charger();
/** Rappelle une scène du test : la question posée, ce que la personne a répondu, et ce que ça indique. */
function rappel(e,sens){const a=st.ans[e.id],s=M.getScene(e.id,a.pair);return '<div class="rappel"><p class="small">Dans le test, scène « '+mot(ins(s.title))+' »</p><p>'+ins(s.text)+'</p><p class="court">Tu as répondu : « '+mot(ins(e.label))+' »</p><p>'+sens+'</p></div>'}
function chiffres(pl){
  const {F:f8,M:m4}=M.stats(),lg=(c,n,o)=>'<div class="chf"><div class="ligne"><span>'+F(c)+' '+mot(n)+'</span><span>'+o.y+' fois sur '+o.n+'</span></div><div class="jauge '+famille(c)+'"><i style="width:'+Math.round(100*o.y/o.n)+'%"></i></div></div>';
  const vus=pl.filter(f=>f8[f]&&f8[f].n),non=pl.filter(f=>!(f8[f]&&f8[f].n));
  return '<p>Combien de fois tu as choisi chaque fonction quand une scène te la proposait.</p>'+['S','N','F','T'].filter(k=>m4[k]).map(k=>lg(k,{S:'Sensation',N:'iNtuition',F:'Feeling',T:'Thinking'}[k],m4[k])).join('')+vus.map(f=>lg(f,R.fonctions[f].nom,f8[f])).join('')+
  (non.length?'<p>Jamais proposées dans tes scènes : '+non.map(F).join(' · ')+'</p>':'')+'<p class="small">Ces chiffres décrivent tes réponses, pas la force de tes fonctions.</p>';
}
/** Au travail : ce qui porte, ce qui coûte, des métiers, et le même métier vu par chaque type. */
function travail(t){
  const W=R.travail,x=W.types[t],liste=l=>'<ul>'+l.map(z=>'<li>'+ins(z)+'</li>').join('')+'</ul>';
  return '<p>'+W.intro+'</p><h3>Ce qui te porte</h3>'+liste(x.porte)+'<h3>Ce qui te coûte, à la longue</h3>'+liste(x.coute)+'<h3>Des métiers souvent plus naturels</h3><dl class="mur metiers">'+x.metiers.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+ins(b)+'</dd></div>').join('')+'</dl>'+
   '<h3>Le même métier, à ta façon</h3><div id="prof">'+prof(t)+'</div><button class="sec" data-a="comparer" aria-expanded="false">Voir comment un autre type l’exercerait</button><div class="grille types" id="autres" hidden>'+Object.keys(R.types).map(z=>'<button data-a="prof" data-v="'+z+'" aria-pressed="'+(z===t)+'">'+etiquette(z)+'</button>').join('')+'</div>'+
   '<h3>Et dans ton travail actuel ?</h3><dl class="mur questions">'+x.questions.map(([a,b],i)=>{const f=pile(t)[[0,1,3][i]];return '<div><dt>'+(f?F(f)+' ':'')+mot(ins(a))+'</dt><dd>'+ins(b)+'</dd>'+(i===2?'<dd class="small">'+W.grandir+'</dd>':'')+'</div>'}).join('')+'</dl><p>'+W.conclusion+'</p>'+'<p class="small">'+W.note+'</p>';
}
const prof=t=>'<p>'+R.travail.exemple.replace('{t}',t)+'</p><p class="exprof">'+R.travail.types[t].prof+'</p>';
function sections(t){
  const v=lire(),X=R.types[t],Y=X.toi,pl=pile(t),alt=M.typeOf(pl[1],pl[0]),Q=R.portrait,h=M.compute(),joue=st.order.length>0,r=v.test,S=[];
  const lum=(f,i)=>{const k=i===0?'1'+f[1]:i===1?'2'+famille(pl[0]):String(i+1);return Q.lumiere[k].replace('{p}',pl[0]).replace('{f}',f)};
  const bloc=(f,i,t1,corps)=>'<div class="place '+famille(f)+(i>3?' om':'')+'"><p class="k">'+(i+1)+' · '+mot(R.positions[i].nom)+'</p><h3>'+F(f)+' <small data-m>'+R.fonctions[f].nom+'</small></h3><p class="ess">'+ins(R.fonctions[f].essence)+'</p>'+(t1?'<p class="court"><span class="small">À cette place :</span> '+mot(ins(t1))+'</p>':'')+corps+'</div>';
  const ev=joue&&r&&(t===r||t===M.typeOf(pile(r)[1],pile(r)[0]))?h.ev.filter(e=>e.kind==='ORD').sort((a,b)=>b.w-a.w):[],pour=ev.find(e=>e.tok===pl[0]),contre=ev.find(e=>e.tok===pl[1]);
  S.push(['hypothese','Mon hypothèse','<p>'+(v.origine==='test'?'Le test t’a proposé '+t+'.':v.origine==='v1'?'Tu as repris '+t+' de ton résultat à un test précédent.':'Tu as choisi '+t+'.'+(r&&r!==t?' Le test, lui, proposait '+r+'.':''))+' C’est une lecture d’aujourd’hui, que tu peux changer.</p>'+
   (pour?'<h3>Une réponse qui va dans ce sens</h3>'+rappel(pour,'C’est ce qui se rapproche le plus de '+F(pour.tok)+', ton héros dans '+t+'.'):'')+(contre?'<h3>Une réponse qui pourrait changer la lecture</h3>'+rappel(contre,'Ça ressemble plutôt à '+F(contre.tok)+', ton parent dans '+t+'.'):'')+
   (r&&r!==t?'<button class="sec" data-a="type" data-v="'+r+'">Prendre le résultat du test : '+r+'</button>':'')+(joue?'':'<a class="sec" href="'+B+'test/">Vérifier avec le test</a>')]);
  S.push(['lumiere','Mes quatre fonctions de lumière',pl.slice(0,4).map((f,i)=>bloc(f,i,R.fonctions[f].places[i].court,p(lum(f,i))+'<dl class="mur"><div><dt>Quand elle est encore jeune</dt><dd>'+ins(R.fonctions[f].places[i].jeune)+'</dd></div><div><dt>Quand elle a mûri</dt><dd>'+ins(R.fonctions[f].places[i].mur)+'</dd></div></dl>')).join('')+'<p class="small credit">Une partie de cette section s’inspire du guide de C.S. Joseph. Les textes sont de nous.</p><a class="lien" href="'+B.replace('se-decouvrir/','comprendre/inspirations/')+'">Nos inspirations</a>'+'<a class="sec" href="'+LAB+'?type='+t+'">Voir ma pile au laboratoire</a>']);
  S.push(['travail','Et au travail ?',travail(t)]);
  S.push(['enfance','Et quand j’étais enfant ?','<h3>'+ins(Q.enfance[pl[0]][0])+'</h3>'+'<p>'+mot(ins(Q.enfance_avant))+' '+mot(ins(Q.enfance[pl[0]][1]))+'</p>'+p(Q.enfance_apres)]);
  S.push(['alternative','L’hypothèse la plus proche\u00a0: '+alt,'<p>Mêmes deux premières fonctions, dans l’ordre inverse. '+t+' commence par '+F(pl[0])+', '+alt+' par '+F(pl[1])+'.</p><p><b>'+t+' :</b> '+mot(ins(R.fonctions[pl[0]].places[0].court))+', puis '+mot(ins(R.fonctions[pl[1]].places[1].court))+'.</p><p><b>'+alt+' :</b> '+mot(ins(R.fonctions[pl[1]].places[0].court))+', puis '+mot(ins(R.fonctions[pl[0]].places[1].court))+'.</p><button class="sec" data-a="type" data-v="'+alt+'">Je me reconnais plutôt dans '+alt+'</button>']);
  S.push(['exces','Quand ma lumière en fait trop','<h3>Ta force, quand plus rien ne la tempère</h3>'+p(Y.exces.force)+'<h3>La boucle</h3>'+p(Y.exces.boucle)+'<h3>La sortie</h3>'+p(Y.exces.sortie)]);
  S.push(['stress','Mon fonctionnement sous stress','<h3>Ta fonction inférieure, '+F(pl[3])+', peut prendre le dessus</h3>'+p(maj(R.fonctions[pl[3]].debordement))+'<h3>Pour en sortir, appuie-toi sur '+F(pl[1])+'</h3>'+p(maj(R.fonctions[pl[1]].appui)+'.')+'<p class="small">Une piste de lecture, pas un diagnostic : le stress a bien d’autres causes que le type.</p>']);
  const A=R.apprivoiser;
  S.push(['ombre','Mes quatre fonctions d’ombre',pl.slice(4).map((f,i)=>bloc(f,i+4,'',p(R.positions[i+4].texte))).join('')+'<h3>'+A.avant+'</h3>'+p(Y.ombre.surgit)+'<p class="court">'+ins(Y.ombre.phrase)+'</p><h3>'+A.titre+'</h3>'+A.textes.map(p).join('')+'<p>'+ins(A.premiere)+' '+F(pl[4])+'. '+ins(A.modeles)+' '+typesAvec(pl[4],0).join(' et ')+'. '+ins(A.regarde)+'</p><h3>'+A.apres+'</h3><ul>'+Y.ombre.atouts.map(a=>'<li>'+ins(a)+'</li>').join('')+'</ul><p class="clin">'+ins(A.clin)+'</p>']);
  S.push(['chiffres','Mes réponses en chiffres',joue?chiffres(pl):'<p>Cette partie se remplit avec tes réponses au test.</p><a class="sec" href="'+B+'test/">Trouver mon type</a>']);
  const c=st.cv&&st.cv.t===t&&st.cv.i>=M.CVS.length?M.cvScore(st.cv):null;
  S.push(['contre','La contre-validation','<p>'+(c?{ok:'Faite : '+t+' est conforté.',tension:'Faite : il y a une tension avec '+alt+'.',open:'Faite : pas de signal net.'}[c.verdict]:'Six questions pour mettre '+t+' à l’épreuve, par la fonction qui te coûte le plus.')+'</p><a class="sec" href="'+B+'contre-validation/">'+(c?'Voir le détail':'Contre-valider '+t)+'</a>']);
  S.push(['partagent','Ils partagent mon type',partagent(t)]);
  S.push(['ia','En parler avec une IA','<p>Télécharge ton dossier complet et donne-le à l’IA de ton choix : elle pourra confirmer, nuancer ou te challenger.</p><a class="sec" href="'+el.dataset.voyage+'#dossier">Récupérer mon dossier</a>']);
  return S;
}
function vue(ouvert){
  const t=lire().type;
  if(!t){el.innerHTML='<h1>Mon portrait</h1><div id="ct"></div><a class="cta" href="'+B+'test/">Trouver mon type avec le test</a>';monterChoix(document.getElementById('ct'),()=>vue());return}
  const X=R.types[t],S=sections(t);
  el.innerHTML='<h1>Mon portrait</h1><div id="ct"></div><section class="card texte"><h2>Ton fonctionnement d’ensemble</h2><p class="court">En une phrase : '+mot(ins(X.toi.phrase))+'</p>'+X.portrait.map(p).join('')+p(X.toi.melange)+'<p class="small">Des tendances, pas des certitudes : reconnais-toi là où ça résonne.</p></section><h2>Aller plus loin</h2><div class="plis">'+
   S.map(([id,n,c],k)=>'<details class="pli" id="'+id+'"'+(ouvert===id?' open':'')+'><summary><span>'+(k+1)+'</span>'+n+'</summary><div>'+c+'</div></details>').join('')+'</div><section class="card" id="sakinorva"><h2>Mesurer mes 8 fonctions</h2>'+sakinorva()+'</section>';
  monterChoix(document.getElementById('ct'),()=>vue());
}
el.addEventListener('click',e=>{
  const c=e.target.closest('[data-a=comparer]'),q=e.target.closest('[data-a=prof]');
  if(c){const g=document.getElementById('autres');g.hidden=!g.hidden;c.setAttribute('aria-expanded',!g.hidden)}
  if(q){document.getElementById('prof').innerHTML=prof(q.dataset.v);el.querySelectorAll('[data-a=prof]').forEach(b=>b.setAttribute('aria-pressed',b===q));document.getElementById('prof').scrollIntoView({block:'nearest'})}
});
el.addEventListener('click',e=>{const b=e.target.closest('button[data-a=type]');if(!b)return;retenir(b.dataset.v,b.dataset.v===lire().test?'test':'choisi');vue();scrollTo(0,0)});
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
vue(location.hash.slice(1));
