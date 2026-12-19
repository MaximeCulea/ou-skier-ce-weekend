# Journal des modifications

Chaque mise en ligne porte un numéro de version, affiché en bas de page, dans le menu mobile et dans Données. Les versions avant 1.0.0 ont été numérotées après coup, à partir de l'historique des commits.

Règle : `X.Y.Z` → `Z` pour une correction, une retouche ou un ajustement (le cas courant), `Y` pour une vraie nouvelle fonctionnalité, `X` pour un changement de fond. Publier avec `python3 scripts/release.py patch|minor|major "Titre" "Point" …`.

## 1.1.8 · 2026-12-19

**Évolution des notes**

- Une flèche à côté de la note (↑6, ↓4) indique de combien elle a bougé depuis hier, ou depuis ton passage précédent du jour si elle a bougé de 5 points ou plus ; rien sous 3 points.
- Le détail de la note dit quels critères ont changé (« Hier 31 → 37 : soleil +5 »).
- Le verdict signale quand la station ou le jour conseillé n’est plus celui d’hier.
- Changer tes réglages remet ce suivi à zéro, pour ne montrer que les changements de météo.

## 1.1.7 · 2026-12-16

**Neige fraîche cohérente**

- Une chute passée ne compte plus que si la hauteur de neige a monté d’au moins 40 % de cette chute : les étiquettes « Neige fraîche » et le repère « Dernière neige » disent désormais la même chose.

## 1.1.6 · 2026-12-16

**Neige, sommet et réseau faible**

- Nouveau repère « Dernière neige » en tête du bandeau, dans les trois modes : « ~24 cm le 11 déc. », un épisode cumulé « du 9 au 12 déc. », « Il neige » ou « Rien depuis 10 jours » (2 cm minimum par jour ; un jour sec coupe l’épisode, sauf 10 cm ou plus de chaque côté).
- Neige fraîche plus fiable : une chute passée que la hauteur de neige du modèle ne confirme pas n’est plus comptée.
- Quand le bulletin ne donne qu’une hauteur de neige, elle s’affiche seule (« Neige mesurée »), sans la mêler à une estimation.
- La température du sommet tient compte des inversions (douceur en altitude au-dessus d’une vallée froide).
- Sans réseau, la dernière météo reçue reste affichée avec son heure (« Hors connexion ») et se met à jour en arrière-plan dès que possible.
- Séjour en cours : l’en-tête rappelle les vraies dates du séjour, le verdict compare les jours qui restent, et le dernier jour n’affiche plus « meilleur ».
- Le dessin de la montagne n’affiche plus la limite pluie-neige quand rien ne tombe, et l’étiquette ne chevauche plus les textes.

## 1.1.5 · 2026-12-14

**Remontées ouvertes fiables**

- Le nombre de remontées ouvertes ne s’affiche que si le bulletin a été relevé aujourd’hui, pendant les horaires d’ouverture ; sinon « Ouvert jusqu’à … ». Un relevé de la nuit affichait 0 remontée ouverte en pleine journée.
- Les bulletins des pistes sont relevés toutes les heures de 7 h à 17 h.
- Sur mobile, plus de « · » isolé en tête de ligne sous le nom du jour.

## 1.1.4 · 2026-12-14

**Tuiles plus sobres, brouillard et horaires**

- Nouvelle étiquette « Brouillard probable » ou « Jour blanc probable » quand la visibilité prévue passe sous 1 km, qui fait aussi baisser la note ; la visibilité heure par heure remplace les nuages dans le détail station.
- Remontées ouvertes avec l’heure de fermeture ; hors horaires, l’heure d’ouverture et de fermeture à la place du compte.
- La limite pluie-neige ne s’affiche que les jours où il tombe quelque chose.
- Moins de doublons : plus de pastille verte, plus de jour répété ni de phrases d’explication dans les détails (elles sont dans la visite guidée), étiquettes de vent et de neige sans les chiffres déjà affichés. Le nom du jour n’est plus décalé.

## 1.1.3 · 2026-12-11

**Montagnes entières, guides et nouveautés sur le site**

- Les montagnes sous le verdict ne sont plus coupées sur les grands écrans, sans liseré dessous, et « Jour par jour » remonte.
- Le pied de page s’ouvre sur une crête de montagnes et de sapins, à la largeur du contenu ; les infos au-dessus occupent toute la ligne.
- Nouvelles pages Guides (un guide par mode) et Nouveautés, dans le site ; la version du pied de page mène aux nouveautés, et un lien GitHub s’ouvre dans un nouvel onglet.
- La section « Guide » devient « Visite guidée » : elle se fait une fois et se refait au besoin. « Données » est repliée par défaut.

## 1.1.2 · 2026-12-11

**Montagnes et pied de page**

- Entre le verdict et les tuiles, de vraies montagnes : deux plans de sommets enneigés en dégradé et un premier plan avec des bosquets de sapins.
- Nouveau pied de page : sur ordinateur, le site à gauche et un menu à deux niveaux à droite ; sur mobile, les liens centrés en deux colonnes et la barre du site dessous. Montagnes et sapins discrets en fond, qui ne s’étirent plus sur mobile.
- La version s’affiche dans la phrase « Fait avec ♥ par Maxime CULEA en Haute-Savoie » et mène au journal des nouveautés.

