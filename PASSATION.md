# MBTI Toi-même : notice de passation pour la V2

Cette branche `sources` contient tout ce qui sert à fabriquer le site mbtitoimeme.com (V1). Elle n'est **pas publiée** par GitHub Pages : le site est servi uniquement depuis la branche `main`.

Propriétaire : Gautama. Il écrit en français, depuis son téléphone. À chaque livraison, remettre le lien cliquable à la fin du message.

---

## 0. Règle d'or : ne jamais écraser la V1

La V1 reste en ligne et **continue d'être maintenue en parallèle, depuis une autre conversation Claude**. Les deux conversations poussent dans le même dépôt.

**Interdit dans la conversation V2 :**
- modifier, déplacer ou supprimer quoi que ce soit hors du dossier `v2/` de la branche `main`. Sont donc intouchables : `index.html`, `en/`, `es/`, `it/`, `pt/`, `ru/`, `zh/`, `ko/`, `ar/`, `jeu/` (et ses sous-dossiers), `jeu-d0a71e/`, `og/`, `og.png`, `icons/`, `manifest.webmanifest`, `sw.js`, `robots.txt`, `sitemap.xml`, `CNAME`, `.nojekyll`, `google7b5f0880e39d4eea.html`, `.github/`, `README.md` ;
- toucher au dossier personnel de Gautama `telephone-perdu-7k3q/` ;
- lancer `site/build_site.py` ou `site/langpages.py` : ces scripts **réécrivent la racine du site V1** ;
- publier sur l'artefact Claude de la V1 (slug `64997ecc-7756-4159-86c4-3981e9b97197`). Pour la V2, créer un nouvel artefact si besoin ;
- `git push --force`, réécrire l'historique, ou pousser sur `sources` autre chose que des ajouts V2 clairement nommés.

