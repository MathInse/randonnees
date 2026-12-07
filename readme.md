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