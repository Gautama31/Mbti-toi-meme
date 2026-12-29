// Compteur de visites (GoatCounter). Les pages vues se comptent toutes seules ; ici, seulement des noms d'étapes et des types. Jamais une réponse, un texte ou un nom.
const vus={};
export function compter(nom,une){
  if(une){if(vus[nom])return;vus[nom]=1}
  const envoyer=k=>{try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:nom,title:nom,event:true});else if(k<15)setTimeout(()=>envoyer(k+1),1000)}catch(e){}};envoyer(0);
}
// Événements du journal de la personne qui comptent aussi comme une étape. Mêmes noms que sur l'ancienne version du site quand l'étape existait déjà.
const ETAPES={'Échauffement : première phrase':'test-debut','Labyrinthe : première scène':'labyrinthe-debut','Contre-validation : première scène':'contre-validation','Contre-validation terminée':'contre-validation-fin',
  'Jeu débutant : partie commencée':'jeu-debutant-debut','Jeu débutant : partie terminée':'jeu-debutant-fin','Jeu intermédiaire : partie commencée':'jeu-intermediaire-debut','Jeu intermédiaire : partie terminée':'jeu-intermediaire-fin',
  'Test : réponses effacées par la personne':'recommencer','Labyrinthe : une réponse modifiée':'reponse-modifiee'};
export const compterEtape=q=>{if(ETAPES[q])compter(ETAPES[q],!/^(Test|Jeu)/.test(q))};
