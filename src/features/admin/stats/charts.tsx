import { useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { cn } from "@/lib/utils"

/**
 * The statistics screen's charts, drawn in SVG — they need little, so no chart
 * library. What they keep, whatever the palette:
 *
 *   - one series per chart, in `--color-brand-500`, so no legend: the card's
 *     title names what is drawn; the palette switcher repaints them for free;
 *   - thin marks: 2px lines, bars with 4px rounded tops on the baseline and a
 *     2px gap between them; gridlines in `--color-border`, solid and quiet;
 *   - every value readable without hovering: the tooltip adds, and each chart
 *     has its table (« Tableau ») one toggle away;
 *   - numbers and labels in the ink tokens, never in the series colour.
 */

export const nf = new Intl.NumberFormat("fr-FR")

const SERIES = "var(--color-brand-500)"

// ------------------------------------------------------------------ frame

export interface TableRow {
  label: string
  value: number
  note?: string
}

/** A chart with its table view — same numbers, one toggle in the card's corner. */
export function ChartOrTable({ table, unit, children }: { table: TableRow[]; unit: string; children: ReactNode }) {
  const [asTable, setAsTable] = useState(false)
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setAsTable((v) => !v)}
          aria-pressed={asTable}
          className={cn(
            "inline-flex h-8 items-center rounded-md border px-3 text-[calc(12px*var(--ts))] font-medium transition",
            asTable ? "border-brand-200 bg-brand-50 text-brand-700" : "border-border text-ink-subtle hover:border-brand-200 hover:text-brand-600",
          )}
        >
          Tableau
        </button>
      </div>
      {asTable ? (
        <div className="max-h-72 overflow-y-auto rounded-md border border-border">
          <table className="w-full text-[calc(13px*var(--ts))]">
            <tbody>
              {table.map((r) => (
                <tr key={r.label} className="border-b border-border/70 last:border-0">
                  <td className="px-3 py-1.5 text-ink-subtle">
                    {r.label}
                    {r.note && <span className="ms-2 text-ink-muted">{r.note}</span>}
                  </td>
                  <td className="px-3 py-1.5 text-end font-medium tabular-nums text-ink">
                    {nf.format(r.value)} <span className="font-normal text-ink-muted">{unit}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        children
      )}
    </div>
  )
}

/** The small card that follows the pointer; it flips before the right edge. */
function Tip({ x, y, width, children }: { x: number; y: number; width: number; children: ReactNode }) {
  const flip = x > width - 160
  return (
    <div
      className="pointer-events-none absolute z-10 whitespace-nowrap rounded-md bg-ink px-2.5 py-1.5 text-[calc(12px*var(--ts))] text-ink-inverted shadow-md"
      style={{ top: Math.max(0, y - 44), left: flip ? undefined : x + 12, right: flip ? width - x + 12 : undefined }}
    >
      {children}
    </div>
  )
}

/**
 * The plot draws at its box's real width, so a 10px axis label stays 10px on
 * a phone instead of shrinking with a fixed viewBox.
 */
function useWidth(ref: React.RefObject<HTMLDivElement | null>, fallback = 640): number {
  const [w, setW] = useState(fallback)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return w
}

// ------------------------------------------------------------- area trend

/** « Connectés, dernière heure » — minute by minute, with a crosshair. */
export function AreaTrend({ points, label, height = 200 }: { points: { at: number; online: number }[]; label: string; height?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const gid = useId().replace(/:/g, "")
  const [hover, setHover] = useState<number | null>(null)
  const W = useWidth(ref)
  const H = height
  const pad = { l: 44, r: 12, t: 12, b: 28 }
  const iw = W - pad.l - pad.r
  const ih = H - pad.t - pad.b
  const { max, ticks } = useMemo(() => niceScale(Math.max(1, ...points.map((p) => p.online))), [points])
  const x = (i: number) => pad.l + (points.length <= 1 ? iw : (i / (points.length - 1)) * iw)
  const y = (v: number) => pad.t + ih - (v / max) * ih
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.online).toFixed(1)}`).join("")
  const area = points.length ? `${line}L${x(points.length - 1)},${pad.t + ih}L${x(0)},${pad.t + ih}Z` : ""
  const hp = hover != null ? points[hover] : null

  const onMove = (e: React.PointerEvent) => {
    const box = ref.current?.getBoundingClientRect()
    if (!box || points.length < 2) return
    const i = Math.round(((e.clientX - box.left - pad.l) / iw) * (points.length - 1))
    setHover(Math.max(0, Math.min(points.length - 1, i)))
  }

  return (
    <div ref={ref} className="relative" onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" style={{ height: H }} role="img" aria-label={label}>
        <defs>
          <linearGradient id={`fill-${gid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: SERIES, stopOpacity: 0.2 }} />
            <stop offset="1" style={{ stopColor: SERIES, stopOpacity: 0.02 }} />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="stroke-border" strokeWidth={1} />
            <text x={pad.l - 6} y={y(t) + 3.5} textAnchor="end" className="fill-ink-muted text-[calc(8px*var(--ts))]">
              {nf.format(t)}
            </text>
          </g>
        ))}
        {points.length > 1 &&
          [0, Math.floor((points.length - 1) / 2), points.length - 1].map((i) => (
            <text key={i} x={x(i)} y={H - 8} textAnchor={i === 0 ? "start" : i === points.length - 1 ? "end" : "middle"} className="fill-ink-muted text-[calc(8px*var(--ts))]">
              {i === points.length - 1 ? "maintenant" : clock(points[i].at)}
            </text>
          ))}
        <path d={area} fill={`url(#fill-${gid})`} />
        <path d={line} fill="none" style={{ stroke: SERIES }} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {points.length > 0 && (
          <circle cx={x(points.length - 1)} cy={y(points[points.length - 1].online)} r={4.5} style={{ fill: SERIES, stroke: "var(--color-surface)" }} strokeWidth={2} />
        )}
        {hp && hover != null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + ih} className="stroke-ink-muted/50" strokeWidth={1} />
            <circle cx={x(hover)} cy={y(hp.online)} r={5} style={{ fill: SERIES, stroke: "var(--color-surface)" }} strokeWidth={2} />
          </g>
        )}
      </svg>
      {hp && hover != null && (
        <Tip x={x(hover)} y={y(hp.online)} width={W}>
          <span className="opacity-70">{clock(hp.at)}</span> · <b>{nf.format(hp.online)}</b> connectés
        </Tip>
      )}
    </div>
  )
}

