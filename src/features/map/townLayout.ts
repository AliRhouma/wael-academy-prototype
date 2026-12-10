import { hash } from "./iso"
import programme from "@/data/seed/programme.json"

/**
 * « مدينتي » — the town's layout, as data.
 *
 * The ground is a 24 × 24 picture you can edit by eye (one character per tile,
 * row = gy, column = gx). Buildings are listed separately with their footprint;
 * they stand on grass or plaza tiles. Roads are only marked `#` — the shape of
 * each road tile (straight, corner, T, crossroads, dead end) is derived from
 * its neighbours in `roads.ts`.
 *
 *   F forest (trees on dark grass)   . grass          # road
 *   P plaza paving                   T tree           s shrub
 *   f flowers                        r rocks
 *   L lamp (grass)   l lamp (plaza)  B bench (grass)  b bench (plaza)
 *   u café parasol (plaza)
 */
/** The hand-drawn grid below is 24 × 24; the town is that picture SPREAD (see `spread`). */
const SRC_N = 24

/**
 * Breathing room: a line of grass is inserted before these source columns /
 * rows, so blocks get wider and buildings stand further apart. They never sit
 * just after a road (that would double it) nor inside a fixed building — a
 * road crossing the inserted line simply continues through it.
 */
const INS_X = [4, 7, 10, 14, 19, 22]
const INS_Y = [3, 5, 11, 15, 17, 21]
/** Source grid → town grid. */
const SX = (x: number) => x + INS_X.filter((i) => i <= x).length
const SY = (y: number) => y + INS_Y.filter((i) => i <= y).length

export const MAP_N = SRC_N + INS_X.length

/**
 * Three shapes for the same town: `island` — the square diorama block floating
 * in space (`/map`); `planet` — a small round planet (`/map/planete`), where
 * only the disc of tiles within `r` of the centre is ground (see `Ground.tsx`);
 * `flat` — no space: the town lies on flat land, its border a forest that runs
 * to the edge of the world (`/map/plat`, the game app's town).
 */
export type TownShape = "island" | "planet" | "flat"

/** The flat town's front border: rows of real trees outside the grid (the canopy texture does the rest). */
const FLAT_BAND = 2

/**
 * The flat town is the game's: a bare square of grass, bigger than the hand-drawn town, with only the
 * subject towers grouped in its middle (no roads, trees or fixed buildings yet). 36 tiles: a 2 × 2 tower is
 * 1/18 of its width — a city-builder's first base, where the buildings are small on a big field.
 */
export const FLAT_N = 36
/** The grid size of a shape. */
export const gridN = (shape: TownShape) => (shape === "flat" ? FLAT_N : MAP_N)

export const PLANET = { gx: MAP_N / 2, gy: MAP_N / 2, r: 11.7 * (MAP_N / SRC_N) }
/** Distance (in tiles) from the planet's centre to a grid point. */
export const planetDist = (gx: number, gy: number) => Math.hypot(gx - PLANET.gx, gy - PLANET.gy)

// prettier-ignore
const SRC_ROWS = [
  "FFFFFFFFFFFFFFFFFFFFFFFF", // 0
  "FFFFFFFFFFFFFFFFFFFFFFFF", // 1
  "FFF..T.s..FF.....T..FFFF", // 2
  "FF..r..f.....s......TFFF", // 3
  "FF.T..L.....L.......T.FF", // 4
  "FF...###############..FF", // 5
  "FF...#T....P#PPPPPP#..FF", // 6
  "FF...#.....P#PbPPbP#..FF", // 7
  "FF...#.....P#PPPPPl#..FF", // 8
  "FF...#f....P#PPPPPP#..FF", // 9
  "FF.T.#PPPPPP#uPbPPP#.TFF", // 10
  "FFF..#PPlPPP#lPPPPP#..FF", // 11
  "########################", // 12 — the avenue, leaving town both ways
  "FF...#.....L#L..#..#..FF", // 13
  "FF.r.#T.....#...#..#.TFF", // 14
  "FF.rr#......#...#..#r.FF", // 15 — (16,15) is the dead end of the spur
  "FF...#...T..#s.....#..FF", // 16
  "FFF..#.T...T#..T..T#..FF", // 17
  "FF...###############..FF", // 18
  "FF.T......B.#.......s.FF", // 19
  "FFF..f......#.......TFFF", // 20
  "FFFF.T.....F#F.....T.FFF", // 21
  "FFFFFFFFFFFF#FFFFFFFFFFF", // 22
  "FFFFFFFFFFFF#FFFFFFFFFFF", // 23 — the road south, out through the forest
]

