import re,json,random
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844})
    pg.route(re.compile(r'fonts\.(googleapis|gstatic)|zgo\.at'),lambda r:r.abort())
    pg.add_init_script("window.__ev=[];window.goatcounter={count:o=>window.__ev.push(o.path)};")
    pg.goto('file:///home/claude/mbti-toi-meme/index.html'); pg.wait_for_timeout(3500)
    pg.locator('.lch',has_text='EN').first.click(); pg.wait_for_timeout(200)
    pg.locator('.door').first.click(); pg.wait_for_timeout(300)
    for i in range(3):
        x=pg.locator('[data-a=cp][data-v="1"]:visible').all()
        if x: x[0].click(); pg.wait_for_timeout(200)
    st=json.load(open('/tmp/st_INFP.json')); st['door']=1
    pg.evaluate("([k,v])=>localStorage.setItem(k,v)",['mbti-toi-meme-v1',json.dumps(st)]); 
    print(pg.evaluate("window.__ev"))
    pg.reload(); pg.wait_for_timeout(3500)
    for a in ['rev']:
        pg.locator(f'[data-a={a}]:visible').first.click(); pg.wait_for_timeout(400)
    for d in pg.locator('details.vsh summary').all()[:2]: d.click(); pg.wait_for_timeout(200)
    pg.locator('[data-a=post]:visible').first.click(); pg.wait_for_timeout(300)
    print(pg.evaluate("window.__ev"))
    b.close()
