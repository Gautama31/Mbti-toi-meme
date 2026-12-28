const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync('/home/claude/mbti-app/index.html','utf8').replace('function start(d){','window.__t={get st(){return st},compute:()=>compute(),getScene:(a,b)=>getScene(a,b),cvInit:t=>cvInit(t),CVS:()=>CVS,CVV:()=>CVV,typeOf:(a,b)=>typeOf(a,b)};function start(d){');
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
  const T=w.__t,ty=h=>h.dom?T.typeOf(h.dom,h.aux):'?';const h1=T.compute(),t1=ty(h1);const out=[];
  for(const v of ['A','C']){const a={};T.CVS().forEach(x=>a[x.id]=v);T.st.cv={t:t1,v:T.CVV(),a,i:T.CVS().length,at:0};
   const h2=T.compute(),t2=ty(h2);let t3=t2;if(t2!==t1&&t2!=='?'){T.cvInit(t2);t3=ty(T.compute())}
   let t4=t3;if(t3!==t2&&t3!=='?'){T.cvInit(t3);t4=ty(T.compute())}
   out.push(v+':'+t1+'>'+t2+'>'+t3+'>'+t4+(t3!==t2?' FLIP':''))}
  r(type+' n'+(+process.argv[2]||0)+' '+out.join(' | '));
 }catch(e){r(type+' ERR '+e.message)}},200)})}
(async()=>{for(const t of Object.keys(piles))console.log(await run(t,+process.argv[2]||0))})();
