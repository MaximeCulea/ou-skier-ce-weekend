# Où skier ce week-end ?

Application web personnelle qui dit **où** et **quand** skier : météo en bas et au sommet, neige mesurée et fraîche, vent, froid et temps de route, notés selon tes propres critères.

En ligne : https://maximeculea.github.io/ou-skier-ce-weekend/ · version affichée en bas de page · [journal des modifications](CHANGELOG.md)

## Trois façons de l'utiliser

| Mode | Adresse | Pour quoi | Guide |
| --- | --- | --- | --- |
| **Week-end** | [`/`](https://maximeculea.github.io/ou-skier-ce-weekend/) | Comparer tes stations favorites samedi et dimanche, temps de route compris. | [Guide Week-end](docs/guide-weekend.md) |
| **Mon séjour** | [`/sejour/`](https://maximeculea.github.io/ou-skier-ce-weekend/sejour/) | Une station, 1 à 7 jours de ski : la météo jour par jour, le meilleur jour, la veille pour comparer. | [Guide Séjour](docs/guide-sejour.md) |
| **Sorties du club** | [`/club/`](https://maximeculea.github.io/ou-skier-ce-weekend/club/) | Le programme du Ski Club Annemassien, chaque sortie notée 15 jours avant et comparée aux sorties voisines. | [Guide Club](docs/guide-club.md) |

À la toute première visite, l'app demande quel mode tu veux, puis lance la visite guidée de ce mode (une fois, à refaire au besoin). Les [guides](https://maximeculea.github.io/ou-skier-ce-weekend/guides/) la reprennent étape par étape. Chaque page garde ses propres réglages de plan (stations, séjour) et partage tes critères (100 points, limites). Tout reste dans ton navigateur ; rien n'est envoyé ailleurs.

## Ce que montre chaque page

- **Hero** : le verdict (station et jour conseillés, ou résumé du séjour, ou prochaine sortie) et la montagne de la station, avec températures, ressenti, rafales, limite pluie-neige et soleil.
- **Neige et semaine** (bandeau sous le hero, toujours visible) : la **dernière neige** à la station du hero, dans les trois modes : « ~24 cm le 11 déc. », un épisode cumulé « ~45 cm du 9 au 12 déc. », « Il neige depuis le 13 déc. » ou « Rien depuis 10 jours ». Un jour de neige compte à partir de 2 cm, un épisode réunit des jours de neige consécutifs (un jour sec le coupe, sauf s’il est tombé au moins 10 cm de chaque côté), et une chute passée ne compte que si la hauteur de neige du modèle a monté d’au moins 40 % de la chute. À 7 jours ou moins de la journée de ski, le bandeau ajoute chaque jour jusqu’à la veille (« D’ici samedi », « D’ici ton départ », « D’ici la sortie ») : neige au sommet, températures mini et maxi en bas, limite pluie-neige quand il tombe quelque chose.
- **Tuiles** : une par station (week-end) ou par jour / sortie (séjour, club). Note, soleil, rafales, température, neige bas/haut, tags (neige fraîche, rafales, pluie…). Elles se déplient sur le détail heure par heure, le détail de la note et les infos pratiques (liens officiels, forfait, parking).
- **Réglages** : stations, départ et parkings (week-end), station et dates (séjour), 100 points de critères, limites, poids de la route.
- **Données** (repliée par défaut) : sources, heures de mise à jour, version de l'app, explication du calcul.
- **Visite guidée** : faite une fois à la première visite, à refaire au besoin en bas de page.
- **Pied de page** : les modes, les pages Guides et Nouveautés, le lien GitHub, et la version dans la phrase « Fait avec ♥ par Maxime CULEA en Haute-Savoie (vX.Y.Z) », qui mène aux nouveautés.
- **Partager** (en-tête) : le lien de l'app seul, ou avec tes réglages (jamais ton adresse ni tes parkings).

## Calcul de la note

Sur les heures de ski (9 h à 16 h) :

1. **Critères (100 points répartis par l'utilisateur)**
   - Soleil : 75 % sommet, 25 % bas (nébulosité et durée d'ensoleillement, pénalité pluie).
   - Vent : rafales, 80 % sommet, 20 % bas ; pénalité dès 10 km/h.
   - Froid : température max en bas et moyenne au sommet ; idéal sous −3 °C en bas et vers −8 à −18 °C en haut.
   - Neige : bas (40 %) et haut (60 %) notés séparément, mesurés sur le bulletin des pistes sinon estimés ; chaque niveau **comparé à la meilleure des stations favorites**, plafonné à « neige suffisante » en haut (60 cm par défaut) et à la moitié en bas. « Bas » = point de mesure le plus bas du bulletin (avec un seul point, le bas vient du modèle).
   - Fraîcheur, dans le critère neige : neige tombée les 3 jours avant 8 h (veille 100 %, J-2 70 %, J-3 40 %), comparée aux autres éléments du plan (stations le même jour en week-end, jours du séjour), 30 % du critère dès qu'il en est tombé. La neige du jour même ne compte pas (tag « Il neige, visibilité réduite »).
   - Répartition par défaut : soleil 40, vent 20, froid 20, neige 20.
2. **Seuils éliminatoires** (multiplicateurs)
   - Rafales au sommet au-dessus de la limite (60 km/h par défaut) : jusqu'à −70 %.
   - Neige sous le minimum (15 cm par défaut) : jusqu'à −50 %.
3. **Route** (week-end seulement) : chaque demi-heure de trajet jusqu'au parking retire N points (5 par défaut), indépendamment de la météo.

Les tuiles signalent aussi le **brouillard probable** (visibilité prévue sous 1 km), affichent la limite pluie-neige seulement quand il tombe quelque chose, et donnent les remontées ouvertes avec l'horaire du jour (ou l'heure d'ouverture et de fermeture quand le domaine est fermé).

Sans réseau (fréquent en station), l'app affiche la dernière météo reçue avec son heure (« Hors connexion : météo de 8 h 12 ») et se met à jour dès que le réseau revient. En séjour, l'en-tête rappelle toujours les vraies dates du séjour ; le verdict compare les jours qui restent. La température du sommet tient compte des inversions (douceur en altitude au-dessus d'une vallée froide). Quand le bulletin ne donne qu'une hauteur de neige, elle s'affiche seule (« Neige mesurée »), sans la mêler à une estimation.

**Évolution des notes** : à côté d'une note, une flèche (↑6, ↓4) indique de combien elle a bougé depuis hier, ou depuis ton passage précédent du jour si elle a bougé de 5 points ou plus. Le détail de la note dit quels critères ont changé, et le verdict signale si la station ou le jour conseillé n'est plus celui d'hier. La flèche n'apparaît qu'à partir de 3 points ; changer tes réglages remet ce suivi à zéro. Le suivi est propre à chaque navigateur.

## Pour aller plus loin

- [Guides](https://maximeculea.github.io/ou-skier-ce-weekend/guides/) : la visite guidée de chaque mode, étape par étape, avec captures (sources dans `docs/`).
- [Nouveautés](https://maximeculea.github.io/ou-skier-ce-weekend/nouveautes/) : le journal des versions, sur le site.
- [Documentation technique](docs/technique.md) : architecture, données, relevé des bulletins, tests, mise en ligne.
- [Journal des modifications](CHANGELOG.md).
- [`CLAUDE.md`](CLAUDE.md) : contexte et conventions pour les sessions de développement avec Claude.

---

Imaginé et conçu par [Maxime Culea](https://github.com/MaximeCulea).
