import { useMemo, useState } from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { sfx } from "@/features/student-v2/sound"
import { TowerCrop } from "@/features/mobilegame/onboarding/art3d"
import waelCoin from "@/assets/ui/wael_coin.webp"
import { TabButton } from "./StudyPanel"
import { ItemPreview } from "./Decor"
import { propFile, useArtLibrary } from "./art"
import { ITEM, SHOP_ITEMS, useTownDecor, type ShopCat, type ShopItem } from "./townDecor"
import { TOWN_DESIGNS, designCells, designPrice, type TownDesign } from "./townDesigns"

/**
 * « طوّر مدينتك » (opened by the HUD's build button; the Shop itself sells the Wael books, `books/BooksPanel`)
 * — the things a student builds their town with, bought with Wael coins: roads and paths
 * (« الطرقات »), walls, hedges and fences (« الأسوار »), and decorations (« الزينة »). The game's window frame
 * (folder tabs from the left, the coral ✕, the cream sheet), the student's coins at the top of the sheet.
 *
 * A card: the item on a soft sky, its name, its price (« للخانة » for what is laid tile by tile), how many are
 * already in the town. A tap closes the shop and starts the build mode on the town (`TownMapPage`), where the
 * student drags it into place. A card the coins can't pay for is dimmed and says so.
 *
 * Light-theme literals on painted art, as the other windows: navy #172e5b, cream #fbf3e4, deep teal #0b2d3a,
 * coral #e0584a, muted #586989.
 *
 * A fourth tab, « تصاميم »: ready-made designs (`townDesigns.ts`) drawn around the student's towers — a small
 * map of each, its price; a tap lays it all at once (replacing what was built, coins given back first).
 */
type Tab = ShopCat | "designs"
const TABS: { cat: Tab; label: string; icon: ShopItem }[] = [
  { cat: "routes", label: "الطرقات", icon: ITEM.get("road")! },
  { cat: "walls", label: "الأسوار", icon: ITEM.get("wall")! },
  { cat: "deco", label: "الزينة", icon: ITEM.get("palm")! },
  { cat: "modern", label: "عصري", icon: ITEM.get("turbine")! },
  { cat: "designs", label: "تصاميم", icon: ITEM.get("well")! },
]

type Rect = { x: number; y: number; w: number; h: number }

