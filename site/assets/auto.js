// Passage automatique à la question suivante, seulement quand la réponse est trouvée.
// Le bouton « Continuer » se remplit pendant le temps de lecture ; toucher l'écran ailleurs, faire défiler ou quitter la page annule.
let fin=()=>{};
export function enchainer(b,texte){
  fin();
  const ms=Math.max(3000,Math.min(7000,1200+35*texte.length)),n=document.createElement('p'),C=['pointerdown','keydown','wheel'];
  n.className='small rester';n.textContent='Touche l’écran pour rester ici.';b.after(n);
  b.style.setProperty('--duree',ms+'ms');b.classList.add('auto');
  const t=setTimeout(()=>{const ici=b.isConnected;fin();if(ici)b.click()},ms);
  const non=e=>{if(e.type==='visibilitychange'||!(e.target.closest&&e.target.closest('#suite')))fin()};
  C.forEach(x=>addEventListener(x,non,{passive:true}));document.addEventListener('visibilitychange',non);
  fin=()=>{clearTimeout(t);C.forEach(x=>removeEventListener(x,non));document.removeEventListener('visibilitychange',non);b.classList.remove('auto');n.remove();fin=()=>{}};
}
