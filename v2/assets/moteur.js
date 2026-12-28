// FICHIER GÉNÉRÉ par outils/extraire_moteur.py : moteur de typage de la V1, recopié sans modification.
// Ne pas modifier à la main. Tout changement de calcul doit être validé par Cyril.
import {TYPES,pile,famille as famCls} from './regles.js?v=ac5b49d1a3';
const P=Object.fromEntries(TYPES.map(t=>[t,pile(t)])),T=P;
let st={};
export const neuf=()=>({sw:{},si:0,ans:{},order:[],cur:null,edit:false,fin:null,draft:null,pre:null,auto:true,cv:null,v:'intro'});
export const poser=x=>{st=x};
const CTX = {travail:'Travail et projets',seul:'Seul',relations:'Les autres',quotidien:'Le quotidien',probleme:'Un problème',apprendre:'Apprendre',loisir:'Le temps libre',enfance:'L’enfance'};
const SW = [
 {t:'Je préfère les explications pratiques, avec des exemples concrets.',k:'S'},
 {t:'Une idée m\u2019en donne aussitôt dix autres.',k:'Ne'},
 {t:'Pour décider, je pèse ce que la décision fera vivre aux personnes concernées, moi compris.',k:'F'},
 {t:'Quand je repense à un moment vécu, il me revient avec précision, jusque dans les détails.',k:'Si'},
 {t:'Les idées et les concepts m\u2019intéressent plus que les détails concrets.',k:'N'},
 {t:'Je sais au fond de moi ce qui est juste pour moi, même sans savoir l\u2019expliquer.',k:'Fi'},
 {t:'Je préfère une décision logique à une décision qui fait plaisir.',k:'T'},
 {t:'J\u2019aime fixer des objectifs, organiser et faire avancer les choses.',k:'Te'},
 {t:'Je m’intéresse d’abord à ce qui est concret, à ce que je constate.',k:'S'},
 {t:'Une image d\u2019ensemble se forme souvent en moi, sans que je sache d\u2019où elle vient.',k:'Ni'},
 {t:'Une décision juste doit d\u2019abord être humaine, même si elle est moins logique.',k:'F'},
 {t:'Je vis à fond l\u2019instant présent : sensations, mouvement, action.',k:'Se'},
 {t:'Je pense souvent à ce que les choses signifient ou pourraient devenir.',k:'N'},
 {t:'J\u2019ai besoin de comprendre comment une chose fonctionne avant de l\u2019accepter.',k:'Ti'},
 {t:'Pour décider, je m’appuie d’abord sur des critères objectifs.',k:'T'},
 {t:'Quand je sens l’ambiance d’un groupe se tendre, je dis ou fais quelque chose pour l’apaiser.',k:'Fe'},
];

