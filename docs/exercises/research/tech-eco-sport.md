# Exercices jouables — Matières techniques et de spécialité (informatique, algorithmique, STI, technologie, économie, gestion, spécialité sportive)

> Recherche pour la conception de types d'exercices « à la Brilliant / Duolingo » dans Wael Academy.
> Périmètre : lycée tunisien, de la 1ère année au Bac, toutes les sections où ces matières sont enseignées.
> Source unique (lecture seule) : `C:\Projects\Doc project\programme-tunisie\programme_complet.md`, cité sous la forme **L1234-1250**.
> Rédigé le 21/11/2026. Document compagnon de `sciences.md` (même catalogue d'identifiants quand l'archétype existe déjà).

---

## 0. Introduction

### 0.1 Objectif
Pour chaque matière × niveau/section : les chapitres officiels, les compétences clés et **3 à 6 types d'exercices par chapitre** qui rendent la compétence *jouable* (exécuter à la main, assembler, simuler, classer, décider). Chaque section se termine par des **items-échantillons** fidèles au programme : énoncé, réponse attendue, feedback affiché après la réponse. Le document se termine par les **8 archétypes** qui couvrent le plus de chapitres de ces matières, avec la forme des données (JSON) qu'un composant devrait recevoir.

### 0.2 Langue et sens d'écriture
- **Français** pour l'informatique (toutes sections), l'algorithmique, la STI, la technologie (génie mécanique, génie électrique), l'économie et la gestion : ce sont les langues d'enseignement au lycée. Le contenu des items est en français, en blocs LTR, même dans l'application en arabe (RTL). Seul l'habillage (boutons, consignes génériques, « bravo ») bascule en arabe.
- **Arabe** pour la spécialité sportive et l'éducation physique (programmes et épreuves en arabe, L7083-7134, L14353-14357).
- Code, pseudocode, formules de tableur, requêtes SQL, équations logiques et unités : toujours en îlots `dir="ltr"` avec police à chasse fixe pour le code. Formules de tableur en **syntaxe française** (`=SOMME(B2:B6)`, séparateur `;`), car c'est ce que montrent les sujets (L14099, L14377).
- Conventions algorithmiques officielles à respecter dans tous les items de code : `ALGORITHME / DEBUT / FIN`, tableau de déclaration des objets, `←`, `Pour … de … à … Faire`, `Tant que`, `Répéter … Jusqu'à`, `Selon` ; en Python : `range(Début, Fin+1)`, tableaux `numpy.array`, **`break` interdit**, `match/case` pour `Selon` (L8670-8698, L13684-13689).

### 0.3 Qui étudie quoi (matrice de couverture)

| Niveau / section | Informatique (tronc ou section) | Algo & prog. | STI | Technologie | Économie | Gestion | Spécialité sportive |
|---|---|---|---|---|---|---|---|
| **1ère** (tronc commun) | partiel — L7455-7468 | — | — | oui — L7406-7451 | — | — | « classes sport » hors tronc commun (L7753) |
| **2ème Sciences** | oui — L8317-8357 | — | — | oui — L8275-8315 | — | — | — |
| **2ème Technologies de l'info.** | oui (algo + Python + web) — L8632-8762 | — | — | oui (version TI) — L8577-8630 | — | — | — |
| **2ème Lettres** | aucun programme (lycées pilotes seulement) — L9036-9041 | — | — | — | — | — | — |
| **2ème Économie et services** | bureautique + tableur — L9315-9363 | — | — | — | oui — L9086-9183 | oui — L9185-9255 | — |
| **3ème Math / Sc. exp. / Sc. tech.** | curriculum commun — L9875-9918, L10393-10403, L10787-10825 | — | — | Sc. tech. seulement (GM + GE) — L10694-10785 | — | — | — |
| **3ème Sc. de l'informatique** | — | oui — L11048-11115 | oui — L11117-11220 | — | — | — | — |
| **3ème Lettres** | oui (enquêtes, tableur, vidéo) — L11458-11481 | — | — | — | — | — | — |
| **3ème Économie et gestion** | oui (analyse de données, e-commerce) — L11837-11858 | — | — | — | oui — L11542-11621 | oui — L11623-11691 | — |
| **3ème Sport** | oui — L11957-11962 | — | — | — | — | — | programme non trouvé — L11888 |
| **Bac Math / Sc. exp. / Sc. tech.** | commun (Python, tri, GUI) — L12694-12740, L13270-13280, L13613-13656 | — | — | Sc. tech. (GM + GE) — L13356-13520 | — | — | — |
| **Bac Sc. de l'informatique** | — | oui — L13680-13754 | oui (BD + web) — L13756-13827 | — | — | — | — |
| **Bac Lettres** | bureautique (déduit du sujet 2025) — L14092-14108 | — | — | — | — | — | — |
| **Bac Économie et gestion** | BD + QBE + pandas (déduit du sujet 2025) — L14254-14268 | — | — | — | nouveau programme 2022 — L14140-14190 | oui — L14192-14230 | — |
| **Bac Sport** | tableur + PréAO (sujet 2025) — L14373-14379 | — | — | — | — | — | théorie (coef. 0,5) + pratique (coef. 2,5) — L14315-14357 |

**Programmes regroupés** (traités dans une seule section) :
- **Informatique 3ème Math = 3ème Sc. exp. = 3ème Sc. tech.** (curriculum 2021 commun, L9877, L10394, L10789).
- **Informatique Bac Math = Bac Sc. exp. = Bac Sc. tech.** (L12694-12696, L13271, L13615) — épreuve écrite commune de 1 h 30.
- **Informatique 3ème Sport + Bac Sport + Bac Lettres** : même noyau « tableur + médias + outils en ligne » (L11957-11962, L14092-14108, L14373-14379).
- La **2ème Lettres** n'a pas de programme d'informatique (L9036-9041) et la **technologie** n'existe pas en 3ème Math et 3ème Sc. exp. (L9920-9923, L10405-10407) : pas de section pour elles.

### 0.4 Catalogue des archétypes d'interaction
Les identifiants servent de nom de composant (`archetype`). Ceux qui existent déjà dans `sciences.md` gardent le même identifiant. Les archétypes absents de la liste de départ sont marqués **NOUVEAU**.

| ID | Archétype | Geste principal | Statut |
|---|---|---|---|
| `mcq` | QCM, une bonne réponse | toucher une option | liste de départ |
| `swipe-tf` | vrai/faux en swipe | glisser une carte gauche/droite | liste de départ |
| `parsons` | problème de Parsons | glisser des lignes de code dans l'ordre (et l'indentation) | liste de départ |
| `trace` | tracer le programme | remplir la table des variables pas à pas, puis la sortie | liste de départ |
| `fill-code` | compléter le code | taper ou choisir le jeton manquant | liste de départ |
| `truth-table` | table de vérité | basculer les cases 0/1 de la colonne sortie | liste de départ |
| `gate-builder` | constructeur de logigramme | glisser des portes et relier les fils | liste de départ |
| `flowchart` | organigramme à assembler | glisser des blocs (début, lecture, test, action) | liste de départ |
| `query-builder` | requête SQL / grille QBE | choisir tables, champs, critères, tri, regroupement | liste de départ |
| `formula` | formule de tableur | taper une formule évaluée sur une mini-feuille | liste de départ |
| `circuit` | constructeur de circuit | glisser des composants sur une plaque, simuler | liste de départ |
| `mechanism` | mécanisme animé à prédire | régler/observer engrenages, poulies, bielle, puis prédire | liste de départ |
| `projection` | projection orthogonale | associer une vue à l'objet 3D (ou l'inverse) | liste de départ |
| `numeric` | réponse numérique avec unité | clavier + sélecteur d'unité, tolérance | liste de départ |
| `journal-entry` | écriture comptable | glisser des comptes et montants au débit / crédit | liste de départ |
| `bucket-sort` | tri dans des bacs | glisser des cartes dans 2 à 5 bacs (dont actif / passif) | liste de départ |
| `econ-graph` | graphe économique à manipuler | curseurs (prix, revenu) qui déplacent des courbes | liste de départ |
| `case-decision` | étude de cas à décisions | lire un cas, choisir une décision, voir la conséquence | liste de départ |
| `match-pairs` | appariement | relier deux colonnes | liste de départ |
| `flashcards` | cartes mémoire | retourner, auto-évaluer (révision espacée) | liste de départ |
| `tactic-board` | tableau tactique | glisser des joueurs / tracer une course sur un terrain | liste de départ |
| `ref-call` | décision d'arbitre | voir une situation, choisir la décision réglementaire | liste de départ |
| `training-calc` | calculateur d'entraînement | calcul guidé (FC cible, VMA, IMC…) avec curseurs | liste de départ |
| `order-steps` | remettre dans l'ordre | glisser des étapes non-code dans l'ordre (processus d'achat, gamme d'usinage, échauffement…) | **NOUVEAU** |
| `sort-step` | jouer l'algorithme | exécuter soi-même un tri / une dichotomie : toucher les cases à comparer ou permuter | **NOUVEAU** |
| `base-converter` | convertisseur de bases | basculer des bits, lire décimal / hexa / Gray / BCD / complément à 2 | **NOUVEAU** |
| `karnaugh` | tableau de Karnaugh | remplir la grille puis entourer les groupements ; l'équation se construit | **NOUVEAU** |
| `chronogram` | chronogramme | dessiner la sortie (Q, S) en créneaux à partir des entrées et de l'horloge | **NOUVEAU** |
| `grafcet` | GRAFCET à assembler / simuler | placer étapes, transitions, actions ; puis faire évoluer les jetons | **NOUVEAU** |
| `kinematic` | liaison et schéma cinématique | cocher les degrés de liberté (Tx…Rz), choisir le symbole normalisé | **NOUVEAU** |
| `dimension-chain` | chaîne de cotes | tracer les vecteurs-cotes de la condition, calculer max/mini | **NOUVEAU** |
| `func-diagram` | diagramme fonctionnel à étiqueter | glisser des étiquettes sur A-0 / SADT / FAST / chaînes d'énergie et d'information | **NOUVEAU** |
| `doc-table` | document de gestion à compléter | remplir une fiche de stock, une facture, un bulletin de paie (cellules calculées vérifiées) | **NOUVEAU** |
| `circuit-flow` | circuit économique | tracer les flux réels et monétaires entre agents | **NOUVEAU** |
| `db-schema` | schéma de base de données | poser clés primaires / étrangères, tracer les liens, créer une table associative | **NOUVEAU** |
| `net-config` | configuration réseau | régler IP / masque / passerelle jusqu'à ce que deux postes communiquent | **NOUVEAU** |
| `web-preview` | HTML / CSS avec aperçu | choisir balises et propriétés ; l'aperçu doit rejoindre la cible | **NOUVEAU** |
| `argument-builder` | plan de réflexion | ordonner thèse, arguments, exemples, limites pour une question de réflexion | **NOUVEAU** |

