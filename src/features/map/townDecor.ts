import { create } from "zustand"
import type { PropKind } from "./townLayout"

/**
 * « Shop » — what the student can build in their town with Wael coins, and where they built it.
 *
 * Three kinds of item, all laid by dragging on the town (`TownMapPage`'s build mode):
 *  - `ground`: painted tile by tile under the finger — the road (auto-tiled asphalt, `roads.ts`) and the
 *    paved path (the plaza's stone);
 *  - `line`: a wall, a hedge or a fence, tile by tile, each piece joining its neighbours of the same kind
 *    (`Decor.tsx`);
 *  - `prop`: one decoration per drop (a palm, a flag, a well…, and the modern / smart town's: a bus stop, a car,
 *    a wind turbine…), the art in `src/assets/town/prop_<kind>_01.png`.
 *
 * One item per tile. In memory only, like the rest of the prototype — a refresh empties the town and gives the
 * coins back. No economy engine: a price is paid when a tile is built and given back when it is erased.
 */

export type ShopCat = "routes" | "walls" | "deco" | "modern"
export type LineKind = "wall" | "hedge" | "fence"

export interface ShopItem {
  id: string
  cat: ShopCat
  /** the name in the shop and the build bar */
  ar: string
  /** Wael coins, per tile for roads and walls, per piece for decorations */
  price: number
  layer: "ground" | "line" | "prop"
  ground?: "road" | "plaza"
  line?: LineKind
  prop?: PropKind
}

export const SHOP_ITEMS: ShopItem[] = [
  { id: "road", cat: "routes", ar: "طريق", price: 5, layer: "ground", ground: "road" },
  { id: "path", cat: "routes", ar: "ممشى بالحجر", price: 4, layer: "ground", ground: "plaza" },
  { id: "wall", cat: "walls", ar: "سور المدينة", price: 10, layer: "line", line: "wall" },
  { id: "hedge", cat: "walls", ar: "سياج أخضر", price: 6, layer: "line", line: "hedge" },
  { id: "fence", cat: "walls", ar: "حاجز خشب", price: 8, layer: "line", line: "fence" },
  { id: "flowers", cat: "deco", ar: "ورد", price: 20, layer: "prop", prop: "flowers" },
  { id: "bush", cat: "deco", ar: "شجيرة", price: 25, layer: "prop", prop: "bush" },
  { id: "rocks", cat: "deco", ar: "حجر", price: 20, layer: "prop", prop: "rocks" },
  { id: "jasmine", cat: "deco", ar: "ياسمين", price: 70, layer: "prop", prop: "jasmine" },
  { id: "tree", cat: "deco", ar: "شجرة", price: 60, layer: "prop", prop: "tree" },
  { id: "pine", cat: "deco", ar: "سرو", price: 60, layer: "prop", prop: "pine" },
  { id: "palm", cat: "deco", ar: "نخلة", price: 90, layer: "prop", prop: "palm" },
  { id: "bench", cat: "deco", ar: "بنك", price: 40, layer: "prop", prop: "bench" },
  { id: "lamp", cat: "deco", ar: "فنار", price: 50, layer: "prop", prop: "lamp" },
  { id: "parasol", cat: "deco", ar: "مظلّة", price: 60, layer: "prop", prop: "parasol" },
  { id: "signpost", cat: "deco", ar: "لافتة", price: 50, layer: "prop", prop: "signpost" },
  { id: "pottery", cat: "deco", ar: "فخّار نابل", price: 70, layer: "prop", prop: "pottery" },
  { id: "clock", cat: "deco", ar: "ساعة", price: 120, layer: "prop", prop: "clock" },
  { id: "well", cat: "deco", ar: "بير", price: 150, layer: "prop", prop: "well" },
  { id: "birdcage", cat: "deco", ar: "قفص سيدي بوسعيد", price: 150, layer: "prop", prop: "birdcage" },
  { id: "flag", cat: "deco", ar: "العلم التونسي", price: 200, layer: "prop", prop: "flag" },
  // the modern and smart town
  { id: "planter", cat: "modern", ar: "جنينة صغيرة", price: 50, layer: "prop", prop: "planter" },
  { id: "modlamp", cat: "modern", ar: "فنار عصري", price: 60, layer: "prop", prop: "modlamp" },
  { id: "bikes", cat: "modern", ar: "بشكليتات", price: 70, layer: "prop", prop: "bikes" },
  { id: "recycle", cat: "modern", ar: "حاويات الرسكلة", price: 60, layer: "prop", prop: "recycle" },
  { id: "busstop", cat: "modern", ar: "محطّة كار", price: 150, layer: "prop", prop: "busstop" },
  { id: "jet", cat: "modern", ar: "نافورة", price: 160, layer: "prop", prop: "jet" },
  { id: "car", cat: "modern", ar: "كرهبة", price: 180, layer: "prop", prop: "car" },
  { id: "smartpole", cat: "modern", ar: "عمود ذكي", price: 120, layer: "prop", prop: "smartpole" },
  { id: "solar", cat: "modern", ar: "شجرة شمسية", price: 140, layer: "prop", prop: "solar" },
  { id: "charger", cat: "modern", ar: "شحن كهربائي", price: 160, layer: "prop", prop: "charger" },
  { id: "robot", cat: "modern", ar: "روبو توصيل", price: 200, layer: "prop", prop: "robot" },
  { id: "turbine", cat: "modern", ar: "مروحة ريح", price: 220, layer: "prop", prop: "turbine" },
]
export const ITEM = new Map(SHOP_ITEMS.map((i) => [i.id, i]))

