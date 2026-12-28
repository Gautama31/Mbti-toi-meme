import sys,json
from playwright.sync_api import sync_playwright
fr=json.load(open('/home/claude/jeu/i18n_fr.json'))
frs=[v for v in fr['ui'].values() if len(v)>12]+[x for k in fr['conv'] for x in fr['conv'][k]['m'] if len(x)>25]
with sync_playwright() as p:
  b=p.chromium.launch()
  for L in sys.argv[1].split(','):
    pg=b.new_page(viewport={'width':380,'height':800});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/jeu/index.html?lang='+L)
    pg.evaluate("localStorage.setItem('mtm-jeu-admin','1')");pg.reload()
    alltxt=''
    for T in ['INFJ','ESTP','ENFP']:
      pg.click('[data-a=home]') if pg.query_selector('[data-a=home]') else None
      pg.click(f'[data-a=who][data-v={T}]')
      for i in range(40):
        if pg.query_selector('[data-a=guess]'):break
        pg.mouse.click(190,400);pg.wait_for_timeout(150)
      g=pg.query_selector_all('[data-a=guess]:not([disabled])')
      wrong=[x for x in g if x.get_attribute('data-v')!=T][0];wrong.click();pg.wait_for_timeout(200)
      pg.click('[data-a=reveal]');pg.wait_for_timeout(300)
      alltxt+=pg.inner_text('body')
      if T=='INFJ':pg.screenshot(path=f'/tmp/jeu_{L}.png',full_page=True)
    pg.click('[data-a=home]');alltxt+=pg.inner_text('body')
    left=[s for s in frs if s in alltxt] if L!='fr' else []
    print(L,'errs',errs,'frLeft',left[:3],'dir',pg.evaluate('document.documentElement.dir'))
