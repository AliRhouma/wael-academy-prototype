import type { ReactNode } from "react"
import { BOOKS, bookArt, pageUrl, type Subject } from "../books/books"

/**
 * What a study room can put in its middle: Wael's séries (written here, crisp at any size), a hand-written
 * correction (page images), the Wael books of the student's year, or a photo taken from the phone.
 * Every page is drawn on the same 1000 × 1414 sheet, so the pen strokes land at the same place for everyone.
 */
export interface RoomDoc {
  id: string
  title: string
  kind: string
  art: string
  pages: ({ src: string } | { node: ReactNode })[]
  /** where the friend circles something once the page is open, and what they say about it */
  hint?: { page: number; x: number; y: number; rx: number; ry: number; say: string }
}

const Sheet = ({ head, sub, children }: { head: string; sub: string; children: ReactNode }) => (
  <div dir="ltr" lang="fr" className="room-sheet">
    <header>
      <b>{head}</b>
      <span>{sub}</span>
    </header>
    {children}
  </div>
)

const Ex = ({ n, title, children }: { n: number; title: string; children: ReactNode }) => (
  <section>
    <h3>
      Exercice {n} <i>{title}</i>
    </h3>
    {children}
  </section>
)

/** q = f(u): a straight line through the origin, its marked point (10 V ; 4,7·10⁻⁴ C). */
const ChargeGraph = () => (
  <svg viewBox="0 0 420 250" className="room-graph" role="img" aria-label="Courbe q en fonction de u">
    <g stroke="#172e5b" strokeWidth="3" fill="none">
      <path d="M50 215H400M50 215V20M392 208l10 7-10 7M43 30l7-12 7 12" />
      <path d="M50 215L350 45" stroke="#0491a5" strokeWidth="5" />
      <path d="M290 215V79H50" strokeDasharray="7 7" strokeWidth="2" />
    </g>
    <g fill="#172e5b" fontSize="19" fontWeight="700">
      <text x="62" y="28">q (10⁻⁴ C)</text>
      <text x="350" y="240">u (V)</text>
      <text x="278" y="240">10</text>
      <text x="12" y="86">4,7</text>
    </g>
    <circle cx="290" cy="79" r="7" fill="#f5b301" stroke="#172e5b" strokeWidth="3" />
  </svg>
)

const CONDENSATEUR: RoomDoc = {
  id: "serie-condensateur",
  title: "Série : Le condensateur",
  kind: "سيري · فيزياء",
  art: bookArt("physique" as Subject),
  hint: { page: 0, x: 500, y: 418, rx: 455, ry: 46, say: "هاني دوّرت على السؤال 2، نبداو بيه؟" },
  pages: [
    {
      node: (
        <Sheet head="Série n° 1 : Le condensateur" sub="Sciences physiques · Bac">
          <Ex n={1} title="Charge à courant constant">
            <p>
              Un condensateur de capacité <b>C = 10 µF</b>, initialement déchargé, est chargé par un générateur de courant qui débite une intensité constante <b>I = 20 µA</b>.
            </p>
            <ol>
              <li>Exprimer la charge q du condensateur en fonction de I et de t.</li>
              <li>
                Calculer q, puis la tension u aux bornes du condensateur, à la date <b>t = 5 s</b>.
              </li>
              <li>En déduire l’énergie électrique emmagasinée à cette date.</li>
            </ol>
          </Ex>
          <Ex n={2} title="Condensateur plan">
            <p>
              Un condensateur plan est formé de deux armatures de surface en regard <b>S = 200 cm²</b>, séparées par un isolant d’épaisseur <b>e = 0,1 mm</b> et de permittivité relative <b>εᵣ = 5</b>.
            </p>
            <p>On donne ε₀ = 8,85·10⁻¹² F·m⁻¹.</p>
            <ol>
              <li>Calculer sa capacité C.</li>
              <li>Que devient C si on double l’épaisseur e ? Justifier.</li>
            </ol>
          </Ex>
        </Sheet>
      ),
    },
    {
      node: (
        <Sheet head="Série n° 1 : Le condensateur" sub="Page 2">
          <Ex n={3} title="Exploiter une courbe">
            <p>On mesure la charge q d’un condensateur pour plusieurs tensions u. On obtient la droite ci-dessous.</p>
            <ChargeGraph />
            <ol>
              <li>Justifier l’allure de la courbe.</li>
              <li>Déterminer graphiquement la capacité C du condensateur.</li>
              <li>Calculer l’énergie emmagasinée pour u = 10 V.</li>
            </ol>
          </Ex>
        </Sheet>
      ),
    },
  ],
}

const SUITES: RoomDoc = {
  id: "serie-suites",
  title: "Série : Suites réelles",
  kind: "سيري · رياضيات",
  art: bookArt("math" as Subject),
  hint: { page: 0, x: 490, y: 428, rx: 450, ry: 52, say: "السؤال هذا وحّلت فيه، نعملوه مع بعضنا؟" },
  pages: [
    {
      node: (
        <Sheet head="Série n° 2 : Suites réelles" sub="Mathématiques · Bac">
          <Ex n={1} title="Suite récurrente">
            <p>
              On considère la suite (uₙ) définie par <b>u₀ = 2</b> et, pour tout entier naturel n, <b>uₙ₊₁ = ½ (uₙ + 3)</b>.
            </p>
            <ol>
              <li>Calculer u₁ et u₂.</li>
              <li>
                On pose <b>vₙ = uₙ − 3</b>. Montrer que (vₙ) est une suite géométrique ; préciser sa raison.
              </li>
              <li>Exprimer vₙ puis uₙ en fonction de n.</li>
              <li>En déduire la limite de la suite (uₙ).</li>
            </ol>
          </Ex>
          <Ex n={2} title="Vrai ou faux">
            <p>Répondre par vrai ou faux, en justifiant.</p>
            <ol>
              <li>Toute suite croissante et majorée est convergente.</li>
              <li>Toute suite bornée est convergente.</li>
              <li>Une suite géométrique de raison ½ converge vers 0.</li>
            </ol>
          </Ex>
        </Sheet>
      ),
    },
  ],
}

const REO: RoomDoc = {
  id: "correction-reo",
  title: "Correction concours réo — Sousse 2011",
  kind: "إصلاح · كيمياء",
  art: bookArt("concours" as Subject),
  pages: Array.from({ length: 7 }, (_, i) => ({ src: `/docs/room/reo-${i + 1}.webp` })),
}

/** The documents offered in the room, for the student's year. */
export const roomDocs = (yearId: string): RoomDoc[] => [
  CONDENSATEUR,
  SUITES,
  REO,
  ...BOOKS.filter((b) => b.shelves.includes(yearId) && b.pages.length > 4 && (["math", "physique", "svt", "philo", "eco"] as Subject[]).includes(b.subject))
    .slice(0, 5)
    .map((b) => ({ id: `book-${b.id}`, title: b.title, kind: "كتاب وائل · صفحات منّو", art: bookArt(b.subject), pages: b.pages.map((p) => ({ src: pageUrl(p) })) })),
]