/** An inserted line copies its neighbour's ground (road, plaza, forest) without its props. */
const bare = (ch: string) => ("F#P.".includes(ch) ? ch : "lbu".includes(ch) ? "P" : ".")
const ROWS: string[] = (() => {
  const wide = SRC_ROWS.map((row) => [...row].map((ch, x) => (INS_X.includes(x) ? bare(row[x - 1]) : "") + ch).join("") + (INS_X.includes(SRC_N) ? bare(row[SRC_N - 1]) : ""))
  return wide.flatMap((row, y) => (INS_Y.includes(y) ? [[...wide[y - 1]].map(bare).join(""), row] : [row]))
})()

export type Ground = "grass" | "forest" | "road" | "plaza"

export type PropKind = "tree" | "pine" | "bush" | "flowers" | "rocks" | "lamp" | "bench" | "parasol" | "fountain"

export interface Prop {
  id: string
  kind: PropKind
  gx: number
  gy: number
  /** jitter inside the tile, in tile units */
  dx: number
  dy: number
  scale: number
  variant: number
}

/** The fountain: a 2 × 2 basin in the middle of the plaza. */
export const FOUNTAIN = { x: SX(15), y: SY(8), w: 2, h: 2 }

export type BuildingKind =
  | "school"
  | "library"
  | "lab"
  | "mathTower"
  | "music"
  | "stadium"
  | "greenhouse"
  | "cafe"
  | "arena"
  | "house"
  | "shop"
  | "tower"

export interface Building {
  id: string
  kind: BuildingKind
  name: { ar: string; fr: string }
  /** Short text painted on the façade sign (defaults to none). */
  sign?: string
  /** Top corner tile and footprint, in tiles. */
  x: number
  y: number
  w: number
  h: number
  level: number
  maxLevel: number
  /** The school level this building needs before it can be built (level 0 → 1). */
  unlockAt?: number
  subjects: string[]
  blurb: string
  /** Towers: the programme subject it stands for (`programme.json` tower key) and its coefficient. */
  subject?: string
  coef?: number
  /** Base colour for kinds that vary (houses). */
  color?: string
  /**
   * The asset name of its delivered art (`building_<art>[_l<level>].png`, see
   * `art.ts`). Defaults to its kind's name (`ART_OF_KIND` in `BuildingArt.tsx`).
   */
  art?: string
}

export const SCHOOL_ID = "ecole"