const SCENES = [
 {id:'m1',st:'mode',ctx:'travail',title:'La réunion qui s’éternise',text:'Une réunion de lancement dure depuis une heure. Qu’est-ce qui occupe le plus ta tête ?',ch:[
  {t:'Le concret : qui fait quoi, les chiffres, ce qui a déjà marché',k:'S'},
  {t:'Ce que ce projet pourrait devenir, ses liens avec d’autres choses',k:'N'},
  {t:'L’ambiance : qui est à l’aise, qui se tait, ce que ça va changer pour chacun',k:'F'},
  {t:'Ce qui doit tenir pour que le plan marche : sa logique, ses points faibles',k:'T'}]},
 {id:'m4',st:'mode',ctx:'relations',title:'Un ami te raconte sa journée difficile',text:'Pendant qu’il parle, ton esprit…',ch:[
  {t:'retient précisément ce qui s’est passé, dans l’ordre',k:'S'},
  {t:'cherche ce qu’il y a derrière, ce que ça raconte de sa situation',k:'N'},
  {t:'ressent ce qu’il vit et en tient compte dans sa façon de l’écouter',k:'F'},
  {t:'analyse la situation pour voir ce qui pourrait se régler',k:'T'}]},
 {id:'m2',st:'mode',ctx:'seul',title:'Un dimanche sans rien de prévu',text:'Personne ne t’attend, rien à réussir ni à expliquer. Au bout d’une heure, vers quoi ton attention est-elle allée d’elle-même ?',ch:[
  {t:'Je bricole, je cuisine, je sors marcher : absorbé par ce qui est là',k:'Se'},
  {t:'Je retrouve mes petites habitudes, des souvenirs me reviennent',k:'Si'},
  {t:'Une idée en appelle dix autres, j’ouvre plein de pistes',k:'Ne'},
  {t:'Une image d’ensemble se forme, je sens où les choses vont',k:'Ni'},
  {t:'Je repense à ce qui compte pour moi',k:'Fi'},
  {t:'Je démonte une question jusqu’à la comprendre',k:'Ti'}]},
 {id:'m3',st:'mode',ctx:'probleme',title:'Le problème qui résiste',text:'Un problème te résiste depuis des jours. Ce qui te plaît vraiment dans ce moment-là, c’est…',ch:[
  {t:'repérer le fait qu’on a raté, le détail qui cloche',k:'S'},
  {t:'voir soudain le lien qui rend tout évident',k:'N'},
  {t:'rendre l’explication cohérente de bout en bout',k:'T'},
  {t:'trouver l’issue qui sera juste pour les personnes concernées',k:'F'}]},
 {id:'m5',st:'mode',ctx:'quotidien',title:'La visite d’un appartement',text:'Tu visites un appartement. Qu’est-ce qui pèse le plus dans ta décision ?',ch:[
  {t:'Ce que j’ai vu et touché : la lumière, l’état, les bruits',k:'S'},
  {t:'Ce que ma vie pourrait y devenir',k:'N'},
  {t:'Comment je m’y sens, si ça me ressemble',k:'F'},
  {t:'Les critères : prix, surface, trajet, et le rapport entre tout ça',k:'T'}]},
 {id:'m6',st:'mode',ctx:'apprendre',title:'Un domaine inconnu',text:'Tu découvres un sujet totalement nouveau. Ce qui t’aide le plus au début…',ch:[
  {t:'Des exemples concrets, essayer tout de suite, pas à pas',k:'S'},
  {t:'L’idée générale d’abord, les détails ensuite',k:'N'},
  {t:'Comprendre pourquoi ça marche, la logique interne',k:'T'},
  {t:'Savoir à quoi ça sert pour les gens, pourquoi ça compte',k:'F'}]},
 {id:'m7',st:'mode',ctx:'travail',w:.5,title:'Ce qu’on vient te demander',text:'Au travail, on vient souvent te chercher pour… (Ça peut être une compétence acquise : on en tient compte avec prudence.)',ch:[
  {t:'les détails, la mémoire des dossiers, ce qui a été fait',k:'S'},
  {t:'les idées, les pistes nouvelles, la vision',k:'N'},
  {t:'l’humain : ce que vit chacun, et ce que ça change pour l’équipe',k:'F'},
  {t:'l’analyse : structurer, trancher, rendre clair',k:'T'}]},

 {id:'os1',st:'orient',m:'S',ctx:'quotidien',title:'La friperie',text:'Tu traverses une friperie sans rien chercher de précis. Comment ton choix se fait-il ?',ch:[
  {t:'Je me laisse attraper par ce qui est là : une texture, une couleur, un tombé',k:'Se'},
  {t:'Je compare à ce que je connais : ça me rappelle une sensation familière',k:'Si'}]},
 {id:'os2',st:'orient',m:'S',ctx:'loisir',title:'En voyage',text:'En voyage, ce que tu préfères vraiment…',ch:[
  {t:'Plonger dans l’instant : goûter, bouger, saisir ce qui se présente',k:'Se'},
  {t:'Retrouver des repères, revenir aux lieux aimés, garder des souvenirs précis',k:'Si'}]},
 {id:'on1',st:'orient',m:'N',ctx:'seul',title:'Une question ouverte',text:'Seul avec une question qui te travaille, les pistes…',ch:[
  {t:'s’ouvrent : chaque idée en appelle d’autres, dans plusieurs directions',k:'Ne'},
  {t:'convergent : les indices s’assemblent peu à peu en une seule lecture',k:'Ni'}]},
 {id:'on2',st:'orient',m:'N',ctx:'relations',title:'Une discussion stimulante',text:'Dans une conversation qui t’emballe…',ch:[
  {t:'Chaque idée échangée m’en ouvre de nouvelles, dans d’autres directions',k:'Ne'},
  {t:'Les idées échangées s’assemblent peu à peu en une vue d’ensemble qui se précise',k:'Ni'}]},
 {id:'of1',st:'orient',m:'F',ctx:'relations',title:'Le désaccord au dîner',text:'Au dîner, deux amis s’opposent sur un sujet qui te touche. Ce qui te guide…',ch:[
  {t:'Ce qui me paraît juste ici, c’est que chacun garde sa place : j’interviens pour trouver le terrain commun',k:'Fe'},
  {t:'Ce qui me paraît juste ici, c’est ce que je pense moi-même du sujet, même si je ne le dis pas toujours',k:'Fi'}]},
 {id:'of2',ord:[1,0],st:'orient',m:'F',ctx:'seul',title:'Un choix qui engage',text:'Tu dois prendre une décision importante pour ta vie. Ce qui compte d’abord…',ch:[
  {t:'Qu’elle préserve mes liens avec les gens qui comptent : je prends le temps de leur en parler pour qu’ils puissent la comprendre',k:'Fe'},
  {t:'Que je puisse la regarder en face, même si les gens qui comptent ne la comprennent pas',k:'Fi'}]},
 {id:'ot1',st:'orient',m:'T',ctx:'travail',title:'Un bazar à reprendre',text:'On te confie quelque chose de mal organisé (un dossier, un projet, une association, un local à ranger…). Ton premier réflexe…',ch:[
  {t:'Organiser pour que ça serve : objectifs, étapes, résultats mesurables',k:'Te'},
  {t:'Comprendre : construire en tête un modèle qui explique comment tout s’articule',k:'Ti'}]},
 {id:'ot2',st:'orient',m:'T',ctx:'relations',title:'Une affirmation douteuse',text:'Quelqu’un affirme quelque chose qui te paraît faux. Tu…',ch:[
  {t:'demandes des preuves : des faits, ce qui a été vérifié',k:'Te'},
  {t:'vérifies si le raisonnement tient, s’il est cohérent avec lui-même',k:'Ti'}]},

 {id:'cS',st:'conf',m:'S',ctx:'enfance',title:'Enfant, quand tu jouais…',text:'Pas besoin d’un souvenir précis : ce qui te revient en premier suffit.',ch:[
  {t:'J’étais dehors, je grimpais, je touchais à tout',k:'Se'},
  {t:'J’aimais mes jeux, mes objets à moi, les rejouer encore',k:'Si'}]},
 {id:'cN',st:'conf',m:'N',ctx:'enfance',title:'Enfant, quand tu jouais…',text:'Pas besoin d’un souvenir précis : ce qui te revient en premier suffit.',ch:[
  {t:'Je construisais de longues histoires intérieures, qui suivaient un même fil pendant des jours',k:'Ni'},
  {t:'J’inventais sans cesse : chaque objet ou idée devenait le départ d’un nouveau jeu',k:'Ne'}]},
 {id:'cF',ord:[1,0],st:'conf',m:'F',ctx:'enfance',title:'Enfant, avec les autres…',text:'Pas besoin d’un souvenir précis : ce qui te revient en premier suffit.',ch:[
  {t:'Quand l’ambiance se tendait entre les autres, je le sentais vite et je cherchais à l’apaiser',k:'Fe'},
  {t:'Quand on était injuste avec quelqu’un, je le sentais très fort, et ça me révoltait, même en silence',k:'Fi'}]},
 {id:'cT',ord:[1,0],st:'conf',m:'T',ctx:'enfance',title:'Enfant, quand tu jouais…',text:'Pas besoin d’un souvenir précis : ce qui te revient en premier suffit.',ch:[
  {t:'J’organisais les jeux, je fixais les règles pour que ça avance',k:'Te'},
  {t:'Je démontais les choses pour comprendre comment elles marchent',k:'Ti'}]},

 {id:'fP1',st:'fam',ctx:'apprendre',title:'Un sujet qui t\u2019intrigue',text:'Tu te mets à découvrir un sujet que tu ne connais pas du tout, juste par envie. Tu commences par…',ch:[
  {t:'Je cherche d’abord à me représenter précisément les éléments concrets : ce qui est réellement là, comment ça se présente',k:'S'},
  {t:'Je cherche d’abord ce que ces éléments signifient, les liens entre eux et ce qu’ils pourraient impliquer',k:'N'}]},
 {id:'fP2',st:'fam',ctx:'quotidien',title:'Raconter ses vacances',text:'De retour de voyage, tu racontes…',ch:[
  {t:'l’impression d’ensemble que j’en garde, ce que ça m’a donné envie d’imaginer',k:'N'},
  {t:'ce qu’on a vu, goûté, vécu : des scènes qui me reviennent comme si j’y étais',k:'S'}]},
 {id:'fP3',st:'fam',ctx:'relations',title:'Une rencontre',text:'Tu viens de rencontrer quelqu\u2019un. Le lendemain, il t\u2019en reste surtout…',ch:[
  {t:'des détails précis : sa voix, son allure, des phrases mot pour mot',k:'S'},
  {t:'une impression d’ensemble : ce qu’elle dégage, ce que je devine d’elle',k:'N'}]},
 {id:'fJ1',st:'fam',ctx:'travail',title:'Une décision difficile à plusieurs',text:'En groupe (équipe, famille, amis, association), il faut trancher, et quelqu\u2019un sera déçu. Ce que tu regardes d\u2019abord…',ch:[
  {t:'ce qui est le plus juste au regard des critères et des arguments',k:'T'},
  {t:'ce qui est le plus juste au regard des personnes et de ce qu’elles vont vivre',k:'F'}]},
 {id:'fJ2',st:'fam',ctx:'relations',title:'Un projet qui a des failles',text:'Un ami te montre un projet qui lui tient à cœur, mais qui a des failles. Spontanément…',ch:[
  {t:'je regarde d’abord si le projet tient, pour l’aider à le rendre solide : sa logique, ses points faibles',k:'T'},
  {t:'je regarde d’abord ce que ce projet représente pour lui : ce qu’il y met, ce qui compte pour lui',k:'F'}]},
 {id:'fJ3',st:'fam',ctx:'quotidien',title:'Deux offres',text:'Tu hésites entre deux propositions. Tu choisis plutôt…',ch:[
  {t:'celle qui correspond le mieux à ce qui compte pour moi et pour mes proches',k:'F'},
  {t:'celle qui me paraît la meilleure une fois tout bien pesé, avantages et inconvénients',k:'T'}]},
 {id:'fP4',st:'fam',ctx:'travail',title:'La présentation qui s\u2019éternise',text:'Quelqu\u2019un présente un nouveau projet depuis une heure (au travail, en cours, dans une association…). Ce qui occupe le plus ta tête…',ch:[
  {t:'Ce que ce projet signifie, ses liens avec d’autres choses, ce qu’il pourrait devenir',k:'N'},
  {t:'Ce qui est concrètement sur la table : les éléments présentés, les faits, ce qui se passe autour de toi',k:'S'}]},
 {id:'fP5',st:'fam',ctx:'apprendre',title:'Un domaine inconnu',text:'Tu découvres un sujet totalement nouveau. Ce qui t\u2019aide le plus au début…',ch:[
  {t:'Des exemples concrets, essayer tout de suite, pas à pas',k:'S'},
  {t:'L\u2019idée générale d\u2019abord, les détails ensuite',k:'N'}]},
 {id:'fJ4',st:'fam',ctx:'relations',title:'Un ami raconte sa journée difficile',text:'Pendant qu\u2019il parle, ton esprit…',ch:[
  {t:'je cherche d’abord à comprendre les causes du problème, ce qui cloche et ce qui permettrait de le résoudre',k:'T'},
  {t:'je cherche d’abord à comprendre ce que cette situation représente pour lui et ce qui l’aiderait à retrouver son équilibre',k:'F'}]},
 {id:'fJ5',st:'fam',ctx:'quotidien',title:'La visite d\u2019un appartement',text:'Tu visites un appartement. Ce qui pèse le plus dans ta décision…',ch:[
  {t:'Si ce lieu correspond à ce qui compte pour moi et pour ceux qui y vivront',k:'F'},
  {t:'Si ce lieu l’emporte sur les critères : prix, surface, trajet, et leur rapport',k:'T'}]},
 {id:'os4',st:'orient',m:'S',ctx:'seul',title:'Un dimanche libre',text:'Personne ne t\u2019attend. Ce qui te tente d\u2019abord…',ch:[
  {t:'Retrouver mes petits rituels, ce qui me fait du bien d’habitude',k:'Si'},
  {t:'Me laisser porter par ce qui se présente, ce qui attire mes sens sur le moment',k:'Se'}]},
 {id:'on4',st:'orient',m:'N',ctx:'seul',title:'Une heure à rêvasser',text:'Tu as une heure devant toi, rien à faire. Dans ta tête…',ch:[
  {t:'Une pensée en entraîne d’autres, de nouvelles associations apparaissent',k:'Ne'},
  {t:'Mes pensées s’organisent peu à peu autour d’une même image, d’un sens global',k:'Ni'}]},
 {id:'of4',st:'orient',m:'F',ctx:'travail',title:'Quelqu\u2019un en difficulté',text:'Quelqu\u2019un que tu côtoies souvent (collègue, camarade, voisin…) traverse une mauvaise passe. Spontanément…',ch:[
  {t:'Je l’aide à ma façon : ce qui me paraît sincère et juste pour lui, même si c’est discret',k:'Fi'},
  {t:'Je l’aide comme on aide dans ces moments-là : je me rends disponible, je mobilise l’entourage si besoin',k:'Fe'}]},
 {id:'ot4',st:'orient',m:'T',ctx:'apprendre',title:'Un nouveau logiciel',text:'Tu dois apprendre un nouvel outil.',ch:[
  {t:'J\u2019apprends en l\u2019utilisant sur un vrai cas, pour obtenir un résultat',k:'Te'},
  {t:'Je veux comprendre sa logique avant de m\u2019en servir',k:'Ti'}]},
 {id:'fP6',st:'fam',ctx:'loisir',title:'Au musée',text:'Devant une œuvre qui te plaît…',ch:[
  {t:'Je cherche ce que l’œuvre veut dire, ce qu’elle évoque en moi',k:'N'},
  {t:'Je regarde de près : les matières, les couleurs, les gestes de l’artiste',k:'S'}]},
 {id:'fP7',st:'fam',ctx:'quotidien',title:'En cuisine',text:'Tu prépares un plat.',ch:[
  {t:'Je goûte, je sens, j’ajuste selon ce que je perçois',k:'S'},
  {t:'Je pars d’une idée de plat et je laisse venir les associations',k:'N'}]},
 {id:'fP8',st:'fam',ctx:'quotidien',title:'Une ville inconnue',text:'Tu arrives dans une ville où tu n’es jamais allé. Ce qui te frappe d’abord…',ch:[
  {t:'Ce qui est là, devant moi : les façades, les bruits, les odeurs, les gens qui passent',k:'S'},
  {t:'L’atmosphère d’ensemble, ce qu’elle me dit de la vie ici et de son histoire',k:'N'}]},
 {id:'fJ6',st:'fam',ctx:'relations',title:'Deux amis en conflit',text:'Deux amis se disputent et te prennent à témoin.',ch:[
  {t:'Je regarde d’abord les faits et les arguments : qui a raison sur le fond',k:'T'},
  {t:'Je regarde d’abord ce que chacun vit dans ce conflit : ce qui le blesse, ce qui compte pour lui',k:'F'}]},
 {id:'fJ7',st:'fam',ctx:'travail',title:'Une règle absurde',text:'Une nouvelle règle te paraît mauvaise (au travail, à l\u2019école, dans un club, ton immeuble…). Ce qui te fait réagir…',ch:[
  {t:'Elle ne tient pas compte de ce que vivent les personnes concernées',k:'F'},
  {t:'Elle ne tient pas debout : elle n’est ni logique ni efficace',k:'T'}]},
 {id:'os5',st:'orient',m:'S',ctx:'relations',title:'Un repas entre amis',text:'Ce que tu apprécies le plus…',ch:[
  {t:'Goûter des choses nouvelles, l\u2019intensité du moment',k:'Se'},
  {t:'Retrouver les plats et les rituels que j\u2019aime',k:'Si'}]},
 {id:'os6',st:'orient',m:'S',ctx:'travail',title:'Une urgence',text:'Un imprévu arrive, il faut agir.',ch:[
  {t:'Je m’appuie sur ce qui a marché la dernière fois dans une situation semblable',k:'Si'},
  {t:'Je réagis vite à ce que je vois, avec ce qui est là',k:'Se'}]},
 {id:'on5',st:'orient',m:'N',ctx:'travail',title:'Un projet à long terme',text:'Tu dois imaginer la suite d\u2019un projet (professionnel, personnel, associatif…).',ch:[
  {t:'Une direction se dessine peu à peu et finit par me paraître évidente',k:'Ni'},
  {t:'Plusieurs scénarios me viennent, et j’aime garder des options ouvertes',k:'Ne'}]},
 {id:'on6',st:'orient',m:'N',ctx:'loisir',title:'Un livre qui te marque',text:'Ce qu\u2019il te laisse…',ch:[
  {t:'Des envies de pistes nouvelles, d’autres sujets à relier à celui-ci',k:'Ne'},
  {t:'Une idée de fond qui continue de mûrir en moi longtemps après',k:'Ni'}]},
 {id:'of5',st:'orient',m:'F',ctx:'relations',title:'Tes émotions',text:'Quand quelque chose te touche…',ch:[
  {t:'Je le vis d’abord à l’intérieur, et je prends le temps de savoir ce que ça signifie pour moi',k:'Fi'},
  {t:'Je le vis d’abord avec les autres : j’en parle, je le partage, et leur réaction m’aide à le comprendre',k:'Fe'}]},
 {id:'of6',st:'orient',m:'F',ctx:'travail',title:'Une décision collective',text:'En groupe, au moment de trancher…',ch:[
  {t:'La bonne décision, c’est celle que le groupe peut faire sienne : je fais en sorte que chacun puisse s’y retrouver',k:'Fe'},
  {t:'La bonne décision, c’est celle qui respecte ce qui me paraît essentiel, même si je dois la défendre seul',k:'Fi'}]},
 {id:'ot5',st:'orient',m:'T',ctx:'travail',title:'Une discussion qui part en vrille',text:'À plusieurs, autour d\u2019une table, les échanges s\u2019éparpillent.',ch:[
  {t:'Je repère ce qui ne tient pas dans ce qui se dit, les contradictions',k:'Ti'},
  {t:'Je cherche comment ramener l’échange vers l’objectif et des décisions',k:'Te'}]},
 {id:'ot6',st:'orient',m:'T',ctx:'apprendre',title:'Expliquer quelque chose',text:'Quand tu expliques un sujet à quelqu\u2019un…',ch:[
  {t:'Je vais droit au résultat et aux étapes utiles',k:'Te'},
  {t:'Je pars des principes pour que tout s\u2019enchaîne logiquement',k:'Ti'}]},
 {id:'os3',st:'orient',m:'S',ctx:'travail',title:'Une tâche manuelle',text:'Tu dois monter ou réparer quelque chose de concret.',ch:[
  {t:'Je m’appuie sur la façon dont je l’ai déjà fait, en retrouvant les bons gestes',k:'Si'},
  {t:'Je me lance et j’ajuste en direct, selon ce que je vois et ce que je sens',k:'Se'}]},
 {id:'on3',st:'orient',m:'N',ctx:'travail',title:'Chercher des idées à plusieurs',text:'Entre amis, en cours ou au travail, on cherche des idées ensemble…',ch:[
  {t:'Les idées se rassemblent en moi jusqu’à ce qu’une direction s’impose',k:'Ni'},
  {t:'Chaque idée proposée m’en suggère d’autres, je relie des pistes différentes',k:'Ne'}]},
 {id:'of3',st:'orient',m:'F',ctx:'quotidien',title:'Un cadeau à choisir',text:'Tu choisis un cadeau pour quelqu\u2019un. Ce qui te guide…',ch:[
  {t:'Ce qui lui ressemble, d’après l’image personnelle que j’ai d’elle, même si c’est inattendu',k:'Fi'},
  {t:'Ce qui lui fera plaisir, d’après ce que je perçois de ses goûts et de ce qui se fait pour l’occasion',k:'Fe'}]},
 {id:'ot3',st:'orient',m:'T',ctx:'probleme',title:'Un appareil en panne',text:'Un appareil tombe en panne chez toi.',ch:[
  {t:'Je veux comprendre d\u2019où vient la panne, même si c\u2019est plus long',k:'Ti'},
  {t:'Je cherche la solution la plus efficace : notice, tutoriel, ou un pro si ça va plus vite',k:'Te'}]}
];
const SC = Object.fromEntries(SCENES.map(s=>[s.id,s]));
const MODE_IDS = ['m1','m4','m2','m3','m5','m6','m7'];
const ORIENT = {S:['os4','os1','os2','os3','os5','os6'],N:['on4','on1','on2','on3','on5','on6'],F:['of1','of4','of2','of3','of5','of6'],T:['ot1','ot4','ot2','ot3','ot5','ot6']};
function perm(n,seed){let h=2166136261;for(const ch of String(seed)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}const r=()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);h^=h>>>16;return (h>>>0)/4294967296};const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

