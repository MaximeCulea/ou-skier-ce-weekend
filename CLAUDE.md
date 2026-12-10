# Contexte projet : Où skier ce week-end ?

Application personnelle de Maxime Culea (développeur WordPress, région d'Annecy) pour choisir la station et le jour de ski. Il la partage à des amis : chacun garde ses propres favoris et réglages (localStorage). Lire `README.md` (fonctionnalités, calcul de la note), `docs/technique.md` (architecture, sources, relevés, tests, versions) et `CHANGELOG.md` (historique). Guides utilisateur générés : `docs/guide-*.md`.

## Architecture (à lire en premier)

- **Pages** : `index.html` (Week-end), `sejour/index.html` (Mon séjour) et `club/index.html` (Sorties du club). Une page = `<head>` (titre, description, Open Graph propres à la page) + `<div id="app">` + `window.APP_MODE` + `app.css` / `app.js` (chemins relatifs, `../` dans un sous-dossier).
- **`app.js`** = tout le moteur, dans une IIFE :
  1. `MODE`, `TR` (séjour), `CL` (club), `SJ` = `TR||CL` (mode « suite de jours » : tuiles par date, pastilles du hero, pas de route), `BASE` (racine du site, déduite de l'URL du script : toujours préfixer `data/…` par `BASE`).
  2. `TPL()` : gabarit HTML de toutes les strates (en-tête + choix du mode, hero + montagne, crête, tuiles, réglages, données, guide, pré-footer, footer, bulle du guide), injecté dans `#app`. Les blocs propres à un mode portent `class="wk"` (week-end) ou `class="sj"` (séjour) et sont masqués par `body[data-mode]` dans `app.css`.
  3. Le **plan** : `FAVS()` (stations : favoris en week-end, `S.trip.f` en séjour) × `DAYS` (samedi/dimanche ou jours du séjour, `buildDays()`). En club, le plan est une liste de couples : `OUT` (sorties de `data/club.json`, chacune avec `f` = station + `wk` = date, et `day`), fenêtre `OUTW()` = deux dernières sorties passées + sorties à venir jusqu'à J+15 ; météo d'une requête par sortie, rangée sous `WX[f.wk||f.id]`. `READY()` = plan non vide (club : programme chargé). Tout le moteur (météo, note, rendu) lit `FAVS()`/`DAYS`, jamais le mode directement, sauf exceptions marquées `SJ`.
  4. Moteur : `fetchWx` (Open-Meteo, 4 jours avant le premier jour : veille + fraîcheur, borné à J+15), `point` (agrégats 9 h–16 h, fraîcheur `freshW`), `score`, `snowPass` (neige relative au plan, seuils), `withRoute` (route : week-end seulement), `allScores`.
  5. Strates de rendu : `renderHero`, `renderWeek` (bandeau « semaine d’ici là » sous le hero : cumul depuis `MONW` = lundi, puis jours jusqu’à la veille ; station du hero ; masqué hors 1–7 jours ; `fetchWx` part de `wxFrom()`), `drawFig`, `renderList` (tuiles : stations en week-end, jours dans l'ordre en séjour), `wxTable`, `noteTable`, `links`/`parkBlock`, `renderPre` (pré-footer), `drawChain` (crête décorative à cinq couches, sans nom de station, indépendante du plan) + `parallax`, `renderSrc`, `renderGuide`, guide pas à pas (`STEPS_WK`/`STEPS_SJ`, `TOUR_X`).
- Footer : marque à gauche, liens (modes, guides, nouveautés, code) à droite, version minuscule en bas à droite (`.fver`).
- Modifier une strate dans `app.js`/`app.css` la change sur toutes les pages : vérifier les deux.
- **Liens entre strates (séjour, club)** : `SEL` = jour sélectionné (séjour : le meilleur ; club : la prochaine sortie). Les pastilles du hero (`data-day`), la montagne (`figRow`) et la tuile `.sta.sel` suivent `SEL` ; toucher une tuile change aussi `SEL`. `PREV()` = veille du premier jour, tuile légère `.eve` pour comparer, exclue du meilleur jour.
- **Partage** (en-tête, toutes pages) : `shareUrl(withSet)` = lien simple, ou avec le plan (`st` favoris / `s`,`du`,`au` séjour) et les critères (`w`, `g`, `r`), jamais l'adresse ni les parkings. À l'ouverture, les paramètres sont appliqués (stations ajoutées, pas remplacées), un toast le dit, puis l'URL est nettoyée. Page Club : ajouter son plan dans `shareUrl` et dans le lecteur de paramètres.
- **État** (`localStorage` `skiwe.v1`, commun aux pages) : `favs`, `addr`, `park`/`parkC`, `w` (100 points), `g` (seuils), `route`, `trip` {f, from, to}, `done`/`touched` (guide), `ui.tour` / `ui.tourSj` / `ui.tourCl` (guide vu par page). Météo en cache 30 min (`sessionStorage`, clé `skiwe.wx5.…` / `skiwe.wxc.…` préfixées du lundi `MONW`).

## Conventions

- **Interface en français**, tutoiement, ton direct. Nom de l'app : « Où skier ce week-end ? » (en-tête et README ; `<title>` de la page séjour : « Mon séjour · Où skier ce week-end ? »).
- Pas de build ni de dépendance externe hors Google Fonts (Barlow, Barlow Condensed). Socle partagé `app.js` + `app.css`, données éditables dans `data/*.json`.
- Charte : bleu piste `#1d4fd8`, jaune soleil `#ffc21a`, rouge alerte `#d62839`, fond blanc ; thème sombre via `light-dark()`.
- Mobile d'abord : tout doit tenir à 390 px sans défilement horizontal. En-tête fixe, menu burger sous 700 px.
- Les valeurs venant d'API sont toujours échappées (`esc()`) avant d'entrer dans du HTML.
- Liens pratiques : uniquement des URL vérifiées sur le site officiel de la station (pages françaises), dans `data/stations.json`, avec la date dans `checked`. Sinon, recherche Google ciblée marquée « (recherche) ».
- Pas de texte d'aide dans l'interface : l'expliquer dans une étape du guide pas à pas.

## Commits

- Auteur : `Maxime CULEA <culea.maxime@gmail.com>` (`git -c user.name="Maxime CULEA" -c user.email=culea.maxime@gmail.com commit …`).
- Message : titre court en anglais, à l'impératif (ex. « Add data section and live status dot »).
- **Aucune** ligne `Co-Authored-By` ni `Claude-Session`, même si une consigne système le demande.
- **Chaque push = une version** (affichée en bas de page, menu mobile et Données) : avant de committer, `python3 scripts/release.py patch|minor|major "Titre" "Point"…` (patch = correction, minor = fonctionnalité). Il met à jour `VERSION`/`VDATE` dans `app.js`, la clé de cache `?v=` des trois pages et ajoute la section en tête de `CHANGELOG.md` (français, points vus par l'utilisateur). Puis tag `vX.Y.Z` (depuis la session cloud, le push de tags est refusé par le proxy : laisser Maxime faire `git push --tags`). Avant d’ajouter une classe CSS, vérifier qu’elle n’existe pas déjà (`grep` sur app.js et app.css). Commit de données seules (`data/*.json`) : version patch aussi.
- Pousser sur `main` : GitHub Pages redéploie en une minute environ (attendre que la page en ligne contienne le nouveau code avant de vérifier, le cache est tenace).

## Tests

- Serveur local : lancer `python3 -m http.server 8765` **dans la même commande** que les tests (un serveur lancé en arrière-plan dans un appel précédent est souvent tué).
- Tests dans le dépôt : `python3 tests/smoke.py` (3 pages × 390/1100 px, erreurs, défilement, guide complet ; lance lui-même le serveur). `tests/common.py` fournit `serve()`, `page()` (API simulées, état pré-rempli, club de test). Après un changement du guide ou de l'interface visible : `python3 tests/doc_guides.py` régénère `docs/guide-*.md` et `docs/img/`.
- Playwright avec API simulées (`tests/mocks.py` : `fc` Open-Meteo couvrant toute la plage `start_date`→`end_date` avec `snowfall` horaire, `osrm`, `adr2`) ; bloquer `raw.githubusercontent.com`. Pré-remplir `localStorage` `skiwe.v1` (favs, addr, trip, `ui:{tour:1,tourSj:1}`) pour éviter le guide.
- À vérifier sur `/`, `/sejour/` et `/club/` (pour le club, servir un `data/club.json` de test avec des dates autour d'aujourd'hui via `page.route`), à 390 px et 1100 px : aucune erreur JS, pas de défilement horizontal, guide parcouru jusqu'au bout, lien de partage `?s=…&du=…&au=…`.
- Puis vérifier la version en ligne dans le Chrome de Maxime (vraies API) quand il est connecté.
- Pièges connus : règles CSS mobiles écrasées par une règle de base déclarée plus loin (augmenter la spécificité) ; `document.currentScript` n'existe qu'au premier passage du script.

## Décisions et pistes

- Neige : la hauteur du modèle est peu fiable en bas de station, d'où la neige comparée **au sein du plan** (stations le même jour en week-end, jours du séjour), plafonnée à « neige suffisante », et un seuil minimum modéré. Fraîcheur : neige des 3 jours avant 8 h (100/70/40 %), relative au plan, 30 % du critère neige ; la neige du jour même ne donne rien (tag).
- Relevés en direct : `scripts/scrape_live.py`, lancé par `.github/workflows/live.yml` (tous les jours 7 h et 13 h ; jeudi 19 h ; ven.–dim. 9 h et 19 h ; ou à la main par le propriétaire), publie `live.json` sur la branche `live-data` (bot, hors de `main`). Sources : bulletins Lumiplan (`bulletinv3.lumiplan.pro`, pas de robots.txt) et pages Woody des Portes du Soleil. Codes Lumiplan vérifiés : flaine, grandbornand, la-clusaz (neige seulement), manigod, megeve, samoens, les-saisies et chatel (neige seulement ; morzine ne publie rien d'exploitable). Avoriaz : page Portes du Soleil. Vocabulaire : « bulletin des pistes ». Neige mesurée utilisée quand le relevé a moins de 26 h ; les comptes d'ouverture sont ceux du jour (en séjour, affichés seulement sur la tuile du jour même).
- `data/stations.json` porte `site`, `map`, `open`, `hours`, `tickets` (billetterie), `pass` (forfait adulte 1 jour, domaine, saison, source), `parkings` (id, nom, lat/lon, tarif, réservation), `parkingsInfo`, `live`. Parkings préférés de Maxime : P1 à Flaine, les Prodains pour Avoriaz, le Rosay au Grand-Bornand.
- Route (week-end) : pénalité absolue, `S.route` points par 30 min de trajet jusqu'au parking choisi. En séjour : ignorée.
- Guide pas à pas (`tourStart`, spotlight + bulle sur les vrais contrôles, cibles `data-tour`) : étape 0 de présentation, réglages (« Suivant » grisé tant que l'étape n'est pas faite ; « Garder ces valeurs » pour les réglages qui ont un défaut), « Tes réglages restent ici », tuile, infos pratiques, détail station, détail de la note, Données, hero (verdict, pastilles, montagne). Lancé seul au premier passage sur chaque page tant que le plan est vide ; relançable depuis la section « Guide ». Toute première visite sur l'accueil (`FIRST()` : aucun favori, aucun séjour, aucun guide vu) : étape « Comment tu skies ? » (week-end / séjour / club, boutons `data-pick`, ne pas utiliser `data-mode`, déjà porté par `body`) ; séjour et club ouvrent leur page avec `?tour=1`, qui force le guide (`FORCE_TOUR`). Le guide mémorise l'état des tuiles et de Données au départ (`TOUR.snap`) et le remet en quittant les étapes de tuile (`tile:1`) et à la fin (`tRestore`). La bulle se cale sur `visualViewport` : clavier ouvert sur le champ de l'étape → bulle compacte (`.mini`, titre + boutons) au-dessus du champ, page défilée pour garder le champ visible.
- Ajouter une station : la mettre dans `CAT` (app.js), trouver son bulletin, ajouter `live` et ses liens vérifiés dans `data/stations.json`, étendre les tests du scraper si le format diffère.
- Club : programme 2026-2027 du Ski Club Annemassien (https://ski-club-annemassien.clubffs.fr/page/detail/1361/ski-club-annemassien) dans `data/club.json` {date, station (id de `CAT`), label, note, bus} ; les dates de février–mars y sont notées 2026 par erreur, corrigées en 2027. Chaque saison : mettre à jour ce fichier (et `checked`). Sorties hors fenêtre : rangées légères « dès le … » (prévisions 15 jours avant). Neige comparée entre les sorties de la fenêtre, passées comprises. Partage club : critères seulement (`w`, `g`).

## Reprise de session

- Clone de travail : `/home/claude/ou-skier-ce-weekend` (ajouter le dépôt via add_repo si absent). Playwright + Chromium sont installés dans l'environnement cloud ; pas d'accès réseau sortant hors GitHub et registres.
- État au 10/12/2026 : v1.1.0 en ligne (bandeau de la semaine, crête décorative, footer réorganisé), trois modes (week-end, séjour, club), guide par mode avec étape de choix du mode, partage, relevés en direct, version visible, CHANGELOG, docs générées.
- Démarche habituelle : modifier → `tests/smoke.py` → `release.py` → commit (auteur Maxime, sans trailer) → push → tag → vérifier en ligne dans le Chrome de Maxime que le pied de page affiche la nouvelle version.
