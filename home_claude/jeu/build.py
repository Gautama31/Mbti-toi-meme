import json,glob
t=open('/home/claude/jeu/tpl2.html').read()
G={}
for f in sorted(glob.glob('/home/claude/jeu/i18n_*.json')):
    L=f.split('_')[-1][:-5]; G[L]=json.load(open(f))
t=t.replace('/*CONVS*/',open('/home/claude/jeu/convs.js').read()).replace('/*G*/',json.dumps(G,ensure_ascii=False))
t=t.replace('<meta name="robots" content="noindex, nofollow">','<meta name="description" content="Un jeu MBTI : des conversations SMS caricaturales, un personnage typé, à toi de deviner son type.">')
t=t.replace('</head>','''<meta property="og:type" content="website">
<meta property="og:site_name" content="MBTI Toi-même">
<meta property="og:title" content="Devine le type ! Le jeu de MBTI Toi-même">
<meta property="og:description" content="Une conversation SMS défile. Un seul personnage est typé : sauras-tu le démasquer ?">
<meta property="og:url" content="https://mbtitoimeme.com/jeu/">
<meta property="og:image" content="https://mbtitoimeme.com/jeu/og-jeu.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="fr_FR">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://mbtitoimeme.com/jeu/og-jeu.png">
<link rel="canonical" href="https://mbtitoimeme.com/jeu/">
'''+'<script data-goatcounter="https://gautama31.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>\n</head>')
open('/home/claude/jeu/index.html','w').write(t)
print(list(G))