## 1.1.1 · 2026-12-10

**Montagnes enneigées et repères**

- La crête sous le verdict a des sommets plus variés, moins nombreux, avec de la neige en dégradé au sommet, et elle remonte juste sous le verdict.
- Le bandeau de la semaine porte un titre (« D’ici samedi », « D’ici ton départ » ou « D’ici la sortie », avec la station) et affiche toujours la limite pluie-neige en mètres.
- Pied de page : surtitres « Les modes » et « Le projet », montagnes remontées, version en tout petit en bas à gauche.
- Le premier écran « Comment tu skies ? » rappelle qu’on change de mode en haut de page, et le guide de chaque mode a une étape « Change de mode ».

## 1.1.0 · 2026-12-10

**La semaine d’ici là**

- Sous le verdict, un bandeau fin montre la neige tombée depuis lundi puis, jour par jour jusqu’à la veille, la neige au sommet, les températures et la limite pluie-neige de la station du verdict (week-end, séjour à 7 jours ou moins, prochaine sortie du club).
- La crête entre le verdict et les tuiles devient purement décorative : plus de noms de stations, cinq rangées de sommets et une parallaxe plus marquée.
- Pied de page réorganisé : le nom du site d’un côté, les liens de l’autre, la version en tout petit en bas à droite.
- Sur écran moyen, le titre passe sur deux lignes au lieu de chevaucher le choix du mode.

## 1.0.1 · 2026-12-10

**Réglages : cartes des stations**

- Les cartes des stations favorites retrouvent leur aspect normal dans les réglages (elles étaient grisées depuis 1.0.0).

## 1.0.0 · 2026-12-10

**Version visible, journal et documentation**

- Numéro de version affiché en bas de page, dans le menu mobile et dans Données ; il sert aussi de clé de cache des fichiers partagés.
- Ce journal des modifications et le script `scripts/release.py` pour publier une version à chaque mise en ligne.
- Guides utilisateur par mode dans `docs/` (week-end, séjour, club) et documentation technique (`docs/technique.md`).

## 0.9.0 · 2026-12-10

**Prise en main et menu mobile**

- Toute première visite : choix du mode (week-end, séjour, club) avant le guide de ce mode.
- Le guide remet les tuiles, les infos pratiques et Données dans leur état d'avant.
- Bulle du guide calée sur l'écran visible ; avec le clavier ouvert, bulle compacte au-dessus du champ.
- Menu mobile : sélecteur de mode pleine largeur, liens en lignes, panneau plus contrasté.

## 0.8.0 · 2026-12-08

**Page Sorties du club**

- Programme 2026-2027 du Ski Club Annemassien (`data/club.json`), dates de février et mars corrigées en 2027.
- Prochaine sortie en tête, deux dernières sorties pour comparer, sorties lointaines en attente de prévisions (15 jours avant).
- Fichiers partagés versionnés pour éviter les vieilles versions en cache.

## 0.7.0 · 2026-12-08

**Séjour relié et partage**

- Séjour : les jours du hero, la montagne et les tuiles sont reliés ; hero simplifié.
- Tuile légère de la veille pour comparer.
- Bouton Partager dans l'en-tête, sur toutes les pages : lien simple ou avec tes réglages (jamais ton adresse ni tes parkings).
- Pied de page simplifié.

## 0.6.0 · 2026-12-08

**Socle partagé, page Mon séjour, neige fraîche**

- Le moteur et les styles passent dans `app.js` et `app.css`, partagés par toutes les pages.
- Page Mon séjour : une station, des dates, la météo jour par jour, sans route ; lien de partage du séjour.
- Fraîcheur de la neige dans la note (neige des 3 jours avant, comparée au plan), tags « Neige fraîche » et « Il neige, visibilité réduite ».
- Relevé des bulletins des pistes tous les jours à 7 h et 13 h.

## 0.5.0 · 2026-12-08

**Guide complété**

- Étapes « Tes réglages restent ici » et hero (verdict, pastilles, montagne).
- Réglages avant Données ; description pour les moteurs de recherche et le partage de liens.

## 0.4.0 · 2026-12-07

**Guide pas à pas**

- Les petites phrases d'aide laissent place à un guide qui éclaire chaque réglage, avec présentation, étapes à valider et étapes sur les tuiles.

## 0.3.0 · 2026-12-03

**Refonte de l'affichage**

- Tuiles lisibles (soleil, rafales, température, neige), jauge colorée, titres uniformisés, mobile compacté.
- Montagne du hero : limite pluie-neige, nuages, points colorés, ressenti ; détail de la note en ligne.
- Crête des sommets sous le hero avec parallaxe, pré-footer et pied de page.

## 0.2.0 · 2026-12-03

**Bulletins des pistes, parkings et forfaits**

- Relevé automatique des bulletins (Lumiplan, Portes du Soleil) : neige mesurée, remontées et pistes ouvertes.
- Prix du forfait, choix du parking par station pour le temps de route, liens officiels vérifiés.
- Neige notée en bas et au sommet, route en pénalité fixe par demi-heure.

## 0.1.0 · 2026-12-03

**Premier tableau de bord du week-end**

- Prévisions samedi et dimanche en bas et au sommet de tes stations favorites, note sur 100 selon tes critères, temps de route depuis ton adresse.
