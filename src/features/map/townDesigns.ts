import { ITEM, cellKey } from "./townDecor"

/**
 * « تصاميم » — ready-made town designs, laid in one tap from the Shop.
 *
 * Not a fixed picture: each design is drawn AROUND the student's towers, wherever they stand (moved or not), so
 * it always fits. The same skeleton for every design, only the materials change:
 *
 *  - a ring road two tiles out from the towers, and a street down the middle of every gap between them;
 *  - the street nearest the centre, in each direction, runs on through the town's wall to the edge of the field
 *    (the four gates: the wall stops on each side, so each gate gets its two end posts);
 *  - a forecourt one tile around each tower (paving, or flowers in the garden), its corners decorated;
 *  - along every street, a lamp then a tree, again and again;
 *  - landmarks: the flag and a second piece at the two front gates, a centrepiece on the middle crossing;
 *  - outside the wall, a loose row of trees.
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
  /** the two streets that go out through the gates */
  main: string
  /** the other streets, between the towers */
  street: string
  /** the ring around the towers */
  ring: string
  wall: string
  /** around each tower */
  fore: string
  foreCorner: string[]
  /** along the streets: one of these every 4 tiles … */
  lamp: string
  /** … and one of these between two lamps */
  trees: string[]
  /** each side of the front gates */
  gate: [string, string]
  /** two corners of the middle crossing */
  centre: string
  /** the row outside the wall */
  outside: string[]
}

export const TOWN_DESIGNS: TownDesign[] = [
  {
    id: "medina",
    ar: "المدينة العتيقة",
    blurb: "سور وأبواب، طرقات، نخل وفنارات",
    style: {
      main: "road",
      street: "road",
      ring: "road",
      wall: "wall",
      fore: "path",
      foreCorner: ["pottery", "flowers"],
      lamp: "lamp",
      trees: ["palm", "tree"],
      gate: ["flag", "clock"],
      centre: "well",
      outside: ["palm", "pine"],
    },
  },
  {
    id: "garden",
    ar: "الجنينة",
    blurb: "ممشى بالحجر، ورد، شجر وبنوكة",
    style: {
      main: "path",
      street: "path",
      ring: "path",
      wall: "hedge",
      fore: "flowers",
      foreCorner: ["jasmine", "bush"],
      lamp: "lamp",
      trees: ["tree", "bench", "jasmine"],
      gate: ["birdcage", "well"],
      centre: "jasmine",
      outside: ["tree", "pine", "bush"],
    },
  },
  {
    id: "village",
    ar: "القرية",
    blurb: "حاجز خشب، ممشى، سرو وفخّار",
    style: {
      main: "road",
      street: "path",
      ring: "path",
      wall: "fence",
      fore: "path",
      foreCorner: ["pottery", "bush"],
      lamp: "lamp",
      trees: ["pine", "parasol", "bush", "rocks"],
      gate: ["signpost", "birdcage"],
      centre: "parasol",
      outside: ["pine", "rocks", "bush"],
    },
  },
  { id: "empty", ar: "أرض فارغة", blurb: "نحّي كل شي وترجعلك فلوسك", style: null },
]

type Rect = { x: number; y: number; w: number; h: number }

/** The free runs between the towers along one axis (`lo`/`hi` exclusive bounds of the towers). */
function gaps(spans: [number, number][], lo: number, hi: number): number[] {
  const covered = new Set<number>()
  for (const [a, b] of spans) for (let i = a; i < b; i++) covered.add(i)
  const out: number[] = []
  let run = 0
  for (let i = lo; i <= hi; i++) {
    if (i < hi && !covered.has(i)) {
      run++
      continue
    }
    // a gap of 3+ tiles: forecourt, street, (trees…), forecourt
    if (run >= 3) out.push(i - run + 1)
    run = 0
  }
  return out
}

