// « Une fonction dans tous ses états » : on choisit une fonction et on la suit de la place 1 à la place 4.
import {FONCTIONS,pile,famille,typesAvec} from './regles.js?v=0e89ba7ba2';
import {sig,signer,mot} from './signes-ui.js?v=0e89ba7ba2';
import {lire} from './voyage.js?v=0e89ba7ba2';
const el=document.getElementById('etats'),D=JSON.parse(document.getElementById('places').textContent),moi=lire().type,lum=moi?pile(moi).slice(0,4):[];
const ins=x=>signer(x.replace(/ ([?!:;»])/g,'\u00a0$1').replace(/« /g,'«\u00a0'));
let f=lum[0]||'Ne';
function rendre(foc){
  const c=famille(f);
  el.innerHTML='<p class="k">Choisis une fonction</p><div class="grille" role="group" aria-label="Choisis une fonction">'+FONCTIONS.map(x=>'<button class="'+famille(x)+'" data-v="'+x+'" aria-pressed="'+(x===f)+'">'+sig(x,17)+' '+x+'</button>').join('')+'</div><h3 class="etf '+c+'">'+sig(f,24)+' '+f+' <small data-m>'+D.noms[f]+'</small></h3><ol class="etats '+c+'" aria-live="polite">'+
   D.places[f].map(([court,texte],i)=>'<li'+(lum[i]===f?' class="moi"':'')+'><div class="ligne"><b class="k">'+(i+1)+' · '+mot(D.positions[i])+'</b><span class="reg '+(i%2?'vg':'')+'">'+(i%2?'Vigilance':'Élan')+'</span></div><b class="titre">'+ins(court)+'</b><p>'+ins(texte)+'</p>'+
    '<div class="aise"><span class="small">aisance</span><span aria-hidden="true">'+[0,1,2,3].map(k=>'<i'+(k<4-i?' class="on"':'')+'></i>').join('')+'</span></div>'+
    '<div class="chez"><span class="small">C’est sa place chez</span>'+typesAvec(f,i).map(t=>'<a href="'+el.dataset.labo+'?type='+t+'">'+t+'</a>').join('')+'</div>'+(lum[i]===f?'<p class="small ici">C’est sa place chez toi.</p>':'')+'</li>').join('')+'</ol>';
  if(foc)el.querySelector('[data-v="'+f+'"]').focus({preventScroll:true});
}
el.addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(b){f=b.dataset.v;rendre(1)}});
rendre();