/** The fixed town, placed on the hand-drawn (source) grid; `BUILDINGS` spreads it. */
const SRC_BUILDINGS: Building[] = [
  {
    id: SCHOOL_ID,
    kind: "school",
    name: { ar: "مدرسة وائل", fr: "École de Wael" },
    sign: "مدرسة وائل",
    x: 7, y: 7, w: 3, h: 3,
    level: 3, maxLevel: 10,
    subjects: ["Toutes les matières"],
    blurb: "Le cœur de la ville. Son niveau plafonne celui de tous les autres bâtiments.",
  },
  {
    id: "bibliotheque",
    kind: "library",
    name: { ar: "المكتبة", fr: "Bibliothèque" },
    sign: "مكتبة",
    x: 7, y: 13, w: 2, h: 3,
    level: 3, maxLevel: 10,
    subjects: ["Arabe", "Français", "Anglais", "Philosophie"],
    blurb: "Plus tu lis, plus la pile de livres monte sur le toit.",
  },
  {
    id: "labo",
    kind: "lab",
    name: { ar: "مخبر العلوم", fr: "Labo des sciences" },
    sign: "مخبر",
    x: 13, y: 14, w: 2, h: 2,
    level: 2, maxLevel: 10,
    subjects: ["Physique", "Chimie"],
    blurb: "Grandit avec tes exercices, vidéos et séances de physique-chimie.",
  },
  {
    id: "maths",
    kind: "mathTower",
    name: { ar: "برج الرياضيات", fr: "Tour des maths" },
    sign: "π",
    x: 17, y: 14, w: 2, h: 2,
    level: 2, maxLevel: 10,
    subjects: ["Mathématiques", "Informatique"],
    blurb: "Chaque niveau ajoute un étage. Tout en haut, l'observatoire.",
  },
  {
    id: "musique",
    kind: "music",
    name: { ar: "دار الموسيقى", fr: "Maison de la musique" },
    sign: "موسيقى",
    x: 10, y: 15, w: 2, h: 2,
    level: 1, maxLevel: 10,
    subjects: ["Éducation musicale", "Arts plastiques"],
    blurb: "Les matières artistiques — on y répète, on y expose.",
  },
  {
    id: "stade",
    kind: "stadium",
    name: { ar: "الملعب", fr: "Terrain de sport" },
    x: 20, y: 6, w: 2, h: 4,
    level: 2, maxLevel: 10,
    subjects: ["Éducation physique"],
    blurb: "Les tribunes s'agrandissent à chaque niveau.",
  },
  {
    id: "serre",
    kind: "greenhouse",
    name: { ar: "البيت الأخضر", fr: "La serre" },
    x: 2, y: 7, w: 2, h: 2,
    level: 1, maxLevel: 10,
    subjects: ["Sciences de la vie et de la Terre"],
    blurb: "Une serre de verre qui se remplit de plantes avec tes points SVT.",
  },
  {
    id: "cafe",
    kind: "cafe",
    name: { ar: "قهوة المراجعة", fr: "Café des révisions" },
    sign: "قهوة",
    x: 17, y: 10, w: 2, h: 1,
    level: 1, maxLevel: 5,
    subjects: ["Révisions en groupe"],
    blurb: "Le coin où ton groupe se retrouve pour réviser ensemble.",
  },
  {
    id: "boutique",
    kind: "shop",
    name: { ar: "متجر وائل", fr: "Boutique Wael" },
    x: 10, y: 3, w: 2, h: 2,
    level: 1, maxLevel: 5,
    subjects: ["Fournitures", "Livres", "Kits de révision"],
    blurb: "La boutique de la Wael Library : cahiers, livres et kits, payés avec tes pièces.",
  },
  {
    id: "arene",
    kind: "arena",
    name: { ar: "ساحة التحدّيات", fr: "Arène des défis" },
    sign: "قريباً",
    x: 14, y: 19, w: 3, h: 2,
    level: 0, maxLevel: 5, unlockAt: 4,
    subjects: ["Défis en direct"],
    blurb: "Organise des défis en direct avec ton groupe. Le chantier attend l'école au niveau 4.",
  },
  {
    id: "dar-sarra",
    kind: "house",
    name: { ar: "دار سارة", fr: "Maison de Sarra" },
    x: 8, y: 3, w: 1, h: 1,
    level: 2, maxLevel: 5,
    subjects: [],
    blurb: "Sarra est dans ta classe. Passe voir où elle en est.",
    color: "#ffd9b8",
  },
  {
    id: "dar-yassine",
    kind: "house",
    name: { ar: "دار ياسين", fr: "Maison de Yassine" },
    x: 15, y: 3, w: 2, h: 1,
    level: 3, maxLevel: 5,
    subjects: [],
    blurb: "Yassine prépare le bac avec toi.",
    color: "#f4fbff",
  },
  {
    id: "dar-meriem",
    kind: "house",
    name: { ar: "دار مريم", fr: "Maison de Meriem" },
    x: 8, y: 20, w: 1, h: 1,
    level: 1, maxLevel: 5,
    subjects: [],
    blurb: "Meriem vient d'arriver dans ton groupe.",
    color: "#d4eef1",
  },
  {
    id: "dar-omar",
    kind: "house",
    name: { ar: "دار عمر", fr: "Maison d'Omar" },
    x: 18, y: 20, w: 1, h: 1,
    level: 2, maxLevel: 5,
    subjects: [],
    blurb: "Omar t'a invité à son groupe de maths.",
    color: "#fbf3e4",
  },
]

