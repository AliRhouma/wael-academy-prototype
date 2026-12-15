import { memo, useMemo, type KeyboardEvent } from "react"
import { BuildingVisual, spriteTop, topHeight, useBuildingSprite, wallHeight } from "./BuildingArt"
import { useAlpha } from "./art"
import { GroundLayer, PLANET_PX } from "./Ground"
import { diamond, HALF_W, iso, round, TILE_H } from "./iso"
import { C, SHADOW } from "./palette"
import { PropArt, propShadow } from "./Props"
import { FLAT_N, FOUNTAIN, MAP_N, TOWNS, type Building, type Ground, type Prop, type TownShape } from "./townLayout"
import { LineArt, lineMask } from "./Decor"
import { ITEM, type LineKind } from "./townDecor"

/**
 * The town, as one SVG in world pixels. Layers, back to front:
 *   ground (memoised) → soft shadows → selection / hover rings →
 *   every building and prop depth-sorted by x + y → labels (always on top,
 *   counter-scaled by the camera through `--iz` so they stay readable).
 */

/** The town's rectangle (px) per shape — what the camera fits and calls "the town". */
export const WORLDS: Record<TownShape, { minX: number; maxX: number; minY: number; maxY: number }> = {
  // the square block, with room above for tall buildings
  island: {
    minX: -MAP_N * HALF_W - 24,
    maxX: MAP_N * HALF_W + 24,
    minY: -90,
    maxY: MAP_N * TILE_H + 48,
  },
  // flat land: its own bigger square of grass (the forest around it is background)
  flat: {
    minX: -FLAT_N * HALF_W - 24,
    maxX: FLAT_N * HALF_W + 24,
    minY: -90,
    maxY: FLAT_N * TILE_H + 48,
  },
  // the round planet, its underside, and room above for tall buildings
  planet: {
    minX: Math.floor(PLANET_PX.cx - PLANET_PX.rx - 40),
    maxX: Math.ceil(PLANET_PX.cx + PLANET_PX.rx + 40),
    minY: Math.floor(PLANET_PX.cy - PLANET_PX.ry - 150),
    maxY: Math.ceil(PLANET_PX.cy + PLANET_PX.ry + PLANET_PX.depth + 30),
  },
}

/** Screen anchor of a building (its footprint centre, lifted to mid-height). */
export function buildingAnchor(b: Building) {
  return iso(b.x + b.w / 2, b.y + b.h / 2, topHeight(b) * 0.45)
}

type Drawable = { key: number; tie: number; id: string; b?: Building; p?: Prop; l?: { gx: number; gy: number; kind: LineKind; mask: number } }

