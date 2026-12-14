import { memo } from "react"
import { Box } from "./shapes"
import { GroundLayer } from "./Ground"
import { E, N, S, W } from "./roads"
import { C, shade } from "./palette"
import type { Footprint } from "./iso"
import type { Ground } from "./townLayout"
import type { LineKind, ShopItem } from "./townDecor"

/**
 * The shop's walls, drawn in code so each piece joins its neighbours, whatever shape the student drags: a
 * post in the tile's middle and an arm toward every neighbour of the same kind (`mask`, the road bits of
 * `roads.ts`). Back arms (N, W) first, then the post, then the front arms (E, S), so they overlap right.
 *
 *  - wall: the medina's whitewash, a cream cap, its posts a little higher;
 *  - hedge: a thick green hedge;
 *  - fence: low wooden rails between taller posts.
 */
const STYLE: Record<LineKind, { H: number; post: number; d: number; pd: number; color: string; top: string }> = {
  wall: { H: 20, post: 26, d: 0.13, pd: 0.17, color: C.wall, top: C.cream },
  hedge: { H: 15, post: 15, d: 0.19, pd: 0.19, color: C.leaf, top: C.leafLight },
  fence: { H: 9, post: 14, d: 0.04, pd: 0.07, color: C.wood, top: shade(C.wood, 0.3) },
}

export const LineArt = memo(function LineArt({ gx, gy, kind, mask }: { gx: number; gy: number; kind: LineKind; mask: number }) {
  const s = STYLE[kind]
  const arm = (side: number): Footprint | null => {
    if (!(mask & side)) return null
    const c0 = 0.5 - s.d
    const c1 = 0.5 + s.d
    if (side === N) return { x: gx + c0, y: gy, w: 2 * s.d, h: c0 }
    if (side === W) return { x: gx, y: gy + c0, w: c0, h: 2 * s.d }
    if (side === E) return { x: gx + c1, y: gy + c0, w: 1 - c1, h: 2 * s.d }
    return { x: gx + c0, y: gy + c1, w: 2 * s.d, h: 1 - c1 }
  }
  const post: Footprint = { x: gx + 0.5 - s.pd, y: gy + 0.5 - s.pd, w: 2 * s.pd, h: 2 * s.pd }
  const piece = (f: Footprint | null, k: string) => (f ? <Box key={k} f={f} H={s.H} color={s.color} top={s.top} /> : null)
  return (
    <g pointerEvents="none">
      {piece(arm(N), "n")}
      {piece(arm(W), "w")}
      <Box f={post} H={s.post} color={s.color} top={s.top} />
      {piece(arm(E), "e")}
      {piece(arm(S), "s")}
    </g>
  )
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