export const BUILDINGS: Building[] = SRC_BUILDINGS.map((b) => ({ ...b, x: SX(b.x), y: SY(b.y) }))

/* ------------------------------------------------------------------------ *
 * The student's programme: one tower per exam subject of their year and
 * section (programme officiel — seed/programme.json). The fixed town (school,
 * stadium = EPS, shop, café, friends' houses, the arena) stays; the subject
 * towers fill twelve slots around it, the biggest coefficient in the most
 * central slot. Coefficient ≥ 3 → a 2 × 2 tower, otherwise 1 × 1.
 * ------------------------------------------------------------------------ */

type Programme = { towers: Record<string, { ar: string; fr: string }>; years: Record<string, (string | number)[][]> }
const PROGRAMME = programme as unknown as Programme

/** The year shown when nobody is signed in (and on /map before a pick). */
export const DEFAULT_YEAR = "y-bac-sci"

/** The years that have a programme, for pickers. */
export const PROGRAMME_YEARS = Object.keys(PROGRAMME.years)

/** Where subject towers stand, most central first (each slot is 2 × 2 free grass). */
const TOWER_SLOTS: [number, number][] = ([
  [7, 13], [13, 14], [17, 13], [10, 14], [17, 15], [7, 15],
  [2, 7], [2, 5], [18, 2], [20, 16], [3, 16], [6, 19],
] as const).map(([x, y]) => [SX(x), SY(y)])

/** The town's fixed buildings — everything that isn't a subject. */
const FIXED_KINDS = new Set<BuildingKind>(["school", "stadium", "cafe", "shop", "arena", "house"])
const FIXED = BUILDINGS.filter((b) => FIXED_KINDS.has(b.kind))

/** A subject's tower name and label, from the programme's tower catalogue. */
export const towerInfo = (key: string) => PROGRAMME.towers[key] ?? { ar: key, fr: key }

/** The exam subjects of a year, highest coefficient first: [key, coef, estimated?]. */
export function programmeOf(yearId: string): { key: string; coef: number; est: boolean }[] {
  const rows = PROGRAMME.years[yearId] ?? PROGRAMME.years[DEFAULT_YEAR]
  return rows.map(([key, coef, est]) => ({ key: String(key), coef: Number(coef), est: est === "est" })).sort((a, b) => b.coef - a.coef)
}

const townCache = new Map<string, Building[]>()

/**
 * The flat town's tower spots: biggest coefficient first, each one at the free spot nearest the middle of the
 * field, four tiles of grass kept between two towers — towers spread out around the centre of a big field.
 */
const FLAT_GAP = 4
function flatSpots(sizes: number[]): [number, number][] {
  const c = FLAT_N / 2
  const placed: { x: number; y: number; w: number }[] = []
  return sizes.map((w) => {
    let best: [number, number] = [0, 0]
    let bestD = Infinity
    for (let y = 1; y + w < FLAT_N; y++)
      for (let x = 1; x + w < FLAT_N; x++) {
        if (placed.some((o) => x < o.x + o.w + FLAT_GAP && o.x < x + w + FLAT_GAP && y < o.y + o.w + FLAT_GAP && o.y < y + w + FLAT_GAP)) continue
        // nearest the middle; ties go to the front (larger x + y), so the group grows toward the camera
        const d = Math.hypot(x + w / 2 - c, y + w / 2 - c) - (x + y) * 1e-3
        if (d < bestD) {
          bestD = d
          best = [x, y]
        }
      }
    placed.push({ x: best[0], y: best[1], w })
    return best
  })
}

