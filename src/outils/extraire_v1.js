// Lit la source V1 (lecture seule) et en tire le référentiel français de la V2.
const {JSDOM}=require('jsdom'),fs=require('fs');
const out=process.argv[2];
const html=fs.readFileSync('/home/claude/mbti-app/index.html','utf8').replace('function start(d){','window.__x={T,P,FN,DEF2,FNAME,PLAB,VIS,PORTRAIT,VE:VE.fr,LX:LX.fr,GRIP,GEXIT,SIG,ART,BOOK};function start(d){');
const w=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true}).window;w.scrollTo=()=>{};
setTimeout(()=>{const x=w.__x;fs.writeFileSync(out,JSON.stringify(x));console.log(Object.keys(x.ART),x.GRIP.Se,x.GEXIT.Fe,JSON.stringify(x.VE.T3.INTJ).slice(0,900),JSON.stringify(x.LX.T3.INTJ).slice(0,500),JSON.stringify(x.VE.I3),JSON.stringify(x.LX.I3),JSON.stringify(x.FNAME));
 const h='<body style="margin:0;background:#F5EFE4;display:grid;grid-template-columns:repeat(3,360px);gap:10px">'+Object.entries(x.ART).map(([k,v])=>'<div><b>'+k+'</b>'+v.replace(/id="([a-z0-9]+)/g,'id="'+k+'$1').replace(/url\(#/g,'url(#'+k)+'</div>').join('');fs.writeFileSync('/tmp/v2t/art.html',h);process.exit()},400);
