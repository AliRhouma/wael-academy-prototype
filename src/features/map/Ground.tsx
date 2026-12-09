import { memo, type ReactNode } from "react"
import { diamond, HALF_H, HALF_W, hash, iso, poly, round, TILE_W } from "./iso"
import { C, shade } from "./palette"
import { roadMask, roadShape, sidePoint, SIDES, type Side } from "./roads"
import { PLANET, planetDist, type Ground as GroundKind, type TownShape } from "./townLayout"
import undersideArt from "@/assets/planet/underside.webp"

/**
 * The ground, in one of three shapes (`TownShape`), with the same tiles on top —
 * grass, forest floor, plaza paving and auto-tiled roads with curbs, lane
 * dashes and zebra crossings:
 *  - `island`: the map's slab, a diorama block with a grass lip and soil sides;
 *  - `planet`: a small round planet — its rocky underside is Scenario art (the
 *    town's style: grass lip, earth strata, stones, crystals, hanging roots),
 *    the disc of tiles clipped to its rim, and a soft sphere shading over the
 *    disc so it reads as curved;
 *  - `flat`: just the tiles, lying on the land — the forest around them is the
 *    background (`Space.tsx`), with no edge to show.
 * Static — memoised once per shape.
 */
const SLAB = 26

/**
 * The planet in world px. A circle of radius r tiles on the grid projects to
 * an axis-aligned ellipse: rx = r·√2·HALF_W, ry = r·√2·HALF_H.
 */
const c0 = iso(PLANET.gx, PLANET.gy)
const RX = PLANET.r * Math.SQRT2 * HALF_W
const RY = PLANET.r * Math.SQRT2 * HALF_H

/**
 * The underside art (`assets/planet/underside.webp`, Scenario): an empty
 * floating island whose top was rendered as a flat magenta ellipse, then
 * recoloured to the town's grass. These are that ellipse's centre and radii in
 * the image's px — the image is scaled so that ellipse lands exactly on the
 * town's disc, which then covers it.
 */
const UNDERSIDE = { w: 1400, h: 1161, cx: 686.8, cy: 317.4, rx: 684.7, ry: 315.4 }
const US_X = RX / UNDERSIDE.rx
const US_Y = RY / UNDERSIDE.ry

export const PLANET_PX = {
  cx: c0.x,
  cy: c0.y,
  rx: RX,
  ry: RY,
  /** how far the underside hangs below the rim's front edge (from the art) */
  depth: (UNDERSIDE.h - UNDERSIDE.cy) * US_Y - RY,
}

