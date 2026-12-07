# Contexte projet : Où skier ce week-end ?

Application personnelle de Maxime Culea (développeur WordPress, région d'Annecy) pour choisir la station et le jour de ski du week-end. Il la partagera ensuite à des amis : chacun garde ses propres favoris et réglages (localStorage).

Lire `README.md` pour les fonctionnalités, le calcul de la note et les sources.

## Conventions

- **Interface en français**, tutoiement, ton direct. Titre de l'app : « Où skier ce week-end ? » (identique dans `<title>`, l'en-tête et le README).
- **Un seul fichier** `index.html`, sans build ni dépendance externe hors Google Fonts (Barlow, Barlow Condensed). Les données éditables vont dans `data/*.json`.
- Charte : bleu piste `#1d4fd8`, jaune soleil `#ffc21a`, rouge alerte `#d62839`, fond blanc ; thème sombre via `light-dark()`.
- Mobile d'abord : tout doit tenir à 390 px sans défilement horizontal. En-tête fixe, menu burger sous 700 px.
- Les valeurs venant d'API sont toujours échappées (`esc()`) avant d'entrer dans du HTML.
- Liens pratiques : uniquement des URL vérifiées sur le site officiel de la station, dans `data/stations.json`, avec la date dans `checked`. Sinon, la page génère une recherche Google ciblée, marquée « (recherche) ».

## Commits

- Auteur : `Maxime CULEA <culea.maxime@gmail.com>`.
- Message : titre court en anglais, à l'impératif (ex. « Add data section and live status dot »).
- **Aucune** ligne `Co-Authored-By` ni `Claude-Session`.
- Pousser sur `main` : GitHub Pages redéploie en une minute environ.

## Tests

- Tester localement avec Playwright en simulant les API (Open-Meteo, OSRM, API Adresse) : pas de défilement horizontal à 390 px et 1100 px, aucune erreur JS.
- Puis vérifier la version en ligne dans le Chrome de Maxime (vraies API).

## Décisions et pistes

- La hauteur de neige du modèle est peu fiable en bas de station : d'où la neige comparée entre stations, plafonnée, et un seuil minimum modéré.
- Relevés en direct : `scripts/scrape_live.py`, lancé par `.github/workflows/live.yml` (lun.–mer. 8 h 30, jeu. 8 h 30 et 19 h, ven.–dim. 7 h, 9 h, 13 h, 19 h, ou à la main), publie `live.json` sur la branche `live-data` (bot GitHub Actions, hors de `main`, donc absent des contributeurs). Sources : bulletins Lumiplan (`bulletinv3.lumiplan.pro`, pas de robots.txt) et pages Woody des Portes du Soleil. Codes Lumiplan vérifiés : flaine, grandbornand, la-clusaz (neige seulement), manigod, megeve, samoens, les-saisies et chatel (neige seulement ; morzine ne publie rien d’exploitable). Avoriaz : page Portes du Soleil.
  Vocabulaire : « bulletin des pistes ». La page utilise la neige mesurée quand le relevé a moins de 26 h (bas = point de mesure le plus bas ; un seul point = sommet, bas estimé), sinon le modèle ; bas et haut sont notés séparément. Les comptes d'ouverture sont ceux du jour, pas une prévision pour le week-end.
- `data/stations.json` porte aussi `pass` (forfait adulte 1 jour, domaine, saison, source), `tickets` (URL de la billetterie en ligne) et `parkings` (id, nom, lat/lon, tarif, lien de réservation). Le choix du parking se fait dans Réglages > « Mes stations et mes parkings », par utilisateur : `S.park[id]` = id d'un parking connu, `center` ou `custom` (lieu cherché, dans `S.parkC[id]`) et sert de destination au calcul OSRM. Parkings préférés de Maxime : P1 à Flaine, les Prodains pour Avoriaz, le Rosay au Grand-Bornand.
- Route : pénalité absolue, `S.route` points par 30 min de trajet, sans lien avec la météo ni avec les autres stations.
- Pour ajouter une station : trouver son bulletin, ajouter `live` dans `data/stations.json`, étendre les tests si le format diffère.
- Prise en main : un guide pas à pas (`tourStart`, spotlight + bulle sur les vrais contrôles, cibles `data-tour`) remplace les petites phrases d’aide et les boutons en trop. Étape 0 de présentation, puis réglages (« Suivant » grisé tant que l’étape n’est pas faite ; « Garder ces valeurs » pour les réglages qui ont un défaut), puis tuile, infos pratiques, détail station, détail de la note et Données. Il se lance seul au premier lancement (aucune station, `S.ui.tour` absent) et se relance depuis la section « Guide » (fermée par défaut, étapes validées). Ne pas réintroduire de texte d'aide dans l'interface : l'expliquer dans une étape du guide.
