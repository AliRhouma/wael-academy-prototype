import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { Check, ListChecks } from "lucide-react"
import { cn } from "@/lib/utils"
import { sfx } from "@/features/student-v2/sound"
import { Wael3D, type WaelPose } from "@/features/game/shared/Wael3D"
import { gBtn } from "@/features/game/shared/ui"
import { GameBurst } from "@/features/mobilegame/onboarding/parts"
import { WaelDialogue } from "../towerDoors"
import waelCoin from "@/assets/ui/wael_coin.webp"
import starIcon from "@/assets/hud/star.webp"
import cloud1 from "@/assets/clouds/cloud_1.webp"
import cloud2 from "@/assets/clouds/cloud_2.webp"
import cloud3 from "@/assets/clouds/cloud_3.webp"
import { KIND, tasksOf, type Journey, type TaskKind } from "./content"
import { CHEST_COINS, pointsFor } from "./journeyStore"
import { KIND_ART, WALK, bridgeArt, chestArt, chestOpenArt, islandArt, lockArt, trophyArt } from "./art"
import { BackButton, Stars, lime, panel } from "./parts"

/**
 * The road: one floating island per stage, its four plazas are the four tasks, a bridge to the next island.
 * It reads like the language — it starts on the RIGHT and goes LEFT. وائل stands at the task to do; when it is
 * done he WALKS to the next one and the view follows him.
 *
 * Everything is placed in the island art's own units (1200 × 675): the five islands were rendered on the same
 * path, so one set of plaza positions serves them all. `s` turns units into pixels (the stage's height decides).
 */
const ISLAND = { w: 1200, h: 675 }
/** the plazas, in walking order (right → left) */
const PLAZA: [number, number][] = [[958, 321], [717, 387], [490, 307], [243, 354]]
const PATH_IN: [number, number] = [1120, 328]
const PATH_OUT: [number, number] = [80, 350]
const CHEST: [number, number] = [108, 366]
const PAD = 170
const TOP = 34
/** وائل's body, and how fast he goes (units, units/s) */
const BODY = 188
const SPEED = 235

type Pt = [number, number]
const LINES: Record<TaskKind, string> = {
  video: "يالا، نبداو بالفيديو!",
  quiz: "توّا نشوفو شنوّة شدّيت.",
  exercice: "هات نطبّقو بيدينا!",
  defi: "آخر حاجة في المرحلة هذي!",
}
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

