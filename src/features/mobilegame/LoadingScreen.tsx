import { useEffect, useRef, useState, type CSSProperties } from "react"
import { useNavigate } from "react-router-dom"
import { cn } from "@/lib/utils"
import { mountSound, sfx } from "@/features/student-v2/sound"
import { GameLogo } from "@/features/game/shared/parts"
import keyArt from "@/assets/splash/loading_keyart.webp"
import { STAGES, groupOf, groupsOfStage, stageOf, useOnboarding, yearById, type LevelGroup, type Stage } from "./onboarding/flow"
import { levelArt, sectionArt } from "./onboarding/art3d"
import "./loading.css"

/**
 * A level / section tile on the white panel, in the play skin's grammar: white with a 2 px navy line
 * and a 3 px lip that collapses under the finger; the picked one turns lime with its darker lime lip.
 * Colours are the light theme's as literals (navy #172e5b, line 15 %, lime #8aff6b / edge #5bcd3f) —
 * the panel sits on painted art that never flips to dark.
 */
const levelTile = (on: boolean) =>
  cn(
    "relative flex items-center justify-center border-2 text-[#172e5b] transition-[translate,box-shadow,background-color,border-color] duration-200 ease-[cubic-bezier(.34,1.56,.64,1)] active:translate-y-[3px] active:shadow-none active:duration-75",
    "focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#0491a5]",
    on
      ? "border-[#5bcd3f] bg-[#8aff6b] shadow-[0_4px_0_#5bcd3f]"
      : "border-[#172e5b]/20 bg-white shadow-[0_3px_0_rgb(23_46_91/.22)] hover:border-[#0491a5]",
  )

