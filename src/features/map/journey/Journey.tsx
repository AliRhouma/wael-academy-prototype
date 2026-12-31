import { useMemo, useState, type CSSProperties } from "react"
import { Check, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Wael3D } from "@/features/game/shared/Wael3D"
import { WaelDialogue } from "../towerDoors"
import type { Chapter, Lesson } from "@/data/types"
import cloud1 from "@/assets/clouds/cloud_1.webp"
import cloud2 from "@/assets/clouds/cloud_2.webp"
import waelCoin from "@/assets/ui/wael_coin.webp"
import starIcon from "@/assets/hud/star.webp"
import { KIND, tasksOf, type Journey as JourneyData, type TaskKind } from "./content"
import { CHEST_COINS, useJourney } from "./journeyStore"
import { KIND_ART, islandArt, islandThumb, lockArt, trophyArt } from "./art"
import { JourneyPath } from "./JourneyPath"
import { QuizTask } from "./QuizTask"
import { VideoTask } from "./VideoTask"
import { ExerciseTask } from "./ExerciseTask"
import { BackButton, lime, panel } from "./parts"
import "./journey.css"

/**
 * « نبدا من الصفر » — a chapter from zero to done, in one trip:
 *
 *   hello  وائل says what you will learn (5 things), then what it takes (20 tasks) — two short beats
 *   list   the whole plan on one page, stage by stage → « ابدا الرحلة »
 *   path   the road of islands; every task opens over it and brings you back to it
 *   end    the trophy, and what you won
 *
 * Coming back later lands straight on the road, at the task you left.
 */
type Phase = "hello" | "count" | "list" | "path" | "end"
const NONE: Record<string, number> = {}
const NO_CHEST: number[] = []

export function Journey({ chapter, journey, lessons, onExit }: { chapter: Chapter; journey: JourneyData; lessons: Lesson[]; onExit: () => void }) {
  const done = useJourney((s) => s.done[chapter.id]) ?? NONE
  const chests = useJourney((s) => s.chests[chapter.id]) ?? NO_CHEST
  const started = useJourney((s) => s.started[chapter.id])
  const points = useJourney((s) => s.points)
  const { start, finish, openChest } = useJourney.getState()
  const tasks = useMemo(() => tasksOf(journey), [journey])
  const [phase, setPhase] = useState<Phase>(started ? "path" : "hello")
  const [tour, setTour] = useState(false)
  const [open, setOpen] = useState<number | null>(null)
  const [plan, setPlan] = useState(false)
  const videos = lessons.filter((l) => l.videoUrl)

  const task = open === null ? null : tasks[open]
  const stage = open === null ? 0 : Math.floor(open / 4)
  const close = () => setOpen(null)
  const complete = (stars: number) => {
    if (task) finish(chapter.id, task, stars)
    close()
  }

  return (
    <div dir="rtl" className="absolute inset-0 select-none text-[#172e5b]">
      {phase === "path" ? (
        <>
          <JourneyPath
            journey={journey}
            done={done}
            chests={chests}
            points={points}
            tour={tour}
            covered={open !== null || plan}
            onTourEnd={() => setTour(false)}
            onBack={onExit}
            onList={() => setPlan(true)}
            onOpen={setOpen}
            onChest={(i) => openChest(chapter.id, i)}
            onFinish={() => setPhase("end")}
          />
          {task?.kind === "video" && <VideoTask key={task.id} task={task} notion={journey.stages[stage].notion} lesson={videos[task.lesson]} onBack={close} onDone={() => complete(3)} />}
          {(task?.kind === "quiz" || task?.kind === "defi") && <QuizTask key={task.id} task={task} stage={stage} onBack={close} onDone={complete} />}
          {task?.kind === "exercice" && <ExerciseTask key={task.id} task={task} stage={stage} onBack={close} onDone={complete} />}
          {plan && (
            <div className="absolute inset-0 z-40 bg-[#041e24]/45">
              <Plan journey={journey} done={done} title={chapter.name} onClose={() => setPlan(false)} />
            </div>
          )}
        </>
      ) : phase === "end" ? (
        <End title={chapter.name} journey={journey} done={done} onRoad={() => setPhase("path")} onExit={onExit} />
      ) : (
        <Sky stage={phase === "count" ? 2 : 0}>
          {phase === "list" ? (
            <Plan
              journey={journey}
              done={done}
              title={chapter.name}
              onBack={() => setPhase("count")}
              onStart={() => {
                start(chapter.id)
                setTour(true)
                setPhase("path")
              }}
            />
          ) : (
            <Hello journey={journey} title={chapter.name} beat={phase} onBack={() => (phase === "hello" ? onExit() : setPhase("hello"))} onNext={() => setPhase(phase === "hello" ? "count" : "list")} />
          )}
        </Sky>
      )}
    </div>
  )
}

