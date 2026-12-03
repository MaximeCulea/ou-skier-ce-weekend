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
- Relevés en direct (étape 2, à faire) : beaucoup de stations publient un bulletin Lumiplan rendu côté serveur (`https://bulletinv3.lumiplan.pro/bulletin.php?station=<code>&lang=fr`) avec l'état de chaque remontée et piste, les horaires et la neige mesurée par altitude. Codes connus : `flaine`, `clusaz` (via bulletin.lumiplay.pro). Le Grand-Bornand publie l'équivalent sur sa page « slopes-and-ski-lifts-openings ».
  Plan : une tâche GitHub Actions horaire (7 h – 17 h) qui écrit `data/live.json` au format `{generated, stations:{<id>:{at, liftsOpen, liftsTotal, slopesOpen, slopesTotal, snowBase, snowTop, hours}}}`. La page affiche alors le voyant vert et utilise la neige mesurée à la place du modèle. Vérifier au préalable que les sites autorisent la récupération automatique.