**Obligatoire :**
- toujours `git pull -q --rebase` juste avant chaque `git push` (l'autre conversation pousse aussi) ;
- ne committer que des fichiers sous `v2/` (vérifier `git status` avant chaque commit) ;
- commits avec `git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit` ;
- pousser avec `git -c push.negotiate=true push`.

**Pièges propres au même domaine (même origine que la V1) :**
- **localStorage** : la V1 stocke son état sous la clé `mbti-toi-meme-v1`, le jeu sous `mtm-jeu`, `mtm-jeu-lang`, `mtm-jeu-admin`, plus `mtm-dev`, `mtm-build`. La V2 doit utiliser **ses propres clés** (par ex. préfixe `mtm-v2-`) pour ne pas casser la progression des vrais utilisateurs de la V1 ni être cassée par elle.
- **Service worker** : `/sw.js` (V1) est enregistré à la racine et contrôle tout le site, `/v2/` compris. Il est « réseau d'abord », donc sans danger. La V2 ne doit **pas** enregistrer de service worker à la racine. Si elle en veut un, le placer dans `/v2/` avec la portée `/v2/`.
- **Référencement** : chaque page V2 doit porter `<meta name="robots" content="noindex, nofollow">` (ne pas modifier `robots.txt`, fichier V1).
- **Statistiques** : la V1 envoie ses événements à GoatCounter (`gautama31`). Ne pas charger GoatCounter dans la V2 au début, ou alors avec des noms d'événements préfixés `v2-`, pour ne pas polluer les statistiques de la V1.
- La V1 réécrit l'adresse selon la langue (`/` ↔ `/en/`…) uniquement si le chemin est la racine ou un dossier de deux lettres : `/v2/` n'est pas concerné, mais ne pas créer de dossier V2 de deux lettres à la racine.

Adresse de test V2 : **https://mbtitoimeme.com/v2/** (jeu éventuel : `/v2/jeu/`).
Démarrage : **français seulement**, mais avec les 9 pastilles de langue visibles en haut (fr, en, es, it, pt, ru, zh, ko, ar) pour juger le design. Les autres langues peuvent être inactives au début.

---

## 1. Se connecter à tout

| Quoi | Où / comment | Remarques |
|---|---|---|
| Dépôt GitHub | `Gautama31/Mbti-toi-meme` (public, branche `main` = site, `sources` = fabrication) | Dans une conversation Claude : outil `add_repo` (owner `Gautama31`, repo `Mbti-toi-meme`, accès **push**), puis cloner. L'ancienne adresse `mbti-toi-meme` redirige. |
| Site | https://mbtitoimeme.com, servi par **GitHub Pages** depuis `main` (racine), domaine via `CNAME` | Le déploiement se lance tout seul à chaque push sur `main`. Vérifier : `gh api "repos/Gautama31/Mbti-toi-meme/actions/runs?per_page=1" --jq '.workflow_runs[0]\|.status+" "+(.conclusion//"")'` |
| Ancien hébergement OVH | workflow `.github/workflows/deploy.yml`, **désactivé** (lancement manuel seulement) | Les identifiants FTP sont **uniquement** dans les GitHub Secrets (`FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`). Ne jamais demander ni écrire de mot de passe OVH dans la conversation. Ne pas relancer ce workflow. |
| Artefact Claude V1 | https://claude.ai/artifact/DRWBG7bMbQhST6ajUPunyt, slug `64997ecc-7756-4159-86c4-3981e9b97197`, titre « MBTI Toi-même », public | **Réservé à la V1.** Ne pas y publier. |
| Statistiques | GoatCounter, compte `gautama31` (https://gautama31.goatcounter.com) | Lecture via les captures d'écran que Gautama envoie. Pas de jeton d'API partagé. Gautama exclut ses propres visites avec `#toggle-goatcounter`. Principe : aucun texte libre ni donnée personnelle envoyés, seulement des noms d'étapes et des types. |
| Google Search Console | fichier de vérification `google7b5f0880e39d4eea.html` à la racine | Ne pas toucher. |

Le réseau de l'espace de travail Claude ne peut pas ouvrir mbtitoimeme.com directement (refus du proxy) : on vérifie les déploiements via l'API GitHub et on teste en local (Playwright sur les fichiers ou `python3 -m http.server`).

---

## 2. Récupérer et restaurer les sources

```bash
git clone -b sources https://github.com/Gautama31/Mbti-toi-meme /tmp/src
cp -r /tmp/src/home_claude/. /home/claude/
mkdir -p /tmp && cp /tmp/src/tmp_tests/* /tmp/
git clone https://github.com/Gautama31/Mbti-toi-meme /home/claude/mbti-toi-meme   # dépôt du site (main)
```

Les scripts utilisent des chemins absolus `/home/claude/...` et les tests `/tmp/...` : garder cette disposition.
Outils : Python 3 + Playwright (Chromium), Node, `cairocffi` pour `site/og.py`, polices locales Poppins / Inter / Noto CJK ; Noto Sans Arabic est fournie en `.woff2` dans `og/`.

---

## 3. Architecture V1 (pour comprendre, pas pour modifier)

### Appli (une seule page)
- `mbti-app/src.html` : **source unique** de l'appli (HTML + CSS + JS, ~2000 lignes, données par langue embarquées : VE, LX, WORKREV, FEREV, PLAB, TITLES, LCH…).
- `data/d.json` : tables types / piles de fonctions / fonctions / positions.
- `build.py` + `mk.sh` : injecte `d.json` et `i18n/i18n.json` dans `src.html` → `mbti-app/index.html` (remplace `__BUILD__`).
- `i18n/` : traductions. `mk.py` lit `catalog.json` et les fichiers `{L}_*.tsv` (lignes `index<TAB>traduction` ou `K:<clé FR><TAB>traduction`) → `i18n.json`. Les nœuds texte sont normalisés (codes de fonctions et chiffres → `{n}`). Langues : fr (source), en, es, ru, zh, ar (RTL), it, pt (pt-BR), ko.
- `ptdata/`, `kodata/` : données VE/LX/WF portugais et coréen.
- Sections : « Le conte » (6 pages), « Trouver mon type » (échauffement, scènes, révélation, portrait), « Les 8 fonctions » (dont « Une même fonction, quatre visages », bouton « Tout réinitialiser »).
- `const SITE=/*__SITE__*/false` : vaut `true` dans la version site (remplacé par `build_site.py`).

### Site
- `site/build_site.py` : prend `mbti-app/index.html`, ajoute manifeste, icônes, SEO, GoatCounter, contenu statique, écrit la racine de `mbti-toi-meme/`, `sw.js`, `manifest.webmanifest`, `robots.txt`, puis exécute `site/langpages.py`.
- `site/langpages.py` : pages par langue `/en/` … `/ar/` et `/jeu/en/` … avec titre, description, image de partage, `hreflang`, `window.__LANG` ; copie les images `og/app-L.png`, `og/jeu-L.png` ; écrit `sitemap.xml` (18 adresses).
- `og/gen.py` + `og/data.py` : génèrent les 18 images de partage (HTML → Playwright). `site/og.py` : image FR d'origine (cairo).
- Lien de langue : `?lang=xx` fonctionne mais l'aperçu de partage reste français (page statique) ; les liens à partager sont `/xx/`.

### Jeu « Devine le type » (`/jeu/`)
- `jeu/tpl2.html` : gabarit i18n ; `jeu/convs.js` : 16 conversations (`[qui, texte, fonction]`, `'—'` = séparateur, fonction double possible `'Ni+Fe'`) ; `jeu/i18n_{L}.json` : `ui`, `lab` (32 étiquettes drôles), `sur` (16 surprises « caricature »), `conv` (titres + messages), `names` (prénoms dans l'alphabet de la langue) ; `jeu/build.py` → `jeu/index.html`.
- `jeu/tr/{L}.py` + `mkjson.py` : sources des traductions du jeu (régénèrent `i18n_{L}.json`).
- Mode « 🛋️ Flemme de jouer ? » : choisir un type, ne compte pas dans le score, pas de type affiché en haut.

### Tests (dans `/tmp`)
- `node /tmp/t5.js` : les 16 types doivent sortir `ok=true`.
- `/tmp/miss.py L seed` : parcours aléatoire, compte les textes non traduits (~4 min).
- `/tmp/miss2.py L` (portrait), `/tmp/vis.py L` (quatre visages), `/tmp/frz.py L` (réinitialisation), `/tmp/jt.py fr,en,…` (jeu), `/tmp/lp.py` (pages de langue, serveur local port 8765), `/tmp/ev.py` (événements GoatCounter).

---

## 4. Choix validés par Gautama (à garder en tête pour la V2)

- Positions des fonctions : Héros, Parent, **Enfant** (pas « adolescent »), Inférieure.
- Étiquettes courtes « douces » dans l'appli (PLAB), version drôle dans le jeu.
- Jeu : dominante et auxiliaire très marquées, tertiaire joueuse, inférieure « pas chaude » (maladroite plutôt qu'absente) avec l'encart « 🎭 caricature » ; une seule réplique double (INFJ, Ni+Fe).
- Analytics : uniquement des noms d'étapes et des types, jamais de texte libre ni de donnée personnelle.
- Style : pas de tiret long (—) dans les textes de Gautama ; ne jamais modifier ses « ça » et « cela ».
- La V2 part d'un audit fait par Gautama avec une autre IA : le lire en entier avant de proposer une architecture, et proposer avant de coder.