/** The whole town for a student of `yearId`: the fixed buildings + their subject towers (on the flat town, the towers only). */
export function townFor(yearId: string | null | undefined, shape: TownShape = "island"): Building[] {
  const id = yearId && PROGRAMME.years[yearId] ? yearId : DEFAULT_YEAR
  const flat = shape === "flat"
  const hit = townCache.get(`${flat ? "flat" : "town"}:${id}`)
  if (hit) return hit
  const rows = programmeOf(id).slice(0, TOWER_SLOTS.length)
  const spots = flat ? flatSpots(rows.map((r) => (r.coef >= 3 ? 2 : 1))) : null
  const towers: Building[] = rows
    .map(({ key, coef, est }, i) => {
      const [sx, sy] = spots ? spots[i] : TOWER_SLOTS[i]
      const big = coef >= 3
      // a 1 × 1 tower takes the cell of its slot nearest the town's centre — on the round planet the
      // outer slots' far corners are past the rim
      const [ox, oy] = big || spots ? [0, 0] : ([[0, 0], [1, 0], [0, 1], [1, 1]] as const).reduce((a, c) =>
        Math.hypot(sx + c[0] + 0.5 - PLANET.gx, sy + c[1] + 0.5 - PLANET.gy) < Math.hypot(sx + a[0] + 0.5 - PLANET.gx, sy + a[1] + 0.5 - PLANET.gy) ? c : a,
      )
      const t = towerInfo(key)
      return {
        id: `tour-${key}`,
        kind: "tower" as const,
        name: { ar: `برج ${t.ar}`, fr: `Tour — ${t.fr}` },
        x: sx + ox,
        y: sy + oy,
        w: big ? 2 : 1,
        h: big ? 2 : 1,
        // a believable mix: the two heaviest subjects already climbed, the light ones (coef ≤ 1.5) every other
        // one still the old level-0 tower (its `_l0` art) — the student restores it by working on the subject
        level: i < 2 ? 2 : coef <= 1.5 && i % 2 === 1 ? 0 : 1,
        maxLevel: 10,
        subjects: [t.fr],
        subject: key,
        coef,
        art: `tower_${key}`,
        blurb: est
          ? `Coefficient ${coef} (estimé — les sources officielles ne le donnent pas pour ta section). La tour grandit avec tes exercices, vidéos et séances.`
          : `Coefficient ${coef} dans ta section. La tour grandit avec tes exercices, vidéos et séances.`,
      }
    })
  const town = flat ? towers : [...FIXED, ...towers]
  townCache.set(`${flat ? "flat" : "town"}:${id}`, town)
  return town
}

/* ------------------------------------------------------------------------ */

const GROUND_OF: Record<string, Ground> = {
  F: "forest",
  "#": "road",
  P: "plaza",
  l: "plaza",
  b: "plaza",
  u: "plaza",
}

const PROP_OF: Record<string, PropKind> = {
  T: "tree",
  s: "bush",
  f: "flowers",
  r: "rocks",
  L: "lamp",
  l: "lamp",
  B: "bench",
  b: "bench",
  u: "parasol",
}

export interface TownLayout {
  ground: Ground[][] // [gy][gx]
  props: Prop[]
}

/** The flat town's ground: all grass, its border trees outside the grid (see `FLAT_BAND`). */
function buildFlat(): TownLayout {
  const n = FLAT_N
  const ground: Ground[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => "grass" as Ground))
  const props: Prop[] = []
  // the field's two FRONT edges get real trees outside the grid: they stand in front of the grass and hide
  // where the forest texture (drawn under everything) meets it; the back edges need none
  for (let gy = -FLAT_BAND; gy < n + FLAT_BAND; gy++)
    for (let gx = -FLAT_BAND; gx < n + FLAT_BAND; gx++) {
      if (gx < n && gy < n) continue // the field itself, or behind it
      const r1 = hash(gx + 97, gy + 97, 1)
      const r2 = hash(gx + 97, gy + 97, 2)
      const kind: PropKind = r1 < 0.22 ? "pine" : "tree"
      props.push({ id: `fb-${gx}-${gy}`, kind, gx, gy, dx: (r2 - 0.5) * 0.4, dy: (hash(gx + 97, gy + 97, 3) - 0.5) * 0.4, scale: 0.95 + r1 * 0.35, variant: Math.floor(r2 * 3) })
    }
  return { ground, props }
}