export function ShopPanel({
  onPick,
  onDesign,
  towers,
  n,
  onClose,
}: {
  onPick: (item: ShopItem) => void
  /** lay a ready-made design (its tiles already drawn around the towers) */
  onDesign: (design: TownDesign, cells: Record<string, string>) => void
  towers: Rect[]
  /** the field's size, in tiles */
  n: number
  onClose: () => void
}) {
  const [cat, setCat] = useState<Tab>("routes")
  const coins = useTownDecor((s) => s.coins)
  const cells = useTownDecor((s) => s.cells)
  const owned = useMemo(() => {
    const n = new Map<string, number>()
    for (const id of Object.values(cells)) n.set(id, (n.get(id) ?? 0) + 1)
    return n
  }, [cells])
  const items = SHOP_ITEMS.filter((i) => i.cat === cat)

  return (
    <div className="absolute inset-0 z-50 grid place-items-center" dir="ltr" style={{ padding: "calc(var(--gs-top) + 8px) calc(var(--gs-right) + 16px) calc(var(--gs-bottom) + 8px) calc(var(--gs-left) + 16px)" }}>
      <button type="button" aria-label="سكّر" data-uisfx="close" onClick={onClose} className="absolute inset-0 cursor-default bg-[#041e24]/45 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200" />
      <section
        dir="rtl"
        lang="ar"
        aria-label="طوّر مدينتك"
        className="relative flex h-full max-h-[410px] w-full max-w-[800px] flex-col rounded-[20px] border-2 border-[#172e5b] bg-[#0b2d3a] p-2 shadow-[0_14px_40px_rgb(0_0_0/.45)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-200"
      >
        {/* the folder tabs from the LEFT, the ✕ at the top RIGHT */}
        <div dir="ltr" className="flex items-end gap-1.5 px-1" role="tablist">
          {TABS.map((t) => (
            <TabButton
              key={t.cat}
              on={cat === t.cat}
              label={t.label}
              icon={<Thumb item={t.icon} className="size-8" />}
              onClick={() => {
                if (cat === t.cat) return
                sfx("select")
                setCat(t.cat)
              }}
            />
          ))}
          <button
            type="button"
            onClick={onClose}
            data-uisfx="close"
            aria-label="سكّر"
            className="ml-auto mb-1.5 grid size-10 shrink-0 place-items-center rounded-[10px] border-2 border-[#172e5b] bg-[linear-gradient(#ff8a7a,#e0584a_60%)] text-white shadow-[inset_0_3px_0_rgb(255_255_255/.45)] transition-transform active:scale-95"
            // #ff8a7a → #e0584a — the brand coral, the city-builder's red close button
          >
            <X className="size-6" strokeWidth={3.4} />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden rounded-[14px] rounded-tl-none border-2 border-[#172e5b] bg-[#fbf3e4] p-2.5 text-[#172e5b]">
          <header className="flex shrink-0 items-center gap-2">
            <h2 className="flex-1 text-[calc(9.4px*var(--ts))] font-black">
              {cat === "designs" ? "اختار تصميم جاهز · يتبنى حول أبراجك" : cat === "deco" || cat === "modern" ? "اختار حاجة وحطّها في مدينتك" : "اختار وارسم بصبعك على مدينتك"}
            </h2>
            <span className="flex items-center gap-1 rounded-full border-2 border-[#172e5b] bg-white py-0.5 pe-2.5 ps-1 text-[calc(8.4px*var(--ts))] font-black tabular-nums">
              <img src={waelCoin} alt="" aria-hidden className="size-6 select-none" />
              {coins.toLocaleString("fr-FR")}
            </span>
          </header>

          {cat === "designs" ? (
            <Designs towers={towers} n={n} coins={coins} built={cells} onDesign={onDesign} />
          ) : (
          <ul className="grid min-h-0 flex-1 auto-rows-min grid-cols-5 gap-2 overflow-y-auto overscroll-contain pb-1">
            {items.map((item) => {
              const short = coins < item.price
              const n = owned.get(item.id) ?? 0
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (short) {
                        sfx("blocked")
                        return
                      }
                      sfx("add-to-cart")
                      onPick(item)
                    }}
                    aria-disabled={short || undefined}
                    className={cn(
                      "flex w-full flex-col overflow-hidden rounded-[14px] border-2 border-[#172e5b] bg-white text-start transition-transform active:scale-95",
                      short && "opacity-55",
                    )}
                  >
                    {/* a soft sky behind the item (#cfeef5 → #f3fbf0: the town's sky and grass, light) */}
                    <span className="relative grid h-[74px] place-items-center bg-[linear-gradient(#cfeef5,#f3fbf0)] p-1.5">
                      <Thumb item={item} className="size-full" />
                      {n > 0 && (
                        <span className="absolute end-1 top-1 rounded-full bg-[#172e5b] px-1.5 text-[calc(7px*var(--ts))] font-black tabular-nums text-white">
                          ×{n}
                        </span>
                      )}
                    </span>
                    <span className="flex flex-col gap-0.5 px-2 pb-1.5 pt-1">
                      <span className="truncate text-[calc(8.2px*var(--ts))] font-black leading-tight">{item.ar}</span>
                      <span className="flex items-center gap-1 text-[calc(7.4px*var(--ts))] font-black tabular-nums">
                        <img src={waelCoin} alt="" aria-hidden className="size-4 select-none" />
                        {item.price}
                        {item.layer !== "prop" && <span className="font-bold text-[#586989]">للخانة</span>}
                        {short && <span className="font-bold text-[#e0584a]">ما يكفيش</span>}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
          )}
        </div>
      </section>
    </div>
  )
}

/** An item's picture: its Scenario art cropped to what's visible, or the code-drawn road / wall sample. */
export function Thumb({ item, className }: { item: ShopItem; className?: string }) {
  const lib = useArtLibrary()
  if (item.layer === "prop") {
    const file = propFile(lib, item.prop!, 0)
    return <TowerCrop src={file ? lib.get(file) : undefined} className={cn("object-contain", className)} />
  }
  return <ItemPreview item={item} className={className} />
}

/** « تصاميم »: one card per ready-made design — its little map round the student's own towers, its price. */
function Designs({ towers, n, coins, built, onDesign }: { towers: Rect[]; n: number; coins: number; built: Record<string, string>; onDesign: (d: TownDesign, cells: Record<string, string>) => void }) {
  const designs = useMemo(() => TOWN_DESIGNS.map((d) => ({ d, cells: designCells(d, towers, n) })), [towers, n])
  const refund = designPrice(built)
  return (
    <ul className="grid min-h-0 flex-1 auto-rows-min grid-cols-4 gap-2 overflow-y-auto overscroll-contain pb-1">
      {designs.map(({ d, cells }) => {
        const price = designPrice(cells)
        const short = coins + refund < price
        const tiles = Object.keys(cells).length
        return (
          <li key={d.id}>
            <button
              type="button"
              onClick={() => {
                if (short) {
                  sfx("blocked")
                  return
                }
                onDesign(d, cells)
              }}
              aria-disabled={short || undefined}
              className={cn(
                "flex w-full flex-col overflow-hidden rounded-[14px] border-2 border-[#172e5b] bg-white text-start transition-transform active:scale-95",
                short && "opacity-55",
              )}
            >
              <span className="relative grid h-[118px] place-items-center bg-[linear-gradient(#cfeef5,#f3fbf0)] p-1.5">
                <DesignMap cells={cells} towers={towers} n={n} />
                {tiles > 0 && (
                  <span className="absolute end-1 top-1 rounded-full bg-[#172e5b] px-1.5 text-[calc(7px*var(--ts))] font-black tabular-nums text-white">
                    {tiles} خانة
                  </span>
                )}
              </span>
              <span className="flex flex-col gap-0.5 px-2 pb-1.5 pt-1">
                <span className="truncate text-[calc(8.6px*var(--ts))] font-black leading-tight">{d.ar}</span>
                <span className="line-clamp-2 min-h-[2.5em] text-[calc(7px*var(--ts))] font-bold leading-tight text-[#586989]">{d.blurb}</span>
                <span className="flex items-center gap-1 text-[calc(7.4px*var(--ts))] font-black tabular-nums">
                  {price > 0 ? (
                    <>
                      <img src={waelCoin} alt="" aria-hidden className="size-4 select-none" />
                      {price.toLocaleString("fr-FR")}
                    </>
                  ) : (
                    <span className="text-[#586989]">ببلاش</span>
                  )}
                  {short && <span className="font-bold text-[#e0584a]">ما يكفيش</span>}
                </span>
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/*
 * The little map of a design: the field seen from the town's camera (2 : 1 iso), one diamond a tile.
 * Literals on a painted thumbnail, the town's own colours: grass #8fd16a, road #7c8696, stone #dcc79f,
 * sandstone #d9a95f, hedge #3e8e4c, wood #a0703f, leaves #2f8a45, flowers #e86f8c, lamps #ffd35a,
 * the towers in the brand teal #3a8fb0 (sides #1d5f78 / #174e63).
 */
const MAP_FILL: Record<string, string> = { road: "#7c8696", path: "#dcc79f", wall: "#d9a95f", hedge: "#3e8e4c", fence: "#a0703f" }
const PROP_FILL: Record<string, string> = { flowers: "#e86f8c", jasmine: "#f4f1e6", lamp: "#ffd35a", flag: "#e0584a", birdcage: "#3a8fb0", parasol: "#e0584a", pottery: "#c8743c", rocks: "#9aa3ad", clock: "#ffd35a", well: "#9aa3ad", signpost: "#a0703f", bench: "#a0703f",
  modlamp: "#ffd35a", busstop: "#3a8fb0", car: "#f6c445", bikes: "#e0584a", jet: "#7fd3e6", solar: "#2c4f8f", turbine: "#ffffff", charger: "#c6f06a", recycle: "#3a8fb0", smartpole: "#7fd3e6", robot: "#ffffff" }

function DesignMap({ cells, towers, n }: { cells: Record<string, string>; towers: Rect[]; n: number }) {
  const T = 8 // a tile is 8 × 4
  const LIFT = 14
  const pt = (gx: number, gy: number) => [(gx - gy) * (T / 2) + n * (T / 2), (gx + gy) * (T / 4) + LIFT] as const
  const diamond = (gx: number, gy: number, w = 1, h = 1, up = 0) =>
    [pt(gx, gy), pt(gx + w, gy), pt(gx + w, gy + h), pt(gx, gy + h)].map(([x, y]) => `${x},${y - up}`).join(" ")
  const entries = Object.entries(cells).map(([k, id]) => {
    const [x, y] = k.split(",").map(Number)
    return { x, y, id, item: ITEM.get(id) }
  })
  const flat = entries.filter((e) => e.item?.layer === "ground")
  // lines, props and towers drawn back to front
  const tall = [
    ...entries.filter((e) => e.item?.layer !== "ground").map((e) => ({ d: e.x + e.y, kind: "cell" as const, e })),
    ...towers.map((t) => ({ d: t.x + t.y + t.w + t.h - 2, kind: "tower" as const, t })),
  ].sort((a, b) => a.d - b.d)
  // framed on what is drawn (towers and tiles), a tile of grass around it
  const box = [...entries, ...towers.flatMap((t) => [{ x: t.x, y: t.y }, { x: t.x + t.w, y: t.y + t.h }])]
  const x0 = Math.max(0, Math.min(...box.map((b) => b.x)) - 1)
  const y0 = Math.max(0, Math.min(...box.map((b) => b.y)) - 1)
  const x1 = Math.min(n, Math.max(...box.map((b) => b.x + 1)) + 1)
  const y1 = Math.min(n, Math.max(...box.map((b) => b.y + 1)) + 1)
  const left = pt(x0, y1)[0]
  const right = pt(x1, y0)[0]
  const top = pt(x0, y0)[1] - LIFT
  const bottom = pt(x1, y1)[1]
  return (
    <svg viewBox={`${left} ${top} ${right - left} ${bottom - top}`} className="size-full" aria-hidden>
      <polygon points={diamond(x0, y0, x1 - x0, y1 - y0)} fill="#8fd16a" stroke="#6fb24f" strokeWidth={1} />
      {flat.map((e) => (
        <polygon key={`${e.x},${e.y}`} points={diamond(e.x, e.y)} fill={MAP_FILL[e.id] ?? "#dcc79f"} />
      ))}
      {tall.map((o) => {
        if (o.kind === "tower") {
          const { x, y, w, h } = o.t
          const H = 11
          const [lx, ly] = pt(x, y + h)
          const [bx, by] = pt(x + w, y + h)
          const [rx, ry] = pt(x + w, y)
          return (
            <g key={`t${x},${y}`}>
              <polygon points={`${lx},${ly} ${bx},${by} ${bx},${by - H} ${lx},${ly - H}`} fill="#1d5f78" />
              <polygon points={`${bx},${by} ${rx},${ry} ${rx},${ry - H} ${bx},${by - H}`} fill="#174e63" />
              <polygon points={diamond(x, y, w, h, H)} fill="#3a8fb0" />
            </g>
          )
        }
        const { x, y, id, item } = o.e
        if (item?.layer === "line") return <polygon key={`${x},${y}`} points={diamond(x, y, 1, 1, 2.5)} fill={MAP_FILL[id]} stroke="rgb(0 0 0 / .18)" strokeWidth={0.5} />
        const [cx, cy] = pt(x + 0.5, y + 0.5)
        return <circle key={`${x},${y}`} cx={cx} cy={cy - 2} r={id === "palm" || id === "tree" || id === "pine" || id === "turbine" ? 2.3 : 1.7} fill={PROP_FILL[id] ?? "#2f8a45"} />
      })}
    </svg>
  )
}
