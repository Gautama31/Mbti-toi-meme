const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync('/home/claude/mbti-app/index.html','utf8').replace('function start(d){','window.__t={get st(){return st},compute:()=>compute(),getScene:(a,b)=>getScene(a,b)};function start(d){');
const piles=JSON.parse(html.match(/"piles": (\{[^}]*\})/)[1]);
function run(type,noise=0){return new Promise(r=>{const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true});const w=dom.window,d=w.document;w.scrollTo=()=>{};
 setTimeout(()=>{try{const c=s=>{const e=d.querySelector(s);if(!e)throw Error('missing '+s);e.click()};
  const [D,A]=piles[type]; let rnd=1;const rand=()=>{rnd=(rnd*16807)%2147483647;return rnd/2147483647};
  c('[data-a=door][data-v=gt]');c('[data-a=go][data-v=sw]');
  for(let i=0;i<16;i++){const t=d.querySelector('#card p').textContent;c('[data-a=sw][data-v="d"]')}
  c('[data-a=start]');let n=0,steps=[];
  for(let k=0;k<45;k++){
   if(d.querySelector('[data-a=pairgo]')){steps.push('PAIR');c('[data-a=pairgo]');continue}
   const v=d.querySelector('[data-a=valid]');if(!v)break;
   const T=w.__t;const id=T.st.cur;
   const opts=[...d.querySelectorAll('[data-a=pick]')].map(b=>({b,i:+b.dataset.i}));
   const sc=T.getScene(id,(T.st.draft&&T.st.draft.pair)||(/^g\d/.test(id)?w.__gk(T.compute()):T.compute().pair));
   const PL=piles[type];const score=kk=>kk==='g:'+PL[3]?5:kk.startsWith('x:')?(PL.slice(0,4).some(f=>({Ni:'Ni-Se',Se:'Ni-Se',Ne:'Ne-Si',Si:'Ne-Si',Fe:'Fe-Ti',Ti:'Fe-Ti',Fi:'Fi-Te',Te:'Fi-Te'})[f]===kk.slice(2))?5:0):kk===D?5:kk===A?3:kk===D[0]?4:kk===A[0]?2:0;
   let best=opts.map(o=>({o,s:score(sc.ch[o.i].k)+(rand()<noise?-6*rand():0)})).sort((a,b)=>b.s-a.s)[0].o;
   best.b.click();c('[data-a=valid]');n++;steps.push(id);
  }
  const h=w.__t.compute();r(type+' -> '+(h.dom?h.dom+'/'+h.aux:'open step'+h.step+' '+(h.pair||''))+' ok='+(h.dom===D&&h.aux===A)+' ce='+(w.__ce(h)||{}).verdict+' scenes='+n+' | '+steps.join(','));
 }catch(e){r(type+' ERR '+e.message)}},200)})}
(async()=>{for(const t of Object.keys(piles))console.log(await run(t,+process.argv[2]||0))})();
