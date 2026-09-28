# Statistiques en direct — rapport de livraison

`/admin/stats` — « Statistiques », dans l'espace admin (juste après le tableau de
bord). Il répond à trois questions de l'académie :

1. **Combien sont sur la plateforme en ce moment, et où ?** (« En ligne
   maintenant », « Où sont-ils ? », « Par niveau », la courbe de la dernière heure)
2. **Combien ont tel cours ouvert en ce moment ?** (« Cours ouverts » ;
   un clic sur un cours ouvre son détail : maintenant, aujourd'hui, 7 jours,
   taux de complétion)
3. **Combien sont venus aux replays tel jour ?** (« Jour par jour » : une
   seule rangée de filtres — un jour — et tout ce qui est dessous parle de ce jour)

Plus : les séances en direct avec leurs présents, les enregistrements regardés
en ce moment, un fil d'activité.

## Ce qui est simulé

Le prototype n'a pas de backend : **`src/features/admin/stats/simulation.ts`**
joue le rôle de l'API. Ce sont des données fictives, comme le seed — pas un
moteur : le store ne contient aucun événement dont on pourrait les dériver. Il part des données du store (`useData()` : cours,
chapitres, matières, années, séances, noms d'élèves) et produit :

- une présence qui suit une courbe horaire réaliste (pic 19:30–22:00 avec les
  séances, week-end décalé), avec une petite marche aléatoire toutes les 5 s ;
- une popularité des cours de type Zipf (quelques cours portent la soirée, une
  longue traîne), des enregistrements pondérés par leur fraîcheur ;
- 30 jours d'historique **reproductibles** (même jour → mêmes chiffres), la
  journée en cours qui grandit avec l'heure.

L'écran ne lit que l'état exposé par `useLiveStats` : **remplacer
`simulation.ts` par des appels API suffit**, l'écran ne change pas.

## Définitions (à garder côté plateforme)

| Chiffre | Définition |
|---|---|
| « En ligne maintenant » | élèves dont le dernier signal de présence date de **moins de 60 s** |
| « dans un cours » / « devant un replay » / « en direct » | idem, avec la page courante = un cours / un replay / une séance en direct |
| « visiteurs du jour » | élèves **distincts** vus dans la journée (un élève = un, quel que soit le nombre de visites) |
| « ouverture » d'un cours | première ouverture du cours **par élève et par jour** |
| « vu jusqu'au bout » | vidéo regardée à **≥ 90 %** |
| « visiteurs des replays » | élèves distincts ayant ouvert au moins un replay ce jour-là ; « replays regardés » = ouvertures (élève × replay × jour) |

## Mise en œuvre réelle (proposition pour la plateforme)

**Client (élève web + app).** Un battement toutes les **30 s** et à chaque
changement de page : `POST /me/presence { area, lessonId?, recordingId?, liveSessionId? }`.
Suspendu quand l'onglet est caché (`visibilitychange`) — un onglet oublié ne
compte pas comme un élève présent.

**Présence (Redis).** Ensembles triés, score = horodatage du dernier signal :
`presence:all`, `presence:area:<area>`, `presence:lesson:<id>`,
`presence:recording:<id>`. « En ligne » = `ZCOUNT` sur les 60 dernières
secondes ; purge des entrées de plus de 2 min à chaque lecture. Coût : ~300
élèves × 1 signal / 30 s ≈ 10 req/s, négligeable.

**Historique (Postgres).** Une table d'agrégats plutôt qu'un journal brut :
`ViewDay(studentId, kind: LESSON|RECORDING|LIVE, refId, day, firstAt, lastAt, secondsWatched)`,
unique sur `(studentId, kind, refId, day)`. « Ouvertures du jour » = nombre de
lignes ; « visiteurs » = `COUNT(DISTINCT studentId)` ; « heure par heure » =
groupement sur l'heure de `firstAt`. La plateforme a déjà `Progress`
(secondes regardées, complété) pour les cours et `Attendance` (import Zoom) pour
les séances : à réutiliser, pas à dupliquer.

**Admin.** `GET /admin/stats/live` (interrogé toutes les 5 s, comme ici) et
`GET /admin/stats/day?date=AAAA-MM-JJ`. Le fil d'activité affiche des noms :
réservé aux admins ; rétention de l'historique détaillé à décider (90 jours ?).

## Règles tenues

- Design system « soft » : page d'en-tête (`PageHeader`) → rangée de cartes
  statistiques → cartes de contenu, chaque section titrée menée par la puce
  d'icône `bg-brand-50` ; le dégradé n'est dépensé qu'une fois (la carte « En
  ligne maintenant ») ; Cause pour les titres et les chiffres, Rubik pour le
  texte ; rouge réservé à « En direct », toujours avec son libellé.
- Écrans de référence : `admin/Dashboard` (tuiles), `admin/payments` (puces de
  filtre, recherche, tableau), `shared/StatTile`.
- Mobile d'abord (vérifié à 390 px et sur ordinateur) : le tableau des cours
  ouverts passe par `DataTable` (cartes empilées sous `md`), le détail d'un cours
  est une feuille en bas sur téléphone et un dialogue centré sur ordinateur.
- Graphiques en SVG (pas de bibliothèque) : une série par graphique, en
  `--color-brand-500` (le sélecteur de palettes les repeint) ; traits de 2 px,
  barres à bouts arrondis de 4 px posées sur la ligne de base avec 2 px
  d'écart ; info-bulle au survol **et** une vue « Tableau » par graphique ; les
  graphiques dessinent à la largeur réelle de leur boîte et leur texte suit
  `--ts`.
- Titres et noms arabes dans des phrases françaises : isolés (`<bdi>`,
  `dir="auto"`) pour qu'un titre long perde sa fin, jamais son début.
