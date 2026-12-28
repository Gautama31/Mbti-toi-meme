import re,json,sys
from playwright.sync_api import sync_playwright
L=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route(re.compile(r'fonts\.(googleapis|gstatic)'),lambda r:r.abort())
    pg.goto('file:///home/claude/mbti-app/index.html'); pg.wait_for_timeout(400)
    st=json.load(open('/tmp/st_INFP.json')); st['lang']=L; st['door']=1; st['v']='ex'
    pg.evaluate("([k,v])=>localStorage.setItem(k,v)",['mbti-toi-meme-v1',json.dumps(st)]); pg.reload(); pg.wait_for_timeout(700)
    pg.locator('[data-a=frz]').click(); pg.wait_for_timeout(200)
    print(pg.evaluate("[...window.__miss]"))
    pg.locator('[data-a=frzgo]').click(); pg.wait_for_timeout(400)
    print(pg.locator('.door').count(), pg.evaluate("JSON.parse(localStorage.getItem('mbti-toi-meme-v1')).order.length"), errs)
    b.close()