export const GroundLayer = memo(function GroundLayer({ ground, shape }: { ground: GroundKind[][]; shape: TownShape }) {
  const n = ground.length
  const tiles: ReactNode[] = []
  const marks: ReactNode[] = []
  for (let gy = 0; gy < n; gy++)
    for (let gx = 0; gx < n; gx++) {
      if (shape === "planet" && planetDist(gx + 0.5, gy + 0.5) > PLANET.r + 0.75) continue // wholly off the planet
      const g = ground[gy][gx]
      const key = `${gx}-${gy}`
      const pts = diamond(gx, gy)
      if (g === "road") {
        tiles.push(<polygon key={key} points={pts} fill={C.asphalt} stroke={C.asphalt} strokeWidth={0.6} />)
        marks.push(<RoadMarks key={key} ground={ground} gx={gx} gy={gy} />)
      } else if (g === "plaza") {
        tiles.push(<polygon key={key} points={pts} fill={C.stone} stroke={C.stone} strokeWidth={0.6} />)
        marks.push(
          <g key={key} fill="none" stroke={C.stoneLine} strokeWidth={1}>
            <polygon points={diamond(gx + 0.06, gy + 0.06, 0.88, 0.88)} />
            <polyline points={poly([[gx + 0.5, gy + 0.06], [gx + 0.5, gy + 0.94]])} />
            <polyline points={poly([[gx + 0.06, gy + 0.5], [gx + 0.94, gy + 0.5]])} />
          </g>,
        )
      } else {
        const r = hash(gx, gy, 7)
        const fill = g === "forest" ? (r > 0.5 ? C.forest : shade(C.forest, -0.04)) : r > 0.55 ? C.grassAlt : C.grass
        tiles.push(<polygon key={key} points={pts} fill={fill} stroke={fill} strokeWidth={0.6} />)
        if (g === "grass" && r < 0.18) {
          const c = iso(gx + 0.3 + r, gy + 0.5)
          marks.push(<path key={key} d={`M${round(c.x)} ${round(c.y)}l-2 -5M${round(c.x + 3)} ${round(c.y)}l0 -6M${round(c.x + 6)} ${round(c.y)}l2 -5`} stroke={C.grassDeep} strokeWidth={1.4} strokeLinecap="round" />)
        }
      }
    }

  if (shape === "flat")
    return (
      <g>
        {/* an under-layer the tiles sit on, so no seam ever shows */}
        <polygon points={diamond(0, 0, n, n)} fill={C.grass} />
        {tiles}
        {marks}
      </g>
    )

  if (shape === "island") {
    const L = iso(0, n)
    const B = iso(n, n)
    const R = iso(n, 0)
    return (
      <g>
        {/* the slab's soft shadow, then its two visible sides */}
        <ellipse cx={0} cy={B.y * 0.62 + 60} rx={n * 30} ry={n * 12} fill="rgb(21 58 45 / 0.10)" filter="url(#map-blur-lg)" />
        <polygon points={`${L.x},${L.y} ${B.x},${B.y} ${B.x},${B.y + SLAB} ${L.x},${L.y + SLAB}`} fill={C.soil} />
        <polygon points={`${B.x},${B.y} ${R.x},${R.y} ${R.x},${R.y + SLAB} ${B.x},${B.y + SLAB}`} fill={shade(C.soil, -0.14)} />
        <polygon points={`${L.x},${L.y} ${B.x},${B.y} ${B.x},${B.y + 7} ${L.x},${L.y + 7}`} fill={C.grassDeep} />
        <polygon points={`${B.x},${B.y} ${R.x},${R.y} ${R.x},${R.y + 7} ${B.x},${B.y + 7}`} fill={shade(C.grassDeep, -0.12)} />
        <polyline points={`${L.x},${L.y + SLAB} ${B.x},${B.y + SLAB} ${R.x},${R.y + SLAB}`} fill="none" stroke={C.ink} strokeOpacity={0.2} strokeWidth={1.5} />
        {/* an under-layer the tiles sit on, so no seam ever shows */}
        <polygon points={diamond(0, 0, n, n)} fill={C.grass} />
        {tiles}
        {marks}
      </g>
    )
  }

  return (
    <g>
      <PlanetBody />
      <defs>
        <clipPath id="map-planet-disc">
          <ellipse cx={PLANET_PX.cx} cy={PLANET_PX.cy} rx={PLANET_PX.rx} ry={PLANET_PX.ry} />
        </clipPath>
        {/* light from the top-left: a bright cap, the far rim sinking into shade */}
        <radialGradient id="map-planet-shade" cx="0.4" cy="0.32" r="0.72">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="0.55" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.85" stopColor={C.deep} stopOpacity="0.1" />
          <stop offset="1" stopColor={C.deep} stopOpacity="0.28" />
        </radialGradient>
      </defs>
      <g clipPath="url(#map-planet-disc)">
        {/* an under-layer the tiles sit on, so no seam ever shows */}
        <polygon points={diamond(0, 0, n, n)} fill={C.grass} />
        {tiles}
        {marks}
      </g>
      <ellipse cx={PLANET_PX.cx} cy={PLANET_PX.cy} rx={PLANET_PX.rx} ry={PLANET_PX.ry} fill="url(#map-planet-shade)" pointerEvents="none" />
      <ellipse cx={PLANET_PX.cx} cy={PLANET_PX.cy} rx={PLANET_PX.rx} ry={PLANET_PX.ry} fill="none" stroke={C.ink} strokeOpacity={0.18} strokeWidth={1.5} />
    </g>
  )
})