### 0.5 Conventions des items-échantillons
- Chaque item indique l'archétype, le chapitre et la ligne du programme.
- **Réponse** = ce que le validateur attend (avec tolérance pour le numérique).
- **Feedback** = texte montré après la réponse : court, il explique la règle et nomme l'erreur la plus fréquente.
- Les données chiffrées des cas d'économie et de gestion sont **fictives** (le programme demande des « données tunisiennes » en classe, L11558 : à brancher plus tard sur les chiffres INS).
- Une mention *(à vérifier)* reprend un signalement de la source (programme partiel ou déduit d'un sujet de Bac).

---

## A. Informatique — tronc commun et sections non spécialistes

### A1. Informatique — 1ère année (tronc commun) — L7455-7468 *(programme partiel, à vérifier)*

La source précise que le programme officiel de 1ère n'a pas été trouvé ; les trois chapitres viennent de la plateforme Tadris (L7457).

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| 1. Création des objets 3D (L7459-7460) | Modéliser un objet simple ; lire un objet sous plusieurs vues | `projection`, `mcq`, `match-pairs`, `order-steps` |
| 2. Initiation à la programmation Python (L7462-7463) | Variables, affectation, entrée/sortie, condition simple | `trace`, `parsons`, `fill-code`, `swipe-tf` |
| 3. Initiation à la robotique : carte ESP32 (L7465-7466) | Distinguer capteurs et actionneurs ; programmer une sortie | `bucket-sort`, `fill-code`, `order-steps`, `mcq` |

**Items-échantillons**

**`projection` — Ch. 1, objets 3D (L7459)**
> Un cube de 20 mm est percé d'un trou cylindrique vertical, traversant, au centre. Quelle est sa **vue de dessus** ?
> A. un carré seul — B. un carré avec un cercle en trait continu au centre — C. un carré avec un cercle en pointillés — D. un rectangle traversé par deux traits pointillés
- **Réponse :** B.
- **Feedback :** Vu de dessus, le trou débouche face à toi : son contour est une arête visible, donc en trait continu. Les pointillés (C, D) sont réservés aux arêtes cachées, comme le trou vu de face.

**`trace` — Ch. 2, Python (L7462)**
> ```python
> x = 3
> y = x * 2
> x = y - 1
> print(x, y)
> ```
> Remplis la table (x, y) après chaque ligne, puis la sortie.
- **Réponse :** (3, –) → (3, 6) → (5, 6) ; sortie `5 6`.
- **Feedback :** Une affectation remplace l'ancienne valeur : à la ligne 3, x prend `y - 1 = 5`, et y garde 6. L'erreur classique est de croire que y « suit » x automatiquement.

**`parsons` — Ch. 2, condition (L7462)**
> Remets les lignes dans l'ordre pour afficher « Majeur » ou « Mineur ». Une ligne est en trop.
> `print("Mineur")` · `if age >= 18:` · `else:` · `age = int(input("Âge : "))` · `print("Majeur")` · `age = input("Âge : ")`
- **Réponse :** `age = int(input("Âge : "))` / `if age >= 18:` / `    print("Majeur")` / `else:` / `    print("Mineur")`. Intruse : `age = input("Âge : ")`.
- **Feedback :** `input()` renvoie toujours une chaîne : sans `int()`, la comparaison `age >= 18` provoque une erreur. N'oublie pas l'indentation sous `if` et `else`.

**`bucket-sort` — Ch. 3, ESP32 (L7465)**
> Range chaque composant : **Capteur** ou **Actionneur**. Capteur de température · LED · Buzzer · Capteur de luminosité · Servomoteur · Bouton-poussoir
- **Réponse :** Capteurs : température, luminosité, bouton-poussoir. Actionneurs : LED, buzzer, servomoteur.
- **Feedback :** Un capteur fait *entrer* une information dans la carte ; un actionneur *agit* sur le monde (lumière, son, mouvement). Le bouton-poussoir est un capteur : il informe la carte d'un appui.

**`fill-code` — Ch. 3, faire clignoter une LED (L7465)**
> ```python
> from machine import Pin
> from time import sleep
> led = Pin(2, Pin.OUT)
> while True:
>     led.value(___)
>     sleep(0.5)
>     led.value(0)
>     sleep(0.5)
> ```
- **Réponse :** `1`.
- **Feedback :** `value(1)` met la broche au niveau haut (LED allumée), `value(0)` l'éteint. Les deux `sleep(0.5)` donnent un clignotement d'une seconde par cycle.

**`mcq` — Ch. 1, modélisation 3D (L7460)** *(détail des leçons non confirmé)*
> Pour creuser un trou dans une pièce 3D, quelle opération applique-t-on entre la pièce et un cylindre ?
> A. Union — B. Différence (soustraction) — C. Intersection — D. Symétrie
- **Réponse :** B.
- **Feedback :** La différence retire le volume du cylindre à la pièce. L'union collerait un cylindre plein ; l'intersection ne garderait que la partie commune.

---

### A2. Informatique — 2ème Sciences — L8317-8357

Domaines officiels : pensée computationnelle et programmation (Si, Pour, Python) ; systèmes et technologies Internet (IoT, robotique ESP32). Pas de modules ni de web (L8324).

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| Démarche de résolution (L8326-8327) | Dégager entrées, traitements, sorties ; choisir une représentation | `bucket-sort`, `flowchart`, `mcq` |
| Objets et types de données (L8329-8330) | Distinguer constante / variable ; entier, réel, caractère, booléen, chaîne | `match-pairs`, `swipe-tf`, `flashcards` |
| Structures simples et conditionnelle Si (L8331-8332) | Lire, écrire, affecter ; Si… Alors… Sinon | `trace`, `flowchart`, `parsons` |
| Structure répétitive Pour (L8333) | Itérer un nombre connu de fois ; traduire en `range` | `trace`, `fill-code`, `parsons` |
| Exploiter un environnement Python (L8335-8337) | Traduire un algorithme ; corriger une erreur de logique | `match-pairs`, `fill-code`, `swipe-tf` |
| IoT et robotique ESP32 (L8339-8349) | Programmer une carte ; séquence d'un feu de carrefour | `order-steps`, `fill-code`, `mcq` |

**Items-échantillons**

**`bucket-sort` — Démarche de résolution (L8326)**
> Problème : « Calculer et afficher la moyenne de deux notes saisies au clavier. » Range chaque élément : **Entrée**, **Traitement**, **Sortie**.
> `note1` · `note2` · `moy ← (note1 + note2) / 2` · `Écrire("Moyenne = ", moy)`
- **Réponse :** Entrées : note1, note2. Traitement : `moy ← (note1 + note2) / 2`. Sortie : `Écrire(...)`.
- **Feedback :** Commence toujours par les sorties (ce qu'on veut obtenir), puis remonte aux entrées nécessaires. Le calcul relie les deux.

**`match-pairs` — Types de données (L8330)**
> Relie chaque valeur à son type : `15` · `12.5` · `"A"` · `"Tunis"` · `Vrai`
- **Réponse :** 15 → Entier ; 12.5 → Réel ; "A" → Caractère ; "Tunis" → Chaîne de caractères ; Vrai → Booléen.
- **Feedback :** Un caractère est *un seul* symbole entre guillemets ; dès qu'il y en a plusieurs, c'est une chaîne. Un booléen n'a que deux valeurs : Vrai ou Faux.

**`flowchart` — Structure conditionnelle (L8332)**
> Assemble l'organigramme qui affiche si un entier est pair. Blocs : Début · Lire(n) · losange « n mod 2 = 0 ? » · Écrire("pair") · Écrire("impair") · Fin · *n ← n / 2 (intrus)*
- **Réponse :** Début → Lire(n) → losange → branche Oui : Écrire("pair") ; branche Non : Écrire("impair") → Fin. Intrus : `n ← n / 2`.
- **Feedback :** Le losange porte la condition ; chaque sortie (Oui / Non) mène à une action différente puis rejoint la fin. Diviser n ne sert à rien pour tester la parité : c'est le *reste* de la division par 2 qui compte.

**`trace` — Boucle Pour (L8333)**
> ```
> s ← 0
> Pour i de 1 à 4 Faire
>     s ← s + i
> Fin Pour
> Écrire(s)
> ```
- **Réponse :** i = 1, s = 1 ; i = 2, s = 3 ; i = 3, s = 6 ; i = 4, s = 10 ; sortie `10`.
- **Feedback :** La boucle s'exécute exactement 4 fois (de 1 à 4 inclus). s accumule : chaque tour ajoute la valeur courante de i.

**`fill-code` — Traduction en Python (L8335)**
> Traduis `Pour i de 1 à 10 Faire` : `for i in range(1, ___):`
- **Réponse :** `11`.
- **Feedback :** En Python, la borne de fin de `range` est exclue : pour aller jusqu'à 10, il faut écrire 11 (convention officielle `range(Début, Fin+1)`).

**`order-steps` — Feu de carrefour sur ESP32 (L8347)**
> Remets la séquence du feu dans l'ordre, à partir du rouge : Allumer le vert · Allumer le rouge · Allumer l'orange · Attendre (après chaque couleur) · Recommencer
- **Réponse :** Rouge → attendre → Vert → attendre → Orange → attendre → recommencer.
- **Feedback :** Après le vert vient l'orange, qui prévient de l'arrêt. Le programme tourne dans une boucle infinie : la carte recommence sans fin.

**`swipe-tf` — Python (L8335)**
> « En Python, `input()` renvoie toujours une chaîne de caractères. »
- **Réponse :** Vrai.
- **Feedback :** Pour un nombre, il faut convertir : `int(input())` ou `float(input())`.

---

### A3. Informatique — 2ème Technologies de l'informatique — L8632-8762

Algorithmique complète (Si, Selon, Pour, Tant que, Répéter, modules, tableaux 1D), Python avec numpy, robotique, et un domaine **web HTML5 / CSS3** (L8651-8655).

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| 1. Phases de résolution (L8659-8663) | Énoncé → entrées/sorties → algorithme → tests | `order-steps`, `bucket-sort`, `mcq` |
| 2. Décomposer en modules (L8665-8668) | Identifier sous-problèmes, paramètres, résultat | `bucket-sort`, `mcq`, `match-pairs` |
| 3. Concepts algorithmiques (L8670-8680) | Types (dont tableau 1D) ; Si/Selon ; Pour/Tant que/Répéter ; Fonction/Procédure, passage par référence `@` | `trace`, `flowchart`, `mcq`, `swipe-tf` |
| 4. Implémenter en Python (L8682-8698) | `range`, `while`, numpy, `def/return`, fonctions de chaînes ; sans `break` | `parsons`, `fill-code`, `trace`, `swipe-tf` |
| 5. Tester une solution (L8700-8701) | Modifier un code pour changer son comportement | `fill-code`, `case-decision` |
| 6. Robotique ESP32 (L8703-8705) | Programmer la carte au service des notions | `fill-code`, `order-steps` |
| Web 1-2. Structure et syntaxe HTML5 (L8709-8718) | doctype/head/body ; balises paires/orphelines ; tableaux, images, liens ; formulaires ; événements | `web-preview` **NOUVEAU**, `parsons`, `mcq` |
| Web 3. Mise en forme CSS3 (L8720-8723) | Sélecteur, propriété, valeur ; `font-`, `text-`, `background-` | `web-preview`, `match-pairs`, `fill-code` |
| Web 4. Éditeurs (L8725-8727) | Choisir un outil de façon argumentée | `case-decision`, `mcq` |

**Items-échantillons**

**`parsons` — Ch. 4, module somme (L8682-8698)**
> Construis la fonction qui renvoie la somme des n éléments du tableau T. Une ligne est en trop (piège d'indentation).
> `return s` (indentée sous la boucle) · `def somme(T, n):` · `s = s + T[i]` · `s = 0` · `for i in range(n):` · `return s`
- **Réponse :** `def somme(T, n):` / `    s = 0` / `    for i in range(n):` / `        s = s + T[i]` / `    return s`. Intruse : le `return s` placé dans la boucle.
- **Feedback :** Un `return` dans la boucle arrêterait la fonction dès le premier tour et ne renverrait que T[0]. Le résultat se renvoie *après* la boucle, au niveau de l'indentation du `for`.

**`trace` — Ch. 3, Tant que (L8675)**
> ```
> n ← 125 ; c ← 0
> Tant que n ≠ 0 Faire
>     n ← n div 10
>     c ← c + 1
> Fin Tant que
> Écrire(c)
> ```
- **Réponse :** (n, c) : (125, 0) → (12, 1) → (1, 2) → (0, 3) ; sortie `3`.
- **Feedback :** Chaque division entière par 10 retire le dernier chiffre : l'algorithme compte les chiffres de n. La condition est testée *avant* chaque tour : pour n = 0, la boucle ne s'exécuterait pas du tout.

**`fill-code` — Ch. 4, saisie contrôlée (L8675, L8686-8689)**
> L'algorithme dit : `Répéter Lire(n) Jusqu'à (n ≥ 5) et (n ≤ 20)`. Python n'a pas de `Répéter` : complète.
> ```python
> n = int(input("n = "))
> while ___:
>     n = int(input("n = "))
> ```
- **Réponse :** `not (5 <= n <= 20)` (accepté aussi : `n < 5 or n > 20`).
- **Feedback :** `Répéter… Jusqu'à` s'arrête quand la condition devient vraie ; `while` continue *tant que* sa condition est vraie. Il faut donc écrire la négation de la condition d'arrêt.

**`mcq` — Ch. 3, modules (L8676)**
> Une procédure `permuter` doit échanger les valeurs de deux variables a et b de l'appelant. Comment passer a et b ?
> A. par valeur — B. par référence (`@a`, `@b`) — C. comme constantes — D. en résultat de fonction
- **Réponse :** B.
- **Feedback :** Passés par valeur, a et b seraient copiés : la procédure échangerait les copies et l'appelant ne verrait rien. Le `@` des conventions officielles indique un passage par référence.

**`web-preview` NOUVEAU — Web 2, formulaires (L8717)**
> Cible : une liste déroulante « Gouvernorat » avec Tunis et Sfax. Glisse les balises dans l'ordre ; l'aperçu se met à jour. Pièces : `<select name="gouv">` · `<option>Tunis</option>` · `<option>Sfax</option>` · `</select>` · *`<input type="radio">` (intrus)* · *`<list>` (intrus)*
- **Réponse :** `<select name="gouv">` / `<option>Tunis</option>` / `<option>Sfax</option>` / `</select>`.
- **Feedback :** Une liste déroulante, c'est `<select>` qui contient des `<option>`. Le bouton radio afficherait des choix côte à côte ; `<list>` n'existe pas en HTML5.

**`match-pairs` — Web 3, CSS (L8720-8723)**
> Relie la propriété à son effet : `font-size` · `text-align` · `background-color` · `font-weight`
- **Réponse :** font-size → taille du texte ; text-align → alignement ; background-color → couleur de fond ; font-weight → graisse (gras).
- **Feedback :** Les propriétés `font-…` agissent sur la police, `text-…` sur la disposition du texte, `background-…` sur le fond.

**`swipe-tf` — Ch. 4, conventions (L8689)**
> « Selon les conventions officielles Python, on peut sortir d'une boucle `for` avec `break`. »
- **Réponse :** Faux.
- **Feedback :** `break` est interdit : quand l'arrêt dépend d'une condition, on utilise une boucle `while` dont la condition intègre ce critère.

---

### A4. Informatique — 2ème Économie et services — L9315-9363

Pas d'algorithmique : environnement matériel et logiciel, Internet, traitement de texte et une **« place prépondérante » au tableur** (L9317).

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| I. Culture informatique (L9321-9324) | Information, sécurité (virus, piratage), types de logiciels | `swipe-tf`, `match-pairs`, `flashcards` |
| II. Architecture d'un ordinateur (L9326-9330) | Périphériques, processeur, mémoires, stockage | `bucket-sort`, `mcq` |
| III. Système d'exploitation et réseaux (L9332-9334) | Dossiers/fichiers ; topologies, réseau local | `match-pairs`, `mcq` |
| IV. Internet (L9336-9342) | Services, recherche, intranet/extranet, sécurité | `mcq`, `swipe-tf`, `case-decision` |
| V. Traitement de texte (L9344-9349) | Saisie, mise en forme, tableaux, correcteurs | `mcq`, `order-steps` |
| VI. Tableur (L9351-9356) | Formules, fonctions, références, graphiques | `formula`, `mcq` |
| VII. Présentation (L9358-9360) | Diaporamas ; pages web | `order-steps`, `mcq` |
| VIII. Projet (L9362-9364) | Étapes de réalisation d'un document multimédia | `order-steps` |

**Items-échantillons**

**`bucket-sort` — II. Périphériques (L9328)**
> Range : **Entrée**, **Sortie**, **Entrée/Sortie**. Clavier · Écran · Imprimante · Scanner · Clé USB · Écran tactile · Haut-parleur · Souris
- **Réponse :** Entrée : clavier, scanner, souris. Sortie : écran, imprimante, haut-parleur. Entrée/Sortie : clé USB, écran tactile.
- **Feedback :** On raisonne du point de vue de l'ordinateur. L'écran tactile affiche (sortie) *et* reçoit le toucher (entrée) ; la clé USB est lue et écrite.

**`formula` — VI. Tableur (L9355)**
> Ventes en B2:B6. (1) Écris en B7 la formule du total. (2) En C2, écris la part de B2 dans le total, formule à recopier jusqu'en C6.
- **Réponse :** (1) `=SOMME(B2:B6)` ; (2) `=B2/$B$7`.
- **Feedback :** En recopiant vers le bas, B2 devient B3, B4… (référence relative), mais le total doit rester B7 : les `$` le figent (référence absolue). Sans eux, C3 diviserait par B8, une cellule vide.

**`match-pairs` — III. Topologies (L9334)**
> Étoile · Bus · Anneau ↔ « un câble commun relie tous les postes » · « chaque poste est relié à un équipement central » · « les postes forment une boucle fermée »
- **Réponse :** Étoile → équipement central ; Bus → câble commun ; Anneau → boucle fermée.
- **Feedback :** La salle informatique du lycée est presque toujours en étoile autour d'un commutateur : si un câble casse, seul un poste est coupé.

**`mcq` — IV. Intranet / extranet (L9340)**
> Réseau privé d'une entreprise, utilisant les technologies d'Internet, accessible seulement à ses employés :
> A. Internet — B. Intranet — C. Extranet — D. Réseau étendu (WAN)
- **Réponse :** B.
- **Feedback :** L'extranet ouvre une partie de l'intranet à des partenaires extérieurs (fournisseurs, clients). Internet est ouvert à tous.

**`swipe-tf` — I. Sécurité (L9323)**
> « Un virus peut se propager en branchant une clé USB infectée. »
- **Réponse :** Vrai.
- **Feedback :** D'où l'analyse antivirus systématique des supports amovibles avant de les ouvrir.

**`order-steps` — VIII. Projet multimédia (L9363)**
> Ordonne : Présenter le projet · Choisir le sujet et le public · Collecter textes, images, sons · Réaliser le document · Vérifier avec les critères d'évaluation
- **Réponse :** Choisir le sujet et le public → Collecter → Réaliser → Vérifier → Présenter.
- **Feedback :** On vérifie avec les critères *avant* de présenter : c'est le moment de corriger.

---

### A5. Informatique — 3ème Mathématiques, Sciences expérimentales et Sciences techniques (curriculum commun) — L9875-9918, L10393-10403, L10787-10825

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| Rappels de 2ème (L10791-10794) | Démarche, types, Si, Pour | `trace`, `match-pairs` |
| Tableaux à une dimension : tri (une méthode), recherche (L10796-10798) | Parcourir, trier, rechercher | `sort-step` **NOUVEAU**, `trace`, `mcq` |
| Structures avancées : Selon, Répéter, Tant que (L10800-10802) | Choisir la bonne structure ; condition d'arrêt | `match-pairs`, `trace`, `fill-code` |
| Décomposition modulaire (L10804-10809) | Paramètres, résultat, portée ; fonctions et procédures | `parsons`, `mcq`, `bucket-sort` |
| Arithmétique : PGCD, PPCM, premiers, facteurs premiers (L9890, L10809) | Écrire et tracer ces algorithmes | `trace`, `fill-code`, `parsons` |
| Python (L10811-10813) | Implémenter, tester, corriger | `fill-code`, `parsons`, `swipe-tf` |
| Robotique et objets connectés (L10815-10819) | ESP32, LED, feu de carrefour | `order-steps`, `fill-code` |

**Items-échantillons**

**`sort-step` NOUVEAU — Tri par sélection (L9891, L10798)**
> T = [7, 3, 9, 1, 5]. À chaque passe, touche les deux cases à **permuter** (ou « aucune permutation »).
- **Réponse :** Passe 1 : 7 ↔ 1 → [1, 3, 9, 7, 5]. Passe 2 : aucune (3 est déjà le minimum). Passe 3 : 9 ↔ 5 → [1, 3, 5, 7, 9]. Passe 4 : aucune.
- **Feedback :** À la passe i, on cherche le minimum de la partie non triée et on le place en position i. Une seule permutation par passe au maximum : c'est ce qui distingue la sélection du tri à bulles.

**`trace` — PGCD par Euclide (L9890)**
> ```
> a ← 84 ; b ← 36
> Tant que b ≠ 0 Faire
>     r ← a mod b
>     a ← b
>     b ← r
> Fin Tant que
> Écrire(a)
> ```
- **Réponse :** (a, b, r) : (84, 36, –) → (36, 12, 12) → (12, 0, 0) ; sortie `12`.
- **Feedback :** PGCD(a, b) = PGCD(b, a mod b). On s'arrête quand le reste est nul : le dernier diviseur, a, est le PGCD.

**`fill-code` — Nombre premier (L10809)**
> Pour n ≥ 2, complète le retour de la fonction :
> ```python
> def premier(n):
>     d = 2
>     while d <= n // 2 and n % d != 0:
>         d = d + 1
>     return ___
> ```
- **Réponse :** `d > n // 2`.
- **Feedback :** La boucle s'arrête soit parce qu'un diviseur a été trouvé (n % d == 0), soit parce que d a dépassé n // 2. n est premier seulement dans le second cas. Test : n = 9 s'arrête à d = 3 ≤ 4, donc non premier.

**`match-pairs` — Structures de contrôle (L10800-10802)**
> Pour · Tant que · Répéter… Jusqu'à ↔ « nombre de tours connu à l'avance » · « condition testée avant : peut faire zéro tour » · « au moins une exécution, condition testée à la fin »
- **Réponse :** Pour → nombre connu ; Tant que → zéro tour possible ; Répéter → au moins une exécution.
- **Feedback :** Une saisie contrôlée se fait avec Répéter : il faut lire au moins une fois avant de pouvoir vérifier.

**`mcq` — Recherche séquentielle (L10798)**
> Dans un tableau **non trié** de N éléments, combien de comparaisons fait la recherche séquentielle au pire ?
> A. 1 — B. N/2 — C. N — D. log₂ N
- **Réponse :** C.
- **Feedback :** Au pire, l'élément est le dernier ou absent : il faut tout parcourir. log₂ N n'est possible qu'avec la dichotomie, sur un tableau trié.

**`parsons` — Modules (L10806-10808)**
> Range les lignes pour afficher la mention d'une moyenne m (« Très bien » ≥ 16, « Bien » ≥ 14, sinon « Passable »).
> `print("Bien")` · `if m >= 16:` · `else:` · `print("Très bien")` · `elif m >= 14:` · `print("Passable")`
- **Réponse :** `if m >= 16:` / `    print("Très bien")` / `elif m >= 14:` / `    print("Bien")` / `else:` / `    print("Passable")`.
- **Feedback :** L'ordre des tests compte : en testant d'abord `m >= 14`, un 17 recevrait « Bien ». On teste du seuil le plus haut au plus bas.

---

### A6. Informatique — 3ème Lettres — L11458-11481

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| D1. Travail collaboratif en ligne : nuage, visioconférence (L11462-11465) | Choisir et utiliser un outil | `match-pairs`, `mcq`, `swipe-tf` |
| D1. Enquêtes en ligne (L11466) | Créer un formulaire, types de questions, formulaire conditionnel | `match-pairs`, `order-steps`, `case-decision` |
| D2. Stratégie d'enquête : objectifs SMART, public, diagramme de tâches (L11469-11474) | Formuler un objectif mesurable ; planifier | `case-decision`, `order-steps` |
| D2. Tableur : tri, filtre, Min, Max, Moyenne, Somme, Si, Nb, graphiques (L11475) | Organiser et calculer ; choisir un graphique | `formula`, `mcq` |
| D2. Interpréter et publier (L11476) | Lire un résultat avec esprit critique | `case-decision`, `swipe-tf` |
| D3. Médias : teaser, reportage ; publication YouTube (L11479-11480) | Étapes de montage ; publier | `order-steps`, `mcq` |

**Items-échantillons**

**`case-decision` — Objectif SMART (L11470)**
> Ton club veut lancer une enquête sur la cantine. Quel objectif est SMART ?
> A. « Savoir ce que les élèves pensent. » — B. « Recueillir l'avis d'au moins 100 élèves du lycée sur la cantine avant le 15 décembre. » — C. « Améliorer la cantine. » — D. « Interroger tout le monde le plus vite possible. »
- **Réponse :** B.
- **Feedback :** SMART = Spécifique, Mesurable, Atteignable, Réaliste, Temporellement défini. B fixe un public (élèves du lycée), un chiffre (100) et une échéance (15 décembre). Les autres n'ont ni mesure ni date.

**`match-pairs` — Types de questions d'un formulaire (L11466)**
> Échelle linéaire · Choix multiples · Cases à cocher · Paragraphe ↔ « note de satisfaction de 1 à 5 » · « une seule réponse parmi plusieurs » · « plusieurs réponses possibles » · « avis libre et long »
- **Réponse :** Échelle linéaire → note 1 à 5 ; Choix multiples → une seule réponse ; Cases à cocher → plusieurs ; Paragraphe → avis libre.
- **Feedback :** Les questions fermées (échelle, choix) se comptent facilement dans le tableur ; les paragraphes demandent une lecture humaine.

**`formula` — Tableur (L11475)**
> Notes en B2:B30. En C2, affiche « Admis » si la note est au moins 10, sinon « Ajourné ».
- **Réponse :** `=SI(B2>=10;"Admis";"Ajourné")`.
- **Feedback :** SI(test ; valeur si vrai ; valeur si faux). Le texte s'écrit entre guillemets, et `>=` signifie « au moins ».

**`mcq` — Choisir un graphique (L11475)**
> Les réponses « Oui / Non / Sans avis » sont en pourcentages du total. Quel graphique ?
> A. Courbe — B. Secteurs — C. Nuage de points — D. Histogramme empilé par mois
- **Réponse :** B.
- **Feedback :** Un graphique en secteurs montre les parts d'un tout (100 %). La courbe sert aux évolutions dans le temps.

**`order-steps` — Montage vidéo (L11479)**
> Ordonne : Titrage et sous-titrage · Acquisition (tournage) · Importation dans le logiciel · Effets et transitions · Générique · Publication sur la chaîne
- **Réponse :** Acquisition → Importation → Effets → Titrage/sous-titrage → Générique → Publication.
- **Feedback :** On sous-titre une fois le montage figé : couper une séquence après coup décalerait tous les sous-titres.

---

### A7. Informatique — 3ème Économie et gestion — L11837-11858

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| D1. Collecter : formulaires, .xlsx et .csv (L11842) | Récupérer et distinguer les formats | `mcq`, `swipe-tf` |
| D1. Tableur avancé : validation, protection, mise en forme conditionnelle, NB.SI, SOMME.SI, MOYENNE.SI, RANG, SI/ET/OU, dates (L11843-11847) | Écrire des formules conditionnelles | `formula`, `mcq` |
| D1. Tris multicritères, filtres, tableaux croisés dynamiques (L11848-11849) | Construire un TCD qui répond à une question | `bucket-sort`, `case-decision` |
| D1. Interpréter et communiquer (L11850) | Mettre les résultats en forme | `case-decision`, `mcq` |
| D2. Sites web : vitrine, institutionnel, marchand ; e-business (B2B, B2C, C2C) (L11853-11854) | Classer des sites et des échanges | `bucket-sort`, `swipe-tf`, `match-pairs` |
| D2. Site en mode assisté, formulaire intégré, publication (L11855-11856) | Étapes de création | `order-steps` |

**Items-échantillons**

**`formula` — Fonctions conditionnelles (L11847)**
> Ville du client en C2:C40, montant des achats en D2:D40. (1) Nombre de clients de Sfax. (2) Montant total acheté par les clients de Sfax.
- **Réponse :** (1) `=NB.SI(C2:C40;"Sfax")` ; (2) `=SOMME.SI(C2:C40;"Sfax";D2:D40)`.
- **Feedback :** NB.SI compte les cellules qui remplissent le critère ; SOMME.SI additionne une *autre* plage (D) pour les lignes où le critère est vrai dans la première (C).

**`formula` — RANG (L11847)**
> Chiffre d'affaires des vendeurs en E2:E30. En F2, le rang du vendeur (1 = meilleur), formule à recopier.
- **Réponse :** `=RANG(E2;$E$2:$E$30)`.
- **Feedback :** Sans `$`, la plage glisserait d'une ligne à chaque recopie et les rangs deviendraient faux en bas du tableau.

**`bucket-sort` — Tableau croisé dynamique (L11849)**
> Question : « Quel est le chiffre d'affaires total par région et par mois ? » Glisse les champs dans les zones du TCD : **Lignes**, **Colonnes**, **Valeurs**. Champs : Région · Mois · Chiffre d'affaires
- **Réponse :** Région → Lignes ; Mois → Colonnes ; Chiffre d'affaires → Valeurs (Somme).
- **Feedback :** Les zones Lignes et Colonnes reçoivent les critères de regroupement ; la zone Valeurs reçoit le nombre à agréger. On pourrait échanger Lignes et Colonnes : le tableau serait seulement pivoté.

**`bucket-sort` — e-business (L11854)**
> Range : **B2B**, **B2C**, **C2C**. Un grossiste approvisionne un supermarché · Un site marchand vend un téléphone à un particulier · Un particulier vend son vélo à un autre sur un site de petites annonces
- **Réponse :** B2B : grossiste → supermarché. B2C : site → particulier. C2C : particulier → particulier.
- **Feedback :** B = business (entreprise), C = consumer (particulier). La première lettre désigne le vendeur, la seconde l'acheteur.

**`mcq` — Formats (L11842)**
> Quel format garde les valeurs mais perd formules et mises en forme ?
> A. .xlsx — B. .csv — C. .docx — D. .pptx
- **Réponse :** B.
- **Feedback :** Un .csv est du texte brut : une ligne par enregistrement, des valeurs séparées par un délimiteur (souvent `;`). Il s'ouvre partout, mais rien d'autre n'est conservé.

**`swipe-tf` — Types de sites (L11853)**
> « Un site vitrine permet au client de payer sa commande en ligne. »
- **Réponse :** Faux.
- **Feedback :** Le site vitrine présente l'entreprise et ses produits ; le paiement en ligne est la marque d'un site marchand.

---

### A8. Informatique — 3ème Sport, Bac Sport et Bac Lettres (noyau bureautique) — L11957-11962, L14373-14379, L14092-14108

Contenus du Bac Sport et du Bac Lettres **déduits des sujets 2025** *(à vérifier)*.

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| Tableur : validation, fonctions statistiques, logiques, dates (AUJOURDHUI, ANNEE), RANG, mise en forme conditionnelle (L11958, L14377, L14099) | Formules conditionnelles, références relatives / absolues | `formula`, `mcq` |
| Graphiques : type, plage, légende, étiquettes, quadrillage (L14100, L14377) | Choisir et lire un graphique | `mcq`, `match-pairs` |
| Formulaires en ligne : étapes d'une enquête, types de réponses, sections conditionnelles (L14096-14097) | Concevoir un questionnaire | `order-steps`, `match-pairs` |
| Médias : teasers, spots, reportages ; YouTube (L11959) | Étapes de production | `order-steps` |
| Présentation assistée : structurer, dynamiser (L14376) | Choisir des pistes visuelles | `case-decision`, `mcq` |
| Traitement de texte : objets, mise en forme (L14102) | Insérer le bon objet | `mcq` |
| Culture numérique : IA, usages et éthique (L14104) *(place à vérifier)* | Esprit critique | `swipe-tf`, `case-decision` |

**Items-échantillons**

**`formula` — Dates (L14377)**
> Année de naissance des athlètes en C2 (format date). En D2, calcule leur âge cette année.
- **Réponse :** `=ANNEE(AUJOURDHUI())-ANNEE(C2)`.
- **Feedback :** AUJOURDHUI() renvoie la date du jour ; ANNEE() en extrait l'année. La différence donne l'âge atteint dans l'année.

**`formula` — SI + ET (L14377)**
> Note technique en B2, âge en C2. Affiche « Sélectionné » si la note est au moins 12 **et** l'âge au plus 17, sinon « Non ».
- **Réponse :** `=SI(ET(B2>=12;C2<=17);"Sélectionné";"Non")`.
- **Feedback :** ET(…) n'est vrai que si toutes les conditions le sont. Avec OU(…), un seul critère rempli suffirait.

**`mcq` — Références (L14099)**
> C2 contient `=B2*$E$1`. Que contient C3 après recopie vers le bas ?
> A. `=B2*$E$1` — B. `=B3*$E$2` — C. `=B3*$E$1` — D. `=C3*$E$1`
- **Réponse :** C.
- **Feedback :** La partie relative (B2) avance d'une ligne ; la partie absolue ($E$1) ne bouge pas.

**`mcq` — Graphique (L14377)**
> Les chronos d'un sprinteur sur 100 m, course après course, sur toute la saison. Quel graphique montre sa progression ?
> A. Secteurs — B. Courbe — C. Anneau — D. Barres empilées
- **Réponse :** B.
- **Feedback :** Une évolution dans le temps se lit sur une courbe : la pente montre la progression.

**`order-steps` — Enquête en ligne (L14096)**
> Ordonne : Analyser · Partager le lien · Élaborer le formulaire · Récupérer les réponses
- **Réponse :** Élaborer → Partager → Récupérer → Analyser.
- **Feedback :** Ce sont les quatre étapes citées par le sujet de Bac. Les réponses se récupèrent dans un tableur pour l'analyse.

**`swipe-tf` — IA (L14104)**
> « Un texte généré par une intelligence artificielle peut contenir des erreurs présentées avec assurance. »
- **Réponse :** Vrai.
- **Feedback :** Une IA générative produit un texte plausible, pas une vérité vérifiée : on recoupe toujours avec des sources fiables.

---

### A9. Informatique — Bac Économie et gestion (bases de données, QBE, pandas) — L14254-14268 *(déduit du sujet 2025, à vérifier)*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| Bases de données relationnelles : schéma textuel, clés, propriétés des champs, intégrité référentielle (L14257-14260) | Lire un schéma ; poser les clés ; repérer une erreur de relation | `db-schema` **NOUVEAU**, `mcq`, `match-pairs` |
| Requêtes en grille QBE : critères, tri, regroupement, multi-tables, mise à jour (L14261-14262) | Construire une requête qui répond à une question | `query-builder`, `case-decision` |
| Analyse de données avec pandas : read_csv, DataFrame, filtre, tri, groupby, plot (L14263-14266) | Lire et compléter un script d'analyse | `fill-code`, `trace`, `mcq` |

**Items-échantillons**

**`query-builder` (QBE) — Requête de sélection (L14262)**
> Tables : `Client(NumCli, Nom, Ville)`, `Commande(NumCmd, DateCmd, Montant, NumCli#)`. Remplis la grille : noms des clients dont le nom commence par R, triés par ordre alphabétique.
- **Réponse :** Champ : Nom ; Table : Client ; Tri : Croissant ; Afficher : coché ; Critère : `Comme "R*"`.
- **Feedback :** `*` remplace n'importe quelle suite de caractères : `"R*"` = commence par R. Inutile d'ajouter la table Commande, puisqu'aucun de ses champs n'est utilisé.

**`query-builder` (QBE) — Regroupement (L14262)**
> Même base. Nombre de commandes par ville.
- **Réponse :** Tables Client et Commande (reliées par NumCli). Champ Ville, Opération : Regroupement ; champ NumCmd, Opération : Compte.
- **Feedback :** La ville est dans Client et les commandes dans Commande : il faut les deux tables et leur lien. Le regroupement crée une ligne par ville ; Compte dénombre les commandes de chaque groupe.

**`db-schema` NOUVEAU — Clés (L14258-14260)**
> Pose l'icône « clé primaire » et la flèche « clé étrangère » : `Client(NumCli, Nom, Ville)` ; `Commande(NumCmd, DateCmd, Montant, NumCli)`.
- **Réponse :** Clé primaire de Client : NumCli. Clé primaire de Commande : NumCmd. Clé étrangère : Commande.NumCli → Client.NumCli.
- **Feedback :** La clé étrangère est du côté « plusieurs » : un client passe plusieurs commandes, chaque commande appartient à un seul client. Dans le schéma textuel, on la marque d'un `#`.

**`mcq` — Erreur de relation (L14260)**
> La relation Client.NumCli → Commande.NumCli est refusée avec l'intégrité référentielle. Cause la plus probable ?
> A. NumCli est Numérique dans Client et Texte dans Commande — B. La table Client contient trop de lignes — C. Le champ Ville est vide — D. La requête n'est pas triée
- **Réponse :** A.
- **Feedback :** Les deux champs d'une relation doivent avoir le même type (et une taille compatible). L'autre cause fréquente : une commande qui référence un client inexistant.

**`fill-code` — pandas (L14264-14265)**
> ```python
> import pandas as pd
> df = pd.read_csv("ventes.csv", sep=";", decimal=",")
> res = df[df["Ville"] == "Sousse"].sort_values(by="Montant", ascending=___)
> ```
> On veut les ventes de Sousse, de la plus grosse à la plus petite.
- **Réponse :** `False`.
- **Feedback :** `ascending=True` trie du plus petit au plus grand ; pour un tri décroissant, il faut `False`. Le filtre `df[condition]` garde seulement les lignes où la condition est vraie.

**`fill-code` — groupby (L14265)**
> `df.groupby("Ville")["NumCmd"].___()` doit donner le nombre de commandes par ville.
- **Réponse :** `count`.
- **Feedback :** groupby forme les groupes, la colonne choisie est celle qu'on agrège, `count()` compte ses valeurs non vides. C'est l'équivalent pandas du « Regroupement + Compte » de la grille QBE.

**`mcq` — DataFrame (L14264)**
> `df.shape` affiche `(120, 5)`. Cela signifie :
> A. 120 colonnes et 5 lignes — B. 120 lignes et 5 colonnes — C. 120 valeurs manquantes — D. 5 fichiers lus
- **Réponse :** B.
- **Feedback :** shape renvoie toujours (lignes, colonnes). Ici : 120 ventes décrites par 5 colonnes.

---

### A10. Informatique — Bac Mathématiques, Sciences expérimentales et Sciences techniques (programme commun) — L12694-12740, L13270-13280, L13613-13656

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| Structures algorithmiques : Selon, imbrications, boucles imbriquées, tableaux 1D, pseudocode (L12698-12704) | Exécuter et écrire en pseudocode | `trace`, `flowchart`, `mcq` |
| Solutions modulaires : en-tête, paramètres, appel, portée (L12705-12708) | Décomposer ; écrire un module | `parsons`, `bucket-sort`, `mcq` |
| Tri (sélection et insertion) et recherche (L12711-12712, L13634-13635) | Jouer et écrire un tri | `sort-step`, `fill-code`, `trace` |
| Mini-projets : sommes, C(n, p) et triangle de Pascal, PGCD, Armstrong, amis (L12709-12714, L12718) | Algorithmes arithmétiques | `parsons`, `trace`, `numeric` |
| Python : fonctions de chaînes (find, replace, count, isdigit…), tranches (L12715-12717) | Prédire le résultat d'une fonction | `trace`, `mcq`, `fill-code` |
| Interface graphique Qt Designer : text, setText, clear, clicked (L12719-12723, L13642-13645) | Associer widgets et méthodes | `match-pairs`, `fill-code` |

**Items-échantillons**

**`trace` — Chaînes (L12717)**
> ```python
> ch = "BAC2025"
> s = 0
> for i in range(len(ch)):
>     if ch[i].isdigit():
>         s = s + int(ch[i])
> print(s)
> ```
- **Réponse :** s passe par 0, 0, 0, 2, 2, 4, 9 ; sortie `9`.
- **Feedback :** isdigit() est vrai seulement pour les chiffres « 2 », « 0 », « 2 », « 5 ». Il faut convertir chaque caractère avec int() avant de l'ajouter.

**`sort-step` NOUVEAU — Tri par insertion (L13634)**
> T = [5, 2, 8, 1]. À chaque étape, glisse l'élément courant à sa place dans la partie déjà triée.
- **Réponse :** i = 1 : 2 s'insère avant 5 → [2, 5, 8, 1] ; i = 2 : 8 reste → [2, 5, 8, 1] ; i = 3 : 1 va en tête → [1, 2, 5, 8].
- **Feedback :** Comme pour ranger des cartes en main : on décale vers la droite les éléments plus grands que l'élément courant, puis on le pose dans le trou.

**`fill-code` — Module de tri par insertion (L12711)**
> ```python
> def tri_insertion(T, n):
>     for i in range(1, n):
>         v = T[i]
>         j = i
>         while j > 0 and T[j-1] > v:
>             T[j] = T[j-1]
>             j = j - 1
>         T[j] = ___
> ```
- **Réponse :** `v`.
- **Feedback :** v a été mis de côté avant les décalages. Écrire `T[i]` serait faux : cette case a pu être écrasée par un décalage.

**`parsons` — Nombre d'Armstrong (L12718)**
> Une fonction teste si un entier de 3 chiffres est égal à la somme des cubes de ses chiffres (ex. 153 = 1 + 125 + 27). Une ligne est en trop.
> `u = n % 10` · `return n == c**3 + d**3 + u**3` · `def armstrong(n):` · `c = n // 100` · `d = n // 10 % 10` · `d = n % 100`
- **Réponse :** `def armstrong(n):` / `c = n // 100` / `d = n // 10 % 10` / `u = n % 10` / `return n == c**3 + d**3 + u**3`. Intruse : `d = n % 100`.
- **Feedback :** n % 100 donne les *deux* derniers chiffres (53), pas les dizaines. Pour isoler les dizaines : on retire les unités (// 10), puis on garde le dernier chiffre (% 10).

**`numeric` — C(n, p) (L12713)**
> À l'aide du triangle de Pascal, donne C(5, 2).
- **Réponse :** `10` (tolérance 0).
- **Feedback :** Ligne 5 du triangle : 1 5 10 10 5 1. Chaque nombre est la somme des deux qui sont au-dessus : C(5, 2) = C(4, 1) + C(4, 2) = 4 + 6.

**`mcq` — Fonctions prédéfinies (L12717)**
> Valeur de `"bonjour".find("j")` ?
> A. 2 — B. 3 — C. 4 — D. -1
- **Réponse :** B.
- **Feedback :** Les indices commencent à 0 : b(0) o(1) n(2) j(3). find renvoie -1 seulement si la sous-chaîne est absente.

**`match-pairs` — Interface graphique (L13645)**
> `.text()` · `.setText()` · `.clear()` · `.clicked.connect(f)` ↔ « lire le contenu d'une zone » · « afficher un résultat » · « vider une zone » · « exécuter le module f au clic »
- **Réponse :** text → lire ; setText → afficher ; clear → vider ; clicked.connect → exécuter au clic.
- **Feedback :** text() renvoie une chaîne : pour un calcul, convertis-la (int, float) avant de l'utiliser.

---

## B. Section Sciences de l'informatique — matières de spécialité

### B1. Algorithmique et programmation — 3ème Sciences de l'informatique — L11048-11115

4 h par semaine, coef. 3 ; Python et conventions de septembre 2022 (L11050-11054). Les fichiers sont reportés en 4ème depuis 2022-2023 (L11103-11106).

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| 1. Rappels : structures et sous-programmes (L11056-11061) | Paramètres formels / effectifs ; bonnes pratiques | `trace`, `parsons`, `mcq` |
| 2. Tri par sélection et tri à bulles (L11063-11065) | Exécuter, comparer, écrire en modules | `sort-step` **NOUVEAU**, `fill-code`, `trace` |
| 3. Recherche séquentielle et dichotomique (L11067-11068) | Choisir la recherche ; dérouler la dichotomie | `sort-step`, `parsons`, `mcq` |
| 4. Tableaux à deux dimensions (L11070-11074) | Déclarer ; parcourir en ligne / en colonne ; sommes, recherches | `trace`, `fill-code`, `mcq` |
| 5. Enregistrements et tableaux d'enregistrements (L11076-11079) | Déclarer un type ; accéder à `E.champ` | `fill-code`, `bucket-sort`, `match-pairs` |
| 6. Problèmes arithmétiques (L11081-11082) | PGCD, PPCM, premiers, facteurs, divisibilité | `trace`, `parsons`, `numeric` |
| 7. Problèmes d'optimisation (L11084-11085) | Meilleure solution sous contrainte | `numeric`, `case-decision`, `trace` |
| 8. Problèmes d'approximation (L11087-11088) | Valeur approchée de π, e jusqu'à une précision ε | `trace`, `numeric` |
| 9. Interface graphique Qt Designer + PyQt5 (L11090-11094) | Choisir les composants ; contrôler une saisie | `match-pairs`, `fill-code`, `web-preview` (variante maquette d'écran) |

**Items-échantillons**

**`sort-step` NOUVEAU — Ch. 2, tri à bulles (L11064)**
> T = [4, 1, 3, 2]. Joue la passe 1 : à chaque comparaison de deux voisins, touche « permuter » ou « laisser ».
- **Réponse :** (4, 1) permuter → [1, 4, 3, 2] ; (4, 3) permuter → [1, 3, 4, 2] ; (4, 2) permuter → [1, 3, 2, 4]. Passe 2 : (1, 3) laisser ; (3, 2) permuter ; (3, 4) laisser → [1, 2, 3, 4]. Passe 3 : aucune permutation, arrêt.
- **Feedback :** À chaque passe, le plus grand élément « remonte » en fin de tableau comme une bulle. Une passe sans aucune permutation prouve que le tableau est trié : on peut s'arrêter.

**`sort-step` — Ch. 3, dichotomie (L11068)**
> T = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91] (indices 0 à 9). Cherche 23 : à chaque étape, touche la case du milieu, puis la moitié à garder.
- **Réponse :** inf = 0, sup = 9, mil = 4 → T[4] = 16 < 23 → inf = 5 ; mil = 7 → T[7] = 56 > 23 → sup = 6 ; mil = 5 → T[5] = 23, trouvé en 3 comparaisons.
- **Feedback :** mil = (inf + sup) div 2. Chaque comparaison élimine la moitié restante : pour 10 éléments, 4 comparaisons suffisent toujours. La dichotomie exige un tableau **trié**.

**`trace` — Ch. 4, matrice (L11072-11073)**
> M est une matrice 3 × 3 : lignes [1, 2, 3], [4, 5, 6], [7, 8, 9].
> ```python
> s = 0
> for i in range(3):
>     s = s + M[i][i]
> print(s)
> ```
- **Réponse :** s : 1 → 6 → 15 ; sortie `15`.
- **Feedback :** M[i][i] parcourt la diagonale principale (1, 5, 9). Pour l'autre diagonale, il faudrait M[i][2 - i].

**`fill-code` — Ch. 5, enregistrements (L11077)**
> Complète la déclaration :
> ```
> Type
>    Eleve = Enregistrement
>       nom : Chaîne
>       moy : ___
>    Fin
> ```
- **Réponse :** `Réel`.
- **Feedback :** Une moyenne a une partie décimale (12,75) : Entier tronquerait la valeur. On accède ensuite au champ par `E.moy`.

**`trace` — Ch. 8, approximation de e (L11088)**
> ```
> s ← 1 ; t ← 1 ; k ← 0
> Répéter
>     k ← k + 1
>     t ← t / k
>     s ← s + t
> Jusqu'à t < 0.01
> Écrire(s)
> ```
- **Réponse :** (k, t, s) : (1, 1, 2) → (2, 0,5, 2,5) → (3, 0,1667, 2,6667) → (4, 0,0417, 2,7083) → (5, 0,0083, 2,7167) ; arrêt ; sortie ≈ `2.7167`.
- **Feedback :** Chaque terme vaut 1/k! : on le calcule à partir du précédent (t ← t / k), sans recalculer la factorielle. On s'arrête quand le terme ajouté devient plus petit que la précision ε = 0,01.

**`numeric` — Ch. 7, optimisation (L11085)**
> Avec des pièces de 5, 2 et 1 dinars, combien de pièces au minimum pour payer exactement 18 dinars ? (stratégie : toujours la plus grande pièce possible)
- **Réponse :** `5` (5 + 5 + 5 + 2 + 1).
- **Feedback :** La stratégie gloutonne prend d'abord trois pièces de 5 (15), puis 2, puis 1. Avec ces valeurs de pièces, elle donne bien le minimum, mais ce n'est pas vrai pour n'importe quel système de pièces.

**`parsons` — Ch. 3, recherche séquentielle sans break (L11068)**
> Construis la fonction qui renvoie Vrai si x est dans T (n éléments). Une ligne est en trop.
> `return T[i] == x` · `i = i + 1` · `def recherche(T, n, x):` · `while i < n - 1 and T[i] != x:` · `i = 0` · `if T[i] == x: break`
- **Réponse :** `def recherche(T, n, x):` / `i = 0` / `while i < n - 1 and T[i] != x:` / `i = i + 1` / `return T[i] == x`. Intruse : la ligne avec `break`.
- **Feedback :** La condition d'arrêt « trouvé » est déjà dans le `while` : pas besoin de `break` (interdit). La borne `n - 1` évite de lire hors du tableau ; le dernier test se fait dans le `return`.

**`match-pairs` — Ch. 9, composants Qt (L11092)**
> Line Edit · Combo Box · Radio Button · Check Box ↔ « saisir une ligne de texte » · « liste déroulante » · « un seul choix parmi un groupe » · « cocher plusieurs options »
- **Réponse :** Line Edit → saisie ; Combo Box → liste déroulante ; Radio Button → choix exclusif ; Check Box → plusieurs options.
- **Feedback :** Pour « sexe : F / M », des boutons radio (exclusifs) ; pour « sports pratiqués », des cases à cocher.

---

### B2. Systèmes & technologies de l'informatique (STI) — 3ème Sciences de l'informatique — L11117-11220

Fusion de « TIC » et « Systèmes et réseaux » depuis 2020-2021, 4 h, coef. 3 (L11119).

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| 1. Objets communicants ESP32 (L11123-11133) | Entrées (capteurs), sorties (actionneurs), traitement, communication | `bucket-sort`, `fill-code`, `order-steps` |
| 2. Systèmes d'exploitation (L11135-11147) | Types de SE ; sécuriser, sauvegarder, gérer des comptes | `bucket-sort`, `order-steps`, `case-decision` |
| 3. Réseaux (L11149-11155) | Client/serveur, LAN/MAN/WAN, TCP/IP, IP, masque, DNS, MAC, pare-feu | `net-config` **NOUVEAU**, `match-pairs`, `mcq` |
| 4. HTML5 niveau 2 (L11157-11169) | Balises sémantiques, médias, formulaires typés, événements | `web-preview` **NOUVEAU**, `parsons`, `mcq` |
| 5. CSS3 niveau 2 (L11171-11182) | Sélecteurs, boîte, transitions, animations | `web-preview`, `fill-code`, `match-pairs` |
| 6. JavaScript niveau 1 (L11184-11193) | Entrées/sorties, structures, fonctions, objets | `trace`, `fill-code`, `parsons` |
| 7. Validation, hébergement, référencement (L11195-11198) | Étapes de mise en ligne ; mots-clés | `order-steps`, `case-decision` |
| 8. Bases de données relationnelles (L11200-11212) | Table, clés, contraintes ; LDD ; LMD sur une seule table, sans jointure | `db-schema`, `query-builder`, `mcq` |

**Items-échantillons**

**`net-config` NOUVEAU — Ch. 3, adresse IP et masque (L11154)**
> PC1 : 192.168.1.10 / 255.255.255.0. PC2 : 192.168.2.20 / 255.255.255.0. (1) Communiquent-ils sans routeur ? (2) Modifie l'adresse de PC2 pour qu'ils communiquent.
- **Réponse :** (1) Non. (2) Toute adresse 192.168.1.x avec x entre 1 et 254, sauf 10 (ex. 192.168.1.20).
- **Feedback :** Avec le masque 255.255.255.0, les trois premiers octets forment l'adresse du réseau : 192.168.1 ≠ 192.168.2. Les adresses .0 (réseau) et .255 (diffusion) ne peuvent pas être attribuées à un poste.

**`bucket-sort` — Ch. 2, types de systèmes (L11137-11139)**
> Range : **PC**, **Mobile**, **Embarqué**. Windows · Android · QNX · Linux · iOS · WatchOS · macOS · TVOS
- **Réponse :** PC : Windows, Linux, macOS. Mobile : Android, iOS. Embarqué : QNX, WatchOS, TVOS.
- **Feedback :** Un système embarqué tourne dans un appareil dédié (montre, téléviseur, automobile) avec des ressources limitées.

**`web-preview` NOUVEAU — Ch. 5, sélecteurs (L11173)**
> Toutes les cartes de la page ont `class="carte"`. Choisis le sélecteur qui arrondit leurs coins : `___ { border-radius: 12px; }`
> A. `#carte` — B. `.carte` — C. `carte` — D. `*carte`
- **Réponse :** B.
- **Feedback :** Le point vise une classe (plusieurs éléments), le dièse un identifiant (un seul élément). Sans préfixe, le navigateur chercherait une balise `<carte>`.

**`fill-code` — Ch. 5, animations (L11182)**
> ```css
> .badge { animation-name: pulse; animation-duration: 1s; animation-iteration-count: ___; }
> ```
> Le badge doit pulser sans jamais s'arrêter.
- **Réponse :** `infinite`.
- **Feedback :** Un nombre (ex. 3) répète l'animation 3 fois ; `infinite` la répète indéfiniment. Les étapes de l'animation sont décrites dans `@keyframes pulse`.

**`trace` — Ch. 6, JavaScript (L11186-11191)**
> ```js
> let s = 0;
> for (let i = 1; i <= 5; i += 2) { s += i; }
> document.getElementById("res").innerHTML = s;
> ```
> Que s'affiche-t-il dans l'élément `res` ?
- **Réponse :** i = 1 → s = 1 ; i = 3 → s = 4 ; i = 5 → s = 9 ; affichage `9`.
- **Feedback :** `i += 2` fait avancer de 2 : seuls les impairs sont additionnés. `innerHTML` remplace le contenu de l'élément, contrairement à `document.write` qui écrit dans la page.

**`query-builder` — Ch. 8, LMD sur une table (L11212)**
> Table `Eleve(IdEleve, Nom, Classe, Moyenne)`. Construis la requête : noms des élèves de 3SI2 dont la moyenne est au moins 12.
- **Réponse :** `SELECT Nom FROM Eleve WHERE Classe = '3SI2' AND Moyenne >= 12;`
- **Feedback :** Les deux conditions doivent être vraies : AND. Avec OR, tu obtiendrais toute la classe *plus* tous les élèves à 12 ou plus. Les valeurs texte s'écrivent entre apostrophes.

**`mcq` — Ch. 8, contraintes (L11205)**
> La moyenne doit être comprise entre 0 et 20. Saisir 25 viole une contrainte :
> A. de table — B. de domaine — C. référentielle — D. de clé primaire
- **Réponse :** B.
- **Feedback :** La contrainte de domaine fixe les valeurs permises d'un champ. La contrainte référentielle concerne les clés étrangères ; celle de table, l'unicité de la clé primaire.

**`match-pairs` — Ch. 3, étendue des réseaux (L11152)**
> LAN · MAN · WAN ↔ « la salle informatique du lycée » · « le réseau qui relie les établissements d'une ville » · « Internet »
- **Réponse :** LAN → salle du lycée ; MAN → ville ; WAN → Internet.
- **Feedback :** L = Local, M = Metropolitan, W = Wide. Le classement se fait selon l'étendue géographique.

---

### B3. Algorithmique et programmation — Bac Sciences de l'informatique — L13680-13754

Python depuis le Bac 2022 ; fichiers texte et binaires (pickle) ; écrit 3 h (coef. 2) avec exercices de trace, de complétion et d'écriture (L13682-13689, L13744).

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| 0. Révision de 3ème (L13695-13699) | Modules, matrices, tris, recherches, enregistrements | `trace`, `parsons` |
| 1. Enregistrements et fichiers texte / binaires (L13701-13705) | Créer, lire jusqu'à la fin, ajouter, transférer fichier ↔ tableau | `fill-code`, `order-steps`, `mcq` |
| 2. Récursivité (L13707-13710) | Condition d'arrêt ; itératif ↔ récursif | `trace` (pile d'appels), `parsons`, `mcq` |
| 3. Tris : insertion, Shell (L13712-13717) | Jouer et écrire les tris | `sort-step`, `fill-code` |
| 4. Algorithmes récurrents d'ordre 2 et plus (L13719-13721) | Fibonacci, Pascal, nombre d'or | `trace`, `numeric` |
| 5. Arithmétique : PGCD récursif, divisibilité, bases, C(n, p), A(n, p) (L13723-13728) | Convertir, tester, dénombrer | `base-converter` **NOUVEAU**, `parsons`, `numeric`, `mcq` |
| 6. Approximation : point fixe, √x, aires (L13730-13733) | Suites convergentes, rectangles et trapèzes | `trace`, `numeric`, `mcq` |
| 7. Algorithmes avancés *(à vérifier)* (L13735-13736) | Tri rapide, Hanoï, huit dames | `order-steps`, `sort-step` |
| 8. Interfaces graphiques (QTableWidget) (L13738-13742) | Programmer les événements de l'épreuve pratique | `match-pairs`, `fill-code` |

**Items-échantillons**

**`trace` — Ch. 2, pile d'appels récursifs (L13710)**
> ```python
> def f(ch):
>     if len(ch) <= 1:
>         return ch
>     else:
>         return f(ch[1:]) + ch[0]
> print(f("BAC"))
> ```
> Empile les appels, puis dépile les résultats.
- **Réponse :** f("BAC") = f("AC") + "B" ; f("AC") = f("C") + "A" ; f("C") = "C" (arrêt). Dépilage : "C" → "CA" → "CAB". Sortie `CAB`.
- **Feedback :** La fonction inverse la chaîne. Sans la condition d'arrêt `len(ch) <= 1`, les appels ne s'arrêteraient jamais (débordement de pile).

**`parsons` — Ch. 5, PGCD récursif (L13724)**
> Une ligne est en trop.
> `return a` · `def pgcd(a, b):` · `else:` · `if b == 0:` · `return pgcd(b, a % b)` · `return pgcd(a % b, b)`
- **Réponse :** `def pgcd(a, b):` / `if b == 0:` / `return a` / `else:` / `return pgcd(b, a % b)`. Intruse : `return pgcd(a % b, b)`.
- **Feedback :** On applique PGCD(a, b) = PGCD(b, a mod b) : le reste devient le *second* argument. Dans l'ordre inverse, b ne diminuerait jamais et la récursion ne s'arrêterait pas.

**`base-converter` NOUVEAU — Ch. 5, conversions (L13726)**
> Allume les bits pour écrire 2025 en binaire, puis lis son écriture hexadécimale.
- **Réponse :** 2025₁₀ = 111 1110 1001₂ = 7E9₁₆.
- **Feedback :** 2025 = 1024 + 512 + 256 + 128 + 64 + 32 + 8 + 1. En groupant les bits par 4 depuis la droite : 0111 | 1110 | 1001 → 7 | E | 9.

**`fill-code` — Ch. 1, fichier binaire lu jusqu'à la fin (L13687)**
> ```python
> from pickle import load
> def afficher(nom):
>     f = open(nom, "rb")
>     fin = False
>     while not fin:
>         try:
>             e = load(f)
>             print(e["nom"], e["moy"])
>         except:
>             fin = ___
>     f.close()
> ```
- **Réponse :** `True`.
- **Feedback :** `load` lève une exception quand il n'y a plus d'enregistrement : c'est la convention officielle pour détecter la fin d'un fichier binaire. Sans `fin = True`, la boucle tournerait sans fin.

**`fill-code` — Ch. 1, fichier texte (L13688)**
> ```python
> f = open("notes.txt", "r")
> ligne = f.readline()
> while ligne != ___:
>     print(ligne)
>     ligne = f.readline()
> f.close()
> ```
- **Réponse :** `""` (chaîne vide).
- **Feedback :** En fin de fichier texte, `readline()` renvoie la chaîne vide. Une ligne vide du fichier, elle, contient au moins le retour à la ligne `"\n"` : elle ne termine pas la boucle.

**`trace` — Ch. 4, Fibonacci (L13721)**
> F(0) = 0, F(1) = 1, F(n) = F(n - 1) + F(n - 2). Remplis la table jusqu'à F(7).
- **Réponse :** 0, 1, 1, 2, 3, 5, 8, 13 → F(7) = 13.
- **Feedback :** Relation d'ordre 2 : chaque terme a besoin des *deux* précédents. En itératif, on garde deux variables qu'on fait glisser à chaque tour.

**`numeric` — Ch. 6, √x par la suite de Héron (L13732)**
> U₀ = 10 et Uₙ = ½ (Uₙ₋₁ + 10 / Uₙ₋₁). Donne U₂ à 10⁻³ près.
- **Réponse :** `3.659` (U₁ = 5,5 ; U₂ = ½ (5,5 + 1,8182) ≈ 3,6591). Tolérance ± 0,001.
- **Feedback :** La suite converge vers √10 ≈ 3,1623. L'algorithme s'arrête quand |Uₙ − Uₙ₋₁| < ε, comme au Bac 2022.

**`numeric` — Ch. 5, dénombrement (L13727)**
> Calcule A(5, 2) et C(5, 2).
- **Réponse :** A(5, 2) = `20` ; C(5, 2) = `10`.
- **Feedback :** A(n, p) = n! / (n − p)! compte les listes ordonnées ; C(n, p) = A(n, p) / p! ne tient pas compte de l'ordre : 20 / 2 = 10.

**`mcq` — Ch. 5, divisibilité par 11 (L13725)**
> 918 082 est-il divisible par 11 ?
> A. Oui — B. Non — C. Impossible à dire sans division
- **Réponse :** A.
- **Feedback :** Somme alternée des chiffres en partant des unités : 2 − 8 + 0 − 8 + 1 − 9 = −22, multiple de 11. En effet, 918 082 = 11 × 83 462.

**`mcq` — Ch. 6, calcul d'aires (L13733)**
> Pour une fonction croissante sur [a, b], la méthode des rectangles à gauche donne :
> A. une valeur par excès — B. une valeur par défaut — C. la valeur exacte — D. une valeur négative
- **Réponse :** B.
- **Feedback :** Chaque rectangle prend la hauteur au point de gauche, la plus basse sur l'intervalle : il reste sous la courbe. La méthode des trapèzes réduit fortement cette erreur.

---

### B4. STI — Bac Sciences de l'informatique (bases de données + programmation web) — L13756-13827

Bac 2025 : Partie A « Gestion de la base de données » (12 pts), Partie B « Programmation web » (8 pts) (L13758).

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| A1. Introduction aux BD, SGBD (L13761-13763) | Définir BD et SGBDR | `flashcards`, `mcq` |
| A2. Structure et création d'une BDR : clés, contraintes, représentation textuelle, règles de gestion, CREATE / ALTER / DROP (L13765-13774) | Passer des règles de gestion au schéma ; écrire le LDD | `db-schema` **NOUVEAU**, `fill-code`, `mcq` |
| A3. Manipulation : INSERT / UPDATE / DELETE ; SELECT avec jointures, agrégats, GROUP BY… HAVING, sous-requêtes (L13776-13787) | Écrire et interpréter des requêtes | `query-builder`, `match-pairs`, `trace` (prédire le résultat) |
| B1. Web côté client : HTML5, CSS, JavaScript et DOM, contrôle de saisie (L13790-13803) | Lire et compléter un formulaire et son script | `fill-code`, `web-preview`, `trace` |
| B2. Web côté serveur : PHP, `$_POST`, MySQL via phpMyAdmin, requêtes depuis PHP (L13805-13817) | Récupérer un formulaire ; interroger la base | `order-steps`, `trace`, `fill-code` |

**Items-échantillons**

**`db-schema` NOUVEAU — A2, règles de gestion (L13770)**
> Règles : « Un élève peut s'inscrire à plusieurs clubs. Un club accueille plusieurs élèves. On mémorise la date d'inscription. » Tables existantes : `Eleve(IdEleve, Nom)`, `Club(IdClub, NomClub)`. Crée la table manquante et pose ses clés.
- **Réponse :** `Inscription(IdEleve#, IdClub#, DateInsc)`, clé primaire composée (IdEleve, IdClub) ; IdEleve → Eleve, IdClub → Club.
- **Feedback :** Une relation « plusieurs à plusieurs » ne peut pas se loger dans l'une des deux tables : elle devient une table associative. La date d'inscription dépend du couple (élève, club), d'où sa place ici.

**`query-builder` — A3, jointure et GROUP BY… HAVING (L13784)**
> Avec les tables ci-dessus : les clubs qui ont plus de 20 inscrits, avec leur nombre d'inscrits.
- **Réponse :** `SELECT NomClub, COUNT(*) FROM Club, Inscription WHERE Club.IdClub = Inscription.IdClub GROUP BY Club.IdClub, NomClub HAVING COUNT(*) > 20;`
- **Feedback :** WHERE filtre les lignes *avant* le regroupement ; HAVING filtre les groupes *après* le calcul de COUNT. Écrire `WHERE COUNT(*) > 20` est une erreur.

**`query-builder` — A3, sous-requête (L13785)**
> Les noms des élèves inscrits à aucun club.
- **Réponse :** `SELECT Nom FROM Eleve WHERE IdEleve NOT IN (SELECT IdEleve FROM Inscription);`
- **Feedback :** La sous-requête renvoie la liste des élèves inscrits ; NOT IN garde les autres. Une jointure simple ne peut pas trouver des lignes *absentes* de l'autre table.

**`fill-code` — A2, ALTER TABLE (L13773)**
> Ajoute la contrainte « la moyenne est comprise entre 0 et 20 » :
> `ALTER TABLE Eleve ADD ___ (Moyenne BETWEEN 0 AND 20);`
- **Réponse :** `CHECK`.
- **Feedback :** CHECK impose une contrainte de domaine. Toute insertion ou mise à jour qui la viole est refusée par le SGBD.

**`match-pairs` — A3, interpréter une requête (L13786)**
> `SELECT COUNT(*) FROM Eleve;` · `SELECT DISTINCT Classe FROM Eleve;` · `SELECT Nom FROM Eleve ORDER BY Moyenne DESC;` · `DELETE FROM Eleve WHERE Moyenne IS NULL;` ↔ « nombre total d'élèves » · « liste des classes sans doublon » · « noms du meilleur au moins bon » · « supprimer les élèves sans moyenne »
- **Réponse :** dans l'ordre des requêtes : nombre total ; classes sans doublon ; du meilleur au moins bon ; suppression des élèves sans moyenne.
- **Feedback :** DISTINCT supprime les doublons du résultat ; DESC trie par ordre décroissant ; une valeur vide se teste avec `IS NULL`, jamais avec `= NULL`.

**`fill-code` — B1, DOM et contrôle de saisie (L13802-13803)**
> ```js
> function verifier() {
>   var age = document.getElementById("age").___;
>   if (age == "" || isNaN(age)) { alert("Âge invalide"); return false; }
>   return true;
> }
> ```
- **Réponse :** `value`.
- **Feedback :** `.value` lit le contenu d'un champ de formulaire ; `.innerHTML` lit le contenu d'un élément comme un `<div>`. La fonction est appelée par `onsubmit` : renvoyer `false` bloque l'envoi.

**`trace` — B2, PHP tableau associatif (L13809)** *(la boucle `foreach` n'est pas citée par la source : à confirmer avec le cours)*
> ```php
> <?php
> $t = array("Tunis" => 12, "Sfax" => 9, "Sousse" => 7);
> $s = 0;
> foreach ($t as $v) { $s = $s + $v; }
> echo $s;
> ?>
> ```
- **Réponse :** `28`.
- **Feedback :** Dans un tableau associatif, les clés sont des chaînes ("Tunis"…). `foreach ($t as $v)` parcourt les valeurs ; `foreach ($t as $k => $v)` donnerait aussi les clés.

**`order-steps` — B2, PHP + MySQL (L13812-13815)**
> Ordonne : Exécuter la requête · Se connecter au serveur MySQL · Exploiter le résultat (afficher) · Sélectionner la base · Définir la requête SELECT
- **Réponse :** Connexion → Sélection de la base → Définir la requête → Exécuter → Exploiter le résultat.
- **Feedback :** C'est l'ordre du programme. Sans connexion ni base sélectionnée, la requête n'a nulle part où s'exécuter.

---

## C. Technologie (mécanique, électricité, génie électrique)

La technologie s'enseigne en classe dédoublée, par groupes de 3 à 4 élèves (L7409, L8279). Les items doivent donc privilégier les gestes de l'atelier : lire un dessin, monter un circuit, simuler un mécanisme, compléter un GRAFCET.

### C1. Technologie — 1ère année (tronc commun) — L7406-7451

Deux sources : le programme officiel 2010 (L7408-7436) et l'organisation des cahiers d'activités 2022-2023 suivie dans les lycées (L7438-7449, *à vérifier*).

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| 1. Fonctionnement d'un système technique : A-0, MOE/MOS, VA, DC, SS ; GRAFCET point de vue système (L7411-7414) | Modéliser un système ; appliquer les 3 premières règles d'évolution | `func-diagram` **NOUVEAU**, `grafcet` **NOUVEAU**, `bucket-sort` |
| 2. Définition graphique : projection orthogonale, cotation, coupe simple, filetages (L7416-7419) | Lire et choisir les vues d'une pièce | `projection`, `mcq`, `match-pairs` |
| 3. Sollicitations simples : traction, compression, torsion, flexion (L7421-7422) | Reconnaître une sollicitation | `match-pairs`, `swipe-tf`, `mcq` |
| 4. Fonctions électroniques : transformateur, redressement, filtrage, Zener / régulateur ; mesures U et I (L7424-7426) | Ordonner une alimentation ; placer les composants | `circuit`, `order-steps`, `mcq` |
| 5. Fonctions logiques de base : table de vérité, équation, symbole, schéma à contacts, simplification (L7428-7430) | Passer d'une phrase à une équation et à un logigramme | `truth-table`, `gate-builder`, `mcq` |
| 6. Dessin d'ensemble et liaisons : nomenclature, liaisons, mobilités, schéma cinématique (L7432-7434) | Identifier une liaison et ses mobilités | `kinematic` **NOUVEAU**, `order-steps` (graphe de montage), `match-pairs` |
| Cahiers 2022-2023 : transmission de mouvement (poulies-courroie, pignon-chaîne, roues de friction), matériaux, énergies, Arduino (L7441-7449) | Calculer un rapport de transmission ; classer des matériaux ; programmer une carte | `mechanism`, `bucket-sort`, `fill-code` |

**Items-échantillons**

**`func-diagram` NOUVEAU — Ch. 1, actigramme A-0 (L7412)**
> Sèche-cheveux. Glisse chaque étiquette sur la bonne flèche de l'actigramme A-0 : Cheveux mouillés · Cheveux secs · Sécher les cheveux · Énergie électrique · Réglage de la vitesse et de la température · Bruit
- **Réponse :** MOE (entrée, à gauche) : cheveux mouillés. MOS (sortie, à droite) : cheveux secs. Fonction globale (dans la boîte) : sécher les cheveux. Données de contrôle (en haut) : énergie électrique (W) et réglage (C). Sortie secondaire : bruit.
- **Feedback :** La valeur ajoutée est la différence entre MOE et MOS : l'humidité retirée. Le bruit sort aussi du système, mais personne ne le veut : c'est une sortie secondaire, pas la MOS.

**`projection` — Ch. 2, vue de gauche (L7417)**
> Équerre en L : semelle 40 × 20 × 10 mm (longueur × profondeur × hauteur) et aile verticale 10 × 20 × 30 mm posée à l'extrémité gauche de la semelle. Quelle est la **vue de gauche** ?
> A. rectangle 20 × 40 traversé par un trait horizontal à 10 mm du bas — B. rectangle 20 × 40 sans trait intérieur — C. forme en L — D. rectangle 40 × 20 traversé par un trait vertical à 10 mm du bord
- **Réponse :** B.
- **Feedback :** Vue de la gauche, la face de l'aile et celle de la semelle sont dans le même plan : on voit un seul rectangle de 20 de profondeur et 40 de haut. A est la vue de droite (la marche de la semelle y forme une arête), C la vue de face, D la vue de dessus.

**`truth-table` — Ch. 5, fonctions de base (L7429)**
> Complète la colonne F pour F = a·b + c̄ (8 lignes, a b c de 000 à 111).
- **Réponse :** F = 1, 0, 1, 0, 1, 0, 1, 1.
- **Feedback :** Quand c = 0, c̄ = 1 et F vaut 1 quels que soient a et b. Quand c = 1, F ne vaut 1 que si a = b = 1 (dernière ligne).

**`gate-builder` — Ch. 5, logigramme (L7429-7430)**
> « La lampe L s'allume si on appuie sur a et b en même temps, ou si on appuie sur c. » Construis le logigramme.
- **Réponse :** L = a·b + c : une porte ET (entrées a, b), puis une porte OU (entrées : sortie du ET, c).
- **Feedback :** « Et en même temps » donne un ET ; « ou » relie les deux cas par un OU. En schéma à contacts : a et b en série, l'ensemble en parallèle avec c.

**`order-steps` — Ch. 4, alimentation stabilisée (L7425)** (variante : mêmes blocs posés sur un schéma `circuit`)
> Remets dans l'ordre les blocs d'une alimentation continue, du secteur à la charge : Filtrage (condensateur) · Transformateur · Stabilisation (régulateur) · Redressement (pont de diodes)
- **Réponse :** Transformateur → Redressement → Filtrage → Stabilisation.
- **Feedback :** On abaisse d'abord la tension alternative (transformateur), on la rend de signe constant (pont de diodes), on lisse les ondulations (condensateur en parallèle sur la charge), puis on fixe la valeur (régulateur ou Zener).

**`mechanism` — Cahiers 2022-2023, poulies et courroie (L7446)**
> Poulie motrice d₁ = 40 mm à 1 500 tr/min ; poulie réceptrice d₂ = 120 mm. Règle la vitesse de sortie, puis lance l'animation.
- **Réponse :** N₂ = `500 tr/min`, même sens de rotation.
- **Feedback :** N₂ / N₁ = d₁ / d₂ = 40 / 120 = 1/3 : la grande poulie tourne 3 fois moins vite. Avec une courroie ouverte, les deux poulies tournent dans le même sens (croisée, elle inverserait le sens).

**`match-pairs` — Ch. 3, sollicitations (L7422)**
> Traction · Compression · Torsion · Flexion ↔ câble d'une grue · pilier d'un pont · tournevis qui serre une vis · plongeoir de piscine
- **Réponse :** Traction → câble ; Compression → pilier ; Torsion → tournevis ; Flexion → plongeoir.
- **Feedback :** En traction, la pièce s'allonge ; en compression, elle se raccourcit ; en torsion, ses sections tournent les unes par rapport aux autres ; en flexion, elle se courbe.

**`kinematic` NOUVEAU — Ch. 6, liaisons (L7433)**
> Liaison **pivot** : coche les mobilités autorisées (Tx, Ty, Tz, Rx, Ry, Rz), l'axe de la liaison étant x.
- **Réponse :** Rx seulement (1 degré de liberté).
- **Feedback :** La pivot n'autorise qu'une rotation autour de son axe, comme une roue sur son axe. Si on ajoute la translation Tx, on obtient une pivot glissant (2 mobilités).

**`grafcet` NOUVEAU — Ch. 1, règles d'évolution (L7413)**
> L'étape 1 est active et la réceptivité « dcy · a0 » qui la suit devient vraie. Que se passe-t-il ?
> A. Rien, il faut attendre un nouvel appui — B. L'étape 2 devient active et l'étape 1 se désactive — C. Les étapes 1 et 2 sont actives en même temps, durablement — D. Le GRAFCET revient à l'étape initiale
- **Réponse :** B.
- **Feedback :** Règle 2 : une transition est franchie quand l'étape d'avant est active **et** la réceptivité vraie. Règle 3 : le franchissement active l'étape suivante et désactive l'étape précédente.

---

### C2. Technologie — 2ème Sciences — L8275-8315

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| 1. Analyse fonctionnelle : SADT niveau A0, fonctions de service, GRAFCET linéaire (3 points de vue) (L8283-8287) | Décomposer en A0 ; écrire un GRAFCET du point de vue de la partie commande | `func-diagram`, `grafcet`, `mcq` |
| 2. Définition graphique : cotes tolérancées, chaîne de cotes simple, sections (L8289-8291) | Lire une cote tolérancée ; calculer un jeu | `dimension-chain` **NOUVEAU**, `numeric`, `projection` |
| 3. Comportement des matériaux : Re, Rr, A %, contrainte, condition de résistance (L8293-8295) | Calculer une contrainte et vérifier la résistance | `numeric`, `mcq`, `swipe-tf` |
| 4. Fonctions logiques universelles : De Morgan, NAND / NOR, TTL / CMOS, fonction mémoire (L8297-8301) | Réaliser une fonction avec un seul type de porte | `gate-builder`, `truth-table`, `mcq` |
| 5. Solutions constructives : liaisons, compléter un dessin d'ensemble, DAO (L8303-8305) | Choisir une solution de liaison | `kinematic`, `mcq` |
| 6. Fonction commutation par transistor : NOT, NOR, NAND (L8307-8308) | Prédire l'état d'un transistor bloqué / saturé | `circuit`, `truth-table` |

**Items-échantillons**

**`numeric` — Ch. 3, traction (L8295)**
> Tige cylindrique de diamètre 10 mm, effort de traction F = 7 850 N. Acier : Re = 235 MPa ; coefficient de sécurité s = 2. (1) Contrainte σ en MPa ? (2) La tige résiste-t-elle ?
- **Réponse :** (1) S = π × 5² ≈ 78,5 mm² → σ = F / S ≈ `100 MPa` (tolérance ± 1). (2) Oui : Rpe = Re / s = 117,5 MPa et σ ≤ Rpe.
- **Feedback :** 1 MPa = 1 N/mm² : en gardant les mm², on obtient directement des MPa. La condition de résistance compare σ à la résistance pratique Rpe, jamais directement à Re.

**`dimension-chain` NOUVEAU — Ch. 2, jeu (L8291)**
> Un arbre est monté dans un alésage. Alésage : Ø 20 (+0,10 / 0). Arbre : Ø 20 (−0,02 / −0,08). Trace les deux cotes qui forment le jeu J, puis calcule Jmax et Jmin.
- **Réponse :** J = alésage − arbre. Jmax = 20,10 − 19,92 = `0,18 mm` ; Jmin = 20,00 − 19,98 = `0,02 mm`.
- **Feedback :** Jmax : le plus grand alésage avec le plus petit arbre. Jmin : le plus petit alésage avec le plus grand arbre. Jmin > 0 : le montage est toujours libre (avec jeu).

**`gate-builder` — Ch. 4, universalité de la NAND (L8299)**
> Réalise un ET (a · b) en n'utilisant que des portes NAND à deux entrées. Nombre minimal de portes ?
- **Réponse :** 2 portes : X = a NAND b, puis X NAND X (inverseur).
- **Feedback :** Une NAND dont les deux entrées sont reliées est un inverseur. NAND puis NON donne ET. C'est pourquoi on dit la NAND « universelle ».

**`truth-table` — Ch. 4, De Morgan (L8298)**
> Complète les colonnes NON(a · b) et ā + b̄ pour les 4 combinaisons. Que constates-tu ?
- **Réponse :** NON(a · b) = 1, 1, 1, 0 ; ā + b̄ = 1, 1, 1, 0 : les deux colonnes sont identiques.
- **Feedback :** Premier théorème de De Morgan : le complément d'un produit est la somme des compléments. Le second : NON(a + b) = ā · b̄.

**`grafcet` — Ch. 1, point de vue partie commande (L8286)**
> Dans un GRAFCET du point de vue de la **partie commande**, quelle écriture convient pour une action ?
> A. « Le moteur tourne » — B. « KM1 » — C. « Le colis avance » — D. « Faire avancer le colis »
- **Réponse :** B.
- **Feedback :** Le point de vue partie commande parle des ordres envoyés aux préactionneurs (KM1, 14M1) et des capteurs reçus (l1, S2). « Le colis avance » relève du point de vue système.

**`circuit` — Ch. 6, transistor en commutation (L8308)**
> Inverseur à transistor NPN : l'entrée e est reliée à la base par une résistance ; la sortie S est prise sur le collecteur, relié à +5 V par une résistance. On met e = 5 V. État du transistor et valeur de S ?
- **Réponse :** Transistor saturé ; S ≈ 0 V (niveau logique 0).
- **Feedback :** Base alimentée → le transistor conduit à fond et relie le collecteur à la masse. Avec e = 0 V, il serait bloqué et S vaudrait 5 V : c'est bien une fonction NON.

---

### C3. Technologie — 2ème Technologies de l'informatique — L8577-8630

Orientée informatique et électronique numérique : numération, Karnaugh, transmission de mouvement (L8582-8586).

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| 1. Analyse fonctionnelle (A-0, A0) (L8593-8596) | Données de contrôle W, C, R, E ; points de vue | `func-diagram`, `mcq` |
| 2. Systèmes de numération et codes : binaire, hexa, Gray, BCD, ASCII (L8598-8602) | Convertir ; additionner en binaire | `base-converter` **NOUVEAU**, `numeric`, `match-pairs` |
| 3. Définition graphique : vues, coupes, perspective cavalière, DAO (L8604-8607) | Associer vues et perspective | `projection`, `mcq` |
| 4. Fonctions logiques universelles NOR / NAND (L8609-8612) | Traduire une équation en logigramme NAND ou NOR | `gate-builder`, `truth-table`, `chronogram` **NOUVEAU** |
| 5. Systèmes combinatoires : Karnaugh à 3 variables, méthode de synthèse (L8614-8616) | Simplifier par Karnaugh | `karnaugh` **NOUVEAU**, `truth-table` |
| 6. Transmission de mouvement : poulies, engrenages, pignon-crémaillère, vis-écrou (L8618-8620) | Calculer rapport, vitesse, course | `mechanism`, `numeric` |
| 7. Commutation par transistor (L8622-8624) | Bloqué / saturé ; NON et NI | `circuit`, `truth-table` |

**Items-échantillons**

**`base-converter` NOUVEAU — Ch. 2, binaire et Gray (L8600-8601)**
> (1) Écris 13 en binaire sur 4 bits. (2) Convertis ce code en code Gray. (3) Code BCD de 47.
- **Réponse :** (1) `1101` ; (2) `1011` ; (3) `0100 0111`.
- **Feedback :** Gray : on garde le bit de poids fort, puis chaque bit Gray = OU exclusif de deux bits binaires voisins (1, 1⊕1 = 0, 1⊕0 = 1, 0⊕1 = 1). En BCD, chaque chiffre décimal est codé séparément sur 4 bits.

**`karnaugh` NOUVEAU — Ch. 5, simplification (L8615)**
> F(a, b, c) vaut 1 pour les combinaisons 0, 2, 4, 5 et 6. Remplis le tableau de Karnaugh (lignes a, colonnes bc en ordre Gray : 00, 01, 11, 10), entoure les groupements, lis l'équation.
- **Réponse :** Groupement de 4 cases (colonnes bc = 00 et 10) → c̄ ; groupement de 2 cases (a = 1, bc = 00 et 01) → a · b̄. **F = c̄ + a · b̄**.
- **Feedback :** Les colonnes 00 et 10 sont adjacentes (le tableau « se referme » sur ses bords) : c'est ce qui permet le groupement de 4. Toujours chercher les groupements les plus grands, en puissances de 2.

**`mechanism` — Ch. 6, engrenages (L8619)**
> Pignon moteur Z₁ = 20 dents à 1 200 tr/min ; roue Z₂ = 60 dents. Vitesse et sens de la roue ?
- **Réponse :** N₂ = `400 tr/min`, sens inverse du pignon.
- **Feedback :** N₂ / N₁ = Z₁ / Z₂. Deux roues dentées extérieures tournent en sens contraires (un engrenage intérieur garderait le sens).

**`numeric` — Ch. 6, vis-écrou (L8620)**
> Vis de pas 2 mm. Combien de tours pour déplacer l'écrou de 30 mm ?
- **Réponse :** `15 tours`.
- **Feedback :** Un tour de vis déplace l'écrou d'un pas : course = nombre de tours × pas.

**`gate-builder` — Ch. 4, NOR (L8611)**
> Réalise un inverseur (NON a) avec une seule porte NOR à deux entrées.
- **Réponse :** Relier les deux entrées de la NOR à a (ou mettre une entrée à 0).
- **Feedback :** NOR(a, a) = NON(a + a) = ā. Avec une entrée à 1, la sortie resterait toujours à 0.

**`mcq` — Ch. 2, ASCII (L8602)**
> Le code ASCII de « A » est 65. Son écriture binaire sur 7 bits est :
> A. 1000001 — B. 0100001 — C. 1000010 — D. 1100001
- **Réponse :** A.
- **Feedback :** 65 = 64 + 1 → 1000001. D (97) correspond à « a » minuscule : l'écart entre majuscule et minuscule vaut 32.

---

### C4. Technologie — Génie mécanique — 3ème Sciences techniques — L10698-10737

Planification officielle 2020-2021 : 48 h par an, en alternance avec le génie électrique (L10696).

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| A1. Analyse fonctionnelle externe : fonctions de service, cahier des charges (L10700-10704) | Recenser et classer les fonctions de service | `bucket-sort`, `func-diagram`, `case-decision` |
| B1. Définition des éléments : dessin d'ensemble, tolérances, ajustements, cotation fonctionnelle, CAO, désignation des matériaux (L10706-10711) | Lire un ajustement ; décoder une désignation | `numeric`, `match-pairs`, `dimension-chain` |
| B2. Liaisons : schéma cinématique, assemblages, guidages en translation et en rotation, lubrification (L10713-10719) | Identifier la liaison réalisée par une solution | `kinematic`, `mcq` |
| B3. Transmission : poulies-courroies, pignons-chaîne ; vitesses (L10721-10724) | Calculer fréquence et vitesse linéaire | `mechanism`, `numeric` |
| C1-C2. Statique et solide déformable : flexion plane simple (L10726-10732) | Calculer réactions et moment fléchissant | `numeric`, `mcq` |
| C3. Obtention des pièces : perçage, tournage, fraisage, moulage, métrologie (L10734-10737) | Associer une surface à un procédé ; lire un instrument | `match-pairs`, `numeric`, `order-steps` |

**Items-échantillons**

**`numeric` — B1, ajustement (L10708)**
> Ajustement Ø 25 H7/g6. Tolérances : H7 = 0 / +0,021 ; g6 = −0,007 / −0,020 (mm). Calcule Jmax et Jmin, puis nomme le type d'ajustement.
- **Réponse :** Jmax = 0,021 − (−0,020) = `0,041 mm` ; Jmin = 0 − (−0,007) = `0,007 mm` ; ajustement avec jeu (glissant).
- **Feedback :** La lettre majuscule désigne l'alésage, la minuscule l'arbre. Jmin positif → toujours du jeu. Si Jmax était négatif, ce serait un serrage.

**`match-pairs` — B1, désignation des matériaux (L10711)**
> S235 · C45 · EN-GJL-250 · EN AW-2017 ↔ « acier de construction, Re min 235 MPa » · « acier non allié à 0,45 % de carbone » · « fonte à graphite lamellaire, Rm min 250 MPa » · « alliage d'aluminium au cuivre »
- **Réponse :** dans l'ordre des désignations.
- **Feedback :** La désignation se lit dans la nomenclature du dessin d'ensemble. Le chiffre après S est une limite élastique ; après C, c'est la teneur en carbone × 100.

**`kinematic` — B2, guidage en rotation (L10717)**
> Un arbre est guidé dans un bâti par deux roulements à billes avec arrêts axiaux. Quelle liaison est réalisée entre l'arbre et le bâti ? Coche ses mobilités.
- **Réponse :** Liaison pivot : Rx seul (x = axe de l'arbre).
- **Feedback :** Les deux roulements empêchent les rotations Ry, Rz et les translations radiales ; les arrêts axiaux bloquent Tx. Il reste la rotation autour de l'axe.

**`mechanism` — B3, pignons et chaîne (L10722-10723)**
> Pignon moteur Z₁ = 18 dents à 1 000 tr/min ; pignon récepteur Z₂ = 45 dents. (1) N₂ ? (2) Une poulie de diamètre 100 mm montée sur l'arbre récepteur entraîne une courroie : vitesse linéaire de la courroie ?
- **Réponse :** (1) N₂ = `400 tr/min` ; (2) ω₂ = 2π × 400 / 60 ≈ 41,9 rad/s, V = ω₂ × R = 41,9 × 0,05 ≈ `2,09 m/s`.
- **Feedback :** Convertir les tr/min en rad/s (× 2π / 60) et le rayon en mètres avant de multiplier : V = ω · R.

**`numeric` — C2, flexion plane simple (L10732)**
> Poutre de 1 m sur deux appuis, charge F = 2 000 N au milieu. Réactions aux appuis et moment fléchissant maximal ?
- **Réponse :** RA = RB = `1 000 N` ; Mf max = F · L / 4 = `500 N·m` (au milieu).
- **Feedback :** Par symétrie, chaque appui reprend la moitié de la charge. Le moment est maximal sous la charge : RA × 0,5 m = 500 N·m.

**`numeric` — C3, métrologie (L10737)**
> Pied à coulisse au 1/50 : le zéro du vernier a dépassé la graduation 23 mm de la règle, et c'est le 18e trait du vernier qui coïncide avec un trait de la règle. Lecture ?
- **Réponse :** 23 + 18 × 0,02 = `23,36 mm`.
- **Feedback :** Au 1/50, chaque trait du vernier vaut 0,02 mm. On lit d'abord les millimètres entiers avant le zéro du vernier, puis on ajoute la fraction donnée par le trait qui coïncide.

**`bucket-sort` — A1, fonctions de service (L10702)**
> Perceuse sans fil. Range : **Fonction principale**, **Fonction contrainte**. Permettre à l'utilisateur de percer un trou dans un matériau · Respecter les normes de sécurité · S'adapter à la main de l'utilisateur · Résister aux chocs
- **Réponse :** Fonction principale : percer un trou. Fonctions contraintes : normes, adaptation à la main, chocs.
- **Feedback :** La fonction principale exprime le service rendu, la raison d'être du produit. Les fonctions contraintes limitent la liberté du concepteur.

**`match-pairs` — C3, procédés d'usinage (L10735)**
> Tournage · Fraisage · Perçage ↔ « la pièce tourne, l'outil se déplace : surfaces de révolution » · « l'outil tourne, la pièce se déplace : surfaces planes, rainures » · « un foret crée un trou cylindrique »
- **Réponse :** dans l'ordre.
- **Feedback :** La question clé : qui porte le mouvement de coupe (rotation) ? La pièce en tournage, l'outil en fraisage et en perçage.

---

### C5. Technologie — Génie électrique — 3ème Sciences techniques — L10739-10778

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| A1. Numération et codes (L10741-10745) | Coder, décoder, transcoder | `base-converter`, `match-pairs` |
| A2. Logique combinatoire : NAND / NOR, Karnaugh, addition binaire, décodeur BCD / 7 segments (L10747-10752) | Synthèse d'un système combinatoire | `karnaugh`, `truth-table`, `gate-builder` |
| A3. Logique séquentielle : bascules RS, RSH, JK, D, T ; compteurs asynchrones ; GRAFCET (divergences, mise en équation) (L10754-10761) | Prédire la sortie d'une bascule ; structurer un GRAFCET | `chronogram` **NOUVEAU**, `grafcet`, `numeric` |
| A4. Microcontrôleurs PIC : brochage, entrées / sorties, TMR0, algorigrammes (L10763-10768) | Configurer les ports ; lire un algorigramme | `base-converter` (bits de registre), `flowchart`, `fill-code` |
| B1. Moteur pas à pas (L10770-10772) | Angle de pas ; séquence de commande | `numeric`, `order-steps` |
| C1. ALI : inverseur, non inverseur, suiveur (L10774-10776) | Calculer la tension de sortie | `numeric`, `circuit`, `mcq` |

**Items-échantillons**

**`truth-table` — A2, décodeur 7 segments (L10752)**
> Allume les segments (a, b, c, d, e, f, g) pour afficher le chiffre 2.
- **Réponse :** a = 1, b = 1, c = 0, d = 1, e = 1, f = 0, g = 1.
- **Feedback :** Le 2 trace le haut (a), la droite du haut (b), le milieu (g), la gauche du bas (e) et le bas (d). Les segments c et f restent éteints.

**`chronogram` NOUVEAU — A3, bascule D (L10756)**
> Bascule D active sur front montant de H, Q = 0 au départ. Aux quatre fronts montants successifs, D vaut 1, 0, 0, 1. Dessine Q.
- **Réponse :** Q passe à 1 au 1er front, à 0 au 2e, reste à 0 au 3e, repasse à 1 au 4e ; Q garde sa valeur entre deux fronts.
- **Feedback :** Une bascule D recopie D *seulement* à l'instant du front actif. Les changements de D entre deux fronts n'ont aucun effet sur Q.

**`numeric` — A3, compteur asynchrone (L10757)**
> Compteur asynchrone modulo 10 (0 à 9). Nombre de bascules ? Combinaison qui déclenche la remise à zéro ?
- **Réponse :** `4` bascules ; RAZ à 1010 (dix), détectée par Q₃ · Q₁.
- **Feedback :** 3 bascules ne comptent que jusqu'à 7 (2³ = 8 états) ; il en faut 4 (16 états). Dès que le compteur atteint 10, la RAZ le ramène à 0 : l'état 10 n'existe qu'un instant.

**`grafcet` — A3, divergence (L10760)**
> Après l'étape 3, deux séquences doivent se dérouler **en même temps**, puis se rejoindre avant l'étape 10. Quelle structure ?
> A. Divergence et convergence en OU — B. Divergence et convergence en ET — C. Saut d'étapes — D. Reprise de séquence
- **Réponse :** B.
- **Feedback :** Le ET (double trait horizontal) active plusieurs séquences simultanées ; la convergence en ET attend qu'elles soient *toutes* finies. Le OU choisit une seule séquence parmi plusieurs.

**`base-converter` — A4, configuration d'un port (L10765)**
> PIC : RB0 et RB1 en sorties, RB2 à RB7 en entrées. Bascule les bits de TRISB (1 = entrée, 0 = sortie) et lis la valeur hexadécimale.
- **Réponse :** TRISB = 1111 1100₂ = `0xFC`.
- **Feedback :** Moyen mnémotechnique : 1 comme « Input », 0 comme « Output ». Le bit 0 (RB0) est à droite.

**`numeric` — C1, ALI inverseur et non inverseur (L10776)**
> R₁ = 10 kΩ, R₂ = 47 kΩ, Ve = 0,5 V. (1) Vs du montage inverseur ? (2) Vs du montage non inverseur ?
- **Réponse :** (1) Vs = −(R₂ / R₁) · Ve = `−2,35 V` ; (2) Vs = (1 + R₂ / R₁) · Ve = `2,85 V`.
- **Feedback :** Le signe moins traduit l'opposition de phase du montage inverseur. Le non-inverseur a toujours une amplification supérieure à 1 ; le suiveur en est le cas R₂ = 0 (Vs = Ve).

**`numeric` — B1, moteur pas à pas (L10771)**
> Un moteur pas à pas fait 48 pas par tour. Angle d'un pas ?
- **Réponse :** `7,5°`.
- **Feedback :** 360° / 48 = 7,5°. Pour tourner d'un demi-tour, le microcontrôleur envoie 24 impulsions.

**`base-converter` — A2, addition binaire (L10751)**
> Pose et calcule 1011 + 0110.
- **Réponse :** `10001` (11 + 6 = 17).
- **Feedback :** 1 + 1 = 10 : on écrit 0 et on retient 1. Le résultat a un bit de plus : c'est la retenue sortante, qu'un additionneur 4 bits doit fournir sur une sortie à part.

---

### C6. Technologie — Génie mécanique — Bac Sciences techniques — L13356-13461

Nouveau programme par compétences, manuels CNP 2023, premier Bac en 2024 (L13358). Contenus évalués au Bac 2025 listés en L13452.

| Thème | Compétences | Types d'exercices |
|---|---|---|
| 1. Analyse fonctionnelle interne : chaînes d'information et d'énergie, diagramme FAST (L13368-13378) | Décomposer en chaînes ; relier fonction technique et solution | `func-diagram`, `bucket-sort`, `match-pairs` |
| 2. Communication technique : dessin d'ensemble, graphe de montage, cotation fonctionnelle, coupes particulières, CAO (L13381-13395) | Tracer une chaîne de cotes et calculer une cote | `dimension-chain`, `order-steps`, `projection` |
| 3. Assemblages : schéma cinématique, assemblages démontables, roulements à contact oblique (montages en O et en X) (L13397-13404) | Concevoir et justifier un montage | `kinematic`, `case-decision`, `mcq` |
| 4. Transmission de puissance : embrayages, freins, boîte de vitesses, trains épicycloïdaux (Willis), engrenages, vis-écrou, cames, bielle-manivelle, moteur 4 temps (L13406-13424) | Calculer couple, vitesse, rapport ; décrire un fonctionnement | `mechanism`, `numeric`, `order-steps` |
| 5. Solide déformable : torsion (résistance, rigidité), flexion, sollicitations composées (L13426-13431) | Dimensionner un arbre | `numeric`, `mcq` |
| 6. Obtention des pièces : cotes de fabrication, code ISO, impression 3D, métrologie, plasturgie (L13434-13450) | Décoder un document de fabrication ; programmer simplement | `fill-code`, `match-pairs`, `order-steps` |

**Items-échantillons**

**`bucket-sort` — Thème 1, chaînes fonctionnelles (L13372-13373)**
> Perceuse automatisée. Glisse chaque composant sur sa fonction : **Alimenter**, **Distribuer**, **Convertir**, **Transmettre**, **Acquérir**, **Traiter**, **Communiquer**. Réseau 230 V et disjoncteur · Contacteur · Moteur électrique · Poulies et courroie · Capteur de fin de course · Microcontrôleur · Voyant lumineux
- **Réponse :** dans l'ordre des fonctions citées.
- **Feedback :** Chaîne d'énergie : Alimenter → Distribuer → Convertir → Transmettre. Chaîne d'information : Acquérir → Traiter → Communiquer. Le contacteur distribue l'énergie sur *ordre* de la chaîne d'information : c'est le point de jonction des deux chaînes.

**`mechanism` — Thème 4, train épicycloïdal (L13415)**
> Train épicycloïdal plan : planétaire 1 (Z₁ = 20) en entrée à 1 500 tr/min, couronne 3 (Z₃ = 80) **fixe**, porte-satellites PS en sortie. Fréquence de rotation de PS ?
- **Réponse :** Willis : (N₁ − N_PS) / (N₃ − N_PS) = −Z₃ / Z₁ = −4 ; avec N₃ = 0 : N₁ = 5 N_PS → N_PS = `300 tr/min`, même sens que le planétaire.
- **Feedback :** La formule de Willis s'écrit dans le repère du porte-satellites. Rapport −Z₃/Z₁ : signe moins car, PS immobilisé, planétaire et couronne tourneraient en sens contraires. Erreur classique : oublier de soustraire N_PS.

**`numeric` — Thème 5, torsion (L13428)**
> Arbre plein de diamètre d = 20 mm, couple C = 50 N·m, résistance pratique au glissement Rpg = 40 MPa. τmax ? L'arbre résiste-t-il ?
- **Réponse :** τmax = 16 C / (π d³) = 16 × 50 000 / (π × 8 000) ≈ `31,8 MPa` ≤ 40 MPa → il résiste.
- **Feedback :** Passer le couple en N·mm (50 N·m = 50 000 N·mm) pour obtenir des MPa. La contrainte tangentielle est maximale sur la surface extérieure de l'arbre.

**`numeric` — Thème 4, embrayage à friction (L13412)**
> Embrayage à disque : 2 surfaces de friction, f = 0,3, effort presseur F = 1 000 N, rayon moyen 80 mm. Couple transmissible ?
- **Réponse :** C = n · f · F · Rmoy = 2 × 0,3 × 1 000 × 0,08 = `48 N·m`.
- **Feedback :** Un disque pris entre volant et plateau offre 2 surfaces de friction. Au-delà de 48 N·m, l'embrayage patine : il protège aussi la transmission.

**`dimension-chain` — Thème 2, cote fonctionnelle (L13391)**
> Condition J = a₁ − a₂ − a₃ avec a₁ = 50 ± 0,1, a₂ = 30 ± 0,05 et a₃ = 19 ± 0,05. Jmax et Jmin ?
- **Réponse :** Jmax = 50,1 − 29,95 − 18,95 = `1,2 mm` ; Jmin = 49,9 − 30,05 − 19,05 = `0,8 mm`.
- **Feedback :** Pour Jmax : cotes « positives » au maximum, cotes « négatives » au minimum ; l'inverse pour Jmin. IT(J) = somme des IT des cotes de la chaîne (0,2 + 0,1 + 0,1 = 0,4).

**`mcq` — Thème 3, montage de roulements (L13403)**
> Arbre tournant, charge de direction fixe. Quelles bagues des roulements doivent être montées serrées ?
> A. Les bagues extérieures, dans l'alésage — B. Les bagues intérieures, sur l'arbre — C. Toutes les bagues — D. Aucune
- **Réponse :** B.
- **Feedback :** Règle : la bague qui tourne par rapport à la direction de la charge est montée serrée. Ici, c'est la bague intérieure, entraînée par l'arbre. Une bague tournante montée libre « roulerait » sur sa portée et l'userait.

**`fill-code` — Thème 6, code ISO (L13445)**
> Complète le programme de tournage : dégagement rapide de l'outil vers X50 Z5.
> `___ X50 Z5`
- **Réponse :** `G00`.
- **Feedback :** G00 = déplacement rapide hors matière ; G01 = interpolation linéaire en travail (avec une avance F). Un G00 dans la matière casse l'outil.

**`match-pairs` — Thème 6, plasturgie (L13449)**
> Injection · Extrusion-gonflage · Injection-soufflage · Thermoformage · Rotomoulage ↔ coque de télécommande · film et sacs plastiques · bouteille en PET · barquette alimentaire · grande cuve ou kayak
- **Réponse :** dans l'ordre.
- **Feedback :** Les procédés « soufflage » donnent des corps creux à paroi mince ; le rotomoulage, de grands corps creux ; l'extrusion-gonflage, des films ; le thermoformage met en forme une plaque chauffée.

**`order-steps` — Thème 4, moteur 4 temps (L13423)**
> Ordonne les temps du moteur à allumage commandé : Compression · Échappement · Admission · Combustion-détente
- **Réponse :** Admission → Compression → Combustion-détente → Échappement.
- **Feedback :** Un cycle = 2 tours de vilebrequin. Seule la combustion-détente fournit du travail ; l'étincelle de la bougie se produit en fin de compression.

---

### C7. Technologie — Génie électrique — Bac Sciences techniques — L13463-13520 *(sommaire du manuel 2023 non consulté ; contenu reconstitué à partir du sujet 2025, à vérifier)*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| 1. Arithmétique binaire, comparateurs, UAL *(à vérifier)* (L13472-13475) | Complément à 2 ; comparer deux mots | `base-converter`, `truth-table` |
| 2. Compteurs synchrones / asynchrones, circuits intégrés, modulo *(à vérifier)* (L13477-13480) | Câbler RAZ / LOAD pour un modulo | `numeric`, `chronogram` |
| 3. GRAFCET de coordination et de tâches, API (L13482-13484) | Structurer une commande hiérarchisée | `grafcet`, `mcq` |
| 4. Microcontrôleur PIC 16F876A en MikroC : TRIS, CAN, interruptions, LCD (L13486-13493) | Compléter un programme ; convertir une mesure | `fill-code`, `numeric`, `trace` |
| 5. ALI : soustracteur, comparateurs à un ou deux seuils ; capteur PT100 (L13495-13498) | Calculer seuils et tensions | `numeric`, `circuit`, `chronogram` |
| 6. Machines électriques : moteur CC, triphasé, moteur asynchrone (glissement, plaque, bilan, démarrage étoile-triangle) (L13500-13508) | Lire une plaque ; choisir un couplage ; faire un bilan de puissance | `numeric`, `case-decision`, `circuit` |

**Items-échantillons**

**`base-converter` — Ch. 1, complément à 2 (L13473)**
> Code −5 en complément à 2 sur 8 bits.
- **Réponse :** `11111011`.
- **Feedback :** +5 = 00000101 → on inverse tous les bits (11111010) → on ajoute 1 → 11111011. Vérification : 11111011 + 00000101 = 1 00000000 ; sur 8 bits, il reste 0.

**`numeric` — Ch. 6, moteur asynchrone (L13504-13506)**
> Réseau 50 Hz, moteur à 2 paires de pôles tournant à 1 440 tr/min. U = 400 V, I = 10 A, cos φ = 0,85, puissance utile 5 kW. (1) Glissement ? (2) Puissance absorbée ? (3) Rendement ?
- **Réponse :** (1) ns = 60 f / p = 1 500 tr/min → g = (1 500 − 1 440) / 1 500 = `4 %` ; (2) Pa = √3 · U · I · cos φ ≈ `5 889 W` ; (3) η = 5 000 / 5 889 ≈ `84,9 %`.
- **Feedback :** Le rotor tourne toujours un peu moins vite que le champ tournant : sans glissement, pas de courant induit, donc pas de couple. En triphasé, √3 apparaît parce que U est une tension composée.

**`case-decision` — Ch. 6, couplage et démarrage (L13502, L13507)**
> Plaque signalétique : 400 V / 690 V. Réseau : 230 V / 400 V. (1) Couplage en marche normale ? (2) Le démarrage étoile-triangle est-il possible ?
- **Réponse :** (1) Triangle ; (2) Oui.
- **Feedback :** Chaque enroulement supporte la plus petite tension de la plaque (400 V). En triangle, il reçoit la tension composée du réseau, 400 V : c'est le bon couplage. On peut donc démarrer en étoile (chaque enroulement sous 230 V), ce qui divise le courant et le couple de démarrage par 3.

**`numeric` — Ch. 5, PT100 (L13498)**
> PT100 : R₀ = 100 Ω, K = 0,00385 °C⁻¹. Résistance à 50 °C ?
- **Réponse :** ΔR = K · R₀ · T = 0,00385 × 100 × 50 = 19,25 Ω → R = `119,25 Ω`.
- **Feedback :** La résistance augmente linéairement avec la température : c'est ce qui permet de transformer une température en tension dans la chaîne de mesure.

**`numeric` — Ch. 5, comparateur à deux seuils (L13497)**
> Comparateur inverseur à deux seuils : la sortie (±Vsat = ±12 V) est ramenée sur l'entrée non inverseuse par un diviseur R₂ (de la sortie vers E+) et R₁ (de E+ vers la masse), avec R₁ = 10 kΩ et R₂ = 20 kΩ. Calcule les seuils de basculement.
- **Réponse :** V± = ±Vsat · R₁ / (R₁ + R₂) = ±12 × 10 / 30 → V_H = `+4 V`, V_B = `−4 V`.
- **Feedback :** Le seuil dépend de l'état de la sortie, d'où deux seuils : c'est l'hystérésis, qui évite les basculements parasites quand l'entrée est bruitée.

**`fill-code` — Ch. 4, MikroC (L13488-13491)**
> ```c
> void main() {
>   TRISB = ___;        // RB0 à RB3 en sorties, RB4 à RB7 en entrées
>   PORTB = 0;
>   Lcd_Init();
>   while (1) {
>     N = ADC_Read(0);
>     ...
>   }
> }
> ```
- **Réponse :** `0xF0`.
- **Feedback :** 1 = entrée, 0 = sortie : 1111 0000. RB4 à RB7 sont les broches qui peuvent déclencher l'interruption « changement d'état » du port B : il est logique de les garder en entrées.

**`numeric` — Ch. 4, conversion analogique-numérique (L13489)**
> CAN 10 bits, Vref = 5 V. ADC_Read renvoie N = 512. Tension mesurée ?
- **Réponse :** U = N × 5 / 1 023 ≈ `2,50 V`.
- **Feedback :** 10 bits = 1 024 valeurs (0 à 1 023). Un quantum vaut environ 4,9 mV.

**`mcq` — Ch. 3, GRAFCET de coordination (L13483)**
> L'étape 11 du GRAFCET de coordination lance la tâche T1. La tâche signale sa fin par son étape finale X24. Quelle réceptivité suit l'étape 11 dans le GRAFCET de coordination ?
> A. dcy — B. X24 — C. X11 — D. 1 (toujours vraie)
- **Réponse :** B.
- **Feedback :** Les GRAFCET hiérarchisés se synchronisent par les variables d'étape : la coordination attend que la tâche ait atteint son étape finale avant de continuer.

---

## D. Économie

Les trois niveaux s'enchaînent : agents et circuit (2ème), facteurs de production, répartition et marché (3ème), microéconomie formalisée et macroéconomie (Bac, nouveau programme 2022). Les calculs de taux et de propensions sont le cœur des épreuves : l'archétype `numeric` avec feedback de méthode y domine, et `econ-graph` rend visibles les déplacements de courbes.

### D1. Économie — 2ème Économie et services — L9086-9183

Programme officiel de 2005, toujours suivi par le manuel CNP 229261 (L9088-9091). Une structure alternative observée sur Tadris (coût d'opportunité, droite de budget, courbe des possibilités de production, PIB, solde commercial) est signalée *à vérifier* (L9154-9175) : elle est couverte ici par des items marqués « structure B ».

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| I.1 Les besoins (L9094-9096) | Caractériser et classer les besoins | `bucket-sort`, `flashcards`, `swipe-tf` |
| I.2 Les biens (L9098-9100) | Bien libre / économique ; classer selon nature, durée, appropriation | `bucket-sort`, `swipe-tf` |
| I.3 Les revenus (L9102-9106) | Revenus primaires et de transfert ; revenu nominal et réel | `bucket-sort`, `numeric` |
| I.4 La consommation (L9108-9112) | Propensions moyenne et marginale ; coefficients budgétaires | `numeric`, `mcq` |
| I.5 L'épargne (L9114-9116) | E = R − C ; propensions à épargner ; motifs | `numeric`, `match-pairs` |
| II.1-3 Production, facteurs, investissement, combinaison, VA (L9119-9131) | Classer secteurs et investissements ; calculer la VA | `bucket-sort`, `numeric`, `case-decision` |
| III.1-3 État, banques, extérieur (L9134-9144) | Rôles de l'État, des banques, de la Banque centrale ; échanges extérieurs | `match-pairs`, `mcq` |
| Circuit économique (L9146-9148) | Flux réels et monétaires entre agents | `circuit-flow` **NOUVEAU**, `mcq` |
| Structure B : choix du consommateur, droite de budget (L9162) | Tracer et déplacer une droite de budget | `econ-graph`, `numeric` |

**Items-échantillons**

**`bucket-sort` — I.1, les besoins (L9095-9096)**
> Range chaque besoin : **Individuel primaire**, **Individuel secondaire**, **Collectif**. Se nourrir · Éclairage public · Voyage touristique · Sécurité nationale · Se soigner · Smartphone dernier modèle
- **Réponse :** Individuel primaire : se nourrir, se soigner. Individuel secondaire : voyage, smartphone dernier modèle. Collectif : éclairage public, sécurité nationale.
- **Feedback :** Un besoin primaire conditionne la survie ; un besoin secondaire améliore le confort. Un besoin collectif est ressenti par la société et satisfait en commun, souvent par l'État.

**`numeric` — I.4-I.5, propensions (L9110, L9115)**
> Le revenu d'un ménage passe de 1 000 à 1 200 DT par mois, sa consommation de 800 à 920 DT. Calcule la propension moyenne à consommer en fin de période, la propension marginale à consommer et la propension marginale à épargner.
- **Réponse :** PMC = 920 / 1 200 ≈ `0,77` ; PmC = ΔC / ΔR = 120 / 200 = `0,6` ; PmE = 1 − 0,6 = `0,4`.
- **Feedback :** La propension moyenne compare des niveaux (C / R) ; la marginale compare des variations (ΔC / ΔR). PmC + PmE = 1, car chaque dinar supplémentaire est soit consommé, soit épargné.

**`numeric` — I.3, revenu réel (L9105-9106)**
> Le revenu nominal augmente de 8 % et les prix de 6 %. Variation du pouvoir d'achat, en % à 0,01 près ?
- **Réponse :** 1,08 / 1,06 − 1 ≈ `+1,89 %`.
- **Feedback :** On divise les coefficients multiplicateurs. Le raccourci « 8 − 6 = 2 % » n'est qu'une approximation, valable pour des petits taux.

**`numeric` — II.3, valeur ajoutée (L9131)**
> Une boulangerie vend pour 50 000 DT de pain dans l'année ; elle a acheté pour 30 000 DT de farine, d'énergie et d'emballages. Valeur ajoutée ?
- **Réponse :** `20 000 DT`.
- **Feedback :** VA = production − consommations intermédiaires. Le four n'est pas une consommation intermédiaire : il n'est pas détruit en un cycle, c'est du capital fixe.

**`bucket-sort` — II.1, secteurs d'activité (L9121)**
> Range : **Primaire**, **Secondaire**, **Tertiaire**. Oléiculture · Cimenterie · Banque · Pêche · Hôtel · Usine textile
- **Réponse :** Primaire : oléiculture, pêche. Secondaire : cimenterie, usine textile. Tertiaire : banque, hôtel.
- **Feedback :** Primaire : exploiter les ressources naturelles. Secondaire : les transformer. Tertiaire : rendre des services.

**`circuit-flow` NOUVEAU — Circuit économique (L9147-9148)**
> Trace les flux entre Ménages, Entreprises, État et Banques, puis colore chacun : **réel** (bleu) ou **monétaire** (vert). Travail · Salaires · Biens et services · Dépenses de consommation · Épargne · Revenus de transfert
- **Réponse :** Travail : ménages → entreprises (réel). Salaires : entreprises → ménages (monétaire). Biens et services : entreprises → ménages (réel). Consommation : ménages → entreprises (monétaire). Épargne : ménages → banques (monétaire). Revenus de transfert : État → ménages (monétaire).
- **Feedback :** À chaque flux réel correspond un flux monétaire de sens opposé. Les revenus de transfert, eux, n'ont pas de contrepartie directe : c'est ce qui les distingue des revenus primaires.

**`econ-graph` — Structure B, droite de budget (L9162)** *(à vérifier)*
> Budget R = 60 DT, prix Px = 3 DT, Py = 6 DT. Place les deux extrémités de la droite de budget, puis fais baisser Px à 2 DT avec le curseur.
- **Réponse :** Extrémités (x = 20 ; y = 0) et (x = 0 ; y = 10). Après la baisse : (30 ; 0) et (0 ; 10) ; la droite pivote autour du point sur l'axe des y.
- **Feedback :** Si tout le budget va au bien X, on en achète R / Px. Une baisse de Px ne change pas ce qu'on peut acheter de Y seul : la droite pivote, elle ne se déplace pas parallèlement (ce serait l'effet d'une variation du revenu).

**`swipe-tf` — I.2, les biens (L9099)**
> « L'air que nous respirons est un bien économique. »
- **Réponse :** Faux.
- **Feedback :** L'air est un bien libre : abondant, gratuit, sans travail humain pour l'obtenir. L'air comprimé d'une bouteille de plongée, lui, est un bien économique.

**`match-pairs` — III.2, Banque centrale (L9140)**
> Banque d'émission · Banque de l'État · Banque des banques ↔ « émet les billets et les pièces » · « tient les comptes du Trésor public » · « prête aux banques commerciales et les contrôle »
- **Réponse :** dans l'ordre.
- **Feedback :** En Tunisie, ces trois rôles reviennent à la Banque centrale de Tunisie (BCT).

---

### D2. Économie — 3ème Économie et gestion — L11542-11621

Programme officiel allégé 2020-2021, 42 h (L11544). Les chapitres de la Partie II au-delà de la redistribution ne sont pas confirmés (L11598-11599).

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| I.1 Production et mesure : VA, PIB courant / constant, limites du PIB (L11548-11554) | Calculer et déflater un PIB ; critiquer l'indicateur | `numeric`, `bucket-sort` |
| I.2 Facteur travail : population active, taux, OST, nouvelles organisations, productivité (L11556-11570) | Calculer taux et productivités ; reconnaître une organisation | `numeric`, `case-decision`, `match-pairs` |
| I.3 Facteur capital : coefficient de capital, productivité du capital (L11572-11576) | Calculer et interpréter | `numeric`, `mcq` |
| II.1 Répartition primaire (L11580-11587) | Classer revenus du travail / du capital | `bucket-sort`, `swipe-tf` |
| II.2 Redistribution : objectifs, formes, revenu disponible (L11589-11596) | Horizontale / verticale ; calcul du revenu disponible | `bucket-sort`, `numeric` |
| III.1 Marché : demande, offre, courbes (L11603-11606) | Distinguer déplacement *sur* et *de* la courbe | `econ-graph`, `mcq` |
| III.2 Structures de marché : CPP, monopole, oligopole, concurrence monopolistique (L11608-11612) | Équilibre graphique ; reconnaître une structure | `econ-graph`, `match-pairs`, `case-decision` |

**Items-échantillons**

**`numeric` — I.2, taux (L11558)** *(données fictives)*
> Population en âge de travailler : 8 500 000 ; population active : 4 000 000, dont 640 000 chômeurs. Taux de chômage et taux d'activité ?
- **Réponse :** Chômage = 640 000 / 4 000 000 = `16 %` ; activité = 4 000 000 / 8 500 000 ≈ `47,1 %`.
- **Feedback :** Le taux de chômage se calcule sur la population **active**, pas sur la population totale. Erreur fréquente : diviser les chômeurs par 8 500 000.

**`numeric` — I.1, PIB à prix constants (L11551)**
> PIB 2023 à prix courants : 150 milliards de DT ; indice des prix 120 (base 100 en 2015). PIB 2023 à prix constants de 2015 ?
- **Réponse :** 150 / 1,20 = `125 milliards de DT`.
- **Feedback :** Déflater, c'est retirer l'effet de la hausse des prix pour ne garder que l'évolution des quantités produites.

**`econ-graph` — III.2, équilibre de CPP (L11609)**
> Qd = 100 − 2P et Qo = 20 + 2P. (1) Fais glisser le prix jusqu'à l'équilibre. (2) Au prix de 25 DT, que se passe-t-il ?
- **Réponse :** (1) P* = `20 DT`, Q* = `60`. (2) Qo = 70 > Qd = 50 : excédent d'offre de 20 unités, le prix tend à baisser.
- **Feedback :** À l'équilibre, les quantités offertes et demandées sont égales : 100 − 2P = 20 + 2P. Au-dessus de P*, les vendeurs veulent vendre plus que les acheteurs ne veulent acheter.

**`mcq` — III.1, déplacement de courbe (L11605)**
> Le prix des dattes baisse et les ménages en achètent davantage. Sur le graphique :
> A. la courbe de demande se déplace vers la droite — B. on se déplace le long de la courbe de demande — C. la courbe d'offre se déplace vers la gauche — D. rien ne change
- **Réponse :** B.
- **Feedback :** Une variation du prix du bien lui-même fait glisser le point le long de la courbe. La courbe entière ne se déplace que si un autre déterminant change (revenu, goûts, prix d'un autre bien).

**`match-pairs` — III.2, structures de marché (L11609-11612)**
> CPP · Monopole · Oligopole · Concurrence monopolistique ↔ « nombreux vendeurs, produit homogène, transparence » · « un seul vendeur face à de nombreux acheteurs » · « quelques grands vendeurs (opérateurs de téléphonie) » · « nombreux vendeurs de produits différenciés par leur marque »
- **Réponse :** dans l'ordre.
- **Feedback :** En oligopole, chaque firme surveille les autres : elles s'entendent ou se livrent une rivalité. En concurrence monopolistique, la marque donne un petit pouvoir de fixer le prix.

**`numeric` — I.2, productivité du travail (L11569)**
> 20 ouvriers travaillent 8 h et produisent 4 800 pièces dans la journée. Productivité par travailleur et par heure de travail ?
- **Réponse :** `240 pièces` par travailleur ; 4 800 / 160 = `30 pièces par heure`.
- **Feedback :** La productivité horaire divise par le nombre total d'heures (20 × 8 = 160). Elle permet de comparer des équipes dont la durée de travail diffère.

**`numeric` — I.3, coefficient de capital (L11575)**
> Capital fixe : 600 000 DT ; production : 200 000 DT. Coefficient de capital ?
- **Réponse :** `3`.
- **Feedback :** Il faut 3 DT de capital pour produire 1 DT : c'est l'inverse de la productivité du capital (1/3).

**`bucket-sort` — II.2, redistribution (L11594-11595)**
> Range : **Horizontale**, **Verticale**. Assurance maladie (des bien-portants vers les malades) · Impôt progressif sur le revenu · Allocations familiales · Bourses d'études sous condition de revenu
- **Réponse :** Horizontale : assurance maladie, allocations familiales. Verticale : impôt progressif, bourses sous condition de revenu.
- **Feedback :** La redistribution verticale réduit les inégalités de revenu (des plus aisés vers les plus modestes). L'horizontale couvre des risques (maladie, charges de famille) quel que soit le revenu.

**`case-decision` — I.2, organisation du travail (L11565-11566)**
> Une usine de câblage automobile constate un absentéisme élevé sur des postes très répétitifs. Quelle mesure relève des nouvelles formes d'organisation du travail ?
> A. Chronométrer chaque geste pour fixer un temps standard — B. Faire tourner les ouvriers sur plusieurs postes — C. Allonger la chaîne de montage — D. Payer uniquement à la pièce
- **Réponse :** B.
- **Feedback :** La rotation des postes réduit la monotonie, comme l'élargissement et l'enrichissement des tâches. A et C sont dans la logique de l'OST de Taylor et Ford, qui a justement produit cette lassitude.

---

### D3. Économie — Bac Économie et gestion (nouveau programme, depuis 2022-2023) — L14140-14190

Compétences C1 à C5, 123 h ; utilité Cobb-Douglas avec α + β = 1 ; pas d'effets revenu / substitution ni de variation simultanée de deux paramètres (L14142-14153).

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| 1. Comportement du consommateur : utilité, courbes d'indifférence, TMS, contrainte budgétaire (L14146-14149) | Calculer un TMS ; tracer une droite de budget | `numeric`, `econ-graph` |
| 2. Choix du consommateur : équilibre, effets d'une variation de revenu ou de prix, choix sociaux et écologiques (L14150-14153) | Trouver l'équilibre ; déplacer la droite | `econ-graph`, `numeric`, `case-decision` |
| 3. Comportement du producteur : isoquants, productivités marginales, TMST, isocoût (L14156-14158) | Calculer un TMST ; tracer un isocoût | `numeric`, `econ-graph` |
| 4. Choix du producteur : équilibre, demande de facteurs, RSE (L14160-14163) | Combinaison optimale ; actions RSE | `numeric`, `case-decision`, `bucket-sort` |
| 5. Croissance : PIB nominal / réel, déflateur, TCAM, cycle, sources, PGF (L14166-14168) | Calculer taux et indices ; croissance intensive / extensive | `numeric`, `mcq`, `match-pairs` |
| 6. Développement durable : IDH, piliers, économie verte, circulaire, ESS (L14170-14174) | Classer des actions ; critiquer le PIB | `bucket-sort`, `match-pairs`, `case-decision` |
| 7. Inflation : définitions, taux, IPC, mesures (L14177-14179) | Calculer un taux d'inflation ; distinguer désinflation et déflation | `numeric`, `swipe-tf`, `mcq` |
| 8. Chômage : types, taux, mesures (L14181-14184) | Calculer des taux ; associer une mesure à un type de chômage | `numeric`, `match-pairs` |

**Items-échantillons**

**`numeric` — Ch. 2, équilibre du consommateur (L14151)**
> U(x, y) = x^(1/2) · y^(1/2), revenu R = 120 DT, Px = 2 DT, Py = 4 DT. Calcule x*, y* et U*.
- **Réponse :** UmX / UmY = y / x = Px / Py = 1/2 → x = 2y ; 2x + 4y = 120 → y* = `15`, x* = `30` ; U* = √450 ≈ `21,21`.
- **Feedback :** Deux équations : la condition d'équilibre (TMS = rapport des prix) et la contrainte budgétaire. Vérifie toujours que le panier épuise le budget : 2 × 30 + 4 × 15 = 120.

**`econ-graph` — Ch. 2, variation d'un prix (L14152)**
> Même consommateur. Avec le curseur, fais passer Px de 2 à 3 DT. Nouvel équilibre ?
- **Réponse :** x* = `20`, y* = `15` (inchangé).
- **Feedback :** Avec α = β = 1/2, la moitié du budget va à chaque bien : x* = 0,5 × 120 / Px. Quand Px monte, seul x* baisse ; deux points (Px, x*) dessinent la courbe de demande du bien X.

**`numeric` — Ch. 1, TMS à partir d'un tableau (L14148)**
> Sur une même courbe d'indifférence, le consommateur passe de (x = 2 ; y = 12) à (x = 3 ; y = 8). TMS X/Y ?
- **Réponse :** |Δy / Δx| = 4 / 1 = `4`.
- **Feedback :** Le consommateur accepte de céder 4 unités de Y pour une unité de X supplémentaire, sans changer sa satisfaction. Le TMS décroît le long de la courbe.

**`numeric` — Ch. 4, équilibre du producteur (L14161)**
> Q(L, K) = L^(1/2) · K^(1/2), w = 10 DT, r = 40 DT, coût total CT = 400 DT. Calcule L*, K* et Q*.
- **Réponse :** TMST = K / L = w / r = 1/4 → L = 4K ; 10 L + 40 K = 400 → K* = `5`, L* = `20` ; Q* = √100 = `10`.
- **Feedback :** Même méthode que pour le consommateur : condition de tangence (TMST = w / r) puis contrainte d'isocoût. Le facteur le moins cher (le travail) est utilisé en plus grande quantité.

**`numeric` — Ch. 5, TCAM et coefficient multiplicateur (L14167)**
> Le PIB réel passe de l'indice 100 à l'indice 121 en 2 ans. Coefficient multiplicateur et taux de croissance annuel moyen ?
- **Réponse :** CM = `1,21` ; TCAM = 1,21^(1/2) − 1 = `10 %`.
- **Feedback :** Le TCAM n'est pas 21 / 2 = 10,5 % : les taux se composent, ils ne s'additionnent pas. On prend la racine n-ième du coefficient multiplicateur.

**`numeric` — Ch. 5, déflateur (L14167)**
> PIB nominal : 132 ; PIB réel : 120 (en milliards). Déflateur du PIB ?
- **Réponse :** 132 / 120 × 100 = `110`.
- **Feedback :** Le déflateur mesure la hausse des prix contenue dans le PIB : ici, +10 % par rapport à l'année de base.

**`numeric` — Ch. 7, taux d'inflation (L14178)**
> L'IPC passe de 125 à 131,25 en un an. Taux d'inflation ?
- **Réponse :** `5 %`.
- **Feedback :** Taux = (131,25 − 125) / 125. Ne confonds pas l'IPC (un indice, ici 131,25) avec le taux d'inflation (une variation, ici 5 %).

**`swipe-tf` — Ch. 7, désinflation (L14178)**
> « L'inflation passe de 7 % à 4 % : les prix baissent, c'est une déflation. »
- **Réponse :** Faux.
- **Feedback :** Les prix montent toujours, mais moins vite : c'est une désinflation. La déflation, c'est un taux d'inflation négatif.

**`case-decision` — Ch. 4, RSE (L14162)**
> Une usine textile du Sahel veut s'engager dans la RSE. Choisis les deux actions qui en relèvent :
> A. Traiter ses eaux de teinture avant rejet — B. Réduire la qualité des tissus pour baisser les coûts — C. Former ses ouvrières et améliorer la sécurité des ateliers — D. Augmenter les heures supplémentaires non déclarées
- **Réponse :** A et C.
- **Feedback :** La RSE intègre volontairement des préoccupations environnementales (A) et sociales (C) au-delà des obligations légales. Elle profite aussi à l'entreprise : image, fidélité des salariés, accès à certains clients.

**`match-pairs` — Ch. 6, nouvelles économies (L14174)**
> Économie circulaire · Économie sociale et solidaire · Économie verte ↔ « réparer, réemployer, recycler les produits » · « coopératives et associations qui placent l'humain avant le profit » · « activités qui réduisent les émissions, comme les énergies renouvelables »
- **Réponse :** dans l'ordre.
- **Feedback :** L'économie circulaire s'oppose au modèle linéaire « extraire, fabriquer, jeter ». L'ESS se définit par son mode de gouvernance, pas par son secteur.

---

## E. Gestion

Langue : français. La gestion est la matière de *documents* (facture, fiche de stock, bulletin de paie, bilan, budget de trésorerie) et de *décisions* (choisir un fournisseur, faire ou faire faire, investir). Deux archétypes dominent : `doc-table` (NOUVEAU) et `case-decision`, avec `journal-entry` pour la partie double.

**Note sur les comptes :** les items ci-dessous nomment les comptes en clair. Le composant `journal-entry` devra charger la nomenclature exacte (intitulés et numéros) du système comptable tunisien utilisé dans les manuels CNP : elle n'est pas dans la source.

### E1. Gestion — 2ème Économie et services — L9185-9255

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| I. Introduction : planifier, organiser, diriger, contrôler ; comptabilité (emplois / ressources, partie double, journal) ; coût d'opportunité (L9189-9198) | Reconnaître une fonction de gestion ; enregistrer un flux | `match-pairs`, `journal-entry`, `case-decision` |
| II. L'entreprise : classification, fonctions, partenaires, information, décision (L9200-9208) | Classer une entreprise ; associer tâche et fonction | `bucket-sort`, `match-pairs` |
| III. Décisions d'achat : comparaison d'offres, bon de commande, réception, fiche de stocks, facture (L9210-9215) | Choisir un fournisseur ; calculer une facture | `doc-table` **NOUVEAU**, `case-decision`, `order-steps` |
| IV. Décisions de production : processus, faire ou faire faire, coût de revient, résultat (L9217-9228) | Calculer coûts et résultat | `numeric`, `doc-table`, `case-decision` |
| V. Décisions liées au personnel : recrutement, rémunération, bulletin de paie (L9230-9236) | Établir un bulletin de paie simple | `doc-table`, `order-steps` |
| VI. Décisions de ventes : prévisions, stimulation (4P), facturation, recouvrement (L9238-9243) | Associer une action à une variable du marketing | `match-pairs`, `bucket-sort` |
| VII. Investissement et financement : classification, autofinancement, emprunt (L9245-9255) | Classer un investissement ; choisir un financement | `bucket-sort`, `case-decision`, `journal-entry` |

**Items-échantillons**

**`doc-table` NOUVEAU — III, la facture (L9215)**
> Complète le bas de facture : montant brut 2 000 DT ; remise 10 % ; escompte de règlement 2 % ; TVA 19 %. Remplis net commercial, escompte, net financier, TVA et net à payer (hors timbre fiscal).
- **Réponse :** Remise 200 → net commercial `1 800` ; escompte 36 → net financier `1 764` ; TVA 335,16 → net à payer `2 099,16 DT`.
- **Feedback :** Ordre de calcul : réduction commerciale (remise) → réduction financière (escompte, pour paiement rapide) → TVA sur le net financier. Chaque taux s'applique au résultat de la ligne précédente, pas au brut.

**`journal-entry` — I, partie double (L9196)**
> Achat de marchandises à crédit : 1 764 DT hors taxes, TVA 335,16 DT. Glisse les comptes et les montants au débit et au crédit.
- **Réponse :** Débit « Achats de marchandises » 1 764 ; Débit « État, TVA déductible » 335,16 ; Crédit « Fournisseurs » 2 099,16.
- **Feedback :** Partie double : total des débits = total des crédits. Le fournisseur devient une ressource (une dette) : on le crédite. La TVA payée à l'achat est une créance sur l'État, récupérable.

**`case-decision` — III, choix du fournisseur (L9212)**
> Critère retenu : le prix net unitaire le plus bas. Offre A : 50 DT l'unité, remise 5 %. Offre B : 49 DT l'unité, sans remise, paiement à 60 jours. Quelle offre choisir ?
- **Réponse :** A (47,50 DT contre 49 DT).
- **Feedback :** Compare des prix *nets*. Si le critère était la trésorerie, le délai de 60 jours de B pourrait l'emporter : la décision dépend toujours du critère fixé.

**`numeric` — IV, coût de revient et résultat (L9226-9227)**
> Coût d'achat des matières consommées : 4 000 DT ; autres charges de production : 2 500 DT ; coût de distribution : 500 DT ; ventes : 8 400 DT. Coût de production, coût de revient, résultat ?
- **Réponse :** Coût de production = `6 500 DT` ; coût de revient = `7 000 DT` ; résultat = `+1 400 DT` (bénéfice).
- **Feedback :** Les coûts s'emboîtent : coût d'achat → coût de production → coût de revient. Le résultat compare le prix de vente au coût **de revient**, pas au coût de production.

**`doc-table` — V, bulletin de paie (L9236)**
> Salaire brut 1 200 DT ; cotisation CNSS salariale 7,75 % (taux du programme) ; retenue d'impôt 85 DT. Complète le bulletin.
- **Réponse :** CNSS = `93 DT` ; salaire imposable = `1 107 DT` ; salaire net = `1 022 DT`.
- **Feedback :** Le net est ce que reçoit le salarié : brut − cotisations sociales − impôt retenu à la source. Le taux réel de la CNSS a évolué depuis 2005 : l'item garde celui du programme.

**`order-steps` — III, processus d'achat (L9211-9215)**
> Ordonne : Bon de commande · Demande d'achat · Règlement de la facture · Consultation des fournisseurs · Réception (bon de livraison) · Choix du fournisseur
- **Réponse :** Demande d'achat → Consultation → Choix → Bon de commande → Réception → Règlement.
- **Feedback :** On ne règle qu'après avoir contrôlé la réception (quantités, qualité) et rapproché la facture du bon de commande.

**`match-pairs` — I, fonctions de gestion (L9190)**
> Planifier · Organiser · Diriger · Contrôler ↔ « fixer les objectifs de ventes de l'année » · « répartir les tâches entre les employés » · « motiver et animer l'équipe » · « comparer les ventes réelles aux objectifs »
- **Réponse :** dans l'ordre.
- **Feedback :** Le contrôle boucle le cycle : les écarts constatés servent à la planification suivante.

---

### E2. Gestion — 3ème Économie et gestion — L11623-11691

Manuel CNP 229364, six chapitres (L11625).

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| I. Évaluation-consolidation : cycle d'exploitation, partie double, cycle d'investissement (L11627-11631) | Distinguer flux d'exploitation et d'investissement | `bucket-sort`, `journal-entry` |
| II. Approvisionnement : processus d'achat, facture, fiche de stock (CMUP), niveaux de stock, coûts de stockage (L11633-11640) | Tenir une fiche de stock ; calculer le stock d'alerte | `doc-table`, `numeric`, `order-steps` |
| III. Production : bureaux, modes, processus, coûts (charges directes / indirectes), contrôle et écarts (L11643-11651) | Calculer coûts et écarts | `doc-table`, `numeric`, `bucket-sort` |
| IV. Commerciale : étude de marché, prix (taux de marque, taux de marge), produit, communication, distribution, part de marché (L11653-11662) | Calculer taux et parts ; choisir une action | `numeric`, `match-pairs`, `case-decision` |
| V. Ressources humaines : recrutement, formation, rémunération (L11665-11670) | Ordonner un recrutement ; saisir les salaires | `order-steps`, `journal-entry` |
| VI. Financière : besoins et moyens de financement ; bilan comptable et fonctionnel ; FDR, BFR, TN ; intérêts, agio, escompte (L11672-11681) | Classer le bilan ; calculer FDR, BFR, TN | `bucket-sort`, `numeric`, `case-decision` |

**Items-échantillons**

**`doc-table` — II, fiche de stock en CMUP (L11638)**
> Stock initial : 200 unités à 10 DT. Entrée : 300 unités à 12 DT. Sortie : 250 unités. Complète la fiche (CMUP avec cumul du stock initial).
- **Réponse :** CMUP = (2 000 + 3 600) / 500 = `11,20 DT` ; sortie valorisée `2 800 DT` ; stock final 250 unités = `2 800 DT`.
- **Feedback :** Le CMUP pondère par les quantités : ce n'est pas (10 + 12) / 2 = 11. Toutes les sorties qui suivent sont valorisées à ce coût moyen.

**`numeric` — II, stock d'alerte (L11639)**
> Consommation : 40 unités par jour ; délai de livraison : 5 jours ; stock de sécurité : 100 unités. Stock d'alerte ?
- **Réponse :** 100 + 40 × 5 = `300 unités`.
- **Feedback :** Quand le stock descend à 300, on commande : pendant les 5 jours de livraison, on consommera 200 unités et il restera la sécurité de 100.

**`numeric` — IV, taux de marge et taux de marque (L11658)**
> Coût d'achat : 80 DT ; prix de vente HT : 100 DT. Marge, taux de marge, taux de marque ?
- **Réponse :** Marge = `20 DT` ; taux de marge = 20 / 80 = `25 %` ; taux de marque = 20 / 100 = `20 %`.
- **Feedback :** Même marge, deux bases : le taux de **marge** se calcule sur le coût d'achat, le taux de **marque** sur le prix de vente. Le taux de marque est donc toujours le plus petit.

**`bucket-sort` — VI, bilan comptable (L11677)**
> Range chaque poste : **Actif**, **Passif**. Matériel de transport · Capital social · Stock de marchandises · Emprunt bancaire · Clients · Fournisseurs · Banque (solde débiteur) · Réserves
- **Réponse :** Actif : matériel de transport, stocks, clients, banque. Passif : capital, emprunt, fournisseurs, réserves.
- **Feedback :** L'actif = ce que l'entreprise possède ou ce qu'on lui doit (emplois). Le passif = l'origine des fonds : propres (capital, réserves) ou empruntés (dettes).

**`numeric` — VI, FDR, BFR, TN (L11679)**
> Bilan fonctionnel : ressources stables 500 000 DT ; emplois stables 420 000 DT ; stocks + clients 150 000 DT ; fournisseurs 100 000 DT. Calcule FDR, BFR et TN.
- **Réponse :** FDR = `80 000 DT` ; BFR = `50 000 DT` ; TN = FDR − BFR = `30 000 DT`.
- **Feedback :** Le FDR finance le BFR ; l'excédent apparaît en trésorerie. Contrôle : TN = trésorerie actif − trésorerie passif.

**`numeric` — VI, intérêt simple (L11681)**
> Placement de 10 000 DT au taux annuel de 6 % pendant 90 jours (année commerciale de 360 jours). Intérêt ?
- **Réponse :** 10 000 × 6 × 90 / 36 000 = `150 DT`.
- **Feedback :** I = C × t × n / 36 000, avec t en pourcentage et n en jours. Avec une durée en mois, le diviseur devient 1 200.

**`match-pairs` — IV, communication (L11660)**
> Publicité · Promotion des ventes · Force de vente · Parrainage ↔ « spot à la radio » · « 2 achetés, 1 offert » · « représentants qui visitent les pharmacies » · « logo sur le maillot d'un club »
- **Réponse :** dans l'ordre.
- **Feedback :** La publicité agit sur l'image à moyen terme ; la promotion des ventes déclenche un achat immédiat.

**`numeric` — IV, part de marché (L11662)**
> Ventes de l'entreprise : 1,2 million de DT ; ventes totales du marché : 8 millions. Part de marché ?
- **Réponse :** `15 %`.
- **Feedback :** La part de marché mesure la position concurrentielle. Suivre son évolution vaut mieux qu'un chiffre isolé.

---

### E3. Gestion — Bac Économie et gestion — L14192-14230

Programme de 2007 présumé en vigueur ; Bac 2025 de 3 h 30, coef. 3 (L14194).

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| 1. Consolidation : partie double, bilan, structure de l'entreprise, système d'information (L14196-14200) | Établir et lire un bilan | `bucket-sort`, `journal-entry` |
| 2. Approvisionnement : CMUP, PEPS, DEPS ; rotation ; gestion prévisionnelle (L14201-14204) | Valoriser les sorties ; calculer rotation et durée | `doc-table`, `numeric`, `case-decision` |
| 3. Production : coûts complets et partiels, quantité optimale, sous-traitance, écarts, lot économique (L14205-14209) | Seuil de rentabilité ; faire ou faire faire | `numeric`, `case-decision`, `doc-table` |
| 4. Commerciale : étude de marché, segmentation, ciblage, politique commerciale (L14210-14213) | Construire un mix cohérent | `case-decision`, `match-pairs` |
| 5. Ressources humaines : besoins, recrutement, formation, rémunération (L14214-14218) | Calculer un écart de besoins ; choisir un mode de recrutement | `numeric`, `case-decision` |
| 6. Financière : VAN, délai de récupération, BFR, coût du crédit, bilan fonctionnel, ratios, tableau de financement, budget de trésorerie (L14219-14225) | Décider d'un investissement ; équilibrer la trésorerie | `numeric`, `bucket-sort`, `doc-table`, `case-decision` |
| Cas de synthèse (L14226) | Enchaîner plusieurs décisions | `case-decision` en parcours (scénario à branches) |

**Items-échantillons**

**`doc-table` — Ch. 2, PEPS et DEPS (L14202)**
> Stock initial : 100 unités à 10 DT. Entrée : 100 unités à 12 DT. Sortie : 150 unités. Valorise la sortie et le stock final en PEPS, puis en DEPS.
- **Réponse :** PEPS : sortie = 100 × 10 + 50 × 12 = `1 600 DT`, stock final 50 × 12 = `600 DT`. DEPS : sortie = 100 × 12 + 50 × 10 = `1 700 DT`, stock final 50 × 10 = `500 DT`.
- **Feedback :** PEPS : premier entré, premier sorti, on épuise d'abord le lot le plus ancien. En période de hausse des prix, le PEPS donne le stock final le plus élevé, donc le résultat le plus élevé.

**`numeric` — Ch. 2, rotation des stocks (L14203)**
> Coût d'achat des marchandises vendues : 240 000 DT ; stock moyen : 40 000 DT. Coefficient de rotation et durée moyenne de stockage ?
- **Réponse :** `6 rotations` ; 360 / 6 = `60 jours`.
- **Feedback :** Plus la rotation est rapide, moins le stock immobilise de trésorerie. Stock et coût doivent être évalués de la même façon (au coût d'achat).

**`numeric` — Ch. 3, seuil de rentabilité (L14206)** *(application usuelle des coûts partiels)*
> Chiffre d'affaires : 500 000 DT ; charges variables : 300 000 DT ; charges fixes : 120 000 DT. Taux de marge sur coût variable, seuil de rentabilité, date du point mort (activité régulière sur 12 mois) ?
- **Réponse :** MCV = 200 000 → taux = `40 %` ; SR = 120 000 / 0,4 = `300 000 DT` ; point mort = 300 / 500 × 12 = `7,2 mois` (vers le 6 août).
- **Feedback :** Le seuil est le CA pour lequel la marge sur coût variable couvre juste les charges fixes. Au-delà, chaque dinar de CA rapporte 0,40 DT de bénéfice.

**`numeric` — Ch. 3, lot économique (L14209)** *(formule du manuel à confirmer)*
> Demande annuelle : 3 600 unités ; coût de lancement d'une série : 200 DT ; coût de possession : 4 DT par unité et par an. Lot économique (modèle de Wilson) ?
- **Réponse :** Q* = √(2 × 3 600 × 200 / 4) = `600 unités`.
- **Feedback :** Au lot économique, le coût total des lancements est égal au coût total de possession : de petites séries multiplient les lancements, de grandes séries gonflent le stock.

**`case-decision` — Ch. 3, sous-traitance (L14207)**
> Pour 1 000 pièces : fabrication interne à 35 DT de coût variable par pièce + 8 000 DT de charges fixes propres à cette fabrication ; sous-traitant à 40 DT la pièce. Que décider ?
- **Réponse :** Sous-traiter : 40 000 DT contre 43 000 DT.
- **Feedback :** Ne compare que les charges qui disparaîtraient vraiment en sous-traitant (ici les 8 000 DT propres). Les charges fixes communes restent dans les deux cas : les inclure fausserait la décision.

**`numeric` — Ch. 6, VAN (L14220)**
> Investissement : 100 000 DT. Flux nets de trésorerie : 30 000 DT par an pendant 4 ans. Taux d'actualisation : 10 %. VAN et décision ?
- **Réponse :** VAN = 30 000 × (1 − 1,1⁻⁴) / 0,1 − 100 000 ≈ 95 096 − 100 000 = `−4 904 DT` → rejeter.
- **Feedback :** Les flux futurs valent moins que les dinars d'aujourd'hui : on les actualise. Sans actualisation, on trouverait +20 000 DT et on accepterait à tort.

**`numeric` — Ch. 6, délai de récupération (L14220)**
> Investissement : 100 000 DT ; flux : 40 000 DT par an (non actualisés). Délai de récupération ?
- **Réponse :** `2,5 ans` (2 ans et 6 mois).
- **Feedback :** Après 2 ans, 80 000 DT sont récupérés ; il reste 20 000 DT, soit la moitié d'une année de flux.

**`bucket-sort` — Ch. 6, bilan fonctionnel (L14223)**
> Range : **Emplois stables**, **Actif circulant d'exploitation**, **Trésorerie actif**, **Ressources stables**, **Passif circulant**, **Trésorerie passif**. Immobilisations brutes · Stocks · Clients · Disponibilités · Capitaux propres · Amortissements cumulés · Emprunts à long terme · Fournisseurs · Concours bancaires courants
- **Réponse :** Emplois stables : immobilisations brutes. Actif circulant : stocks, clients. Trésorerie actif : disponibilités. Ressources stables : capitaux propres, amortissements cumulés, emprunts à long terme. Passif circulant : fournisseurs. Trésorerie passif : concours bancaires courants.
- **Feedback :** Le bilan fonctionnel reclasse selon le cycle : les amortissements quittent l'actif (où ils minoraient les immobilisations) pour rejoindre les ressources stables.

**`doc-table` — Ch. 6, budget de trésorerie (L14225)**
> Janvier : trésorerie initiale 8 000 DT ; encaissements 50 000 DT ; décaissements 62 000 DT. Trésorerie finale ? Décision ?
- **Réponse :** `−4 000 DT` → prévoir un financement à court terme (découvert, escompte d'effets) ou décaler des décaissements.
- **Feedback :** La trésorerie finale de janvier est la trésorerie initiale de février. Le budget sert justement à voir ce trou *avant* qu'il n'arrive.

---

## F. Spécialité sportive (الاختصاص الرياضي) — section Sport, 3ème et Bac

### F0. Ce que dit la source
- La section Sport existe en 3ème et au Bac, avec ses propres programmes de maths, sciences biologiques, physique, histoire-géographie et informatique (L11870-11891). Accès en fin de 9ème : moyenne d'EPS ≥ 15/20, 2 saisons en association sportive, tests sportifs (L7087-7091).
- **Le programme de la spécialité sportive n'a pas été trouvé** (L11888, L14355). Au Bac, la spécialité compte pour 3 points de coefficient sur 14,5 : pratique coef. 2,5 dans la spécialité du candidat (26 spécialités en 2020), théorie coef. 0,5 en 2 h, « deux questions de réflexion de 10 points chacune » (L14313-14321, L14355).
- Thèmes théoriques observés au Bac 2025 : le sport de compétition comme industrie qui pèse sur l'économie des États ; la recherche scientifique au service de la performance (L14355).
- Points d'appui fiables pour la théorie : le cadre officiel d'EPS (sports collectifs avec « transition rapide de la défense à l'attaque », athlétisme, natation, gymnastique ; L7109-7130), la biologie de la section Sport (déshydratation liée aux efforts intenses, glycémie, prévention du diabète par l'activité physique ; L11910-11913 ; muscle et sarcomère, pression artérielle, réflexe myotatique ; L14340-14347) et la physique de la section Sport (énergie mécanique, exemple du plongeon ; L14369).
- Conséquence : les axes ci-dessous sont **proposés** à partir de ces appuis, *à valider avec un inspecteur ou un professeur d'EPS*. Langue des items : **arabe**. Les calculs gardent des chiffres et des unités en îlots LTR.

### F1. Axes proposés, compétences et exercices

| Axe (proposé) | Compétences | Types d'exercices |
|---|---|---|
| 1. القوانين والتحكيم — règlement et arbitrage, par spécialité (كرة اليد، كرة السلة، كرة القدم، الكرة الطائرة، ألعاب القوى) (appui L7111, L14320) | Reconnaître une faute ; donner la décision et la reprise | `ref-call`, `swipe-tf`, `mcq` |
| 2. التكتيك واللعب الجماعي — tactique : transition rapide de la défense à l’attaque, défense de terrain (L7114-7115) | Placer les joueurs ; choisir l'option de jeu | `tactic-board`, `case-decision`, `order-steps` |
| 3. التدريب وحمولة الجهد — planifier une séance : intensité, FC cible, VMA, échauffement (appui L7123-7124, L14355) | Calculer une intensité ; ordonner une séance | `training-calc`, `order-steps`, `numeric` |
| 4. فيزيولوجيا الجهد — physiologie de l'effort : filières énergétiques, muscle, hydratation (L11910, L14340-14342) | Relier effort et filière ; prévenir la déshydratation | `match-pairs`, `mcq`, `swipe-tf`, `training-calc` |
| 5. الرياضة والمجتمع — sport et société : économie du sport, recherche scientifique (L14355) | Construire une réflexion argumentée | `argument-builder` **NOUVEAU**, `case-decision`, `swipe-tf` |
| 6. الميكانيك والأداء — mécanique du geste : énergie, vitesse (lien physique Sport, L14369) | Estimer une vitesse ou une énergie | `numeric`, `mcq` |

### F2. Items-échantillons (en arabe)

**`ref-call` — Axe 1, كرة اليد (L7111)**
> مهاجم يستلم الكرة ويضع قدمه داخل منطقة المرمى (خطّ 6 أمتار) قبل أن يسدّد، فتدخل الكرة الشباك. ما قرار الحَكَم؟
> أ. هدف صحيح — ب. إلغاء الهدف ورمية حرّة للفريق المدافع — ج. رمية جزاء (7 أمتار) للمهاجمين — د. رمية تماس
- **الإجابة :** ب.
- **التغذية الراجعة :** منطقة المرمى خاصّة بالحارس. إذا دخلها لاعب ميدان وهو يمسك الكرة، يُلغى الهدف وتُمنح رمية حرّة للمنافس. أمّا رمية 7 أمتار فتُمنح للمهاجم إذا أُضيعت عليه فرصة تسجيل واضحة بطريقة غير قانونية.

**`ref-call` — Axe 1, كرة القدم (L7111)**
> لحظة التمريرة، كان المهاجم أقرب إلى خطّ المرمى من الكرة ومن آخر مدافع، ثمّ استلم الكرة وشارك في اللعب. ما القرار؟
- **الإجابة :** تسلّل : ركلة حرّة غير مباشرة للفريق المدافع من مكان المخالفة.
- **التغذية الراجعة :** يُقدَّر التسلّل لحظة لمس الكرة من الزميل، لا لحظة الاستلام. الوجود في موقف تسلّل وحده ليس مخالفة : يجب أن يشارك اللاعب في اللعب.

**`tactic-board` — Axe 2, الهجوم الخاطف في كرة اليد (L7114)**
> استرجع حارس فريقك الكرة. اسحب الجناحين والظهير الأوسط على الملعب لتنظيم هجوم خاطف، ثمّ ارسم مسار التمريرة الأولى.
- **الإجابة :** ينطلق الجناحان بسرعة على طول خطَّي التماس نحو منطقة الخصم ؛ يتقدّم الظهير الأوسط في الممرّ الأوسط كحلّ ثانٍ ؛ يمرّر الحارس تمريرة طويلة إلى الجناح الأكثر تقدّمًا والخالي من المراقبة.
- **التغذية الراجعة :** الهجوم الخاطف يستغلّ الثواني التي يحتاجها الخصم للعودة إلى الدفاع. الركض على الأطراف يوسّع الملعب ويفتح ممرّات التمرير ؛ التمرير القصير البطيء يمنح الدفاع وقتًا للتنظّم.

**`training-calc` — Axe 3, معادلة كارفونين** *(مرجع شائع في التربية البدنية، يُراجَع مع برنامج الاختصاص)*
> تلميذ عمره 17 سنة، نبضه في الراحة 63 ن/د. ما نبض القلب المستهدف لحصّة بشدّة 70 % ؟ (FCmax = 220 − العمر)
- **الإجابة :** FCmax = 203 ؛ احتياطي القلب = 203 − 63 = 140 ؛ FC المستهدف = 63 + 0,7 × 140 = `161 ن/د`.
- **التغذية الراجعة :** طريقة كارفونين تطبّق النسبة على *احتياطي* القلب لا على النبض الأقصى وحده. 0,7 × 203 = 142 ن/د تقلّل من الشدّة الحقيقية للتمرين.

**`training-calc` — Axe 3, السرعة الهوائية القصوى (VMA)**
> في اختبار 6 دقائق (نصف كوبر) قطع العدّاء 1 500 م. (1) ما سرعته الهوائية القصوى ؟ (2) بشدّة 80 % منها، في كم دقيقة يقطع 400 م ؟
- **الإجابة :** (1) VMA = 1 500 م في 6 د = 250 م/د = `15 كم/س` ؛ (2) 80 % = 12 كم/س = 200 م/د ← 400 م في `2 د`.
- **التغذية الراجعة :** في نصف كوبر، المسافة بالأمتار مقسومة على 100 تعطي VMA بالكم/س. التمرّن بنسب من VMA يجعل الشدّة مناسبة لكلّ عدّاء.

**`order-steps` — Axe 3, الإحماء**
> رتّب مراحل الإحماء : تسارعات قصيرة · جري خفيف · تمارين خاصّة بالاختصاص · حركات مفصلية وتمطيط حركي
- **الإجابة :** جري خفيف ← حركات مفصلية وتمطيط حركي ← تمارين خاصّة بالاختصاص ← تسارعات قصيرة.
- **التغذية الراجعة :** يرفع الإحماء حرارة العضلات ونبض القلب تدريجيًّا، من العامّ إلى الخاصّ ومن الخفيف إلى الشديد. التسارعات تأتي في الأخير، حين يكون الجسم جاهزًا.

**`match-pairs` — Axe 4, أنظمة إنتاج الطاقة**
> النظام اللاهوائي اللاحمضي (ATP-CP) · النظام اللاهوائي الحمضي (اللبني) · النظام الهوائي ↔ عَدْوُ 100 م · سباق 400 م · سباق 5 000 م
- **الإجابة :** حسب الترتيب.
- **التغذية الراجعة :** كلّما طال الجهد وقلّت شدّته، زاد دور النظام الهوائي. الأنظمة الثلاثة تعمل معًا، لكنّ أحدها يغلب حسب مدّة الجهد وشدّته.

**`swipe-tf` — Axe 4, التجفاف (L11910)**
> « فقدان ماء يعادل 2 % من وزن الجسم أثناء الجهد لا يؤثّر في الأداء الرياضي. »
- **الإجابة :** خطأ.
- **التغذية الراجعة :** يبدأ الأداء في التراجع منذ فقدان 2 % تقريبًا من الوزن ماءً : يرتفع النبض وتضعف القدرة على التحمّل. يُوزَن الرياضي قبل الحصّة وبعدها لتقدير الماء المفقود وتعويضه.

**`mcq` — Axe 4, التقلّص العضلي (L14342)**
> أثناء تقلّص الليف العضلي، أيّ أجزاء القُسَيْم العضلي (sarcomère) يقصر طوله ؟
> أ. الشريط الداكن A وحده — ب. الشريط الفاتح I والمنطقة H — ج. خيوط الأكتين — د. خيوط الميوزين
- **الإجابة :** ب.
- **التغذية الراجعة :** الخيوط لا تقصر بل تنزلق : تنزلق خيوط الأكتين بين خيوط الميوزين، فيقصر الشريط I والمنطقة H، ويبقى طول الشريط A ثابتًا.

**`argument-builder` NOUVEAU — Axe 5, موضوع باكالوريا 2025 (L14355)**
> الموضوع : « الرياضة التنافسية صناعة تؤثّر في اقتصاد الدول ». رتّب عناصر الإجابة واستبعد العنصر الدخيل : خاتمة وفتح آفاق · حجّة : مداخيل البثّ التلفزي والإشهار والرعاية · مقدّمة وطرح الإشكالية · حجّة : التشغيل والسياحة الرياضية عند تنظيم التظاهرات الكبرى · حدود : كلفة المنشآت والمديونية · *فوائد الرياضة للصحّة النفسية (دخيل)*
- **الإجابة :** مقدّمة ← حجّة البثّ والإشهار ← حجّة التشغيل والسياحة ← الحدود ← خاتمة. الدخيل : الصحّة النفسية.
- **التغذية الراجعة :** كلّ حجّة تخدم الإشكالية الاقتصادية وتُدعَم بمثال. فوائد الرياضة للصحّة صحيحة لكنّها خارج الموضوع. ذِكر الحدود يُظهر التفكير النقدي ويرفع قيمة الإجابة.

**`numeric` — Axe 6, الغطس (L14369)**
> يقفز غطّاس دون سرعة ابتدائية من منصّة ارتفاعها 10 م. بإهمال الاحتكاكات، ما سرعته عند ملامسة الماء ؟ (g = 9,8 N/kg)
- **الإجابة :** v = √(2gh) = √196 = `14 m/s` (حوالي 50 كم/س).
- **التغذية الراجعة :** تتحوّل الطاقة الكامنة الثقالية إلى طاقة حركية : mgh = ½ mv²، فتُختزل الكتلة. لذلك يدخل الغطّاس الماء ويداه أمامه : السرعة كبيرة.

---

## G. Top archetypes for these subjects

### G1. Classement par couverture
Compté sur les **186 lignes de chapitre** des tableaux ci-dessus (sections A à F). Une ligne compte une fois par famille, même si elle cite deux archétypes de la même famille.

| Rang | Famille (composant) | Archétypes regroupés | Lignes couvertes | Matières où elle domine |
|---|---|---|---|---|
| socle | QCM | `mcq` | 70 | partout (filet de sécurité, déjà spécifié dans `sciences.md`) |
| socle | Vrai/faux | `swipe-tf` | 22 | partout (révision rapide) |
| **1** | Calcul guidé avec unités | `numeric`, `training-calc` | **52** | technologie, économie, gestion, algo (approximation), sport |
| **2** | Puzzle de code | `fill-code`, `parsons` | **46** | informatique (toutes sections), algo, STI, GE (MikroC), GM (code ISO), pandas, SQL |
| **3** | Appariement | `match-pairs` | **44** | toutes ; vocabulaire technique, désignations, structures de marché |
| **4** | Séquence | `order-steps`, `flowchart`, `argument-builder` | **40** | processus (achat, usinage, PHP-MySQL, enquête), organigrammes, plans de réflexion |
| **5** | Cas et décision | `case-decision`, `ref-call` | **38** | gestion, économie, STI, sport, informatique Lettres/EG |
| **6** | Bacs et zones de dépôt | `bucket-sort`, `func-diagram` | **35** | classifications (actif / passif, B2B / B2C, capteur / actionneur), A-0, chaînes fonctionnelles, TCD |
| **7** | Trace pas à pas | `trace`, `sort-step` | **32** | informatique, algo, STI (JS, PHP), GE (bascules, CAN) |
| **8** | Grille intelligente | `truth-table`, `karnaugh`, `doc-table`, `journal-entry`, `chronogram` | **24** | technologie (logique), gestion (factures, stocks, paie, journal) |
| 9 | Dessin technique et logique | `projection`, `kinematic`, `dimension-chain`, `grafcet`, `gate-builder`, `base-converter` | 23 | technologie (famille hétérogène : 6 composants distincts) |
| 10 | Simulateur à curseurs | `econ-graph`, `mechanism`, `circuit`, `net-config` | 17 | économie, technologie, STI |
| 11 | Données et web | `formula`, `query-builder`, `db-schema`, `web-preview` | 15 | informatique EG / Lettres / Sport, STI |

À noter : les familles 9 à 11 couvrent moins de lignes, mais ce sont elles qui donnent l'effet « Brilliant » (manipuler un mécanisme, voir une page se construire). À planifier juste après les huit premières, en commençant par le simulateur à curseurs, dont un seul moteur sert trois matières.

### G2. Enveloppe commune à tous les items
Chaque item, quel que soit l'archétype, partage cette enveloppe ; seul `payload` change.

```json
{
  "id": "gest-3eg-stock-cmup-01",
  "archetype": "doc-table",
  "subject": "gestion",
  "level": "3",
  "sections": ["eco-gestion"],
  "chapter": "II. La fonction approvisionnement",
  "programmeRef": "L11633-11640",
  "lang": "fr",
  "dir": "ltr",
  "difficulty": 2,
  "xp": 15,
  "prompt": "Complète la fiche de stock (CMUP avec cumul du stock initial).",
  "payload": {},
  "feedback": {
    "correct": "Le CMUP pondère par les quantités.",
    "incorrect": "Attention : ce n'est pas la moyenne des deux prix unitaires.",
    "rule": "CMUP = (valeur SI + valeur entrées) / (quantité SI + quantité entrées)",
    "commonErrors": [{ "match": "11", "message": "Tu as fait (10 + 12) / 2 : il faut pondérer par les quantités." }]
  },
  "status": "official | a-verifier"
}
```

- `programmeRef` garde le lien vers la source (lignes de `programme_complet.md`).
- `commonErrors` permet un feedback ciblé : une mauvaise réponse prévue déclenche son propre message.
- `status: "a-verifier"` reprend les signalements de la source (1ère informatique, Bac GE, Bac Lettres/EG/Sport informatique, spécialité sportive).

### G3. Les huit archétypes

#### 1. Calcul guidé avec unités — `numeric` (+ `training-calc`)
**Sert à :** contraintes et couples (RDM, torsion, embrayage), vitesses de transmission (poulies, engrenages, Willis), ALI, moteurs, propensions et taux (chômage, inflation, TCAM), coûts, marges, FDR/BFR, VAN, Héron, FC cible et VMA. C'est l'épreuve écrite de technologie, d'économie et de gestion.
**Geste :** clavier numérique (virgule et point acceptés), sélecteur d'unité, étapes optionnelles qui se déverrouillent une à une (« calcul guidé »). En mode `training-calc`, des curseurs (âge, FC de repos, intensité) recalculent en direct.

```json
{
  "payload": {
    "given": [
      { "symbol": "d", "label": "diamètre de l'arbre", "value": 20, "unit": "mm" },
      { "symbol": "C", "label": "couple", "value": 50, "unit": "N·m" },
      { "symbol": "Rpg", "label": "résistance pratique au glissement", "value": 40, "unit": "MPa" }
    ],
    "steps": [
      { "ask": "Couple en N·mm", "answer": 50000, "unit": "N·mm", "tolerance": { "abs": 0 } },
      { "ask": "τmax = 16C / (πd³)", "answer": 31.83, "unit": "MPa", "tolerance": { "rel": 0.01 } }
    ],
    "final": { "type": "choice", "ask": "L'arbre résiste-t-il ?", "options": ["Oui", "Non"], "answer": 0 },
    "acceptUnits": { "MPa": 1, "N/mm²": 1 },
    "sliders": null,
    "formulaHint": "τmax = 16·C / (π·d³)"
  }
}
```
En mode `training-calc`, `sliders` vaut par exemple `[{ "symbol": "age", "min": 14, "max": 20, "value": 17 }]` et `steps[].answer` est une expression (`"63 + 0.7 * (220 - age - 63)"`) évaluée côté client.

#### 2. Puzzle de code — `fill-code` + `parsons`
**Sert à :** tout le code du lycée, dans six langages : pseudocode officiel, Python (avec numpy et pickle), HTML/CSS, JavaScript, PHP, SQL, MikroC, code ISO, pandas. Les deux modes partagent le même modèle de lignes.
**Geste :** `parsons` = glisser les lignes (et régler l'indentation en Python) ; `fill-code` = taper un jeton ou le choisir dans une réserve. Les lignes intruses (`distractors`) apprennent les pièges : `break`, `return` mal indenté, `input()` sans `int()`.

```json
{
  "payload": {
    "mode": "parsons",
    "language": "python",
    "conventions": "tn-2022",
    "lines": [
      { "id": "l1", "code": "def recherche(T, n, x):", "indent": 0 },
      { "id": "l2", "code": "i = 0", "indent": 1 },
      { "id": "l3", "code": "while i < n - 1 and T[i] != x:", "indent": 1 },
      { "id": "l4", "code": "i = i + 1", "indent": 2 },
      { "id": "l5", "code": "return T[i] == x", "indent": 1 }
    ],
    "distractors": [
      { "id": "d1", "code": "if T[i] == x: break", "why": "break est interdit par les conventions officielles." }
    ],
    "checkIndent": true,
    "blanks": null,
    "tests": [{ "call": "recherche([4, 7, 1], 3, 7)", "expect": "True" }]
  }
}
```
En mode `fill-code`, `lines` porte des trous : `"code": "T[j] = {{b1}}"` et `"blanks": [{ "id": "b1", "accept": ["v"], "choices": ["v", "T[i]", "j"] }]`. Le champ `tests` est optionnel ; il ne sert que si un exécuteur est branché, l'alignement sur `lines` suffit sinon.

#### 3. Appariement — `match-pairs`
**Sert à :** vocabulaire et correspondances : type ↔ valeur, propriété CSS ↔ effet, méthode Qt ↔ rôle, sollicitation ↔ exemple, désignation ↔ matériau, procédé ↔ pièce, structure de marché ↔ définition, filière énergétique ↔ épreuve.
**Geste :** toucher un élément à gauche puis son partenaire à droite (ou glisser) ; les paires validées se figent.

```json
{
  "payload": {
    "left":  [{ "id": "a", "text": "Injection" }, { "id": "b", "text": "Extrusion-gonflage" }, { "id": "c", "text": "Rotomoulage" }],
    "right": [{ "id": "1", "text": "coque de télécommande" }, { "id": "2", "text": "film plastique" }, { "id": "3", "text": "grande cuve" }],
    "pairs": [["a", "1"], ["b", "2"], ["c", "3"]],
    "shuffle": true,
    "rightIsCode": false
  }
}
```
`rightIsCode: true` affiche une colonne en police à chasse fixe et en LTR (requêtes SQL, méthodes Qt, propriétés CSS).

#### 4. Séquence — `order-steps` (+ `flowchart`, `argument-builder`)
**Sert à :** processus de gestion (achat, recrutement), gammes et cycles techniques (alimentation stabilisée, moteur 4 temps, graphe de montage), étapes numériques (enquête, montage vidéo, PHP-MySQL), échauffement, plan d'une question de réflexion. En mode `flowchart`, les étapes ont une forme (début, entrée, test, action) et un test a deux sorties.
**Geste :** glisser des cartes dans une colonne ; les intrus vont à la corbeille.

```json
{
  "payload": {
    "mode": "linear",
    "items": [
      { "id": "s1", "text": "Demande d'achat" },
      { "id": "s2", "text": "Consultation des fournisseurs" },
      { "id": "s3", "text": "Choix du fournisseur" },
      { "id": "s4", "text": "Bon de commande" },
      { "id": "s5", "text": "Réception (bon de livraison)" },
      { "id": "s6", "text": "Règlement de la facture" }
    ],
    "answer": ["s1", "s2", "s3", "s4", "s5", "s6"],
    "distractors": [],
    "partialCredit": "longest-correct-run",
    "flowchart": null
  }
}
```
En mode `flowchart`, chaque item a un `shape` (`start | io | decision | process | end`) et la réponse est un graphe : `"edges": [["s3", "s4", "oui"], ["s3", "s5", "non"]]`. En mode `argument-builder`, `items[].role` vaut `intro | argument | example | limit | conclusion`, et l'ordre accepté peut varier entre arguments (`"answerGroups"`).

#### 5. Cas et décision — `case-decision` (+ `ref-call`)
**Sert à :** décisions de gestion (fournisseur, sous-traitance, investissement, trésorerie), économie appliquée (RSE, organisation du travail), choix techniques (couplage d'un moteur), enquête (objectif SMART), arbitrage sportif. Le Bac de gestion se termine par des « cas de synthèse » : le mode scénario enchaîne plusieurs décisions.
**Geste :** lire un contexte court (texte, petit tableau, image ou vidéo de situation), choisir une ou plusieurs décisions, voir la conséquence chiffrée ou réglementaire.

```json
{
  "payload": {
    "context": {
      "text": "Pour 1 000 pièces : fabrication interne à 35 DT/pièce + 8 000 DT de charges fixes propres ; sous-traitant à 40 DT/pièce.",
      "table": [["Option", "Coût"], ["Interne", "35 × 1 000 + 8 000"], ["Sous-traitance", "40 × 1 000"]],
      "media": null
    },
    "question": "Que décider ?",
    "options": [
      { "id": "o1", "text": "Fabriquer en interne", "consequence": "Coût 43 000 DT : 3 000 DT de plus." },
      { "id": "o2", "text": "Sous-traiter", "consequence": "Coût 40 000 DT : l'option la moins chère." }
    ],
    "correct": ["o2"],
    "multi": false,
    "criterion": "coût le plus bas",
    "next": null,
    "skin": "default"
  }
}
```
`next` chaîne les étapes d'un cas de synthèse (`{ "o2": "cas1-etape2" }`). Le skin `ref-call` affiche un terrain ou une vidéo, des options de décision d'arbitre et un champ `restart` (« رمية حرّة للمدافعين »), en `lang: "ar"`, `dir: "rtl"`.

#### 6. Bacs et zones de dépôt — `bucket-sort` (+ `func-diagram`)
**Sert à :** toutes les classifications : actif / passif, bilan fonctionnel (6 bacs), emplois / ressources, B2B / B2C / C2C, besoins, secteurs, redistribution, capteur / actionneur, PC / mobile / embarqué, fonctions de service, zones d'un TCD. En mode `func-diagram`, les bacs deviennent des zones positionnées sur une image : flèches d'un A-0, cases d'un FAST, fonctions des chaînes d'énergie et d'information.
**Geste :** glisser chaque carte dans un bac ou sur une zone ; une carte peut aller dans plusieurs bacs si `allowMulti`.

```json
{
  "payload": {
    "layout": "buckets",
    "buckets": [
      { "id": "actif", "label": "Actif" },
      { "id": "passif", "label": "Passif" }
    ],
    "cards": [
      { "id": "c1", "text": "Matériel de transport", "answer": "actif" },
      { "id": "c2", "text": "Capital social", "answer": "passif" },
      { "id": "c3", "text": "Clients", "answer": "actif" },
      { "id": "c4", "text": "Fournisseurs", "answer": "passif" }
    ],
    "allowMulti": false,
    "background": null
  }
}
```
En mode `func-diagram` : `"layout": "zones"`, `"background": "a0-template.svg"` et des bacs positionnés `{ "id": "MOE", "x": 0.05, "y": 0.5, "w": 0.2, "h": 0.1 }` en coordonnées relatives, pour que le schéma reste juste sur téléphone.

#### 7. Trace pas à pas — `trace` (+ `sort-step`)
**Sert à :** exécuter un programme à la main, la compétence la plus évaluée à l'écrit d'informatique (« exercices de trace », L13744) : boucles, chaînes, récursivité (pile d'appels), matrices, JavaScript, PHP. En mode `sort-step`, l'élève *joue* l'algorithme sur un tableau (tri par sélection, à bulles, par insertion, dichotomie, Euclide).
**Geste :** le code est affiché avec la ligne courante surlignée ; l'élève remplit la ligne suivante de la table des variables (ou touche les cases à permuter). Le bouton « pas suivant » ne s'active que si la ligne est juste : chaque erreur est localisée à un pas précis.

```json
{
  "payload": {
    "mode": "table",
    "language": "pseudocode-tn",
    "code": ["a ← 84 ; b ← 36", "Tant que b ≠ 0 Faire", "  r ← a mod b", "  a ← b", "  b ← r", "Fin Tant que", "Écrire(a)"],
    "variables": ["a", "b", "r"],
    "rows": [
      { "line": 1, "values": { "a": 84, "b": 36, "r": null }, "given": true },
      { "line": 5, "values": { "a": 36, "b": 12, "r": 12 } },
      { "line": 5, "values": { "a": 12, "b": 0, "r": 0 } }
    ],
    "output": "12",
    "array": null
  }
}
```
En mode `sort-step` : `"array": [7, 3, 9, 1, 5]`, `"algorithm": "selection"` et `"moves": [{ "pass": 1, "swap": [0, 3] }, { "pass": 2, "swap": null }, { "pass": 3, "swap": [2, 4] }, { "pass": 4, "swap": null }]` ; pour la dichotomie, `"moves": [{ "mid": 4, "keep": "right" }, …]`. En mode `callstack` (récursivité), `rows` devient une liste d'appels empilés puis de valeurs de retour.

#### 8. Grille intelligente — `truth-table`, `karnaugh`, `doc-table`, `journal-entry`, `chronogram`
**Sert à :** les tableaux à compléter des deux mondes « techniques » : tables de vérité, Karnaugh, décodeur 7 segments, registres TRIS, chronogrammes en technologie ; factures, fiches de stock (CMUP, PEPS, DEPS), bulletins de paie, budgets de trésorerie et écritures au journal en gestion. Un seul moteur de grille : des cellules typées (bit, nombre, texte, compte), certaines données, d'autres à remplir, d'autres calculées et vérifiées.
**Geste :** toucher une cellule bit pour la basculer, taper un nombre, glisser un compte dans la colonne débit ou crédit ; en Karnaugh, tracer des groupements sur la grille ; en chronogramme, chaque colonne est un intervalle de temps et la ligne de sortie se dessine en créneaux.

```json
{
  "payload": {
    "kind": "doc-table",
    "columns": ["Date", "Libellé", "Qté entrée", "PU entrée", "Qté sortie", "Valeur sortie", "Qté stock", "CMUP", "Valeur stock"],
    "rows": [
      { "cells": ["01/03", "Stock initial", "", "", "", "", 200, 10, 2000], "given": "all" },
      { "cells": ["05/03", "Entrée", 300, 12, "", "", "{{q1}}", "{{cmup}}", "{{v1}}"] },
      { "cells": ["09/03", "Sortie", "", "", 250, "{{vs}}", "{{q2}}", "{{cmup}}", "{{v2}}"] }
    ],
    "blanks": {
      "q1": { "answer": 500 },
      "cmup": { "answer": 11.2, "tolerance": { "abs": 0.01 } },
      "v1": { "answer": 5600 },
      "vs": { "answer": 2800 },
      "q2": { "answer": 250 },
      "v2": { "answer": 2800 }
    },
    "cellType": "number",
    "groups": null
  }
}
```
Variantes du même schéma : `kind: "truth-table"` (colonnes = variables + sorties, `cellType: "bit"`) ; `kind: "karnaugh"` (`"axes": { "rows": ["a"], "cols": ["b", "c"], "order": "gray" }` et `"groups": [{ "cells": [[0,0],[0,3],[1,0],[1,3]], "term": "c̄" }, { "cells": [[1,0],[1,1]], "term": "a·b̄" }]`, avec l'équation attendue `"F = c̄ + a·b̄"`) ; `kind: "journal-entry"` (colonnes Compte / Débit / Crédit, `cellType: "account"`, validation : débits = crédits) ; `kind: "chronogram"` (une ligne par signal, `"clock": "rising"`, cellules bit par intervalle).

### G4. Ordre de construction recommandé
1. **Enveloppe commune + `numeric` + `match-pairs` + `bucket-sort`** : faciles à produire, ils couvrent déjà économie, gestion et une grande partie de la technologie.
2. **Puzzle de code + trace pas à pas** : le cœur de l'informatique (toutes sections) et des deux matières de spécialité SI. Prévoir la coloration syntaxique en LTR dans une page RTL.
3. **Grille intelligente** : un moteur pour la logique (technologie) et les documents de gestion.
4. **Séquence + cas et décision** : faciles à produire en masse ; le mode scénario porte les « cas de synthèse » de gestion et l'arbitrage sportif.
5. Ensuite, la famille simulateur à curseurs (`econ-graph`, `mechanism`, `circuit`) : moins de lignes couvertes, mais c'est la vitrine « Brilliant » de l'application.
