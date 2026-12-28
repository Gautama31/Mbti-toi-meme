import re,json,sys
from playwright.sync_api import sync_playwright
L=sys.argv[1] if len(sys.argv)>1 else 'fr'
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    pg.route(re.compile(r'fonts\.(googleapis|gstatic)'),lambda r:r.abort())
    pg.goto('file:///home/claude/mbti-app/index.html'); pg.wait_for_timeout(400)
    pg.evaluate("([k,v])=>localStorage.setItem(k,v)",['mbti-toi-meme-v1',json.dumps({'lang':L,'door':1,'v':'ex'})]); pg.reload(); pg.wait_for_timeout(700)
    pg.locator('[data-a=vis][data-v=Fi]').first.click(); pg.wait_for_timeout(300)
    el=pg.locator('h2',has_text=re.compile('quatre visages|four faces|四|얼굴|vários|cuatro|четыре|quattro|أربعة|rostos')).first
    y=el.evaluate('e=>e.getBoundingClientRect().top+scrollY')
    pg.set_viewport_size({'width':390,'height':1700}); pg.evaluate(f'scrollTo(0,{y-20})'); pg.wait_for_timeout(200)
    pg.screenshot(path=f'/tmp/vis_{L}.png')
    print(L,pg.evaluate("[...window.__miss]"))
    b.close()
