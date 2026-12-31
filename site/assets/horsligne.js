// Demande au téléphone de garder une copie du site dans la langue de la page, pour l'utiliser sans réseau (voir sw.js).
const pret=[];let fait=false;
/** Appelle f dès que la copie est complète. */
export const quandPret=f=>fait?f():pret.push(f);
const dedans=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const S=navigator.serviceWorker;
async function demander(){
  if(fait||!S.controller&&!(await S.ready))return;
  const w=S.controller||(await S.ready).active,c=new MessageChannel();
  c.port1.onmessage=e=>{if(e.data===true&&!fait){fait=true;pret.splice(0).forEach(f=>f())}};
  w.postMessage({garder:document.documentElement.lang},[c.port2]);
}
async function lancer(){
  try{await S.register('/sw.js');S.addEventListener('controllerchange',demander);addEventListener('online',demander);await demander();
    if(dedans()&&navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
}
// Avec l'économiseur de données, la copie ne se fait que dans l'application installée.
if(S&&(dedans()||!(navigator.connection&&navigator.connection.saveData)))document.readyState==='complete'?lancer():addEventListener('load',lancer);
