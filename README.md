# Où skier ce week-end ?

Tableau de bord personnel qui dit **où** et **quand** (samedi ou dimanche) aller skier, parmi ses stations favorites.

En ligne : https://maximeculea.github.io/ou-skier-ce-weekend/

## Ce que fait l'app

- **Verdict** en haut de page : la meilleure combinaison station + jour, avec un profil de la montagne (températures et rafales en bas et au sommet).
- **Classement** des stations favorites, ouvert par défaut sur le jour conseillé. Chaque ligne est la tuile de la station, qui se déplie sur place :
  - *Détail station* : météo à 9 h, 11 h, 13 h, 15 h et sur la journée, pour le sommet et le bas, samedi et dimanche. Limite pluie/neige estimée (isotherme 0 °C − 300 m).
  - *Détail de la note* : score de chaque critère, seuils, route, note finale.
  - *+ d'infos pratiques* (sans déplier la tuile) : site officiel, forfaits, plan des pistes, ouverture, horaires, **prix du forfait adulte 1 jour** et **parking choisi** (tarif, lien de réservation, lien « changer » vers les réglages). Le temps de route va jusqu'au parking choisi.
  - Sur « Samedi » ou « Dimanche », seules les données de ce jour sont affichées ; « Meilleur jour » montre les deux.
  - Voyant vert ou gris : la station a-t-elle été relevée automatiquement sur son site ?
- **Réglages** : point de départ (autocomplétion et géolocalisation), puis stations avec **un parking par station** (parking connu, centre de la station ou n'importe quel lieu cherché), 100 points de critères, seuils éliminatoires, arbitrage de la route.
- **Données** : sources, heure de mise à jour, bouton d'actualisation.
- **Guide pas à pas** au premier lancement : il met en lumière chaque réglage avec une bulle d’explication. Il se relance depuis la section « Guide » en bas de page, qui garde les étapes validées.

## Calcul de la note

Sur les heures de ski (9 h à 16 h) :

1. **Critères (100 points répartis par l'utilisateur)**
   - Soleil : 75 % sommet, 25 % bas (nébulosité et durée d'ensoleillement, pénalité pluie).
   - Vent : rafales, 80 % sommet, 20 % bas ; pénalité dès 10 km/h.
   - Froid : température max en bas et moyenne au sommet ; idéal sous −3 °C en bas et vers −8 à −18 °C en haut.
   - Neige : bas (40 %) et haut (60 %) notés séparément, mesurés sur le bulletin des pistes sinon estimés ; chaque niveau **comparé à la meilleure des stations favorites**, plafonné à « neige suffisante » en haut (60 cm par défaut) et à la moitié en bas. « Bas » = point de mesure le plus bas du bulletin (avec un seul point, le bas vient du modèle).
   - Répartition par défaut : soleil 40, vent 20, froid 20, neige 20.
2. **Seuils éliminatoires** (multiplicateurs)
   - Rafales au sommet au-dessus de la limite (60 km/h par défaut) : jusqu'à −70 %.
   - Neige sous le minimum (15 cm par défaut) : jusqu'à −50 %.
3. **Route** : chaque demi-heure de trajet jusqu'au parking retire N points (5 par défaut), indépendamment de la météo.

## Sources de données

| Donnée | Source | Remarque |
| --- | --- | --- |
| Météo | [Open-Meteo](https://open-meteo.com/) | Un point par altitude (bas et sommet), paramètre `elevation`. Température ressentie (`apparent_temperature`) affichée, pas notée. |
| Hauteur de neige | Relevé de la station, sinon Open-Meteo (modèle) | Le modèle ne connaît pas la neige de culture : il ne sert que sans relevé. |
| Adresse | API Adresse (data.gouv.fr), Nominatim (OpenStreetMap) | Autocomplétion et géolocalisation inverse. |
| Trajets | OSRM (serveur public) | Sans trafic ni conditions hivernales. |
| Liens pratiques, forfaits, parkings | `data/stations.json` | Vérifiés à la main (sites officiels, offices de tourisme, guides cités dans `src`). Coordonnées des parkings : OpenStreetMap ou pointées par Maxime. |
| Ouverture et neige mesurée | Branche `live-data`, fichier `live.json` | Relevé des bulletins des pistes par `.github/workflows/live.yml` : 8 h 30 du lundi au mercredi, 8 h 30 et 19 h le jeudi, 7 h, 9 h, 13 h et 19 h du vendredi au dimanche. Lançable à la main par le propriétaire du dépôt uniquement (onglet Actions, « Run workflow ») : aucun lien public dans l'app. Voyant vert dans la tuile. |

## Structure

```
index.html           Application complète (HTML, CSS, JS, sans dépendance ni build)
data/stations.json   Liens pratiques vérifiés par station (id = slug du nom)
scripts/scrape_live.py       Extracteur (Python, bibliothèque standard)
scripts/test_scrape_live.py  Tests de l'extracteur
.github/workflows/live.yml   Relevé planifié (et manuel), publié sur la branche live-data
favicon.svg          Logo et favicon
apple-touch-icon.png Icône écran d'accueil iOS
CLAUDE.md            Contexte et conventions pour les sessions de développement
```

Hébergement : GitHub Pages, branche `main`, dossier racine.

## Relevé des bulletins des pistes

La source de chaque station est dans `data/stations.json`, clé `live` :

- `{"type": "lumiplan", "code": "flaine"}` : bulletin `https://bulletinv3.lumiplan.pro/bulletin.php?station=<code>&lang=fr` ;
- `{"type": "woody", "url": "…"}` : page d'ouverture d'un site Woody (Portes du Soleil).

Le résultat est publié sur la branche `live-data` (un seul commit réécrit à chaque passage, pour ne pas encombrer `main`) et lu par la page via `raw.githubusercontent.com`. Une station en erreur n'empêche pas les autres d'être relevées ; les erreurs figurent dans `errors`.

```sh
python3 -m unittest scripts/test_scrape_live.py
python3 scripts/scrape_live.py > live.json
```

## Développer

Aucune installation : ouvrir `index.html` via un petit serveur local (les fichiers `data/*.json` sont chargés en `fetch`, ce qui ne marche pas en `file://`).

```sh
python3 -m http.server 8000
# puis http://localhost:8000
```

Les réglages de l'utilisateur sont stockés dans `localStorage` (clé `skiwe.v1`), la météo en cache 30 min dans `sessionStorage`.

---

Imaginé et conçu par [Maxime Culea](https://github.com/MaximeCulea).