/**
 * The game's very first screen — a loading screen, like a store game's: the
 * key art (وائل waving beside his floating town, Scenario), the logo in the
 * sky, a loading bar with a line under it at the bottom.
 *
 * Before anything else is shown, the bar makes room for ONE question — « في
 * أنا سنة تقرا؟ » — a three-way switch (ابتدائي · إعدادي · ثانوي, ثانوي
 * first) over that stage's level tiles (1ère → 6ème primaire, 7ème → 9ème,
 * أولى → باك), the sections opening in place. The answer decides which towers the town is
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
  const [open, setOpen] = useState<LevelGroup | null>(() => groupOf(yearById(yearId)))
  // the stage switch opens on the lycée (most of Wael Academy's students), or on the picked year's stage
  const [stage, setStage] = useState<Stage>(() => stageOf(yearById(yearId)?.cycle))
  const groups = groupsOfStage(stage)
  const timer = useRef(0)
  useEffect(() => mountSound(), [])
  useEffect(() => () => clearTimeout(timer.current), [])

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
    sfx("select")
    clearTimeout(timer.current)
    // the lime lands, then the bar takes over again
    timer.current = window.setTimeout(() => setPhase("build"), 450)
  }
  function pickStage(st: Stage) {
    if (st === stage) return
    setStage(st) // its cue rides on the button (data-uisfx)
    // the opened level stays only if it belongs to the new stage
    setOpen((o) => (o && stageOf(o.cycle) === st ? o : null))
  }
  function pickGroup(g: LevelGroup) {
    setOpen(g)
    if (g.years.length === 1) pickYear(g.years[0].id)
    else sfx("expand")
  }

  const chosen = yearById(yearId)
  const line = phase === "load" ? "مرحبا بيك في Wael Academy!" : phase === "build" ? "نبنيو مدينتك… كل برج مادّة من برنامجك" : ""

  return (
    <div className="ld relative h-full w-full overflow-clip bg-v2-deep text-white" dir="rtl" lang="ar">
      {/* the key art, full bleed, drifting very slowly */}
      <img src={keyArt} alt="وائل يسلّم عليك قدّام مدينته العايمة وأبراجها" className="ld-art absolute inset-0 h-full w-full select-none object-cover" draggable={false} />
      {/* the bottom grows darker so the bar and the question read over the art */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[58%] bg-[linear-gradient(to_top,rgb(4_30_36/.92),rgb(4_30_36/.55)_45%,transparent)]" />
      {/* #041e24 = the deep teal darkened (no token is that dark) — a scrim over painted art */}

      {/* the logo in the sunlit sky, top END corner (the art keeps its towers in the middle): ink on the light */}
      <div className="absolute end-[calc(var(--gs-left)+3%)] top-[calc(var(--gs-top)+12px)]">
        <GameLogo className="ld-logo h-[calc(60px*var(--ts))] w-[calc(110px*var(--ts))] drop-shadow-[0_0_14px_rgb(255_255_255/.9)]" />
      </div>

      <div className="absolute inset-x-0 bottom-[calc(var(--gs-bottom)+10px)] flex flex-col items-center px-[calc(var(--gs-left)+16px)]">
        {/* the question, before anything else */}
        {phase === "pick" && (
          <section
            aria-labelledby="ld-q"
            className="ld-pick mb-3 w-[min(640px,100%)] rounded-[24px] border-2 border-[#172e5b] bg-white p-3 text-[#172e5b] shadow-[0_5px_0_#172e5b]"
            // the play skin's panel on painted art: white, a flat 2 px navy outline (#172e5b = light-theme ink as a
            // literal — the key art doesn't flip in dark mode, so neither does its panel) and a solid navy base
          >
            <div className="mb-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
              <h1 id="ld-q" className="text-center text-[calc(12px*var(--ts))] font-black text-[#172e5b]">
                قبل ما نبداو: في أنا سنة تقرا؟
              </h1>
              {/* the stage switch — quiet navy, so the lime stays for the level picked */}
              <div role="radiogroup" aria-label="المرحلة" className="flex rounded-full border-2 border-[#172e5b]/15 bg-[#172e5b]/[.05] p-0.5">
                {STAGES.map((st) => {
                  const on = st.key === stage
                  return (
                    <button
                      key={st.key}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      data-uisfx="toggle-on"
                      onClick={() => pickStage(st.key)}
                      className={cn(
                        "min-h-9 rounded-full px-3.5 text-[calc(8px*var(--ts))] font-extrabold transition-colors duration-150",
                        "focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#0491a5]",
                        on ? "bg-[#172e5b] text-white shadow-[0_2px_0_rgb(0_0_0/.25)]" : "text-[#586989] hover:text-[#172e5b]",
                      )}
                    >
                      {st.label}
                    </button>
                  )
                })}
              </div>
            </div>
            <div
              key={stage}
              role="radiogroup"
              aria-label="المستوى"
              className="grid gap-2"
              style={{ gridTemplateColumns: `repeat(${groups.length}, minmax(0, 1fr))` }}
            >
              {groups.map((g, i) => {
                const on = open?.level === g.level
                const art = levelArt(g.mark)
                const many = groups.length > 4 // six primary tiles: the number sits above the word
                return (
                  <button
                    key={g.level}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => pickGroup(g)}
                    style={{ "--i": i } as CSSProperties}
                    className={cn(levelTile(on), "ld-tile group min-h-[64px] gap-1.5 rounded-2xl px-1.5 py-1.5", many ? "flex-col" : "flex-row")}
                  >
                    {art ? (
                      <img src={art} alt="" aria-hidden draggable={false} className="size-12 shrink-0 select-none object-contain" />
                    ) : (
                      // no 3D icon for this level yet: its number on a teal chip (#0491a5 = the light theme's teal)
                      <bdi
                        dir="ltr"
                        className={cn(
                          "grid shrink-0 place-items-center rounded-xl font-black leading-none",
                          many ? "size-8 text-[calc(10px*var(--ts))]" : "size-11 text-[calc(13px*var(--ts))]",
                          on ? "bg-white/60 text-[#172e5b]" : "bg-[#0491a5]/12 text-[#0491a5]",
                        )}
                      >
                        {g.num}
                      </bdi>
                    )}
                    <span className={cn("flex flex-col leading-tight", many ? "items-center" : "items-start")}>
                      <span className="text-[calc(9.5px*var(--ts))] font-black">{g.short}</span>
                      <span className={cn("text-[calc(6.8px*var(--ts))] font-bold", on ? "text-[#172e5b]/80" : "text-[#586989]")}>
                        {g.cycle === "primaire" ? "ابتدائي" : g.cycle === "college" ? "أساسي" : g.years.length === 1 ? "جذع مشترك" : `${g.years.length} شعب`}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
            {open && open.years.length > 1 && (
              <div key={open.level} role="radiogroup" aria-label="الشعبة" className="mt-2 flex flex-wrap justify-center gap-1.5 motion-safe:animate-[game-rise_240ms_ease-out_both]">
                {open.years.map((y) => {
                  const on = chosen?.id === y.id
                  const art = sectionArt(y.section)
                  return (
                    <button
                      key={y.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => pickYear(y.id)}
                      className={cn(levelTile(on), "min-h-10 flex-row gap-1 rounded-full ps-1 pe-3 text-[calc(8px*var(--ts))] font-bold")}
                    >
                      {art && <img src={art} alt="" aria-hidden draggable={false} className="size-8 select-none object-contain" />}
                      {y.section}
                    </button>
                  )
                })}
              </div>
            )}
          </section>
        )}

        {/* the loading bar and its line */}
        <div className={cn("flex w-[min(520px,100%)] flex-col items-center transition-opacity duration-300", phase === "pick" && "opacity-40")}>
          <p className="ld-word mb-1 text-[calc(9px*var(--ts))] font-black tracking-wide text-white [text-shadow:0_2px_0_rgb(4_30_36/.8)]">
            {phase === "pick" ? "نستنّاو جوابك…" : "جاري التحميل…"}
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
    </div>
  )
}
