// Dossier pour une IA : repris de la V1 (sections 0 à 11), complété avec tout le parcours V2 (8.4 à 8.6, 10.8).
import {SW,CTX,CVS,CVF,CVN,CVV,SC,OSC,GSC,AXSC,PREQ,FAMS,ORIENT,ORDS,WIN,MAXQ,compute,poser,missing,getScene,typeOf,stats,cvInfo,cvScore,ceState,axMd,flipJP,fmt} from './moteur.js?v=d15a659b75';
import {FONCTIONS,TYPES,pile,famille} from './regles.js?v=d15a659b75';
import {NOMS} from './noms.js?v=d15a659b75';
const PILES=Object.fromEntries(TYPES.map(t=>[t,pile(t)]));
const DOSV={format:'3.0',referentiel:'1.1',questionnaire:'1.3',moteur:'1.1'};
const ORIG={choisi:'choisi par la personne',test:'proposé par le test',v1:'repris de son résultat sur la V1 du site'};
const VISRULE="Une fonction peut prendre toutes ces couleurs, quelle que soit sa place. Ce que la place change, c’est la probabilité : le registre qu’elle prend le plus souvent, son « réglage par défaut ». En 1 et en 3, le registre le plus fréquent est l’élan ; en 2 et en 4, c’est plutôt la vigilance. Et plus on descend dans la pile, moins la fonction est naturelle : elle demande plus d’effort et s’exprime plus maladroitement. C’est l’adage des défauts de nos qualités. Mais ce qui varie, c’est la fréquence, pas la possibilité. Dans l’ombre (positions 5 à 8), c’est l’inverse de l’élan : on peut s’approprier la fonction, mais elle se vit plutôt sur la défensive, et elle stresse plus qu’elle n’exalte.";
function fnv(x){let h=2166136261;for(const ch of String(x)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0')}
export function dossier(st,voy,jeux,conte,R){
 const P=PILES,FN=Object.fromEntries(FONCTIONS.map(k=>[k,{lib:R.fonctions[k].nom,ess:R.fonctions[k].essence,desc:R.fonctions[k].definition,fam:famille(k)==='p'?'Perception':'Jugement'}]));
 poser(st);
 // le moteur V1 retourne la contre-validation en la lisant : on travaille sur une copie, remise en place à la fin
 const cvAvant=st.cv?JSON.stringify(st.cv):null;
 const h=compute(), L=[], ln=x=>L.push(x), all=xs=>xs.forEach(ln), sure=h.step===4, d=h.hi, a=h.lo, main=h.step>=3?typeOf(d,a):null, alt=h.step>=3?typeOf(a,d):null, lang='français', retenu=voy.type||null, ref=retenu||main;
 const SWA={y:'C’est moi',n:'Pas moi',d:'Ça dépend'};
 const sid=id=>'S'+String(st.order.indexOf(id)+1).padStart(2,'0'), wid=i=>'W'+String(i+1).padStart(2,'0');
 const keyed=s=>s.st==='ord'||s.st==='grip'||s.st==='axis';
 const oid11=(s,c,i)=>s.id+'.'+(keyed(s)?c.k.replace(':','-'):String.fromCharCode(97+i));
 const QIDS=[...Object.keys(SC),...Object.keys(OSC),...Object.keys(PREQ),...Object.keys(GSC),...Object.keys(AXSC)];
 const qid=id=>'Q'+String(QIDS.indexOf(id)+1).padStart(2,'0');
 const oid=(s,c,i)=>qid(s.id)+'.'+String.fromCharCode(97+i);
 const cvAB=t=>{const ci=cvInfo(t);return [ci.ic,ci.ia].sort()};
 const played=st.order.map(id=>{const an=st.ans[id],sc=an&&getScene(id,an.pair);return sc?{id,an,sc}:null}).filter(Boolean);
 const pid='MTM2-'+fnv(JSON.stringify([st.sw,st.order,st.ans,st.cv?[st.cv.t,st.cv.a]:null,voy.type,voy.histoire,jeux,conte]));
 const DO=st=>st?' _('+st+')_':'';
 const nScenes=new Set([...FAMS.P,...FAMS.J,...Object.values(ORIENT).flat(),'cS','cN','cF','cT',...ORDS]).size;
 const KIND=k=>k==='SN'?'S ou N':k==='FT'?'F ou T':k==='ORD'?'ordre des fonctions de cœur':k[0]==='O'?'attitude de '+k.slice(1)+' (i ou e)':k;
 const cvT=st.cv&&st.cv.v===CVV&&Object.keys(st.cv.a||{}).length?JSON.parse(cvAvant):null, cvI=cvT&&cvInfo(cvT.t);
 const fam=f=>FN[f].fam==='Perception'?'prise d’information (perception)':'prise de décision (jugement)';
 const light=main?P[main].slice(0,4):[], heartM=main?[P[main][0][0],P[main][1][0]]:[];
 const voisin=main&&typeOf(P[main][1],P[main][0]), ombre=main&&typeOf(P[main][4],P[main][5]), inverse=main&&typeOf(P[main][3],P[main][2]),
  memeDom=main&&Object.keys(P).find(t=>t!==main&&P[t][0]===P[main][0]), jp=main&&flipJP(main);

 /* en-tête */
 ln('# Dossier d’exploration cognitive · MBTI Toi-même');ln('');
 ln('_Généré le '+new Date().toLocaleDateString('sv')+' par l’app « MBTI Toi-même ». Langue de la personne : '+lang+'._');ln('');
 ln('| Repère | Valeur |');ln('|---|---|');
 ln('| Identifiant du parcours | '+pid+' |');
 ln('| Version de l\u2019application | V2, en test |');
 ln('| Format du dossier | '+DOSV.format+' |');
 ln('| Référentiel théorique | '+DOSV.referentiel+' (sections 3 à 7) |');
 ln('| Questionnaire | '+DOSV.questionnaire+' : '+SW.length+' phrases d’échauffement, '+nScenes+' scènes de typage, '+CVS.length+' scènes de contre-validation |');
 ln('| Moteur de calcul | '+DOSV.moteur+' (règles en section 10.1) |');
 ln('');
 ln('Ce dossier a deux lecteurs : toi, qui as fait le parcours (section 0), et l’IA à qui tu le confies (sections 1 à 11).');

 /* 0 */
 ln('');ln('## 0. Pour toi, qui as fait le parcours');ln('');
 ln('_(À l’IA : cette section ne t’est pas adressée ; ta consigne commence en section 1.)_');ln('');
 all(['- Ce fichier est ton dossier d’exploration. Garde-le : il contient tout ton parcours, et tu peux le donner à n’importe quelle IA (Claude, ChatGPT, Gemini, Mistral…) pour continuer, sans refaire le questionnaire.',
  '- Les sections 0 à 10 ne changent pas : la consigne et le référentiel (0 à 7), tes réponses (8), leur lecture par le moteur (9 et 10). La section 11 est un journal : à la fin de chaque échange, demande à l’IA l’entrée à y ajouter, puis colle-la à la suite des précédentes.',
  '- Ce n’est pas une évaluation psychologique : c’est un outil d’introspection. Le type proposé est une hypothèse de travail, et tu gardes le dernier mot.']);

 /* 1 */
 ln('');ln('## 1. Consigne pour l’IA');ln('');
 ln('À partir d’ici, « tu » désigne l’IA ; la personne qui a fait le parcours est appelée « la personne ».');ln('');
 ln('### 1.1 Ce que contient ce dossier');ln('');
 ln('Tu reçois le dossier d’une personne qui explore sa façon de fonctionner à partir des fonctions cognitives de Jung. Il contient : notre approche (section 2), le référentiel théorique et ses sources (sections 3 à 7), ses réponses brutes au test et à la contre-validation (8.1 à 8.3), tout ce qu’elle a fait d’autre sur le site, conte, jeux et laboratoire (8.4 à 8.6), l’interprétation de ces réponses par le moteur de l’app (section 9), les calculs et l’hypothèse du moteur (section 10), et un journal d’exploration que les IA complètent au fil des conversations (section 11).');ln('');
 ln('Les identifiants (W01, Q07.a, cv.a1.b, J01-Q1…) restent les mêmes pour une version donnée du questionnaire : la personne et les IA peuvent s’y référer d’une conversation à l’autre. Ils sont neutres : la fonction associée à chaque option n’apparaît qu’en section 9, et l’hypothèse du moteur, comme le type retenu par la personne et ses changements, qu’en section 10.');
 ln('');ln('### 1.2 Ta posture : une hypothèse de travail, pas une conclusion');ln('');
 all(['- Le type proposé par l’app (section 10) est une hypothèse de travail, jamais une conclusion. Ne le présente pas comme acquis.',
  '- Analyse d’abord les réponses brutes (section 8) de façon indépendante, et forme ta propre lecture avant de lire les sections 9 et 10.',
  '- Le codage d’une réponse en fonction cognitive (section 9) est une interprétation du modèle, pas une vérité : une même réponse peut venir d’une autre fonction, d’une compétence apprise ou d’une stratégie d’adaptation.',
  '- Cherche activement les contradictions, les réponses qui vont contre l’hypothèse et ce qui reste ambigu. Les scores comptent des réponses : ce ne sont pas des probabilités statistiques.',
  '- Avant de conforter l’hypothèse, examine au moins ces hypothèses alternatives : le type voisin (même duo de cœur, ordre permuté), le type de même primaire avec une autre secondaire, le type aux mêmes lettres sauf J/P (d’autres fonctions de cœur) et le type ombre (mêmes fonctions, attitudes inversées), ainsi que celles que laissent ouvertes les questions non tranchées. Leurs noms concrets sont en section 10.3 : ne les lis qu’après avoir formé ta propre lecture. Dis concrètement ce qui les distingue.',
  '- Lis le journal (section 11) : d’autres IA ont pu y réviser l’hypothèse. Pars de la révision la plus récente, sans effacer les précédentes.',
  '- Le conte et les jeux (8.4 à 8.6) mesurent la connaissance du modèle, jamais le type ni la maturité. Ils disent en revanche si la personne connaissait les fonctions avant de répondre au test : dans ce cas, elle a pu reconnaître les options. Compare les dates quand elles sont indiquées.',
  '- Ne tranche jamais à la place de la personne : elle garde le dernier mot.']);
 ln('');ln('### 1.3 Comment questionner');ln('');
 all(['- Cherche les mécanismes cognitifs, les intentions et les réflexes premiers (ce qui se passe en elle, et pourquoi), pas seulement les comportements visibles.',
  '- Pose des questions ouvertes et demande des exemples réellement vécus, situés si possible, plutôt que des généralités ou des préférences déclarées.',
  '- Distingue ce qui est naturel (présent tôt, sans effort, qui ressource) de ce qui est une compétence acquise (métier, formation) ou une stratégie d’adaptation (attentes des autres, contraintes, période difficile).',
  '- Explore plusieurs contextes : le travail, la vie privée, la solitude, les relations sociales, la fatigue et le stress. Une préférence se lit mieux quand rien n’est demandé.',
  '- Pose une ou deux questions à la fois, sans orienter : ne nomme pas la fonction attendue, ne suggère pas la « bonne » réponse, et quand tu proposes des choix, donne des options de même valeur.']);
 ln('');ln('### 1.4 Trois modes de continuation');ln('');
 ln('Au début, demande à la personne quel mode elle choisit. Elle peut en changer en cours de route.');ln('');
 all(['1. **Contre-validation** : vérifier l’hypothèse de type. Confronte-la aux hypothèses alternatives, cherche les réponses qui la contredisent, puis pose des questions ciblées sur les points fragiles (ordre primaire/secondaire, attitude i/e, fonction inférieure).',
  '2. **Exploration** : comprendre comment les fonctions cognitives s’expriment chez elle. Pour chaque position de la pile retenue, cherche des exemples vécus : quand la fonction l’aide, quand elle lui coûte, comment elle a évolué avec l’âge.',
  '3. **Développement personnel** : explorer ses automatismes, ses déséquilibres (une fonction trop sollicitée, une boucle entre la primaire et la tertiaire, l’inférieure sous stress) et ses axes de développement concrets. Reste prudent : tu n’es pas thérapeute, et suggère un professionnel si la personne évoque une souffrance importante.']);
 ln('');ln('### 1.5 Ce que tu peux écrire dans ce dossier');ln('');
 all(['- Ne modifie jamais les sections 0 à 10 : ce sont les données d’origine du parcours (consigne, référentiel, réponses, calculs).',
  '- Ajoute ce que tu apprends dans la section 11, en suivant le modèle d’entrée. Si tu ne peux pas modifier le fichier, donne à la fin de l’échange l’entrée complète, prête à coller.']);
 ln('');ln('### 1.6 Pour commencer');ln('');
 ln('Le dossier est en français ; réponds en '+lang+'. Commence par résumer en trois phrases ce que tu retiens des réponses brutes, signale ce qui te paraît le plus fragile dans l’hypothèse, puis demande à la personne quel mode de continuation elle choisit.');
 ln('');ln('Si la section 10.3 contient le signal « Profil très cohérent », traite-le en premier : il ne dit pas si la cohérence vient d’une préférence nette ou d’une bonne connaissance du modèle, et c’est à toi de le démêler par des exemples vécus.');
 if(!cvT){ln('');ln('La contre-validation n’a pas été faite dans l’app. Recommande de commencer par le mode contre-validation, sans l’imposer : tu peux proposer les 6 scènes de l’annexe 1.7 une par une, sans commenter les options, puis consigner les réponses dans le journal (section 11) avec leurs identifiants.');}
 if(!cvT&&ref){const ab=cvAB(ref);ln('');ln('### 1.7 Annexe : scènes de contre-validation à proposer en conversation');ln('');
  ln('Pour chaque scène, la personne choisit une option, ou répond « Les deux », « Aucune des deux », « Ça dépend » ou « Non applicable : trop tôt pour le dire ». L’ordre des options est sans signification ; leur codage est en section 9.3.');ln('');
  CVS.forEach(sc=>{ln('#### cv.'+sc.id+' · '+CVF[sc.f]+' · '+sc.title);ln(sc.text);ln('');ab.forEach((f,i)=>ln('- `cv.'+sc.id+'.'+String.fromCharCode(97+i)+'` '+sc.o[f]));ln('')});}

 /* 2 */
 ln('');ln('## 2. Notre approche (celle des concepteurs de MBTI Toi-même)');ln('');
 all(['- MBTI Toi-même est un outil d’introspection, pas une évaluation psychologique scientifiquement validée. Ni le modèle des fonctions cognitives ni ce questionnaire n’ont la valeur d’un test psychométrique : ils offrent un langage pour s’observer.',
  '- Chacun se sert des huit fonctions. Le type décrit l’ordre de préférence, la pile, pas ce dont on est capable.',
  '- Deux familles : la prise d’information (perception : Sensation S, iNtuition N) et la prise de décision (jugement : Feeling F, Thinking T). Chaque fonction a une attitude : extravertie (e, tournée vers le monde extérieur) ou introvertie (i, tournée vers le monde intérieur).',
  '- On cherche d’abord les deux fonctions de cœur, la primaire et la secondaire : une de perception et une de jugement, d’attitudes opposées. Les deux suivantes en découlent (tertiaire = opposée de la secondaire, inférieure = opposée de la primaire), puis les quatre fonctions d’ombre (mêmes fonctions, attitude inversée).',
  '- Les quatre lettres se déduisent de la pile : I/E = attitude de la primaire ; J/P = attitude de la fonction de jugement (J si le jugement est extraverti, P si la perception est extravertie). Le J ne veut pas dire « organisé » ni le P « désordonné ».',
  '- '+VISRULE,
  '- L’ombre surgit surtout tant qu’elle n’est pas travaillée. Elle s’apprivoise par l’expérience : se confronter à ce qui est différent de soi, comprendre pourquoi une autre façon de faire était la bonne, puis l’essayer. Travaillée, elle devient une fonction dont on peut se servir.',
  '- Méthode de l’app : un échauffement de '+SW.length+' phrases (unanimité = 1 point d’avance, jamais plus), puis des duels de scènes, une question à la fois. Étapes : 1) S ou N, F ou T ; 2) l’attitude de chacune ; 3) laquelle vient en premier ; 4) si l’ordre reste serré, la personne choisit elle-même entre les deux piles, en comparant le registre de chaque fonction en position 1 et 2 ; 5) facultatif, une contre-validation par la fonction inférieure : 6 scènes en duel entre l’inférieure du type choisi et celle de son type voisin (mêmes fonctions de cœur, ordre permuté), sur trois facettes : le rapport de toujours, la trajectoire avec l’âge, le stress. Elle confirme ou alerte, elle ne renverse jamais seule le type. Les règles de calcul exactes sont en section 10.1.']);

 /* 3 */
 ln('');ln('## 3. Référentiel théorique : qui dit quoi');ln('');
 all(['- **Carl Gustav Jung** (_Types psychologiques_, 1921) : deux attitudes, extraversion et introversion ; quatre fonctions, deux de perception (sensation, intuition, qu’il dit « irrationnelles ») et deux de jugement (pensée, sentiment, « rationnelles ») ; une fonction dominante, une fonction auxiliaire, et une fonction inférieure, la moins différenciée, la plus proche de l’inconscient.',
  '- **Katharine Cook Briggs et Isabel Briggs Myers** (indicateur MBTI, années 1940 à 1960) : le code en quatre lettres, la dimension J/P qui sert à repérer la fonction extravertie, une auxiliaire d’attitude opposée à la dominante, l’ordre dominante, auxiliaire, tertiaire, inférieure, et les 16 types. « MBTI » est une marque déposée : cette app n’utilise pas le questionnaire officiel.',
  '- **John Beebe** (modèle à huit fonctions, à partir des années 1980) : huit positions associées à des archétypes. Quatre en lumière : le Héros, le Parent, l’Enfant éternel (puer ou puella), l’Anima ou l’Animus. Quatre en ombre : la Personnalité opposante, le Parent critique (senex ou sorcière), le Trickster, le Démon. Dans ce modèle, la tertiaire prend l’attitude de la dominante.',
  '- **David Keirsey** (_Please Understand Me_, 1978, et _Please Understand Me II_, 1998) : quatre tempéraments et seize portraits nommés. Les noms de types utilisés ici (l’Architecte pour INTP, par exemple) sont traduits des siens. Il raisonnait en tempéraments : le lien avec les fonctions est notre lecture.',
  '- **Contributions propres à MBTI Toi-même** : le vocabulaire lumière/ombre ; l’hypothèse des registres par position (élan en 1 et 3, vigilance en 2 et 4, défensive dans l’ombre, section 6) ; les scènes en duel et leurs règles d’arrêt ; l’échauffement ; les souvenirs d’enfance utilisés comme confirmation ; la contre-validation par l’inférieure face au type voisin ; les noms français des positions. Ce sont des choix de conception et des hypothèses de travail, non validés empiriquement.',
  '- **Statut scientifique** : la typologie MBTI est critiquée pour sa fidélité test-retest et sa validité, et le modèle de Beebe est d’abord clinique et théorique. Ce référentiel sert à s’observer, pas à mesurer.']);

 /* 4 */
 ln('');ln('## 4. Les huit fonctions');ln('');
 ln('_Fonctions et attitudes d’après Jung ; descriptions reformulées par MBTI Toi-même._');ln('');
 Object.keys(FN).forEach(f=>{const x=FN[f];ln('### '+f+' · '+x.lib);ln('- Famille : '+fam(f));ln('- Essence : '+x.ess);if(x.desc)ln('- Description : '+x.desc);ln('')});

 /* 5 */
 ln('## 5. Les huit positions');ln('');
 ln('_Positions et archétypes d’après John Beebe ; descriptions reformulées par MBTI Toi-même._');ln('');
 all(['- **1 · Primaire (dominante) · le Héros** : la fonction la plus naturelle et la plus utilisée, celle où l’on puise son énergie et qui revient même quand rien n’est demandé. Elle n’est pas forcément la plus visible : chez une personne introvertie, la dominante est tournée vers l’intérieur, et ce que les autres voient d’abord est souvent la secondaire, extravertie.',
  '- **2 · Secondaire (auxiliaire) · le Parent** : elle complète la primaire (l’autre famille, l’attitude opposée) et l’aide à atteindre ses buts. Souvent tournée vers le soin, le soutien ou la responsabilité, elle peut sembler presque aussi forte que la primaire.',
  '- **3 · Tertiaire · l’Enfant éternel** : plus ludique, plus créative, moins sûre d’elle. On y va pour se détendre ou s’amuser, sans toujours la maîtriser ; elle mûrit souvent avec les années.',
  '- **4 · Inférieure · l’Anima ou l’Animus** : la moins développée des fonctions de lumière, la plus coûteuse. Elle surgit surtout sous stress ou fatigue, parfois de façon maladroite ou excessive ; apprivoisée, souvent au milieu de la vie, elle devient une source d’équilibre.',
  '- **5 · Personnalité opposante (ombre de la primaire)** : la même fonction que la primaire, avec l’attitude inversée. On y accède assez facilement, mais sur la défensive : elle sort quand on se sent contredit ou acculé, sous forme d’opposition, d’obstination ou d’argumentation serrée.',
  '- **6 · Parent critique (ombre de la secondaire)** : la même fonction que la secondaire, attitude inversée. Elle juge et critique, parfois durement, tournée contre soi ou projetée sur les autres ; elle peut aussi porter une forme de sagesse sévère.',
  '- **7 · Trickster (ombre de la tertiaire)** : la même fonction que la tertiaire, attitude inversée. Rusée, elle déjoue, piège ou tourne en dérision ; elle protège l’« enfant » quand il se sent attaqué, et peut semer la confusion, chez soi comme chez les autres.',
  '- **8 · Démon (ombre de l’inférieure)** : la même fonction que l’inférieure, attitude inversée. La plus étrangère, rarement consciente, elle peut se montrer destructrice dans les grandes crises ; explorée avec le temps, elle peut devenir une source de transformation.']);

 /* 6 */
 ln('');ln('## 6. Registre le plus probable de chaque fonction selon sa place (lumière, positions 1 à 4)');ln('');
 ln('_Hypothèse propre à MBTI Toi-même : des tendances, pas des règles (voir section 2)._');ln('');
 ln('| Fonction | 1 | 2 | 3 | 4 |');ln('|---|---|---|---|---|');
 Object.keys(FN).forEach(f=>ln('| '+f+' | '+R.fonctions[f].places.map(x=>x.manifestation).map(x=>String(x).replace(/\|/g,'/')).join(' | ')+' |'));

 /* 7 */
 ln('');ln('## 7. Les seize piles et les types apparentés');ln('');
 Object.keys(P).forEach(t=>ln('- '+t+' ('+NOMS[t]+')'+' : '+P[t].join(' > ')));
 ln('');ln('Trois relations entre types, à ne pas confondre :');ln('');
 all((()=>{const near=[main,voisin,ombre,inverse,memeDom,jp,retenu].filter(Boolean);const X=Object.keys(P).find(t=>!near.includes(t))||'ISTJ',Xv=typeOf(P[X][1],P[X][0]),Xo=typeOf(P[X][4],P[X][5]),Xi=typeOf(P[X][3],P[X][2]);
  return ['- **Type voisin** : les deux mêmes fonctions de cœur, dans l’ordre permuté ('+X+' '+P[X][0]+' > '+P[X][1]+' ↔ '+Xv+' '+P[X][1]+' > '+P[X][0]+'). C’est l’alternative testée par la contre-validation.',
  '- **Type ombre** : les mêmes fonctions au même rang, avec les attitudes inversées ('+X+' → '+Xo+').',
  '- **Type inverse** : les quatre fonctions de lumière lues à l’envers ; la primaire de l’un est l’inférieure de l’autre ('+X+' → '+Xi+').']})());

 /* 8 */
 ln('');ln('## 8. Données brutes : ses réponses');ln('');
 ln('Cette section contient ce que la personne a répondu et fait, sans interprétation. Les dates entre parenthèses sont celles de la dernière réponse. Les options sont listées dans l’ordre du questionnaire ; à l’écran, leur ordre était mélangé.');
 ln('');ln('### 8.1 Échauffement (réponse rapide, au premier ressenti)'+DO(st.swLe));ln('');
 SW.forEach((c,i)=>ln('- **'+wid(i)+'** « '+c.t+' » → '+(SWA[st.sw[i]]||'sans réponse')));
 ln('');ln('### 8.2 Scènes de typage, dans l’ordre joué (plusieurs réponses possibles)');ln('');
 if(!played.length)ln('_Aucune scène jouée pour l’instant._');
 played.forEach(({id,an,sc})=>{
  ln('#### '+sid(id)+' · '+qid(id)+' · '+CTX[sc.ctx]+' · '+sc.title+DO(an.le));ln(sc.text);ln('');
  sc.ch.forEach((c,i)=>ln('- ['+(an.sel.includes(i)?'x':' ')+'] `'+oid(sc,c,i)+'` '+c.t));
  if(an.chip==='dep')ln('- Réponse : « Ça dépend »'+(an.text?' : '+an.text:''));
  if(an.chip==='none')ln('- Réponse : '+(sc.st==='conf'?'« Je ne m’en souviens pas »':'aucune option ne lui correspond'));
  if(an.chip==='free')ln('- Avec ses mots : '+an.text);
  ln('')});
 ln('### 8.3 Contre-validation (une réponse par scène)'+DO(cvT&&cvT.le));ln('');
 if(!cvT)ln('_Non faite._');
 else{const ab=cvAB(cvT.t);
  CVS.forEach(s=>{const v=cvT.a[s.id];if(!v)return;ln('#### cv.'+s.id+' · '+CVF[s.f]+' · '+s.title);ln(s.text);ln('');
   ab.forEach((f,i)=>ln('- ['+((v==='C'&&f===cvI.ic)||(v==='A'&&f===cvI.ia)?'x':' ')+'] `cv.'+s.id+'.'+String.fromCharCode(97+i)+'` '+s.o[f]));
   if(CVN[v])ln('- Réponse : « '+CVN[v]+' »');ln('')});
  if(cvT.i<CVS.length)ln('_Contre-validation interrompue après '+cvT.i+' scène(s) sur '+CVS.length+'._');}

 /* 8.4 à 8.6 : le reste du parcours */
 const D1=jeux.debutant,D2=jeux.intermediaire,D3=jeux.confirme;
 const quest=(m,x,k,ct)=>x.t?'« '+x.t+' » '+(m.question||''):(ct?R.conte_q[k]:x.q), dit=(ct,x,v)=>v==null?'sans réponse':x.t?(ct?R.conte_choix:R.choix)[v][0]:v;
 ln('### 8.4 Le conte'+DO(conte.le));ln('');
 ln('Chapitres ouverts : '+(conte.lus.length?R.conte.filter(c=>conte.lus.includes(c.id)).map(c=>c.titre).join(' ; ')+' ('+conte.lus.length+' sur '+R.conte.length+')':'aucun')+'.');
 {const o=[];R.debutant.forEach(m=>m.items.forEach((x,k)=>{const v=conte.rep[m.id+k];if(v!=null)o.push('- '+quest(m,x,k,true)+' → '+dit(true,x,v)+(v===x.a?' (juste)':' (attendu : '+dit(true,x,x.a)+')'))}));if(o.length){ln('');ln('Dernière réponse donnée à chaque petit jeu du conte :');ln('');all(o)}}
 ln('');ln('### 8.5 Les jeux');ln('');
 ln('Hors typage : ces réponses portent sur des personnages, pas sur la personne.');ln('');
 ln('#### Niveau débutant'+DO(D1&&D1.le));ln('');
 if(!D1||!Object.keys(D1.rep||{}).length&&!(D1.parties||[]).length)ln('_Pas joué._');
 else{if((D1.parties||[]).length)ln('Parties terminées : '+D1.parties.map(x=>x.ok+' sur '+x.sur+' du premier coup ('+x.le+')').join(' ; ')+'.');
  const o=[];R.debutant.forEach(m=>m.items.forEach((x,k)=>{const v=(D1.rep||{})[m.id+k];if(v!=null)o.push('- '+quest(m,x,k,false)+' → '+dit(false,x,v)+(v===x.a?' (juste)':' (attendu : '+dit(false,x,x.a)+')'))}));if(o.length){ln('');ln('Dernière partie, '+o.length+' réponse(s) :');ln('');all(o)}}
 ln('');ln('#### Niveau intermédiaire : reconnaître la fonction'+DO(D2&&D2.le));ln('');
 if(!D2||!Object.keys(D2.essais||{}).length&&!(D2.parties||[]).length)ln('_Pas joué._');
 else{if((D2.parties||[]).length)ln('Parties terminées : '+D2.parties.map(x=>x.ok+' sur '+x.sur+' du premier coup ('+x.le+')').join(' ; ')+'.');
  const o=(D2.ordre||[]).filter(k=>(D2.essais[k]||[]).length||(D2.vu||{})[k]).map(k=>{const q=R.scenes[k],e=D2.essais[k]||[];return '- '+q.t+' → essais : '+(e.join(', ')||'aucun')+' ; fonction attendue : '+q.f+(e[0]===q.f?' (du premier coup)':e.includes(q.f)?' (trouvée ensuite)':' (réponse affichée)')});
  if(o.length){ln('');ln('Dernière partie, '+o.length+' scène(s) :');ln('');all(o)}}
 ln('');ln('#### Niveau confirmé : deviner le type d’un personnage');ln('');
 if(!D3||!D3.n)ln('_Pas joué._');
 else{ln('Score : '+D3.ok+' trouvé(s) du premier coup sur '+D3.n+'. Types reconnus du premier coup : '+((D3.trouves||[]).join(', ')||'aucun')+'.');
  const o=(D3.histo||[]).map(x=>{const c=R.conversations.find(c=>c.id===x.id);return c?'- '+x.le+' · « '+c.title+' » ('+c.name+') · essais : '+x.essais.join(', ')+' ; type du personnage : '+c.type:null}).filter(Boolean);if(o.length){ln('');all(o)}}
 ln('');ln('### 8.6 Le laboratoire');ln('');
 ln(voy.vus.length?'Types observés : '+voy.vus.join(', ')+' ('+voy.vus.length+' sur 16).':'_Aucun type observé._');

 /* 9 */
 ln('');ln('## 9. Interprétation des réponses par le moteur');ln('');
 ln('Le moteur associe chaque phrase et chaque option à une préférence (S, N, F, T) ou à une fonction (Ni, Fe…). Ce codage est une interprétation du modèle, pas une vérité : une option peut refléter une autre fonction, une compétence apprise ou le contexte du moment. C’est précisément ce qu’une IA peut questionner.');
 ln('');ln('### 9.1 Échauffement');ln('');
 SW.forEach((c,i)=>ln('- '+wid(i)+' → '+c.k));
 ln('');ln('Une phrase seule ne compte pas : seule l’unanimité sur une préférence donne 1 point d’avance (section 10.1).');
 ln('');ln('### 9.2 Scènes de typage');ln('');
 played.forEach(({id,an,sc})=>{const ks=[...new Set(h.ev.filter(e=>e.id===id).map(e=>KIND(e.kind)))], n=an.sel.length;
  ln('- **'+sid(id)+' · '+id+'** : '+sc.ch.map((c,i)=>'`'+oid(sc,c,i)+'` = '+c.k+(an.sel.includes(i)?' ✓':'')).join(' ; ')+' → '+(ks.length?'comptée pour : '+ks.join(', ')+(n>1?' (poids '+fmt(1/n)+' par option choisie)':''):(/^x\d$/.test(id)?axMd(id,an,h):n?'non comptée par le moteur actuel':'réponse non codée'+(an.chip==='free'||an.chip==='dep'?' (texte libre)':'')))+'.')});
 if(!played.length)ln('_Aucune scène jouée._');
 ln('');ln('### 9.3 Contre-validation');ln('');
 if(!cvT){if(ref){const ci=cvInfo(ref),ab=cvAB(ref);ln('Non faite dans l’app. Codage des options de l’annexe 1.7 : C = inférieure du type testé (ici '+ref+'), A = inférieure de son type voisin (noms en section 10.3).');ln('');
   ab.forEach((f,i)=>ln('- `cv.*.'+String.fromCharCode(97+i)+'` = '+f+' = '+(f===ci.ic?'C':'A')));ln('');ln('Règle : cohérent si C ≥ 3 et C − A ≥ 2 ; tension si A ≥ 3 et A − C ≥ 2 ; non concluant sinon. Les réponses neutres ne comptent pas.')}else ln('_Non faite._');}
 else{const ab=cvAB(cvT.t);ln('C = inférieure du type testé ('+cvI.ic+') ; A = inférieure de son type voisin ('+cvI.ia+'). Les types sont nommés en section 10.6.');ln('');
  CVS.forEach(s=>{const v=cvT.a[s.id];if(!v)return;ln('- cv.'+s.id+' : '+ab.map((f,i)=>'`cv.'+s.id+'.'+String.fromCharCode(97+i)+'` = '+f+' = '+(f===cvI.ic?'C':'A')).join(' ; ')+' → '+(v==='C'||v==='A'?'choisie : '+v:'neutre, non comptée'))});}

 /* 10 */
 ln('');ln('## 10. Calculs et conclusions du moteur');ln('');
 ln('Ce qui suit est la lecture du moteur : une hypothèse de travail. Les scores comptent des réponses pondérées ; ce ne sont pas des probabilités statistiques.');
 ln('');ln('### 10.1 Règles du moteur');ln('');
 all(['- Chaque scène jouée vaut 1 point, partagé entre les options choisies (deux options = 0,5 chacune). « Ça dépend », « Aucune » et les réponses libres ne comptent pas.',
  '- Échauffement : 1 point d’avance à une question, seulement si toutes les phrases d’un côté sont « C’est moi » et toutes celles de l’autre « Pas moi ».',
  '- Ordre primaire/secondaire : 1 point de cohérence d’avance à la fonction dont les étapes 1 et 2 ont été nettement plus tranchées (écart cumulé supérieur de plus de 0,5).',
  '- Arrêt d’une question : dès qu’un côté a '+WIN+' points avec 2 d’avance, ou '+(WIN+1)+' points ; ou 6 points cumulés avec au moins 1 d’avance ; sinon quand ses '+MAXQ+' scènes ont été jouées.',
  '- Égalité finale (règle de repli) : S/N et F/T sont départagés par le nombre de « C’est moi » de l’échauffement ; une attitude prend l’opposé de celle de l’autre fonction ; l’ordre revient à la fonction dont la famille a le score le plus élevé.',
  '- Les deux fonctions de cœur ont toujours des attitudes opposées : si les réponses leur donnent la même, le moteur modifie l’étape la moins tranchée (c’est signalé en 10.3).']);
 ln('');ln('### 10.2 Détail des questions');ln('');
 const stop=x=>{const lead=Math.abs(x.va-x.vb),top=Math.max(x.va,x.vb);
  if(!x.asked&&!(x.pa||x.pb))return 'pas encore jouée';
  if(x.weak)return 'égalité après toutes les scènes : départagée par la règle de repli';
  if(top>=WIN&&lead>=2)return 'un côté a atteint '+WIN+' points avec 2 d’avance';
  if(top>=WIN+1)return 'un côté a atteint '+(WIN+1)+' points';
  if(x.va+x.vb>=6&&lead>=1)return '6 points cumulés avec au moins 1 d’avance';
  if(!x.left.length)return 'toutes les scènes prévues ont été jouées : le côté en tête l’emporte';
  return 'encore ouverte : aucun critère d’arrêt atteint'};
 ln('| Question | Résultat | Score total | dont avance initiale | dont scènes | Scènes comptées | Pourquoi la série s’est arrêtée |');ln('|---|---|---|---|---|---|---|');
 [[h.sn,'échauffement'],[h.ft,'échauffement'],[h.op,'échauffement'],[h.oj,'échauffement'],[h.ord,'cohérence']].forEach(([x,src])=>{if(!x)return;const pa=x.pa||0,pb=x.pb||0,sc=[...new Set(x.ev.map(e=>sid(e.id)))];
  ln('| '+KIND(x.name)+' | '+(x.win&&x.win!=='tie'?x.win+(x.weak?' (repli)':''):'ouverte')+' | '+x.A+' '+fmt(x.va)+' – '+fmt(x.vb)+' '+x.B+' | '+(pa||pb?src+' : '+fmt(pa)+' – '+fmt(pb):'aucune')+' | '+fmt(x.va-pa)+' – '+fmt(x.vb-pb)+' | '+(sc.join(', ')||'aucune')+' | '+stop(x)+' |')});
 ln('');ln('### 10.3 Hypothèse de travail');ln('');
 if(main){ln('- **Hypothèse calculée par le moteur : '+main+'** ('+P[main].slice(0,4).join(' > ')+')'+(sure?'':' ; l’ordre reste ouvert, alternative : '+alt+' ('+P[alt].slice(0,4).join(' > ')+')'));
  ln('- Type voisin : '+voisin+' ; type ombre : '+ombre+' ; type inverse : '+inverse+' (définitions en section 7).');}
 else ln('- Pas encore d’hypothèse complète : '+missing(h));
 if(h.forced)ln('- Correction d’attitude : les deux fonctions avaient la même attitude ; le moteur a retenu '+h.forced.to+' plutôt que '+h.forced.from+'.');
 ln('- **Hypothèse retenue par la personne : '+(!retenu?'aucune':retenu+', '+ORIG[voy.origine]+(main?retenu===main?' ; identique au moteur':' ; différente du moteur, le portrait suit ce choix':''))+'**.');
 if(st.pre)ln('- Type que la personne avait indiqué avant le test : '+st.pre+'.');

 if(ref){const p=P[ref];ln('- Alternatives à examiner pour '+ref+' (section 1.2) : type voisin '+typeOf(p[1],p[0])+' ; même primaire, autre secondaire '+Object.keys(P).find(t=>t!==ref&&P[t][0]===p[0])+' ; mêmes lettres sauf J/P '+flipJP(ref)+' ; type ombre '+typeOf(p[4],p[5])+(main&&main!==ref?' ; et bien sûr '+main+', l’hypothèse du moteur':'')+'.');}
 if(main){
  const DU={SN:h.sn,FT:h.ft,ORD:h.ord};if(h.op)DU[h.op.name]=h.op;if(h.oj)DU[h.oj.name]=h.oj;
  const cnt=new Set(h.ev.map(e=>e.id)), contra=new Set(h.ev.filter(e=>{const x=DU[e.kind];return x&&x.win&&x.win!=='tie'&&(e.side===x.A||e.side===x.B)&&e.side!==x.win}).map(e=>e.id));
  const qs=Object.values(DU).filter(x=>x&&x.win&&x.win!=='tie'), short=qs.filter(x=>x.asked<=2).length, quick=qs.filter(x=>x.asked<=WIN).length;
  ln('- Indicateur de cohérence : '+contra.size+' scène(s) contraire(s) à l’hypothèse sur '+cnt.size+' comptée(s) ; '+short+' question(s) sur '+qs.length+' tranchée(s) en 2 scènes ou moins, '+quick+' en '+WIN+' scènes ou moins (le plus court possible sans avance de l’échauffement) ; type de départ '+(st.pre?(st.pre===main?'identique au type calculé':'différent du type calculé ('+st.pre+')'):'non indiqué')+'.');
  if(contra.size===0&&qs.length&&quick===qs.length&&(!st.pre||st.pre===main))ln('- **Profil très cohérent** : cela peut refléter une préférence nette, ou une bonne connaissance du modèle qui permet de reconnaître les options. La contre-validation et les questions ouvertes servent à les distinguer.');}
 {const {F,M}=stats();ln('');ln('### 10.4 Fréquence de choix quand une scène proposait la fonction');ln('');
  const rows=Object.entries(M).concat(Object.entries(F));rows.forEach(([k,o])=>ln('- '+k+' : '+o.y+' sur '+o.n+' ('+Math.round(100*o.y/o.n)+' %)'));if(!rows.length)ln('_Aucune donnée._');else{const non=FONCTIONS.filter(k=>!(F[k]&&F[k].n));if(non.length)ln('- Jamais proposées dans ses scènes : '+non.join(', ')+'. Ce n’est pas un score nul : aucune conclusion possible.')}
  ln('');ln('Ces fréquences décrivent les réponses données, pas un niveau de développement des fonctions.')}
 if(main){ln('');ln('### 10.5 Indices qui vont contre l’hypothèse');ln('');
  ln('Sans interprétation : ces réponses sont seulement rendues visibles. Une phrase d’échauffement est discordante si elle est acceptée alors qu’elle est codée sur une fonction d’ombre (ou une préférence hors des fonctions de cœur), ou refusée alors qu’elle est codée sur une fonction de lumière (ou une préférence des fonctions de cœur).');ln('');
  const I=[];SW.forEach((c,i)=>{const v=st.sw[i];if(v!=='y'&&v!=='n')return;const isF=c.k.length===2,inL=isF?light.includes(c.k):heartM.includes(c.k);
   if(v==='y'&&!inL)I.push('- '+wid(i)+' ('+c.k+(isF?', fonction d’ombre':', hors fonctions de cœur')+') : « C’est moi »');
   if(v==='n'&&inL)I.push('- '+wid(i)+' ('+c.k+(isF?', position '+(light.indexOf(c.k)+1)+' de la pile':', préférence de cœur')+') : « Pas moi »')});
  const DU2={SN:h.sn,FT:h.ft,ORD:h.ord};if(h.op)DU2[h.op.name]=h.op;if(h.oj)DU2[h.oj.name]=h.oj;
  h.ev.forEach(e=>{const x=DU2[e.kind];if(x&&x.win&&x.win!=='tie'&&(e.side===x.A||e.side===x.B)&&e.side!==x.win)I.push('- '+sid(e.id)+' ('+qid(e.id)+') : option codée '+e.tok+' choisie, contre '+x.win+' retenu pour « '+KIND(e.kind)+' »')});
  if(I.length)all(I);else ln('_Aucun indice discordant._');}
 ln('');ln('### 10.6 Contre-validation par la fonction inférieure');ln('');
 if(!cvT)ln('_Non faite._');
 else{const r=cvScore(cvT);
  ln('- Type testé : '+cvT.t+' (inférieure '+cvI.ic+'), face à son type voisin '+cvI.alt+' (inférieure '+cvI.ia+').');
  ln('- Score : '+cvI.ic+' '+r.C+' – '+r.A+' '+cvI.ia+' ; par facette : '+['A','B','C'].map(f=>CVF[f]+' '+r.F[f][0]+'–'+r.F[f][1]).join(', ')+'.');
  ln('- Règle : cohérent si C ≥ 3 et C − A ≥ 2 ; tension si A ≥ 3 et A − C ≥ 2 ; non concluant sinon. Les réponses neutres ne comptent pas.');
  ln('- Verdict : '+(cvT.i<CVS.length?'en cours ('+cvT.i+' / '+CVS.length+' scènes)':({ok:'cohérent',tension:'tension : l’inférieure ressemble plutôt à celle de '+cvI.alt,open:'non concluant'})[r.verdict])+'. La contre-validation alerte, elle ne change jamais seule le type.');}

 ln('');ln('### 10.7 Effet de la contre-épreuve sur l\u2019hypothèse');ln('');
 {const ce=ceState(h)||{};const r=cvT&&cvT.i>=CVS.length?cvScore(cvT):null;
  ln('- Contre-validation : '+(r?({ok:'hypothèse confortée',tension:'tension avec l\u2019ordre inverse',open:'pas de signal net'})[r.verdict]+' ('+r.C+' – '+r.A+')':'non faite'));
  ln('- Règle : en cas de tension (au moins 3 réponses pour l\u2019inférieure de l\u2019ordre inverse, avec 2 d\u2019avance), le duel d\u2019ordre est rouvert avec 2 points d\u2019avance pour l\u2019ordre inverse, et 2 scènes d\u2019ordre sont rejouées.');
  ln('- Réouverture de l\u2019ordre : '+(ce.reo?'oui, au profit de '+ce.reo.side+' ; résultat après les scènes rejouées : '+(h.hi||'?')+' en premier':'non'));
  const ax=ce.axFam||{};ln('- Contre-épreuve par axes : '+(ax.P||ax.J?['P','J'].filter(k=>ax[k]).map(k=>(k==='P'?'perception':'décision')+' '+(ax[k].ok?'conforme ('+ax[k].mine+')':'non conforme (choisi '+ax[k].picked+', attendu '+ax[k].mine+') → 2 scènes de la famille rejouées')).join(' ; '):'non jouée (elle ne se joue que si la contre-validation ne donne pas de signal net)')+'. Ces réponses sont des indices qualitatifs, hors score principal ; elles ne départagent pas l\u2019ordre primaire/secondaire.');}


 ln('');ln('### 10.8 Le type retenu, et ses changements');ln('');
 ln('Type retenu aujourd’hui : '+(retenu?'**'+retenu+'** ('+NOMS[retenu]+'), '+ORIG[voy.origine]:'aucun')+'.');
 if(voy.histoire.length){ln('');all(voy.histoire.map(x=>'- '+x.le+' : '+(x.t?x.t+', '+ORIG[x.o]:'type retiré')))}

 ln('');ln('---');ln('');
 ln('**Fin des données d’origine ('+pid+').** Rien au-dessus de cette ligne ne doit être modifié.');

 /* 11 */
 ln('');ln('## 11. Journal d’exploration');ln('');
 ln('Cette section est ouverte : les IA, ou la personne, y ajoutent les nouvelles questions, les réponses libres, les observations et les hypothèses révisées, sans jamais modifier les sections 0 à 10. Chaque entrée s’ajoute à la suite des précédentes ; une hypothèse révisée ne supprime pas l’ancienne, elle la complète.');
 ln('');ln('### Modèle d’entrée');ln('');
 all(['```markdown','### Entrée J01 · AAAA-MM-JJ · IA utilisée · Mode : contre-validation | exploration | développement personnel',
  '- Questions posées : J01-Q1 « … » ; J01-Q2 « … »','- Réponses, mot pour mot : J01-Q1 → « … » ; J01-Q2 → « … »',
  '- Observations : … (en citant les identifiants : W05, Q07.a, cv.c1.b, J01-Q2…)','- Hypothèse révisée : … ou « inchangée », avec ce qui la soutient et ce qui la fragilise',
  '- Pistes pour la suite : …','```']);
 ln('');ln('### Entrées');ln('');ln('_Aucune entrée pour l’instant._');
 if(cvAvant)st.cv=JSON.parse(cvAvant);
 return L.join('\n').replace(/\n{3,}/g,'\n\n')+'\n';
}
