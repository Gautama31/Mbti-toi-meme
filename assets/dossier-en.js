// Dossier pour une IA : repris de la V1 (sections 0 à 11), complété avec tout le parcours V2 (8.4 à 8.6, 10.8).
import {SW,CTX,CVS,CVF,CVN,CVV,SC,OSC,GSC,AXSC,PREQ,FAMS,ORIENT,ORDS,WIN,MAXQ,PRIOR,CAP,CVW,axOf,compute,poser,missing,getScene,typeOf,stats,cvInfo,cvScore,ceState,axMd,flipJP,fmt} from './moteur.js?v=40face7b1e';
import {FONCTIONS,TYPES,pile,famille} from './regles.js?v=40face7b1e';
import {NOMS} from './noms.js?v=40face7b1e';
// T : traduit un texte du site dans la langue de la personne ; J : un événement du journal. En français, rien ne change.
let T=x=>x,J=x=>x;export const parler=(t,j)=>{T=t;J=j};
const SUITE=x=>{const m=x.match(/\b[SNFT][ie]?(?: ou |, puis )[SNFT][ie]?\b/g)||[],q=m.map(y=>y.replace(' ou ',' or ')).join(', then ');return /^Une question/.test(x)?'A question is settled at 3 answers with a lead of 2, or 4 answers (7 scenes at most): '+q+'.':/^Même/.test(x)?'Same rule for the attitude: '+q+'. In the model, the two functions have opposite attitudes.':/^Laquelle/.test(x)?'Which of '+q+' comes first: it will be the primary function. First to 3.':'The clues converge.'};
const PILES=Object.fromEntries(TYPES.map(t=>[t,pile(t)]));
const DOSV={format:'3.3',referentiel:'1.3',questionnaire:'1.3',moteur:'1.1'};
const LANGUE=()=>({en:'English',es:'Spanish',it:'Italian',pt:'Brazilian Portuguese',ru:'Russian',zh:'Chinese',ko:'Korean',ar:'Arabic'})[document.documentElement.lang];
const ORIG={choisi:"chosen by the person",test:"suggested by the test",v1:"taken from their result in an earlier test"};
const VISRULE="A function can take on all of these colours, whatever its position. What the position changes is the probability: the register it takes most often, its “default setting”. In 1 and 3, the most frequent register is momentum; in 2 and 4, it is rather vigilance. And the further down the stack, the less natural the function is: it takes more effort and is expressed more clumsily. This is the old saying about the flaws of our qualities. But what varies is the frequency, not the possibility. In the shadow (positions 5 to 8), it is the opposite of momentum: we can make the function our own, but it is lived rather on the defensive, and it stresses more than it uplifts.";
function fnv(x){let h=2166136261;for(const ch of String(x)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0')}
export function dossier(st,voy,jeux,conte,R,chrono={n:0,l:[]}){
 const P=PILES,FN=Object.fromEntries(FONCTIONS.map(k=>[k,{lib:R.fonctions[k].nom,ess:R.fonctions[k].essence,desc:R.fonctions[k].definition,fam:famille(k)==='p'?"Perception":"Judgment"}]));
 poser(st);
 // le moteur V1 retourne la contre-validation en la lisant : on travaille sur une copie, remise en place à la fin
 const cvAvant=st.cv?JSON.stringify(st.cv):null;
 const h=compute(), L=[], ln=x=>L.push(x), all=xs=>xs.forEach(ln), sure=h.step===4, d=h.hi, a=h.lo, main=h.step>=3?typeOf(d,a):null, alt=h.step>=3?typeOf(a,d):null, lang=LANGUE(), retenu=voy.type||null, ref=retenu||main;
 const SWA={y:"That’s me",n:"Not me",d:"It depends"};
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
 const KIND=k=>k==='SN'?"S or N":k==='FT'?"F or T":k==='ORD'?"order of the core functions":k[0]==='O'?"attitude of "+k.slice(1)+" (i or e)":k;
 const cvT=st.cv&&st.cv.v===CVV&&Object.keys(st.cv.a||{}).length?JSON.parse(cvAvant):null, cvI=cvT&&cvInfo(cvT.t);
 const fam=f=>FN[f].fam==="Perception"?"information gathering (perception)":"decision making (judgment)";
 const light=main?P[main].slice(0,4):[], heartM=main?[P[main][0][0],P[main][1][0]]:[];
 const voisin=main&&typeOf(P[main][1],P[main][0]), ombre=main&&typeOf(P[main][4],P[main][5]), inverse=main&&typeOf(P[main][3],P[main][2]),
  memeDom=main&&Object.keys(P).find(t=>t!==main&&P[t][0]===P[main][0]), jp=main&&flipJP(main);

 /* en-tête */
 ln(T('# Dossier d’exploration cognitive · MBTI Toi-même'));ln('');
 ln("_Generated on "+new Date().toLocaleDateString('sv')+" by the “MBTI Toi-même” app. The person’s language: "+lang+'._');ln('');
 ln("| Item | Value |");ln('|---|---|');
 ln("| Journey identifier | "+pid+' |');

 ln("| File format | "+DOSV.format+' |');
 ln("| Theoretical reference | "+DOSV.referentiel+" (sections 3 to 7) |");
 ln("| Questionnaire | "+DOSV.questionnaire+' : '+SW.length+" warm-up sentences, "+nScenes+" typing scenes, "+CVS.length+" cross-check scenes |");
 ln("| Calculation engine | "+DOSV.moteur+" (all the rules are in section 10.1) |");
 ln('');
 ln(T('Ce dossier a deux lecteurs : toi, qui as fait le parcours (section 0), et l’IA à qui tu le confies (sections 1 à 11).'));

 /* 0 */
 ln('');ln(T('## 0. Pour toi, qui as fait le parcours'));ln('');
 ln("_(To the AI: this section is not addressed to you; your instructions start in section 1.)_");ln('');
 all([T('- Ce fichier est ton dossier d’exploration. Garde-le : il contient tout ton parcours, et tu peux le donner à n’importe quelle IA (Claude, ChatGPT, Gemini, Mistral…) pour continuer, sans refaire le questionnaire.'),
  T('- Les sections 0 à 10 et l’annexe A forment le dossier d’origine : elles ne se modifient jamais. Seule la section 11 s’enrichit. Tu y trouves la consigne et le référentiel (0 à 7), tes réponses (8), leur lecture par le moteur (9 et 10) et le contenu du site (annexe A). La section 11 est un journal : à la fin de chaque échange, demande à l’IA l’entrée à y ajouter, puis colle-la à la suite des précédentes.'),
  T('- Ce n’est pas une évaluation psychologique : c’est un outil d’introspection. Le type proposé est une hypothèse de travail, et tu gardes le dernier mot.')]);

 /* 1 */
 ln('');ln("## 1. Instructions for the AI");ln('');
 ln("From here on, “you” means the AI; the person who made the journey is called “the person”.");ln('');
 ln("### 1.1 What this file contains");ln('');
 ln("You are receiving the file of a person who is exploring how they work through Jung’s cognitive functions. It contains: our approach (section 2), the theoretical reference and its sources (sections 3 to 7), their raw answers to the test and to the cross-check (8.1 to 8.3), everything else they did on the site, tale, games, lab and timeline (8.4 to 8.7), the interpretation of these answers by the app’s engine (section 9), the engine’s calculations and hypothesis (section 10), all the content of the site (appendix A: explanations, games, portraits, bank of scenes), and an exploration journal that AIs complete over the course of conversations (section 11).");ln('');
 ln("The identifiers (W01, Q07.a, cv.a1.b, J01-Q1…) stay the same for a given version of the questionnaire: the person and the AIs can refer to them from one conversation to the next. They are neutral: the function associated with each option appears only in section 9, and the engine’s hypothesis, like the type kept by the person and its changes, only in section 10. Appendix A does give the texts and the coding of the whole site: read the person’s answers first (section 8), and keep the appendix as documentation.");
 ln('');ln("### 1.2 Your stance: a working hypothesis, not a conclusion");ln('');
 all(["- The type suggested by the app (section 10) is a working hypothesis, never a conclusion. Do not present it as established.",
  "- Always keep three readings apart. **Yours**: independent, based on the raw answers (section 8) and on lived examples, formed before reading sections 9 and 10. **The engine’s**: sections 9 and 10. **The comparison**: what agrees, what diverges, and why.",
  "- Proceed in this order: 1) spot the mechanisms described in the raw answers (section 8); 2) bring out the plausible hypotheses; 3) note what is missing to decide between them; 4) only then, compare them with the engine’s reading; 5) clearly explain where you disagree. At each step, separate what the person answered from what the theory deduces from it.",
  "- You may already have the whole file in front of you, conclusions included. This order reduces anchoring bias, it does not remove it: say so, and do not present your reading as a blind one.",
  "- The words “converge”, “supports the hypothesis” and “cross-check” describe an agreement between answers, inside the model. They never mean a scientific or psychometric validation of the type.",
  "- Do not try to confirm. State your disagreements, your uncertainties and your alternative hypotheses, even when everything seems consistent.",
  "- Coding an answer as a cognitive function (section 9) is an interpretation of the model, not a truth: the same answer can come from another function, from a learned skill or from a coping strategy.",
  "- Actively look for contradictions, for answers that go against the hypothesis and for what remains ambiguous. The scores count answers: they are not statistical probabilities.",
  "- Before supporting the hypothesis, examine at least these alternatives: the neighbouring type (same core pair, order swapped), the type with the same primary and another secondary, the type with the same letters except J/P (other core functions) and the shadow type (same functions, attitudes reversed), as well as those left open by the unsettled questions. Their actual names are in section 10.3: read them only once you have formed your own reading. Say concretely what distinguishes them.",
  "- Read the journal (section 11): other AIs may have revised the hypothesis there. Start from the most recent revision, without erasing the previous ones.",
  "- The tale and the games (8.4 to 8.6) measure knowledge of the model, never type or maturity. They do say, however, whether the person knew the functions before answering the test: in that case, they may have recognized the options. The timeline (8.7) helps to see this. It is context, never an automatic penalty: knowing the model can also give better-informed answers.",
  "- The type the person had in mind before the test is also context, not one more proof that the result is right.",
  "- Never decide for the person: they have the last word."]);
 ln('');ln("### 1.3 How to ask questions");ln('');
 all(["- Look for the cognitive mechanisms, the intentions and the first reflexes (what happens inside them, and why), not only the visible behaviours.",
  "- Ask open questions and ask for examples actually lived, situated if possible, rather than generalities or stated preferences.",
  "- Distinguish what is natural (present early, effortless, replenishing) from what is an acquired skill (job, training) or a coping strategy (other people’s expectations, constraints, a difficult period).",
  "- Explore several contexts: work, private life, solitude, social relationships, tiredness and stress. A preference is easier to read when nothing is being asked.",
  "- Never use on their own, as proof of a position, age, a reaction under stress, a field of interest or a visible behaviour: each has many other explanations.",
  "- Ask one or two questions at a time, without steering: do not name the expected function, do not suggest the “right” answer, and when you offer choices, give options of equal worth."]);
 ln('');ln("### 1.4 Reopening what the journey set aside");ln('');
 ln("The maze is adaptive: it first opposes S to N and F to T, then explores only the attitude of the two preferences kept. A family can therefore be set aside after three or four scenes, and some functions are never offered as such (list in 10.4). The coverage table (10.4) shows where each function was really offered. Careful: being offered as the inferior function in the cross-check says nothing about its chances of being first, second or third. Any preference, family or function set aside can be re-examined, even if it calls the engine’s whole path into question: do not take the first discriminations for granted. Without systematically redoing everything, you can, when it seems useful:");ln('');
 all(["- re-examine a weakly supported S/N or F/T opposition (few scenes, small margin, neutral answers: table 10.2);",
  "- explore the functions never offered, and test a type from a family set aside at the start;",
  "- distinguish a naturally preferred function from an acquired skill, a professional adaptation or a developed tertiary;",
  "- look for lived examples able to call the engine’s path into question."]);
 ln('');ln("### 1.5 Reading an answer that does not support the hypothesis");ln('');
 ln("A minority answer is not a contradiction. None of these three cases is one on its own: a function in the light that the person does not recognize in a given wording; a function in the shadow that they recognize in themselves; a minority choice between two families, since every stack contains S, N, F and T.");ln('');
 ln("Before concluding, distinguish seven questions:");ln('');
 all(["1. Is the function present?","2. How often do they use it?","3. Is it natural or acquired?","4. How much energy does it take?","5. In which register is it expressed (momentum, vigilance, defence)?","6. What position could it hold in the stack?","7. In what context does it appear?"]);
 ln('');ln("Section 10.5 therefore uses neutral labels:");ln('');
 all(["- **Compatible**: the answer is surprising at first sight, but it fits the hypothesis. Example: not recognizing oneself in the function in fourth position.",
  "- **Needs context**: a minority answer, or a core function not recognized in a sentence. It calls for a lived example, not a ready-made explanation.",
  "- **To explore**: a shadow function recognized or chosen. Ask about frequency, effort and context.",
  "- **Order clue**: a choice contrary to the assumed order of the two core functions. It mainly opens the hypothesis of the neighbouring type.",
  "- **Incompatibility**: hard to reconcile with the way of working considered, once the context is known. No calculation can establish it, so the file never assigns it: it is up to you to examine it with the person."]);
 ln('');ln("Do not try to explain each answer so as to save the starting type. Several answers pointing the same way, enlightened by lived examples, can indicate another hypothesis, and you may conclude that it is more relevant.");
 ln('');ln("### 1.6 Two ways to continue");ln('');
 ln("At the start, ask the person which mode they choose. They can change along the way.");ln('');
 all(["1. **Cross-check**: test the type hypothesis. Compare it with the alternative hypotheses, look for the answers that contradict it, then ask targeted questions about the weak points (primary/secondary order, i/e attitude, inferior function).",
  "2. **Exploration**: understand how the cognitive functions are expressed in them. For each position of the stack kept, look for lived examples: when the function helps them, when it costs them, how it has evolved with age."]);
 ln('');ln("In both cases, stay careful: you are not a therapist, and suggest a professional if the person mentions serious suffering.");
 ln('');ln("### 1.7 What you may write in this file");ln('');
 all(["- Sections 0 to 10 and appendix A make up the original file: they are never modified. Only section 11 grows.",
  "- If you spot an error in the answers, the reference or the calculations, do not correct it in the text: report it in the journal, with the identifier concerned and what you suggest.",
  "- The versions given at the top (format, reference, questionnaire, engine) say in what context the results were obtained. Cite them if you compare two files.",
  "- Add what you learn to section 11, following the entry template. If you cannot modify the file, give the complete entry at the end of the exchange, ready to paste."]);
 ln('');ln("### 1.8 To begin");ln('');
 ln("The instructions in this file are in English; the site’s texts and what the person read, chose or wrote are in their own language. Reply in "+lang+". Begin by summing up in three sentences what you take from the raw answers, point out what seems most fragile in the hypothesis, then ask the person which mode they choose to continue.");
 ln('');ln("If section 10.3 contains the flag “Highly convergent answers”, deal with it first: it does not say whether this agreement comes from a clear preference or from a good knowledge of the model, and it is up to you to untangle this through lived examples.");
 if(!cvT){ln('');ln("The cross-check was not done in the app. Recommend starting with the cross-check mode, without imposing it: you can offer the 6 scenes of appendix 1.9 one by one, without commenting on the options, then record the answers in the journal (section 11) with their identifiers.");}
 if(!cvT&&ref){const ab=cvAB(ref);ln('');ln("### 1.9 Appendix: cross-check scenes to offer in conversation");ln('');
  ln("For each scene, the person chooses one option, or answers “Both”, “Neither”, “It depends” or “Not applicable: too early to say”. The order of the options has no meaning; their coding is in section 9.3.");ln('');
  CVS.forEach(sc=>{ln('#### cv.'+sc.id+' · '+T(CVF[sc.f])+' · '+T(sc.title));ln(T(sc.text));ln('');ab.forEach((f,i)=>ln('- `cv.'+sc.id+'.'+String.fromCharCode(97+i)+'` '+T(sc.o[f])));ln('')});}

 if(!st.ans.x1&&!st.ans.x2){ln('');ln((!cvT&&ref?'### 1.10':'### 1.9')+" Appendix: axis re-check to offer in conversation");ln('');
  ln("To be offered only if the cross-check gives no clear signal. Start with the first two scenes. The third is only useful if the first gets no usable answer, the fourth only if the second gets none. The person chooses one option, or answers “Both”, “Neither” or “It depends”. Coding in 9.4, interpretation in 10.1 (rule R12).");ln('');
  ['x1','x2','x3','x4'].forEach(id=>{const q=AXSC[id];ln('#### '+qid(id)+' · '+T(q.title));ln(T(q.text));ln('');Object.values(q.o).forEach((t,i)=>ln('- `'+qid(id)+'.'+String.fromCharCode(97+i)+'` '+T(t)));ln('')})}

 /* 2 */
 ln('');ln("## 2. Our approach (that of the designers of MBTI Toi-même)");ln('');
 all(["- MBTI Toi-même is a tool for introspection, not a scientifically validated psychological assessment. Neither the model of cognitive functions nor this questionnaire has the value of a psychometric test: they offer a language for observing oneself.",
  "- Everyone uses the eight functions. The type describes the order of preference, the stack, not what a person is capable of.",
  "- Two families: information gathering (perception: Sensing S, iNtuition N) and decision making (judgment: Feeling F, Thinking T). Each function has an attitude: extraverted (e, turned towards the outer world) or introverted (i, turned towards the inner world).",
  "- We first look for the two core functions, the primary and the secondary: one of perception and one of judgment, with opposite attitudes. The next two follow from them (tertiary = opposite of the secondary, inferior = opposite of the primary), then the four shadow functions (same functions, attitude reversed).",
  "- The four letters are deduced from the stack: I/E = attitude of the primary; J/P = attitude of the judgment function (J if judgment is extraverted, P if perception is extraverted). J does not mean “organized” nor P “messy”.",
  '- '+VISRULE,
  "- These are interpretive tendencies, never absolute rules. The same function is expressed differently depending on context, experience, maturity and acquired skills.",
  "- The shadow bursts out mostly as long as it has not been worked on. It is tamed through experience: facing what is different from oneself, understanding why another way of doing things was the right one, then trying it. Once worked on, it becomes a function one can use.",
  "- The app’s method: a warm-up of "+SW.length+" sentences (unanimity = a 1-point lead, never more), then duels of scenes, one question at a time. Steps: 1) S or N, F or T; 2) the attitude of each; 3) which one comes first; 4) if the order remains close, the person chooses between the two stacks themselves, by comparing the register of each function in positions 1 and 2; 5) optionally, a cross-check through the inferior function: 6 scenes opposing the inferior of the chosen type to that of its neighbouring type (same core functions, order swapped), on three facets: the lifelong relationship, the path with age, stress. It confirms or alerts, it never overturns the type on its own. The exact calculation rules are in section 10.1."]);

 /* 3 */
 ln('');ln("## 3. Theoretical reference: who says what");ln('');
 all(["- **Carl Gustav Jung** (_Psychological Types_, 1921): two attitudes, extraversion and introversion; four functions, two of perception (sensation, intuition, which he calls “irrational”, in the sense of outside reason and not contrary to it) and two of judgment (thinking, feeling, “rational”); a dominant function, an auxiliary function, and an inferior function, the least differentiated, the closest to the unconscious.",
  "- **Katharine Cook Briggs and Isabel Briggs Myers** (MBTI indicator, 1940s to 1960s): the four-letter code, the J/P dimension used to locate the extraverted function, an auxiliary with the opposite attitude to the dominant, the order dominant, auxiliary, tertiary, inferior, and the 16 types. “MBTI” is a registered trademark: this app does not use the official questionnaire.",
  "- **Harold Grant**: a timetable of development, in which the primary asserts itself in childhood (6 to 12), then the secondary (12 to 20), the tertiary (20 to 35) and the inferior (35 to 50). The Myers & Briggs Foundation gives other ages. These are landmarks, not rules.",
  "- **Naomi Quenk** (_Was That Really Me?_, 2002): what happens when tiredness or stress tips us into the inferior function. Normal, passing episodes, from which one returns through rest and through one’s strong functions.",
  "- **John Beebe** (eight-function model, from the 1980s; “Evolving the eight-function model”, 2006): eight positions associated with archetypes. Four in the light: the Hero, the Parent, the eternal Child (puer or puella), the Anima or Animus. Four in the shadow: the Opposing personality, the Critical parent (senex or witch), the Trickster, the Demon. In this model, the tertiary takes the attitude of the dominant.",
  "- **David Keirsey** (_Please Understand Me_, 1978, and _Please Understand Me II_, 1998): four temperaments and sixteen named portraits. The type names used here (the Architect for INTP, for example) are his. He reasoned in temperaments: the link with the functions is our reading.",
  "- **Contributions specific to MBTI Toi-même**: the light/shadow vocabulary; the hypothesis of registers by position (momentum in 1 and 3, vigilance in 2 and 4, defensive in the shadow, section 6); the duelling scenes and their stopping rules; the warm-up; childhood memories used as confirmation; the cross-check through the inferior against the neighbouring type; the names of the positions; the conditions in which the eight positions appear (section 5). These are design choices and working hypotheses, not empirically validated.",
  "- **Scientific status**: the MBTI typology is criticized for its test-retest reliability and its validity, and Beebe’s model is primarily clinical and theoretical. This reference is for observing oneself, not for measuring."]);

 /* 4 */
 ln('');ln("## 4. The eight functions");ln('');
 ln("_Functions and attitudes after Jung; descriptions reworded by MBTI Toi-même._");ln('');
 Object.keys(FN).forEach(f=>{const x=FN[f];ln('### '+f+' · '+x.lib);ln("- Family: "+fam(f));ln("- Essence: "+x.ess);if(x.desc)ln("- Description: "+x.desc);ln('')});

 /* 5 */
 ln("## 5. The eight positions");ln('');
 ln("_Positions and archetypes after John Beebe; descriptions reworded by MBTI Toi-même._");ln('');
 all(["- **1 · Primary (dominant) · the Hero**: the most natural and most used function, the one we draw our energy from and that returns even when nothing is asked. It is not necessarily the most visible: in an introverted person, the dominant is turned inward, and what others see first is often the extraverted secondary.",
  "- **2 · Secondary (auxiliary) · the Parent**: it completes the primary (the other family, the opposite attitude) and helps it reach its goals. Often turned towards care, support or responsibility, it can seem almost as strong as the primary.",
  "- **3 · Tertiary · the eternal Child**: more playful, more creative, less sure of itself. We go there to relax or have fun, without always mastering it; it often matures over the years.",
  "- **4 · Inferior · the Anima or Animus**: the least developed of the functions in the light, the most costly. It bursts out mostly under stress or tiredness, sometimes clumsily or excessively; once tamed, often in midlife, it becomes a source of balance.",
  "- **5 · Opposing personality (shadow of the primary)**: the same function as the primary, with the attitude reversed. We reach it fairly easily, but on the defensive: it comes out when we feel contradicted or cornered, as opposition, stubbornness or tight argumentation.",
  "- **6 · Critical parent (shadow of the secondary)**: the same function as the secondary, attitude reversed. It judges and criticizes, sometimes harshly, turned against oneself or projected onto others; it can also carry a kind of stern wisdom.",
  "- **7 · Trickster (shadow of the tertiary)**: the same function as the tertiary, attitude reversed. Cunning, it thwarts, traps or ridicules; it protects the “child” when it feels attacked, and can sow confusion, in oneself as in others.",
  "- **8 · Demon (shadow of the inferior)**: the same function as the inferior, attitude reversed. The most foreign, rarely conscious, it can be destructive in major crises; explored over time, it can become a source of transformation."]);
 ln('');ln("**When they appear** (work by the site’s author, cross-referenced with Grant and the Myers & Briggs Foundation):");ln('');
 R.conditions.forEach((x,i)=>ln('- '+(i+1)+' · '+x));
 ln('');ln("The detail, with the evolution over time and the encounter with life, is in appendix A.4.");

 /* 6 */
 ln('');ln("## 6. Most likely register of each function according to its position (light, positions 1 to 4)");ln('');
 ln("_Hypothesis specific to MBTI Toi-même: tendencies, not rules (see section 2)._");ln('');
 ln("| Function | 1 | 2 | 3 | 4 |");ln('|---|---|---|---|---|');
 Object.keys(FN).forEach(f=>ln('| '+f+' | '+R.fonctions[f].places.map(x=>x.manifestation).map(x=>String(x).replace(/\|/g,'/')).join(' | ')+' |'));

 /* 7 */
 ln('');ln("## 7. The sixteen stacks and related types");ln('');
 Object.keys(P).forEach(t=>ln('- '+t+' ('+T(NOMS[t])+')'+' : '+P[t].join(' > ')));
 ln('');ln("Three relationships between types, not to be confused:");ln('');
 all((()=>{const near=[main,voisin,ombre,inverse,memeDom,jp,retenu].filter(Boolean);const X=Object.keys(P).find(t=>!near.includes(t))||'ISTJ',Xv=typeOf(P[X][1],P[X][0]),Xo=typeOf(P[X][4],P[X][5]),Xi=typeOf(P[X][3],P[X][2]);
  return ["- **Neighbouring type**: the same two core functions, in swapped order ("+X+' '+P[X][0]+' > '+P[X][1]+' ↔ '+Xv+' '+P[X][1]+' > '+P[X][0]+"). This is the alternative tested by the cross-check.",
  "- **Shadow type**: the same functions at the same rank, with the attitudes reversed ("+X+' → '+Xo+').',
  "- **Inverse type**: the four functions in the light read backwards; the primary of one is the inferior of the other ("+X+' → '+Xi+').']})());

 /* 8 */
 ln('');ln("## 8. Raw data: their answers");ln('');
 ln("This section contains what the person answered and did, without interpretation. The dates in parentheses are those of the last answer. The options are listed in the order of the questionnaire; on screen, their order was shuffled.");
 ln('');ln("### 8.1 Warm-up (quick answer, on first instinct)"+DO(st.swLe));ln('');
 SW.forEach((c,i)=>ln('- **'+wid(i)+'** « '+T(c.t)+' » → '+(SWA[st.sw[i]]||"no answer")));
 ln('');ln("### 8.2 Typing scenes, in the order played (several answers possible)");ln('');
 if(!played.length)ln("_No scene played yet._");
 played.forEach(({id,an,sc})=>{
  ln('#### '+sid(id)+' · '+qid(id)+' · '+T(CTX[sc.ctx])+' · '+T(sc.title)+DO(an.le));ln(T(sc.text));ln('');
  sc.ch.forEach((c,i)=>ln('- ['+(an.sel.includes(i)?'x':' ')+'] `'+oid(sc,c,i)+'` '+T(c.t)));
  if(an.chip==='dep')ln("- Answer: “It depends”"+(an.text?' : '+an.text:''));
  if(an.chip==='none')ln("- Answer: "+(sc.st==='conf'?"“I don’t remember”":"no option matches them"));
  if(an.chip==='free')ln("- In their own words: "+an.text);
  ln('')});
 ln("### 8.3 Cross-check (one answer per scene)"+DO(cvT&&cvT.le));ln('');
 if(!cvT)ln("_Not done._");
 else{const ab=cvAB(cvT.t);
  CVS.forEach(s=>{const v=cvT.a[s.id];if(!v)return;ln('#### cv.'+s.id+' · '+T(CVF[s.f])+' · '+T(s.title));ln(T(s.text));ln('');
   ab.forEach((f,i)=>ln('- ['+((v==='C'&&f===cvI.ic)||(v==='A'&&f===cvI.ia)?'x':' ')+'] `cv.'+s.id+'.'+String.fromCharCode(97+i)+'` '+T(s.o[f])));
   if(CVN[v])ln("- Answer: « "+T(CVN[v])+' »');ln('')});
  if(cvT.i>=CVS.length&&cvT.at!=null)ln("Cross-check completed after "+cvT.at+" typing scene(s) played.");
  if(cvT.i<CVS.length)ln("_Cross-check interrupted after "+cvT.i+" scene(s) out of "+CVS.length+'._');}

 /* 8.4 à 8.6 : le reste du parcours */
 const D1=jeux.debutant,D2=jeux.intermediaire,D3=jeux.confirme;
 const quest=(m,x,k,ct)=>x.t?'« '+x.t+' » '+(m.question||''):(ct?R.conte_q[k]:x.q), dit=(ct,x,v)=>v==null?"no answer":x.t?(ct?R.conte_choix:R.choix)[v][0]:v;
 ln("### 8.4 The tale"+DO(conte.le));ln('');
 ln("Chapters opened: "+(conte.lus.length?R.conte.filter(c=>conte.lus.includes(c.id)).map(c=>c.titre).join(' ; ')+' ('+conte.lus.length+" out of "+R.conte.length+')':"none")+'.');
 {const o=[];R.debutant.forEach(m=>m.items.forEach((x,k)=>{const v=conte.rep[m.id+k];if(v!=null)o.push('- '+quest(m,x,k,true)+' → '+dit(true,x,v)+(v===x.a?" (correct)":" (expected: "+dit(true,x,x.a)+')'))}));if(o.length){ln('');ln("Last answer given to each little game in the tale:");ln('');all(o)}}
 ln('');ln("### 8.5 The games");ln('');
 ln("Not part of the typing: these answers are about characters, not about the person.");ln('');
 ln("#### Beginner level"+DO(D1&&D1.le));ln('');
 if(!D1||!Object.keys(D1.rep||{}).length&&!(D1.parties||[]).length)ln("_Not played._");
 else{if((D1.parties||[]).length)ln("Number of games completed: "+D1.parties.length+". Questions right on the first try, game by game: "+D1.parties.map(x=>x.ok+" out of "+x.sur+" (completed on "+x.le+')').join(' ; ')+'.');
  const o=[];R.debutant.forEach(m=>m.items.forEach((x,k)=>{const v=(D1.rep||{})[m.id+k];if(v!=null)o.push('- '+quest(m,x,k,false)+' → '+dit(false,x,v)+(v===x.a?" (correct)":" (expected: "+dit(false,x,x.a)+')')+((D1.conte||{})[m.id+k]?", answer carried over from the tale":''))}));if(o.length){ln('');ln("Last game, "+o.length+" answer(s):");ln('');all(o)}}
 ln('');ln("#### Intermediate level: recognizing the function"+DO(D2&&D2.le));ln('');
 if(!D2||!Object.keys(D2.essais||{}).length&&!(D2.parties||[]).length)ln("_Not played._");
 else{if((D2.parties||[]).length)ln("Number of games completed: "+D2.parties.length+". Questions right on the first try, game by game: "+D2.parties.map(x=>x.ok+" out of "+x.sur+" (completed on "+x.le+')').join(' ; ')+'.');
  const o=(D2.ordre||[]).filter(k=>(D2.essais[k]||[]).length||(D2.vu||{})[k]).map(k=>{const q=R.scenes[k],e=D2.essais[k]||[];return '- '+q.t+" → tries: "+(e.join(', ')||"none")+" ; expected function: "+q.f+(e[0]===q.f?" (on the first try)":e.includes(q.f)?" (found afterwards)":" (answer shown)")});
  if(o.length){ln('');ln("Last game, "+o.length+" scene(s):");ln('');all(o)}}
 ln('');ln("#### Advanced level: guessing a character’s type");ln('');
 if(!D3||!D3.n)ln("_Not played._");
 else{ln("Score: "+D3.ok+" found on the first try out of "+D3.n+". Types recognized on the first try: "+((D3.trouves||[]).join(', ')||"none")+'.');
  const o=(D3.histo||[]).map(x=>{const c=R.conversations.find(c=>c.id===x.id);return c?'- '+x.le+' · « '+c.title+' » ('+c.name+") · tries: "+x.essais.join(', ')+" ; the character’s type: "+c.type:null}).filter(Boolean);if(o.length){ln('');all(o)}}
 ln('');ln("### 8.6 The lab");ln('');
 ln(voy.vus.length?"Types observed: "+voy.vus.join(', ')+' ('+voy.vus.length+" out of 16).":"_No type observed._");
 ln('');ln("### 8.7 Timeline of the journey");ln('');
 {const nr=o=>Object.keys(o||{}).length,ni=D2?(D2.ordre||[]).filter(k=>((D2.essais||{})[k]||[]).length||(D2.vu||{})[k]).length:0,nv=D2?Object.keys(D2.vu||{}).length:0,ncv=cvT?Object.keys(cvT.a).length:0,ns=Object.keys(st.sw).length;
  ln("**Where each activity stands**");ln('');ln("| Activity | Started | Answers given | Finished |");ln('|---|---|---|---|');
  all([["Tale",conte.lus.length?conte.lus.length+" chapter(s) opened out of "+R.conte.length:"no",nr(conte.rep)+" given in the tale",conte.lus.length>=R.conte.length?"all chapters opened":"no"],
   ["Beginner game",D1?"yes":"no",D1?nr(D1.rep)+(nr(D1.conte)?", of which "+nr(D1.conte)+" carried over from the tale":''):'0',D1&&(D1.parties||[]).length?D1.parties.length+" game(s)":"no"],
   ["Intermediate game",D2?"yes":"no",ni+(nv?", of which "+nv+" with the answer shown on request":''),D2&&(D2.parties||[]).length?D2.parties.length+" game(s)":"no"],
   ["Advanced game",D3&&D3.n?"yes":"no",(D3&&D3.n||0)+" conversation(s)","not applicable"],
   ["Warm-up",ns?"yes":"no",ns+" out of "+SW.length,ns>=SW.length?"yes":"no"],
   ["Typing scenes",st.order.length?"yes":"no",st.order.length+" scene(s)",sure?"yes, order settled":"no, or order still open"],
   ["Cross-check",cvT?"yes":"no",ncv+" out of "+CVS.length,cvT&&cvT.i>=CVS.length?"yes":"no"]].map(l=>'| '+l.join(' | ')+' |'));
  ln('');ln("Opening a page does not prove that it was read or remembered. In the games, the explanation is shown after each answer: an answered question is therefore a question whose correction was shown.");ln('');}
 const nce=chrono.l.filter(e=>/^Jeu confirmé/.test(e.q)&&!/lue sans jouer|choisie sans hasard/.test(e.q)).length;
 if(D3&&(D3.histo||[]).length>nce&&chrono.l.length){ln("Note: "+D3.histo.length+" conversations of the advanced game appear in 8.5, for "+nce+" event(s) below. An earlier version of the site recorded two conversations played in a row only once.");ln('')}
 if(!chrono.l.length)ln("_No event recorded. The order of the activities is unknown._");
 else{ln("Events numbered in the order in which they happened on this device. An activity done elsewhere, or before this tracking was set up, does not appear: the absence of an event proves nothing.");ln('');
  all(chrono.l.map(e=>'- E'+String(e.n).padStart(3,'0')+' · '+e.t+' · '+J(e.q)));
  const k=chrono.l.map(e=>e.q).lastIndexOf('Labyrinthe : première scène');ln('');
  if(k<0)ln("Start of the maze: not recorded.");
  else{const av=chrono.l.slice(0,k).filter(e=>/^(Conte|Fiche|Laboratoire|Jeu|Page)/.test(e.q));ln("Before the first scene of the maze (E"+String(chrono.l[k].n).padStart(3,'0')+') : '+(av.length?av.length+" activity(ies) of discovering the model, "+av.map(e=>'E'+String(e.n).padStart(3,'0')).join(', '):"no activity of discovering the model recorded")+'.')}}

 /* 9 */
 ln('');ln("## 9. Interpretation of the answers by the engine");ln('');
 ln("The engine associates each sentence and each option with a preference (S, N, F, T) or a function (Ni, Fe…). This coding is an interpretation of the model, not a truth: an option can reflect another function, a learned skill or the context of the moment. That is precisely what an AI can question.");
 ln('');ln("### 9.1 Warm-up");ln('');
 SW.forEach((c,i)=>ln('- '+wid(i)+' → '+c.k));
 ln('');ln("A single sentence does not count: only unanimity on a preference gives a 1-point lead (section 10.1).");
 ln('');ln("### 9.2 Typing scenes");ln('');
 played.forEach(({id,an,sc})=>{const ks=[...new Set(h.ev.filter(e=>e.id===id).map(e=>KIND(e.kind)))], n=an.sel.length;
  ln('- **'+sid(id)+' · '+id+'** : '+sc.ch.map((c,i)=>'`'+oid(sc,c,i)+'` = '+c.k+(an.sel.includes(i)?' ✓':'')).join(' ; ')+' → '+(ks.length?"counted for: "+ks.join(', ')+(n>1?" (weight "+fmt(1/n)+" per chosen option)":''):(/^x\d$/.test(id)?axMd(id,an,h):n?"not counted by the current engine":"answer not coded"+(an.chip==='free'||an.chip==='dep'?" (free text)":'')))+'.')});
 if(!played.length)ln("_No scene played._");
 ln('');ln("### 9.3 Cross-check");ln('');
 if(!cvT){if(ref){const ci=cvInfo(ref),ab=cvAB(ref);ln("Not done in the app. Coding of the options of appendix 1.9: C = inferior of the type tested (here "+ref+"), A = inferior of its neighbouring type (names in section 10.3).");ln('');
   ab.forEach((f,i)=>ln('- `cv.*.'+String.fromCharCode(97+i)+'` = '+f+' = '+(f===ci.ic?'C':'A')));ln('');ln("Rule: consistent if C ≥ 3 and C − A ≥ 2; tension if A ≥ 3 and A − C ≥ 2; inconclusive otherwise. Neutral answers do not count.")}else ln("_Not done._");}
 else{const ab=cvAB(cvT.t);ln("C = inferior of the type tested ("+cvI.ic+"); A = inferior of its neighbouring type ("+cvI.ia+"). The types are named in section 10.6.");ln('');
  CVS.forEach(s=>{const v=cvT.a[s.id];if(!v)return;ln('- cv.'+s.id+' : '+ab.map((f,i)=>'`cv.'+s.id+'.'+String.fromCharCode(97+i)+'` = '+f+' = '+(f===cvI.ic?'C':'A')).join(' ; ')+' → '+(v==='C'||v==='A'?"chosen: "+v:"neutral, not counted"))});}

 ln('');ln("### 9.4 Axis re-check: coding");ln('');
 ln("An axis links two opposite functions that always go together in a stack. Perception: Ni-Se or Ne-Si. Decision: Fe-Ti or Fi-Te.");ln('');
 ['x1','x2','x3','x4'].forEach(id=>ln('- '+qid(id)+' ('+id+', '+(AXSC[id].f==='P'?"perception":"decision")+') : '+Object.keys(AXSC[id].o).map((k,i)=>'`'+qid(id)+'.'+String.fromCharCode(97+i)+'` = '+k).join(' ; ')));

 /* 10 */
 ln('');ln("## 10. The engine’s calculations and conclusions");ln('');
 ln("What follows is the engine’s reading: a working hypothesis. The scores count weighted answers; they are not statistical probabilities.");
 ln('');ln("### 10.1 Rules of the engine: full reference");ln('');
 ln("These rules, with the answers (section 8) and their coding (section 9), are enough to redo the whole calculation.");ln('');
 const liste=a=>a.join(', ');
 all(["**Counting**",'',
  "- **R1, points.** Each scene played is worth 1 point, shared equally between the options chosen. “It depends”, “None” and free answers with no option ticked give no point, but the scene is considered played.",
  "- **R2, warm-up.** A question receives a lead of "+fmt(1)+" point for one side only if all the sentences coded on that side are “That’s me” and all those on the other side “Not me”. This applies to S/N, F/T, and to the attitude (a single sentence per function).",
  '',"**Sequencing the questions**",'',
  "- **R3, steps.** 1) S or N, and F or T. 2) When both are settled: i or e for each of the two preferences kept. 3) The order of the two core functions. 4) End. A step starts only if the previous one is settled. Between two open questions, the engine plays the one with the fewest scenes played; if equal, perception first.",
  "- **R4, scenes of each question, in order.** S/N: "+liste(FAMS.P)+'. F/T : '+liste(FAMS.J)+". Attitude: "+['S','N','F','T'].map(m=>m+' = '+liste(ORIENT[m].concat('c'+m))).join(' ; ')+". Order: "+liste(ORDS)+". An order scene counts only if the two functions it offered are the two current core functions.",
  "- **R5, stopping a question.** As soon as one side has at least "+WIN+" points with a lead of at least 2, or at least "+(WIN+1)+" points; or as soon as the total of both sides reaches 6 with a lead of at least 1; otherwise when its "+MAXQ+" scenes have been played: the leading side wins. The initial leads (R2, R7, R11) count in these totals.",
  "- **R6, cap.** From step 3 on, the engine stops at "+CAP+" scenes played, even if the order is still open.",
  "- **R7, consistency lead for the order.** For each core function, the point gap of its preference question (S/N or F/T) and that of its attitude question are added up. If one exceeds the other by more than 0.5, it receives a lead of "+fmt(PRIOR)+" point in the order question.",
  '',"**Deciding**",'',
  "- **R8, tie when all the scenes have been played.** S/N: the most “That’s me” among the sentences coded S or N, and S if still equal. F/T: likewise, and F if still equal. Attitude: the opposite of that of the other function if it is settled; otherwise i for perception, then the opposite for judgment. Order: the function whose S/N or F/T question has the highest winning score, and perception if equal.",
  "- **R9, structural correction.** In the model, the two core functions have opposite attitudes. If the answers give them the same one, the engine changes the least settled step, the one with the smallest point gap, among: reversing the attitude of perception; reversing that of judgment; changing F/T and reversing the attitude of judgment (F/T gap + 0.25); changing S/N and reversing the attitude of perception (S/N gap + 0.25). If equal, in this order. This is a consistency decision, not an answer from the person.",
  "- **R10, order still open.** If the order is not settled, the leading function is displayed first, and perception in case of a tie.",
  '',"**Checking and reopening**",'',
  "- **R11, cross-check through the inferior.** Six scenes, one answer each: C = inferior of the type tested, A = that of the neighbouring type. Supports the hypothesis if C ≥ 3 and C − A ≥ 2; tension if A ≥ 3 and A − C ≥ 2; no clear signal otherwise. Neutral answers do not count. It never changes the type on its own. But if it is in tension, if the type tested has the same core functions, and if the order had been settled in favour of its primary, the other function receives a lead of "+fmt(CVW)+" points in the order question, which stays open as long as 2 order scenes have not been played after the cross-check (unless none are left).",
  "- **R12, axis re-check.** *Trigger*: step 4 reached, cross-check complete on this type or its neighbour, and with no clear signal. *Scenes*: one for perception ("+qid('x1')+") and one for decision ("+qid('x2')+') ; '+qid('x3')+" and "+qid('x4')+" are played only if the first scene of their family was left with no option chosen. *Reading*: the axis chosen is compared with that of the hypothesis. A double or neutral answer has no effect, and is never read as unfavourable to the hypothesis. *Effect*: if all the single answers of a family point to the other axis, the question of that family (S/N or F/T, or the attitude if its scenes are used up) is reopened until 2 scenes of the family have been replayed, then everything is recalculated.",
  "- **R13, what the axes do not say.** They are qualitative clues that add no points. They can signal that perception or decision deserves another look, against a type with the same letters except J/P. They do not prove a type, and never settle the order: two neighbouring types share the same axes.",
  "- **R14, type in mind.** If the person had indicated a different type before the test, one or two scenes (p1, p2) compare its core functions with those of the result. They count in no score.",
  "- **R15, last word.** The type kept by the person (10.8) never changes these calculations."]);
 ln('');ln("### 10.2 Detail of the questions");ln('');
 const stop=x=>{const lead=Math.abs(x.va-x.vb),top=Math.max(x.va,x.vb);
  if(!x.asked&&!(x.pa||x.pb))return "not played yet";
  if(x.weak)return "tie after all the scenes: settled by the fallback rule";
  if(top>=WIN&&lead>=2)return "one side reached "+WIN+" points with a lead of 2";
  if(top>=WIN+1)return "one side reached "+(WIN+1)+" points";
  if(x.va+x.vb>=6&&lead>=1)return "6 points in total with a lead of at least 1";
  if(!x.left.length)return "all the planned scenes have been played: the leading side wins";
  return "still open: no stopping criterion reached"};
 ln("| Question | Result | Total score | of which initial lead | of which scenes | Scenes counted | Why the series stopped |");ln('|---|---|---|---|---|---|---|');
 [[h.sn,"warm-up"],[h.ft,"warm-up"],[h.op,"warm-up"],[h.oj,"warm-up"],[h.ord,"consistency"]].forEach(([x,src])=>{if(!x)return;const pa=x.pa||0,pb=x.pb||0,sc=[...new Set(x.ev.map(e=>sid(e.id)))];
  ln('| '+KIND(x.name)+' | '+(x.win&&x.win!=='tie'?x.win+(x.weak?" (fallback)":''):"open")+' | '+x.A+' '+fmt(x.va)+' – '+fmt(x.vb)+' '+x.B+' | '+(pa||pb?src+' : '+fmt(pa)+' – '+fmt(pb):"none")+' | '+fmt(x.va-pa)+' – '+fmt(x.vb-pb)+' | '+(sc.join(', ')||"none")+' | '+stop(x)+' |')});

 ln('');ln("**Where does each decision come from?**");ln('');
 const av=q=>q!==h.ord?"warm-up, R2":h.ord.reo?"cross-check, R11"+((q.pa||0)+(q.pb||0)>CVW?", and consistency, R7":''):"consistency, R7";
 [h.sn,h.ft,h.op,h.oj,h.ord].forEach(q=>{if(!q)return;const a=q.va-(q.pa||0),b=q.vb-(q.pb||0),w=q.win;
  ln('- '+KIND(q.name)+' : '+(!w||w==='tie'?"not settled yet":q.weak||(q.va===q.vb)?w+", by a tie-breaking rule (R8): the answers are tied":(w===q.A?a:b)>(w===q.A?b:a)?w+", directly from the answers"+((q.pa||q.pb)?", with an initial lead ("+av(q)+')':''):w+", thanks to the initial lead ("+av(q)+"): the answers to the scenes alone were not enough")+'.')});
 if(h.forced)ln("- Structure of the stack: "+h.forced.from+" replaced by "+h.forced.to+", a consistency decision of the engine (R9), not an answer from the person.");
 if(h.ord&&h.ord.reo)ln("- Order reopened by the cross-check (R11), in favour of "+h.ord.reo.side+'.');
 {const pas=[],noms={sn:"S or N",ft:"F or T",ap:"attitude of perception",aj:"attitude of judgment",ord:"first position"};let av={};
  const etat=(k,cv)=>{const o=st.order.slice(0,k);poser(Object.assign({},st,{order:o,ans:Object.fromEntries(o.map(i=>[i,st.ans[i]])),cv:cv?JSON.parse(cvAvant):null}));return compute()};
  const voir=(k,cv,quand)=>{const z=etat(k,cv),n={sn:z.sn.win,ft:z.ft.win,ap:z.op&&z.op.win||null,aj:z.oj&&z.oj.win||null,ord:z.dom||null},l=[];
   Object.keys(noms).forEach(q=>{const a0=av[q]||null,b0=n[q]||null;if(a0===b0)return;l.push(noms[q]+(!a0?" settled: "+b0:!b0?" open again (was "+a0+')':" goes from "+a0+" to "+b0))});
   if(z.forced&&(!av.f||av.f!==z.forced.to))l.push("structural correction (R9): "+z.forced.from+' → '+z.forced.to);
   const why=z.doubt&&!av.d?" [R12: axis not matching]":z.ord&&z.ord.reo&&!av.r?" [R11: cross-check in tension, "+fmt(CVW)+" points of lead for "+z.ord.reo.side+']':'';
   if(l.length||why)pas.push('- '+quand+' : '+(l.join(' ; ')||"no question changed")+why+(z.step===4?". Hypothesis at that point: "+typeOf(z.hi,z.lo):'')+'.');
   av=Object.assign(n,{f:z.forced?z.forced.to:null,d:!!z.doubt,r:!!(z.ord&&z.ord.reo)});return z};
  const at=cvT&&cvT.i>=CVS.length?cvT.at==null?st.order.length:Math.min(cvT.at,st.order.length):null, avantAxe={};
  for(let k=0;k<=st.order.length;k++){const cv=at!==null&&k>at,id=st.order[k-1];const z=voir(k,cv,k?"After "+sid(id):"After the warm-up");let zz=z;if(at===k)zz=voir(k,true,"After the cross-check");const su=st.order[k];if(su&&AXSC[su])avantAxe[su]=zz}
  poser(st);h.avantAxe=avantAxe;
  if(st.order.length){ln('');ln("**How the decisions unfolded, scene by scene**");ln('');ln("Recalculated by replaying the answers in the order of section 8.2. If the person changed an answer afterwards, the final answer is the one replayed.");ln('');if(pas.length)all(pas);else ln("_No question settled yet._")}}
 ln('');ln("### 10.3 Working hypothesis");ln('');
 if(main){ln("- **Hypothesis calculated by the engine: "+main+'** ('+P[main].slice(0,4).join(' > ')+')'+(sure?'':" ; the order remains open, alternative: "+alt+' ('+P[alt].slice(0,4).join(' > ')+')'));
  ln("- Neighbouring type: "+voisin+" ; shadow type: "+ombre+" ; inverse type: "+inverse+" (definitions in section 7).");}
 else ln("- No complete hypothesis yet: "+SUITE(missing(h)));
 if(h.forced)ln("- Attitude correction: the two functions had the same attitude; the engine kept "+h.forced.to+" rather than "+h.forced.from+'.');
 ln("- **Hypothesis kept by the person: "+(!retenu?"none":retenu+', '+ORIG[voy.origine]+(main?retenu===main?" ; same as the engine":" ; different from the engine, the portrait follows this choice":''))+'**.');
 if(st.pre)ln("- Type the person had indicated before the test: "+st.pre+'.');

 if(ref){const p=P[ref];ln("- Alternatives to examine for "+ref+" (section 1.2): neighbouring type "+typeOf(p[1],p[0])+" ; same primary, other secondary "+Object.keys(P).find(t=>t!==ref&&P[t][0]===p[0])+" ; same letters except J/P "+flipJP(ref)+" ; shadow type "+typeOf(p[4],p[5])+(main&&main!==ref?" ; and of course "+main+", the engine’s hypothesis":'')+'.');}
 if(main){
  const DU={SN:h.sn,FT:h.ft,ORD:h.ord};if(h.op)DU[h.op.name]=h.op;if(h.oj)DU[h.oj.name]=h.oj;
  const cnt=new Set(h.ev.map(e=>e.id)), contra=new Set(h.ev.filter(e=>{const x=DU[e.kind];return x&&x.win&&x.win!=='tie'&&(e.side===x.A||e.side===x.B)&&e.side!==x.win}).map(e=>e.id));
  const qs=Object.values(DU).filter(x=>x&&x.win&&x.win!=='tie'), short=qs.filter(x=>x.asked<=2).length, quick=qs.filter(x=>x.asked<=WIN).length;
  ln("- Convergence of the answers with one another: "+contra.size+" scene(s) with a minority choice out of "+cnt.size+" counted ; "+short+" question(s) out of "+qs.length+" settled in 2 scenes or fewer, "+quick+" in "+WIN+" scenes or fewer (the shortest possible without a lead from the warm-up) ; starting type "+(st.pre?(st.pre===main?"same as the calculated type":"different from the calculated type ("+st.pre+')'):"not indicated")+'.');
  if(contra.size===0&&qs.length&&quick===qs.length&&(!st.pre||st.pre===main))ln("- **Highly convergent answers**: this may reflect a clear preference, or a good knowledge of the model that makes it possible to recognize the options. The cross-check and open questions help tell them apart.");}
 {const {F,M}=stats();ln('');ln("### 10.4 Coverage: where each function was offered");ln('');
  const SWT={y:"That’s me",n:"Not me",d:"It depends"},ab=cvT?cvAB(cvT.t):[],ncv=cvT?Object.keys(cvT.a).length:0,axes=['x1','x2','x3','x4'].filter(id=>st.ans[id]);
  const face=f=>[...new Set(played.filter(p=>p.sc.st==='ord'&&p.sc.ch.some(c=>c.k===f)).flatMap(p=>p.sc.ch.map(c=>c.k)).filter(k=>k!==f))];
  ln("| Function | Warm-up | Typing scenes | Cross-check (as inferior) | Axis re-check | What remains to explore |");ln('|---|---|---|---|---|---|');
  FONCTIONS.forEach(f=>{const o=F[f]||{n:0,y:0},i=SW.findIndex(c=>c.k===f),cv=ab.includes(f)&&ncv,cy=cv?Object.values(cvT.a).filter(v=>v===(f===cvI.ic?'C':'A')).length:0,ax=axes.filter(id=>Object.keys(AXSC[id].o).some(k=>k.split('-').includes(f))),ay=ax.filter(id=>{const s=getScene(id);return st.ans[id].sel.some(j=>s.ch[j].k.slice(2).split('-').includes(f))}).length,fa=face(f);
   ln('| '+f+' | '+(i<0?"no sentence":wid(i)+' : '+(SWT[st.sw[i]]||"no answer"))+' | '+(o.n?"offered "+o.n+" time(s), chosen "+o.y+" time(s)":"never offered")+' | '+(cv?"offered "+ncv+" time(s), chosen "+cy+" time(s)":"not offered")+' | '+(ax.length?"in "+ax.length+" scene(s), axis chosen "+ay+" time(s)":"not offered")+' | '+
    (fa.length?"Compared with "+fa.join(', ')+" for first position. Positions 3 and 4 are not tested.":o.n?"Its attitude (i or e) was tested, not its position.":cv?"Seen only as a possible inferior: nothing about positions 1 to 3.":"Attitude, position and ease: everything remains to be explored.")+' |')});
  ln('');ln("These columns do not measure the same thing and do not add up: this is not a score per function. A warm-up sentence is a first impression, a scene compares two options, the cross-check tests only the fourth position.");ln('');
  const lettres=Object.entries(M);if(lettres.length)ln("Between families: "+lettres.map(([k,o])=>k+" chosen "+o.y+" time(s) out of "+o.n).join(' ; ')+'.');
  const non=FONCTIONS.filter(k=>!(F[k]&&F[k].n));if(non.length)ln("Never offered in their scenes: "+non.join(', ')+". This is not a zero score: no conclusion is possible.");
  ln('');ln("These numbers describe the answers given, not a level of development of the functions. A function or family set aside can always be re-examined (section 1.4).")}
 if(main){ln('');ln("### 10.5 Answers worth a closer look");ln('');
  ln("Labels defined in 1.5, relative to the hypothesis "+main+". They are neutral: none says that the hypothesis is wrong, and no incompatibility is assigned automatically.");ln('');
  const I=[],rg=n=>(n===1?"first":["second","third","fourth","fifth","sixth","seventh","eighth"][n-2])+" position";SW.forEach((c,i)=>{const v=st.sw[i];if(v!=='y'&&v!=='n')return;const isF=c.k.length===2,inL=isF?light.includes(c.k):heartM.includes(c.k),pos=P[main].findIndex(f=>isF?f===c.k:f[0]===c.k);
   if(v==='y'&&!inL)I.push('- '+wid(i)+' ('+c.k+"): “That’s me”. "+(isF?"**To explore**: "+c.k+" is in "+rg(pos+1)+", in the shadow. Recognizing oneself in it is not a contradiction.":"**Compatible**: the stack contains "+P[main][pos]+", in "+rg(pos+1)+'.'));
   if(v==='n'&&inL)I.push('- '+wid(i)+' ('+c.k+"): “Not me”. "+(isF&&pos>1?"**Compatible**: "+c.k+" is in "+rg(pos+1)+", a position in which we recognize ourselves less easily.":"**Needs context**: "+(isF?"core function":"core preference")+" not recognized in this sentence."))});
  const DU2={SN:h.sn,FT:h.ft,ORD:h.ord};if(h.op)DU2[h.op.name]=h.op;if(h.oj)DU2[h.oj.name]=h.oj;
  h.ev.forEach(e=>{const x=DU2[e.kind];if(!(x&&x.win&&x.win!=='tie'&&(e.side===x.A||e.side===x.B)&&e.side!==x.win))return;
   const pos=P[main].findIndex(f=>e.tok.length===2?f===e.tok:f[0]===e.tok), f=P[main][pos];
   I.push('- '+sid(e.id)+' ('+qid(e.id)+"): option coded "+e.tok+", against "+x.win+" kept for « "+KIND(e.kind)+' ». '+(e.kind==='ORD'?"**Order clue**: points to the neighbouring type.":pos<4?"**Needs context**: minority choice, compatible with "+f+" in "+rg(pos+1)+'.':"**To explore**: "+f+" is in "+rg(pos+1)+", in the shadow."))});
  if(I.length)all(I);else ln("_No particular answer to report._");}
 ln('');ln("### 10.6 Cross-check through the inferior function");ln('');
 if(!cvT)ln("_Not done._");
 else{const r=cvScore(cvT);
  ln("- Type tested: "+cvT.t+" (inferior "+cvI.ic+"), against its neighbouring type "+cvI.alt+" (inferior "+cvI.ia+').');
  ln("- Score: "+cvI.ic+' '+r.C+' – '+r.A+' '+cvI.ia+" ; by facet: "+['A','B','C'].map(f=>T(CVF[f])+' '+r.F[f][0]+'–'+r.F[f][1]).join(', ')+'.');
  ln("- Rule: supports the hypothesis if C ≥ 3 and C − A ≥ 2; tension if A ≥ 3 and A − C ≥ 2; inconclusive otherwise. Neutral answers do not count.");
  ln("- Verdict: "+(cvT.i<CVS.length?"in progress ("+cvT.i+' / '+CVS.length+" scenes)":({ok:"supports the hypothesis",tension:"tension: the inferior looks more like that of "+cvI.alt,open:"inconclusive"})[r.verdict])+". The cross-check alerts, it never changes the type on its own.");}

 ln('');ln("### 10.7 Effect of the re-check on the hypothesis");ln('');
 {const ce=ceState(h)||{};const r=cvT&&cvT.i>=CVS.length?cvScore(cvT):null;
  ln("- Cross-check: "+(r?({ok:"supports the hypothesis",tension:"tension with the reverse order",open:"no clear signal"})[r.verdict]+' ('+r.C+' – '+r.A+')':"not done"));
  ln("- Rules applied: R11 to R13 (section 10.1).");
  ln("- Reopening of the order: "+(ce.reo?"yes, "+fmt(CVW)+" points of lead given to "+ce.reo.side+" ; the answers already given are kept ; order scenes played since: "+(st.order.slice(cvT&&cvT.at!=null?cvT.at:st.order.length).filter(k=>ORDS.includes(k)).map(sid).join(', ')||"none")+" ; result: "+(h.hi||'?')+" first":"no"));
  const jx=['x1','x2','x3','x4'].filter(id=>st.ans[id]),aft=(id,fa)=>st.order.slice(st.order.indexOf(id)+1).filter(k=>(fa==='P'?[...FAMS.P,...ORIENT.S,...ORIENT.N,'cS','cN']:[...FAMS.J,...ORIENT.F,...ORIENT.T,'cF','cT']).includes(k));
  if(!jx.length)ln("- Axis re-check: not played (it is played only if the cross-check gives no clear signal).");
  else{ln("- Axis re-check:");jx.forEach(id=>{const fa=AXSC[id].f,z=(h.avantAxe||{})[id]||h,f=[z.hi,z.lo].find(k=>k&&(famille(k)==='p')===(fa==='P')),mine=f?axOf(f):'?',pk=st.ans[id].sel.map(j=>getScene(id).ch[j].k.slice(2)),ap=aft(id,fa);
   ln('  - '+sid(id)+' ('+qid(id)+', '+(fa==='P'?"perception":"decision")+"): axis expected at that point "+mine+' ; '+(!pk.length?"no usable answer. No effect, and nothing to infer against the hypothesis.":pk.length>1?"double answer. No effect, and nothing to infer against the hypothesis.":pk[0]===mine?"axis chosen "+pk[0]+", matching. No effect.":"axis chosen "+pk[0]+", not matching (chosen "+pk[0]+", expected "+mine+"). The question of this family is reopened (R12) ; scenes replayed afterwards: "+(ap.map(sid).join(', ')||"none so far")+'.'))})}
  if(jx.length)ln("- These answers are qualitative clues, outside the main score; they do not settle the primary/secondary order. The full sequence, with each reopening, is in 10.2.");}


 ln('');ln("### 10.8 The type kept, and its changes");ln('');
 ln("Type kept today: "+(retenu?'**'+retenu+'** ('+T(NOMS[retenu])+'), '+ORIG[voy.origine]:"none")+'.');
 if(voy.histoire.length){ln('');all(voy.histoire.map(x=>'- '+x.le+' : '+(x.t?x.t+', '+ORIG[x.o]:"type removed")))}

 ln('');ln('---');ln('');
 ln("**End of the original data ("+pid+").** Nothing above this line must be modified, nor appendix A below.");

 /* annexe A : le site, puis la banque de scènes */
 ln('');ln(R.site.trim());ln('');ln("### A.13 Complete bank of the test scenes, with their coding");ln('');
 ln("_All the possible scenes, including those the person did not see. Those they played are in 8.2._");ln('');
 ln("**The instruction given before answering**: for each scene, do not look for what you would do today, nor what you did last time. Ask yourself instead: usually, most often, what do I naturally go towards? Without effort, without anyone watching: not the self at work, nor the one expected of me. Not what I admire or would like to be, but what comes to me on its own. These are tendencies and preferences, never abilities. Keep this same frame of mind in your own questions.");ln('');
 const paires=Object.values(P).flatMap(x=>[[x[0],x[1]],[x[1],x[0]]]);
 Object.keys(SC).forEach(id=>{const x=SC[id];ln('- **'+qid(id)+' · '+T(x.title)+'** : '+T(x.text));x.ch.forEach(c=>ln('  - '+c.k+' : '+T(c.t)))});
 Object.keys(OSC).forEach(id=>{const x=OSC[id],v={};paires.forEach(p=>{const s=getScene(id,p);if(s&&s.ch)s.ch.forEach(c=>{v[c.k]=c.t})});ln('- **'+qid(id)+' · '+T(x.title)+'** : '+T(x.text));Object.keys(v).sort().forEach(k=>ln('  - '+k+' : '+T(v[k])))});
 Object.keys(AXSC).forEach(id=>{const x=AXSC[id];ln('- **'+qid(id)+' · '+T(x.title)+'** : '+T(x.text));Object.entries(x.o).forEach(([k,t])=>ln('  - '+k+' : '+T(t)))});
 CVS.forEach(x=>{ln('- **cv.'+x.id+' · '+T(x.title)+'** : '+T(x.text));Object.entries(x.o).forEach(([k,t])=>ln('  - '+k+' : '+T(t)))});

 /* 11 */
 ln('');ln("## 11. Exploration journal");ln('');
 ln("This section is open: the AIs, or the person, add new questions, free answers, observations and revised hypotheses here, without ever modifying sections 0 to 10 or appendix A. Each entry is added after the previous ones; a revised hypothesis does not delete the old one, it completes it.");
 ln('');ln("### Entry template");ln('');
 all(['```markdown',"### Entry J01 · YYYY-MM-DD · AI used · Mode: cross-check | exploration",
  "- Questions asked: J01-Q1 “…” ; J01-Q2 “…”","- Answers, word for word: J01-Q1 → “…” ; J01-Q2 → “…”",
  "- Observations, kept apart from their interpretation: … (citing the identifiers: W05, Q07.a, cv.c1.b, J01-Q2…)","- State of the hypotheses after this exchange:",'',"| Type considered | Status | What supports it | What weakens it | Distinctions already explored | Open questions |",'|---|---|---|---|---|---|',"| … | main hypothesis | … | … | … | … |","| … | plausible alternative | … | … | … | … |",'',
  "- Disagreements with previous entries or with the engine: … or “none”","- Errors spotted in the original file: … or “none”",
  "- Leads for next time: …",'```']);
 ln('');ln("### Keeping track of the hypotheses");ln('');
 all(["- Possible statuses: main hypothesis; plausible alternative; insufficiently explored; weakened by the answers; provisionally set aside; reopened.","- Stay qualitative: no confidence percentage, it would give an illusion of precision.","- A new AI picks up where the previous one stopped, without redoing the same distinctions for nothing. It remains free to dispute its conclusions, saying why.","- The old hypotheses and their reasons stay in the journal: we add, we do not erase."]);
 ln('');ln("### Entries");ln('');ln("_No entry yet._");
 if(cvAvant)st.cv=JSON.parse(cvAvant);
 return L.join('\n').replace(/\n{3,}/g,'\n\n')+'\n';
}
const FIN={'ouverte':'opened','ouvert':'opened','réponse donnée':'answer given','lue sans jouer':'read without playing','choisie sans hasard':'chosen on purpose','toutes les questions répondues':'all questions answered'},NOM={'Page':'Page','Conte':'Tale','Jeu confirmé : conversation':'Advanced game: conversation'},SEUL={'Contre-validation : première scène':'Cross-check: first scene','Contre-validation terminée':'Cross-check completed','Jeu débutant : partie terminée':'Beginner game: game completed','Jeu débutant : partie commencée':'Beginner game: game started','Jeu intermédiaire : partie terminée':'Intermediate game: game completed','Jeu intermédiaire : partie commencée':'Intermediate game: game started','Test : réponses effacées par la personne':'Test: answers erased by the person','Labyrinthe : fin des scènes, résultat affiché':'Maze: end of the scenes, result displayed','Labyrinthe : une réponse modifiée':'Maze: an answer changed','Échauffement : première phrase':'Warm-up: first sentence','Échauffement terminé':'Warm-up completed','Labyrinthe : première scène':'Maze: first scene','Type retenu modifié (détail en section 10.8)':'Type kept changed (detail in section 10.8)'};
export const journalEn=(q,T)=>{if(SEUL[q])return SEUL[q];let m=/^(Page|Conte|Jeu confirmé : conversation)(?: :)? « (.*) »,? (.*)$/.exec(q);if(m&&FIN[m[3]])return NOM[m[1]]+' “'+T(m[2])+'” '+FIN[m[3]];m=/^Fiche de fonction ouverte : (.*)$/.exec(q);if(m)return 'Function sheet opened: '+m[1];m=/^Laboratoire : (.*) observé$/.exec(q);return m?'Lab: '+m[1]+' observed':q};
