# Randonnées personnalisées

Projet du cours IDS 2 (HEIG-VD).

Application web qui calcule des boucles de randonnée à partir d'un point choisi sur la carte.

## Lancer le projet

    npm install
    npm start

Puis ouvrir http://localhost:5173

## Groupe
- MathInse
- roxanekramer

## Mesures de performance (étape 13)

Mesures du 07.12.2026 (code de l'étape 13, avant l'optimisation de l'étape 14), avec un clic exactement sur les coordonnées des 4 points de référence. Les messages s'affichent dans la console du navigateur.

### Chargement des données

| Point | Coordonnées | Chemins | Nœuds | Requêtes | Temps de chargement |
|---|---|---|---|---|---|
| A Berne | 2600359.1, 1200136.3 | 211 | 163 | 213 | 0,54 s |
| B Gurten | 2600993.2, 1196732.2 | 130 | 107 | 131 | 0,31 s |
| C Neuchâtel | 2563499.7, 1207110.9 | 90 | 73 | 91 | 0,95 s |
| D Leysin | 2568089.6, 1130826.9 | 110 | 94 | 111 | 0,51 s |

Correction (point A) : 213 requêtes, environ 2 s. Le temps de chargement varie d'une mesure à l'autre (réseau, cache) : en rechargeant les mêmes points, il descend jusqu'à 0,12 s.

### Calcul des boucles

Pour chaque calcul : durée, longueur et montée de la boucle, puis le temps du calcul seul (sans chargement ni dessin).

| Point | Durée max | Critère | Avec réutilisation | Sans réutilisation |
|---|---|---|---|---|
| A | 3 h | la plus longue | 2 h 34, 8,11 km, 71 m (1,0 ms) | 3 h 00, 8,43 km, 125 m (18,1 ms) |
| A | 3 h | le plus de dénivelé | 2 h 54, 6,48 km, 175 m (0,2 ms) | 2 h 43, 7,14 km, 126 m (7,7 ms) |
| A | 4 h | la plus longue | 3 h 58, 13,19 km, 90 m (0,2 ms) | 3 h 37, 10,61 km, 139 m (10,2 ms) |
| A | 4 h | le plus de dénivelé | 3 h 56, 8,75 km, 244 m (0,3 ms) | 3 h 53, 9,83 km, 199 m (10,1 ms) |
| B | 3 h | la plus longue | 3 h 00, 5,40 km, 239 m (0,3 ms) | 3 h 00, 5,39 km, 243 m (4,2 ms) |
| B | 3 h | le plus de dénivelé | 3 h 00, 5,40 km, 239 m (0,2 ms) | 3 h 00, 5,39 km, 243 m (3,8 ms) |
| B | 4 h | la plus longue | 3 h 54, 9,59 km, 218 m (0,4 ms) | 3 h 57, 9,16 km, 240 m (6,1 ms) |
| B | 4 h | le plus de dénivelé | 3 h 58, 7,97 km, 283 m (0,2 ms) | 3 h 48, 6,83 km, 310 m (6,9 ms) |
| C | 3 h | la plus longue | 2 h 32, 6,75 km, 119 m (0,2 ms) | 2 h 46, 6,88 km, 157 m (1,8 ms) |
| C | 3 h | le plus de dénivelé | 2 h 58, 5,68 km, 222 m (0,1 ms) | 2 h 58, 6,71 km, 190 m (1,8 ms) |
| C | 4 h | la plus longue | 3 h 52, 10,01 km, 200 m (0,1 ms) | 3 h 53, 9,30 km, 233 m (2,9 ms) |
| C | 4 h | le plus de dénivelé | 3 h 44, 7,72 km, 262 m (0,2 ms) | 3 h 53, 9,30 km, 233 m (2,6 ms) |
| D | 3 h | la plus longue | 2 h 54, 5,98 km, 219 m (0,1 ms) | aucune boucle trouvée (0,0 ms) |
| D | 3 h | le plus de dénivelé | 2 h 54, 5,98 km, 219 m (0,1 ms) | aucune boucle trouvée (0,0 ms) |
| D | 4 h | la plus longue | 3 h 58, 7,48 km, 325 m (0,0 ms) | 3 h 40, 5,72 km, 343 m (0,1 ms) |
| D | 4 h | le plus de dénivelé | 3 h 50, 6,34 km, 347 m (0,0 ms) | 3 h 40, 5,72 km, 343 m (0,2 ms) |

Le navigateur arrondit `performance.now()` à environ 0,1 ms : « 0,0 ms » signifie un calcul plus court que cela.

## Optimisation (étape 14) : la qualité des boucles

Nous avons choisi **un seul axe**, comme demandé : **la qualité des boucles**, pour les 4 combinaisons (2 critères × 2 types). Le but est de trouver **la meilleure boucle possible**, et de savoir si c'est **garanti**.

### Réponses aux questions de la consigne

**1. Pourquoi les méthodes des étapes 9 à 12 ne trouvaient-elles pas toujours la meilleure boucle ?**

Elles ne testaient qu'une petite partie des boucles possibles :

- **avec réutilisation** : seulement des **allers-retours** (un seul demi-tour), et seulement sur le chemin **le plus rapide** vers chaque nœud ;
- **sans réutilisation** : seulement l'aller **le plus rapide** vers chaque nœud, puis le retour le plus rapide sans les chemins de l'aller.

Exemple concret : au point A (Berne), en 2 h, sans réutilisation, l'ancienne méthode trouvait **4,29 km**, alors qu'il existe une boucle de **5,95 km**.

**2. Combien existe-t-il de boucles possibles ? Est-il réaliste de toutes les essayer ?**

Nombre de boucles au point A :

| Durée max | Sans réutilisation | Avec réutilisation |
|---|---|---|
| 1 h | 0 | 74 |
| 2 h | 4 | 154 052 |
| 3 h | 14 | environ 2,5 × 10¹⁴ |
| 4 h | 622 | environ 10³³ |
| 5 h | 30 914 | — |
| 6 h | plus de 1,7 million (recherche arrêtée après 20 s) | — |

Une boucle de 4 h passe par une vingtaine de chemins, et à presque chaque croisement on a 2 ou 3 directions possibles : le nombre de boucles est multiplié par environ 50 à chaque heure.

- **Sans réutilisation**, les essayer toutes est réaliste jusqu'à environ 4 à 5 h, mais pas au-delà.
- **Avec réutilisation**, c'est impossible, même en 3 h.

On peut éviter d'en essayer une partie : si, depuis un croisement, même le **retour le plus rapide** au départ dépasse la durée maximale, on sait d'avance qu'aucune boucle n'est possible par là, et on n'y va pas (**élagage**).

**3. Le problème est-il aussi difficile avec et sans réutilisation ?**

Non :

- **Avec réutilisation**, pour la suite du trajet, il suffit de savoir **où l'on est** et **à quelle minute**. Le trajet déjà fait n'a pas d'importance. On peut donc remplir un tableau minute par minute (**programmation dynamique**) au lieu d'essayer toutes les boucles. C'est possible parce que nos durées sont des minutes entières.
- **Sans réutilisation**, la suite dépend de **tous les chemins déjà utilisés**, qui sont interdits. Il faut donc essayer les trajets un par un, et leur nombre explose. C'est un problème réputé difficile en informatique (proche du « plus long chemin »).

### Principe de nos algorithmes

**Avec réutilisation : programmation dynamique** (`findLoop` dans `loops.js`)

- Pour chaque minute de 0 à la durée maximale, et pour chaque croisement, on retient **la meilleure valeur** (longueur ou montée) pour y être à cette minute, et **par quel chemin** on y est arrivé.
- La meilleure boucle est la meilleure valeur au **départ**, toutes minutes confondues. On la reconstruit en remontant le temps.
- Environ 163 croisements × 240 minutes en 4 h : **moins de 10 ms**.
- **Garantie : toujours.** La boucle trouvée est la meilleure possible selon le critère.

**Sans réutilisation : recherche en profondeur avec élagage** (`findLoopWithoutReuse` dans `loops.js`)

- Depuis le départ, on avance chemin par chemin (fonction récursive `explore`). Chaque fois qu'on revient au départ, on note la boucle si elle est meilleure. Puis on revient en arrière pour essayer la direction suivante.
- **Élagage** : avant de prendre un chemin, on vérifie qu'on pourra encore revenir à temps. Les durées de retour sont calculées une fois au début avec Dijkstra (`findFastestDurations`).
- **Limite de temps** : après 2 s (`TIME_LIMIT`), la recherche s'arrête, et le panneau affiche la meilleure boucle trouvée avec le message « Recherche arrêtée car trop longue : ce n'est peut-être pas la meilleure boucle ».
- **Garantie : seulement si la recherche va jusqu'au bout.** C'est le cas pour les 4 points de référence en 3 h et en 4 h. En revanche, depuis certains croisements d'un réseau dense (par exemple en 4 h au nord de Berne), ou au-delà d'environ 5 h, la recherche est arrêtée.

### Limites

- **Avec réutilisation, la meilleure boucle selon le critère n'est pas une bonne randonnée.** Elle fait des allers-retours sur les mêmes chemins. À Liebefeld en 3 h, la boucle avec le plus de dénivelé (260 m) utilise 3 chemins seulement, mais en 14 passages : elle monte et redescend 5 fois la même pente. La plus longue fait 10 allers-retours sur un chemin plat de 276 m. Au point A en 24 h : 91,66 km sur 6 chemins seulement. Pour nous, les vraies randonnées sont les boucles **sans réutilisation**.
- **Sans réutilisation**, la page peut se figer jusqu'à 2 s pendant le calcul, et au-delà la boucle n'est plus garantie.
- Les boucles restent limitées à la **zone chargée** (carré de 6 km autour du clic).

### Idées testées mais non retenues

- **Une 2e règle d'élagage**, « cette boucle ne pourra pas être meilleure » : on ne peut pas gagner plus de 70 m de longueur, ni plus de 5 m de montée, par minute restante. Le gain a été faible (au point A, 73 recherches arrêtées au lieu de 86 sur 652), car la borne est trop large. Nous ne l'avons pas gardée, pour que le code reste simple.
- **Tout essayer avec réutilisation** : impossible (environ 10³³ boucles en 4 h). La programmation dynamique le remplace.
- **Charger les altitudes par paquets** (plusieurs chemins dans une requête, au plus 2000 points) : testé, 213 → 8 requêtes au point A et un chargement environ 2 fois plus rapide, avec exactement les mêmes altitudes. Avec des paquets de 5000 points (le maximum du service), seulement 5 requêtes, mais un chargement **pas plus rapide**, car il y a moins de travail en parallèle. Non retenu, car cela concerne un autre axe (le chargement).

### Tableau des mesures après l'optimisation

Mesures du 07.12.2026, dans les mêmes conditions qu'à l'étape 13 (clic exact sur les 4 points de référence). Le chargement n'a pas changé.

| Point | Coordonnées | Chemins | Nœuds | Requêtes | Temps de chargement |
|---|---|---|---|---|---|
| A Berne | 2600359.1, 1200136.3 | 211 | 163 | 213 | 0,36 s |
| B Gurten | 2600993.2, 1196732.2 | 130 | 107 | 131 | 0,14 s |
| C Neuchâtel | 2563499.7, 1207110.9 | 90 | 73 | 91 | 0,21 s |
| D Leysin | 2568089.6, 1130826.9 | 110 | 94 | 111 | 0,23 s |

| Point | Durée max | Critère | Avec réutilisation | Sans réutilisation |
|---|---|---|---|---|
| A | 3 h | la plus longue | 3 h 00, 10,80 km, 48 m (7,1 ms) | 3 h 00, 8,43 km, 125 m (5,1 ms) |
| A | 3 h | le plus de dénivelé | 3 h 00, 2,57 km, 326 m (5,7 ms) | 2 h 43, 7,15 km, 127 m (1,6 ms) |
| A | 4 h | la plus longue | 3 h 56, 14,56 km, 50 m (9,2 ms) | 4 h 00, 12,13 km, 144 m (33,5 ms) |
| A | 4 h | le plus de dénivelé | 4 h 00, 3,43 km, 434 m (7,4 ms) | 3 h 57, 9,83 km, 210 m (29,8 ms) |
| B | 3 h | la plus longue | 2 h 56, 8,40 km, 123 m (3,6 ms) | 3 h 00, 5,39 km, 243 m (0,9 ms) |
| B | 3 h | le plus de dénivelé | 3 h 00, 4,11 km, 288 m (2,7 ms) | 3 h 00, 5,39 km, 243 m (0,5 ms) |
| B | 4 h | la plus longue | 4 h 00, 11,58 km, 165 m (3,2 ms) | 3 h 57, 9,16 km, 240 m (2,0 ms) |
| B | 4 h | le plus de dénivelé | 3 h 56, 5,01 km, 396 m (6,2 ms) | 3 h 51, 5,79 km, 352 m (2,0 ms) |
| C | 3 h | la plus longue | 3 h 00, 9,55 km, 87 m (3,6 ms) | 2 h 46, 6,88 km, 157 m (0,7 ms) |
| C | 3 h | le plus de dénivelé | 3 h 00, 4,38 km, 279 m (2,8 ms) | 2 h 46, 5,74 km, 198 m (0,8 ms) |
| C | 4 h | la plus longue | 4 h 00, 12,93 km, 113 m (2,2 ms) | 4 h 00, 9,34 km, 248 m (1,2 ms) |
| C | 4 h | le plus de dénivelé | 4 h 00, 5,85 km, 372 m (3,7 ms) | 3 h 57, 8,14 km, 286 m (1,7 ms) |
| D | 3 h | la plus longue | 2 h 44, 6,33 km, 182 m (0,1 ms) | aucune boucle (0,8 ms) |
| D | 3 h | le plus de dénivelé | 2 h 54, 5,98 km, 219 m (0,1 ms) | aucune boucle (1,0 ms) |
| D | 4 h | la plus longue | 3 h 52, 9,48 km, 238 m (0,3 ms) | 3 h 40, 5,72 km, 343 m (0,2 ms) |
| D | 4 h | le plus de dénivelé | 3 h 50, 6,34 km, 347 m (0,2 ms) | 3 h 40, 5,72 km, 343 m (0,5 ms) |

### Comparaison des deux tableaux

- **Aucune boucle n'est moins bonne qu'avant**, et toutes passent la vérification (`isValidLoop`). Nous l'avons aussi vérifié depuis **tous les croisements** des 4 zones, de 1 h à 4 h, avec les 2 critères : 3496 boucles avec réutilisation et 3496 sans, **toutes valides**, **aucune moins bonne**. Sans réutilisation, 94 de ces 3496 recherches ont été arrêtées par la limite de 2 s.
- **Avec réutilisation, 14 combinaisons sur 16 sont améliorées**, souvent beaucoup : au point A en 3 h, 8,11 → **10,80 km** et 175 → **326 m**. Au point C en 3 h, 6,75 → **9,55 km**. Les 2 autres (D, le plus de dénivelé) étaient déjà les meilleures possibles. Mais ces boucles « optimales » font des allers-retours sur les mêmes chemins (voir les limites).
- **Sans réutilisation, 7 combinaisons sur 16 sont améliorées** : au point A en 4 h, 10,61 → **12,13 km** et 199 → **210 m** ; au point C en 4 h, 233 → **286 m** ; au point B en 4 h, 310 → **352 m**. Les 9 autres ne changent pas : l'ancienne méthode trouvait déjà la meilleure boucle, et maintenant **nous savons qu'elle est la meilleure**. À Leysin en 3 h, nous savons maintenant qu'**il n'existe aucune boucle** sans réutilisation.
- **Temps de calcul** : tous les calculs prennent moins de 35 ms, et aucune recherche n'a été arrêtée pour ces 32 mesures. Dans les mêmes conditions, l'ancienne méthode sans réutilisation prenait 40 à 93 ms au point A : la recherche complète, grâce à l'élagage, est même plus rapide qu'elle. La programmation dynamique prend un peu plus de temps que l'ancien aller-retour (jusqu'à 9 ms au lieu de moins de 4 ms), ce qui reste imperceptible.
