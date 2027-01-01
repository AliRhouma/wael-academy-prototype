import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react"
import { ChevronLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { sfx } from "@/features/student-v2/sound"
import { WaelDialogue } from "@/features/map/towerDoors"
import wael from "@/assets/characters/web/wael_wave.webp"
import bg from "@/assets/space/bg.webp"
import galaxyCollege from "@/assets/space/galaxy_college.webp"
import galaxyLycee from "@/assets/space/galaxy_lycee.webp"
import { STAGES, groupsOfStage, type LevelGroup, type Stage } from "./onboarding/flow"
import { sectionArt } from "./onboarding/art3d"
import "./space.css"

const planets = import.meta.glob<string>("@/assets/space/planet_*.webp", { eager: true, import: "default" })
const planetArt = (mark: string) => planets[`/src/assets/space/planet_${mark}.webp`]
const GALAXY: Record<Stage, string> = { college: galaxyCollege, lycee: galaxyLycee }

/** Called while the loading bar fills, so no planet pops in mid-flight. */
export const preloadSpace = () => [bg, galaxyCollege, galaxyLycee, wael, ...Object.values(planets)].forEach((src) => (new Image().src = src))

type View = { at: "galaxies" } | { at: "planets"; stage: Stage } | { at: "planet"; stage: Stage; group: LevelGroup }
type Move = "first" | "in" | "back"
type Point = { x: number; y: number }
const MIDDLE: Point = { x: 50, y: 50 }
const DEPTH = { galaxies: 0, planets: 1, planet: 2 } as const

/** The name under a galaxy or a planet: the game's cream sign. */
const Sign = ({ children, big }: { children: ReactNode; big?: boolean }) => (
  <span
    className={cn(
      "relative rounded-[12px] border-2 border-[#172e5b] bg-[linear-gradient(#fffaf0,#f1e4c8)] text-center font-black leading-none text-[#172e5b] shadow-[inset_0_2px_0_rgb(255_255_255/.9)]",
      big ? "px-5 py-2.5 text-[calc(11.5px*var(--ts))]" : "px-4 py-2 text-[calc(10px*var(--ts))]",
    )}
  >
    {children}
  </span>
)

/** What you tap in space: no frame, the art itself answers the finger. */
const spaceBtn =
  "group relative flex flex-col items-center rounded-[28px] transition-transform duration-150 active:scale-95 focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-[#8cc63f]"

const Title = ({ children }: { children: ReactNode }) => (
  <h1 className="absolute inset-x-0 top-[calc(var(--gs-top)+14px)] px-20 text-center text-[calc(13px*var(--ts))] font-black leading-tight text-white [paint-order:stroke_fill] [-webkit-text-stroke:4px_#172e5b]">{children}</h1>
)

/**
 * « في أنا سنة تقرا؟ » asked as a flight: two galaxies (إعدادي · ثانوي) → the galaxy's planets, one per level →
 * the planet and its sections → landing, where the student's town is built. A level without sections lands at once.
 */
export function SpaceGate({ onPick }: { onPick: (yearId: string) => void }) {
  const [view, setView] = useState<View>({ at: "galaxies" })
  const [leaving, setLeaving] = useState<View | null>(null)
  const [move, setMove] = useState<Move>("first")
  const [origin, setOrigin] = useState<Point>(MIDDLE)
  const [landing, setLanding] = useState(false)
  // the point each level was entered by, to come back out through it
  const doors = useRef<Point[]>([])
  const stage = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  /** The centre of the tapped art, in % of the screen (a ratio, so the phone frame's scale doesn't matter). */
  const pointOf = (e: MouseEvent<HTMLElement>): Point => {
    const art = (e.currentTarget.querySelector("[data-core]") ?? e.currentTarget).getBoundingClientRect()
    const box = stage.current!.getBoundingClientRect()
    return { x: ((art.left + art.width / 2 - box.left) / box.width) * 100, y: ((art.top + art.height / 2 - box.top) / box.height) * 100 }
  }
  const go = (to: View, how: "in" | "back", at: Point) => {
    clearTimeout(timer.current)
    setOrigin(at)
    setMove(how)
    setLeaving(view)
    setView(to)
    timer.current = window.setTimeout(() => setLeaving(null), 600)
  }
  const dive = (to: View, at: Point) => {
    sfx("forward")
    doors.current.push(at)
    go(to, "in", at)
  }
  const back = () => {
    const at = doors.current.pop() ?? MIDDLE
    go(view.at === "planet" ? { at: "planets", stage: view.stage } : { at: "galaxies" }, "back", at)
  }
  const land = (yearId: string, at: Point) => {
    if (landing) return
    sfx("success")
    clearTimeout(timer.current)
    setLeaving(null)
    setOrigin(at)
    setLanding(true)
    timer.current = window.setTimeout(() => onPick(yearId), window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 160 : 740)
  }

  const draw = (v: View) => {
    if (v.at === "galaxies") return <Galaxies onPick={(s, e) => dive({ at: "planets", stage: s }, pointOf(e))} />
    if (v.at === "planets")
      return (
        <Planets
          stage={v.stage}
          onPick={(g, e) => (g.years.length === 1 ? land(g.years[0].id, pointOf(e)) : dive({ at: "planet", stage: v.stage, group: g }, pointOf(e)))}
        />
      )
    return <PlanetSections group={v.group} onPick={(id, e) => land(id, pointOf(e))} />
  }
  const key = (v: View) => (v.at === "galaxies" ? "g" : v.at === "planets" ? `p-${v.stage}` : `s-${v.group.level}`)
  const style = { "--ox": `${origin.x}%`, "--oy": `${origin.y}%` } as CSSProperties

  return (
    <div ref={stage} className="absolute inset-0 z-10 overflow-hidden bg-[#061a2c] [container-type:size] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-500">
      {/* #061a2c — the sky art's own navy, under it while it loads */}
      <img src={bg} alt="" aria-hidden draggable={false} className="sg-stars absolute inset-0 size-full select-none object-cover" style={{ transform: `scale(${1 + DEPTH[view.at] * 0.14 + (landing ? 0.4 : 0)})` }} />

      {leaving && (
        <div key={`out-${key(leaving)}`} inert className={cn("sg-layer", move === "back" ? "sg-back-out" : "sg-out")} style={style}>
          {draw(leaving)}
        </div>
      )}
      <div key={key(view)} className={cn("sg-layer", landing ? "sg-land" : move === "in" ? "sg-in" : move === "back" && "sg-back-in")} style={style}>
        {draw(view)}
      </div>

      {view.at !== "galaxies" && !landing && (
        <button
          type="button"
          data-uisfx="back"
          aria-label="رجوع"
          onClick={back}
          className="absolute left-[calc(var(--gs-left)+10px)] top-[calc(var(--gs-top)+8px)] grid size-12 place-items-center rounded-[12px] border-2 border-[#172e5b] bg-[linear-gradient(#fffaf0,#f1e4c8)] text-[#172e5b] shadow-[inset_0_2px_0_rgb(255_255_255/.9)] transition-transform active:scale-95 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#8cc63f]"
        >
          <ChevronLeft className="size-6" strokeWidth={3} />
        </button>
      )}
      {landing && <div aria-hidden className="sg-flash absolute inset-0 bg-[#fbf3e4]" />}
    </div>
  )
}

function Galaxies({ onPick }: { onPick: (s: Stage, e: MouseEvent<HTMLElement>) => void }) {
  return (
    <div className="absolute inset-0 flex items-center justify-between ps-[calc(var(--gs-right)+10px)] pe-[calc(var(--gs-left)+10px)]">
      {STAGES.map((s, i) => (
        <button key={s.key} type="button" onClick={(e) => onPick(s.key, e)} className={cn(spaceBtn, "w-[36%]")} style={{ order: i * 2 }}>
          <span data-core className="sg-float block w-full" style={{ "--i": i } as CSSProperties}>
            <img src={GALAXY[s.key]} alt="" draggable={false} className="sg-spin w-full select-none drop-shadow-[0_10px_24px_rgb(0_0_0/.45)]" />
          </span>
          <Sign big>{s.label}</Sign>
        </button>
      ))}
      {/* وائل between the two, asking */}
      <div className="pointer-events-none relative order-1 h-full min-w-0 flex-1">
        <WaelDialogue say="أهلا بيك في الفضاء! في أنا مجرّة تقرا؟" tail="end" className="absolute inset-x-1 top-[calc(var(--gs-top)+20px)]" />
        <img src={wael} alt="وائل يسلّم عليك" draggable={false} className="absolute bottom-0 left-1/2 h-[64%] max-w-none -translate-x-1/2 select-none object-contain drop-shadow-[0_6px_14px_rgb(0_0_0/.45)]" />
      </div>
    </div>
  )
}

function Planets({ stage, onPick }: { stage: Stage; onPick: (g: LevelGroup, e: MouseEvent<HTMLElement>) => void }) {
  const groups = groupsOfStage(stage)
  return (
    <>
      <Title>اختار كوكبك</Title>
      {/* the orbit they all sit on */}
      <svg aria-hidden viewBox="0 0 1000 460" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path d="M-20 200Q500 400 1020 200" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="3" strokeDasharray="3 13" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center gap-1 pb-3 ps-[calc(var(--gs-right)+6px)] pe-[calc(var(--gs-left)+6px)] pt-8">
        {groups.map((g, i) => {
          // along the orbit: the middle ones hang lower
          const mid = (groups.length - 1) / 2
          const dip = 1 - Math.pow((i - mid) / (mid || 1), 2)
          return (
            <button key={g.level} type="button" onClick={(e) => onPick(g, e)} className={cn(spaceBtn, "w-[25%] max-w-[240px]")} style={{ translate: `0 ${dip * 22 - 10}px` }}>
              <span data-core className="sg-float block w-full" style={{ "--i": i } as CSSProperties}>
                <img src={planetArt(g.mark)} alt="" draggable={false} className="w-full scale-[1.2] select-none drop-shadow-[0_10px_18px_rgb(0_0_0/.45)]" />
              </span>
              <span className="-mt-[2%]">
                <Sign>{g.short}</Sign>
              </span>
            </button>
          )
        })}
      </div>
    </>
  )
}

/** The level's sections are the planet's moons: half on each side, curving round it, their name beside them. */
function PlanetSections({ group, onPick }: { group: LevelGroup; onPick: (yearId: string, e: MouseEvent<HTMLElement>) => void }) {
  const half = Math.ceil(group.years.length / 2)
  const sides = [group.years.slice(0, half), group.years.slice(half)]
  return (
    <>
      <Title>اختار شعبتك</Title>
      <svg aria-hidden viewBox="0 0 1000 460" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <ellipse cx="500" cy="256" rx="262" ry="186" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="3" strokeDasharray="3 13" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="absolute inset-0 flex items-stretch justify-center pb-[calc(var(--gs-bottom)+2px)] pe-[calc(var(--gs-left)+6px)] ps-[calc(var(--gs-right)+6px)] pt-[calc(var(--gs-top)+50px)]">
        {sides.map((years, side) => (
          <ul key={side} className="flex min-w-0 flex-1 flex-col justify-around" style={{ order: side * 2 }}>
            {years.map((y, i) => {
              const mid = (years.length - 1) / 2
              // round the planet: the top and bottom moons lean in towards it
              const lean = Math.pow((i - mid) / (mid || 1), 2) * 34
              return (
                <li key={y.id} className={cn("flex", side === 0 ? "justify-end" : "justify-start")} style={{ translate: `${side === 0 ? -lean : lean}px 0` }}>
                  <button type="button" onClick={(e) => onPick(y.id, e)} className={cn(spaceBtn, "items-center gap-0", side === 0 ? "flex-row" : "flex-row-reverse")}>
                    <span className={side === 0 ? "-me-2" : "-ms-2"}>
                      <Sign>{y.section}</Sign>
                    </span>
                    <span
                      data-core
                      className="sg-float sg-moon grid size-[clamp(56px,18cqh,80px)] shrink-0 place-items-center rounded-full"
                      style={{ "--i": i + side * 2 } as CSSProperties}
                    >
                      <img src={sectionArt(y.section)} alt="" draggable={false} className="size-[74%] select-none object-contain" />
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        ))}
        <div className="order-1 flex w-[36%] shrink-0 flex-col items-center justify-center">
          <img src={planetArt(group.mark)} alt="" draggable={false} className="sg-float min-h-0 w-full select-none object-contain drop-shadow-[0_14px_26px_rgb(0_0_0/.5)]" />
          <span className="-mt-[9%]">
            <Sign big>{group.short}</Sign>
          </span>
        </div>
      </div>
    </>
  )
}
