import { ITEM, cellKey } from "./townDecor"

/**
 * « تصاميم » — ready-made town designs, laid in one tap from the Shop.
 *
 * Not a fixed picture: each design is drawn AROUND the student's towers, wherever they stand (moved or not), so
 * it always fits. Kept SIMPLE (user feedback, 2026-12-15: the first designs were too busy) — the same calm
 * skeleton for every design, only the materials change:
 *
 *  - a paved forecourt one tile round each tower, nothing else inside — grass breathes between the towers;
 *  - one ring road round the whole group, two tiles out, and four short exits from the middle of its sides;
 *  - on the outer side of the ring, one decoration every 4 tiles (two kinds, taking turns);
 *  - a landmark each side of the two front exits (the ones facing the camera);
 *  - optionally a wall (a gate at each exit) and one piece at each outer corner.
 *
 * Applying a design replaces what the student built (every coin given back first), then pays for the design;
 * everything it lays is an ordinary built tile — movable and removable like the rest (`TownMapPage`).
 */

export interface TownDesign {
  id: string
  ar: string
  blurb: string
  /** null: the empty field (clears the town) */
  style: Style | null
}

interface Style {
  /** the ring road and its exits */
  road: string
  /** a wall round the town, one tile out from the decorations (none in the modern towns) */
  wall?: string
  /** the forecourt round each tower */
  fore: string
  /** along the ring, taking turns */
  along: [string, string]
  /** each side of the two front exits */
  gate: [string, string]
  /** one at each outer corner */
  corner: string
}

export const TOWN_DESIGNS: TownDesign[] = [
  {
    id: "medina",
    ar: "المدينة العتيقة",
    blurb: "سور بأبواب، نخل وفنارات",
    style: { road: "road", wall: "wall", fore: "path", along: ["palm", "lamp"], gate: ["flag", "clock"], corner: "palm" },
  },
  {
    id: "garden",
    ar: "الجنينة",
    blurb: "ممشى بالحجر، سياج أخضر وشجر",
    style: { road: "path", wall: "hedge", fore: "path", along: ["tree", "bench"], gate: ["jasmine", "jasmine"], corner: "tree" },
  },
  {
    id: "village",
    ar: "القرية",
    blurb: "حاجز خشب، سرو وفخّار",
    style: { road: "path", wall: "fence", fore: "path", along: ["pine", "pottery"], gate: ["signpost", "well"], corner: "pine" },
  },
  {
    id: "modern",
    ar: "المدينة العصرية",
    blurb: "طرقات، كراهب، محطّة كار وجنينات صغار",
    style: { road: "road", fore: "path", along: ["planter", "modlamp"], gate: ["busstop", "car"], corner: "jet" },
  },
  {
    id: "smart",
    ar: "المدينة الذكية",
    blurb: "طاقة شمسية، ريح، شحن كهربائي وروبوات",
    style: { road: "road", fore: "path", along: ["solar", "smartpole"], gate: ["charger", "robot"], corner: "turbine" },
  },
  { id: "empty", ar: "أرض فارغة", blurb: "نحّي كل شي وترجعلك فلوسك", style: null },
]

type Rect = { x: number; y: number; w: number; h: number }

/** The tiles of a design around these towers, on an N × N field: "gx,gy" → item id. */
export function designCells(design: TownDesign, towers: Rect[], N: number): Record<string, string> {
  const cells: Record<string, string> = {}
  const s = design.style
  if (!s || towers.length === 0) return cells

  const onTower = (x: number, y: number) => towers.some((t) => x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h)
  const put = (x: number, y: number, id: string) => {
    if (x < 0 || y < 0 || x >= N || y >= N || onTower(x, y) || cells[cellKey(x, y)]) return
    cells[cellKey(x, y)] = id
  }

  const minX = Math.min(...towers.map((t) => t.x))
  const minY = Math.min(...towers.map((t) => t.y))
  const maxX = Math.max(...towers.map((t) => t.x + t.w))
  const maxY = Math.max(...towers.map((t) => t.y + t.h))
  const ring = { x0: minX - 2, y0: minY - 2, x1: maxX + 1, y1: maxY + 1 }
  const mx = Math.floor((ring.x0 + ring.x1) / 2)
  const my = Math.floor((ring.y0 + ring.y1) / 2)
  // the band of decorations, then the wall
  const deco = { x0: ring.x0 - 1, y0: ring.y0 - 1, x1: ring.x1 + 1, y1: ring.y1 + 1 }
  const wall = { x0: ring.x0 - 2, y0: ring.y0 - 2, x1: ring.x1 + 2, y1: ring.y1 + 2 }
  const reach = s.wall ? 4 : 3 // how far the exits run past the ring

  // the ring road and its four exits
  const edge = (r: typeof ring, f: (x: number, y: number) => void) => {
    for (let x = r.x0; x <= r.x1; x++) (f(x, r.y0), f(x, r.y1))
    for (let y = r.y0 + 1; y < r.y1; y++) (f(r.x0, y), f(r.x1, y))
  }
  edge(ring, (x, y) => put(x, y, s.road))
  for (let i = 1; i <= reach; i++) {
    put(mx, ring.y0 - i, s.road)
    put(mx, ring.y1 + i, s.road)
    put(ring.x0 - i, my, s.road)
    put(ring.x1 + i, my, s.road)
  }

  // the landmarks by the two front exits, and the corners
  put(mx - 1, deco.y1, s.gate[0])
  put(mx + 1, deco.y1, s.gate[1])
  put(deco.x1, my - 1, s.gate[1])
  put(deco.x1, my + 1, s.gate[0])
  for (const [x, y] of [[deco.x0, deco.y0], [deco.x1, deco.y0], [deco.x0, deco.y1], [deco.x1, deco.y1]]) put(x, y, s.corner)

  // along the ring: one decoration every 4 tiles, two kinds taking turns
  let n = 0
  edge(deco, (x, y) => {
    if (cells[cellKey(x, y)]) return
    if ((x + y) % 4 === 0) put(x, y, s.along[n++ % 2])
  })

  // the wall: the exits cut it into gates
  if (s.wall) edge(wall, (x, y) => put(x, y, s.wall!))

  // a paved forecourt round each tower
  for (const t of towers)
    for (let y = t.y - 1; y <= t.y + t.h; y++) for (let x = t.x - 1; x <= t.x + t.w; x++) put(x, y, s.fore)
  return cells
}

/** What a design costs, in Wael coins. */
export const designPrice = (cells: Record<string, string>) => Object.values(cells).reduce((sum, id) => sum + (ITEM.get(id)?.price ?? 0), 0)