export const TownMap = memo(function TownMap({
  shape,
  buildings,
  selectedId,
  hoveredId,
  onKeySelect,
  ghost,
  movingId,
  decor,
  decorMarks,
}: {
  shape: TownShape
  buildings: Building[]
  selectedId: string | null
  hoveredId: string | null
  onKeySelect: (id: string) => void
  /** Move mode: the footprint where the tower would land, green when it fits, red when not. */
  ghost?: { x: number; y: number; w: number; h: number; ok: boolean } | null
  /** The tower being moved (lifted, grabbable). */
  movingId?: string | null
  /** What the student built from the shop: "gx,gy" → item id (`townDecor.ts`). */
  decor?: Record<string, string>
  /** The shop tiles picked (a ring) or being carried (a green / red ghost each). */
  decorMarks?: { x: number; y: number; ok?: boolean }[]
}) {
  const base = TOWNS[shape]
  // the shop's roads and paths paint the ground; walls and decorations stand on it
  const town = useMemo(() => {
    const cells = Object.entries(decor ?? {})
    const painted = cells.filter(([, id]) => ITEM.get(id)?.layer === "ground")
    const ground: Ground[][] = painted.length ? base.ground.map((row) => [...row]) : base.ground
    for (const [k, id] of painted) {
      const [gx, gy] = k.split(",").map(Number)
      if (ground[gy]?.[gx] !== undefined) ground[gy][gx] = ITEM.get(id)!.ground!
    }
    const props: Prop[] = [...base.props]
    for (const [k, id] of cells) {
      const it = ITEM.get(id)
      if (it?.layer !== "prop") continue
      const [gx, gy] = k.split(",").map(Number)
      props.push({ id: `d-${k}`, kind: it.prop!, gx, gy, dx: 0, dy: 0, scale: DECOR_SCALE, variant: 0 })
    }
    return { ground, props }
  }, [base, decor])
  const lines = useMemo(
    () =>
      Object.entries(decor ?? {}).flatMap(([k, id]) => {
        const it = ITEM.get(id)
        if (it?.layer !== "line") return []
        const [gx, gy] = k.split(",").map(Number)
        return [{ gx, gy, kind: it.line!, mask: lineMask(decor!, gx, gy, id) }]
      }),
    [decor],
  )
  const world = WORLDS[shape]
  const worldW = world.maxX - world.minX
  const worldH = world.maxY - world.minY
  // a building clears the trees, lamps and benches under it (a moved tower can land on them)
  const props = useMemo(
    () => town.props.filter((p) => p.kind === "fountain" || !buildings.some((b) => p.gx >= b.x && p.gx < b.x + b.w && p.gy >= b.y && p.gy < b.y + b.h)),
    [town, buildings],
  )
  const drawables = useMemo(() => {
    const list: Drawable[] = [
      ...props.map((p) => {
        const big = p.kind === "fountain"
        const cx = big ? FOUNTAIN.x + FOUNTAIN.w / 2 : p.gx + 0.5 + p.dx
        const cy = big ? FOUNTAIN.y + FOUNTAIN.h / 2 : p.gy + 0.5 + p.dy
        return { key: cx + cy, tie: cx, id: p.id, p }
      }),
      ...buildings.map((b) => ({ key: b.x + b.w / 2 + b.y + b.h / 2, tie: b.x + b.w / 2, id: b.id, b })),
      ...lines.map((l) => ({ key: l.gx + l.gy + 1, tie: l.gx + 0.5, id: `l-${l.gx},${l.gy}`, l })),
    ]
    return list.sort((a, z) => a.key - z.key || a.tie - z.tie)
  }, [buildings, props, lines])

  return (
    <svg
      viewBox={`${world.minX} ${world.minY} ${worldW} ${worldH}`}
      width={worldW}
      height={worldH}
      className="relative block overflow-visible" /* positioned, so it paints above the (positioned) space layer */
      role="group"
      aria-label="Carte de la ville"
      style={{ direction: "ltr" }}
    >
      <defs>
        <filter id="map-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
        <filter id="map-blur-lg" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>

      <GroundLayer ground={town.ground} shape={shape} />
      <Shadows buildings={buildings} props={props} />

      {ghost && (
        <polygon
          className={ghost.ok ? "map-ghost is-ok" : "map-ghost is-bad"}
          points={diamond(ghost.x - 0.06, ghost.y - 0.06, ghost.w + 0.12, ghost.h + 0.12)}
        />
      )}

      {/* the roads and paths built from the shop: a hit area per tile (tap to pick, then drag) */}
      {Object.entries(decor ?? {}).map(([k, id]) => {
        if (ITEM.get(id)?.layer !== "ground") return null
        const [gx, gy] = k.split(",").map(Number)
        return <polygon key={`hit-${k}`} data-decor={k} points={diamond(gx, gy, 1, 1)} fill="transparent" pointerEvents="all" />
      })}

      {decorMarks?.map((m) => (
        <polygon
          key={`mark-${m.x},${m.y}`}
          className={m.ok === undefined ? "map-ring is-selected" : m.ok ? "map-ghost is-ok" : "map-ghost is-bad"}
          points={diamond(m.x - 0.06, m.y - 0.06, 1.12, 1.12)}
        />
      ))}

      {/* rings sit on the ground under the selected / hovered building */}
      {buildings.map((b) =>
        b.id === selectedId || b.id === hoveredId ? (
          <polygon
            key={`ring-${b.id}`}
            className={b.id === selectedId ? "map-ring is-selected" : "map-ring"}
            points={diamond(b.x - 0.12, b.y - 0.12, b.w + 0.24, b.h + 0.24)}
          />
        ) : null,
      )}

      {drawables.map((d) =>
        d.b ? (
          <BuildingNode key={d.id} b={d.b} selected={d.b.id === selectedId} hovered={d.b.id === hoveredId} moving={d.b.id === movingId} onKeySelect={onKeySelect} />
        ) : d.l ? (
          <g key={d.id} data-decor={`${d.l.gx},${d.l.gy}`}>
            <LineArt gx={d.l.gx} gy={d.l.gy} kind={d.l.kind} mask={d.l.mask} />
            <LineHit gx={d.l.gx} gy={d.l.gy} />
          </g>
        ) : d.id.startsWith("d-") ? (
          <DecorNode key={d.id} p={d.p!} />
        ) : (
          <PropArt key={d.id} p={d.p!} />
        ),
      )}

      {buildings.map((b) => (
        <Label key={`label-${b.id}`} b={b} active={b.id === selectedId || b.id === hoveredId} />
      ))}
    </svg>
  )
})

