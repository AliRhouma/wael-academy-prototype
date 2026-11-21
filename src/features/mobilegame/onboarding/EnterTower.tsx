import { useEffect, useRef, useState } from "react"
import { LockOpen } from "lucide-react"
import { cn } from "@/lib/utils"
import { sfx } from "@/features/student-v2/sound"
import { towerArt, towerInside } from "./art3d"
import "./enter.css"

/**
 * 3/3 — the tower opens and you walk in. Two beats over the whole stage:
 *  1. UNLOCK (≈1.1 s): the padlock bursts open in lime over the tower — now in
 *     its restored look — with a flash and the `unlock` cue;
 *  2. WALK IN: the Scenario video (the camera flies through its door into the
 *     hall the result then sits in — its last frame IS that hall, so the cut is
 *     seamless), or, for a tower without one yet, a code zoom into the door.
 * « تخطّى » skips; reduced motion goes straight to the hall with a crossfade.
 */
export function EnterTower({
  towerKey,
  label,
  onDone,
  intro = "unlock",
}: {
  towerKey: string
  label: string
  onDone: () => void
  /** « unlock » (the first launch's 3/3) plays the padlock beat first; « none » walks straight in (an open tower, from the town). */
  intro?: "unlock" | "none"
}) {
  const { door, video } = towerInside(towerKey)
  const restored = towerArt(towerKey)
  const [phase, setPhase] = useState<"unlock" | "walk">(intro === "unlock" ? "unlock" : "walk")
  const done = useRef(false)
  const finish = () => {
    if (done.current) return
    done.current = true
    onDone()
  }

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = window.setTimeout(finish, 500)
      return () => window.clearTimeout(t)
    }
    if (intro !== "unlock") {
      sfx("open")
      return
    }
    sfx("unlock")
    const t = window.setTimeout(() => setPhase("walk"), 1150)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // no video for this tower: the code zoom plays, then we're in
  useEffect(() => {
    if (phase !== "walk" || video) return
    const t = window.setTimeout(finish, 1500)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, video])

  return (
    <div role="dialog" aria-label={`دخول لبرج ${label}`} className="enter-tower absolute inset-0 z-[60] overflow-hidden bg-v2-deep">
      {/* the tower, restored — the video's first frame when there is one, else its art on the flow's sky */}
      {(phase === "unlock" || !video) && (
        <div className={cn("absolute inset-0", phase === "walk" && "enter-zoom")}>
          {door ? (
            <img src={door} alt="" className="h-full w-full select-none object-cover" draggable={false} />
          ) : (
            <div className="absolute inset-0 bg-v2-chapter">
              <img src={restored} alt="" className="absolute bottom-[-8%] left-1/2 h-[118%] -translate-x-1/2 select-none" draggable={false} />
            </div>
          )}
        </div>
      )}
      {phase === "walk" && video && (
        <video src={video} autoPlay muted playsInline onEnded={finish} onError={finish} className="enter-video absolute inset-0 h-full w-full object-cover" />
      )}

      {phase === "unlock" && (
        <>
          <span aria-hidden className="enter-flash absolute inset-0 bg-white" />
          <div className="absolute inset-x-0 top-[18%] flex flex-col items-center gap-2">
            <span className="enter-unlock grid size-16 place-items-center rounded-full border-[3px] border-[#5bcd3f] bg-v2-cta text-v2-on-cta shadow-[0_10px_30px_rgb(138_255_107/.55)]">
              <LockOpen className="size-8" strokeWidth={2.6} />
            </span>
            <span className="enter-title rounded-full bg-[#0b2d3a]/85 px-4 py-1.5 text-[calc(10px*var(--ts))] font-black text-white">
              برج {label} تحلّ!
            </span>
          </div>
        </>
      )}

      <button
        type="button"
        onClick={finish}
        data-uisfx="skip-next"
        className="absolute end-[calc(var(--gs-right,0px)+12px)] top-[calc(var(--gs-top,0px)+10px)] rounded-full bg-black/35 px-3 py-1.5 text-[calc(8px*var(--ts))] font-bold text-white/90 backdrop-blur"
      >
        تخطّى
      </button>
    </div>
  )
}