const famOf = m => (m==='S'||m==='N') ? 'P' : 'J';
const typeOf = (a,b) => Object.keys(P).find(t=>P[t][0]===a&&P[t][1]===b);
const pairHas = (a,pair) => a&&a.pair&&pair&&a.pair.includes(pair[0])&&a.pair.includes(pair[1]);
const WIN=3, MAXQ=7, PRIOR=1.0, CAP=28, CVW=2;
const PREQ={p1:'o6',p2:'o7'};
function prePairs(h){ if(!st.pre||!P[st.pre]||h.step!==4) return {}; const c=[h.dom,h.aux], q=P[st.pre].slice(0,2);
 if(q[0]===c[0]&&q[1]===c[1]||q[0]===c[1]&&q[1]===c[0]) return {};
 const r={}; const fam=f=>famOf(f[0]);
 q.forEach((f,i)=>{const g=c.find(x=>fam(x)===fam(f)); if(g&&g!==f) r['p'+(i+1)]=[f,g]}); return r }
function getScene(id,pair){
 if(SC[id]) return SC[id];
 if(GSC[id]||AXSC[id]) return ceScene(id,pair);
 const o=OSC[id]||OSC[PREQ[id]]; if(!o||!pair) return null;
 return {id,st:'ord',ctx:o.ctx,title:o.title,text:o.text,ch:pair.map(f=>({t:FTXT[f][o.k],k:f}))};
}
/* un duel : deux côtés, des scènes, premier à 3 votes */
function duel(name,ids,A,B,side,pair,pa,pb){
 let va=pa||0,vb=pb||0,asked=0; const ev=[];
 for(const id of ids){const a=st.ans[id]; if(!a) continue; if(pair&&!pairHas(a,pair)) continue; const s=getScene(id,a.pair); if(!s) continue; asked++;
  (a.sel||[]).forEach(i=>{const ch=s.ch[i]; if(!ch) return; const w=1/a.sel.length, k=side(ch.k); if(k===A)va+=w; else if(k===B)vb+=w; ev.push({id,src:s.title,label:ch.t,w,tok:ch.k,side:k,kind:name})})}
 let win=null, weak=false;
 const left=ids.filter(id=>{const a=st.ans[id];return !a||(pair&&!pairHas(a,pair))});
 const lead=Math.abs(va-vb), top=Math.max(va,vb);
 if((top>=WIN&&lead>=2)||top>=WIN+1) win=va>vb?A:B; else if(va+vb>=6&&lead>=1) win=va>vb?A:B; else if(!left.length){ if(va!==vb) win=va>vb?A:B; else {win='tie';weak=true} }
 return {name,A,B,va,vb,asked,win,weak,ev,left,pa:pa||0,pb:pb||0};
}
const swY = m => SW.reduce((n,c,i)=>n+(st.sw[i]==='y'&&c.k===m?1:0),0);
/* échauffement : 1 point d'avance seulement si c'est unanime (toutes les cartes de A « c'est moi », toutes celles de B « pas moi ») */
const swAll=(k,v)=>{const ix=SW.map((c,i)=>c.k===k?i:-1).filter(i=>i>=0);return ix.length>0&&ix.every(i=>st.sw[i]===v)};
const swPrior=(A,B)=>swAll(A,'y')&&swAll(B,'n')?[1,0]:swAll(B,'y')&&swAll(A,'n')?[0,1]:[0,0];
function compute(){ const h=compute0(null); const b=axisDoubt(h); return b?Object.assign(compute0(b),{doubt:b}):h }
const OPPF=f=>({S:'N',N:'S',F:'T',T:'F'})[f[0]]+(f[1]==='i'?'e':'i');
const oIdx=id=>st.order.indexOf(id);
function gripOrd(f1,f2){const c=st.cv;if(!c||c.v!==CVV||!T[c.t]||c.i<CVS.length)return {a:0,b:0,last:-1,ok:false};const d1=P[c.t][0],d2=P[c.t][1];if(!((d1===f1&&d2===f2)||(d1===f2&&d2===f1)))return {a:0,b:0,last:-1,ok:false};const r=cvScore(c);const sup=r.C,opp=r.A;const a=d1===f1?sup:opp,b=d1===f1?opp:sup;return {a,b,last:(c.at||0)-1,ok:true,ten:r.A>=3&&r.A-r.C>=2,dom:d1}}
function axisDoubt(h){
 if(!(h.step>=3&&h.f1&&h.f2))return null;const out={};
 [['P','x1','x3',h.f1,h.pm],['J','x2','x4',h.f2,h.jm]].forEach(([fam,x,y,f,m])=>{
  const ids=[x,y].filter(id=>st.ans[id]&&st.ans[id].sel.length===1);if(!ids.length)return;
  const bad=ids.filter(id=>{const sc=ceScene(id);return sc.ch[st.ans[id].sel[0]].k.slice(2)!==axOf(f)});if(!bad.length||bad.length<ids.length)return;
  const idx=Math.max(...bad.map(oIdx));const pool=[...FAMS[fam],...ORIENT[m],'c'+m];
  const after=pool.filter(id=>st.ans[id]&&oIdx(id)>idx).length;
  out[fam]={after,f};});
 return Object.keys(out).length?out:null}
