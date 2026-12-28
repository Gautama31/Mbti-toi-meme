import re,json,sys
from playwright.sync_api import sync_playwright
L=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844})
    pg.route(re.compile(r'fonts\.(googleapis|gstatic)|goatcounter|zgo'),lambda r:r.abort())
    pg.goto('file:///home/claude/mbti-app/index.html'); pg.wait_for_timeout(400)
    tot=set()
    for T in ['INFP']:
        st=json.load(open('/tmp/st_INFP.json')); st['lang']=L; st['door']=1
        pg.evaluate("([k,v])=>localStorage.setItem(k,v)",['mbti-toi-meme-v1',json.dumps(st)]); pg.reload(); pg.wait_for_timeout(700)
        for a in ['rev','carnet','more','cvgo','pre','post','inst','dos']:
            for x in pg.locator(f'[data-a={a}]:visible').all()[:1]:
                try: x.click(timeout=500); pg.wait_for_timeout(300)
                except: pass
            for d in pg.locator('details:not([open]) summary:visible').all():
                try: d.click(timeout=200)
                except: pass
            for x in pg.locator('[data-a=close]:visible, [data-a=back]:visible').all()[:1]:
                try: x.click(timeout=300)
                except: pass
    print(pg.evaluate("()=>[...window.__miss]"))
    b.close()
