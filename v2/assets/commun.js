// Présent sur toutes les pages : pastilles de langue, bouton de reprise, Mon voyage.
import {lire,ecrire,effacer,typeV1,lireJeu} from './voyage.js?v=daada94e57';
import {pile} from './regles.js?v=daada94e57';
const $=s=>document.querySelector(s);
const note=$('#note-langue');let t;
document.querySelectorAll('.lch[data-l]').forEach(b=>b.addEventListener('click',()=>{
  if(b.dataset.l==='fr')return;
  note.textContent='La V2 commence en français. '+b.dataset.n+' arrivera plus tard.';note.hidden=false;
  clearTimeout(t);t=setTimeout(()=>{note.hidden=true},3500);
}));
const rep=$('#reprise');
if(rep){const s=lire(),x=s.type||s.labo;if(x){rep.hidden=false;rep.textContent='Reprendre au laboratoire : '+x;rep.href+='?type='+x}}
const mv=$('#mon-voyage');
if(mv){
  const lab=mv.dataset.lab;
  const vue=()=>{
    const s=lire(),v1=typeV1();let h='';
    if(s.type)h+='<div class="card"><span class="k">Mon type, pour l’instant</span><b class="big">'+s.type+'</b><p class="pilemini">'+pile(s.type).slice(0,4).map(f=>'<span class="'+('SN'.includes(f[0])?'p':'j')+'">'+f+'</span>').join(' ')+'</p><p class="small">C’est toi qui l’as indiqué. Tu peux en changer quand tu veux dans le laboratoire.</p><a class="cta" href="'+lab+'">Ouvrir mon laboratoire</a><button class="link" data-a="oublier">Oublier ce type</button></div>';
    else h+='<div class="card"><b>Tu n’as pas encore indiqué de type</b><p>Ce n’est pas obligatoire : tout le site reste ouvert sans type.</p>'+(v1?'<p>Tu as trouvé <b>'+v1+'</b> sur la version actuelle du site.</p><button class="cta" data-a="v1" data-v="'+v1+'">Utiliser '+v1+' ici</button>':'')+'<a class="sec" href="'+lab+'">Aller au laboratoire</a></div>';
    h+='<div class="card"><div class="ligne"><b>Types observés au laboratoire</b><b>'+s.vus.length+' / 16</b></div><div class="jauge" role="img" aria-label="'+s.vus.length+' types observés sur 16"><i style="width:'+s.vus.length/16*100+'%"></i></div>'+(s.vus.length?'<p class="small">'+s.vus.join(' · ')+'</p>':'')+'</div>';
    const j=lireJeu('debutant'),mj=j&&Number.isInteger(j.meilleur)?j.meilleur:0;
    h+='<div class="card"><div class="ligne"><b>Jeu débutant</b><b>'+(j&&j.fini?mj+' / 16':j?'Commencé':'À découvrir')+'</b></div><a class="sec" href="'+mv.dataset.jeu+'">'+(j&&j.fini?'Rejouer':j?'Continuer':'Jouer')+'</a></div>';
    if(s.type||s.vus.length||j)h+='<button class="link" data-a="effacer">Effacer mon voyage</button>';
    mv.innerHTML=h;
  };
  mv.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;
    if(b.dataset.a==='oublier')ecrire({type:null});
    if(b.dataset.a==='v1')ecrire({type:b.dataset.v});
    if(b.dataset.a==='effacer'){if(!b.dataset.sur){b.dataset.sur=1;b.textContent='Toucher encore pour tout effacer (V2 seulement)';return}effacer()}
    vue()});
  vue();
}
