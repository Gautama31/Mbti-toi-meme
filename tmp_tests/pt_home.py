import re,sys
from playwright.sync_api import sync_playwright
L=sys.argv[1]; W=int(sys.argv[2])
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':W,'height':800},device_scale_factor=2)
    pg.route(re.compile(r'fonts\.(googleapis|gstatic)'),lambda r:r.abort())
    pg.goto('file:///home/claude/mbti-app/index.html'); pg.wait_for_timeout(600)
    pg.evaluate("()=>{try{localStorage.clear()}catch(e){}}"); pg.reload(); pg.wait_for_timeout(600)
    pg.locator('.lch[data-l="'+L+'"], .lch',has_text=({'ko':'한국어'}.get(L,L.upper()))).first.click(); pg.wait_for_timeout(600)
    print(pg.evaluate("()=>{const c=document.querySelector('.lchips');return [c.scrollWidth,c.clientWidth]}"))
    pg.screenshot(path=f'/tmp/h_{L}_{W}.png',full_page=True)
    print(pg.inner_text('body')[:900])
    b.close()
