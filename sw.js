// L'ancienne version du site gardait une copie hors connexion. Ce fichier la retire chez les personnes qui l'avaient, puis s'efface.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mbti-')).map(x=>caches.delete(x)))).then(()=>self.registration.unregister())));
