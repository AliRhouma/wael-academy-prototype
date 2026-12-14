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

/**
 * « Shop » — the things a student builds their town with, bought with Wael coins: roads and paths
 * (« الطرقات »), walls, hedges and fences (« الأسوار »), and decorations (« الزينة »). The game's window frame
 * (folder tabs from the left, the coral ✕, the cream sheet), the student's coins at the top of the sheet.
 *
 * A card: the item on a soft sky, its name, its price (« للخانة » for what is laid tile by tile), how many are
 * already in the town. A tap closes the shop and starts the build mode on the town (`TownMapPage`), where the
 * student drags it into place. A card the coins can't pay for is dimmed and says so.
 *
 * Light-theme literals on painted art, as the other windows: navy #172e5b, cream #fbf3e4, deep teal #0b2d3a,
 * coral #e0584a, muted #586989.
 */
const TABS: { cat: ShopCat; label: string; icon: ShopItem }[] = [
  { cat: "routes", label: "الطرقات", icon: ITEM.get("road")! },
  { cat: "walls", label: "الأسوار", icon: ITEM.get("wall")! },
  { cat: "deco", label: "الزينة", icon: ITEM.get("palm")! },
]

export function ShopPanel({ onPick, onClose }: { onPick: (item: ShopItem) => void; onClose: () => void }) {
  const [cat, setCat] = useState<ShopCat>("routes")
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
        aria-label="المتجر"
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
              {cat === "deco" ? "اختار حاجة وحطّها في مدينتك" : "اختار وارسم بصبعك على مدينتك"}
            </h2>
            <span className="flex items-center gap-1 rounded-full border-2 border-[#172e5b] bg-white py-0.5 pe-2.5 ps-1 text-[calc(8.4px*var(--ts))] font-black tabular-nums">
              <img src={waelCoin} alt="" aria-hidden className="size-6 select-none" />
              {coins.toLocaleString("fr-FR")}
            </span>
          </header>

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
