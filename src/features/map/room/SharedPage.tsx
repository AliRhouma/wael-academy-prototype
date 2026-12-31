import { useRef, useState, type PointerEvent } from "react"
import type { RoomDoc } from "./roomDocs"
import type { Stroke } from "./roomStore"

const line = (pts: [number, number][]) => (pts.length === 1 ? `M${pts[0]}l.1 0` : `M${pts.map((p) => p.join(" ")).join("L")}`)

/**
 * One page of the shared document with everyone's ink over it. The ink lives on the page's own 1000 × 1414 sheet:
 * `getScreenCTM` turns a finger into sheet units whatever the phone frame's scale or rotation.
 */
export function SharedPage({ page, strokes, pen, onDraw, pointer }: { page: RoomDoc["pages"][number]; strokes: Stroke[]; pen: string | null; onDraw: (pts: [number, number][]) => void; pointer: { x: number; y: number; name: string; ink: string } | null }) {
  const svg = useRef<SVGSVGElement>(null)
  const [live, setLive] = useState<[number, number][] | null>(null)

  const at = (e: PointerEvent): [number, number] => {
    const m = svg.current!.getScreenCTM()!.inverse()
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m)
    return [Math.round(p.x), Math.round(p.y)]
  }
  const end = () => {
    if (live) onDraw(live)
    setLive(null)
  }

  return (
    <div className="room-page">
      {"src" in page ? <img src={page.src} alt="" draggable={false} /> : page.node}
      <svg
        ref={svg}
        viewBox="0 0 1000 1414"
        className="room-ink"
        style={{ touchAction: pen ? "none" : "auto", pointerEvents: pen ? "auto" : "none", cursor: pen ? "crosshair" : undefined }}
        onPointerDown={(e) => {
          if (!pen || !e.isPrimary) return
          e.currentTarget.setPointerCapture(e.pointerId)
          setLive([at(e)])
        }}
        onPointerMove={(e) => {
          if (!live || !e.isPrimary) return
          const p = at(e)
          const q = live[live.length - 1]
          if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 3) setLive([...live, p])
        }}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <g fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
          {strokes.map((s, i) => (
            <path key={i} d={line(s.pts)} stroke={s.ink} />
          ))}
          {live && pen && <path d={line(live)} stroke={pen} />}
        </g>
      </svg>
      {pointer && (
        <span className="pointer-events-none absolute z-10" style={{ left: `${pointer.x / 10}%`, top: `${pointer.y / 14.14}%` }}>
          <svg viewBox="0 0 20 22" className="size-5 drop-shadow" aria-hidden>
            <path d="M2 2l15 8-7 2-3 7z" fill={pointer.ink} stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
          <span dir="rtl" className="ml-3 block w-max rounded-full px-2 py-0.5 text-[calc(6.6px*var(--ts))] font-black text-white" style={{ background: pointer.ink }}>
            {pointer.name}
          </span>
        </span>
      )}
    </div>
  )
}
