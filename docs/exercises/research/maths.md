# Mathématiques au lycée : exercices jouables (recherche)

> Recherche pour Wael Academy, 21/11/2026. Source unique, en lecture seule : `C:\Projects\Doc project\programme-tunisie\programme_complet.md` (les fichiers de `parts/` en sont un découpage identique). Chaque section cite les plages de lignes utilisées.
> Portée : les mathématiques de la 1ère année secondaire au Bac, toutes sections. L'app est en arabe (RTL), mais les maths du lycée sont enseignées en français : les énoncés ci-dessous sont donc en français, et seule l'interface qui les entoure est en arabe.

## Intro

**But.** Rendre chaque compétence du programme *jouable*, à la manière de Brilliant ou de Duolingo : l'élève manipule, glisse, construit ou prédit, puis voit l'effet de son geste. Le QCM reste un appoint. Pour chaque niveau et chaque section, on donne :

1. un tableau **Chapitre | Compétences | Types d'exercices** ;
2. un **item exemple** par type d'exercice, fidèle au programme, avec la réponse et le feedback affiché après coup.

**Regroupements.** Les sections qui partagent le même programme sont traitées ensemble :
- 2ème Sciences et 2ème TI ont un programme identique ;
- 3ème Math et 3ème Sciences expérimentales ont un tronc commun, et la colonne *Sect.* signale les chapitres propres à une seule des deux ;
- il en va de même pour Bac Math et Bac Sciences expérimentales.

Quand un chapitre reprend un chapitre déjà traité plus haut, on renvoie à ses items (« voir § ») et on ajoute au moins un item propre au niveau.

**Fiabilité de la source.** Elle signale elle-même plusieurs programmes *reconstitués* ou *à vérifier* :
- Bac Sciences techniques, Bac Sciences de l'informatique, Bac Lettres, Bac Économie et gestion et Bac Sport : contenus déduits des sujets 2024-2025 ;
- 3ème Sport : seul le sommaire du manuel est disponible.

Ces sections sont marquées ⚠ et à revalider avant production.

### Catalogue d'archétypes (codes utilisés dans les tableaux)

| Code | Archétype | Geste principal |
|---|---|---|
| `mcq` | QCM | toucher une option |
| `multi` | choix multiple | cocher plusieurs options |
| `swipe` | vrai/faux par balayage | glisser à droite (vrai) ou à gauche (faux) |
| `keypad` | réponse numérique au pavé | saisir un nombre, une fraction, un radical, un intervalle |
| `slider` | estimation au curseur | régler une valeur sur une échelle continue |
| `numline` | placement sur une droite graduée | glisser des jetons sur un axe, colorier un intervalle |
| `order` | remise en ordre | glisser des cartes pour les ranger |
| `bucket` | tri dans des bacs | glisser chaque carte dans la bonne catégorie |
| `match` | paires | relier deux colonnes |
| `blank` | texte à trous | déposer un terme de la banque dans un trou |
| `hotspot` | point chaud sur une figure | toucher une zone d'une figure ou d'un graphe |
| `plot` | tracé sur un graphe | placer des points, tracer une droite, colorier une région |
| `params` | curseurs de paramètres | modifier a, b, k, ω… et voir la courbe ou la figure changer |
| `balance` | tuiles algébriques ou balance | faire la même opération sur les deux plateaux, assembler des tuiles x², x, 1 |
| `steps` | résolution guidée | choisir la prochaine étape correcte |
| `tiles` | expression à construire | assembler une expression avec des tuiles |
| `construct` | construction géométrique | glisser des points, tracer à la règle et au compas virtuels |
| `table` | tableau à compléter | remplir les cellules |
| `tree` | arbre de probabilités | compléter les branches, suivre un chemin |
| `flash` | carte mémoire auto-évaluée | retourner la carte, puis « je savais » ou « à revoir » |
| `signtab` **NEW** | tableau de signes ou de variations | déposer +, −, 0, ↗, ↘ et des valeurs dans les cases |
| `circle` **NEW** | cercle trigonométrique | glisser un point sur le cercle, colorier les arcs solutions |
| `cobweb` **NEW** | escalier ou toile d'une suite récurrente | tracer pas à pas uₙ → uₙ₊₁ entre y = f(x) et y = x |
| `rects` **NEW** | rectangles d'aire (intégrale) | régler n et les bornes, comparer l'aire approchée à l'aire exacte |
| `argand` **NEW** | plan complexe | glisser un point d'affixe z, lire le module et l'argument |
| `space3d` **NEW** | vue 3D manipulable | tourner un solide, toucher une arête, une face ou une section |
| `graph` **NEW** | graphe (sommets et arêtes) | tracer des arêtes, colorier des sommets, toucher un chemin |
| `bits` **NEW** | interrupteurs de numération | allumer ou éteindre des chiffres en base 2, 8 ou 16 |
| `matrix` **NEW** | grille de matrice | remplir une matrice, appliquer une opération de pivot sur une ligne |
| `linefit` **NEW** | ajustement de droite | glisser une droite dans un nuage de points, voir les résidus |
| `transfo` **NEW** | bac à sable de transformations | composer des symétries, rotations, homothéties et voir l'image |
| `simulate` **NEW** | simulation aléatoire | lancer N expériences, voir la fréquence se stabiliser |

Format d'un item : **[code]** énoncé → **Réponse :** … · **Feedback :** …

---

## 1. 1ère année secondaire (tronc commun)

*Source : L7182-7262 (programme officiel 2005, 4 h/semaine, coef. 3).*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| 1. Les angles | Reconnaître les angles adjacents, complémentaires, supplémentaires, opposés par le sommet, correspondants, alternes-internes. Utiliser l'angle inscrit et l'angle au centre. Connaître la bissectrice comme lieu géométrique. | `hotspot` `keypad` `bucket` `construct` |
| 2. Thalès et réciproque | Calculer une longueur. Démontrer un parallélisme. Construire une quatrième proportionnelle, partager un segment. | `keypad` `swipe` `construct` |
| 3. Trigonométrie et Pythagore | Utiliser cos, sin et tan d'un angle aigu, le théorème de Pythagore et sa réciproque, les relations métriques. | `match` `keypad` `swipe` `slider` |
| 4. Vecteurs et translations | Construire l'image d'un point ou d'une figure. Utiliser l'égalité de vecteurs et le parallélogramme. | `construct` `hotspot` `swipe` |
| 5. Somme de vecteurs, colinéarité | Appliquer la relation de Chasles. Multiplier un vecteur par un réel. Prouver un alignement. Placer le centre de gravité. | `tiles` `swipe` `construct` |
| 6. Activités dans un repère | Calculer une abscisse, un milieu, une distance ; les coordonnées et composantes d'un vecteur. | `numline` `keypad` `plot` |
| 7. Quart de tour | Construire l'image d'un point ou d'une figure. Construire un polygone régulier. | `hotspot` `construct` `swipe` |
| 8. Sections planes d'un solide | Identifier les sections d'un prisme, d'une pyramide, d'un cylindre, d'un cône, d'une sphère. Connaître l'effet d'un agrandissement sur les aires et les volumes. | `space3d` `keypad` `bucket` |
| 9. Activités numériques I | Décomposer en facteurs premiers. Calculer un PGCD, un PPCM. Utiliser le cardinal d'un ensemble et l'arbre de choix. | `tiles` `keypad` `bucket` `tree` |
| 10. Activités numériques II | Calculer dans ℝ (puissances, racines). Distinguer rationnels et irrationnels. Utiliser l'ordre et la valeur absolue. Calculer des pourcentages et des intérêts. | `numline` `bucket` `keypad` `slider` |
| 11. Activités algébriques | Développer, factoriser, utiliser les identités remarquables. | `balance` `match` `steps` |
| 12. Fonctions linéaires | Déterminer f à partir d'une valeur. Représenter f. Reconnaître la proportionnalité. | `table` `plot` `params` |
| 13. Équations et inéquations du 1er degré | Résoudre algébriquement. Étudier le signe d'un binôme. | `balance` `numline` `signtab` |
| 14. Fonctions affines | Trouver l'expression d'une fonction affine. La représenter. Résoudre une inéquation graphiquement. | `params` `keypad` `hotspot` |
| 15. Systèmes 2×2 | Résoudre algébriquement et graphiquement. Traiter des problèmes de rencontre. | `plot` `steps` `keypad` |
| 16. Statistiques | Calculer effectifs et fréquences. Lire et choisir des diagrammes. Calculer moyenne, médiane, mode, étendue. | `order` `keypad` `slider` `match` |

**Items exemples**

*1. Les angles*
- **[hotspot]** Deux parallèles (d) et (d′) sont coupées par une sécante, et l'angle α est marqué en A. Touche l'angle alterne-interne à α. → **Réponse :** l'angle en B, de l'autre côté de la sécante et entre les parallèles. · **Feedback :** « Alternes-internes » signifie : de part et d'autre de la sécante, à l'intérieur des deux parallèles. Comme (d) // (d′), ces deux angles sont égaux.
- **[keypad]** L'angle au centre AÔB mesure 110°. Que mesure l'angle inscrit AMB qui intercepte le même arc ? → **Réponse :** 55°. · **Feedback :** Un angle inscrit vaut la moitié de l'angle au centre qui intercepte le même arc.
- **[bucket]** Range les paires (30°, 60°), (120°, 60°), (45°, 45°), (100°, 80°), (35°, 55°) dans les bacs « complémentaires » ou « supplémentaires ». → **Réponse :** complémentaires : (30, 60), (45, 45), (35, 55) ; supplémentaires : (120, 60), (100, 80). · **Feedback :** Des angles complémentaires totalisent 90°, des angles supplémentaires 180°.
- **[construct]** Déplace M jusqu'à ce que ses distances aux côtés [Ox) et [Oy), affichées en direct, soient égales. → **Réponse :** n'importe quel point de la bissectrice de xÔy. · **Feedback :** La bissectrice d'un angle est l'ensemble des points équidistants de ses deux côtés.

*2. Thalès*
- **[keypad]** Dans ABC, M ∈ [AB] et N ∈ [AC] avec (MN) // (BC). On donne AM = 3, AB = 5 et AC = 10. Calcule AN. → **Réponse :** 6. · **Feedback :** D'après Thalès, AM/AB = AN/AC, donc AN = 10 × 3/5 = 6.
- **[swipe]** « A, M, B et A, N, C sont alignés dans cet ordre, AM/AB = 2/5 et AN/AC = 4/10, donc (MN) // (BC). » → **Réponse :** Vrai. · **Feedback :** C'est la réciproque de Thalès : les rapports sont égaux (2/5 = 4/10) et les points sont dans le même ordre.
- **[construct]** Partage [AB] en 3 parties égales. Gradue la demi-droite auxiliaire [Ax), relie la 3e graduation à B, puis fais glisser les parallèles. → **Réponse :** les deux parallèles coupent [AB] aux tiers. · **Feedback :** Les parallèles conservent les rapports (Thalès) : 3 graduations égales sur [Ax) donnent 3 segments égaux sur [AB].

*3. Trigonométrie et Pythagore*
- **[match]** ABC est rectangle en A. Associe cos B, sin B et tan B à AB/BC, AC/BC et AC/AB. → **Réponse :** cos B ↔ AB/BC ; sin B ↔ AC/BC ; tan B ↔ AC/AB. · **Feedback :** cos = adjacent/hypoténuse, sin = opposé/hypoténuse, tan = opposé/adjacent.
- **[keypad]** ABC est rectangle en A, avec BC = 10 et B̂ = 30°. Calcule AC. → **Réponse :** 5. · **Feedback :** sin 30° = AC/BC, donc AC = 10 × 0,5 = 5.
- **[swipe]** « Un triangle de côtés 6, 8 et 11 est rectangle. » → **Réponse :** Faux. · **Feedback :** 6² + 8² = 100, alors que 11² = 121. La réciproque de Pythagore ne s'applique pas.
- **[slider]** Estime l'angle aigu B̂ tel que tan B̂ = 1. → **Réponse :** 45° (tolérance ± 2°). · **Feedback :** tan B̂ = 1 signifie que les deux côtés de l'angle droit sont égaux : le triangle est rectangle isocèle.

*4. Vecteurs et translations*
- **[construct]** Place M′, image de M par la translation de vecteur AB→. → **Réponse :** M′ tel que ABM′M soit un parallélogramme. · **Feedback :** MM′→ = AB→ équivaut à dire que ABM′M est un parallélogramme (éventuellement aplati).
- **[hotspot]** Le quadrillage montre 4 triangles et le vecteur u→ (3 ; 1). Touche l'image de T par la translation t_u→. → **Réponse :** le triangle décalé de 3 carreaux à droite et d'1 vers le haut. · **Feedback :** Une translation fait glisser la figure sans la tourner ni la retourner.
- **[swipe]** « Si AB→ = DC→, alors ABCD est un parallélogramme. » → **Réponse :** Vrai. · **Feedback :** C'est la caractérisation vectorielle du parallélogramme ABCD (pris dans cet ordre).

*5. Somme de vecteurs et colinéarité*
- **[tiles]** Avec les tuiles AB→, BC→, CB→ et BA→, construis le vecteur AC→. → **Réponse :** AB→ + BC→. · **Feedback :** Relation de Chasles : on « passe par » B.
- **[swipe]** « Si u→ = −2v→, alors u→ et v→ sont colinéaires. » → **Réponse :** Vrai. · **Feedback :** Deux vecteurs sont colinéaires dès que l'un est un multiple réel de l'autre, quel que soit le signe.
- **[construct]** Glisse G sur la médiane [AA′] pour qu'il soit le centre de gravité du triangle. → **Réponse :** AG = (2/3)AA′. · **Feedback :** Le centre de gravité est situé aux deux tiers de chaque médiane en partant du sommet.

*6. Activités dans un repère*
- **[numline]** Sur une droite graduée, A a pour abscisse −2 et B pour abscisse 5. Place le milieu I de [AB]. → **Réponse :** 1,5. · **Feedback :** x_I = (x_A + x_B)/2 = 3/2.
- **[keypad]** Dans un repère orthonormé, A(1 ; 2) et B(4 ; 6). Calcule AB. → **Réponse :** 5. · **Feedback :** AB = √(3² + 4²) = √25.
- **[plot]** A(1 ; 3). Place C tel que AC→ ait pour composantes (2 ; −1). → **Réponse :** C(3 ; 2). · **Feedback :** x_C = 1 + 2 et y_C = 3 − 1.

*7. Quart de tour*
- **[hotspot]** Touche, parmi 4 candidats, l'image de M par le quart de tour direct de centre O. → **Réponse :** le point M′ tel que OM′ = OM, avec un angle de 90° dans le sens inverse des aiguilles d'une montre. · **Feedback :** « Direct » désigne le sens trigonométrique.
- **[construct]** O et A sont donnés. Construis le carré ABCD de centre O par quarts de tour successifs. → **Réponse :** B, C et D sont les images successives de A. · **Feedback :** Un carré est invariant par le quart de tour de centre O.
- **[swipe]** « Un quart de tour conserve les distances. » → **Réponse :** Vrai. · **Feedback :** C'est une rotation : elle conserve longueurs, angles et alignement.

*8. Sections planes*
- **[space3d]** Fais tourner la pyramide à base carrée, puis coupe-la par un plan parallèle à la base. Quelle est la forme de la section ? → **Réponse :** un carré. · **Feedback :** La section parallèle à la base est une réduction de cette base.
- **[keypad]** On réduit un cône à l'échelle 1/2. Son volume initial est de 80 cm³. Quel est le nouveau volume ? → **Réponse :** 10 cm³. · **Feedback :** Les volumes sont multipliés par k³ = 1/8.
- **[bucket]** Range « plan parallèle à l'axe » et « plan perpendiculaire à l'axe » d'un cylindre sous la bonne forme de section. → **Réponse :** parallèle à l'axe → rectangle ; perpendiculaire → disque. · **Feedback :** Fais tourner le cylindre pour voir les deux coupes.

*9. Activités numériques I*
- **[tiles]** Décompose 360 avec les tuiles 2, 3, 5 et des exposants. → **Réponse :** 2³ × 3² × 5. · **Feedback :** 360 = 8 × 45 = 2³ × 9 × 5.
- **[keypad]** Calcule PGCD(84 ; 126). → **Réponse :** 42. · **Feedback :** 84 = 2²·3·7 et 126 = 2·3²·7. On garde les facteurs communs avec le plus petit exposant : 2·3·7 = 42.
- **[bucket]** Range 2, 9, 17, 21, 29, 51, 57, 61 en « premiers » et « non premiers ». → **Réponse :** premiers : 2, 17, 29, 61 ; non premiers : 9, 21, 51 (= 3·17), 57 (= 3·19). · **Feedback :** 51 et 57 sont des pièges fréquents : la somme de leurs chiffres est divisible par 3.
- **[tree]** Un menu comporte 3 entrées, 2 plats et 2 desserts. Construis l'arbre de choix. Combien de menus différents ? → **Réponse :** 12. · **Feedback :** Chaque niveau multiplie le nombre de branches : 3 × 2 × 2.

*10. Activités numériques II*
- **[numline]** Place √2, −3/2, π et 1,4 sur la droite graduée. → **Réponse :** −1,5 < 1,4 < √2 ≈ 1,414 < π. · **Feedback :** 1,4 et √2 sont très proches : zoome pour les départager.
- **[bucket]** Range 0,333…, √9, √5, 22/7, π et −4 en « rationnels » et « irrationnels ». → **Réponse :** rationnels : 0,333… (= 1/3), √9 (= 3), 22/7, −4 ; irrationnels : √5, π. · **Feedback :** 22/7 n'est qu'une approximation de π : c'est un rationnel.
- **[keypad]** Un article coûte 80 D. Quel est son prix après une remise de 15 % ? → **Réponse :** 68 D. · **Feedback :** 80 × (1 − 0,15) = 68.
- **[slider]** On place 1 000 D à 5 % d'intérêts composés pendant 2 ans. Estime le capital final. → **Réponse :** 1 102,50 D (tolérance ± 5). · **Feedback :** 1 000 × 1,05². Avec des intérêts simples, on n'obtiendrait que 1 100 D.

*11. Activités algébriques*
- **[balance]** Avec les tuiles x², x et 1, assemble un carré dont l'aire vaut x² + 6x + 9. → **Réponse :** un carré de côté x + 3. · **Feedback :** x² + 6x + 9 = (x + 3)² : le carré se ferme exactement avec 9 tuiles unité.
- **[match]** Associe (a − b)², (a + b)(a − b) et (a + b)² à leurs développements. → **Réponse :** a² − 2ab + b² ; a² − b² ; a² + 2ab + b². · **Feedback :** Ce sont les trois identités remarquables.
- **[steps]** Factorise 4x² − 9. Choisis la prochaine étape. → **Réponse :** reconnaître a² − b² avec a = 2x et b = 3, puis écrire (2x − 3)(2x + 3). · **Feedback :** Développer d'abord serait un détour inutile.