/** The tiles of a design around these towers, on an N × N field: "gx,gy" → item id. */
export function designCells(design: TownDesign, towers: Rect[], N: number): Record<string, string> {
  const cells: Record<string, string> = {}
  const s = design.style
  if (!s || towers.length === 0) return cells

  const onTower = (x: number, y: number) => towers.some((t) => x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h)
  const put = (x: number, y: number, id: string, over = false) => {
    if (x < 0 || y < 0 || x >= N || y >= N || onTower(x, y)) return
    const k = cellKey(x, y)
    if (cells[k] && !over) return
    cells[k] = id
  }
  const isWay = (x: number, y: number) => ITEM.get(cells[cellKey(x, y)])?.layer === "ground" && cells[cellKey(x, y)] !== s.fore

  const minX = Math.min(...towers.map((t) => t.x))
  const minY = Math.min(...towers.map((t) => t.y))
  const maxX = Math.max(...towers.map((t) => t.x + t.w))
  const maxY = Math.max(...towers.map((t) => t.y + t.h))

  // the streets: the ring, then one down the middle of every gap
  const ring = { x0: minX - 2, y0: minY - 2, x1: maxX + 1, y1: maxY + 1 }
  const xs = gaps(towers.map((t) => [t.x, t.x + t.w]), minX, maxX)
  const ys = gaps(towers.map((t) => [t.y, t.y + t.h]), minY, maxY)
  const near = (list: number[], c: number, fallback: number) => (list.length ? list.reduce((a, b) => (Math.abs(b - c) < Math.abs(a - c) ? b : a)) : fallback)
  const mx = near(xs, (minX + maxX) / 2, ring.x1)
  const my = near(ys, (minY + maxY) / 2, ring.y1)

  for (let x = ring.x0; x <= ring.x1; x++) {
    put(x, ring.y0, s.ring)
    put(x, ring.y1, s.ring)
  }
  for (let y = ring.y0; y <= ring.y1; y++) {
    put(ring.x0, y, s.ring)
    put(ring.x1, y, s.ring)
  }
  for (const x of xs) for (let y = ring.y0 + 1; y < ring.y1; y++) put(x, y, x === mx ? s.main : s.street)
  for (const y of ys) for (let x = ring.x0 + 1; x < ring.x1; x++) put(x, y, y === my ? s.main : s.street)
  // the two main streets run out of town both ways (they take over the ring where they cross it)
  for (let y = 0; y < N; y++) if (y < ring.y0 || y > ring.y1) put(mx, y, s.main)
  for (let x = 0; x < N; x++) if (x < ring.x0 || x > ring.x1) put(x, my, s.main)

  // the wall, two tiles beyond the ring; the main streets cut it into four gates
  const wall = { x0: ring.x0 - 2, y0: ring.y0 - 2, x1: ring.x1 + 2, y1: ring.y1 + 2 }
  for (let x = wall.x0; x <= wall.x1; x++) {
    put(x, wall.y0, s.wall)
    put(x, wall.y1, s.wall)
  }
  for (let y = wall.y0; y <= wall.y1; y++) {
    put(wall.x0, y, s.wall)
    put(wall.x1, y, s.wall)
  }

  // landmarks first, so the rows below go round them: the front gates (the ones facing the camera)…
  put(mx - 1, wall.y1 - 1, s.gate[0])
  put(mx + 1, wall.y1 - 1, s.gate[1])
  put(wall.x1 - 1, my - 1, s.gate[1])
  put(wall.x1 - 1, my + 1, s.gate[0])
  // … and the centrepiece, on two corners of the middle crossing
  for (const [dx, dy] of [[-1, -1], [1, 1]]) put(mx + dx, my + dy, s.centre)

  // a forecourt round each tower, its four corners decorated
  towers.forEach((t, i) => {
    for (let y = t.y - 1; y <= t.y + t.h; y++)
      for (let x = t.x - 1; x <= t.x + t.w; x++) {
        const corner = (x === t.x - 1 || x === t.x + t.w) && (y === t.y - 1 || y === t.y + t.h)
        put(x, y, corner ? s.foreCorner[(i + x + y) % s.foreCorner.length] : s.fore)
      }
  })

  // along every street inside the wall: a lamp, then a tree, again and again
  for (let y = wall.y0 + 1; y < wall.y1; y++)
    for (let x = wall.x0 + 1; x < wall.x1; x++) {
      if (cells[cellKey(x, y)] || onTower(x, y)) continue
      if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => isWay(x + dx, y + dy))) continue
      const k = (x + y) % 4
      if (k === 0) put(x, y, s.lamp)
      else if (k === 2) put(x, y, s.trees[(x * 3 + y) % s.trees.length])
    }

  // a loose row of trees outside the wall
  const out = { x0: wall.x0 - 2, y0: wall.y0 - 2, x1: wall.x1 + 2, y1: wall.y1 + 2 }
  const tree = (x: number, y: number) => {
    if ((x + y) % 2 === 0 && !isWay(x, y)) put(x, y, s.outside[(x * 5 + y * 3) % s.outside.length])
  }
  for (let x = out.x0; x <= out.x1; x++) {
    tree(x, out.y0)
    tree(x, out.y1)
  }
  for (let y = out.y0 + 1; y < out.y1; y++) {
    tree(out.x0, y)
    tree(out.x1, y)
  }
  return cells
}

/** What a design costs, in Wael coins. */
export const designPrice = (cells: Record<string, string>) => Object.values(cells).reduce((sum, id) => sum + (ITEM.get(id)?.price ?? 0), 0)