function compute0(block){
 const pS=swPrior('S','N'), pF=swPrior('F','T');
 const sn=duel('SN',FAMS.P,'S','N',k=>k[0],null,pS[0],pS[1]), ft=duel('FT',FAMS.J,'F','T',k=>k[0],null,pF[0],pF[1]);
 const blk=(fam,d)=>block&&block[fam]&&block[fam].after<2&&d.left.length;
 if(blk('P',sn)) sn.win=null; if(blk('J',ft)) ft.win=null;
 if(sn.win==='tie'){sn.win=swY('N')>swY('S')?'N':'S'} if(ft.win==='tie'){ft.win=swY('T')>swY('F')?'T':'F'}
 const pm=sn.win, jm=ft.win;
 let op=null, oj=null, f1=null, f2=null, forced=null, pair=null, ord=null, dom=null, aux=null;
 if(pm&&jm){
  const qP=swPrior(pm+'i',pm+'e'), qJ=swPrior(jm+'i',jm+'e');
  op=duel('O'+pm,[...ORIENT[pm],'c'+pm],pm+'i',pm+'e',k=>k,null,qP[0],qP[1]);
  oj=duel('O'+jm,[...ORIENT[jm],'c'+jm],jm+'i',jm+'e',k=>k,null,qJ[0],qJ[1]);
  if(block&&block.P&&!blk('P',sn)&&block.P.after<2&&op.left.length) op.win=null; if(block&&block.J&&!blk('J',ft)&&block.J.after<2&&oj.left.length) oj.win=null;
  if(op.win==='tie') op.win = oj.win&&oj.win!=='tie' ? pm+(oj.win[1]==='i'?'e':'i') : pm+'i';
  if(oj.win==='tie') oj.win = jm+(op.win&&op.win!=='tie'?(op.win[1]==='i'?'e':'i'):'e');
  if(op.win&&oj.win){
   f1=op.win; f2=oj.win;
   if(f1[1]===f2[1]){ const fl=x=>x==='i'?'e':'i', oth=m=>({S:'N',N:'S',F:'T',T:'F'})[m];
    const opts=[[Math.abs(op.va-op.vb),pm+fl(f1[1]),f2,'att',f1],[Math.abs(oj.va-oj.vb),f1,jm+fl(f2[1]),'att',f2],[Math.abs(ft.va-ft.vb)+.25,f1,oth(jm)+fl(f2[1]),'mode',f2],[Math.abs(sn.va-sn.vb)+.25,oth(pm)+fl(f1[1]),f2,'mode',f1]].sort((a,b)=>a[0]-b[0]);
    const o=opts[0]; forced={kind:o[3],from:o[4],to:o[3]==='att'?(o[1]===f1?o[2]:o[1]):(o[1]===f1?o[2]:o[1])}; f1=o[1]; f2=o[2]; }
   pair=[f1,f2];
   const mg=f=>{const fp=famOf(f[0])==='P'; return Math.abs((fp?sn:ft).va-(fp?sn:ft).vb)+Math.abs((fp?op:oj).va-(fp?op:oj).vb)};
   const g1=mg(f1), g2=mg(f2);
   ord=duel('ORD',ORDS,f1,f2,k=>k,pair,g1>g2+.5?PRIOR:0,g2>g1+.5?PRIOR:0);
   { const gv=gripOrd(f1,f2), alt=gv.ok&&gv.ten, sA=alt&&gv.dom!==f1, sB=alt&&gv.dom!==f2;
     if(ord.win&&ord.win!=='tie'&&((ord.win===f1&&sB)||(ord.win===f2&&sA))){ const side=sB?f2:f1;
       ord=duel('ORD',ORDS,f1,f2,k=>k,pair,(g1>g2+.5?PRIOR:0)+(side===f1?CVW:0),(g2>g1+.5?PRIOR:0)+(side===f2?CVW:0));
       const after=ORDS.filter(id=>st.ans[id]&&pairHas(st.ans[id],pair)&&oIdx(id)>gv.last).length;
       ord.reo={side,after}; if(after<2&&ord.left.length) ord.win=null; } }
   if(ord.win==='tie'){ const s1=Math.max(sn.va,sn.vb), s2=Math.max(ft.va,ft.vb); ord.win = s1>=s2?f1:f2; ord.weak=true }
   if(ord.win){dom=ord.win; aux=dom===f1?f2:f1}
  }
 }
 const step = !(pm&&jm)?1 : !pair?2 : !dom?3 : 4;
 const lead = ord ? (ord.va>=ord.vb?f1:f2) : null, other = lead ? (lead===f1?f2:f1) : null;
 const cands = dom ? [{t:typeOf(dom,aux),a:aux},{t:typeOf(aux,dom),a:dom}] : pair ? [{t:typeOf(lead,other),a:other},{t:typeOf(other,lead),a:lead}] : [];
 const ev=[sn,ft,op,oj,ord].filter(Boolean).flatMap(d=>d.ev);
 return {sn,ft,op,oj,ord,pm,jm,f1,f2,forced,pair,dom,aux,hi:dom||lead,lo:aux||other,step,cands,ev};
}
const score = d => d ? d.A+' '+fmt(d.va)+' – '+d.B+' '+fmt(d.vb) : '';
const fmt = v => Number.isInteger(v)?String(v):v.toFixed(1).replace('.',',');
function label(h){
 if(h.step===1){ const w=[h.sn,h.ft].filter(d=>d.win).map(d=>d.win); return w.length?[w[0]+' trouvée','on cherche l\u2019autre préférence']:['On cherche tes deux préférences','tranché à 3 réponses avec 2 d\u2019avance']; }
 if(h.step===2) return [h.pm+' et '+h.jm,'on cherche leur attitude : i ou e'];
 if(h.step===3) return [h.pair[0]+' et '+h.pair[1],'laquelle vient en premier ?'];
 return [h.dom+' puis '+h.aux,'primaire et secondaire trouvées'];
}
const stage = h => [0,1,2,4,5][h.step];
function missing(h){
 const need=[h.sn,h.ft,h.op,h.oj].filter(d=>d&&!d.win).map(d=>d.A+' ou '+d.B);
 if(h.step===1) return 'Une question est tranchée à 3 réponses avec 2 d\u2019avance, ou 4 réponses (7 scènes au plus) : '+need.join(', puis ')+'.';
 if(h.step===2) return 'Même règle pour l\u2019attitude : '+need.join(', puis ')+'. Dans le modèle, tes deux fonctions ont des attitudes opposées.';
 if(h.step===3) return 'Laquelle de '+h.pair[0]+' ou '+h.pair[1]+' vient en premier : ce sera ta fonction primaire. Premier à 3.';
 return 'Les indices convergent. Tu peux aller voir la conclusion.';
}
function next(h){
 const pick=(ds,why)=>{const open=ds.filter(d=>d&&!d.win&&d.left.length).sort((a,b)=>a.asked-b.asked)[0]; return open?[open.left[0],why(open)]:null};
 if(h.step>=3&&st.order.filter(id=>st.ans[id]).length>=CAP) return null;
 if(h.doubt&&h.step<3){ const r=pick([h.sn,h.ft,h.op,h.oj],d=>'Contre-épreuve : ta réponse sur les axes ne colle pas à l\u2019hypothèse. Deux scènes de plus pour vérifier.'); if(r) return r; }
 if(h.step===1) return pick([h.sn,h.ft],d=>(d.name==='SN'?'Prise d\u2019information (perception) : S ou N ?':'Prise de décision (jugement) : F ou T ?')+' Pour l\u2019instant '+score(d)+'. Tranché à 3 réponses avec 2 d\u2019avance, ou 4 réponses.');
 if(h.step===2) return pick([h.op,h.oj],d=>d.A[0]+' : introvertie ('+d.A+') ou extravertie ('+d.B+') ? Pour l\u2019instant '+score(d)+'. Tranché à 3 réponses avec 2 d\u2019avance, ou 4 réponses.');
 if(h.step===3&&h.ord&&h.ord.reo){ const r=pick([h.ord],d=>'Contre-épreuve : sous stress, tu réagis plutôt comme si '+h.ord.reo.side+' venait en premier. Deux scènes de plus pour trancher l\u2019ordre.'); if(r) return r; }
 if(h.step===4){ const pp=prePairs(h); for(const id of ['p1','p2']) if(pp[id]&&!(st.ans[id]&&pairHas(st.ans[id],pp[id]))) return [id,'Tu pensais être '+st.pre+' : une scène pour mettre face à face '+pp[id][0]+' et '+pp[id][1]+'.']; }
 if(h.step===3){ const r=pick([h.ord],d=>'Entre '+h.pair[0]+' et '+h.pair[1]+', laquelle vient en premier ? Pour l\u2019instant '+score(d)+'. Tranché à 3 réponses avec 2 d\u2019avance, ou 4 réponses : ce sera ta fonction primaire.'); if(r) return r; }
 return ceNext(h);
}