*12. Fonctions linéaires*
- **[table]** f est linéaire et f(2) = 6. Complète le tableau pour x = −1, 0, 3, 5. → **Réponse :** −3, 0, 9, 15. · **Feedback :** f(x) = 3x : le tableau est un tableau de proportionnalité de coefficient 3.
- **[plot]** Trace f(x) = −2x en plaçant un deuxième point. → **Réponse :** par exemple (1 ; −2). · **Feedback :** La droite d'une fonction linéaire passe toujours par l'origine.
- **[params]** Règle a pour que la droite y = ax passe par A(4 ; 2). → **Réponse :** a = 0,5. · **Feedback :** a = y_A/x_A.

*13. Équations et inéquations du 1er degré*
- **[balance]** 3x + 5 = 20 : enlève 5 de chaque plateau, puis partage en 3. → **Réponse :** x = 5. · **Feedback :** Ce qu'on fait sur un plateau, on le fait sur l'autre.
- **[numline]** Résous −2x + 4 > 0 et colorie l'ensemble des solutions. → **Réponse :** ]−∞ ; 2[. · **Feedback :** Diviser par −2 change le sens de l'inégalité.
- **[signtab]** Complète le tableau de signes de 3x − 6. → **Réponse :** − avant 2, 0 en 2, + après. · **Feedback :** a = 3 > 0 : le binôme a le signe de a à droite de sa racine.

*14. Fonctions affines*
- **[params]** Règle a et b pour que f(0) = −1 et f(2) = 3. → **Réponse :** a = 2, b = −1. · **Feedback :** b est l'ordonnée à l'origine et a = (3 − (−1))/(2 − 0).
- **[keypad]** f est affine, f(1) = 4 et f(3) = 10. Calcule a. → **Réponse :** 3. · **Feedback :** a = (10 − 4)/(3 − 1).
- **[hotspot]** On trace f(x) = x − 1 et g(x) = −x + 3. Touche la partie de l'axe des x où f(x) ≥ g(x). → **Réponse :** x ≥ 2. · **Feedback :** À droite du point d'intersection (2 ; 1), la droite de f est au-dessus de celle de g.

*15. Systèmes 2×2*
- **[plot]** Trace x + y = 5 et x − y = 1, puis touche leur intersection. → **Réponse :** (3 ; 2). · **Feedback :** La solution du système est le point commun aux deux droites.
- **[steps]** Système : y = 2x − 1 et 3x + y = 9. Choisis la méthode, puis chaque étape. → **Réponse :** substitution, 3x + 2x − 1 = 9, x = 2, y = 3. · **Feedback :** y est déjà isolé : la substitution est la voie la plus directe.
- **[keypad]** A et B sont distants de 60 km. Deux cyclistes partent en même temps l'un vers l'autre, à 20 km/h et 10 km/h. Après combien d'heures se rencontrent-ils ? → **Réponse :** 2 h. · **Feedback :** Ils se rapprochent de 20 + 10 = 30 km par heure, donc t = 60/30.

*16. Statistiques*
- **[order]** Range les notes 12, 7, 15, 9, 10, puis touche la médiane. → **Réponse :** 7, 9, 10, 12, 15 ; la médiane est 10. · **Feedback :** Avec 5 valeurs, la médiane est la 3e.
- **[keypad]** Calcule la moyenne de la série : note 8 (effectif 2), note 12 (effectif 2), note 14 (effectif 1). → **Réponse :** 10,8. · **Feedback :** (16 + 24 + 14)/5 = 54/5.
- **[slider]** Déplace le pivot sous le diagramme en bâtons des valeurs 2, 4, 4, 6 jusqu'à ce qu'il soit en équilibre. → **Réponse :** 4. · **Feedback :** Le point d'équilibre d'un diagramme en bâtons est la moyenne.
- **[match]** Associe chaque situation à un diagramme : évolution dans le temps, parts d'un tout, classes continues. → **Réponse :** série chronologique ; diagramme circulaire ; histogramme.

---

## 2. 2ème année : Sciences et Technologies de l'informatique (programme identique)

*Source : L7825-7995 (2ème Sciences, manuel CNP en 2 tomes, 5 h/semaine) ; L8389-8425 (2ème TI, « Identique à la 2ème Sciences »).*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| T1-1. Calcul dans IR | Utiliser les ensembles de nombres, les pourcentages, les identités. Comparer a, a², √a, 1/a. Manipuler radicaux et valeur absolue (distance). | `swipe` `numline` `blank` |
| T1-2. Problèmes du 1er et du 2nd degré | Utiliser la forme canonique et Δ (ou Δ′). Exploiter somme et produit des racines. Étudier le signe du trinôme. Modéliser. | `keypad` `steps` `params` `signtab` |
| T1-3. Polynômes | Utiliser degré, égalité, racine. Factoriser par (x − a). | `keypad` `steps` `swipe` |
| T1-4. Arithmétique | Utiliser division euclidienne, critères de divisibilité (2, 3, 4, 5, 8, 9, 11, 25) et restes. | `bucket` `keypad` `swipe` |
| T1-5. Calcul vectoriel | Utiliser base, composantes, déterminant (colinéarité), norme, orthogonalité. | `keypad` `plot` |
| T1-6. Barycentre | Construire le barycentre de 2 ou 3 points. Utiliser l'associativité et le centre de gravité. | `construct` `params` `keypad` |
| T1-7. Translations | Construire des images. Connaître les conservations. Résoudre des problèmes de lieu. Pavages. | `swipe` `construct` `hotspot` |
| T1-8. Homothéties | Utiliser centre et rapport. Savoir que les distances sont multipliées par \|k\|. Construire des images. | `params` `keypad` `construct` |
| T1-9. Rotations | Utiliser le radian. Construire l'image par une rotation d'angle dans [0, π]. Repérer les figures invariantes. | `match` `construct` `hotspot` |
| T2-1. Suites arithmétiques | Utiliser terme général, somme, représentation graphique. | `table` `keypad` `plot` |
| T2-2. Suites géométriques | Utiliser terme général, somme. Modéliser des intérêts. | `keypad` `slider` `bucket` |
| T2-3. Généralités sur les fonctions | Lire domaine, extrema, variations, parité et symétries sur un graphe. | `bucket` `hotspot` `swipe` |
| T2-4. Fonctions de référence | Étudier ax² + bx + c (sommet, axe) et (ax + b)/(cx + d) (asymptotes, centre). | `params` `keypad` `match` |
| T2-5. Trigonométrie et mesure | Calculer sin, cos, tg, cotg sur [0, π]. Appliquer la loi des sinus, l'aire ½ab sin C, Al-Kashi. | `circle` `keypad` `match` |
| T2-6. Géométrie analytique | Écrire l'équation d'une droite. Utiliser vecteur directeur et vecteur normal. Calculer la distance d'un point à une droite. Étudier un cercle. | `keypad` `blank` `plot` |
| T2-7. Droites et plans de l'espace | Déterminer un plan. Étudier les positions relatives. | `space3d` `bucket` `swipe` |
| T2-8. Parallélisme dans l'espace | Appliquer les théorèmes. Construire des sections planes. Utiliser la perspective cavalière. | `space3d` `swipe` `order` |
| T2-9. Orthogonalité dans l'espace | Reconnaître droite et plan orthogonaux, plan médiateur, plans perpendiculaires. | `space3d` `swipe` |
| T2-10. Statistiques | Calculer mode, médiane, quartiles, moyenne, variance, écart type. Simuler. | `keypad` `order` `simulate` |

**Items exemples**

*T1-1. Calcul dans IR*
- **[swipe]** « Pour tout réel a, a² ≥ a. » → **Réponse :** Faux. · **Feedback :** Contre-exemple : a = 0,5 donne a² = 0,25 < a. Entre 0 et 1, élever au carré fait diminuer.
- **[numline]** Pour a = 0,5, place a, a², √a et 1/a. → **Réponse :** 0,25 < 0,5 < ≈ 0,707 < 2. · **Feedback :** Si 0 < a < 1, alors a² < a < √a < 1/a.
- **[numline]** Colorie l'ensemble des x tels que |x − 3| ≤ 2. → **Réponse :** [1 ; 5]. · **Feedback :** |x − 3| est la distance de x à 3 : on garde les points à 2 unités au plus de 3.
- **[blank]** 1/(√3 − 1) = (√3 + __)/__ → **Réponse :** 1 et 2. · **Feedback :** On multiplie par la quantité conjuguée √3 + 1 : (√3 − 1)(√3 + 1) = 2.

