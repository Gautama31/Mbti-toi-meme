// Règles du modèle : une seule logique, indépendante de la langue, pour tout le site.
export const FONCTIONS=['Ne','Ni','Se','Si','Fe','Fi','Te','Ti'];
export const TYPES=['INFJ','INFP','ENFJ','ENFP','INTJ','INTP','ENTJ','ENTP','ISFJ','ISTJ','ESFJ','ESTJ','ISFP','ISTP','ESFP','ESTP'];
const AUTRE={S:'N',N:'S',F:'T',T:'F'};
export const attitudeInverse=f=>f[0]+(f[1]==='e'?'i':'e');
export const opposee=f=>AUTRE[f[0]]+(f[1]==='e'?'i':'e');
export const famille=f=>'SN'.includes(f[0])?'p':'j';
/** Les deux secondaires possibles pour une primaire : autre famille, autre attitude. */
export const secondaires=f=>(famille(f)==='p'?['F','T']:['N','S']).map(m=>m+(f[1]==='e'?'i':'e'));
/** Les huit fonctions dans l'ordre : quatre de lumière, puis leurs reflets d'ombre. */
export function pileDe(f1,f2){const l=[f1,f2,opposee(f2),opposee(f1)];return l.concat(l.map(attitudeInverse))}
export function typeDe(f1,f2){
  const p=famille(f1)==='p'?f1:f2,j=p===f1?f2:f1;
  return (f1[1]==='e'?'E':'I')+p[0]+j[0]+(j[1]==='e'?'J':'P');
}
const PAR_TYPE=Object.fromEntries(FONCTIONS.flatMap(a=>secondaires(a).map(b=>[typeDe(a,b),pileDe(a,b)])));
export const pile=t=>PAR_TYPE[t];
export const estType=t=>Object.hasOwn(PAR_TYPE,t);
export const jumeau=t=>{const p=pile(t);return typeDe(p[0],secondaires(p[0]).find(f=>f!==p[1]))};
export const inverse=t=>{const p=pile(t);return typeDe(p[3],p[2])};
export const ombre=t=>{const p=pile(t);return typeDe(p[4],p[5])};
/** Les types qui ont les mêmes quatre fonctions de lumière, dans un autre ordre. */
export const memes=t=>{const c=pile(t).slice(0,4);return TYPES.filter(x=>x!==t&&pile(x).slice(0,4).every(f=>c.includes(f)))};
export const typesAvec=(f,rang)=>TYPES.filter(t=>pile(t)[rang]===f);
