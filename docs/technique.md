# Documentation technique

## Vue d'ensemble

Site statique hébergé sur GitHub Pages (branche `main`, racine), sans build ni dépendance hors Google Fonts.

```
index.html, sejour/index.html, club/index.html   Pages : <head> propre + <div id="app"> + window.APP_MODE
app.js                       Moteur et strates partagés (IIFE), version VERSION/VDATE
app.css                      Styles partagés (thème clair/sombre via light-dark())
data/stations.json           Liens officiels vérifiés, forfaits, parkings, source du bulletin par station
data/club.json               Programme du club (date, station, label, note, bus)
scripts/scrape_live.py       Relevé des bulletins des pistes (Python, bibliothèque standard)
scripts/test_scrape_live.py  Tests du relevé
scripts/release.py           Publication d'une version (app.js, clés de cache, CHANGELOG)
tests/                       Tests Playwright (API simulées) et génération des guides
.github/workflows/live.yml   Relevé planifié, publié sur la branche live-data
docs/                        Sources Markdown des guides et cette documentation
guides/, nouveautes/         Pages du site générées par scripts/build_pages.py (ne pas éditer)
scripts/build_pages.py       Génère guides/ et nouveautes/ depuis docs/*.md et CHANGELOG.md
```

## Moteur (`app.js`)

1. **Mode** : `MODE` (`weekend`, `sejour`, `club`), `TR` séjour, `CL` club, `SJ = TR||CL` (suite de jours : tuiles par date, pastilles dans le hero, pas de route). `BASE` = racine du site (préfixe de `data/…` et des liens entre pages).
2. **Gabarit** : `TPL()` produit toutes les strates (en-tête et choix du mode, hero et montagne, crête, tuiles, réglages, données, guide, pré-footer, footer, bulle du guide, partage) et les injecte dans `#app`. Les blocs propres à un mode portent `wk` ou `sj` et sont masqués via `body[data-mode]`.
3. **Plan** : couples station × jour.
   - Week-end : `FAVS()` (favoris) × `DAYS` (samedi, dimanche).
   - Séjour : `S.trip.f` × jours du séjour (`buildDays()`), plus `PREV()`, la veille, en tuile légère.
   - Club : `OUT` (sorties de `data/club.json`), fenêtre `OUTW()` = deux dernières sorties passées + sorties jusqu'à J+15.
4. **Météo** (cache `localStorage` `skiwe.w7.…`, 6 plans gardés : affiché tout de suite, rafraîchi en arrière-plan au-delà de 30 min, bannière « Hors connexion » si le réseau manque ; dernier bulletin gardé aussi sous `skiwe.live`). Sommet : `fixTop` remonte la température horaire du sommet à l’air libre interpolé entre 850 et 700 hPa moins 1 °C quand le modèle la donne plus froide (inversions). `fetchWx` interroge Open-Meteo (un point par altitude, bas et sommet), de J−10 (dernière neige) jusqu’au dernier jour, borné à J+15 ; en club, une requête par sortie, rangée sous `WX[f.wk||f.id]`.
5. **Note** : `point` (agrégats 9 h-16 h, fraîcheur), `score` (critères et tags), `snowPass` (neige relative au plan, seuils), `withRoute` (route, week-end seulement), `allScores`.
6. **Rendu** : `renderHero`, `renderWeek`, `drawFig`, `renderList`, `wxTable`, `noteTable`, `links`/`parkBlock`, `renderPre` (pré-footer), `drawChain` (crête), `renderSrc`, `renderGuide`.
7. **Bandeau neige et semaine** : `renderWeek` (sous le hero, `#sem`) lit la station du hero (meilleure en week-end, séjour, sortie choisie en club). Toujours en tête, `lastSnow` : le dernier épisode de neige sur 10 jours (jour de neige ≥ 2 cm de chute au sommet, confirmée pour les jours passés par une hausse de `snow_depth` d’au moins 40 % de la chute ; épisode = jours de neige consécutifs ; un jour sec coupe sauf ≥ 10 cm de chaque côté). Puis, si la journée de ski est à 1–7 jours, un jour par case d’aujourd’hui à la veille (`wkDay`). `fetchWx` part de J−10 au plus tard (`wxFrom`).
8. **Évolution des notes** : `histUpdate` enregistre à chaque nouveau chargement météo la note de chaque station × jour, critère par critère (`localStorage` `skiwe.hist`). La tuile affiche l’écart avec hier (dernière note vue un autre jour), ou avec le chargement précédent du jour s’il dépasse 5 points ; rien sous 3 points. Le détail de la note liste les critères qui ont bougé ; le verdict signale un changement de conseil. Une modification des réglages remet l’historique à zéro.
9. **Montagnes décoratives** : `MNT` dessine une fois (graine fixe, crêtes par déplacement du point milieu) deux plans de sommets enneigés en dégradé (neige découpée par un `clipPath`) et un premier plan avec des bosquets de sapins entre le hero et les tuiles, plus une version très pâle en fond du pied de page. `parallax` décale les trois plans à des vitesses différentes. Rien ne dépend des stations ; `preserveAspectRatio="xMidYMax slice"` évite l’étirement sur mobile.
10. **Liens entre strates** (séjour, club) : `SEL` = jour ou sortie sélectionné ; les pastilles du hero, la montagne (`figRow`) et la tuile `.sta.sel` le suivent.
11. **Guide** : `tourStart`, étapes `STEPS_WK` / `STEPS_SJ` + `TOUR_X`, cibles `data-tour`, étape de choix du mode `TOUR_M` à la toute première visite (`FIRST()`), `?tour=1` pour forcer le guide d'une page. État des tuiles mémorisé et remis (`TOUR.snap`, `tRestore`). Bulle calée sur `visualViewport`, compacte quand le clavier est ouvert.
12. **Partage** : `shareUrl(withSet)` ; paramètres lus à l'ouverture (`st`, `s`/`du`/`au`, `w`, `g`, `r`, `tour`) puis retirés de l'URL.