*T1-2. 1er et 2nd degré*
- **[keypad]** Résous 2x² − 3x − 2 = 0. → **Réponse :** Δ = 25 ; x = 2 ou x = −1/2. · **Feedback :** x = (3 ± 5)/4.
- **[steps]** Mets x² + 6x + 5 sous forme canonique. → **Réponse :** (x + 3)² − 4. · **Feedback :** x² + 6x = (x + 3)² − 9. C'est la méthode géométrique d'Al-Khawarizmi : on complète le carré.
- **[params]** Fais varier c dans y = x² − 4x + c. Pour quelle valeur la parabole touche-t-elle l'axe des x en un seul point ? → **Réponse :** c = 4. · **Feedback :** Δ = 16 − 4c = 0 : le sommet est alors sur l'axe.
- **[keypad]** Trouve deux réels de somme 7 et de produit 12. → **Réponse :** 3 et 4. · **Feedback :** Ce sont les racines de X² − 7X + 12 = 0.
- **[signtab]** Signe de −x² + x + 2. → **Réponse :** − sur ]−∞ ; −1[, + sur ]−1 ; 2[, − sur ]2 ; +∞[. · **Feedback :** Le trinôme a le signe de a (ici négatif) à l'extérieur des racines.

*T1-3. Polynômes*
- **[keypad]** P(x) = x³ − 2x² − x + 2. Calcule P(1). → **Réponse :** 0. · **Feedback :** 1 est donc une racine, et P se factorise par (x − 1).
- **[steps]** Factorise P par (x − 1) par identification. → **Réponse :** P(x) = (x − 1)(x² − x − 2) = (x − 1)(x − 2)(x + 1). · **Feedback :** On identifie les coefficients de (x − 1)(ax² + bx + c).
- **[swipe]** « Le degré de P·Q est la somme des degrés de P et de Q (P et Q non nuls). » → **Réponse :** Vrai.

*T1-4. Arithmétique*
- **[bucket]** Range 1 233, 4 515 et 7 001 dans « divisible par 9 », « par 3 mais pas par 9 », « ni l'un ni l'autre ». → **Réponse :** 1 233 (somme des chiffres 9) ; 4 515 (somme 15) ; 7 001 (somme 8). · **Feedback :** Ce critère porte sur la somme des chiffres.
- **[keypad]** Quel est le reste de 2 347 dans la division par 4 ? → **Réponse :** 3. · **Feedback :** Seuls les deux derniers chiffres comptent : 47 = 4 × 11 + 3.
- **[swipe]** « 918 082 est divisible par 11. » → **Réponse :** Vrai. · **Feedback :** Somme alternée en partant de la droite : 2 − 8 + 0 − 8 + 1 − 9 = −22, qui est un multiple de 11.

*T1-5. Calcul vectoriel*
- **[keypad]** u→(2 ; 3) et v→(4 ; 6). Calcule det(u→, v→). → **Réponse :** 0. · **Feedback :** 2·6 − 3·4 = 0 : les vecteurs sont colinéaires.
- **[keypad]** u→(3 ; −1) et v→(2 ; k) sont orthogonaux. Trouve k. → **Réponse :** 6. · **Feedback :** xx′ + yy′ = 6 − k = 0.
- **[plot]** A(0 ; 0), B(3 ; 1), C(4 ; 3). Place D pour que ABCD soit un parallélogramme. → **Réponse :** D(1 ; 2). · **Feedback :** AD→ = BC→.

*T1-6. Barycentre*
- **[construct]** Glisse G, barycentre de (A, 1) et (B, 3), sur [AB]. → **Réponse :** AG = (3/4)AB. · **Feedback :** G est plus proche du point le plus « lourd ».
- **[params]** Règle les deux masses pour amener G au milieu de [AB]. → **Réponse :** deux masses égales et non nulles. · **Feedback :** Avec des masses égales, le barycentre est l'isobarycentre, c'est-à-dire le milieu.
- **[keypad]** A(0 ; 0), B(4 ; 0), C(0 ; 8). Donne les coordonnées du centre de gravité. → **Réponse :** (4/3 ; 8/3). · **Feedback :** On fait la moyenne des coordonnées des trois sommets.

*T1-7. Translations*
- **[swipe]** « L'image d'un cercle par une translation est un cercle de même rayon. » → **Réponse :** Vrai. · **Feedback :** Les distances sont conservées.
- **[construct]** Construis l'image de la droite (D) par t_u→ en ne déplaçant qu'un seul point. → **Réponse :** la parallèle à (D) passant par l'image de ce point. · **Feedback :** Une translation transforme une droite en une droite parallèle.
- **[hotspot]** Dans le pavage, touche le motif image du motif rouge par la translation de vecteur AB→. → **Réponse :** le motif décalé de AB→. · **Feedback :** Un pavage par translation reproduit le même motif sans rotation.

*T1-8. Homothéties*
- **[params]** Fais varier k dans h(O, k) appliquée à un triangle. Obtiens une image 4 fois plus grande en aire, de l'autre côté de O. → **Réponse :** k = −2. · **Feedback :** Les aires sont multipliées par k² = 4, et k < 0 place l'image de l'autre côté du centre.
- **[keypad]** Quel est le rayon de l'image d'un cercle de rayon 2 par h(O, 3) ? → **Réponse :** 6. · **Feedback :** Les distances sont multipliées par |k|.
- **[construct]** [AB] // [A′B′] et AB ≠ A′B′. Trouve le centre de l'homothétie qui envoie A sur A′ et B sur B′. → **Réponse :** l'intersection de (AA′) et (BB′). · **Feedback :** Un point et son image sont toujours alignés avec le centre.

*T1-9. Rotations*
- **[match]** Associe chaque angle en degrés à sa mesure en radians : 30°, 45°, 90°, 120°, 180°. → **Réponse :** π/6, π/4, π/2, 2π/3, π.
- **[construct]** Construis A′, image de A par la rotation directe de centre O et d'angle π/3. → **Réponse :** OAA′ est équilatéral, de sens direct. · **Feedback :** OA′ = OA et l'angle vaut 60°.
- **[hotspot]** Touche le centre de la rotation d'angle π/2 qui laisse le carré ABCD globalement invariant. → **Réponse :** le centre du carré. · **Feedback :** Un carré est invariant par les quarts de tour de centre O.

*T2-1. Suites arithmétiques*
- **[table]** u₀ = 3 et r = 4. Complète u₁ à u₄. → **Réponse :** 7, 11, 15, 19. · **Feedback :** Chaque terme s'obtient en ajoutant la raison.
- **[keypad]** u₀ = 2 et r = 3. Calcule la somme des 10 premiers termes. → **Réponse :** 155. · **Feedback :** u₉ = 29, donc S = 10 × (2 + 29)/2.
- **[plot]** Place les points (n ; uₙ) de la suite de la carte précédente, puis lis la raison sur le graphique. → **Réponse :** des points alignés, de pente 4. · **Feedback :** Une suite arithmétique se représente par des points alignés.

*T2-2. Suites géométriques*
- **[keypad]** u₀ = 5 et q = 2. Calcule u₆. → **Réponse :** 320. · **Feedback :** u₆ = 5 × 2⁶.
- **[slider]** On place 1 000 D à 4 % par an. Estime le capital après 10 ans. → **Réponse :** ≈ 1 480 D (tolérance ± 20). · **Feedback :** 1 000 × 1,04¹⁰ ≈ 1 480,24.
- **[bucket]** Range dans « arithmétique », « géométrique » ou « aucune » : (2, 6, 18, 54), (5, 8, 11), (1, 4, 9, 16), (100, 50, 25). → **Réponse :** géométrique, arithmétique, aucune, géométrique.

*T2-3. Généralités sur les fonctions*
- **[bucket]** Range x², x³, x² + x, |x| et 1/x dans « paire », « impaire » ou « ni l'une ni l'autre ». → **Réponse :** paires : x², |x| ; impaires : x³, 1/x ; ni l'une ni l'autre : x² + x. · **Feedback :** La courbe d'une fonction paire est symétrique par rapport à (Oy), celle d'une fonction impaire par rapport à O.
- **[hotspot]** Touche le maximum de f sur [−2 ; 3] sur la courbe affichée. → **Réponse :** le point le plus haut de la portion considérée. · **Feedback :** Un maximum se lit en ordonnée, il est atteint en une abscisse.
- **[swipe]** « Si f est croissante, alors −f est décroissante. » → **Réponse :** Vrai.

*T2-4. Fonctions de référence*
- **[params]** Règle a, α et β dans a(x − α)² + β pour obtenir la parabole de sommet (1 ; −2) qui passe par O. → **Réponse :** a = 2, α = 1, β = −2. · **Feedback :** Le sommet donne α et β, puis f(0) = a − 2 = 0.
- **[keypad]** Donne les asymptotes de f(x) = (2x + 1)/(x − 3). → **Réponse :** x = 3 et y = 2. · **Feedback :** La valeur interdite donne l'asymptote verticale, le rapport a/c l'asymptote horizontale.
- **[match]** Associe x² − 4x + 3, x² + 2x et −x² + 1 à leurs sommets. → **Réponse :** (2 ; −1) ; (−1 ; −1) ; (0 ; 1). · **Feedback :** Le sommet a pour abscisse −b/(2a).

*T2-5. Trigonométrie et mesure*
- **[circle]** Glisse M sur le demi-cercle [0 ; π] pour que cos x = −1/2. → **Réponse :** x = 2π/3. · **Feedback :** cos(π − π/3) = −cos(π/3) : ce sont des angles supplémentaires.
- **[keypad]** Dans ABC, b = 5, c = 8 et Â = 60°. Calcule a. → **Réponse :** 7. · **Feedback :** Al-Kashi : a² = 25 + 64 − 2·5·8·½ = 49.
- **[keypad]** a = 6, b = 4 et Ĉ = 30°. Calcule l'aire du triangle. → **Réponse :** 6. · **Feedback :** Aire = ½·ab·sin C = ½·24·½.
- **[match]** Associe sin(π/6), cos(π/4), tg(π/3) et cos(π/2) à leurs valeurs. → **Réponse :** 1/2, √2/2, √3, 0.

*T2-6. Géométrie analytique*
- **[keypad]** Calcule la distance de A(1 ; 2) à la droite D : 3x + 4y − 1 = 0. → **Réponse :** 2. · **Feedback :** |3 + 8 − 1|/√(9 + 16) = 10/5.
- **[blank]** x² + y² − 4x + 6y − 3 = 0 est un cercle de centre (__ ; __) et de rayon __. → **Réponse :** (2 ; −3) et 4. · **Feedback :** (x − 2)² + (y + 3)² = 3 + 4 + 9 = 16.
- **[plot]** Trace la droite passant par A(0 ; 1) de vecteur directeur u→(1 ; 2). → **Réponse :** y = 2x + 1. · **Feedback :** Un vecteur directeur (1 ; m) donne la pente m.

*T2-7. Droites et plans de l'espace*
- **[space3d]** Dans le cube ABCDEFGH, fais tourner la vue. (AB) et (CG) sont-elles coplanaires ? → **Réponse :** non. · **Feedback :** Elles ne sont ni sécantes ni parallèles : elles sont non coplanaires.
- **[bucket]** Range les paires (AB)-(BC), (AB)-(HG), (AB)-(CG) et (AE)-(CG) dans « sécantes », « parallèles » ou « non coplanaires ». → **Réponse :** sécantes ; parallèles ; non coplanaires ; parallèles.
- **[swipe]** « Trois points non alignés déterminent un unique plan. » → **Réponse :** Vrai.

*T2-8. Parallélisme dans l'espace*
- **[space3d]** Coupe le cube par le plan passant par les milieux de [AE], [BF] et [CG]. Quelle est la section ? → **Réponse :** un carré parallèle à la base. · **Feedback :** Le plan est parallèle à (ABC) : il coupe les faces latérales selon des parallèles aux arêtes de la base.
- **[swipe]** « Une droite parallèle à une droite d'un plan est parallèle à ce plan (ou contenue dans ce plan). » → **Réponse :** Vrai.
- **[order]** Remets dans l'ordre la preuve de (IJ) // (BCD) : I et J milieux → droite des milieux → (IJ) // (BC) → (BC) ⊂ (BCD) → conclusion. → **Réponse :** l'ordre ci-dessus.

*T2-9. Orthogonalité dans l'espace*
- **[space3d]** Touche l'arête du cube orthogonale au plan (ABC) et passant par A. → **Réponse :** [AE]. · **Feedback :** (AE) est orthogonale à deux droites sécantes de (ABC), à savoir (AB) et (AD).
- **[swipe]** « Dans l'espace, deux droites orthogonales à une même droite sont parallèles. » → **Réponse :** Faux. · **Feedback :** Contre-exemple dans le cube : (AB) et (AD) sont toutes deux orthogonales à (AE), mais sont sécantes.

*T2-10. Statistiques*
- **[keypad]** Calcule la variance de 2, 4, 6. → **Réponse :** 8/3. · **Feedback :** La moyenne vaut 4 et V = (4 + 0 + 4)/3.
- **[order]** Range 9, 3, 14, 7, 12, 5, 8, 11, puis touche Q₁, la médiane et Q₃. → **Réponse :** Q₁ = 5, Me = 8,5, Q₃ = 11. · **Feedback :** Avec n = 8, Q₁ est la 2e valeur (25 % de 8) et Q₃ la 6e (75 % de 8).
- **[simulate]** Lance 10, puis 100, puis 1 000 fois un dé virtuel. Vers quelle valeur tend la fréquence du 6 ? → **Réponse :** ≈ 0,17. · **Feedback :** C'est la fluctuation d'échantillonnage : la fréquence se stabilise près de 1/6.

---

## 3. 2ème année Lettres

*Source : L8845-8905 (manuel CNP 222221, 3 champs : numérique, algébrique, statistiques).*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| 1. Pourcentages | Utiliser le coefficient multiplicateur, les évolutions successives, retrouver une valeur initiale. | `match` `swipe` `keypad` |
| 2. Suites arithmétiques et géométriques | Utiliser terme général et sommes. Calculer des intérêts composés. | `table` `keypad` `bucket` |
| 3. Équations, inéquations, systèmes | Résoudre (ax + b)(cx + d) = 0 et les quotients. Établir un tableau de signes. Résoudre un système 2×2. | `signtab` `keypad` `steps` |
| 4. Fonctions | Étudier les fonctions affines par intervalles et \|x\|, le régionnement du plan, les paraboles (x + α)² + b, les hyperboles a/(x + b). Résoudre graphiquement. | `params` `plot` `blank` `hotspot` |
| 5. Statistiques | Calculer quartiles, variance, écart type. Interpréter une dispersion. | `keypad` `order` `mcq` |

**Items exemples**

*1. Pourcentages*
- **[match]** Associe +20 %, −15 %, +5 % et −50 % à leurs coefficients multiplicateurs. → **Réponse :** ×1,2 ; ×0,85 ; ×1,05 ; ×0,5.
- **[swipe]** « Une hausse de 10 % suivie d'une baisse de 10 % ramène au prix initial. » → **Réponse :** Faux. · **Feedback :** 1,1 × 0,9 = 0,99 : le prix a baissé de 1 %. Les deux évolutions ne se compensent pas.
- **[keypad]** Après une hausse de 25 %, un prix vaut 75 D. Quel était le prix initial ? → **Réponse :** 60 D. · **Feedback :** On divise par le coefficient : 75/1,25.

*2. Suites*
- **[table]** On place 100 D à 6 % par an. Complète le tableau des capitaux sur 3 ans. → **Réponse :** 106 ; 112,36 ; 119,10. · **Feedback :** C'est une suite géométrique de raison 1,06.
- **[keypad]** Calcule 1 + 2 + … + 100. → **Réponse :** 5 050. · **Feedback :** Nombre de termes × (premier + dernier)/2 = 100 × 101/2.
- **[bucket]** Voir T2-2 (§2).

*3. Équations et systèmes*
- **[signtab]** Résous (x − 1)(x + 2) ≤ 0 à l'aide du tableau de signes. → **Réponse :** [−2 ; 1]. · **Feedback :** Le produit est négatif entre les deux racines.
- **[keypad]** Résous (2x − 4)/(x + 1) = 0. → **Réponse :** x = 2. · **Feedback :** Le numérateur doit être nul et le dénominateur non nul (x ≠ −1).
- **[steps]** Résous le système 2x + y = 7 et x − y = 2. → **Réponse :** en additionnant, 3x = 9, donc x = 3 et y = 1.

*4. Fonctions*
- **[params]** Règle α et b dans (x + α)² + b pour obtenir le sommet S(2 ; −1). → **Réponse :** α = −2, b = −1. · **Feedback :** Le sommet est S(−α ; b) : attention au signe de α.
- **[plot]** Colorie la région définie par x ≥ 0, y ≥ 0 et x + y ≤ 4. → **Réponse :** le triangle de sommets (0 ; 0), (4 ; 0) et (0 ; 4). · **Feedback :** Chaque inéquation garde un demi-plan, et la solution est leur intersection.
- **[blank]** Sans valeur absolue : g(x) = |x − 2| = __ si x ≥ 2 et __ si x < 2. → **Réponse :** x − 2 ; −x + 2.
- **[hotspot]** On trace f(x) = 2/x et g(x) = x + 1. Touche leurs points d'intersection. → **Réponse :** (1 ; 2) et (−2 ; −1). · **Feedback :** 2/x = x + 1 équivaut à x² + x − 2 = 0.

*5. Statistiques*
- **[keypad]** Calcule l'écart type de 4, 6, 8, 10. → **Réponse :** √5 ≈ 2,24. · **Feedback :** La moyenne vaut 7 et V = (9 + 1 + 1 + 9)/4 = 5.
- **[order]** Range 11 notes, puis touche Q₁ et Q₃. → **Réponse :** Q₁ est la 3e valeur, Q₃ la 9e. · **Feedback :** 25 % de 11 = 2,75, on arrondit à 3 ; 75 % de 11 = 8,25, on arrondit à 9.
- **[mcq]** Deux classes ont la même moyenne, 12. Les écarts types valent σ_A = 1,5 et σ_B = 4. Quelle classe est la plus homogène ? → **Réponse :** A. · **Feedback :** Un écart type plus petit signifie des notes plus resserrées autour de la moyenne.

---

## 4. 2ème année Économie et services

*Source : L9257-9313 (manuel CNP 222261, orienté économie).*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| 1. Pourcentages et indices | Utiliser le coefficient multiplicateur, les évolutions successives, les indices base 100. | `table` `keypad` `plot` |
| 2. Proportion | Utiliser les grandeurs proportionnelles, faire des partages proportionnels. | `keypad` `slider` `swipe` |
| 3. Suites | Utiliser suites arithmétiques et géométriques (légende de l'échiquier). | `keypad` `table` `bucket` |
| 4. Statistiques et dénombrement | Calculer médiane, quartiles, écart type, traiter des classes inégales. Dénombrer avec des arbres. Simuler. | `tree` `table` `simulate` |
| 5. 1er degré à une inconnue | Modéliser coût et recette par des fonctions affines. Utiliser les fonctions affines par intervalles. Comparer des courbes. | `params` `hotspot` `plot` |
| 6. 1er degré à 2 ou 3 inconnues | Résoudre des systèmes. Faire un régionnement. Optimiser. Résoudre un système 3×3. | `plot` `steps` `keypad` |
| 7. Second degré | Étudier la parité, la parabole (sommet), Δ, le signe du trinôme. | `params` `signtab` `keypad` |
| 8. Fonctions de référence | Étudier ax³, √x, a/x. | `match` `params` |

**Items exemples**
- **[table] (1)** Le nombre de touristes passe de 250 à 275 puis à 300 (en milliers), avec la base 100 en 2020. Complète les indices. → **Réponse :** 100 ; 110 ; 120. · **Feedback :** I = (valeur / valeur de base) × 100.
- **[keypad] (1)** Une hausse de 10 %, puis une autre de 20 %. Quelle est l'évolution globale ? → **Réponse :** +32 %. · **Feedback :** 1,1 × 1,2 = 1,32.
- **[plot] (1)** Trace l'évolution des indices et repère l'année de plus forte hausse. → **Réponse :** le segment de plus forte pente.
- **[keypad] (2)** Partage 1 200 D proportionnellement à 2, 3 et 5. → **Réponse :** 240 ; 360 ; 600. · **Feedback :** 1 200 / (2 + 3 + 5) = 120 D par part.
- **[slider] (2)** Glisse le séparateur sur une barre de 900 D pour la partager dans le rapport 1 : 2. → **Réponse :** 300 | 600.
- **[swipe] (2)** « Le nombre d'or vaut environ 1,618. » → **Réponse :** Vrai. · **Feedback :** φ = (1 + √5)/2.
- **[keypad] (3)** Légende de l'échiquier : 1 grain sur la 1re case, puis on double à chaque case. Combien de grains sur la 10e case ? → **Réponse :** 512. · **Feedback :** u₁₀ = 2⁹. Sur les 64 cases au total : 2⁶⁴ − 1 grains.
- **[table] (3)** Un loyer de 300 D augmente de 15 D par an. Complète les 4 années suivantes. → **Réponse :** 315 ; 330 ; 345 ; 360.
- **[tree] (4)** Combien de codes à 2 chiffres peut-on former avec 1, 2 et 3, répétition permise ? → **Réponse :** 9. · **Feedback :** L'arbre a 3 branches, puis 3 branches à chaque nœud.
- **[table] (4)** Tableau à double entrée : 30 élèves, 12 filles, dont 5 externes, et 7 garçons externes. Complète. → **Réponse :** filles : 5 externes et 7 internes ; garçons : 7 externes et 11 internes. Total : 12 externes et 18 internes.
- **[simulate] (4)** Simule 200 lancers d'une pièce et observe la fréquence de « pile ». → **Réponse :** proche de 0,5. · **Feedback :** La fréquence fluctue mais se stabilise.
- **[params] (5)** Coût C(x) = 2x + 300 et recette R(x) = 5x. Règle x jusqu'au seuil de rentabilité. → **Réponse :** x = 100. · **Feedback :** Le seuil est atteint quand R(x) = C(x), soit 3x = 300.
- **[hotspot] (5)** Touche sur le graphe la zone de bénéfice. → **Réponse :** x > 100, là où R est au-dessus de C.
- **[plot] (5)** Taxi : 2 D de prise en charge et 0,5 D par km jusqu'à 10 km, puis 0,8 D par km. Trace cette fonction affine par intervalles. → **Réponse :** deux segments qui se raccordent en (10 ; 7).
- **[plot] (6)** Maximise 3x + 2y sous les contraintes x + y ≤ 4, x ≤ 3, x ≥ 0 et y ≥ 0 : colorie la région, puis touche le meilleur sommet. → **Réponse :** (3 ; 1), qui donne 11. · **Feedback :** Le maximum est atteint en un sommet : en (0 ; 0) on obtient 0, en (3 ; 0) 9, en (3 ; 1) 11 et en (0 ; 4) 8.
- **[steps] (6)** Résous x + y + z = 6, y + z = 5, z = 3. → **Réponse :** (1 ; 2 ; 3). · **Feedback :** Le système est triangulaire : on remonte de z à x.
- **[keypad] (6)** 2 cahiers et 1 stylo coûtent 5 D ; 1 cahier et 1 stylo coûtent 3 D. Quel est le prix d'un cahier ? → **Réponse :** 2 D.
- **[params] (7)** Règle a, b et c pour obtenir la parabole d'axe x = 1 et de sommet (1 ; −4) qui passe par (3 ; 0). → **Réponse :** a = 1, b = −2, c = −3. · **Feedback :** L'axe est x = −b/(2a).
- **[signtab] (7)** Signe de x² − 2x − 3. → **Réponse :** + puis − puis +, avec les racines −1 et 3.
- **[keypad] (7)** Calcule Δ pour 2x² + x + 1. → **Réponse :** −7, donc aucune racine. · **Feedback :** Le trinôme est alors toujours du signe de a, ici positif.
- **[match] (8)** Associe chaque courbe à x³, √x et 2/x. → **Réponse :** la courbe en S passant par O ; la demi-branche partant de O ; l'hyperbole. · **Feedback :** √x n'existe que pour x ≥ 0.
- **[params] (8)** Fais varier a dans a/x et observe dans quels quadrants est la courbe selon le signe de a. → **Réponse :** a > 0 : 1er et 3e quadrants ; a < 0 : 2e et 4e.

---

## 5. 3ème année : Mathématiques (M) et Sciences expérimentales (SE)

*Source : L9463-9691 (3ème Math, 7 h/semaine, manuels en 12 + 11 chapitres) ; L9959-10154 (3ème SE, 5 h/semaine, 10 + 10 chapitres).*

La SE reprend presque tous les chapitres de la M. Elle ouvre les suites par le principe de récurrence. Elle **n'a pas** les rotations, l'arithmétique, le produit vectoriel, la distance d'un point à un plan ni la sphère (L9475-9482, L9963-9964).

| Chapitre | Sect. | Compétences | Types d'exercices |
|---|---|---|---|
| A1. Généralités sur les fonctions | M+SE | Utiliser restriction, majorant et minorant, partie entière E(x), √f, opérations sur les fonctions. | `keypad` `plot` `swipe` |
| A2. Continuité | M+SE | Étudier la continuité en a, à droite et à gauche. Appliquer le TVI. Utiliser la dichotomie. | `hotspot` `steps` `swipe` |
| A3. Limites et continuité | M+SE | Calculer une limite finie en a. Prolonger par continuité. Utiliser les opérations. | `keypad` `slider` `steps` |
| A4. Limites et comportement asymptotique | M+SE | Calculer des limites à l'infini. Reconnaître les formes indéterminées. Trouver les asymptotes horizontales, verticales, obliques. | `keypad` `bucket` `plot` |
| A5. Nombre dérivé | M+SE | Comprendre le taux d'accroissement. Écrire l'équation de la tangente. Utiliser l'approximation affine et les demi-tangentes. | `params` `keypad` `hotspot` |
| A6. Fonction dérivée | M+SE | Dériver avec les opérations et f(αx + β). Lier signe de f′ et variations. Trouver des extrema. Optimiser. | `match` `signtab` `slider` |
| A7. Exemples d'étude de fonctions | M+SE | Trouver les éléments de symétrie. Étudier polynômes, fractions rationnelles, √. Tracer \|f\| et f(\|x\|). | `keypad` `params` `order` |
| A8. Fonctions trigonométriques | M+SE | Utiliser la période, la parité, les dérivées de sin et cos. Étudier cos(ωx + a). | `keypad` `params` `match` |
| A9. Suites réelles (avec récurrence) | M+SE | Étudier monotonie et bornes. Raisonner par récurrence. Étudier uₙ₊₁ = f(uₙ) à l'aide d'une suite auxiliaire. | `cobweb` `steps` `keypad` |
| A10. Limites de suites | M+SE | Étudier la convergence. Appliquer les théorèmes de comparaison. Trouver la limite de qⁿ. Écrire une fraction à partir d'un décimal périodique. | `bucket` `keypad` `swipe` |
| A11. Statistiques | M+SE | Utiliser médiane, quartiles et diagramme en boîte. Calculer moyenne et écart type (transformation affine). Étudier les séries doubles et le point moyen. | `construct` `keypad` `plot` |
| A12. Probabilités | M+SE | Calculer p(Ā), p(A ∪ B). Utiliser l'équiprobabilité. Étudier des épreuves successives, avec ou sans remise. | `tree` `keypad` `simulate` |
| G1. Produit scalaire dans le plan | M+SE | Utiliser les définitions, la projection, l'expression analytique. Trouver des lignes de niveau. | `keypad` `construct` `mcq` |
| G2. Angles orientés | M+SE | Trouver la mesure principale. Appliquer Chasles. Utiliser l'angle inscrit et l'arc capable. Reconnaître une base directe. Calculer le déterminant. | `keypad` `circle` `hotspot` |
| G3. Trigonométrie | M+SE | Utiliser les arcs associés, les coordonnées polaires, les formules d'addition et de duplication, a cos x + b sin x. Résoudre équations et inéquations. | `circle` `blank` `steps` `keypad` |
| G4. Rotations | M | Utiliser la définition, les conservations, les composées de même centre. Construire le centre. | `construct` `swipe` `hotspot` |
| G5. Nombres complexes | M+SE | Calculer en forme algébrique. Utiliser le conjugué, le module, l'argument, la forme trigonométrique. Résoudre z² = α. | `argand` `keypad` `match` |
| G6. Dénombrement | M+SE | Dénombrer avec le produit cartésien, n!, Aₙᵖ, Cₙᵖ. Utiliser le triangle de Pascal et le binôme. | `bucket` `keypad` `table` `blank` |
| G7. Divisibilité dans ℕ | M | Raisonner par récurrence. Effectuer une division euclidienne. Calculer PGCD (Euclide) et PPCM. Appliquer Gauss. Changer de base. | `steps` `keypad` `bits` `swipe` |
| G8. Nombres premiers | M | Utiliser le crible, le critère √n, la décomposition, le nombre de diviseurs, le petit théorème de Fermat. | `hotspot` `keypad` `swipe` |
| G9. Vecteurs de l'espace | M+SE | Utiliser combinaison linéaire, coplanarité, bases, déterminant de 3 vecteurs. | `space3d` `keypad` `tiles` |
| G10. Produit scalaire (et vectoriel en M) dans l'espace | M+SE | Calculer en orthonormé. Utiliser le vecteur normal. En M seulement : u ∧ v et l'aire d'un triangle. | `keypad` `space3d` |
| G11. Droites, plans (et sphère en M) | M+SE | Écrire des équations paramétriques et cartésiennes. Étudier les positions relatives. En M seulement : distance d'un point à un plan, sphère et intersection avec un plan. | `keypad` `bucket` `space3d` |

**Items exemples**

*A1. Généralités sur les fonctions*
- **[keypad]** Calcule E(−2,3). → **Réponse :** −3. · **Feedback :** E(x) est le plus grand entier inférieur ou égal à x : pour un négatif, on « descend ».
- **[plot]** Trace E(x) sur [−1 ; 2[ en plaçant les marches. → **Réponse :** des paliers à −1, 0 et 1, avec un point fermé à gauche et ouvert à droite.
- **[swipe]** « Le produit de deux fonctions croissantes est croissant. » → **Réponse :** Faux. · **Feedback :** Contre-exemple : x · x sur ℝ. La somme de deux fonctions croissantes, elle, est bien croissante.

*A2. Continuité*
- **[hotspot]** Touche les abscisses où la fonction tracée est discontinue. → **Réponse :** les sauts du graphe. · **Feedback :** Il y a discontinuité dès qu'il faut lever le crayon.
- **[steps]** Dichotomie pour f(x) = x³ + x − 1 sur [0 ; 1]. → **Réponse :** f(0) = −1 < 0 et f(1) = 1 > 0 ; f(0,5) = −0,375, donc α ∈ [0,5 ; 1] ; f(0,75) ≈ 0,17, donc α ∈ [0,5 ; 0,75]. · **Feedback :** À chaque étape, on garde la moitié où f change de signe.
- **[swipe]** « f est continue sur [0 ; 2], f(0) = −1 et f(2) = 3, donc f s'annule sur [0 ; 2]. » → **Réponse :** Vrai. · **Feedback :** C'est le théorème des valeurs intermédiaires : 0 est compris entre −1 et 3.

*A3. Limites et continuité*
- **[keypad]** Calcule lim (x² − 1)/(x − 1) quand x tend vers 1. → **Réponse :** 2. · **Feedback :** On simplifie par (x − 1) : il reste x + 1.
- **[slider]** Approche x de 2 avec le curseur et lis (x² − 4)/(x − 2). Par quelle valeur prolonger la fonction en 2 ? → **Réponse :** 4. · **Feedback :** Le prolongement par continuité est la fonction g(x) = x + 2.
- **[steps]** Calcule lim (√(x + 1) − 1)/x en 0. Choisis l'étape. → **Réponse :** multiplier par la quantité conjuguée, ce qui donne 1/(√(x + 1) + 1), donc la limite vaut 1/2.

*A4. Limites et asymptotes*
- **[keypad]** Calcule lim (3x² − x)/(x² + 1) en +∞. → **Réponse :** 3. · **Feedback :** On garde les termes de plus haut degré : 3x²/x².
- **[bucket]** Range « ∞ − ∞ », « 0 × ∞ », « ∞/∞ », « 0/0 », « 1/0⁺ » et « ∞ + ∞ » en « indéterminée » ou « déterminée ». → **Réponse :** indéterminées : les 4 premières ; déterminées : 1/0⁺ = +∞ et ∞ + ∞ = ∞.
- **[plot]** Trace l'asymptote oblique de f(x) = x + 1 + 1/x. → **Réponse :** y = x + 1. · **Feedback :** f(x) − (x + 1) = 1/x tend vers 0.

*A5. Nombre dérivé*
- **[params]** f(x) = x² et A(1 ; 1). Fais tendre h vers 0 et observe la pente de la sécante. → **Réponse :** elle tend vers 2. · **Feedback :** (f(1 + h) − f(1))/h = 2 + h. La sécante « devient » la tangente.
- **[keypad]** Équation de la tangente à f(x) = x² en 1. → **Réponse :** y = 2x − 1. · **Feedback :** y = f′(1)(x − 1) + f(1).
- **[keypad]** Valeur approchée de √4,02. → **Réponse :** 2,005. · **Feedback :** f(4 + h) ≈ f(4) + f′(4)h = 2 + 0,02/4.
- **[hotspot]** Touche le point anguleux de x ↦ |x − 1|. → **Réponse :** (1 ; 0). · **Feedback :** Les demi-tangentes ont pour pentes −1 et +1 : la fonction n'y est pas dérivable.

*A6. Fonction dérivée*
- **[match]** Associe x³, 1/x, √x et (2x + 1)⁵ à leurs dérivées. → **Réponse :** 3x² ; −1/x² ; 1/(2√x) ; 10(2x + 1)⁴. · **Feedback :** Pour f(αx + β), on multiplie la dérivée par α.
- **[signtab]** f(x) = x³ − 3x. Complète le signe de f′ et les variations de f. → **Réponse :** f′ = 3(x² − 1) : + puis 0 en −1, − puis 0 en 1, puis +. f croît jusqu'au maximum f(−1) = 2, décroît jusqu'au minimum f(1) = −2, puis croît. · **Feedback :** f′ s'annule en changeant de signe : ce sont des extrema locaux.
- **[slider]** Un rectangle a un périmètre de 20. Fais varier sa largeur pour maximiser son aire. → **Réponse :** 5, ce qui donne une aire de 25. · **Feedback :** A(x) = x(10 − x) et A′(x) = 10 − 2x s'annule en 5.

*A7. Étude de fonctions*
- **[keypad]** Donne le centre de symétrie de la courbe de (2x + 1)/(x − 1). → **Réponse :** Ω(1 ; 2). · **Feedback :** C'est l'intersection des asymptotes. On vérifie que f(2 − x) + f(x) = 4.
- **[params]** Bascule entre f, |f| et f(|x|) pour f(x) = x² − 2x − 3. Lequel des tracés a ses parties négatives repliées vers le haut ? → **Réponse :** |f|. · **Feedback :** f(|x|) recopie la partie x ≥ 0 de la courbe par symétrie par rapport à (Oy).
- **[order]** Remets dans l'ordre le plan d'étude : domaine, limites et asymptotes, dérivée, tableau de variation, points particuliers, tracé.

*A8. Fonctions trigonométriques*
- **[keypad]** Période de x ↦ cos(3x + 1). → **Réponse :** 2π/3. · **Feedback :** La période est T = 2π/ω.
- **[params]** Règle ω et a dans sin(ωx + a) pour superposer ta courbe à la cible sin(2x). → **Réponse :** ω = 2, a = 0.
- **[match]** Associe sin′, cos′ et tan′ à leurs dérivées. → **Réponse :** cos ; −sin ; 1 + tan².

*A9. Suites réelles*
- **[cobweb]** uₙ₊₁ = 0,5uₙ + 2 et u₀ = 0. Trace l'escalier entre y = 0,5x + 2 et y = x. → **Réponse :** les marches convergent vers 4. · **Feedback :** 4 est l'abscisse du point fixe, solution de l = 0,5l + 2.
- **[steps]** Montre par récurrence que 4ⁿ + 2 est divisible par 3. Remets les étapes dans l'ordre. → **Réponse :** initialisation (n = 0 : 3) ; hérédité : 4ⁿ⁺¹ + 2 = 4(4ⁿ + 2) − 6 ; conclusion. · **Feedback :** −6 est un multiple de 3, ce qui transmet la propriété au rang suivant.
- **[keypad]** Avec vₙ = uₙ − 4 pour la suite ci-dessus, exprime uₙ. → **Réponse :** uₙ = 4 − 4·0,5ⁿ. · **Feedback :** (vₙ) est géométrique de raison 0,5, avec v₀ = −4.

*A10. Limites de suites*
- **[bucket]** Range qⁿ pour q = 1,5 ; 0,3 ; 1 ; −2 sous « +∞ », « 0 », « 1 » ou « pas de limite ». → **Réponse :** +∞ ; 0 ; 1 ; pas de limite.
- **[keypad]** Écris 0,272727… sous forme de fraction irréductible. → **Réponse :** 3/11. · **Feedback :** C'est une somme géométrique : 27/100 × 1/(1 − 1/100) = 27/99.
- **[swipe]** « Si uₙ ≤ vₙ et uₙ → +∞, alors vₙ → +∞. » → **Réponse :** Vrai. · **Feedback :** C'est un théorème de comparaison.

*A11. Statistiques*
- **[construct]** Construis le diagramme en boîte en glissant les moustaches et la boîte : min 4, Q₁ 8, Me 11, Q₃ 14, max 19. → **Réponse :** la boîte va de 8 à 14, avec un trait à 11.
- **[keypad]** On pose y = 2x + 3, avec x̄ = 10 et σ_x = 2. Calcule ȳ et σ_y. → **Réponse :** 23 et 4. · **Feedback :** Une constante ajoutée décale la moyenne mais pas l'écart type ; un facteur multiplie les deux.
- **[plot]** Place le point moyen du nuage (1 ; 2), (2 ; 4), (3 ; 3), (4 ; 7). → **Réponse :** G(2,5 ; 4).

*A12. Probabilités*
- **[tree]** Une urne contient 3 boules rouges et 2 bleues. On tire 2 boules sans remise. Calcule P(deux rouges). → **Réponse :** 3/10. · **Feedback :** 3/5 × 2/4 : sur la 2e branche, il ne reste que 4 boules.
- **[keypad]** P(A) = 0,5, P(B) = 0,4 et P(A ∩ B) = 0,2. Calcule P(A ∪ B). → **Réponse :** 0,7.
- **[simulate]** Simule 1 000 lancers de 2 dés et observe la fréquence de « somme = 7 ». → **Réponse :** ≈ 0,167. · **Feedback :** Le modèle donne 6/36. Il faut distinguer le modèle probabiliste du modèle statistique (la fréquence observée).

*G1. Produit scalaire dans le plan*
- **[keypad]** Calcule u→·v→ pour u→(2 ; −1) et v→(3 ; 4). → **Réponse :** 2. · **Feedback :** xx′ + yy′ = 6 − 4.
- **[construct]** Glisse H, projeté orthogonal de B sur (OA), et compare OA→·OB→ à OA→·OH→. → **Réponse :** ils sont égaux. · **Feedback :** Le produit scalaire ne « voit » que la composante de OB→ dans la direction de OA→.
- **[mcq]** Quel est l'ensemble des points M tels que MA→·MB→ = 0 ? → **Réponse :** le cercle de diamètre [AB]. · **Feedback :** L'angle AMB est alors droit.

*G2. Angles orientés*
- **[keypad]** Mesure principale de 17π/3. → **Réponse :** −π/3. · **Feedback :** 17π/3 − 6π = −π/3, qui est bien dans ]−π ; π].
- **[circle]** Place le point du cercle trigonométrique associé à 5π/4. → **Réponse :** dans le 3e quadrant, en (−√2/2 ; −√2/2).
- **[hotspot]** Touche l'arc des points M tels que (MA→, MB→) ≡ π/3 [2π]. → **Réponse :** un seul des deux arcs d'extrémités A et B, privées de A et B. · **Feedback :** Le sens de l'angle choisit l'arc.

*G3. Trigonométrie*
- **[circle]** Colorie les solutions de cos x = 1/2 dans ]−π ; π]. → **Réponse :** π/3 et −π/3.
- **[blank]** cos(π/12) = cos(π/3 − π/4) = (√__ + √__)/4. → **Réponse :** 6 et 2. · **Feedback :** cos(a − b) = cos a cos b + sin a sin b.
- **[steps]** Écris √3 cos x + sin x sous la forme r cos(x − φ). → **Réponse :** 2 cos(x − π/6). · **Feedback :** r = √(3 + 1) = 2, cos φ = √3/2 et sin φ = 1/2.
- **[keypad]** Coordonnées polaires du point (1 ; 1). → **Réponse :** (√2 ; π/4).

