# Exercices jouables — Sciences (physique, chimie, SVT, sciences biologiques du Sport)

> Recherche pour la conception de types d'exercices « à la Brilliant / Duolingo » dans Wael Academy.
> Périmètre : lycée tunisien, de la 1ère année au Bac, toutes les sections où ces matières sont enseignées.
> Source unique (lecture seule) : `C:\Projects\Doc project\programme-tunisie\programme_complet.md`, cité sous la forme **L1234-1250**.
> Rédigé le 21/11/2026.

---

## 0. Introduction

### 0.1 Objectif
Pour chaque niveau × section : la liste des chapitres officiels, les compétences clés et **3 à 6 types d'exercices par chapitre** qui rendent la compétence *jouable* (simuler, manipuler, prédire, étiqueter, construire). Chaque section se termine par des **items-échantillons** fidèles au programme : énoncé, réponse attendue et feedback affiché après la réponse. Le document se termine par les **8 archétypes** qui couvrent le plus de chapitres, avec le format de données (JSON) qu'un composant devrait recevoir.

### 0.2 Langue et sens d'écriture
- Au lycée tunisien, la physique, la chimie et les SVT s'enseignent **en français**. Le contenu des items est donc en français, en blocs LTR, même dans l'application en arabe (RTL). Seul l'habillage (boutons, consignes génériques, feedback « bravo ») peut basculer en arabe.
- Formules, unités et nombres restent toujours en îlots `dir="ltr"`. La virgule décimale est la virgule française (`0,25`) ; le clavier numérique doit accepter `,` et `.`.
- Notation tunisienne à respecter : `H₃O⁺` (et non `H⁺`) dans les équations acide-base et redox, `E = E° − 0,03 log π` pour les piles, `Vm = 24 L·mol⁻¹` dans les exercices de 1ère, et `g = 10 N·kg⁻¹` ou `9,8 N·kg⁻¹` selon l'énoncé.

### 0.3 Qui étudie quoi (matrice de couverture)

| Niveau | Sciences physiques (physique + chimie) | SVT | Sciences biologiques |
|---|---|---|---|
| **1ère année** (tronc commun) | oui — L7264-7361 | oui — L7363-7400 | — |
| **2ème Sciences** | oui — physique L7997-8114, chimie L8115-8194 | oui — L8196-8273 | — |
| **2ème Technologies de l'informatique** | oui, version TI — physique L8427-8520, chimie L8521-8575 | non (L8378) | — |
| **2ème Lettres** | non (L8839) | version Lettres — L8907-8967 | — |
| **2ème Économie et services** | non (L9075) | non | — |
| **3ème Mathématiques** | oui — L9693-9814 | réduite — L9816-9872 | — |
| **3ème Sciences expérimentales** | oui (+ chimie organique étendue) — L10156-10259 | complète — L10261-10390 | — |
| **3ème Sciences techniques** | oui (+ AOP) — L10597-10690 | non | — |
| **3ème Sciences de l'informatique** | oui (+ AOP, portes logiques) — L10962-11045 | non | — |
| **3ème Lettres** | non | version Lettres — L11435-11455 | — |
| **3ème Sport** | version Sport — L11931-11945 | — | oui — L11907-11929 |
| **3ème Économie et gestion** | non | non | — |
| **Bac Mathématiques** | oui — L12374-12640 | réduite — L12641-12692 | — |
| **Bac Sciences expérimentales** | oui — L12961-13168 | complète (coef. 4) — L13170-13267 | — |
| **Bac Sciences techniques** | oui (électricité, électrochimie) — L13572-13605 | non | — |
| **Bac Sciences de l'informatique** | oui (signal, chimie organique) — L13874-13910 | non | — |
| **Bac Lettres** | non | option (contenu déduit du sujet 2025, à vérifier) — L14079-14091 | — |
| **Bac Sport** | version Sport (déduite du sujet 2025) — L14365-14372 | — | oui (déduite du sujet 2025) — L14337-14351 |
| **Bac Économie et gestion** | non | non | — |

**Programmes regroupés** (quasi identiques) :
- **3ème Math et 3ème Sc. exp.**, physique : même tronc. La section Math ajoute la rotation autour d'un axe fixe ; la chimie de Sc. exp. ajoute les dérivés d'acides, les amines, les acides aminés et l'avancement (L10158-10162, L10410-10425).
- **Bac Math et Bac Sc. exp.**, physique : mêmes 11 chapitres. Seules différences : la résonance de charge (Sc. exp. seulement) et le chapitre 8 (L12382-12386, L12967-12971). En chimie, 9 chapitres sont communs ; Math ajoute les piles alcalines, Sc. exp. ajoute les amides.
- **SVT 3ème Math ⊂ SVT 3ème Sc. exp.** ; **SVT Bac Math ⊂ SVT Bac Sc. exp.** (le réflexe étudié change : cutané en Math, myotatique en Sc. exp.).
- **3ème Lettres SVT** reprend des chapitres de 2ème Sciences (cellule, mitose, ADN), de 3ème Sc. exp. (diversité génétique) et de génétique humaine (L11437).
- Les sections Économie et gestion ou Économie et services n'ont aucune science expérimentale : elles sont hors de ce document.

### 0.4 Catalogue des archétypes d'interaction
Les identifiants servent de nom de composant (`archetype`). Les nouveaux archétypes, absents de la liste de départ, sont marqués **NOUVEAU**.

