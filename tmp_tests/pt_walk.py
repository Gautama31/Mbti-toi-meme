import json,re,sys
from playwright.sync_api import sync_playwright
L=sys.argv[1] if len(sys.argv)>1 else 'pt'
FRW=re.compile(r"\b(tu|ton|tes|les|des|une|est|avec|dans|qui|cette|mais|pas|sur|vers|chez|leur|elle|il|ce|je|et)\b",re.I)
texts={}
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    pg.route(re.compile(r'fonts\.(googleapis|gstatic)'),lambda r:r.abort())
    pg.goto('file:///home/claude/mbti-app/index.html'); pg.wait_for_timeout(600)
    def shot(name,st=None):
        if st is not None:
            pg.evaluate("([k,v])=>localStorage.setItem(k,v)",['mbti-toi-meme-v1',json.dumps(st)]); pg.reload(); pg.wait_for_timeout(800)
        pg.screenshot(path=f'/tmp/{L}_{name}.png',full_page=True)
        texts[name]=pg.inner_text('body')
    st0={'lang':L}
    shot('home',st0)
    # the reveal/portrait of INFP
    st=json.load(open('/tmp/st_INFP.json')); st['lang']=L; st['door']=1
    shot('rev',st)
    r=pg.locator('button[data-a=rev]')
    if r.count(): r.first.click(); pg.wait_for_timeout(600)
    for d in pg.locator('details').all():
        try: d.locator('summary').first.click(timeout=500)
        except Exception: pass
    pg.wait_for_timeout(300); shot('portrait')
    # tabs: tale & 8 fonctions
    for i,tab in enumerate(pg.locator('.tabs button, nav button').all()[:3]):
        try: tab.click(timeout=800); pg.wait_for_timeout(500); shot(f'tab{i}')
        except Exception as e: pass
    b.close()
for k,t in texts.items():
    for line in t.split('\n'):
        if len(FRW.findall(line))>=2: print(k,'|',line[:140])
