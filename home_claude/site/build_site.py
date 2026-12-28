import shutil,os,json,re,time
src='/home/claude/mbti-app/index.html'; out='/home/claude/mbti-toi-meme'
h=open(src,encoding='utf-8').read()
assert h.count('/*__SITE__*/false')==1
h=h.replace('/*__SITE__*/false','true')
head='''<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#5A4390">
<link rel="icon" type="image/png" sizes="32x32" href="icons/icon-32.png">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="MBTI Toi-même">
<meta name="description" content="Découvre ton type MBTI par les fonctions cognitives de Jung : un conte illustré, un labyrinthe de scènes et un portrait détaillé, en 7 langues.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://mbtitoimeme.com/">
<meta property="og:title" content="MBTI Toi-même">
<meta property="og:description" content="Découvre ton type par les 8 fonctions cognitives de Jung : un conte illustré, des scènes et ton portrait détaillé, en 7 langues.">
<meta property="og:image" content="https://mbtitoimeme.com/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="fr_FR">
<meta name="twitter:card" content="summary_large_image">
'''
h=h.replace('<title>MBTI Toi-même</title>','<title>MBTI Toi-même</title>\n'+head,1)

GC='<script data-goatcounter="https://gautama31.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>'
assert h.count('</body>')==1
h=h.replace('</body>',GC+'\n</body>')
# --- Référencement (site uniquement) ---
T0="TITLES={fr:'MBTI Toi-même',en:'MBTI Yourself',es:'MBTI Tú mismo',ru:'MBTI: узнай себя',zh:'MBTI 认识自己',ar:'MBTI بنفسك'}"
assert h.count(T0)==1
h=h.replace(T0,"TITLES={fr:'MBTI Toi-même · Test MBTI gratuit par les fonctions cognitives de Jung',en:'MBTI Yourself · Free MBTI test based on Jung’s cognitive functions',es:'MBTI Tú mismo · Test MBTI gratis por las funciones cognitivas de Jung',it:'MBTI Te stesso · Test MBTI gratuito sulle funzioni cognitive di Jung',pt:'MBTI Você mesmo · Teste MBTI gratuito pelas funções cognitivas de Jung',ko:'MBTI 나 자신 · 융의 인지 기능으로 보는 무료 MBTI 테스트',ru:'MBTI: узнай себя · бесплатный тест MBTI по когнитивным функциям Юнга',zh:'MBTI 认识自己 · 基于荣格认知功能的免费 MBTI 测试',ar:'MBTI بنفسك · اختبار MBTI مجاني بالوظائف المعرفية ليونغ'}")
h=h.replace('<title>MBTI Toi-même</title>','<title>MBTI Toi-même · Test MBTI gratuit par les fonctions cognitives de Jung</title>',1)
seohead='''<link rel="canonical" href="https://mbtitoimeme.com/">
<meta name="keywords" content="MBTI, test MBTI, test MBTI gratuit, test de personnalité, 16 types de personnalité, fonctions cognitives, fonctions cognitives de Jung, Carl Jung, types psychologiques, Myers-Briggs, INFJ, INTJ, INFP, INTP, ENFJ, ENTJ, ENFP, ENTP, ISFJ, ISTJ, ISFP, ISTP, ESFJ, ESTJ, ESFP, ESTP, Ni, Ne, Si, Se, Ti, Te, Fi, Fe, connaissance de soi, développement personnel">
<meta name="robots" content="index, follow, max-image-preview:large">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebApplication","name":"MBTI Toi-même","alternateName":["MBTI Yourself","MBTI Tú mismo","MBTI Te stesso","MBTI Você mesmo","MBTI 나 자신"],"url":"https://mbtitoimeme.com/","image":"https://mbtitoimeme.com/og.png","description":"Test MBTI gratuit fondé sur les huit fonctions cognitives de Carl Jung : un conte illustré pour comprendre le modèle, un parcours de scènes pour trouver ta fonction primaire et ta fonction secondaire, puis un portrait détaillé de ton type parmi les 16 types de personnalité.","applicationCategory":"EducationalApplication","operatingSystem":"Web, Android, iOS","inLanguage":["fr","en","es","it","pt","ru","zh","ko","ar"],"isAccessibleForFree":true,"offers":{"@type":"Offer","price":"0","priceCurrency":"EUR"}}</script>
'''
h=h.replace('<meta name="description"',seohead+'<meta name="description"',1)
L0='<div id="app"><div class="pad"><p class="k">Chargement…</p></div></div>'
assert h.count(L0)==1
static='''<div id="app"><div class="pad" style="padding:24px 20px">
<h1 style="font-size:28px;margin:0 0 12px">MBTI Toi-même : découvre ton type par les fonctions cognitives de Jung</h1>
<p>MBTI Toi-même est un test MBTI gratuit et sans inscription, construit sur les huit fonctions cognitives décrites par Carl Jung : l’intuition introvertie (Ni) et extravertie (Ne), la sensation introvertie (Si) et extravertie (Se), la pensée introvertie (Ti) et extravertie (Te), le sentiment introverti (Fi) et extraverti (Fe).</p>
<h2 style="font-size:20px">Comment ça marche ?</h2>
<p>Un conte illustré présente les fonctions cognitives et leur logique. Ensuite, un échauffement de seize phrases et un parcours de scènes de la vie courante cherchent ta fonction primaire et ta fonction secondaire, le duo qui définit ton type parmi les 16 types de personnalité du MBTI (Myers-Briggs) : INFJ, INFP, INTJ, INTP, ENFJ, ENFP, ENTJ, ENTP, ISFJ, ISFP, ISTJ, ISTP, ESFJ, ESFP, ESTJ, ESTP.</p>
<h2 style="font-size:20px">Ce que tu obtiens</h2>
<p>Un portrait détaillé de ton type : tes quatre fonctions de lumière, le rôle de chacune, tes forces, tes zones d’ombre et des pistes de développement personnel. Tu peux aussi récupérer un dossier complet à partager avec ton IA pour approfondir.</p>
<p>Disponible en français, anglais, espagnol, italien, russe, chinois et arabe. Fonctionne sur téléphone et ordinateur, et s’installe comme une application.</p>
<p class="k">Chargement de l’application…</p>
</div></div>'''
h=h.replace(L0,static)

