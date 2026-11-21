import { useEffect, useRef, useState } from "react"
import { sfx } from "@/features/student-v2/sound"

const clouds = import.meta.glob("/src/assets/clouds/*.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>
const CLOUD = [1, 2, 3].map((n) => clouds[`/src/assets/clouds/cloud_${n}.webp`]).filter(Boolean)

/**
 * The way into a tower: clouds close over the town, and part again on the
 * inside of the tower (Scenario clouds, the town's style).
 *
 *  1. CLOSING (≈750 ms): big clouds roll in from every edge and pile up in the
 *     middle until the town is gone (a soft cream veil fills the gaps);
 *  2. `onCovered` — the page swaps what's behind (the town → the tower's hall);
 *  3. OPENING (≈850 ms): the clouds drift apart outward, revealing the inside;
 *  4. `onDone` — the gate unmounts.
 * Reduced motion: a quick crossfade. Pointer events are blocked while it plays.
 */
const PUFFS: { cloud: number; at: [number, number]; from: [number, number]; w: number; flip?: boolean }[] = [
  // where each cloud ends when the gate is shut (centre, % of the stage), where it comes from (offset, %), its width (%)
  { cloud: 0, at: [18, 22], from: [-70, -40], w: 62 },
  { cloud: 1, at: [78, 18], from: [70, -45], w: 60, flip: true },
  { cloud: 2, at: [50, 50], from: [0, 80], w: 74 },
  { cloud: 1, at: [16, 76], from: [-75, 45], w: 64 },
  { cloud: 0, at: [84, 78], from: [75, 45], w: 62, flip: true },
  { cloud: 2, at: [50, 12], from: [0, -80], w: 70, flip: true },
  { cloud: 0, at: [50, 88], from: [0, 80], w: 72 },
]

export function CloudGate({ onCovered, onDone }: { onCovered: () => void; onDone: () => void }) {
  const [phase, setPhase] = useState<"closing" | "opening">("closing")
  const cb = useRef({ onCovered, onDone })
  cb.current = { onCovered, onDone }

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    sfx("open")
    const t1 = window.setTimeout(
      () => {
        cb.current.onCovered()
        setPhase("opening")
      },
      reduce ? 150 : 820,
    )
    const t2 = window.setTimeout(() => cb.current.onDone(), reduce ? 400 : 1800)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [])

  return (
    <div aria-hidden className={`cloud-gate is-${phase} absolute inset-0 z-[80] overflow-hidden`}>
      <span className="cloud-veil absolute inset-0" />
      {CLOUD.length > 0 &&
        PUFFS.map((p, i) => (
          <img
            key={i}
            src={CLOUD[p.cloud % CLOUD.length]}
            alt=""
            draggable={false}
            className="cloud-puff absolute max-w-none select-none"
            style={
              {
                left: `${p.at[0]}%`,
                top: `${p.at[1]}%`,
                width: `${p.w}%`,
                "--fx": `${p.from[0]}%`,
                "--fy": `${p.from[1]}%`,
                "--flip": p.flip ? -1 : 1,
                animationDelay: `${(i % 4) * 40}ms`,
              } as React.CSSProperties
            }
          />
        ))}
    </div>
  )
}