function build(shape: TownShape): TownLayout {
  const onPlanet = (gx: number, gy: number, margin: number) => shape !== "planet" || planetDist(gx, gy) <= PLANET.r - margin
  const ground: Ground[][] = ROWS.map((row) => [...row].map((ch) => GROUND_OF[ch] ?? "grass"))
  const props: Prop[] = []
  ROWS.forEach((row, gy) =>
    [...row].forEach((ch, gx) => {
      const r1 = hash(gx, gy, 1)
      const r2 = hash(gx, gy, 2)
      if (ch === "F") {
        // the forest edge: one tree per tile, a few pines, the odd pair
        const kind: PropKind = r1 < 0.32 ? "pine" : "tree"
        const dx = (r2 - 0.5) * 0.4
        const dy = (hash(gx, gy, 3) - 0.5) * 0.4
        if (!onPlanet(gx + 0.5 + dx, gy + 0.5 + dy, 0.55)) return // past the planet's rim
        props.push({ id: `f-${gx}-${gy}`, kind, gx, gy, dx, dy, scale: 0.9 + r1 * 0.35, variant: Math.floor(r2 * 3) })
        if (r2 > 0.78) props.push({ id: `f2-${gx}-${gy}`, kind: "bush", gx, gy, dx: 0.32, dy: 0.3, scale: 0.8, variant: 1 })
        return
      }
      const kind = PROP_OF[ch]
      if (kind && !onPlanet(gx + 0.5, gy + 0.5, 0.4)) return // past the planet's rim
      if (kind) props.push({ id: `${kind}-${gx}-${gy}`, kind, gx, gy, dx: 0, dy: 0, scale: kind === "tree" ? 0.95 + r1 * 0.2 : 1, variant: Math.floor(r2 * 3) })
    }),
  )
  props.push({ id: "fountain", kind: "fountain", gx: FOUNTAIN.x, gy: FOUNTAIN.y, dx: 0, dy: 0, scale: 1, variant: 0 })
  return { ground, props }
}

export const TOWNS: Record<TownShape, TownLayout> = { island: build("island"), planet: build("planet"), flat: buildFlat() }
const TOWN = TOWNS.island

/* Dev check: footprints must sit on free, non-road tiles. */
if (import.meta.env.DEV) {
  const taken = new Map<string, string>()
  TOWN.props.forEach((p) => {
    if (p.kind !== "fountain") taken.set(`${p.gx},${p.gy}`, p.id)
  })
  for (let y = FOUNTAIN.y; y < FOUNTAIN.y + FOUNTAIN.h; y++)
    for (let x = FOUNTAIN.x; x < FOUNTAIN.x + FOUNTAIN.w; x++) taken.set(`${x},${y}`, "fountain")
  const slots = TOWER_SLOTS.map(([x, y], i) => ({ id: `slot-${i}`, x, y, w: 2, h: 2 }))
  for (const b of [...FIXED, ...slots])
    for (let y = b.y; y < b.y + b.h; y++)
      for (let x = b.x; x < b.x + b.w; x++) {
        const k = `${x},${y}`
        if (TOWN.ground[y]?.[x] === "road" || TOWN.ground[y]?.[x] === "forest" || taken.has(k))
          console.warn(`[map] ${b.id} overlaps ${taken.get(k) ?? TOWN.ground[y]?.[x]} at ${k}`)
        taken.set(k, b.id)
      }
}

/**
 * Can a w × h building stand with its top corner on (x, y)? Every tile must be
 * grass or plaza (no road, forest or fountain), on the ground of this shape
 * (inside the planet's rim), and free of the `others` buildings. Trees, lamps
 * and benches don't block: the town clears them under a building (`TownMap`).
 */
export function spotFree(shape: TownShape, others: readonly Pick<Building, "x" | "y" | "w" | "h">[], x: number, y: number, w: number, h: number): boolean {
  const n = gridN(shape)
  if (x < 0 || y < 0 || x + w > n || y + h > n) return false
  const ground = TOWNS[shape].ground
  for (let gy = y; gy < y + h; gy++)
    for (let gx = x; gx < x + w; gx++) {
      const g = ground[gy]?.[gx]
      if (g !== "grass" && g !== "plaza") return false
      if (shape !== "flat" && gx >= FOUNTAIN.x && gx < FOUNTAIN.x + FOUNTAIN.w && gy >= FOUNTAIN.y && gy < FOUNTAIN.y + FOUNTAIN.h) return false
    }
  if (shape === "planet")
    for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) if (planetDist(cx, cy) > PLANET.r) return false
  return !others.some((o) => x < o.x + o.w && o.x < x + w && y < o.y + o.h && o.y < y + h)
}
