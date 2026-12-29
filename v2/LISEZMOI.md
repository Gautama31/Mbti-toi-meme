# MBTI Toi-même V2 (en test)

- `src/` : sources. `src/referentiel/fr.json` contient les textes par identifiants stables ; `src/js/regles.js` calcule les 16 piles.
- Fabriquer : `python3 v2/src/construire.py` (n'écrit que dans `v2/`). Tester : `python3 v2/src/tests/recette.py`.
- Ne pas modifier à la main les dossiers fabriqués (`assets/`, `jouer/`, `comprendre/`, etc.).
- Stockage : clé `mtm-v2-voyage`. La clé de la V1 est seulement lue, jamais écrite.
- Pas de service worker, pas de statistiques, `noindex` sur chaque page.

## Langues
- `python3 v2/src/construire.py` puis `python3 v2/src/traduire.py` : pages françaises, puis les 8 autres langues dans `v2/{langue}/`. Toujours les deux.
- Traductions : `i18n/liste.json` (phrases françaises numérotées), `i18n/{langue}.txt` (« numéro|traduction », ou « =phrase française|traduction » pour remplacer une traduction reprise de la V1), `i18n/v1.json` (reprises de la V1), `i18n/dossier-en.json` (cadre du dossier pour l’IA).
- Une phrase française modifiée ou ajoutée est signalée par `traduire.py` (« non traduites ») et par `python3 v2/src/tests/langues.py`.