// ----------------------------------------------------------------- columns

/**
 * Vertical columns — the hours of a day, the last days. `highlight` keeps the
 * day the page is about at full strength and lightens the others: one hue, two
 * strengths — an emphasis, not a second series.
 */
export function Columns({
  values,
  labels,
  tipLabels,
  unit,
  label,
  highlight,
  onPick,
  height = 190,
  every = 1,
}: {
  values: number[]
  labels: string[]
  tipLabels?: string[]
  unit: string
  label: string
  highlight?: number
  onPick?: (i: number) => void
  height?: number
  every?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  const W = useWidth(ref)
  const H = height
  const pad = { l: 44, r: 6, t: 14, b: 28 }
  const iw = W - pad.l - pad.r
  const ih = H - pad.t - pad.b
  const { max, ticks } = useMemo(() => niceScale(Math.max(1, ...values)), [values])
  const slot = iw / Math.max(1, values.length)
  const bw = Math.max(2, slot - 2) // the 2px gap between columns
  const y = (v: number) => pad.t + ih - (v / max) * ih

  return (
    <div ref={ref} className="relative" onPointerLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" style={{ height: H }} role="img" aria-label={label}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="stroke-border" strokeWidth={1} />
            <text x={pad.l - 6} y={y(t) + 3.5} textAnchor="end" className="fill-ink-muted text-[calc(8px*var(--ts))]">
              {nf.format(t)}
            </text>
          </g>
        ))}
        {values.map((v, i) => {
          const x0 = pad.l + i * slot + (slot - bw) / 2
          const h = Math.max(v > 0 ? 2 : 0, (v / max) * ih)
          const strong = highlight == null || highlight === i
          return (
            <g key={i}>
              {/* The hit target is the whole column, not the bar. */}
              <rect
                x={pad.l + i * slot}
                y={pad.t}
                width={slot}
                height={ih}
                fill="transparent"
                onPointerEnter={() => setHover(i)}
                onClick={onPick ? () => onPick(i) : undefined}
                className={onPick ? "cursor-pointer" : undefined}
              />
              <path d={roundedTop(x0, pad.t + ih - h, bw, h, Math.min(4, bw / 2))} style={{ fill: SERIES, opacity: strong ? 1 : 0.35 }} className="pointer-events-none" />
              {i % every === 0 && (
                <text x={pad.l + i * slot + slot / 2} y={H - 8} textAnchor="middle" className="pointer-events-none fill-ink-muted text-[calc(8px*var(--ts))]">
                  {labels[i]}
                </text>
              )}
            </g>
          )
        })}
        {hover != null && <rect x={pad.l + hover * slot} y={pad.t} width={slot} height={ih} className="pointer-events-none fill-ink/[0.04]" />}
      </svg>
      {hover != null && (
        <Tip x={pad.l + hover * slot + slot / 2} y={y(values[hover])} width={W}>
          <span className="opacity-70">{tipLabels?.[hover] ?? labels[hover]}</span> · <b>{nf.format(values[hover])}</b> {unit}
        </Tip>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- bar list

/** Label, printed value, and a thin bar for the share — breakdowns and rankings. */
export function BarList({
  rows,
  unit,
  onPick,
  limit,
  empty,
}: {
  rows: { key: string; label: string; sub?: string; value: number }[]
  unit: string
  onPick?: (key: string) => void
  limit?: number
  empty?: ReactNode
}) {
  const shown = limit ? rows.slice(0, limit) : rows
  const max = Math.max(1, ...shown.map((r) => r.value))
  if (!shown.length) return <>{empty}</>
  return (
    <ul className="flex flex-col gap-2">
      {shown.map((r) => {
        const body = (
          <>
            <div className="flex items-baseline gap-2">
              <span dir="auto" className="min-w-0 flex-1 truncate text-left text-[calc(13px*var(--ts))] font-medium text-ink">
                {r.label}
              </span>
              <span className="shrink-0 font-display text-[calc(14px*var(--ts))] font-bold tabular-nums text-ink">{nf.format(r.value)}</span>
              <span className="shrink-0 text-[calc(11px*var(--ts))] text-ink-muted">{unit}</span>
            </div>
            {r.sub && (
              <span dir="auto" className="block truncate text-left text-[calc(11px*var(--ts))] text-ink-muted">
                {r.sub}
              </span>
            )}
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-neutral-100">
              <div className="h-full rounded-full" style={{ width: `${(r.value / max) * 100}%`, background: SERIES }} />
            </div>
          </>
        )
        return (
          <li key={r.key}>
            {onPick ? (
              <button type="button" onClick={() => onPick(r.key)} className="block min-h-[44px] w-full rounded-md px-2 py-1.5 text-start transition hover:bg-brand-50">
                {body}
              </button>
            ) : (
              <div className="px-2 py-1.5">{body}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

// --------------------------------------------------------------- sparkline

/** The hero card's line — the last hour, no axis, no hover. */
export function Sparkline({ values, className }: { values: number[]; className?: string }) {
  const W = 120
  const H = 34
  const max = Math.max(1, ...values)
  const min = Math.min(...values, max)
  const span = max - min || 1
  const d = values
    .map((v, i) => `${i ? "L" : "M"}${((i / Math.max(1, values.length - 1)) * W).toFixed(1)},${(H - 3 - ((v - min) / span) * (H - 6)).toFixed(1)}`)
    .join("")
  return (
    // Stretched to its box; the stroke keeps its 2px however wide the box is.
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={cn("block h-9 w-32", className)} aria-hidden>
      <path d={d} fill="none" style={{ stroke: SERIES }} strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// ------------------------------------------------------------------ helpers

function niceScale(maxValue: number): { max: number; ticks: number[] } {
  const raw = maxValue / 3
  const mag = Math.pow(10, Math.floor(Math.log10(raw)))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
  const max = Math.ceil(maxValue / step) * step
  const ticks: number[] = []
  for (let t = 0; t <= max + 1e-9; t += step) ticks.push(Math.round(t))
  return { max, ticks }
}

/** A column with rounded TOP corners only — its foot stays square on the baseline. */
function roundedTop(x: number, y: number, w: number, h: number, r: number): string {
  if (h <= 0) return ""
  const rr = Math.min(r, h)
  return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`
}

export function clock(ms: number): string {
  const d = new Date(ms)
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
}