/** The sky the trip happens in — the same one as the road, with an island low in it. */
function Sky({ stage, children }: { stage: number; children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[linear-gradient(#5bbfe6,#a9e0f2_60%,#fbf3e4)]">
      {[cloud1, cloud2, cloud1].map((c, i) => (
        <img key={i} src={c} alt="" aria-hidden draggable={false} className="jr-drift absolute w-[34%] max-w-none opacity-80" style={{ left: `${[-6, 38, 78][i]}%`, top: `${[6, -8, 20][i]}%`, animationDelay: `${-i * 5}s` }} />
      ))}
      <img key={stage} src={islandArt(stage)} alt="" aria-hidden draggable={false} className="absolute left-1/2 top-[38%] w-[104%] max-w-none -translate-x-1/2 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-10 motion-safe:duration-700" />
      {children}
    </div>
  )
}

const inset: CSSProperties = { paddingTop: "calc(var(--gs-top) + 6px)", paddingLeft: "calc(var(--gs-left) + 12px)", paddingRight: "calc(var(--gs-right) + 12px)", paddingBottom: "calc(var(--gs-bottom) + 10px)" }

/** وائل talks to you: first WHAT you will learn, then WHAT IT TAKES. One idea per beat, one button. */
function Hello({ journey, title, beat, onBack, onNext }: { journey: JourneyData; title: string; beat: Phase; onBack: () => void; onNext: () => void }) {
  const tasks = tasksOf(journey)
  const first = beat === "hello"
  const kinds = (["video", "quiz", "exercice", "defi"] as TaskKind[]).map((k) => ({ k, n: tasks.filter((t) => t.kind === k).length }))
  const pop = (i: number): CSSProperties => ({ animationDelay: `${350 + i * 110}ms` })
  const card = "motion-safe:animate-[game-pop_340ms_cubic-bezier(.34,1.56,.64,1)_both]"
  return (
    <div dir="ltr" className="absolute inset-0 flex flex-col" style={inset}>
      <header className="flex h-11 shrink-0 items-center">
        <BackButton onClick={onBack} />
      </header>
      <div className="relative flex min-h-0 flex-1 gap-4">
        <div className="pointer-events-none relative w-[33%] shrink-0">
          <Wael3D pose={first ? "wave" : "present"} poses={["wave", "present"]} className="absolute! bottom-0 right-0 h-[92%]" />
        </div>
        <div dir="rtl" className="flex min-w-0 flex-1 flex-col justify-center gap-3">
          <WaelDialogue
            large
            tail="left"
            heading={first ? title : undefined}
            say={first ? `مرحبا بيك في هذا الشابتر! باش نقراو ${journey.stages.length} حاجات.` : `عندك ${tasks.length} مهمّة. إذا كمّلتهم، تكون هنّيت على الشابتر!`}
            className="w-full max-w-[520px]"
          />
          {first ? (
            <ol key="learn" className="grid max-w-[520px] grid-cols-5 gap-2">
              {journey.stages.map((s, i) => (
                <li key={s.title} className={cn(panel, card, "flex flex-col items-center rounded-[14px] px-1 pb-2 text-center")} style={pop(i)}>
                  <img src={islandThumb(i)} alt="" draggable={false} className="-mt-3 w-full" />
                  <span className="text-[calc(7.4px*var(--ts))] font-black leading-tight">{s.title}</span>
                </li>
              ))}
            </ol>
          ) : (
            <ul key="count" className="grid max-w-[520px] grid-cols-4 gap-2">
              {kinds.map(({ k, n }, i) => (
                <li key={k} className={cn(panel, card, "flex flex-col items-center gap-0.5 rounded-[14px] p-2")} style={pop(i)}>
                  <img src={KIND_ART[k]} alt="" draggable={false} className="size-14" />
                  <span className="text-[calc(12px*var(--ts))] font-black leading-none">{n}</span>
                  <span className="text-[calc(7.4px*var(--ts))] font-black">{KIND[k].many}</span>
                </li>
              ))}
            </ul>
          )}
          <button type="button" data-uisfx="forward" onClick={onNext} className={cn(lime, "self-start px-10")}>
            التالي
          </button>
        </div>
      </div>
    </div>
  )
}

/** The whole plan on one page: five columns, four tasks each — before leaving, and any time from the road. */
function Plan({ journey, done, title, onBack, onStart, onClose }: { journey: JourneyData; done: Record<string, number>; title: string; onBack?: () => void; onStart?: () => void; onClose?: () => void }) {
  const tasks = tasksOf(journey)
  const current = tasks.find((t) => !done[t.id])?.id
  const count = tasks.filter((t) => done[t.id]).length
  return (
    <div dir="ltr" className="absolute inset-0 flex flex-col gap-2" style={inset}>
      <section className={cn(panel, "mx-auto flex min-h-0 w-full max-w-[900px] flex-1 flex-col gap-2 p-2.5 motion-safe:animate-[game-pop_300ms_cubic-bezier(.34,1.56,.64,1)_both]")}>
        <header className="flex h-11 shrink-0 items-center gap-3">
          {onBack && <BackButton onClick={onBack} />}
          <h2 dir="rtl" className="min-w-0 flex-1 truncate text-start text-[calc(10.4px*var(--ts))] font-black">
            مهام الرحلة <bdi className="text-[#586989]">· {count ? `${count}/${tasks.length}` : tasks.length}</bdi>
          </h2>
          {onStart && (
            <button type="button" data-uisfx="start" onClick={onStart} className={cn(lime, "h-11")}>
              ابدا الرحلة
            </button>
          )}
          {onClose && (
            <button type="button" onClick={onClose} data-uisfx="close" aria-label="سكّر" className="grid size-11 shrink-0 place-items-center rounded-[12px] border-2 border-[#172e5b] bg-white transition-transform active:scale-95">
              <X className="size-5" strokeWidth={3} />
            </button>
          )}
        </header>
        <ol dir="rtl" aria-label={title} className="flex min-h-0 flex-1 gap-2 overflow-x-auto overscroll-contain [scrollbar-width:none]">
          {journey.stages.map((s, i) => (
            <li key={s.title} className="flex min-w-[116px] flex-1 flex-col rounded-[14px] bg-white p-1.5">
              <div className="relative flex h-[26%] max-h-[96px] min-h-11 items-end justify-center overflow-hidden rounded-[10px] bg-[linear-gradient(#a9e0f2,#e6f6f3)]">
                <img src={islandThumb(i)} alt="" draggable={false} className="absolute inset-0 size-full object-contain" />
                <span className="absolute start-1 top-1 grid size-6 place-items-center rounded-full border-2 border-[#172e5b] bg-[linear-gradient(#ffe27a,#f5b301_60%)] text-[calc(7.4px*var(--ts))] font-black">{i + 1}</span>
              </div>
              <h3 className="shrink-0 truncate py-0.5 text-center text-[calc(8px*var(--ts))] font-black">{s.title}</h3>
              <ul className="grid min-h-0 flex-1 gap-1 overflow-y-auto [scrollbar-width:none]">
                {s.tasks.map((t) => {
                  const stars = done[t.id]
                  const now = !onStart && t.id === current
                  return (
                    <li key={t.id} className={cn("flex min-h-8 items-center gap-1 rounded-[10px] px-1", stars ? "bg-[#e4ffd9]" : now ? "bg-[#fff0bd]" : "bg-[#f3f7f9]")}>
                      <img src={KIND_ART[t.kind]} alt={KIND[t.kind].ar} draggable={false} className="size-7 shrink-0" />
                      <span className="min-w-0 flex-1 line-clamp-2 text-[calc(6.6px*var(--ts))] font-bold leading-[1.15]">{t.title}</span>
                      {stars ? <Check className="size-4 shrink-0 text-[#3f9a22]" strokeWidth={4} aria-label="كمّلتها" /> : !now && !onStart ? <img src={lockArt} alt="مسكّرة" className="size-4 shrink-0 opacity-60" /> : null}
                    </li>
                  )
                })}
              </ul>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}

const PAPER = ["#8aff6b", "#2fc4d6", "#f5b301", "#ff8a7a", "#ffffff"]

/** 20 out of 20: the trophy, what it was worth, and where to go now. */
function End({ title, journey, done, onRoad, onExit }: { title: string; journey: JourneyData; done: Record<string, number>; onRoad: () => void; onExit: () => void }) {
  const tasks = tasksOf(journey)
  const stars = tasks.reduce((n, t) => n + (done[t.id] ?? 0), 0)
  const max = tasks.length * 3
  return (
    <div className="absolute inset-0 overflow-hidden bg-[linear-gradient(#5bbfe6,#a9e0f2_60%,#fbf3e4)]">
      <img src={islandArt(journey.stages.length - 1)} alt="" aria-hidden draggable={false} className="absolute left-1/2 top-[30%] w-[104%] max-w-none -translate-x-1/2" />
      {Array.from({ length: 34 }, (_, i) => (
        <span key={i} aria-hidden className="jr-confetti absolute top-0 rounded-[2px]" style={{ left: `${(i * 37) % 100}%`, width: 8, height: 13, background: PAPER[i % 5], "--fall": `${2.6 + (i % 5) * 0.5}s`, "--wait": `${(i % 9) * 0.16}s`, "--spin": `${360 + i * 40}deg` } as CSSProperties} />
      ))}
      <div className="absolute inset-0 flex items-center justify-center gap-5" style={inset}>
        <section className={cn(panel, "relative flex w-[min(430px,54%)] flex-col items-center gap-2 p-4 pt-20 text-center motion-safe:animate-[game-pop_380ms_cubic-bezier(.34,1.56,.64,1)_both]")}>
          <img src={trophyArt} alt="" draggable={false} className="absolute -top-7 left-1/2 size-28 max-w-none -translate-x-1/2" />
          <h2 className="text-[calc(13px*var(--ts))] font-black">هنّيت على الشابتر!</h2>
          <p dir="ltr" lang="fr" className="text-[calc(8.4px*var(--ts))] font-bold text-[#586989]">
            {title}
          </p>
          <dl className="grid w-full grid-cols-3 gap-2 text-[calc(7.2px*var(--ts))] font-bold text-[#586989]">
            {[
              { icon: KIND_ART.quiz, v: `${tasks.length}/${tasks.length}`, l: "مهمّة" },
              { icon: starIcon, v: `${stars}/${max}`, l: "نجمة" },
              { icon: waelCoin, v: `+${journey.stages.length * CHEST_COINS}`, l: "عملة" },
            ].map((x) => (
              <div key={x.l} className="flex flex-col items-center rounded-[12px] bg-white p-1.5">
                <img src={x.icon} alt="" className="size-8" draggable={false} />
                <dd dir="ltr" className="text-[calc(9.4px*var(--ts))] font-black tabular-nums text-[#172e5b]">{x.v}</dd>
                <dt>{x.l}</dt>
              </div>
            ))}
          </dl>
          <div className="flex items-center gap-2">
            <button type="button" autoFocus data-uisfx="forward" onClick={onExit} className={lime}>
              رجوع للبرج
            </button>
            <button type="button" data-uisfx="back" onClick={onRoad} className="h-12 px-3 text-[calc(8.4px*var(--ts))] font-black text-[#036b7a] underline-offset-4 hover:underline active:scale-95">
              شوف الثنية
            </button>
          </div>
        </section>
        <Wael3D pose="celebrate" className="h-[80%]" />
      </div>
    </div>
  )
}