/**
 * The planet's underside — the Scenario art, placed so its (recoloured) top
 * ellipse sits exactly under the town's disc: the rocky bowl, its strata,
 * stones, crystals and roots hang below the rim, lit from the top left.
 */
function PlanetBody() {
  const { cx, cy } = PLANET_PX
  return (
    <image
      href={undersideArt}
      x={round(cx - UNDERSIDE.cx * US_X)}
      y={round(cy - UNDERSIDE.cy * US_Y)}
      width={round(UNDERSIDE.w * US_X)}
      height={round(UNDERSIDE.h * US_Y)}
      preserveAspectRatio="none"
      pointerEvents="none"
    />
  )
}

/** Curbs, lane dashes and crossings for one road tile, from its neighbours. */
function RoadMarks({ ground, gx, gy }: { ground: GroundKind[][]; gx: number; gy: number }) {
  const mask = roadMask(ground, gx, gy)
  const shape = roadShape(mask)
  const out: ReactNode[] = []
  const at = (side: Side, u: number, v: number) => {
    const [x, y] = sidePoint(side, gx, gy, u, v)
    return iso(x, y)
  }
  const pts = (side: Side, list: [number, number][]) => list.map(([u, v]) => at(side, u, v)).map((q) => `${round(q.x)},${round(q.y)}`).join(" ")

  // curbs on every side that does not continue as road
  for (const side of SIDES) {
    if (mask & side) continue
    out.push(<polygon key={`c${side}`} points={pts(side, [[0, 0], [1, 0], [1, 0.13], [0, 0.13]])} fill={C.curb} stroke={shade(C.asphalt, -0.1)} strokeOpacity={0.4} strokeWidth={0.8} />)
  }

  // dashes sized so they line up from tile to tile
  const seg = Math.hypot(TILE_W / 2, TILE_W / 4) / 6
  const dash = { fill: "none", stroke: "#fff", strokeOpacity: 0.85, strokeWidth: 1.6, strokeDasharray: `${round(seg)} ${round(seg)}`, strokeDashoffset: round(seg / 2), strokeLinecap: "butt" as const }
  const center = iso(gx + 0.5, gy + 0.5)
  const mid = (side: Side) => at(side, 0.5, 0)
  const connected = SIDES.filter((s) => mask & s)

  if (shape === "straight") {
    const [a, b] = connected
    const A = mid(a)
    const Bp = mid(b)
    out.push(<line key="d" x1={A.x} y1={A.y} x2={Bp.x} y2={Bp.y} {...dash} />)
  } else if (shape === "corner") {
    const [a, b] = connected
    const A = mid(a)
    const Bp = mid(b)
    out.push(<path key="d" d={`M${round(A.x)} ${round(A.y)}Q${round(center.x)} ${round(center.y)} ${round(Bp.x)} ${round(Bp.y)}`} {...dash} />)
  } else if (shape === "end") {
    const A = mid(connected[0])
    out.push(<line key="d" x1={A.x} y1={A.y} x2={center.x} y2={center.y} {...dash} />)
    out.push(<circle key="e" cx={center.x} cy={center.y} r={3} fill={C.curb} opacity={0.8} />)
  } else if (shape === "tee" || shape === "cross") {
    // zebra crossings on each arm of the junction
    for (const side of connected) {
      for (let i = 0; i < 5; i++) {
        const u = 0.2 + i * 0.15
        out.push(<polygon key={`z${side}-${i}`} points={pts(side, [[u - 0.04, 0.06], [u + 0.04, 0.06], [u + 0.04, 0.24], [u - 0.04, 0.24]])} fill="#fff" opacity={0.85} />)
      }
    }
  }
  return <g>{out}</g>
}
