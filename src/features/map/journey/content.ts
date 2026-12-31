/**
 * « نبدا من الصفر » — the guided journey of a chapter: 5 stages (the 5 things to learn), 4 tasks each.
 *
 * A journey is DATA: a new chapter = a new entry in `JOURNEYS`, no new screen. Every stage goes the same way —
 * watch (`video`) → check you got it (`quiz`) → do it with your hands (`exercice`) → prove it (`defi`).
 * Sciences are written in French, as Tunisian lycées teach them; the interface around them is in derja.
 */
export type TaskKind = "video" | "quiz" | "exercice" | "defi"

export interface Question {
  q: string
  choices: string[]
  answer: number
  explain: string
}

/** One step of an on-site exercise. */
export type Step =
  | { type: "match"; prompt: string; pairs: [string, string][]; hint: string }
  | { type: "order"; prompt: string; items: string[]; hint: string; explain: string }
  | { type: "number"; prompt: string; given?: string[]; label: string; unit: string; answer: number; hint: string; explain: string }
  | { type: "slope"; prompt: string; points: [number, number][]; xLabel: string; yLabel: string; answer: number; max: number; step: number; unit: string; hint: string; explain: string }
  | { type: "energy"; prompt: string; capacity: number; target: number; max: number; hint: string; explain: string }

interface TaskBase {
  id: string
  /** short derja name: the task list and the bar on the path */
  title: string
  min: number
}
export type Task = TaskBase &
  ({ kind: "video"; lesson: number; points: string[] } | { kind: "quiz" | "defi"; questions: Question[] } | { kind: "exercice"; steps: Step[] })

export interface Stage {
  /** what you learn, in derja */
  title: string
  /** the notion as the programme writes it */
  notion: string
  tasks: Task[]
}
export interface Journey {
  stages: Stage[]
}

export const KIND: Record<TaskKind, { ar: string; many: string }> = {
  video: { ar: "فيديو", many: "فيديوهات" },
  quiz: { ar: "كويز", many: "كويزات" },
  exercice: { ar: "تمرين", many: "تمارين" },
  defi: { ar: "تحدّي", many: "تحدّيات" },
}