const BuildingNode = memo(function BuildingNode({
  b,
  selected,
  hovered,
  moving,
  onKeySelect,
}: {
  b: Building
  selected: boolean
  hovered: boolean
  moving: boolean
  onKeySelect: (id: string) => void
}) {
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      onKeySelect(b.id)
    }
  }
  return (
    <g
      data-bid={b.id}
      className="map-bld"
      data-selected={selected || undefined}
      data-hover={hovered || undefined}
      data-moving={moving || undefined}
      role="button"
      tabIndex={0}
      aria-label={`${b.name.fr} — ${b.name.ar}, niveau ${b.level}`}
      aria-pressed={selected}
      onKeyDown={onKeyDown}
    >
      {/* an invisible hit area over the footprint, so gaps in the art still select */}
      <polygon points={diamond(b.x, b.y, b.w, b.h)} fill="transparent" />
      <g className="map-bld-body">
        <BuildingVisual b={b} />
      </g>
    </g>
  )
})

/** Soft, blurred, green-tinted shadows cast to the right (light from the top-left). */
const Shadows = memo(function Shadows({ buildings, props }: { buildings: Building[]; props: Prop[] }) {
  return (
    <g fill={SHADOW} filter="url(#map-blur)">
      {buildings.map((b) => {
        const H = b.kind === "stadium" ? 14 : wallHeight(b) + 12
        const ox = H / 46
        const oy = -H / 150
        const T = iso(b.x + 0.1, b.y + 0.1)
        const Rr = iso(b.x + b.w - 0.1, b.y + 0.1)
        const Bb = iso(b.x + b.w - 0.1, b.y + b.h - 0.1)
        const Ll = iso(b.x + 0.1, b.y + b.h - 0.1)
        const sh = (q: { x: number; y: number }) => {
          const d = iso(ox, oy)
          return `${round(q.x + d.x)},${round(q.y + d.y)}`
        }
        return <polygon key={b.id} points={`${Ll.x},${Ll.y} ${T.x},${T.y} ${sh(T)} ${sh(Rr)} ${sh(Bb)} ${Bb.x},${Bb.y}`} />
      })}
      <g fill="rgb(21 58 45 / 0.16)">{props.map(propShadow)}</g>
    </g>
  )
})

/**
 * The floating level badge — no name on the map (the name lives in the
 * building card). Main buildings always show theirs; houses only when hovered
 * or selected. The active one gets a lime ring. Counter-scaled around its
 * bottom centre by `--iz`.
 */
const Label = memo(function Label({ b, active }: { b: Building; active: boolean }) {
  // over delivered art, the badge sits on the image's visible top
  const sprite = useBuildingSprite(b)
  const alpha = useAlpha(sprite?.url ?? null)
  if (b.kind === "house" && !active) return null
  const h = sprite && alpha?.box ? spriteTop(b, alpha.box.top) : topHeight(b)
  const top = iso(b.x + b.w / 2, b.y + b.h / 2, h + 6)
  const locked = b.level === 0
  return (
    <g transform={`translate(${round(top.x)} ${round(top.y)})`} className="map-label-anchor" data-bid={b.id}>
      <g className={active ? "map-label is-active" : "map-label"} aria-hidden="true">
        {active && <circle cx={0} cy={-11} r={12} fill={C.cta} stroke={C.ctaEdge} strokeWidth={2} />}
        <circle cx={0} cy={-11} r={9} fill={locked ? C.rock : C.ink} stroke="#fff" strokeWidth={2} />
        <text x={0} y={-7.3} textAnchor="middle" fontSize={10.5} fontWeight={800} fill="#fff">
          {locked ? "–" : b.level}
        </text>
      </g>
    </g>
  )
})

/**
 * A shop decoration drawn a size up from the town's own props (they read too small next to the towers),
 * with a hit area over it (`data-decor`, the art itself ignores the pointer): a press drags it to another
 * tile, a tap picks it (`TownMapPage`).
 */
const DECOR_SCALE = 2.2

/** A wall, hedge or fence tile's hit area: its post, so a tap picks it and a press drags it once picked. */
function LineHit({ gx, gy }: { gx: number; gy: number }) {
  const c = iso(gx + 0.5, gy + 0.5)
  return <rect x={c.x - 16} y={c.y - 40} width={32} height={50} fill="transparent" pointerEvents="all" />
}

function DecorNode({ p }: { p: Prop }) {
  const c = iso(p.gx + 0.5, p.gy + 0.5)
  return (
    <g data-decor={`${p.gx},${p.gy}`} style={{ cursor: "grab" }}>
      <PropArt p={p} />
      <rect x={c.x - 26} y={c.y - 84} width={52} height={98} fill="transparent" pointerEvents="all" />
    </g>
  )
}
