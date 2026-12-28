# MBTI Toi-même V2 (en test)

- `src/` : sources. `src/referentiel/fr.json` contient les textes par identifiants stables ; `src/js/regles.js` calcule les 16 piles.
- Fabriquer : `python3 v2/src/construire.py` (n'écrit que dans `v2/`). Tester : `python3 v2/src/tests/recette.py`.
- Ne pas modifier à la main les dossiers fabriqués (`assets/`, `jouer/`, `comprendre/`, etc.).
- Stockage : clé `mtm-v2-voyage`. La clé de la V1 est seulement lue, jamais écrite.
- Pas de service worker, pas de statistiques, `noindex` sur chaque page.