const FTXT={
 Se:{seul:'Mon attention part vers ce qui m’entoure : ce que je vois, entends, sens, et l’envie d’y prendre part',debut:'Je regarde ce qui est là, concrètement, et je commence à faire pour voir comment ça réagit',facile:'Remarquer tout de suite ce qui se passe autour de moi, et réagir dans le moment',enfance:'J’étais vite dans l’action, attiré par tout ce qui se voyait et se touchait',proches:'Présent, réactif, à l’aise dans le concret et dans l’instant',expert:'Réagir vite, dans le concret, au bon moment',conseil:'Une solution pratique, applicable tout de suite',fatigue:'Il continue de capter ce qui l’entoure : les bruits, les lumières, ce qui bouge',pourmoi:'Vivre pleinement une expérience des sens : un lieu, un goût, un mouvement'},
 Si:{seul:'Mon esprit revient sur des moments vécus, des sensations familières, ce qui me fait me sentir chez moi',debut:'Je cherche ce que ça me rappelle de déjà vécu, et ce qui avait marché alors',facile:'Retrouver comment les choses se sont passées, et sentir quand quelque chose sort de l’habitude',enfance:'J’étais attaché à mes habitudes, à mes objets, à mes repères',proches:'Constant, fiable, attaché à ce qui a fait ses preuves',expert:'La précision, la fiabilité, la mémoire des détails',conseil:'Ce qui a marché dans des situations semblables',fatigue:'Il repasse la journée, la compare à d’habitude, retrouve ses repères',pourmoi:'Retrouver un plaisir familier, un rituel qui me ressemble'},
 Ne:{seul:'Mon esprit passe d’une idée à l’autre et ouvre des pistes, des « et si » qui s’enchaînent',debut:'J’explore les possibilités que ça ouvre, avant de m’engager sur l’une d’elles',facile:'Voir des liens et des possibilités là où d’autres ne voient qu’une seule voie',enfance:'J’inventais sans cesse : chaque objet devenait le départ d’un nouveau jeu',proches:'Curieux, plein d’idées, toujours prêt à explorer une piste',expert:'Trouver des idées, des liens, des possibilités nouvelles',conseil:'Plein de pistes auxquelles la personne n\u2019avait pas pensé',fatigue:'Il continue d’associer des idées, de rebondir d’une pensée à l’autre',pourmoi:'Explorer un sujet nouveau en suivant ma curiosité où elle m’emmène'},
 Ni:{seul:'Mon esprit relie des situations entre elles et sent vers quoi elles évoluent',debut:'Je cherche où tout ça va mener, l’idée qui donne sa direction à l’ensemble',facile:'Sentir ce qui se joue derrière une situation, et vers quoi elle évolue',enfance:'J’avais des intuitions sur les gens et les situations, sans savoir les expliquer',proches:'Sent vers quoi les choses évoluent',expert:'Pressentir où les choses vont',conseil:'Ma lecture de ce qui se joue derrière la situation',fatigue:'Il continue de relier ce qui s’est passé, jusqu’à ce qu’un sens se dégage',pourmoi:'Laisser une idée mûrir jusqu’à ce qu’elle prenne tout son sens'},
 Fe:{seul:'Mon esprit revient sur les personnes, ce qu’elles vivent entre elles, et ce que je pourrais dire ou faire pour que ça aille mieux',debut:'Je pense d’abord aux personnes concernées : ce que ça va changer pour elles, et comment les associer',facile:'Sentir l’état d’esprit des personnes présentes, et trouver le mot ou le geste qui aide chacun',enfance:'Je sentais vite l’humeur des autres, et je faisais quelque chose pour que ça aille mieux',proches:'Attentif aux autres : sent ce que chacun vit, et agit pour que ça aille mieux',expert:'Sentir ce que vit un groupe, et agir dessus pour le faire avancer',conseil:'Du soutien, et un regard sur ce que vivent les gens autour d\u2019elle',fatigue:'Il repense aux personnes croisées, à l’ambiance entre elles, à ce qu’il aurait pu dire ou faire',pourmoi:'Réfléchir à mes relations et à ce que je pourrais faire pour les rendre plus harmonieuses'},
 Fi:{seul:'Mon esprit revient sur ce que je ressens, et sur ce qui compte pour moi dans ce que je vis',debut:'Je vérifie d’abord ce que j’en pense au fond de moi, si ça a du sens pour moi',facile:'Savoir si quelque chose est juste ou non pour moi, même sans pouvoir l’expliquer',enfance:'J’avais un sens très net de ce qui était juste ou injuste pour moi',proches:'Guidé par ses valeurs, sait ce qui compte pour lui',expert:'Sentir ce qui sonne juste ou faux, et s’y tenir',conseil:'Une écoute de ce qui compte pour elle, sans lui dire quoi penser',fatigue:'Il revient sur ce que j’ai ressenti, sur ce qui m’a touché ou heurté',pourmoi:'Mettre au clair ce que je ressens et ce qui compte pour moi'},
 Te:{seul:'Mon esprit revient sur ce qui est à faire : ce qui avance, ce qui coince, comment m’organiser',debut:'Je cherche d’abord le but à atteindre, les étapes et ce qu’il faut pour y arriver',facile:'Voir comment organiser les choses pour qu’elles avancent et donnent un résultat',enfance:'J’aimais organiser les jeux, fixer les règles et voir le résultat',proches:'Efficace, sait faire avancer les choses',expert:'Organiser, décider, faire avancer',conseil:'Un plan clair, des étapes, des priorités',fatigue:'Il repasse ce qui reste à faire, les priorités de demain',pourmoi:'Avancer sur un projet personnel et en voir concrètement le résultat'},
 Ti:{seul:'Mon esprit revient sur une question pour la comprendre à fond, jusqu’à ce que tout s’emboîte',debut:'Je cherche d’abord à comprendre comment ça fonctionne, la logique qu’il y a derrière',facile:'Repérer ce qui ne tient pas dans un raisonnement ou une explication',enfance:'Je voulais comprendre comment marchaient les choses, quitte à les démonter',proches:'Précis, veut comprendre le pourquoi du comment',expert:'Analyser, comprendre, repérer ce qui cloche',conseil:'Une analyse logique de la situation',fatigue:'Il retourne un problème dans tous les sens pour le comprendre',pourmoi:'Comprendre un sujet à fond, pour le plaisir que tout soit clair'}
};
const OSC={
 o1:{ctx:'seul',k:'seul',title:'Personne ne t\u2019attend',text:'Une journée entière sans obligation, rien à réussir ni à expliquer. Ce qui revient en premier, de soi-même…'},
 o2:{ctx:'travail',k:'debut',title:'Au démarrage',text:'Quand tu commences quelque chose de nouveau, ton tout premier réflexe…'},
 o3:{ctx:'quotidien',k:'facile',title:'Ce qui ne te coûte rien',text:'Ce que tu fais sans effort, au point de ne même pas t\u2019en rendre compte…'},
 o6:{ctx:'travail',k:'expert',title:'Ton point fort',text:'Le domaine où l\u2019on te trouve naturellement doué, sans que tu aies dû t\u2019y entraîner…'},
 o7:{ctx:'relations',k:'conseil',title:'Quand on te demande conseil',text:'Ce que tu apportes en premier, spontanément…'},
 o5:{ctx:'relations',k:'proches',title:'Ce que diraient tes proches',text:'Ceux qui te connaissent bien diraient de toi, en premier…'},
 o8:{ctx:'quotidien',k:'fatigue',title:'Fatigué, sans être à bout',text:'En fin de journée, tu es fatigué mais pas stressé. Ce que ton esprit continue de faire tout seul…'},
 o9:{ctx:'seul',k:'pourmoi',title:'Rien que pour toi',text:'Une activité que tu fais pour toi seul, sans que personne n’en profite ni ne le sache. Ce qui te nourrit le plus…'},
 o4:{ctx:'enfance',k:'enfance',title:'Enfant, déjà…',text:'Ce que tes proches remarquaient chez toi quand tu étais petit…'}
};
const ORDS=['o1','o2','o8','o3','o5','o4','o9'];
const FAMS={P:['fP4','fP1','fP8','fP2','fP3','fP6','fP7'],J:['fJ4','fJ1','fJ5','fJ2','fJ3','fJ6','fJ7']};
function stats(){const F={},M={};for(const id of st.order){const a=st.ans[id];if(!a||!a.sel||!a.sel.length)continue;const sc=getScene(id,a.pair);if(!sc||!sc.ch||sc.st==='grip'||sc.st==='axis')continue;const T=sc.st==='fam'?M:F;sc.ch.forEach((c,i)=>{const o=T[c.k]||(T[c.k]={n:0,y:0});o.n++;if(a.sel.includes(i))o.y++})}return {F,M}}
const GRIP={
 Se:{d:'le monde concret envahit : excès de nourriture, d\u2019achats, d\u2019écrans, de sensations, ou obsession d\u2019un détail extérieur.',o:['trop manger, trop acheter, enchaîner les écrans, chercher des sensations fortes','je réagissais à tout ce qui bougeait autour de moi, de façon brusque, impulsive','un détail concret qui cloche : un bruit, un désordre, une tache, que je n\u2019arrive plus à ignorer']},
 Si:{d:'repli sur le corps et le passé : petits maux grossis, ressassement, rigidité inhabituelle.',o:['m\u2019enfermer, ressasser de vieux souvenirs, guetter chaque signal de mon corps','j\u2019étais rigide, accroché à des détails et à des routines, moi qui suis d\u2019habitude ouvert à tout','une sensation physique, un symptôme, ou une erreur passée qui tourne en boucle']},
 Ne:{d:'l\u2019imaginaire s\u2019emballe en noir : scénarios catastrophes, tout ce qui pourrait mal tourner.',o:['imaginer tous les scénarios où ça tourne mal, puis en inventer d\u2019autres','je voyais des catastrophes partout et je prenais des décisions sur un coup de tête','tous les « et si… » : les possibilités sombres qui s\u2019enchaînent sans fin']},
 Ni:{d:'des pressentiments sombres, l\u2019impression qu\u2019un sens caché et menaçant se cache derrière les choses.',o:['chercher un sens caché à tout, avec de mauvais pressentiments','j\u2019étais sombre, persuadé que les autres avaient des intentions cachées','l\u2019impression d\u2019une menace diffuse, d\u2019un avenir déjà joué']},
 Ti:{d:'la critique froide : des jugements logiques cassants, et un sentiment d\u2019incompétence.',o:['tout critiquer froidement, trouver des failles partout, chez les autres comme chez moi','j\u2019étais cassant, glacial, à démonter les raisonnements des autres','l\u2019idée que je suis incompétent, que rien de ce que je fais ne tient debout']},
 Te:{d:'la rage d\u2019organiser : des reproches d\u2019incompétence, des décisions hâtives et tranchantes.',o:['vouloir tout réorganiser d\u2019un coup, faire des listes, régler les problèmes brutalement','j\u2019étais dur, je reprochais aux autres leur incompétence et je tranchais sans nuance','le sentiment que rien ne marche, que tout est mal fait et qu\u2019il faut le corriger']},
 Fe:{d:'le débordement émotionnel : hypersensibilité au regard des autres, impression de ne pas être aimé.',o:['être submergé d\u2019émotions, chercher du réconfort, parfois pleurer sans comprendre pourquoi','j\u2019étais à fleur de peau, vexé par un rien, inquiet de ce que les autres pensaient de moi','la peur de ne pas être aimé, ou d\u2019avoir blessé quelqu\u2019un']},
 Fi:{d:'les émotions intimes prennent le dessus : sentiment d\u2019être incompris, vulnérabilité inhabituelle.',o:['me sentir profondément incompris, ruminer seul ce que je ressens','j\u2019étais vulnérable, blessé, très loin de mon efficacité habituelle','l\u2019idée que personne ne voit vraiment qui je suis']}
};
const GLURE=['dormir beaucoup, me couper de tout','rien de particulier, je tiens le coup'];
const GSC={g1:{title:'À bout',text:'Ça fait des jours que tout déborde. Sans t\u2019en rendre compte, tu te mets à…'},g2:{title:'Pas toi-même',text:'Après coup, un proche te dit : tu n\u2019étais pas toi-même. Ce qu\u2019il a vu…'},g3:{title:'Au plus bas',text:'Au fond de la fatigue, ce qui t\u2019obsède…'}};
const GEXIT={Ne:'ouvrir des possibles, parler d\u2019idées, changer d\u2019air',Ni:'prendre du recul seul, laisser une vue d\u2019ensemble se reformer',Se:'bouger, faire quelque chose de concret avec tes mains, sortir',Si:'retrouver tes repères, tes routines, des lieux familiers',Fe:'parler à quelqu\u2019un de confiance, retrouver du lien',Fi:'reprendre contact avec ce qui compte pour toi, écrire',Te:'remettre un plan d\u2019action simple, avancer d\u2019un pas mesurable',Ti:'comprendre ce qui s\u2019est passé, remettre de la logique'};
const AXSC={
 x1:{f:'P',title:'Un voyage qui se prépare',text:'Un voyage approche. Ce qui te ressemble le plus…',o:{'Ni-Se':'Je sais déjà ce que je veux vivre là-bas, et sur place je suis à fond dans l\u2019instant.','Ne-Si':'J\u2019imagine dix programmes possibles, et j\u2019aime retrouver des endroits que je connais déjà.'}},
 x2:{f:'J',title:'Un désaccord dans le groupe',text:'Le groupe n\u2019arrive pas à s\u2019entendre. Toi…',o:{'Fe-Ti':'J’aide le groupe à trouver un terrain d’entente, tout en vérifiant que le raisonnement tient.','Fi-Te':'Je sais ce que j\u2019accepte ou non, et je veux une solution qui marche.'}},
 x3:{f:'P',title:'Apprendre quelque chose de nouveau',text:'Face à un sujet que tu ne connais pas…',o:{'Ni-Se':'Je cherche le principe qui explique tout, puis je le teste en vrai.','Ne-Si':'Je fais des liens dans tous les sens, en m\u2019appuyant sur ce que j\u2019ai déjà vécu.'}},
 x4:{f:'J',title:'Un changement de poste à décider',text:'On te propose un autre poste. Pour décider…',o:{'Fe-Ti':'Je pèse l\u2019effet sur les gens autour de moi et la cohérence du choix.','Fi-Te':'Je vérifie si ça me ressemble vraiment et si c\u2019est efficace.'}}
};
const axOf=f=>({Ni:'Ni-Se',Se:'Ni-Se',Ne:'Ne-Si',Si:'Ne-Si',Fe:'Fe-Ti',Ti:'Fe-Ti',Fi:'Fi-Te',Te:'Fi-Te'})[f];
const flipJP=t=>t.slice(0,3)+(t[3]==='J'?'P':'J');
function ceTypes(h){if(!(h.step>=3&&h.hi&&h.lo))return null;const main=typeOf(h.hi,h.lo),alt=typeOf(h.lo,h.hi);return {main,alt,jp:flipJP(main)}}
function gripKs(h){const c=ceTypes(h);if(!c)return null;const k=[...new Set([P[c.main][3],P[c.alt][3],P[c.jp][3]])].concat(['-0','-1']);const r=perm(k.length,'grip'+c.main);return r.map(i=>k[i])}
function ceScene(id,ks){
 if(GSC[id]){if(!ks)return null;const n=+id[1]-1;return {id,st:'grip',ctx:'seul',title:GSC[id].title,text:GSC[id].text,ch:ks.map(k=>({t:k[0]==='-'?GLURE[+k[1]]:GRIP[k].o[n],k:'g:'+k}))}}
 if(AXSC[id]){const x=AXSC[id];return {id,st:'axis',ctx:'quotidien',title:x.title,text:x.text,ch:Object.keys(x.o).map(k=>({t:x.o[k],k:'x:'+k}))}}
 return null;
}
function ceState(h){
 const c=ceTypes(h);if(!c)return null;
 const t=cvType(h)||c.main, cv=st.cv&&st.cv.v===CVV&&st.cv.i>=CVS.length&&T[st.cv.t]?st.cv:null;
 let verdict='none',gn=0,C=0,A=0;
 if(cv&&new Set([P[cv.t][0],P[cv.t][1]]).has(P[t][0])){const r=cvScore(cvInit(t));gn=CVS.length;C=r.C;A=r.A;verdict=r.verdict==='ok'?'ok':r.verdict==='tension'?'alt':'open'}
 let am=0,aj=0,xn=0;['x1','x2','x3','x4'].forEach(id=>{const a=st.ans[id];if(!a)return;xn++;const sc=ceScene(id);a.sel.forEach(i=>{const k=sc.ch[i].k.slice(2);if(P[c.main].slice(0,4).some(f=>axOf(f)===k))am+=1/a.sel.length;if(P[c.jp].slice(0,4).some(f=>axOf(f)===k))aj+=1/a.sel.length})});
 const axFam={};['P','J'].forEach(fam=>{const ids=(fam==='P'?['x1','x3']:['x2','x4']).filter(id=>st.ans[id]&&st.ans[id].sel.length===1);if(!ids.length)return;const f=fam==='P'?(famCls(h.hi)==='p'?h.hi:h.lo):(famCls(h.hi)==='p'?h.lo:h.hi);const picks=ids.map(id=>ceScene(id).ch[st.ans[id].sel[0]].k.slice(2));axFam[fam]={ok:picks.every(k=>k===axOf(f)),picked:picks[picks.length-1],mine:axOf(f)}});
 const reo=h.ord&&h.ord.reo?h.ord.reo:null;
 return {...c,im:P[c.main][3],ia:P[c.alt][3],ij:P[c.jp][3],gn,C,A,verdict,am,aj,xn,axFam,reo,clean:verdict==='ok'};
}
function ceNext(h){
 const t=cvType(h);if(!t)return null;
 const c=st.cv&&st.cv.v===CVV&&st.cv.i>=CVS.length&&T[st.cv.t]&&new Set([P[st.cv.t][0],P[st.cv.t][1]]).has(P[t][0])&&new Set([P[st.cv.t][0],P[st.cv.t][1]]).has(P[t][1])?st.cv:null;
 if(!c)return null;
 if(cvScore(cvInit(t)).verdict!=='open')return null;
 const jp=flipJP(t), wx='Contre-épreuve : la contre-validation n\u2019a pas donné de signal net. Ces scènes vérifient tes axes ('+t+' face à un voisin comme '+jp+') ; elles ne départagent pas l\u2019ordre de tes deux fonctions de cœur.';
 const blank=id=>st.ans[id]&&!st.ans[id].sel.length;
 if(!st.ans.x1)return ['x1',wx]; if(!st.ans.x2)return ['x2',wx];
 if(blank('x1')&&!st.ans.x3)return ['x3',wx]; if(blank('x2')&&!st.ans.x4)return ['x4',wx];
 return null;
}
function axMd(id,an,h){const sc=ceScene(id);if(!sc||!an.sel.length)return 'contre-épreuve par axes, sans réponse exploitable';const fam=AXSC[id].f,f=fam==='P'?(famCls(h.hi)==='p'?h.hi:h.lo):(famCls(h.hi)==='p'?h.lo:h.hi),mine=axOf(f),picked=an.sel.map(i=>sc.ch[i].k.slice(2));const ok=picked.length===1&&picked[0]===mine;
 return 'indice qualitatif de contre-épreuve par axes, hors score principal : axe attendu pour l\u2019hypothèse '+mine+', axe choisi '+picked.join(' + ')+(picked.length>1?' (réponse double, pas d\u2019effet)':ok?' → conforme, pas d\u2019effet':' → non conforme : le moteur rejoue 2 scènes de la famille '+(fam==='P'?'perception (S/N, puis attitude)':'décision (F/T, puis attitude)')+' avant de conclure')+'. Les axes ne départagent pas l\u2019ordre primaire/secondaire (deux types aux fonctions de cœur inversées partagent les mêmes axes)'}