export const cellKey = (gx: number, gy: number) => `${gx},${gy}`

/** The coins a new student starts with (the HUD's bar). */
export const START_COINS = 1_000_000 // the prototype: plenty, to try every item (user request, 2026-12-14)

interface TownDecor {
  coins: number
  /** "gx,gy" → the item built there */
  cells: Record<string, string>
  /** Pay for an item on a tile. False when the coins are short. */
  build: (key: string, itemId: string) => boolean
  /** Take it back, coins returned. */
  erase: (key: string) => void
  /** Carry a built item to another (free) tile, for free. */
  move: (from: string, to: string) => void
  /** Carry several tiles (a picked row) by the same offset; the caller checks the landing tiles are free. */
  moveMany: (keys: string[], dx: number, dy: number) => void
  /** A ready-made design (`townDesigns.ts`): everything built is paid back, then the new tiles paid for. False when the coins are short. */
  replaceAll: (cells: Record<string, string>) => boolean
}

export const useTownDecor = create<TownDecor>()((set, get) => ({
  coins: START_COINS,
  cells: {},
  build: (key, itemId) => {
    const item = ITEM.get(itemId)
    if (!item || get().coins < item.price) return false
    set((s) => ({ coins: s.coins - item.price, cells: { ...s.cells, [key]: itemId } }))
    return true
  },
  erase: (key) =>
    set((s) => {
      const item = ITEM.get(s.cells[key])
      if (!item) return s
      const cells = { ...s.cells }
      delete cells[key]
      return { coins: s.coins + item.price, cells }
    }),
  move: (from, to) =>
    set((s) => {
      const id = s.cells[from]
      if (!id || from === to || s.cells[to]) return s
      const cells = { ...s.cells }
      delete cells[from]
      cells[to] = id
      return { cells }
    }),
  moveMany: (keys, dx, dy) =>
    set((s) => {
      const cells = { ...s.cells }
      const ids = keys.map((k) => s.cells[k])
      for (const k of keys) delete cells[k]
      keys.forEach((k, i) => {
        if (!ids[i]) return
        const [x, y] = k.split(",").map(Number)
        cells[cellKey(x + dx, y + dy)] = ids[i]
      })
      return { cells }
    }),
  replaceAll: (next) => {
    const worth = (c: Record<string, string>) => Object.values(c).reduce((sum, id) => sum + (ITEM.get(id)?.price ?? 0), 0)
    const coins = get().coins + worth(get().cells) - worth(next)
    if (coins < 0) return false
    set({ coins, cells: { ...next } })
    return true
  },
}))

/** The tiles joined to `key` that hold the same item (a wall's whole row, a road's whole stretch). */
export function rowOf(cells: Record<string, string>, key: string): string[] {
  const id = cells[key]
  if (!id) return []
  const seen = new Set([key])
  const todo = [key]
  while (todo.length) {
    const [x, y] = todo.pop()!.split(",").map(Number)
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      const k = cellKey(nx, ny)
      if (!seen.has(k) && cells[k] === id) {
        seen.add(k)
        todo.push(k)
      }
    }
  }
  return [...seen]
}
