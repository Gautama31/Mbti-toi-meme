# MBTI Toi-même : fabriquer le site

- `src/` : sources. `src/referentiel/fr.json` contient les textes par identifiants stables ; `src/js/regles.js` calcule les 16 piles.
- Fabriquer, dans cet ordre : `python3 src/construire.py`, `python3 src/traduire.py`, `python3 src/referencement.py`. Tester : `python3 src/tests/recette.py` et `python3 src/tests/langues.py`.
- Ne pas modifier à la main les dossiers fabriqués (`assets/`, `jeu/`, `comprendre/`, `en/`, etc.).
- Stockage : clé `mtm-v2-voyage`. La clé de la V1 est seulement lue, jamais écrite.
- Pas de mode hors connexion : `sw.js` sert seulement à retirer l'ancien.
- Statistiques : GoatCounter (`js/compteur.js`). Seulement des noms d'étapes et des types, jamais une réponse.
- `referencement.py` écrit aussi `sitemap.xml` et les renvois des anciennes adresses (`/v2/…`, `/jeu/en/`…).
- Ancienne version du site : branche `archive-v1`. Ne plus lancer `site/build_site.py` ni `site/langpages.py` : ils écraseraient ce site.

## Langues
- `python3 src/construire.py` puis `python3 src/traduire.py` : pages françaises, puis les 8 autres langues dans `/{langue}/`. Toujours les deux.
- Traductions : `i18n/liste.json` (phrases françaises numérotées), `i18n/{langue}.txt` (« numéro|traduction », ou « =phrase française|traduction » pour remplacer une traduction reprise de la V1), `i18n/v1.json` (reprises de la V1), `i18n/dossier-en.json` (cadre du dossier pour l’IA).
- Une phrase française modifiée ou ajoutée est signalée par `traduire.py` (« non traduites ») et par `python3 src/tests/langues.py`.
