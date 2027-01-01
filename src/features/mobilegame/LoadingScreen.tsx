import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { mountSound } from "@/features/student-v2/sound"
import { GameLogo } from "@/features/game/shared/parts"
import keyArt from "@/assets/splash/loading_keyart.webp"
import { useOnboarding } from "./onboarding/flow"
import { SpaceGate, preloadSpace } from "./SpaceGate"
import "./loading.css"

/**
 * The game's very first screen — a loading screen, like a store game's: the
 * key art (وائل waving beside his town in its forest clearing, Scenario), the logo in the
 * sky, a loading bar with a line under it at the bottom.
 *
 * Before anything else is shown, the bar makes room for ONE question — « في
 * أنا سنة تقرا؟ » — asked as a flight through space (`SpaceGate`): a galaxy (إعدادي · ثانوي), one of its
 * planets (the level), then the section. The answer decides which towers the town is
 * built with, so the bar then finishes « نبنيو مدينتك… » and the guided tour
 * of THAT town starts (`/mobilegame/visite`).
 *
 * A returning guest who already picked skips the question. Under reduced
 * motion the bar fills at once.
 */

type Phase = "load" | "pick" | "build"

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

export default function LoadingScreen() {
  const navigate = useNavigate()
  const yearId = useOnboarding((s) => s.yearId)
  const setYear = useOnboarding((s) => s.setYear)
  const [phase, setPhase] = useState<Phase>("load")
  const [progress, setProgress] = useState(0)
  useEffect(() => mountSound(), [])
  useEffect(preloadSpace, [])

  /* the bar: 0 → 70 % while « loading », then it waits for the level; 70 → 100 % while the town is built */
  useEffect(() => {
    if (phase === "pick") return
    const from = phase === "load" ? 0 : 70
    const to = phase === "load" ? 70 : 100
    const ms = reducedMotion() ? 0 : phase === "load" ? 1600 : 1100
    const t0 = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const t = ms ? Math.min(1, (now - t0) / ms) : 1
      setProgress(from + (to - from) * (1 - Math.pow(1 - t, 2)))
      if (t < 1) raf = requestAnimationFrame(tick)
      else if (phase === "load") setPhase(yearId ? "build" : "pick")
      else navigate("/mobilegame/visite", { viewTransition: true })
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  function pickYear(id: string) {
    setYear(id)
    setPhase("build")
  }

  const line = phase === "load" ? "مرحبا بيك في Wael Academy!" : phase === "build" ? "نبنيو مدينتك… كل برج مادّة من برنامجك" : ""

  return (
    <div className="ld relative h-full w-full overflow-clip bg-v2-deep text-white" dir="rtl" lang="ar">
      {/* the key art, full bleed, drifting very slowly */}
      <img src={keyArt} alt="وائل يسلّم عليك قدّام مدينته وأبراجها، والغابة دايرة بيها" className="ld-art absolute inset-0 h-full w-full select-none object-cover" draggable={false} />
      {/* the bottom grows darker so the bar and the question read over the art */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[58%] bg-[linear-gradient(to_top,rgb(4_30_36/.92),rgb(4_30_36/.55)_45%,transparent)]" />
      {/* #041e24 = the deep teal darkened (no token is that dark) — a scrim over painted art */}

      {/* the logo in the sunlit sky, top END corner (the art keeps its towers in the middle): ink on the light */}
      <div className="absolute end-[calc(var(--gs-left)+3%)] top-[calc(var(--gs-top)+12px)]">
        <GameLogo className="ld-logo h-[calc(60px*var(--ts))] w-[calc(110px*var(--ts))] drop-shadow-[0_0_14px_rgb(255_255_255/.9)]" />
      </div>

      <div className="absolute inset-x-0 bottom-[calc(var(--gs-bottom)+10px)] flex flex-col items-center px-[calc(var(--gs-left)+16px)]">
        {/* the loading bar and its line */}
        <div className="flex w-[min(520px,100%)] flex-col items-center">
          <p className="ld-word mb-1 text-[calc(9px*var(--ts))] font-black tracking-wide text-white [text-shadow:0_2px_0_rgb(4_30_36/.8)]">
            جاري التحميل…
          </p>
          <div
            role="progressbar"
            aria-label="التحميل"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            className="relative h-4 w-full overflow-hidden rounded-full border-2 border-[#172e5b] bg-[#0b2d3a]/80 shadow-[0_3px_0_rgb(0_0_0/.3)]"
          >
            <div
              className="ld-fill h-full rounded-full bg-v2-cta"
              style={{ width: `${progress}%`, boxShadow: "inset 0 -3px 0 #5bcd3f" }}
              // #5bcd3f — the lime's own edge (play skin), read as a literal outside its scope
            />
          </div>
          <p className="mt-1.5 min-h-[1.4em] text-center text-[calc(8.4px*var(--ts))] font-bold text-white/85">
            {line.includes("Wael Academy") ? (
              <>
                مرحبا بيك في <bdi dir="ltr">Wael Academy</bdi>!
              </>
            ) : (
              line
            )}
          </p>
        </div>
      </div>

      {/* the question, before anything else: galaxies, planets, sections */}
      {phase === "pick" && <SpaceGate onPick={pickYear} />}
    </div>
  )
}