*G4. Rotations (M)*
- **[construct]** Trouve le centre de la rotation qui envoie A sur C et B sur D (AB = CD). → **Réponse :** l'intersection des médiatrices de [AC] et [BD]. · **Feedback :** Le centre est équidistant d'un point et de son image.
- **[swipe]** « R(O, π/3) ∘ R(O, π/6) est le quart de tour direct de centre O. » → **Réponse :** Vrai. · **Feedback :** Les angles s'ajoutent : π/3 + π/6 = π/2.
- **[hotspot]** ABC est équilatéral direct. Touche l'image de B par R(A, π/3). → **Réponse :** C.

*G5. Nombres complexes*
- **[argand]** Glisse le point d'affixe z = −1 + i√3 et lis son module et son argument. → **Réponse :** |z| = 2, arg z = 2π/3. · **Feedback :** cos θ = −1/2 et sin θ = √3/2.
- **[keypad]** Calcule (2 + 3i)(1 − i). → **Réponse :** 5 + i. · **Feedback :** 2 − 2i + 3i − 3i², avec i² = −1.
- **[keypad]** Écris 1/(1 + i) sous forme algébrique. → **Réponse :** 1/2 − (1/2)i. · **Feedback :** On multiplie par le conjugué 1 − i.
- **[match]** Associe i, −2 et 1 + i à leurs écritures trigonométriques. → **Réponse :** [1, π/2] ; [2, π] ; [√2, π/4].

*G6. Dénombrement*
- **[bucket]** Range dans « permutation », « arrangement », « combinaison » ou « p-uplet » : ranger 5 livres ; podium de 3 parmi 8 ; comité de 3 parmi 8 ; code à 4 chiffres. → **Réponse :** dans cet ordre. · **Feedback :** Deux questions à se poser : l'ordre compte-t-il ? la répétition est-elle permise ?
- **[keypad]** Calcule C₅² et A₅². → **Réponse :** 10 et 20. · **Feedback :** A₅² = 2! × C₅² : l'ordre double le compte.
- **[table]** Complète la ligne n = 5 du triangle de Pascal. → **Réponse :** 1, 5, 10, 10, 5, 1. · **Feedback :** Chaque nombre est la somme des deux nombres au-dessus de lui.
- **[blank]** (a + b)³ = a³ + __a²b + __ab² + b³. → **Réponse :** 3 et 3.

*G7. Divisibilité dans ℕ (M)*
- **[steps]** Calcule PGCD(252 ; 198) par l'algorithme d'Euclide. → **Réponse :** 252 = 198 × 1 + 54 ; 198 = 54 × 3 + 36 ; 54 = 36 × 1 + 18 ; 36 = 18 × 2 + 0. Le PGCD est 18. · **Feedback :** C'est le dernier reste non nul.
- **[keypad]** Calcule PPCM(252 ; 198). → **Réponse :** 2 772. · **Feedback :** (a ∧ b)(a ∨ b) = ab, donc PPCM = 49 896/18.
- **[bits]** Écris 13 en base 2 en allumant les bits. → **Réponse :** 1101. · **Feedback :** 8 + 4 + 1.
- **[swipe]** « 6 | 4c implique 6 | c. » → **Réponse :** Faux. · **Feedback :** Le lemme de Gauss exige 6 ∧ 4 = 1, ce qui est faux ici (contre-exemple : c = 3).

*G8. Nombres premiers (M)*
- **[hotspot]** Crible d'Ératosthène jusqu'à 50 : touche 2, puis barre ses multiples, et ainsi de suite. Quand peut-on s'arrêter ? → **Réponse :** après 7, car 7 ≤ √50 < 11. · **Feedback :** Un nombre composé ≤ 50 a un diviseur premier ≤ √50.
- **[keypad]** Combien 72 a-t-il de diviseurs ? → **Réponse :** 12. · **Feedback :** 72 = 2³·3², donc (3 + 1)(2 + 1) diviseurs.
- **[swipe]** « 7 divise 3⁶ − 1. » → **Réponse :** Vrai. · **Feedback :** Petit théorème de Fermat : 7 est premier et ne divise pas 3 (vérification : 728 = 7 × 104).
- **[keypad]** 221 est-il premier ? Donne son plus petit diviseur premier. → **Réponse :** 13 (221 = 13 × 17). · **Feedback :** On teste les premiers jusqu'à √221 ≈ 14,9.

*G9. Vecteurs de l'espace*
- **[tiles]** Dans le cube, construis AG→ avec les tuiles AB→, AD→ et AE→. → **Réponse :** AB→ + AD→ + AE→.
- **[keypad]** Calcule det(i→, j→, i→ + j→). → **Réponse :** 0. · **Feedback :** Les trois vecteurs sont coplanaires, ils ne forment donc pas une base.
- **[space3d]** Touche 4 sommets coplanaires du cube qui ne sont pas sur une même face. → **Réponse :** par exemple A, B, G, H (plan diagonal).

*G10. Produit scalaire dans l'espace*
- **[keypad]** Calcule u→(1 ; 2 ; −1)·v→(3 ; 0 ; 3). → **Réponse :** 0, donc les vecteurs sont orthogonaux.
- **[keypad] (M)** Calcule i→ ∧ j→. → **Réponse :** k→ = (0 ; 0 ; 1). · **Feedback :** En base orthonormée directe.
- **[space3d] (M)** Aire du triangle ABC avec A(0;0;0), B(2;0;0) et C(0;3;0). → **Réponse :** 3. · **Feedback :** ½‖AB→ ∧ AC→‖ = ½ × 6.

*G11. Droites, plans, sphère*
- **[keypad]** Équation cartésienne du plan passant par A(1 ; 0 ; 2), de vecteur normal n→(2 ; −1 ; 1). → **Réponse :** 2x − y + z − 4 = 0.
- **[keypad] (M)** Distance de O au plan x + 2y + 2z − 6 = 0. → **Réponse :** 2. · **Feedback :** |−6|/√(1 + 4 + 4).
- **[bucket] (M)** Une sphère de rayon 5 est coupée par un plan à la distance h du centre. Range h = 3, h = 5 et h = 7 sous « cercle », « tangent » ou « vide ». → **Réponse :** h = 3 donne un cercle de rayon 4 ; h = 5 un plan tangent ; h = 7 une intersection vide. · **Feedback :** Le rayon du cercle vaut √(R² − h²).

---

## 6. 3ème année Sciences techniques

*Source : L10474-10595 (programme 2008, progression 2024-2025, 18 chapitres).*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| 1. Généralités sur les fonctions | Étudier domaine, parité, périodicité, symétries. Tracer une courbe par transformation. | voir §5 A1 · `params` |
| 2. Angles orientés | Utiliser le cercle trigonométrique, les arcs associés, sin, cos, tan d'un réel. | voir §5 G2 · `circle` |
| 3. Limites (approche intuitive) | Calculer des limites. Trouver les asymptotes et branches infinies. Sans définition formelle ni recherche d'asymptote oblique. | `hotspot` `bucket` `keypad` |
| 4. Formules trigonométriques | Utiliser les formules d'addition et de duplication. | voir §5 G3 · `blank` |
| 5. Continuité | Reconnaître la continuité sur un graphe ou une expression. | voir §5 A2 · `hotspot` |
| 6. Équations et inéquations trigonométriques | Résoudre cos, sin ou tan x = c, ainsi que les inéquations, sur le cercle. | `circle` `keypad` `multi` |
| 7. Dérivabilité | Interpréter la vitesse instantanée. Écrire tangente et demi-tangentes. Utiliser l'approximation affine. Trouver des extrema. | `params` `keypad` `signtab` |
| 8. Produit scalaire dans le plan | Calculer des grandeurs. Trouver les lieux MA·AB = 0, MA·MB = k, MA² + MB² = k. | `mcq` `keypad` `construct` |
| 9. Étude de fonctions | Étudier polynômes, fractions rationnelles, √, sin(ax + b). Résoudre graphiquement. Optimiser. | voir §5 A7 · `params` |
| 10. Nombres complexes | Utiliser forme algébrique, affixe, module, argument, coordonnées polaires. | voir §5 G5 · `argand` |
| 11. Vecteurs de l'espace | Utiliser bases et repères. | voir §5 G9 |
| 12. Suites | Raisonner par récurrence. Étudier les suites arithmétiques et géométriques, uₙ₊₁ = f(uₙ) affine ou homographique. | voir §5 A9-A10 · `cobweb` |
| 13. Droites et plans de l'espace | Écrire des équations paramétriques et cartésiennes. Trouver des intersections. | voir §5 G11 |
| 14. Dénombrement | Utiliser arrangements, combinaisons, nombre d'applications, binôme. | `keypad` `bucket` `tree` |
| 15. Probabilités | Utiliser la probabilité uniforme, la réunion et l'intersection, l'estimation par la fréquence. | voir §5 A12 · `simulate` |
| 16. Produit scalaire dans l'espace | Calculer en analytique. Trouver des lieux. | voir §5 G10 |
| 17. Statistiques | Étudier les séries à 1 et 2 caractères, le point moyen. | voir §5 A11 |
| 18. Produit vectoriel et produit mixte | Calculer aires, distances, volumes. Spécificité de la section (L10588). | `keypad` `space3d` `swipe` |