| ID | Archétype | Geste principal |
|---|---|---|
| `mcq` | QCM, une seule bonne réponse | toucher une option |
| `multi` | sélection multiple | cocher plusieurs options, puis valider |
| `swipe-tf` | vrai/faux en swipe | glisser une carte à gauche ou à droite |
| `numeric` | réponse numérique au clavier, avec unité | clavier + sélecteur d'unité |
| `unit-convert` | conversion d'unités | clavier + échelle de préfixes |
| `slider-sim` | simulation à curseurs | bouger un paramètre et observer le résultat (circuit, pendule, pH, oscillations) |
| `graph-read` | lecture de graphique | toucher un point, une valeur ou une zone de la courbe ; tracer une tangente |
| `label-diagram` | légender un schéma | glisser des étiquettes sur une figure |
| `order-steps` | remettre dans l'ordre | glisser des cartes (étapes d'un processus, chronologie) |
| `protocol-order` | ordonner un protocole expérimental | variante d'`order-steps`, avec matériel illustré |
| `bucket` | trier dans des bacs | glisser des cartes dans 2 à 4 bacs |
| `match-pairs` | associer des paires | relier deux colonnes |
| `balance-eq` | équilibrer une équation | crans +/− sur les coefficients, compteur d'atomes et de charges |
| `circuit-build` | construire un circuit | glisser des composants et des fils sur une grille |
| `predict-reveal` | prédire puis révéler | choisir une hypothèse, puis regarder l'animation de l'expérience |
| `table-fill` | compléter un tableau | saisir dans des cellules (tableau d'avancement, comparaison) |
| `hotspot` | point chaud | toucher la bonne zone d'une photo ou d'une image de microscope |
| `vector-draw` **NOUVEAU** | tracer un vecteur | poser l'origine, puis orienter et étirer une flèche (force, champ E ou B, vitesse) avec une échelle imposée |
| `ray-trace` **NOUVEAU** | tracer des rayons | tracer des rayons, faire pivoter un miroir, déplacer un objet ou une lentille ; placer l'image |
| `scope-read` **NOUVEAU** | lecture d'oscilloscope | lire les divisions, régler les sensibilités (V/div, ms/div), déduire T, Um, φ |
| `molecule-build` **NOUVEAU** | construire une molécule | assembler atomes et liaisons (Lewis, formule semi-développée), puis la nommer |
| `punnett-grid` **NOUVEAU** | échiquier de croisement | remplir les gamètes et les cases ; en déduire les proportions |
| `pedigree-solve` **NOUVEAU** | arbre généalogique | tester des hypothèses (dominant/récessif, autosomal/lié à X) et attribuer des génotypes |
| `codon-decode` **NOUVEAU** | ADN → ARNm → protéine | transcrire base par base, puis traduire avec le tableau du code génétique |
| `loop-builder` **NOUVEAU** | boucle de régulation | placer capteur, centre, messager et effecteur sur une boucle, avec des flèches +/− |
| `link-graph` **NOUVEAU** | graphe de liens | relier des nœuds par des flèches orientées (réseau trophique, passages entre dérivés d'acides, arc réflexe) |
| `ration-builder` **NOUVEAU** | composer une ration | glisser des aliments sur un plateau ; jauges énergie/protides/lipides/glucides à atteindre |
| `topo-profile` **NOUVEAU** | profil topographique | reporter les altitudes des courbes de niveau sur un axe et tracer le profil |

---

# A. SCIENCES PHYSIQUES (physique + chimie)

## A1. 1ère année secondaire — tronc commun (L7264-7361)
*3 h/semaine, coef. 2,5. Physique 40 h (P1-P6), chimie 29 h (C1-C4).*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| **P1 Électricité** — électrisation, courant, intensité, tension, lois des nœuds et des mailles (L7270-7282) | expliquer l'électrisation par transfert d'électrons ; brancher un ampèremètre (en série) et un voltmètre (en dérivation) ; appliquer les lois des nœuds et des mailles | `circuit-build`, `numeric`, `predict-reveal` (bâton frotté et pendule électrostatique), `bucket` (conducteurs / isolants), `scope-read` (tension continue) |
| **P2 Propriétés de la matière** — états, dilatation, conductibilité thermique, masse volumique, densité, changements d'état (L7284-7289) | distinguer les états de la matière ; calculer ρ = m/V et la densité d ; lire un palier de changement d'état | `bucket` (solide / liquide / gaz), `numeric` + `unit-convert` (g/cm³ ↔ kg/m³), `graph-read` (courbe de refroidissement), `predict-reveal` (dilatation), `slider-sim` (flotte ou coule selon d) |
| **P3 Forces, mouvements, pression** — relativité du mouvement, vitesse, force, poids P = mg, loi de Hooke T = kx, pression (L7291-7306) | choisir un référentiel ; calculer une vitesse moyenne ; modéliser une action par un vecteur ; appliquer P = mg et T = kx | `vector-draw`, `numeric`, `slider-sim` (ressort et masses marquées), `mcq` (référentiel), `graph-read` (T = f(x)) |
| **P4 Énergie et contrôle** — formes, conversions, modes de transfert, énergies renouvelables (L7308-7311) | identifier les formes d'énergie et leurs conversions | `link-graph` (chaîne énergétique), `bucket` (renouvelable / non renouvelable), `match-pairs` |
| **P5 Optique** — sources, propagation rectiligne, ombres, chambre noire, couleurs, IR et UV (L7313-7323) | appliquer la propagation rectiligne ; expliquer la décomposition de la lumière blanche | `ray-trace` (ombre et pénombre), `predict-reveal` (chambre noire), `bucket` (transparent / translucide / opaque), `order-steps` (couleurs du spectre) |
| **P6 La Terre et l'Univers** — système solaire, saisons, éclipses, phases de la Lune (L7325-7329) | expliquer les phases de la Lune et les éclipses | `order-steps` (phases), `predict-reveal` (alignement Soleil-Terre-Lune), `hotspot`, `swipe-tf` |
| **C1 La matière** — mélanges, corps purs, atome, ion, molécule, mole, N_A, masse molaire, volume molaire (L7335-7341) | classer mélanges et corps purs ; écrire un symbole d'ion ; appliquer n = m/M = V/Vm = N/N_A | `bucket`, `molecule-build` (modèles éclatés et compacts), `numeric`, `match-pairs` (formule ↔ nom) |
| **C2 Les solutions** — dissolution, concentrations massique et molaire, saturation, solubilité (L7343-7345) | calculer C et Cm ; reconnaître une solution saturée | `numeric`, `slider-sim` (sel ajouté jusqu'à saturation), `protocol-order` (préparer une solution titrée) |
| **C3 Réaction chimique** — réactifs et produits, réaction exo- ou endothermique, catalyseur, conservation, équation, réactif limitant (L7347-7350) | écrire et équilibrer une équation ; trouver le réactif limitant | `balance-eq`, `table-fill` (bilan de matière), `bucket` (spontanée / amorcée), `predict-reveal` (masse conservée) |
| **C4 Hydrocarbures** — alcanes, alcènes, alcynes, pétrole, combustion (L7352-7355) | reconnaître la famille d'après la formule brute ; équilibrer une combustion | `match-pairs`, `balance-eq`, `swipe-tf` (dangers : CO, effet de serre) |

### Items-échantillons — 1ère
- **`circuit-build`** · P1 — *Construis un circuit où les lampes L1 et L2 sont en dérivation, avec un ampèremètre qui mesure le courant principal.* → **Ampèremètre en série dans la branche principale ; chaque lampe dans sa propre branche.** *Feedback :* « Un ampèremètre se branche toujours en série. Placé dans une seule branche, il ne mesurerait que le courant de cette branche. »
- **`numeric`** · P1, loi des nœuds — *Au nœud N arrivent I₁ = 0,35 A. Repartent I₂ = 0,12 A et I₃. Calcule I₃.* → **0,23 A**. *Feedback :* « La somme des intensités qui arrivent à un nœud est égale à la somme de celles qui en repartent : I₃ = 0,35 − 0,12 = 0,23 A. »
- **`numeric`** · P1, loi des mailles — *Un générateur impose U_PN = 12 V à deux dipôles en série. U_AB = 7,5 V aux bornes du premier. Calcule U_BC.* → **4,5 V**. *Feedback :* « Dans une maille, la somme algébrique des tensions est nulle : U_BC = 12 − 7,5 = 4,5 V. »
- **`bucket`** · C1 — *Classe : eau d'oued, eau du robinet, air, chlorure de sodium pur, cuivre, bronze.* → **Hétérogène : eau d'oued. Homogène : eau du robinet, air, bronze (alliage). Corps pur : chlorure de sodium, cuivre.** *Feedback :* « Un alliage comme le bronze (cuivre + étain) est un mélange homogène, pas un corps pur. »
- **`numeric` + `unit-convert`** · P2 — *Un cube de 100 cm³ a une masse de 270 g. Calcule sa masse volumique en kg/m³.* → **2700 kg/m³** (2,7 g/cm³ accepté avec l'unité g/cm³). *Feedback :* « ρ = m/V = 270/100 = 2,7 g/cm³ = 2700 kg/m³. C'est l'aluminium. »
- **`graph-read`** · P2 — *Courbe de refroidissement de l'eau, de 20 °C à −10 °C. Touche la partie de la courbe où l'eau se solidifie.* → **Le palier horizontal à 0 °C.** *Feedback :* « Pendant le changement d'état d'un corps pur, la température reste constante : c'est le palier. »
- **`numeric`** · P3 — *Calcule le poids d'un sac de 500 g (g = 9,8 N/kg).* → **4,9 N**. *Feedback :* « P = m·g, avec m en kilogrammes : 0,5 × 9,8 = 4,9 N. Erreur fréquente : garder 500 g, ce qui donne 4900 N. »
- **`slider-sim`** · P3, loi de Hooke — *Ressort de raideur k = 25 N/m. Accroche des masses jusqu'à un allongement x = 4 cm. Quelle est la tension du ressort ?* → **1 N**. *Feedback :* « T = k·x = 25 × 0,04 = 1 N : l'allongement doit être en mètres. »
- **`vector-draw`** · P3 — *Représente le poids (4 N) d'une boule suspendue. Échelle : 1 cm ↔ 2 N.* → **Origine en G, vertical, vers le bas, longueur 2 cm.** *Feedback :* « Le poids a toujours pour origine le centre de gravité. Il est vertical et dirigé vers le bas. »
- **`order-steps`** · P6 — *Range les phases de la Lune à partir de la nouvelle lune.* → **Nouvelle lune → premier croissant → premier quartier → gibbeuse croissante → pleine lune → gibbeuse décroissante → dernier quartier → dernier croissant.** *Feedback :* « La partie éclairée que nous voyons grandit puis diminue en 29,5 jours environ. »
- **`numeric`** · C1 — *Combien de moles y a-t-il dans 9 g d'eau ? (M(H₂O) = 18 g/mol)* → **0,5 mol**. *Feedback :* « n = m/M = 9/18 = 0,5 mol, soit 0,5 × 6,02·10²³ = 3,01·10²³ molécules. »
- **`numeric`** · C2 — *On dissout 5,85 g de NaCl (M = 58,5 g/mol) dans 250 mL d'eau. Concentration molaire ?* → **0,4 mol/L**. *Feedback :* « n = 0,1 mol, donc C = n/V = 0,1/0,250 = 0,4 mol·L⁻¹. Concentration massique : 23,4 g·L⁻¹. »
- **`balance-eq`** · C4 — *Équilibre la combustion du propane : _C₃H₈ + _O₂ → _CO₂ + _H₂O.* → **1, 5, 3, 4**. *Feedback :* « Équilibre d'abord C (3 CO₂), puis H (4 H₂O), puis O : 6 + 4 = 10 atomes, donc 5 O₂. »
- **`table-fill`** · C3 — *2 H₂ + O₂ → 2 H₂O. On part de 3 mol de H₂ et de 1 mol de O₂. Complète l'état final.* → **H₂ : 1 mol ; O₂ : 0 ; H₂O : 2 mol. Réactif limitant : O₂.** *Feedback :* « 1 mol de O₂ consomme seulement 2 mol de H₂ : O₂ s'épuise en premier. »
- **`match-pairs`** · C4 — *Associe chaque formule à sa famille : CH₄, C₂H₆, C₂H₄, C₂H₂.* → **CH₄ et C₂H₆ : alcanes (CₙH₂ₙ₊₂) ; C₂H₄ : alcène (CₙH₂ₙ) ; C₂H₂ : alcyne (CₙH₂ₙ₋₂).**

---

## A2. 2ème année Sciences — physique (L7997-8114) et chimie (L8115-8194)
*Physique 54 h en 22 chapitres ; chimie 32 h en 18 leçons.*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| **Ch.1 Puissance et énergie électriques** (L8005-8009) | P = UI, W = PΔt ; lire un compteur et une facture STEG | `numeric`, `unit-convert` (J ↔ kWh), `slider-sim` (appareils allumés → kWh et coût), `swipe-tf` (effet Joule) |
| **Ch.2 Conductibilité** (L8011-8015) | classer les conducteurs ; rôle du rhéostat ; effet de la température | `bucket`, `predict-reveal` (métal chauffé : R augmente ; thermistance CTN : R diminue), `slider-sim` (rhéostat → éclat de la lampe) |
| **Ch.3-4 Récepteurs passifs** — caractéristique, loi d'Ohm, code des couleurs, associations (L8017-8024) | tracer et exploiter U = f(I) ; R = U/I ; Réq en série et en parallèle | `graph-read`, `slider-sim` (tracé point par point), `match-pairs` (anneaux de couleur ↔ valeur), `numeric`, `circuit-build` |
| **Ch.5-6 Récepteurs actifs, générateur** — U = E' + r'I, U = E − rI, rendement (L8026-8033) | déterminer E et r graphiquement ; calculer un rendement | `graph-read`, `numeric`, `bucket` (générateur / récepteur actif / récepteur passif) |
| **Ch.7 Loi de Pouillet** — point de fonctionnement (L8035-8037) | trouver le point de fonctionnement graphiquement ou par le calcul | `graph-read` (intersection de deux caractéristiques), `numeric`, `slider-sim` |
| **Ch.8 Courant alternatif** — période, fréquence, valeur efficace, sécurité, transformateur, redressement (L8039-8044) | lire un oscillogramme ; Um = U√2 ; règles de sécurité | `scope-read`, `numeric`, `predict-reveal` (diode, puis pont de diodes), `swipe-tf` (sécurité) |
| **Ch.9-10 Interactions, équilibre sous trois forces** (L8048-8054) | faire le bilan des forces ; somme vectorielle nulle | `vector-draw` (fermer le triangle des forces), `bucket` (forces intérieures / extérieures), `numeric` |
| **Ch.11 Rotation autour d'un axe fixe** — moment, couple, leviers (L8056-8059) | appliquer le théorème des moments | `slider-sim` (levier : déplacer une masse jusqu'à l'équilibre), `numeric`, `mcq` (bras de levier) |
| **Ch.12 Cinématique** — MRUV, MCU (L8061-8063) | exploiter une chronophotographie ; calculer ω, T, N | `graph-read` (chronophotographie), `numeric`, `bucket` (uniforme / accéléré / ralenti) |
| **Ch.13-14 Hydrostatique, Archimède** (L8065-8072) | ΔP = ρgΔh ; vases communicants ; poussée d'Archimède | `numeric`, `predict-reveal` (flotte ou coule), `slider-sim` (profondeur → pression) |
| **Ch.15-18 Énergies et travail** — énergie cinétique, énergie potentielle, énergie thermique, W = F·AB·cos α (L8076-8089) | identifier les facteurs ; calculer un travail ; dire s'il est moteur ou résistant | `numeric`, `bucket` (travail moteur / résistant / nul), `slider-sim` (barres d'énergie d'une bille sur une piste), `bucket` (conduction / convection / rayonnement) |
| **Ch.19-20 Réflexion, réfraction** (L8093-8100) | lois de Descartes ; angle limite ; réflexion totale | `ray-trace`, `numeric`, `predict-reveal` (fibre optique) |
| **Ch.21 Gravitation universelle** (L8104-8105) | F = G·m·m'/d² ; effet de la distance | `mcq`, `numeric`, `slider-sim` (d ×2 → F ÷4) |
| **Ch.22 Pression atmosphérique, météo** (L8107-8109) | lire une carte (D et A) | `hotspot`, `swipe-tf` |
| **Chimie Th. I, L1-L5** — atome, élément, couches K-L-M, Lewis, tableau périodique (L8123-8140) | lire ᴬ_Z X ; écrire une formule électronique ; représenter une molécule en Lewis ; situer un élément | `numeric` (p, n, e), `table-fill` (K, L, M), `molecule-build` (Lewis), `hotspot` (tableau périodique) |
| **Chimie Th. II, L1-L3** — électrolytes, précipitation, tests d'ions (L8144-8153) | écrire une équation de dissolution ou de précipitation ; identifier un ion | `balance-eq`, `match-pairs` (ion ↔ couleur du précipité), `predict-reveal` (tube à essai + soude) |
| **Chimie Th. II, L4-L9** — acides, bases, Ke, pH, acides forts et faibles, dosage (L8155-8172) | relier pH et [H₃O⁺] ; doser un acide avec un indicateur | `numeric`, `slider-sim` (burette + BBT), `bucket` (acide / basique / neutre), `protocol-order` |
| **Chimie Th. III** — nomenclature, substitution et addition, polymères, déchets plastiques (L8176-8189) | nommer un hydrocarbure ; écrire une réaction d'addition ; reconnaître un polymère | `molecule-build`, `mcq`, `bucket` (polymère naturel / synthétique), `order-steps` (gestion des déchets) |

### Items-échantillons — 2ème Sciences
- **`numeric`** · Ch.1 — *Une lampe de 60 W reste allumée 5 h. Énergie consommée en kWh ?* → **0,3 kWh**. *Feedback :* « W = P·Δt = 60 W × 5 h = 300 Wh = 0,3 kWh (soit 1,08·10⁶ J). »
- **`match-pairs`** · Ch.3 — *Anneaux marron, noir, rouge : quelle valeur ?* → **1 kΩ**. *Feedback :* « Marron = 1, noir = 0, rouge = ×10², donc 10 × 100 = 1000 Ω. »
- **`numeric`** · Ch.4 — *R₁ = 100 Ω et R₂ = 300 Ω en parallèle. Résistance équivalente ?* → **75 Ω**. *Feedback :* « 1/Réq = 1/100 + 1/300 = 4/300. En parallèle, Réq est toujours plus petite que la plus petite des résistances. »
- **`graph-read`** · Ch.6 — *Caractéristique U = f(I) d'une pile : touche les deux points utiles, puis donne E et r.* (Points (0 ; 9 V) et (1 A ; 7,5 V).) → **E = 9 V ; r = 1,5 Ω**. *Feedback :* « E est l'ordonnée à l'origine ; r est l'opposé de la pente : (9 − 7,5)/1 = 1,5 Ω. »
- **`numeric`** · Ch.7 — *Générateur (E = 12 V, r = 1 Ω), moteur (E' = 6 V, r' = 2 Ω) et résistor R = 9 Ω, en série. Calcule I.* → **0,5 A**. *Feedback :* « Loi de Pouillet : I = (E − E')/(r + r' + R) = 6/12 = 0,5 A. »
- **`scope-read`** · Ch.8 — *Sinusoïde : amplitude de 3 divisions à 2 V/div ; période de 4 divisions à 5 ms/div. Donne Um, N et U.* → **Um = 6 V ; N = 50 Hz ; U ≈ 4,24 V**. *Feedback :* « T = 4 × 5 = 20 ms, donc N = 1/T = 50 Hz. La valeur efficace vaut U = Um/√2. »
- **`slider-sim`** · Ch.11 — *Levier : 20 N accrochés à 30 cm de l'axe. Fais glisser le contrepoids de 40 N jusqu'à l'équilibre.* → **15 cm**. *Feedback :* « Théorème des moments : 20 × 0,30 = 40 × d, donc d = 0,15 m. »
- **`numeric`** · Ch.12 — *Un disque tourne à 3000 tr/min. Calcule sa vitesse angulaire.* → **≈ 314 rad/s**. *Feedback :* « N = 3000/60 = 50 tr/s, donc ω = 2πN ≈ 314 rad/s et T = 0,02 s. »
- **`numeric`** · Ch.13 — *Différence de pression entre la surface et 2 m de profondeur dans l'eau (g = 10 N/kg) ?* → **2·10⁴ Pa**. *Feedback :* « ΔP = ρ·g·Δh = 1000 × 10 × 2. »
- **`predict-reveal`** · Ch.14 — *Un cube de 50 cm³ est totalement immergé dans l'eau. Que vaut la poussée d'Archimède ?* → **0,5 N**. *Feedback :* « F_A = ρ_eau·V·g = 1000 × 50·10⁻⁶ × 10. Elle ne dépend pas de la masse du cube. »
- **`numeric`** · Ch.18 — *Une force de 50 N tire un chariot sur 4 m. Elle fait un angle de 60° avec le déplacement. Travail ?* → **100 J (travail moteur)**. *Feedback :* « W = F·AB·cos α = 50 × 4 × 0,5. »
- **`ray-trace`** · Ch.20 — *Un rayon passe de l'air dans le verre (n = 1,5) sous i₁ = 30°. Oriente le rayon réfracté.* → **i₂ ≈ 19,5°**, le rayon se rapproche de la normale. *Feedback :* « sin i₂ = sin 30°/1,5 = 0,333. Dans le sens verre → air, l'angle limite vaut 41,8°. »
- **`numeric`** · Chimie L1 — *Noyau ²³₁₁Na : combien de protons, de neutrons et d'électrons dans l'atome ?* → **11 p ; 12 n ; 11 e⁻**. *Feedback :* « N = A − Z = 12. L'atome est électriquement neutre : autant d'électrons que de protons. »
- **`table-fill`** · Chimie L3 — *Formule électronique de Cl (Z = 17), puis de l'ion Cl⁻.* → **K² L⁸ M⁷ ; Cl⁻ : K² L⁸ M⁸**. *Feedback :* « Cl gagne un électron pour satisfaire la règle de l'octet. »
- **`molecule-build`** · Chimie L4 — *Construis la représentation de Lewis de H₂O.* → **O central, deux liaisons O–H, deux doublets non liants sur O.**
- **`match-pairs`** · Chimie L3 — *Ion testé ↔ résultat :* Cu²⁺ + soude, Fe²⁺ + soude, Fe³⁺ + soude, Cl⁻ + nitrate d'argent, SO₄²⁻ + chlorure de baryum, Na⁺ à la flamme. → **précipité bleu ; vert ; rouille ; blanc qui noircit à la lumière ; blanc ; flamme jaune.**
- **`slider-sim`** · Chimie L9 — *Dosage de 20 mL de HCl par de la soude à 0,1 mol/L, en présence de BBT. Verse jusqu'au virage, puis calcule Ca.* (Virage à 15 mL.) → **Ca = 0,075 mol/L**. *Feedback :* « À l'équivalence, Ca·Va = Cb·VbE. Le BBT passe du jaune au vert, puis au bleu. »
- **`molecule-build`** · Chimie Th. III — *Nomme CH₃–CH(CH₃)–CH₂–CH₃.* → **2-méthylbutane**. *Feedback :* « La chaîne la plus longue compte 4 carbones et porte un méthyle en position 2 (le plus petit indice possible). »

---

## A3. 2ème année Technologies de l'informatique — différences avec 2ème Sciences (L8427-8575)
*Physique 61,5 h : l'électricité est renforcée (L8433-8438) ; pas de gravitation ni de poussée d'Archimède. Chimie 20,5 h, réduite à la matière, au pH et aux plastiques (L8525-8530).*
Les chapitres communs (puissance, conductibilité, dipôles, courant alternatif, forces, énergie, lumière, atome, Lewis, tableau périodique) reprennent les types d'exercices de **A2**. Seuls les ajouts sont détaillés ici.

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| **Ch.3 Dipôles passifs et actifs** (regroupés), point de fonctionnement (L8449-8457) | mêmes compétences que les chapitres 3 à 7 de 2ème Sciences | `graph-read`, `numeric`, `circuit-build` |
| **Ch.4 La diode, la diode Zener** (L8459-8462) | lire I = f(U) ; tension de seuil ; stabilisation par une Zener | `graph-read`, `slider-sim` (tension d'entrée variable → sortie stabilisée), `predict-reveal` (diode passante ou bloquée), `circuit-build` |
| **Ch.5 Le transistor** — NPN et PNP, β, régimes bloqué/passant/saturé, détecteurs (L8464-8477) | calculer β = I_C/I_B ; identifier le régime ; analyser une chaîne de détection | `numeric`, `bucket` (bloqué / passant / saturé), `label-diagram` (B, C, E), `circuit-build` (détecteur d'obscurité), `graph-read` (réseau de caractéristiques) |
| **Ch.3 Pression** (hydrostatique + météo) (L8496-8498) | comme les chapitres 13 et 22 de 2ème Sciences | `numeric`, `hotspot` |
| **Chimie P2 : pH et dilution, réactions des acides et des bases** (L8552-8559) | classer selon le pH ; effet de la dilution ; acide + métal → H₂ | `slider-sim` (dilution → pH), `predict-reveal` (zinc + HCl), `bucket` |
| **Chimie P3 : matières plastiques** (L8563-8569) | thermoplastique / thermodurcissable ; filières de valorisation | `bucket`, `order-steps` (recyclage mécanique), `swipe-tf` |

### Items-échantillons — 2ème TI
- **`numeric`** · Ch.5 — *Un transistor NPN a I_B = 50 µA et I_C = 10 mA. Calcule β.* → **200**. *Feedback :* « β = I_C/I_B = 10·10⁻³ / 50·10⁻⁶. Convertis d'abord dans la même unité. »
- **`bucket`** · Ch.5 — *Range chaque situation : I_B = 0 ; I_C = β·I_B ; V_CE ≈ 0 et I_C < β·I_B.* → **Bloqué ; linéaire (passant) ; saturé.** *Feedback :* « En commutation, on n'utilise que les régimes bloqué (interrupteur ouvert) et saturé (interrupteur fermé). »
- **`slider-sim`** · Ch.4 — *Fais varier la tension d'entrée de 8 à 15 V, en amont d'une diode Zener de 5,6 V. Que devient la tension de sortie ?* → **Elle reste à 5,6 V.** *Feedback :* « En polarisation inverse, au-delà de U_Z, la Zener maintient une tension constante : c'est la stabilisation. »
- **`predict-reveal`** · Chimie P2 — *On dilue 10 fois une solution d'acide chlorhydrique de pH = 2. Prédiction ?* → **pH = 3.** *Feedback :* « La dilution rapproche le pH de 7. Pour un acide fort, diluer 10 fois augmente le pH d'une unité. »
- **`bucket`** · Chimie P3 — *Classe : polyéthylène, PVC, polystyrène, bakélite, résine époxy.* → **Thermoplastiques : PE, PVC, PS. Thermodurcissables : bakélite, époxy.** *Feedback :* « Seuls les thermoplastiques se ramollissent à la chaleur : ce sont eux qu'on recycle mécaniquement. »
- **`order-steps`** · Chimie P3 — *Ordonne le recyclage mécanique.* → **Collecte → tri → broyage → lavage → fusion et extrusion → granulés.**

---

## A4. 3ème Mathématiques et 3ème Sciences expérimentales (L9693-9814 ; L10156-10259)
*5 h, coef. 4 dans les deux sections. Colonne « Sect. » : M = Math, SE = Sc. exp., M+SE = les deux.*

| Chapitre | Sect. | Compétences | Types d'exercices |
|---|---|---|---|
| **Interaction électrique** — loi de Coulomb, champ E, F = qE, lignes de champ, champ uniforme (L9703-9711, L10168-10170) | M+SE | calculer F ; représenter E ; prévoir une attraction ou une répulsion | `numeric`, `vector-draw`, `slider-sim` (charges déplaçables → vecteurs), `hotspot` (spectre) |
| **Interaction magnétique** — Œrsted, spectre, B, champ terrestre, bobine plate (L9712-9721, L10172-10175) | M+SE | orienter B ; reconnaître les pôles | `vector-draw`, `predict-reveal` (aiguille au-dessus d'un fil), `mcq` |
| **Force de Laplace** — F = I·ℓ ∧ B, moteur à courant continu (L9722-9724, L10177-10179) | M+SE | trouver le sens de F (main droite) ; calculer F | `vector-draw` (en 3D), `numeric`, `predict-reveal` (rails de Laplace), `label-diagram` (moteur) |
| **Interaction gravitationnelle, interaction forte** (à vérifier) (L9726-9730) | M+SE | g en fonction de l'altitude ; cohésion du noyau | `numeric`, `mcq` |
| **Cinématique** — vecteurs position, vitesse et accélération, Frenet, MRU, MRUV, mouvement sinusoïdal (L9734-9743, L10188-10193) | M+SE | exploiter les lois horaires ; v² − v₀² = 2aΔx ; lire Xm, ω, φ | `graph-read` (x(t), v(t)), `numeric`, `match-pairs` (équation ↔ grandeurs), `vector-draw` (a_t et a_n) |
| **Dynamique** — 2e loi de Newton, plan incliné, frottement (L9744-9747, L10194-10196) | M+SE | bilan des forces → accélération | `slider-sim` (angle et frottement), `vector-draw`, `numeric` |
| **Rotation autour d'un axe fixe** — moment d'inertie, ΣM = Jθ̈ (L9748-9750) | M | relation fondamentale de la rotation ; énergie cinétique ½Jω² | `numeric`, `slider-sim` (masses écartées → J), `predict-reveal` |
| **Énergie cinétique** — théorème de l'énergie cinétique (L9751-9755, L10198-10199) | M+SE | appliquer le TEC | `numeric`, `slider-sim` (barres d'énergie), `bucket` (forces qui travaillent ou non) |
| **Mouvements dans les champs** — projectile, canon à électrons, déviation, force de Lorentz, cyclotron (L9756-9763, L10201-10204) | M+SE | trajectoire parabolique ; Ec = eU ; R = mv/(|q|B) | `slider-sim` (v₀, α → portée), `numeric`, `vector-draw` (force de Lorentz), `predict-reveal` |
| **Lentilles et images** (à vérifier) (L9766-9767, L10208-10209) | M+SE | construire une image ; relation de conjugaison ; grandissement | `ray-trace`, `numeric`, `slider-sim` (objet déplacé → image) |
| **Oxydoréduction** — couples redox, classification, nombre d'oxydation (L9771-9779, L10213-10218) | M+SE | écrire les demi-équations ; prévoir une réaction | `balance-eq`, `predict-reveal` (métal dans une solution ionique), `order-steps` (échelle des pouvoirs réducteurs), `numeric` (n.o.) |
| **Acides et bases de Brönsted** (L9780-9781, L10220-10221) | M+SE | couples acide/base ; ampholytes | `match-pairs`, `bucket`, `balance-eq` |
| **Analyse des composés organiques** (L9783-9784, L10223-10224) | M+SE | trouver la formule brute à partir des pourcentages massiques | `numeric`, `table-fill` |
| **Alcools** — classes, nomenclature, oxydation ménagée, éthylotest (L9786-9795, L10226-10229) | M+SE | classer et nommer ; prévoir le produit d'oxydation | `bucket`, `molecule-build`, `predict-reveal` (tests à la DNPH et au réactif de Schiff), `link-graph` |
| **Acides carboxyliques** — estérification (L9796-9803, L10231-10235) ; **dérivés d'acides** (SE) | M+SE | nommer ; estérification lente et limitée ; groupes fonctionnels | `molecule-build`, `match-pairs`, `graph-read` (rendement en fonction du temps) |
| **Amines** — classes, basicité (L10237-10240) ; **acides aminés et protéines** (L10242-10243) | SE | classer les amines ; repérer la liaison peptidique | `bucket`, `molecule-build`, `hotspot` |
| **Mesure en chimie** — dosages, conductimétrie (L9804-9805, L10247-10248) | M+SE | exploiter une courbe d'étalonnage | `graph-read`, `slider-sim` |
| **Avancement d'une réaction** (L10250-10251) | SE | tableau d'avancement ; xmax ; réactif limitant | `table-fill`, `numeric` |

### Items-échantillons — 3ème Math et Sc. exp.
- **`numeric`** · Coulomb — *q = 2 µC et q' = −3 µC sont à 3 cm l'une de l'autre (k = 9·10⁹ SI). Intensité de la force ?* → **60 N (attractive)**. *Feedback :* « F = k·|q·q'|/r² = 9·10⁹ × 6·10⁻¹² / 9·10⁻⁴. Deux charges de signes contraires s'attirent. »
- **`vector-draw`** · Laplace — *Les rails sont horizontaux. Le courant va de A vers B (axe +x) ; B est vertical vers le haut (axe +z). Trace F.* → **F selon −y**. *Feedback :* « F = I·ℓ ∧ B : avec ℓ selon x et B selon z, x ∧ z = −y. Vérifie avec la règle de la main droite. »
- **`numeric`** · Laplace — *I = 5 A, ℓ = 10 cm, B = 0,1 T, conducteur perpendiculaire à B. Intensité de F ?* → **0,05 N**.
- **`graph-read`** · Cinématique — *Courbe v(t) : v passe de 2 à 8 m/s en 3 s. Trace la pente et donne a.* → **a = 2 m/s²**. *Feedback :* « Pour un MRUV, l'accélération est la pente de v(t). »
- **`match-pairs`** · Mouvement sinusoïdal — *x(t) = 0,02 sin(10πt + π/2), en m. Associe chaque grandeur à sa valeur.* → **Xm = 2 cm ; ω = 10π rad/s ; T = 0,2 s ; N = 5 Hz ; φ = π/2 rad.**
- **`slider-sim`** · Dynamique — *Plan incliné sans frottement, g = 10 m/s². Règle α pour obtenir a = 5 m/s².* → **α = 30°**. *Feedback :* « a = g·sin α, donc sin α = 0,5. Ajoute du frottement : a diminue. »
- **`numeric`** · TEC — *Un solide de 2 kg part du repos et tombe de 5 m sans frottement. Vitesse finale ?* → **10 m/s**. *Feedback :* « ½mv² = mgh, d'où v = √(2gh) = √100. La masse se simplifie. »
- **`slider-sim`** · Projectile — *v₀ = 10 m/s, g = 10 m/s². Trouve l'angle qui donne la plus grande portée, et cette portée.* → **α = 45° ; 10 m**. *Feedback :* « Portée = v₀²·sin 2α / g, maximale quand sin 2α = 1. »
- **`numeric`** · Champ magnétique — *Proton (m = 1,67·10⁻²⁷ kg, q = 1,6·10⁻¹⁹ C), v = 10⁶ m/s, B = 0,1 T perpendiculaire à v. Rayon de la trajectoire ?* → **≈ 10,4 cm**. *Feedback :* « R = mv/(|q|B) : un mouvement circulaire uniforme, car la force de Lorentz ne travaille pas. »
- **`numeric`** · Champ électrique — *Électron accéléré sous U = 1000 V depuis le repos. Énergie cinétique acquise ?* → **1,6·10⁻¹⁶ J**, soit v ≈ 1,88·10⁷ m/s. *Feedback :* « W = |q|·U = Ec. »
- **`ray-trace`** · Lentilles — *Lentille convergente, f' = 10 cm ; objet placé à 30 cm devant elle. Place l'image.* → **À 15 cm derrière la lentille, réelle, renversée, γ = −0,5**. *Feedback :* « 1/OA' − 1/OA = 1/f', avec OA = −30 cm, donc OA' = 15 cm. »
- **`numeric`** · Rotation (M) — *Un disque (J = 0,02 kg·m²) subit un couple moteur M = 0,1 N·m. Accélération angulaire ?* → **5 rad/s²**. *Feedback :* « ΣM = J·θ̈. »
- **`balance-eq`** · Oxydoréduction — *Équilibre en milieu acide : _MnO₄⁻ + _Fe²⁺ + _H₃O⁺ → _Mn²⁺ + _Fe³⁺ + _H₂O.* → **1, 5, 8, 1, 5, 12**. *Feedback :* « MnO₄⁻ capte 5 électrons et chaque Fe²⁺ en cède 1. Vérifie aussi les charges : 17+ de chaque côté. »
- **`predict-reveal`** · Classification — *On plonge une lame de zinc dans une solution de sulfate de cuivre, puis une lame de cuivre dans une solution de sulfate de zinc. Où se passe-t-il quelque chose ?* → **Seulement pour le zinc dans Cu²⁺ : dépôt rouge de cuivre, la solution se décolore.** *Feedback :* « Zn est plus réducteur que Cu, donc Zn + Cu²⁺ → Zn²⁺ + Cu. La réaction inverse n'a pas lieu. »
- **`numeric`** · Nombre d'oxydation — *n.o. de Cr dans Cr₂O₇²⁻ ?* → **+VI**. *Feedback :* « 2x + 7 × (−2) = −2, donc x = +6. »
- **`numeric`** · Analyse — *Composé CₓHᵧO : %C = 64,86 ; %H = 13,51 ; M = 74 g/mol. Formule brute ?* → **C₄H₁₀O**. *Feedback :* « x = 0,6486 × 74/12 = 4 ; y = 0,1351 × 74 = 10 ; le reste, 16 g, correspond à 1 O. »
- **`bucket`** · Alcools — *Classe : butan-1-ol, butan-2-ol, 2-méthylpropan-2-ol.* → **Primaire, secondaire, tertiaire.** *Feedback :* « La classe dépend du nombre de carbones liés au carbone qui porte –OH. »
- **`predict-reveal`** · Oxydation ménagée — *Propan-2-ol + dichromate de potassium en milieu acide : quels tests seront positifs ?* → **DNPH positive, réactif de Schiff négatif : on obtient une cétone (propanone).** *Feedback :* « Un alcool secondaire donne une cétone, qui ne s'oxyde pas davantage. »
- **`bucket`** · Amines (SE) — *CH₃–NH₂, (CH₃)₂NH, (CH₃)₃N.* → **Primaire, secondaire, tertiaire.**
- **`table-fill`** · Avancement (SE) — *CH₄ + 2 O₂ → CO₂ + 2 H₂O, avec n(CH₄) = 0,3 mol et n(O₂) = 0,5 mol. Complète l'état final.* → **xmax = 0,25 mol (O₂ limitant). CH₄ : 0,05 ; O₂ : 0 ; CO₂ : 0,25 ; H₂O : 0,5.**
- **`graph-read`** · Conductimétrie — *Courbe d'étalonnage G = f(C). Une solution inconnue a G = 1,2 mS. Lis sa concentration.* → **La valeur de C lue sur la droite** (tolérance d'une demi-graduation). *Feedback :* « En solution diluée, G est proportionnelle à C. »

---

## A5. 3ème Sciences techniques (L10597-10690)
*Physique : même tronc que A4 (interactions, Laplace, cinématique, dynamique, rotation à vérifier, énergie cinétique, champs, optique), plus l'**amplificateur opérationnel**. Chimie : solutions, redox avec la corrosion, Brönsted, mesure, chimie organique (hydrocarbures, alcools, acides).*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| **1 à 8 : interactions, Laplace, mouvements** (L10603-10636) | comme en A4 | ceux de A4 |
| **9 : AOP** — modèle idéal, montages non inverseur, suiveur, inverseur, sommateur (L10638-10642) | calculer Us/Ue ; reconnaître un montage ; tenir compte de la saturation | `label-diagram` (brochage : E+, E−, S, ±Vcc), `numeric`, `match-pairs` (schéma ↔ formule), `slider-sim` (Ue → Us, saturation), `circuit-build` |
| **11 : solutions acides et basiques** (L10649-10655) | pH, acides et bases forts ou faibles, dosage | ceux de A2 (Th. II) |
| **12 : oxydoréduction et corrosion** (L10657-10665) | classification ; protection contre la corrosion | `predict-reveal` (clou dans l'eau salée ; avec du zinc), `balance-eq`, `bucket` |
| **13 à 15 : Brönsted, mesure, chimie organique** (L10667-10686) | comme en A4 (pas d'amines) | ceux de A4 |

### Items-échantillons — 3ème Sc. techniques
- **`numeric`** · AOP — *Amplificateur non inverseur : R₁ = 1 kΩ, R₂ = 9 kΩ, Ue = 0,5 V. Us ?* → **5 V**. *Feedback :* « Us = (1 + R₂/R₁)·Ue = 10 × 0,5. »
- **`slider-sim`** · AOP — *Même montage (Vsat ≈ 13 V). Augmente Ue jusqu'à 2 V : que fait Us ?* → **Us plafonne à environ 13 V (saturation).** *Feedback :* « Le modèle linéaire ne vaut que si |Us| < Vsat. »
- **`match-pairs`** · AOP — *Montage ↔ relation : inverseur, suiveur, sommateur inverseur.* → **Us = −(R₂/R₁)·Ue ; Us = Ue ; Us = −R(U₁/R₁ + U₂/R₂).**
- **`predict-reveal`** · Corrosion — *Deux clous de fer dans l'eau salée, l'un entouré d'un fil de zinc. Lequel rouille ?* → **Celui qui est seul. Le zinc, plus réducteur, s'oxyde à la place du fer (anode sacrificielle).**

---

## A6. 3ème Sciences de l'informatique (L10962-11045)
*Pas de force de Laplace. Ajouts : AOP avec comparateur, portes logiques. Chimie : électrolytes, Brönsted et pH, dosage, redox, hydrocarbures et polymérisation.*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| **1-2 : interactions électrique et magnétique** (L10968-10978) | comme en A4 | `vector-draw`, `numeric` |
| **3-5 : mouvements** (contenu à vérifier) (L10980-10988) | cinématique, dynamique, champ uniforme | ceux de A4 |
| **6 : dipôles** (à vérifier) (L10990-10991) | caractéristiques | `graph-read` |
| **7 : AOP** — boucle ouverte et boucle fermée, comparateur (L10993-11004) | reconnaître le régime ; sinusoïde → signal carré | `scope-read`, `slider-sim`, `numeric`, `predict-reveal` |
| **8 : portes logiques** — NON, ET, NAND, OU, NOR, XOR (L11006-11010) | remplir une table de vérité ; reconnaître une porte | `table-fill`, `circuit-build` (assembler des portes), `match-pairs` (symbole ↔ nom), `swipe-tf` |
| **10-12 : électrolytes, pH, dosage** (L11017-11029) | concentrations des ions ; pH ; équivalence | `numeric`, `slider-sim`, `balance-eq` |
| **13-14 : oxydoréduction, hydrocarbures, polymérisation** (L11031-11040) | comme en A2 et A4 | `balance-eq`, `molecule-build` |

### Items-échantillons — 3ème Sc. informatique
- **`table-fill`** · Portes — *Table de vérité de NAND pour (A, B) = 00, 01, 10, 11.* → **1, 1, 1, 0.** *Feedback :* « NAND = NON(ET) : la sortie ne vaut 0 que si les deux entrées valent 1. »
- **`circuit-build`** · Portes — *Réalise une porte NON avec une seule porte NAND.* → **Les deux entrées reliées entre elles.** *Feedback :* « NAND(A, A) = NON(A) : la NAND est une porte universelle. »
- **`predict-reveal`** · Comparateur — *On envoie une sinusoïde de 5 V d'amplitude sur l'entrée E+ d'un AOP en boucle ouverte, avec E− reliée à la masse. Forme de Us ?* → **Signal carré entre +Vsat et −Vsat.**
- **`numeric`** · Électrolytes — *Solution de Al₂(SO₄)₃ à 0,1 mol/L. Calcule [Al³⁺] et [SO₄²⁻].* → **0,2 mol/L et 0,3 mol/L**. *Feedback :* « Al₂(SO₄)₃ → 2 Al³⁺ + 3 SO₄²⁻. »

---

## A7. 3ème Sport — sciences physiques (L11931-11945)
*Physique : translation (cinématique, dynamique, chute libre, projectile) et rotation. Chimie : oxydoréduction, Brönsted, chimie organique (analyse, alcanes, alcènes, alcynes, polymérisation).*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| **Translation : cinématique et dynamique** (L11933-11937) | lois horaires, 2e loi de Newton, projectile | `graph-read`, `slider-sim` (lancer du poids), `numeric`, `vector-draw` |
| **Rotation autour d'un axe fixe** (L11938) | vitesse angulaire, moment | `numeric`, `slider-sim` |
| **Oxydoréduction ; Brönsted** (L11940-11941) | couples, demi-équations | `balance-eq`, `predict-reveal`, `match-pairs` |
| **Chimie organique** — analyse, alcanes, alcènes, alcynes, polymères (L11942) | nommer ; substitution, addition, combustion | `molecule-build`, `balance-eq`, `bucket` |

### Items-échantillons — 3ème Sport
- **`slider-sim`** · Projectile — *Lancer du poids, v₀ = 12 m/s, g = 10 m/s² (départ au niveau du sol). Règle l'angle pour maximiser la portée.* → **45° ; 14,4 m**. *Feedback :* « En réalité, le poids part d'environ 2 m de haut : l'angle optimal est alors un peu inférieur à 45°. »
- **`graph-read`** · Cinématique — *Courbe v(t) d'un sprinteur : touche la phase où le mouvement est uniforme.* → **Le plateau horizontal.**
- **`balance-eq`** · Organique — *Combustion complète de l'éthène : _C₂H₄ + _O₂ → _CO₂ + _H₂O.* → **1, 3, 2, 2.**

---

## A8. Bac Mathématiques et Bac Sciences expérimentales (L12374-12640 ; L12961-13168)
*5 h, coef. 4, épreuve de 3 h (chimie 7 pts, physique 13 pts). « Sect. » : M = Math, SE = Sc. exp., M+SE = les deux.*

| Chapitre | Sect. | Compétences | Types d'exercices |
|---|---|---|---|
| **Ph.1 Condensateur, dipôle RC** — q = Cu, C = εS/e, E = ½Cu², uC(t), τ = RC (L12392-12407, L12977-12988) | M+SE | exploiter uC(t) ; trouver τ (tangente ou 63 %) ; énergie stockée | `slider-sim` (R, C → courbe), `graph-read` (tangente à l'origine), `numeric`, `predict-reveal` (R doublée) |
| **Ph.2 Bobine, dipôle RL** — loi de Lenz, e = −L di/dt, τ = L/R, ½Li² (L12409-12422, L12990-12995) | M+SE | prévoir le sens du courant induit ; établissement du courant | `predict-reveal` (aimant approché d'une bobine), `graph-read`, `numeric`, `slider-sim` |
| **Ph.3 Oscillations libres RLC et LC** — régimes, T₀ = 2π√(LC), énergie (L12424-12432, L12997-13001) | M+SE | reconnaître le régime ; calculer T₀ ; échanges d'énergie | `bucket` (pseudopériodique / apériodique), `numeric`, `slider-sim` (R → amortissement ; barres EC/EL), `graph-read` |
| **Ph.4 Oscillations forcées RLC** — déphasage, Im(N), résonance d'intensité (de charge en SE), Q, puissance (L12434-12453, L13003-13009) | M+SE (charge : SE) | lire un déphasage ; trouver N₀ ; dire si le circuit est inductif ou capacitif | `scope-read`, `slider-sim` (balayage en fréquence), `graph-read` (bande passante), `numeric`, `bucket` (capacitif / inductif / résistif) |
| **Ph.5 Pendule élastique libre** — T₀ = 2π√(m/k), énergie mécanique (L12455-12465, L13011-13014) | M+SE | facteurs de la période ; conservation de l'énergie | `slider-sim` (m, k, h), `numeric`, `graph-read` (x(t) → T₀, Xm) |
| **Ph.6 Pendule élastique forcé** — résonance d'élongation, analogie électrique-mécanique (L12467-12481, L13016-13027) | M+SE | résonance aiguë ou floue ; analogies | `match-pairs` (L ↔ m, C ↔ 1/k, R ↔ h, q ↔ x), `slider-sim`, `graph-read` |
| **Ph.7 Ondes mécaniques progressives** — célérité, λ = vT, double périodicité (L12483-12495, L13029-13033) | M+SE | λ ; retard ; points en phase ou en opposition de phase | `numeric`, `slider-sim` (corde vibrante), `graph-read` (aspect de la corde / y(t)), `bucket` (transversale / longitudinale) |
| **Ph.8 Diffraction, dispersion** (+ réflexion et réfraction des ondes en M) (L12497-12511, L13035-13044) | M (onde-matière) / SE (lumière) | θ = λ/a ; effet de a ; milieu dispersif | `predict-reveal` (fente plus fine), `numeric`, `slider-sim`, `ray-trace` (réfraction d'une onde, M) |
| **Ph.9 Spectre atomique** — Bohr, Eₙ = −13,6/n² eV, photon (L12513-12522, L13046-13050) | M+SE | calculer ΔE et λ ; émission ou absorption | `numeric`, `hotspot` (diagramme d'énergie : toucher une transition), `match-pairs` (raie ↔ transition), `bucket` |
| **Ph.10 Le noyau** — E = mc², défaut de masse, courbe d'Aston (L12524-12528, L13052-13054) | M+SE | énergie de liaison par nucléon ; stabilité | `numeric`, `graph-read` (courbe d'Aston), `unit-convert` (u ↔ MeV/c²) |
| **Ph.11 Réactions nucléaires** — α, β⁻, β⁺, γ ; décroissance ; fission et fusion (L12530-12542, L13056-13060) | M+SE | compléter une équation (A, Z) ; N(t), demi-vie, activité | `balance-eq` (mode nucléaire), `graph-read` (N(t) → T), `numeric`, `bucket` (fission / fusion) |
| **Ch.1-3 Cinétique** — avancement, vitesse moyenne et instantanée, facteurs, catalyse (L12548-12566, L13066-13084) | M+SE | x(t) ; tangente → vitesse ; effet de T et de C | `table-fill`, `graph-read` (tangente), `slider-sim` (T, C → x(t)), `bucket` (catalyse homogène / hétérogène / enzymatique) |
| **Ch.4-6 Équilibre** — τf, π et K, Le Chatelier (L12568-12585, L13086-13103) | M+SE | comparer π et K → sens d'évolution ; loi de modération | `numeric`, `predict-reveal`, `mcq`, `slider-sim` |
| **Ch.7-9 Acide-base** — Ka, pKa, pH, courbes de dosage, tampons (L12587-12606, L13105-13125) | M+SE | pH d'un acide faible ; exploiter une courbe de dosage ; choisir un indicateur | `numeric`, `graph-read` (équivalence, demi-équivalence), `slider-sim` (dosage pH-métrique), `protocol-order`, `order-steps` (classer selon le pKa) |
| **Ch.10-11 (M) / Ch.12-13 (SE) Piles** — pile Daniell, f.é.m., E°, classement (L12608-12620, L13143-13155) | M+SE | schéma de la pile ; f.é.m. ; sens des électrons | `label-diagram`, `numeric`, `predict-reveal`, `order-steps` (classer selon E°) |
| **Ch.12 Piles alcalines** (L12622-12626) | M | équations aux électrodes | `label-diagram`, `balance-eq` |
| **Ch.10-11 Amides, passages entre dérivés d'acides** (L13127-13141) | SE | nommer ; préparation et hydrolyse ; passages | `molecule-build`, `link-graph`, `match-pairs` |

### Items-échantillons — Bac Math et Sc. exp.
- **`slider-sim`** · RC — *Règle R et C pour obtenir τ = 0,1 s. Vérifie sur la courbe : uC = 63 % de E à t = τ.* → **Par exemple R = 1 kΩ et C = 100 µF.** *Feedback :* « τ = RC. Doubler R ou doubler C double la durée de la charge. »
- **`graph-read`** · RC — *Charge sous E = 6 V. Trace la tangente à l'origine : elle coupe l'asymptote uC = E à t = 2 ms. R = 2 kΩ : calcule C.* → **τ = 2 ms ; C = 1 µF.**
- **`numeric`** · Condensateur — *C = 10 µF chargé sous 12 V. Énergie stockée ?* → **7,2·10⁻⁴ J**. *Feedback :* « E = ½·C·u² = 0,5 × 10⁻⁵ × 144. »
- **`predict-reveal`** · Lenz — *On approche le pôle nord d'un aimant d'une bobine fermée. Quelle face apparaît du côté de l'aimant ?* → **Une face nord : la bobine repousse l'aimant.** *Feedback :* « Le courant induit s'oppose, par ses effets, à la cause qui lui donne naissance. »
- **`numeric`** · RL — *L = 0,5 H, résistance totale 50 Ω, E = 12 V. Calcule τ et l'intensité en régime permanent.* → **τ = 10 ms ; I = 0,24 A.**
- **`numeric`** · LC — *L = 0,1 H, C = 10 µF. Période propre T₀ ?* → **≈ 6,28 ms**. *Feedback :* « T₀ = 2π√(LC) = 2π × 10⁻³ s. L'énergie électrique a pour période T₀/2. »
- **`slider-sim`** · Résonance — *RLC série : L = 0,1 H, C = 1 µF, R = 50 Ω. Balaye N jusqu'au maximum de I, puis calcule Q.* → **N₀ ≈ 503 Hz ; Q ≈ 6,3**. *Feedback :* « À la résonance d'intensité, i et u sont en phase et Z = R. Q = Lω₀/R = U_C/U. »
- **`scope-read`** · Déphasage — *Sur l'oscillogramme, la période occupe 8 divisions et les deux courbes sont décalées d'1 division. Que vaut |φ| ?* → **π/4 rad**. *Feedback :* « |φ| = 2π·Δt/T. Si i est en avance sur u, le circuit est capacitif. »
- **`numeric`** · Pendule élastique — *m = 200 g, k = 20 N/m. Calcule T₀.* → **≈ 0,63 s**. *Feedback :* « T₀ = 2π√(m/k) = 2π × 0,1. La période ne dépend pas de l'amplitude. »
- **`match-pairs`** · Analogie — *Grandeur électrique ↔ grandeur mécanique : L, 1/C, R, q, i.* → **m, k, h, x, v.**
- **`numeric`** · Ondes — *Corde : v = 2 m/s, N = 50 Hz. Calcule λ. Un point M est à 6 cm de la source : comment vibre-t-il par rapport à elle ?* → **λ = 4 cm ; M vibre en opposition de phase.** *Feedback :* « SM/λ = 1,5 : un nombre demi-entier de longueurs d'onde donne l'opposition de phase. »
- **`numeric`** · Diffraction — *λ = 633 nm, fente de largeur a = 0,1 mm, écran à D = 2 m. Largeur de la tache centrale ?* → **≈ 2,53 cm**. *Feedback :* « L = 2λD/a. Une fente plus fine donne une tache plus large. »
- **`numeric`** · Spectre — *Transition n = 3 → n = 2 de l'atome d'hydrogène. Calcule λ (hc = 1240 eV·nm).* → **≈ 656 nm (rouge)**. *Feedback :* « ΔE = 13,6 × (1/4 − 1/9) ≈ 1,89 eV. C'est la raie Hα. »
- **`balance-eq`** · Nucléaire — *Complète : ²³⁵₉₂U + ¹₀n → ¹⁴⁰₅₄Xe + ᴬ_Z Sr + 2 ¹₀n.* → **A = 94 ; Z = 38**. *Feedback :* « On conserve le nombre de masse (236) et le nombre de charge (92). »
- **`graph-read`** · Décroissance — *Courbe N(t) : touche le point où N = N₀/2, puis lis T. Que reste-t-il à t = 3T ?* → **N₀/8.**
- **`graph-read`** · Courbe d'Aston — *Touche la zone des noyaux les plus stables.* → **A ≈ 60 (fer), environ 8,8 MeV par nucléon.** *Feedback :* « La fission (noyaux lourds) et la fusion (noyaux légers) rapprochent les noyaux de ce maximum. »
- **`graph-read`** · Cinétique — *Courbe x(t) : trace la tangente à t = 10 min. Vitesse instantanée ?* → **La pente de la tangente** (tolérance 10 %). *Feedback :* « La vitesse diminue au cours du temps, car les réactifs s'épuisent. »
- **`numeric`** · Équilibre — *Estérification (K = 4). État initial : 2 mol d'acide, 2 mol d'alcool, 1 mol d'ester, 1 mol d'eau. Calcule π et donne le sens d'évolution.* → **π = 0,25 < K : sens direct (estérification).**
- **`predict-reveal`** · Le Chatelier — *2 NO₂ (brun) ⇌ N₂O₄ (incolore), sens direct exothermique. On chauffe l'ampoule : quelle couleur ?* → **Plus brune.** *Feedback :* « Une hausse de température favorise le sens endothermique, ici le sens inverse. »
- **`numeric`** · pH — *Acide faible : C = 0,1 mol/L, pKa = 4,8. Calcule le pH.* → **2,9**. *Feedback :* « pH = ½(pKa − log C), valable si l'acide est faiblement ionisé. »
- **`graph-read`** · Dosage — *Courbe pH = f(Vb) d'un acide faible par la soude, avec VbE = 20 mL. Touche le point de demi-équivalence et lis le pKa.* → **Point à 10 mL ; pKa = pH lu.**
- **`protocol-order`** · Dosage pH-métrique — *Ordonne le protocole.* → **Étalonner le pH-mètre → prélever Va à la pipette jaugée → bécher + agitateur magnétique → remplir la burette de soude et ajuster le zéro → verser mL par mL en relevant le pH → resserrer les ajouts près du saut de pH.**
- **`numeric`** · Pile Daniell — *Zn|Zn²⁺ (0,1 M) || Cu²⁺ (0,01 M)|Cu, avec E° = 1,10 V. Calcule E.* → **1,07 V**. *Feedback :* « E = E° − 0,03 log([Zn²⁺]/[Cu²⁺]) = 1,10 − 0,03. »
- **`label-diagram`** · Pile — *Place : anode, cathode, pont salin, sens des électrons, pôle +.* → **Zn = anode (pôle −), Cu = cathode (pôle +) ; dans le circuit extérieur, les électrons vont de Zn vers Cu.**
- **`molecule-build`** · Amides (SE) — *Nomme CH₃–CO–NH–CH₃.* → **N-méthyléthanamide.**
- **`link-graph`** · Dérivés (SE) — *Relie chaque réactif au produit obtenu à partir du chlorure d'éthanoyle : + alcool, + ammoniac, + carboxylate.* → **Ester ; amide ; anhydride.**

---

## A9. Bac Sciences techniques (L13572-13605)
*Chapitres reconstitués à partir des sujets 2024-2025 (L13574). Épreuve de 3 h, coef. 3. L'accent est mis sur l'électricité et l'électrochimie.*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| **Acide-base** — pH, Ke, pKa, dosage pH-métrique, indicateurs (L13579-13584) | comme en A8 | `graph-read`, `numeric`, `slider-sim`, `bucket` (choix de l'indicateur) |
| **Piles** — f.é.m., polarité, effet d'une dilution (L13585-13589) | comme en A8 | `label-diagram`, `numeric`, `predict-reveal` |
| **Électrolyse** — anode, cathode, nickelage, masse déposée (L13590) | identifier les électrodes ; m = M·I·Δt/(nF) | `label-diagram`, `numeric`, `predict-reveal` (réaction forcée) |
| **RC, RL, LC/RLC libres, RLC forcé** (L13594-13597) | comme en A8, avec en plus la bande passante | ceux de A8 |
| **Filtres** — passe-bas, passe-haut, passe-bande ; T, G = 20 log T, Nc (L13598-13601) | reconnaître un filtre ; calculer Nc ; lire la bande à −3 dB | `slider-sim` (fréquence → gain), `graph-read` (courbe G(N)), `numeric`, `bucket` (passif / actif ; type de filtre) |
| **Ondes mécaniques, ondes sonores** (document scientifique) (L13602) | λ, célérité, déphasage | `numeric`, `mcq` sur un texte |

### Items-échantillons — Bac Sc. techniques
- **`numeric`** · Filtre — *Filtre RC passe-bas : R = 1 kΩ, C = 100 nF. Fréquence de coupure ?* → **≈ 1,59 kHz**. *Feedback :* « Nc = 1/(2πRC). Au-dessus de Nc, le signal est atténué. »
- **`numeric`** · Gain — *Transmittance T = 0,1. Gain en dB ?* → **−20 dB.**
- **`graph-read`** · Filtre — *Courbe G(N) : touche la fréquence de coupure.* → **Le point où G = Gmax − 3 dB.**
- **`numeric`** · Électrolyse — *Nickelage : I = 2 A pendant 30 min ; Ni²⁺ + 2e⁻ → Ni ; M = 58,7 g/mol ; F = 96 500 C/mol. Masse déposée ?* → **≈ 1,09 g**. *Feedback :* « Q = I·Δt = 3600 C, donc n(e⁻) = 0,0373 mol et n(Ni) = n(e⁻)/2. »
- **`label-diagram`** · Électrolyse — *Où placer la pièce à nickeler ?* → **À la cathode, reliée au pôle − du générateur.**

---

## A10. Bac Sciences de l'informatique (L13874-13910)
*Coef. 2 (chimie 5 pts, physique 15 pts). Orientation « traitement du signal » (L13878-13881).*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| **Chimie organique** — alcools, oxydation ménagée, tests à la DNPH et au réactif de Schiff, estérification (L13884-13888) | prévoir le produit d'oxydation ; interpréter les tests | `predict-reveal`, `bucket`, `link-graph`, `molecule-build` |
| **Piles** (L13889-13892) | pile Daniell, masse déposée | `label-diagram`, `numeric` |
| **RC** — charge à courant constant, échelon de tension (L13895) | q = I₀·t, trouver C | `graph-read`, `numeric` |
| **RLC forcé** — nature du circuit, Z_C, Z_L, I = f(N) (L13897) | comme en A8 | `scope-read`, `slider-sim` |
| **Filtres** (L13898) | comme en A9 | `slider-sim`, `graph-read` |
| **Modulation d'amplitude** — porteuse, taux m, surmodulation (L13899-13902) | calculer m ; juger la qualité de la modulation | `slider-sim` (m, U₀ → enveloppe), `scope-read`, `numeric`, `bucket` (bonne modulation / surmodulation) |
| **Induction (recharge sans fil) ; nature ondulatoire de la lumière** (L13903-13904) | lecture de document | `predict-reveal`, `mcq` |

### Items-échantillons — Bac Sc. informatique
- **`scope-read`** · Modulation — *Sur l'oscillogramme du signal modulé, Umax = 6 V et Umin = 2 V. Calcule m.* → **m = 0,5 (bonne modulation)**. *Feedback :* « m = (Umax − Umin)/(Umax + Umin). Si m > 1, il y a surmodulation : l'enveloppe ne reproduit plus le signal modulant. »
- **`slider-sim`** · Modulation — *Diminue la tension de décalage U₀ jusqu'à l'apparition de la surmodulation.* → **Elle apparaît quand m dépasse 1 (l'enveloppe se croise).**
- **`predict-reveal`** · Oxydation — *Butan-1-ol + permanganate en excès, en milieu acide. Résultats des tests ?* → **DNPH négative, réactif de Schiff négatif, BBT jaune : on obtient l'acide butanoïque.** *Feedback :* « Avec un oxydant en excès, l'aldéhyde intermédiaire est oxydé à son tour en acide. »

---

## A11. Bac Sport — sciences physiques (L14365-14372)
*Contenu déduit du sujet 2025 (à vérifier). Épreuve de 2 h, coef. 1.*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| **Énergie** — travail du poids, TEC, énergie mécanique (plongeon) (L14369) | appliquer le TEC ; conservation de l'énergie mécanique | `slider-sim` (barres d'énergie pendant un plongeon), `numeric`, `graph-read` |
| **Physique nucléaire** — radioactivité, lois de conservation (L14369) | compléter une équation | `balance-eq` (nucléaire), `bucket` (α / β⁻ / β⁺) |
| **Alcools ; amines** (L14368) | oxydation et tests ; basicité au BBT | `predict-reveal`, `bucket`, `molecule-build` |

### Items-échantillons — Bac Sport
- **`numeric`** · Plongeon — *Un plongeur de 60 kg se laisse tomber d'un plongeoir de 10 m, sans frottement (g = 10 m/s²). Vitesse à l'entrée dans l'eau ?* → **≈ 14,1 m/s**. *Feedback :* « Em se conserve : mgh = ½mv², donc v = √(2gh). »
- **`balance-eq`** · Nucléaire — *¹⁴₆C → ¹⁴₇N + ?* → **⁰₋₁e (radioactivité β⁻).**

---

# B. SVT — SCIENCES DE LA VIE ET DE LA TERRE (علوم الحياة والأرض)

## B1. 1ère année secondaire (L7363-7400)
*1,5 h, coef. 1,5. Trois thèmes sur 24 semaines.*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| **Nutrition minérale : eau** — poil absorbant, osmose, turgescence et plasmolyse, xylème, transpiration (L7368-7373) | prévoir le sens des échanges d'eau ; relier absorption et transpiration | `predict-reveal` (épiderme d'oignon en milieu hypertonique, hypotonique, isotonique), `label-diagram` (racine, poil absorbant), `hotspot` (stomates au microscope), `slider-sim` (vent, humidité → transpiration) |
| **Nutrition minérale : éléments** — N, P, K, Mg, Fe ; carences ; zones de déficience, d'optimum et de toxicité ; engrais (L7374-7377) | lire une courbe de rendement ; relier une carence à un symptôme | `graph-read` (zones), `match-pairs` (élément ↔ rôle ou symptôme), `swipe-tf` (risques des engrais) |
| **Nutrition carbonée** — amidon, conditions de la photosynthèse, échanges gazeux, photolyse de l'eau, spectres, facteurs limitants (L7378-7383) | concevoir une expérience témoin ; lire un spectre ; trouver le facteur limitant | `predict-reveal` (feuille panachée + eau iodée), `graph-read` (spectre d'absorption, plateau de saturation), `slider-sim` (lumière, CO₂, T → intensité photosynthétique), `protocol-order` (test à l'eau iodée) |
| **Multiplication végétative** — bouturage, marcottage, greffage, culture in vitro (L7384-7387) | décrire une technique et son intérêt | `match-pairs` (technique ↔ description), `order-steps` (étapes du greffage), `swipe-tf` |
| **Diversité du monde microbien** (L7390) | classer les microbes | `bucket` (procaryote / eucaryote / virus), `hotspot`, `bucket` (pathogène / utile) |
| **Défense de l'organisme** — barrières, inflammation, phagocytose, immunité spécifique, vaccination et sérothérapie (L7391-7394) | ordonner la phagocytose ; comparer vaccination et sérothérapie | `order-steps`, `table-fill`, `multi` (signes de l'inflammation), `predict-reveal` |
| **Site géologique local** — carte topographique, stratification, roches, propriétés et usages (L7396-7398) | lire un paysage ; relier les propriétés d'une roche à ses usages | `hotspot` (photo de paysage), `match-pairs` (roche ↔ usage), `bucket` (test à l'acide : effervescence ou non) |

### Items-échantillons — 1ère SVT
- **`predict-reveal`** · Osmose — *On place de l'épiderme d'oignon rouge dans une solution de NaCl concentrée (hypertonique). Que voit-on au microscope ?* → **Plasmolyse : la vacuole colorée se rétracte et la membrane se décolle de la paroi.** *Feedback :* « L'eau sort de la cellule vers le milieu le plus concentré. En milieu hypotonique, la cellule devient turgescente. »
- **`graph-read`** · Spectre — *Spectre d'absorption de la chlorophylle : touche la couleur la moins absorbée.* → **Le vert (vers 550 nm).** *Feedback :* « Les pics d'absorption sont dans le bleu et dans le rouge. La lumière verte est surtout réfléchie : c'est pour cela que la feuille paraît verte. »
- **`slider-sim`** · Facteurs limitants — *Augmente l'éclairement jusqu'au plateau, puis augmente le CO₂. Que se passe-t-il ?* → **L'intensité photosynthétique repart à la hausse : au plateau, le CO₂ était devenu le facteur limitant.**
- **`graph-read`** · Éléments minéraux — *Courbe rendement = f(concentration en K) : touche la zone de toxicité.* → **La partie décroissante, au-delà de l'optimum.**
- **`order-steps`** · Phagocytose — *Remets dans l'ordre.* → **Adhésion → ingestion (phagosome) → digestion → rejet des déchets.**
- **`table-fill`** · Vaccination et sérothérapie — *Complète : nature (préventive ou curative), délai d'action, durée de protection, type d'immunité.* → **Vaccin : préventif, action lente, protection durable, active. Sérum : curatif, action immédiate, protection temporaire, passive.**
- **`bucket`** · Microbes — *Bactérie, amibe, levure, virus de la grippe, moisissure.* → **Procaryote : bactérie. Eucaryotes : amibe, levure, moisissure. Acellulaire : virus.**

---

## B2. 2ème année Sciences (L8196-8273)
*Trois thèmes : géologie appliquée (7 semaines), écosystèmes (9), cellule et ADN (8).*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| **Th.1 Ch.1 Carte topographique** — échelle, courbes de niveau, profil (L8204-8206) | utiliser l'échelle ; tracer un profil | `topo-profile`, `numeric` (échelle), `hotspot` (point le plus haut, pente la plus forte) |
| **Th.1 Ch.2 Stratigraphie, tectonique** — superposition, continuité, fossiles, plis, failles (L8208-8210) | établir une chronologie relative ; reconnaître un pli ou une faille | `order-steps` (chronologie relative), `bucket` (faille normale / inverse ; pli droit / couché), `predict-reveal` (modélisation en couches de pâte) |
| **Th.1 Ch.3 Carte géologique, coupe** (L8212-8213) | lire la légende ; construire une coupe | `hotspot`, `label-diagram` |
| **Th.1 Ch.4 Eau** — nappes libres et captives, cycle de l'eau (L8215-8218) | distinguer les nappes ; ordonner le cycle de l'eau | `label-diagram`, `link-graph` (cycle), `bucket` |
| **Th.1 Ch.5-6 Phosphates, pétrole** (L8220-8226) | genèse d'un gisement ; impact de l'exploitation | `label-diagram` (roche mère, roche réservoir, couverture), `order-steps` (formation du pétrole), `swipe-tf` |
| **Th.2 Ch.1-2 Écosystème, adaptations** (L8230-8235) | biotope et biocénose ; caractères adaptatifs | `bucket` (biotope / biocénose), `match-pairs` (adaptation ↔ facteur climatique) |
| **Th.2 Ch.3 Végétation, étages bioclimatiques** — quotient d'Emberger (L8237-8238) | calculer et placer Q₂ | `numeric`, `graph-read` (climagramme), `hotspot` (carte de la Tunisie) |
| **Th.2 Ch.4 Relations trophiques, pyramides, cycle du carbone** (L8240-8244) | construire un réseau trophique ; calculer un rendement | `link-graph`, `numeric`, `bucket` (producteur / consommateur / décomposeur), `match-pairs` (relation ↔ exemple) |
| **Th.2 Ch.5 Développement durable** (L8246-8249) | actions négatives et positives | `bucket`, `swipe-tf` |
| **Th.3 Ch.1 La cellule** — microscope optique et électronique, organites (L8253-8256) | légender l'ultrastructure ; distinguer cellule animale et végétale | `label-diagram`, `bucket` (animale / végétale / les deux), `match-pairs` (organite ↔ fonction), `hotspot` |
| **Th.3 Ch.2-3 Caractère héréditaire, mitose, caryotype** (L8258-8263) | ordonner la mitose ; compter les chromosomes | `order-steps`, `hotspot` (cellule en métaphase), `numeric` (2n, n), `slider-sim` (quantité d'ADN au cours du cycle) |
| **Th.3 Ch.4 ADN** — Griffith, structure, réplication semi-conservative (L8265-8268) | interpréter l'expérience de Griffith ; complémentarité des bases | `predict-reveal`, `table-fill` (brin complémentaire), `order-steps`, `graph-read` (bandes de Meselson-Stahl) |

### Items-échantillons — 2ème Sciences SVT
- **`numeric`** · Échelle — *Sur une carte au 1/25 000, deux villages sont à 4 cm l'un de l'autre. Distance réelle ?* → **1 km**. *Feedback :* « 4 cm × 25 000 = 100 000 cm = 1 km. »
- **`topo-profile`** · Profil — *Courbes de niveau tous les 20 m le long du segment AB. Reporte les altitudes et trace le profil.* → **Un profil qui passe par chaque intersection à la bonne altitude** (tolérance d'une demi-équidistance). *Feedback :* « Là où les courbes sont serrées, la pente est forte. »
- **`order-steps`** · Chronologie — *Couches 1 (en bas) à 5 (en haut) ; la faille F recoupe les couches 1 à 4 mais pas la couche 5. Range les événements du plus ancien au plus récent.* → **1 → 2 → 3 → 4 → F → 5.** *Feedback :* « Une couche est plus récente que celle qu'elle recouvre ; une faille est plus récente que les couches qu'elle recoupe. »
- **`bucket`** · Failles — *Classe : faille normale, faille inverse, pli.* → **Extension : faille normale. Compression : faille inverse, pli.**
- **`label-diagram`** · Pétrole — *Légende la coupe : roche mère, roche réservoir, roche couverture, piège, pétrole, gaz.* → **Positions sur le schéma** (gaz au-dessus du pétrole, sous la couverture imperméable).
- **`numeric`** · Pyramide — *Producteurs : 10 000 kJ ; herbivores : 1 000 kJ. Rendement écologique ?* → **10 %**. *Feedback :* « Environ 90 % de l'énergie est perdue à chaque niveau (respiration, déchets). »
- **`link-graph`** · Réseau trophique — *Relie les êtres vivants par des flèches « est mangé par » : gland, mulot, chouette, renard, champignons du sol.* → **gland → mulot → chouette ; mulot → renard ; tous → décomposeurs.** *Feedback :* « La flèche va de l'aliment vers le consommateur. »
- **`label-diagram`** · Cellule — *Ultrastructure d'une cellule végétale : mitochondrie, chloroplaste, appareil de Golgi, ergastoplasme, vacuole, paroi.*
- **`order-steps`** · Mitose — *Prophase, anaphase, télophase, métaphase.* → **Prophase → métaphase → anaphase → télophase.**
- **`hotspot`** · Mitose — *Photo de racine d'ail : touche une cellule en métaphase.* → **Les chromosomes sont alignés sur la plaque équatoriale.**
- **`predict-reveal`** · Griffith — *On injecte à une souris des pneumocoques S tués par la chaleur et des pneumocoques R vivants. Prédiction ?* → **La souris meurt, et l'on retrouve des pneumocoques S vivants dans son sang.** *Feedback :* « Un "principe transformant" (l'ADN) est passé des S morts aux R. »
- **`table-fill`** · Complémentarité — *Brin : A T G C C A. Écris le brin complémentaire.* → **T A C G G T.**

---

## B3. 2ème année Lettres (L8907-8967)
*Deux parties : hygiène alimentaire et risques (16 semaines) ; milieu intérieur et glycémie (8).*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| **Ch.1 Hygiène alimentaire** — besoins, malnutrition, ration équilibrée, eau potable (L8913-8930) | analyser une ration ; proposer une ration équilibrée ; reconnaître une carence | `ration-builder`, `numeric` (énergie d'une ration), `match-pairs` (vitamine ↔ carence), `bucket` (aliment bâtisseur / énergétique / fonctionnel), `swipe-tf` (pollution de l'eau) |
| **Ch.2 Parasitoses, SIDA, toxicomanies** (L8932-8946) | cycle d'un parasite et prévention ; modes de transmission du VIH ; effets du tabac, de l'alcool et des drogues | `order-steps` (cycle du kyste hydatique), `swipe-tf` (transmission du VIH), `match-pairs` (parasite ↔ mode d'infestation), `bucket` |
| **Ch.3 Milieu intérieur** — compartiments, constantes biologiques (L8950-8954) | lire une analyse de sang | `table-fill`, `hotspot` (valeur anormale sur un bilan), `bucket` |
| **Ch.4 Régulation de la glycémie** — foie, pancréas, insuline et glucagon, boucle, diabètes (L8956-8964) | construire la boucle de régulation ; distinguer les deux diabètes | `loop-builder`, `graph-read` (glycémie après un repas), `predict-reveal` (ablation du pancréas), `bucket` (type 1 / type 2) |

### Items-échantillons — 2ème Lettres SVT
- **`ration-builder`** · Ration — *Compose le déjeuner d'une adolescente de 16 ans, en visant environ 900 kcal, avec 12-15 % de protides, 30-35 % de lipides et 50-55 % de glucides.* → **Toute composition dont les jauges finissent dans les zones vertes.** *Feedback :* « Un repas de restauration rapide dépasse vite la part des lipides. Ajoute légumes et féculents. »
- **`numeric`** · Énergie — *Une ration contient 80 g de protides, 90 g de lipides et 350 g de glucides (4, 9 et 4 kcal/g). Énergie totale ?* → **2530 kcal.**
- **`match-pairs`** · Carences — *Vitamine C, vitamine D, fer, iode ↔ scorbut, rachitisme, anémie, goitre.*
- **`order-steps`** · Kyste hydatique — *Remets le cycle dans l'ordre.* → **Ténia adulte dans l'intestin du chien → œufs rejetés avec les excréments → ingestion par le mouton ou par l'Homme → kyste hydatique dans le foie ou le poumon → le chien mange des viscères infestés → ténia adulte.** *Feedback :* « Prévention : ne pas donner les abats aux chiens, se laver les mains, laver les légumes. »
- **`swipe-tf`** · SIDA — *Se transmet par : une poignée de main / une seringue partagée / une piqûre de moustique / la mère à l'enfant / un rapport sexuel non protégé.* → **Faux / vrai / faux / vrai / vrai.**
- **`loop-builder`** · Glycémie — *Place sur la boucle : hyperglycémie, cellules β des îlots de Langerhans, insuline, foie et muscles (stockage en glycogène), retour à environ 1 g/L.* → **Boucle fermée avec un rétrocontrôle négatif.** *Feedback :* « Le glucagon (cellules α) agit dans le sens inverse en cas d'hypoglycémie. »

---

## B4. 3ème Sciences expérimentales (complet) et 3ème Mathématiques (sous-ensemble) (L10261-10390 ; L9816-9872)
*Sc. exp. : 4 h, coef. 4, trois thèmes. Math : 1 h 30, coef. 1,5, thèmes I (partiel) et II seulement (L9818). « Sect. » : SE seule ou M+SE.*

| Chapitre | Sect. | Compétences | Types d'exercices |
|---|---|---|---|
| **Malnutrition, besoins, ration** (L10269-10280 ; L9822-9833) | M+SE | analyser une ration ; adapter les besoins (âge, activité, grossesse) | `ration-builder`, `numeric`, `bucket` (suralimentation / carence), `swipe-tf` |
| **Biochimie des aliments** — oses, holosides, lipides (huile d'olive), protides, hydrolyse (L10273-10279) | SE | reconnaître une macromolécule ; tests d'identification | `bucket`, `predict-reveal` (eau iodée, liqueur de Fehling, biuret), `molecule-build` (liaison peptidique) |
| **OGM, agriculture biologique** (L9834-9838) | M | avantages et risques | `swipe-tf`, `bucket` |
| **Digestion** — enzymes, digestion in vitro, absorption (L10284-10288) | SE | conditions de l'activité enzymatique ; trajet des nutriments | `slider-sim` (T et pH → activité de l'amylase), `predict-reveal`, `table-fill` (aliment → enzyme → nutriment), `label-diagram` (tube digestif) |
| **Respiration cellulaire** — glycolyse, cycle de Krebs, ATP (L10289-10294) | SE | localiser les étapes ; faire le bilan | `order-steps`, `label-diagram` (mitochondrie), `numeric` (ATP) |
| **Contamination des aliments, micro-organismes utiles** (L10296-10303) | SE | prévention ; fermentations | `order-steps` (cycle du parasite), `match-pairs` (micro-organisme ↔ produit) |
| **Milieu intérieur, excrétion urinaire** — néphron, filtration, réabsorption (L10307-10315) | SE | comparer plasma et urine ; légender un néphron | `table-fill`, `label-diagram`, `predict-reveal` |
| **Régulation de la glycémie, diabète** (L10316-10321 ; L9839-9851) | M+SE | boucle ; expériences de Claude Bernard et d'ablation du pancréas | `loop-builder`, `graph-read`, `predict-reveal`, `bucket` |
| **Caractère héréditaire, caryotype** (L10327-10329 ; L9854-9856) | M+SE | génotype et phénotype ; constance du caryotype | `match-pairs`, `numeric`, `hotspot` |
| **Synthèse des protéines** — transcription, traduction (L10331-10334 ; L9861-9862) | M+SE | transcrire, traduire ; relation protéine-phénotype | `codon-decode`, `order-steps` (initiation, élongation, terminaison), `label-diagram` (ribosome, ARNt) |
| **Génie génétique** (L10336) | SE | étapes du transfert de gène | `order-steps` |
| **Mutations, méiose, fécondation** (L10338-10340 ; L9857-9860) | M+SE | mutation ponctuelle ; brassage interchromosomique | `order-steps` (méiose), `codon-decode` (effet d'une mutation), `slider-sim` (orientation des paires → gamètes), `numeric` (2ⁿ combinaisons) |
| **Monohybridisme** — autosomal, lié au sexe, dominance, codominance, test-cross (L10342-10346 ; L9863-9868) | M+SE | démarche hypothético-déductive ; échiquier | `punnett-grid`, `mcq` (hypothèse), `bucket` (dominance / codominance), `table-fill` |
| **Structure du globe** — sismogrammes, ondes P et S, discontinuités (L10352-10355) | SE | localiser les discontinuités | `graph-read` (vitesse des ondes en fonction de la profondeur), `label-diagram` (croûte, manteau, noyau) |
| **Tectonique des plaques** — dérive, expansion, subduction, collision, chaîne atlasique (L10357-10375) | SE | vitesse d'expansion ; type de frontière | `numeric`, `bucket` (divergence / subduction / collision), `hotspot` (carte des séismes), `predict-reveal` |
| **Évolution biologique** — succession des groupes, sortie des eaux (L10377-10383) | SE | ordonner l'apparition des groupes | `order-steps`, `match-pairs` (ère ↔ groupe) |

### Items-échantillons — 3ème Sc. exp. et Math SVT
- **`slider-sim`** · Enzyme (SE) — *Amidon + amylase salivaire. Règle la température et le pH pour que l'eau iodée cesse de bleuir le plus vite possible.* → **Environ 37 °C et pH proche de 7.** *Feedback :* « À 0 °C, l'enzyme est inactive, mais elle retrouve son activité si l'on réchauffe. À 100 °C, elle est dénaturée de façon irréversible. »
- **`predict-reveal`** · Biochimie (SE) — *On chauffe de l'amidon avec HCl, puis on fait le test à la liqueur de Fehling. Prédiction ?* → **Précipité rouge brique : l'hydrolyse a libéré un sucre réducteur (glucose).**
- **`order-steps`** · Respiration (SE) — *Glycolyse, cycle de Krebs, chaîne respiratoire, acide pyruvique.* → **Glycolyse (cytoplasme) → acide pyruvique → cycle de Krebs (matrice mitochondriale) → chaîne respiratoire (membrane interne).** *Feedback :* « Bilan théorique : 36 ATP par glucose (certains documents donnent 38). »
- **`table-fill`** · Rein (SE) — *Plasma / urine (g/L) : protides 70 / ? ; glucose 1 / ? ; urée 0,3 / ?.* → **0 ; 0 ; environ 20.** *Feedback :* « Les protides ne sont pas filtrés ; le glucose est filtré puis totalement réabsorbé ; l'urée est concentrée environ 66 fois. »
- **`label-diagram`** · Néphron (SE) — *Glomérule, capsule de Bowman, tube contourné proximal, anse de Henlé, tube contourné distal, tube collecteur.*
- **`codon-decode`** · Traduction (M+SE) — *Brin transcrit de l'ADN : 3'-TAC GGA TTT ACT-5'. Donne l'ARNm, puis la séquence d'acides aminés.* → **ARNm : 5'-AUG CCU AAA UGA-3' ; Met–Pro–Lys–stop.** *Feedback :* « L'ARNm est complémentaire du brin transcrit, avec U à la place de T. UGA est un codon stop. »
- **`codon-decode`** · Mutation (M+SE) — *Dans l'exemple précédent, le 6e nucléotide du brin transcrit (A) devient T. Effet ?* → **CCU devient CCA : toujours Pro, c'est une mutation silencieuse.** *Feedback :* « Le code génétique est redondant : plusieurs codons codent le même acide aminé. »
- **`punnett-grid`** · Codominance (M+SE) — *Belle-de-nuit rouge × blanche → F1 roses. Remplis l'échiquier F1 × F1.* → **1/4 rouges, 1/2 roses, 1/4 blanches.**
- **`punnett-grid`** · Lié au sexe (M+SE) — *Drosophile : femelle aux yeux blancs (XʷXʷ) × mâle aux yeux rouges (X⁺Y). Résultat en F1 ?* → **Femelles aux yeux rouges (X⁺Xʷ), mâles aux yeux blancs (XʷY).** *Feedback :* « L'hérédité "croisée" signe un gène porté par X. »
- **`mcq`** · Test-cross (M+SE) — *Un test-cross donne 50 % de phénotype dominant et 50 % de récessif. L'individu testé est :* → **Hétérozygote.**
- **`graph-read`** · Globe (SE) — *Vitesse des ondes P et S en fonction de la profondeur : touche la discontinuité où les ondes S disparaissent.* → **Vers 2900 km (manteau / noyau externe liquide).**
- **`numeric`** · Expansion (SE) — *Des sédiments âgés de 20 Ma se trouvent à 400 km de l'axe de la dorsale. Vitesse d'expansion d'un côté ?* → **2 cm/an.**
- **`bucket`** · Frontières (SE) — *Dorsale médio-atlantique, Andes, Alpes, rift est-africain, chaîne atlasique.* → **Divergence : dorsale, rift. Subduction : Andes. Collision : Alpes, Atlas.**
- **`order-steps`** · Évolution (SE) — *Ordonne l'apparition : mammifères, poissons, reptiles, amphibiens, oiseaux.* → **Poissons → amphibiens → reptiles → mammifères → oiseaux.**

---

## B5. 3ème Lettres (L11435-11455)
*Manuel 225321 : reprise de chapitres de 2ème Sciences, 3ème Sc. exp. et 4ème Math (L11437).*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| **Th.1 Cellule, mitose, caryotype** (L11439-11441) | comme en B2 | `label-diagram`, `order-steps`, `hotspot`, `numeric` |
| **Th.2 Caractères héréditaires, ADN (Griffith), mutation, méiose** (L11443-11446) | comme en B2 et B4 | `predict-reveal`, `codon-decode` (version simplifiée), `order-steps`, `match-pairs` (gène, allèle, génotype, phénotype) |
| **Th.3 Génétique humaine, prévention** (L11448-11450) | lire un arbre généalogique ; diagnostic prénatal | `pedigree-solve`, `hotspot` (caryotype), `swipe-tf` (consanguinité) |

### Items-échantillons — 3ème Lettres SVT
- **`pedigree-solve`** · Arbre — *Deux parents sains ont un enfant atteint. L'allèle de la maladie est-il dominant ou récessif ?* → **Récessif.** *Feedback :* « Les parents sont porteurs sains (hétérozygotes) : l'allèle était présent chez eux, mais masqué. »
- **`match-pairs`** · Vocabulaire — *Gène, allèle, génotype, phénotype ↔ portion d'ADN qui détermine un caractère ; version d'un gène ; combinaison des allèles ; caractère observable.*

---

## B6. Bac Sciences expérimentales (complet) et Bac Mathématiques (sous-ensemble) (L13170-13267 ; L12641-12692)
*Sc. exp. : 5 h, coef. 4, cinq thèmes. Math : 1 h 30, coef. 1, trois thèmes (neurophysiologie avec réflexe cutané, reproduction, génétique humaine).*

| Chapitre | Sect. | Compétences | Types d'exercices |
|---|---|---|---|
| **Reproduction chez l'homme** — spermatogenèse, testostérone, axe hypothalamo-hypophysaire (L13175-13178 ; L12662-12664) | M+SE | ordonner la spermatogenèse ; boucle hormonale | `label-diagram` (tube séminifère, spermatozoïde), `order-steps`, `loop-builder`, `predict-reveal` (castration, greffe, injection) |
| **Reproduction chez la femme** — folliculogenèse, cycles ovarien, utérin et hormonal, GnRH (L13179-13183 ; L12665-12668) | M+SE | relier les cycles ; lire les courbes hormonales | `graph-read` (pic de LH), `order-steps` (stades folliculaires), `loop-builder` (rétrocontrôles), `hotspot` (coupe d'ovaire) |
| **Procréation** — fécondation, nidation, placenta, pilule, FIVETE, hygiène (L13184-13188 ; L12669-12670) | M+SE (nidation, placenta, hygiène : SE) | étapes de la fécondation ; mode d'action de la pilule | `order-steps`, `predict-reveal`, `protocol-order` (FIVETE), `swipe-tf` |
| **Brassage génétique, dihybridisme** — inter- et intrachromosomique, gènes liés, carte factorielle (L13191-13197) | SE | interpréter un test-cross ; calculer une distance | `punnett-grid`, `numeric` (% de recombinés), `slider-sim` (crossing-over), `bucket` (gènes indépendants / liés) |
| **Génétique humaine** — arbres, consanguinité, caryotype, électrophorèse, sonde (L13198-13205 ; L12673-12681) | M+SE | hypothèses de transmission ; génotypes déduits d'une électrophorèse | `pedigree-solve`, `graph-read` (bandes d'électrophorèse), `hotspot` (trisomie 21) |
| **Évolution** — phylogénie (3 espèces), spéciation, sélection naturelle (L13207-13210) | SE | construire un arbre à partir de données moléculaires | `link-graph` (arbre), `table-fill` (matrice des différences), `predict-reveal` (sélection naturelle) |
| **Tissu nerveux, réflexe, message nerveux** — PR, PA, codage, propagation, synapse, intégration (L13213-13221 ; L12646-12655) | M (réflexe cutané) / SE (myotatique) | lire un PA ; vitesse de conduction ; sommation | `graph-read`, `numeric`, `label-diagram` (arc réflexe, synapse), `order-steps` (transmission synaptique), `slider-sim` (stimulations → sommation) |
| **Muscle squelettique** — plaque motrice, sarcomère, contraction (L13222-13225) | SE | ce qui change pendant la contraction | `label-diagram`, `predict-reveal`, `order-steps` |
| **Pression artérielle** — innervation du cœur, baroréflexe (L13226-13230) | SE | boucle de régulation | `loop-builder`, `predict-reveal` (section ou stimulation d'un nerf) |
| **Hygiène du système nerveux** — cocaïne, stress (L13231 ; L12656-12659) | M+SE | mode d'action d'une drogue au niveau de la synapse | `predict-reveal`, `swipe-tf` |
| **Immunité** — soi et non-soi, HLA, RIMH et RIMC, étapes, anticorps, SIDA (L13233-13250) | SE | ordonner la réponse immunitaire ; classer RIMH et RIMC ; légender un anticorps | `order-steps`, `bucket`, `label-diagram`, `predict-reveal` (transfert de sérum ou de lymphocytes), `graph-read` (LT4 et charge virale au cours du SIDA) |

### Items-échantillons — Bac Sc. exp. et Math SVT
- **`graph-read`** · Cycle (M+SE) — *Courbes de LH, FSH, œstradiol et progestérone sur 28 jours : touche le pic qui déclenche l'ovulation.* → **Le pic de LH, vers le 13e ou 14e jour.** *Feedback :* « Le pic de LH est provoqué par un rétrocontrôle positif de l'œstradiol, quand sa concentration est élevée. »
- **`order-steps`** · Folliculogenèse (M+SE) — *Ordonne les stades.* → **Follicule primordial → primaire → secondaire (plein) → cavitaire → de De Graaf (mûr) → ovulation → corps jaune.**
- **`loop-builder`** · Testostérone (M+SE) — *Construis l'axe de régulation.* → **Hypothalamus (GnRH) → hypophyse (LH, FSH) → testicule (cellules de Leydig : testostérone) → rétrocontrôle négatif sur l'hypothalamus et l'hypophyse.**
- **`order-steps`** · Fécondation (M+SE) — *Remets dans l'ordre.* → **Rencontre des gamètes → réaction acrosomique → fusion des membranes → réaction corticale (ovulaire) → achèvement de la méiose II → caryogamie.**
- **`predict-reveal`** · Pilule (M+SE) — *Une femme prend une pilule combinée (œstrogènes + progestérone de synthèse). Que devient le pic de LH ?* → **Il disparaît : il n'y a pas d'ovulation.** *Feedback :* « Les hormones de synthèse exercent un rétrocontrôle négatif permanent sur le complexe hypothalamo-hypophysaire. »
- **`numeric`** · Dihybridisme (SE) — *Test-cross : 410 [AB], 390 [ab], 105 [Ab], 95 [aB]. Distance entre les deux gènes ?* → **20 cM**. *Feedback :* « Recombinés = (105 + 95)/1000 = 20 %. Des phénotypes parentaux majoritaires signent des gènes liés. »
- **`pedigree-solve`** · Lié à X (M+SE) — *Un père atteint a toutes ses filles atteintes et tous ses fils sains (mère saine). Hypothèse la plus probable ?* → **Allèle dominant porté par le chromosome X.** *Feedback :* « Le père transmet son X à toutes ses filles et son Y à tous ses fils. »
- **`graph-read`** · Électrophorèse (M+SE) — *Gel : l'individu II-2 présente deux bandes (allèle normal et allèle muté). Génotype ?* → **Hétérozygote, donc porteur sain si l'allèle est récessif.**
- **`hotspot`** · Caryotype (M+SE) — *Touche l'anomalie.* → **Trois chromosomes 21.**
- **`table-fill`** · Phylogénie (SE) — *Cytochrome c, différences avec l'Homme : chimpanzé 0, cheval 12. Quelle espèce est la plus proche de l'Homme ?* → **Le chimpanzé : l'ancêtre commun est plus récent.**
- **`graph-read`** · PA (M+SE) — *Enregistrement d'un potentiel d'action : touche la dépolarisation, puis la repolarisation. Valeurs du potentiel de repos et du pic ?* → **Environ −70 mV et +30 mV.** *Feedback :* « Dépolarisation : entrée de Na⁺. Repolarisation : sortie de K⁺. »
- **`numeric`** · Vitesse (M+SE) — *Deux électrodes réceptrices sont distantes de 4 cm ; le décalage entre les deux PA est de 2 ms. Vitesse de conduction ?* → **20 m/s.**
- **`slider-sim`** · Sommation (M+SE) — *Deux synapses excitatrices produisent chacune un PPSE inférieur au seuil. Déclenche-les ensemble ou à intervalle rapproché.* → **Un PA apparaît par sommation spatiale (ensemble) ou temporelle (rapprochées).**
- **`order-steps`** · Synapse (M+SE) — *Remets dans l'ordre.* → **Arrivée du PA au bouton synaptique → entrée de Ca²⁺ → exocytose du neurotransmetteur → fixation sur les récepteurs postsynaptiques → ouverture de canaux ioniques → PPS.**
- **`predict-reveal`** · Sarcomère (SE) — *Pendant la contraction, que deviennent la bande A, la bande I et la zone H ?* → **A : inchangée ; I : raccourcie ; H : raccourcie.** *Feedback :* « Les filaments d'actine glissent entre les filaments de myosine sans que leur longueur change. »
- **`loop-builder`** · Pression artérielle (SE) — *Hypertension : construis la boucle réflexe.* → **Barorécepteurs (sinus carotidien, crosse aortique) → nerfs sensitifs → centre bulbaire → nerf parasympathique (X) → cœur : la fréquence diminue → la pression artérielle baisse.**
- **`order-steps`** · Immunité (SE) — *Ordonne la réponse spécifique.* → **Présentation de l'antigène par le macrophage → reconnaissance par LT4 et LB → activation des LT4, sécrétion d'interleukines → multiplication clonale → différenciation en plasmocytes et en LTc, et formation de cellules mémoires → phase effectrice (anticorps, lyse) → élimination de l'antigène.**
- **`bucket`** · RIMH et RIMC (SE) — *Anticorps, LTc, plasmocyte, complexe immun, lyse d'une cellule infectée, perforine.* → **RIMH : anticorps, plasmocyte, complexe immun. RIMC : LTc, lyse, perforine.**
- **`label-diagram`** · Anticorps (SE) — *Chaînes lourdes, chaînes légères, régions variables, régions constantes, sites de fixation de l'antigène, ponts disulfure.*

---

## B7. Bac Lettres — SVT optionnelle (L14079-14091)
*Contenu déduit du sujet 2025 (à vérifier).*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| **Reproduction humaine** — spermatogenèse, cellules de Leydig et de Sertoli, cycle, FSH et LH, ménopause, nidation (L14082-14084) | version allégée de B6 | `label-diagram`, `graph-read`, `loop-builder` |
| **Neurophysiologie** — réflexes innés et conditionnés (L14085-14086) | distinguer inné et acquis ; conditionnement de Pavlov | `order-steps`, `bucket`, `label-diagram` (arc réflexe) |
| **Évolution** (à vérifier) — organes homologues, sélection naturelle (L14087-14088) | comparer des organes | `match-pairs`, `predict-reveal` |

### Items-échantillons — Bac Lettres SVT
- **`order-steps`** · Pavlov — *Ordonne l'expérience.* → **Son seul : pas de salivation → nourriture : salivation (réflexe inné) → son + nourriture, répétés de nombreuses fois → son seul : salivation (réflexe conditionné).**
- **`bucket`** · Réflexes — *Retrait de la main d'une plaque chaude, saliver en entendant le nom de son plat préféré, réflexe rotulien, freiner au feu rouge.* → **Inné : retrait, rotulien. Conditionné : salivation, freinage.**

---

# C. SCIENCES BIOLOGIQUES — SECTION SPORT (العلوم البيولوجية)

## C1. 3ème Sport (L11907-11929)

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| **Th.I Milieu intérieur, déshydratation** (L11910) | constantes ; dangers de la déshydratation à l'effort | `table-fill`, `swipe-tf`, `graph-read` |
| **Néphron, ADH, aldostérone** (L11911) | régulation de l'équilibre hydrominéral | `label-diagram`, `loop-builder`, `predict-reveal` |
| **Glycémie, diabète** (L11912-11913) | comme en B4 | `loop-builder`, `graph-read`, `bucket` |
| **Th.II Immunité** — soi et non-soi, organes, étapes, dysfonctionnements (L11916-11920) | comme en B6 (version simplifiée) | `order-steps`, `label-diagram` (organes lymphoïdes), `bucket` |
| **Th.III Information génétique** — ADN, mutation, méiose, transcription et traduction, monohybridisme (L11922-11927) | comme en B4 | `codon-decode`, `punnett-grid`, `order-steps` |

### Items-échantillons — 3ème Sport
- **`loop-builder`** · ADH — *Un coureur se déshydrate pendant un marathon. Construis la réponse de l'organisme.* → **Osmolarité du plasma en hausse → osmorécepteurs de l'hypothalamus → libération d'ADH par la posthypophyse → réabsorption d'eau accrue dans le tube collecteur → urine concentrée et peu abondante.**
- **`predict-reveal`** · Aldostérone — *Après une forte transpiration (perte de Na⁺), la sécrétion d'aldostérone augmente. Effet sur le rein ?* → **Réabsorption de Na⁺ accrue dans le tube contourné distal.**
- **`label-diagram`** · Immunité — *Place : moelle osseuse, thymus, ganglions lymphatiques, rate.* → **Organes primaires : moelle osseuse, thymus. Organes secondaires : ganglions, rate.**

## C2. Bac Sport (L14337-14351)
*Contenu déduit du sujet 2025 (épreuve de 3 h, coef. 3, avec un QCM) — à vérifier.*

| Chapitre | Compétences | Types d'exercices |
|---|---|---|
| **Pression artérielle, muscle strié** — sinus carotidien, centre vasomoteur, sarcomère (L14340-14342) | baroréflexe ; ultrastructure du muscle et contraction | `loop-builder`, `label-diagram`, `predict-reveal` |
| **Reproduction** — gamétogenèse, non-disjonction, cycle, hormones (L14343-14345) | comme en B6 ; origine d'une trisomie | `order-steps`, `graph-read`, `predict-reveal` (non-disjonction en méiose I ou II) |
| **Neurophysiologie** — potentiels, myéline, synapses, réflexe myotatique, muscles antagonistes (L14346-14347) | comme en B6 | `graph-read`, `numeric`, `label-diagram` |
| **Génétique humaine** — arbres, électrophorèse, caryotypes (L14348-14349) | comme en B6 | `pedigree-solve`, `graph-read`, `hotspot` |
| **QCM transversal** (L14339) | révision rapide | `mcq`, `multi` |

### Items-échantillons — Bac Sport
- **`label-diagram`** · Sarcomère — *Strie Z, bande A, bande I, zone H, actine, myosine.*
- **`predict-reveal`** · Myéline — *Fibre myélinisée ou fibre amyélinique de même diamètre : laquelle conduit le plus vite ?* → **La fibre myélinisée (conduction saltatoire d'un nœud de Ranvier au suivant).**
- **`predict-reveal`** · Non-disjonction — *Les deux chromosomes 21 d'une même paire ne se séparent pas en anaphase I. Que deviennent les gamètes ?* → **La moitié porte deux chromosomes 21 (n + 1), l'autre moitié n'en porte aucun (n − 1). Après fécondation par un gamète normal : trisomie 21 ou monosomie.**
- **`multi`** · Réflexe myotatique — *Lors du réflexe rotulien, quelles affirmations sont vraies ?* (le quadriceps se contracte / les ischio-jambiers sont inhibés / le récepteur est le fuseau neuromusculaire / le centre est l'encéphale) → **Les trois premières.** *Feedback :* « Le centre nerveux du réflexe est la moelle épinière. L'inhibition de l'antagoniste passe par un interneurone inhibiteur. »

---

# D. Top archetypes for sciences

## D0. Méthode de comptage
On compte les lignes « chapitre » des tableaux A1 à C2 (environ 167) où l'archétype est proposé. Les lignes « ceux de A4 » ne sont pas recomptées : la couverture réelle est donc un peu plus élevée que le chiffre affiché. `protocol-order` est compté avec `order-steps`, dont il est une variante.

| Rang | Archétype | Chapitres couverts | Matières |
|---|---|---|---|
| 1 | `numeric` (avec unité) | 76 | physique, chimie, un peu de SVT |
| 2 | `bucket` | 57 | toutes |
| 3 | `predict-reveal` | 54 | toutes |
| 4 | `slider-sim` | 50 | surtout physique et chimie, plus la physiologie en SVT |
| 5 | `graph-read` | 47 | toutes |
| 6 | `order-steps` (+ `protocol-order`) | 37 | surtout SVT et chimie |
| 7 | `label-diagram` | 29 | SVT, électricité, électrochimie |
| 8 | `match-pairs` | 27 | toutes |

**Juste en dessous** (à construire ensuite, car indispensables à certains chapitres) : `hotspot` (23), `balance-eq` (13 : *toute* la chimie de la 1ère au Bac, plus les équations nucléaires), `molecule-build` (12), `vector-draw` (10), `loop-builder` (9 : toutes les régulations), et le trio génétique `punnett-grid`, `pedigree-solve`, `codon-decode`. Ce trio compte peu de lignes, mais il pèse lourd au Bac (Sc. exp., Math, Sport, Lettres).

## D1. Enveloppe commune (tous les archétypes)
```json
{
  "id": "phy-2s-ch07-pouillet-01",
  "archetype": "numeric",
  "subject": "physique",              // physique | chimie | svt | bio-sport
  "levels": ["2S"],                   // 1AS, 2S, 2TI, 2L, 3M, 3SE, 3ST, 3SI, 3L, 3SP, 4M, 4SE, 4ST, 4SI, 4L, 4SP
  "chapter": "2S-PHY-07",
  "source": "programme_complet.md L8035-8037",
  "lang": "fr",                       // contenu en français, rendu LTR dans l'appli RTL
  "difficulty": 2,                    // 1-3
  "prompt": { "text": "…", "media": "asset-id-or-null" },
  "payload": { /* propre à l'archétype, voir D2-D9 */ },
  "feedback": {
    "correct": "Loi de Pouillet : I = (E − E')/(r + r' + R).",
    "incorrect": "Vérifie que tu as additionné toutes les résistances du circuit.",
    "hint": "Commence par la somme des f.é.m., avec leur signe."
  },
  "misconceptions": [ { "match": { /* forme de réponse */ }, "message": "…" } ]
}
```
Le champ `misconceptions` permet d'afficher un feedback ciblé quand l'élève donne une erreur connue (oublier de convertir des grammes, inverser la flèche d'un réseau trophique…). C'est ce qui donne l'effet « Brilliant ».

## D2. `numeric` — réponse au clavier, avec unité
**Chapitres servis** : 1AS P1-P3, C1-C3 ; 2S Ch.1-8, 11-18, 20-21, chimie L1, L6-L9 ; 2TI transistor, diode ; 3M/3SE Coulomb, Laplace, cinématique, dynamique, rotation, TEC, champs, lentilles, n.o., analyse, avancement ; 3ST/3SI AOP, électrolytes ; tout le Bac Math/Sc. exp. (RC, RL, LC, RLC, pendule, ondes, diffraction, Bohr, noyau, décroissance, π/K, pH, f.é.m.) ; 4ST filtres, électrolyse ; 4SI modulation ; 4SP énergie ; SVT : échelle, rendement écologique, Emberger, énergie d'une ration, ATP, expansion océanique, vitesse de conduction, distance génétique.
```json
"payload": {
  "givens": [ { "symbol": "E", "value": 12, "unit": "V" }, { "symbol": "r", "value": 1, "unit": "Ω" } ],
  "answer": { "value": 0.5, "unit": "A" },
  "tolerance": { "type": "relative", "value": 0.02 },     // ou { "type": "absolute", "value": 0.01 }
  "acceptedUnits": [ { "unit": "A", "factor": 1 }, { "unit": "mA", "factor": 1000 } ],
  "unitPicker": ["A", "mA", "V", "Ω"],                     // null = unité imposée
  "keypad": { "scientific": true, "allowNegative": false, "decimal": "," },
  "steps": [                                               // optionnel : réponse guidée en étapes
    { "label": "Σ résistances", "answer": { "value": 12, "unit": "Ω" } }
  ],
  "sigFigs": null
}
```

## D3. `bucket` — trier dans des bacs
**Chapitres servis** : 1AS mélanges, états, conducteurs, transparence, réactions, microbes ; 2S travail, modes de transfert, polymères, acide/base ; 2TI régimes du transistor, plastiques ; 3M/3SE classes d'alcools et d'amines, couples ; Bac régimes RLC, nature du circuit, catalyse, fission/fusion, indicateurs, filtres ; SVT failles, biotope/biocénose, réseau trophique, cellule animale/végétale, diabète, frontières de plaques, RIMH/RIMC, gènes liés/indépendants, réflexe inné/acquis.
```json
"payload": {
  "buckets": [
    { "id": "homo", "label": "Mélange homogène" },
    { "id": "hetero", "label": "Mélange hétérogène" },
    { "id": "pur", "label": "Corps pur" }
  ],
  "items": [
    { "id": "air", "text": "Air", "media": null, "bucket": "homo", "explain": "Mélange de gaz : une seule phase." },
    { "id": "bronze", "text": "Bronze", "bucket": "homo", "explain": "Un alliage est un mélange homogène." }
  ],
  "shuffle": true,
  "scoring": "per-item",            // per-item | all-or-nothing
  "revealExplainOn": "wrong"        // wrong | always
}
```

## D4. `predict-reveal` — prédire puis révéler
**Chapitres servis** : 1AS électrisation, dilatation, chambre noire, phases, conservation de la masse, osmose, amidon ; 2S conductibilité, redressement, Archimède, fibre optique, tests d'ions, Griffith ; 2TI diode, dilution ; 3M/3SE Œrsted, Laplace, classification redox, oxydation ménagée, biochimie, enzyme ; 3ST corrosion ; 3SI comparateur ; Bac Lenz, R doublée, diffraction, Le Chatelier, piles ; SVT castration ou greffe, pilule, sarcomère, baroréflexe, transfert d'immunité, non-disjonction, sélection naturelle.
```json
"payload": {
  "setup": { "text": "On plonge une lame de zinc dans CuSO₄…", "media": "redox-setup.svg" },
  "prediction": {
    "type": "mcq",                  // mcq | multi | sketch-curve | numeric
    "options": [
      { "id": "a", "text": "Rien ne se passe" },
      { "id": "b", "text": "Dépôt rouge, la solution se décolore" }
    ],
    "answerId": "b"
  },
  "confidence": true,               // l'élève indique sa confiance avant la révélation
  "reveal": { "animation": "redox-zn-cu.lottie", "durationMs": 4000, "caption": "Zn + Cu²⁺ → Zn²⁺ + Cu" },
  "explain": "Zn est plus réducteur que Cu."
}
```

## D5. `slider-sim` — simulation à curseurs
**Chapitres servis** : 1AS Hooke, flottaison, saturation, transpiration, photosynthèse ; 2S kWh, rhéostat, caractéristiques, Pouillet, levier, hydrostatique, énergies, gravitation, dosage au BBT ; 2TI Zener, dilution ; 3M/3SE charges, plan incliné, rotation, TEC, projectile, lentille, conductimétrie ; 3ST/3SI AOP et saturation ; Bac RC, RL, LC/RLC, résonance, pendule, onde sur une corde, diffraction, cinétique, équilibre, dosage pH-métrique ; 4ST filtres ; 4SI modulation ; 3SP/4SP projectile, plongeon ; SVT activité enzymatique, ADN au cours du cycle, méiose, crossing-over, sommation.
```json
"payload": {
  "model": "rc-charge",             // clé d'un registre de simulateurs : rc-charge, rlc-forced, spring-mass, projectile, titration, lever, enzyme…
  "params": [
    { "id": "R", "label": "R", "unit": "kΩ", "min": 0.5, "max": 10, "step": 0.5, "init": 2 },
    { "id": "C", "label": "C", "unit": "µF", "min": 10, "max": 470, "step": 10, "init": 47, "locked": false },
    { "id": "E", "label": "E", "unit": "V", "value": 6, "locked": true }
  ],
  "outputs": [
    { "id": "uC", "kind": "curve", "x": "t", "y": "uC", "xUnit": "s", "yUnit": "V" },
    { "id": "tau", "kind": "readout", "unit": "s", "visible": false }
  ],
  "task": {
    "type": "reach-target",         // reach-target | observe-then-answer | free-explore
    "target": { "output": "tau", "value": 0.1, "tolerance": 0.005 },
    "followUp": null                // ou un item imbriqué (numeric, mcq…)
  }
}
```

## D6. `graph-read` — lecture de graphique
**Chapitres servis** : 1AS palier de changement d'état, T = f(x), spectre de la chlorophylle, zones minérales ; 2S U = f(I), générateur, Pouillet, chronophotographie ; 2TI diode, transistor ; 3M/3SE x(t), v(t), rendement de l'estérification, étalonnage ; Bac uC(t), i(t), régimes, I(N), bande passante, x(t) du pendule, aspect d'une corde, Aston, N(t), x(t) cinétique, pH = f(V), G(N) ; SVT climagramme, glycémie, ondes sismiques, hormones du cycle, PA, électrophorèse, LT4 et VIH.
```json
"payload": {
  "graph": {
    "xAxis": { "label": "t", "unit": "ms", "min": 0, "max": 10, "major": 1, "minor": 0.2 },
    "yAxis": { "label": "u_C", "unit": "V", "min": 0, "max": 7, "major": 1 },
    "series": [ { "id": "uC", "fn": "6*(1-exp(-t/2))", "style": "primary" } ],   // ou "points": [[x, y], …]
    "annotations": [ { "type": "hline", "y": 6, "label": "E" } ]
  },
  "mode": "draw-tangent",           // tap-point | read-value | tap-zone | draw-tangent | intersect
  "tools": ["crosshair", "snap-grid"],
  "answer": { "x": 2, "tolerance": { "x": 0.2 } },
  "followUp": { "archetype": "numeric", "payload": { "answer": { "value": 1e-6, "unit": "F" } } }
}
```

## D7. `order-steps` (variantes `protocol-order`, `chronology`)
**Chapitres servis** : 1AS phases de la Lune, couleurs, phagocytose, greffage, protocole d'une solution titrée ; 2S déchets plastiques ; 2TI recyclage ; 3M/3SE échelle redox ; Bac protocole de dosage, classement selon le pKa ou E° ; SVT chronologie stratigraphique, formation du pétrole, mitose, réplication, cycles de parasites, respiration cellulaire, traduction, génie génétique, méiose, apparition des groupes, spermatogenèse, folliculogenèse, fécondation, FIVETE, transmission synaptique, contraction, réponse immunitaire, Pavlov.
```json
"payload": {
  "variant": "process",             // process | protocol | chronology | ranking
  "items": [
    { "id": "pro", "text": "Prophase", "media": "mitose-pro.svg" },
    { "id": "meta", "text": "Métaphase", "media": "mitose-meta.svg" },
    { "id": "ana", "text": "Anaphase" },
    { "id": "telo", "text": "Télophase" }
  ],
  "correctOrder": ["pro", "meta", "ana", "telo"],
  "axisLabels": { "start": "Début", "end": "Fin" },   // ranking : « le plus réducteur » → « le moins réducteur »
  "distractors": [],                                  // protocol : étapes inutiles ou dangereuses à écarter
  "partialCredit": "longest-correct-run",
  "onSuccess": { "animation": "mitose.lottie" }
}
```

## D8. `label-diagram` — légender un schéma
**Chapitres servis** : 1AS racine et poil absorbant ; 2TI transistor ; 3M/3SE moteur à courant continu ; 3ST AOP ; Bac pile Daniell, piles alcalines, électrolyse ; SVT gisement de pétrole, nappes, coupe géologique, cellule (MO et ME), tube digestif, mitochondrie, néphron, ribosome, globe terrestre, tube séminifère, spermatozoïde, arc réflexe, synapse, sarcomère, anticorps, organes lymphoïdes.
```json
"payload": {
  "image": "svt/nephron.svg",
  "mode": "drag",                   // drag | tap-target-then-pick
  "targets": [
    { "id": "glom", "x": 0.31, "y": 0.18, "r": 0.04 },
    { "id": "henle", "x": 0.62, "y": 0.80, "r": 0.05 }
  ],
  "labels": [
    { "id": "glom", "text": "Glomérule" },
    { "id": "henle", "text": "Anse de Henlé" },
    { "id": "x1", "text": "Alvéole pulmonaire", "distractor": true }
  ],
  "scoring": "per-target",
  "zoomable": true                  // indispensable sur un téléphone pour les ultrastructures
}
```
Les coordonnées `x` et `y` sont relatives (0 à 1), pour que le même item fonctionne quelle que soit la taille de l'écran. En RTL, on ne retourne pas l'image : seules les étiquettes de la réserve changent de côté.

## D9. `match-pairs` — associer des paires
**Chapitres servis** : 1AS énergies, formule ↔ nom, hydrocarbures, élément minéral ↔ rôle, technique ↔ description, roche ↔ usage ; 2S code des couleurs, ion ↔ précipité ; 3M/3SE équation sinusoïdale ↔ grandeurs, couples, dérivés d'acides ; 3ST montage AOP ↔ formule ; 3SI symbole de porte ↔ nom ; Bac analogie électrique-mécanique, raie ↔ transition ; SVT adaptation ↔ facteur, relation trophique ↔ exemple, organite ↔ fonction, vitamine ↔ carence, parasite ↔ infestation, micro-organisme ↔ produit, vocabulaire de génétique, ère ↔ groupe, organes homologues.
```json
"payload": {
  "left":  [ { "id": "L", "text": "L (inductance)" }, { "id": "R", "text": "R (résistance)" } ],
  "right": [ { "id": "m", "text": "m (masse)" }, { "id": "h", "text": "h (frottement)" } ],
  "pairs": [ ["L", "m"], ["R", "h"] ],
  "extraRight": [ { "id": "g", "text": "g" } ],      // distracteurs
  "layout": "two-columns",                          // two-columns | cards-grid (mémoire)
  "mediaAllowed": true                              // symboles, formules, images d'organites
}
```

## D10. Formats des archétypes « juste en dessous »
- **`balance-eq`** : `{ "mode": "coefficients" | "fill-species" | "nuclear", "reactants": [{ "formula": "MnO4^-" }], "products": [...], "answer": [1, 5, 8, 1, 5, 12], "medium": "acide", "checks": ["atoms", "charge"], "showCounter": true }`. En mode `nuclear`, chaque espèce porte `{ "A": 94, "Z": 38, "symbol": "Sr", "blank": ["A", "Z"] }`.
- **`hotspot`** : `{ "image": "…", "zones": [{ "id": "meta", "shape": "polygon", "points": [[x, y], …], "correct": true }], "maxTaps": 1 }`.
- **`vector-draw`** : `{ "canvas": { "axes": "3d" | "2d", "grid": 0.5 }, "origin": { "x": 0, "y": 0, "fixed": true }, "scale": { "unit": "N", "perCm": 2 }, "answer": { "direction": [0, -1, 0], "magnitude": 4, "angleTol": 10, "lenTol": 0.1 } }`.
- **`loop-builder`** : `{ "slots": ["stimulus", "capteur", "centre", "messager", "effecteur", "réponse"], "cards": [...], "answer": { "stimulus": "hyperglycemie", … }, "edges": [{ "from": "reponse", "to": "stimulus", "sign": "-" }] }`.
- **`punnett-grid`** : `{ "parent1": { "genotype": "X^w X^w" }, "parent2": { "genotype": "X^+ Y" }, "fill": ["gametes", "cells", "ratios"], "answerRatios": { "[+] femelles": 0.5, "[w] mâles": 0.5 } }`.
- **`pedigree-solve`** : `{ "individuals": [{ "id": "II-3", "sex": "F", "affected": true, "parents": ["I-1", "I-2"] }], "questions": ["dominance", "chromosome", "genotype:II-3"], "answer": { "dominance": "recessive", "chromosome": "autosome" } }`.

## D11. Recommandations pour la suite
1. **Construire d'abord `numeric`, `bucket`, `predict-reveal` et `graph-read`** : génériques, peu d'assets, environ 70 % des chapitres touchés.
2. **`slider-sim` est le différenciateur de type Brilliant**, mais chaque `model` est un petit moteur. Commencer par 5 modèles qui couvrent le plus de chapitres : `circuit-dc` (Ohm, Pouillet), `rc-rl-charge`, `rlc-forced` (résonance, filtres), `projectile`, `titration`.
3. **`balance-eq` est obligatoire pour la chimie**, de la 1ère au Bac ; le mode `nuclear` sert aussi en physique au Bac.
4. **Assets SVT** : `label-diagram` et `hotspot` reposent sur environ 25 schémas (cellule, néphron, synapse, sarcomère, tube séminifère, ovaire, anticorps, globe…). Les produire une seule fois, dans le style de l'appli, et les réutiliser entre les niveaux (par exemple, la même cellule en 2S, 3L et 3SE).
5. **Prudence sur les contenus marqués « à vérifier »** dans la source : lentilles en 3ème (L9766), rotation en 3ST (L10629), Bac Sc. techniques et Sc. informatique (reconstitués à partir des sujets, L13574 et L13876), Bac Lettres SVT et Bac Sport (déduits du sujet 2025, L14081 et L14339). Ne pas y investir de simulations lourdes avant confirmation.
