from playwright.sync_api import sync_playwright
B='http://localhost:8765'
with sync_playwright() as p:
  b=p.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':800});pg=ctx.new_page();errs=[]
  pg.on('pageerror',lambda e:errs.append(str(e)))
  def st(u):
    pg.goto(B+u);pg.wait_for_timeout(1200);return (u,'->',pg.url.replace(B,''),pg.evaluate('document.documentElement.lang'),pg.title()[:40])
  print(st('/en/'))
  pg.click('[data-a=lng][data-v=es]');pg.wait_for_timeout(500);print('chip es',pg.url.replace(B,''))
  print(st('/'))
  print(st('/?lang=ko'))
  pg.click('[data-a=lng][data-v=fr]');pg.wait_for_timeout(500);print('chip fr',pg.url.replace(B,''))
  print(st('/ar/'))
  print('gamelink',pg.evaluate("[...document.querySelectorAll('a[data-g=jeu]')].map(a=>a.getAttribute('href'))"))
  print(st('/jeu/ko/'))
  print('back',pg.evaluate("document.querySelector('a[href^=\"/\"]').getAttribute('href')"))
  pg.click('[data-a=lang][data-v=it]');pg.wait_for_timeout(400);print('jeu chip it',pg.url.replace(B,''),pg.title())
  print(st('/jeu/?lang=ru'))
  print(st('/jeu/'))
  pg.click('[data-a=lang][data-v=fr]');pg.wait_for_timeout(400);print('jeu chip fr',pg.url.replace(B,''))
  print('errs',errs)
