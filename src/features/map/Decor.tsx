import { memo } from "react"
import { GroundLayer } from "./Ground"
import { E, N, S, W } from "./roads"
import { iso } from "./iso"
import wallPillar from "../../assets/town/wall_pillar.png"
import wallEnd from "../../assets/town/wall_end.png"
import wallLinkSE from "../../assets/town/wall_link_se.png"
import wallLinkSW from "../../assets/town/wall_link_sw.png"
import hedgePost from "../../assets/town/hedge_post.png"
import hedgeEnd from "../../assets/town/hedge_end.png"
import hedgeLinkSE from "../../assets/town/hedge_link_se.png"
import hedgeLinkSW from "../../assets/town/hedge_link_sw.png"
import fencePost from "../../assets/town/fence_post.png"
import fenceEnd from "../../assets/town/fence_end.png"
import fenceLinkSE from "../../assets/town/fence_link_se.png"
import fenceLinkSW from "../../assets/town/fence_link_sw.png"
import type { Ground } from "./townLayout"
import type { LineKind, ShopItem } from "./townDecor"

/**
 * Walls, hedges and fences from 4 Scenario pieces each (the Clash of Clans wall logic): every tile is a post
 * (the rampart's sandstone pillar, a boxwood cube, a wooden post); a link fills the gap toward each neighbour
 * along +gx (↘) and +gy (↙), so every gap gets one link and corners and crossings work by themselves; a tile
 * with ≤ 1 neighbour (a row's end, a lone piece) gets the end post (a lantern on the rampart and the fence,
 * bougainvillea on the hedge). Drawn post first, then the front links, which the next tile's post covers.
 * Sizes in map px (a tile is 64 × 32); each picture keeps its own proportions (never stretched).
 *  - `w` and `ar` (height / width) of each picture, `dx` shifts the end post when its ornament hangs aside;
 *  - `foot`: how far below the tile centre the post stands; `lift`: where a link's lowest point sits below
 *    the midpoint between two tiles.
 */
type Pic = { href: string; w: number; ar: number; dx?: number }
type ArtLine = { post: Pic; end: Pic; se: Pic; sw: Pic; foot: number; lift: number }
const ART: Record<LineKind, ArtLine> = {
  wall: {
    post: { href: wallPillar, w: 27, ar: 294 / 200 },
    end: { href: wallEnd, w: 27, ar: 294 / 200 },
    se: { href: wallLinkSE, w: 25, ar: 295 / 240 },
    sw: { href: wallLinkSW, w: 25, ar: 288 / 240 },
    foot: 7,
    lift: 6,
  },
  hedge: {
    post: { href: hedgePost, w: 26, ar: 196 / 200 },
    end: { href: hedgeEnd, w: 26, ar: 201 / 200 },
    se: { href: hedgeLinkSE, w: 26, ar: 205 / 240 },
    sw: { href: hedgeLinkSW, w: 26, ar: 219 / 240 },
    foot: 7,
    lift: 6,
  },
  fence: {
    post: { href: fencePost, w: 10, ar: 211 / 80 },
    end: { href: fenceEnd, w: 12.5, ar: 255 / 100, dx: -1 },
    se: { href: fenceLinkSE, w: 26, ar: 280 / 240 },
    sw: { href: fenceLinkSW, w: 26, ar: 260 / 240 },
    foot: 3,
    lift: 7,
  },
}

function LineSprites({ gx, gy, kind, mask }: { gx: number; gy: number; kind: LineKind; mask: number }) {
  const a = ART[kind]
  const c = iso(gx + 0.5, gy + 0.5)
  const neighbours = [N, E, S, W].filter((b) => mask & b).length
  const post = neighbours <= 1 ? a.end : a.post
  const ph = post.w * post.ar
  const link = (side: number, pic: Pic) => {
    const m = side === E ? iso(gx + 1, gy + 0.5) : iso(gx + 0.5, gy + 1)
    const h = pic.w * pic.ar
    return <image key={side} href={pic.href} x={m.x - pic.w / 2} y={m.y + a.lift - h} width={pic.w} height={h} />
  }
  return (
    <g pointerEvents="none">
      <image href={post.href} x={c.x - post.w / 2 + (post.dx ?? 0)} y={c.y + a.foot - ph} width={post.w} height={ph} />
      {mask & E ? link(E, a.se) : null}
      {mask & S ? link(S, a.sw) : null}
    </g>
  )
}

export const LineArt = memo(function LineArt({ gx, gy, kind, mask }: { gx: number; gy: number; kind: LineKind; mask: number }) {
  return <LineSprites gx={gx} gy={gy} kind={kind} mask={mask} />
})

/** Which neighbours of (gx, gy) hold the same line item. */
export function lineMask(cells: Record<string, string>, gx: number, gy: number, id: string): number {
  const at = (x: number, y: number) => cells[`${x},${y}`] === id
  return (at(gx, gy - 1) ? N : 0) | (at(gx + 1, gy) ? E : 0) | (at(gx, gy + 1) ? S : 0) | (at(gx - 1, gy) ? W : 0)
}

/** A road, path or wall item as the shop shows it: three tiles of it across a little square of grass. */
export function ItemPreview({ item, className }: { item: ShopItem; className?: string }) {
  const n = 3
  const ground: Ground[][] = Array.from({ length: n }, (_, y) => Array.from({ length: n }, () => (item.layer === "ground" && y === 1 ? item.ground! : "grass")))
  return (
    <svg viewBox="-104 -28 208 132" className={className} aria-hidden>
      <GroundLayer ground={ground} shape="flat" />
      {item.line && [0, 1, 2].map((x) => <LineArt key={x} gx={x} gy={1} kind={item.line!} mask={(x > 0 ? W : 0) | (x < 2 ? E : 0)} />)}
    </svg>
  )
}
