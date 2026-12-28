import re,sys,random,json
from playwright.sync_api import sync_playwright
L=sys.argv[1]
SKIP={'lng','reset','dlsave','share','cp','doscp','postcp','devtap','dos','instx','close'}
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844})
    pg.route(re.compile(r'fonts\.(googleapis|gstatic)|goatcounter|zgo'),lambda r:r.abort())
    pg.goto('file:///home/claude/mbti-app/index.html'); pg.wait_for_timeout(500)
    pg.evaluate("()=>{try{localStorage.clear()}catch(e){}}"); pg.reload(); pg.wait_for_timeout(500)
    pg.locator('.lch[data-l="'+L+'"], .lch',has_text=({'ko':'한국어'}.get(L,L.upper()))).first.click(); pg.wait_for_timeout(300)
    random.seed(int(sys.argv[2]) if len(sys.argv)>2 else 1)
    visited=set()
    for i in range(400):
        bs=[x for x in pg.locator('button:visible, [data-a]:visible').all()]
        c=[]
        for x in bs:
            try: a=x.get_attribute('data-a',timeout=200) or ''
            except: continue
            if a and a not in SKIP: c.append((a,x))
        if not c: break
        a,x=random.choice(c); visited.add(a)
        try: x.click(timeout=600); pg.wait_for_timeout(120)
        except: pass
        for d in pg.locator('details:not([open]) summary:visible').all()[:3]:
            try: d.click(timeout=200)
            except: pass
    m=pg.evaluate("()=>[...window.__miss]")
    print(L,'visited',sorted(visited))
    json.dump(m,open(f'/tmp/miss_{L}.json','w'),ensure_ascii=False)
    print('miss',len(m))
    b.close()