export function JourneyPath({
  journey,
  done,
  chests,
  points,
  tour,
  covered,
  onTourEnd,
  onBack,
  onList,
  onOpen,
  onChest,
  onFinish,
}: {
  journey: Journey
  done: Record<string, number>
  chests: number[]
  points: number
  /** The first time: the view flies over the whole road, from the trophy back to the start. */
  tour: boolean
  /** A task is open over the road: nothing moves underneath. */
  covered: boolean
  onTourEnd: () => void
  onBack: () => void
  onList: () => void
  onOpen: (i: number) => void
  onChest: (stage: number) => void
  onFinish: () => void
}) {
  const tasks = useMemo(() => tasksOf(journey), [journey])
  const stages = journey.stages.length
  const world = PAD * 2 + stages * ISLAND.w
  const left = useCallback((stage: number) => PAD + (stages - 1 - stage) * ISLAND.w, [stages])
  const at = useCallback((stage: number, p: Pt): Pt => [left(stage) + p[0], p[1] + TOP], [left])
  const node = useCallback((i: number) => at(Math.floor(i / 4), PLAZA[i % 4]), [at])
  /** where he stands for a task: on its plaza, just before the icon */
  const stand = useCallback((i: number): Pt => [node(i)[0] + 58, node(i)[1] + 14], [node])

  const count = tasks.filter((t) => done[t.id]).length
  const current = tasks.findIndex((t) => !done[t.id])
  const all = current < 0
  const here = all ? tasks.length - 1 : current

  // ——— the stage: its size, the scroll, وائل
  const box = useRef<HTMLDivElement>(null)
  const sky = useRef<HTMLDivElement>(null)
  const wael = useRef<HTMLDivElement>(null)
  const frames = useRef<(HTMLImageElement | null)[]>([])
  const pos = useRef<Pt>(stand(here))
  const cam = useRef(0)
  const alive = useRef(true)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const s = size.h / 600
  const scale = useRef(s)
  scale.current = s
  const width = useRef(0)
  width.current = size.w

  const [walking, setWalking] = useState(false)
  const [busy, setBusy] = useState(tour)
  const [pose, setPose] = useState<WaelPose>("present")
  const [say, setSay] = useState<string | null>(all ? null : LINES[tasks[here].kind])
  const [won, setWon] = useState<{ i: number; n: number; at: number } | null>(null)
  const [shake, setShake] = useState<number | null>(null)
  const [chestOpen, setChestOpen] = useState<number | null>(null)
  const chestClosed = useRef<(() => void) | null>(null)

  const place = (p: Pt) => {
    pos.current = p
    if (wael.current) wael.current.style.transform = `translate(${p[0] * scale.current}px, ${p[1] * scale.current}px)`
  }
  /** the view a little AHEAD of him: what comes next is always on screen */
  const camFor = (x: number) => {
    const max = world * scale.current - width.current
    return Math.max(0, Math.min(max, (x - 250) * scale.current - width.current / 2))
  }
  const look = (x: number) => {
    cam.current = x
    if (box.current) box.current.scrollLeft = x
  }

  useLayoutEffect(() => {
    alive.current = true
    const el = box.current!
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => {
      alive.current = false
      ro.disconnect()
    }
  }, [])
  // first paint and every rotation: he stays on his spot, the view on him
  useLayoutEffect(() => {
    if (!s) return
    place(pos.current)
    look(touring.current ? 0 : camFor(pos.current[0]))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size])

  const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms))

  /** Along the road, point to point; his legs follow the distance, not the clock. */
  const walk = (route: Pt[]) =>
    new Promise<void>((resolve) => {
      const end = route[route.length - 1]
      if (reduced()) {
        place(end)
        look(camFor(end[0]))
        return resolve()
      }
      const legs = route.slice(1).map((p, i) => Math.hypot(p[0] - route[i][0], p[1] - route[i][1]))
      const total = legs.reduce((a, b) => a + b, 0)
      let gone = 0
      let last = performance.now()
      cam.current = box.current?.scrollLeft ?? 0
      setWalking(true)
      const tick = (now: number) => {
        if (!alive.current) return
        const dt = Math.min(0.05, (now - last) / 1000)
        last = now
        gone = Math.min(total, gone + SPEED * dt)
        let rest = gone
        let k = 0
        while (k < legs.length - 1 && rest > legs[k]) rest -= legs[k++]
        const f = legs[k] ? rest / legs[k] : 1
        const x = route[k][0] + (route[k + 1][0] - route[k][0]) * f
        const y = route[k][1] + (route[k + 1][1] - route[k][1]) * f
        const step = Math.floor(gone / 34) % 4
        frames.current.forEach((im, i) => im && (im.style.opacity = i === step ? "1" : "0"))
        place([x, y])
        look(cam.current + (camFor(x) - cam.current) * Math.min(1, dt * 5))
        if (gone < total) return void requestAnimationFrame(tick)
        setWalking(false)
        resolve()
      }
      requestAnimationFrame(tick)
    })

  /** The view alone, eased: the opening flight, and coming back to him after a look around. */
  const glide = (to: number, ms: number, stop?: () => boolean) =>
    new Promise<void>((resolve) => {
      const from = box.current?.scrollLeft ?? 0
      if (reduced() || Math.abs(to - from) < 2) {
        look(to)
        return resolve()
      }
      const t0 = performance.now()
      const tick = (now: number) => {
        if (!alive.current) return
        const f = stop?.() ? 1 : Math.min(1, (now - t0) / ms)
        look(from + (to - from) * (f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2))
        if (f < 1) return void requestAnimationFrame(tick)
        resolve()
      }
      requestAnimationFrame(tick)
    })

  // ——— the opening flight over the whole road
  const touring = useRef(tour)
  const skip = useRef(false)
  const ready = s > 0
  useEffect(() => {
    if (!touring.current || !ready) return
    let on = true
    void (async () => {
      setSay(null)
      look(0)
      await wait(reduced() ? 200 : 900)
      if (!on) return
      await glide(camFor(pos.current[0]), 3600, () => skip.current)
      if (!on) return
      touring.current = false
      setSay(LINES[tasks[here].kind])
      setBusy(false)
      onTourEnd()
    })()
    return () => {
      on = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])

  // ——— a task was just finished: its points fly, the chest if the island is done, then وائل walks on
  const seen = useRef(count)
  useEffect(() => {
    if (covered || count <= seen.current) return
    const from = tasks.findIndex((_, i) => i >= seen.current)
    seen.current = count
    const stage = Math.floor(from / 4)
    const task = tasks[from]
    void (async () => {
      setBusy(true)
      setSay(null)
      setPose("cheer")
      await glide(camFor(pos.current[0]), 350)
      setWon({ i: from, n: pointsFor(task.kind, done[task.id]), at: Date.now() })
      sfx("reward")
      await wait(1150)
      if (!alive.current) return
      if (from % 4 === 3) {
        const last = stage === stages - 1
        await walk([pos.current, at(stage, [215, 366])])
        setChestOpen(stage)
        onChest(stage)
        sfx(last ? "level-up" : "achievement")
        await new Promise<void>((r) => (chestClosed.current = r))
        if (!alive.current) return
        if (last) return onFinish()
        setPose("present")
        await walk([pos.current, at(stage, PATH_OUT), at(stage + 1, PATH_IN), stand(from + 1)])
        sfx("unlock")
        setSay(`وصلنا للمرحلة ${stage + 2}: ${journey.stages[stage + 1].title}`)
      } else {
        setPose("present")
        await walk([pos.current, [node(from)[0], node(from)[1] + 14], stand(from + 1)])
        sfx("unlock")
        setSay(LINES[tasks[from + 1].kind])
      }
      if (alive.current) setBusy(false)
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [covered, count])

  const tap = (i: number) => {
    if (busy) return
    if (i === current || done[tasks[i].id]) {
      sfx("open")
      return onOpen(i)
    }
    sfx("blocked")
    setShake(i)
    window.setTimeout(() => setShake(null), 340)
    setSay(null)
    window.setTimeout(() => setSay("كل حاجة في وقتها! كمّل المهمة هذي الأولى."), 30)
    void glide(camFor(pos.current[0]), 450)
  }

  const closeChest = () => {
    setChestOpen(null)
    const next = chestClosed.current
    chestClosed.current = null
    next?.()
  }

  const task = all ? null : tasks[current]
  const stageNow = Math.floor(here / 4)
  const px = (n: number) => n * s

  return (
    <div className="absolute inset-0 overflow-hidden bg-[linear-gradient(#5bbfe6,#a9e0f2_48%,#e6f6f3_82%,#fbf3e4)]" onPointerDown={() => (skip.current = true)}>
      {/* #5bbfe6 → #fbf3e4 — the town's sky, down to the cream haze the islands float in */}
      <div ref={sky} aria-hidden className="absolute inset-0 will-change-transform">
        {Array.from({ length: stages * 2 }, (_, i) => (
          <img
            key={i}
            src={[cloud1, cloud2, cloud3][i % 3]}
            alt=""
            draggable={false}
            className="jr-drift absolute max-w-none select-none opacity-80"
            style={{ left: px(i * 420 - 120), top: `${[4, 58, 22, 70][i % 4]}%`, width: px([330, 420, 260][i % 3]), animationDelay: `${-i * 2.3}s` }}
          />
        ))}
      </div>

      {/* the road — swipe it to look ahead or back */}
      <div
        ref={box}
        dir="ltr"
        onScroll={(e) => sky.current && (sky.current.style.transform = `translateX(${-e.currentTarget.scrollLeft * 0.35}px)`)}
        className="absolute inset-0 overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div className="relative h-full overflow-hidden" style={{ width: px(world) }}>
          {/* the bridges, behind the islands' edges */}
          {journey.stages.slice(1).map((_, i) => {
            const [x0, y0] = at(i, PATH_OUT)
            const [x1, y1] = at(i + 1, PATH_IN)
            const w = 196
            return (
              <img
                key={i}
                src={bridgeArt}
                alt=""
                aria-hidden
                draggable={false}
                className="absolute max-w-none select-none"
                style={{ width: px(w), left: px((x0 + x1) / 2 - w / 2), top: px((y0 + y1) / 2 + 2), transform: `translateY(-50%) rotate(${(Math.atan2(y0 - y1, x0 - x1) * 180) / Math.PI}deg)` }}
              />
            )
          })}
          {journey.stages.map((st, i) => {
            const open = i <= stageNow
            const [x, y] = at(i, CHEST)
            const last = i === stages - 1
            const full = st.tasks.every((t) => done[t.id])
            const opened = chests.includes(i)
            return (
              <div key={i}>
                <img
                  src={islandArt(i)}
                  alt=""
                  draggable={false}
                  className="absolute max-w-none select-none transition-[filter] duration-700"
                  style={{ left: px(left(i)), top: px(TOP), width: px(ISLAND.w), height: px(ISLAND.h), filter: open ? undefined : "saturate(.62) brightness(1.04)" }}
                />
                {/* the island's prize, at the end of its road */}
                <button
                  type="button"
                  aria-label={last ? "الكأس" : `صندوق المرحلة ${i + 1}`}
                  onClick={() => {
                    if (busy) return
                    if (full && !opened) {
                      sfx("achievement")
                      onChest(i)
                      setChestOpen(i)
                    } else {
                      sfx("blocked")
                      setSay(null)
                      window.setTimeout(() => setSay(opened ? "الصندوق هذا حلّيتو!" : last ? "الكأس يستنّى فيك في الآخر!" : "يتحلّ كي تكمّل 4 مهام المرحلة."), 30)
                    }
                  }}
                  className="absolute grid place-items-end"
                  style={{ left: px(x - 54), top: px(y - 104), width: px(108), height: px(108) }}
                >
                  <img
                    src={last ? trophyArt : opened ? chestOpenArt : chestArt}
                    alt=""
                    draggable={false}
                    className={cn("size-full select-none object-contain drop-shadow-[0_4px_3px_rgb(23_46_91/.35)]", full && !opened && "jr-hop")}
                  />
                </button>
              </div>
            )
          })}

          {/* the stops */}
          {tasks.map((t, i) => {
            const [x, y] = node(i)
            const stars = done[t.id] ?? 0
            const now = i === current
            const locked = !stars && !now
            return (
              <button
                key={t.id}
                type="button"
                data-node={i}
                onClick={() => tap(i)}
                aria-label={`${KIND[t.kind].ar}: ${t.title}${stars ? " — كمّلتها" : locked ? " — مسكّرة" : " — توّا"}`}
                className={cn("absolute", shake === i && "motion-safe:animate-[game-shake_320ms_ease-in-out]")}
                style={{ left: px(x - 92), top: px(y - 84), width: px(184), height: px(150) }}
              >
                {/* the plaza lights up with its state */}
                <span
                  aria-hidden
                  className={cn("absolute rounded-[50%]", stars ? "bg-[#8aff6b]/55" : now ? "bg-[#ffd84d]/70" : "bg-[#172e5b]/15")}
                  style={{ left: px(26), top: px(46), width: px(132), height: px(76) }}
                />
                {now && !walking && <span aria-hidden className="jr-pulse absolute rounded-[50%] border-[3px] border-[#f5b301]" style={{ left: px(6), top: px(34), width: px(172), height: px(100) }} />}
                <img
                  src={KIND_ART[t.kind]}
                  alt=""
                  draggable={false}
                  className={cn("absolute select-none drop-shadow-[0_5px_3px_rgb(23_46_91/.35)]", now && !busy && "jr-hop", locked && "opacity-90 grayscale-[.7]")}
                  style={{ left: px(now ? 14 : 44), top: px(now ? -6 : 0), width: px(now ? 104 : 96) }}
                />
                {locked && <img src={lockArt} alt="" draggable={false} className="absolute select-none" style={{ left: px(98), top: px(50), width: px(50) }} />}
                {stars > 0 && (
                  <>
                    <span className="absolute grid place-items-center rounded-full border-2 border-[#172e5b] bg-[#8aff6b] text-[#172e5b]" style={{ left: px(108), top: px(-2), width: px(36), height: px(36) }}>
                      <Check className="size-[70%]" strokeWidth={4} />
                    </span>
                    <span className="absolute flex justify-center" style={{ left: 0, right: 0, top: px(96) }}>
                      <Stars n={stars} size={px(32)} />
                    </span>
                  </>
                )}
                {won?.i === i && (
                  <>
                    <GameBurst at={won.at} />
                    <span key={won.at} className="jr-points absolute left-1/2 -top-9 flex items-center gap-1 whitespace-nowrap text-[calc(12px*var(--ts))] font-black text-white [-webkit-text-stroke:4px_#172e5b] [paint-order:stroke_fill]" dir="ltr">
                      +{won.n} <img src={starIcon} alt="" className="size-6" draggable={false} />
                    </span>
                  </>
                )}
              </button>
            )
          })}

          {/* وائل: standing (his own poses) or walking (four frames) — the feet on the same point */}
          <div ref={wael} className="pointer-events-none absolute left-0 top-0 z-10 will-change-transform">
            <span aria-hidden className="absolute rounded-[50%] bg-[radial-gradient(closest-side,rgb(11_45_58/.45),transparent)]" style={{ left: px(-44), top: px(-13), width: px(88), height: px(26) }} />
            <div className={cn("absolute", walking && "opacity-0")} style={{ left: px((-BODY * 768) / 696 / 3), bottom: px((-BODY * 20) / 696), height: px((BODY * 768) / 696), width: px(((BODY * 768) / 696) * (2 / 3)), transform: "scaleX(-1)" }}>
              <Wael3D pose={pose} poses={["present", "cheer"]} shadow={false} className="h-full" />
            </div>
            <div className={cn("absolute", !walking && "opacity-0")} style={{ height: px((BODY * 400) / 389), width: px((BODY * 277) / 389), left: px((-BODY * 277) / 389 / 2), bottom: px(-3) }}>
              {WALK.map((src, i) => (
                <img key={i} ref={(el) => void (frames.current[i] = el)} src={src} alt="" draggable={false} className="absolute inset-0 size-full select-none" style={{ opacity: i ? 0 : 1 }} />
              ))}
            </div>
            {say && !walking && !covered && (
              <div dir="rtl" className="absolute w-40" style={{ left: px(52), bottom: px(BODY * 0.72) }}>
                <WaelDialogue say={say} tail="left" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* the HUD: back · where you are · points · the list */}
      <header
        dir="ltr"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center gap-2.5 [&>*]:pointer-events-auto"
        style={{ paddingTop: "calc(var(--gs-top) + 6px)", paddingLeft: "calc(var(--gs-left) + 12px)", paddingRight: "calc(var(--gs-right) + 12px)" }}
      >
        <BackButton onClick={onBack} label="رجوع للشابتر" />
        <div dir="rtl" className={cn(panel, "mx-auto flex h-11 w-[min(420px,50%)] items-center gap-3 rounded-[14px] px-3")}>
          <p className="shrink-0 text-[calc(7.6px*var(--ts))] font-black">
            المرحلة <bdi>{stageNow + 1}</bdi>
          </p>
          <div role="progressbar" aria-label="تقدّم الرحلة" aria-valuemin={0} aria-valuemax={tasks.length} aria-valuenow={count} className="relative h-3.5 flex-1 overflow-hidden rounded-full border-2 border-[#172e5b] bg-white">
            <span className="absolute inset-y-0 start-0 bg-[linear-gradient(#b8ff9e,#6fe64f_60%)] transition-[width] duration-700" style={{ width: `${(count / tasks.length) * 100}%` }} />
            {journey.stages.slice(1).map((_, i) => (
              <span key={i} aria-hidden className="absolute inset-y-0 w-0.5 bg-[#172e5b]/35" style={{ insetInlineStart: `${((i + 1) / stages) * 100}%` }} />
            ))}
          </div>
          <p dir="ltr" className="shrink-0 text-[calc(8.4px*var(--ts))] font-black tabular-nums">
            {count}/{tasks.length}
          </p>
        </div>
        <p dir="ltr" aria-label={`${points} نقطة`} className={cn(panel, "flex h-11 items-center gap-1.5 rounded-[14px] px-2.5 text-[calc(8.6px*var(--ts))] font-black tabular-nums")}>
          <img src={starIcon} alt="" className="size-7" draggable={false} />
          {points}
        </p>
        <button type="button" onClick={onList} disabled={busy} data-uisfx="open" aria-label="قائمة المهام" className={cn(gBtn, "size-11 shrink-0 rounded-[14px] p-0")}>
          <ListChecks className="size-6" />
        </button>
      </header>

      {/* the one thing to do next */}
      <footer dir="rtl" className="pointer-events-none absolute inset-x-0 z-20 flex justify-center px-3" style={{ bottom: "calc(var(--gs-bottom) + 10px)" }}>
        {tour && busy ? (
          <p className={cn(panel, "rounded-[14px] px-5 py-2 text-[calc(9px*var(--ts))] font-black motion-safe:animate-[game-rise_260ms_ease-out_both]")}>
            هاي الثنية الكل: {tasks.length} محطّة، والكأس في الآخر!
          </p>
        ) : task && !busy ? (
          <div key={task.id} className={cn(panel, "pointer-events-auto flex h-[60px] items-center gap-3 rounded-[16px] pe-1.5 ps-2.5 motion-safe:animate-[game-rise_260ms_ease-out_both]")}>
            <img src={KIND_ART[task.kind]} alt="" className="size-11 select-none" draggable={false} />
            <p className="flex min-w-32 flex-col">
              <span className="text-[calc(9px*var(--ts))] font-black leading-tight">{task.title}</span>
              <span className="text-[calc(7px*var(--ts))] font-bold text-[#586989]">
                {KIND[task.kind].ar} · {task.min} دق · <bdi dir="ltr">+{pointsFor(task.kind, 3)}</bdi> نقطة
              </span>
            </p>
            <button type="button" onClick={() => tap(current)} className={cn(lime, "h-11")}>
              {count ? "كمّل" : "ابدا"}
            </button>
          </div>
        ) : all && !busy ? (
          <button type="button" data-uisfx="open" onClick={onFinish} className={cn(lime, "pointer-events-auto")}>
            شوف النتيجة
          </button>
        ) : null}
      </footer>

      {chestOpen !== null && (
        <ChestCard stage={chestOpen} last={chestOpen === stages - 1} stars={journey.stages[chestOpen].tasks.reduce((n, t) => n + (done[t.id] ?? 0), 0)} next={journey.stages[chestOpen + 1]?.title} onNext={closeChest} />
      )}
    </div>
  )
}

/** The island is finished: the chest opens, the coins go to the town's purse. */
function ChestCard({ stage, last, stars, next, onNext }: { stage: number; last: boolean; stars: number; next?: string; onNext: () => void }) {
  const [at, setAt] = useState(0)
  useEffect(() => setAt(Date.now()), [])
  return (
    <div dir="rtl" className="absolute inset-0 z-40 grid place-items-center bg-[#041e24]/50 motion-safe:animate-in motion-safe:fade-in-0" role="dialog" aria-label={`كمّلت المرحلة ${stage + 1}`}>
      <div className={cn(panel, "relative flex w-[min(420px,80%)] flex-col items-center gap-1.5 p-4 pt-16 text-center motion-safe:animate-[game-pop_360ms_cubic-bezier(.34,1.56,.64,1)_both]")}>
        <span className="absolute -top-14 left-1/2 -translate-x-1/2">
          <img src={last ? trophyArt : chestOpenArt} alt="" className="size-32 max-w-none select-none" draggable={false} />
          <GameBurst at={at} />
        </span>
        <h2 className="pt-2 text-[calc(12px*var(--ts))] font-black">كمّلت المرحلة {stage + 1}!</h2>
        <p className="flex items-center gap-4 text-[calc(9px*var(--ts))] font-black" dir="ltr">
          <span className="inline-flex items-center gap-1.5">
            <img src={waelCoin} alt="" className="size-8" draggable={false} />+{CHEST_COINS}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <img src={starIcon} alt="" className="size-8" draggable={false} />
            {stars}/12
          </span>
        </p>
        <p className="text-[calc(7.4px*var(--ts))] font-bold text-[#586989]">العملات مشاو لمدينتك، تبني بيهم.</p>
        <button type="button" autoFocus data-uisfx="forward" onClick={onNext} className={cn(lime, "mt-1")}>
          {last ? "شوف النتيجة" : `للمرحلة الجاية: ${next}`}
        </button>
      </div>
    </div>
  )
}