**État** (`localStorage`, clé `skiwe.v1`, commun aux pages) : `favs`, `addr`, `park`/`parkC`, `w`, `g`, `route`, `trip`, `done`/`touched`, `ui.tour`/`ui.tourSj`/`ui.tourCl`.

## Sources de données

| Donnée | Source | Remarque |
| --- | --- | --- |
| Météo | [Open-Meteo](https://open-meteo.com/) | Un point par altitude (bas et sommet), paramètre `elevation`. Température ressentie (`apparent_temperature`) affichée, pas notée. |
| Hauteur de neige | Relevé de la station, sinon Open-Meteo (modèle) | Le modèle ne connaît pas la neige de culture : il ne sert que sans relevé. |
| Adresse | API Adresse (data.gouv.fr), Nominatim (OpenStreetMap) | Autocomplétion et géolocalisation inverse. |
| Trajets | OSRM (serveur public) | Sans trafic ni conditions hivernales. |
| Liens pratiques, forfaits, parkings | `data/stations.json` | Vérifiés à la main (sites officiels, offices de tourisme, guides cités dans `src`). Coordonnées des parkings : OpenStreetMap ou pointées par Maxime. |
| Ouverture et neige mesurée | Branche `live-data`, fichier `live.json` | Relevé des bulletins des pistes par `.github/workflows/live.yml` : toutes les heures de 7 h 17 à 17 h 17, plus 19 h 47 du jeudi au dimanche (GitHub retarde ou saute des tâches planifiées). Le nombre de remontées n’est affiché que si le relevé date d’aujourd’hui, pendant les horaires d’ouverture. |

## Relevé des bulletins des pistes

La source de chaque station est dans `data/stations.json`, clé `live` :

- `{"type": "lumiplan", "code": "flaine"}` : bulletin `https://bulletinv3.lumiplan.pro/bulletin.php?station=<code>&lang=fr` ;
- `{"type": "woody", "url": "…"}` : page d'ouverture d'un site Woody (Portes du Soleil).

Le résultat est publié sur la branche `live-data` (un seul commit réécrit à chaque passage, pour ne pas encombrer `main`) et lu par la page via `raw.githubusercontent.com`. Une station en erreur n'empêche pas les autres d'être relevées ; les erreurs figurent dans `errors`.

```sh
python3 -m unittest scripts/test_scrape_live.py
python3 scripts/scrape_live.py > live.json
```

## Tests

```sh
python3 -m unittest scripts/test_scrape_live.py   # relevé des bulletins
python3 tests/smoke.py                            # 3 pages × 390 et 1100 px : erreurs JS, défilement horizontal, guide complet
python3 tests/doc_guides.py                       # régénère docs/guide-*.md et leurs captures depuis le guide intégré
```

Les tests Playwright simulent Open-Meteo, OSRM et l'API Adresse (`tests/mocks.py`) et servent un programme de club de test centré sur aujourd'hui. Prérequis : `pip install playwright pillow` puis `playwright install chromium`.

## Mise en ligne et versions

Chaque mise en ligne porte une version `X.Y.Z` (patch par défaut pour une correction ou une retouche, minor pour une vraie nouvelle fonctionnalité, major pour une refonte), visible en bas de page, dans le menu mobile et dans Données.

```sh
python3 scripts/release.py patch "Titre" "Point 1" "Point 2"   # ou minor, major, X.Y.Z
git commit -am "…" && git push
```

Pas de tag git : le numéro affiché sur le site et le journal suffisent pour savoir quelle version est en ligne.

Le script met à jour `VERSION`/`VDATE` dans `app.js`, la clé de cache `?v=` des trois pages, ajoute la section en tête de `CHANGELOG.md` et régénère les pages `guides/` et `nouveautes/`. GitHub Pages redéploie en une minute environ.

## Développer en local

```sh
python3 -m http.server 8000   # puis http://localhost:8000 (les fetch de data/*.json ne marchent pas en file://)
```
