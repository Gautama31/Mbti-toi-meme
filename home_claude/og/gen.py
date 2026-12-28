import json,sys
sys.path.insert(0,'/home/claude/og');from data import *
from playwright.sync_api import sync_playwright
FF={'ru':"'Inter'",'zh':"'Noto Sans CJK SC'",'ko':"'Noto Sans CJK KR'",'ar':"'NSA'"}
FACE="@font-face{font-family:NSA;font-weight:400;src:url(noto-sans-arabic-arabic-400-normal.woff2)}@font-face{font-family:NSA;font-weight:600;src:url(noto-sans-arabic-arabic-600-normal.woff2)}@font-face{font-family:NSA;font-weight:700;src:url(noto-sans-arabic-arabic-700-normal.woff2)}"
def esc(x):return x.replace('&','&amp;').replace('<','&lt;')
def app(L):
    t,sub,tag=APP[L];rtl=L=='ar';f=FF.get(L,"'Poppins'")
    return f"""<html dir="{'rtl' if rtl else 'ltr'}"><style>{FACE}*{{margin:0}}body{{width:1200px;height:630px;background:url({'bg_rtl' if rtl else 'bg'}.png);font-family:{f},'Poppins';position:relative}}
.b{{position:absolute;top:110px;{'right' if rtl else 'left'}:72px;width:700px}}h1{{font-size:86px;line-height:1.1;color:#2A223A;font-weight:700;white-space:nowrap}}
.s{{font-size:38px;line-height:54px;color:#4A3D6B;margin-top:26px}}.t{{font-size:28px;color:#5A43 90;margin-top:34px;color:#5A4390}}</style>
<div class="b"><h1>{esc(t)}</h1><div class="s">{'<br>'.join(map(esc,sub))}</div><div class="t">{esc(tag)}</div></div></html>"""
def game(L):
    tag,title,pitch,foot,mid=GAME[L];rtl=L=='ar';f=FF.get(L,"'Poppins'")
    G=json.load(open(f'/home/claude/jeu/i18n_{L}.json'));m=G['conv']['infj1']['m'];nm=G.get('names',{})
    hugo=nm.get('Hugo','Hugo');sam=nm.get('Samir','Samir');ttl=G['conv']['infj1']['title']
    side='right' if rtl else 'left';oth='left' if rtl else 'right'
    return f"""<html dir="{'rtl' if rtl else 'ltr'}"><style>{FACE}*{{margin:0;box-sizing:border-box}}body{{word-break:{'keep-all' if L=='ko' else 'normal'};width:1200px;height:630px;overflow:hidden;font-family:{f},'Poppins';background:linear-gradient(180deg,#F4EFF9,#E4DAF1);position:relative}}
.l{{position:absolute;{side}:76px;top:92px;width:610px}}.tag{{display:inline-block;background:#9B461C;color:#fff;font-weight:600;font-size:22px;padding:6px 18px;border-radius:999px;margin-bottom:22px}}
h1{{font-size:{80 if L in ('ru','pt','it','es') else 86}px;line-height:1.08;color:#251E33;font-weight:700}}p{{font-size:{27 if L in ('pt','es','ru') else 30}px;line-height:1.42;color:#4B3F7A;margin-top:24px;font-weight:500}}.s{{font-size:23px;color:#5A4390;margin-top:28px;font-weight:500}}
.ph{{position:absolute;{oth}:92px;top:70px;width:360px;height:500px;background:#2E2347;border-radius:44px;padding:26px 20px;transform:rotate({-4 if rtl else 4}deg);box-shadow:0 30px 60px rgba(60,40,110,.28);display:flex;flex-direction:column}}
.hd{{display:flex;align-items:center;gap:12px;color:#fff;font-size:19px;font-weight:600;padding:0 6px 18px;border-bottom:1px solid rgba(255,255,255,.12);margin-bottom:18px}}
.av{{width:42px;height:42px;border-radius:50%;background:#C9B8EC;color:#2E2347;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700}}
.m{{font-family:{f if L in FF else "'Inter'"};font-size:18px;line-height:1.38;padding:12px 16px;border-radius:20px;margin-bottom:14px;max-width:84%}}
.o{{background:#F5EFE4;color:#2A2A2A;align-self:flex-start}}.me{{background:#5A4390;color:#fff;align-self:flex-end}}
.who{{display:block;font-size:13px;font-weight:700;color:#77706A;margin-bottom:2px}}
.q{{position:absolute;{oth}:28px;top:14px;background:#F2B079;color:#2A1A10;font-family:Poppins;font-size:54px;font-weight:700;width:104px;height:104px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 12px 28px rgba(155,70,28,.3);transform:rotate({8 if rtl else -8}deg)}}</style>
<div class="l"><span class="tag">{esc(tag)}</span><h1>{title}</h1><p>{pitch}</p><div class="s">{esc(foot)}</div></div>
<div class="ph"><div class="hd"><div class="av">{esc(sam[0])}</div>{esc(ttl)}</div>
<div class="m o"><span class="who">{esc(hugo)}</span>{esc(m[0])}</div><div class="m me">{esc(mid)}</div><div class="m o"><span class="who">{esc(hugo)}</span>{esc(m[3])}</div></div>
<div class="q">{'؟' if rtl else '?'}</div></html>"""
Ls=sys.argv[1].split(',')
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':630})
    for L in Ls:
        for kind,fn in (('app',app),('jeu',game)):
            open(f'/home/claude/og/{kind}_{L}.html','w').write(fn(L))
            pg.goto(f'file:///home/claude/og/{kind}_{L}.html');pg.wait_for_timeout(400)
            # overflow checks
            ov=pg.evaluate("""[...document.querySelectorAll('h1,.s,.t,.m,p,.ph')].filter(e=>e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1).map(e=>e.className||e.tagName)""")
            r=pg.evaluate("(()=>{const b=document.querySelector('.b,.l').getBoundingClientRect();const ph=document.querySelector('.ph');const last=document.querySelector('.ph .m:last-child');return [Math.round(b.left),Math.round(b.right),Math.round(b.bottom),ph?Math.round(last.getBoundingClientRect().bottom-ph.getBoundingClientRect().bottom):0]})()")
            pg.screenshot(path=f'/home/claude/og/og-{kind}-{L}.png')
            print(kind,L,ov,r)
