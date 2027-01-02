// « Mon type » : la personne choisit, change ou oublie son type quand elle veut. Le test ne fait que proposer.
import {TYPES,pile} from './regles.js?v=a416915d8d';
import {F} from './signes-ui.js?v=a416915d8d';
import {etiquette,nom,objet} from './types-ui.js?v=a416915d8d';
import {lire,retenir,typeV1} from './voyage.js?v=a416915d8d';
const ORIGINE={choisi:'C’est toi qui l’as choisi.',test:'C’est le test qui te l’a proposé.',v1:'Repris de ton résultat à un test précédent.'};
const ORIGINES_NOMS=(document.documentElement.dataset.base||'/')+'comprendre/inspirations/';
export function monterChoix(el,change){
  let ouvert=false;
  const grille=t=>'<div class="grille types">'+TYPES.map(x=>'<button data-c="prendre" data-v="'+x+'" aria-pressed="'+(x===t)+'">'+etiquette(x)+'</button>').join('')+'</div><a class="lien" href="'+ORIGINES_NOMS+'">D’où viennent ces noms ?</a>';
  const vue=()=>{
    const s=lire(),t=s.type,v1=typeV1();
    el.innerHTML='<div class="card montype">'+(t?
      '<div class="ligne haut-type"><div><p class="k">Mon type</p><p class="big">'+t+'</p><p class="nomt">'+nom(t)+'</p></div><div class="objpile">'+objet(t)+'<p class="pilemini">'+pile(t).slice(0,4).map(f=>F(f,16)).join(' ')+'</p></div></div><p class="small">'+ORIGINE[s.origine||'choisi']+' Tu peux en changer quand tu veux.</p>'+
      (s.test&&s.test!==t?'<button class="sec" data-c="test" data-v="'+s.test+'">Reprendre le résultat du test : '+s.test+'</button>':'')+
      (ouvert?grille(t)+'<button class="link" data-c="oublier">Je ne sais plus, retirer mon type</button>':'<button class="sec" data-c="ouvrir">Changer de type</button>')
     :'<h2>As-tu déjà un type en tête ?</h2><p>Choisis-le, ou laisse le test te proposer une hypothèse. Tu pourras toujours changer.</p>'+
      (s.test?'<button class="sec" data-c="test" data-v="'+s.test+'">Reprendre le résultat du test : '+s.test+'</button>':v1?'<button class="sec" data-c="v1" data-v="'+v1+'">Reprendre '+v1+', trouvé lors d’un test précédent</button>':'')+grille(null))+'</div>';
  };
  el.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;const a=b.dataset.c,v=b.dataset.v;
    if(a==='ouvrir')ouvert=true;else{ouvert=false;
      if(a==='prendre')retenir(v,v===lire().test?'test':'choisi');if(a==='test')retenir(v,'test');if(a==='v1')retenir(v,'v1');if(a==='oublier')retenir(null)}
    vue();if(a!=='ouvrir'&&change)change()});
  vue();
}