const condensateur: Journey = {
  stages: [
    {
      title: "شنوّة هو؟",
      notion: "Le condensateur",
      tasks: [
        { id: "1v", kind: "video", title: "تعرّف عليه", min: 6, lesson: 0, points: ["De quoi il est fait", "Son symbole dans un circuit", "Ce qui se passe quand il se charge"] },
        {
          id: "1q",
          kind: "quiz",
          title: "فهمت الفكرة؟",
          min: 2,
          questions: [
            { q: "Un condensateur est formé de…", choices: ["deux conducteurs séparés par un isolant", "deux isolants séparés par un conducteur", "un seul fil enroulé", "deux piles en série"], answer: 0, explain: "Deux armatures conductrices, face à face, séparées par un isolant." },
            { q: "Comment s'appelle l'isolant placé entre les deux armatures ?", choices: ["La cathode", "Le diélectrique", "Le noyau", "L'électrolyseur"], answer: 1, explain: "Le diélectrique : air, papier, céramique, plastique…" },
            { q: "Quand le condensateur est chargé, ses deux armatures portent des charges…", choices: ["égales", "nulles", "opposées", "toutes les deux positives"], answer: 2, explain: "Ce qui arrive sur une armature quitte l'autre : qA = −qB." },
          ],
        },
        {
          id: "1e",
          kind: "exercice",
          title: "كل حاجة ووحدتها",
          min: 2,
          steps: [
            {
              type: "match",
              prompt: "Relie chaque grandeur à son unité.",
              pairs: [["Charge q", "coulomb (C)"], ["Capacité C", "farad (F)"], ["Tension u", "volt (V)"], ["Intensité i", "ampère (A)"]],
              hint: "La capacité porte le nom de Faraday.",
            },
          ],
        },
        {
          id: "1d",
          kind: "defi",
          title: "تحدّي المرحلة 1",
          min: 3,
          questions: [
            { q: "L'armature A porte qA = +3 µC. Combien vaut qB ?", choices: ["+3 µC", "0", "−3 µC", "−6 µC"], answer: 2, explain: "Les deux charges sont opposées : qB = −qA = −3 µC." },
            { q: "Un générateur continu, une lampe et un condensateur déchargé sont en série. On ferme l'interrupteur : la lampe…", choices: ["reste allumée", "brille un instant puis s'éteint", "ne s'allume jamais", "clignote sans arrêt"], answer: 1, explain: "Le courant ne circule que pendant la charge ; ensuite il s'annule." },
            { q: "On relie les armatures d'un condensateur chargé par un conducteur ohmique. Que fait-il ?", choices: ["Il se décharge", "Il se charge encore", "Rien ne change", "Il devient un isolant"], answer: 0, explain: "Les électrons retournent d'une armature à l'autre : il se décharge." },
          ],
        },
      ],
    },
    {
      title: "الشحنة والسعة",
      notion: "q = C · u",
      tasks: [
        { id: "2v", kind: "video", title: "الشحنة والتوتّر", min: 7, lesson: 1, points: ["Charge et tension sont proportionnelles", "La capacité C, en farad", "Lire C sur une droite q = f(u)"] },
        {
          id: "2q",
          kind: "quiz",
          title: "العلاقة q = C·u",
          min: 2,
          questions: [
            { q: "Quelle relation lie la charge q et la tension u ?", choices: ["q = C / u", "q = C · u", "q = u / C", "q = C + u"], answer: 1, explain: "q et u sont proportionnelles, et C est le coefficient." },
            { q: "On trace q en fonction de u. La pente de la droite est…", choices: ["l'intensité i", "l'énergie E", "la tension u", "la capacité C"], answer: 3, explain: "q = C · u : une droite qui passe par l'origine, de pente C." },
            { q: "On double la tension u aux bornes du condensateur. Alors…", choices: ["q double, C ne change pas", "C double, q ne change pas", "q et C doublent", "rien ne change"], answer: 0, explain: "C est une propriété du condensateur : seule la charge double." },
          ],
        },
        {
          id: "2e",
          kind: "exercice",
          title: "احسب الشحنة",
          min: 4,
          steps: [
            { type: "number", prompt: "Calcule la charge qA de l'armature reliée à la borne +.", given: ["C = 100 µF", "u = 12 V"], label: "qA =", unit: "mC", answer: 1.2, hint: "q = C · u, avec C = 100 × 10⁻⁶ F.", explain: "qA = 100 × 10⁻⁶ × 12 = 1,2 × 10⁻³ C = 1,2 mC." },
            { type: "number", prompt: "Et la charge qB de l'autre armature ?", given: ["qA = 1,2 mC"], label: "qB =", unit: "mC", answer: -1.2, hint: "Les deux armatures portent des charges opposées.", explain: "qB = −qA = −1,2 mC." },
            { type: "number", prompt: "Le même condensateur porte maintenant q = 0,5 mC. Quelle est la tension ?", given: ["C = 100 µF", "q = 0,5 mC"], label: "u =", unit: "V", answer: 5, hint: "u = q / C.", explain: "u = 0,5 × 10⁻³ / 100 × 10⁻⁶ = 5 V." },
          ],
        },
        {
          id: "2d",
          kind: "defi",
          title: "تحدّي المرحلة 2",
          min: 3,
          questions: [
            { q: "Sous u = 12 V, un condensateur porte q = 60 µC. Sa capacité vaut…", choices: ["720 µF", "5 µF", "0,2 µF", "48 µF"], answer: 1, explain: "C = q / u = 60 / 12 = 5 µF." },
            { q: "1 µF, c'est…", choices: ["10⁻³ F", "10⁻⁹ F", "10⁻⁶ F", "10⁶ F"], answer: 2, explain: "Micro = 10⁻⁶. Nano = 10⁻⁹, milli = 10⁻³." },
            { q: "Condensateur plan : on double la surface des armatures en regard. Sa capacité…", choices: ["double", "est divisée par 2", "ne change pas", "s'annule"], answer: 0, explain: "C = ε · S / e : la capacité est proportionnelle à la surface S." },
          ],
        },
      ],
    },
    {
      title: "التيّار",
      notion: "i = dq / dt",
      tasks: [
        { id: "3v", kind: "video", title: "التيّار والشحنة", min: 6, lesson: 2, points: ["Le courant, c'est une charge qui varie", "De i = dq/dt à i = C · du/dt", "Pourquoi i s'annule en régime continu"] },
        {
          id: "3q",
          kind: "quiz",
          title: "i = dq/dt",
          min: 2,
          questions: [
            { q: "L'intensité du courant est liée à la charge par…", choices: ["i = q · t", "i = dq/dt", "i = q / C", "i = C · q"], answer: 1, explain: "Le courant est le débit de charge : la dérivée de q par rapport au temps." },
            { q: "En remplaçant q par C · u (C constante), on obtient…", choices: ["i = C · du/dt", "i = u / C", "i = C · u", "i = du/dt"], answer: 0, explain: "i = d(C · u)/dt = C · du/dt." },
            { q: "La tension aux bornes du condensateur est constante. L'intensité est alors…", choices: ["maximale", "constante et non nulle", "négative", "nulle"], answer: 3, explain: "u constante ⇒ du/dt = 0 ⇒ i = 0." },
          ],
        },
        {
          id: "3e",
          kind: "exercice",
          title: "رتّب البرهان",
          min: 3,
          steps: [
            {
              type: "order",
              prompt: "Remets la démonstration dans l'ordre pour arriver à i = C · du/dt.",
              items: ["i = dq/dt", "Or q = C · u", "Donc i = d(C · u)/dt", "C est une constante", "i = C · du/dt"],
              hint: "On part toujours de la définition de l'intensité.",
              explain: "Définition → on remplace q → C constante sort de la dérivée.",
            },
          ],
        },
        {
          id: "3d",
          kind: "defi",
          title: "تحدّي المرحلة 3",
          min: 3,
          questions: [
            { q: "C = 10 µF et la tension augmente de 2 V chaque seconde. L'intensité vaut…", choices: ["5 µA", "20 A", "20 µA", "0,2 µA"], answer: 2, explain: "i = C · du/dt = 10 × 10⁻⁶ × 2 = 20 µA." },
            { q: "En régime continu établi, le condensateur se comporte comme…", choices: ["un interrupteur ouvert", "un fil", "une pile", "une lampe"], answer: 0, explain: "La tension est constante, donc i = 0 : le courant ne passe plus." },
            { q: "Le courant entre par l'armature A (i > 0). La charge qA…", choices: ["diminue", "augmente", "reste nulle", "change de signe sans arrêt"], answer: 1, explain: "i = dqA/dt > 0 : la fonction qA est croissante." },
          ],
        },
      ],
    },
    {
      title: "نقيسو السعة",
      notion: "Charge à courant constant",
      tasks: [
        { id: "4v", kind: "video", title: "التجربة خطوة بخطوة", min: 8, lesson: 3, points: ["Le montage avec un générateur de courant", "Relever u toutes les 5 secondes", "Trouver C à partir de la pente"] },
        {
          id: "4q",
          kind: "quiz",
          title: "اقرا المنحنى",
          min: 2,
          questions: [
            { q: "Un générateur de courant débite I constante. À l'instant t, la charge vaut…", choices: ["q = I / t", "q = I · t", "q = t / I", "q = I"], answer: 1, explain: "Condensateur déchargé à t = 0 : q = I · t." },
            { q: "La courbe u = f(t) pendant cette charge est…", choices: ["une droite qui passe par l'origine", "une parabole", "une sinusoïde", "une droite horizontale"], answer: 0, explain: "u = q / C = (I / C) · t : une fonction linéaire du temps." },
            { q: "La pente de cette droite est égale à…", choices: ["C / I", "I · C", "C", "I / C"], answer: 3, explain: "u = (I / C) · t, donc la pente vaut I / C." },
          ],
        },
        {
          id: "4e",
          kind: "exercice",
          title: "حطّ المستقيم",
          min: 4,
          steps: [
            {
              type: "slope",
              prompt: "Tourne la droite pour qu'elle passe par toutes les mesures.",
              points: [[5, 1], [10, 2], [15, 3], [20, 4]],
              xLabel: "t (s)",
              yLabel: "u (V)",
              answer: 0.2,
              max: 0.4,
              step: 0.05,
              unit: "V/s",
              hint: "À t = 10 s, la droite doit passer par 2 V.",
              explain: "Pente = 4 V / 20 s = 0,2 V/s.",
            },
            { type: "number", prompt: "Le générateur débite I = 20 µA. Quelle est la capacité ?", given: ["pente = 0,2 V/s", "I = 20 µA"], label: "C =", unit: "µF", answer: 100, hint: "pente = I / C, donc C = I / pente.", explain: "C = 20 / 0,2 = 100 µF." },
          ],
        },
        {
          id: "4d",
          kind: "defi",
          title: "تحدّي المرحلة 4",
          min: 3,
          questions: [
            { q: "I = 10 µA pendant 30 s. La charge accumulée vaut…", choices: ["3 µC", "0,3 µC", "300 µC", "30 µC"], answer: 2, explain: "q = I · t = 10 × 30 = 300 µC." },
            { q: "I = 50 µA et la pente de u = f(t) vaut 0,5 V/s. Alors C vaut…", choices: ["25 µF", "100 µF", "50 µF", "10 µF"], answer: 1, explain: "C = I / pente = 50 / 0,5 = 100 µF." },
            { q: "Avec la même intensité I, on prend un condensateur de plus grande capacité. La tension…", choices: ["augmente moins vite", "augmente plus vite", "ne change pas", "devient négative"], answer: 0, explain: "La pente I / C est plus petite quand C est plus grande." },
          ],
        },
      ],
    },
    {
      title: "الطاقة",
      notion: "E = ½ · C · u²",
      tasks: [
        { id: "5v", kind: "video", title: "وين تتخبّى الطاقة؟", min: 6, lesson: 4, points: ["Le condensateur stocke de l'énergie", "E = ½ · C · u²", "Le flash d'un appareil photo"] },
        {
          id: "5q",
          kind: "quiz",
          title: "قانون الطاقة",
          min: 2,
          questions: [
            { q: "L'énergie emmagasinée dans un condensateur est…", choices: ["E = C · u", "E = ½ · C · u²", "E = ½ · C · u", "E = C² · u"], answer: 1, explain: "Elle dépend du CARRÉ de la tension." },
            { q: "En fonction de la charge q, cette énergie s'écrit…", choices: ["E = q² / (2C)", "E = q / (2C)", "E = 2C · q²", "E = q · C"], answer: 0, explain: "On remplace u par q / C : E = ½ · C · (q / C)² = q² / (2C)." },
            { q: "L'énergie s'exprime en…", choices: ["watt", "farad", "coulomb", "joule"], answer: 3, explain: "Avec C en farad et u en volt, E est en joule (J)." },
          ],
        },
        {
          id: "5e",
          kind: "exercice",
          title: "عبّي الخزّان",
          min: 3,
          steps: [
            { type: "energy", prompt: "Règle la tension pour stocker exactement 50 mJ. C = 1000 µF.", capacity: 1000, target: 50, max: 16, hint: "E = ½ · C · u² : pour 50 mJ, il faut u² = 100.", explain: "½ × 10⁻³ × 10² = 0,05 J = 50 mJ." },
            { type: "number", prompt: "On double la tension : 10 V → 20 V. Par combien l'énergie est-elle multipliée ?", label: "×", unit: "", answer: 4, hint: "L'énergie dépend de u².", explain: "(2u)² = 4u² : l'énergie est multipliée par 4." },
          ],
        },
        {
          id: "5d",
          kind: "defi",
          title: "التحدّي الأخير",
          min: 5,
          questions: [
            { q: "Flash : C = 200 µF chargé sous 300 V. L'énergie stockée vaut…", choices: ["0,03 J", "18 J", "9 J", "60 J"], answer: 2, explain: "E = ½ × 2 × 10⁻⁴ × 300² = 9 J." },
            { q: "On divise la tension par 2. L'énergie est…", choices: ["divisée par 4", "divisée par 2", "inchangée", "multipliée par 2"], answer: 0, explain: "E dépend de u² : (u/2)² = u²/4." },
            { q: "La tension aux bornes d'un condensateur ne peut pas sauter brusquement, parce que…", choices: ["il est isolé", "son énergie ne peut pas varier brusquement", "sa capacité change", "le courant est toujours nul"], answer: 1, explain: "Un saut d'énergie demanderait une puissance infinie : u est une fonction continue du temps." },
            { q: "C = 10 µF, u = 6 V. La charge q vaut…", choices: ["0,6 µC", "16 µC", "1,6 µC", "60 µC"], answer: 3, explain: "q = C · u = 10 × 6 = 60 µC." },
          ],
        },
      ],
    },
  ],
}

/** By the chapter's programme name: the same notion in several sections shares one journey. */
const JOURNEYS: Record<string, Journey> = { "Le condensateur": condensateur }
export const journeyFor = (chapterName: string | undefined): Journey | undefined => (chapterName ? JOURNEYS[chapterName] : undefined)
export const tasksOf = (j: Journey) => j.stages.flatMap((s) => s.tasks)
