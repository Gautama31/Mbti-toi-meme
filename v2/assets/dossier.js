// Dossier pour une IA : repris de la V1 (sections 0 à 11), complété avec tout le parcours V2 (8.4 à 8.6, 10.8).
import {SW,CTX,CVS,CVF,CVN,CVV,SC,OSC,GSC,AXSC,PREQ,FAMS,ORIENT,ORDS,WIN,MAXQ,PRIOR,CAP,CVW,axOf,compute,poser,missing,getScene,typeOf,stats,cvInfo,cvScore,ceState,axMd,flipJP,fmt} from './moteur.js?v=f5b8920334';
import {FONCTIONS,TYPES,pile,famille} from './regles.js?v=f5b8920334';
import {NOMS} from './noms.js?v=f5b8920334';
const PILES=Object.fromEntries(TYPES.map(t=>[t,pile(t)]));
const DOSV={format:'3.2',referentiel:'1.3',questionnaire:'1.3',moteur:'1.1'};
const ORIG={choisi:'choisi par la personne',test:'proposé par le test',v1:'repris de son résultat à un test précédent'};
const VISRULE="Une fonction peut prendre toutes ces couleurs, quelle que soit sa place. Ce que la place change, c’est la probabilité : le registre qu’elle prend le plus souvent, son « réglage par défaut ». En 1 et en 3, le registre le plus fréquent est l’élan ; en 2 et en 4, c’est plutôt la vigilance. Et plus on descend dans la pile, moins la fonction est naturelle : elle demande plus d’effort et s’exprime plus maladroitement. C’est l’adage des défauts de nos qualités. Mais ce qui varie, c’est la fréquence, pas la possibilité. Dans l’ombre (positions 5 à 8), c’est l’inverse de l’élan : on peut s’approprier la fonction, mais elle se vit plutôt sur la défensive, et elle stresse plus qu’elle n’exalte.";
function fnv(x){let h=2166136261;for(const ch of String(x)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0')}
export function dossier(st,voy,jeux,conte,R,chrono={n:0,l:[]}){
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
 const pid='MTM-'+fnv(JSON.stringify([st.sw,st.order,st.ans,st.cv?[st.cv.t,st.cv.a]:null,voy.type,voy.histoire,jeux,conte]));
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

 ln('| Format du dossier | '+DOSV.format+' |');
 ln('| Référentiel théorique | '+DOSV.referentiel+' (sections 3 à 7) |');
 ln('| Questionnaire | '+DOSV.questionnaire+' : '+SW.length+' phrases d’échauffement, '+nScenes+' scènes de typage, '+CVS.length+' scènes de contre-validation |');
 ln('| Moteur de calcul | '+DOSV.moteur+' (toutes les règles sont en section 10.1) |');
 ln('');
 ln('Ce dossier a deux lecteurs : toi, qui as fait le parcours (section 0), et l’IA à qui tu le confies (sections 1 à 11).');

 /* 0 */
 ln('');ln('## 0. Pour toi, qui as fait le parcours');ln('');
 ln('_(À l’IA : cette section ne t’est pas adressée ; ta consigne commence en section 1.)_');ln('');
 all(['- Ce fichier est ton dossier d’exploration. Garde-le : il contient tout ton parcours, et tu peux le donner à n’importe quelle IA (Claude, ChatGPT, Gemini, Mistral…) pour continuer, sans refaire le questionnaire.',
  '- Les sections 0 à 10 et l’annexe A ne changent pas : la consigne et le référentiel (0 à 7), tes réponses (8), leur lecture par le moteur (9 et 10). La section 11 est un journal : à la fin de chaque échange, demande à l’IA l’entrée à y ajouter, puis colle-la à la suite des précédentes.',
  '- Ce n’est pas une évaluation psychologique : c’est un outil d’introspection. Le type proposé est une hypothèse de travail, et tu gardes le dernier mot.']);

 /* 1 */
 ln('');ln('## 1. Consigne pour l’IA');ln('');
 ln('À partir d’ici, « tu » désigne l’IA ; la personne qui a fait le parcours est appelée « la personne ».');ln('');
 ln('### 1.1 Ce que contient ce dossier');ln('');
 ln('Tu reçois le dossier d’une personne qui explore sa façon de fonctionner à partir des fonctions cognitives de Jung. Il contient : notre approche (section 2), le référentiel théorique et ses sources (sections 3 à 7), ses réponses brutes au test et à la contre-validation (8.1 à 8.3), tout ce qu’elle a fait d’autre sur le site, conte, jeux, laboratoire et chronologie (8.4 à 8.7), l’interprétation de ces réponses par le moteur de l’app (section 9), les calculs et l’hypothèse du moteur (section 10), tout le contenu du site (annexe A : explications, jeux, portraits, banque de scènes), et un journal d’exploration que les IA complètent au fil des conversations (section 11).');ln('');
 ln('Les identifiants (W01, Q07.a, cv.a1.b, J01-Q1…) restent les mêmes pour une version donnée du questionnaire : la personne et les IA peuvent s’y référer d’une conversation à l’autre. Ils sont neutres : la fonction associée à chaque option n’apparaît qu’en section 9, et l’hypothèse du moteur, comme le type retenu par la personne et ses changements, qu’en section 10. L’annexe A, elle, donne les textes et le codage de tout le site : lis d’abord les réponses de la personne (section 8), et garde l’annexe comme documentation.');
 ln('');ln('### 1.2 Ta posture : une hypothèse de travail, pas une conclusion');ln('');
 all(['- Le type proposé par l’app (section 10) est une hypothèse de travail, jamais une conclusion. Ne le présente pas comme acquis.',
  '- Sépare toujours trois lectures. **La tienne** : indépendante, à partir des réponses brutes (section 8) et d’exemples vécus, formée avant de lire les sections 9 et 10. **Celle du moteur** : sections 9 et 10. **La confrontation** : ce qui concorde, ce qui diverge, et pourquoi.',
  '- Ne cherche pas à confirmer. Dis tes désaccords, tes incertitudes et tes hypothèses alternatives, même quand tout semble cohérent.',
  '- Le codage d’une réponse en fonction cognitive (section 9) est une interprétation du modèle, pas une vérité : une même réponse peut venir d’une autre fonction, d’une compétence apprise ou d’une stratégie d’adaptation.',
  '- Cherche activement les contradictions, les réponses qui vont contre l’hypothèse et ce qui reste ambigu. Les scores comptent des réponses : ce ne sont pas des probabilités statistiques.',
  '- Avant de conforter l’hypothèse, examine au moins ces hypothèses alternatives : le type voisin (même duo de cœur, ordre permuté), le type de même primaire avec une autre secondaire, le type aux mêmes lettres sauf J/P (d’autres fonctions de cœur) et le type ombre (mêmes fonctions, attitudes inversées), ainsi que celles que laissent ouvertes les questions non tranchées. Leurs noms concrets sont en section 10.3 : ne les lis qu’après avoir formé ta propre lecture. Dis concrètement ce qui les distingue.',
  '- Lis le journal (section 11) : d’autres IA ont pu y réviser l’hypothèse. Pars de la révision la plus récente, sans effacer les précédentes.',
  '- Le conte et les jeux (8.4 à 8.6) mesurent la connaissance du modèle, jamais le type ni la maturité. Ils disent en revanche si la personne connaissait les fonctions avant de répondre au test : dans ce cas, elle a pu reconnaître les options. La chronologie (8.7) aide à le voir. C’est un élément de contexte, jamais une pénalisation automatique.',
  '- Le type que la personne avait en tête avant le test est lui aussi un élément de contexte, pas une preuve de plus que le résultat est juste.',
  '- Ne tranche jamais à la place de la personne : elle garde le dernier mot.']);
 ln('');ln('### 1.3 Comment questionner');ln('');
 all(['- Cherche les mécanismes cognitifs, les intentions et les réflexes premiers (ce qui se passe en elle, et pourquoi), pas seulement les comportements visibles.',
  '- Pose des questions ouvertes et demande des exemples réellement vécus, situés si possible, plutôt que des généralités ou des préférences déclarées.',
  '- Distingue ce qui est naturel (présent tôt, sans effort, qui ressource) de ce qui est une compétence acquise (métier, formation) ou une stratégie d’adaptation (attentes des autres, contraintes, période difficile).',
  '- Explore plusieurs contextes : le travail, la vie privée, la solitude, les relations sociales, la fatigue et le stress. Une préférence se lit mieux quand rien n’est demandé.',
  '- N’utilise jamais seuls, comme preuve d’une position, l’âge, une réaction sous stress, un centre d’intérêt ou un comportement visible : chacun a bien d’autres explications.',
  '- Pose une ou deux questions à la fois, sans orienter : ne nomme pas la fonction attendue, ne suggère pas la « bonne » réponse, et quand tu proposes des choix, donne des options de même valeur.']);
 ln('');ln('### 1.4 Rouvrir ce que le parcours a écarté');ln('');
 ln('Le labyrinthe est adaptatif : il oppose d’abord S à N et F à T, puis n’explore que l’attitude des deux préférences retenues. Une famille peut donc être écartée après trois ou quatre scènes, et certaines fonctions ne sont jamais proposées telles quelles (liste en 10.4). Toute préférence, famille ou fonction écartée peut être réexaminée : ne tiens pas les premières discriminations pour acquises. Sans tout reprendre systématiquement, tu peux, quand ça paraît utile :');ln('');
 all(['- réexaminer une opposition S/N ou F/T peu étayée (peu de scènes, marge faible, réponses neutres : tableau 10.2) ;',
  '- explorer les fonctions jamais proposées, et tester un type d’une famille écartée au départ ;',
  '- distinguer une fonction naturellement privilégiée d’une compétence acquise, d’une adaptation professionnelle ou d’une tertiaire développée ;',
  '- chercher des exemples vécus capables de remettre en question le cheminement du moteur.']);
 ln('');ln('### 1.5 Lire une réponse qui ne va pas dans le sens de l’hypothèse');ln('');
 ln('Toutes les discordances ne se valent pas. Distingue trois niveaux :');ln('');
 all(['- **Niveau 1, réponse minoritaire** : contraire à la préférence retenue dans une question (S ou N, F ou T, i ou e). Souvent compatible avec le type, puisque chaque pile contient S, N, F et T. Exemple : une réponse T chez un INFJ peut venir de son Ti, en troisième position.',
  '- **Niveau 2, ordre** : contraire à l’ordre supposé des deux fonctions de cœur. Elle ouvre surtout l’hypothèse du type voisin.',
  '- **Niveau 3, incompatibilité** : difficile à concilier avec le fonctionnement envisagé, une fois le contexte connu. Aucun calcul ne peut l’établir : c’est à toi de l’examiner avec la personne.']);
 ln('');ln('Une réponse minoritaire isolée ne remet pas le type en question. Plusieurs réponses minoritaires qui vont dans le même sens, éclairées par des exemples vécus, peuvent révéler une autre hypothèse. La section 10.5 classe les réponses aux niveaux 1 et 2, et signale celles qui méritent un examen de niveau 3.');
 ln('');ln('### 1.6 Trois modes de continuation');ln('');
 ln('Au début, demande à la personne quel mode elle choisit. Elle peut en changer en cours de route.');ln('');
 all(['1. **Contre-validation** : vérifier l’hypothèse de type. Confronte-la aux hypothèses alternatives, cherche les réponses qui la contredisent, puis pose des questions ciblées sur les points fragiles (ordre primaire/secondaire, attitude i/e, fonction inférieure).',
  '2. **Exploration** : comprendre comment les fonctions cognitives s’expriment chez elle. Pour chaque position de la pile retenue, cherche des exemples vécus : quand la fonction l’aide, quand elle lui coûte, comment elle a évolué avec l’âge.',
  '3. **Développement personnel** : explorer ses automatismes, ses déséquilibres (une fonction trop sollicitée, une boucle entre la primaire et la tertiaire, l’inférieure sous stress) et ses axes de développement concrets. Reste prudent : tu n’es pas thérapeute, et suggère un professionnel si la personne évoque une souffrance importante.']);
 ln('');ln('### 1.7 Ce que tu peux écrire dans ce dossier');ln('');
 all(['- Ne modifie jamais les sections 0 à 10 : ce sont les données d’origine du parcours (consigne, référentiel, réponses, calculs).',
  '- Ajoute ce que tu apprends dans la section 11, en suivant le modèle d’entrée. Si tu ne peux pas modifier le fichier, donne à la fin de l’échange l’entrée complète, prête à coller.']);
 ln('');ln('### 1.8 Pour commencer');ln('');
 ln('Le dossier est en français ; réponds en '+lang+'. Commence par résumer en trois phrases ce que tu retiens des réponses brutes, signale ce qui te paraît le plus fragile dans l’hypothèse, puis demande à la personne quel mode de continuation elle choisit.');
 ln('');ln('Si la section 10.3 contient le signal « Profil très cohérent », traite-le en premier : il ne dit pas si la cohérence vient d’une préférence nette ou d’une bonne connaissance du modèle, et c’est à toi de le démêler par des exemples vécus.');
 if(!cvT){ln('');ln('La contre-validation n’a pas été faite dans l’app. Recommande de commencer par le mode contre-validation, sans l’imposer : tu peux proposer les 6 scènes de l’annexe 1.9 une par une, sans commenter les options, puis consigner les réponses dans le journal (section 11) avec leurs identifiants.');}
 if(!cvT&&ref){const ab=cvAB(ref);ln('');ln('### 1.9 Annexe : scènes de contre-validation à proposer en conversation');ln('');
  ln('Pour chaque scène, la personne choisit une option, ou répond « Les deux », « Aucune des deux », « Ça dépend » ou « Non applicable : trop tôt pour le dire ». L’ordre des options est sans signification ; leur codage est en section 9.3.');ln('');
  CVS.forEach(sc=>{ln('#### cv.'+sc.id+' · '+CVF[sc.f]+' · '+sc.title);ln(sc.text);ln('');ab.forEach((f,i)=>ln('- `cv.'+sc.id+'.'+String.fromCharCode(97+i)+'` '+sc.o[f]));ln('')});}

 if(!st.ans.x1&&!st.ans.x2){ln('');ln('### 1.10 Annexe : contre-épreuve par axes à proposer en conversation');ln('');
  ln('À proposer seulement si la contre-validation ne donne pas de signal net. Commence par les deux premières scènes. La troisième ne sert que si la première reste sans réponse exploitable, la quatrième que si la deuxième l’est. La personne choisit une option, ou répond « Les deux », « Aucune » ou « Ça dépend ». Codage en 9.4, interprétation en 10.1 (règle R12).');ln('');
  ['x1','x2','x3','x4'].forEach(id=>{const q=AXSC[id];ln('#### '+qid(id)+' · '+q.title);ln(q.text);ln('');Object.values(q.o).forEach((t,i)=>ln('- `'+qid(id)+'.'+String.fromCharCode(97+i)+'` '+t));ln('')})}

 /* 2 */
 ln('');ln('## 2. Notre approche (celle des concepteurs de MBTI Toi-même)');ln('');
 all(['- MBTI Toi-même est un outil d’introspection, pas une évaluation psychologique scientifiquement validée. Ni le modèle des fonctions cognitives ni ce questionnaire n’ont la valeur d’un test psychométrique : ils offrent un langage pour s’observer.',
  '- Chacun se sert des huit fonctions. Le type décrit l’ordre de préférence, la pile, pas ce dont on est capable.',
  '- Deux familles : la prise d’information (perception : Sensation S, iNtuition N) et la prise de décision (jugement : Feeling F, Thinking T). Chaque fonction a une attitude : extravertie (e, tournée vers le monde extérieur) ou introvertie (i, tournée vers le monde intérieur).',
  '- On cherche d’abord les deux fonctions de cœur, la primaire et la secondaire : une de perception et une de jugement, d’attitudes opposées. Les deux suivantes en découlent (tertiaire = opposée de la secondaire, inférieure = opposée de la primaire), puis les quatre fonctions d’ombre (mêmes fonctions, attitude inversée).',
  '- Les quatre lettres se déduisent de la pile : I/E = attitude de la primaire ; J/P = attitude de la fonction de jugement (J si le jugement est extraverti, P si la perception est extravertie). Le J ne veut pas dire « organisé » ni le P « désordonné ».',
  '- '+VISRULE,
  '- Ce sont des tendances interprétatives, jamais des règles absolues. Une même fonction s’exprime différemment selon le contexte, l’expérience, la maturité et les compétences acquises.',
  '- L’ombre surgit surtout tant qu’elle n’est pas travaillée. Elle s’apprivoise par l’expérience : se confronter à ce qui est différent de soi, comprendre pourquoi une autre façon de faire était la bonne, puis l’essayer. Travaillée, elle devient une fonction dont on peut se servir.',
  '- Méthode de l’app : un échauffement de '+SW.length+' phrases (unanimité = 1 point d’avance, jamais plus), puis des duels de scènes, une question à la fois. Étapes : 1) S ou N, F ou T ; 2) l’attitude de chacune ; 3) laquelle vient en premier ; 4) si l’ordre reste serré, la personne choisit elle-même entre les deux piles, en comparant le registre de chaque fonction en position 1 et 2 ; 5) facultatif, une contre-validation par la fonction inférieure : 6 scènes en duel entre l’inférieure du type choisi et celle de son type voisin (mêmes fonctions de cœur, ordre permuté), sur trois facettes : le rapport de toujours, la trajectoire avec l’âge, le stress. Elle confirme ou alerte, elle ne renverse jamais seule le type. Les règles de calcul exactes sont en section 10.1.']);

 /* 3 */
 ln('');ln('## 3. Référentiel théorique : qui dit quoi');ln('');
 all(['- **Carl Gustav Jung** (_Types psychologiques_, 1921) : deux attitudes, extraversion et introversion ; quatre fonctions, deux de perception (sensation, intuition, qu’il dit « irrationnelles », au sens de hors de la raison et non de contraire à elle) et deux de jugement (pensée, sentiment, « rationnelles ») ; une fonction dominante, une fonction auxiliaire, et une fonction inférieure, la moins différenciée, la plus proche de l’inconscient.',
  '- **Katharine Cook Briggs et Isabel Briggs Myers** (indicateur MBTI, années 1940 à 1960) : le code en quatre lettres, la dimension J/P qui sert à repérer la fonction extravertie, une auxiliaire d’attitude opposée à la dominante, l’ordre dominante, auxiliaire, tertiaire, inférieure, et les 16 types. « MBTI » est une marque déposée : cette app n’utilise pas le questionnaire officiel.',
  '- **Harold Grant** : un calendrier du développement, où la primaire s’affirme dans l’enfance (6 à 12 ans), puis la secondaire (12 à 20), la tertiaire (20 à 35) et l’inférieure (35 à 50). La Myers & Briggs Foundation donne d’autres âges. Ce sont des repères, pas des règles.',
  '- **Naomi Quenk** (_Was That Really Me?_, 2002) : ce qui se passe quand la fatigue ou le stress font basculer dans la fonction inférieure. Des épisodes normaux et passagers, dont on revient par le repos et par ses fonctions fortes.',
  '- **John Beebe** (modèle à huit fonctions, à partir des années 1980 ; « Evolving the eight-function model », 2006) : huit positions associées à des archétypes. Quatre en lumière : le Héros, le Parent, l’Enfant éternel (puer ou puella), l’Anima ou l’Animus. Quatre en ombre : la Personnalité opposante, le Parent critique (senex ou sorcière), le Trickster, le Démon. Dans ce modèle, la tertiaire prend l’attitude de la dominante.',
  '- **David Keirsey** (_Please Understand Me_, 1978, et _Please Understand Me II_, 1998) : quatre tempéraments et seize portraits nommés. Les noms de types utilisés ici (l’Architecte pour INTP, par exemple) sont traduits des siens. Il raisonnait en tempéraments : le lien avec les fonctions est notre lecture.',
  '- **Contributions propres à MBTI Toi-même** : le vocabulaire lumière/ombre ; l’hypothèse des registres par position (élan en 1 et 3, vigilance en 2 et 4, défensive dans l’ombre, section 6) ; les scènes en duel et leurs règles d’arrêt ; l’échauffement ; les souvenirs d’enfance utilisés comme confirmation ; la contre-validation par l’inférieure face au type voisin ; les noms français des positions ; les conditions d’apparition des huit positions (section 5). Ce sont des choix de conception et des hypothèses de travail, non validés empiriquement.',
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
 ln('');ln('**Conditions d’apparition** (travail de l’auteur du site, croisé avec Grant et la Myers & Briggs Foundation) :');ln('');
 R.conditions.forEach((x,i)=>ln('- '+(i+1)+' · '+x));
 ln('');ln('Le détail, avec l’évolution dans le temps et la confrontation à la vie, est en annexe A.4.');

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
  if(cvT.i>=CVS.length&&cvT.at!=null)ln('Contre-validation terminée après '+cvT.at+' scène(s) de typage jouée(s).');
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
  const o=[];R.debutant.forEach(m=>m.items.forEach((x,k)=>{const v=(D1.rep||{})[m.id+k];if(v!=null)o.push('- '+quest(m,x,k,false)+' → '+dit(false,x,v)+(v===x.a?' (juste)':' (attendu : '+dit(false,x,x.a)+')')+((D1.conte||{})[m.id+k]?', réponse reprise du conte':''))}));if(o.length){ln('');ln('Dernière partie, '+o.length+' réponse(s) :');ln('');all(o)}}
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
 ln('');ln('### 8.7 Chronologie du parcours');ln('');
 if(!chrono.l.length)ln('_Aucun événement enregistré. L’ordre des activités est inconnu._');
 else{ln('Événements numérotés dans l’ordre où ils ont eu lieu sur cet appareil. Une activité faite ailleurs, ou avant la mise en place de ce suivi, n’y figure pas : l’absence d’un événement ne prouve rien.');ln('');
  all(chrono.l.map(e=>'- E'+String(e.n).padStart(3,'0')+' · '+e.t+' · '+e.q));
  const k=chrono.l.map(e=>e.q).lastIndexOf('Labyrinthe : première scène');ln('');
  if(k<0)ln('Début du labyrinthe : non enregistré.');
  else{const av=chrono.l.slice(0,k).filter(e=>/^(Conte|Fiche|Laboratoire|Jeu)/.test(e.q));ln('Avant la première scène du labyrinthe (E'+String(chrono.l[k].n).padStart(3,'0')+') : '+(av.length?av.length+' activité(s) de découverte du modèle, '+av.map(e=>'E'+String(e.n).padStart(3,'0')).join(', '):'aucune activité de découverte du modèle enregistrée')+'.')}}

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
 if(!cvT){if(ref){const ci=cvInfo(ref),ab=cvAB(ref);ln('Non faite dans l’app. Codage des options de l’annexe 1.9 : C = inférieure du type testé (ici '+ref+'), A = inférieure de son type voisin (noms en section 10.3).');ln('');
   ab.forEach((f,i)=>ln('- `cv.*.'+String.fromCharCode(97+i)+'` = '+f+' = '+(f===ci.ic?'C':'A')));ln('');ln('Règle : cohérent si C ≥ 3 et C − A ≥ 2 ; tension si A ≥ 3 et A − C ≥ 2 ; non concluant sinon. Les réponses neutres ne comptent pas.')}else ln('_Non faite._');}
 else{const ab=cvAB(cvT.t);ln('C = inférieure du type testé ('+cvI.ic+') ; A = inférieure de son type voisin ('+cvI.ia+'). Les types sont nommés en section 10.6.');ln('');
  CVS.forEach(s=>{const v=cvT.a[s.id];if(!v)return;ln('- cv.'+s.id+' : '+ab.map((f,i)=>'`cv.'+s.id+'.'+String.fromCharCode(97+i)+'` = '+f+' = '+(f===cvI.ic?'C':'A')).join(' ; ')+' → '+(v==='C'||v==='A'?'choisie : '+v:'neutre, non comptée'))});}

 ln('');ln('### 9.4 Contre-épreuve par axes : codage');ln('');
 ln('Un axe relie deux fonctions opposées qui vont toujours ensemble dans une pile. Perception : Ni-Se ou Ne-Si. Décision : Fe-Ti ou Fi-Te.');ln('');
 ['x1','x2','x3','x4'].forEach(id=>ln('- '+qid(id)+' ('+id+', '+(AXSC[id].f==='P'?'perception':'décision')+') : '+Object.keys(AXSC[id].o).map((k,i)=>'`'+qid(id)+'.'+String.fromCharCode(97+i)+'` = '+k).join(' ; ')));

 /* 10 */
 ln('');ln('## 10. Calculs et conclusions du moteur');ln('');
 ln('Ce qui suit est la lecture du moteur : une hypothèse de travail. Les scores comptent des réponses pondérées ; ce ne sont pas des probabilités statistiques.');
 ln('');ln('### 10.1 Règles du moteur : référence complète');ln('');
 ln('Ces règles, avec les réponses (section 8) et leur codage (section 9), suffisent à refaire tout le calcul.');ln('');
 const liste=a=>a.join(', ');
 all(['**Compter**','',
  '- **R1, points.** Chaque scène jouée vaut 1 point, partagé à parts égales entre les options choisies. « Ça dépend », « Aucune » et les réponses libres sans option cochée ne donnent aucun point, mais la scène est considérée comme jouée.',
  '- **R2, échauffement.** Une question reçoit '+fmt(1)+' point d’avance pour un côté seulement si toutes les phrases codées de ce côté sont « C’est moi » et toutes celles de l’autre côté « Pas moi ». Cela vaut pour S/N, F/T, et pour l’attitude (une seule phrase par fonction).',
  '','**Enchaîner les questions**','',
  '- **R3, étapes.** 1) S ou N, et F ou T. 2) Quand les deux sont tranchées : i ou e pour chacune des deux préférences retenues. 3) L’ordre des deux fonctions de cœur. 4) Fin. Une étape ne commence que si la précédente est tranchée. Entre deux questions ouvertes, le moteur joue celle qui a le moins de scènes jouées ; à égalité, la perception d’abord.',
  '- **R4, scènes de chaque question, dans l’ordre.** S/N : '+liste(FAMS.P)+'. F/T : '+liste(FAMS.J)+'. Attitude : '+['S','N','F','T'].map(m=>m+' = '+liste(ORIENT[m].concat('c'+m))).join(' ; ')+'. Ordre : '+liste(ORDS)+'. Une scène d’ordre ne compte que si les deux fonctions qu’elle proposait sont les deux fonctions de cœur actuelles.',
  '- **R5, arrêt d’une question.** Dès qu’un côté a au moins '+WIN+' points avec au moins 2 d’avance, ou au moins '+(WIN+1)+' points ; ou dès que le total des deux côtés atteint 6 avec au moins 1 d’avance ; sinon quand ses '+MAXQ+' scènes sont jouées : le côté en tête l’emporte. Les avances initiales (R2, R7, R11) comptent dans ces totaux.',
  '- **R6, plafond.** À partir de l’étape 3, le moteur s’arrête à '+CAP+' scènes jouées, même si l’ordre reste ouvert.',
  '- **R7, avance de cohérence pour l’ordre.** Pour chaque fonction de cœur, on additionne l’écart de points de sa question de préférence (S/N ou F/T) et celui de sa question d’attitude. Si l’une dépasse l’autre de plus de 0,5, elle reçoit '+fmt(PRIOR)+' point d’avance dans la question de l’ordre.',
  '','**Arbitrer**','',
  '- **R8, égalité quand toutes les scènes sont jouées.** S/N : le plus de « C’est moi » parmi les phrases codées S ou N, et S si c’est encore égal. F/T : de même, et F si c’est encore égal. Attitude : l’inverse de celle de l’autre fonction si elle est tranchée ; sinon i pour la perception, puis l’inverse pour le jugement. Ordre : la fonction dont la question S/N ou F/T a le score gagnant le plus élevé, et la perception si c’est égal.',
  '- **R9, correction de structure.** Dans le modèle, les deux fonctions de cœur ont des attitudes opposées. Si les réponses leur donnent la même, le moteur change l’étape la moins tranchée, celle dont l’écart de points est le plus petit, parmi : inverser l’attitude de la perception ; inverser celle du jugement ; changer F/T et inverser l’attitude du jugement (écart F/T + 0,25) ; changer S/N et inverser l’attitude de la perception (écart S/N + 0,25). À égalité, dans cet ordre. C’est une décision de cohérence, pas une réponse de la personne.',
  '- **R10, ordre encore ouvert.** Si l’ordre n’est pas tranché, la fonction en tête est affichée en premier, et la perception en cas d’égalité.',
  '','**Vérifier et rouvrir**','',
  '- **R11, contre-validation par l’inférieure.** Six scènes, une réponse chacune : C = inférieure du type testé, A = celle du type voisin. Confortée si C ≥ 3 et C − A ≥ 2 ; tension si A ≥ 3 et A − C ≥ 2 ; pas de signal net sinon. Les réponses neutres ne comptent pas. Elle ne change jamais seule le type. Mais si elle est en tension, que le type testé a les mêmes fonctions de cœur, et que l’ordre avait été tranché en faveur de sa primaire, l’autre fonction reçoit '+fmt(CVW)+' points d’avance dans la question de l’ordre, qui reste ouverte tant que 2 scènes d’ordre n’ont pas été jouées après la contre-validation (sauf s’il n’en reste plus).',
  '- **R12, contre-épreuve par axes.** *Déclenchement* : étape 4 atteinte, contre-validation complète sur ce type ou son voisin, et sans signal net. *Scènes* : une pour la perception ('+qid('x1')+') et une pour la décision ('+qid('x2')+') ; '+qid('x3')+' et '+qid('x4')+' ne sont jouées que si la première scène de leur famille est restée sans option choisie. *Lecture* : l’axe choisi est comparé à celui de l’hypothèse. Une réponse double ou neutre n’a pas d’effet. *Effet* : si toutes les réponses simples d’une famille désignent l’autre axe, la question de cette famille (S/N ou F/T, ou l’attitude si ses scènes sont épuisées) est rouverte jusqu’à ce que 2 scènes de la famille aient été rejouées, puis tout est recalculé.',
  '- **R13, ce que les axes ne disent pas.** Ce sont des indices qualitatifs, qui n’ajoutent aucun point. Ils peuvent signaler que la perception ou la décision mérite d’être revue, face à un type aux mêmes lettres sauf J/P. Ils ne prouvent pas un type, et ne départagent jamais l’ordre : deux types voisins partagent les mêmes axes.',
  '- **R14, type en tête.** Si la personne avait indiqué un type différent avant le test, une ou deux scènes (p1, p2) comparent ses fonctions de cœur à celles du résultat. Elles ne comptent dans aucun score.',
  '- **R15, dernier mot.** Le type retenu par la personne (10.8) ne modifie jamais ces calculs.']);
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

 ln('');ln('**D’où vient chaque décision ?**');ln('');
 const av=q=>q!==h.ord?'échauffement, R2':h.ord.reo?'contre-validation, R11'+((q.pa||0)+(q.pb||0)>CVW?', et cohérence, R7':''):'cohérence, R7';
 [h.sn,h.ft,h.op,h.oj,h.ord].forEach(q=>{if(!q)return;const a=q.va-(q.pa||0),b=q.vb-(q.pb||0),w=q.win;
  ln('- '+KIND(q.name)+' : '+(!w||w==='tie'?'pas encore tranchée':q.weak||(q.va===q.vb)?w+', par une règle de départage (R8) : les réponses sont à égalité':(w===q.A?a:b)>(w===q.A?b:a)?w+', directement par les réponses'+((q.pa||q.pb)?', avec une avance initiale ('+av(q)+')':''):w+', grâce à l’avance initiale ('+av(q)+') : les réponses aux scènes seules ne suffisaient pas')+'.')});
 if(h.forced)ln('- Structure de la pile : '+h.forced.from+' remplacée par '+h.forced.to+', décision de cohérence du moteur (R9), pas une réponse de la personne.');
 if(h.ord&&h.ord.reo)ln('- Ordre rouvert par la contre-validation (R11), au profit de '+h.ord.reo.side+'.');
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
 if(main){ln('');ln('### 10.5 Réponses qui ne vont pas dans le sens de l’hypothèse');ln('');
  ln('Classées selon les trois niveaux de la section 1.5. Le niveau 3 n’est jamais attribué automatiquement : « à examiner » signale seulement une option codée sur une fonction d’ombre du type '+main+'. Une phrase d’échauffement est discordante si elle est acceptée alors qu’elle est codée sur une fonction d’ombre (ou une préférence hors des fonctions de cœur), ou refusée alors qu’elle est codée sur une fonction de lumière (ou une préférence des fonctions de cœur).');ln('');
  const I=[];SW.forEach((c,i)=>{const v=st.sw[i];if(v!=='y'&&v!=='n')return;const isF=c.k.length===2,inL=isF?light.includes(c.k):heartM.includes(c.k);
   if(v==='y'&&!inL)I.push('- '+wid(i)+' ('+c.k+') : « C’est moi ». '+(isF?'**Niveau 1**, niveau 3 à examiner : position '+(P[main].indexOf(c.k)+1)+', dans l’ombre.':'**Niveau 1** : compatible avec '+light.find(f=>f[0]===c.k)+' en position '+(light.findIndex(f=>f[0]===c.k)+1)+'.'));
   if(v==='n'&&inL)I.push('- '+wid(i)+' ('+c.k+(isF?', position '+(light.indexOf(c.k)+1)+' de la pile':', préférence de cœur')+') : « Pas moi ». **Niveau 1**.')});
  const DU2={SN:h.sn,FT:h.ft,ORD:h.ord};if(h.op)DU2[h.op.name]=h.op;if(h.oj)DU2[h.oj.name]=h.oj;
  h.ev.forEach(e=>{const x=DU2[e.kind];if(!(x&&x.win&&x.win!=='tie'&&(e.side===x.A||e.side===x.B)&&e.side!==x.win))return;
   const pos=P[main].findIndex(f=>e.tok.length===2?f===e.tok:f[0]===e.tok), f=P[main][pos];
   I.push('- '+sid(e.id)+' ('+qid(e.id)+') : option codée '+e.tok+', contre '+x.win+' retenu pour « '+KIND(e.kind)+' ». '+(e.kind==='ORD'?'**Niveau 2** : va vers le type voisin.':pos<4?'**Niveau 1** : minoritaire, compatible avec '+f+' en position '+(pos+1)+'.':'**Niveau 1**, niveau 3 à examiner : '+f+' est en position '+(pos+1)+', dans l’ombre.'))});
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
  ln('- Règles appliquées : R11 à R13 (section 10.1).');
  ln('- Réouverture de l\u2019ordre : '+(ce.reo?'oui, au profit de '+ce.reo.side+' ; résultat après les scènes rejouées : '+(h.hi||'?')+' en premier':'non'));
  const ax=ce.axFam||{};ln('- Contre-épreuve par axes : '+(ax.P||ax.J?['P','J'].filter(k=>ax[k]).map(k=>(k==='P'?'perception':'décision')+' '+(ax[k].ok?'conforme ('+ax[k].mine+')':'non conforme (choisi '+ax[k].picked+', attendu '+ax[k].mine+') → 2 scènes de la famille rejouées')).join(' ; '):'non jouée (elle ne se joue que si la contre-validation ne donne pas de signal net)')+'. Ces réponses sont des indices qualitatifs, hors score principal ; elles ne départagent pas l\u2019ordre primaire/secondaire.');}


 ln('');ln('### 10.8 Le type retenu, et ses changements');ln('');
 ln('Type retenu aujourd’hui : '+(retenu?'**'+retenu+'** ('+NOMS[retenu]+'), '+ORIG[voy.origine]:'aucun')+'.');
 if(voy.histoire.length){ln('');all(voy.histoire.map(x=>'- '+x.le+' : '+(x.t?x.t+', '+ORIG[x.o]:'type retiré')))}

 ln('');ln('---');ln('');
 ln('**Fin des données d’origine ('+pid+').** Rien au-dessus de cette ligne ne doit être modifié.');

 /* annexe A : le site, puis la banque de scènes */
 ln('');ln(R.site.trim());ln('');ln('### A.12 Banque complète des scènes du test, avec leur codage');ln('');
 ln('_Toutes les scènes possibles, y compris celles que la personne n’a pas vues. Celles qu’elle a jouées sont en 8.2._');ln('');
 ln('**La consigne donnée avant de répondre** : pour chaque scène, ne pas chercher ce qu’on ferait aujourd’hui, ni ce qu’on a fait la dernière fois. Se demander plutôt : d’habitude, le plus souvent, vers quoi je vais naturellement ? Sans effort, sans regard extérieur : pas le moi du travail, ni celui qu’on attend de moi. Pas ce que j’admire ou que j’aimerais être, mais ce qui me vient tout seul. Ce sont des tendances et des préférences, jamais des capacités. Garde ce même état d’esprit dans tes propres questions.');ln('');
 const paires=Object.values(P).flatMap(x=>[[x[0],x[1]],[x[1],x[0]]]);
 Object.keys(SC).forEach(id=>{const x=SC[id];ln('- **'+qid(id)+' · '+x.title+'** : '+x.text);x.ch.forEach(c=>ln('  - '+c.k+' : '+c.t))});
 Object.keys(OSC).forEach(id=>{const x=OSC[id],v={};paires.forEach(p=>{const s=getScene(id,p);if(s&&s.ch)s.ch.forEach(c=>{v[c.k]=c.t})});ln('- **'+qid(id)+' · '+x.title+'** : '+x.text);Object.keys(v).sort().forEach(k=>ln('  - '+k+' : '+v[k]))});
 Object.keys(AXSC).forEach(id=>{const x=AXSC[id];ln('- **'+qid(id)+' · '+x.title+'** : '+x.text);Object.entries(x.o).forEach(([k,t])=>ln('  - '+k+' : '+t))});
 CVS.forEach(x=>{ln('- **cv.'+x.id+' · '+x.title+'** : '+x.text);Object.entries(x.o).forEach(([k,t])=>ln('  - '+k+' : '+t))});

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
