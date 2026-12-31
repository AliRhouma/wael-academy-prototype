import { useEffect, useRef, useState, type CSSProperties } from "react"
import { Star } from "lucide-react"
import { cn } from "@/lib/utils"
import doorFrame from "@/assets/chapters/door.webp"
import doorsMeta from "@/assets/chapters/doors.json"

/**
 * Inside a subject tower: its « doors » (one per chapter) and وائل's dialogue
 * box — Scenario art in the maths tower's palette (indigo-violet, saffron,
 * cream): an arched door frame (`assets/chapters/door.webp`) and one 3D emblem
 * per chapter (`assets/chapters/<key>.webp`, two sheets of 10 sliced).
 *
 * Literal colours here are the tower art's (painted, not themed): indigo
 * #4b3f9e, saffron #f2b53c, cream #fbf3e4 — no token holds them.
 */

const icons = import.meta.glob("/src/assets/chapters/*.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>
const icon = (key: string) => icons[`/src/assets/chapters/${key}.webp`]
/** The tower's hall wall, seen straight on (Scenario), as a seamless strip. */
export const towerWall = (towerKey: string) => icons[`/src/assets/chapters/wall_${doorKey(towerKey)}.webp`]
/** Towers without a hall of their own borrow the closest one's (its wall AND its door). */
const doorKey = (k: string) => ({ sciphys: "physique", chimie: "physique", mecanique: "technologie", electrique: "technologie" })[k] ?? k

type DoorMeta = { aspect: number; mx: number; my: number; mr: number; pl: number; pt: number; pr: number; pb: number }
const META = doorsMeta as unknown as Record<string, DoorMeta>
/** The tower's closed door (its own palette) and where its medallion and plate are — the maths door when it has none. */
function towerDoor(tower: string): { src: string; m: DoorMeta } {
  const towerKey = doorKey(tower)
  const own = icons[`/src/assets/chapters/door_${towerKey}.webp`]
  return own && META[towerKey] ? { src: own, m: META[towerKey] } : { src: icons["/src/assets/chapters/door_maths.webp"], m: META.maths }
}

/** Fetches a hall's wall and door ahead of time, so they are there when the clouds part. */
export function preloadHall(towerKey: string) {
  for (const src of [towerWall(towerKey), towerDoor(towerKey).src]) if (src) new Image().src = src
}

/**
 * A chapter's emblem, from its name (programme titles, French or Arabic), looked up in ITS tower's own list —
 * « Énergie cinétique » is not chemistry's « Cinétique chimique », « Les plantes » is no « plan ». Order matters:
 * the first match wins. No match = the subject's badge.
 */
type Rules = [RegExp, string][]
const PHYSICS: Rules = [
  // exact names first: « RC », « RL »
  [/condensateur/i, "condensateur"],
  [/^RC$/i, "rc"],
  [/bobine/i, "bobine"],
  [/^RL$/i, "rl"],
  [/oscillations forcées.*pendule/i, "ressort_force"],
  [/pendule élastique/i, "ressort"],
  [/oscillations électriques forcées/i, "osc_forcees"],
  [/oscillations.*entretenues/i, "osc_entretenues"],
  [/oscillations.*non amorties/i, "osc_non_amorties"],
  [/oscillations.*amorties/i, "osc_amorties"],
  [/cinétique chimique/i, "cinetique"],
  [/ondes mécaniques/i, "ondes"],
  [/nature ondulatoire/i, "lumiere"],
  [/spectre atomique/i, "spectre"],
  [/noyau atomique/i, "noyau"],
  [/réactions nucléaires/i, "nucleaire"],
  [/induction/i, "induction"],
]
const CHEMISTRY: Rules = [
  [/avancement/i, "avancement"],
  [/déplacement des équilibres|modération/i, "deplacement"],
  [/équilibre chimique/i, "equilibre"],
  [/action de masse/i, "action_masse"],
  // a pH that changes as acid meets base is the titration, before the plain « acide-base » and « pH »
  [/variation du pH|acide fort avec une base/i, "titrage"],
  [/acides? et (bases?|basiques)|acide-base/i, "acide_base"],
  [/\bpH\b/, "ph"],
  [/amides/i, "amides"],
  [/dérivés/i, "derives_acides"],
  [/daniell/i, "pile_daniell"],
  [/potentiel standard/i, "potentiel"],
  [/\bpiles?\b/i, "pile"],
]
const LIFE: Rules = [
  [/reproductrice chez l'homme/i, "repro_homme"],
  [/reproductrice chez la femme/i, "repro_femme"],
  [/procréation|reproduction humaine/i, "procreation"],
  [/génétique|génotype|allèles/i, "genetique"],
  [/évolution biologique/i, "evolution"],
  [/neurophysiologie/i, "neuro"],
  [/immunité|immunitaire/i, "immunite"],
]
const TECH: Rules = [
  [/combinatoire/i, "combinatoire"],
  [/séquentielle/i, "sequentielle"],
  [/microcontrôleur/i, "microcontroleur"],
  [/^FAST$|analyse fonctionnelle/i, "fast"],
  [/cotation/i, "cotation"],
  [/dessin de définition|définition (graphique|des éléments)/i, "dessin"],
]
const CODE: Rules = [
  [/structures algorithmiques/i, "algo"],
  [/solutions modulaires/i, "modules"],
  [/interfaces? graphique/i, "interface"],
  [/python/i, "python"],
]
const RULES: Record<string, Rules> = {
  informatique: CODE,
  algo: CODE,
  physique: PHYSICS,
  chimie: [...PHYSICS, ...CHEMISTRY],
  sciphys: [...PHYSICS, ...CHEMISTRY],
  anglais: [
    [/\barts?\b/i, "en_arts"],
    [/education/i, "en_education"],
    [/inventive|science and technology/i, "en_inventer"],
    [/life issues|environment|ecology|nature/i, "en_vie"],
  ],
  svt: LIFE,
  biologie: LIFE,
  technologie: TECH,
  mecanique: TECH,
  electrique: TECH,
  arabe: [
    [/التفكير العلمي/, "pensee_sci"],
    [/الأدب والفن/, "adab_fan"],
    [/حوار الحضارات/, "civilisations"],
    [/الفكر والفن/, "fikr_fan"],
    [/الجاحظ/, "jahiz"],
    [/الحماسة/, "hamasa"],
    [/الإنتاج الكتابي/, "ecriture"],
    [/المطالعة/, "lecture"],
    [/قواعد اللغة/, "grammaire"],
  ],
  philo: [
    [/الغيرية/, "alterite"],
    [/الخصوصية/, "universel"],
    [/أبعاد النمذجة/, "modelisation"],
    [/النمذجة ومطلب الحقيقة/, "verite"],
    [/الدولة/, "etat"],
    [/الأخلاق/, "ethique"],
  ],
  francais: [
    [/souvenirs/i, "souvenirs"],
    [/histoires? d'amour|pages d'amour/i, "amour"],
    [/liberté/i, "liberte"],
    [/guerre/i, "guerre_paix"],
    [/homme et la science/i, "homme_science"],
    [/silence de la mer/i, "silence_mer"],
    [/cantatrice/i, "cantatrice"],
  ],
  economie: [
    [/consommateur/i, "consommateur"],
    [/producteur/i, "producteur"],
  ],
  maths: [
    [/pythagore|بيتاغور/i, "pythagore"],
    [/thalès|طالس/i, "thales"],
    [/proportion|pourcentage|التناسب/i, "proportion"],
    [/fractions|الكسرية/i, "fractions"],
    [/trigonométri|المثلث القائم/i, "trigo"],
    [/inéquations|(premier|second|1er) degré|المتراجحات|معادلات/i, "inequations"],
    [/étude|généralités sur les fonctions|fonctions? (linéaires|affines|de référence|polynômes|homographiques)|^fonctions$/i, "study"],
    [/intégral/i, "integral"],
    [/primitive/i, "primitive"],
    [/différentielle/i, "diffeq"],
    [/logarithme/i, "log"],
    [/exponentielle/i, "exp"],
    [/réciproque/i, "reciprocal"],
    [/dériv/i, "derivative"],
    [/limite|continuit|branches infinies/i, "limits"],
    [/suite/i, "suites"],
    [/coefficients complexes/i, "complexeq"],
    [/complexe/i, "complex"],
    [/scalaire|vect/i, "vectors"],
    [/droites|espace|sphère|sections planes|الفضاء/i, "space"],
    [/deux variables/i, "scatter"],
    [/variable/i, "randomvar"],
    [/statistique|الإحصاء/i, "stats"],
    [/probabilit|dénombrement/i, "proba"],
    [/matrice|systèmes? d'équations/i, "matrix"],
    [/graphe/i, "graph"],
  ],
}
export function chapterIcon(name: string, towerKey: string): string | undefined {
  const hit = RULES[towerKey]?.find(([re]) => re.test(name))
  return hit ? icon(hit[1]) : undefined
}

/**
 * One chapter as an arched door of the tower: the frame (its keystone carries
 * the chapter's number), the emblem in the arch, the title on the cream, three
 * stars waiting under it (none earned yet). Lifts and glows lime when picked.
 */
export function ChapterDoor({ n, name, towerKey, index, onOpen }: { n: number; name: string; towerKey: string; index: number; onOpen: () => void }) {
  const title = name.replace(/^Chapitre \d+ : /, "")
  const src = chapterIcon(name, towerKey)
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`الباب ${n} — ${title}`}
      className="tower-door group relative aspect-[600/1014] h-full shrink-0 snap-start transition-transform duration-200 ease-[cubic-bezier(.34,1.56,.64,1)] hover:-translate-y-1 focus-visible:-translate-y-1 active:translate-y-0.5 motion-safe:animate-[game-pop_340ms_cubic-bezier(.34,1.56,.64,1)_both]"
      style={{ animationDelay: `${Math.min(index, 7) * 55}ms` } as CSSProperties}
    >
      <img src={doorFrame} alt="" className="absolute inset-0 h-full w-full select-none drop-shadow-[0_8px_10px_rgb(0_0_0/.35)] transition-[filter] group-hover:drop-shadow-[0_0_10px_rgb(138_255_107/.7)] group-focus-visible:drop-shadow-[0_0_10px_rgb(138_255_107/.7)]" draggable={false} />
      {/* the number, on the keystone */}
      <bdi dir="ltr" className="absolute left-1/2 top-[3.2%] -translate-x-1/2 text-[calc(8px*var(--ts))] font-black text-[#4b3f9e]">
        {n}
      </bdi>
      {/* inside the arch: the emblem, the title, the stars */}
      <span className="absolute inset-x-[16%] top-[14%] bottom-[21%] flex flex-col items-center">
        {src && <img src={src} alt="" className="aspect-square w-[92%] select-none transition-transform duration-200 group-hover:scale-105" draggable={false} />}
        <span dir="auto" className="mt-auto line-clamp-3 text-center text-[calc(6.6px*var(--ts))] font-extrabold leading-tight text-[#2a2466]">
          {title}
        </span>
        <span className="mt-1 flex gap-0.5 text-[#f2b53c]" aria-label="0 من 3 نجوم">
          {[0, 1, 2].map((i) => (
            <Star key={i} className="size-2.5" strokeWidth={2.4} />
          ))}
        </span>
      </span>
    </button>
  )
}

/**
 * وائل's dialogue box: cream card, saffron edge, his name on an indigo ribbon,
 * a tail toward him (the end side, below), and the line typing itself in
 * (instant under reduced motion; screen readers get the whole line at once).
 */
/** `tail`: which side of the bubble points at him — "end" (default; left in RTL) or "right" when he stands to its right. */
export function WaelDialogue({
  say,
  className,
  tail = "end",
  large = false,
  heading,
}: {
  say: string
  className?: string
  /** where he stands: under the bubble (`end`, `right`), or on its LEFT */
  tail?: "end" | "right" | "left"
  large?: boolean
  /** A bold first line in its own direction (a chapter's French name), above his words. */
  heading?: string
}) {
  const [shown, setShown] = useState(say.length)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(say.length)
      return
    }
    setShown(0)
    const t = window.setInterval(() => setShown((n) => (n >= say.length ? n : n + 2)), 22)
    return () => window.clearInterval(t)
  }, [say])
  return (
    <div className={cn("relative motion-safe:animate-[game-pop_320ms_cubic-bezier(.34,1.56,.64,1)_both]", className)} key={say}>
      <span
        className={cn(
          "absolute -top-2.5 start-3 z-10 rounded-full border-2 border-[#f2b53c] bg-[#4b3f9e] px-2.5 py-px font-black text-white shadow-[0_2px_0_rgb(0_0_0/.25)]",
          large ? "-top-3 px-3 text-[calc(8px*var(--ts))]" : "text-[calc(7px*var(--ts))]",
        )}
      >
        وائل
      </span>
      <p className="sr-only" aria-live="polite">
        {say}
      </p>
      <div
        aria-hidden
        className={cn(
          "relative rounded-2xl border-[3px] border-[#f2b53c] bg-[#fbf3e4] font-bold leading-snug text-[#2a2466] shadow-[0_6px_0_rgb(75_63_158/.55),0_12px_24px_rgb(0_0_0/.3)]",
          // large: the lab's welcome — bigger words on three short lines
          large ? "rounded-[20px] px-3.5 pb-3 pt-4 text-[calc(9.6px*var(--ts))] leading-[1.45]" : "px-3 pb-2.5 pt-3.5 text-[calc(7.8px*var(--ts))]",
        )}
      >
        {heading && (
          <span dir="auto" className="mb-1 line-clamp-2 block text-[1.05em] font-black leading-tight text-[#172e5b]">
            {heading}
          </span>
        )}
        {say.slice(0, shown)}
        <span className="invisible">{say.slice(shown)}</span>
        {/* the tail, toward him */}
        <span
          className={cn(
            "absolute size-4 rotate-45 border-b-[3px] border-[#f2b53c] bg-[#fbf3e4]",
            tail === "left" ? "-left-[9.5px] bottom-3 border-l-[3px]" : cn("-bottom-[9px] border-e-[3px]", tail === "right" ? "right-[14%]" : "end-[38%]"),
          )}
        />
      </div>
    </div>
  )
}