const CVF={A:'Le rapport de toujours',B:'La trajectoire avec l’âge',C:'Le stress'};
const CVS=[
 {id:'a3',f:'A',title:'Ce que tu laisses de côté',text:'Quand ton attention est prise ailleurs, ce que tu négliges le plus facilement…',o:{
  Se:'Ce qui se passe autour de moi et dans mon corps : manger à l’heure, bouger, remarquer l’environnement',
  Si:'Mes routines et mes repères : refaire les mêmes gestes, garder une trace de ce qui s’est passé',
  Ne:'Les autres possibilités : je m’en tiens à une voie sans explorer les alternatives',
  Ni:'Le recul : où tout cela mène, ce que ça signifie à plus long terme',
  Fe:'Les autres : prendre des nouvelles, désamorcer une tension, entretenir les liens',
  Fi:'Ce que je ressens moi-même et ce qui compte vraiment pour moi',
  Te:'L’organisation concrète : les objectifs, les délais, le suivi',
  Ti:'La cohérence de fond : vérifier que tout se tient logiquement'}},
 {id:'a4',f:'A',title:'Y rester longtemps',text:'Ce que tu sais faire, mais qui te fatigue vite quand tu dois y rester longtemps…',o:{
  Se:'Rester pleinement dans l’action concrète et l’instant présent, sans prendre de recul',
  Si:'Suivre une routine précise et répétée, jour après jour',
  Ne:'Explorer sans cesse de nouvelles pistes, sans pouvoir conclure',
  Ni:'Me projeter longtemps dans l’avenir et chercher le sens de tout cela',
  Fe:'Veiller en continu à l’ambiance, et rester attentif et réactif aux besoins de chacun',
  Fi:'Examiner longuement mes ressentis et mes valeurs',
  Te:'Organiser, planifier et piloter sans relâche',
  Ti:'Analyser un raisonnement en détail, point par point'}},
 {id:'b1',f:'B',title:'Une découverte tardive',text:'Avec les années, souvent passé 35-40 ans, tu t’es découvert un goût nouveau, presque inattendu, pour…',o:{
  Se:'Les sensations et le corps : sport, nature, cuisine, musique vécue physiquement.',
  Si:'Les racines et les rituels : l’histoire familiale, les habitudes qui ancrent, l’entretien du corps.',
  Ne:'L’exploration : changer de cadre, tenter autre chose, me laisser surprendre par l’inconnu.',
  Ni:'Le sens et la vision : le symbolique, la spiritualité, une réflexion sur où va ma vie.',
  Fe:'Les liens et les émotions partagées : prendre soin des autres, dire ce que je ressens, compter sur un groupe.',
  Fi:'L’intériorité : mes valeurs personnelles, ce qui me touche, l’authenticité plus que l’efficacité.',
  Te:'L’efficacité concrète : mener un projet, gérer un budget, obtenir des résultats tangibles.',
  Ti:'La logique des systèmes : comprendre précisément comment une chose fonctionne, pour moi-même.'}},
 {id:'b3',f:'B',title:'Une attirance mêlée',text:'Quelque chose qui t’attire et te fait du bien, mais que tu vis par à-coups, avec un mélange d’envie et de réticence…',o:{
  Se:'Les expériences des sens : je m’y plonge par vagues, puis je les oublie des semaines',
  Si:'Une routine qui me fait du bien : je m’y tiens par périodes, puis ça lâche',
  Ne:'Explorer des pistes inédites : ça m’attire, et ça me déstabilise vite',
  Ni:'Chercher une vision d’ensemble, un sens : ça me nourrit, et je m’y sens vite flou',
  Fe:'Exprimer mon affection ou ma reconnaissance : j’en ai envie, et je le fais par à-coups',
  Fi:'Me laisser toucher par une émotion intime : ça me fait du bien, et ça me trouble',
  Te:'Organiser, optimiser, faire des listes : j’y prends goût par poussées',
  Ti:'Démonter un raisonnement à fond : ça me passionne par moments, puis je doute'}},
 {id:'c1',f:'C',title:'Quand tout déborde',text:'Après des jours de surcharge, sans t’en rendre compte, tu te mets à…',o:{
  Se:'Me jeter dans les sensations : trop manger, trop acheter, enchaîner les écrans ou les sorties.',
  Si:'Me replier sur mon corps et le passé : une petite douleur m’inquiète, je ressasse ce qui a mal tourné.',
  Ne:'Imaginer le pire : les scénarios catastrophes s’enchaînent, chaque possibilité devient une menace.',
  Ni:'Avoir de sombres pressentiments : l’impression qu’un malheur approche, chercher des signes partout.',
  Fe:'Me sentir rejeté ou incompris : réagir trop fort à une remarque, déborder d’émotion.',
  Fi:'Me sentir trahi au plus profond : juger durement, me replier, me sentir incompris de tous.',
  Te:'Vouloir tout réorganiser d’un coup : listes, contrôle, régler les problèmes brutalement.',
  Ti:'Me sentir bête ou incompétent : démolir mes propres raisonnements, trouver des failles partout.'}},
 {id:'c2',f:'C',title:'Pas toi-même',text:'Après coup, un proche te dit : tu n’étais pas toi-même. Ce qu’il a vu…',o:{
  Se:'J’étais impulsif, englouti par les plaisirs immédiats ou obsédé par un détail matériel.',
  Si:'J’étais replié, inquiet pour ma santé, bloqué sur des détails ou sur ce qui s’était passé.',
  Ne:'Je voyais des dangers partout, je partais dans des hypothèses sombres, sans plus aucun repère.',
  Ni:'J’étais sombre, persuadé que ça finirait mal, à voir des intentions cachées dans tout.',
  Fe:'J’étais à fleur de peau, vexé par un rien, persuadé que les autres m’en voulaient.',
  Fi:'J’étais blessé, rancunier, intransigeant sur des questions de principe, ému sans pouvoir l’expliquer.',
  Te:'J’étais dur, je reprochais aux autres leur incompétence, je tranchais sans nuance.',
  Ti:'J’étais cassant, glacial, à démonter les raisonnements des autres ou à douter de tout.'}}
];
const CVV='1.1';
const CVN={both:'Les deux',none:'Aucune des deux',dep:'Ça dépend',early:'Non applicable : trop tôt pour le dire'};
function cvType(h){return st.fin&&st.fin!=='both'&&T[st.fin]?st.fin:(h.step>=3&&h.hi&&h.lo?typeOf(h.hi,h.lo):null)}
function cvInit(t){const c=st.cv;if(c&&c.v===CVV&&c.t!==t&&T[c.t]&&P[c.t][0]===P[t][1]&&P[c.t][1]===P[t][0]){const a={};Object.keys(c.a).forEach(k=>{a[k]=c.a[k]==='C'?'A':c.a[k]==='A'?'C':c.a[k]});c.a=a;c.t=t;return c}
 if(!c||c.t!==t||c.v!==CVV)st.cv={t,v:CVV,a:{},i:0};return st.cv}
function cvInfo(t){const alt=typeOf(P[t][1],P[t][0]);return {t,alt,ic:P[t][3],ia:P[alt][3]}}
function cvScore(c){let C=0,A=0;const F={A:[0,0],B:[0,0],C:[0,0]};CVS.forEach(s=>{const v=c.a[s.id];if(v==='C'){C++;F[s.f][0]++}else if(v==='A'){A++;F[s.f][1]++}});return {C,A,F,verdict:C>=3&&C-A>=2?'ok':A>=3&&A-C>=2?'tension':'open'}}
export {SW,CTX,CVS,CVF,CVN,CVV,SC,OSC,GSC,AXSC,PREQ,perm,compute,next,label,missing,getScene,prePairs,pairHas,gripKs,typeOf,stats,cvInit,cvInfo,cvScore,ceState,FAMS,ORIENT,ORDS,WIN,MAXQ,PRIOR,CAP,CVW,axOf,axMd,flipJP,fmt};
