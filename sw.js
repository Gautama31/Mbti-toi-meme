// Mode hors connexion. Fichier fabriqué par src/horsligne.py à partir de src/js/sw.modele.txt : ne pas le modifier à la main.
// Avec du réseau, les pages viennent toujours d'internet, donc à jour. Sans réseau, ou s'il est trop lent, la copie du téléphone prend le relais.
const V='f35fd8505a',A='a416915d8d',LANGUES=["fr","en","es","it","pt","ru","zh","ko","ar"],PAGES=["","comprendre/conte/attitudes/","comprendre/conte/epilogue/","comprendre/conte/familles/","comprendre/conte/huit-fonctions/","comprendre/conte/","comprendre/conte/quatre-fonctions/","comprendre/fonctions/","comprendre/fondamentaux/","comprendre/","comprendre/inspirations/","comprendre/laboratoire/","comprendre/positions/","comprendre/quatre-lettres/","jeu/confirme/","jeu/debutant/","jeu/","jeu/intermediaire/","se-decouvrir/contre-validation/","se-decouvrir/","se-decouvrir/portrait/","se-decouvrir/test/","mon-voyage/"],COMMUN=["/assets/ailleurs.js?v=a416915d8d","/assets/auteur.js?v=a416915d8d","/assets/auto.js?v=a416915d8d","/assets/choix-type.js?v=a416915d8d","/assets/commun.js?v=a416915d8d","/assets/compteur.js?v=a416915d8d","/assets/confirme.js?v=a416915d8d","/assets/conte.js?v=a416915d8d","/assets/contre.js?v=a416915d8d","/assets/debutant.js?v=a416915d8d","/assets/dossier-page.js?v=a416915d8d","/assets/ecrire.js?v=a416915d8d","/assets/etats.js?v=a416915d8d","/assets/exemple.js?v=a416915d8d","/assets/horsligne.js?v=a416915d8d","/assets/installer.js?v=a416915d8d","/assets/intermediaire.js?v=a416915d8d","/assets/labo.js?v=a416915d8d","/assets/labyrinthe.js?v=a416915d8d","/assets/langue.js?v=a416915d8d","/assets/moteur.js?v=a416915d8d","/assets/noms.js?v=a416915d8d","/assets/objets.js?v=a416915d8d","/assets/portrait.js?v=a416915d8d","/assets/regles.js?v=a416915d8d","/assets/signes-ui.js?v=a416915d8d","/assets/signes.js?v=a416915d8d","/assets/style.css?v=a416915d8d","/assets/test.js?v=a416915d8d","/assets/transfert.js?v=a416915d8d","/assets/travail.js?v=a416915d8d","/assets/types-ui.js?v=a416915d8d","/assets/voyage.js?v=a416915d8d","/icons/icon-180.png","/icons/icon-192.png","/icons/icon-32.png","/icons/icon-512.png","/fonts/nunito-cyrillic.woff2","/fonts/nunito-latin-ext.woff2","/fonts/nunito-latin.woff2"],ATTENTE=4000;
const racine=l=>l==='fr'?'/':'/'+l+'/',nom=l=>'mtm-'+l+'-'+V;
const pages=l=>PAGES.map(p=>racine(l)+p);
// Les pages en dernier : une copie interrompue n'a jamais une page sans ses scripts.
const liste=l=>[...COMMUN,racine(l)+'manifest.webmanifest',...(l==='fr'?['/assets/dossier.js?v='+A,'/assets/dossier-donnees.json?v='+A,'/assets/dossier-site.md?v='+A]:['/assets/langue-'+l+'.js?v='+A,'/assets/dossier-en.js?v='+A,'/assets/dossier-donnees-'+l+'.json?v='+A,'/assets/dossier-site-'+l+'.md?v='+A]),...pages(l)];
const CHEMINS=new Set(LANGUES.flatMap(pages)),FICHIERS=new Set(LANGUES.flatMap(liste).filter(x=>!CHEMINS.has(x)).map(x=>x.split('?')[0]));
const enCours={};
/** Garde toute une langue. L'ancienne copie n'est retirée qu'une fois la nouvelle complète. */
function garder(l){
  if(!LANGUES.includes(l))return Promise.resolve(false);
  return enCours[l]=enCours[l]||(async()=>{
    const c=await caches.open(nom(l));
    if(!await c.match('/complet')){
      const u=liste(l);
      while(u.length)await Promise.all(u.splice(0,6).map(async x=>{
        if(await c.match(x))return;
        const r=await fetch(x,{cache:x.includes('?v=')?'default':'no-cache'});
        if(!r.ok)throw new Error(r.status+' '+x);
        // Une page plus récente que ce fichier demanderait des scripts absents de la copie : on réessaiera à la prochaine visite.
        if(CHEMINS.has(x)&&!(await r.clone().text()).includes('?v='+A))throw new Error('version '+x);
        await c.put(x,r);
      }));
      await c.put('/complet',new Response('1'));
    }
    for(const k of await caches.keys())if(k.startsWith('mtm-'+l+'-')&&k!==nom(l))await caches.delete(k);
    return true;
  })().finally(()=>{delete enCours[l]});
}
/** Cherche dans la copie : d'abord une copie complète, la plus récente en premier. */
async function chercher(x){
  const t=[];
  for(const k of await caches.keys())if(k.startsWith('mtm-')){
    const c=await caches.open(k),r=await c.match(x,{ignoreVary:true});
    if(r)t.push([(await c.match('/complet')?2:0)+(k.endsWith('-'+V)?1:0),r]);
  }
  const r=t.sort((a,b)=>b[0]-a[0]).map(z=>z[1])[0];if(!r)return;
  // Le contenu est lu en entier avant d'être donné à la page : servi au fil de l'eau, Chrome abandonne parfois un script (vu une fois sur 750).
  const h=new Headers(r.headers);h.delete('content-encoding');h.delete('content-length');
  return new Response(await r.arrayBuffer(),{status:200,headers:h});
}
const MOTS={"fr":["Pas de connexion","Cette page n’est pas encore enregistrée sur ton appareil. Ouvre-la une fois avec internet, et elle marchera ensuite partout.","Retour"],"en":["No connection","This page is not saved on your device yet. Open it once with internet, and it will then work anywhere.","Back"],"es":["Sin conexión","Esta página aún no está guardada en tu dispositivo. Ábrela una vez con internet y después funcionará en todas partes.","Volver"],"it":["Nessuna connessione","Questa pagina non è ancora salvata sul tuo dispositivo. Aprila una volta con internet e poi funzionerà ovunque.","Indietro"],"pt":["Sem conexão","Esta página ainda não está salva no seu aparelho. Abra-a uma vez com internet e depois ela funcionará em qualquer lugar.","Voltar"],"ru":["Нет соединения","Эта страница ещё не сохранена на твоём устройстве. Открой её один раз с интернетом, и потом она будет работать везде.","Назад"],"zh":["没有网络","这个页面还没有保存到你的设备上。联网打开一次，之后在哪里都能用。","返回"],"ko":["연결 없음","이 페이지는 아직 기기에 저장되지 않았어요. 인터넷에 연결해 한 번 열면 그다음부터 어디서나 쓸 수 있어요.","돌아가기"],"ar":["لا يوجد اتصال","لم تُحفظ هذه الصفحة على جهازك بعد. افتحها مرة واحدة مع الإنترنت، وستعمل بعدها في كل مكان.","رجوع"]};
function absente(p){
  const l=LANGUES.find(x=>x!=='fr'&&p.startsWith('/'+x+'/'))||'fr',m=MOTS[l];
  return new Response('<!DOCTYPE html><html lang="'+l+'"'+(l==='ar'?' dir="rtl"':'')+'><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+m[0]+'</title><body style="margin:0;padding:48px 24px;background:#F5EFE4;color:#2A2A2A;font:18px/1.5 system-ui,sans-serif"><h1>'+m[0]+'</h1><p>'+m[1]+'</p><p><a style="color:#5A4390;font-weight:700" href="javascript:history.back()">'+m[2]+'</a></p>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}});
}
/** Le réseau d'abord ; la copie s'il échoue ou s'il met plus de quatre secondes. */
function reseauPuisCopie(req,x,sinon){
  const copie=chercher(x),net=fetch(req);
  return new Promise((oui,non)=>{
    const t=setTimeout(()=>copie.then(c=>c&&oui(c)),ATTENTE);
    net.then(async r=>{clearTimeout(t);oui(r.status>=500&&await copie||r)},async e=>{clearTimeout(t);const c=await copie;c?oui(c):sinon?oui(sinon()):non(e)});
  });
}
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const k=await caches.keys();
  await Promise.all(k.filter(x=>x.startsWith('mbti-')).map(x=>caches.delete(x))); // copie de la toute première version du site
  await self.clients.claim();
  // Les langues déjà gardées sont mises à jour ; en cas d'échec, l'ancienne copie reste.
  await Promise.all(LANGUES.filter(l=>k.some(x=>x.startsWith('mtm-'+l+'-'))).map(l=>garder(l).catch(()=>{})));
})()));
self.addEventListener('message',e=>{if(!e.data||!e.data.garder)return;const p=garder(e.data.garder).catch(()=>false);e.waitUntil(p.then(r=>e.ports[0]&&e.ports[0].postMessage(r)))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==self.location.origin)return;
  const p=u.pathname.replace(/index\.html$/,'');
  if(CHEMINS.has(p)){if(r.mode==='navigate')e.respondWith(reseauPuisCopie(r,p,()=>absente(p)));return}
  if(!FICHIERS.has(p))return;
  if(u.search.startsWith('?v='))e.respondWith(chercher(p+u.search).then(c=>c||fetch(r)));
  else e.respondWith(reseauPuisCopie(r,p));
});