**Items propres à la section**
- **[hotspot] (3)** Sur la courbe affichée, touche l'asymptote verticale, puis la branche qui tend vers 2 en +∞. → **Réponse :** la droite x = −1, puis l'asymptote y = 2. · **Feedback :** En Sciences techniques, on lit les limites sur le graphe : approche intuitive.
- **[bucket] (3)** Range lim 1/x² en 0, lim (2x + 1)/(x − 3) en +∞ et lim x³ en −∞ sous « +∞ », « 2 » ou « −∞ ». → **Réponse :** +∞ ; 2 ; −∞.
- **[keypad] (3)** Calcule lim (x² + 1)/(2x² − x) en +∞. → **Réponse :** 1/2.
- **[circle] (6)** Colorie les solutions de tan x = 1 sur ]−π ; π]. → **Réponse :** π/4 et −3π/4. · **Feedback :** tan est de période π : x = π/4 + kπ.
- **[multi] (6)** Coche les solutions de sin x ≥ 1/2 dans [0 ; 2π] parmi π/6, π/2, 2π/3, π, 3π/2. → **Réponse :** π/6, π/2 et 2π/3. · **Feedback :** Les solutions forment l'arc [π/6 ; 5π/6].
- **[keypad] (6)** Résous cos(2x) = 0 sur [0 ; π]. → **Réponse :** π/4 et 3π/4.
- **[params] (7)** Un mobile parcourt x(t) = 5t². Fais tendre h vers 0 dans (x(2 + h) − x(2))/h. → **Réponse :** v(2) = 20 m/s. · **Feedback :** La vitesse instantanée est le nombre dérivé x′(2) = 10 × 2.
- **[keypad] (7)** Équation de la tangente à f(x) = 1/x en 1. → **Réponse :** y = −x + 2.
- **[signtab] (7)** f(x) = x² − 4x + 1. Complète les variations. → **Réponse :** ↘ jusqu'à f(2) = −3, puis ↗.
- **[mcq] (8)** Quel est l'ensemble des M tels que MA² + MB² = 10, avec AB = 2 et I milieu de [AB] ? → **Réponse :** le cercle de centre I et de rayon 2. · **Feedback :** Par le théorème de la médiane, MA² + MB² = 2MI² + AB²/2, donc 2MI² = 8.
- **[keypad] (8)** AB = 4, AC = 3 et AB→·AC→ = 6. Calcule l'angle Â. → **Réponse :** 60°. · **Feedback :** cos Â = 6/12.
- **[construct] (8)** Place des points M vérifiant AM→·AB→ = 0 et observe le lieu. → **Réponse :** la perpendiculaire à (AB) passant par A.
- **[keypad] (14)** Combien y a-t-il d'applications d'un ensemble à 3 éléments dans un ensemble à 4 éléments ? → **Réponse :** 64. · **Feedback :** Chacun des 3 éléments a 4 images possibles : 4³.
- **[bucket] (14)** Voir §5 G6.
- **[tree] (14)** Un mot de passe : 1 lettre parmi {A, B}, puis 2 chiffres parmi {0, 1, 2}, avec répétition. Combien de possibilités ? → **Réponse :** 18 (2 × 3 × 3).
- **[keypad] (18)** u→(1;0;0), v→(0;2;0), w→(1;1;3). Calcule le volume du parallélépipède. → **Réponse :** 6. · **Feedback :** C'est le produit mixte |(u→ ∧ v→)·w→| = |(0;0;2)·(1;1;3)|.
- **[space3d] (18)** Glisse w→ parallèlement au plan (u→, v→) et observe le volume. → **Réponse :** il ne change pas. · **Feedback :** La hauteur par rapport au plan (u→, v→) reste la même.
- **[swipe] (18)** « u→ ∧ v→ = −(v→ ∧ u→). » → **Réponse :** Vrai (antisymétrie).

---

## 7. 3ème année Sciences de l'informatique

*Source : L10857-10960 (4 domaines, dont « Logique, arithmétique et systèmes de numération », propre à la section).*

Pas de complexes, d'espace, de produit vectoriel, de tan ni de statistiques (L10865).

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| 1. Suites | Étudier les suites arithmétiques et géométriques, uₙ₊₁ = a·uₙ + b (arithmético-géométriques uniquement). | `table` `cobweb` `keypad` |
| 2. Trigonométrie | Utiliser le cercle, les formules d'addition et de duplication. Résoudre équations et inéquations. Calculer des longueurs. | voir §5 G3 · `circle` |
| 3. Produit scalaire dans le plan | Utiliser l'expression analytique, Al-Kashi, l'équation d'une droite ou d'un cercle. | voir §2 T2-5/T2-6 · `keypad` |
| 4. Généralités sur les fonctions | Étudier domaine, parité, variations, ax² + bx + c, (ax + b)/(cx + d). | voir §5 A1 |
| 5. Limites et continuité (intuitif) | Calculer des limites. Trouver les asymptotes. Étudier la continuité. | voir §6 ch. 3 |
| 6. Systèmes linéaires | Résoudre des systèmes 2×2, 3×2, 2×3, 3×3 par substitution, pivot de Gauss, déterminant 2×2. Écrire la matrice complète. | `matrix` `steps` `keypad` |
| 7. Branches infinies | Trouver les asymptotes x = a, y = a, y = ax + b. | voir §5 A4 · `plot` |
| 8-9. Dérivabilité | Utiliser nombre dérivé, tangente, fonction dérivée. Lier variations et extrema. | voir §5 A5-A6 |
| 10. Logique et arithmétique | Établir des tables de vérité. Utiliser les connecteurs, De Morgan, la contraposée, la récurrence. Calculer PGCD et PPCM. Appliquer Gauss. Utiliser les nombres premiers et le crible. | `table` `swipe` `blank` `steps` |
| 11. Systèmes de numération | Utiliser les bases 2, 8 et 16. Faire des conversions, additions et multiplications dans une base. | `bits` `keypad` `match` |
| 12. Étude de fonctions | Étudier polynômes, fractions rationnelles, √(ax + b), sin et cos(ax + b). Optimiser. | voir §5 A7 |
| 13. Dénombrement | Utiliser applications, combinaisons, permutations, binôme. | voir §6 ch. 14 |
| 14. Probabilité | Utiliser la probabilité sur un ensemble fini, la réunion et l'intersection. Simuler. | voir §5 A12 |

**Items propres à la section**
- **[table] (1)** uₙ₊₁ = 2uₙ − 1 et u₀ = 3. Complète u₁ à u₄. → **Réponse :** 5, 9, 17, 33. · **Feedback :** Avec vₙ = uₙ − 1, la suite (vₙ) est géométrique de raison 2 : uₙ = 1 + 2ⁿ⁺¹.
- **[cobweb] (1)** uₙ₊₁ = −0,5uₙ + 3 et u₀ = 0. Trace l'escalier. → **Réponse :** une spirale qui converge vers 2. · **Feedback :** Le point fixe vérifie l = −0,5l + 3. La raison négative fait alterner les termes de part et d'autre de la limite.
- **[keypad] (1)** Limite de uₙ = 5 − 3·(0,2)ⁿ. → **Réponse :** 5.
- **[keypad] (6)** Calcule le déterminant de la matrice (2 1 ; 3 4). → **Réponse :** 5. · **Feedback :** ad − bc = 8 − 3. Il est non nul : le système a une solution unique.
- **[matrix] (6)** Pivot de Gauss sur la matrice complète de x + y + z = 6, 2x − y + z = 3, x + 2y − z = 2 : choisis les opérations sur les lignes (L2 ← L2 − 2L1, etc.). → **Réponse :** (x ; y ; z) = (1 ; 2 ; 3). · **Feedback :** On cherche une forme triangulaire, puis on remonte.
- **[steps] (6)** Résous le système 2×3 : x + y + z = 3 et x − y = 1. → **Réponse :** une infinité de solutions, (1 + t ; t ; 2 − 2t) pour t ∈ ℝ. · **Feedback :** Avec 2 équations pour 3 inconnues, il reste un paramètre libre.
- **[table] (10)** Complète la table de vérité de P ⇒ Q. → **Réponse :** pour VV, VF, FV, FF : V, F, V, V. · **Feedback :** Une implication n'est fausse que si P est vraie et Q fausse.
- **[blank] (10)** La contraposée de « si n est pair alors n² est pair » est « si n² est __ alors n est __ ». → **Réponse :** impair ; impair. · **Feedback :** La contraposée a la même valeur de vérité que l'implication ; la réciproque, non.
- **[swipe] (10)** « non(P et Q) ⇔ (non P) ou (non Q). » → **Réponse :** Vrai. · **Feedback :** C'est une loi de De Morgan, comme le complémentaire d'une intersection.
- **[steps] (10)** PGCD(252 ; 198) : voir §5 G7.
- **[bits] (11)** Allume les bits pour écrire 1011₂ en base 10. → **Réponse :** 11. · **Feedback :** 8 + 2 + 1.
- **[keypad] (11)** Calcule 1011₂ + 110₂ en base 2. → **Réponse :** 10001₂. · **Feedback :** 11 + 6 = 17 = 16 + 1. Attention aux retenues : 1 + 1 = 10₂.
- **[match] (11)** Associe 255, 42 et 15 à FF₁₆, 2A₁₆ et 17₈. → **Réponse :** 255 ↔ FF₁₆ ; 42 ↔ 2A₁₆ ; 15 ↔ 17₈.

---

## 8. 3ème année Lettres

*Source : L11391-11433 (manuel CNP 222322, 7 chapitres).*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| 1. Problèmes du second degré | Utiliser Δ, la forme canonique, somme et produit des racines, le signe du trinôme. Modéliser. | `steps` `keypad` `signtab` |
| 2. Dérivation et applications | Utiliser le nombre dérivé et la tangente. Lier dérivée, variations et extrema. | `params` `signtab` `keypad` |
| 3. Fonctions polynômes | Étudier ax² + bx + c, les fonctions cubiques et bicarrées. Résoudre graphiquement. | `params` `hotspot` |
| 4. Fonctions homographiques | Étudier domaine, limites, courbe de (ax + b)/(cx + d). | `keypad` `params` |
| 5. Suites réelles | Calculer la limite des suites arithmétiques et géométriques. Étudier uₙ₊₁ = a·uₙ + b. | `cobweb` `table` |
| 6. Statistiques | Étudier les séries doubles, le point moyen, l'ajustement affine. | `linefit` `plot` `keypad` |
| 7. Probabilités | Dénombrer avec des arbres. Utiliser l'équiprobabilité, les épreuves indépendantes et dépendantes. Simuler. | `tree` `keypad` `simulate` |