/*
 * The hall's wall with its doors — one scene, not cards over a picture.
 *
 * The wall (Scenario, seen straight on, joined to its mirror so it repeats)
 * scrolls sideways with the doors, like walking along it. Each chapter is a
 * real door set in that wall: the closed door art (Scenario: indigo planks,
 * saffron bands, a round medallion, a name plate), its foot on the floor line
 * with a contact shadow; the chapter's emblem sits in the medallion, its number
 * on the keystone, and its name on a cream sign nailed across the planks. Measured on the art: the wall's floor starts at 85 % of its
 * height, its upper moulding ends at 31 %; the door's medallion is centred at
 * 49.9 % × 36.8 % (r = 18 % of its width), its plate spans 37.5–62.5 % ×
 * 57.3–61 %.
 */
export function DoorWall({
  wall,
  towerKey,
  chapters,
  onOpen,
  dim = false,
  fallbackEmblem,
  focusId,
}: {
  wall: string
  towerKey: string
  chapters: { id: string; name: string }[]
  onOpen: (id: string) => void
  dim?: boolean
  /** Shown in a door's medallion when its chapter has no emblem yet (the subject's badge). */
  fallbackEmblem?: string
  /** The door to have in view when the hall opens (the chapter you come back from). */
  focusId?: string | null
}) {
  const door = towerDoor(towerKey)
  const row = useRef<HTMLDivElement>(null)
  // back from a chapter: its door is in view, not the first one again
  useEffect(() => {
    if (focusId) row.current?.querySelector(`[data-door="${focusId}"]`)?.scrollIntoView({ inline: "center", block: "nearest" })
  }, [focusId])
  return (
    // the wall is the room: it stays put (repeating sideways to fill any width); only the row of doors scrolls over it
    <div
      className={cn("tower-wall absolute inset-0 transition-[filter] duration-300", dim && "pointer-events-none brightness-[.55] saturate-[.8]")}
      style={{ backgroundImage: `url(${wall})`, backgroundSize: "auto 100%", backgroundRepeat: "repeat-x", backgroundPosition: "center" }}
    >
      <div
        ref={row}
        // a mouse wheel walks along the wall too (first door on the right, so down = left)
        onWheel={(e) => {
          if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) e.currentTarget.scrollLeft -= e.deltaY
        }}
        className="@container absolute inset-0 overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none]">
        <div className="flex h-full w-max min-w-full flex-col">
          {/* the wall above the doors (under the upper moulding) */}
          <div className="flex-[24]" />
          {/* the doors, standing in the wall — RTL: the first chapter on the right; room on the left to pass behind وائل */}
          <ol className="flex w-max min-w-full flex-[63] items-stretch gap-6 ps-[max(3cqw,calc(var(--gs-right)+10px))] pe-[34cqw]">
            {chapters.map((c, i) => (
              <li key={c.id} data-door={c.id} className="relative h-full shrink-0">
                <WallDoor n={i + 1} name={c.name} towerKey={towerKey} door={door} fallbackEmblem={fallbackEmblem} onOpen={() => onOpen(c.id)} />
              </li>
            ))}
          </ol>
          {/* the floor in front of them */}
          <div className="flex-[13]" />
        </div>
      </div>
    </div>
  )
}