open(out+'/index.html','w',encoding='utf-8').write(h)
os.makedirs(out+'/icons',exist_ok=True)
for f in os.listdir('/home/claude/site/icons'): shutil.copy('/home/claude/site/icons/'+f,out+'/icons/'+f)
man={"name":"MBTI Toi-même","short_name":"MBTI Toi-même","description":"Découvre ton type MBTI par les fonctions cognitives de Jung.","start_url":"./","scope":"./","display":"standalone","background_color":"#F5EFE4","theme_color":"#5A4390","lang":"fr",
 "icons":[{"src":"icons/icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},{"src":"icons/icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"},{"src":"icons/icon-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]}
open(out+'/robots.txt','w').write('User-agent: *\nAllow: /\nSitemap: https://mbtitoimeme.com/sitemap.xml\n')
open(out+'/sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>https://mbtitoimeme.com/</loc><lastmod>'+time.strftime('%Y-%m-%d')+'</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>\n</urlset>\n')
open(out+'/manifest.webmanifest','w',encoding='utf-8').write(json.dumps(man,ensure_ascii=False,indent=1))
ver=time.strftime('%Y%m%d%H%M')
sw='''// Garde l'app disponible hors connexion. Réseau d'abord, copie locale en secours.
const C='mbti-'+'%s';
const CORE=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin)return;
 e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):undefined))))});
''' % ver
open(out+'/sw.js','w',encoding='utf-8').write(sw)
print('ok',len(h))
exec(open('/home/claude/site/langpages.py').read())