**Items exemples**
- **[steps] (1)** Un rectangle a une aire de 24 et un périmètre de 20. Trouve ses dimensions. → **Réponse :** 4 et 6. · **Feedback :** x(10 − x) = 24 donne x² − 10x + 24 = 0, avec Δ = 4.
- **[keypad] (1)** Les racines de x² − 5x + 6 = 0 ont une somme et un produit. Donne-les. → **Réponse :** S = 5 et P = 6.
- **[signtab] (1)** Résous x² − 5x + 6 > 0. → **Réponse :** ]−∞ ; 2[ ∪ ]3 ; +∞[.
- **[params] (2)** Glisse le point A sur la courbe de x² − 2x et observe la tangente. Où est-elle horizontale ? → **Réponse :** en x = 1. · **Feedback :** C'est là que f′(x) = 2x − 2 s'annule.
- **[signtab] (2)** Variations de f(x) = −x² + 4x. → **Réponse :** ↗ jusqu'au maximum f(2) = 4, puis ↘.
- **[keypad] (2)** f(x) = x³. Donne f′(2). → **Réponse :** 12.
- **[params] (3)** Fais varier d dans x³ − 3x + d. Pour quelles valeurs la courbe coupe-t-elle l'axe des x en 3 points ? → **Réponse :** −2 < d < 2. · **Feedback :** Le maximum local d + 2 doit être positif et le minimum local d − 2 négatif.
- **[hotspot] (3)** Touche les points d'intersection de y = x² et y = x + 2. → **Réponse :** (−1 ; 1) et (2 ; 4).
- **[keypad] (4)** Domaine de f(x) = (x + 1)/(2x − 4) et asymptote horizontale. → **Réponse :** ℝ∖{2} et y = 1/2.
- **[params] (4)** Fais varier c dans (2x + 1)/(x + c) et observe le déplacement de l'asymptote verticale. → **Réponse :** elle se place en x = −c.
- **[cobweb] (5)** uₙ₊₁ = 0,5uₙ + 1 et u₀ = 6. → **Réponse :** la suite converge vers 2.
- **[table] (5)** Une population de 1 000 habitants augmente de 2 % par an. Complète le tableau sur 3 ans. → **Réponse :** 1 020 ; 1 040,4 ; 1 061,2.
- **[linefit] (6)** Glisse la droite pour qu'elle passe par le point moyen G et suive le nuage (heures de révision, note). → **Réponse :** une droite passant par G, de pente proche de celle de la régression. · **Feedback :** Toute bonne droite d'ajustement passe par le point moyen.
- **[plot] (6)** Place le point moyen du nuage (2 ; 8), (4 ; 11), (6 ; 13), (8 ; 16). → **Réponse :** G(5 ; 12).
- **[keypad] (6)** Avec l'ajustement y = 1,3x + 5,5, estime y pour x = 10. → **Réponse :** 18,5.
- **[tree] (7)** On lance une pièce 2 fois. Calcule P(au moins un pile). → **Réponse :** 3/4. · **Feedback :** 1 − P(face, face) = 1 − 1/4.
- **[keypad] (7)** Un dé équilibré. Calcule P(nombre pair ou multiple de 3). → **Réponse :** 4/6 = 2/3. · **Feedback :** {2, 4, 6} ∪ {3, 6} = {2, 3, 4, 6}.
- **[simulate] (7)** Génère 500 nombres aléatoires entre 1 et 6 et compare les fréquences à 1/6.

---

## 9. 3ème année Économie et gestion

*Source : L11693-11790 (manuel CNP 222362, 12 chapitres).*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| 1. Statistiques | Étudier les séries simples (distribution normale) et doubles (marginales, point moyen). | voir §5 A11 · `keypad` |
| 2. Suites réelles | Calculer la limite des suites arithmétiques et géométriques, les sommes. Étudier uₙ₊₁ = a·uₙ + b. | `table` `keypad` `cobweb` |
| 3. Dénombrement | Utiliser cardinal, produit cartésien, permutations, arrangements, combinaisons, récurrence, binôme. | voir §5 G6 · `bucket` |
| 4. Probabilités | Utiliser l'équiprobabilité, les épreuves indépendantes et dépendantes. | voir §5 A12 · `tree` |
| 5. Initiation aux graphes | Utiliser sommets, degrés, chaînes eulériennes (Euler), coloration (nombre chromatique), Dijkstra. | `graph` `keypad` `swipe` |
| 6. Systèmes linéaires | Résoudre des systèmes 2×2, 3×3, 4×3 par substitution et pivot. | `matrix` `steps` |
| 7. Généralités sur les fonctions | Étudier restriction, transformations, comparaison, extrema. | voir §5 A1 |
| 8. Limite finie et continuité | Calculer la limite en un point, à droite et à gauche. Étudier la continuité. | voir §5 A2-A3 |
| 9. Limites étendues et branches infinies | Calculer des limites à l'infini. Trouver asymptotes et branches paraboliques (intuitif). | voir §6 ch. 3 |
| 10. Dérivation | Utiliser le taux d'accroissement, la tangente, l'approximation affine. Optimiser. | `params` `keypad` |
| 11. Études de fonctions | Étudier polynômes de degré 2, 3, 4, fractions rationnelles, √, fonctions affines par intervalles. Traiter des problèmes économiques. | `slider` `signtab` |
| 12. Fonctions trigonométriques | Utiliser le radian, le cercle, sin(x + a), cos(x + a). Résoudre des équations. | `circle` `match` |

**Items exemples**
- **[table] (2)** Un loyer de 400 D augmente de 3 % par an. Complète le tableau des années 1 à 3. → **Réponse :** 412 ; 424,36 ; 437,09.
- **[keypad] (2)** Une entreprise produit 1 000 unités la 1re année, puis la production baisse de 10 % par an. Quelle est la production cumulée sur 5 ans ? → **Réponse :** ≈ 4 095,1. · **Feedback :** S = 1 000 × (1 − 0,9⁵)/(1 − 0,9).
- **[cobweb] (2)** uₙ₊₁ = 0,8uₙ + 50 et u₀ = 100 (stock). → **Réponse :** le stock converge vers 250. · **Feedback :** l = 0,8l + 50.
- **[graph] (5)** Un graphe a 4 sommets de degrés 2, 3, 3 et 2. Trace une chaîne eulérienne. → **Réponse :** elle existe, et part d'un sommet de degré 3 pour finir à l'autre. · **Feedback :** Théorème d'Euler : il faut 0 ou 2 sommets de degré impair.
- **[graph] (5)** Arêtes pondérées : A–B 4, A–C 2, C–B 1, B–D 5, C–D 8. Applique Dijkstra depuis A et touche le plus court chemin vers D. → **Réponse :** A–C–B–D, de longueur 8. · **Feedback :** A–B–D fait 9 et A–C–D fait 10. Dijkstra fixe à chaque étape le sommet le plus proche.
- **[keypad] (5)** Nombre chromatique d'un triangle auquel on ajoute un 4e sommet relié à deux sommets du triangle. → **Réponse :** 3. · **Feedback :** Le triangle impose déjà 3 couleurs, et le nouveau sommet reprend la couleur du sommet auquel il n'est pas relié.
- **[swipe] (5)** « La somme des degrés d'un graphe est égale au double du nombre d'arêtes. » → **Réponse :** Vrai. · **Feedback :** Chaque arête compte pour 2.
- **[matrix] (6)** Système 4×3 : x + y + z = 6, x − y = −1, y + z = 5, x + z = 4. Fais le pivot. → **Réponse :** (1 ; 2 ; 3), et la 4e équation est vérifiée. · **Feedback :** Avec plus d'équations que d'inconnues, il faut vérifier la compatibilité.
- **[steps] (6)** Voir §7 ch. 6.
- **[params] (10)** Coût C(q) = q² + 10q. Glisse q et lis la pente de la tangente (coût marginal) en q = 5. → **Réponse :** 20. · **Feedback :** C′(q) = 2q + 10. On l'interprète comme le coût approximatif d'une unité supplémentaire.
- **[keypad] (10)** Approximation affine de C(5,1). → **Réponse :** 75 + 20 × 0,1 = 77.
- **[slider] (11)** Bénéfice B(x) = −x² + 40x − 300. Fais varier la quantité x pour maximiser B. → **Réponse :** x = 20, ce qui donne B = 100. · **Feedback :** B′(x) = −2x + 40 s'annule en 20.
- **[signtab] (11)** Signe de B(x) : quand l'entreprise est-elle rentable ? → **Réponse :** B > 0 sur ]10 ; 30[. · **Feedback :** Les racines sont 10 et 30.
- **[circle] (12)** Colorie les solutions de sin x = −1/2 dans [0 ; 2π[. → **Réponse :** 7π/6 et 11π/6.
- **[match] (12)** Associe 30°, 60°, 150° et 270° à π/6, π/3, 5π/6 et 3π/2.

---

## 10. 3ème année Sport ⚠

*Source : L11893-11906. Seul le sommaire du manuel CNP 222381 est disponible. Chaque chapitre a une rubrique « Math & sport ». Contenus à préciser à partir du programme officiel.*

| Chapitre | Compétences (déduites du sommaire) | Types d'exercices |
|---|---|---|
| 1. Généralités sur les fonctions | Lire un graphique : variations, extrema. | `hotspot` `swipe` |
| 2. Continuité et limites | Lire la continuité et les limites sur un graphe. | `hotspot` `keypad` |
| 3. Limites et comportement asymptotique | Trouver les asymptotes et interpréter une limite. | `keypad` `params` |
| 4. Dérivation et applications | Calculer une vitesse instantanée. Écrire une tangente. Lier aux variations. | `params` `keypad` |
| 5. Exemples d'étude de fonctions | Étudier les fonctions polynômes et homographiques. | `slider` `signtab` |
| 6. Suites réelles | Étudier suites arithmétiques et géométriques (progression d'entraînement). | `table` `keypad` |
| 7. Dénombrement | Utiliser arrangements et combinaisons. | `keypad` `bucket` |
| 8. Probabilités | Calculer des probabilités pour des épreuves indépendantes. | `tree` |

**Items exemples (contexte « Math & sport »)**
- **[hotspot] (1)** Sur la courbe de la fréquence cardiaque d'une course de 20 min, touche le maximum. → **Réponse :** le point le plus haut. · **Feedback :** On lit le maximum en ordonnée, et l'instant où il est atteint en abscisse.
- **[swipe] (1)** « La fréquence cardiaque est croissante sur toute la phase d'échauffement. » → **Réponse :** à lire sur le graphique (Vrai sur la courbe fournie).
- **[keypad] (2)** Calcule lim (3x + 1)/(x + 2) en +∞. → **Réponse :** 3.
- **[keypad] (3)** Le record du 100 m est modélisé par f(n) = 9,5 + 3/n (n = numéro de l'édition). Vers quelle valeur tend-il ? → **Réponse :** 9,5 s. · **Feedback :** 3/n tend vers 0 : la droite y = 9,5 est asymptote horizontale, c'est la limite théorique du record.
- **[params] (4)** Un sprinter parcourt d(t) = 2t² mètres pendant 3 s. Fais tendre h vers 0 pour obtenir sa vitesse à t = 3. → **Réponse :** 12 m/s. · **Feedback :** d′(t) = 4t.
- **[slider] (5)** La hauteur d'un ballon est h(t) = −5t² + 10t + 2. À quel instant le ballon est-il au plus haut ? → **Réponse :** t = 1 s, et h = 7 m. · **Feedback :** h′(t) = −10t + 10 s'annule en 1.
- **[signtab] (5)** Variations de h sur [0 ; 2]. → **Réponse :** ↗ jusqu'à 7, puis ↘.
- **[table] (6)** On court 5 km la semaine 0 et on augmente de 10 % chaque semaine. Complète le tableau jusqu'à la semaine 3. → **Réponse :** 5,5 ; 6,05 ; 6,655.
- **[keypad] (6)** Distance totale courue sur ces 4 semaines. → **Réponse :** 23,205 km. · **Feedback :** 5 × (1,1⁴ − 1)/0,1.
- **[keypad] (7)** Combien de podiums (or, argent, bronze) possibles avec 8 coureurs ? → **Réponse :** 336. · **Feedback :** A₈³ = 8 × 7 × 6 : l'ordre compte.
- **[bucket] (7)** Range « podium », « choisir 5 joueurs titulaires parmi 12 » et « ordre de passage de 6 gymnastes » sous « arrangement », « combinaison » ou « permutation ». → **Réponse :** dans cet ordre.
- **[tree] (8)** Un tireur réussit un penalty avec une probabilité de 0,8. Il tire 2 fois, de façon indépendante. Calcule P(exactement un but). → **Réponse :** 0,32. · **Feedback :** 0,8 × 0,2 + 0,2 × 0,8.

---

## 11. Bac (4ème année) : Mathématiques (M) et Sciences expérimentales (SE)

*Source : L12035-12372 (Bac Math, 7 h/semaine, Tome 1 Analyse en 9 chapitres, Tome 2 en 10 chapitres) ; L12788-12959 (Bac SE, 5 h/semaine, 10 + 7 chapitres).*

**Propre à la M** (L12045-12052) :
- isométries, déplacements, similitudes, coniques ;
- écriture complexe des transformations ;
- translations et homothéties de l'espace ;
- arithmétique (divisibilité, congruences, Bézout).

**Propre à la SE** (L12794-12801) :
- un chapitre « Études de fonctions » ;
- un chapitre séparé « Équations à coefficients complexes » ;
- distance de deux droites et calcul de volumes ;
- probabilités réparties en deux chapitres.

| Chapitre | Sect. | Compétences | Types d'exercices |
|---|---|---|---|
| T1-1. Continuité et limites | M+SE | Étudier les branches infinies, la composée, les gendarmes. Appliquer le TVI (dichotomie) et le théorème de la bijection. | `keypad` `swipe` `slider` |
| T1-2. Suites réelles | M+SE | Étudier vₙ = f(uₙ), la convergence des suites monotones, les récurrentes (l = f(l)), les suites adjacentes. | `cobweb` `swipe` `keypad` `params` |
| T1-3. Dérivabilité | M+SE | Utiliser dérivées successives, dérivée d'une composée, TAF et IAF, extremums, point d'inflexion. | `params` `match` `hotspot` `swipe` |
| T1-4. Fonctions réciproques | M+SE | Utiliser la bijection, la courbe symétrique par rapport à y = x, la dérivée de f⁻¹, ⁿ√x. | `plot` `keypad` |
| SE-5. Études de fonctions | SE | Suivre le plan d'étude complet, trouver les branches infinies, résoudre graphiquement. | `order` `signtab` `bucket` |
| T1-5. Primitives | M+SE | Calculer des primitives usuelles, de u′uⁿ, de u′/√u. Trouver la primitive qui s'annule en a. | `match` `keypad` `swipe` |
| T1-6. Intégrales | M+SE | Calculer F(b) − F(a). Interpréter une aire. Intégrer par parties. Utiliser les rectangles, la valeur moyenne, les volumes de révolution. | `rects` `keypad` `steps` |
| T1-7. Logarithme népérien | M+SE | Utiliser les propriétés algébriques, les limites usuelles, ln(u), ln\|u\|, u′/u. | `match` `bucket` `keypad` `slider` |
| T1-8. Exponentielle | M+SE | Utiliser exp comme réciproque de ln, e^u, aˣ, xʳ, les croissances comparées. | `keypad` `params` `bucket` |
| T1-9. Équations différentielles | M+SE | Résoudre y′ = ay + b avec condition initiale, et y″ + ω²y = 0. Modéliser. | `keypad` `params` `match` |
| T2-1. Nombres complexes (avec équations) | M+SE | Utiliser re^{iθ}, Moivre, Euler, les racines n-ièmes, az² + bz + c = 0, la linéarisation. En M seulement : écriture complexe des transformations. | `argand` `keypad` `steps` `blank` |
| T2-2. Isométries du plan | M | Utiliser les points fixes, la classification, la décomposition en symétries. | `bucket` `transfo` `swipe` |
| T2-3. Déplacements et antidéplacements | M | Utiliser l'angle, la composition, z′ = az + b et z′ = a z̄ + b, la symétrie glissante. | `bucket` `keypad` `construct` |
| T2-4. Similitudes | M | Trouver la forme réduite. Utiliser z′ = az + b et z′ = a z̄ + b. | `keypad` `params` |
| T2-5. Coniques | M | Utiliser foyer, directrice et excentricité, les équations réduites, les tangentes. | `params` `keypad` `bucket` |
| T2-6. Géométrie dans l'espace | M+SE | Utiliser le produit vectoriel, les distances (point-plan, point-droite ; deux droites en SE), la sphère. En M seulement : translations et homothéties de l'espace. | `keypad` `space3d` |
| T2-7. Divisibilité dans ℤ, congruences | M | Effectuer une division euclidienne dans ℤ. Calculer modulo n (puissances, cycles). Appliquer Fermat. | `table` `keypad` `swipe` |
| T2-8. Identité de Bézout | M | Utiliser Euclide étendu, l'inverse modulo b, Gauss. Résoudre ax + by = c. | `steps` `keypad` `plot` |
| T2-9. Probabilités et variables aléatoires | M+SE | Utiliser les probabilités conditionnelles, totales, Bayes. Étudier une variable aléatoire : E, V, fonction de répartition, loi binomiale, lois uniforme et exponentielle. | `tree` `table` `params` `keypad` |
| T2-10. Statistiques | M+SE | Calculer la covariance. Utiliser Mayer, les moindres carrés, le coefficient r, un ajustement non affine. | `linefit` `keypad` `match` |

**Items exemples**

*T1-1. Continuité et limites*
- **[keypad]** Calcule lim (sin x)/x en +∞. → **Réponse :** 0. · **Feedback :** Théorème des gendarmes : |sin x / x| ≤ 1/x, qui tend vers 0.
- **[swipe]** « f est continue et strictement croissante sur [0 ; 2], f(0) = −1 et f(2) = 3, donc f(x) = 0 a une solution unique dans ]0 ; 2[. » → **Réponse :** Vrai. · **Feedback :** Le TVI donne l'existence, la stricte monotonie l'unicité : c'est le théorème de la bijection.
- **[slider]** Encadre la solution α de x³ + x − 1 = 0 à 10⁻¹ près, en resserrant les bornes du curseur par dichotomie. → **Réponse :** 0,6 < α < 0,7. · **Feedback :** f(0,6) = −0,184 et f(0,7) = 0,043.

*T1-2. Suites réelles*
- **[cobweb]** uₙ₊₁ = √(2 + uₙ) et u₀ = 0. Trace la toile. → **Réponse :** une suite croissante qui converge vers 2. · **Feedback :** Si uₙ → l et f est continue, alors l = √(2 + l), ce qui donne l = 2.
- **[swipe]** « Toute suite croissante converge. » → **Réponse :** Faux. · **Feedback :** Il faut aussi qu'elle soit majorée (contre-exemple : uₙ = n).
- **[keypad]** uₙ → 3. Quelle est la limite de vₙ = √(uₙ + 1) ? → **Réponse :** 2. · **Feedback :** Si uₙ → l et f est continue en l, alors f(uₙ) → f(l).
- **[params]** uₙ = 2 − 1/n et vₙ = 2 + 1/n². Augmente n pour voir les deux suites se rapprocher. → **Réponse :** elles sont adjacentes et ont pour limite commune 2. · **Feedback :** L'une croît, l'autre décroît, et vₙ − uₙ → 0.

*T1-3. Dérivabilité*
- **[params]** f(x) = x² sur [0 ; 2]. Glisse c jusqu'à ce que la tangente soit parallèle à la corde. → **Réponse :** c = 1. · **Feedback :** Théorème des accroissements finis : f′(c) = (f(2) − f(0))/2 = 2.
- **[match]** Associe (x² + 1)⁵, sin(3x²) et √(1 + x²) à leurs dérivées. → **Réponse :** 10x(x² + 1)⁴ ; 6x cos(3x²) ; x/√(1 + x²). · **Feedback :** (v∘u)′ = u′·v′(u).
- **[hotspot]** Touche le point d'inflexion de la courbe de x³ − 3x². → **Réponse :** (1 ; −2). · **Feedback :** f″(x) = 6x − 6 s'annule en changeant de signe en 1.
- **[swipe]** « Pour tous a et b réels, |sin a − sin b| ≤ |a − b|. » → **Réponse :** Vrai. · **Feedback :** C'est l'inégalité des accroissements finis, avec |cos| ≤ 1.

*T1-4. Fonctions réciproques*
- **[plot]** Trace la courbe de f⁻¹ en symétrisant celle de f par rapport à la droite y = x. → **Réponse :** l'image miroir de la courbe. · **Feedback :** (a ; b) est sur la courbe de f si et seulement si (b ; a) est sur celle de f⁻¹.
- **[keypad]** f(x) = x³ + x, donc f(1) = 2. Calcule (f⁻¹)′(2). → **Réponse :** 1/4. · **Feedback :** (f⁻¹)′(2) = 1/f′(1) = 1/(3 + 1).
- **[keypad]** Calcule ∛27 et 16^{1/4}. → **Réponse :** 3 et 2.

*SE-5. Études de fonctions (SE)*
- **[order]** Remets dans l'ordre : domaine → parité et périodicité → limites et branches infinies → dérivée → tableau de variation → points remarquables → courbe.
- **[signtab]** f(x) = x/(x² + 1). Complète les variations. → **Réponse :** ↘ jusqu'au minimum −1/2 en −1, ↗ jusqu'au maximum 1/2 en 1, puis ↘. · **Feedback :** f′(x) = (1 − x²)/(x² + 1)².
- **[bucket]** Range les branches infinies : f(x) = x² en +∞ ; f(x) = √x en +∞ ; f(x) = 2x + 1 + 1/x en +∞. → **Réponse :** branche parabolique de direction (Oy) ; branche parabolique de direction (Ox) ; asymptote oblique y = 2x + 1.

*T1-5. Primitives*
- **[match]** Associe 2x(x² + 1)³, 2x/√(x² + 1) et cos(2x) à une de leurs primitives. → **Réponse :** (x² + 1)⁴/4 ; 2√(x² + 1) ; sin(2x)/2. · **Feedback :** On reconnaît u′uⁿ, puis u′/√u.
- **[keypad]** Primitive de 3x² + 2 qui s'annule en 1. → **Réponse :** F(x) = x³ + 2x − 3.
- **[swipe]** « Deux primitives d'une même fonction sur un intervalle diffèrent d'une constante. » → **Réponse :** Vrai.

*T1-6. Intégrales*
- **[rects]** Approche ∫₀¹ x² dx avec n rectangles (curseur n = 4, 10, 100). → **Réponse :** l'aire tend vers 1/3. · **Feedback :** Les rectangles inférieurs et supérieurs encadrent l'intégrale. L'écart diminue quand n augmente.
- **[keypad]** Calcule ∫₀² (3x² − 2x) dx. → **Réponse :** 4. · **Feedback :** [x³ − x²] de 0 à 2 = 8 − 4.
- **[steps]** Calcule ∫₀^π x cos x dx par parties. Choisis u et v′. → **Réponse :** u = x et v′ = cos x, donc [x sin x] − ∫ sin x = 0 − 2 = −2. · **Feedback :** On dérive le facteur qui se simplifie, ici x.
- **[keypad]** Valeur moyenne de x² sur [0 ; 3]. → **Réponse :** 3. · **Feedback :** (1/3) ∫₀³ x² dx = 9/3.
- **[keypad]** Volume engendré par la rotation de y = √x autour de (Ox), pour x ∈ [0 ; 4]. → **Réponse :** 8π. · **Feedback :** π ∫₀⁴ x dx.

*T1-7. Logarithme népérien*
- **[match]** Associe ln(ab), ln(a/b), ln(aⁿ) et ln 1 à leurs simplifications. → **Réponse :** ln a + ln b ; ln a − ln b ; n ln a ; 0.
- **[bucket]** Range les limites : ln x / x en +∞ ; x ln x en 0⁺ ; ln x en 0⁺ ; ln(1 + x)/x en 0 ; sous « 0 », « 1 » ou « −∞ ». → **Réponse :** 0 ; 0 ; −∞ ; 1.
- **[keypad]** Résous ln(2x − 1) = 0. → **Réponse :** x = 1. · **Feedback :** 2x − 1 = 1, en vérifiant que 2x − 1 > 0.
- **[slider]** Estime ln 10. → **Réponse :** ≈ 2,30 (tolérance ± 0,05).

*T1-8. Exponentielle*
- **[keypad]** Résous e^{2x} = 5. → **Réponse :** x = (ln 5)/2 ≈ 0,80.
- **[params]** Fais varier a dans aˣ = e^{x ln a}. Pour quelle valeur la courbe passe-t-elle de décroissante à croissante ? → **Réponse :** a = 1. · **Feedback :** Le signe de ln a décide du sens de variation.
- **[bucket]** Range les limites : eˣ/x³ en +∞ ; x eˣ en −∞ ; (eˣ − 1)/x en 0 ; sous « +∞ », « 0 » ou « 1 ». → **Réponse :** +∞ ; 0 ; 1. · **Feedback :** C'est la croissance comparée : l'exponentielle l'emporte sur toute puissance.

*T1-9. Équations différentielles*
- **[keypad]** Résous y′ = −2y + 6 avec y(0) = 1. → **Réponse :** y = 3 − 2e^{−2x}. · **Feedback :** Les solutions sont Ce^{−2x} + 3, et y(0) = C + 3 = 1.
- **[params]** y″ + 4y = 0. Règle A et B dans A cos 2x + B sin 2x pour que y(0) = 1 et y′(0) = 0. → **Réponse :** A = 1, B = 0. · **Feedback :** y(0) = A et y′(0) = 2B.
- **[match]** Associe chaque situation à son modèle : refroidissement d'un café, croissance bactérienne libre, circuit LC. → **Réponse :** y′ = −k(y − T) ; y′ = ky ; y″ + ω²y = 0.

*T2-1. Nombres complexes*
- **[argand]** Place les 3 racines cubiques de l'unité. → **Réponse :** 1, e^{2iπ/3} et e^{4iπ/3}, qui forment un triangle équilatéral inscrit dans le cercle unité. · **Feedback :** Les racines n-ièmes forment un polygone régulier à n côtés.
- **[keypad]** Calcule (1 + i)⁸. → **Réponse :** 16. · **Feedback :** 1 + i = √2 e^{iπ/4}, donc par Moivre (√2)⁸ e^{2iπ} = 16.
- **[steps]** Résous z² − 2z + 5 = 0 dans ℂ. → **Réponse :** Δ = −16 = (4i)², donc z = 1 ± 2i.
- **[blank]** Linéarise : cos² x = (1 + cos __x)/__. → **Réponse :** 2 et 2. · **Feedback :** Par les formules d'Euler.
- **[keypad] (M)** Quelle transformation a pour écriture complexe z′ = iz ? → **Réponse :** le quart de tour direct de centre O.

*T2-2. Isométries (M)*
- **[bucket]** Classe les isométries selon leurs points fixes : aucun ; un seul ; une droite ; trois points non alignés. → **Réponse :** translation (≠ id) ou symétrie glissante ; rotation (≠ id) ; symétrie orthogonale ; identité.
- **[transfo]** Compose S_{D′} ∘ S_D, avec D // D′ à distance 3. Observe l'image. → **Réponse :** une translation de vecteur orthogonal à D, de norme 6. · **Feedback :** La norme vaut deux fois la distance entre les axes.
- **[swipe]** « S_{D′} ∘ S_D, avec D et D′ sécantes en O, est une rotation de centre O. » → **Réponse :** Vrai. · **Feedback :** Son angle vaut le double de l'angle orienté (D, D′).

*T2-3. Déplacements et antidéplacements (M)*
- **[bucket]** Range z′ = iz + 1, z′ = z̄ + 2, z′ = z + 3 − i et z′ = −z̄ en « déplacement » ou « antidéplacement ». → **Réponse :** déplacement : iz + 1 (rotation), z + 3 − i (translation) ; antidéplacement : z̄ + 2, −z̄. · **Feedback :** La présence de z̄ signale un antidéplacement.
- **[keypad]** Centre de la rotation z′ = iz + 1. → **Réponse :** ω = (1 + i)/2. · **Feedback :** On résout ω = iω + 1.
- **[construct]** AB = CD. Construis le déplacement qui envoie A sur C et B sur D, puis l'antidéplacement. → **Réponse :** chacun est unique. · **Feedback :** C'est le théorème de détermination par deux points.

*T2-4. Similitudes (M)*
- **[keypad]** Rapport et angle de z′ = (1 + i)z. → **Réponse :** √2 et π/4, de centre O.
- **[params]** Règle k et θ de la similitude directe de centre O pour envoyer le triangle bleu sur le triangle cible. → **Réponse :** k = 2 et θ = π/2 (selon la cible). · **Feedback :** Forme réduite h(Ω, k) ∘ r(Ω, θ).

*T2-5. Coniques (M)*
- **[params]** Fais varier l'excentricité e (foyer et directrice fixes). → **Réponse :** e < 1 donne une ellipse, e = 1 une parabole, e > 1 une hyperbole. · **Feedback :** MF = e·MH.
- **[keypad]** Ellipse x²/25 + y²/9 = 1 : donne les foyers et l'excentricité. → **Réponse :** F(±4 ; 0) et e = 4/5. · **Feedback :** c = √(a² − b²) = 4 et e = c/a.
- **[keypad]** Parabole y² = 8x : foyer et directrice. → **Réponse :** F(2 ; 0) et x = −2.
- **[bucket]** Range x²/4 − y²/9 = 1, x² + 4y² = 4 et y² = 4x sous « hyperbole », « ellipse » ou « parabole ». → **Réponse :** dans cet ordre.

*T2-6. Géométrie dans l'espace*
- **[keypad]** Distance de A(1 ; 1 ; 1) au plan 2x − y + 2z + 3 = 0. → **Réponse :** 2. · **Feedback :** |2 − 1 + 2 + 3|/3.
- **[keypad]** Volume du tétraèdre ABCD avec AB→(1;0;0), AC→(0;1;0) et AD→(0;0;3). → **Réponse :** 1/2. · **Feedback :** V = (1/6)|(AB→ ∧ AC→)·AD→| = 3/6.
- **[space3d] (M)** Applique h(Ω, −3) à une sphère de rayon 2 et observe l'image. → **Réponse :** une sphère de rayon 6. · **Feedback :** Le rayon est multiplié par |k|.

*T2-7. Divisibilité dans ℤ et congruences (M)*
- **[table]** Complète les restes de 3ⁿ modulo 7 pour n = 1 à 6. → **Réponse :** 3, 2, 6, 4, 5, 1. · **Feedback :** Le cycle est de longueur 6, ce qui est cohérent avec Fermat : 3⁶ ≡ 1 [7].
- **[keypad]** Reste de 3²⁰²⁵ dans la division par 7. → **Réponse :** 6. · **Feedback :** 2025 = 6 × 337 + 3, donc 3²⁰²⁵ ≡ 3³ = 27 ≡ 6.
- **[swipe]** « Si a ≡ b [n], alors a² ≡ b² [n]. » → **Réponse :** Vrai. · **Feedback :** Les congruences sont compatibles avec la multiplication.

*T2-8. Identité de Bézout (M)*
- **[steps]** Trouve u et v tels que 17u + 5v = 1 (Euclide étendu). → **Réponse :** u = −2 et v = 7. · **Feedback :** 17 = 3 × 5 + 2 et 5 = 2 × 2 + 1, donc 1 = 5 − 2·2 = 7·5 − 2·17.
- **[keypad]** Inverse de 5 modulo 17. → **Réponse :** 7. · **Feedback :** 5 × 7 = 35 = 2 × 17 + 1.
- **[plot]** Touche les points à coordonnées entières positives de la droite 3x + 2y = 12. → **Réponse :** (0 ; 6), (2 ; 3) et (4 ; 0). · **Feedback :** La solution générale est x = 2k, y = 6 − 3k.

*T2-9. Probabilités et variables aléatoires*
- **[tree]** 2 % de la population est malade. Le test est positif chez 95 % des malades et chez 10 % des non-malades. Calcule P(malade | test positif). → **Réponse :** ≈ 0,162. · **Feedback :** P(+) = 0,019 + 0,098 = 0,117 par les probabilités totales, et Bayes donne 0,019/0,117. Un test positif ne veut pas dire « malade ».
- **[table]** Gain X : −2 (p = 0,5), 0 (p = 0,3), 10 (p = ?). Complète, puis calcule E(X). → **Réponse :** p = 0,2 et E(X) = 1. · **Feedback :** Les probabilités totalisent 1.
- **[params]** Fais varier p dans B(10 ; p) et observe l'histogramme. Pour p = 0,3, donne E et V. → **Réponse :** E = 3 et V = 2,1. · **Feedback :** E = np et V = np(1 − p).
- **[keypad]** La durée de vie suit une loi exponentielle de paramètre λ = 0,5. Calcule P(X > 2). → **Réponse :** e^{−1} ≈ 0,368.

*T2-10. Statistiques*
- **[linefit]** Méthode de Mayer : sépare le nuage en deux moitiés, place les deux points moyens, puis trace la droite. → **Réponse :** la droite qui passe par G₁ et G₂. · **Feedback :** Elle passe aussi par le point moyen global G.
- **[keypad]** Calcule cov(x, y) pour (1 ; 2), (2 ; 4), (3 ; 6). → **Réponse :** 4/3. · **Feedback :** mean(xy) − x̄ȳ = 28/3 − 8.
- **[match]** Associe trois nuages de points à r ≈ 0,95, r ≈ −0,9 et r ≈ 0,1. → **Réponse :** nuage serré montant ; nuage serré descendant ; nuage diffus. · **Feedback :** |r| proche de 1 rend un ajustement affine pertinent.

---

## 12. Bac Sciences techniques ⚠

*Source : L13522-13570. Chapitres **reconstitués** à partir des sujets du Bac 2024 et 2025 ; le programme officiel n'a pas été consulté.*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| 1. Continuité et limites | Calculer des limites. Trouver les asymptotes. Appliquer le TVI. | voir §11 T1-1 |
| 2. Suites réelles [Bac 25] | Étudier uₙ₊₁ = f(uₙ). Raisonner par récurrence. Étudier la convergence. | voir §11 T1-2 · `cobweb` |
| 3. Dérivabilité | Calculer la dérivée d'une composée. Étudier les variations. Utiliser l'IAF (à vérifier). | voir §11 T1-3 |
| 4. Fonctions réciproques | Utiliser la bijection, la dérivée de la réciproque. | voir §11 T1-4 |
| 5. Primitives · 6. Calcul intégral [Bac 25] | Calculer une intégrale, une aire entre une courbe et une droite. | `rects` `keypad` |
| 7. Logarithme [Bac 25] | Étudier (1 + ln x)/x. Trouver les positions relatives. | `signtab` `keypad` `hotspot` |
| 8. Exponentielle · 9. Équations différentielles | Comme le §11. | voir §11 T1-8/T1-9 |
| 10. Nombres complexes [Bac 24/25] | Utiliser les formes trigonométrique et exponentielle. Résoudre une équation du 2nd degré. Faire de la géométrie : triangle isocèle, parallélogramme, aire. | `argand` `keypad` |
| 11. Géométrie dans l'espace [Bac 24/25] | Utiliser le produit vectoriel, plan et droite, la distance, le projeté, la sphère. | `space3d` `keypad` |
| 12-13. Probabilités et loi binomiale [Bac 25] | Utiliser l'arbre pondéré, les probabilités totales, l'espérance. | `tree` `table` |
| 14. Statistiques à deux variables (à vérifier) | Ajuster un nuage, calculer une corrélation. | voir §11 T2-10 |

**Items propres (calqués sur les sujets 2025)**
- **[signtab] (7)** f(x) = (1 + ln x)/x sur ]0 ; +∞[. Complète le tableau de variation. → **Réponse :** f′(x) = −ln x / x² ; f ↗ sur ]0 ; 1], atteint son maximum f(1) = 1, puis ↘ vers 0. · **Feedback :** Le signe de f′ est celui de −ln x.
- **[keypad] (6-7)** Calcule l'aire sous la courbe de f entre x = 1 et x = e. → **Réponse :** 3/2. · **Feedback :** Une primitive de (1 + ln x)/x est ln x + (ln x)²/2 (de la forme u′ + u′u).
- **[hotspot] (7)** Touche la zone où la courbe de f est au-dessus de la droite y = 1/x. → **Réponse :** x > 1. · **Feedback :** f(x) − 1/x = (ln x)/x, positif pour x > 1.
- **[argand] (10)** A(1), B(i) et C(1 + i). Glisse D pour que ABDC soit un parallélogramme, puis lis z_D. → **Réponse :** z_D = 2i. · **Feedback :** z_D = z_B + z_C − z_A.
- **[keypad] (10)** Le triangle ABC est isocèle en A si |z_B − z_A| = |z_C − z_A|. Avec z_A = 0, z_B = 3 + 4i et z_C = 5, est-ce le cas ? → **Réponse :** oui, les deux distances valent 5.
- **[keypad] (11)** Sphère de rayon 5, plan à la distance 3 du centre. Rayon du cercle d'intersection ? → **Réponse :** 4.
- **[space3d] (11)** Touche le projeté orthogonal H de A sur le plan P. → **Réponse :** le pied de la perpendiculaire. · **Feedback :** AH est la distance de A au plan P.
- **[tree] (12)** Deux machines : A fabrique 60 % des pièces et B 40 %. A produit 3 % de pièces défectueuses, B 5 %. Calcule P(défectueuse). → **Réponse :** 0,038. · **Feedback :** 0,6 × 0,03 + 0,4 × 0,05 = 0,018 + 0,020.
- **[table] (13)** X suit B(4 ; 0,5). Complète P(X = k) pour k = 0 à 4. → **Réponse :** 1/16, 4/16, 6/16, 4/16, 1/16. · **Feedback :** C₄ᵏ/2⁴ : on retrouve le triangle de Pascal. E(X) = 2.

---

## 13. Bac Sciences de l'informatique ⚠

*Source : L13829-13872. Chapitres reconstitués et recoupés avec les sujets 2024 et 2025.*

Spécificités de la section : arithmétique, matrices et systèmes. Pas d'espace ni de probabilités dans les sujets récents.

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| 1. Continuité et limites [Bac 25] | Appliquer le TVI, prouver l'unicité de α, l'encadrer. | `slider` `swipe` |
| 2. Suites réelles [Bac 24] | Étudier uₙ₊₁ = 4uₙ + 12n − 1 avec une suite auxiliaire géométrique. | `steps` `table` `keypad` |
| 3. Dérivabilité et étude de fonctions [Bac 25] | Calculer une dérivée. Établir le tableau de variation. Écrire une tangente. | `signtab` `keypad` |
| 4-5. Logarithme et exponentielle [Bac 25] | Étudier (x + ln x)e^{−x}, sa dérivée e^{−x}g(x), les limites usuelles. | `steps` `bucket` |
| 6. Primitives et intégrales (à vérifier) | — | voir §11 T1-5/T1-6 |
| 7. Nombres complexes [Bac 24/25] | Calculer des racines carrées dans ℂ. Résoudre z³ = 8i. Faire de la géométrie : losange, triangle équilatéral. | `argand` `keypad` |
| 8. Arithmétique [Bac 24/25] | Calculer modulo n, l'inverse modulo n. Résoudre ax + by = c (Bézout, Gauss). | `steps` `keypad` `table` |
| 9. Matrices [Bac 24/25] | Calculer produit et déterminant 3×3. Trouver A⁻¹ à partir de AB = kI₃. Résoudre un système 3×3. | `matrix` `keypad` `steps` |

**Items propres (calqués sur les sujets 2024-2025)**
- **[slider] (1)** f est continue et strictement croissante sur [1 ; 2]. Resserre l'encadrement de α avec f(1,3) < 0 < f(1,4). → **Réponse :** 1,3 < α < 1,4. · **Feedback :** Le TVI donne l'existence, la stricte monotonie l'unicité.
- **[steps] (2)** uₙ₊₁ = 4uₙ + 12n − 1. Trouve a et b pour que vₙ = uₙ + an + b soit géométrique. → **Réponse :** a = 4 et b = 1, avec vₙ₊₁ = 4vₙ. · **Feedback :** On identifie : 12 + a = 4a et a + b − 1 = 4b.
- **[table] (2)** u₀ = 0 : complète u₁, u₂ et vérifie que v₀, v₁, v₂ sont en progression géométrique. → **Réponse :** u₁ = −1 et u₂ = 7 ; v₀ = 1, v₁ = 4, v₂ = 16.
- **[keypad] (2)** Exprime uₙ en fonction de n. → **Réponse :** uₙ = 4ⁿ − 4n − 1.
- **[steps] (4-5)** f(x) = (x + ln x)e^{−x}. Dérive et factorise par e^{−x}. → **Réponse :** f′(x) = e^{−x}·g(x), avec g(x) = 1 + 1/x − x − ln x. · **Feedback :** On applique (uv)′ = u′v + uv′ avec v = e^{−x}, donc v′ = −e^{−x}.
- **[bucket] (4-5)** Range les limites : x e^{−x} en +∞ ; (ln x)e^{−x} en +∞ ; ln x en 0⁺. → **Réponse :** 0 ; 0 ; −∞.
- **[argand] (7)** Place les solutions de z³ = 8i. → **Réponse :** 2e^{iπ/6}, 2e^{i5π/6} et −2i, qui forment un triangle équilatéral sur le cercle de rayon 2. · **Feedback :** 8i = 8e^{iπ/2}, d'où les arguments π/6 + 2kπ/3.
- **[keypad] (7)** ABCD est un losange si ses diagonales se coupent en leur milieu et sont perpendiculaires. Quel critère complexe exprime la perpendicularité de (AC) et (BD) ? → **Réponse :** (z_D − z_B)/(z_C − z_A) est imaginaire pur.
- **[keypad] (8)** Sachant que 7⁴ ≡ 1 [100], donne le chiffre des unités de 7²⁰²⁵. → **Réponse :** 7. · **Feedback :** 2025 = 4 × 506 + 1, donc 7²⁰²⁵ ≡ 7 [100] : les deux derniers chiffres sont 07.
- **[steps] (8)** Résous 2025x ≡ 1 [314]. → **Réponse :** x ≡ 49 [314]. · **Feedback :** 2025 ≡ 141 [314]. Euclide : 314 = 2·141 + 32, 141 = 4·32 + 13, 32 = 2·13 + 6, 13 = 2·6 + 1, d'où 49·141 − 22·314 = 1.
- **[table] (8)** Restes de 2ⁿ modulo 5 pour n = 1 à 4. → **Réponse :** 2, 4, 3, 1.
- **[keypad] (9)** det de A = (1 1 0 ; 0 1 1 ; 1 0 1). → **Réponse :** 2. · **Feedback :** Développement selon la 1re ligne : 1·(1 − 0) − 1·(0 − 1) + 0. A est inversible.
- **[matrix] (9)** On sait que A × B = 2I₃. Remplis A⁻¹. → **Réponse :** A⁻¹ = (1/2)B. · **Feedback :** A × (B/2) = I₃.
- **[steps] (9)** 3 articles : x + y + z = 6, 2x − y + z = 3, x + 2y − z = 2. Écris le système sous forme AX = B, puis X = A⁻¹B. → **Réponse :** X = (1 ; 2 ; 3).

---

## 14. Bac Lettres (option) ⚠

*Source : L14066-14077. Matière optionnelle. Contenus déduits du seul sujet 2025.*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| Exponentielle (et ln, à vérifier) | Utiliser e⁰, e¹, e^{ln a}, la dérivée, les limites, la courbe. | `match` `keypad` `params` |
| Suites réelles | Utiliser terme général, raison, somme Sₙ (arithmétiques ; géométriques à vérifier). | `table` `keypad` |
| Statistiques à deux variables | Utiliser moyennes, r, droite de régression, estimation. | `linefit` `keypad` `mcq` |

**Items exemples**
- **[match]** Associe e⁰, e^{ln 3}, ln(e²) et (eˣ)′ à 1, 3, 2 et eˣ.
- **[keypad]** Calcule lim eˣ en −∞. → **Réponse :** 0. · **Feedback :** L'axe des x est asymptote horizontale à gauche.
- **[params]** Glisse a dans e^{ax} et observe la croissance ou la décroissance selon le signe de a.
- **[table]** u₀ = 4 et r = 3 : complète u₁ à u₃, puis S₄ = u₀ + … + u₃. → **Réponse :** 7, 10, 13 ; S₄ = 34.
- **[keypad]** u₅ = 20 et u₁₀ = 35. Calcule la raison. → **Réponse :** 3. · **Feedback :** u₁₀ − u₅ = 5r.
- **[linefit]** Ajuste la droite au nuage, puis compare-la à y = 1,5x + 2 donnée par la calculatrice.
- **[keypad]** Avec y = 1,5x + 2, estime y pour x = 10. → **Réponse :** 17.
- **[mcq]** r = 0,97 : l'ajustement affine est-il pertinent ? → **Réponse :** oui, la corrélation est forte et positive.

---

## 15. Bac Économie et gestion ⚠

*Source : L14232-14253. Liste reconstituée à partir du sujet 2025 et des titres de cours ; « ordre et intitulés à vérifier ».*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| Limites, continuité, dérivabilité, étude de fonctions | Appliquer le TVI. Établir un tableau de variation. Trouver un bénéfice maximal. | `signtab` `slider` |
| Logarithme népérien | Utiliser les propriétés, résoudre des équations. | voir §11 T1-7 |
| Exponentielle | Étudier x ↦ a·x·e^{b−x}, ses limites et sa dérivée. | `steps` `keypad` |
| Primitives et calcul intégral | Calculer une intégrale, une valeur moyenne (bénéfice moyen). | `rects` `keypad` |
| Matrices et systèmes | Calculer un déterminant, l'inverse (AB = kI), résoudre un système 3×3. | `matrix` `keypad` |
| Théorie des graphes | Utiliser graphe orienté, matrice associée, Mⁿ et nombre de chaînes, distance, diamètre. | `graph` `matrix` `keypad` |
| Probabilités | Utiliser l'arbre pondéré, les probabilités totales, une variable aléatoire, l'espérance. | `tree` `table` |
| Statistiques à deux variables | Ajuster un nuage, calculer une corrélation. | `linefit` |
| Suites réelles (à vérifier) | — | voir §9 ch. 2 |

**Items exemples**
- **[steps]** f(x) = x·e^{1−x}. Dérive et trouve le maximum. → **Réponse :** f′(x) = (1 − x)e^{1−x}, donc le maximum est atteint en x = 1, avec f(1) = 1.
- **[signtab]** Complète les variations de f sur [0 ; +∞[. → **Réponse :** ↗ jusqu'à 1, puis ↘ vers 0.
- **[slider]** Bénéfice B(x) = −2x² + 80x − 600 (x en centaines d'unités). Trouve la production optimale. → **Réponse :** x = 20, avec B = 200. · **Feedback :** B′(x) = −4x + 80.
- **[keypad]** Bénéfice moyen de B(x) = 6x − x² sur [0 ; 6]. → **Réponse :** 6. · **Feedback :** (1/6) ∫₀⁶ (6x − x²) dx = (1/6)(108 − 72) = 6.
- **[rects]** Visualise ∫₀⁶ B(x) dx avec des rectangles, puis trace la hauteur moyenne. → **Réponse :** un rectangle de hauteur 6 et de même aire, 36.
- **[graph]** Graphe orienté A→B, B→C, A→C, C→A. Remplis la matrice d'adjacence M (ordre A, B, C). → **Réponse :** M = (0 1 1 ; 0 0 1 ; 1 0 0).
- **[keypad]** Que vaut le coefficient (A, A) de M², et qu'est-ce qu'il compte ? → **Réponse :** 1, la chaîne de longueur 2 A→C→A. · **Feedback :** Le coefficient (i, j) de Mⁿ compte les chaînes de longueur n de i à j.
- **[matrix]** Calcule M² en entier. → **Réponse :** (1 0 1 ; 1 0 0 ; 0 1 1).
- **[tree]** 70 % des clients paient comptant, et 20 % d'entre eux achètent l'extension. 30 % paient à crédit, et 50 % d'entre eux achètent l'extension. Calcule P(extension). → **Réponse :** 0,29. · **Feedback :** 0,14 + 0,15.
- **[linefit]** Ajuste la droite des ventes en fonction des dépenses de publicité et estime les ventes pour un budget donné.

---

## 16. Bac Sport ⚠

*Source : L14359-14363. Contenus « déduits du sujet de 2025 (à vérifier) ».*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| Exponentielle et logarithme | Calculer limites et dérivées. Établir un tableau de variation. Écrire une tangente. Tracer la courbe. | `signtab` `keypad` `params` |
| Continuité et TVI | Prouver l'existence d'une solution. | `swipe` `slider` |
| Suites géométriques | Utiliser terme général et somme. | `table` `keypad` |
| Primitives et aire | Calculer une aire par intégrale. | `rects` `keypad` |
| Dénombrement et probabilités | Étudier les tirages simultanés, une variable aléatoire, sa loi et son espérance. | `tree` `table` `keypad` |

**Items exemples**
- **[signtab]** f(x) = x − ln x sur ]0 ; +∞[. Complète les variations. → **Réponse :** ↘ jusqu'au minimum f(1) = 1, puis ↗. · **Feedback :** f′(x) = 1 − 1/x.
- **[keypad]** Équation de la tangente à y = eˣ en 0. → **Réponse :** y = x + 1.
- **[params]** Glisse le point de tangence sur la courbe de eˣ et observe que la pente vaut toujours l'ordonnée. → **Feedback :** (eˣ)′ = eˣ.
- **[swipe]** « f(x) = eˣ + x est continue et strictement croissante, f(−1) < 0 < f(0), donc f(x) = 0 a une solution unique dans ]−1 ; 0[. » → **Réponse :** Vrai. · **Feedback :** f(−1) = e⁻¹ − 1 ≈ −0,63 et f(0) = 1.
- **[table]** Un athlète réduit son temps de 2 % à chaque séance, à partir de 50 s. Complète les séances 1 à 3. → **Réponse :** 49 ; 48,02 ; 47,06.
- **[rects]** Calcule l'aire sous y = eˣ entre 0 et 1. → **Réponse :** e − 1 ≈ 1,72.
- **[keypad]** Une urne contient 4 boules gagnantes et 6 perdantes. On tire 2 boules simultanément. Calcule P(2 gagnantes). → **Réponse :** 2/15. · **Feedback :** C₄²/C₁₀² = 6/45 : dans un tirage simultané, l'ordre ne compte pas.
- **[table]** X est le nombre de boules gagnantes tirées. Complète la loi de X, puis calcule E(X). → **Réponse :** P(0) = 15/45, P(1) = 24/45, P(2) = 6/45 ; E(X) = 36/45 = 0,8. · **Feedback :** E(X) = 2 × 4/10 : le résultat est cohérent.

---

## Top archetypes for maths

**Méthode.** On a compté les occurrences de chaque code dans les lignes des 16 tableaux de chapitres, soit environ 170 chapitres. Les lignes « voir § » héritent des types du chapitre de référence et ne sont pas recomptées : les chiffres sont donc des minimums.

**Classement :**
1. `keypad` : 112
2. `swipe` : 33
3. `params` : 31
4. `bucket` : 25
5. `steps` : 23
6. `table` : 21 (ex æquo)
7. `hotspot` : 21 (ex æquo)
8. `match` : 19

Viennent juste après `plot` (17), `signtab` **NEW** (15), `slider` et `construct` (14 chacun), puis `tree` (11).

**Enveloppe commune** (à partager par tous les composants) :

```json
{
  "id": "m-3m-a6-002",
  "archetype": "signtab",
  "level": "3",
  "sections": ["M", "SE"],
  "chapterRef": "3M-A6",
  "programmeLines": "L9541-9547",
  "skill": "Lier le signe de f' et les variations",
  "prompt": "f(x) = x^3 - 3x. Complète le tableau.",
  "promptFormat": "latex",
  "figure": null,
  "hints": ["Factorise f'(x)."],
  "feedback": { "correct": "…", "incorrect": "…", "explanation": "…" },
  "xp": 10,
  "sfx": { "correct": "success", "incorrect": "error" }
}
```

> Note RTL : l'interface est en arabe (`dir="rtl"`), mais chaque bloc mathématique (énoncé, tuiles, axes, tableaux) se rend en `dir="ltr"`. Les maths du lycée se lisent de gauche à droite : un axe des x ou un tableau de variation ne doit jamais être inversé. Seuls la consigne arabe éventuelle et les boutons suivent le RTL.

### 1. `keypad` : réponse numérique au pavé (112 chapitres)

**Chapitres servis :** presque tout le programme.
- Calcul numérique, pourcentages, arithmétique : 1ère ch. 9-10 ; 2ème T1-1, T1-4 ; congruences du Bac M et du Bac SI.
- Limites et dérivées : 3ème A3-A6 ; Bac T1-1 à T1-9.
- Mesures géométriques : Thalès, Al-Kashi, distances, produit scalaire et produit vectoriel.
- Dénombrement et probabilités.

C'est le format le plus polyvalent. Il doit accepter les fractions, les radicaux, π, i, les intervalles et les expressions courtes, avec une **équivalence de formes** (6 = 12/2 ; 1/2 − i/2 = (1 − i)/2).

```json
{
  "archetype": "keypad",
  "inputMode": "number | fraction | radical | complex | interval | expression",
  "keys": ["0-9", ",", "-", "/", "√", "π", "i", "x", "(", ")", "[", "]", "∞"],
  "answer": {
    "value": "5+i",
    "equivalentForms": ["i+5"],
    "numericTolerance": 0,
    "unit": null
  },
  "fields": [{ "id": "re", "label": "Re" }, { "id": "im", "label": "Im" }],
  "commonErrors": [
    { "match": "-1+5i", "feedback": "Attention : i² = -1, pas +1." }
  ]
}
```

### 2. `swipe` : vrai/faux par balayage (33 chapitres)

**Chapitres servis :**
- Théorèmes et leurs réciproques : Thalès, Pythagore, Gauss, Fermat, TVI, convergence des suites monotones.
- Propriétés des transformations : translations, rotations, isométries.
- Pièges classiques : a² ≥ a, hausse puis baisse de 10 %, produit de fonctions croissantes.

Cible : 1ère, 2ème, 3ème A1/A2/A10/G4/G7/G8, Bac T1-1 à T1-5 et T2-2/T2-7.

C'est le format le plus court, idéal en échauffement ou en série rapide. Le feedback doit toujours donner le **contre-exemple** ou le **théorème**.

```json
{
  "archetype": "swipe",
  "statement": "Toute suite croissante converge.",
  "answer": false,
  "justification": {
    "type": "counterexample | theorem",
    "text": "u_n = n est croissante et tend vers +∞."
  },
  "deck": "pieges-suites",
  "timeLimitSec": null
}
```

### 3. `params` : curseurs de paramètres, la courbe ou la figure change (31 chapitres)

**Chapitres servis :**
- Fonctions affines, linéaires, paraboles, hyperboles, a/x : 1ère ch. 12/14 ; 2ème T2-4 ; 2ème Lettres ch. 4 ; 2ème Éco ch. 5/7/8.
- Nombre dérivé, sécante qui devient tangente, TAF : 3ème A5 ; Bac T1-3.
- cos(ωx + a) : 3ème A8.
- Homothéties et barycentre : 2ème T1-6/T1-8.
- aˣ et e^{ax} ; équations différentielles ; similitudes ; excentricité des coniques ; loi binomiale B(n, p) : Bac.

C'est l'archétype le plus « Brilliant » : l'élève **voit** le paramètre agir.

```json
{
  "archetype": "params",
  "scene": "graph | geometry",
  "expr": "a*(x-h)^2 + k",
  "params": [
    { "name": "a", "min": -3, "max": 3, "step": 0.5, "initial": 1 },
    { "name": "h", "min": -5, "max": 5, "step": 1, "initial": 0 },
    { "name": "k", "min": -5, "max": 5, "step": 1, "initial": 0 }
  ],
  "viewport": { "xmin": -6, "xmax": 6, "ymin": -6, "ymax": 6, "grid": 1 },
  "overlays": [
    { "kind": "curve", "expr": "2*(x-1)^2-2", "style": "target-dashed" },
    { "kind": "point", "at": [0, 0], "label": "O" }
  ],
  "goal": {
    "kind": "match-params | match-curve | condition",
    "params": { "a": 2, "h": 1, "k": -2 },
    "tolerance": 0.01
  },
  "liveReadouts": ["vertex", "roots", "slope"]
}
```

### 4. `bucket` : tri dans des bacs (25 chapitres)

**Chapitres servis :**
- Classifications : premiers et composés, rationnels et irrationnels, critères de divisibilité, paires de droites dans le cube, fonctions paires et impaires.
- Formes indéterminées et limites : 3ème A4/A10 ; Bac T1-7/T1-8.
- Types de dénombrement (permutation, arrangement, combinaison, p-uplet) : 3ème G6 ; 3ème Sport.
- Isométries et (anti)déplacements, coniques : Bac M.
- Positions sphère-plan.

```json
{
  "archetype": "bucket",
  "buckets": [
    { "id": "perm", "label": "Permutation" },
    { "id": "arr", "label": "Arrangement" },
    { "id": "comb", "label": "Combinaison" }
  ],
  "items": [
    { "id": "i1", "content": "Podium de 3 parmi 8", "bucket": "arr", "feedback": "L'ordre compte, sans répétition." },
    { "id": "i2", "content": "Comité de 3 parmi 8", "bucket": "comb", "feedback": "L'ordre ne compte pas." }
  ],
  "contentFormat": "text | latex | image",
  "shuffle": true,
  "partialCredit": true
}
```

### 5. `steps` : résolution guidée, choisir la prochaine étape (23 chapitres)

**Chapitres servis :**
- Factorisation et forme canonique : 1ère ch. 11 ; 2ème T1-2/T1-3.
- Systèmes, pivot de Gauss : 1ère ch. 15 ; 3ème SI ch. 6 ; 3ème EG ch. 6.
- Dichotomie, limites par quantité conjuguée : 3ème A2/A3.
- Récurrence : 3ème A9.
- Algorithme d'Euclide et Euclide étendu, inverse modulo n : 3ème G7 ; Bac T2-8 ; Bac SI.
- a cos x + b sin x : 3ème G3.
- Intégration par parties : Bac T1-6.
- Équation dans ℂ, suite auxiliaire, dérivée factorisée : Bac T2-1 ; Bac SI.

C'est le format qui entraîne le mieux la **rédaction du Bac**.

```json
{
  "archetype": "steps",
  "start": "\\int_0^{\\pi} x\\cos x\\,dx",
  "steps": [
    {
      "options": [
        { "text": "u = x, v' = cos x", "correct": true },
        { "text": "u = cos x, v' = x", "correct": false, "feedback": "On veut dériver le facteur qui se simplifie : x." }
      ],
      "resultAfter": "[x\\sin x]_0^{\\pi} - \\int_0^{\\pi}\\sin x\\,dx"
    },
    {
      "options": [{ "text": "= 0 - 2", "correct": true }],
      "resultAfter": "-2"
    }
  ],
  "mode": "choose-next | order-all",
  "final": "-2"
}
```

### 6. `table` : tableau à compléter (21 chapitres)

**Chapitres servis :**
- Termes de suites : 2ème T2-1 ; 2ème Lettres ch. 2 ; 2ème Éco ch. 3 ; 3ème SI ch. 1 ; 3ème EG ch. 2 ; 3ème Sport ch. 6 ; Bac SI ; Bac Lettres ; Bac Sport.
- Proportionnalité : 1ère ch. 12.
- Indices base 100 : 2ème Éco ch. 1.
- Triangle de Pascal : 3ème G6.
- Table de vérité : 3ème SI ch. 10.
- Cycles de congruences : Bac T2-7 ; Bac SI.
- Lois de probabilité et loi binomiale : Bac T2-9 ; Bac ST ; Bac Sport.

```json
{
  "archetype": "table",
  "columns": ["n", "0", "1", "2", "3"],
  "rows": [
    { "label": "u_n", "cells": ["3", null, null, null], "answers": [null, "7", "11", "15"] }
  ],
  "cellInput": "keypad | token",
  "tokens": ["V", "F"],
  "autoCheck": "per-cell | on-submit",
  "derivedCheck": { "kind": "sum", "expect": 1, "rowLabel": "P(X=k)" }
}
```

### 7. `hotspot` : point chaud sur une figure ou un graphe (21 chapitres)

**Chapitres servis :**
- Angles alternes-internes : 1ère ch. 1.
- Images par translation et quart de tour : 1ère ch. 4/7 ; 2ème T1-7/T1-9.
- Lecture graphique : maximum, discontinuité, point anguleux, inflexion, asymptotes (3ème A2/A5 ; 3ème ST ch. 3/5 ; Bac T1-3 ; 3ème Sport).
- Intersections de courbes : 2ème Lettres ch. 4 ; 3ème Lettres ch. 3.
- Arc capable : 3ème G2.
- Crible d'Ératosthène : 3ème G8.
- Position relative de deux courbes : Bac ST.

```json
{
  "archetype": "hotspot",
  "figure": {
    "kind": "svg | graph",
    "src": "figures/paralleles-secante.svg",
    "graph": { "curves": ["x^3-3*x^2"], "viewport": { "xmin": -2, "xmax": 4, "ymin": -5, "ymax": 3 } }
  },
  "targets": [
    { "id": "inflexion", "shape": "circle", "center": [1, -2], "r": 0.3, "correct": true }
  ],
  "distractors": [
    { "id": "max", "center": [0, 0], "feedback": "Ça, c'est un maximum local : f' s'annule, pas f''." }
  ],
  "selection": "single | multiple",
  "revealOnAnswer": "tangent-line"
}
```

### 8. `match` : relier les paires (19 chapitres)

**Chapitres servis :**
- Rapports trigonométriques, identités remarquables : 1ère ch. 3/11.
- Degrés et radians, valeurs remarquables : 2ème T1-9/T2-5 ; 3ème EG ch. 12.
- Fonctions et dérivées, fonctions et primitives : 3ème A6/A8 ; Bac T1-3/T1-5.
- Propriétés de ln et de exp : Bac T1-7 ; Bac Lettres.
- Coefficients multiplicateurs : 2ème Lettres ch. 1.
- Formes des nombres complexes : 3ème G5.
- Bases de numération : 3ème SI ch. 11.
- Courbes et expressions : 2ème Éco ch. 8.
- Situations et équations différentielles : Bac T1-9.
- Nuages de points et coefficient r : Bac T2-10.

```json
{
  "archetype": "match",
  "left": [
    { "id": "l1", "content": "x^3" },
    { "id": "l2", "content": "\\frac{1}{x}" },
    { "id": "l3", "content": "\\sqrt{x}" }
  ],
  "right": [
    { "id": "r1", "content": "3x^2" },
    { "id": "r2", "content": "-\\frac{1}{x^2}" },
    { "id": "r3", "content": "\\frac{1}{2\\sqrt{x}}" }
  ],
  "pairs": [["l1", "r1"], ["l2", "r2"], ["l3", "r3"]],
  "contentFormat": "latex | text | image",
  "interaction": "tap-tap | drag-line"
}
```

### Juste après le top 8 (à construire tôt malgré tout)

Le top 8 couvre le volume, mais trois archétypes voisins sont **spécifiques au lycée** et rendent les chapitres lourds du Bac réellement jouables :

- **`signtab` NEW** (15 chapitres) : chaque étude de fonction, de la 1ère au Bac, se termine par un tableau de signes ou de variations. C'est sans doute le composant au meilleur rendement pour le Bac.

  ```json
  {
    "criticalX": ["-∞", "-1", "1", "+∞"],
    "rows": [
      { "label": "f'(x)", "kind": "sign", "answer": ["+", "0", "-", "0", "+"] },
      { "label": "f", "kind": "variation", "answer": ["↗", "2", "↘", "-2", "↗"] }
    ],
    "tokens": ["+", "-", "0", "↗", "↘", "+∞", "-∞"]
  }
  ```

- **`plot`** (17 chapitres) : placer des points, tracer des droites, colorier des régions (régionnement, optimisation linéaire).

  ```json
  {
    "task": "point | line | region",
    "viewport": {},
    "given": [],
    "answer": { "points": [[3, 1]] },
    "snap": 0.5,
    "tolerance": 0.25
  }
  ```

- **`tree`** (11 chapitres) : tous les chapitres de probabilités, jusqu'à Bayes.

  ```json
  {
    "root": {
      "children": [
        { "label": "M", "p": 0.02, "children": [{ "label": "+", "p": 0.95 }, { "label": "-", "p": null }] }
      ]
    },
    "blanks": ["M.-"],
    "question": "P(M|+)",
    "answer": 0.162,
    "tolerance": 0.001
  }
  ```

Enfin, `circle`, `argand`, `cobweb` et `rects` (NEW, de 4 à 7 chapitres chacun) couvrent peu de chapitres. Mais chacun rend jouable un chapitre que rien d'autre ne rend visuel : la trigonométrie, les complexes, les suites récurrentes, les intégrales. Ils sont à prévoir comme « signature » de l'app après le socle.