function WallDoor({
  n,
  name,
  towerKey,
  door,
  fallbackEmblem,
  onOpen,
}: {
  n: number
  name: string
  towerKey: string
  door: { src: string; m: DoorMeta }
  fallbackEmblem?: string
  onOpen: () => void
}) {
  // French quotes stay with their words: no « alone at the end of a line
  const title = name.replace(/^(Chapitre|Module|Unit) \d+ : /, "").replace(/« /g, "«\u00a0").replace(/ »/g, "\u00a0»")
  const src = chapterIcon(name, towerKey) ?? fallbackEmblem
  const { m } = door
  // no entrance of its own: the doors already stand there when the clouds part
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`الباب ${n} — ${title}`}
      style={{ aspectRatio: String(door.m.aspect) }}
      className="group relative block h-full transition-transform duration-200 ease-[cubic-bezier(.34,1.56,.64,1)] hover:-translate-y-1 focus-visible:-translate-y-1 active:translate-y-0.5"
    >
      {/* its foot on the floor: a soft contact shadow */}
      <span aria-hidden className="absolute -bottom-[3%] left-[2%] h-[7%] w-[96%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(30_20_60/.45),transparent)]" />
      <img
        src={door.src}
        alt=""
        className="absolute inset-0 h-full w-full select-none transition-[filter] duration-200 group-hover:drop-shadow-[0_0_12px_rgb(138_255_107/.75)] group-focus-visible:drop-shadow-[0_0_12px_rgb(138_255_107/.75)]"
        draggable={false}
      />
      {/* the number, carved on the keystone */}
      <bdi dir="ltr" className="absolute left-1/2 top-[2.6%] -translate-x-1/2 text-[calc(9px*var(--ts))] font-black text-white [-webkit-text-stroke:3px_#172e5b] [paint-order:stroke_fill]">
        {n}
      </bdi>
      {/* the emblem in the medallion */}
      {src && (
        <img
          src={src}
          alt=""
          className="absolute select-none rounded-full transition-transform duration-200 group-hover:scale-110"
          style={{ left: `${m.mx - m.mr}%`, top: `${m.my - m.mr * m.aspect}%`, width: `${m.mr * 2}%` }}
          draggable={false}
        />
      )}
      {/* the chapter's name, in the same container as وائل's bubble (cream, saffron edge, indigo base), over the art's small plate */}
      <span
        dir="auto"
        className="absolute inset-x-[21%] top-[55%] flex min-h-[18%] items-center justify-center rounded-[12px] border-[2.5px] border-[#f2b53c] bg-[#fbf3e4] px-1 py-0.5 text-[#2a2466] shadow-[0_3px_0_rgb(75_63_158/.85),0_6px_10px_rgb(0_0_0/.35)]"
      >
        {/* a short name (« RC ») fills its sign, a long programme title still fits in four lines */}
        <span
          className={cn(
            // the padding is room for Arabic's tails and dots (ي، ج), which the clamp would cut off
            "line-clamp-4 -mb-[.3em] text-balance pb-[.3em] text-center font-black",
            /[\u0600-\u06ff]/.test(title) ? "leading-[1.28]!" : "leading-[1.15]!",
            title.length <= 14 ? "text-[calc(7.8px*var(--ts))]" : title.length <= 26 ? "text-[calc(6.8px*var(--ts))]" : "text-[calc(5.9px*var(--ts))]",
          )}
        >
          {title}
        </span>
      </span>
    </button>
  )
}
